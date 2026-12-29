import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { calculateCart } from '../../src/cart.js';

// Niezmienniki KN1–KN4 ze spec/cart.md. Rachunki są na całkowitych groszach.

type Position = { product: string; quantity: number };
type Product = { name: string; price: number };

const MAX_AMOUNT = 1_000_000;
const MAX_QUANTITY = 99;

const CATALOG: Product[] = [
  { name: 'Plecak', price: 11900 },
  { name: 'Lampka', price: 8100 },
  { name: 'Kubek', price: 2456 },
  { name: 'Notes', price: 1250 },
  { name: 'Naklejka', price: 110 },
];

/** Cena w groszach, bez względu na wielkość liter w nazwie. */
function priceOf(name: string): number {
  const found = CATALOG.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (found === undefined) throw new Error(`Błąd testu: brak produktu ${name}`);
  return found.price;
}

function expectedGrosze(cart: Position[]): number {
  return cart.reduce((sum, p) => sum + priceOf(p.product) * p.quantity, 0);
}

/** Kwota poprawnego koszyka w złotych. Odrzucenie koszyka oblewa test. */
function amountOf(cart: Position[]): number {
  const result = calculateCart(structuredClone(cart));
  if ('errors' in result) {
    throw new Error(`Poprawny koszyk odrzucony: ${JSON.stringify(result.errors)}`);
  }
  return result.amount;
}

/** Kwota w groszach. Oblewa test, gdy kwota nie jest dokładnie pełnym groszem. */
function toGrosze(amount: number): number {
  const grosze = Math.round(amount * 100);
  expect(amount).toStrictEqual(grosze / 100);
  return grosze;
}

// Jeden produkt: ile sztuk, na jakie części je podzielić i jak zapisać nazwę.
const line = fc.record({
  wanted: fc.oneof(fc.integer({ min: 1, max: MAX_QUANTITY }), fc.constant(MAX_QUANTITY)),
  parts: fc.array(fc.integer({ min: 1, max: 60 }), { maxLength: 3 }),
  spelling: fc.constantFrom('catalog', 'lower', 'upper'),
});

function spell(name: string, spelling: string): string {
  if (spelling === 'lower') return name.toLowerCase();
  if (spelling === 'upper') return name.toUpperCase();
  return name;
}

// Liczbę sztuk przycina się do tego, co jeszcze mieści się w maksimum,
// więc każdy koszyk jest poprawny, a wiele z nich leży blisko 10 000,00 zł.
const randomCart: fc.Arbitrary<Position[]> = fc
  .tuple(
    fc.shuffledSubarray(CATALOG, { minLength: 1 }),
    fc.array(line, { minLength: CATALOG.length, maxLength: CATALOG.length }),
  )
  .map(([products, lines]) => {
    const cart: Position[] = [];
    let left = MAX_AMOUNT;
    products.forEach(({ name, price }, index) => {
      const drawn = lines[index];
      if (drawn === undefined) return;
      let quantity = Math.min(drawn.wanted, Math.floor(left / price));
      left -= quantity * price;
      for (const part of drawn.parts) {
        if (part < quantity) {
          cart.push({ product: spell(name, drawn.spelling), quantity: part });
          quantity -= part;
        }
      }
      if (quantity > 0) cart.push({ product: name, quantity });
    });
    return cart;
  });

// Koszyki tuż przy maksimum: 10 000,00 zł i 9999,98 zł.
const boundaryCart: fc.Arbitrary<Position[]> = fc.constantFrom<Position[]>(
  [
    { product: 'Plecak', quantity: 50 },
    { product: 'Lampka', quantity: 50 },
  ],
  [
    { product: 'Plecak', quantity: 20 },
    { product: 'Lampka', quantity: 50 },
    { product: 'Plecak', quantity: 30 },
  ],
  [
    { product: 'Plecak', quantity: 50 },
    { product: 'Lampka', quantity: 47 },
    { product: 'Kubek', quantity: 3 },
    { product: 'Notes', quantity: 8 },
    { product: 'Naklejka', quantity: 63 },
  ],
);

const validCart = fc.oneof(
  { weight: 9, arbitrary: randomCart },
  { weight: 1, arbitrary: boundaryCart },
);

const shuffled = (cart: Position[]) =>
  fc.shuffledSubarray(cart, { minLength: cart.length, maxLength: cart.length });

describe('niezmienniki koszyka', () => {
  it('KN1: kwota koszyka nie przekracza 10 000,00 zł', async () => {
    await fc.assert(
      fc.property(validCart, (cart) => {
        expect(amountOf(cart)).toBeLessThanOrEqual(10000);
      }),
    );
  });

  it('KN2: kolejność pozycji nie zmienia kwoty koszyka', async () => {
    await fc.assert(
      fc.property(
        validCart.chain((cart) => fc.tuple(fc.constant(cart), shuffled(cart))),
        ([cart, reordered]) => {
          expect(amountOf(reordered)).toStrictEqual(amountOf(cart));
        },
      ),
    );
  });

  it('KN3: kwota koszyka jest dokładnie pełnym groszem', async () => {
    await fc.assert(
      fc.property(validCart, (cart) => {
        expect(toGrosze(amountOf(cart))).toStrictEqual(expectedGrosze(cart));
      }),
    );
  });

  it('KN4: dołożenie jednej sztuki podnosi kwotę dokładnie o cenę produktu', async () => {
    // Losuje się koszyk po zmianie i zabiera z niego jedną sztukę.
    // Dzięki temu koszyk przed zmianą i po niej jest poprawny.
    await fc.assert(
      fc.property(validCart, fc.nat(), (after, seed) => {
        const index = seed % after.length;
        const changed = after[index];
        if (changed === undefined) throw new Error('Błąd testu: brak pozycji');

        const before = after
          .map((p, i) => (i === index ? { ...p, quantity: p.quantity - 1 } : p))
          .filter((p) => p.quantity > 0);
        fc.pre(before.length > 0);

        const price = priceOf(changed.product);
        const start = toGrosze(amountOf(before));

        // Sztuka dołożona do istniejącej pozycji (albo jako pozycja, której nie było).
        expect(toGrosze(amountOf(after)) - start).toStrictEqual(price);
        // Ta sama sztuka dołożona jako osobna pozycja na końcu.
        const appended = [...before, { product: changed.product, quantity: 1 }];
        expect(toGrosze(amountOf(appended)) - start).toStrictEqual(price);
      }),
    );
  });
});
