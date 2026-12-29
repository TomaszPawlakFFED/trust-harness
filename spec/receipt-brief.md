# Brief: paragon

## Cel
Klient podaje koszyk i metodę płatności, a dostaje paragon: co kupił, jakie są opłaty i ile płaci razem.

## Co już wiemy
1. Paragon niczego nie liczy od nowa. Kwotę koszyka bierze z koszyka, a opłaty i sumę z kalkulatora.
2. Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.

## Moje reguły
1. Paragon nie może pokazywać żadnych dodatkowych opłat
2. Paragon musi pokazywać tą samą ilość produktów z której policzono opłatę, czyli defakto tyle samo co było w koszyku
3. Paragon pokazuje też datę wygenerowania paragonu
4. Paragon pokazauje liste produktów plus i w następnych kolumnach koszt od sztuki i za całość
5. Paragon pokazuje do sumy tych produktów jakie są opłaty
6. Paragon poakzuje łączny koszt. 

## Moje przykłady
| Koszyk | Metoda płatności | Kwota koszyka | Opłata | Dodatkowa opłata | Suma |
| --- | --- | --- | --- | --- | --- |
| 1 × Plecak, 1 × Lampka | Gotówka | 200,00 zł | 4,00 zł | 5,00 zł | 209,00 zł |
| 1 × Plecak, 1 × Kubek | Karta | 143,56 zł | 2,88 zł | brak | 146,44 zł |

## Jedna rzecz, która nie może się zdarzyć
1. Suma na paragonie nie może być większą od sumy koszyka + opłat w kalkulatorze

## Moje pytania (co najmniej 2)
1. Nie pamiętam czy zgadzamy się przyjmować zarówno "kubek" z małej jak i "Kubek" z dużej i jak mamy to traktować jako oddzielne pozycje?
2. Czy paragon ma jakiś limit pozycji, ale wydaje mi się, że nie powinień, albo powienien miec te same ograniczenia co koszyk

## Poza zakresem
Wydruk, wysyłka e-mailem, podatek VAT, numer paragonu, zwroty.
