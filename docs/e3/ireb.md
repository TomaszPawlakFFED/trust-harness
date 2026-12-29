Użyłem wszystkich trzech szablonów. Tabela zawiera tylko nowe pytania i nie powtarza pytań otwartych 1, 2, 4–8 i 10 ze szkicu, które nadal wymagają odpowiedzi. Wiersz 4 zawęża pytanie 9.

| Nr | Miejsce w specyfikacji | Pytanie | Przykład wejścia | Szablon | Waga |
| --- | --- | --- | --- | --- | --- |
| 1 | P1, P2 | Czy paragon dostaje koszyk i metodę płatności, czy gotowe wyniki koszyka i kalkulatora? | 1 × Plecak, `Karta` albo gotowe kwoty 119,00 zł, 2,38 zł i 121,38 zł | przypadki | ważne |
| 2 | P1, P3, K10 | Co zrobić, gdy klient sam poda w żądaniu kwotę koszyka, opłatę lub sumę: zignorować je czy odrzucić żądanie? | 1 × Plecak, `Karta`, suma od klienta 1,00 zł | przypadki | ważne |
| 3 | P1, P6, K13 | Skąd paragon bierze koszt za sztukę, skoro wynik koszyka (K13) go nie zawiera, a P1 zabrania liczenia od nowa? | 3 × Kubek: K13 daje tylko 3 sztuki i 73,68 zł | spójność | ważne |
| 4 | P4, PN2, K6 | Czy „tyle samo produktów, ile było w koszyku” odnosi się do koszyka przed połączeniem pozycji czy po nim? | 2 × Kubek i 1 × `kubek`: dwa wiersze czy jeden z 3 sztukami | spójność, przypadki | ważne |
| 5 | P2 | Czy przez API zwracamy dane paragonu, czy gotowy dokument do wyświetlenia lub wydruku? | Przykład 2 pobrany przez API | przypadki | ważne |
| 6 | P6–P8, przykłady, R1 | Czy kwoty w odpowiedzi API są liczbami, jak w kalkulatorze, czy tekstem, jak w tabeli przykładów? | `119` czy „119,00 zł” | spójność, przypadki | ważne |
| 7 | P2, P5 | Czy wygenerowany paragon jest zapisywany i można go pobrać ponownie z tą samą datą, czy każde żądanie tworzy nowy? | To samo żądanie dziś i jutro | przypadki | ważne |
| 8 | P5 | Czy datę zawsze ustala system, także wtedy, gdy klient poda własną? | 1 × Plecak, `Karta`, data od klienta 2020-01-01 | przypadki | ważne |
| 9 | P2, R17 | Czy nieczytelne żądanie paragonu obsługujemy tak samo jak w kalkulatorze (R17)? | Puste body albo niepoprawny JSON | przypadki | ważne |
| 10 | PN1, PN3 | Czy zaniżona suma jest tak samo niedopuszczalna jak zawyżona, skoro PN1 zabrania tylko zawyżonej, a PN3 wymaga równości? | Przykład 1 z sumą 204,00 zł zamiast 209,00 zł | spójność | ważne |
| 11 | P6, przykłady, PN2 | Czy liczba sztuk ma być obowiązkową kolumną, skoro przykłady ją pokazują, a P6 jej nie wymienia? | 3 × Kubek | spójność | ważne |
| 12 | P6, K13, słownik | Czy „koszt za sztukę” to „cena”, a „koszt za całość” to „wartość” pozycji, i których nazw używamy? | 2 × Kubek: 24,56 zł i 49,12 zł | synonimy | drobne |
| 13 | P3, P7, słownik | Czy „opłaty” w liczbie mnogiej to zawsze opłata i dodatkowa opłata pokazane osobno, czy można je podać jedną kwotą? | 200,00 zł, `Gotówka`: 4,00 zł i 5,00 zł czy 9,00 zł | synonimy | drobne |
| 14 | Pytania otwarte | Czy pytanie nr 3 usunięto celowo, skoro po nr 2 następuje nr 4? | Nie dotyczy | spójność | drobne |

## Czego nie zweryfikowałem

- **Zgodność z briefem:** nie czytałem `spec/receipt-brief.md`, bo zabraniają tego zasady recenzji. Nie wiem, czy kolumna „Źródło w briefie” jest prawdziwa, czy przykłady 1 i 2 faktycznie stamtąd pochodzą i czy czegoś nie pominięto.
- **API oraz nazwy funkcji i pól:** nie czytałem `spec/openapi.yaml` ani `spec/interface.md`, bo nie było ich w poleceniu. Część odpowiedzi, np. na pytania 1, 5 i 6, może już tam być.
- **Kod, testy i raporty innych recenzentów:** nie czytałem ich zgodnie z zasadami.
- **Koszyk i kalkulator:** posłużyły mi tylko jako kontekst. Nie szukałem w nich osobno błędów.
- **Przykłady:** kwoty w przykładach 1 i 2 oraz powody odrzucenia w przykładach 4–8 sprawdziłem ręcznie z regułami K i R i nie znalazłem błędów. Niczego nie uruchamiałem.
- **Wymogi prawne:** nie sprawdzałem, czy paragon spełnia przepisy, np. podatkowe.
