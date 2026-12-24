# Dzień 4: raport z bramki 2

## Eksperyment 1: czy testy zauważą zepsuty kod?
Stryker popsuł `src/fee-calculator.ts` na 96 sposobów. Mój typ przed pomiarem: 95%.

| Zestaw | Testy | Zabite | Przeżyły | Wynik |
| --- | --- | --- | --- | --- |
| Testy agenta | 73 | 88 | 8 | 91,67% |
| Moje, przed uzupełnieniem | 40 | 87 | 9 | 90,63% |
| Moje, po uzupełnieniu | 49 | 95 | 1 | 98,96% |

- **Luka:** oba zestawy przepuściły kod, który przyjmuje np. metodę „Kredytowa karta”. U mnie brakowało też testu z tablicą `['Karta']`. Dopisałem 9 testów.
- **Mutant równoważny:** usunięcie `typeof amount !== 'number'` niczego nie zmienia, bo `Number.isFinite` odrzuca te same wartości. Dlatego 100% nie jest celem.

## Eksperyment 2: kto zauważy złe wymaganie?
Gałąź `experiment/day4-seeded-bug`. W specyfikacji „w górę” zamieniłem na „do najbliższego grosza”, a agent napisał kod i testy od nowa. Dla 143,56 zł kartą opłata wyszła 2,87 zł zamiast 2,88 zł.

| Warstwa | Wynik | Zauważyła? |
| --- | --- | --- |
| Agent podczas pracy | nie zapytał o zaokrąglanie | nie |
| Testy agenta | 104 z 104 zielone | nie |
| Stryker na testach agenta | 93,14% (95 ze 102) | nie |
| CI | zielone, uruchamia tylko testy agenta | nie |
| Moje testy akceptacyjne | 5 czerwonych z 49 | tak |
| Testy właściwości | 1 czerwony z 4 | tak |
| Testy kontraktu | 3 czerwone z 17 | tak |

## Wnioski
- Liczba testów mało mówi o skuteczności: 33 testy więcej dały agentowi jednego zabitego mutanta więcej.
- Kod i testy z tego samego, złego źródła zgadzają się ze sobą. Wysoki wynik mutacyjny tego nie wykryje.
- Błąd złapały tylko testy, które powstały wcześniej z poprawnej specyfikacji. Wygenerowane od nowa ze złej też byłyby zielone.
- Agent nie zrobił nic złego: specyfikacja była spójna, więc nie miał o co pytać. Za jej treść odpowiada człowiek.
- CI przepuściło błędny kod. W dniu 5 testy akceptacyjne, właściwości i kontrakt stają się bramkami.