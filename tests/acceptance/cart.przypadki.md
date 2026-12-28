# Koszyk: przypadki testowe

Źródła: `spec/cart.md`, `spec/interface.md`, `spec/glossary.md`. Kodu nie czytałem.

## 1. Pytania

**P1. Czy nieznany produkt zapisany różną wielkością liter to jeden produkt?**
K9 mówi, że wielkość liter nie ma znaczenia, a K12 każe zwrócić jeden błąd na produkt. Przykłady dotyczą jednak tylko produktów z katalogu.
- Wejście: 1 × `Rower`, 1 × `ROWER`
- Odpowiedź A: 1 błąd, „Nieznany produkt: Rower” (pierwszy zapis, jak w K16).
- Odpowiedź B: 2 błędy, „Nieznany produkt: Rower” i „Nieznany produkt: ROWER”.
- **Decyzja człowieka (2026-12-28): B.** Wejście i wynik B wchodzą do testów jako przypadek P1.

**P2. Czy sztuki nieznanego produktu też się dodaje i sprawdza razem z limitem 99?**
K6 łączy pozycje z tym samym produktem. Według słownika produkt to rzecz z katalogu, a Roweru tam nie ma. Z drugiej strony K15 zwraca dla Roweru błąd K5.
- Wejście: 60 × `Rower`, 60 × `Rower`
- Odpowiedź A: 2 błędy, `UNKNOWN_PRODUCT` i `INVALID_QUANTITY`, bo razem jest 120 sztuk.
- Odpowiedź B: 1 błąd, `UNKNOWN_PRODUCT`, bo każda pozycja osobno mieści się w limicie.
- **Decyzja człowieka (2026-12-28): A.** Wejście i wynik A wchodzą do testów jako przypadek P2.

## 2. Moje przypadki, do sprawdzenia przez człowieka

Błędy są w kolejności, w jakiej mają być zwrócone. „Każdy osobno” oznacza osobny koszyk dla każdej wartości. Komunikaty są dokładnie takie jak w tabeli kodów w `spec/cart.md`.

| Nr | Reguła | Koszyk | Oczekiwany wynik | Skąd ten wynik |
| --- | --- | --- | --- | --- |
| M1 | K4, K2, K11 | 50 × Plecak, 47 × Lampka, 3 × Kubek, 8 × Notes, 63 × Naklejka | Kwota 9999,98 zł; wartości pozycji: 5950,00; 3807,00; 73,68; 100,00; 69,30 | 595000 + 380700 + 7368 + 10000 + 6930 = 999998 gr. Tuż pod maksimum: wszystkie ceny mają parzystą liczbę groszy, więc 9999,99 zł nie da się uzyskać |
| M2 | K4 | 50 × Plecak, 47 × Lampka, 2 × Kubek, 9 × Notes, 74 × Naklejka | 1 błąd: `CART_AMOUNT_TOO_HIGH` | 595000 + 380700 + 4912 + 11250 + 8140 = 1000002 gr, czyli 10 000,02 zł. Tuż nad maksimum |
| M3 | K5 | Kubek, każdy osobno: 0, −1, 0,5, tekst `"2"`, `NaN`, nieskończoność, minus nieskończoność, `null`, `true`, brak liczby sztuk | Za każdym razem 1 błąd: `INVALID_QUANTITY` dla `Kubek` | K5: „Każda inna wartość to błąd” |
| M4 | K6, K5 | 0,5 × Kubek, 0,5 × Kubek | 1 błąd: `INVALID_QUANTITY` dla `Kubek` | K6: „Każda łączona pozycja musi mieć całkowitą liczbę sztuk”, choć razem jest 1 |
| M5 | K6, K13 | 98 × Naklejka, 1 × Naklejka | Kwota 108,90 zł; 1 pozycja: Naklejka, 99, 108,90 zł | 98 + 1 = 99, dokładnie limit; 99 × 110 = 10890 gr |
| M6 | K6, K5 | 99 × Naklejka, 1 × Naklejka | 1 błąd: `INVALID_QUANTITY` dla `Naklejka` | 99 + 1 = 100, o 1 za dużo; 110,00 zł mieści się w K4 |
| M7 | K6, K12, K16 | 60 × `plecak`, 60 × `PLECAK` | 2 błędy: `INVALID_QUANTITY` dla `plecak`, `CART_AMOUNT_TOO_HIGH` | Razem 120 sztuk; 120 × 119,00 = 14 280,00 zł. Każda pozycja ma dobrą liczbę sztuk, więc K4 się sprawdza |
| M8 | K7 | Każdy osobno: `undefined`, tekst `"Plecak"`, `{}`, liczba 5 | Za każdym razem 1 błąd: `MISSING_CART` | interface.md: „Wszystko, co nie jest listą, to brak koszyka” |
| M9 | K9, K17 | 1 sztuka, każdy osobno: trzy spacje, `constructor`, `toString`, `__proto__` | Za każdym razem 1 błąd: `UNKNOWN_PRODUCT`, w komunikacie zapis klienta bez zmian | K9: nazwy nie ma w katalogu. Trzy ostatnie to nazwy wbudowane w JavaScript, które kod może pomylić z produktem. Spacje: interface.md |
| M10 | K12, K8 | 100 × Plecak, 0 × Kubek | 2 błędy: `INVALID_QUANTITY` dla `Plecak`, `INVALID_QUANTITY` dla `Kubek` | Bez błędu K4, choć same plecaki kosztują 11 900,00 zł: K12 wymaga co najmniej 1 sztuki w każdej pozycji |
| M11 | K12, K16 | 0 × `kubek`, −1 × `KUBEK` | 1 błąd: `INVALID_QUANTITY` dla `kubek` | K12: jeden błąd na produkt; K16: pierwszy zapis klienta |
| M12 | K14 | Jeden koszyk z 6 pozycjami: `null`, tekst `"Plecak"`, liczba 5, pozycja bez `product` i z 0 sztuk, `product` pusty, `product` równy 7 | 6 błędów `INVALID_ITEM`, numery od 1 do 6 | interface.md: definicja pozycji bez nazwy. K14: dla takiej pozycji nie ma błędu K5 |
| M13 | K14, K15, K12 | 1 × Kubek, 1 × Kubek, 1 × (brak nazwy), 0 × Rower, 100 × Plecak | 4 błędy: `INVALID_ITEM` nr 3, `UNKNOWN_PRODUCT` dla `Rower`, `INVALID_QUANTITY` dla `Rower`, `INVALID_QUANTITY` dla `Plecak` | Numer liczy się przed połączeniem kubków (K14), kolejność z K15. K4 się nie sprawdza, bo kwoty nie da się policzyć |
| M14 | K13, K15, K16 | 1 × `notes`, 2 × `KUBEK`, 1 × `Notes` | Kwota 74,12 zł; pozycje: Notes, 2, 25,00 zł oraz Kubek, 2, 49,12 zł | 2 × 1250 + 2 × 2456 = 7412 gr. Notes jest pierwszy, bo pojawił się pierwszy |
| M15 | K5, K9, K15 | 100 × Rower | 2 błędy: `UNKNOWN_PRODUCT`, `INVALID_QUANTITY`, oba dla `Rower` | 100 przekracza limit z K5; K15: najpierw K9, potem K5. K4 się nie sprawdza |
| M16 | K12 | 90 × Plecak, 1 × Rower | 1 błąd: `UNKNOWN_PRODUCT` dla `Rower` | Bez błędu K4, choć same plecaki kosztują 10 710,00 zł: K12 wymaga, żeby wszystkie produkty były w katalogu |
| M17 | K12 | 90 × Plecak, 1 × (brak nazwy) | 1 błąd: `INVALID_ITEM` nr 2 | Bez błędu K4, choć same plecaki kosztują 10 710,00 zł: K12 wymaga, żeby wszystkie pozycje dało się odczytać |

## 3. Przypadki z tabeli przykładów

Koszyki i wyniki są w tabeli „Przykłady” w `spec/cart.md`.

| Przykład | Reguły |
| --- | --- |
| 1 | K1, K2 |
| 2 | K1, K2 |
| 3 | K1, K2, K3 |
| 4 | K1, K2, K3 |
| 5 | K1, K2 |
| 6 | K1, K2 |
| 7 | K1, K2, K4 |
| 8 | K1, K2, K4 |
| 9 | K4 |
| 10 | K2, K11 |
| 11 | K2, K11 |
| 12 | K2, K5 |
| 13 | K5 |
| 14 | K5, K6 |
| 15 | K2, K6, K13 |
| 16 | K5, K6, K8 |
| 17 | K5 |
| 18 | K4, K5, K12 |
| 19 | K5, K9, K12 |
| 20 | K9, K12 |
| 21 | K8, K9 |
| 22 | K7 |
| 23 | K7 |
| 24 | K2, K9, K16 |
| 25 | K9 |
| 26 | K1, K10 |
| 27 | K2, K13 |
| 28 | K4, K5, K12, K15, K16 |
| 29 | K8, K14 |
