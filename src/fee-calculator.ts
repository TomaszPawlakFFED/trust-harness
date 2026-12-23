export type FeeSuccess = {
  fee: number;
  total: number;
  surcharge?: { label: 'Dodatkowa opłata'; amount: number };
};

export type FeeError = {
  code: 'EMPTY_AMOUNT' | 'INVALID_AMOUNT' | 'AMOUNT_OUT_OF_RANGE' | 'UNKNOWN_PAYMENT_METHOD';
  error: string;
};

// Kwoty w całkowitych groszach (A14).
const MIN_AMOUNT = 50_00;
const MAX_AMOUNT = 1000_00;
const MIN_FEE = 2_00;
const MAX_FEE = 20_00;
const CASH_SURCHARGE = 5_00;

// Wyrażenia z flagą `i` zamiast toLowerCase(), które zamienia np. znak kelwina (U+212A) na zwykłe „k”.
const METHODS = [
  { name: /^Karta$/i, percent: 2, surcharge: 0 },
  { name: /^Blik$/i, percent: 0, surcharge: 0 },
  { name: /^Przelew$/i, percent: 5, surcharge: 0 },
  { name: /^Gotówka$/i, percent: 2, surcharge: CASH_SURCHARGE },
];

export function calculateFee(amount: unknown, paymentMethod: unknown): FeeSuccess | FeeError {
  // Kolejność sprawdzania według R13: R12, R9, R11, R10.
  if (amount === undefined || amount === null || amount === '') {
    return { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
  }
  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    !hasAtMostTwoDecimals(amount)
  ) {
    return { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
  }

  const amountInGrosze = Math.round(amount * 100);
  if (amountInGrosze < MIN_AMOUNT || amountInGrosze > MAX_AMOUNT) {
    return { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' };
  }

  const method =
    typeof paymentMethod === 'string'
      ? METHODS.find(({ name }) => name.test(paymentMethod))
      : undefined;
  if (method === undefined) {
    return { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };
  }

  const roundedFee = Math.ceil((amountInGrosze * method.percent) / 100);
  const fee = Math.min(Math.max(roundedFee, MIN_FEE), MAX_FEE);
  const result: FeeSuccess = {
    fee: fee / 100,
    total: (amountInGrosze + fee + method.surcharge) / 100,
  };
  if (method.surcharge > 0) {
    result.surcharge = { label: 'Dodatkowa opłata', amount: method.surcharge / 100 };
  }
  return result;
}

// Bez mnożenia przez 100, które dla bardzo dużych liczb gubi dokładność albo daje Infinity.
function hasAtMostTwoDecimals(value: number): boolean {
  return Number(value.toFixed(2)) === value;
}
