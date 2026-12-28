# Słownik pojęć

Wspólny dla koszyka, kalkulatora i paragonu. Każdy agent używa tych nazw i nie wymyśla nowych.
Definicja mówi, czym coś jest. Reguły i limity są w specyfikacjach.

| Pojęcie | Znaczenie |
| --- | --- |
| **Produkt** | Rzecz z katalogu sklepu. Ma nazwę i cenę w PLN za sztukę. |
| **Pozycja koszyka** | Jeden produkt i liczba jego sztuk. |
| **Koszyk** | Pozycje wybrane przez klienta. Koszyk to lista, a nie kwota. |
| **Kwota koszyka** | Wartość zakupów w PLN przed doliczeniem opłaty. Wynik koszyka i dana wejściowa kalkulatora. |
| **Metoda płatności** | Sposób zapłaty wybrany przez klienta: `Karta`, `Blik`, `Przelew` albo `Gotówka`. |
| **Opłata** | Kwota w PLN doliczana za metodę płatności. Liczy ją tylko kalkulator. Nie mówimy „prowizja”. |
| **Dodatkowa opłata** | Osobna, stała kwota dla metody `Gotówka`. Nie wchodzi w skład opłaty. |
| **Suma** | Kwota do zapłaty: kwota koszyka + opłata, a dla metody `Gotówka` także dodatkowa opłata. |
| **Paragon** | Zestawienie zakupów dla klienta: pozycje koszyka, opłaty i suma. |
| **Grosz** | 0,01 zł, najmniejsza jednostka kwoty. „Pełny grosz” to kwota bez ułamków grosza. |