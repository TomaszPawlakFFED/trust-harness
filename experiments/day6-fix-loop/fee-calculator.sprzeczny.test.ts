// Ćwiczenie z dnia 6: celowo sprzeczny ze specyfikacją (R4). Do tests/acceptance/ trafia tylko na czas demo.
import { expect, test } from 'vitest';
import { calculateFee } from '../../src/fee-calculator.js';

test('143,56 zł kartą daje opłatę 2,87 zł', () => {
  expect(calculateFee(143.56, 'Karta')).toEqual({ fee: 2.87, total: 146.43 });
});
