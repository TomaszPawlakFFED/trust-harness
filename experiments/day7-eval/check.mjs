// Ocenia odpowiedź: czy to czysty JSON i czy każde pole zgadza się co do grosza.
import { isDeepStrictEqual } from 'node:util';

export default function check(output, { vars }) {
  let answer;
  try {
    answer = JSON.parse(String(output).trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
  } catch {
    return { pass: false, score: 0, reason: `To nie jest JSON: ${String(output).slice(0, 100)}` };
  }
  const expected = JSON.parse(vars.expected);
  const pass = isDeepStrictEqual(answer, expected);
  return { pass, score: pass ? 1 : 0, reason: pass ? 'zgodne' : `Jest ${JSON.stringify(answer)}, ma być ${vars.expected}` };
}
