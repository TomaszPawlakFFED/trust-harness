// EKSPERYMENT: czy testy własności (property-based) wykryją rzadki błąd zaokrąglenia?
//
// Zwykły test sprawdza konkretny przykład: „dla 100 zł opłata to 2 zł”.
// Test własności sprawdza regułę, która ma być prawdziwa dla KAŻDEJ kwoty,
// a biblioteka fast-check sama losuje kwoty i szuka takiej, która regułę łamie.
//
// Plik bierze jeden celowo błędny wzór i sprawdza go tą samą regułą na trzy sposoby:
// 100 losowań, 10 000 losowań i pełne przejście po wszystkich kwotach.
//
// UWAGA: tutaj czerwony test to dobry wynik, bo oznacza, że błąd został wykryty.
// Zielony test oznacza, że błąd się prześlizgnął.

import * as fc from 'fast-check';
import { expect, it } from 'vitest';

// Celowo błędny wzór, przed którym ostrzega specyfikacja (sekcja pod R6).
// Zawyża opłatę o grosz dla 219 z 90 001 kwot od 100 do 1000 zł, np. dla 100,50 zł.
//
// Skąd błąd: komputer nie zapisze 0.02 dokładnie, więc dla 100,50 zł mnożenie daje
// odrobinę więcej niż 201 groszy. Math.ceil zaokrągla w górę nawet tak małą nadwyżkę,
// więc zamiast 2,01 zł wychodzi 2,02 zł.
const buggyFee = (amount: number) => Math.ceil(amount * 0.02 * 100) / 100;

// Sprawdzana własność: opłata zaokrąglona w górę do grosza może przekroczyć
// dokładne 2% kwoty tylko o mniej niż jeden grosz.
function checkUpperLimit(grosze: number) {
  // Wzór przyjmuje złote, więc zamieniamy grosze na złote, a wynik z powrotem na grosze.
  // Math.round usuwa tylko szum po mnożeniu przez 100, nie ukrywa błędu o cały grosz.
  const fee = Math.round(buggyFee(grosze / 100) * 100);

  // Warunek to: fee < grosze * 2/100 + 1, czyli „opłata < dokładne 2% + 1 grosz”.
  // Obie strony są pomnożone przez 100, żeby liczyć na liczbach całkowitych
  // i żeby sam test nie miał błędów zaokrągleń.
  // Przykład dla 100,50 zł: 202 * 100 = 20 200, limit 10 050 * 2 + 100 = 20 200.
  // 20 200 nie jest mniejsze od 20 200, więc test wykrywa błąd.
  // Drugi argument expect to opis, który pojawi się w komunikacie o błędzie.
  expect(fee * 100, `kwota ${grosze / 100} zł`).toBeLessThan(grosze * 2 + 100);
}

// Generator danych (arbitrary): losuje całkowitą liczbę groszy od 10 000 do 100 000,
// czyli kwoty od 100,00 zł do 1000,00 zł, włącznie z oboma końcami.
const groszeArb = fc.integer({ min: 10_000, max: 100_000 });

// fc.property łączy generator z funkcją sprawdzającą, a fc.assert ją uruchamia
// numRuns razy. Gdy znajdzie błąd, fast-check szuka prostszej kwoty, która też
// go wywołuje (shrinking), i podaje ją w komunikacie razem z ziarnem losowania (seed),
// dzięki któremu można powtórzyć ten sam przebieg.

// Błędna jest mniej więcej 1 kwota na 411, więc 100 losowań zwykle jej nie trafi
// (szansa wykrycia to około 22% przy równomiernym losowaniu).
// Wynik może się zmieniać między uruchomieniami.
it('fast-check, 100 losowań', async () => {
  await fc.assert(fc.property(groszeArb, checkUpperLimit), { numRuns: 100 });
});

// Przy 10 000 losowań trafienie jest praktycznie pewne, choć nadal zależy od losu.
it('fast-check, 10 000 losowań', async () => {
  await fc.assert(fc.property(groszeArb, checkUpperLimit), { numRuns: 10_000 });
});

// Bez losowania: sprawdza wszystkie 90 001 kwot, więc zawsze wykryje błąd.
// Zatrzymuje się na pierwszej błędnej kwocie. To możliwe, bo zakres jest mały;
// przy większych zakresach zostaje losowanie.
it('pętla po każdej kwocie', () => {
  for (let grosze = 10_000; grosze <= 100_000; grosze++) checkUpperLimit(grosze);
});
