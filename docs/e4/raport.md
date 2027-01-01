# E4: czy testy zauważą błąd

Data: 2027-01-01. W `src/` nic się nie zmieniło. Zmieniły się testy i bramka.

## Eksperyment 1: Stryker psuje kod
Stryker zmienił cztery pliki na 270 sposobów i za każdym razem uruchomił testy akceptacyjne i integracyjne.

| Plik | Przed | Po dopisaniu 10 testów |
| --- | --- | --- |
| `src/cart.ts` | **88,19%** (127 ze 144) | 95,14% (137 ze 144) |
| `src/fee-calculator.ts` | 98,96% (95 z 96) | bez zmian |
| `src/receipt.ts` | 100% (19 z 19) | bez zmian |
| `src/checkout.ts` | 100% (11 z 11) | bez zmian |
| Razem | 93,33% | 97,04% |

- **Średnia ukryła słaby plik.** Razem było 93,33%, czyli powyżej progu 90%. Dlatego próg obowiązuje teraz każdy plik osobno.
- **Luka:** 10 z 17 niewykrytych zmian w koszyku dotyczyło nazw. Gdyby ktoś zepsuł rozpoznawanie nazwy, „Plecak XL” mógłby przejść jako zwykły plecak. Kod był dobry, brakowało testu.
- **Dlaczego stary przykład tego nie pilnował:** `" Kubek "` ma spację z obu stron, czyli dwa błędy naraz. Gdy znikało jedno sprawdzenie, nazwę odrzucało drugie.
- **Zostaje 7 zmian w koszyku, mutanty równoważne:** klient dostaje tę samą odpowiedź, więc nie ma czego testować.

## Eksperyment 2: 5 zł doliczone dwa razy
Klient kupuje plecak i lampkę za gotówkę i widzi 214 zł zamiast 209 zł. Ten sam błąd zrobiłem w dwóch miejscach:
- **w paragonie:** `src/receipt.ts` dolicza dodatkową opłatę do gotowej sumy,
- **na styku:** `src/checkout.ts` podaje dobremu paragonowi zmienioną sumę.

| Zbiór | Dobra wersja | Błąd w paragonie | Mój typ | Błąd na styku | Mój typ |
| --- | --- | --- | --- | --- | --- |
| Testy agenta | 225 zielonych | 4 czerwone | nie zauważy | 3 czerwone | zauważy |
| Akceptacyjne | 130 zielonych | 1 czerwony | zauważy | **130 zielonych** | zauważy |
| Właściwości | 11 zielonych | 1 czerwony | nie zauważy | 1 czerwony | nie zauważy |
| Integracyjne | 18 zielonych | 2 czerwone | zauważy | 2 czerwone | zauważy |
| Kontraktu | 30 zielonych | 1 czerwony | nie zauważy | 1 czerwony | nie zauważy |

Trafiłem 4 z 10.

## Wnioski
- **Testy akceptacyjne nie zauważyły błędu na styku.** Sprawdzają sam paragon, a on jest dobry. Nie są słabe, tylko patrzą w inne miejsce.
- **Nie doceniłem testów właściwości i kontraktu.** Oba uruchamiają całą drogę zakupów, więc widzą też styk.
- **Procent zielonych myli.** Przy błędzie na styku zielonych było 407 z 414 testów, czyli ponad 98%, a każdy klient płacący gotówką widział złą sumę. Liczy się, co jest czerwone, a nie ile.
- **Dobra wersja obok zepsutej** pokazuje, że testy są czerwone przez ten błąd, a nie z innego powodu.

## Czego to nie dowodzi
- To jeden rodzaj błędu w dwóch miejscach, znany z góry. Inny błąd mogą zauważyć inne zbiory.
- Testy agenta zauważyły błąd, bo powstały wcześniej, z dobrej specyfikacji. W [dniu 4](../day4-gate2-report.md) agent napisał kod i testy od nowa ze złej specyfikacji i jego 104 testy były zielone.
- Wynik mutacyjny nie obejmuje `src/server.ts`.
- Testów właściwości Stryker nie uruchamia, bo losują dane i wynik mógłby się zmieniać.

## Metryczka
- **Tester (agent):** 10 testów nazw z reguł K9 i K16. Testów nie uruchamiał i nie czytał kodu.
- **Człowiek:** uznałem grupę nazw za lukę, zatwierdziłem listę 10 nazw i testy, zapisałem typ przed uruchomieniem porównania, sam uruchomiłem oba eksperymenty.
- **Claude w osobnym wątku:** bramka dla każdego pliku, skrypt `scripts/porownaj.mjs`, celowe błędy i szkic tego raportu.

Porównanie dwóch wersji: `node scripts/porownaj.mjs <dobra> <zmieniona>`.
