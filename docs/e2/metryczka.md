### Testy (agent tester)
- **Reguły:** K1–K17 i KN1–KN4 ze `spec/cart.md`, nazwy funkcji i pól ze `spec/interface.md`, decyzje człowieka P1 i P2 (zapisane w K12).
- **Sprawdziłem:** napisałem 67 testów, których jeszcze nikt nie uruchomił.
  - 63 testy akceptacyjne: 29 przykładów ze specyfikacji, 32 testy z przypadków M1–M17 (M3, M8 i M9 mają po kilka wartości) i 2 testy z decyzji P1 i P2.
  - 4 testy właściwości, po jednym na KN1–KN4. Każdy losuje domyślnie 100 poprawnych koszyków, także blisko maksimum i z tym samym produktem w kilku pozycjach.
- **Czego nie zweryfikowałem:**
  - Czy testy się uruchamiają i przechodzą. Nie uruchamiałem ich ani nie sprawdzałem typów, a kodu koszyka nie znam.
  - Czy kalkulator przyjmuje kwotę każdego poprawnego koszyka. To test połączenia obu części, a nie samego koszyka.

### Kod (agent koder)
- **Reguły:** K1–K17 z `spec/cart.md` oraz sekcja „Koszyk” z `spec/interface.md`. Kod jest w `src/cart.ts`, testy w `tests/agent/cart.test.ts`.
- **Sprawdziłem:**
  - `npm test`: 187 testów przeszło, razem z testami kalkulatora. Testy koszyka obejmują wszystkie 29 przykładów i niezmienniki KN1–KN4.
  - `npm run typecheck`: bez błędów.
- **Czego nie zweryfikowałem:**
  - Niezależnych testów człowieka: nie wolno mi ich czytać ani uruchamiać.
  - Niezmienników na losowych koszykach: KN3 i KN4 sprawdziłem dla koszyków z jednym produktem, KN2 na jednym koszyku i jego odwrotności, a KN1 na przykładach.
  - Czy moje testy wykryją celowo zepsuty kod: nie uruchamiałem testów mutacyjnych, bo wolno mi używać tylko dwóch komend powyżej.
  - Listy, która sama rzuca wyjątek, np. unieważnionego obiektu `Proxy` zamiast koszyka: tu `calculateCart` nadal rzuci wyjątek. Nie dotyczy to danych z JSON. Wyjątek przy odczycie pojedynczej pozycji daje `INVALID_ITEM` (zabezpieczenie dodane na prośbę autora, sprawdzone testem).
  - Bardzo dużych koszyków: nie mierzyłem czasu działania.

### Człowiek
- **Zdecydowałem:**
  - Nazwy pól i trzy zasady koszyka w `spec/interface.md`.
  - P1: każdy zapis nieznanego produktu to osobny błąd. P2: sztuki tego samego zapisu się dodaje. Obie decyzje są w K12.
  - Lista przypadków testera, a po kontroli także M16 i M17.
  - Pozycja, której odczyt rzuca wyjątek, daje `INVALID_ITEM`.
- **Pierwszy przebieg testów, których `koder` nie widział:** 0 czerwonych ze 123, w tym 67 testów koszyka. Mój typ: przejdzie ponad 95%.
- **Kontrola testów przed kodem (Claude w osobnym wątku):** wzorcowy koszyk i 23 celowo zepsute. Pierwsza wersja miała zły import `fast-check` i przepuściła 2 zepsute koszyki. Po poprawce testy wykryły wszystkie 23.
- **Świadomie zostawiam na później:** testy mutacyjne koszyka w CI (E4) i endpoint (E3).
