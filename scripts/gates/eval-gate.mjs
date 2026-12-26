// Bramka ewaluacji: czyta zapisany wynik i decyduje, czy PR może przejść. Modelu nie uruchamia.
// Użycie: node scripts/gates/eval-gate.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { rulesHash, testHash } from '../../experiments/week2-eval/fingerprint.mjs';

const RESULTS = 'experiments/week2-eval/results.json';
const CONFIG = 'experiments/week2-eval/promptfooconfig.yaml';
const MIN_PERCENT = 90; // co najmniej tyle dobrych odpowiedzi razem
// Drugi warunek: żadne zadanie nie może mieć 0 dobrych odpowiedzi (stały błąd).

function judge() {
  const unverified = (details) => ({ status: 'niezweryfikowane', details });

  let saved;
  try {
    saved = JSON.parse(readFileSync(RESULTS, 'utf8'));
  } catch {
    return unverified('brak zapisanego wyniku albo plik jest uszkodzony');
  }

  // 1. Czy wynik dotyczy dzisiejszych reguł i dzisiejszego testu?
  if (saved.rulesHash !== rulesHash()) return unverified('reguły w specyfikacji zmieniły się po ewaluacji');
  if (saved.testHash !== testHash()) return unverified('zadania, pytanie albo ocenianie zmieniły się po ewaluacji');

  // 2. Czy wynik jest kompletny: każde zadanie, tyle razy, ile trzeba?
  const { tests, evaluateOptions } = parse(readFileSync(CONFIG, 'utf8'));
  const tasks = new Map((saved.tasks ?? []).map((task) => [task.name, task]));
  const isComplete = ({ description }) => {
    const { passed, answered } = tasks.get(description) ?? {};
    return answered === evaluateOptions.repeat && Number.isInteger(passed) && passed >= 0 && passed <= answered;
  };
  const incomplete = tests.filter((test) => !isComplete(test));
  if (incomplete.length > 0) return unverified(`brak pełnego wyniku dla zadań: ${incomplete.length} z ${tests.length}`);

  // 3. Czy wynik jest dość dobry? Sumę liczymy z zadań, nie ufamy polu "good".
  const results = tests.map(({ description }) => tasks.get(description));
  const good = results.reduce((sum, { passed }) => sum + passed, 0);
  const all = tests.length * evaluateOptions.repeat;
  const alwaysWrong = results.filter(({ passed }) => passed === 0);
  const percent = (100 * good) / all;
  return {
    status: percent >= MIN_PERCENT && alwaysWrong.length === 0 ? 'pass' : 'fail',
    details: `${good} z ${all} (${percent.toFixed(1).replace('.', ',')}%), próg ${MIN_PERCENT}%, stałe błędy: ${alwaysWrong.length}`,
    alwaysWrong: alwaysWrong.map(({ name }) => name),
  };
}

const result = judge();
mkdirSync('reports', { recursive: true });
writeFileSync('reports/eval-gate.json', `${JSON.stringify(result, null, 2)}\n`);

console.log(`Ewaluacja: ${result.status}. ${result.details}`);
for (const name of result.alwaysWrong ?? []) console.log(`Stały błąd: ${name}`);
if (result.status !== 'pass') {
  if (process.env.GITHUB_ACTIONS) console.log(`::error::Ewaluacja: ${result.status}. ${result.details}`);
  process.exitCode = 1; // „niezweryfikowane” też blokuje
}
