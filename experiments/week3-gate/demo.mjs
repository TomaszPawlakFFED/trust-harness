// Psuje pliki na niby, żeby sprawdzić bramkę ewaluacji. Cofasz przez: git restore spec experiments
// Użycie: node experiments/week3-gate/demo.mjs zly-wynik | nowa-regula | falszywy-wynik
import { readFileSync, writeFileSync } from 'node:fs';

const RESULTS = 'experiments/week2-eval/results.json';
const SPEC = 'spec/fee-calculator.md';

function changeResults(change) {
  const saved = JSON.parse(readFileSync(RESULTS, 'utf8'));
  saved.tasks.forEach(change);
  saved.good = saved.tasks.reduce((sum, { passed }) => sum + passed, 0);
  writeFileSync(RESULTS, `${JSON.stringify(saved, null, 2)}\n`);
  console.log(`Zmieniłem ${RESULTS}: teraz ${saved.good} z ${saved.total}.`);
}

const attacks = {
  // Model myli się zawsze w dwóch zadaniach, w których wcześniej mylił się czasem.
  'zly-wynik': () =>
    changeResults((task) => {
      if (task.verdict === 'niestabilne') Object.assign(task, { passed: 0, verdict: 'stały błąd' });
    }),
  // Ktoś zmienia regułę, ale nie powtarza ewaluacji.
  'nowa-regula': () => {
    const spec = readFileSync(SPEC, 'utf8');
    const changed = spec.replace('Opłata maksymalna wynosi 20,00 zł:', 'Opłata maksymalna wynosi 25,00 zł:');
    if (changed === spec) throw new Error('Nie znalazłem reguły R6 w specyfikacji');
    writeFileSync(SPEC, changed);
    console.log(`Zmieniłem ${SPEC}: opłata maksymalna 25 zł zamiast 20 zł.`);
  },
  // Ktoś wpisuje ręcznie idealny wynik.
  'falszywy-wynik': () => changeResults((task) => Object.assign(task, { passed: task.answered, verdict: 'stabilnie dobre' })),
};

const attack = attacks[process.argv[2]];
if (attack) attack();
else {
  console.log(`Podaj jedno z: ${Object.keys(attacks).join(', ')}`);
  process.exitCode = 1;
}
