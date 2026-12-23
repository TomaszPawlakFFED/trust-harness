// Zasiewa błąd w specyfikacji: „w górę” zamienia na „do najbliższego grosza”, spójnie we wszystkich miejscach.
// Uruchamiaj tylko na gałęzi experiment/day4-seeded-bug, z głównego folderu repo.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const BRANCH = 'experiment/day4-seeded-bug';
const current = execSync('git branch --show-current', { encoding: 'utf8' }).trim();
if (current !== BRANCH) {
  console.error(`STOP: jesteś na gałęzi „${current}”. Najpierw: git switch ${BRANCH}`);
  process.exit(1);
}

const changes = {
  'spec/fee-calculator.md': [
    [
      'zaokrągla się w górę do pełnego grosza, np. 2,8712 zł → 2,88 zł.',
      'zaokrągla się do najbliższego grosza, a równe pół grosza w górę, np. 2,8712 zł → 2,87 zł.',
    ],
    ['| 2,88 zł | 146,44 zł |', '| 2,87 zł | 146,43 zł |'],
    ['2,8712 zł, w górę do 2,88 zł', '2,8712 zł, zaokrąglone do 2,87 zł'],
    ['7,178 zł, w górę do 7,18 zł', '7,178 zł, zaokrąglone do 7,18 zł'],
    ['| 2,01 zł | 102,02 zł |', '| 2,00 zł | 102,01 zł |'],
    ['2,0002 zł, w górę do 2,01 zł, powyżej minimum', '2,0002 zł, zaokrąglone do 2,00 zł, równe minimum'],
    ['20,0005 zł, w górę do 20,01 zł, obniżone do maksimum', '20,0005 zł, zaokrąglone do 20,00 zł, równe maksimum'],
    ['Wtedy *g* ≤ opłata < *g* + 0,01 zł.', 'Wtedy opłata różni się od *g* najwyżej o 0,005 zł.'],
    ['bo `146.44 - 143.56` daje `2.8799999999999955`', 'bo `146.43 - 143.56` daje `2.8700000000000045`'],
  ],
  'spec/openapi.yaml': [
    ['zaokrągleniu w górę do pełnego grosza', 'zaokrągleniu do najbliższego grosza'],
    ['2,8712 zł, w górę do 2,88 zł', '2,8712 zł, zaokrąglone do 2,87 zł'],
    ['{ fee: 2.88, total: 146.44 }', '{ fee: 2.87, total: 146.43 }'],
  ],
};

let missing = 0;
for (const [file, pairs] of Object.entries(changes)) {
  let text = readFileSync(file, 'utf8');
  for (const [before, after] of pairs) {
    if (text.includes(before)) text = text.replace(before, () => after);
    else if (!text.includes(after)) {
      missing += 1;
      console.error(`NIE ZNALAZŁEM w ${file}: ${before}`);
    }
  }
  writeFileSync(file, text);
}
console.log(missing === 0 ? 'Gotowe: błąd zasiany w spec/.' : `Uwaga: ${missing} fragmentów nie pasuje. Wklej to Claude'owi.`);
process.exitCode = missing === 0 ? 0 : 1;