import { describe, expect, it } from 'vitest';
 import { calculateFee } from '../../src/fee-calculator.js';

// Testy akceptacyjne napisane wyłącznie na podstawie spec/fee-calculator.md i spec/interface.md,
// przed powstaniem implementacji. toStrictEqual wykrywa też pola, których w wyniku być nie powinno (R15).

const surcharge = { label: 'Dodatkowa opłata', amount: 5 };

const EMPTY_AMOUNT = { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
const INVALID_AMOUNT = { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
const AMOUNT_OUT_OF_RANGE = { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' };
const UNKNOWN_PAYMENT_METHOD = { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };

describe('Przykłady ze specyfikacji: poprawne wejście', () => {
  it.each([
    { nr: 1, amount: 143.56, method: 'Karta', expected: { fee: 2.88, total: 146.44 } },
    { nr: 2, amount: 143.56, method: 'Przelew', expected: { fee: 7.18, total: 150.74 } },
    { nr: 3, amount: 200, method: 'Gotówka', expected: { fee: 4, total: 209, surcharge } },
    { nr: 4, amount: 100, method: 'Blik', expected: { fee: 2, total: 102 } },
    { nr: 5, amount: 50, method: 'Karta', expected: { fee: 2, total: 52 } },
    { nr: 6, amount: 1000, method: 'Przelew', expected: { fee: 20, total: 1020 } },
    { nr: 11, amount: 100.5, method: 'Karta', expected: { fee: 2.01, total: 102.51 } },
    { nr: 12, amount: 64.01, method: 'Karta', expected: { fee: 2, total: 66.01 } },
    { nr: 13, amount: 100, method: 'Karta', expected: { fee: 2, total: 102 } },
    { nr: 14, amount: 100.01, method: 'Karta', expected: { fee: 2.01, total: 102.02 } },
    { nr: 15, amount: 399.8, method: 'Przelew', expected: { fee: 19.99, total: 419.79 } },
    { nr: 16, amount: 400, method: 'Przelew', expected: { fee: 20, total: 420 } },
    { nr: 17, amount: 400.01, method: 'Przelew', expected: { fee: 20, total: 420.01 } },
    { nr: 18, amount: 50, method: 'Gotówka', expected: { fee: 2, total: 57, surcharge } },
    { nr: 19, amount: 1000, method: 'Gotówka', expected: { fee: 20, total: 1025, surcharge } },
    { nr: 20, amount: 0.01, method: 'Karta', expected: { fee: 2, total: 2.01 } },
    { nr: 21, amount: 0.01, method: 'Gotówka', expected: { fee: 2, total: 7.01, surcharge } },
    { nr: 22, amount: 10000, method: 'Przelew', expected: { fee: 20, total: 10020 } },
    { nr: 23, amount: 10000, method: 'Gotówka', expected: { fee: 20, total: 10025, surcharge } },
  ])('przykład $nr: $amount zł, $method', ({ amount, method, expected }) => {
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });
});

describe('Przykłady ze specyfikacji: odrzucone wejście', () => {
  it.each([
    { nr: 7, amount: 0, method: 'Karta', expected: AMOUNT_OUT_OF_RANGE },
    { nr: 8, amount: -10, method: 'Karta', expected: INVALID_AMOUNT },
    { nr: 9, amount: 143.567, method: 'Karta', expected: INVALID_AMOUNT },
    { nr: 10, amount: 143.56, method: 'Czek', expected: UNKNOWN_PAYMENT_METHOD },
  ])('przykład $nr: $amount zł, $method', ({ amount, method, expected }) => {
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });
});

describe('Przypadki spoza tabeli przykładów', () => {
  it.each([
    { opis: 'R12: kwota niepodana', amount: undefined, method: 'Karta', expected: EMPTY_AMOUNT },
    { opis: 'R12: kwota null', amount: null, method: 'Karta', expected: EMPTY_AMOUNT },
    { opis: 'R12: pusty tekst', amount: '', method: 'Karta', expected: EMPTY_AMOUNT },
    { opis: 'R9: liczba jako tekst', amount: '143.56', method: 'Karta', expected: INVALID_AMOUNT },
    { opis: 'R9: same spacje', amount: '   ', method: 'Karta', expected: INVALID_AMOUNT },
    { opis: 'R9: NaN', amount: NaN, method: 'Karta', expected: INVALID_AMOUNT },
    { opis: 'R9: Infinity', amount: Infinity, method: 'Karta', expected: INVALID_AMOUNT },
    { opis: 'R11: grosz powyżej maksimum', amount: 10000.01, method: 'Karta', expected: AMOUNT_OUT_OF_RANGE },
    { opis: 'R10: brak metody', amount: 143.56, method: undefined, expected: UNKNOWN_PAYMENT_METHOD },
    { opis: 'R10: Gotowka bez „ó”', amount: 143.56, method: 'Gotowka', expected: UNKNOWN_PAYMENT_METHOD },
    { opis: 'R10: spacje wokół nazwy', amount: 143.56, method: ' Karta ', expected: UNKNOWN_PAYMENT_METHOD },
    { opis: 'R10: „ó” z dwóch znaków Unicode', amount: 143.56, method: 'Goto\u0301wka', expected: UNKNOWN_PAYMENT_METHOD },
    { opis: 'R13: zła liczba miejsc i zakres', amount: 10000.567, method: 'Karta', expected: INVALID_AMOUNT },
    { opis: 'R13: brak kwoty i nieznana metoda', amount: undefined, method: 'Czek', expected: EMPTY_AMOUNT },
    { opis: 'R13: zakres i nieznana metoda', amount: 10000.01, method: 'Czek', expected: AMOUNT_OUT_OF_RANGE },
    { opis: 'R10: nieobsługiwana płatność odroczona', amount: 143.56, method: 'payLater', expected: UNKNOWN_PAYMENT_METHOD },
    { opis: 'R10: literówka w nazwie metody', amount: 143.56, method: 'Kartaa', expected: UNKNOWN_PAYMENT_METHOD },

  ])('$opis', ({ amount, method, expected }) => {
    expect(calculateFee(amount, method)).toStrictEqual(expected);
  });

  it.each([
    { method: 'karta', expected: { fee: 2.88, total: 146.44 } },
    { method: 'KARTA', expected: { fee: 2.88, total: 146.44 } },
    { method: 'GOTÓWKA', expected: { fee: 2.88, total: 151.44, surcharge } },
  ])('R3: wielkość liter nie ma znaczenia: $method', ({ method, expected }) => {
    expect(calculateFee(143.56, method)).toStrictEqual(expected);
  });
});


describe('Uzupełnienie po testach mutacyjnych (dzień 4)', () => {
  it.each([
    'Karta kredytowa', 'Kredytowa karta',
    'Blik na telefon', 'Szybki Blik',
    'Przelew bankowy', 'Szybki przelew',
    'Gotówka przy odbiorze', 'Tylko gotówka',
  ])('R10: „%s” to nieznana metoda', (method) => {
    expect(calculateFee(143.56, method)).toStrictEqual(UNKNOWN_PAYMENT_METHOD);
  });

  it('R10: tablica z nazwą metody to nieznana metoda', () => {
    expect(calculateFee(143.56, ['Karta'])).toStrictEqual(UNKNOWN_PAYMENT_METHOD);
  });
});