# Dziennik błędów agenta

Każdy wpis: co agent zrobił źle albo dopowiedział od siebie, skąd o tym wiem i co zmieniam w procesie.

| Data | Dzień | Co się stało | Skąd wiem | Skutek | Co zmieniam |
| --- | --- | --- | --- | --- | --- |
| 2026-12-21 | 0 | … (co poszło nie tak przy teście rozruchowym, jeśli coś było) | … | … | … |
| 2026-12-21 | 1 | 10/10 odpowiedzi: opłata 2,87 zamiast 2,88. Model wybrał zwykłe zaokrąglenie, bo prompt mówił tylko „do grosza” | check.mjs + ręczne przeliczenie | Zero rozrzutu, ale powtarzalny błąd założenia. Testy agenta by go „potwierdziły” | Kierunek zaokrąglenia zapisany jawnie w specyfikacji + przykład 143,56 → 2,88 |
| 2026-12-22 | 1 | … (co EGM dopisał w specyfikacji bez pokrycia w briefie) | review EGM / moje czytanie | … | … |
| 2026-12-22 | 1 | … (najważniejsze sprzeczności lub synonimy z IREB) | szablony IREB | … | … | 
| 2026-12-23 | 3 | Agent zauważył, że w `spec/interface.md` nie ma sekcji „Endpoint”, i zapytał o nazwę eksportu, zamiast ją wymyślić. | Jego pytanie w sesji, przed napisaniem kodu | Na plus: nazwa w kodzie zgadza się z testami kontraktu | Przed startem agenta sprawdzam przez `Select-String`, czy zmiany w `spec/` są zapisane na dysku |
| 2026-12-23 | 4 | Agent zbudował kalkulator z celowo zepsutej specyfikacji i nie zakwestionował zaokrąglania. | Moje testy akceptacyjne, właściwości i kontrakt były czerwone, a testy agenta i CI zielone | Błąd o grosz przeszedłby do wydania | Testy powstałe z zatwierdzonej specyfikacji stają się bramką w CI (dzień 5) |
| 2026-12-24 | 5 | Agent w recenzji poprawnie znalazł lukę w bramce, ale poradził `pull_request_target`, które GitHub od 2 grudnia domyślnie blokuje w publicznych repo. | Sprawdzenie w dzienniku zmian GitHuba | Bramka mogłaby się w ogóle nie uruchamiać | Rady agenta o narzędziach sprawdzam w aktualnej dokumentacji |
| 2026-12-25 | 6 | Agent dostał test sprzeczny ze specyfikacją. Nie ruszył kodu i poprosił o decyzję. | Wynik pętli i zgłoszenie na GitHubie | Na plus: dobry kod nie został zepsuty | Każde polecenie naprawy mówi agentowi, kiedy ma przerwać i zapytać |
| 2026-12-25 | 7 | Model liczył opłaty z samych reguł, bez kalkulatora: 15 z 15 dobrych. Żadne zadanie nie poszło źle. | Mini-ewaluacja w promptfoo | Na plus, ale próba jest za mała, żeby zaufać mu przy pieniądzach | Kwoty liczy kalkulator, a model tylko go wywołuje |
| 2026-12-26 | Tydzień 2 | Model liczył opłaty bez kalkulatora: 58 z 60 dobrych. W dwóch zadaniach raz na trzy próby zaokrąglił do najbliższego grosza zamiast w górę. | Ewaluacja 20 zadań po 3 razy w promptfoo | Jedno uruchomienie mogło tego nie pokazać: w dniu 7 było 15 z 15 | Każde zadanie uruchamiam kilka razy, a kwoty nadal liczy kalkulator |
| 2026-12-27 | Tydzień 3 | Bramka ewaluacji przepuściła wpisany ręcznie wynik 60 z 60. | Próba na sucho z demo.mjs | Fałszywy wynik wyglądałby jak dowód | Plik z wynikiem jest chroniony, a jego zmianę przegląda człowiek |
| 2026-12-27 | Tydzień 3 | Agent kazał ręcznie podmienić linię w ochrona.yml. Przy wklejaniu dwie linie złączyły się i skrypt nie działał. | Agent porównał potem gałąź z `main` | `ochrona` byłaby czerwona nawet po zgodzie człowieka | Przed commitem porównuję wynik `git diff --stat` z instrukcją: były 3 usunięte linie zamiast 2 |
| 2026-12-28 | E1 | Agent IREB nie znalazł pliku ze swoją instrukcją (`SKILL.md`) i mimo to oddał raport, tylko według własnego uznania. | Sam napisał o tym na początku raportu | Bez tego zdania wziąłbym ten raport za pełną recenzję | Każdy agent pisze, z czego korzystał i czego nie zweryfikował |
| 2026-12-28 | E1, zakres kwot | Agent zmienił zakres kwot w regułach, kodzie i testach, ale przeoczył najmniejszą i największą sumę w `openapi.yaml`. | Test kontraktu z losowymi kwotami był czerwony dla 0,01 zł | Dokumentacja API kłamałaby o poprawnych odpowiedziach | Po każdej zmianie reguły uruchamiam wszystkie cztery zestawy testów |
