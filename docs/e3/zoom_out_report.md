# Etap 5: Initial Zoom Out Review

**Cel:** `drafts/receipt.md` (linie 1–64)
**Kontekst:** `spec/glossary.md`, `spec/cart.md`, `spec/fee-calculator.md`

Uwagi są skrócone przez orkiestratora. Wagi są takie, jakie nadali recenzenci.

## Status recenzentów

| Recenzent | Status | Wynik |
| --- | --- | --- |
| `egm-zoom-out` | completed | 1 Blocker, 4 Major, 5 Nit |
| `egm-inventive-catalyst` | completed | 0 Blocker, 2 Major, 3 Nit (ta persona nie nadaje wagi Blocker) |

## Uwagi `egm-zoom-out`

### Z1. Nie wiadomo, co paragon dostaje na wejściu i czy jest zapisywany - Blocker

* **Miejsce:** „Reguły”, P1, P2, P5 (linie 10, 11, 14); „Przykłady” (linia 35)
* **Cytat:** „Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.”
* **Problem:** tekst dopuszcza trzy rozwiązania: a) wejściem jest koszyk i metoda płatności, a paragon sam wywołuje koszyk i kalkulator; b) wejściem są gotowe wyniki; c) paragon powstaje raz, jest zapisany i potem pobierany.
* **Uzasadnienie:** od tego zależą kontrakt, testy i sens niezmienników. W wariancie b) z danymi od klienta zagrożony jest PN1. Wariant c) wymaga magazynu i identyfikatorów.
* **Rekomendacja:** wariant a), bez zapisywania, z datą jako chwilą obsługi żądania. Podział „funkcja i cienki endpoint” jak w R14 i R16.

### Z2. Kosztu za sztukę nie ma w wyniku koszyka - Major

* **Miejsce:** „Reguły”, P1 i P6 (linie 10 i 15)
* **Cytat:** „w kolejnych kolumnach koszt za sztukę i koszt za całość”
* **Problem:** pozycja w K13 ma tylko produkt, liczbę sztuk i wartość. Dzielenie łamie P1, a katalog K1 to źródło, którego P1 nie wymienia.
* **Rekomendacja:** dodać cenę za sztukę do K13 (zmiana zatwierdzonej specyfikacji koszyka) albo dopisać w P1, że pochodzi z K1.

### Z3. Nie wiadomo, czy paragon to dane, czy gotowy widok - Major

* **Miejsce:** P6 (linia 15); pytania 7 i 10 (linie 61 i 64)
* **Cytat:** „słowem „brak” (jak w tabeli briefu), kwotą 0,00 zł czy pominięciem wiersza?”
* **Problem:** „kolumny” i „wiersze” opisują widok, a P2 mówi o API. Brak pól wyniku i formatu odpowiedzi.
* **Rekomendacja:** paragon to dane, widok poza zakresem, tabela pól jak w R15.

### Z4. Brak celu i zakresu - Major

* **Miejsce:** początek dokumentu (linie 1–6)
* **Cytat:** „# Specyfikacja: paragon”
* **Problem:** nie ma zdania, po co i dla kogo jest paragon, ani sekcji „Poza zakresem”, którą mają obie sąsiednie specyfikacje.
* **Rekomendacja:** 2–3 zdania o celu i lista „Poza zakresem” potwierdzona przez autora (np. paragon fiskalny, VAT, numeracja, zapis, druk, PDF, zwroty).

### Z5. Żaden poprawny przykład nie ma więcej niż jednej sztuki produktu - Major

* **Miejsce:** „Przykłady” (linie 26–28)
* **Cytat:** „Plecak, 1, 119,00 zł, 119,00 zł”
* **Problem:** koszt za sztukę zawsze równa się kosztowi za całość, więc zamiana kolumn nie zostanie wykryta. Brakuje też łączenia pozycji (K6) i nazwy z katalogu (K16).
* **Rekomendacja:** dodać np. 1 × `kubek`, 1 × `Kubek`, 1 × Notes, `Karta`: Kubek, 2, 24,56 zł, 49,12 zł; Notes, 1, 12,50 zł, 12,50 zł; kwota koszyka 61,62 zł, opłata 2,00 zł, suma 63,62 zł. Wynik potwierdza autor.

### Z6. Część pytań otwartych ma już odpowiedź - Nit

* **Miejsce:** linie 53, 54, 59, 62–64
* **Cytat:** „Czy paragon ma jakiś limit pozycji”
* **Propozycje do potwierdzenia:** pytanie 1: K6, K9, K16 (jedna pozycja „Kubek”). Pytanie 2: osobny limit zbędny, najwyżej 5 pozycji (K1, K6) oraz K4 i K5. Pytanie 5: tylko błędy koszyka (R12, R13). Pytanie 8: pominąć metodę płatności, bo słownik jej nie wymienia. Pytanie 9: jedno i drugie (P1, K13). Pytanie 10: przykłady 1 i 2 oraz PN3 już zakładają kwotę koszyka.
* **Do pytania 4:** koszyk zwraca listę błędów (K12), a kalkulator jeden błąd (R13), więc trzeba wybrać wspólny kształt.

### Z7. W numeracji pytań brakuje numeru 3 - Nit

* **Miejsce:** „Pytania otwarte” (linie 53–58)
* **Cytat:** „4. Co zwraca paragon przy odrzuceniu”
* **Problem:** luka bez wyjaśnienia. Jeśli zginęło pytanie z briefu, waga rośnie do Major. **unverified** (`spec/receipt-brief.md`).

### Z8. PN1 jest słabszy niż PN3, a kosztów pozycji nie pilnuje żaden niezmiennik - Nit

* **Miejsce:** „Niezmienniki” (linie 42–47)
* **Cytat:** „Suma na paragonie nie jest większa niż kwota koszyka powiększona o opłaty z kalkulatora”
* **Problem:** PN1 przepuszcza sumę zaniżoną; równość wymuszają dopiero PN3 i R7. PN3 nie wymienia kosztu za sztukę ani za całość.
* **Rekomendacja:** zostawić PN1 jako zakaz autora z dopiskiem, że wynika z PN3 i R7. Do PN3 dodać koszty pozycji.

### Z9. Powtórzenia i nazwy spoza słownika - Nit

* **Miejsce:** linie 12, 15, 29–33
* **Cytat:** „Dodatkowa opłata dla metody `Gotówka` (R8) jest dozwolona.”
* **Problem:** „dozwolona” brzmi jak opcja, a według R8 ta opłata występuje zawsze przy gotówce. „Koszt za sztukę” i „koszt za całość” zastępują „cenę za sztukę” i „wartość”. Przykłady 4–7 powtarzają przykłady 22, 21, 13 i 9 z `cart.md`.
* **Rekomendacja:** ujednolicić nazwy; zostawić jedno odrzucenie z koszyka i jedno z kalkulatora.

### Z10. Odłożone pytanie 11 z koszyka nie jest domknięte - Nit

* **Miejsce:** PN1 (linia 43)
* **Cytat:** „Jedna rzecz, która nie może się zdarzyć”
* **Problem:** `cart.md` (sekcja „Odłożone”) odkłada to pytanie do E3. PN1 nie mówi, czy odpowiedź obejmuje też koszyk.
* **Rekomendacja:** autor potwierdza, że PN1 zamyka pytanie 11, i aktualizuje `cart.md`.

## Uwagi `egm-inventive-catalyst`

### I1. P1 wyklucza dane potrzebne w P6 - Major

* **Miejsce:** P1 i P6 (linie 10 i 15); skutek w przykładach 1–3 (linie 26–28)
* **Cytat:** „Paragon niczego nie liczy od nowa.”
* **Problem i rekomendacja:** jak Z2. Dodatkowo: przykład z 2 × Kubek (24,56 zł i 49,12 zł) i rozszerzenie PN3 o obie kwoty pozycji.
* **Koszt uboczny:** zmiana K13 rusza zatwierdzoną specyfikację i zapewne testy; katalog jako drugie źródło może się rozjechać z wynikiem koszyka, gdyby ceny zaczęły się zmieniać.

### I2. Nic nie wiąże wyniku kalkulatora z koszykiem - Major

* **Miejsce:** P1, P2, P4 (linie 10, 11, 13); PN2 (linie 44–45)
* **Cytat:** „Paragon pokazuje tyle samo produktów, ile było w koszyku, z którego policzono opłatę.”
* **Problem:** wynik kalkulatora (R15) nie zawiera kwoty koszyka ani pozycji. Przy dwóch gotowych wynikach na wejściu P4 i PN2 są niesprawdzalne.
* **Rekomendacja:** paragon przyjmuje koszyk i metodę płatności, raz wywołuje koszyk, przekazuje jego kwotę do kalkulatora i składa paragon z tych samych dwóch wyników.

### I3. Pytanie 5 ukrywa koszt wariantu „błędy z obu miejsc” - Nit

* **Miejsce:** pytanie 5 (linia 59)
* **Cytat:** „błędy z obu miejsc czy tylko z koszyka?”
* **Problem:** odrzucony koszyk nie daje kwoty, więc kalkulator zwróci „Pusta kwota” (R12, R13), a nie błąd metody. Oba błędy wymagają osobnego sprawdzenia metody.
* **Rekomendacja:** przy odrzuconym koszyku zwracać tylko jego błędy.

### I4. Pytania 1 i 2 mają już odpowiedź w regułach koszyka - Nit

* **Miejsce:** linie 53–54
* **Cytat:** „jak mamy to traktować jako oddzielne pozycje?”
* **Rekomendacja:** jak Z6; dodać przykład 1 × `kubek`, 1 × `Kubek`.

### I5. Data wygenerowania a powtarzalny wynik - Nit

* **Miejsce:** P5 (linia 14); „Przykłady” (linia 21); pytanie 6 (linia 60)
* **Cytat:** „Paragon pokazuje datę swojego wygenerowania.”
* **Problem:** specyfikacja nie podaje źródła daty, a żaden przykład ani niezmiennik jej nie sprawdza.
* **Rekomendacja:** przekazywać chwilę wygenerowania do funkcji z zewnątrz; zapisać, że klient API nie może jej ustawić; dodać przykład z konkretną datą.

## Czego recenzenci nie zweryfikowali

* Zgodność z `spec/receipt-brief.md`: źródła reguł, przykłady 1 i 2, cytaty, brakujące pytanie 3.
* Kontrakt w `spec/openapi.yaml`, kod i testy.
* Zgodność z celami projektu w `README.md` albo `context.md`, której wymaga standard zoom-out.
