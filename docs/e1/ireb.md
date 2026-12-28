Wszystkie trzy szablony były dostępne i użyłem każdego z nich. Dopisek „otwarte: n” oznacza, że szkic już zadaje to pytanie pod numerem n. Pozostałe pytania są nowe.

| Nr | Miejsce w specyfikacji | Pytanie | Przykład wejścia | Szablon | Waga |
| --- | --- | --- | --- | --- | --- |
| 1 | K3, K4 a R2, R11 kalkulatora | Co ma się stać z koszykiem poprawnym według K3 i K4, którego kwotę kalkulator odrzuca? (otwarte: 4) | 1 × Naklejka (1,10 zł); 5 × Plecak, 5 × Lampka, 1 × Naklejka (1001,10 zł) | spojnosc | ważne |
| 2 | Słownik „Pozycja koszyka”, przykłady 4 i 6–9 | Czy jedna pozycja koszyka może mieć więcej niż jedną sztukę? Słownik mówi o „liczbie sztuk”, a szkic zostawia to otwarte. (otwarte: 1, 6) | 3 × Naklejka | spojnosc | ważne |
| 3 | K2, słownik „Pozycja koszyka” | Czy ten sam produkt w dwóch pozycjach należy połączyć, liczyć osobno czy odrzucić koszyk? (otwarte: 6) | 1 × Kubek, 1 × Kubek | przypadki | ważne |
| 4 | Pytania 2 i 3, K4 | Czy poza maksimum kwoty jest osobny limit, a jeśli tak, to czego dotyczy: sztuk jednego produktu, wszystkich sztuk czy pozycji? (otwarte: 2, 3, 7) | 9000 × Naklejka (9900,00 zł) | przypadki | ważne |
| 5 | K3 | Czy pusty koszyk ma kwotę 0,00 zł, czy jest odrzucany? (otwarte: 5) | Koszyk bez pozycji | przypadki | ważne |
| 6 | K2 | Które liczby sztuk są niepoprawne i czy odrzucają cały koszyk, czy tylko pozycję? (otwarte: 8) | 0, -1, 1,5 albo brak liczby sztuk przy Kubku | przypadki | ważne |
| 7 | K1 | Czy produkt spoza katalogu odrzuca cały koszyk, czy tylko swoją pozycję? (otwarte: 9) | 1 × Plecak, 1 × Długopis | przypadki | ważne |
| 8 | K1, słownik „Produkt” | Po czym rozpoznaje się produkt i czy nazwa musi się zgadzać dokładnie, łącznie z wielkością liter? | 1 × `plecak`; 1 × `" Plecak "` | przypadki | ważne |
| 9 | K1, K2 | Czy cena zawsze pochodzi z katalogu, a jeśli wejście też podaje cenę, to co z nią zrobić? | Plecak z podaną ceną 1,00 zł | przypadki | ważne |
| 10 | K4, przykład 9 | Jaki komunikat lub kod zwraca odrzucony koszyk i który ma pierwszeństwo, gdy powodów jest kilka? (otwarte: 10) | 100 × Plecak, 1 × Długopis | przypadki | ważne |
| 11 | Cały szkic, R1 i R14 kalkulatora | W jakiej postaci koszyk przyjmuje pozycje i zwraca kwotę: funkcja, endpoint czy oba, i jakie są nazwy pól? | 1 × Plecak, 1 × Kubek | spojnosc | ważne |
| 12 | Brak reguły | Co zrobić, gdy koszyka w ogóle nie podano albo nie jest listą? | `null`; tekst `"Plecak"` | przypadki | ważne |
| 13 | Pytania 11 i 12 | Co miało się znaleźć w pustych miejscach briefu: „jedna rzecz, która nie może się zdarzyć” i dwa brakujące przykłady? (otwarte: 11, 12) | Brak, treść jest nieznana | spojnosc | ważne |
| 14 | KN1–KN3, pytanie 4 | Czy „poprawny koszyk” to koszyk zgodny tylko z K1–K4, czy także taki, którego kwotę przyjmie kalkulator? | 1 × Naklejka | synonimy | ważne |
| 15 | Pytania 2 i 3, słownik „Produkt” | Czy „ilość produktów” i „limit produktów” to liczba sztuk, liczba pozycji czy liczba różnych produktów? | 2 × Plecak, 1 × Kubek | synonimy | drobne |

**Czego nie zweryfikowałem**

- **Zgodność z briefem:** nie czytałem `spec/cart-brief.md`, bo zasady tego zabraniają. Nie wiem więc, czy ceny, maksimum 10 000,00 zł, pytania 1–3 i opis pustych miejsc wiernie oddają brief.
- **Kontrakt i interfejs:** nie czytałem `spec/openapi.yaml` ani `spec/interface.md`, bo nie było ich w poleceniu. Odpowiedź na pytanie 11 może już tam być.
- **Kod, testy i inne recenzje:** nie zaglądałem do nich zgodnie z zasadami.
- **Paragon:** nie sprawdziłem, czy wynik koszyka mu wystarczy, bo nie dostałem jego specyfikacji.
- **Kalkulator:** użyłem jego specyfikacji tylko jako kontekstu i nie oceniałem jej osobno.
- **Rachunki:** kwoty w przykładach 1–9 przeliczyłem w pamięci, bez uruchamiania kodu, i się zgadzają. Wyniki przykładów 4 i 6–9 zależą jednak od odpowiedzi na pytania 2 i 4 z tabeli.
