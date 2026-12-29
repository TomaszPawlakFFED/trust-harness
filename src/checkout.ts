import { calculateCart, type CartError } from './cart.js';
import { calculateFee, type FeeError } from './fee-calculator.js';
import { createReceipt, type Receipt } from './receipt.js';

export type CheckoutFailure = { errors: (CartError | FeeError)[] };

export function checkout(cart: unknown, paymentMethod: unknown, generatedAt: Date): Receipt | CheckoutFailure {
  const cartResult = calculateCart(cart);
  if ('errors' in cartResult) {
    return cartResult;
  }
  const feeResult = calculateFee(cartResult.amount, paymentMethod);
  if ('code' in feeResult) {
    return { errors: [feeResult] };
  }
  // Kalkulator przyjął metodę płatności, więc jest ona tekstem.
  return createReceipt(cartResult, feeResult, paymentMethod as string, generatedAt);
}
