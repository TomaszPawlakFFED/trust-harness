import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { createFeeServer } from '../../src/server.js';

const openapi = parse(readFileSync(new URL('../../spec/openapi.yaml', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ strict: false, allErrors: true });
ajv.addSchema(openapi, 'openapi');
const validateReceipt = ajv.compile({ $ref: 'openapi#/components/schemas/Receipt' });
const validateErrors = ajv.compile({ $ref: 'openapi#/components/schemas/ReceiptErrorResponse' });

const MALFORMED = { errors: [{ code: 'MALFORMED_REQUEST', error: 'Niepoprawne żądanie' }] };
const VALID_REQUEST = JSON.stringify({ cart: [{ product: 'Plecak', quantity: 1 }], paymentMethod: 'Karta' });
const STICKER_REQUEST = JSON.stringify({ cart: [{ product: 'Naklejka', quantity: 1 }], paymentMethod: 'Blik' });

let server: Server;
let url: string;

beforeAll(async () => {
  server = createFeeServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/receipts`;
});

afterAll(async () => {
  await new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  });
});

// Body idzie jako bajty, bo do tekstu fetch sam dopisuje Content-Type. Wartość null to brak nagłówka.
function buildRequest(body: string, contentType: string | null): Request {
  return new Request(url, {
    method: 'POST',
    headers: contentType === null ? {} : { 'Content-Type': contentType },
    body: new TextEncoder().encode(body),
  });
}

// Wysyła żądanie i sprawdza to, co wspólne: status, nagłówek i schemat.
async function post(body: string, expectedStatus: 200 | 400, contentType: string | null = 'application/json') {
  const response = await fetch(buildRequest(body, contentType));
  expect(response.status).toBe(expectedStatus);
  // Liczy się typ, dopisek z kodowaniem jest dozwolony.
  expect(response.headers.get('content-type')).toMatch(/^application\/json\s*(;|$)/i);

  const json: unknown = await response.json();
  const validate = expectedStatus === 200 ? validateReceipt : validateErrors;
  validate(json);
  expect(validate.errors ?? []).toStrictEqual([]);
  return json;
}

// Oddziela datę, która za każdym razem jest inna, od reszty paragonu.
async function postForReceipt(body: string, contentType: string | null = 'application/json') {
  const { generatedAt, ...rest } = (await post(body, 200, contentType)) as { generatedAt: string };
  return { generatedAt, rest };
}

const BACKPACK_RECEIPT = {
  items: [{ product: 'Plecak', quantity: 1, price: 119, value: 119 }],
  amount: 119,
  paymentMethod: 'Karta',
  fee: 2.38,
  total: 121.38,
};

describe('przykłady ze specyfikacji', () => {
  it('P1, P3, P4, P6–P10 (przykład 1): Plecak i Lampka, Gotówka', async () => {
    const body = JSON.stringify({
      cart: [
        { product: 'Plecak', quantity: 1 },
        { product: 'Lampka', quantity: 1 },
      ],
      paymentMethod: 'Gotówka',
    });

    expect((await postForReceipt(body)).rest).toStrictEqual({
      items: [
        { product: 'Plecak', quantity: 1, price: 119, value: 119 },
        { product: 'Lampka', quantity: 1, price: 81, value: 81 },
      ],
      amount: 200,
      paymentMethod: 'Gotówka',
      fee: 4,
      surcharge: { label: 'Dodatkowa opłata', amount: 5 },
      total: 209,
    });
  });

  it('P11 (przykład 8): nieznana metoda to status 400 i lista z 1 błędem', async () => {
    const body = JSON.stringify({
      cart: [
        { product: 'Plecak', quantity: 1 },
        { product: 'Kubek', quantity: 1 },
      ],
      paymentMethod: 'Czek',
    });

    expect(await post(body, 400)).toStrictEqual({
      errors: [{ code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' }],
    });
  });
});

describe('przypadki testera', () => {
  it('P5, P14, P15 (przypadek 11): kwoty i data od klienta są ignorowane', async () => {
    const body = JSON.stringify({
      cart: [{ product: 'Plecak', quantity: 1, price: 1 }],
      paymentMethod: 'Karta',
      amount: 1,
      fee: 0,
      total: 1,
      generatedAt: '2000-01-01T00:00:00.000Z',
    });

    const before = Date.now();
    const { generatedAt, rest } = await postForReceipt(body);
    const after = Date.now();

    expect(rest).toStrictEqual(BACKPACK_RECEIPT);
    expect(Date.parse(generatedAt)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(generatedAt)).toBeLessThanOrEqual(after);
  });

  it.each([
    ['puste body', '', 'application/json'],
    ['urwany JSON', '{', 'application/json'],
    ['tablica', '[]', 'application/json'],
    ['null', 'null', 'application/json'],
    ['tekst', '"tekst"', 'application/json'],
    ['poprawne żądanie z typem text/plain', VALID_REQUEST, 'text/plain'],
  ])('P13 (przypadek 12): nieczytelne żądanie, %s', async (_name, body, contentType) => {
    expect(await post(body, 400, contentType)).toStrictEqual(MALFORMED);
  });

  it('P13 (przypadek 13a): {} jest czytelne i oznacza brak koszyka', async () => {
    expect(await post('{}', 400)).toStrictEqual({
      errors: [{ code: 'MISSING_CART', error: 'Brak koszyka' }],
    });
  });

  it.each([
    ['13b', 'bez nagłówka Content-Type', null],
    ['13c', 'z dopisanym kodowaniem', 'application/json; charset=utf-8'],
  ])('P13 (przypadek %s): żądanie %s jest czytelne', async (_nr, _name, contentType) => {
    // Upewnia się, że fetch sam nie dopisał nagłówka.
    expect(buildRequest(STICKER_REQUEST, contentType).headers.get('content-type')).toBe(contentType);

    expect((await postForReceipt(STICKER_REQUEST, contentType)).rest).toStrictEqual({
      items: [{ product: 'Naklejka', quantity: 1, price: 1.1, value: 1.1 }],
      amount: 1.1,
      paymentMethod: 'Blik',
      fee: 2,
      total: 3.1,
    });
  });

  it('P2, P5 (przypadek 14): dwa takie same żądania to dwa osobne paragony', async () => {
    const first = await postForReceipt(VALID_REQUEST);
    await sleep(50);
    const second = await postForReceipt(VALID_REQUEST);

    expect(first.rest).toStrictEqual(BACKPACK_RECEIPT);
    expect(second.rest).toStrictEqual(BACKPACK_RECEIPT);
    expect(Date.parse(second.generatedAt)).toBeGreaterThan(Date.parse(first.generatedAt));
  });
});
