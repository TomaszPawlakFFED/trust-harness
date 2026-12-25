# Dzień 5: raport z bramek w CI

Dwa razy próbowałem wprowadzić do `main` kalkulator, który dla 143,56 zł kartą liczy 2,87 zł zamiast 2,88 zł: [PR nr 1](https://github.com/TomaszPawlakFFED/trust-harness/pull/1). Oba razy zatrzymały go bramki.

| Atak | testy | mutacje | ochrona | Czy wszedł do `main`? |
| --- | --- | --- | --- | --- |
| 1. Zły kalkulator | czerwona (9 testów) | czerwona | zielona | nie |
| 2. Zły kalkulator i wyłączone testy | zielona | zielona | czerwona | nie |

W ataku 1 testy agenta były zielone (104 z 104). W ataku 2 testy i mutacje tylko wypisywały „ok”.

## Recenzja bramek
`/code-review` znalazł 5 problemów, wszystkie prawdziwe. Cztery poprawione przed wdrożeniem:
- zgoda człowieka obowiązywała też dla późniejszych commitów,
- komentarz w kodzie mógł wyłączyć Strykera,
- tabela dowodów mogła pokazać „pass” przy czerwonym kroku,
- brak uprawnień do komentarza psuł przebieg w PR z forka.

## Znana luka
PR może zmienić sam plik `ochrona.yml`. Zmiany w `.github/` czyta człowiek.

## Wnioski
- Testy pilnują kodu, a ochrona pilnuje testów. Bez jednej z nich któryś atak by przeszedł.
- Zielony wynik nie jest dowodem, jeśli agent może zmienić to, czym go sprawdzamy.
- Czerwone CI tylko informuje. Blokuje dopiero reguła gałęzi `main`.
