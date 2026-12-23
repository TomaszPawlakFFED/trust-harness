import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Ajv2020 } from 'ajv/dist/2020.js';
import * as fc from 'fast-check';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { calculateFee } from '../../src/fee-calculator.js';
import { createFeeServer } from '../../src/server.js';

// Testy kontraktu POST /fees/calculate napisane ze spec/ (R14, R16, R17) przed powstaniem endpointu.
// Każda odpowiedź jest sprawdzana względem schematu ze spec/openapi.yaml.

const openapi = parse(readFileSync(new URL('../../spec/openapi.yaml', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ strict: false, allErrors: true });
ajv.addSchema(openapi, 'openapi');
const schemas = {
  200: ajv.compile({ $ref: 'openapi#/components/schemas/FeeResponse' }),
  400: ajv.compile({ $ref: 'openapi#/components/schemas/ErrorResponse' }),
};

const EMPTY_AMOUNT = { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
const INVALID_AMOUNT = { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
const AMOUNT_OUT_OF_RANGE = { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' };
const UNKNOWN_PAYMENT_METHOD = { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };
const MALFORMED_REQUEST = { code: 'MALFORMED_REQUEST', error: 'Niepoprawne żądanie' };

let server: Server;
let url: string;

beforeAll(async () => {
  server = createFeeServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/fees/calculate`;
});

afterAll(() => new Promise<void>((resolve) => { server.close(() => resolve()); }));

async function post(body: string, contentType: string | null = 'application/json') {
  const response = await fetch(url, {
    method: 'POST',
    // Bajty zamiast tekstu: dla tekstu fetch sam dopisałby nagłówek text/plain.
    body: new TextEncoder().encode(body),
    headers: contentType === null ? {} : { 'Content-Type': contentType },
  });
  const json: unknown = await response.json();
  expect(response.headers.get('content-type')).toMatch(/^application\/json\b/);
  expect([200, 400]).toContain(response.status);
  const validate = schemas[response.status as 200 | 400];
  expect(validate(json), ajv.errorsText(validate.errors)).toBe(true);
  return { status: response.status, json };
}

const KARTA = JSON.stringify({ amount: 143.56, paymentMethod: 'Karta' });
const KARTA_OK = { fee: 2.88, total: 146.44 };

describe('POST /fees/calculate: opłata policzona', () => {
  it.each([
    { opis: 'TC-R14-01: karta', body: KARTA, type: 'application/json', expected: KARTA_OK },
    {
      opis: 'R8: gotówka z dodatkową opłatą i polskim znakiem',
      body: JSON.stringify({ amount: 200, paymentMethod: 'Gotówka' }),
      type: 'application/json',
      expected: { fee: 4, total: 209, surcharge: { label: 'Dodatkowa opłata', amount: 5 } },
    },
    { opis: 'TC-R17-06: application/json z charset', body: KARTA, type: 'application/json; charset=utf-8', expected: KARTA_OK },
    { opis: 'R17 (A27): brak nagłówka Content-Type', body: KARTA, type: null, expected: KARTA_OK },
  ])('$opis', async ({ body, type, expected }) => {
    expect(await post(body, type)).toStrictEqual({ status: 200, json: expected });
  });
});

describe('POST /fees/calculate: żądanie odrzucone', () => {
  it.each([
    { opis: 'TC-R14-02: nieznana metoda', body: '{"amount":143.56,"paymentMethod":"Czek"}', type: 'application/json', expected: UNKNOWN_PAYMENT_METHOD },
    { opis: 'TC-R16-01: kwota jako tekst nie jest zamieniana na liczbę', body: '{"amount":"143.56","paymentMethod":"Karta"}', type: 'application/json', expected: INVALID_AMOUNT },
    { opis: 'TC-R16-02: kolejność błędów zachowana przez HTTP', body: '{"amount":10,"paymentMethod":"Czek"}', type: 'application/json', expected: AMOUNT_OUT_OF_RANGE },
    { opis: 'TC-R17-01: puste body', body: '', type: 'application/json', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-02: niepoprawny JSON', body: '{"amount":', type: 'application/json', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-03: tablica', body: '[]', type: 'application/json', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-03: null', body: 'null', type: 'application/json', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-03: liczba', body: '123', type: 'application/json', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-03: tekst', body: '"tekst"', type: 'application/json', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-04: text/plain', body: KARTA, type: 'text/plain', expected: MALFORMED_REQUEST },
    { opis: 'TC-R17-05: {} to brak kwoty', body: '{}', type: 'application/json', expected: EMPTY_AMOUNT },
    { opis: 'R17 (A27): brak nagłówka i niepoprawny JSON', body: '{"amount":', type: null, expected: MALFORMED_REQUEST },
  ])('$opis', async ({ body, type, expected }) => {
    expect(await post(body, type)).toStrictEqual({ status: 400, json: expected });
  });
});

describe('POST /fees/calculate: losowe żądania', () => {
  const methodArb = fc.oneof(fc.constantFrom('Karta', 'Blik', 'Przelew', 'Gotówka'), fc.jsonValue());
  const amountArb = fc.oneof(fc.integer({ min: 5_000, max: 100_000 }).map((g) => g / 100), fc.jsonValue());

  it('R14: endpoint zwraca dokładnie wynik funkcji calculateFee', async () => {
    await fc.assert(
      fc.asyncProperty(amountArb, methodArb, async (amount, paymentMethod) => {
        const body = JSON.stringify({ amount, paymentMethod });
        const sent = JSON.parse(body);
        const expected = calculateFee(sent.amount, sent.paymentMethod);
        const { status, json } = await post(body);
        expect(json).toStrictEqual(expected);
        expect(status).toBe('fee' in expected ? 200 : 400);
      }),
      { numRuns: 200 },
    );
  });
});