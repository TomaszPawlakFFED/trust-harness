// Liczy wynik mutacyjny każdego pliku z raportu Strykera.
export const MUTATION_THRESHOLD = 90;

export function scoreByFile(report) {
  return Object.entries(report.files).map(([file, { mutants }]) => {
    const count = (...names) => mutants.filter(({ status }) => names.includes(status)).length;
    const killed = count('Killed', 'Timeout');
    const all = killed + count('Survived', 'NoCoverage');
    const score = all === 0 ? 0 : (100 * killed) / all;
    const ignored = count('Ignored');
    return { file, killed, all, score, ignored, passed: score >= MUTATION_THRESHOLD && ignored === 0 };
  });
}
