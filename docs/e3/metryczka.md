### Testy (agent tester)
- **Reguły:** P1–P16 i niezmienniki PN1–PN3 z `spec/receipt.md`. Reguł K i R użyłem tylko do ustalenia oczekiwanych wyników i błędów, bo mają już swoje testy.
- **Sprawdziłem:** napisałem testy do wszystkich 23 pozycji z zatwierdzonej listy: 8 przykładów ze specyfikacji i 15 moich przypadków.
  - jedna funkcja (`receipt.acceptance.test.ts`): 5 pozycji, przykłady 2, 3, 9 i przypadki 1, 2
  - integracja (`receipt.integration.test.ts`): 11 pozycji, przykłady 6, 10, 11 i przypadki 3–10
  - właściwości (`receipt.properties.test.ts`): 1 pozycja, przypadek 15, po jednym teście na PN1, PN2 i PN3
  - API (`receipt.contract.test.ts`): 6 pozycji, przykłady 1, 8 i przypadki 11–14
- **Czego nie zweryfikowałem:**
  - Testów nie uruchomiłem i nie sprawdziłem ich typów. Nie wiem więc, czy działają ani czy przechodzą.
  - Że paragon nigdzie nie jest zapisywany (P2). Test pokazuje tylko, że każde żądanie daje nowy paragon.
  - Metody niepasującej do wyniku kalkulatora, metody spoza słownika i produktu spoza katalogu w `createReceipt` oraz niepoprawnej daty w `checkout`. Są poza umową (odpowiedzi autora na pytania 1–3).
  - Że `createReceipt` i `checkout` nie odczytują zegara i że katalog cen ma jedno miejsce. To trzeba sprawdzić w kodzie. Testy sprawdzają tylko, że data i ceny na paragonie są właściwe.
  - Że `POST /fees/calculate` działa bez zmian. To sprawdzają dotychczasowe testy kalkulatora.
  - Koszyków powyżej 84 sztuk w teście właściwości. Limity 99 sztuk i 10 000,00 zł sprawdzają przypadki 5–7 i przykład 6.

### Kod (agent koder)
- **Reguły:** P1–P16 i PN1–PN3 z `spec/receipt.md`, a przez nie K1, K6, K9, K13, K15 i K16 z koszyka oraz R3, R7, R8, R10 i R17 z kalkulatora. Nazwy pól i funkcji z `spec/interface.md`, kształt odpowiedzi z `spec/openapi.yaml`.
- **Zmiany:** nowe `src/receipt.ts`, `src/checkout.ts` i `tests/agent/receipt.test.ts`. W `src/cart.ts` tylko słowo `export` przy katalogu. W `src/server.ts` nowa ścieżka `POST /receipts`, a odczyt żądania przeniesiony ze starej ścieżki do funkcji `readBody`, której używają obie.
- **Sprawdziłem:** `npm test`: 225 testów, wszystkie przeszły, w tym niezmienione testy koszyka, kalkulatora i starej ścieżki. `npm run typecheck`: bez błędów.
- **Czego nie zweryfikowałem:**
  - Niezależnych testów człowieka: nie znam ich i nie uruchamiałem.
  - Zgodności odpowiedzi ze schematem z `spec/openapi.yaml` automatycznym narzędziem. Pola porównałem tylko w swoich testach.
  - Czy moje testy wykryłyby celowo wprowadzone błędy: nie uruchamiałem testów mutacyjnych. Testy napisałem przed kodem, ale pierwszy raz uruchomiłem je dopiero z gotowym kodem, więc nie widziałem, jak zawodzą.
  - Zerwanego połączenia na `/receipts`. Test ma tylko stara ścieżka.
  - Bardzo dużych żądań i wielu żądań naraz: specyfikacja o nich nie mówi.
  - Przypadków poza umową: metoda spoza słownika i produkt spoza katalogu podane wprost do `createReceipt` oraz niepoprawna data.

### Człowiek
- **Zdecydowałem:**
  - Suma na paragonie jest dokładnie równa sumie z kalkulatora. Za duża i za mała to błąd (PN1).
  - Cena za sztukę pochodzi z katalogu, więc reguły koszyka się nie zmieniły (P1).
  - Przy złym koszyku klient widzi tylko błędy koszyka (P12).
  - Paragon pokazuje dzień i godzinę oraz metodę płatności. Linii dodatkowej opłaty nie ma, gdy opłaty nie ma (P5, P7, P10).
  - Nazwy pól, adres `POST /receipts` i lista przypadków testera. Sytuacji, które nie zdarzają się przez `checkout`, nie testujemy.
- **Pierwszy przebieg testów, których `koder` nie widział:** 0 czerwonych ze 179, w tym 39 testów paragonu. Nie typowałem wyniku.
- **Kontrola testów przed kodem (Claude w osobnym wątku):** wzorcowy paragon i 36 celowo zepsutych. Testy wykryły wszystkie 36, a 3 z nich wykryły tylko testy integracyjne.
- **Świadomie zostawiam na później:** testy mutacyjne koszyka i paragonu oraz celowy błąd na styku (E4), strona w przeglądarce (E5).
