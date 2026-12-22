# Etap 8: Intermediate Zoom Out

**Cel:** `spec/fee-calculator.md` (całość). **Kontekst:** `spec/brief.md` i raporty z etapów 5–7.

| Recenzent | Status |
| --- | --- |
| `egm-zoom-out` | completed |

**Wynik:** 0 Blocker, 2 Major, 6 Nit. Obliczanie opłaty jest jednoznaczne. Nie trzeba nowych sekcji, przykładów ani niezmienników. Każdy z przykładów 7–10 łamie dokładnie jedną regułę, więc odpowiedź na P9 ich nie zmieni.

## Ustalenia

* **Z1. Major: nie wiadomo, czym jest „API”.** Miejsce: R1 „W API kwota jest liczbą JSON”, P4, P10. Od tego zależy forma błędu i kształt wyniku. Dopisać do P4 pytanie: funkcja czy usługa HTTP. Bez sekcji o architekturze.
* **Z2. Major (nowe): wymóg dokładności nie obejmuje sumy, a wskazówka testowa może ukryć błąd.** Miejsce: „Zaokrąglenie z R4 dotyczy dokładnego wyniku mnożenia”; „bez tolerancji, np. po przeliczeniu na grosze”.
  * Problem reprezentacji dotyczy też dodawania w R7 i sprawdzania miejsc po przecinku w R9.
  * Test, który przelicza na grosze przez zaokrąglenie, zamieni błędną opłatę 7,178 zł na 718 groszy i przepuści przykład 2. Część N1 o pełnych groszach przestaje wtedy cokolwiek sprawdzać.
  * Rozszerzyć zdanie pod R6 o sumę i o odrzucanie kwot zgodnych z R1. We wstępie do niezmienników dopisać, że przeliczenie nie może ukryć ułamków grosza.
* **Z3. Nit: zapis a wartość kwoty.** Miejsce: R1, R9, „Skutek A3”. Przenieść akapit do R1 jako jedno zdanie. Decyzja już zapadła, więc nie pytać ponownie. Pominąć przypadek `143.56000000000000001`.
* **Z4. Nit: „Brak kwoty” jest niejednoznaczny.** Miejsce: R12, P6. Dopisać `null` i `""` do P6, nie do R12.
* **Z5. Nit: częściowo zamknięte P4 i P6.** Miejsce: „Numery odpowiadają wcześniejszym pytaniom P1–P8”. Dopisać, że A4 i A6 zamykają je tylko częściowo.
* **Z6. Nit: „opłata” oznacza wynik pośredni i końcowy.** Miejsce: R4–R6. Użyć „opłatę naliczoną” i „zaokrągloną opłatę naliczoną”.
* **Z7. Nit: granice zakresu i R12 bez przykładu.** Miejsce: „Przykłady”, R11, R12. Reguła jest jednoznaczna, więc to luka w testach. Pod tabelą dopisać, że 49,99 zł, 1000,01 zł i brak kwoty wymagają osobnych testów.
* **Z8. Nit: dopuszczalność prawna opłat.** Miejsce: R3, R5. Przepisy są niezweryfikowane. Zapytać autora, czy to ćwiczenie, czy prawdziwy sklep. Bez sekcji ryzyk.

## Audyt pozostałych rekomendacji

**Do decyzji autora:** kolejność błędów oraz komunikaty dla braku metody i `"abc"` (etap 5 M2, C1); wielkość liter w metodach (C10), bez wątku Unicode. R8 zostawić, bo wynika z D8 i A5.

**Opcjonalne:** treść zmienianej decyzji w A1 i A4 (etap 6, uwaga 4); jeden termin na odrzucone wejście (C17); redakcja (C18).

**Odrzucić:**

| Rekomendacja | Powód |
| --- | --- |
| Sekcja alternatyw (C6) | To zapis reguł, a nie projekt rozwiązania |
| Dodatkowe kombinacje w P9 i opis blokad (część C1) | P9 jest już ogólne |
| Nota o działaniu limitów (etap 5 N2, C11) | Wynika z R3, R5 i R6 |
| Przykład 150,00 zł w R4 (C12) | R4 mówi to wprost |
| Motywacja biznesowa (etap 5 N3, C13) | Trzeba by ją wymyślić |
| Zmiana układu (C14, C16) | Bez wpływu na zachowanie |
| Komunikaty w tabeli decyzji (C15) | Dwa miejsca do utrzymania |
