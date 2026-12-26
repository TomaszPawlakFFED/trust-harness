// Sprawdza sam test, zanim ocenimy model. Nie uruchamia modelu.
// Użycie: node experiments/week2-eval/verify.mjs
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { parse } from 'yaml';
import { calculateFee } from '../../src/fee-calculator.ts';
import check from '../day7-eval/check.mjs';

const { tests } = parse(readFileSync(new URL('promptfooconfig.yaml', import.meta.url), 'utf8'));
let problems = 0;
const problem = (name, text) => {
  problems += 1;
  console.log(`ŹLE  ${name}\n     ${text}`);
};

for (const { description, vars } of tests) {
  const expected = JSON.parse(vars.expected);

  // 1. Czy oczekiwany wynik zgadza się z kalkulatorem?
  const result = calculateFee(vars.amount === '' ? undefined : Number(vars.amount), vars.method);
  const actual = 'code' in result ? { code: result.code } : { fee: result.fee, total: result.total };
  if (!isDeepStrictEqual(actual, expected)) problem(description, `zadanie: ${vars.expected}, kalkulator: ${JSON.stringify(actual)}`);

  // 2. Czy sprawdzający przepuszcza dobrą odpowiedź, a zatrzymuje złą o jeden grosz albo ze złym kodem?
  const wrong = 'code' in expected ? { code: 'INNY_KOD' } : { ...expected, fee: Math.round(expected.fee * 100 + 1) / 100 };
  if (!check(vars.expected, { vars }).pass) problem(description, 'sprawdzający odrzucił dobrą odpowiedź');
  if (check(JSON.stringify(wrong), { vars }).pass) problem(description, `sprawdzający przepuścił złą odpowiedź ${JSON.stringify(wrong)}`);
}

console.log(`Zadania: ${tests.length}, problemy: ${problems}`);
if (problems > 0) process.exitCode = 1;
