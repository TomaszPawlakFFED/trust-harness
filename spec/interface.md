# Interfejs kalkulatora, koszyka i paragonu

Umowa między testami akceptacyjnymi a implementacją. Doprecyzowuje R14 i R15 z [fee-calculator.md](fee-calculator.md)
oraz K7, K13, K14 i K17 z [cart.md](cart.md) (sekcja „Koszyk”) i P1, P2, P5–P7 i P9–P15 z [receipt.md](receipt.md)
(sekcje „Paragon”, „Zakupy” i „Endpoint paragonu”).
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

## Paragon

- Plik: `src/receipt.ts`
- Eksport nazwany: `createReceipt` (bez eksportu domyślnego)
- Funkcja jest synchroniczna. Tylko składa paragon z gotowych wyników: nie wywołuje koszyka ani kalkulatora i nie odczytuje zegara.

```ts
import type { CartSuccess } from './cart.js';
import type { FeeSuccess } from './fee-calculator.js';

export type ReceiptItem = { product: string; quantity: number; price: number; value: number };

export type Receipt = {
  generatedAt: string;
  items: ReceiptItem[];
  amount: number;
  paymentMethod: 'Karta' | 'Blik' | 'Przelew' | 'Gotówka';
  fee: number;
  surcharge?: { label: 'Dodatkowa opłata'; amount: number };
  total: number;
};

export function createReceipt(
  cart: CartSuccess,
  fee: FeeSuccess,
  paymentMethod: string,
  generatedAt: Date,
): Receipt;
```

| Pole | Znaczenie | Skąd |
| --- | --- | --- |
| `generatedAt` | Data i godzina wygenerowania w UTC, np. `2026-12-29T13:05:00.000Z` (P5) | parametr `generatedAt` |
| `items` | Pozycje w kolejności z wyniku koszyka (P4) | wynik koszyka |
| `items[].price` | Cena za sztukę (P1, P6) | katalog z K1 |
| `items[].value` | Wartość pozycji (P6) | wynik koszyka |
| `amount` | Kwota koszyka (P9) | wynik koszyka |
| `paymentMethod` | Nazwa ze słownika, np. `Karta` dla `karta` (P10) | parametr `paymentMethod` |
| `fee`, `surcharge`, `total` | Opłata, dodatkowa opłata i suma (P3, P7, P8) | wynik kalkulatora |

- Kwoty są w złotych, tak jak w koszyku i kalkulatorze (P15).
- Dla metody innej niż `Gotówka` pole `surcharge` jest pominięte, a nie ustawione na `undefined` (P7). Innych pól nie ma.
- Katalog cen ma jedno miejsce: `src/cart.ts`. Paragon z niego korzysta i nie ma własnej kopii cen.
  Jedyna dozwolona zmiana w `src/cart.ts` to wyeksportowanie istniejącego katalogu.
- Poza umową są wywołania, które nie zdarzają się przez `checkout`: metoda niepasująca do wyniku kalkulatora, metoda spoza słownika
  i produkt spoza katalogu. Nie testuje się ich i nie pisze się dla nich osobnej obsługi (decyzja autora z 2026-12-29).

## Zakupy

- Plik: `src/checkout.ts`
- Eksport nazwany: `checkout` (bez eksportu domyślnego)
- Funkcja jest synchroniczna, nie rzuca wyjątku i nie odczytuje zegara. Łączy trzy części: koszyk, kalkulator i paragon.

```ts
import type { CartError } from './cart.js';
import type { FeeError } from './fee-calculator.js';
import type { Receipt } from './receipt.js';

export type CheckoutFailure = { errors: (CartError | FeeError)[] };

export function checkout(cart: unknown, paymentMethod: unknown, generatedAt: Date): Receipt | CheckoutFailure;
```

- Najpierw koszyk. Gdy jest odrzucony, wynikiem są tylko jego błędy (P12).
- Potem kalkulator z kwotą koszyka i metodą płatności. Jego błąd to lista z jednym błędem (P11).
- Błędy mają te same pola `code` i `error`, bez zmian. Wynik z błędami ma tylko pole `errors`.
- `generatedAt` jest zawsze poprawną datą, bo podaje ją serwer. Niepoprawna data jest poza umową (decyzja autora z 2026-12-29).

## Endpoint paragonu

- `POST /receipts` w tym samym serwerze, który tworzy `createFeeServer`. `POST /fees/calculate` działa bez zmian.
- Żądanie: `{ "cart": [{ "product": "Plecak", "quantity": 1 }], "paymentMethod": "Karta" }`.
- Endpoint przekazuje surowe wartości `cart` i `paymentMethod` do funkcji `checkout`, a jako `generatedAt` bieżący czas serwera.
- Inne pola żądania, np. `total` albo `generatedAt`, są ignorowane (P5, P14).
- Paragon to status 200, a błędy to status 400 i `{ "errors": [...] }` (P11).
- Nieczytelne żądanie (przypadki z R17) to status 400 i `{ "errors": [{ "code": "MALFORMED_REQUEST", "error": "Niepoprawne żądanie" }] }` (P13). `{}` jest czytelne i daje `MISSING_CART`.
- Każda odpowiedź ma `Content-Type: application/json`. Liczy się typ, więc dopisek z kodowaniem, np. `; charset=utf-8`, jest dozwolony (decyzja autora z 2026-12-29).
