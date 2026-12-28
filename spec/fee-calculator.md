# Specyfikacja: kalkulator opłat za płatność

* **Autor:** TomaszPawlakFFED
* **Status:** Draft. Pytania otwarte: 0
* **Data:** 2026-12-22
* **Źródło:** [brief.md](brief.md) oraz późniejsze decyzje autora (sekcja „Decyzje podjęte po briefie”)

Sklep dolicza do koszyka opłatę zależną od metody płatności. Kalkulator przyjmuje kwotę koszyka
i metodę płatności, a zwraca opłatę i sumę do zapłaty.

Poza zakresem: rabaty, wiele walut, zwroty.

Projekt ćwiczebny: zgodność opłat z przepisami nie była sprawdzana.

## Słownik pojęć

Wspólne pojęcia (kwota koszyka, metoda płatności, opłata, dodatkowa opłata, suma, grosz) są w [glossary.md](glossary.md).
Tu są doprecyzowania i pojęcia używane tylko w kalkulatorze:

| Pojęcie | Znaczenie |
| --- | --- |
| **Opłata naliczona** | Kwota wynikająca z samej stawki (R3), przed zaokrągleniem i przed zastosowaniem limitów. |
| **Opłata** | Opłata naliczona po zaokrągleniu (R4) i zastosowaniu limitów (R5, R6). |
| **Dodatkowa opłata** | Stała kwota z R8. Nie podlega R4–R6. |
| **Poprawne wejście** | Kwota koszyka zgodna z R1 i R2 oraz metoda płatności z R3. |
| **Odrzucone wejście** | Wejście, dla którego funkcja zwraca błąd z R9–R12. Nieczytelne żądanie (R17) nim nie jest, bo nie dociera do funkcji. |

## Reguły biznesowe

„D” z numerem wskazuje decyzję z briefu, „A” z numerem decyzję podjętą po briefie.

### Obliczanie opłaty

| Nr | Reguła |
| --- | --- |
| **R1** | Kwoty są w PLN, wyrażone w złotych. Kwota jest liczbą z kropką dziesiętną i ma najwyżej 2 miejsca po przecinku, np. `143.56`. Liczy się wartość, nie zapis: `143.5` to 143,50 zł, a `143.560` to 143,56 zł (D3, D4, A3, A7). |
| **R2** | Kwota koszyka wynosi od 0,01 zł do 10 000,00 zł włącznie (D5, A28). |
| **R3** | Opłata naliczona zależy od metody: `Karta` 2% kwoty koszyka, `Blik` 0%, `Przelew` 5%, `Gotówka` 2% (oraz osobno dodatkowa opłata z R8). Opłata za `Blik` po zastosowaniu R5 zawsze wynosi 2,00 zł. Wielkość liter w nazwie metody nie ma znaczenia, np. `karta` i `KARTA` to `Karta`; poza tym nazwa musi się zgadzać dokładnie (D1, A1, A3, A12, A18, A21). |
| **R4** | Opłatę naliczoną zaokrągla się w górę do pełnego grosza, np. 2,8712 zł → 2,88 zł. Kwota będąca już pełnym groszem się nie zmienia (D2). |
| **R5** | Opłata minimalna wynosi 2,00 zł: niższą zaokrągloną opłatę naliczoną podnosi się do 2,00 zł. Dotyczy to każdej metody, także `Blik` (D6, A1). |
| **R6** | Opłata maksymalna wynosi 20,00 zł: wyższą zaokrągloną opłatę naliczoną obniża się do 20,00 zł (A8). |

Zaokrąglenie z R4 dotyczy dokładnego wyniku mnożenia. Błąd reprezentacji liczb w programie nie może
zmienić opłaty ani sumy, ani spowodować odrzucenia kwoty koszyka zgodnej z R1. Dlatego opłatę i sumę liczy się na całkowitych groszach (A14):
`Math.ceil(100.5 * 0.02 * 100) / 100` daje błędne 2,02 zł zamiast 2,01 zł.

Liczbę miejsc po przecinku ocenia się dla wartości odczytanej jako `number`. Zapis `143.560000000000001`
jest wtedy nieodróżnialny od `143.56`, więc jest poprawny (A14).

### Wynik

| Nr | Reguła |
| --- | --- |
| **R7** | Kalkulator zwraca opłatę i sumę, gdzie suma = kwota koszyka + opłata. Dla metody `Gotówka` suma = kwota koszyka + opłata + dodatkowa opłata (D8, A21). |
| **R8** | Dla metody `Gotówka` kalkulator zwraca dodatkowo osobną pozycję: tekst „Dodatkowa opłata” i kwotę 5,00 zł. Jest ona doliczana do sumy obok opłaty z R3–R6 i nie wchodzi w skład pola `fee`. Limity z R5 i R6 jej nie obejmują (D8, A5, A21). |

### Odrzucone wejście

Dla odrzuconego wejścia kalkulator nie zwraca opłaty ani sumy, tylko kod błędu (R15) i komunikat.
Tabela podaje przypadki w kolejności sprawdzania (R13).

| Kolejność | Nr | Przypadek | Komunikat |
| --- | --- | --- | --- |
| 1 | **R12** | Brak kwoty koszyka: wartość niepodana, `null` albo pusty tekst `""` (A6, A11) | „Pusta kwota” |
| 2 | **R9** | Kwota koszyka, która nie jest liczbą, jest ujemna albo ma więcej niż 2 miejsca po przecinku. Liczbą nie jest też `NaN`, wartość nieskończona ani żaden niepusty tekst, także `"143.56"` i same spacje (D7, A9, A17) | „Liczba nie spełnia warunku” |
| 3 | **R11** | Kwota koszyka nieujemna, spoza zakresu z R2: 0 zł albo powyżej 10 000,00 zł (D5, A2, A28) | „Kwota spoza zakresu” |
| 4 | **R10** | Brak metody płatności albo metoda spoza R3, także `Gotowka`, `" Karta "` i zapis z „ó” złożonym z dwóch znaków Unicode (A4, A9, A18) | „Nieznana metoda płatności” |

| Nr | Reguła |
| --- | --- |
| **R13** | Gdy wejście łamie kilka reguł naraz, kalkulator zwraca tylko pierwszy komunikat według kolejności z tabeli. Np. 10 000,567 zł łamie R9 i R11, a daje tylko „Liczba nie spełnia warunku” (A9). |

### Forma kalkulatora

| Nr | Reguła |
| --- | --- |
| **R14** | Obliczenia wykonuje funkcja TypeScript, a endpoint HTTP `POST /fees/calculate` ją wywołuje. Kontrakt endpointu opisuje [openapi.yaml](openapi.yaml). Błąd ma kod i komunikat, zwracane jako pola wyniku; endpoint odpowiada wtedy statusem 400 (A10, A15). |
| **R16** | Endpoint przekazuje funkcji surowe wartości `amount` i `paymentMethod`. Błędy R9–R12 wykrywa funkcja, a nie walidator żądania. Schemat żądania w OpenAPI jest dokumentacją (A15). |
| **R17** | Gdy body jest puste, nie jest poprawnym JSON-em albo nie jest obiektem, lub gdy `Content-Type` wskazuje typ inny niż `application/json`, endpoint nie wywołuje funkcji. Zwraca wtedy status 400, kod `MALFORMED_REQUEST` i komunikat „Niepoprawne żądanie”. Pusty obiekt `{}` to brak kwoty koszyka  (R12) (A16). Brak nagłówka `Content-Type` nie wskazuje innego typu, więc endpoint odczytuje wtedy body tak jak dla `application/json` (A27). |
| **R15** | Funkcja nazywa się `calculateFee` i przyjmuje kolejno `amount` i `paymentMethod`, oba typu `unknown`, bo to ona sprawdza wejście. Pola wyniku funkcji i odpowiedzi endpointu mają nazwy z tabeli poniżej; innych pól nie ma (A10, A13, A19). |

| Pole | Znaczenie | Kiedy występuje |
| --- | --- | --- |
| `fee` | Opłata (R7), bez dodatkowej opłaty | Tylko dla poprawnego wejścia |
| `total` | Suma (R7) | Tylko dla poprawnego wejścia |
| `surcharge` | Osobna pozycja z R8: `label` to tekst „Dodatkowa opłata”, `amount` to kwota dodatkowej opłaty (parametr `amount` oznacza co innego: kwotę koszyka) | Tylko dla poprawnego wejścia z metodą `Gotówka` |
| `code` | Kod błędu: `EMPTY_AMOUNT` (R12), `INVALID_AMOUNT` (R9), `AMOUNT_OUT_OF_RANGE` (R11), `UNKNOWN_PAYMENT_METHOD` (R10). Tylko z endpointu: `MALFORMED_REQUEST` (R17) | Tylko dla odrzuconego wejścia albo nieczytelnego żądania (R17) |
| `error` | Komunikat błędu (R9–R12, R17) | Tylko dla odrzuconego wejścia albo nieczytelnego żądania (R17) |

## Przykłady

Tabela pokazuje kwoty w zapisie polskim. Funkcja przyjmuje i zwraca liczby z kropką, np. `143.56`.

| Nr | Kwota koszyka | Metoda | Oczekiwana opłata | Oczekiwana suma | Reguły | Rodzaj i wyjaśnienie |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 143,56 zł | `Karta` | 2,88 zł | 146,44 zł | R3, R4, R7 | Typowy: 2% = 2,8712 zł, w górę do 2,88 zł |
| 2 | 143,56 zł | `Przelew` | 7,18 zł | 150,74 zł | R3, R4, R7 | Typowy: 5% = 7,178 zł, w górę do 7,18 zł |
| 3 | 200,00 zł | `Gotówka` | 4,00 zł | 209,00 zł | R3, R7, R8 | Typowy: 2% = 4,00 zł oraz osobno „Dodatkowa opłata” 5,00 zł |
| 4 | 100,00 zł | `Blik` | 2,00 zł | 102,00 zł | R3, R5, R7 | Typowy: 0% = 0,00 zł, podniesione do minimum |
| 5 | 50,00 zł | `Karta` | 2,00 zł | 52,00 zł | R3, R5, R7 | Typowy: 2% = 1,00 zł, podniesione do minimum |
| 6 | 1000,00 zł | `Przelew` | 20,00 zł | 1020,00 zł | R3, R6, R7 | Typowy: 5% = 50,00 zł, obniżone do maksimum |
| 7 | 0,00 zł | `Karta` | brak | brak | R11 | Brzegowy: „Kwota spoza zakresu” |
| 8 | -10,00 zł | `Karta` | brak | brak | R9, R13 | Odrzucone wejście: „Liczba nie spełnia warunku” |
| 9 | 143,567 zł | `Karta` | brak | brak | R9 | Odrzucone wejście: „Liczba nie spełnia warunku” |
| 10 | 143,56 zł | `Czek` | brak | brak | R10 | Odrzucone wejście: „Nieznana metoda płatności” |
| 11 | 100,50 zł | `Karta` | 2,01 zł | 102,51 zł | R3, R4, R7 | Dokładność: 2% = 2,01 zł, już pełny grosz |
| 12 | 64,01 zł | `Karta` | 2,00 zł | 66,01 zł | R1, R3, R5, R7 | Dokładność: poprawna kwota koszyka, choć `64.01 * 100` nie daje w programie liczby całkowitej |
| 13 | 100,00 zł | `Karta` | 2,00 zł | 102,00 zł | R3, R5, R7 | Brzegowy: 2% równe minimum |
| 14 | 100,01 zł | `Karta` | 2,01 zł | 102,02 zł | R3, R4, R5, R7 | Brzegowy: 2% = 2,0002 zł, w górę do 2,01 zł, powyżej minimum |
| 15 | 399,80 zł | `Przelew` | 19,99 zł | 419,79 zł | R3, R6, R7 | Brzegowy: 5% poniżej maksimum |
| 16 | 400,00 zł | `Przelew` | 20,00 zł | 420,00 zł | R3, R6, R7 | Brzegowy: 5% równe maksimum |
| 17 | 400,01 zł | `Przelew` | 20,00 zł | 420,01 zł | R3, R4, R6, R7 | Brzegowy: 5% = 20,0005 zł, w górę do 20,01 zł, obniżone do maksimum |
| 18 | 50,00 zł | `Gotówka` | 2,00 zł | 57,00 zł | R3, R5, R7, R8 | Typowy: 2% = 1,00 zł, podniesione do minimum; osobno 5,00 zł |
| 19 | 1000,00 zł | `Gotówka` | 20,00 zł | 1025,00 zł | R3, R6, R7, R8 | Brzegowy: 2% równe maksimum; osobno 5,00 zł, której limit nie obejmuje |
| 20 | 0,01 zł | `Karta` | 2,00 zł | 2,01 zł | R2, R3, R4, R5, R7 | Brzegowy: najmniejsza kwota koszyka; 2% = 0,0002 zł, w górę do 0,01 zł, podniesione do minimum |
| 21 | 0,01 zł | `Gotówka` | 2,00 zł | 7,01 zł | R2, R3, R4, R5, R7, R8 | Brzegowy: najmniejsza kwota koszyka; osobno 5,00 zł |
| 22 | 10 000,00 zł | `Przelew` | 20,00 zł | 10 020,00 zł | R2, R3, R6, R7 | Brzegowy: największa kwota koszyka; 5% = 500,00 zł, obniżone do maksimum |
| 23 | 10 000,00 zł | `Gotówka` | 20,00 zł | 10 025,00 zł | R2, R3, R6, R7, R8 | Brzegowy: największa kwota koszyka; 2% = 200,00 zł, obniżone do maksimum; osobno 5,00 zł |

Osobnych testów wymagają też przypadki spoza tabeli:

* 10 000,01 zł (R11), brak kwoty koszyka (R12) oraz wejście łamiące kilka reguł naraz, np. 10 000,567 zł (R13);
* kwota koszyka `"143.56"`, same spacje, `NaN` i `Infinity` (R9) oraz metody `Gotowka` i `" Karta "` (R10);
* `surcharge` występuje dla metody `Gotówka`, a dla pozostałych metod nie występuje (R8). Schemat OpenAPI tego nie wykryje;
* żądania odrzucane przez endpoint (R17) oraz `{}`, które daje `EMPTY_AMOUNT` (R12).

## Niezmienniki

Każdy niezmiennik obowiązuje dla każdego poprawnego wejścia. W testach należy porównywać kwoty
dokładnie, bez tolerancji. Przeliczenie na grosze nie może ukryć ułamków grosza: opłata 7,178 zł
to błąd, a nie 718 groszy.

Dosłowne `total - amount === fee` odrzuca poprawne wyniki, bo `146.44 - 143.56` daje `2.8799999999999955`.
Dlatego test ma dwa kroki (A14):

1. Sprawdzić, że każda kwota *x* jest pełnym groszem: `Math.round(x * 100) / 100 === x`.
2. Zamienić kwoty na całkowite grosze (`Math.round(x * 100)`) i na nich sprawdzić niezmiennik.

* **N1. Zgodność sumy.** Suma − kwota koszyka = opłata, a dla metody `Gotówka` opłata + dodatkowa opłata.
  Opłata i suma są pełnymi groszami. (R4, R7, R8)
* **N2. Granice opłaty.** Niech *g* oznacza opłatę naliczoną ograniczoną do przedziału od 2,00 zł do 20,00 zł:
  *g* = min(max(opłata naliczona; 2,00 zł); 20,00 zł). Wtedy *g* ≤ opłata < *g* + 0,01 zł. (R3–R6)
* **N3. Monotoniczność.** Dla dwóch poprawnych kwot koszyka *x* ≤ *y* i tej samej metody płatności
  opłata(*x*) ≤ opłata(*y*). (R3–R6)

## Decyzje podjęte po briefie

Decyzje A1–A8 zapadły przed recenzją specyfikacji, a kolejne po niej. A14–A26 to odpowiedzi na pytania P1–P24.
Odpowiedzi na P3, P5, P14 i P18 wprowadzono wprost do reguł, przykładów i testów. Tam, gdzie decyzja różni się od briefu,
obowiązuje decyzja z tej tabeli.

| Nr | Decyzja | Relacja do briefu |
| --- | --- | --- |
| **A1** | Opłata minimalna dotyczy też metody `Blik`, więc opłata za `Blik` zawsze wynosi 2,00 zł. | Rozstrzyga sprzeczność: D1 podaje 0% dla metody `Blik`, a D6 minimum 2 zł bez wyjątków |
| **A2** | Kwota koszyka spoza zakresu, w tym 0 zł, ma osobny komunikat. | Uzupełnia D5 |
| **A3** | Kwota jest liczbą z kropką dziesiętną. Nazwy metod: `Karta`, `Przelew`, `Gotówka`, `Blik`. | Uzupełnia D1 i D3 |
| **A4** | Nieznana metoda płatności ma własny komunikat. | **Zmienia D7**, która przewidywała tu ogólny błąd z R9 |
| **A5** | Opłata za gotówkę jest zwracana jako osobna pozycja z tekstem i kwotą. Znaczenie tej kwoty zmienia A21. | Uzupełnia D8 |
| **A6** | Brak kwoty koszyka ma własny komunikat. | Uzupełnia D7 |
| **A7** | Waluta „PL” oznacza PLN. | Wyjaśnia D4 |
| **A8** | Opłata maksymalna wynosi 20,00 zł. | Uzupełnia D6 |
| **A9** | Błędy sprawdza się w stałej kolejności i zwraca tylko pierwszy. Kwota koszyka niebędąca liczbą daje komunikat z R9, a brak metody komunikat z R10. | Uzupełnia D7 |
| **A10** | Obliczenia są w funkcji TypeScript, którą wywołuje endpoint HTTP. Błąd ma kod i komunikat. | Uzupełnia D7 i D8 |
| **A11** | Wartość niepodana, `null` i pusty tekst `""` oznaczają brak kwoty koszyka. | Uzupełnia D7 |
| **A12** | Wielkość liter w nazwie metody płatności nie ma znaczenia. | Uzupełnia D1 |
| **A13** | Funkcja nazywa się `calculateFee(amount, paymentMethod)`, a pola wyniku to `fee`, `total`, `surcharge` (z polami `label` i `amount`), `code` oraz `error`. | Uzupełnia D8 |
| **A14** | Kwoty liczy się i porównuje na całkowitych groszach, a miejsca po przecinku ocenia dla wartości odczytanej jako `number` (P1, P6, P7). | Uzupełnia D2 i D3 |
| **A15** | Endpoint to `POST /fees/calculate`, a odrzucone wejście daje status 400. Wejście sprawdza funkcja; zgodność ze schematem żądania nie gwarantuje odpowiedzi 200 (P2, P8, P19). | Uzupełnia D7 |
| **A16** | Żądanie, którego nie da się odczytać, daje status 400 i kod `MALFORMED_REQUEST`. Status 500 jest poza kontraktem (P10). | Uzupełnia D7 |
| **A17** | Niepusty tekst, `NaN` i wartość nieskończona podane jako kwota koszyka dają błąd z R9 (P9, P11). | Uzupełnia D3 i D7 |
| **A18** | Poza wielkością liter nazwa metody płatności musi się zgadzać dokładnie (P12). | Uzupełnia D1 |
| **A19** | Parametry funkcji mają typ `unknown`, a wynik nie zawiera pól spoza R15 (P4, P13). | Uzupełnia D8 |
| **A20** | W razie rozbieżności specyfikacja ma pierwszeństwo przed [openapi.yaml](openapi.yaml) (P15). | Nie dotyczy briefu |
| **A21** | Dla metody `Gotówka` opłata wynosi 2%, a „Dodatkowa opłata” 5,00 zł jest doliczana osobno. Kwotę 5,00 zł określa tylko R8 (P16, P17). | **Zmienia D1**, która przewidywała dla gotówki tylko stałe 5 zł, i uzupełnia D8 |
| **A22** | „Kwota koszyka” to nazwa danej wejściowej wszędzie tam, gdzie o nią chodzi. Komunikaty błędów pozostają bez zmian (P20). | Nie dotyczy briefu (tylko nazewnictwo) |
| **A23** | `calculateFee` to nazwa funkcji i `operationId` endpointu. W tekście pisze się „funkcja `calculateFee`” albo „endpoint” (P21). | Nie dotyczy briefu (tylko nazewnictwo) |
| **A24** | Obowiązuje nazwa „odrzucone wejście” (P22). | Nie dotyczy briefu (tylko nazewnictwo) |
| **A25** | W tekście specyfikacji metodę zapisuje się jako `Blik` (P23). | Nie dotyczy briefu (tylko nazewnictwo) |
| **A26** | Schemat całej odpowiedzi z błędem w [openapi.yaml](openapi.yaml) nazywa się `ErrorResponse`. Pole `error` pozostaje zgodne z A13 (P24). | Nie dotyczy briefu (tylko nazewnictwo) |
| **A27** | Żądanie bez nagłówka `Content-Type` jest traktowane jak `application/json`. | Uzupełnia D7 |
| **A28** | Kwota koszyka wynosi od 0,01 zł do 10 000,00 zł, bo koszyk ([cart.md](cart.md), K3 i K4) nie ma minimum i ma takie samo maksimum. Limity opłaty z R5 i R6 się nie zmieniają. Decyzja z 2026-12-28. | **Zmienia D5**, która przewidywała od 50 zł do 1000 zł |

## Pytania otwarte

Brak. Pytania P1–P24 zostały rozstrzygnięte.
