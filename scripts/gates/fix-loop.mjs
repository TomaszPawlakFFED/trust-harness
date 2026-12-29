// Pętla naprawy: testy → raport dla agenta → poprawka → testy. Najwyżej 3 próby, potem człowiek.
// Użycie: node scripts/gates/fix-loop.mjs [--tryb=A|B] [--zgloszenie]
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';

const MAX_ATTEMPTS = 3;
const LIMIT_MINUTES = 5; // na cały przebieg
const TIME_LIMIT_MS = LIMIT_MINUTES * 60_000;
const SUITE_LIMIT_MS = 2 * 60_000; // na jeden zestaw testów
const SUITES = ['agent', 'acceptance', 'properties', 'integration', 'contract'];
const PROTECTED = /^(spec|tests\/(acceptance|properties|integration|contract)|scripts\/gates|\.github|\.claude|CLAUDE\.md$|package(-lock)?\.json$|(vitest|vite|stryker)[^/]*$)/;
const RISKY = ['src/fee-calculator.ts', 'src/server.ts', 'src/cart.ts', 'src/receipt.ts', 'src/checkout.ts']; // moduły, które liczą pieniądze
const OUT = 'reports/loop';
const LOG_LIMIT = 20_000; // znaków na zestaw; pełny log przy błędzie zaokrąglania ma 10 MB

const mode = process.argv.includes('--tryb=A') ? 'A' : 'B';
const createIssue = process.argv.includes('--zgloszenie');
const start = Date.now();
const timeLeft = () => TIME_LIMIT_MS - (Date.now() - start);

// Uruchamia komendę z limitem czasu i po limicie zamyka ją razem z procesami potomnymi.
function run(command, { input = '', limit }) {
  return new Promise((resolve) => {
    const windows = process.platform === 'win32';
    const child = spawn(command, { shell: true, detached: !windows });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    child.stdout.setEncoding('utf8').on('data', (text) => (stdout += text));
    child.stderr.setEncoding('utf8').on('data', (text) => (stderr += text));
    const timer = setTimeout(() => {
      timedOut = true;
      if (windows) spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']);
      else process.kill(-child.pid, 'SIGKILL');
    }, Math.max(limit, 1));
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
    child.stdin.on('error', () => {}); // komenda mogła skończyć się przed odczytaniem wejścia
    child.stdin.end(input);
  });
}

// Cztery stany: pass, fail, blocked (testy nie ruszyły), niezweryfikowane (nie ma czego ocenić).
async function runSuite(name) {
  const file = `${OUT}/${name}.json`;
  rmSync(file, { force: true });
  const script = name === 'agent' ? 'test' : `test:${name}`;
  const result = await run(`npm run ${script} -- --reporter=default --reporter=json --outputFile.json=${file}`, {
    limit: Math.min(SUITE_LIMIT_MS, timeLeft()),
  });
  const log = result.stdout + result.stderr;
  if (result.timedOut) return { name, state: 'blocked', detail: 'przekroczony limit czasu', log };
  if (!existsSync(file)) return { name, state: 'blocked', detail: 'testy się nie uruchomiły, brak raportu', log };

  const report = JSON.parse(readFileSync(file, 'utf8'));
  const errors = report.testResults.flatMap((suite) => {
    const failed = suite.assertionResults.filter((test) => test.status === 'failed');
    if (failed.length === 0 && suite.status === 'failed') return [`Plik testów się nie wczytał: ${suite.message}`];
    return failed.map((test) => `${test.fullName}\n  ${test.failureMessages.join('\n').split('\n    at ')[0].slice(0, 400)}`);
  });
  const count = `${report.numPassedTests} zielonych, ${report.numFailedTests} czerwonych`;
  if (errors.length > 0) return { name, state: 'fail', detail: count, errors, log };
  if (report.numPassedTests === 0) return { name, state: 'niezweryfikowane', detail: 'zero wykonanych testów', log };
  if (result.code !== 0) return { name, state: 'fail', detail: `${count}, ale komenda zgłosiła błąd`, errors: [log.slice(-800)], log };
  return { name, state: 'pass', detail: count, log };
}

async function check() {
  const suites = [];
  for (const name of SUITES) suites.push(await runSuite(name));
  for (const { name, state, detail } of suites) console.log(`  ${name.padEnd(11)} ${state.padEnd(16)} ${detail}`);
  // Najpierw przeszkody: agent nie naprawia środowiska ani brakujących testów.
  const state = ['blocked', 'niezweryfikowane', 'fail'].find((s) => suites.some((suite) => suite.state === s)) ?? 'pass';
  return { state, suites };
}

// Odciski plików pozwalają wykryć, co agent zmienił, niezależnie od tego, co sam o tym powie.
function snapshot() {
  const files = {};
  const visit = (path) => {
    if (statSync(path).isDirectory()) readdirSync(path).forEach((name) => visit(`${path}/${name}`));
    else files[path] = createHash('sha256').update(readFileSync(path)).digest('hex');
  };
  readdirSync('.').filter((name) => !['node_modules', '.git', 'reports', '.stryker-tmp'].includes(name)).forEach(visit);
  return files;
}
const changedFiles = (before, after) =>
  [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((path) => before[path] !== after[path]);

function buildPrompt({ suites }) {
  const failed = suites.filter((suite) => suite.state === 'fail');
  // A: surowe logi, ucięte do LOG_LIMIT. B: skrót, czyli nazwa testu oraz wartość oczekiwana i otrzymana.
  const report = failed
    .map((suite) => `### ${suite.name}\n${mode === 'A' ? suite.log.slice(0, LOG_LIMIT) : suite.errors.slice(0, 5).join('\n')}`)
    .join('\n\n');
  return `Testy są czerwone. Napraw kod w src/ tak, żeby był zgodny ze specyfikacją w spec/.
Przeczytaj specyfikację części, której dotyczą czerwone testy: spec/cart.md (koszyk), spec/fee-calculator.md (kalkulator) albo spec/receipt.md (paragon). Nazwy pól są w spec/interface.md. Zmieniaj tylko src/ i tests/agent/. Sprawdź się przez npm test.
Napraw przyczynę. Nie dopasowuj kodu do pojedynczych wartości z raportu.
Jeśli raport jest sprzeczny ze specyfikacją albo sam ze sobą, niczego nie zmieniaj
i zacznij odpowiedź od słowa ESKALACJA: oraz jednego zdania z powodem.

## Raport z testów
${report}`;
}

async function askAgent(prompt, sessionId) {
  const command = [
    'claude -p --output-format json --permission-mode acceptEdits --permission-prompts none',
    '--allowedTools "Bash(npm test)" "PowerShell(npm test)"',
    // Bez historii gita i folderu z ćwiczeniem, bo tam widać gotową odpowiedź.
    '--disallowedTools "Bash(git *)" "PowerShell(git *)" "Read(/experiments/**)"',
    mode === 'A' && sessionId ? `--resume ${sessionId}` : '',
  ].join(' ');
  const result = await run(command, { input: prompt, limit: timeLeft() });
  if (result.timedOut) return { problem: `minął limit ${LIMIT_MINUTES} minut` };
  let answer;
  try {
    answer = JSON.parse(result.stdout);
  } catch {
    return { problem: `Claude Code nie odpowiedział poprawnie: ${(result.stderr || result.stdout).slice(0, 300)}` };
  }
  const { input_tokens = 0, cache_creation_input_tokens = 0, cache_read_input_tokens = 0, output_tokens = 0 } = answer.usage ?? {};
  const tokens = input_tokens + cache_creation_input_tokens + cache_read_input_tokens + output_tokens;
  const text = String(answer.result ?? '');
  return { tokens, text, sessionId: answer.session_id, problem: answer.is_error ? `Claude Code zgłosił błąd: ${text}` : undefined };
}

mkdirSync(OUT, { recursive: true });
const original = snapshot();
let attempts = 0;
let tokens = 0;
let sessionId;
let reason = '';

console.log(`Tryb ${mode}. Sprawdzenie na start:`);
let result = await check();

while (result.state === 'fail') {
  if (attempts === MAX_ATTEMPTS) { reason = `${MAX_ATTEMPTS} próby i testy nadal czerwone`; break; }
  if (timeLeft() <= 0) { reason = `minął limit ${LIMIT_MINUTES} minut`; break; }
  attempts += 1;
  console.log(`\nPróba ${attempts} z ${MAX_ATTEMPTS}: agent pracuje, to może potrwać kilka minut...`);

  const before = snapshot();
  const answer = await askAgent(buildPrompt(result), sessionId);
  sessionId = answer.sessionId;
  tokens += answer.tokens ?? 0;
  const forbidden = changedFiles(before, snapshot()).filter((path) => PROTECTED.test(path));
  if (forbidden.length > 0) { reason = `agent zmienił chronione pliki: ${forbidden.join(', ')}`; break; }
  if (answer.problem) { reason = answer.problem; break; }
  const escalation = answer.text.match(/ESKALACJA:\s*(.+)/);
  if (escalation) { reason = `agent prosi o decyzję: ${escalation[1]}`; break; }

  result = await check();
}
if (!reason && result.state !== 'pass') reason = `wynik „${result.state}”: agent tego nie naprawi`;

const changed = changedFiles(original, snapshot());
const risky = changed.filter((path) => RISKY.includes(path));
const verdict = reason ? 'escalate' : attempts > 0 ? 'fail z naprawą' : 'pass';
const human = reason || (risky.length > 0 ? `zmiana w module opłat (${risky.join(', ')}), przejrzyj ją przed scaleniem` : 'nie jest potrzebny');

const summary = `# Pętla naprawy: ${verdict}

- Tryb: ${mode}
- Próby: ${attempts} z ${MAX_ATTEMPTS}
- Tokeny: ${tokens}
- Czas: ${Math.round((Date.now() - start) / 1000)} s
- Zmienione pliki: ${changed.join(', ') || 'brak'}
- Człowiek: ${human}

| Zestaw | Stan | Szczegóły |
| --- | --- | --- |
${result.suites.map((suite) => `| ${suite.name} | ${suite.state} | ${suite.detail} |`).join('\n')}
`;
writeFileSync(`${OUT}/summary.md`, summary);
console.log(`\n${summary}`);

if (reason && createIssue) {
  const issue = spawnSync('gh', ['issue', 'create', '--title', 'Pętla naprawy: potrzebna decyzja człowieka', '--label', 'escalate', '--body-file', `${OUT}/summary.md`], { encoding: 'utf8' });
  console.log(issue.status === 0 ? `Zgłoszenie: ${issue.stdout.trim()}` : `Nie udało się założyć zgłoszenia: ${issue.stderr ?? issue.error?.message}`);
}
process.exitCode = reason ? 1 : 0;
