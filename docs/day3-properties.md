# Dzień 3: właściwości i kontrakt

## Wynik
| Zestaw | Testy | Zielone | Czerwone |
| --- | --- | --- | --- |
| Właściwości (N1–N3, R15) | 4 | … | … |
| Kontrakt endpointu | 17 | … | … |
| Akceptacyjne z dnia 2 | 40 | … | … |

## Czy test właściwości umie złapać błąd?
Celowo zły wzór `Math.ceil(kwota * 0.02 * 100) / 100` zawyża opłatę dla 219 z 90 001 kwot.

| Sposób | Złapał błąd w 5 uruchomieniach |
| --- | --- |
| fast-check, 100 losowań | … / 5 |
| fast-check, 10 000 losowań | … / 5 |
| Pętla po każdej kwocie | … / 5 |

Przykładowy kontrprzykład: …

## Założenia agenta przy endpoincie
- …

## Wniosek
- Losowanie nie zastępuje pętli, gdy da się sprawdzić każdą kwotę.
- …