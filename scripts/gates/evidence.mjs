// Składa pakiet dowodów z raportów testów. Brak raportu to „niezweryfikowane”, nigdy „pass”.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { MUTATION_THRESHOLD, scoreByFile } from './mutation-score.mjs';

const suites = [
  ['Testy agenta', 'agent'],
  ['Akceptacyjne', 'acceptance'],
  ['Właściwości', 'properties'],
  ['Integracyjne', 'integration'],
  ['Kontrakt', 'contract'],
];

const read = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : undefined);
const missing = (name) => `| ${name} | ❔ niezweryfikowane | brak raportu |`;

const steps = read('reports/steps.json') ?? {};

const rows = suites.map(([name, file]) => {
  const report = read(`reports/${file}.json`);
  if (!report || report.numPassedTests + report.numFailedTests === 0) return missing(name);
  const outcome = steps[file]?.outcome;
  if (!outcome) return `| ${name} | ❔ niezweryfikowane | brak wyniku kroku CI |`;
  // Sam raport nie wystarcza: nie widzi błędów poza testami, a krok CI widzi.
  const status = report.success && outcome === 'success' ? '✅ pass' : '❌ fail';
  return `| ${name} | ${status} | ${report.numPassedTests} zielonych, ${report.numFailedTests} czerwonych |`;
});

const mutation = read('reports/mutation/acceptance.json');
if (mutation) {
  for (const { file, killed, all, score, ignored, passed } of scoreByFile(mutation)) {
    rows.push(`| Mutacje, ${file} | ${passed ? '✅ pass' : '❌ fail'} | ${score.toFixed(2)}% (${killed} z ${all}), próg ${MUTATION_THRESHOLD}%, wyłączone: ${ignored} |`);
  }
} else {
  rows.push(missing('Mutacje'));
}

const tested = existsSync('reports/tested-sha.txt') ? readFileSync('reports/tested-sha.txt', 'utf8').trim() : '';
const expected = process.env.EXPECTED_SHA ?? '';
if (!tested || !expected) rows.unshift(missing('Właściwa wersja'));
else rows.unshift(`| Właściwa wersja | ${tested === expected ? '✅ pass' : '❌ fail'} | testowany commit ${tested.slice(0, 7)} |`);

const markdown = ['## Pakiet dowodów', '', '| Warstwa | Wynik | Szczegóły |', '| --- | --- | --- |', ...rows, ''].join('\n');
writeFileSync('evidence.md', markdown);
console.log(markdown);