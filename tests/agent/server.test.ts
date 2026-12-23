import { once } from 'node:events';
import { request, type Server } from 'node:http';
import { connect, type AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createFeeServer } from '../../src/server.js';

const MALFORMED = { code: 'MALFORMED_REQUEST', error: 'Niepoprawne żądanie' };
const EMPTY = { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
const INVALID = { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
const VALID_BODY = '{"amount":143.56,"paymentMethod":"Karta"}';
const VALID_RESULT = { fee: 2.87, total: 146.43 };

let server: Server;
let port: number;

beforeAll(async () => {
  server = createFeeServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  port = (server.address() as AddressInfo).port;
});

afterAll(() => new Promise((resolve) => server.close(resolve)));

// node:http zamiast fetch, które samo dodaje Content-Type do tekstowego body.
function post(
  body: string | Buffer,
  contentType: string | undefined = 'application/json',
  path = '/fees/calculate',
): Promise<{ status?: number; contentType?: string; json: unknown }> {
  return new Promise((resolve, reject) => {
    const headers = contentType === '' ? {} : { 'Content-Type': contentType };
    const req = request({ port, host: '127.0.0.1', method: 'POST', path, headers, agent: false }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('error', reject);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            contentType: res.headers['content-type'],
            json: JSON.parse(Buffer.concat(chunks).toString('utf8')),
          });
        } catch (error) {
          reject(error);
        }
      });
    });
    req.on('error', reject);
    req.end(body);
  });
}

const ok = (json: unknown) => ({ status: 200, contentType: 'application/json', json });
const rejected = (json: unknown) => ({ status: 400, contentType: 'application/json', json });

it('createFeeServer nie uruchamia serwera', () => {
  expect(createFeeServer().listening).toBe(false);
});

describe('R14, R16: endpoint wywołuje funkcję', () => {
  it('zwraca 200 z opłatą i sumą', async () => {
    expect(await post(VALID_BODY)).toStrictEqual(ok(VALID_RESULT));
  });

  it('zwraca surcharge dla gotówki i poprawnie koduje polskie znaki', async () => {
    expect(await post('{"amount":200,"paymentMethod":"Gotówka"}')).toStrictEqual(
      ok({ fee: 4, total: 209, surcharge: { label: 'Dodatkowa opłata', amount: 5 } }),
    );
  });

  it.each([
    ['{} to brak kwoty', '{}', EMPTY],
    ['tekst nie jest zamieniany na liczbę', '{"amount":"143.56","paymentMethod":"Karta"}', INVALID],
    ['liczba spoza zakresu number', '{"amount":1e400,"paymentMethod":"Karta"}', INVALID],
    ['kwota spoza zakresu', '{"amount":0,"paymentMethod":"Karta"}', { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' }],
    ['brak metody', '{"amount":100}', { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' }],
  ])('400: %s', async (_name, body, expected) => {
    expect(await post(body)).toStrictEqual(rejected(expected));
  });
});

describe('R17: nieczytelne żądanie', () => {
  it.each([
    ['puste body', ''],
    ['niepoprawny JSON', '{"amount":'],
    ['null', 'null'],
    ['tablica', '[]'],
    ['liczba', '143.56'],
    ['tekst', '"Karta"'],
    ['niepoprawny UTF-8', Buffer.from('{"amount":100,"paymentMethod":"Gotówka"}', 'latin1')],
  ])('%s', async (_name, body) => {
    expect(await post(body)).toStrictEqual(rejected(MALFORMED));
  });

  it.each([['text/plain'], ['application/x-www-form-urlencoded'], ['application/jsonp'], ['application/problem+json']])(
    'Content-Type %s',
    async (contentType) => {
      expect(await post(VALID_BODY, contentType)).toStrictEqual(rejected(MALFORMED));
    },
  );

  it.each([['application/json; charset=utf-8'], ['Application/JSON'], ['']])(
    'Content-Type "%s" jest przyjmowany (pusty oznacza brak nagłówka)',
    async (contentType) => {
      expect(await post(VALID_BODY, contentType)).toStrictEqual(ok(VALID_RESULT));
    },
  );
});

it('zerwane połączenie nie przerywa pracy serwera', async () => {
  const accepted = once(server, 'request');
  const socket = connect(port, '127.0.0.1');
  socket.write('POST /fees/calculate HTTP/1.1\r\nHost: x\r\nContent-Length: 100\r\n\r\n{"amount":');
  const [req] = await accepted;
  const closed = new Promise((resolve) => req.once('close', resolve));
  socket.destroy();
  await closed;

  expect(await post(VALID_BODY)).toStrictEqual(ok(VALID_RESULT));
});
