# Paragon: lista przypadków (krok 1)

Źródła: `spec/receipt.md`, `spec/interface.md`, `spec/openapi.yaml`. Reguły koszyka (K) i kalkulatora (R) mają już swoje testy, tu sprawdzam tylko, czy paragon dobrze z nich korzysta.

## 1. Pytania

Żaden przypadek z sekcji 2 i 3 nie zależy od odpowiedzi na pytania 1–3. Pytanie 4 dotyczy wszystkich przypadków API.

| Nr | Pytanie | Przykład wejścia | Odpowiedź A | Odpowiedź B |
| --- | --- | --- | --- | --- |
| 1 | Co robi `createReceipt`, gdy metoda płatności nie pasuje do wyniku kalkulatora? P1 i P3 każą pokazać to, co zwrócił kalkulator, a P7 zabrania dodatkowej opłaty poza metodą `Gotówka`. Przez `checkout` to się nie zdarzy. | `createReceipt` z metodą `Karta` i wynikiem kalkulatora zawierającym `surcharge` 5,00 zł | Decyduje metoda: paragon bez `surcharge` | Takie wywołanie jest poza umową, więc go nie testujemy |
| 2 | Co robi `createReceipt`, gdy dostanie metodę spoza słownika albo produkt spoza katalogu? Typ `string` na to pozwala, a reguły nie podają wyniku. Przez `checkout` to się nie zdarzy. | `createReceipt` z metodą `Czek` | Rzuca wyjątek | Takie wywołanie jest poza umową, więc go nie testujemy |
| 3 | Co zwraca `checkout`, gdy `generatedAt` jest niepoprawną datą? Funkcja ma nie rzucać wyjątku, ale nie ma kodu błędu dla złej daty. | 1 × Plecak, `Karta`, `new Date(NaN)` | Data jest zawsze poprawna, bo podaje ją serwer, więc tego nie testujemy | Zwraca listę z błędem, a specyfikacja dostaje nowy kod |
| 4 | Czy nagłówek odpowiedzi ma brzmieć dokładnie `application/json`, czy może mieć dopisane kodowanie znaków? | Dowolne żądanie `POST /receipts`, odpowiedź z `Content-Type: application/json; charset=utf-8` | Poprawna: liczy się typ, dopisek jest dozwolony | Błąd: nagłówek musi być dokładnie `application/json` |

## 2. Moje przypadki, do sprawdzenia przez człowieka

Zapis pozycji: produkt, liczba sztuk, cena za sztukę, wartość pozycji.
W każdym przypadku porównuję cały wynik, więc brakujące i nadmiarowe pola też są błędem.
W przypadkach API sprawdzam też status, nagłówek `Content-Type` i zgodność ze schematem.

| Nr | Poziom | Reguła | Wejście | Oczekiwany wynik | Skąd ten wynik |
| --- | --- | --- | --- | --- | --- |
| 1 | jedna funkcja | P1, P3, P8, P9 | `createReceipt` z celowo nierealnymi kwotami. Koszyk: kwota 500,00 zł, pozycja Kubek, 3, wartość 73,68 zł. Kalkulator: opłata 7,77 zł, dodatkowa opłata 6,66 zł, suma 999,99 zł. Metoda `Gotówka` | Kubek, 3, 24,56 zł, 73,68 zł. Kwota koszyka 500,00 zł, opłata 7,77 zł, dodatkowa opłata 6,66 zł, suma 999,99 zł | P1: „Paragon niczego nie liczy od nowa”. Kod, który sam policzy sumę, da inną kwotę |
| 2 | jedna funkcja | P5 | `createReceipt` dla 1 × Notes, `Blik` (kwota 12,50 zł, opłata 2,00 zł, suma 14,50 zł), data `2026-12-29T23:30:00.000-05:00` | `generatedAt`: `2026-12-30T04:30:00.000Z` | 23:30 + 5 h = 04:30 następnego dnia w UTC |
| 3 | integracja | P7, P8, P10 | `checkout`: 1 × Plecak, 1 × Lampka, kolejno z metodą `KARTA`, `bLIK`, `przelew`, `GOTÓWKA` | `Karta`: opłata 4,00 zł, suma 204,00 zł. `Blik`: 2,00 zł, 202,00 zł. `Przelew`: 10,00 zł, 210,00 zł. `Gotówka`: 4,00 zł, dodatkowa opłata 5,00 zł, suma 209,00 zł. Tylko `Gotówka` ma pole `surcharge` | Kwota koszyka 200,00 zł; 2% = 4,00; 0% podniesione do 2,00; 5% = 10,00; 200 + 4 + 5 = 209. Ten sam koszyk, zmienia się tylko metoda |
| 4 | integracja | P1, P4, P6, P8 | `checkout`: 1 × Naklejka, 1 × `notes`, 2 × Kubek, 1 × Lampka, 1 × Plecak, 1 × `NOTES`, metoda `Karta` | Naklejka, 1, 1,10 zł, 1,10 zł; Notes, 2, 12,50 zł, 25,00 zł; Kubek, 2, 24,56 zł, 49,12 zł; Lampka, 1, 81,00 zł, 81,00 zł; Plecak, 1, 119,00 zł, 119,00 zł. Kwota koszyka 275,22 zł, opłata 5,51 zł, suma 280,73 zł | 1,10 + 25,00 + 49,12 + 81,00 + 119,00 = 275,22; 2% = 5,5044, w górę do 5,51; 275,22 + 5,51 = 280,73. Notes zostaje na miejscu pierwszego wystąpienia (K15) |
| 5 | integracja | P8, P16 | `checkout`: 50 × Plecak, 50 × Lampka, `Gotówka` (dokładnie na limicie kwoty) | Plecak, 50, 119,00 zł, 5950,00 zł; Lampka, 50, 81,00 zł, 4050,00 zł. Kwota koszyka 10 000,00 zł, opłata 20,00 zł, dodatkowa opłata 5,00 zł, suma 10 025,00 zł | 5950 + 4050 = 10 000; 2% = 200,00, obniżone do 20,00; 10 000 + 20 + 5 = 10 025 |
| 6 | integracja | P11, P16 | `checkout`: jak w przypadku 5 i dodatkowo 1 × Naklejka (tuż nad limitem kwoty) | 1 błąd: `CART_AMOUNT_TOO_HIGH`, „Kwota koszyka przekracza 10 000,00 zł”. Paragonu nie ma | 10 000,00 + 1,10 = 10 001,10 zł, więcej niż pozwala K4 |
| 7 | integracja | P16 | `checkout`: 99 × Naklejka, `Blik` (dokładnie na limicie sztuk, para do przykładu 6) | Naklejka, 99, 1,10 zł, 108,90 zł. Kwota koszyka 108,90 zł, opłata 2,00 zł, suma 110,90 zł | 99 × 1,10 = 108,90; 108,90 + 2,00 = 110,90 |
| 8 | integracja | P11, P12 | `checkout`: 1 × (brak nazwy), 1 × Rower, 100 × `kubek`, metoda `Czek` | 3 błędy w tej kolejności: `INVALID_ITEM`, „Niepoprawna pozycja nr 1”; `UNKNOWN_PRODUCT`, „Nieznany produkt: Rower”; `INVALID_QUANTITY`, „Zła liczba sztuk produktu kubek: dozwolone są liczby całkowite, razem od 1 do 99”. Błędu metody nie ma | P11: błędy „przekazane bez zmian”; P12: „zwraca się tylko błędy koszyka”; kolejność z K15, zapis `kubek` z K16 |
| 9 | integracja | P11 | `checkout`: 1 × Plecak, metoda kolejno: niepodana, `null`, `""`, liczba 5 | Za każdym razem lista z 1 błędem: `UNKNOWN_PAYMENT_METHOD`, „Nieznana metoda płatności”. Wyjątku nie ma | R10: „Brak metody płatności albo metoda spoza R3”; P11: „Błąd kalkulatora to lista z jednym błędem” |
| 10 | integracja | P11, P12 | `checkout` z niepodaną metodą i koszykiem: a) `[]`, b) `null` | a) 1 błąd: `EMPTY_CART`, „Koszyk jest pusty”. b) 1 błąd: `MISSING_CART`, „Brak koszyka” | K7 i K17; P12: przy odrzuconym koszyku metody się nie sprawdza |
| 11 | API | P5, P14, P15 | `POST /receipts`: 1 × Plecak z ceną 1,00 zł, `Karta`, a od klienta także `amount` 1, `fee` 0, `total` 1 i `generatedAt` `2000-01-01T00:00:00.000Z` | Status 200. Plecak, 1, 119,00 zł, 119,00 zł. Kwota koszyka 119,00 zł, opłata 2,38 zł, suma 121,38 zł, wszystkie jako liczby. `generatedAt` mieści się między chwilą tuż przed żądaniem i tuż po odpowiedzi | Przykład z P14: suma 121,38 zł; 2% × 119,00 = 2,38. P5: datę ustala serwer |
| 12 | API | P13 | `POST /receipts`, kolejno: puste body, urwany JSON `{`, `[]`, `null`, `"tekst"` oraz poprawne żądanie z `Content-Type: text/plain` | Za każdym razem status 400 i lista z 1 błędem: `MALFORMED_REQUEST`, „Niepoprawne żądanie” | R17: body puste, niepoprawne albo niebędące obiektem, lub inny typ; P13: „lista z jednym błędem” |
| 13 | API | P13 | `POST /receipts`, żądania czytelne: a) `{}`, b) 1 × Naklejka, `Blik` bez nagłówka `Content-Type`, c) to samo z `application/json; charset=utf-8` | a) status 400, 1 błąd: `MISSING_CART`, „Brak koszyka”. b) i c) status 200: Naklejka, 1, 1,10 zł, 1,10 zł, kwota koszyka 1,10 zł, opłata 2,00 zł, suma 3,10 zł | `interface.md`: „`{}` jest czytelne i daje `MISSING_CART`”; R17: brak nagłówka nie wskazuje innego typu; 1,10 + 2,00 = 3,10 |
| 14 | API | P2, P5 | Dwa takie same żądania `POST /receipts` (1 × Plecak, `Karta`) z krótką przerwą między nimi | Dwa razy status 200. Drugi paragon ma późniejszą datę, reszta jest taka sama: suma 121,38 zł | P2: „każde żądanie tworzy nowy” |
| 15 | integracja, test właściwości | PN1, PN2, PN3 | Losowe poprawne koszyki, także z powtórzonym produktem, i każda z 4 metod | Kwota koszyka, produkty, sztuki, kolejność i wartości są równe wynikowi koszyka. Opłata, dodatkowa opłata i suma są równe wynikowi kalkulatora. W groszach: cena × sztuki = wartość pozycji oraz kwota koszyka + opłata + dodatkowa opłata = suma | Niezmienniki PN1–PN3 i P8 |

Czego nie da się tu sprawdzić: że paragon nigdzie nie jest zapisywany (P2). Przypadek 14 pokazuje tylko, że każde żądanie daje nowy.

## 3. Przypadki z tabeli przykładów

Wejście i wynik są w tabeli przykładów w `spec/receipt.md`. Dla „jednej funkcji” podaję `createReceipt` gotowe wyniki koszyka i kalkulatora z tej tabeli.

| Przykład | Poziom | Reguły |
| --- | --- | --- |
| 1 | API | P1, P3, P4, P6–P10 |
| 2 | jedna funkcja | P1, P3, P4, P6–P10, R4 |
| 3 | jedna funkcja | P1, P4, K15 |
| 6 | integracja | P11, P16, K5 |
| 8 | API | P11, R10 |
| 9 | jedna funkcja | P1, P3, P4, P6–P10, R5 |
| 10 | integracja | P1, P3, P4, P6–P10, K6, K16, R4 |
| 11 | integracja | P11, P12, K9 |

Przykładów 4, 5 i 7 nie ma w specyfikacji (usunięte decyzją 22).
