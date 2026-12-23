# Dzień 2: testy agenta a moje testy akceptacyjne

## Ścieżki bez przykładu (z diagramu)
| Nr | Ścieżka | Reguła | Wejście do testu (kwota, metoda) | Oczekiwany wynik według specyfikacji | Co robię |
| --- | --- | --- | --- | --- | --- |
| 1 | Brak kwoty | R12 | `undefined`, `null` i `''`, każde z `Karta` | `EMPTY_AMOUNT`, „Pusta kwota” | test (3 wiersze) |
| 2 | Kwota nie jest liczbą | R9 | `'143.56'`, `'   '`, `NaN` i `Infinity`, każde z `Karta` | `INVALID_AMOUNT`, „Liczba nie spełnia warunku” | test (4 wiersze) |
| 3 | Kwota powyżej 1000 zł | R11 | `1000.01`, `Karta` | `AMOUNT_OUT_OF_RANGE`, „Kwota spoza zakresu” | test |
| 4 | Brak metody płatności | R10 | `143.56`, `undefined` | `UNKNOWN_PAYMENT_METHOD`, „Nieznana metoda płatności” | test |
| 5 | Nieczytelne żądanie | R17 | nie dotyczy funkcji | `MALFORMED_REQUEST`, „Niepoprawne żądanie” | dzień 3 (endpoint) |

## Dodatkowe przypadki ode mnie
| Nr | Ścieżka | Reguła | Wejście do testu (kwota, metoda) | Oczekiwany wynik według specyfikacji | Co robię |
| --- | --- | --- | --- | --- | --- |
| 1 | Tuż pod dolną granicą | R11 | `49.99`, `Karta` | `AMOUNT_OUT_OF_RANGE`, „Kwota spoza zakresu” | test |