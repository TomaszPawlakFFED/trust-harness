import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { calculateCart } from '../../src/cart.js';
import { checkout } from '../../src/checkout.js';
import { calculateFee } from '../../src/fee-calculator.js';

const GENERATED_AT = new Date('2026-12-29T13:05:00.000Z');

// Ceny z K1, w groszach.
const PRICES = new Map([
  ['Plecak', 11900],
  ['Lampka', 8100],
  ['Kubek', 2456],
  ['Notes', 1250],
  ['Naklejka', 110],
]);

const product = fc.constantFrom('Plecak', 'plecak', 'Lampka', 'LAMPKA', 'Kubek', 'kubek', 'Notes', 'nOTES', 'Naklejka', 'naklejka');

// Razem najwyżej 84 sztuki: to mniej niż limit 99, a 84 × 119,00 zł = 9996,00 zł mieści się w limicie kwoty.
// Dlatego każdy wylosowany koszyk jest poprawny.
const validCart = fc.oneof(
  fc.array(fc.record({ product, quantity: fc.integer({ min: 1, max: 8 }) }), { minLength: 1, maxLength: 10 }),
  fc.array(fc.record({ product, quantity: fc.integer({ min: 1, max: 84 }) }), { minLength: 1, maxLength: 1 }),
);
const method = fc.constantFrom('Karta', 'Blik', 'Przelew', 'Gotówka');

// Sprawdza, że kwota jest pełnym groszem, i zamienia ją na grosze.
function grosze(amount: number): number {
  const result = Math.round(amount * 100);
  expect(result / 100).toBe(amount);
  return result;
}

// Wyniki trzech części dla tych samych danych.
function run(cart: unknown, paymentMethod: string) {
  const cartResult = calculateCart(cart);
  if ('errors' in cartResult) throw new Error('Koszyk miał być poprawny');
  const feeResult = calculateFee(cartResult.amount, paymentMethod);
  if ('error' in feeResult) throw new Error('Kalkulator miał przyjąć kwotę koszyka');
  const receipt = checkout(cart, paymentMethod, GENERATED_AT);
  if ('errors' in receipt) throw new Error('Paragon miał powstać');
  return { cartResult, feeResult, receipt };
}

it('PN1, P8 (przypadek 15): suma jest równa sumie z kalkulatora i zgadza się co do grosza', async () => {
  await fc.assert(
    fc.property(validCart, method, (cart, paymentMethod) => {
      const { feeResult, receipt } = run(cart, paymentMethod);

      expect(receipt.total).toBe(feeResult.total);
      const surcharge = receipt.surcharge === undefined ? 0 : grosze(receipt.surcharge.amount);
      expect(grosze(receipt.amount) + grosze(receipt.fee) + surcharge).toBe(grosze(receipt.total));
    }),
  );
});

it('PN2, P4 (przypadek 15): produkty, liczby sztuk i kolejność są takie jak w wyniku koszyka', async () => {
  await fc.assert(
    fc.property(validCart, method, (cart, paymentMethod) => {
      const { cartResult, receipt } = run(cart, paymentMethod);

      expect(receipt.items.map((item) => [item.product, item.quantity])).toStrictEqual(
        cartResult.items.map((item) => [item.product, item.quantity]),
      );
    }),
  );
});

it('PN3, P1, P6, P7 (przypadek 15): kwoty są takie jak w wynikach koszyka i kalkulatora', async () => {
  await fc.assert(
    fc.property(validCart, method, (cart, paymentMethod) => {
      const { cartResult, feeResult, receipt } = run(cart, paymentMethod);

      expect(receipt.amount).toBe(cartResult.amount);
      expect(receipt.fee).toBe(feeResult.fee);
      expect(receipt.surcharge).toStrictEqual(feeResult.surcharge);
      expect('surcharge' in receipt).toBe(paymentMethod === 'Gotówka');
      expect(receipt.items.map((item) => item.value)).toStrictEqual(cartResult.items.map((item) => item.value));
      for (const item of receipt.items) {
        expect(grosze(item.price)).toBe(PRICES.get(item.product));
        expect(grosze(item.price) * item.quantity).toBe(grosze(item.value));
      }
    }),
  );
});
