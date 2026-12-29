import { describe, expect, it } from 'vitest';
import { checkout } from '../../src/checkout.js';

// Prawdziwy koszyk, kalkulator i paragon razem, bez atrap.
const GENERATED_AT = new Date('2026-12-29T13:05:00.000Z');
const UNKNOWN_METHOD = { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };

describe('przykłady ze specyfikacji', () => {
  it('P11, P16 (przykład 6): 100 × Naklejka to o 1 sztukę za dużo', () => {
    expect(checkout([{ product: 'Naklejka', quantity: 100 }], 'Blik', GENERATED_AT)).toStrictEqual({
      errors: [
        {
          code: 'INVALID_QUANTITY',
          error: 'Zła liczba sztuk produktu Naklejka: dozwolone są liczby całkowite, razem od 1 do 99',
        },
      ],
    });
  });

  it('P1, P3, P4, P6–P10 (przykład 10): kubek i Kubek to jedna pozycja, Przelew', () => {
    const cart = [
      { product: 'kubek', quantity: 2 },
      { product: 'Kubek', quantity: 1 },
    ];

    expect(checkout(cart, 'Przelew', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [{ product: 'Kubek', quantity: 3, price: 24.56, value: 73.68 }],
      amount: 73.68,
      paymentMethod: 'Przelew',
      fee: 3.69,
      total: 77.37,
    });
  });

  it('P11, P12 (przykład 11): zły koszyk i zła metoda dają tylko błąd koszyka', () => {
    expect(checkout([{ product: 'Rower', quantity: 1 }], 'Czek', GENERATED_AT)).toStrictEqual({
      errors: [{ code: 'UNKNOWN_PRODUCT', error: 'Nieznany produkt: Rower' }],
    });
  });
});

describe('przypadki testera: paragon powstaje', () => {
  it.each([
    ['KARTA', { paymentMethod: 'Karta', fee: 4, total: 204 }],
    ['bLIK', { paymentMethod: 'Blik', fee: 2, total: 202 }],
    ['przelew', { paymentMethod: 'Przelew', fee: 10, total: 210 }],
    [
      'GOTÓWKA',
      {
        paymentMethod: 'Gotówka',
        fee: 4,
        surcharge: { label: 'Dodatkowa opłata', amount: 5 },
        total: 209,
      },
    ],
  ])('P7, P8, P10 (przypadek 3): ten sam koszyk, metoda %s', (paymentMethod, expected) => {
    const cart = [
      { product: 'Plecak', quantity: 1 },
      { product: 'Lampka', quantity: 1 },
    ];

    expect(checkout(cart, paymentMethod, GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [
        { product: 'Plecak', quantity: 1, price: 119, value: 119 },
        { product: 'Lampka', quantity: 1, price: 81, value: 81 },
      ],
      amount: 200,
      ...expected,
    });
  });

  it('P1, P4, P6, P8 (przypadek 4): wszystkie produkty, Notes w dwóch zapisach', () => {
    const cart = [
      { product: 'Naklejka', quantity: 1 },
      { product: 'notes', quantity: 1 },
      { product: 'Kubek', quantity: 2 },
      { product: 'Lampka', quantity: 1 },
      { product: 'Plecak', quantity: 1 },
      { product: 'NOTES', quantity: 1 },
    ];

    expect(checkout(cart, 'Karta', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [
        { product: 'Naklejka', quantity: 1, price: 1.1, value: 1.1 },
        { product: 'Notes', quantity: 2, price: 12.5, value: 25 },
        { product: 'Kubek', quantity: 2, price: 24.56, value: 49.12 },
        { product: 'Lampka', quantity: 1, price: 81, value: 81 },
        { product: 'Plecak', quantity: 1, price: 119, value: 119 },
      ],
      amount: 275.22,
      paymentMethod: 'Karta',
      fee: 5.51,
      total: 280.73,
    });
  });

  it('P8, P16 (przypadek 5): kwota koszyka dokładnie 10 000,00 zł, Gotówka', () => {
    const cart = [
      { product: 'Plecak', quantity: 50 },
      { product: 'Lampka', quantity: 50 },
    ];

    expect(checkout(cart, 'Gotówka', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [
        { product: 'Plecak', quantity: 50, price: 119, value: 5950 },
        { product: 'Lampka', quantity: 50, price: 81, value: 4050 },
      ],
      amount: 10000,
      paymentMethod: 'Gotówka',
      fee: 20,
      surcharge: { label: 'Dodatkowa opłata', amount: 5 },
      total: 10025,
    });
  });

  it('P16 (przypadek 7): 99 × Naklejka mieści się w limicie sztuk', () => {
    expect(checkout([{ product: 'Naklejka', quantity: 99 }], 'Blik', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [{ product: 'Naklejka', quantity: 99, price: 1.1, value: 108.9 }],
      amount: 108.9,
      paymentMethod: 'Blik',
      fee: 2,
      total: 110.9,
    });
  });
});

describe('przypadki testera: paragon nie powstaje', () => {
  it('P11, P16 (przypadek 6): kwota koszyka 10 001,10 zł przekracza limit', () => {
    const cart = [
      { product: 'Plecak', quantity: 50 },
      { product: 'Lampka', quantity: 50 },
      { product: 'Naklejka', quantity: 1 },
    ];

    expect(checkout(cart, 'Gotówka', GENERATED_AT)).toStrictEqual({
      errors: [{ code: 'CART_AMOUNT_TOO_HIGH', error: 'Kwota koszyka przekracza 10 000,00 zł' }],
    });
  });

  it('P11, P12 (przypadek 8): wszystkie błędy koszyka, w kolejności, bez błędu metody', () => {
    const cart = [{ quantity: 1 }, { product: 'Rower', quantity: 1 }, { product: 'kubek', quantity: 100 }];

    expect(checkout(cart, 'Czek', GENERATED_AT)).toStrictEqual({
      errors: [
        { code: 'INVALID_ITEM', error: 'Niepoprawna pozycja nr 1' },
        { code: 'UNKNOWN_PRODUCT', error: 'Nieznany produkt: Rower' },
        {
          code: 'INVALID_QUANTITY',
          error: 'Zła liczba sztuk produktu kubek: dozwolone są liczby całkowite, razem od 1 do 99',
        },
      ],
    });
  });

  it.each<[string, unknown]>([
    ['niepodana', undefined],
    ['null', null],
    ['pusty tekst', ''],
    ['liczba 5', 5],
  ])('P11 (przypadek 9): poprawny koszyk, metoda: %s', (_name, paymentMethod) => {
    expect(checkout([{ product: 'Plecak', quantity: 1 }], paymentMethod, GENERATED_AT)).toStrictEqual({
      errors: [UNKNOWN_METHOD],
    });
  });

  it.each<[string, unknown, { code: string; error: string }]>([
    ['pusty koszyk', [], { code: 'EMPTY_CART', error: 'Koszyk jest pusty' }],
    ['brak koszyka', null, { code: 'MISSING_CART', error: 'Brak koszyka' }],
  ])('P11, P12 (przypadek 10): %s i niepodana metoda', (_name, cart, expected) => {
    expect(checkout(cart, undefined, GENERATED_AT)).toStrictEqual({ errors: [expected] });
  });
});
