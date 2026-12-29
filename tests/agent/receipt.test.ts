import { once } from 'node:events';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { calculateCart, type CartSuccess } from '../../src/cart.js';
import { checkout } from '../../src/checkout.js';
import { calculateFee, type FeeSuccess } from '../../src/fee-calculator.js';
import { createReceipt, type Receipt } from '../../src/receipt.js';
import { createFeeServer } from '../../src/server.js';

const DATE = '2026-12-29T13:05:00.000Z';
const NOW = new Date(DATE);
const SURCHARGE = { label: 'Dodatkowa opłata', amount: 5 };
const UNKNOWN_METHOD = { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };
const MALFORMED = { code: 'MALFORMED_REQUEST', error: 'Niepoprawne żądanie' };
const MISSING_CART = { code: 'MISSING_CART', error: 'Brak koszyka' };
const UNKNOWN_ROWER = { code: 'UNKNOWN_PRODUCT', error: 'Nieznany produkt: Rower' };
const TOO_MANY = {
  code: 'INVALID_QUANTITY',
  error: 'Zła liczba sztuk produktu Naklejka: dozwolone są liczby całkowite, razem od 1 do 99',
};

type Line = [quantity: unknown, product: unknown];
const cart = (...lines: Line[]) => lines.map(([quantity, product]) => ({ product, quantity }));

const PLECAK = { product: 'Plecak', quantity: 1, price: 119, value: 119 };
const LAMPKA = { product: 'Lampka', quantity: 1, price: 81, value: 81 };
const KUBEK = { product: 'Kubek', quantity: 1, price: 24.56, value: 24.56 };

// toStrictEqual wykrywa też nadmiarowe pola i pola ustawione na undefined.
describe('przykłady ze specyfikacji', () => {
  it.each<[number, Line[], string, Omit<Receipt, 'generatedAt'>]>([
    [1, [[1, 'Plecak'], [1, 'Lampka']], 'Gotówka',
      { items: [PLECAK, LAMPKA], amount: 200, paymentMethod: 'Gotówka', fee: 4, surcharge: { label: 'Dodatkowa opłata', amount: 5 }, total: 209 }],
    [2, [[1, 'Plecak'], [1, 'Kubek']], 'Karta',
      { items: [PLECAK, KUBEK], amount: 143.56, paymentMethod: 'Karta', fee: 2.88, total: 146.44 }],
    [3, [[1, 'Kubek'], [1, 'Plecak']], 'Karta',
      { items: [KUBEK, PLECAK], amount: 143.56, paymentMethod: 'Karta', fee: 2.88, total: 146.44 }],
    [9, [[2, 'Kubek'], [1, 'Notes']], 'Blik',
      {
        items: [
          { product: 'Kubek', quantity: 2, price: 24.56, value: 49.12 },
          { product: 'Notes', quantity: 1, price: 12.5, value: 12.5 },
        ],
        amount: 61.62, paymentMethod: 'Blik', fee: 2, total: 63.62,
      }],
    [10, [[2, 'kubek'], [1, 'Kubek']], 'Przelew',
      {
        items: [{ product: 'Kubek', quantity: 3, price: 24.56, value: 73.68 }],
        amount: 73.68, paymentMethod: 'Przelew', fee: 3.69, total: 77.37,
      }],
  ])('przykład %i: paragon', (_nr, lines, method, expected) => {
    expect(checkout(cart(...lines), method, NOW)).toStrictEqual({ generatedAt: DATE, ...expected });
  });

  it.each<[number, Line[], string, unknown]>([
    [6, [[100, 'Naklejka']], 'Blik', TOO_MANY],
    [8, [[1, 'Plecak'], [1, 'Kubek']], 'Czek', UNKNOWN_METHOD],
    [11, [[1, 'Rower']], 'Czek', UNKNOWN_ROWER],
  ])('przykład %i: odrzucenie', (_nr, lines, method, error) => {
    expect(checkout(cart(...lines), method, NOW)).toStrictEqual({ errors: [error] });
  });
});

describe('createReceipt', () => {
  it('P1: przepisuje kwoty z wyników, zamiast liczyć je od nowa', () => {
    // Celowo niespójne kwoty: przeliczenie którejkolwiek dałoby inny wynik.
    const cartResult: CartSuccess = { amount: 7, items: [{ product: 'Kubek', quantity: 2, value: 3 }] };
    const feeResult: FeeSuccess = { fee: 11, total: 13, surcharge: { label: 'Dodatkowa opłata', amount: 17 } };
    expect(createReceipt(cartResult, feeResult, 'Gotówka', NOW)).toStrictEqual({
      generatedAt: DATE,
      items: [{ product: 'Kubek', quantity: 2, price: 24.56, value: 3 }],
      amount: 7,
      paymentMethod: 'Gotówka',
      fee: 11,
      surcharge: { label: 'Dodatkowa opłata', amount: 17 },
      total: 13,
    });
  });
});

describe('checkout', () => {
  it.each([
    ['karta', 'Karta'], ['KARTA', 'Karta'], ['bLiK', 'Blik'],
    ['PRZELEW', 'Przelew'], ['gotówka', 'Gotówka'], ['GOTÓWKA', 'Gotówka'],
  ])('P10: %s to na paragonie %s', (method, name) => {
    expect(checkout(cart([1, 'Plecak']), method, NOW)).toHaveProperty('paymentMethod', name);
  });

  it.each([[undefined], [null], [''], [1], [['Karta']], [' Karta ']])(
    'P11: metoda %j to jeden błąd kalkulatora',
    (method) => {
      expect(checkout(cart([1, 'Plecak']), method, NOW)).toStrictEqual({ errors: [UNKNOWN_METHOD] });
    },
  );

  it('P11: przekazuje wszystkie błędy koszyka w tej samej kolejności', () => {
    expect(checkout(cart([1, 'Rower'], [100, 'Naklejka']), 'Karta', NOW)).toStrictEqual({
      errors: [UNKNOWN_ROWER, TOO_MANY],
    });
  });

  it('PN1–PN3: paragon zgadza się z koszykiem i kalkulatorem dla każdego produktu, liczby sztuk i metody', () => {
    for (const product of ['Plecak', 'Lampka', 'Kubek', 'Notes', 'Naklejka']) {
      for (let quantity = 1; quantity <= 99; quantity++) {
        const input = cart([quantity, product], [1, 'Naklejka']);
        const cartResult = calculateCart(input);
        if ('errors' in cartResult) continue;
        for (const method of ['Karta', 'Blik', 'Przelew', 'Gotówka']) {
          const receipt = checkout(input, method, NOW) as Receipt;
          const { generatedAt, items, amount, paymentMethod, ...fees } = receipt;
          expect(fees).toStrictEqual(calculateFee(cartResult.amount, method));
          expect(amount).toBe(cartResult.amount);
          expect(items.map(({ price, ...item }) => item)).toStrictEqual(cartResult.items);
          for (const item of items) {
            expect(Math.round(item.price * 100) * item.quantity).toBe(Math.round(item.value * 100));
          }
        }
      }
    }
  });
});

describe('POST /receipts', () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    server = createFeeServer();
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(() => new Promise((resolve) => server.close(resolve)));

  // Bufor zamiast tekstu, bo do tekstu fetch sam dodaje Content-Type.
  async function post(body: string | Uint8Array<ArrayBuffer>, contentType = 'application/json', path = '/receipts') {
    const headers: Record<string, string> = contentType === '' ? {} : { 'Content-Type': contentType };
    const res = await fetch(url + path, {
      method: 'POST',
      headers,
      body: typeof body === 'string' ? new TextEncoder().encode(body) : body,
    });
    expect(res.headers.get('content-type')).toBe('application/json');
    return { status: res.status, json: await res.json() };
  }

  const VALID = JSON.stringify({ cart: cart([1, 'Plecak'], [1, 'Lampka']), paymentMethod: 'gotówka' });

  it('200: paragon z datą serwera', async () => {
    const before = Date.now();
    const { status, json } = await post(VALID);
    const after = Date.now();
    const { generatedAt, ...rest } = json;
    expect(status).toBe(200);
    expect(rest).toStrictEqual({
      items: [PLECAK, LAMPKA], amount: 200, paymentMethod: 'Gotówka', fee: 4, surcharge: SURCHARGE, total: 209,
    });
    expect(new Date(generatedAt).toISOString()).toBe(generatedAt);
    expect(Date.parse(generatedAt)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(generatedAt)).toBeLessThanOrEqual(after);
  });

  it('P5, P14: ignoruje datę i kwoty od klienta', async () => {
    const { status, json } = await post(JSON.stringify({
      cart: [{ product: 'Plecak', quantity: 1, price: 1, value: 1 }],
      paymentMethod: 'Karta',
      generatedAt: '2000-01-01T00:00:00.000Z',
      amount: 1, fee: 0, total: 1,
    }));
    expect(status).toBe(200);
    expect(json).toStrictEqual({
      generatedAt: expect.not.stringMatching(/^2000/),
      items: [PLECAK], amount: 119, paymentMethod: 'Karta', fee: 2.38, total: 121.38,
    });
  });

  it.each([
    ['{} to brak koszyka', {}, [MISSING_CART]],
    ['nieznana metoda', { cart: cart([1, 'Plecak']), paymentMethod: 'Czek' }, [UNKNOWN_METHOD]],
    ['P12: tylko błędy koszyka', { cart: cart([1, 'Rower'], [100, 'Naklejka']), paymentMethod: 'Czek' }, [UNKNOWN_ROWER, TOO_MANY]],
  ])('400: %s', async (_name, body, errors) => {
    expect(await post(JSON.stringify(body))).toStrictEqual({ status: 400, json: { errors } });
  });

  it.each<[string, string | Uint8Array<ArrayBuffer>, string]>([
    ['puste body', '', 'application/json'],
    ['niepoprawny JSON', '{"cart":', 'application/json'],
    ['null', 'null', 'application/json'],
    ['tablica', '[]', 'application/json'],
    ['tekst', '"Karta"', 'application/json'],
    ['niepoprawny UTF-8', new Uint8Array(Buffer.from(VALID, 'latin1')), 'application/json'],
    ['inny Content-Type', VALID, 'text/plain'],
  ])('P13: %s', async (_name, body, contentType) => {
    expect(await post(body, contentType)).toStrictEqual({ status: 400, json: { errors: [MALFORMED] } });
  });

  it.each([['application/json; charset=utf-8'], ['']])(
    'Content-Type "%s" jest przyjmowany (pusty oznacza brak nagłówka)',
    async (contentType) => {
      expect((await post(VALID, contentType)).status).toBe(200);
    },
  );

  it('stara ścieżka nadal zwraca pojedynczy błąd, a nie listę', async () => {
    expect(await post('', 'application/json', '/fees/calculate')).toStrictEqual({ status: 400, json: MALFORMED });
  });
});
