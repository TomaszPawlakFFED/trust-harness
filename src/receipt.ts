import { CATALOG, type CartSuccess } from './cart.js';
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

const METHOD_NAMES = ['Karta', 'Blik', 'Przelew', 'Gotówka'] as const;

// Produkt spoza katalogu i metoda spoza słownika są poza umową, stąd `!`.
export function createReceipt(
  cart: CartSuccess,
  fee: FeeSuccess,
  paymentMethod: string,
  generatedAt: Date,
): Receipt {
  return {
    generatedAt: generatedAt.toISOString(),
    items: cart.items.map(({ product, quantity, value }) => ({
      product,
      quantity,
      // Katalog podaje ceny w groszach.
      price: CATALOG.find(({ name }) => name === product)!.price / 100,
      value,
    })),
    amount: cart.amount,
    paymentMethod: METHOD_NAMES.find((name) => name.toLowerCase() === paymentMethod.toLowerCase())!,
    fee: fee.fee,
    ...(fee.surcharge && { surcharge: fee.surcharge }),
    total: fee.total,
  };
}
