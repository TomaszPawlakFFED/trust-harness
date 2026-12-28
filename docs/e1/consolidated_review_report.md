# Raport zbiorczy: recenzja `drafts/cart.md`

- **Data:** 2026-12-28
- **Workflow:** EGM 0.2.0, `egm-review`, tryb bez przerw, etapy 5–8
- **Kontekst recenzentów:** `spec/glossary.md`, `spec/fee-calculator.md` (w etapie 6 celowo żaden)
- **Etap 9 (gotowość do implementacji):** nieuruchomiony, bo szkic nie ma planu implementacji
- **Failed Reviewers:** brak
- **Zmiany w szkicu:** żadne. Suma SHA-256 przed recenzją i po niej jest taka sama (`d8da9613…`).

**Preflight:** 3 wejścia tekstowe, 0 obrazów, 0 załączników, wszystkie czytelne. `spec/cart-brief.md`, do którego linkuje szkic, pominięto na polecenie autora zlecenia.

## Wynik

**Szkic nie jest gotowy do pisania testów ani kodu.** Są 2 blockery, 8 uwag Major i 7 Nit.
Oba blockery to decyzje człowieka, które szkic już częściowo zapisał jako pytania. Recenzja pokazuje, że zależy od nich więcej, niż mówi szkic: także reguła K4, a nie tylko przykłady.

Najważniejsza rzecz, której szkic nie zawiera wcale, to M1: sposób liczenia i jednostka kwoty.

Kwoty we wszystkich 9 przykładach są poprawne.

## 🔴 Blocker

### B1. Koszyk przyjmuje kwoty, których kalkulator nie przyjmie

- **Miejsce:** `drafts/cart.md`, Reguły, K3 „Kwota koszyka nie ma minimum.” i K4 „Kwota koszyka wynosi najwyżej 10 000,00 zł.”
- **Problem:** kalkulator przyjmuje 50,00–1000,00 zł (R2). Klient z koszykiem za 1001,10 zł (przykład 7) dostaje poprawną kwotę, a potem „Kwota spoza zakresu”.
- **Pokrycie:** pytanie 4. Recenzja dodaje, że K4 nie zatrzymuje żadnego koszyka, którego nie zatrzymałby kalkulator, więc niejasny jest sam cel tej reguły.
- **Do decyzji:**
  - Czy 10 000,00 zł to zamierzona wartość?
  - Czy zakresy koszyka i kalkulatora mają być równe? Jeśli tak, która specyfikacja się zmienia?
  - Jeśli mają się różnić, kto i kiedy informuje klienta?

### B2. Od pytań o liczbę sztuk zależy, czy K4 w ogóle działa

- **Miejsce:** `drafts/cart.md`, Przykłady, „więc zależą od odpowiedzi na pytania 1–3”; Reguły, K2 i K4
- **Problem:** przy jednej sztuce każdego produktu najwyższa kwota to 238,16 zł. K4 jest też nieosiągalna przy limicie do 84 sztuk w koszyku albo do 41 sztuk każdego produktu. K2 i słownik („Jeden produkt i liczba jego sztuk”) już zakładają wiele sztuk.
- **Pokrycie:** pytania 1–3, 6 i 7. Zależności K4 i KN1 szkic nie opisuje.
- **Do decyzji:**
  - Czy wiele sztuk jednego produktu jest dozwolone?
  - Czy limit ilości jest potrzebny, skoro K4 już ogranicza koszyk? Odpowiedź „nie” zamyka pytania 2, 3 i 7.

## 🟡 Major

### M1. Nie podano sposobu liczenia ani jednostki kwoty

- **Miejsce:** `drafts/cart.md`, Niezmienniki, KN3 „Kwota koszyka jest dokładnie pełnym groszem, bez zaokrąglania.”
- **Problem:** kalkulator rozstrzyga to w A14 (całkowite grosze), a koszyk się do tego nie odwołuje. Liczenie wprost na `number` psuje poprawne koszyki z zakresu kalkulatora (sprawdzone w Node):
  - 3 × Kubek: `73.67999999999999` zamiast 73,68 zł;
  - 50 × Naklejka: `55.00000000000001` zamiast 55,00 zł.

  Według R9 kalkulator odrzuci takie kwoty. Zagrożony jest też KN2: ta sama zawartość w innej kolejności daje `171.42` albo `171.42000000000002`.
- **Pokrycie:** brak.
- **Do decyzji:** czy A14 obowiązuje też koszyk i czy kwota wychodzi w złotych, zgodnie z R1?
- **Kierunek:** jedna reguła z odesłaniem do R1 i A14 oraz przykład 3 × Kubek = 73,68 zł. Wykrywa on błąd przy trzech sztukach i mieści się w zakresie kalkulatora.

### M2. Brak celu i zakresu

- **Miejsce:** `drafts/cart.md`, nagłówek „# Specyfikacja: koszyk”, po którym od razu jest „## Reguły”
- **Problem:** nic nie wyklucza np. rabatów, zapisu koszyka czy usuwania pozycji. Nie widać też, że to szkic z 12 otwartymi pytaniami.
- **Pokrycie:** brak.
- **Do decyzji:** co jest poza zakresem? Czy wyłączenia z kalkulatora obowiązują też tutaj?
- **Kierunek:** 2–3 linie według wzoru kalkulatora.

### M3. Nieokreślone wejście, wynik i granica z kalkulatorem

- **Miejsce:** `drafts/cart.md`, pytanie 4 „którego kwotę odrzuca kalkulator?” (pierwsza wzmianka o kalkulatorze); Przykłady, kolumna „Kwota koszyka albo odrzucenie”
- **Problem:** nie wiadomo, czy koszyk sam wywołuje kalkulator, czy to funkcja czy endpoint i czy zwraca też pozycje potrzebne paragonowi. Nie zapisano, że cena pochodzi z K1, a nie z wejścia.
- **Pokrycie:** częściowo pytania 9 i 10.
- **Do decyzji:** jaka jest najmniejsza potrzebna forma? Czy wielkość liter w nazwie produktu ma znaczenie?

### M4. „Poprawny koszyk” nie ma definicji

- **Miejsce:** `drafts/cart.md`, Niezmienniki, „Każdy niezmiennik obowiązuje dla każdego poprawnego koszyka.”
- **Problem:** definicji nie ma w szkicu ani w słowniku. Jeśli „poprawny” znaczy „nieodrzucony”, KN1 jest prawdziwy z definicji. Jeśli znaczy „dobrze zbudowany”, przykład 9 przeczy KN1.
- **Pokrycie:** pytania 5, 8 i 9 dotyczą tylko pojedynczych przypadków.
- **Kierunek:** 1–2 zdania, wzorem „Poprawnego wejścia” w kalkulatorze.

### M5. Niezmienniki przepuszczają błędną implementację

- **Miejsce:** `drafts/cart.md`, Niezmienniki, KN1–KN3
- **Problem:** funkcja zwracająca zawsze 0,00 zł spełnia wszystkie trzy. Nie wykryją też niesłusznego odrzucenia.
- **Pokrycie:** brak.
- **Kierunek:**
  - zastąpić KN1 wersją dwustronną: koszyk jest odrzucany z powodu kwoty wtedy i tylko wtedy, gdy suma z K2 przekracza maksimum;
  - po decyzji B2 dodać: dołożenie jednej sztuki podnosi kwotę dokładnie o cenę produktu, o ile koszyk przed zmianą i po niej jest poprawny.

### M6. Niepoprawna liczba sztuk może ominąć K4

- **Miejsce:** `drafts/cart.md`, pytanie 8 „równą 0, ujemną, ułamkową albo niepodaną”
- **Problem:** lista nie obejmuje `NaN`, nieskończoności ani tekstu. `NaN > 10000` to fałsz, więc taki koszyk przechodzi przez K4. 100 × Plecak i −50 × Plecak daje 5950,00 zł.
- **Pokrycie:** pytania 8 i 10.
- **Do decyzji:** czy takie koszyki odrzucać i w jakiej kolejności sprawdzać błędy (wzór: R13)?
- **Kierunek:** jeśli odrzucać, wystarczy jedno zdanie: liczba sztuk jest liczbą całkowitą, co najmniej 1.

### M7. Nie wiadomo, skąd pochodzą reguły i przykłady 2–9

- **Miejsce:** `drafts/cart.md`, Reguły, K1–K4; Przykłady, „Przykład 1 pochodzi z briefu.”
- **Problem:** czytelnik nie odróżni decyzji autora od uzupełnień dodanych przy pisaniu. Szczególnie ważne dla K3 i K4, bo to one kolidują z R2.
- **Pokrycie:** częściowo pytanie 12.
- **Kierunek:** jedno zdanie o pochodzeniu reguł i przykładów. Tabela decyzji dopiero po pierwszej decyzji.

### M8. Zależność przykładów od pytań jest oznaczona niepełnie

- **Miejsce:** `drafts/cart.md`, Przykłady, „Przykłady 4 i 6–9 […] zależą od odpowiedzi na pytania 1–3” oraz „ale patrz pytanie 4”
- **Problem:** przykłady 4 i 8 nie odsyłają do pytania 4, choć ono je wymienia. Limit liczby pozycji lub sztuk (pytanie 7) może objąć też przykład 5. Ktoś może napisać test do przykładu, który jeszcze się zmieni.
- **Pokrycie:** pytania 1–4, 6 i 7.
- **Kierunek:** jedno zdanie nad tabelą zamiast dopisków w wierszach.

## 🟢 Nit

| Nr | Miejsce | Uwaga |
| --- | --- | --- |
| N1 | „## Pytania otwarte” | 12 pytań to około sześciu decyzji. Zachować numery i pogrupować: 4; 1 + 6; 2 + 3 + 7; 5 + 8 + 9; 10; 11. |
| N2 | K3 | Dosłownie dopuszcza 0,00 zł, więc wygląda na odpowiedź na otwarte pytanie 5. |
| N3 | K4 „Koszyk, który przekracza to maksimum” | Według słownika koszyk to lista, a nie kwota. Propozycja: „Koszyk, którego kwota przekracza to maksimum, jest odrzucany.” |
| N4 | K4 „jest odrzucany” | Nie wiadomo, czy chodzi o brak wyniku dla gotowej listy, czy o blokadę dodania sztuki. |
| N5 | Pytania 10–12 | Pytanie 10: niejasne „Który z nich”. Pytanie 11: niezrozumiałe bez briefu. Pytanie 12: to brakujący materiał, a nie decyzja. |
| N6 | K1 | Czy katalog i ceny są stałe w tym projekcie? |
| N7 | „Źródło: [cart-brief.md](../spec/cart-brief.md)” | Uwaga prowadzącego: `spec/cart-brief.md` nie jest dodany do git, a szkic jest. W świeżym klonie link nie działa. |

## Rozbieżności między recenzentami

| Temat | Stanowiska | Rozstrzygnięcie w raporcie |
| --- | --- | --- |
| Sekcje „Alternatywy” i „Ryzyka” | `egm-structural`: brak alternatyw to Blocker, brak ryzyk Major, bo wymaga ich standard EGM. `egm-design`: razem Major. `egm-zoom-out` (etap 8): obie odrzucić, bo powtórzyłyby pytania. | Nie liczę tego do uwag. Wymóg pochodzi ze standardu EGM, a nie z Twojego projektu, a `fee-calculator.md` też tych sekcji nie ma. **Decyzja należy do Ciebie.** |
| Przykład 10 000,02 zł | `egm-design`: dodać, bo próg 10 001,00 zł przeszedłby przykłady 8 i 9. `egm-zoom-out`: zbędny. | Nie dodawać, jeśli wejdzie dwustronny niezmiennik z M5. |
| Stałe oznaczenia pytań | `egm-structural`: dodać. `egm-zoom-out`: nie, numery są już cytowane. | Zostawić numery i ich nie przesuwać. |

**Odrzucone jako błędne:** uwaga Z9, że separator tabeli przykładów ma 6 kolumn. Nagłówek, separator i wszystkie wiersze mają ich po 5.

## Proponowana kolejność

1. Decyzje B1 i B2, bo zależą od nich K3, K4, KN1 i większość przykładów.
2. Decyzja z M1. Nie zależy od pozostałych.
3. Decyzje z M3 i M6 oraz pytania 5 i 9–11.
4. Poprawki tekstu: M2, M4, M5, M7, M8 i uwagi Nit.

## Traceability Matrix

Oznaczenia surowych uwag: Z i I z `zoom_out_report.md`, C z `comprehension_report.md`, D, S i T z `critic_report.md`, E z `intermediate_zoom_out_report.md`.

| Uwaga zbiorcza | Surowe uwagi |
| --- | --- |
| B1 | Z1, I1, D1, E2 |
| B2 | Z5, I3, D2, E1 |
| M1 | Z4, I2, D3, T7; częściowo S4 |
| M2 | Z2, S2, S10, D12, T11, E4; częściowo D7 |
| M3 | Z3, C1, D5, S3 |
| M4 | C2, S5, T1; częściowo D4 |
| M5 | Z7, I4, D4, E3 |
| M6 | D6 |
| M7 | C6, S6, T4 |
| M8 | C3, C4, D11, S7, S8, T2, T3, E7 |
| N1 | Z8, S11, T9, E5 |
| N2 | Z6, D9, T6 |
| N3 | S9, T5 |
| N4 | I5 |
| N5 | C5, T8, T10, E6 |
| N6 | D10 |
| N7 | brak, uwaga prowadzącego |
| Rozbieżności | S1, S4, D7, D8, S11 |
| Odrzucone | Z9 |

Zmienione oceny: Z5, I3 i E1 (Major) weszły do B2 za `egm-design`, a I1 i E2 (Major) do B1 za Z1 i D1. E5 (Major) obniżono do N1, bo dotyczy układu pytań.

## Czego nie zweryfikowałem

**Zgodność z briefem**

- Nie czytałem `spec/cart-brief.md` i zabroniłem tego recenzentom. Nie wiem, czy K1–K4, ceny, kwota 10 000,00 zł, przykład 1, pytania 1–3 i cytaty w pytaniach 11 i 12 zgadzają się z briefem.
- Nie czytałem `docs/e1/ireb.md` ani `docs/e1/ireb-bez-skilla.md`. Nie wiem, które uwagi się z nimi pokrywają ani czego ta recenzja nie znalazła, a one tak.

**Zachowanie kodu**

- Nie uruchomiłem kalkulatora. To, że odrzuci `73.67999999999999`, wynika z treści R9, a nie z testu. Sprawdziłem tylko arytmetykę w Node.
- Nie szukałem w repozytorium kodu koszyka ani kodu do ponownego użycia.
- Nie uruchamiałem żadnych testów. Nie sprawdzałem też zgodności z `spec/openapi.yaml` i `spec/interface.md`.

**Sama recenzja**

- Etap 9 się nie odbył, więc gotowość do implementacji nie była osobno oceniana.
- Zakaz czytania innych plików był poleceniem, a nie blokadą techniczną. Recenzenci deklarują, że go przestrzegali. Liczba wywołań narzędzi u każdego odpowiada liczbie dozwolonych plików, ale nie sprawdziłem, które pliki otworzyli.
- Recenzenci to ten sam model w osobnych kontekstach. Zgodność kilku z nich nie jest niezależnym potwierdzeniem, a wspólne przeoczenia są możliwe.
- Etap 8 odbył się bez `zoom_out_report.md`, którego wymaga EGM, bo zlecenie zabraniało dodawania plików. Listę propozycji recenzent dostał w treści zadania.
- Raporty etapów 5, 7 i 8 zawierają uwagi skrócone przeze mnie, a nie pełne teksty recenzentów. Skrót mógł zgubić szczegóły.
- Oceny ważności są osądem, nie pomiarem. Nie sprawdzałem ich z autorem szkicu.
