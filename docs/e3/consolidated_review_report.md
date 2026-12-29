# Raport zbiorczy z recenzji: `drafts/receipt.md`

**Data:** 2026-12-29
**Cel:** `drafts/receipt.md`, linie 1–64
**Werdykt:** szkic nie jest gotowy do pisania testów i kodu. 2 Blocker, 10 Major, 9 Nit.

Kierunek z P1 (paragon tylko zestawia wyniki koszyka i kalkulatora) nie został podważony przez żadnego recenzenta.
Brakuje źródła ceny za sztukę oraz opisu wejścia i wyniku API. Szkicu nie zmieniano w trakcie recenzji.

## Decyzje potrzebne od autora

1. Skąd paragon bierze cenę za sztukę: z katalogu (K1) czy z rozszerzonego wyniku koszyka (K13)? (B1)
2. Czy wejściem jest koszyk i metoda płatności, czy gotowe wyniki? Czy paragon jest zapisywany? Czy API zwraca dane, czy gotowy widok? (B2)
3. Co zwraca API przy odrzuceniu koszyka, metody płatności albo obu naraz? (M1; pytania 4 i 5 ze szkicu)
4. Czy kwota koszyka jest na paragonie i jak pokazać brak dodatkowej opłaty? (M7; pytania 7 i 10)
5. Format, strefa i źródło daty. (M9; pytanie 6)
6. Czy projekt świadomie rezygnuje z sekcji o alternatywach i ryzykach? (M10)

Otwarte pozostaje też pytanie 8 ze szkicu (metoda płatności na paragonie). Jeden recenzent proponuje ją pominąć, bo słownik nie wymienia jej w definicji paragonu.

## Przebieg

| Etap | Recenzent | Status | Blocker | Major | Nit | Raport |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | `egm-zoom-out` | completed | 1 | 4 | 5 | [zoom_out_report.md](zoom_out_report.md) |
| 5 | `egm-inventive-catalyst` | completed | 0 | 2 | 3 | [zoom_out_report.md](zoom_out_report.md) |
| 6 | `egm-comprehension` | completed | 0 | 6 | 7 | [comprehension_report.md](comprehension_report.md) |
| 7 | `egm-design` | completed | 4 | 6 | 4 | [critic_report.md](critic_report.md) |
| 7 | `egm-structural` | completed | 1 | 6 | 6 | [critic_report.md](critic_report.md) |
| 7 | `egm-style` | completed | 0 | 8 | 6 | [critic_report.md](critic_report.md) |
| 8 | `egm-zoom-out` (nowa instancja) | completed | 0 | 5 | 5 | [intermediate_zoom_out_report.md](intermediate_zoom_out_report.md) |
| 9 | Implementation Readiness | nie dotyczy | – | – | – | Szkic nie ma planu implementacji |

Razem 79 surowych uwag, po scaleniu 21.

**Wejścia:** 4 pliki tekstowe, wszystkie czytelne: `drafts/receipt.md` oraz `spec/glossary.md`, `spec/cart.md` i `spec/fee-calculator.md` jako kontekst. Obrazów i załączników brak.

**Odstępstwa od protokołu EGM:**

* Protokół dodaje do kontekstu pliki linkowane w szkicu. `spec/receipt-brief.md` pominięto na polecenie autora.
* Recenzent etapu 8 nie dostał raportu z etapu 5, bo autor zabronił dodawać inne pliki.
* Etapy przeszły bez przystanków i bez nanoszenia poprawek, bo autor poprosił o zebranie uwag do raportu.

## 🔴 Blocker

### B1. Cena za sztukę nie ma źródła

* **Dowód:** `drafts/receipt.md`, „Reguły”, P1: „Paragon niczego nie liczy od nowa.” oraz P6: „w kolejnych kolumnach koszt za sztukę i koszt za całość”. `spec/cart.md`, K13: „Pozycja zawiera produkt, liczbę sztuk i wartość”.
* **Problem:** P6 wymaga danej, której wynik koszyka nie zawiera. Dzielenie wartości przez liczbę sztuk łamie P1, a katalogu P1 nie wymienia. Szkic nie zgłasza tego jako pytania.
* **Rekomendacja:** dopisać w P1, że cena za sztukę pochodzi z katalogu (K1). Nie wymaga to zmiany `spec/cart.md`.
* **Alternatywa:** dodać cenę za sztukę do K13. P1 zostaje bez wyjątków, ale zmienia się zatwierdzona specyfikacja koszyka i zapewne jej testy.

### B2. Nie określono wejścia, przepływu ani kontraktu API

* **Dowód:** `drafts/receipt.md`, „Reguły”, P2: „Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.” oraz „Niezmienniki”, PN2: „z którego policzono opłatę”.
* **Problem:** nie wiadomo, czy klient wysyła koszyk i metodę płatności, czy gotowe wyniki, czy „pobrać” oznacza odczyt zapisanego paragonu i czy odpowiedź to dane, czy widok. Brak endpointu, pól, statusów i obsługi nieczytelnego żądania. Żadne pytanie otwarte tego nie obejmuje.
* **Skutek:** wynik kalkulatora (R15) nie wskazuje koszyka. Przy gotowych wynikach na wejściu P4 i PN2 są niesprawdzalne, a klient mógłby podrobić kwoty.
* **Rekomendacja:** wejściem są koszyk i metoda płatności. Paragon wywołuje koszyk, przekazuje jego kwotę kalkulatorowi, niczego nie zapisuje i zwraca dane. Dodać sekcję z polami na wzór R14–R17.

## 🟡 Major

### M1. Odrzucenie nie ma własnej reguły ani treści

* **Dowód:** „Przykłady”: „bez wyniku koszyka albo kalkulatora nie ma z czego zrobić paragonu”; pytanie 5: „błędy z obu miejsc czy tylko z koszyka?”.
* **Problem:** pięć z ośmiu przykładów opiera się na komentarzu pod tabelą. Koszyk zwraca listę błędów (K12), a kalkulator tylko pierwszy (R13). Odrzucony koszyk nie daje kwoty, więc kalkulator zgłosi pustą kwotę (R12), a nie błąd metody. „Błędy z obu miejsc” wymagają więc osobnego sprawdzania metody.
* **Rekomendacja:** dodać regułę, że paragon powstaje tylko z poprawnego koszyka i poprawnego wyniku kalkulatora. Przy odrzuconym koszyku zwracać tylko jego błędy. Ustalić jeden kształt odpowiedzi i dodać przykład z oboma błędami naraz.

### M2. Niezmienniki nie obejmują kwot pozycji

* **Dowód:** „Niezmienniki”, PN3: „Kwota koszyka na paragonie jest równa kwocie z wyniku koszyka”.
* **Problem:** paragon z błędną ceną za sztukę albo wartością pozycji spełnia PN1–PN3.
* **Rekomendacja:** dopisać do PN3: wartość pozycji jest równa wartości z K13, a cena za sztukę pochodzi ze źródła wybranego w B1.

### M3. Przykłady nie odróżniają ceny za sztukę od wartości pozycji

* **Dowód:** „Przykłady”, przykład 1: „Plecak, 1, 119,00 zł, 119,00 zł”.
* **Problem:** w przykładach 1–3 liczba sztuk zawsze wynosi 1. Zamiana kolumn przejdzie wszystkie przykłady. Brakuje też łączenia pozycji (K6), nazwy z katalogu (K16) oraz paragonu dla metod `Blik` i `Przelew`.
* **Rekomendacja:** dodać dwa przykłady (kwoty przeliczone z reguł K i R; potwierdza je autor):
  * 2 × Kubek, 1 × Notes, `Blik`: Kubek, 2, 24,56 zł, 49,12 zł; Notes, 1, 12,50 zł, 12,50 zł; kwota koszyka 61,62 zł, opłata 2,00 zł, suma 63,62 zł.
  * 2 × `kubek`, 1 × `Kubek`, `Przelew`: Kubek, 3, 24,56 zł, 73,68 zł; kwota koszyka 73,68 zł, opłata 3,69 zł, suma 77,37 zł.

### M4. P6 pomija liczbę sztuk i używa nazw spoza słownika

* **Dowód:** „Reguły”, P6: „Paragon pokazuje listę produktów, a w kolejnych kolumnach koszt za sztukę i koszt za całość.”
* **Problem:** przykłady i PN2 wymagają liczby sztuk, a P6 jej nie wymienia. `spec/glossary.md` mówi o cenie za sztukę, a K13 o wartości. Słownik zabrania wymyślania nowych nazw.
* **Rekomendacja:** „Paragon pokazuje pozycje koszyka: produkt, liczbę sztuk, cenę za sztukę i wartość pozycji”. Jeśli „koszt” to celowe słowo z briefu, dodać je do słownika.

### M5. P4 i PN2 mówią o różnych listach

* **Dowód:** „Reguły”, P4: „Paragon pokazuje tyle samo produktów, ile było w koszyku”.
* **Problem:** dla 2 × Kubek i 1 × Kubek klient podał dwie pozycje, a wynik koszyka ma jedną (K6). P4 mówi o koszyku, a PN2 o wyniku koszyka. Pytanie 9 pomija łączenie pozycji.
* **Rekomendacja:** odnieść P4 do wyniku koszyka (K13), tak jak PN2.

### M6. Pytania 1 i 2 mają już odpowiedź w `spec/cart.md`

* **Dowód:** „Z briefu”: „jak mamy to traktować jako oddzielne pozycje?” oraz „Czy paragon ma jakiś limit pozycji”.
* **Problem:** `kubek` i `Kubek` to jedna pozycja z nazwą z katalogu (K6, K9, K16). Paragon dziedziczy limity K4 i K5 i ma najwyżej pięć pozycji, bo tyle produktów jest w K1. Oba pytania mają też literówki i formę notatek.
* **Rekomendacja:** autor potwierdza i zamyka oba pytania z odesłaniem do reguł K. Jeśli to dosłowne cytaty z briefu, oznaczyć je jako cytaty.

### M7. Reguły, PN3 i przykłady zakładają odpowiedzi na pytania 7 i 10

* **Dowód:** pytanie 10: „Czy pokazywać kwotę koszyka w osobnym wierszu?”; przykład 2: „dodatkowa opłata: brak”.
* **Problem:** P1, PN3 i przykłady 1–2 mają kwotę koszyka na paragonie, a pytanie 10 traktuje to jako otwarte. PN3 nie mówi, co jest „równe”, gdy kalkulator nie zwraca dodatkowej opłaty.
* **Rekomendacja:** po decyzji autora dodać regułę o kwocie koszyka i opisać w PN3 brak dodatkowej opłaty. Do tego czasu oznaczyć założenia, jak w pytaniu 9.

### M8. Brak celu i zakresu

* **Dowód:** początek dokumentu: po „# Specyfikacja: paragon” i linkach od razu zaczyna się sekcja „## Reguły”.
* **Problem:** nie wiadomo, po co i dla kogo jest paragon ani czego nie obejmuje. Obie sąsiednie specyfikacje to podają. Słowo „paragon” sugeruje dokument fiskalny.
* **Rekomendacja:** 1–3 zdania o celu i „Poza zakresem”. Kandydaci do potwierdzenia: paragon fiskalny i VAT, numeracja, zapis, druk, PDF, zwroty.

### M9. Daty nie da się sprawdzić

* **Dowód:** „Reguły”, P5: „Paragon pokazuje datę swojego wygenerowania.”
* **Problem:** pytanie 6 obejmuje format i strefę, ale nie źródło czasu. Nie ma przykładu ani niezmiennika dla daty.
* **Rekomendacja:** czas pochodzi z serwera, jest przekazywany do funkcji z zewnątrz i klient go nie ustawia. Po odpowiedzi na pytanie 6 dodać przykład z konkretną datą.

### M10. Brak sekcji o alternatywach i ryzykach

* **Dowód:** nagłówki szkicu to „## Reguły”, „## Przykłady”, „## Niezmienniki” i „## Pytania otwarte”.
* **Problem:** standard EGM wymaga oceny alternatyw i opisu ryzyk.
* **Zmiana wagi:** dwóch recenzentów dało tu Blocker. Obniżam do Major, bo obaj zaznaczyli, że to wymóg formalny, a zatwierdzone `spec/cart.md` i `spec/fee-calculator.md` też nie mają alternatyw.
* **Rekomendacja:** autor decyduje, czy standard obowiązuje w tym projekcie. Jeśli tak, wystarczy krótka sekcja oparta na wyborach z B1 i B2.

## 🟢 Nit

| Nr | Miejsce | Uwaga | Rekomendacja |
| --- | --- | --- | --- |
| N1 | PN1: „nie jest większa niż” | PN1 dopuszcza sumę zaniżoną; równość zapewnia dopiero PN3 z R7. Nie podano też, że kwoty porównuje się na całkowitych groszach. Jeden recenzent dał Major, czterech Nit. | Zostawić PN1 jako zakaz autora, dopisać jego rolę i sposób porównywania z `spec/fee-calculator.md`. |
| N2 | P3: „jest dozwolona” | Brzmi jak opcja, a według R8 dodatkowa opłata występuje zawsze dla metody `Gotówka`. Jeden recenzent dał Major, trzech Nit. | „Paragon pokazuje opłatę i, jeśli kalkulator ją zwrócił, dodatkową opłatę. Innych opłat nie pokazuje”. |
| N3 | Przykłady 4–7 | Powtarzają przykłady 22, 21, 13 i 9 z `spec/cart.md`, a powód odrzucenia podają tylko numerem reguły (za to drugie jeden recenzent dał Major). | Zostawić jedno odrzucenie przez koszyk z podanym powodem. |
| N4 | „Pytania otwarte”: „4. Co zwraca paragon przy odrzuceniu” | Brakuje pytania 3. **unverified**: jeśli zginęło pytanie z briefu, waga rośnie do Major. | Porównać z `spec/receipt-brief.md` i dopisać los pytania 3 bez przenumerowania. |
| N5 | P1, P8, przykłady 2 i 3 | Kolejność pozycji wynika tylko z przykładu. P8 nie mówi, z czego składa się suma. Opłata 2,88 zł bez wzmianki o R4 wygląda na pomyłkę, choć jest zgodna z R4. | Dopisać K15 do P1, skład sumy do P8 i R4 do przykładu 2. |
| N6 | „Przykłady”: „Czek (spoza słownika)” | Metody są zapisane zwykłym tekstem, a w P3 i sąsiednich specyfikacjach jako kod. | Ujednolicić zapis. |
| N7 | Linia 21: „której tabela nie powtarza”; pytanie 5: „metoda płatności jest zła” | Daty nie podano wcześniej, więc nie ma czego powtarzać. Kalkulator używa określenia „nieznana metoda płatności”. | „Tabela pomija datę wygenerowania (P5)”; „metoda płatności jest nieznana (R10)”. |
| N8 | Nagłówek dokumentu | Brak statusu i daty, które ma `spec/fee-calculator.md`. | „Status: Draft. Pytania otwarte: 9”. |
| N9 | PN1: „Jedna rzecz, która nie może się zdarzyć” | `spec/cart.md`, sekcja „Odłożone”, odkłada to pytanie (nr 11) do E3. Szkic nie mówi, czy PN1 je zamyka. | Autor potwierdza i aktualizuje `spec/cart.md`. |

## Macierz powiązań

Oznaczenia: Z i I to etap 5, C to etap 6, D, S i T to etap 7 (projekt, struktura, styl), E to etap 8.
Uwaga, która dotyczy kilku spraw, występuje w kilku wierszach.

| Pozycja | Surowe uwagi |
| --- | --- |
| B1 | Z2, I1, D-B1, S5, T-M1, E-M1 |
| B2 | Z1, Z3, I2, C1, D-B2, D-B3, S3, T-M6, E-M2 |
| M1 | Z6, I3, D-M5, T-M7, E-M3 |
| M2 | Z8, I1, C4, D-M2, S7, E-M1 |
| M3 | Z5, I1, I4, D-M1, S6, E-M5 |
| M4 | Z9, C3, D-N3, S-N3, T-M2, T-M3 |
| M5 | Z6, D-M4, T-M4, E-M4, E-M5 |
| M6 | Z6, I4, C6, D-N1, S-N2, T-M8, E-M4 |
| M7 | Z3, Z6, C2, D-N2, S-N5, T-N1, E-M4 |
| M8 | Z4, C12, D-B4, S2, E-M2 |
| M9 | I5, D-M6, E-N4 |
| M10 | D-B4, S1, S4 |
| N1 | Z8, C10, D-M3, T-N2, E-N1 |
| N2 | Z9, C8, T-M5, E-N2 |
| N3 | Z9, C5, E-N3 |
| N4 | Z7, C13, D-N4, S-N1, T-N3, E-N5 |
| N5 | C7, C9, C11 |
| N6 | C12, S-N4, T-N4 |
| N7 | T-N5, T-N6 |
| N8 | D-N4, S-N6 |
| N9 | Z10 |

## Czego nie zweryfikowałem

* **Zgodność z briefem.** Nikt nie otwierał `spec/receipt-brief.md`. Nie wiadomo, czy kolumna „Źródło w briefie”, przykłady 1 i 2, cytaty i pytania 1–2 wiernie oddają brief, czy zginęło pytanie 3 i czy brief odpowiada na B1, B2 lub M8.
* **Pokrycie z `docs/e3/ireb.md`.** Pliku nie otwierano, więc nie wiem, które uwagi się z nim powtarzają albo mu przeczą.
* **Kontrakt API.** Nie sprawdzono `spec/openapi.yaml` ani `spec/interface.md`. Mogą już opisywać koszyk, paragon albo nazwy pól.
* **Kod i testy.** Nie sprawdzono, czy kod koszyka zwraca cenę za sztukę ani ile testów zmieniłoby rozszerzenie K13. Katalogów z testami człowieka nie czytano.
* **Cele projektu.** Standard zoom-out wymaga porównania z `README.md` albo `context.md`. Tych plików nie było na liście kontekstu.
* **Gotowość do implementacji.** Etap 9 się nie odbył, bo szkic nie ma planu implementacji.
* **Przepisy.** Nikt nie oceniał, czy paragon spełnia wymagania prawne, np. dla paragonu fiskalnego.
* **Izolacja recenzentów.** Zakaz czytania innych plików był instrukcją, a nie blokadą techniczną. Recenzenci podali listy przeczytanych plików zgodne z zakazem, ale nie sprawdziłem tego w ich logach.
* **Niezależność ocen.** Recenzenci to instancje tego samego modelu. Zgodność kilku z nich nie jest tak mocnym dowodem jak zgodność różnych osób.
