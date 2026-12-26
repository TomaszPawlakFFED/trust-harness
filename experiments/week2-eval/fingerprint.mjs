// Odciski: krótkie skróty treści plików. Zmieni się treść, zmieni się odcisk.
// Po nich bramka poznaje, że zapisany wynik dotyczy starych reguł albo starego testu.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Windows i Linux inaczej kończą linie, dlatego najpierw ujednolicamy zapis.
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);

// Dokładnie te reguły, które dostaje model.
export function rulesHash() {
  const spec = read('../../spec/fee-calculator.md');
  return hash(spec.slice(spec.indexOf('## Reguły biznesowe'), spec.indexOf('## Przykłady')));
}

// Zadania, sposób pytania modelu i sposób oceniania.
export function testHash() {
  return hash(['promptfooconfig.yaml', 'provider.mjs', '../day7-eval/check.mjs'].map(read).join('\n'));
}
