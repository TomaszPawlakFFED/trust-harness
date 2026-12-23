import { describe, expect, it } from 'vitest';
import { calculateFee, type FeeSuccess } from '../../src/fee-calculator.js';

const EMPTY = { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
const INVALID = { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
const OUT_OF_RANGE = { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' };
const UNKNOWN_METHOD = { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };
const SURCHARGE = { label: 'Dodatkowa opłata', amount: 5 };

describe('przykłady ze specyfikacji', () => {
  it.each([
    [1, 143.56, 'Karta', 2.87, 146.43],
    [2, 143.56, 'Przelew', 7.18, 150.74],
    [4, 100, 'Blik', 2, 102],
    [5, 50, 'Karta', 2, 52],
    [6, 1000, 'Przelew', 20, 1020],
    [11, 100.5, 'Karta', 2.01, 102.51],
    [12, 64.01, 'Karta', 2, 66.01],
    [13, 100, 'Karta', 2, 102],
    [14, 100.01, 'Karta', 2, 102.01],
    [15, 399.8, 'Przelew', 19.99, 419.79],
    [16, 400, 'Przelew', 20, 420],
    [17, 400.01, 'Przelew', 20, 420.01],
  ])('%i: %d zł, %s', (_nr, amount, method, fee, total) => {
    expect(calculateFee(amount, method)).toStrictEqual({ fee, total });
  });

  it.each([
    [3, 200, 4, 209],
    [18, 50, 2, 57],
    [19, 1000, 20, 1025],
  ])('%i: %d zł, Gotówka', (_nr, amount, fee, total) => {
    expect(calculateFee(amount, 'Gotówka')).toStrictEqual({ fee, total, surcharge: SURCHARGE });
  });

  it.each([
    [7, 0, 'Karta', OUT_OF_RANGE],
    [8, -10, 'Karta', INVALID],
    [9, 143.567, 'Karta', INVALID],
    [10, 143.56, 'Czek', UNKNOWN_METHOD],
  ])('%i: %d zł, %s jest odrzucone', (_nr, amount, method, expected) => {
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });
});

describe('R4: zaokrąglanie', () => {
  it.each([
    ['tuż poniżej pół grosza w dół', 100.24, 'Karta', 2, 102.24],
    ['pół grosza w górę (Karta)', 100.25, 'Karta', 2.01, 102.26],
    ['pół grosza w górę (Przelew)', 50.1, 'Przelew', 2.51, 52.61],
    ['poniżej pół grosza w dół (Przelew)', 50.09, 'Przelew', 2.5, 52.59],
  ])('%s', (_name, amount, method, fee, total) => {
    expect(calculateFee(amount, method)).toStrictEqual({ fee, total });
  });
});

describe('R3: nazwa metody', () => {
  it.each(['karta', 'KARTA', 'kArTa', 'blik', 'BLIK', 'przelew', 'PRZELEW'])('przyjmuje %s', (method) => {
    expect(calculateFee(100, method)).toHaveProperty('fee');
  });

  it.each(['gotówka', 'GOTÓWKA', 'gotÓwka'])('przyjmuje %s', (method) => {
    expect(calculateFee(100, method)).toStrictEqual({ fee: 2, total: 107, surcharge: SURCHARGE });
  });

  it.each([
    ['brak', undefined],
    ['null', null],
    ['pusty tekst', ''],
    ['bez polskiego znaku', 'Gotowka'],
    ['spacje', ' Karta '],
    ['znak nowej linii na końcu', 'Karta\n'],
    ['tekst przed nazwą', 'xKarta'],
    ['„ó” z dwóch znaków Unicode', 'Gotówka'.normalize('NFD')],
    ['znak kelwina zamiast K', '\u212Aarta'],
    ['liczba', 1],
    ['tablica z nazwą', ['Karta']],
    ['nazwa pola prototypu', 'constructor'],
  ])('R10: %s', (_name, method) => {
    expect(calculateFee(100, method)).toStrictEqual(UNKNOWN_METHOD);
  });
});

describe('odrzucona kwota koszyka', () => {
  it.each([[undefined], [null], ['']])('R12: %j', (amount) => {
    expect(calculateFee(amount, 'Karta')).toStrictEqual(EMPTY);
  });

  it.each([
    ['143.56'], ['   '], ['abc'], [NaN], [Infinity], [-Infinity], [-0.01], [-0.001], [0.001], [1e-7],
    [100.001], [1000.001], [true], [[]], [[100]], [{}], [100n], [Symbol('x')],
  ])('R9: %o', (amount) => {
    expect(calculateFee(amount, 'Karta')).toStrictEqual(INVALID);
  });

  it.each([[0], [-0], [0.01], [49.99], [1000.01], [1e21], [Number.MAX_VALUE]])('R11: %d', (amount) => {
    expect(calculateFee(amount, 'Karta')).toStrictEqual(OUT_OF_RANGE);
  });
});

describe('R13: kolejność sprawdzania', () => {
  it.each([
    ['brak kwoty i metody', undefined, undefined, EMPTY],
    ['za dużo miejsc i poza zakresem', 10.567, 'Karta', INVALID],
    ['zła kwota i nieznana metoda', 'x', 'Czek', INVALID],
    ['poza zakresem i nieznana metoda', 10, 'Czek', OUT_OF_RANGE],
  ])('%s', (_name, amount, method, expected) => {
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });
});

describe.each([
  ['Karta', 2, 0],
  ['Blik', 0, 0],
  ['Przelew', 5, 0],
  ['Gotówka', 2, 500],
])('niezmienniki N1–N3 dla każdej kwoty: %s', (method, percent, surchargeGrosze) => {
  it('są spełnione', () => {
    const broken: unknown[] = [];
    let previousFee = 0;
    for (let grosze = 5000; grosze <= 100000; grosze++) {
      const amount = grosze / 100;
      const result = calculateFee(amount, method) as FeeSuccess;
      const fee = Math.round(result.fee * 100);
      const total = Math.round(result.total * 100);
      // Setne części grosza, żeby porównanie w N2 było dokładne.
      const limited = Math.min(Math.max(grosze * percent, 20000), 200000);
      const holds =
        fee / 100 === result.fee &&
        total / 100 === result.total &&
        total - grosze === fee + surchargeGrosze &&
        Math.abs(fee * 100 - limited) <= 50 &&
        fee >= previousFee;
      if (!holds) broken.push({ amount, result });
      previousFee = fee;
    }
    expect(broken).toStrictEqual([]);
  });
});
