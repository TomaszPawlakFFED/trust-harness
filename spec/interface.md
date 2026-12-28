# Interfejs kalkulatora i koszyka

Umowa między testami akceptacyjnymi a implementacją. Doprecyzowuje R14 i R15 z [fee-calculator.md](fee-calculator.md)
oraz K7, K13, K14 i K17 z [cart.md](cart.md) (sekcja „Koszyk” na końcu).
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

## Koszyk

- Plik: `src/cart.ts`
- Eksport nazwany: `calculateCart` (bez eksportu domyślnego)
- Funkcja jest synchroniczna i nie rzuca wyjątku.

```ts
export type CartItem = { product: string; quantity: number; value: number };

export type CartSuccess = { amount: number; items: CartItem[] };

export type CartErrorCode =
  | 'EMPTY_CART'
  | 'MISSING_CART'
  | 'INVALID_ITEM'
  | 'UNKNOWN_PRODUCT'
  | 'INVALID_QUANTITY'
  | 'CART_AMOUNT_TOO_HIGH';

export type CartError = { code: CartErrorCode; error: string };

export type CartFailure = { errors: CartError[] };

export function calculateCart(cart: unknown): CartSuccess | CartFailure;
```

Na wejściu jest lista pozycji: `[{ product: 'Plecak', quantity: 1 }, { product: 'Kubek', quantity: 1 }]`.
Wynik to `{ amount: 143.56, items: [{ product: 'Plecak', quantity: 1, value: 119 }, { product: 'Kubek', quantity: 1, value: 24.56 }] }`.

- `amount` to kwota koszyka. Tę samą wartość przyjmuje potem `calculateFee(amount, paymentMethod)`.
- Kwoty są w złotych, tak jak w kalkulatorze.
- Odrzucony koszyk zwraca tylko `errors`, a poprawny tylko `amount` i `items`. Innych pól nie ma.
- Wszystko, co nie jest listą, to brak koszyka (`MISSING_CART`), także obiekt `{}` i liczba.
- Pozycja bez nazwy produktu (`INVALID_ITEM`) to: pozycja, która nie jest obiektem, oraz `product`, którego brakuje, który jest pustym tekstem albo nie jest tekstem. Same spacje to nieznany produkt (`UNKNOWN_PRODUCT`).
- Inne pola pozycji, np. cena podana przez klienta, są ignorowane (K10).
