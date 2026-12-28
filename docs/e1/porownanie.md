# E1: kto znalazł jaką lukę?

Ten sam szkic koszyka (`drafts/cart.md`) sprawdzili osobno agent IREB i złota rybka z EGM. „Ja” to pytania z briefu, a „Słoń” to pytania dopisane przy pisaniu szkicu. Recenzenci widzieli pytania ze szkicu, więc przy nich liczą się tylko luki **nowe**.

| Nr | Luka | Ja | Słoń | IREB | EGM | Moja decyzja |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Koszyk przyjmuje kwoty, które kalkulator odrzuca | – | tak | znana ze szkicu | znana ze szkicu | Koszyk nie ma minimum i ma maksimum 10 000,00 zł. Zakres kalkulatora zmieniamy na 0,01–10 000,00 zł, w osobnym PR przed E2 |
| 2 | Ile sztuk produktu wolno wybrać i jaka liczba sztuk jest błędna | tak | tak | znana ze szkicu | nowe: tekst, `NaN` i nieskończoność | Od 1 do 99 sztuk, tylko liczby całkowite. Wszystko inne to błąd |
| 3 | Ten sam produkt w dwóch pozycjach | tak | tak | znana ze szkicu | znana ze szkicu | Łączymy w jedną pozycję. Limit 99 dotyczy sztuk razem |
| 4 | Pusty koszyk albo brak koszyka | – | pusty | nowe: brak koszyka (`null`, tekst) | znana ze szkicu | Pusty koszyk i brak koszyka to błąd |
| 5 | Zła pozycja: odrzucić cały koszyk czy tylko ją? | – | tak, bez „cały czy tylko pozycja” | nowe | – | Jedna zła pozycja odrzuca cały koszyk |
| 6 | Czy nazwa produktu musi się zgadzać dokładnie | – | – | nowe | nowe | Wielkość liter nie ma znaczenia, jak przy metodach płatności. Poza tym nazwa musi się zgadzać dokładnie |
| 7 | Skąd pochodzi cena: z katalogu czy od klienta | – | – | nowe | nowe | Cena zawsze z katalogu. Cenę podaną przez klienta ignorujemy |
| 8 | Liczenie na groszach: 3 × Kubek daje w programie 73.67999999999999 | – | – | – | nowe | Liczymy na całkowitych groszach, bez zaokrąglania. Wynik w złotych: 3 × Kubek = 73,68 zł, 50 × Naklejka = 55,00 zł |
| 9 | Który błąd zwrócić, gdy jest ich kilka | – | tak | znana ze szkicu | znana ze szkicu | Zwracamy wszystkie błędy, nie tylko pierwszy |
| 10 | Co koszyk zwraca: samą kwotę czy też pozycje dla paragonu | – | – | nowe | nowe | Kwotę koszyka i listę pozycji (produkt, liczba sztuk, wartość), bo potrzebuje jej paragon |
| 11 | Jedna rzecz, która nie może się zdarzyć | puste miejsce w briefie | tak | znana ze szkicu | znana ze szkicu | Jeszcze nie wiem. Wracam do tego w E3, bez reguły w specyfikacji |
| 12 | Co znaczy „poprawny koszyk” | – | – | nowe | nowe | Słoń dopisuje definicję: koszyk, który przechodzi wszystkie reguły |
| 13 | Niezmienniki przepuszczają kod, który zawsze zwraca 0,00 zł | – | – | – | nowe | Słoń dopisuje niezmiennik: dołożenie jednej sztuki podnosi kwotę dokładnie o cenę produktu |
| 14 | Brak zakresu: czego koszyk nie robi | – | – | – | nowe | Poza zakresem: rabaty, stany magazynowe, dostawa, zmiana cen w trakcie zakupów |

## Podsumowanie
| | IREB | EGM |
| --- | --- | --- |
| Nowe luki | 6 | 8 |
| Znalezione tylko przez tego recenzenta | 2 (nr 4 i 5) | 4 (nr 2, 8, 13 i 14) |

Pierwsze uruchomienie agenta IREB, jeszcze bez skilla, znalazło lukę nr 8, a drugie już nie. Jedno uruchomienie nie wystarcza, żeby ocenić agenta.

## Wnioski
- Moja pierwsza decyzja przy nr 8 była zła: zaokrąglanie w górę dałoby 55,01 zł za 50 naklejek zamiast 55,00 zł. Pokazał to przykład z liczbą.
- To jedna próba na jednym szkicu, więc na razie zostają obaj.
