# Etap 5: Initial Zoom Out Review

**Cel:** `spec/fee-calculator.md` (całość). **Kontekst:** `spec/brief.md`.

| Recenzent | Status |
| --- | --- |
| `egm-zoom-out` | completed |
| `egm-inventive-catalyst` | completed |

## egm-zoom-out: 0 Blocker, 2 Major, 5 Nit

### M1. Nie wiadomo, czym jest „API” i gdzie kończy się kalkulator (Major)
* **Miejsce:** R1 („W API kwota jest liczbą JSON”), P4, P10.
* **Powód:** Nie wiadomo, czy to funkcja TypeScript, czy usługa sieciowa. Repozytorium nie ma warstwy HTTP. Od tej granicy zależą P4 i P10.
* **Rekomendacja:** Dodać zdanie o granicy (najprościej: czysta funkcja bez HTTP), potem rozstrzygnąć P4 i P10 w najmniejszej formie.

### M2. Zachowanie przy błędach nie jest jednoznaczne (Major)
* **Miejsce:** „Odrzucone wejście” (R9–R12), P6, P9.
* **Powód:** Cztery komunikaty wymagają kolejności sprawdzania, której nie ma. Dla 10,567 zł pasują R9 i R11. Brak metody i kwota `"abc"` są nieokreślone.
* **Rekomendacja:** Zwracać tylko pierwszy błąd w ustalonej kolejności, np. R12, R9, R11, R10. Brak metody jako R10, kwota niebędąca liczbą jako R9. Dodać przykład łamiący dwie reguły.

### N1. Osobna pozycja dla gotówki powiela opłatę (Nit)
* **Miejsce:** R8, A5. Kwota jest już w R7, a tekst to warstwa prezentacji. Wymóg pochodzi jednak z D8.
* **Rekomendacja:** Zapytać autora, czy tekst może dodać widok koszyka. Jeśli nie, zostawić R8.

### N2. Limity w praktyce zmieniają sens stawek (Nit)
* **Miejsce:** R3, R5, R6. `Blik` zawsze kosztuje 2,00 zł. Dla `Karta` minimum działa poniżej 100 zł, a maksimum niczego nie obniża. Dla `Przelew` maksimum działa powyżej 400 zł. Na `Gotówka` limity nie wpływają.
* **Rekomendacja:** Dodać krótką notę, aby autor potwierdził te skutki.

### N3. Brakuje motywacji biznesowej (Nit)
* **Miejsce:** wstęp. Nie wiadomo, po co sklep pobiera opłatę ani kto użyje wyniku.
* **Rekomendacja:** Dodać jedno zdanie. Dla prawdziwego sklepu sprawdzić, czy prawo pozwala na dopłaty za kartę i BLIK (recenzent tego nie weryfikował).

### N4. Przykłady nie pokrywają wszystkich reguł odrzucenia (Nit)
* **Miejsce:** „Przykłady”. Brakuje R12 oraz kwot 49,99 zł i 1000,01 zł.
* **Rekomendacja:** Dodać te trzy wiersze.

### N5. Numeracja decyzji i pytań się myli (Nit)
* **Miejsce:** „Numery odpowiadają wcześniejszym pytaniom P1–P8”, „Pytania otwarte”. A4 i A6 wyglądają na zamknięcie P4 i P6, które nadal są otwarte.
* **Rekomendacja:** Dopisać, że zamykają tylko część pytań, albo nadać otwartym częściom nowe numery.

**Bez zastrzeżeń:** zgodność z celem briefu, YAGNI, poziom szczegółowości, przykłady 1–6, niezmienniki N1–N3, brak kodu do ponownego użycia.

**Ograniczenie:** `README.md` zawiera tylko tytuł, więc nie oceniono zgodności z celami projektu.

## egm-inventive-catalyst: 0 ustaleń

**No false compromise detected**

Sprawdzone: zapis kwot a dokładność (R1, R4, A3), kontrola miejsc po przecinku (R9), kolejność zaokrąglenia i limitów (R4–R6), BLIK a minimum (R5, A1), obsługa błędów (R9–R12), prostota. Uwaga spoza zakresu persony: dla prawdziwego sklepu sprawdzić ograniczenia PSD2 dotyczące dopłat za kartę (z wiedzy ogólnej, niezweryfikowane).
