// Zamienia wynik promptfoo w krótką tabelę. Użycie: node experiments/day7-eval/summary.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const { results } = JSON.parse(readFileSync('reports/day7.json', 'utf8'));
const tasks = new Map();
for (const row of results.results) {
  const name = row.testCase.description;
  if (!tasks.has(name)) tasks.set(name, []);
  tasks.get(name).push(row);
}

// Brak odpowiedzi (np. limit planu) to „niezweryfikowane”, a nie zła odpowiedź.
const answered = (row) => row.response?.output !== undefined && !row.response.error;
const all = results.results.filter(answered);
const good = all.filter((row) => row.success);
// Zapis 2.00 i 2 to ta sama odpowiedź, dlatego JSON zapisujemy od nowa. Reszta tekstu zostaje, jaka była.
const compact = (row) => {
  const text = String(row.response.output).replace(/```(json)?/g, '').trim();
  try {
    return JSON.stringify(JSON.parse(text));
  } catch {
    return text.replace(/\s+/g, ' ').replaceAll('|', '\\|').slice(0, 120);
  }
};

const lines = [...tasks].map(([name, rows]) => {
  const done = rows.filter(answered);
  const variants = [...new Set(done.map(compact))];
  const wrong = [...new Set(done.filter((row) => !row.success).map(compact))];
  const missing = rows.length - done.length;
  return `| ${name} | ${done.filter((row) => row.success).length} z ${done.length} | ${variants.length} | ${wrong.map((text) => `\`${text}\``).join('<br>') || 'brak'} | ${missing} |`;
});
const tokens = all.reduce((sum, row) => sum + (row.response.tokenUsage?.total ?? 0), 0);
const seconds = Math.round(results.results.reduce((sum, row) => sum + row.latencyMs, 0) / 1000);
const models = [...new Set(all.map((row) => row.response.metadata?.model).filter(Boolean))].join(', ') || 'nieznany';

const text = `# Dzień 7: wynik mini-ewaluacji

- Dobre odpowiedzi: ${good.length} z ${all.length}
- Bez odpowiedzi (niezweryfikowane): ${results.results.length - all.length}
- Model: ${models}
- Tokeny: ${tokens}
- Czas: ${seconds} s

| Zadanie | Dobre | Różne odpowiedzi | Złe odpowiedzi | Bez odpowiedzi |
| --- | --- | --- | --- | --- |
${lines.join('\n')}

Mała próba: 5 zadań po 3 uruchomienia. To obserwacja, a nie statystyka.
`;
writeFileSync('docs/day7-eval-results.md', text);
console.log(text);
