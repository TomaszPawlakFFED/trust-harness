# Specyfikacja: koszyk

Źródło: [cart-brief.md](../spec/cart-brief.md). Pojęcia: [glossary.md](../spec/glossary.md).

## Reguły

| Nr | Reguła |
| --- | --- |
| **K1** | Katalog zawiera pięć produktów. Ceny za sztukę: Plecak 119,00 zł, Lampka 81,00 zł, Kubek 24,56 zł, Notes 12,50 zł, Naklejka 1,10 zł. |
| **K2** | Kwota koszyka to suma po wszystkich pozycjach koszyka: cena produktu × liczba sztuk. |
| **K3** | Kwota koszyka nie ma minimum. |
| **K4** | Kwota koszyka wynosi najwyżej 10 000,00 zł. Koszyk, który przekracza to maksimum, jest odrzucany. |

## Przykłady

Przykład 1 pochodzi z briefu. Przykłady 4 i 6–9 mają pozycje z więcej niż jedną sztuką,
więc zależą od odpowiedzi na pytania 1–3.

| Nr | Koszyk | Kwota koszyka albo odrzucenie | Reguły | Wyjaśnienie |
| --- | --- | --- | --- | --- |
| 1 | 1 × Plecak, 1 × Kubek | 143,56 zł | K1, K2 | 119,00 + 24,56 |
| 2 | 1 × Plecak, 1 × Lampka | 200,00 zł | K1, K2 | 119,00 + 81,00 |
| 3 | 1 × Naklejka | 1,10 zł | K1, K2, K3 | Niska kwota koszyka jest poprawna, ale patrz pytanie 4 |
| 4 | 3 × Naklejka | 3,30 zł | K1, K2, K3 | 3 × 1,10 |
| 5 | Po 1 sztuce każdego z pięciu produktów | 238,16 zł | K1, K2 | 119,00 + 81,00 + 24,56 + 12,50 + 1,10 |
| 6 | 5 × Plecak, 5 × Lampka | 1000,00 zł | K1, K2 | 595,00 + 405,00 |
| 7 | 5 × Plecak, 5 × Lampka, 1 × Naklejka | 1001,10 zł | K1, K2, K4 | Poniżej maksimum z K4, ale patrz pytanie 4 |
| 8 | 50 × Plecak, 50 × Lampka | 10 000,00 zł | K1, K2, K4 | Brzegowy: dokładnie maksimum |
| 9 | 50 × Plecak, 50 × Lampka, 1 × Naklejka | odrzucenie | K1, K2, K4 | 10 001,10 zł przekracza maksimum |

## Niezmienniki

Każdy niezmiennik obowiązuje dla każdego poprawnego koszyka.

* **KN1. Maksimum.** Kwota koszyka nie przekracza 10 000,00 zł. (K4)
* **KN2. Kolejność.** Zmiana kolejności pozycji koszyka nie zmienia kwoty koszyka. (K2)
* **KN3. Pełny grosz.** Kwota koszyka jest dokładnie pełnym groszem, bez zaokrąglania. (K1, K2)

## Pytania otwarte

### Z briefu

1. Czy można wybrać ten sam produkt kilka razy?
2. Czy jest jakaś maksymalna ilość produktów?
3. Czy jest jakiś limit produktów?

### Dopisane przy tworzeniu specyfikacji

4. Co ma się stać z koszykiem poprawnym według K3 i K4, którego kwotę odrzuca kalkulator?
   Kalkulator przyjmuje od 50,00 zł do 1000,00 zł (R2 w [fee-calculator.md](../spec/fee-calculator.md)),
   a poza tym zakresem zwraca „Kwota spoza zakresu” (R11). Dotyczy to przykładów 3, 4 i 7–8.
5. Czy pusty koszyk jest poprawny i ma kwotę 0,00 zł, czy jest odrzucany?
6. Czego dotyczy pytanie 1: kilku sztuk w jednej pozycji koszyka czy kilku pozycji z tym samym produktem?
   Jeśli kilku pozycji: łączyć je, zostawić osobno czy odrzucić koszyk?
7. Czym różnią się pytania 2 i 3? Limit może dotyczyć sztuk jednego produktu, wszystkich sztuk w koszyku albo liczby pozycji.
8. Co zrobić z liczbą sztuk równą 0, ujemną, ułamkową albo niepodaną?
9. Co zrobić z produktem spoza katalogu?
10. Co zwraca odrzucony koszyk: jaki komunikat lub kod? Który z nich, gdy powodów jest kilka?
11. Jaka jest „jedna rzecz, która nie może się zdarzyć”? W briefie to miejsce jest puste („…”).
12. Jakie są pozostałe ręcznie policzone przykłady? W briefie dwa wiersze tabeli są puste („…”).
