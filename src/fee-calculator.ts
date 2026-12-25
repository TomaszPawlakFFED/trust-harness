export type FeeSuccess = {
  fee: number;
  total: number;
  surcharge?: { label: 'Dodatkowa opłata'; amount: number };
};

export type FeeError = {
  code: 'EMPTY_AMOUNT' | 'INVALID_AMOUNT' | 'AMOUNT_OUT_OF_RANGE' | 'UNKNOWN_PAYMENT_METHOD';
  error: string;
};

type Method = { name: RegExp; percent: number; surchargeGrosze?: number };

// Flaga `i` bez `u` nie utożsamia liter spoza ASCII z literami ASCII (np. znaku kelwina U+212A z „k”),
// w odróżnieniu od toLowerCase().
const METHODS: readonly Method[] = [
  { name: /^karta$/i, percent: 2 },
  { name: /^blik$/i, percent: 0 },
  { name: /^przelew$/i, percent: 5 },
  { name: /^got\u00f3wka$/i, percent: 2, surchargeGrosze: 500 },
];

const MIN_AMOUNT = 50;
const MAX_AMOUNT = 1000;
const MIN_FEE_GROSZE = 200;
const MAX_FEE_GROSZE = 2000;

export function calculateFee(amount: unknown, paymentMethod: unknown): FeeSuccess | FeeError {
  // Kolejność sprawdzania określa R13.
  if (amount === undefined || amount === null || amount === '') {
    return { code: 'EMPTY_AMOUNT', error: 'Pusta kwota' };
  }
  if (typeof amount !== 'number' || amount < 0 || !hasAtMostTwoDecimals(amount)) {
    return { code: 'INVALID_AMOUNT', error: 'Liczba nie spełnia warunku' };
  }
  if (amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
    return { code: 'AMOUNT_OUT_OF_RANGE', error: 'Kwota spoza zakresu' };
  }
  const method =
    typeof paymentMethod === 'string' ? METHODS.find(({ name }) => name.test(paymentMethod)) : undefined;
  if (!method) {
    return { code: 'UNKNOWN_PAYMENT_METHOD', error: 'Nieznana metoda płatności' };
  }

  // A14: od tego miejsca liczymy na całkowitych groszach.
  const amountGrosze = Math.round(amount * 100);
  const roundedGrosze = Math.floor((amountGrosze * method.percent + 50) / 100);
  const feeGrosze = Math.min(Math.max(roundedGrosze, MIN_FEE_GROSZE), MAX_FEE_GROSZE);
  const fee = feeGrosze / 100;

  if (method.surchargeGrosze === undefined) {
    return { fee, total: (amountGrosze + feeGrosze) / 100 };
  }
  return {
    fee,
    total: (amountGrosze + feeGrosze + method.surchargeGrosze) / 100,
    surcharge: { label: 'Dodatkowa opłata', amount: method.surchargeGrosze / 100 },
  };
}

// Najkrótszy zapis dziesiętny liczby pokazuje jej miejsca po przecinku bez błędu mnożenia przez 100.
// NaN i wartości nieskończone nie pasują do żadnego z warunków.
function hasAtMostTwoDecimals(value: number): boolean {
  return Number.isInteger(value) || /^\d+\.\d{1,2}$/.test(String(value));
}
