# Specyfikacja: paragon

Źródło: [receipt-brief.md](../spec/receipt-brief.md). Pojęcia: [glossary.md](../spec/glossary.md).
Reguły K są w [cart.md](../spec/cart.md), a reguły R w [fee-calculator.md](../spec/fee-calculator.md).

## Reguły

| Nr | Reguła | Źródło w briefie |
| --- | --- | --- |
| **P1** | Paragon niczego nie liczy od nowa. Pozycje koszyka i kwotę koszyka bierze z wyniku koszyka (K13), a opłatę, dodatkową opłatę i sumę z wyniku kalkulatora. | Co już wiemy, 1 |
| **P2** | Paragon da się pobrać przez API, tak jak opłatę z kalkulatora. | Co już wiemy, 2 |
| **P3** | Paragon nie pokazuje opłat, których nie zwrócił kalkulator. Dodatkowa opłata dla metody `Gotówka` (R8) jest dozwolona. | Moje reguły, 1 |
| **P4** | Paragon pokazuje tyle samo produktów, ile było w koszyku, z którego policzono opłatę. | Moje reguły, 2 |
| **P5** | Paragon pokazuje datę swojego wygenerowania. | Moje reguły, 3 |
| **P6** | Paragon pokazuje listę produktów, a w kolejnych kolumnach koszt za sztukę i koszt za całość. | Moje reguły, 4 |
| **P7** | Paragon pokazuje opłaty doliczone do kwoty koszyka. | Moje reguły, 5 |
| **P8** | Paragon pokazuje sumę. | Moje reguły, 6 |

## Przykłady

Przykłady 1 i 2 pochodzą z briefu. Każdy paragon ma też datę wygenerowania (P5), której tabela nie powtarza.
Zapis pozycji: produkt, liczba sztuk, koszt za sztukę, koszt za całość.

| Nr | Koszyk | Metoda płatności | Paragon albo odrzucenie | Reguły |
| --- | --- | --- | --- | --- |
| 1 | 1 × Plecak, 1 × Lampka | Gotówka | Plecak, 1, 119,00 zł, 119,00 zł; Lampka, 1, 81,00 zł, 81,00 zł. Kwota koszyka 200,00 zł, opłata 4,00 zł, dodatkowa opłata 5,00 zł, suma 209,00 zł | P1, P3, P4, P6, P7, P8 |
| 2 | 1 × Plecak, 1 × Kubek | Karta | Plecak, 1, 119,00 zł, 119,00 zł; Kubek, 1, 24,56 zł, 24,56 zł. Kwota koszyka 143,56 zł, opłata 2,88 zł, dodatkowa opłata: brak, suma 146,44 zł | P1, P3, P4, P6, P7, P8 |
| 3 | 1 × Kubek, 1 × Plecak | Karta | Jak w przykładzie 2, ale najpierw Kubek, potem Plecak | P1, K15 |
| 4 | Pusty koszyk | Karta | odrzucenie | P1, K7 |
| 5 | 1 × Plecak, 1 × Rower | Karta | odrzucenie | P1, K8, K9 |
| 6 | 100 × Naklejka | Blik | odrzucenie | P1, K5 |
| 7 | 50 × Plecak, 50 × Lampka, 1 × Naklejka | Przelew | odrzucenie | P1, K4 |
| 8 | 1 × Plecak, 1 × Kubek | Czek (spoza słownika) | odrzucenie | P1, R10 |

W przykładach 4–8 odrzucenie wynika z P1: bez wyniku koszyka albo kalkulatora nie ma z czego zrobić paragonu.
Treść odrzucenia jest otwarta (pytanie 4).

## Niezmienniki

Każdy niezmiennik obowiązuje dla każdego wygenerowanego paragonu.

* **PN1. Suma nie jest zawyżona.** Suma na paragonie nie jest większa niż kwota koszyka powiększona o opłaty z kalkulatora,
  czyli opłatę i ewentualną dodatkową opłatę. (P1, P3, P8; „Jedna rzecz, która nie może się zdarzyć”)
* **PN2. Te same produkty.** Produkty i liczby ich sztuk na paragonie są takie same jak w wyniku koszyka,
  z którego policzono opłatę. (P1, P4, K13)
* **PN3. Te same kwoty.** Kwota koszyka na paragonie jest równa kwocie z wyniku koszyka, a opłata, dodatkowa opłata i suma
  są równe kwotom z wyniku kalkulatora. (P1)

## Pytania otwarte

### Z briefu

1. Nie pamiętam czy zgadzamy się przyjmować zarówno "kubek" z małej jak i "Kubek" z dużej i jak mamy to traktować jako oddzielne pozycje?
2. Czy paragon ma jakiś limit pozycji, ale wydaje mi się, że nie powinień, albo powienien miec te same ograniczenia co koszyk

### Zauważone przy pisaniu

4. Co zwraca paragon przy odrzuceniu: błędy koszyka i kalkulatora bez zmian czy własny błąd?
5. Co zwrócić, gdy jednocześnie koszyk jest odrzucony i metoda płatności jest zła: błędy z obu miejsc czy tylko z koszyka?
6. Czy data wygenerowania to sam dzień, czy także godzina? W jakim formacie i w jakiej strefie czasowej?
7. Jak pokazać brak dodatkowej opłaty: słowem „brak” (jak w tabeli briefu), kwotą 0,00 zł czy pominięciem wiersza?
8. Czy paragon pokazuje metodę płatności? Brief podaje ją jako daną wejściową, ale nie wymienia jej w treści paragonu.
9. Czy „ta sama ilość produktów” (P4) oznacza liczbę sztuk każdego produktu, liczbę pozycji czy jedno i drugie? PN2 zakłada jedno i drugie.
10. Czy pokazywać kwotę koszyka w osobnym wierszu? Jest w tabeli przykładów briefu, ale nie ma jej w regułach.
