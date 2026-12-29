import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { checkout } from './checkout.js';
import { calculateFee } from './fee-calculator.js';

const MALFORMED_REQUEST = { code: 'MALFORMED_REQUEST', error: 'Niepoprawne żądanie' };

export function createFeeServer(): Server {
  return createServer((req, res) => {
    const path = req.url?.split('?')[0];
    if (req.method === 'POST' && path === '/receipts') {
      handleReceipt(req, res).catch(() => res.destroy());
      return;
    }
    if (req.method !== 'POST' || path !== '/fees/calculate') {
      // Poza kontraktem.
      res.writeHead(404).end();
      return;
    }
    // Odczyt żądania zawodzi tylko wtedy, gdy klient zerwał połączenie, więc nie ma komu odpowiedzieć.
    handleCalculate(req, res).catch(() => res.destroy());
  });
}

async function handleCalculate(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = await readBody(req);
  // R16: surowe wartości trafiają do funkcji, która sama sprawdza wejście.
  const result = body ? calculateFee(body.amount, body.paymentMethod) : MALFORMED_REQUEST;

  res.writeHead('code' in result ? 400 : 200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(result));
}

async function handleReceipt(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = await readBody(req);
  const result = body
    ? checkout(body.cart, body.paymentMethod, new Date())
    : { errors: [MALFORMED_REQUEST] };

  res.writeHead('errors' in result ? 400 : 200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(result));
}

// Zwraca undefined dla nieczytelnego żądania (R17, P13).
async function readBody(req: IncomingMessage): Promise<Record<string, unknown> | undefined> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return isJsonContentType(req.headers['content-type'])
    ? parseJsonObject(Buffer.concat(chunks))
    : undefined;
}

// R17 odrzuca nagłówek wskazujący inny typ. Brak nagłówka nie wskazuje żadnego.
function isJsonContentType(header: string | undefined): boolean {
  return header === undefined || header.split(';')[0].trim().toLowerCase() === 'application/json';
}

function parseJsonObject(raw: Buffer): Record<string, unknown> | undefined {
  try {
    // `fatal` odrzuca niepoprawny UTF-8, zamiast po cichu podmieniać znaki.
    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}
