import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { calculateFee } from '../../src/fee-calculator.js';

// Testy właściwości napisane ze spec/fee-calculator.md (N1, N2, N3, R15), bez czytania implementacji.
// Zamiast konkretnych przykładów opisują regułę, a fast-check losuje dane i szuka kontrprzykładu.
// Uwaga: od wersji 5 fc.assert jest asynchroniczne. Bez „await” Vitest oznaczyłby test jako zielony,
// a złamaną regułę zgłosił tylko jako osobny błąd „Unhandled Rejection”.

const RATE_PERCENT = { Karta: 2, Blik: 0, Przelew: 5, Gotówka: 2 } as const;
type Method = keyof typeof RATE_PERCENT;

// Losujemy całe grosze (0,01–10 000,00 zł), żeby każda kwota była poprawna według R1 i R2.
// Powyżej 1000 zł opłata zwykle stoi na 20 zł, więc większość losowań zostaje niżej, gdzie coś się zmienia.
const groszeArb = fc.oneof(
  { weight: 3, arbitrary: fc.integer({ min: 1, max: 100_000 }) },
  { weight: 1, arbitrary: fc.integer({ min: 1, max: 1_000_000 }) },
);
const methodArb = fc.constantFrom<Method>('Karta', 'Blik', 'Przelew', 'Gotówka');

// Krok 1 z sekcji „Niezmienniki”: kwota musi być pełnym groszem. Krok 2: zamiana na całkowite grosze.
function toGrosze(value: number): number {
  expect(Math.round(value * 100) / 100, `${value} nie jest pełnym groszem`).toBe(value);
  return Math.round(value * 100);
}

function calculate(grosze: number, method: Method) {
  const result = calculateFee(grosze / 100, method);
  if (!('fee' in result)) throw new Error(`Poprawne wejście odrzucone: ${JSON.stringify(result)}`);
  return { fee: toGrosze(result.fee), total: toGrosze(result.total) };
}

describe('Niezmienniki kalkulatora opłat', () => {
  it('N1: suma = kwota koszyka + opłata (+ 5 zł dla gotówki)', async () => {
    await fc.assert(
      fc.property(groszeArb, methodArb, (grosze, method) => {
        const { fee, total } = calculate(grosze, method);
        const surcharge = method === 'Gotówka' ? 500 : 0;
        expect(total - grosze).toBe(fee + surcharge);
      }),
      { numRuns: 10_000 },
    );
  });

  it('N2: opłata jest najmniejszym pełnym groszem nie niższym niż opłata naliczona w limitach', async () => {
    await fc.assert(
      fc.property(groszeArb, methodArb, (grosze, method) => {
        const { fee } = calculate(grosze, method);
        // Setne części grosza, żeby liczyć wyłącznie na liczbach całkowitych.
        const g = Math.min(Math.max(grosze * RATE_PERCENT[method], 20_000), 200_000);
        expect(fee * 100).toBeGreaterThanOrEqual(g);
        expect(fee * 100).toBeLessThan(g + 100);
      }),
      { numRuns: 10_000 },
    );
  });

  it('N3: większa kwota koszyka nigdy nie daje niższej opłaty', async () => {
    await fc.assert(
      fc.property(groszeArb, groszeArb, methodArb, (a, b, method) => {
        const lower = calculate(Math.min(a, b), method);
        const higher = calculate(Math.max(a, b), method);
        expect(lower.fee).toBeLessThanOrEqual(higher.fee);
      }),
      { numRuns: 10_000 },
    );
  });
});

describe('Dowolne wejście', () => {
  // Połowa danych jest poprawna, żeby dziwna metoda płatności trafiała też na dobrą kwotę (i odwrotnie).
  const amountArb = fc.oneof(groszeArb.map((grosze) => grosze / 100), fc.anything());

  it('R15: funkcja nigdy nie rzuca wyjątku i zwraca albo wynik, albo błąd', async () => {
    await fc.assert(
      fc.property(amountArb, fc.oneof(methodArb, fc.anything()), (amount, method) => {
        const keys = Object.keys(calculateFee(amount, method)).sort().join();
        expect(['fee,total', 'fee,surcharge,total', 'code,error']).toContain(keys);
      }),
      { numRuns: 10_000 },
    );
  });
});