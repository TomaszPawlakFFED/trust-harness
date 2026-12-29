# Etap 6: Comprehension Test

**Cel:** `drafts/receipt.md` (linie 1–64)
**Kontekst:** brak. Recenzent widział tylko szkic i swoją personę.
**Status:** `egm-comprehension`: completed, 0 Blocker, 6 Major, 7 Nit

## What this proposes

Dokument proponuje paragon: zestawienie zakupu pobierane przez API. Pokazuje datę wygenerowania, listę produktów z kosztem za sztukę i za całość, opłaty doliczone do kwoty koszyka oraz sumę. Paragon sam niczego nie liczy: pozycje i kwotę koszyka przepisuje z wyniku koszyka, a opłatę, dodatkową opłatę i sumę z wyniku kalkulatora. Gdy koszyk albo kalkulator odrzuci dane, paragon nie powstaje i całość kończy się odrzuceniem o jeszcze nieustalonej treści. Trzy niezmienniki pilnują, żeby suma nie była zawyżona oraz żeby produkty i kwoty zgadzały się ze źródłami. Dziewięć pytań pozostaje otwartych, m.in. o format daty, treść błędów i pokazywanie kwoty koszyka.

## How the existing system works, per this document

Dokument nie opisuje tego wprost; poniższe wywnioskowałem z reguł i przykładów. Istnieje koszyk, który przyjmuje produkty z liczbą sztuk i zwraca pozycje oraz kwotę koszyka (K13), zachowując kolejność podania (K15, przykład 3). Niektóre koszyki odrzuca: pusty, z produktem „Rower” oraz dwa duże (przykłady 4–7). Istnieje też kalkulator dostępny przez API, który na podstawie kwoty i metody płatności zwraca opłatę, ewentualną dodatkową opłatę (dla gotówki, R8) i sumę. Metodę spoza „słownika” odrzuca (R10).

## Uwagi

### C1. Nie wiadomo, co znaczy „pobrać przez API” - Major

* **Miejsce:** „Reguły”, P2 (linia 11)
* **Cytat:** „Paragon da się pobrać przez API, tak jak opłatę z kalkulatora.”
* **Problem:** nie wiadomo, co jest wejściem (koszyk i metoda płatności, gotowe wyniki czy identyfikator), czy „pobrać” znaczy wygenerować, czy odczytać zapisany paragon, i jaką postać ma odpowiedź.
* **Uzasadnienie:** od tego zależy sens P4 i P5 (czy ponowne pobranie daje nową datę). Żaden przykład ani niezmiennik nie wskazuje P2. Pytania otwarte tego nie obejmują.
* **Zastrzeżenie recenzenta:** unverified, API kalkulatora może opisywać `spec/fee-calculator.md`.

### C2. P1 i PN3 zakładają to, o co pyta pytanie 10 - Major

* **Miejsce:** linie 10, 46, 64
* **Cytat:** „Kwota koszyka na paragonie jest równa kwocie z wyniku koszyka” oraz „Czy pokazywać kwotę koszyka w osobnym wierszu?”
* **Problem:** czytelnik nie wie, czy kwota koszyka na paragonie jest wymaganiem. Przy odpowiedzi „nie” część PN3 traci przedmiot.
* **Uzasadnienie:** brakuje oznaczenia założenia, takiego jak w pytaniu 9 („PN2 zakłada jedno i drugie”).

### C3. P6 nie wymienia liczby sztuk - Major

* **Miejsce:** „Reguły”, P6 (linia 15)
* **Cytat:** „listę produktów, a w kolejnych kolumnach koszt za sztukę i koszt za całość”
* **Problem:** zapis pozycji w linii 22 i PN2 wymagają liczby sztuk. Kto wdroży samą P6, pominie tę kolumnę. Brak nie jest zgłoszony w pytaniach.

### C4. Żaden niezmiennik nie pilnuje kosztów pozycji - Major

* **Miejsce:** „Niezmienniki”, PN3 (linie 46–47)
* **Cytat:** „Te same kwoty.”
* **Problem:** PN3 nie obejmuje kosztu za sztukę ani za całość, a PN2 obejmuje tylko produkty i liczby sztuk.
* **Uzasadnienie:** paragon z błędną ceną pozycji spełnia wszystkie trzy niezmienniki, choć łamie P1. Dokument nie mówi też, że wynik koszyka zawiera oba koszty.
* **Zastrzeżenie recenzenta:** unverified, K13 w `spec/cart.md`.

### C5. Przykłady 4–7 nie podają powodu odrzucenia - Major

* **Miejsce:** „Przykłady” (linie 29–32)
* **Cytat:** „50 × Plecak, 50 × Lampka, 1 × Naklejka”
* **Problem:** powód podaje tylko numer reguły. W przykładzie 7 pasują co najmniej dwa wyjaśnienia: 101 sztuk albo kwota powyżej 10 000,00 zł. W przykładzie 6 nie widać, czy chodzi o liczbę sztuk, a w 5, że „Rower” jest spoza oferty.
* **Uzasadnienie:** przykład ma wyjaśniać regułę, a tu trzeba znać regułę, żeby zrozumieć przykład. Przykład 8 robi to lepiej dopiskiem „(spoza słownika)”.
* **Zastrzeżenie recenzenta:** unverified, treść reguł jest w `spec/cart.md`.

### C6. Pytania 1 i 2 wyglądają na już rozstrzygnięte - Major

* **Miejsce:** linie 53–54
* **Cytat:** „Czy paragon ma jakiś limit pozycji”
* **Problem:** P1 i linia 35 zdają się odpowiadać na pytanie 2: bez wyniku koszyka nie ma paragonu, więc limity koszyka działają automatycznie. Przy pytaniu 1 dokument nie mówi, czy rozstrzyga je koszyk, czy paragon.

### C7. Kolejność pozycji wynika tylko z przykładu - Nit

* **Miejsce:** przykład 3 (linia 28)
* **Cytat:** „Jak w przykładzie 2, ale najpierw Kubek, potem Plecak”
* **Problem:** kolejności nie ma w żadnej regule P, a PN2 o niej nie mówi. Warto dopisać ją do P1 lub PN2.

### C8. „Dozwolona” brzmi jak możliwość - Nit

* **Miejsce:** P3 i P7 (linie 12 i 16)
* **Cytat:** „jest dozwolona”
* **Problem:** P7 i PN3 wskazują na obowiązek. Jednoznaczniej: „paragon ją pokazuje”.

### C9. P8 nie mówi, czego to suma - Nit

* **Miejsce:** P8 (linia 17)
* **Cytat:** „Paragon pokazuje sumę.”
* **Problem:** skład sumy trzeba odczytać z przykładu 1 lub PN1.

### C10. Nie wyjaśniono, po co są i PN1, i PN3 - Nit

* **Miejsce:** PN1 i PN3 (linie 42 i 46)
* **Cytat:** „nie jest większa niż”
* **Problem:** PN3 wymaga równości, a PN1 tylko górnej granicy. Czytelnik może uznać, że suma zaniżona jest dopuszczalna.

### C11. Opłata 2,88 zł wygląda na pomyłkę - Nit

* **Miejsce:** przykład 2 (linia 27)
* **Cytat:** „opłata 2,88 zł”
* **Problem:** 2% z 143,56 zł to 2,8712 zł, czyli 2,87 zł przy zwykłym zaokrągleniu. Brak wzmianki o zaokrąglaniu w górę.
* **Zastrzeżenie recenzenta:** unverified, `spec/fee-calculator.md`.

### C12. Brak wstępu, a „słownik” jest niejasny - Nit

* **Miejsce:** wstęp i przykład 8 (linie 1–6 i 33)
* **Cytat:** „Czek (spoza słownika)”
* **Problem:** nie ma zdania, czym jest paragon, dla kogo i czy to dokument fiskalny. „Słownik” może się mylić z podlinkowanym glossary; prawdopodobnie chodzi o listę metod płatności.
* **Zastrzeżenie recenzenta:** unverified, `spec/glossary.md`.

### C13. Numeracja i styl pytań - Nit

* **Miejsce:** „Pytania otwarte” (linie 53–58)
* **Cytat:** „Nie pamiętam czy zgadzamy się”
* **Problem:** brakuje pytania 3. Pytania 1–2 są w pierwszej osobie, bez wskazania, kto pyta i kto odpowiada, i mają błędy językowe („powienien miec”). Jeśli to dosłowny cytat z briefu, warto to zaznaczyć.

## Czego recenzent nie zweryfikował

* `spec/receipt-brief.md`: zgodność reguł, przykładów i cytatów oraz los pytania 3.
* `spec/cart.md`, `spec/fee-calculator.md` i `spec/glossary.md`: na tym etapie celowo niedostępne.
* Działanie linków.
