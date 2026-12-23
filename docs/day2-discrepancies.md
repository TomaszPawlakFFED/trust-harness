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

## Wynik
| Zestaw | Liczba testów | Zielone | Czerwone |
| --- | --- | --- | --- |
| Agent (`tests/agent`) | 73 | 73 | 0 |
| Moje (`tests/acceptance`) | 40 | 40 | 0 |

## Rozbieżności
| Nr | Przypadek | Agent | Ja | Specyfikacja | Typ | Decyzja |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 49,99 zł i `karta` | jeszcze bez kodu | oczekiwałem `UNKNOWN_PAYMENT_METHOD` | R3, R13 | błąd w moim teście | poprawiony |
| 2 | 49,99 zł i `payLater` | jeszcze bez kodu | oczekiwałem `UNKNOWN_PAYMENT_METHOD` | R13 | błąd w moim teście | poprawiony |
| 3 | Niezmienniki N1–N3 dla każdej kwoty | sprawdza | brak | N1–N3 | brak testu u mnie | dzień 3, fast-check |
| 4 | 49,999 i 1000,001 zł | `INVALID_AMOUNT` | brak | R9 przed R11 | brak testu u mnie | dopisać po dniu 4 |
| 5 | -0,01 zł | `INVALID_AMOUNT` | brak | R9 | brak testu u mnie | dopisać po dniu 4 |
| 6 | Metoda `constructor` | `UNKNOWN_PAYMENT_METHOD` | brak | R10 | brak testu u mnie | dopisać po dniu 4 |
| 7 | Znak kelwina zamiast „K” w `Karta` | `UNKNOWN_PAYMENT_METHOD` | brak | R10, wzorzec w OpenAPI | brak testu u mnie | zostaje u agenta |
| 8 | `100n`, `new Number(100)` jako kwota | `INVALID_AMOUNT` | brak | R9 nie wymienia ich wprost | interpretacja agenta | akceptuję, w JSON nie wystąpią |
| 9 | `Kartaa`, `payLater` | brak dokładnie tych | `UNKNOWN_PAYMENT_METHOD` | R10 | brak testu u agenta | bez zmian, ma podobne |

## Założenia agenta
- (wklej z podsumowania agenta albo wpisz „brak”)

## Wniosek
Przy jednoznacznej specyfikacji agent zbudował kod zgodny ze wszystkimi testami akceptacyjnymi,
a jego testy były szersze od moich. Oba zestawy powstały z tej samej specyfikacji, więc żaden
nie wykryje błędu w niej samej, np. złej stawki. To może zrobić tylko człowiek (bramka 1).