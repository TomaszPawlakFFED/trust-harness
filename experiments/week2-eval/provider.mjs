// Łączy promptfoo z Claude Code. Każde pytanie to nowa, pusta rozmowa: bez narzędzi, wtyczek i plików projektu.
// Nowe względem dnia 7: koszt i ślad OpenTelemetry każdego pytania.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { rulesHash, testHash } from './fingerprint.mjs';

const MODEL = 'haiku'; // ten sam model co w dniu 7
const LIMIT_MS = 90_000; // na jedną odpowiedź
const COMMAND = `claude -p --model ${MODEL} --output-format json --safe-mode --tools "" --no-session-persistence --system-prompt "Jestes kalkulatorem oplat. Odpowiadasz wylacznie obiektem JSON."`;
const REPORTS = fileURLToPath(new URL('../../reports/', import.meta.url));

// Model dostaje same reguły. Tabelę przykładów pomijamy, żeby nie podpowiadać wyników.
const spec = readFileSync(new URL('../../spec/fee-calculator.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const rules = spec.slice(spec.indexOf('## Reguły biznesowe'), spec.indexOf('## Przykłady'));
if (!rules.startsWith('## Reguły') || rules.length < 1000) throw new Error('Nie znalazłem reguł w spec/fee-calculator.md');

// Odciski z chwili zadania pytania. Trafiają do każdej odpowiedzi, więc wynik zawsze wie, czego dotyczy.
const fingerprints = { rulesHash: rulesHash(), testHash: testHash() };

// Mały odbiornik śladów. Działa tylko na tym komputerze i tylko podczas ewaluacji.
let receiver;
function startReceiver() {
  receiver ??= new Promise((resolve) => {
    mkdirSync(REPORTS, { recursive: true });
    const server = createServer(async (request, response) => {
      try {
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        for (const { scopeSpans = [] } of body.resourceSpans ?? []) {
          for (const { spans = [] } of scopeSpans) {
            for (const span of spans) appendFileSync(`${REPORTS}week2-traces.jsonl`, `${JSON.stringify(simplify(span))}\n`);
          }
        }
      } catch (error) {
        console.error(`Nie zapisałem śladu: ${error.message}`); // ślad jest dodatkiem, ewaluacja idzie dalej
      }
      response.setHeader('Content-Type', 'application/json').end('{}');
    });
    server.on('error', () => resolve(undefined));
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
    server.unref();
  });
  return receiver;
}

// Zostawiamy tylko pola potrzebne do raportu, bez identyfikatorów konta.
function simplify({ traceId, name, startTimeUnixNano, endTimeUnixNano, attributes = [] }) {
  const all = Object.fromEntries(attributes.map(({ key, value }) => [key, Object.values(value)[0]]));
  const keep = ['model', 'input_tokens', 'output_tokens', 'ttft_ms', 'attempt', 'success', 'stop_reason', 'tool_name'];
  return {
    traceId,
    name,
    durationMs: Math.round(Number(BigInt(endTimeUnixNano) - BigInt(startTimeUnixNano)) / 1e6),
    ...Object.fromEntries(keep.filter((key) => key in all).map((key) => [key, all[key]])),
  };
}

async function ask(input, traceId) {
  const port = await startReceiver();
  const tracing = port && {
    CLAUDE_CODE_ENABLE_TELEMETRY: '1',
    CLAUDE_CODE_ENHANCED_TELEMETRY_BETA: '1',
    OTEL_TRACES_EXPORTER: 'otlp',
    OTEL_METRICS_EXPORTER: 'none',
    OTEL_LOGS_EXPORTER: 'none',
    OTEL_EXPORTER_OTLP_TRACES_PROTOCOL: 'http/json',
    OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: `http://127.0.0.1:${port}/v1/traces`,
    TRACEPARENT: `00-${traceId}-${randomBytes(8).toString('hex')}-01`, // łączy ślad z konkretnym pytaniem
  };
  return new Promise((resolve) => {
    const child = spawn(COMMAND, { shell: true, cwd: tmpdir(), env: { ...process.env, ...tracing } });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (text) => (stdout += text));
    child.stderr.setEncoding('utf8').on('data', (text) => (stderr += text));
    const timer = setTimeout(() => {
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F']);
      else child.kill('SIGKILL');
    }, LIMIT_MS);
    child.on('close', () => {
      clearTimeout(timer);
      resolve({ stdout, stderr });
    });
    child.stdin.on('error', () => {}); // komenda mogła skończyć się przed odczytaniem wejścia
    child.stdin.end(input);
  });
}

export default class ClaudeCodeProvider {
  id() {
    return `claude-code-${MODEL}`;
  }

  // Zwraca `error`, gdy odpowiedzi w ogóle nie było (np. limit planu). To co innego niż zła odpowiedź.
  async callApi(question) {
    const traceId = randomBytes(16).toString('hex');
    const { stdout, stderr } = await ask(`${rules}\n\n## Zadanie\n${question}`, traceId);
    let answer;
    try {
      answer = JSON.parse(stdout);
    } catch {
      return { error: `Claude Code nie odpowiedział: ${(stderr || stdout).slice(0, 300) || 'minął limit czasu'}` };
    }
    if (answer.is_error) return { error: `Claude Code zgłosił błąd: ${answer.result}` };
    const { input_tokens = 0, cache_creation_input_tokens = 0, cache_read_input_tokens = 0, output_tokens = 0 } = answer.usage ?? {};
    const prompt = input_tokens + cache_creation_input_tokens + cache_read_input_tokens;
    return {
      output: answer.result,
      cost: answer.total_cost_usd,
      tokenUsage: { prompt, completion: output_tokens, total: prompt + output_tokens },
      metadata: { model: Object.keys(answer.modelUsage ?? {}).join(', '), traceId, ...fingerprints },
    };
  }
}
