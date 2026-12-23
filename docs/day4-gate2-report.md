# Dzień 4: raport z bramki 2

## Eksperyment 1: czy testy zauważą zepsuty kod?
| Zestaw | Testy | Mutanty | Zabite | Przeżyły | Wynik |
| --- | --- | --- | --- | --- | --- |
| Testy agenta | 73 | 96 | … | … | …% |
| Moje, przed uzupełnieniem | … | 96 | … | … | …% |
| Moje, po uzupełnieniu | … | 96 | … | … | …% |

Mutant równoważny: `typeof amount !== 'number'`, bo `Number.isFinite` odrzuca te same wartości.
Znaleziona luka: …

## Eksperyment 2: kto zauważy złe wymaganie?
Zmiana w specyfikacji: „w górę” → „do najbliższego grosza”. Kod i testy agenta wygenerowane od nowa.

| Warstwa | Wynik | Zauważyła? |
| --- | --- | --- |
| Agent podczas pracy | … | … |
| Testy agenta | … | … |
| Stryker na testach agenta | …% | … |
| Moje testy akceptacyjne | … czerwonych | … |
| Testy właściwości | … czerwonych | … |
| Testy kontraktu | … czerwonych | … |
| CI | … | … |

## Wniosek
- …