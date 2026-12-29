import { describe, expect, it } from 'vitest';
import { calculateCart } from '../../src/cart.js';

// Oczekiwane wyniki pochodzą ze spec/cart.md i z zatwierdzonej listy cart.przypadki.md.

type Case = { name: string; cart: unknown; expected: unknown };

const item = (product: unknown, quantity: unknown) => ({ product, quantity });

const emptyCart = { code: 'EMPTY_CART', error: 'Koszyk jest pusty' };
const missingCart = { code: 'MISSING_CART', error: 'Brak koszyka' };
const tooHigh = { code: 'CART_AMOUNT_TOO_HIGH', error: 'Kwota koszyka przekracza 10 000,00 zł' };
const invalidItem = (position: number) => ({
  code: 'INVALID_ITEM',
  error: `Niepoprawna pozycja nr ${position}`,
});
const unknownProduct = (name: string) => ({
  code: 'UNKNOWN_PRODUCT',
  error: `Nieznany produkt: ${name}`,
});
const invalidQuantity = (name: string) => ({
  code: 'INVALID_QUANTITY',
  error: `Zła liczba sztuk produktu ${name}: dozwolone są liczby całkowite, razem od 1 do 99`,
});

function run(cases: Case[]): void {
  for (const { name, cart, expected } of cases) {
    it(name, () => {
      expect(calculateCart(cart)).toStrictEqual(expected);
    });
  }
}

describe('przykłady ze specyfikacji', () => {
  run([
    {
      name: 'K1, K2 (przykład 1): Plecak i Kubek',
      cart: [item('Plecak', 1), item('Kubek', 1)],
      expected: {
        amount: 143.56,
        items: [
          { product: 'Plecak', quantity: 1, value: 119 },
          { product: 'Kubek', quantity: 1, value: 24.56 },
        ],
      },
    },
    {
      name: 'K1, K2 (przykład 2): Plecak i Lampka',
      cart: [item('Plecak', 1), item('Lampka', 1)],
      expected: {
        amount: 200,
        items: [
          { product: 'Plecak', quantity: 1, value: 119 },
          { product: 'Lampka', quantity: 1, value: 81 },
        ],
      },
    },
    {
      name: 'K1, K2, K3 (przykład 3): niska kwota jest poprawna',
      cart: [item('Naklejka', 1)],
      expected: { amount: 1.1, items: [{ product: 'Naklejka', quantity: 1, value: 1.1 }] },
    },
    {
      name: 'K1, K2, K3 (przykład 4): 3 × Naklejka',
      cart: [item('Naklejka', 3)],
      expected: { amount: 3.3, items: [{ product: 'Naklejka', quantity: 3, value: 3.3 }] },
    },
    {
      name: 'K1, K2 (przykład 5): po 1 sztuce każdego produktu',
      cart: [
        item('Plecak', 1),
        item('Lampka', 1),
        item('Kubek', 1),
        item('Notes', 1),
        item('Naklejka', 1),
      ],
      expected: {
        amount: 238.16,
        items: [
          { product: 'Plecak', quantity: 1, value: 119 },
          { product: 'Lampka', quantity: 1, value: 81 },
          { product: 'Kubek', quantity: 1, value: 24.56 },
          { product: 'Notes', quantity: 1, value: 12.5 },
          { product: 'Naklejka', quantity: 1, value: 1.1 },
        ],
      },
    },
    {
      name: 'K1, K2 (przykład 6): 1000,00 zł',
      cart: [item('Plecak', 5), item('Lampka', 5)],
      expected: {
        amount: 1000,
        items: [
          { product: 'Plecak', quantity: 5, value: 595 },
          { product: 'Lampka', quantity: 5, value: 405 },
        ],
      },
    },
    {
      name: 'K1, K2, K4 (przykład 7): 1001,10 zł',
      cart: [item('Plecak', 5), item('Lampka', 5), item('Naklejka', 1)],
      expected: {
        amount: 1001.1,
        items: [
          { product: 'Plecak', quantity: 5, value: 595 },
          { product: 'Lampka', quantity: 5, value: 405 },
          { product: 'Naklejka', quantity: 1, value: 1.1 },
        ],
      },
    },
    {
      name: 'K1, K2, K4 (przykład 8): dokładnie maksimum',
      cart: [item('Plecak', 50), item('Lampka', 50)],
      expected: {
        amount: 10000,
        items: [
          { product: 'Plecak', quantity: 50, value: 5950 },
          { product: 'Lampka', quantity: 50, value: 4050 },
        ],
      },
    },
    {
      name: 'K4 (przykład 9): 10 001,10 zł przekracza maksimum',
      cart: [item('Plecak', 50), item('Lampka', 50), item('Naklejka', 1)],
      expected: { errors: [tooHigh] },
    },
    {
      name: 'K2, K11 (przykład 10): 50 × Naklejka bez błędu ułamków',
      cart: [item('Naklejka', 50)],
      expected: { amount: 55, items: [{ product: 'Naklejka', quantity: 50, value: 55 }] },
    },
    {
      name: 'K2, K11 (przykład 11): 3 × Kubek bez błędu ułamków',
      cart: [item('Kubek', 3)],
      expected: { amount: 73.68, items: [{ product: 'Kubek', quantity: 3, value: 73.68 }] },
    },
    {
      name: 'K2, K5 (przykład 12): 99 sztuk jest poprawne',
      cart: [item('Naklejka', 99)],
      expected: { amount: 108.9, items: [{ product: 'Naklejka', quantity: 99, value: 108.9 }] },
    },
    {
      name: 'K5 (przykład 13): 100 sztuk to błąd',
      cart: [item('Naklejka', 100)],
      expected: { errors: [invalidQuantity('Naklejka')] },
    },
    {
      name: 'K5, K6 (przykład 14): 60 + 60 sztuk to błąd',
      cart: [item('Naklejka', 60), item('Naklejka', 60)],
      expected: { errors: [invalidQuantity('Naklejka')] },
    },
    {
      name: 'K2, K6, K13 (przykład 15): dwie pozycje Kubka łączą się w jedną',
      cart: [item('Kubek', 2), item('Kubek', 1)],
      expected: { amount: 73.68, items: [{ product: 'Kubek', quantity: 3, value: 73.68 }] },
    },
    {
      name: 'K5, K6, K8 (przykład 16): ujemna pozycja jest zła mimo dobrej sumy',
      cart: [item('Naklejka', 60), item('Naklejka', -10)],
      expected: { errors: [invalidQuantity('Naklejka')] },
    },
    {
      name: 'K5 (przykład 17): 1,5 sztuki to błąd',
      cart: [item('Kubek', 1.5)],
      expected: { errors: [invalidQuantity('Kubek')] },
    },
    {
      name: 'K4, K5, K12 (przykład 18): 100 × Plecak to dwa błędy',
      cart: [item('Plecak', 100)],
      expected: { errors: [invalidQuantity('Plecak'), tooHigh] },
    },
    {
      name: 'K5, K9, K12 (przykład 19): dwa błędy w różnych pozycjach',
      cart: [item('Rower', 1), item('Kubek', 0)],
      expected: { errors: [unknownProduct('Rower'), invalidQuantity('Kubek')] },
    },
    {
      name: 'K9, K12 (przykład 20): po jednym błędzie na produkt',
      cart: [item('Rower', 1), item('Hulajnoga', 1)],
      expected: { errors: [unknownProduct('Rower'), unknownProduct('Hulajnoga')] },
    },
    {
      name: 'K8, K9 (przykład 21): jedna zła pozycja odrzuca koszyk',
      cart: [item('Plecak', 1), item('Rower', 1)],
      expected: { errors: [unknownProduct('Rower')] },
    },
    {
      name: 'K7 (przykład 22): pusty koszyk',
      cart: [],
      expected: { errors: [emptyCart] },
    },
    {
      name: 'K7 (przykład 23): brak koszyka (null)',
      cart: null,
      expected: { errors: [missingCart] },
    },
    {
      name: 'K2, K9, K16 (przykład 24): wielkość liter nie ma znaczenia',
      cart: [item('kubek', 2)],
      expected: { amount: 49.12, items: [{ product: 'Kubek', quantity: 2, value: 49.12 }] },
    },
    {
      name: 'K9 (przykład 25): spacje w nazwie mają znaczenie',
      cart: [item(' Kubek ', 2)],
      expected: { errors: [unknownProduct(' Kubek ')] },
    },
    {
      name: 'K1, K10 (przykład 26): cena od klienta jest ignorowana',
      cart: [{ product: 'Plecak', quantity: 1, price: 1 }],
      expected: { amount: 119, items: [{ product: 'Plecak', quantity: 1, value: 119 }] },
    },
    {
      name: 'K2, K13 (przykład 27): kwota i lista pozycji',
      cart: [item('Kubek', 2), item('Notes', 1)],
      expected: {
        amount: 61.62,
        items: [
          { product: 'Kubek', quantity: 2, value: 49.12 },
          { product: 'Notes', quantity: 1, value: 12.5 },
        ],
      },
    },
    {
      name: 'K4, K5, K12, K15, K16 (przykład 28): kolejność trzech błędów',
      cart: [item('Kubek', 1), item('plecak', 100), item('Naklejka', 100)],
      expected: { errors: [invalidQuantity('plecak'), invalidQuantity('Naklejka'), tooHigh] },
    },
    {
      name: 'K8, K14 (przykład 29): pozycja bez nazwy',
      cart: [item('Plecak', 1), { quantity: 1 }],
      expected: { errors: [invalidItem(2)] },
    },
  ]);
});

describe('przypadki z zatwierdzonej listy', () => {
  run([
    {
      name: 'K4, K2, K11 (M1): 9999,98 zł, tuż pod maksimum',
      cart: [
        item('Plecak', 50),
        item('Lampka', 47),
        item('Kubek', 3),
        item('Notes', 8),
        item('Naklejka', 63),
      ],
      expected: {
        amount: 9999.98,
        items: [
          { product: 'Plecak', quantity: 50, value: 5950 },
          { product: 'Lampka', quantity: 47, value: 3807 },
          { product: 'Kubek', quantity: 3, value: 73.68 },
          { product: 'Notes', quantity: 8, value: 100 },
          { product: 'Naklejka', quantity: 63, value: 69.3 },
        ],
      },
    },
    {
      name: 'K4 (M2): 10 000,02 zł, tuż nad maksimum',
      cart: [
        item('Plecak', 50),
        item('Lampka', 47),
        item('Kubek', 2),
        item('Notes', 9),
        item('Naklejka', 74),
      ],
      expected: { errors: [tooHigh] },
    },
    {
      name: 'K6, K5 (M4): dwie połówki nie dają jednej sztuki',
      cart: [item('Kubek', 0.5), item('Kubek', 0.5)],
      expected: { errors: [invalidQuantity('Kubek')] },
    },
    {
      name: 'K6, K13 (M5): 98 + 1 = 99 sztuk jest poprawne',
      cart: [item('Naklejka', 98), item('Naklejka', 1)],
      expected: { amount: 108.9, items: [{ product: 'Naklejka', quantity: 99, value: 108.9 }] },
    },
    {
      name: 'K6, K5 (M6): 99 + 1 = 100 sztuk to błąd',
      cart: [item('Naklejka', 99), item('Naklejka', 1)],
      expected: { errors: [invalidQuantity('Naklejka')] },
    },
    {
      name: 'K6, K12, K16 (M7): 120 plecaków razem to dwa błędy',
      cart: [item('plecak', 60), item('PLECAK', 60)],
      expected: { errors: [invalidQuantity('plecak'), tooHigh] },
    },
    {
      name: 'K12, K8 (M10): bez błędu K4, gdy w pozycji jest 0 sztuk',
      cart: [item('Plecak', 100), item('Kubek', 0)],
      expected: { errors: [invalidQuantity('Plecak'), invalidQuantity('Kubek')] },
    },
    {
      name: 'K12, K16 (M11): jeden błąd na produkt, z pierwszym zapisem',
      cart: [item('kubek', 0), item('KUBEK', -1)],
      expected: { errors: [invalidQuantity('kubek')] },
    },
    {
      name: 'K14 (M12): sześć pozycji nie do odczytania',
      cart: [null, 'Plecak', 5, { quantity: 0 }, item('', 1), item(7, 1)],
      expected: {
        errors: [
          invalidItem(1),
          invalidItem(2),
          invalidItem(3),
          invalidItem(4),
          invalidItem(5),
          invalidItem(6),
        ],
      },
    },
    {
      name: 'K14, K15, K12 (M13): numer pozycji sprzed łączenia i kolejność błędów',
      cart: [
        item('Kubek', 1),
        item('Kubek', 1),
        { quantity: 1 },
        item('Rower', 0),
        item('Plecak', 100),
      ],
      expected: {
        errors: [
          invalidItem(3),
          unknownProduct('Rower'),
          invalidQuantity('Rower'),
          invalidQuantity('Plecak'),
        ],
      },
    },
    {
      name: 'K13, K15, K16 (M14): kolejność pierwszego pojawienia się i nazwy z katalogu',
      cart: [item('notes', 1), item('KUBEK', 2), item('Notes', 1)],
      expected: {
        amount: 74.12,
        items: [
          { product: 'Notes', quantity: 2, value: 25 },
          { product: 'Kubek', quantity: 2, value: 49.12 },
        ],
      },
    },
    {
      name: 'K5, K9, K15 (M15): 100 sztuk nieznanego produktu to dwa błędy',
      cart: [item('Rower', 100)],
      expected: { errors: [unknownProduct('Rower'), invalidQuantity('Rower')] },
    },
    {
      name: 'K12 (M16): bez błędu K4, gdy produktu nie ma w katalogu',
      cart: [item('Plecak', 90), item('Rower', 1)],
      expected: { errors: [unknownProduct('Rower')] },
    },
    {
      name: 'K12 (M17): bez błędu K4, gdy pozycja nie ma nazwy',
      cart: [item('Plecak', 90), { quantity: 1 }],
      expected: { errors: [invalidItem(2)] },
    },
  ]);

  const invalidQuantities: [string, unknown][] = [
    ['0', { product: 'Kubek', quantity: 0 }],
    ['-1', { product: 'Kubek', quantity: -1 }],
    ['0,5', { product: 'Kubek', quantity: 0.5 }],
    ['tekst "2"', { product: 'Kubek', quantity: '2' }],
    ['NaN', { product: 'Kubek', quantity: Number.NaN }],
    ['nieskończoność', { product: 'Kubek', quantity: Number.POSITIVE_INFINITY }],
    ['minus nieskończoność', { product: 'Kubek', quantity: Number.NEGATIVE_INFINITY }],
    ['null', { product: 'Kubek', quantity: null }],
    ['true', { product: 'Kubek', quantity: true }],
    ['brak wartości', { product: 'Kubek' }],
  ];
  run(
    invalidQuantities.map(([label, position]) => ({
      name: `K5 (M3): zła liczba sztuk: ${label}`,
      cart: [position],
      expected: { errors: [invalidQuantity('Kubek')] },
    })),
  );

  const missingCarts: [string, unknown][] = [
    ['undefined', undefined],
    ['tekst', 'Plecak'],
    ['pusty obiekt', {}],
    ['liczba', 5],
  ];
  run(
    missingCarts.map(([label, cart]) => ({
      name: `K7 (M8): brak koszyka: ${label}`,
      cart,
      expected: { errors: [missingCart] },
    })),
  );

  run(
    ['   ', 'constructor', 'toString', '__proto__'].map((name) => ({
      name: `K9, K17 (M9): nieznany produkt: "${name}"`,
      cart: [item(name, 1)],
      expected: { errors: [unknownProduct(name)] },
    })),
  );
});

describe('decyzje człowieka z 2026-12-28', () => {
  run([
    {
      name: 'K9, K12 (P1): różne zapisy nieznanego produktu to osobne produkty',
      cart: [item('Rower', 1), item('ROWER', 1)],
      expected: { errors: [unknownProduct('Rower'), unknownProduct('ROWER')] },
    },
    {
      name: 'K6, K9, K15 (P2): sztuki nieznanego produktu się dodaje',
      cart: [item('Rower', 60), item('Rower', 60)],
      expected: { errors: [unknownProduct('Rower'), invalidQuantity('Rower')] },
    },
  ]);
});
