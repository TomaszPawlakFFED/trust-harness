import { describe, expect, it } from 'vitest';
import type { CartSuccess } from '../../src/cart.js';
import type { FeeSuccess } from '../../src/fee-calculator.js';
import { createReceipt } from '../../src/receipt.js';

// Dane wejściowe to gotowe wyniki koszyka i kalkulatora, wpisane ze specyfikacji.
const GENERATED_AT = new Date('2026-12-29T13:05:00.000Z');

describe('przykłady ze specyfikacji', () => {
  it('P1, P3, P4, P6–P10 (przykład 2): Plecak i Kubek, Karta', () => {
    const cart: CartSuccess = {
      amount: 143.56,
      items: [
        { product: 'Plecak', quantity: 1, value: 119 },
        { product: 'Kubek', quantity: 1, value: 24.56 },
      ],
    };
    const fee: FeeSuccess = { fee: 2.88, total: 146.44 };

    expect(createReceipt(cart, fee, 'Karta', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [
        { product: 'Plecak', quantity: 1, price: 119, value: 119 },
        { product: 'Kubek', quantity: 1, price: 24.56, value: 24.56 },
      ],
      amount: 143.56,
      paymentMethod: 'Karta',
      fee: 2.88,
      total: 146.44,
    });
  });

  it('P1, P4 (przykład 3): kolejność pozycji jest taka jak w wyniku koszyka', () => {
    const cart: CartSuccess = {
      amount: 143.56,
      items: [
        { product: 'Kubek', quantity: 1, value: 24.56 },
        { product: 'Plecak', quantity: 1, value: 119 },
      ],
    };
    const fee: FeeSuccess = { fee: 2.88, total: 146.44 };

    expect(createReceipt(cart, fee, 'Karta', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [
        { product: 'Kubek', quantity: 1, price: 24.56, value: 24.56 },
        { product: 'Plecak', quantity: 1, price: 119, value: 119 },
      ],
      amount: 143.56,
      paymentMethod: 'Karta',
      fee: 2.88,
      total: 146.44,
    });
  });

  it('P1, P3, P4, P6–P10 (przykład 9): 2 × Kubek i Notes, Blik', () => {
    const cart: CartSuccess = {
      amount: 61.62,
      items: [
        { product: 'Kubek', quantity: 2, value: 49.12 },
        { product: 'Notes', quantity: 1, value: 12.5 },
      ],
    };
    const fee: FeeSuccess = { fee: 2, total: 63.62 };

    expect(createReceipt(cart, fee, 'Blik', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [
        { product: 'Kubek', quantity: 2, price: 24.56, value: 49.12 },
        { product: 'Notes', quantity: 1, price: 12.5, value: 12.5 },
      ],
      amount: 61.62,
      paymentMethod: 'Blik',
      fee: 2,
      total: 63.62,
    });
  });
});

describe('przypadki testera', () => {
  it('P1, P3, P8, P9 (przypadek 1): kwoty są przepisane z wyników, a nie policzone od nowa', () => {
    // Kwoty celowo do siebie nie pasują: kod, który liczy je sam, da inny wynik.
    const cart: CartSuccess = {
      amount: 500,
      items: [{ product: 'Kubek', quantity: 3, value: 73.68 }],
    };
    const fee: FeeSuccess = {
      fee: 7.77,
      total: 999.99,
      surcharge: { label: 'Dodatkowa opłata', amount: 6.66 },
    };

    expect(createReceipt(cart, fee, 'Gotówka', GENERATED_AT)).toStrictEqual({
      generatedAt: '2026-12-29T13:05:00.000Z',
      items: [{ product: 'Kubek', quantity: 3, price: 24.56, value: 73.68 }],
      amount: 500,
      paymentMethod: 'Gotówka',
      fee: 7.77,
      surcharge: { label: 'Dodatkowa opłata', amount: 6.66 },
      total: 999.99,
    });
  });

  it('P5 (przypadek 2): data jest w UTC, także gdy w UTC jest już następny dzień', () => {
    const cart: CartSuccess = {
      amount: 12.5,
      items: [{ product: 'Notes', quantity: 1, value: 12.5 }],
    };
    const fee: FeeSuccess = { fee: 2, total: 14.5 };

    expect(createReceipt(cart, fee, 'Blik', new Date('2026-12-29T23:30:00.000-05:00'))).toStrictEqual({
      generatedAt: '2026-12-30T04:30:00.000Z',
      items: [{ product: 'Notes', quantity: 1, price: 12.5, value: 12.5 }],
      amount: 12.5,
      paymentMethod: 'Blik',
      fee: 2,
      total: 14.5,
    });
  });
});
