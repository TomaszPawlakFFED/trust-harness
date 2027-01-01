# Trust Harness

**Pytanie:** agent AI pisze kod i sam pisze do niego testy. Skąd wiadomo, że można mu zaufać?

To projekt do nauki QA. Agent (Claude Code) zbudował mały kalkulator opłat za płatność, a ja zbudowałem wokół niego zabezpieczenia i sprawdziłem, co wyłapują. Specyfikację zatwierdza człowiek, a część testów i dokumentów też powstała z pomocą AI.

## Najważniejszy wynik

W specyfikacji celowo zamieniłem „zaokrąglaj w górę” na „do najbliższego grosza”, a agent napisał kod i testy od nowa. Błąd o jeden grosz zauważyły tylko testy powstałe wcześniej z poprawnej specyfikacji:

| Zabezpieczenie | Wynik | Zauważyło błąd? |
| --- | --- | --- |
| Testy agenta | 104 z 104 zielone | nie |
| Testy mutacyjne na testach agenta | 93,14% | nie |
| Testy akceptacyjne | 5 czerwonych z 49 | tak |
| Testy właściwości | 1 czerwony z 4 | tak |
| Testy kontraktu | 3 czerwone z 17 | tak |

**Wniosek:** kod i testy z tego samego złego źródła zgadzają się ze sobą. Szczegóły: [dzień 4](docs/day4-gate2-report.md).

## Cały proces

Od pomysłu do scalonego kodu. Pierwszy rząd to kroki, w których decyduje człowiek. Kliknij rysunek, żeby go powiększyć.

[![Proces w 11 krokach: brief, specyfikacja, recenzja, decyzje człowieka, niezależne testy, zgoda na testy, kod agenta, pętla naprawy, bramki w PR, przegląd PR, main. Czerwona bramka wraca do agenta, eskalacja do człowieka.](docs/diagrams/how-we-work.svg)](docs/diagrams/how-we-work.svg)

Gdy PR zmienia kod opłat, specyfikację, niezależne testy albo bramki, `ochrona` jest czerwona, dopóki człowiek nie przejrzy zmiany i nie doda etykiety `bramki-zatwierdzone`.

Wersja interaktywna: [docs/diagrams/how-we-work.html](docs/diagrams/how-we-work.html) (pobierz plik i otwórz w przeglądarce).
Nowa wersja procesu, z osobnymi agentami od wymagań, testów i kodu: [docs/diagrams/how-we-work-v2.html](docs/diagrams/how-we-work-v2.html) (w budowie, lekcje E1–E6).
Diagram samych reguł kalkulatora: [docs/fee-scenarios.md](docs/fee-scenarios.md).

## Jak to działa

1. **[Specyfikacja](spec/fee-calculator.md)** jest źródłem prawdy. Agent nie może jej zmieniać.
2. **Agent** pisze kod i własne testy. Plików niezależnych testów (akceptacyjnych, właściwości, integracyjnych i kontraktu) nie może czytać ani zmieniać, ale w pętli naprawy dostaje skrót błędów: nazwę testu, wartość oczekiwaną i otrzymaną.
3. **Bramki w CI** uruchamiają pięć zestawów testów: agenta, akceptacyjne, właściwości, integracyjne i kontraktu. Wymagają też wyniku mutacyjnego co najmniej 90%, osobno dla kalkulatora, koszyka, paragonu i kodu, który je łączy. `src/server.ts` nie jest mierzony. Bramka `ewaluacja`, która czytała zapisany wynik ewaluacji modelu, jest od 28.12.2026 wyłączona: żaden model nie liczy tu teraz opłat. Wróci razem z agentem, który liczy.
4. **Ochrona:** zmiana niezależnych testów, specyfikacji, bramek albo kodu liczącego pieniądze wymaga zgody człowieka.
5. **Pętla naprawy** daje agentowi najwyżej 3 próby i 5 minut. Potem decyduje człowiek.

## Co zmierzyłem

| Eksperyment | Wynik | Raport |
| --- | --- | --- |
| Testy mutacyjne, testy akceptacyjne | 90,63%, po dopisaniu 9 testów 98,96% | [dzień 4](docs/day4-gate2-report.md) |
| Dwie próby wprowadzenia złego kalkulatora do `main` | obie zatrzymane, każda przez inną bramkę | [dzień 5](docs/day5-gates-report.md) |
| Agent naprawia złe zaokrąglanie | 1 próba, kod identyczny z poprawnym | [dzień 6](docs/day6-fix-loop-report.md) |
| Agent dostaje test sprzeczny ze specyfikacją | nie zmienił kodu, poprosił o decyzję | [dzień 6](docs/day6-fix-loop-report.md) |
| Model liczy opłaty z samych reguł, bez kalkulatora | 15 z 15 dobrych odpowiedzi | [dzień 7](docs/day7-eval-results.md) |
| Większa ewaluacja: 20 zadań po 3 razy, w tym graniczne kwoty i błędne dane | 58 z 60 dobrych odpowiedzi, dwa razy złe zaokrąglenie | [tydzień 2](docs/week2-eval-results.md) |
| Testy mutacyjne koszyka | 88,19%, po dopisaniu 10 testów 95,14% | [E4](docs/e4/raport.md) |
| Dodatkowa opłata 5 zł doliczona dwa razy na styku części | testy akceptacyjne nie zauważyły, pozostałe 4 zbiory tak | [E4](docs/e4/raport.md) |
| Zły wynik ewaluacji wysłany do PR | zatrzymany przez bramkę `ewaluacja` | [tydzień 3](docs/week3-eval-gate.md) |

## Czego te wyniki nie dowodzą

- **Mała próba.** Ewaluacja z tygodnia 2 to 20 zadań po 3 uruchomienia na jednym modelu, a dema z dnia 6 to pojedyncze przebiegi. To obserwacje, a nie statystyka.
- **Wynik ewaluacji dotyczy starych reguł.** Po zmianie zakresu kwot 28.12.2026 nikt jej nie powtórzył. Bramka i tak ufała zapisanemu plikowi i nie wiedziała, czy model naprawdę był pytany.
- **Nie sprawdziłem, ile kontekstu najlepiej dawać agentowi.** Porównanie planowane w dniu 6 pominąłem, żeby nie zużywać limitu planu.
- **Znana luka:** PR może zmienić sam plik bramki `ochrona.yml`, dlatego zmiany w `.github/` czyta człowiek.
- **Skrót błędów to też podpowiedź.** Agent mógłby dopasować kod do pokazanych w nim wartości. Ograniczają to testy właściwości na losowych kwotach i przegląd człowieka.
- Kalkulator jest ćwiczeniem. Zgodności opłat z przepisami nikt nie sprawdzał.

## Jak uruchomić

Potrzebny jest Node.js 24 lub nowszy, CI używa aktualnej wersji LTS.

```
npm ci
npm test
npm run test:acceptance
npm run test:properties
npm run test:integration
npm run test:contract
```

Co agent zrobił źle albo zaskakująco dobrze, zapisuję w [dzienniku](docs/agent-log.md).
