import { describe, expect, it } from 'vitest';
import { calculateCart, type CartSuccess } from '../../src/cart.js';
import { calculateFee } from '../../src/fee-calculator.js';

const EMPTY = { code: 'EMPTY_CART', error: 'Koszyk jest pusty' };
const MISSING = { code: 'MISSING_CART', error: 'Brak koszyka' };
const TOO_HIGH = { code: 'CART_AMOUNT_TOO_HIGH', error: 'Kwota koszyka przekracza 10 000,00 zł' };
const invalidItem = (n: number) => ({ code: 'INVALID_ITEM', error: `Niepoprawna pozycja nr ${n}` });
const unknown = (x: string) => ({ code: 'UNKNOWN_PRODUCT', error: `Nieznany produkt: ${x}` });
const badQuantity = (x: string) => ({
  code: 'INVALID_QUANTITY',
  error: `Zła liczba sztuk produktu ${x}: dozwolone są liczby całkowite, razem od 1 do 99`,
});

type Line = [quantity: unknown, product: unknown];
const cart = (...lines: Line[]) => lines.map(([quantity, product]) => ({ product, quantity }));

describe('przykłady ze specyfikacji: poprawne koszyki', () => {
  it.each<[number, Line[], number]>([
    [1, [[1, 'Plecak'], [1, 'Kubek']], 143.56],
    [2, [[1, 'Plecak'], [1, 'Lampka']], 200],
    [3, [[1, 'Naklejka']], 1.1],
    [4, [[3, 'Naklejka']], 3.3],
    [5, [[1, 'Plecak'], [1, 'Lampka'], [1, 'Kubek'], [1, 'Notes'], [1, 'Naklejka']], 238.16],
    [6, [[5, 'Plecak'], [5, 'Lampka']], 1000],
    [7, [[5, 'Plecak'], [5, 'Lampka'], [1, 'Naklejka']], 1001.1],
    [8, [[50, 'Plecak'], [50, 'Lampka']], 10000],
    [10, [[50, 'Naklejka']], 55],
    [11, [[3, 'Kubek']], 73.68],
    [12, [[99, 'Naklejka']], 108.9],
  ])('przykład %i', (_nr, lines, amount) => {
    expect(calculateCart(cart(...lines))).toHaveProperty('amount', amount);
  });

  // toStrictEqual wykrywa też nadmiarowe pola.
  it('przykład 15: łączy pozycje tego samego produktu', () => {
    expect(calculateCart(cart([2, 'Kubek'], [1, 'Kubek']))).toStrictEqual({
      amount: 73.68,
      items: [{ product: 'Kubek', quantity: 3, value: 73.68 }],
    });
  });

  it('przykład 24: w wyniku jest nazwa z katalogu', () => {
    expect(calculateCart(cart([2, 'kubek']))).toStrictEqual({
      amount: 49.12,
      items: [{ product: 'Kubek', quantity: 2, value: 49.12 }],
    });
  });

  it('przykład 26: cena od klienta jest ignorowana', () => {
    expect(calculateCart([{ product: 'Plecak', quantity: 1, price: 1 }])).toStrictEqual({
      amount: 119,
      items: [{ product: 'Plecak', quantity: 1, value: 119 }],
    });
  });

  it('przykład 27: kwota i lista pozycji', () => {
    expect(calculateCart(cart([2, 'Kubek'], [1, 'Notes']))).toStrictEqual({
      amount: 61.62,
      items: [
        { product: 'Kubek', quantity: 2, value: 49.12 },
        { product: 'Notes', quantity: 1, value: 12.5 },
      ],
    });
  });
});

describe('przykłady ze specyfikacji: odrzucone koszyki', () => {
  it.each<[number, unknown, unknown[]]>([
    [9, cart([50, 'Plecak'], [50, 'Lampka'], [1, 'Naklejka']), [TOO_HIGH]],
    [13, cart([100, 'Naklejka']), [badQuantity('Naklejka')]],
    [14, cart([60, 'Naklejka'], [60, 'Naklejka']), [badQuantity('Naklejka')]],
    [16, cart([60, 'Naklejka'], [-10, 'Naklejka']), [badQuantity('Naklejka')]],
    [17, cart([1.5, 'Kubek']), [badQuantity('Kubek')]],
    [18, cart([100, 'Plecak']), [badQuantity('Plecak'), TOO_HIGH]],
    [19, cart([1, 'Rower'], [0, 'Kubek']), [unknown('Rower'), badQuantity('Kubek')]],
    [20, cart([1, 'Rower'], [1, 'Hulajnoga']), [unknown('Rower'), unknown('Hulajnoga')]],
    [21, cart([1, 'Plecak'], [1, 'Rower']), [unknown('Rower')]],
    [22, [], [EMPTY]],
    [23, null, [MISSING]],
    [25, cart([2, ' Kubek ']), [unknown(' Kubek ')]],
    [
      28,
      cart([1, 'Kubek'], [100, 'plecak'], [100, 'Naklejka']),
      [badQuantity('plecak'), badQuantity('Naklejka'), TOO_HIGH],
    ],
    [29, [{ product: 'Plecak', quantity: 1 }, { quantity: 1 }], [invalidItem(2)]],
  ])('przykład %i', (_nr, input, errors) => {
    expect(calculateCart(input)).toStrictEqual({ errors });
  });
});

describe('wejście', () => {
  it.each([[undefined], [null], ['Plecak'], [''], [{}], [5], [true]])(
    'K7: %j to brak koszyka',
    (input) => {
      expect(calculateCart(input)).toStrictEqual({ errors: [MISSING] });
    },
  );

  it.each([
    ['0', 0],
    ['-0', -0],
    ['ujemna', -1],
    ['ułamek', 0.5],
    ['tekst', '2'],
    ['NaN', NaN],
    ['nieskończoność', Infinity],
    ['minus nieskończoność', -Infinity],
    ['null', null],
    ['brak', undefined],
    ['bigint', 1n],
    ['symbol', Symbol('1')],
    ['tablica', [1]],
  ])('K5: liczba sztuk %s to jeden błąd', (_name, quantity) => {
    expect(calculateCart(cart([quantity, 'Plecak']))).toStrictEqual({
      errors: [badQuantity('Plecak')],
    });
  });

  it.each([
    ['null', null],
    ['tekst', 'Plecak'],
    ['liczba', 1],
    ['tablica', []],
    ['brak nazwy', { quantity: 0 }],
    ['pusta nazwa', { product: '', quantity: 1 }],
    ['nazwa null', { product: null, quantity: 1 }],
    ['nazwa w tablicy', { product: ['Plecak'], quantity: 1 }],
  ])('K14: pozycja nie do odczytania (%s)', (_name, item) => {
    expect(calculateCart([item])).toStrictEqual({ errors: [invalidItem(1)] });
  });

  it('K14: dziura w tablicy to pozycja nie do odczytania', () => {
    expect(calculateCart(new Array(2))).toStrictEqual({ errors: [invalidItem(1), invalidItem(2)] });
  });

  it.each([
    ['nazwy', { get product() { throw new Error('odczyt'); }, quantity: 1 }],
    ['liczby sztuk', { product: 'Kubek', get quantity() { throw new Error('odczyt'); } }],
  ])('K14: wyjątek przy odczycie %s to pozycja nie do odczytania', (_name, item) => {
    expect(calculateCart([...cart([100, 'Plecak']), item])).toStrictEqual({
      errors: [badQuantity('Plecak'), invalidItem(2)],
    });
  });

  it.each([[' '], ['Kubek\n'], ['\u212Aubek'], ['Kube'], ['Kubeki'], ['constructor'], ['__proto__']])(
    'K9: %j to nieznany produkt',
    (product) => {
      expect(calculateCart(cart([1, product]))).toStrictEqual({ errors: [unknown(product)] });
    },
  );

  it.each(['Plecak', 'Lampka', 'Kubek', 'Notes', 'Naklejka'])(
    'K9: wielkość liter w nazwie %s nie ma znaczenia',
    (product) => {
      const expected = calculateCart(cart([1, product]));
      expect(expected).toHaveProperty('amount');
      expect(calculateCart(cart([1, product.toUpperCase()]))).toStrictEqual(expected);
      expect(calculateCart(cart([1, product.toLowerCase()]))).toStrictEqual(expected);
    },
  );
});

describe('łączenie i kolejność błędów', () => {
  it.each<[string, unknown, unknown[]]>([
    ['K12: różne zapisy nieznanego produktu', cart([1, 'Rower'], [1, 'ROWER']), [unknown('Rower'), unknown('ROWER')]],
    ['K12: 60 + 60 nieznanego produktu', cart([60, 'Rower'], [60, 'Rower']), [unknown('Rower'), badQuantity('Rower')]],
    ['K15: K9 przed K5', cart([0, 'Rower']), [unknown('Rower'), badQuantity('Rower')]],
    ['K16: pierwszy zapis', cart([60, 'kubek'], [60, 'KUBEK']), [badQuantity('kubek')]],
    ['K16: pierwszy zapis, choć zła jest druga pozycja', cart([1, 'kubek'], [0, 'KUBEK']), [badQuantity('kubek')]],
    ['K6: kilka złych pozycji produktu to jeden błąd', cart([0, 'Kubek'], ['x', 'Kubek']), [badQuantity('Kubek')]],
    ['K12: K4 po połączeniu', cart([60, 'Plecak'], [60, 'Plecak']), [badQuantity('Plecak'), TOO_HIGH]],
    ['K12: bez K4 przy nieznanym produkcie', cart([100, 'Plecak'], [1, 'Rower']), [badQuantity('Plecak'), unknown('Rower')]],
    ['K12: bez K4 przy złej liczbie sztuk', cart([100, 'Plecak'], [0, 'Kubek']), [badQuantity('Plecak'), badQuantity('Kubek')]],
    ['K12: bez K4 przy pozycji nie do odczytania', [...cart([100, 'Plecak']), null], [badQuantity('Plecak'), invalidItem(2)]],
    [
      'K15: miejsce według pierwszego wystąpienia, K14 na swoim miejscu',
      [...cart([1, 'Kubek']), null, ...cart([1, 'Rower'], [0, 'Kubek']), {}],
      [badQuantity('Kubek'), invalidItem(2), unknown('Rower'), invalidItem(5)],
    ],
  ])('%s', (_name, input, errors) => {
    expect(calculateCart(input)).toStrictEqual({ errors });
  });

  it('K15: pozycje w wyniku według pierwszego wystąpienia', () => {
    expect(calculateCart(cart([1, 'Notes'], [1, 'Kubek'], [1, 'NOTES']))).toStrictEqual({
      amount: 49.56,
      items: [
        { product: 'Notes', quantity: 2, value: 25 },
        { product: 'Kubek', quantity: 1, value: 24.56 },
      ],
    });
  });

  it('nie zmienia koszyka klienta', () => {
    const input = cart([1, 'kubek'], [2, 'Kubek']);
    const copy = structuredClone(input);
    calculateCart(input);
    expect(input).toStrictEqual(copy);
  });
});

describe('niezmienniki', () => {
  const PRICES = { Plecak: 11900, Lampka: 8100, Kubek: 2456, Notes: 1250, Naklejka: 110 };

  it('KN3, KN4: każda liczba sztuk każdego produktu daje dokładną kwotę', () => {
    for (const [product, price] of Object.entries(PRICES)) {
      for (let quantity = 1; quantity <= 99 && quantity * price <= 1_000_000; quantity++) {
        const amount = (quantity * price) / 100;
        expect(calculateCart(cart([quantity, product]))).toStrictEqual({
          amount,
          items: [{ product, quantity, value: amount }],
        });
      }
    }
  });

  it('KN2: kolejność pozycji nie zmienia kwoty', () => {
    const lines: Line[] = [[7, 'Kubek'], [3, 'Naklejka'], [2, 'Plecak'], [5, 'kubek']];
    const { amount } = calculateCart(cart(...lines)) as CartSuccess;
    expect(amount).toBe(536.02);
    expect(calculateCart(cart(...lines.reverse()))).toHaveProperty('amount', amount);
  });

  it('KN1 i zgodność z kalkulatorem: przyjmuje najmniejszą i największą kwotę', () => {
    for (const input of [cart([1, 'Naklejka']), cart([50, 'Plecak'], [50, 'Lampka'])]) {
      const { amount } = calculateCart(input) as CartSuccess;
      expect(calculateFee(amount, 'Karta')).toHaveProperty('fee');
    }
  });
});
