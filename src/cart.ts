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

// Kwoty w całkowitych groszach (K11).
const MAX_AMOUNT = 10_000_00;
const MAX_QUANTITY = 99;

// Wyrażenia z flagą `i` zamiast toLowerCase(), tak jak w kalkulatorze: znak kelwina (U+212A) to nie „k”.
export const CATALOG = [
  { name: 'Plecak', pattern: /^Plecak$/i, price: 119_00 },
  { name: 'Lampka', pattern: /^Lampka$/i, price: 81_00 },
  { name: 'Kubek', pattern: /^Kubek$/i, price: 24_56 },
  { name: 'Notes', pattern: /^Notes$/i, price: 12_50 },
  { name: 'Naklejka', pattern: /^Naklejka$/i, price: 1_10 },
];

// Pozycja po połączeniu (K6). `quantity` to NaN, gdy któraś z łączonych pozycji ma złą liczbę sztuk.
type Line = { spelling: string; product?: (typeof CATALOG)[number]; quantity: number };

export function calculateCart(cart: unknown): CartSuccess | CartFailure {
  if (!Array.isArray(cart)) {
    return { errors: [{ code: 'MISSING_CART', error: 'Brak koszyka' }] };
  }
  if (cart.length === 0) {
    return { errors: [{ code: 'EMPTY_CART', error: 'Koszyk jest pusty' }] };
  }

  // Map pamięta kolejność dodania, czyli kolejność z K15. Kluczem pozycji nie do odczytania jest jej numer.
  const lines = new Map<string | number, Line | CartError>();
  for (let number = 1; number <= cart.length; number++) {
    const item = readItem(cart, number - 1);
    if (item === undefined) {
      lines.set(number, { code: 'INVALID_ITEM', error: `Niepoprawna pozycja nr ${number}` });
      continue;
    }
    const { spelling } = item;
    const product = CATALOG.find(({ pattern }) => pattern.test(spelling));
    const key = product?.name ?? spelling;
    const line = (lines.get(key) as Line | undefined) ?? { spelling, product, quantity: 0 };
    line.quantity += item.quantity;
    lines.set(key, line);
  }

  const errors: CartError[] = [];
  const items: CartItem[] = [];
  // NaN, gdy kwoty nie da się policzyć. Porównanie z maksimum jest wtedy fałszywe (K12).
  let amount = 0;
  for (const line of lines.values()) {
    if ('code' in line) {
      errors.push(line);
      amount = NaN;
      continue;
    }
    const { spelling, product, quantity } = line;
    if (product === undefined) {
      errors.push({ code: 'UNKNOWN_PRODUCT', error: `Nieznany produkt: ${spelling}` });
    }
    if (!(quantity <= MAX_QUANTITY)) {
      errors.push({
        code: 'INVALID_QUANTITY',
        error: `Zła liczba sztuk produktu ${spelling}: dozwolone są liczby całkowite, razem od 1 do 99`,
      });
    }
    const value = product === undefined ? NaN : product.price * quantity;
    amount += value;
    items.push({ product: product?.name ?? spelling, quantity, value: value / 100 });
  }
  if (amount > MAX_AMOUNT) {
    errors.push({ code: 'CART_AMOUNT_TOO_HIGH', error: 'Kwota koszyka przekracza 10 000,00 zł' });
  }

  return errors.length > 0 ? { errors } : { amount: amount / 100, items };
}

// Zwraca undefined, gdy pozycji nie da się odczytać (K14), także gdy sam odczyt rzuca wyjątek.
// Zła liczba sztuk pojedynczej pozycji (K5, K6) to NaN.
function readItem(cart: unknown[], index: number): { spelling: string; quantity: number } | undefined {
  try {
    const item = cart[index];
    if (typeof item !== 'object' || item === null) {
      return undefined;
    }
    const { product, quantity } = item as Record<string, unknown>;
    if (typeof product !== 'string' || product === '') {
      return undefined;
    }
    const isValid = typeof quantity === 'number' && Number.isInteger(quantity) && quantity >= 1;
    return { spelling: product, quantity: isValid ? quantity : NaN };
  } catch {
    return undefined;
  }
}
