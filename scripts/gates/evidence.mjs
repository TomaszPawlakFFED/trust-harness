// Składa pakiet dowodów z raportów testów. Brak raportu to „niezweryfikowane”, nigdy „pass”.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const MUTATION_THRESHOLD = 90;
const suites = [
  ['Testy agenta', 'agent'],
  ['Akceptacyjne', 'acceptance'],
  ['Właściwości', 'properties'],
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
  const statuses = Object.values(mutation.files).flatMap((file) => file.mutants.map((mutant) => mutant.status));
  const count = (...names) => statuses.filter((status) => names.includes(status)).length;
  const killed = count('Killed', 'Timeout');
  const all = killed + count('Survived', 'NoCoverage');
  const score = all === 0 ? 0 : (100 * killed) / all;
  const ignored = count('Ignored');
  const status = score >= MUTATION_THRESHOLD && ignored === 0 ? '✅ pass' : '❌ fail';
  rows.push(`| Mutacje | ${status} | ${score.toFixed(2)}% (${killed} z ${all}), próg ${MUTATION_THRESHOLD}%, wyłączone: ${ignored} |`);
} else {
  rows.push(missing('Mutacje'));
}

// Wynik bramki ewaluacji. Brak pliku znaczy, że bramka nie doszła do końca.
const evaluation = read('reports/eval-gate.json');
const icons = { pass: '✅', fail: '❌', niezweryfikowane: '❔' };
rows.push(
  evaluation ? `| Ewaluacja modelu | ${icons[evaluation.status]} ${evaluation.status} | ${evaluation.details} |` : missing('Ewaluacja modelu'),
);

const tested = existsSync('reports/tested-sha.txt') ? readFileSync('reports/tested-sha.txt', 'utf8').trim() : '';
const expected = process.env.EXPECTED_SHA ?? '';
if (!tested || !expected) rows.unshift(missing('Właściwa wersja'));
else rows.unshift(`| Właściwa wersja | ${tested === expected ? '✅ pass' : '❌ fail'} | testowany commit ${tested.slice(0, 7)} |`);

const markdown = ['## Pakiet dowodów', '', '| Warstwa | Wynik | Szczegóły |', '| --- | --- | --- |', ...rows, ''].join('\n');
writeFileSync('evidence.md', markdown);
console.log(markdown);