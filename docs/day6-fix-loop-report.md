# Dzień 6: raport z pętli naprawy

Skrypt `scripts/gates/fix-loop.mjs` uruchamia testy, daje agentowi raport i sprawdza poprawkę. Najwyżej 3 próby i 5 minut, potem decyduje człowiek.

## Trzy wyniki
| Demo | Wynik | Próby | Tokeny | Co się stało |
| --- | --- | --- | --- | --- |
| Dobry kod | pass | 0 | 0 | agent nie był potrzebny |
| Złe zaokrąglanie | fail z naprawą | 1 | 122 732 | agent przywrócił zaokrąglanie w górę, kod identyczny z `main` |
| Test sprzeczny ze specyfikacją | escalate | 1 | 76 177 | agent nie ruszył kodu i wskazał, że specyfikacja wymaga 2,88 zł; zgłoszenie: #3 |

Po schowaniu testów kontraktu wynik to „niezweryfikowane” i escalate, a nie pass.

## Ile kontekstu dawać agentowi?
Nie zmierzone. Porównanie wymagało 6 uruchomień agenta, a plan Pro ma limit. Pętla domyślnie daje agentowi skrót błędów i nową rozmowę w każdej próbie.

## Reguła ryzyka
Zmiana w `src/fee-calculator.ts` albo `src/server.ts` wymaga etykiety `bramki-zatwierdzone` od człowieka, nawet gdy testy są zielone.

## Wnioski
- Agent naprawił przyczynę błędu, a nie pojedynczą kwotę. Potwierdziło to porównanie kodu, nie sam zielony wynik.
- Czerwony test nie zawsze oznacza błąd w kodzie. Przy sprzeczności ze specyfikacją agent ma zapytać, a decyduje człowiek.
