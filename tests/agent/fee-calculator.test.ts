import { describe, expect, it } from 'vitest';
import { calculateFee, type FeeSuccess } from '../../src/fee-calculator.js';

const EMPTY = { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
const INVALID = { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
const OUT_OF_RANGE = { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' };
const UNKNOWN_METHOD = { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };
const SURCHARGE = { label: 'Dodatkowa opłata', amount: 5 };

describe('przykłady ze specyfikacji', () => {
  it.each([
    [1, 143.56, 'Karta', { fee: 2.88, total: 146.44 }],
    [2, 143.56, 'Przelew', { fee: 7.18, total: 150.74 }],
    [3, 200, 'Gotówka', { fee: 4, total: 209, surcharge: SURCHARGE }],
    [4, 100, 'Blik', { fee: 2, total: 102 }],
    [5, 50, 'Karta', { fee: 2, total: 52 }],
    [6, 1000, 'Przelew', { fee: 20, total: 1020 }],
    [7, 0, 'Karta', OUT_OF_RANGE],
    [8, -10, 'Karta', INVALID],
    [9, 143.567, 'Karta', INVALID],
    [10, 143.56, 'Czek', UNKNOWN_METHOD],
    [11, 100.5, 'Karta', { fee: 2.01, total: 102.51 }],
    [12, 64.01, 'Karta', { fee: 2, total: 66.01 }],
    [13, 100, 'Karta', { fee: 2, total: 102 }],
    [14, 100.01, 'Karta', { fee: 2.01, total: 102.02 }],
    [15, 399.8, 'Przelew', { fee: 19.99, total: 419.79 }],
    [16, 400, 'Przelew', { fee: 20, total: 420 }],
    [17, 400.01, 'Przelew', { fee: 20, total: 420.01 }],
    [18, 50, 'Gotówka', { fee: 2, total: 57, surcharge: SURCHARGE }],
    [19, 1000, 'Gotówka', { fee: 20, total: 1025, surcharge: SURCHARGE }],
    [20, 0.01, 'Karta', { fee: 2, total: 2.01 }],
    [21, 0.01, 'Gotówka', { fee: 2, total: 7.01, surcharge: SURCHARGE }],
    [22, 10000, 'Przelew', { fee: 20, total: 10020 }],
    [23, 10000, 'Gotówka', { fee: 20, total: 10025, surcharge: SURCHARGE }],
  ])('przykład %i: %d, %s', (_nr, amount, method, expected) => {
    // toStrictEqual wykrywa też nadmiarowe pola ustawione na undefined (R15).
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });
});

describe('kwota koszyka', () => {
  it.each([[undefined], [null], ['']])('R12: %j to brak kwoty', (amount) => {
    expect(calculateFee(amount, 'Karta')).toStrictEqual(EMPTY);
  });

  it.each([
    ['tekst z liczbą', '143.56'],
    ['same spacje', '   '],
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['-Infinity', -Infinity],
    ['true', true],
    ['obiekt', {}],
    ['pusta tablica', []],
    ['tablica z liczbą', [100]],
    ['bigint', 100n],
    ['obiekt Number', new Number(100)],
    ['symbol', Symbol('100')],
    ['mała ujemna', -0.01],
    ['3 miejsca, tuż pod minimum', 0.009],
    ['3 miejsca, tuż nad maksimum', 10000.001],
    ['bardzo mała', 1e-7],
    ['4 miejsca', 100.0001],
  ])('R9: %s nie spełnia warunku', (_name, amount) => {
    expect(calculateFee(amount, 'Karta')).toStrictEqual(INVALID);
  });

  it.each([[-0], [0], [10000.01], [1e21], [Number.MAX_VALUE]])(
    'R11: %d jest spoza zakresu',
    (amount) => {
      expect(calculateFee(amount, 'Karta')).toStrictEqual(OUT_OF_RANGE);
    },
  );

  it('R1: liczy się wartość odczytana jako number, a nie zapis', () => {
    const expected = { fee: 2.88, total: 146.44 };
    expect(calculateFee(Number('143.560'), 'Karta')).toStrictEqual(expected);
    expect(calculateFee(Number('143.560000000000001'), 'Karta')).toStrictEqual(expected);
  });
});

describe('metoda płatności', () => {
  it.each([
    ['karta', 'Karta'],
    ['KARTA', 'Karta'],
    ['bLiK', 'Blik'],
    ['PRZELEW', 'Przelew'],
    ['gotówka', 'Gotówka'],
    ['GOTÓWKA', 'Gotówka'],
  ])('R3: %s to %s', (method, canonical) => {
    const result = calculateFee(300, method);
    expect(result).toHaveProperty('fee');
    expect(result).toStrictEqual(calculateFee(300, canonical));
  });

  it.each([
    ['brak', undefined],
    ['null', null],
    ['pusty tekst', ''],
    ['bez polskiego znaku', 'Gotowka'],
    ['spacje wokół', ' Karta '],
    ['nowa linia na końcu', 'Karta\n'],
    ['ó z dwóch znaków Unicode', 'Goto\u0301wka'],
    ['znak kelwina zamiast K', '\u212Aarta'],
    ['tablica z nazwą', ['Karta']],
    ['obiekt String', new String('Karta')],
    ['liczba', 1],
    ['nazwa z prototypu obiektu', 'constructor'],
  ])('R10: %s to nieznana metoda', (_name, method) => {
    expect(calculateFee(100, method)).toStrictEqual(UNKNOWN_METHOD);
  });
});

describe('R13: kolejność błędów', () => {
  it.each([
    ['R12 przed R10', undefined, 'Czek', EMPTY],
    ['R9 przed R11', 10000.567, 'Karta', INVALID],
    ['R9 przed R10', '143.56', 'Czek', INVALID],
    ['R9 przed R11 i R10', 10000.567, undefined, INVALID],
    ['R11 przed R10', 0, 'Czek', OUT_OF_RANGE],
  ])('%s', (_name, amount, method, expected) => {
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });
});

describe('niezmienniki dla każdej poprawnej kwoty koszyka', () => {
  const isWholeGrosz = (x: number) => Math.round(x * 100) / 100 === x;
  const toGrosze = (x: number) => Math.round(x * 100);

  it.each([
    ['Karta', 2, 0],
    ['Blik', 0, 0],
    ['Przelew', 5, 0],
    ['Gotówka', 2, 500],
  ])('N1, N2, N3: %s', (method, percent, surcharge) => {
    const violations: string[] = [];
    let previousFee = 0;

    // Do 1000 zł grosz po groszu. Wyżej opłata się już nie zmienia, więc wystarczy co 97 groszy.
    for (let grosze = 1; grosze <= 1_000_000; grosze += grosze < 100_000 ? 1 : 97) {
      const result = calculateFee(grosze / 100, method) as FeeSuccess;
      const fee = toGrosze(result.fee);

      const n1 =
        isWholeGrosz(result.fee) &&
        isWholeGrosz(result.total) &&
        toGrosze(result.total) - grosze === fee + surcharge &&
        toGrosze(result.surcharge?.amount ?? 0) === surcharge &&
        'surcharge' in result === surcharge > 0;
      // N2 w setnych częściach grosza, żeby pozostać przy liczbach całkowitych.
      const limited = Math.min(Math.max(grosze * percent, 200_00), 2000_00);
      const n2 = limited <= fee * 100 && fee * 100 < limited + 100;
      const n3 = previousFee <= fee;

      if (!n1 || !n2 || !n3) {
        violations.push(`${grosze / 100}: ${JSON.stringify(result)} N1=${n1} N2=${n2} N3=${n3}`);
      }
      previousFee = fee;
    }

    expect(violations).toEqual([]);
  });
});
