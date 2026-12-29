# Etap 8: Intermediate Zoom Out Review

**Cel:** `drafts/receipt.md` (linie 1–64)
**Kontekst:** `spec/glossary.md`, `spec/cart.md`, `spec/fee-calculator.md`
**Status:** `egm-zoom-out` (nowa instancja): completed, 0 Blocker, 5 Major, 5 Nit

Odstępstwo od protokołu: recenzent nie dostał `zoom_out_report.md`, bo użytkownik zabronił dodawać inne pliki.
Szkic nie zmienił się od etapu 5, więc jest to drugie niezależne czytanie tej samej treści.
Uwagi są skrócone przez orkiestratora.

## Uwagi

### E-M1. Koszt za sztukę nie ma źródła - Major

* **Miejsce:** P1 i P6 (linie 10 i 15); PN2 i PN3 (linie 44–47)
* **Cytat:** „w kolejnych kolumnach koszt za sztukę i koszt za całość”
* **Problem:** K13 nie zawiera ceny za sztukę, a żaden niezmiennik nie obejmuje kosztów pozycji.
* **Rekomendacja:** cena z katalogu (K1), bez zmiany K13. W PN3 dopisać: koszt za sztukę = cena z K1, koszt za całość = wartość z K13.

### E-M2. Brak celu, zakresu, wejścia i postaci paragonu - Major

* **Miejsce:** linie 1–6; P2 i P6 (linie 11 i 15)
* **Cytat:** „Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.”
* **Problem:** nie wiadomo, po co powstaje paragon, co jest poza zakresem, co jest wejściem, czy paragon jest zapisywany i czy API zwraca dane, czy widok.
* **Rekomendacja:** 2–3 zdania celu i „Poza zakresem”. Najprostszy wariant do decyzji autora: wejściem jest koszyk i metoda płatności, bez zapisywania, API zwraca dane.

### E-M3. Odrzucenie nie ma reguły ani oczekiwanego wyniku - Major

* **Miejsce:** przykłady 4–8 (linie 29–36); pytania 4 i 5 (linie 58–59)
* **Cytat:** „bez wyniku koszyka albo kalkulatora nie ma z czego zrobić paragonu”
* **Problem:** pięć z ośmiu przykładów opiera się na komentarzu pod tabelą. Koszyk zwraca wszystkie błędy (K12), a kalkulator tylko pierwszy (R13).
* **Rekomendacja:** reguła: paragon powstaje tylko z poprawnego koszyka i poprawnego wyniku kalkulatora. Błędy przekazywać bez zmian; przy odrzuconym koszyku nie wywoływać kalkulatora. Dodać przykład z oboma błędami naraz.

### E-M4. Pytania otwarte są już rozstrzygnięte w innych miejscach - Major

* **Miejsce:** pytania 1, 2, 9 i 10 (linie 53, 54, 63, 64)
* **Cytat:** „Nie pamiętam czy zgadzamy się przyjmować zarówno”
* **Problem:** pytanie 1 rozstrzygają K6, K9 i K16, pytanie 2: K4, K5 i K6 z pięcioma produktami w katalogu. PN2 przyjmuje odpowiedź na pytanie 9, a PN3 i przykłady 1–2 na pytanie 10. Odpowiedź „nie” na pytanie 10 unieważniłaby przykłady i część PN3.
* **Rekomendacja:** zamknąć pytania 1 i 2, a 9 i 10 przedstawić autorowi do potwierdzenia.

### E-M5. Przykłady nie sprawdzają głównej treści paragonu - Major

* **Miejsce:** przykłady 1–3 (linie 26–28); P4 i P6 (linie 13 i 15)
* **Cytat:** „Plecak, 1, 119,00 zł, 119,00 zł; Lampka, 1, 81,00 zł, 81,00 zł”
* **Problem:** zawsze po 1 sztuce, więc zamiana kolumn nie zostanie wykryta. Brak łączenia pozycji (K6), przy którym P4 jest niejednoznaczne.
* **Rekomendacja:** dodać 2 × `kubek`, 1 × `Kubek`, `Przelew`: Kubek, 3, 24,56 zł, 73,68 zł; kwota koszyka 73,68 zł, opłata 3,69 zł, suma 77,37 zł. W P4 napisać „w wyniku koszyka (K13)”.

### E-N1. PN1 wynika z PN3 - Nit

* **Miejsce:** PN1 (linie 42–43)
* **Cytat:** „Suma na paragonie nie jest większa niż kwota koszyka powiększona o opłaty z kalkulatora”
* **Rekomendacja:** zostawić PN1, bo niezależnie wykrywa zawyżoną sumę z kalkulatora. Dopisać tę rolę i to, że zaniżenie wyklucza PN3.

### E-N2. P3 brzmi jak wyjątek, którego nie ma - Nit

* **Miejsce:** P3 i P7 (linie 12 i 16)
* **Cytat:** „Dodatkowa opłata dla metody `Gotówka` (R8) jest dozwolona.”
* **Rekomendacja:** połączyć P3 i P7: „Paragon pokazuje opłatę i, jeśli kalkulator ją zwrócił, dodatkową opłatę. Innych opłat nie pokazuje”.

### E-N3. Przykłady odrzuceń powtarzają specyfikację koszyka - Nit

* **Miejsce:** przykłady 4–7 (linie 29–32)
* **Cytat:** „100 × Naklejka”
* **Rekomendacja:** jedno odrzucenie przez koszyk, jedno przez kalkulator i jedno z oboma błędami.

### E-N4. Data wygenerowania nie ma sprawdzalnej treści - Nit

* **Miejsce:** P5 (linia 14); linia 21; pytanie 6 (linia 60)
* **Cytat:** „Paragon pokazuje datę swojego wygenerowania.”
* **Rekomendacja:** po odpowiedzi na pytanie 6 dodać przykład z konkretną chwilą wygenerowania.

### E-N5. Luka w numeracji pytań - Nit

* **Miejsce:** „Pytania otwarte” (linie 54–58)
* **Cytat:** „4. Co zwraca paragon przy odrzuceniu”
* **Rekomendacja:** dopisać, co stało się z pytaniem 3, zamiast zmieniać numery.

## Czego recenzent nie zweryfikował

`spec/receipt-brief.md`, `spec/openapi.yaml`, kod repozytorium oraz zgodność z celami projektu (`README.md` albo `context.md`).
