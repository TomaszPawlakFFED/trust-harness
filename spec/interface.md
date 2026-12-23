# Interfejs kalkulatora

Umowa między testami akceptacyjnymi a implementacją. Doprecyzowuje R14 i R15 z [fee-calculator.md](fee-calculator.md).
W razie rozbieżności specyfikacja ma pierwszeństwo.

## Moduł

- Plik: `src/fee-calculator.ts`
- Eksport nazwany: `calculateFee` (bez eksportu domyślnego)
- Funkcja jest synchroniczna.

## Sygnatura

```ts
export type FeeSuccess = {
  fee: number;
  total: number;
  surcharge?: { label: 'Dodatkowa opłata'; amount: number };
};

export type FeeError = {
  code: 'EMPTY_AMOUNT' | 'INVALID_AMOUNT' | 'AMOUNT_OUT_OF_RANGE' | 'UNKNOWN_PAYMENT_METHOD';
  error: string;
};

export function calculateFee(amount: unknown, paymentMethod: unknown): FeeSuccess | FeeError;
```

## Zasady

- Kwoty na wejściu i w wyniku są w złotych, np. `143.56`, a nie w groszach.
- Błąd jest zwracany jako wynik z polami `code` i `error`. Funkcja nie rzuca wyjątku.
- Wynik nie ma innych pól. Pole, które nie występuje, jest pominięte, a nie ustawione na `undefined`.
- Treść `error` jest dokładnie taka jak komunikat w specyfikacji.


## Endpoint

- Plik: `src/server.ts`
- Eksport nazwany: `createFeeServer`

```ts
import type { Server } from 'node:http';

export function createFeeServer(): Server;
```

- Funkcja tworzy serwer z modułu `node:http`, ale go nie uruchamia. `listen` wywołuje ten, kto jej używa.
- Import pliku niczego nie uruchamia.
- `POST /fees/calculate` działa według R14, R16 i R17. Każda odpowiedź ma `Content-Type: application/json`.
- Inne ścieżki i metody HTTP są poza kontraktem.