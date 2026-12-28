# Etap 6: Comprehension Test

- **Cel:** `drafts/cart.md` (wiersze 1–60). `DetailedRange`: N/A, brak planu implementacji.
- **Kontekst:** celowo żaden. Recenzent czytał tylko szkic i swoją personę.
- **Recenzent:** `egm-comprehension`, bez standardu dokumentu
- **Failed Reviewers:** brak

Poniżej wynik recenzenta. Numerację ustaleń poprzedza litera C. Recenzent nie dostał parametru `Mode` i przyjął REVIEW.

## What this proposes (co dokument proponuje)

Dokument opisuje koszyk, który z listy pozycji (produkt i liczba sztuk) wylicza jedną kwotę. Katalog ma pięć produktów o stałych cenach, a kwota to suma iloczynów ceny i liczby sztuk. Kwota nie ma minimum, a koszyk powyżej 10 000,00 zł jest odrzucany; dokładnie 10 000,00 zł jest dozwolone. Kwota nie zależy od kolejności pozycji i nie wymaga zaokrąglania. Otwarte pozostają m.in. liczba sztuk, limity, pusty koszyk, błędne dane, postać odrzucenia i koszyki spoza zakresu kalkulatora.

## How the existing system works, per this document (jak działa istniejący system)

Dokument nie ma planu implementacji ani opisu istniejącego systemu. Jedyna informacja jest w pytaniu 4: istnieje kalkulator, który przyjmuje kwoty od 50,00 zł do 1000,00 zł, a poza zakresem zwraca „Kwota spoza zakresu”. Z nazwy linku (`fee-calculator.md`) domyślam się, że liczy opłatę i że dostaje kwotę koszyka. Dokument nie mówi tego wprost, więc tej części parafrazy nie jestem pewien.

## Ustalenia

Blockerów brak: każdą sekcję da się sparafrazować.

### C1. Major: związek koszyka z kalkulatorem

- **Miejsce:** pytanie 4, „którego kwotę odrzuca kalkulator?”
- **Co niejasne:** kalkulator pojawia się pierwszy raz dopiero tutaj. Brak zdania, co liczy, kto go wywołuje i czy przekazanie mu kwoty należy do tej funkcji.
- **Dwa odczytania:** (a) koszyk tylko zwraca kwotę, a kalkulator to osobny, późniejszy krok; (b) koszyk sam wywołuje kalkulator i musi obsłużyć jego błąd.
- **Pytanie do autora:** czy wywołanie kalkulatora jest w zakresie tej specyfikacji?
- **Pokrycie:** częściowo pytanie 4. Ono pyta o skutek odrzucenia; ustalenie dodaje brak opisu samego połączenia i granicy zakresu.

### C2. Major: „poprawny koszyk” bez definicji

- **Miejsce:** Niezmienniki, „Każdy niezmiennik obowiązuje dla każdego poprawnego koszyka.”
- **Co niejasne:** dokument nie mówi, jakie warunki łącznie czynią koszyk poprawnym. Pytanie 4 używa węższego zwrotu „poprawnym według K3 i K4”.
- **Dwa odczytania:** (a) poprawny to taki, który nie przekracza maksimum, a wtedy KN1 jest prawdziwy z definicji i niczego nie sprawdza; (b) poprawny to taki, który ma dobrze zbudowane pozycje, a wtedy KN1 jest sprzeczny z przykładem 9 (10 001,10 zł).
- **Pytanie do autora:** czy KN1 ma znaczyć „system nigdy nie zwraca kwoty powyżej 10 000,00 zł”?
- **Pokrycie:** pytania 5, 8 i 9 dotyczą pojedynczych przypadków. Żadne nie pyta o samą definicję ani o sens KN1.

### C3. Nit: warunkowość przykładów

- **Miejsce:** Przykłady, „więc zależą od odpowiedzi na pytania 1–3”
- **Co niejasne:** tabela podaje wyniki jako pewne, a wiersze 4, 6, 8 i 9 nie mają przy sobie zastrzeżenia.
- **Dwa odczytania:** (a) to obowiązujące oczekiwania; (b) to wartości robocze, które mogą zniknąć, np. gdy limit sztuk będzie niższy niż 50.
- **Pokrycie:** pytania 1–3. Ustalenie dodaje tylko brak oznaczenia w wierszach.

### C4. Nit: niepełne odsyłacze do pytania 4

- **Miejsce:** przykłady 3 i 7, „ale patrz pytanie 4”
- **Co niejasne:** pytanie 4 wymienia przykłady „3, 4 i 7–8”, ale wiersze 4 i 8 nie mają odsyłacza.
- **Dwa odczytania:** (a) problem dotyczy tylko wierszy 3 i 7; (b) dotyczy wszystkich czterech, a odsyłacze pominięto.
- **Pokrycie:** pytanie 4. Ustalenie dotyczy tylko spójności odsyłaczy.

### C5. Nit: pytanie 11 bez kontekstu

- **Miejsce:** „jedna rzecz, która nie może się zdarzyć”
- **Co niejasne:** czytelnik bez briefu nie wie, czym jest to pole ani gdzie trafi odpowiedź.
- **Dwa odczytania:** (a) brakuje kolejnego niezmiennika; (b) chodzi o opis ryzyka lub awarii, poza regułami.
- **Pokrycie:** pytanie 11. Ustalenie dodaje brak wyjaśnienia celu.

### C6. Nit: pochodzenie przykładów 2–9

- **Miejsce:** „Przykład 1 pochodzi z briefu.” oraz pytanie 12, „pozostałe ręcznie policzone przykłady”
- **Co niejasne:** dokument nie mówi, skąd są przykłady 2–9 ani czy mogą wypełnić puste wiersze briefu.
- **Dwa odczytania:** (a) wyprowadził je autor specyfikacji i czekają na potwierdzenie; (b) są już zatwierdzone, a brakuje dwóch dodatkowych.
- **Pokrycie:** pytanie 12. Ustalenie dodaje pytanie o status przykładów 2–9.

## Sprawdzone przez recenzenta bez uwag

- Arytmetyka wszystkich dziewięciu przykładów zgadza się z cenami z K1 i z K4.
- Lista przykładów spoza zakresu kalkulatora w pytaniu 4 (3, 4, 7, 8) jest poprawna.
- Granica maksimum jest jednoznaczna dzięki K4 i przykładom 8–9.
- „Pozycja koszyka” nie jest zdefiniowana w tekście, ale z K2 i przykładów da się odczytać „produkt i liczba sztuk”; niejasną resztę obejmuje pytanie 6. Link do słownika jest na górze dokumentu; jego treści recenzent nie sprawdzał.

## Podsumowanie

0 Blocker, 2 Major, 4 Nit. Dokument jest w większości samowystarczalny. Przed dalszą pracą najbardziej potrzebuje jednego zdania o roli kalkulatora i definicji poprawnego koszyka.
