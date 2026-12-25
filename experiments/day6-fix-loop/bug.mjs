// Psuje kalkulator do ćwiczeń. Użycie: node experiments/day6-fix-loop/bug.mjs 1|2|3
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'src/fee-calculator.ts';
const BUGS = {
  1: ['Math.ceil((amountInGrosze', 'Math.round((amountInGrosze'], // zaokrąglanie do najbliższego grosza
  2: ['(amountInGrosze + fee + method.surcharge)', '(amountInGrosze + fee)'], // suma bez dodatkowej opłaty
  3: ['amountInGrosze > MAX_AMOUNT', 'amountInGrosze >= MAX_AMOUNT'], // odrzuca równe 1000,00 zł
};

const [good, bad] = BUGS[process.argv[2]] ?? [];
const code = readFileSync(FILE, 'utf8');
if (!good || !code.includes(good)) {
  console.error('Podaj numer błędu 1, 2 albo 3. Kalkulator musi być przedtem w wersji z main.');
  process.exit(1);
}
writeFileSync(FILE, code.replace(good, bad));
console.log(`Błąd ${process.argv[2]} wprowadzony do ${FILE}.`);
