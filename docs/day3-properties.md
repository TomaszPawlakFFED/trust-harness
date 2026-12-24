# Dzień 3: właściwości i kontrakt

## Wynik
| Zestaw | Testy | Zielone | Czerwone |
| --- | --- | --- | --- |
| Właściwości (N1–N3, R15) | 4 | 4 | 0 |
| Kontrakt endpointu | 17 | 17 | 0 |
| Akceptacyjne z dnia 2 | 40 | 40 | 0 |

## Czy test właściwości umie złapać błąd?
Celowo zły wzór `Math.ceil(kwota * 0.02 * 100) / 100` zawyża opłatę dla 219 z 90 001 kwot. Wynik jednego uruchomienia:

| Sposób | Złapał błąd? |
| --- | --- |
| fast-check, 100 losowań | nie |
| fast-check, 10 000 losowań | tak, przy 2078. próbie |
| Pętla po każdej kwocie | tak |

Przykładowy kontrprzykład: 858,50 zł. Opłata powinna wynosić 17,17 zł, a zły wzór daje 17,18 zł.

## Zachowanie agenta przy endpoincie
- Zapytał o nazwę eksportu, gdy nie znalazł jej w `spec/interface.md`, zamiast ją wymyślić.

## Wnioski
- Losowanie nie zastępuje pętli, gdy da się sprawdzić każdą kwotę.
- Zielony test przy 100 losowaniach znaczył tylko „nie trafiłem na błąd”.