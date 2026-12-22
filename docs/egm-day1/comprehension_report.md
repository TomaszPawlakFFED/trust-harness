## What this proposes

Dokument opisuje kalkulator, który dla kwoty koszyka (50,00–1000,00 zł, najwyżej 2 miejsca po przecinku) i jednej z czterech metod płatności zwraca opłatę i sumę do zapłaty. Opłata naliczona to 2% kwoty (`Karta`), 0% (`Blik`), 5% (`Przelew`) albo stałe 5,00 zł (`Gotówka`). Zaokrągla się ją w górę do grosza, a potem ogranicza do przedziału 2,00–20,00 zł, więc `Blik` zawsze kosztuje 2,00 zł. Dla gotówki wynik ma też osobną pozycję „Dodatkowa opłata” 5,00 zł, która powtarza tę samą opłatę i nie jest doliczana drugi raz. Złe wejście daje tylko komunikat, jeden z czterech (R9–R12). Otwarte są: forma błędu, komunikaty dla pozostałych braków i złych typów, kolejność reguł przy kilku błędach oraz nazwy pól.

## How the existing system works, per this document

O stanie obecnym dokument mówi jedno zdanie: „Sklep dolicza do koszyka opłatę zależną od metody płatności”. Nie wiadomo, czy to opis dzisiejszego działania, czy cel. Dokument nie wspomina o istniejącym kalkulatorze, kodzie ani API, z którym trzeba się zintegrować. Rozumiem więc, że powstaje nowy komponent, ale to mój wniosek, a nie treść dokumentu.

## Ustalenia

Blockerów brak: każdą sekcję dało się sparafrazować. Sprawdziłem też arytmetykę przykładów 1–6 i zgadza się ona z regułami.

**1. Major: R1, A3, P4, P10, „W API”**
- **Powód:** Dokument wielokrotnie mówi o „API” i „liczbie JSON”, ale nie wyjaśnia, czym jest to API: usługą HTTP, funkcją biblioteki czy czymś innym, i kto je wywołuje. P4 dopuszcza „wyjątek” albo „pole w odpowiedzi”, co pasuje do różnych postaci. Pytania otwarte nie obejmują tej luki.
- **Rekomendacja:** Dodać do wstępu zdanie o postaci kalkulatora i jego odbiorcy albo dopisać to jako pytanie otwarte. Przy okazji wyjaśnić, czy kalkulator jest nowy, czy zastępuje istniejący.

**2. Major: R12 „Brak kwoty” i P6**
- **Powód:** Nie wiadomo, co jest „brakiem”: pominięte pole, `null`, czy także pusty tekst `""`. Komunikat „Pusta kwota” sugeruje to ostatnie, ale `""` nie jest liczbą, więc może podlegać nierozstrzygniętemu P6. Dwie osoby mogą zaimplementować to różnie.
- **Rekomendacja:** Wymienić w R12 przypadki uznawane za brak, a resztę jawnie przypisać do P6.

**3. Nit: „Numery odpowiadają wcześniejszym pytaniom P1–P8”**
- **Powód:** Listy P1–P8 nie ma w dokumencie. A4 i A6 istnieją, a P4 i P6 nadal są otwarte i pytają o coś innego. Czytelnik nie wie, czy zostały rozstrzygnięte częściowo.
- **Rekomendacja:** Dopisać, że A4 i A6 rozstrzygają P4 i P6 tylko częściowo, a sekcja „Pytania otwarte” zawiera resztę.

**4. Nit: A4 „Zmienia D7” i odwołania D1–D8**
- **Powód:** Brief jest podlinkowany, ale dokument nie mówi, co stanowiła D7 ani co się w niej zmieniło. R9 nadal powołuje się na D7. Podobnie nie widać, na czym polegała sprzeczność D1 i D6 z wiersza A1.
- **Rekomendacja:** Dodać w wierszach A1 i A4 po jednym zdaniu z treścią zmienianej lub sprzecznej decyzji.

**5. Nit: R4–R6 a definicja „Opłata” w słowniku**
- **Powód:** Słownik definiuje opłatę jako kwotę już po zaokrągleniu i limitach, a R4 mówi „Opłatę zaokrągla się”, R5 zaś „niższą opłatę podnosi się”. To samo słowo oznacza wynik pośredni i końcowy.
- **Rekomendacja:** W R4 napisać „Opłatę naliczoną zaokrągla się…”, a w R5 i R6 „zaokrągloną opłatę naliczoną”.

**6. Nit: R1 i akapit „Skutek A3”**
- **Powód:** R1 mówi o „najwyżej 2 miejscach po przecinku”, ale dopiero akapit pod tabelą decyzji wyjaśnia, że liczy się wartość, a nie zapis (`143.560` jest przyjmowane). Kto czyta tylko reguły, może to odrzucić.
- **Rekomendacja:** Przenieść to zdanie do R1 albo dodać tam odwołanie.

**7. Nit: R3, R10, A3, identyfikatory metod**
- **Powód:** Nie podano, czy porównanie jest dokładne, czyli czy `karta` lub `BLIK` to nieznana metoda. Sam dokument używa w tekście formy „BLIK”, a identyfikatorem jest `Blik`.
- **Rekomendacja:** Dopisać w R10, czy wielkość liter ma znaczenie.

**8. Nit: „Przykłady”**
- **Powód:** Brakuje przykładu dla R12 oraz dla kwot tuż poza zakresem (49,99 zł i 1000,01 zł). Każda inna reguła odrzucenia ma przykład, a R11 ilustruje tylko 0,00 zł.
- **Rekomendacja:** Dodać te trzy wiersze.

Przejrzany plik: `C:\projects\trust-harness\spec\fee-calculator.md` (całość). Zgodnie z poleceniem nie otwierałem `brief.md`, więc nie sprawdzałem zgodności z briefem.
