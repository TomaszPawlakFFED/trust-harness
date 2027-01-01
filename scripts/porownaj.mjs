// Uruchamia 5 zbiorów testów na kilku wersjach z gita i pokazuje wyniki obok siebie.
// Użycie: node scripts/porownaj.mjs <wersja-wzorcowa> <wersja> [<wersja>...]
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SUITES = ['agent', 'acceptance', 'properties', 'integration', 'contract'];
const versions = process.argv.slice(2);
if (versions.length < 2) {
  console.error('Podaj co najmniej dwie wersje, np.: node scripts/porownaj.mjs main moja-galaz');
  process.exit(1);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
// Foldery leżą w repo, więc wszystkie wersje korzystają z tych samych bibliotek z node_modules.
const WORK = resolve('reports', 'porownanie');
const VITEST = resolve('node_modules', 'vitest', 'vitest.mjs');

function runSuite(folder, suite) {
  const output = join(folder, `wynik-${suite}.json`);
  const args = [VITEST, 'run', `tests/${suite}`, '--reporter=json', `--outputFile=${output}`];
  return new Promise((done) => {
    spawn(process.execPath, args, { cwd: folder, stdio: 'ignore' }).on('close', (code) => {
      // Brak raportu albo zero testów to „niezweryfikowane”, nigdy „zielone”.
      const report = existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')) : undefined;
      if (!report || report.numPassedTests + report.numFailedTests === 0) return done({ text: '❔ niezweryfikowane', names: [] });
      const names = report.testResults.flatMap(({ assertionResults }) =>
        assertionResults.filter(({ status }) => status === 'failed').map(({ fullName }) => fullName),
      );
      const all = report.numPassedTests + report.numFailedTests;
      if (report.numFailedTests > 0) return done({ text: `❌ ${report.numFailedTests} z ${all} czerwone`, names });
      done({ text: code === 0 ? `✅ ${all} zielonych` : '❌ błąd poza testami', names });
    });
  });
}

const results = [];
mkdirSync(WORK, { recursive: true });
for (const [index, version] of versions.entries()) {
  const folder = join(WORK, String(index + 1));
  rmSync(folder, { recursive: true, force: true });
  git('worktree', 'prune');
  const commit = git('rev-parse', '--short', `${version}^{commit}`);
  git('worktree', 'add', '--detach', folder, commit);
  try {
    console.log(`Sprawdzam ${version} (${commit})...`);
    const runs = await Promise.all(SUITES.map((suite) => runSuite(folder, suite)));
    results.push({ version, commit, runs });
  } finally {
    git('worktree', 'remove', '--force', folder);
  }
}

const table = [
  `| Zbiór | ${results.map(({ version, commit }) => `${version} (${commit})`).join(' | ')} |`,
  `| --- |${' --- |'.repeat(results.length)}`,
  ...SUITES.map((suite, i) => `| ${suite} | ${results.map(({ runs }) => runs[i].text).join(' | ')} |`),
];
const details = results.flatMap(({ version, runs }) =>
  runs.flatMap(({ names }, i) => (names.length > 0 ? [`\n**${version}, ${SUITES[i]}:**`, ...names.map((name) => `- ${name}`)] : [])),
);
writeFileSync('reports/porownanie.md', [...table, ...details, ''].join('\n'));
console.log(`\n${table.join('\n')}\n\nNazwy czerwonych testów: reports/porownanie.md`);
