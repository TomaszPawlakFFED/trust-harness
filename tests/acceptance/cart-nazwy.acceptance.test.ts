import { describe, expect, it } from 'vitest';
import { calculateCart } from '../../src/cart.js';

// Nazwa z katalogu z dopiskiem przed nią albo po niej to nieznany produkt (K9).
// Komunikat podaje zapis klienta bez zmian (K16).
const cases = [
  { product: 'Plecak XL', error: 'Nieznany produkt: Plecak XL' },
  { product: 'Mój Plecak', error: 'Nieznany produkt: Mój Plecak' },
  { product: 'Lampka XL', error: 'Nieznany produkt: Lampka XL' },
  { product: 'Moja Lampka', error: 'Nieznany produkt: Moja Lampka' },
  { product: 'Kubek XL', error: 'Nieznany produkt: Kubek XL' },
  { product: 'Mój Kubek', error: 'Nieznany produkt: Mój Kubek' },
  { product: 'Notes XL', error: 'Nieznany produkt: Notes XL' },
  { product: 'Mój Notes', error: 'Nieznany produkt: Mój Notes' },
  { product: 'Naklejka XL', error: 'Nieznany produkt: Naklejka XL' },
  { product: 'Moja Naklejka', error: 'Nieznany produkt: Moja Naklejka' },
];

describe('Koszyk: nazwy podobne do nazw z katalogu', () => {
  it.each(cases)('K9, K16: 1 × "$product" to nieznany produkt', ({ product, error }) => {
    expect(calculateCart([{ product, quantity: 1 }])).toStrictEqual({
      errors: [{ code: 'UNKNOWN_PRODUCT', error }],
    });
  });
});
