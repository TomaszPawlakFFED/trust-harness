// Łączy promptfoo z Claude Code. Każde pytanie to nowa, pusta rozmowa: bez narzędzi, wtyczek i plików projektu.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const MODEL = 'haiku'; // najtańszy model, żeby oszczędzać limit Pro
const LIMIT_MS = 90_000; // na jedną odpowiedź
const COMMAND = `claude -p --model ${MODEL} --output-format json --safe-mode --tools "" --no-session-persistence --system-prompt "Jestes kalkulatorem oplat. Odpowiadasz wylacznie obiektem JSON."`;

// Model dostaje same reguły. Tabelę przykładów pomijamy, żeby nie podpowiadać wyników.
const spec = readFileSync(new URL('../../spec/fee-calculator.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const rules = spec.slice(spec.indexOf('## Reguły biznesowe'), spec.indexOf('## Przykłady'));
if (!rules.startsWith('## Reguły') || rules.length < 1000) throw new Error('Nie znalazłem reguł w spec/fee-calculator.md');

function ask(input) {
  return new Promise((resolve) => {
    const child = spawn(COMMAND, { shell: true, cwd: tmpdir() });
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
    const { stdout, stderr } = await ask(`${rules}\n\n## Zadanie\n${question}`);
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
      tokenUsage: { prompt, completion: output_tokens, total: prompt + output_tokens },
      metadata: { model: Object.keys(answer.modelUsage ?? {}).join(', ') },
    };
  }
}
