import { readFileSync, readdirSync } from 'node:fs';

const files = readdirSync('.').filter(f => /^run-\d+\.txt$/.test(f))
  .sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
const fees = {};
let broken = 0;

for (const f of files) {
  const raw = readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim();
  const problems = [];
  let obj;
  try { obj = JSON.parse(raw); } catch { problems.push('to nie jest czysty JSON'); }
  if (obj) {
    const keys = Object.keys(obj).sort().join(',');
    if (keys !== 'amount,currency,fee,rounding') problems.push(`klucze: ${keys}`);
    if (typeof obj.amount !== 'number') problems.push('amount nie jest liczbą');
    if (typeof obj.fee !== 'number') problems.push('fee nie jest liczbą');
    if (obj.currency !== 'PLN') problems.push('currency ≠ PLN');
    if (!['up', 'half-up', 'down'].includes(obj.rounding)) problems.push(`rounding: ${obj.rounding}`);
    fees[`${obj.fee} (${obj.rounding})`] = (fees[`${obj.fee} (${obj.rounding})`] ?? 0) + 1;
  }
  if (problems.length) broken++;
  console.log(f.padEnd(11), problems.length ? 'BŁĄD: ' + problems.join('; ') : 'OK');
}
console.log(`\nŁamie schemat: ${broken}/${files.length}`);
console.log('Rozkład wyników:', fees);