# Specyfikacja: koszyk

Źródło: [cart-brief.md](../spec/cart-brief.md) i decyzje autora z [porownanie.md](../docs/e1/porownanie.md) (kolumna „Moja decyzja”).
Pojęcia: [glossary.md](../spec/glossary.md).

**Poprawny koszyk** to koszyk, który przechodzi wszystkie reguły z tej specyfikacji. Każdy inny koszyk jest odrzucany (decyzja 12).

## Poza zakresem

Rabaty, stany magazynowe, dostawa, zmiana cen w trakcie zakupów (decyzja 14).

## Zgodność z kalkulatorem

Kalkulator przyjmuje kwotę koszyka od 0,01 zł do 10 000,00 zł (R2 i A28 w [fee-calculator.md](../spec/fee-calculator.md)),
więc przyjmuje kwotę każdego poprawnego koszyka (decyzja 1).

## Reguły

| Nr | Reguła | Przykład z liczbą |
| --- | --- | --- |
| **K1** | Katalog zawiera pięć produktów. Ceny za sztukę: Plecak 119,00 zł, Lampka 81,00 zł, Kubek 24,56 zł, Notes 12,50 zł, Naklejka 1,10 zł. | 1 × Notes = 12,50 zł |
| **K2** | Kwota koszyka to suma po wszystkich pozycjach koszyka: cena produktu × liczba sztuk. | 1 × Plecak, 1 × Kubek: 119,00 + 24,56 = 143,56 zł |
| **K3** | Kwota koszyka nie ma minimum (decyzja 1). | 1 × Naklejka = 1,10 zł jest poprawne |
| **K4** | Kwota koszyka wynosi najwyżej 10 000,00 zł. Koszyk, którego kwota przekracza to maksimum, jest odrzucany (decyzja 1). | 10 000,00 zł jest poprawne, 10 001,10 zł nie |
| **K5** | Liczba sztuk jest liczbą całkowitą od 1 do 99. Każda inna wartość to błąd: 0, liczba ujemna, ułamek, tekst, `NaN`, nieskończoność i brak wartości (decyzja 2). | 99 × Naklejka jest poprawne, 100 × Naklejka nie |
| **K6** | Pozycje z tym samym produktem łączy się w jedną, a ich liczby sztuk się dodaje. Limit 99 z K5 dotyczy sztuk razem. Każda łączona pozycja musi mieć całkowitą liczbę sztuk, co najmniej 1 (decyzje 2, 3 i 5). | 2 × Kubek i 1 × Kubek to 3 × Kubek; 60 + 60 = 120 sztuk to błąd |
| **K7** | Pusty koszyk i brak koszyka to błąd. Brak koszyka to także `null` albo tekst zamiast listy (decyzja 4). | 0 pozycji to błąd, a nie kwota 0,00 zł |
| **K8** | Jedna zła pozycja odrzuca cały koszyk (decyzja 5). | 1 × Plecak i 1 × Rower to błąd, a nie 119,00 zł |
| **K9** | Produkt musi być w katalogu. Wielkość liter w nazwie nie ma znaczenia; poza tym nazwa musi się zgadzać dokładnie (decyzja 6). | 2 × `kubek` = 49,12 zł, a 2 × `" Kubek "` to błąd |
| **K10** | Cena zawsze pochodzi z katalogu (K1). Cenę podaną przez klienta ignoruje się i nie jest ona błędem (decyzja 7). | 1 × Plecak z ceną 1,00 zł od klienta = 119,00 zł |
| **K11** | Kwoty liczy się na całkowitych groszach, bez zaokrąglania. Wynik podaje się w złotych (decyzja 8). | 3 × 2456 gr = 7368 gr = 73,68 zł, a nie 73.67999999999999 |
| **K12** | Odrzucony koszyk zwraca wszystkie błędy, nie tylko pierwszy. Błędy K5 i K9 zwraca się po jednym na produkt, ze wskazaniem produktu. Dla produktów spoza katalogu każdy zapis to osobny produkt, a pozycje z identycznym zapisem łączy się jak w K6: 1 × `Rower` i 1 × `ROWER` to 2 błędy K9, a 60 × `Rower` i 60 × `Rower` to 2 błędy, K9 i K5 (decyzje autora z 2026-12-28, pytania testera P1 i P2). Maksimum z K4 sprawdza się zawsze, gdy da się policzyć kwotę: wszystkie pozycje da się odczytać, wszystkie produkty są w katalogu, a każda pozycja ma całkowitą liczbę sztuk, co najmniej 1 (decyzja 9 i odpowiedzi autora z 2026-12-28). | 100 × Plecak = 11 900,00 zł: 2 błędy, K5 i K4 |
| **K13** | Dla poprawnego koszyka wynikiem jest kwota koszyka i lista pozycji po połączeniu z K6. Pozycja zawiera produkt, liczbę sztuk i wartość, czyli cenę × liczbę sztuk (decyzja 10). | 2 × Kubek, 1 × Notes: kwota 61,62 zł; pozycje: Kubek, 2, 49,12 zł oraz Notes, 1, 12,50 zł |
| **K14** | Pozycja bez nazwy produktu albo taka, której nie da się odczytać, to błąd. Błąd podaje numer pozycji w koszyku klienta, liczony od 1, przed połączeniem z K6. Dla takiej pozycji nie zwraca się błędów K5 i K9, bo dotyczą one produktu (pytanie 14). | 1 × Plecak i 1 × (brak nazwy): „Niepoprawna pozycja nr 2” |
| **K15** | Pozycje w wyniku i błędy zwraca się w kolejności, w jakiej produkty pojawiły się w koszyku. Błąd K14 zajmuje miejsce swojej pozycji. Gdy jeden produkt ma dwa błędy, najpierw jest K9, potem K5. Błąd K4 jest ostatni (pytanie 13 i odpowiedzi autora z 2026-12-28). | 0 × Rower: 2 błędy, najpierw K9, potem K5 |
| **K16** | Wynik podaje nazwę produktu z katalogu, a komunikat błędu zapis klienta. Gdy klient podał kilka zapisów tego samego produktu, komunikat podaje pierwszy z nich (pytanie 13 i odpowiedzi autora z 2026-12-28). | 60 × `kubek` i 60 × `KUBEK`: 1 błąd, z nazwą `kubek` |
| **K17** | Każdy błąd ma kod i komunikat z tabeli poniżej (pytanie 10). | 100 × Naklejka: 1 błąd z kodem `INVALID_QUANTITY` |

### Kody i komunikaty błędów

Zatwierdzone przez autora (pytania 10 i 14). *X* to nazwa produktu według K16, a *N* to numer pozycji według K14.

| Reguła | Przypadek | Kod | Komunikat |
| --- | --- | --- | --- |
| K7 | Pusty koszyk | `EMPTY_CART` | „Koszyk jest pusty” |
| K7 | Brak koszyka | `MISSING_CART` | „Brak koszyka” |
| K14 | Pozycja bez nazwy produktu albo nie do odczytania | `INVALID_ITEM` | „Niepoprawna pozycja nr *N*” |
| K9 | Produkt spoza katalogu | `UNKNOWN_PRODUCT` | „Nieznany produkt: *X*” |
| K5, K6 | Zła liczba sztuk | `INVALID_QUANTITY` | „Zła liczba sztuk produktu *X*: dozwolone są liczby całkowite, razem od 1 do 99” |
| K4 | Kwota powyżej maksimum | `CART_AMOUNT_TOO_HIGH` | „Kwota koszyka przekracza 10 000,00 zł” |

## Przykłady

Przykład 1 pochodzi z briefu. Przykłady 10 i 11 autor przyjął jako swoje (pytanie 12).

| Nr | Koszyk | Kwota koszyka albo odrzucenie | Reguły | Wyjaśnienie |
| --- | --- | --- | --- | --- |
| 1 | 1 × Plecak, 1 × Kubek | 143,56 zł | K1, K2 | 119,00 + 24,56 |
| 2 | 1 × Plecak, 1 × Lampka | 200,00 zł | K1, K2 | 119,00 + 81,00 |
| 3 | 1 × Naklejka | 1,10 zł | K1, K2, K3 | Niska kwota koszyka jest poprawna |
| 4 | 3 × Naklejka | 3,30 zł | K1, K2, K3 | 3 × 1,10 |
| 5 | Po 1 sztuce każdego z pięciu produktów | 238,16 zł | K1, K2 | 119,00 + 81,00 + 24,56 + 12,50 + 1,10 |
| 6 | 5 × Plecak, 5 × Lampka | 1000,00 zł | K1, K2 | 595,00 + 405,00 |
| 7 | 5 × Plecak, 5 × Lampka, 1 × Naklejka | 1001,10 zł | K1, K2, K4 | Poniżej maksimum |
| 8 | 50 × Plecak, 50 × Lampka | 10 000,00 zł | K1, K2, K4 | Brzegowy: dokładnie maksimum |
| 9 | 50 × Plecak, 50 × Lampka, 1 × Naklejka | odrzucenie, 1 błąd | K4 | 10 001,10 zł przekracza maksimum |
| 10 | 50 × Naklejka | 55,00 zł | K2, K11 | Dokładność: 50 × 110 gr = 5500 gr |
| 11 | 3 × Kubek | 73,68 zł | K2, K11 | Dokładność: 3 × 2456 gr = 7368 gr |
| 12 | 99 × Naklejka | 108,90 zł | K2, K5 | Brzegowy: największa liczba sztuk |
| 13 | 100 × Naklejka | odrzucenie, 1 błąd | K5 | Brzegowy: o 1 sztukę za dużo; 110,00 zł mieści się w K4 |
| 14 | 60 × Naklejka, 60 × Naklejka | odrzucenie, 1 błąd | K5, K6 | Razem 120 sztuk; 132,00 zł mieści się w K4 |
| 15 | 2 × Kubek, 1 × Kubek | 73,68 zł | K2, K6, K13 | W wyniku jedna pozycja: Kubek, 3, 73,68 zł |
| 16 | 60 × Naklejka, −10 × Naklejka | odrzucenie, 1 błąd | K5, K6, K8 | Pozycja z −10 jest zła, choć razem byłoby 50 sztuk |
| 17 | 1,5 × Kubek | odrzucenie, 1 błąd | K5 | Liczba sztuk nie jest całkowita |
| 18 | 100 × Plecak | odrzucenie, 2 błędy | K4, K5, K12 | Dwa błędy naraz: 100 sztuk i 11 900,00 zł |
| 19 | 1 × Rower, 0 × Kubek | odrzucenie, 2 błędy | K5, K9, K12 | Dwa błędy naraz w różnych pozycjach. K4 się nie sprawdza, bo kwoty nie da się policzyć |
| 20 | 1 × Rower, 1 × Hulajnoga | odrzucenie, 2 błędy | K9, K12 | Po jednym błędzie na produkt |
| 21 | 1 × Plecak, 1 × Rower | odrzucenie, 1 błąd | K8, K9 | Jedna zła pozycja odrzuca cały koszyk |
| 22 | Pusty koszyk (0 pozycji) | odrzucenie, 1 błąd | K7 | Nie jest to kwota 0,00 zł |
| 23 | Brak koszyka (`null`) | odrzucenie, 1 błąd | K7 | |
| 24 | 2 × `kubek` | 49,12 zł | K2, K9, K16 | Wielkość liter nie ma znaczenia; w wyniku jest „Kubek” |
| 25 | 2 × `" Kubek "` | odrzucenie, 1 błąd | K9 | Spacje w nazwie mają znaczenie |
| 26 | 1 × Plecak z ceną 1,00 zł od klienta | 119,00 zł | K1, K10 | Cena z katalogu |
| 27 | 2 × Kubek, 1 × Notes | 61,62 zł | K2, K13 | Pozycje w wyniku: Kubek, 2, 49,12 zł oraz Notes, 1, 12,50 zł |
| 28 | 1 × Kubek, 100 × `plecak`, 100 × Naklejka | odrzucenie, 3 błędy | K4, K5, K12, K15, K16 | Kolejność: `INVALID_QUANTITY` dla `plecak`, `INVALID_QUANTITY` dla `Naklejka`, `CART_AMOUNT_TOO_HIGH` (12 034,56 zł) |
| 29 | 1 × Plecak, 1 × (brak nazwy) | odrzucenie, 1 błąd | K8, K14 | `INVALID_ITEM`: „Niepoprawna pozycja nr 2” |

## Niezmienniki

Każdy niezmiennik obowiązuje dla każdego poprawnego koszyka.

* **KN1. Maksimum.** Kwota koszyka nie przekracza 10 000,00 zł. (K4)
* **KN2. Kolejność.** Zmiana kolejności pozycji koszyka nie zmienia kwoty koszyka. (K2)
* **KN3. Pełny grosz.** Kwota koszyka jest dokładnie pełnym groszem, bez zaokrąglania. (K1, K2, K11)
* **KN4. Dołożenie sztuki.** Dołożenie jednej sztuki produktu podnosi kwotę koszyka dokładnie o cenę tego produktu,
  o ile koszyk po zmianie też jest poprawny. Np. 2 × Kubek = 49,12 zł, a 3 × Kubek = 73,68 zł, czyli o 24,56 zł więcej. (K2, K11, decyzja 13)

## Pytania otwarte

Brak. Pytania 1–14 są zamknięte.

### Zamknięte

| Nr | Pytanie | Odpowiedź |
| --- | --- | --- |
| 1 | Czy można wybrać ten sam produkt kilka razy? | Tak, razem do 99 sztuk (K5, K6) |
| 2 | Czy jest jakaś maksymalna ilość produktów? | Tak, 99 sztuk jednego produktu (K5) |
| 3 | Czy jest jakiś limit produktów? | Tylko limit z K5 i maksimum kwoty z K4 |
| 4 | Co z koszykiem, którego kwotę odrzuca kalkulator? | Takiego koszyka nie ma: kalkulator przyjmuje każdą kwotę poprawnego koszyka (sekcja „Zgodność z kalkulatorem”) |
| 5 | Czy pusty koszyk jest poprawny? | Nie, to błąd (K7) |
| 6 | Co z kilkoma pozycjami tego samego produktu? | Łączy się je w jedną (K6) |
| 7 | Czego dotyczy limit? | Sztuk jednego produktu razem (K5, K6) |
| 8 | Co z liczbą sztuk równą 0, ujemną, ułamkową albo niepodaną? | To błąd (K5) |
| 9 | Co z produktem spoza katalogu? | To błąd, który odrzuca cały koszyk (K8, K9) |
| 10 | Co zwraca odrzucony koszyk? | Wszystkie błędy, każdy z kodem i zatwierdzonym komunikatem (K12, K17) |
| 11 | Jaka jest „jedna rzecz, która nie może się zdarzyć”? | Suma na paragonie różna od sumy z kalkulatora (PN1 w [receipt.md](receipt.md); decyzja autora z 2026-12-29) |
| 12 | Jakie są pozostałe ręcznie policzone przykłady? | Przykłady 10 i 11 |
| 13 | W jakiej kolejności zwracać pozycje i błędy i którą nazwę podawać? | W kolejności z koszyka, K4 na końcu (K15); w wyniku nazwa z katalogu, w błędzie zapis klienta (K16) |
| 14 | Co wskazuje błąd pozycji bez nazwy produktu? | Numer pozycji (K14) |
