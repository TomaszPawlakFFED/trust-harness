# Brief: kalkulator opłat za płatność
> To pierwotny brief. Część odpowiedzi zmieniły późniejsze decyzje. Obowiązuje [fee-calculator.md](fee-calculator.md).
## Cel
Sklep dolicza opłatę za metodę płatności. Kalkulator liczy opłatę i sumę do zapłaty.

## Decyzje
1. Metody płatności i stawki: karta 2% (ze wskazówek przewodnika). Inne metody? (np. BLIK, przelew: jaka stawka?) Odpowiedź: BLIK 0%, Przelew 5%, Gotówka stałe 5 zł. 
2. Zaokrąglanie: w górę do pełnego grosza (np. 2,8712 → 2,88). Odpowiedź: Tak
3. Reprezentacja kwot w API: grosze jako liczba całkowita czy złote z dwoma miejscami po przecinku? Odpowiedź: Z dwoma miejscami po przecinku. 
4. Waluta: tylko PLN? Odpowiedź: PL
5. Zakres kwoty koszyka: minimum? maksimum? Co z kwotą 0? Odpowiedź: Minimum: 50zł, Maksimum: 1000zł i a  kwota 0 zł, to powinien być brak możliwości przeprowadzenia transakcji.
6. Czy jest opłata minimalna lub maksymalna? Odpowiedź: Minimum to 2 zł
7. Błędne wejście (ujemna kwota, nieznana metoda, więcej niż 2 miejsca po przecinku): jaki błąd zwracamy? Odpowiedź: Zwracamy ogólny błąd, że liczba nie spełnia warunku dla wszystkich przypadków: ujemna kwota, nieznana metoda, więcej niż 2 miejsca po przecinku.
8. Co zwraca kalkulator: opłatę, sumę (koszyk + opłata), coś jeszcze? Odpowiedź w przypadku gotówki jeszcze informację o tej dodatkowej opłacie.

## Poza zakresem
(np. rabaty, wiele walut, zwroty) 
