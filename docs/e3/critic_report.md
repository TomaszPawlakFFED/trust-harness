# Etap 7: Critic Review

**Cel:** `drafts/receipt.md` (linie 1–64)
**Kontekst:** `spec/glossary.md`, `spec/cart.md`, `spec/fee-calculator.md`
**Standard:** `feature-spec-standard` (dla `egm-design` i `egm-structural`)

Uwagi są skrócone przez orkiestratora. Wagi są takie, jakie nadali recenzenci, także gdy się różnią.

## Status recenzentów

| Recenzent | Status | Blocker | Major | Nit |
| --- | --- | --- | --- | --- |
| `egm-design` | completed | 4 | 6 | 4 |
| `egm-structural` | completed | 1 | 6 | 6 |
| `egm-style` | completed | 0 | 8 | 6 |

## Uwagi `egm-design`

| Nr | Waga | Miejsce | Cytat | Problem | Rekomendacja |
| --- | --- | --- | --- | --- | --- |
| D-B1 | Blocker | „Reguły”, P1 i P6 (10, 15) | „w kolejnych kolumnach koszt za sztukę i koszt za całość” | K13 nie zawiera ceny za sztukę, a P1 nie wskazuje innego źródła. Trzy możliwe drogi dają różny kod. | Autor wybiera źródło. Najprościej dopisać w P1 katalog (K1). |
| D-B2 | Blocker | „Reguły”, P2 (11) | „Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.” | Brak endpointu, pól żądania i odpowiedzi, statusów, formatu wyniku i obsługi nieczytelnego żądania (odpowiednik R17). | Sekcja z kontraktem; zapisać, czy paragon jest przechowywany, czy tworzony na żądanie. |
| D-B3 | Blocker | „Reguły”, P1 i P4 (10, 13); PN2 (44–45) | „w wyniku koszyka, z którego policzono opłatę” | Nie wiadomo, czy wejściem jest surowy koszyk, czy gotowe wyniki. Wynik z R15 nie wskazuje koszyka, więc przy gotowych wynikach P4 i PN2 są niesprawdzalne, a kwoty można podrobić. | Wejście: koszyk i metoda płatności. Paragon wywołuje koszyk i przekazuje jego kwotę kalkulatorowi. |
| D-B4 | Blocker | cały dokument (1–64) | „## Reguły” | Brak opisu problemu, zakresu, architektury, alternatyw i ryzyk. Blocker formalny: `cart.md` i `fee-calculator.md` też nie mają alternatyw. | Krótkie sekcje; merytorycznie najbardziej brakuje zakresu wyłączonego. |
| D-M1 | Major | „Przykłady” (26–28) | „Plecak, 1, 119,00 zł, 119,00 zł” | Koszt za sztukę zawsze równa się kosztowi za całość. Brak poprawnego paragonu dla `Blik` i `Przelew` oraz łączenia pozycji (K6). | Dodać 2 × Kubek, 1 × Notes, `Blik`: kwota 61,62 zł, opłata 2,00 zł, suma 63,62 zł; dodać 1 × `kubek`, 1 × `Kubek`. |
| D-M2 | Major | PN2 i PN3 (44–47) | „Kwota koszyka na paragonie jest równa kwocie z wyniku koszyka” | Nic nie chroni kwot pozycji. | Koszt za całość = wartość z K13; koszt za sztukę × liczba sztuk = koszt za całość; suma kosztów za całość = kwota koszyka. |
| D-M3 | Major | PN1 (42–43) | „Suma na paragonie nie jest większa niż kwota koszyka powiększona o opłaty z kalkulatora” | Dopuszcza sumę zaniżoną, wynika z PN3 i R7, a nie mówi, jak porównywać kwoty. | Zostawić jako zakaz autora, zaznaczyć, że równość daje PN3, i wskazać porównywanie na całkowitych groszach. |
| D-M4 | Major | P4 (13); PN2 (44); pytanie 9 (63) | „Paragon pokazuje tyle samo produktów, ile było w koszyku” | P4 mówi o koszyku, a PN2 o wyniku po połączeniu z K6. Dla 2 × Kubek i 1 × Kubek to dwie pozycje albo jedna. | Zapisać P4 względem listy z K13 i dopisać K6. |
| D-M5 | Major | „Przykłady” (35–36); pytania 4 i 5 (58–59) | „błędy z obu miejsc czy tylko z koszyka?” | Bez kwoty kalkulator zwróci `EMPTY_AMOUNT`, a nie błąd metody (R12, R13). Koszyk zwraca listę błędów (K12), a kalkulator jeden. | Dopisać ograniczenia do pytań. Najprościej: tylko błędy koszyka i jeden kształt odpowiedzi. |
| D-M6 | Major | P5 (14); „Przykłady” (21); pytanie 6 (60) | „Paragon pokazuje datę swojego wygenerowania.” | Brak źródła czasu, przykładu i niezmiennika. Nie wiadomo, czy ponowne pobranie zmienia datę. | Czas z serwera, podstawiany w teście; przykład z konkretną datą. |
| D-N1 | Nit | pytania 1 i 2 (53–54) | „jak mamy to traktować jako oddzielne pozycje?” | Odpowiadają na nie K4, K5, K6, K9 i K16. | Przedstawić autorowi do zamknięcia. |
| D-N2 | Nit | linie 26–27, 46, 61, 64 | „Czy pokazywać kwotę koszyka w osobnym wierszu?” | Przykłady i PN3 zakładają odpowiedzi na pytania 7 i 10. PN3 nie mówi, co jest „równe”, gdy pola `surcharge` nie ma. | Oznaczyć założenia; opisać w PN3 brak dodatkowej opłaty. |
| D-N3 | Nit | P6 (15); „Przykłady” (22) | „koszt za sztukę i koszt za całość” | Nazwy spoza słownika; P6 nie wymienia liczby sztuk. | „Cena za sztukę” i „wartość”; dopisać liczbę sztuk. |
| D-N4 | Nit | linie 1–4, 53–58 | „4. Co zwraca paragon przy odrzuceniu” | Brak pytania 3, statusu i daty. | Wyjaśnić lukę, dodać status i datę. |

## Uwagi `egm-structural`

| Nr | Waga | Miejsce | Cytat | Problem | Rekomendacja |
| --- | --- | --- | --- | --- | --- |
| S1 | Blocker | cały dokument; najbliżej linia 10 | „Paragon niczego nie liczy od nowa.” | Brak oceny alternatyw, którą standard oznacza jako obowiązkową. Sąsiednie specyfikacje też jej nie mają. Jeśli to świadome odstępstwo, waga spada. | „Rozważone alternatywy”; brakujące powody zapisać jako pytania do autora. |
| S2 | Major | początek dokumentu (1–6) | „Źródło: [receipt-brief.md](../spec/receipt-brief.md).” | Brak problemu, celów i zakresu, choć sąsiednie specyfikacje podają, co jest poza zakresem. | 1–2 zdania o celu i „Poza zakresem”. |
| S3 | Major | P2 (11) | „Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.” | Brak wejścia, funkcji, endpointu, pól i przepływu. „Tak jak” nie mówi, które z reguł R14–R17 obowiązują. | „Forma paragonu” albo wpisy w pytaniach otwartych. |
| S4 | Major | „Niezmienniki” (38–47) | „Jedna rzecz, która nie może się zdarzyć” | Brak sekcji ryzyk; główne ryzyko jest tylko w nawiasie. | Krótka sekcja: ryzyko, skutek, reguła, która je ogranicza. |
| S5 | Major | P1 i P6 (10, 15) | „koszt za sztukę i koszt za całość” | Ceny za sztukę nie ma w K13. | Wskazać źródło albo dodać pytanie. |
| S6 | Major | „Przykłady” (26–28) | „Plecak, 1, 119,00 zł, 119,00 zł” | Przykłady nie odróżniają obu kolumn; brak łączenia pozycji. | Przykład 2 × Kubek, 1 × Notes. |
| S7 | Major | PN2 i PN3 (44–47) | „są równe kwotom z wyniku kalkulatora” (cytat przechodzi przez koniec linii) | Kwoty pozycji nie są objęte żadnym niezmiennikiem. | Rozszerzyć PN3. |
| S-N1 | Nit | „Pytania otwarte” (53–58) | „4. Co zwraca paragon przy odrzuceniu” | Brak pytania 3. **unverified** (`spec/receipt-brief.md`). | Dopisać jego los bez przenumerowania, bo linia 36 odsyła do pytania 4. |
| S-N2 | Nit | „Z briefu” (53–54) | „"kubek" z małej jak i "Kubek" z dużej” | Odpowiadają K1, K5, K6, K9 i K16. | Dopisać proponowaną odpowiedź; dosłowne cytaty oznaczyć. |
| S-N3 | Nit | P6 (15); linia 22 | „koszt za sztukę i koszt za całość” | Nazwy spoza słownika. | „Cena za sztukę” i „wartość”. |
| S-N4 | Nit | „Przykłady” (26–33) | „dla metody `Gotówka` (R8)” | W P3 metoda jest zapisana jako kod, w tabeli zwykłym tekstem. | Ujednolicić do zapisu jako kod. |
| S-N5 | Nit | linie 27, 46, 61, 64 | „dodatkowa opłata: brak” | Założenia wyglądają jak decyzje. | „Do czasu odpowiedzi przyjęto...”. |
| S-N6 | Nit | nagłówek (1–4) | „# Specyfikacja: paragon” | Brak autora, statusu i daty. | „Status: Draft. Pytania otwarte: 9”. |

## Uwagi `egm-style`

| Nr | Waga | Miejsce | Cytat | Problem | Rekomendacja |
| --- | --- | --- | --- | --- | --- |
| T-M1 | Major | P1 i P6 (10, 15) | „Paragon niczego nie liczy od nowa.” | P1 obiecuje więcej, niż daje K13: brak ceny za sztukę. | Podać źródło albo dodać pytanie. |
| T-M2 | Major | P6 (15); linia 22 | „Paragon pokazuje listę produktów” | Trzy nazwy spoza słownika. „Koszt za całość” można pomylić z sumą. | „Paragon pokazuje pozycje koszyka: produkt, liczbę sztuk, cenę za sztukę i wartość pozycji”. |
| T-M3 | Major | P6 (15) | „w kolejnych kolumnach koszt za sztukę i koszt za całość” | P6 pomija liczbę sztuk, której wymagają przykłady i PN2. | Dodać ją do P6. |
| T-M4 | Major | P4 (13); PN2 (44–45); pytanie 9 (63) | „Paragon pokazuje tyle samo produktów” | P4 jest niejednoznaczna, a PN2 przesądza jej znaczenie. Pytanie 9 cytuje inne brzmienie niż P4. | Ujednolicić P4 z PN2 i oznaczyć jako założenie. |
| T-M5 | Major | P3 (12); P7 (16) | „jest dozwolona” | Osłabia obowiązek: według R8 ta opłata występuje zawsze dla metody `Gotówka`. | Usunąć zdanie z P3, a w P7 wymienić obie opłaty. |
| T-M6 | Major | P2 (11) | „tak jak opłatę z kalkulatora” | Porównanie zastępuje wymaganie, a braku nie ma w pytaniach. | Wymienić cechy wspólne i wejście albo dodać pytanie. |
| T-M7 | Major | „Przykłady” (29–33, 35–36) | „odrzucenie wynika z P1” | P1 mówi o źródle danych, a nie o skutku ich braku. Pięć z ośmiu przykładów nie ma własnej reguły. | Reguła: „Gdy koszyk jest odrzucony albo kalkulator zwraca błąd, paragon nie powstaje”. W linii 36 odesłać do pytań 4 i 5. |
| T-M8 | Major | pytania 1 i 2 (53–54) | „Nie pamiętam czy zgadzamy się” | Nieopracowane notatki z literówkami, w dużej części rozstrzygnięte w `cart.md`. | Zamknąć pytanie 1; pytanie 2 zapisać jako „Czy paragon ma własny limit pozycji, oprócz limitów koszyka (K4, K5)?”. |
| T-N1 | Nit | linie 26–27, 46, 61, 64 | „dodatkowa opłata: brak” | PN3 i przykłady zakładają odpowiedź na pytania 7 i 10. | Dopisać założenia do pytań. |
| T-N2 | Nit | PN1 i PN3 (42–43, 46–47) | „nie jest większa niż” | PN1 jest słabszym powtórzeniem PN3. | Dopisać: „Równość sumy zapewnia PN3”. |
| T-N3 | Nit | „Pytania otwarte” (53–58) | „4. Co zwraca paragon przy odrzuceniu” | Brak pytania 3. | Wyjaśnić albo przenumerować razem z linią 36. |
| T-N4 | Nit | „Przykłady” (26–33) | „Czek (spoza słownika)” | Niejednolity zapis metod; komentarz miesza się z daną wejściową. | Zapis jako kod, bez uwagi. |
| T-N5 | Nit | P5 (14); linia 21 | „której tabela nie powtarza” | Daty nie podano nigdzie, więc nie ma czego powtarzać; „swojego” jest zbędne. | „Tabela pomija datę wygenerowania (P5)”. |
| T-N6 | Nit | pytanie 5 (59) | „metoda płatności jest zła” | Istnieje dokładniejszy termin: „nieznana metoda płatności” (R10). | „...a metoda płatności jest nieznana (R10)”. |

## Czego recenzenci nie zweryfikowali

* `spec/receipt-brief.md`: zgodność reguł, przykładów, cytatów i pytań z briefem oraz los pytania 3.
* `spec/openapi.yaml`: czy opisuje już endpoint paragonu.
* Kod i testy koszyka oraz kalkulatora.
