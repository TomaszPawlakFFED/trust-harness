# Specyfikacja: paragon

Źródło: [receipt-brief.md](../spec/receipt-brief.md) i decyzje autora z [porownanie.md](../docs/e3/porownanie.md) (kolumna „Moja decyzja”).
Pojęcia: [glossary.md](../spec/glossary.md).
Reguły K są w [cart.md](../spec/cart.md), a reguły R w [fee-calculator.md](../spec/fee-calculator.md).

## Poza zakresem

Wydruk, wysyłka e-mailem, podatek VAT, numer paragonu, zwroty, zapisywanie paragonów.
To nie jest paragon fiskalny.

## Reguły

„Brief” wskazuje sekcję i punkt briefu, a „decyzja” numer wiersza w [porownanie.md](../docs/e3/porownanie.md).

| Nr | Reguła | Przykład z liczbą | Źródło |
| --- | --- | --- | --- |
| **P1** | Paragon niczego nie liczy od nowa. Pozycje koszyka, ich kolejność (K15) i kwotę koszyka bierze z wyniku koszyka (K13), a opłatę, dodatkową opłatę i sumę z wyniku kalkulatora. Spoza tych wyników pochodzą tylko: cena za sztukę, którą paragon bierze z katalogu (K1), nazwa metody płatności (P10) i data (P5). | 3 × Kubek: cena za sztukę 24,56 zł z katalogu, wartość pozycji 73,68 zł z wyniku koszyka | Brief: Co już wiemy, 1; decyzje 2 i 22 |
| **P2** | Paragon jest dostępny przez API, tak jak opłata z kalkulatora. API dostaje koszyk i metodę płatności, a oddaje dane paragonu, a nie gotowy wydruk. Paragonu się nie zapisuje: każde żądanie tworzy nowy. | Dwa takie same żądania to 2 osobno utworzone paragony | Brief: Co już wiemy, 2; decyzja 11 |
| **P3** | Paragon pokazuje opłatę i, jeśli kalkulator ją zwrócił, dodatkową opłatę. Innych opłat nie pokazuje. | `Gotówka`, kwota koszyka 200,00 zł: opłata 4,00 zł i dodatkowa opłata 5,00 zł, nic więcej | Brief: Moje reguły, 1; decyzja 22 |
| **P4** | Paragon pokazuje te same produkty, liczby sztuk i kolejność co wynik koszyka, z którego policzono opłatę, czyli po połączeniu pozycji (K6, K13, K15). Zapisy różniące się tylko wielkością liter to jedna pozycja z nazwą z katalogu (K9, K16). | 2 × `kubek` i 1 × `Kubek` to na paragonie jedna pozycja: Kubek, 3 sztuki | Brief: Moje reguły, 2; decyzje 7 i 9 |
| **P5** | Paragon pokazuje datę, czyli dzień i godzinę swojego wygenerowania. Ustala ją serwer, a datę podaną przez klienta ignoruje się. API podaje ją w UTC według ISO 8601. | `2026-12-29T13:05:00.000Z` | Brief: Moje reguły, 3; decyzje 4 i 21 |
| **P6** | Paragon pokazuje pozycje koszyka, a w każdej: produkt, liczbę sztuk, cenę za sztukę i wartość pozycji. | Kubek, 2, 24,56 zł, 49,12 zł | Brief: Moje reguły, 4; decyzja 10 |
| **P7** | Opłatę i dodatkową opłatę paragon pokazuje zawsze osobno. Linia dodatkowej opłaty występuje tylko dla metody `Gotówka` (R8). Dla pozostałych metod nie ma jej wcale. | `Gotówka`: 4,00 zł i 5,00 zł, a nie 9,00 zł. `Karta`: opłata 2,88 zł i brak linii dodatkowej opłaty | Brief: Moje reguły, 5; decyzje 5 i 20 |
| **P8** | Paragon pokazuje sumę: kwota koszyka + opłata, a dla metody `Gotówka` także dodatkowa opłata (R7). Jest ona dokładnie równa sumie z kalkulatora, co do grosza. | 200,00 + 4,00 + 5,00 = 209,00 zł; 204,00 zł to błąd | Brief: Moje reguły, 6; decyzje 1 i 22 |
| **P9** | Paragon pokazuje kwotę koszyka. | 1 × Plecak, 1 × Lampka: 200,00 zł | Decyzja 19 |
| **P10** | Paragon pokazuje metodę płatności nazwą ze słownika, niezależnie od wielkości liter w zapisie klienta (R3). | `karta` od klienta to na paragonie `Karta`; dla kwoty koszyka 143,56 zł opłata to nadal 2,88 zł | Decyzja 6 |
| **P11** | Gdy koszyk albo kalkulator zwraca błąd, paragon nie powstaje. API odpowiada wtedy statusem 400 i zawsze listą błędów, z kodami i komunikatami przekazanymi bez zmian. Błąd kalkulatora to lista z jednym błędem. | 1 × Plecak, metoda `Czek`: status 400 i lista z 1 błędem, `UNKNOWN_PAYMENT_METHOD` (R10) | Decyzja 15 |
| **P12** | Metodę płatności sprawdza się dopiero przy poprawnym koszyku. Dla odrzuconego koszyka zwraca się tylko błędy koszyka. | 1 × Rower, metoda `Czek`: 1 błąd, K9 | Decyzja 3 |
| **P13** | Nieczytelne żądanie to te same przypadki i ten sam status 400, kod i komunikat co w R17. Zwraca się je jako listę z jednym błędem (P11). | Puste body: status 400 i lista z 1 błędem, `MALFORMED_REQUEST` | Decyzje 14 i 15 |
| **P14** | Kwoty podane przez klienta ignoruje się, tak jak cenę w K10. Nie są one błędem. | 1 × Plecak, `Karta`, suma od klienta 1,00 zł: suma na paragonie to 121,38 zł | Decyzja 12 |
| **P15** | Kwoty w API są liczbami w złotych, tak jak w kalkulatorze (R1), a nie tekstem. | `143.56`, a nie `"143.56"` | Decyzja 13 |
| **P16** | Paragon nie ma własnych limitów. Obowiązują limity koszyka (K4, K5). | 99 × Naklejka jest poprawne, a 100 × Naklejka odrzuca koszyk (K5) | Decyzja 8 |

## Przykłady

Przykłady 1 i 2 pochodzą z briefu. Tabela pomija datę wygenerowania (P5).
Zapis pozycji: produkt, liczba sztuk, cena za sztukę, wartość pozycji.
Przykłady 4, 5 i 7 usunięto, bo powtarzały przykłady ze [cart.md](../spec/cart.md) (decyzja 22). Pozostałe zachowały numery.

| Nr | Koszyk | Metoda płatności | Paragon albo odrzucenie | Reguły |
| --- | --- | --- | --- | --- |
| 1 | 1 × Plecak, 1 × Lampka | `Gotówka` | Plecak, 1, 119,00 zł, 119,00 zł; Lampka, 1, 81,00 zł, 81,00 zł. Kwota koszyka 200,00 zł, metoda `Gotówka`, opłata 4,00 zł, dodatkowa opłata 5,00 zł, suma 209,00 zł | P1, P3, P4, P6–P10 |
| 2 | 1 × Plecak, 1 × Kubek | `Karta` | Plecak, 1, 119,00 zł, 119,00 zł; Kubek, 1, 24,56 zł, 24,56 zł. Kwota koszyka 143,56 zł, metoda `Karta`, opłata 2,88 zł (2,8712 zł zaokrąglone w górę), suma 146,44 zł | P1, P3, P4, P6–P10, R4 |
| 3 | 1 × Kubek, 1 × Plecak | `Karta` | Jak w przykładzie 2, ale najpierw Kubek, potem Plecak | P1, P4, K15 |
| 6 | 100 × Naklejka | `Blik` | odrzucenie, 1 błąd: `INVALID_QUANTITY`, bo 100 sztuk przekracza limit 99 | P11, P16, K5 |
| 8 | 1 × Plecak, 1 × Kubek | `Czek` | odrzucenie, 1 błąd: `UNKNOWN_PAYMENT_METHOD`, „Nieznana metoda płatności” | P11, R10 |
| 9 | 2 × Kubek, 1 × Notes | `Blik` | Kubek, 2, 24,56 zł, 49,12 zł; Notes, 1, 12,50 zł, 12,50 zł. Kwota koszyka 61,62 zł, metoda `Blik`, opłata 2,00 zł, suma 63,62 zł | P1, P3, P4, P6–P10, R5 |
| 10 | 2 × `kubek`, 1 × `Kubek` | `Przelew` | Kubek, 3, 24,56 zł, 73,68 zł. Kwota koszyka 73,68 zł, metoda `Przelew`, opłata 3,69 zł (3,684 zł zaokrąglone w górę), suma 77,37 zł | P1, P3, P4, P6–P10, K6, K16, R4 |
| 11 | 1 × Rower | `Czek` | odrzucenie, 1 błąd: `UNKNOWN_PRODUCT`, „Nieznany produkt: Rower”. Błędu metody nie ma | P11, P12, K9 |

## Niezmienniki

Każdy niezmiennik obowiązuje dla każdego wygenerowanego paragonu.

* **PN1. Dokładna suma.** Suma na paragonie jest równa sumie z kalkulatora, co do grosza. Za duża i za mała suma to błąd,
  np. 204,00 zł zamiast 209,00 zł. (P1, P8; „Jedna rzecz, która nie może się zdarzyć”, decyzja 1)
* **PN2. Te same produkty.** Produkty, liczby ich sztuk i kolejność na paragonie są takie same jak w wyniku koszyka,
  z którego policzono opłatę. (P1, P4, K13, K15)
* **PN3. Te same kwoty.** Kwota koszyka na paragonie jest równa kwocie z wyniku koszyka, a opłata, dodatkowa opłata i suma
  są równe kwotom z wyniku kalkulatora. Gdy kalkulator nie zwraca dodatkowej opłaty, paragon też jej nie ma.
  Wartość każdej pozycji jest równa wartości z wyniku koszyka, a cena za sztukę × liczba sztuk = wartość pozycji,
  np. 24,56 zł × 3 = 73,68 zł. (P1, P6, P7, K13)

## Pytania otwarte

Brak.

### Zamknięte

Pytania 1 i 2 to cytaty z briefu.

| Nr | Pytanie | Odpowiedź |
| --- | --- | --- |
| 1 | Nie pamiętam czy zgadzamy się przyjmować zarówno "kubek" z małej jak i "Kubek" z dużej i jak mamy to traktować jako oddzielne pozycje? | Przyjmujemy oba zapisy. To jedna pozycja z nazwą z katalogu (P4, K6, K9, K16; decyzja 7) |
| 2 | Czy paragon ma jakiś limit pozycji, ale wydaje mi się, że nie powinień, albo powienien miec te same ograniczenia co koszyk | Nie ma własnego limitu. Obowiązują limity koszyka (P16, K4, K5; decyzja 8) |
| 4 | Co zwraca paragon przy odrzuceniu: błędy koszyka i kalkulatora bez zmian czy własny błąd? | Błędy bez zmian, zawsze jako listę, ze statusem 400 (P11; decyzja 15) |
| 5 | Co zwrócić, gdy jednocześnie koszyk jest odrzucony i metoda płatności jest nieznana (R10): błędy z obu miejsc czy tylko z koszyka? | Tylko błędy koszyka (P12; decyzja 3) |
| 6 | Czy data wygenerowania to sam dzień, czy także godzina? W jakim formacie i w jakiej strefie czasowej? | Dzień i godzina, w API w UTC według ISO 8601 (P5; decyzje 4 i 21). Strona z polskim czasem powstanie w E5 |
| 7 | Jak pokazać brak dodatkowej opłaty: słowem „brak” (jak w tabeli briefu), kwotą 0,00 zł czy pominięciem wiersza? | Pominięciem wiersza (P7; decyzja 5) |
| 8 | Czy paragon pokazuje metodę płatności? Brief podaje ją jako daną wejściową, ale nie wymienia jej w treści paragonu. | Tak, nazwą ze słownika (P10; decyzja 6) |
| 9 | Czy „ta sama ilość produktów” (P4) oznacza liczbę sztuk każdego produktu, liczbę pozycji czy jedno i drugie? | Jedno i drugie, po połączeniu pozycji; zgadza się też kolejność (P4, PN2; decyzja 9) |
| 10 | Czy pokazywać kwotę koszyka w osobnym wierszu? Jest w tabeli przykładów briefu, ale nie ma jej w regułach. | Tak (P9; decyzja 19) |
