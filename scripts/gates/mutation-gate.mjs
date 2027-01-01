// Bramka: każdy plik z pieniędzmi ma mieć co najmniej 90%. Średnia ze wszystkich plików ukrywa najsłabszy.
import { existsSync, readFileSync } from 'node:fs';
import { MUTATION_THRESHOLD, scoreByFile } from './mutation-score.mjs';

const REPORT = 'reports/mutation/acceptance.json';
// Plik, który zniknie z raportu, to „niezweryfikowane”, a nie „pass”.
const REQUIRED = ['src/fee-calculator.ts', 'src/cart.ts', 'src/receipt.ts', 'src/checkout.ts'];

if (!existsSync(REPORT)) {
  console.error(`❔ Brak raportu ${REPORT}: wynik niezweryfikowany.`);
  process.exit(1);
}

const scores = scoreByFile(JSON.parse(readFileSync(REPORT, 'utf8')));
let failed = false;
console.log(`\nWynik każdego pliku, próg ${MUTATION_THRESHOLD}%:`);
for (const file of REQUIRED) {
  const result = scores.find((score) => score.file === file);
  if (!result) {
    console.log(`❔ ${file}: brak w raporcie, niezweryfikowane`);
    failed = true;
    continue;
  }
  const { score, killed, all, ignored, passed } = result;
  const note = ignored > 0 ? `, wyłączone: ${ignored}` : '';
  console.log(`${passed ? '✅' : '❌'} ${file}: ${score.toFixed(2)}% (wykryte ${killed} z ${all})${note}`);
  if (!passed) failed = true;
}
if (failed) console.log('\nLista niewykrytych zmian: reports/mutation/acceptance.html');
process.exit(failed ? 1 : 0);
