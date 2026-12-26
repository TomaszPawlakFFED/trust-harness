// Zamienia wynik promptfoo i ślady w raport. Modelu nie uruchamia.
// Użycie: node experiments/week2-eval/summary.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const RESULTS = 'reports/week2.json';
const TRACES = 'reports/week2-traces.jsonl';
const REPORT = 'docs/week2-eval-results.md';
const SAVED = 'experiments/week2-eval/results.json'; // to czyta bramka w CI: scripts/gates/eval-gate.mjs

const rows = JSON.parse(readFileSync(RESULTS, 'utf8')).results.results;
const number = (row) => Number.parseInt(row.testCase.description, 10);
rows.sort((a, b) => number(a) - number(b));

// Brak odpowiedzi (np. limit planu) to „niezweryfikowane”, a nie zła odpowiedź.
const isAnswered = (row) => row.response?.output !== undefined && !row.response.error;
const answered = rows.filter(isAnswered);
const good = answered.filter((row) => row.success);
const percent = (part, whole) => (whole === 0 ? 'brak danych' : `${((100 * part) / whole).toFixed(1).replace('.', ',')}%`);
const sum = (numbers) => numbers.reduce((total, value) => total + value, 0);
const median = (numbers) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)] ?? 0;
const seconds = (ms) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;

// Zapis 2.00 i 2 to ta sama odpowiedź, dlatego JSON zapisujemy od nowa.
const compact = (row) => {
  const text = String(row.response.output).replace(/```(json)?/g, '').trim();
  try {
    return JSON.stringify(JSON.parse(text));
  } catch {
    return text.replace(/\s+/g, ' ').replaceAll('|', '\\|').slice(0, 120);
  }
};

const groupBy = (items, key) => {
  const groups = new Map();
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
  return [...groups];
};

const tasks = groupBy(rows, (row) => row.testCase.description).map(([name, all]) => {
  const done = all.filter(isAnswered);
  const passed = done.filter((row) => row.success).length;
  const missing = all.length - done.length;
  let verdict = 'niestabilne';
  if (missing > 0) verdict = 'niezweryfikowane';
  else if (passed === done.length) verdict = 'stabilnie dobre';
  else if (passed === 0) verdict = 'stały błąd';
  return {
    name,
    group: all[0].testCase.metadata?.group ?? 'bez grupy',
    expected: all[0].testCase.vars.expected,
    passed,
    answered: done.length,
    missing,
    variants: new Set(done.map(compact)).size,
    wrong: [...new Set(done.filter((row) => !row.success).map(compact))],
    verdict,
  };
});
const count = (verdict) => tasks.filter((task) => task.verdict === verdict).length;

const groupLines = groupBy(tasks, (task) => task.group).map(([group, items]) => {
  const passed = sum(items.map((task) => task.passed));
  const done = sum(items.map((task) => task.answered));
  return `| ${group} | ${passed} z ${done} | ${percent(passed, done)} |`;
});
const taskLines = tasks.map(
  (task) => `| ${task.name} | ${task.passed} z ${task.answered} | ${task.variants} | ${task.verdict} | ${task.wrong.map((text) => `\`${text}\``).join('<br>') || 'brak'} |`,
);

// Ślady: bierzemy tylko te, które należą do pytań z tego wyniku.
const traceIds = new Set(answered.map((row) => row.response.metadata?.traceId));
const spans = existsSync(TRACES)
  ? readFileSync(TRACES, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)).filter((span) => traceIds.has(span.traceId))
  : [];
const calls = spans.filter((span) => span.name === 'claude_code.llm_request');
const tools = spans.filter((span) => span.name === 'claude_code.tool');
const traced = new Set(spans.map((span) => span.traceId)).size;

const traceLines =
  traced === 0
    ? 'Brak śladów. Odsetek sukcesów jest ważny, ale nie wiadomo, co działo się w środku.'
    : `- Pytania ze śladem: ${traced} z ${answered.length}
- Wywołania modelu: ${calls.length}
- Użyte narzędzia: ${tools.length}
- Czas samego modelu: zwykle ${seconds(median(calls.map((span) => span.durationMs)))} na wywołanie`;

const tokens = sum(answered.map((row) => row.response.tokenUsage?.total ?? 0));
const cost = sum(answered.map((row) => row.response.cost ?? 0));
const models = [...new Set(answered.map((row) => row.response.metadata?.model).filter(Boolean))].join(', ') || 'nieznany';

// Odciski zapisane przy odpowiedziach, a nie liczone teraz. Inaczej stary wynik udawałby nowy po zmianie reguł.
const fingerprint = (key) => {
  const found = [...new Set(answered.map((row) => row.response.metadata?.[key]))];
  if (found.length === 1 && found[0]) return found[0];
  console.error(`Odpowiedzi nie mają jednego wspólnego odcisku (${key}). Uruchom całą ewaluację od nowa.`);
  process.exit(1);
};
const rulesHash = fingerprint('rulesHash');
const testHash = fingerprint('testHash');

// Twoje wnioski zostają, gdy uruchomisz skrypt drugi raz.
const old = existsSync(REPORT) ? readFileSync(REPORT, 'utf8').replaceAll('\r\n', '\n') : '';
const conclusions = old.includes('## Wnioski')
  ? old.slice(old.indexOf('## Wnioski')).trimEnd().replace(/Wyszło: \d+ z \d+/, `Wyszło: ${good.length} z ${answered.length}`)
  : `## Wnioski

- Mój typ przed uruchomieniem: … z 60. Wyszło: ${good.length} z ${answered.length}.
- Najsłabsza grupa: …, bo …
- Dzień 7 dał 15 z 15. Co 20 zadań pokazało, czego 5 zadań nie pokazało: …`;

const report = `# Tydzień 2: wynik pełnej ewaluacji

20 zadań po 3 uruchomienia. Model liczy opłatę z samych reguł, bez kalkulatora.

## Odsetek sukcesów

- **Dobre odpowiedzi: ${good.length} z ${answered.length} (${percent(good.length, answered.length)})**
- Bez odpowiedzi (niezweryfikowane): ${rows.length - answered.length}
- Model: ${models}
- Wersja reguł: \`${rulesHash}\`

| Grupa | Dobre | Odsetek |
| --- | --- | --- |
${groupLines.join('\n')}

## Rozrzut

Zadania stabilnie dobre: ${count('stabilnie dobre')}, niestabilne: ${count('niestabilne')}, stały błąd: ${count('stały błąd')}, niezweryfikowane: ${count('niezweryfikowane')}.

| Zadanie | Dobre | Różne odpowiedzi | Ocena | Złe odpowiedzi |
| --- | --- | --- | --- | --- |
${taskLines.join('\n')}

## Koszt

- Tokeny: ${tokens}, średnio ${Math.round(tokens / Math.max(answered.length, 1))} na pytanie
- Czas: ${seconds(sum(rows.map((row) => row.latencyMs)))} razem, zwykle ${seconds(median(rows.map((row) => row.latencyMs)))} na pytanie
- Wycena według Claude Code: ${cost.toFixed(2).replace('.', ',')} USD. Tyle kosztowałoby to przez API. W planie Pro zużywa się limit.

## Ślady OpenTelemetry

${traceLines}

## Czego ten wynik nie dowodzi

To jeden model, jeden prompt i 20 zadań. Trzy próby tego samego zadania są do siebie podobne, więc 60 odpowiedzi to mniej informacji niż 60 różnych zadań. Nawet 60 z 60 nie wykluczałoby kilku procent błędów.

${conclusions}
`;
writeFileSync(REPORT, report);
writeFileSync(
  SAVED,
  `${JSON.stringify({ model: models, rulesHash, testHash, total: rows.length, answered: answered.length, good: good.length, tasks: tasks.map(({ name, passed, answered: done, verdict }) => ({ name, passed, answered: done, verdict })) }, null, 2)}\n`,
);
console.log(report);
