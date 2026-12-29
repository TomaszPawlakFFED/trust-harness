# E3: kto znalazł jaką lukę?

Ten sam szkic paragonu (`drafts/receipt.md`) sprawdzili osobno agent IREB i złota rybka z EGM. „Ja” to brief, a „Słoń” to pytania dopisane przy pisaniu szkicu. Recenzenci widzieli pytania ze szkicu, więc przy nich liczą się tylko luki **nowe**.

W kolumnie „Moja decyzja”:
- wiersze 1–6 to decyzje autora z 2026-12-29,
- wiersze 7–22 to propozycje Claude'a, pokazane autorowi. Autor zatwierdza je podpisem, czyli przeniesieniem specyfikacji do `spec/`.

| Nr | Luka | Ja | Słoń | IREB | EGM | Moja decyzja |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Zakaz dotyczy tylko sumy za dużej, a za mała przechodzi | tylko za duża | tylko za duża | nowe | nowe | Suma na paragonie jest dokładnie równa sumie z kalkulatora, co do grosza. Za duża i za mała to błąd. PN1 ma mówić o równości, np. 204,00 zł zamiast 209,00 zł to błąd |
| 2 | Skąd paragon bierze cenę za sztukę | – | – | nowe | nowe | Z katalogu (K1). `spec/cart.md` się nie zmienia. To jedyna dana paragonu spoza wyniku koszyka i kalkulatora, oprócz nazwy metody płatności i daty |
| 3 | Zły koszyk i nieznana metoda płatności naraz | – | tak | znana ze szkicu | nowe: bez kwoty kalkulator zgłosi pustą kwotę, a nie złą metodę | Zwracamy tylko błędy koszyka. Metodę sprawdzamy dopiero przy poprawnym koszyku. Przykład: 1 × Rower, metoda `Czek`: tylko błąd K9 |
| 4 | Data: sam dzień czy z godziną, kto ją ustala | – | dzień czy godzina | nowe: data podana przez klienta | nowe: źródło czasu, brak przykładu | Dzień i godzina wygenerowania, ustalane przez serwer. Datę podaną przez klienta ignorujemy |
| 5 | Jak pokazać brak dodatkowej opłaty | słowo „brak” w tabeli | tak | znana ze szkicu | znana ze szkicu | Nie pokazujemy tej linii, tak jak kalkulator pomija pole. Występuje tylko dla metody `Gotówka` |
| 6 | Czy paragon pokazuje metodę płatności | – | tak | znana ze szkicu | znana ze szkicu | Tak, nazwą ze słownika: `karta` od klienta to na paragonie `Karta` |
| 7 | `kubek` i `Kubek` to jedna czy dwie pozycje | tak | tak | – | nowe: odpowiedź jest w `cart.md` | Jedna pozycja z nazwą z katalogu (K6, K9, K16) |
| 8 | Czy paragon ma własny limit | tak | tak | – | nowe: odpowiedź jest w `cart.md` | Nie. Obowiązują limity koszyka (K4, K5) |
| 9 | „Tyle samo produktów, ile było w koszyku”: przed połączeniem pozycji czy po nim | – | częściowo | nowe | nowe | Po połączeniu, według wyniku koszyka (K6, K13). Zgadzają się produkty, liczby sztuk i kolejność (K15) |
| 10 | Co jest w wierszu paragonu i jak to nazywamy | – | – | nowe | nowe | Produkt, liczba sztuk, cena za sztukę i wartość pozycji. Nazwy „koszt” nie używamy |
| 11 | Co dostaje API i co oddaje | – | – | nowe | nowe | Dostaje koszyk i metodę płatności, oddaje dane paragonu, a nie gotowy wydruk. Paragonu nie zapisujemy, każde żądanie tworzy nowy |
| 12 | Kwoty podane przez klienta | – | – | nowe | – | Ignorujemy je, tak jak cenę w K10. Nie są błędem. Przykład: 1 × Plecak, `Karta`, suma od klienta 1,00 zł: suma na paragonie to 121,38 zł |
| 13 | Kwoty w API: liczby czy tekst | – | – | nowe | – | Liczby w złotych, tak jak w kalkulatorze (R1), np. `143.56` |
| 14 | Nieczytelne żądanie | – | – | nowe | nowe | Te same przypadki i ten sam status 400, kod i komunikat co w R17 |
| 15 | Treść odrzucenia | – | tak | znana ze szkicu | nowe: brak reguły i jednego kształtu odpowiedzi | Osobna reguła: przy błędzie koszyka albo kalkulatora paragon nie powstaje. Kody i komunikaty przekazujemy bez zmian, zawsze jako listę błędów. Błąd kalkulatora i błąd z wiersza 14 to lista z jednym błędem. Status 400 |
| 16 | W przykładach jest zawsze 1 sztuka, więc zamiana ceny za sztukę z wartością przeszłaby testy | – | – | – | nowe | Dodać 2 przykłady: 2 × Kubek, 1 × Notes, `Blik`: kwota koszyka 61,62 zł, opłata 2,00 zł, suma 63,62 zł. 2 × `kubek`, 1 × `Kubek`, `Przelew`: jedna pozycja Kubek, 3, 24,56 zł, 73,68 zł, opłata 3,69 zł, suma 77,37 zł |
| 17 | Niezmienniki nie pilnują kwot pozycji | – | – | – | nowe | Dopisać do PN3: wartość pozycji jest równa wartości z wyniku koszyka, a cena za sztukę × liczba sztuk = wartość pozycji |
| 18 | Brak zakresu | tak | pominął | – | nowe | Przepisać „Poza zakresem” z briefu i dodać: zapisywanie paragonów. To nie jest paragon fiskalny |
| 19 | Czy pokazywać kwotę koszyka | w przykładach | tak | znana ze szkicu | znana ze szkicu | Tak |
| 20 | Opłata i dodatkowa opłata osobno czy razem | w przykładach | – | nowe | nowe | Zawsze osobno, np. 4,00 zł i 5,00 zł, a nie 9,00 zł |
| 21 | Zapis daty w API | – | częściowo | – | częściowo | Data i godzina w UTC według ISO 8601, np. `2026-12-29T13:05:00.000Z`. Stronę z polskim czasem robimy w E5 |
| 22 | Uwagi redakcyjne i formalne | – | – | – | nowe | Słoń poprawia uwagi N2, N3, N5, N6 i N7 z raportu zbiorczego. Sekcji o alternatywach i ryzykach (M10) nie dodajemy, tak jak w `cart.md` |

Pytanie 3 ze szkicu nie zginęło. Autor zamknął je przed recenzją: paragon nie pokazuje opłat, których nie zwrócił kalkulator (P3).

## Podsumowanie

| | IREB | EGM |
| --- | --- | --- |
| Najważniejsze wspólne odkrycia | wiersze 1, 2, 9 i 11 | wiersze 1, 2, 9 i 11 |
| Znalezione tylko przez tego recenzenta | 2 (wiersze 12 i 13) | 8 (wiersze 3, 7, 8, 15, 16, 17, 18 i 22) |

Podział zrobił Claude na podstawie obu raportów. Częściowe trafienia można policzyć inaczej, więc liczby są przybliżone.

## Wnioski

- Obaj znaleźli najważniejsze luki. EGM znalazł więcej, ale w wierszu 18 zgłosił brak tylko dlatego, że nie widział briefu.
- Najcenniejsza uwaga EGM to wiersz 16: poprawny przykład może niczego nie sprawdzać.
- IREB lepiej pytał o dane od klienta.
- To druga próba. Decyzja, czy zostają obaj, zapadnie w E6.
