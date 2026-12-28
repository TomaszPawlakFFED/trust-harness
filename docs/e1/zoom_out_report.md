# Etap 5: Initial Zoom Out Review

- **Cel:** `drafts/cart.md` (cały plik)
- **Kontekst:** `spec/glossary.md`, `spec/fee-calculator.md`
- **Recenzenci:** `egm-zoom-out` (standard `zoom-out-standard`), `egm-inventive-catalyst` (tryb REVIEW)
- **Failed Reviewers:** brak

Uwagi są skrócone przez prowadzącego recenzję. Oceny ważności pochodzą od recenzentów.
Dopiski „Sprawdzenie” pochodzą od prowadzącego.

## egm-zoom-out

Werdykt recenzenta: niegotowe do implementacji. 1 Blocker, 4 Major, 4 Nit.

| Nr | Ważność | Miejsce | Uwaga | Pokrycie w pytaniach |
| --- | --- | --- | --- | --- |
| Z1 | Blocker | K3 „Kwota koszyka nie ma minimum.”, K4 „najwyżej 10 000,00 zł” | Koszyk uznaje za poprawne kwoty, których kalkulator nie przyjmie (R2: 50,00–1000,00 zł). K4 nie zatrzymuje żadnego koszyka, którego nie zatrzymałoby R2; zmienia tylko to, kto odrzuca. Czy 10 000,00 zł jest zamierzone? Czy limitu ma pilnować jeden komponent? | 4, dochodzi pytanie o cel K4 |
| Z2 | Major | Początek dokumentu, przed „## Reguły” | Brak celu, statusu i zakresu („Poza zakresem”). Czy koszyk tylko liczy kwotę gotowej listy, czy także nią zarządza? | brak |
| Z3 | Major | Kolumna „Kwota koszyka albo odrzucenie” | Nieokreślone wejście, wynik i forma: czy zwracane są też pozycje potrzebne paragonowi, czy to funkcja czy endpoint, czy cena zawsze pochodzi z K1. | częściowo 9 i 10 |
| Z4 | Major | KN3 „dokładnie pełnym groszem, bez zaokrąglania” | Nie podano jednostki ani sposobu liczenia. Brak odwołania do R1 i A14. | brak |
| Z5 | Major | „Przykłady 4 i 6–9 […] zależą od odpowiedzi na pytania 1–3.” | Od odpowiedzi zależą też K4 i KN1. Gdy każdy produkt można wybrać raz, najwyższa kwota to 238,16 zł i K4 jest nieosiągalna. | 1–3, 6, 7; zależność reguł nieopisana |
| Z6 | Nit | K3 „Kwota koszyka nie ma minimum.” | Czytana dosłownie dopuszcza 0,00 zł, czyli niejawnie odpowiada na otwarte pytanie 5. | 5 |
| Z7 | Nit | KN1 | Powtarza K4 razem z liczbą; po zmianie limitu mogą się rozjechać. | brak |
| Z8 | Nit | Pytania 1–3 i 6–10 | Pytania się nakładają: 1 i 6 to jedna decyzja, 2, 3 i 7 druga. Dla 8–10 jest wzorzec w kalkulatorze (R13, R15). | 6 i 7 to sygnalizują |
| Z9 | Nit | Tabela w sekcji „Przykłady” | Separator ma rzekomo 6 kolumn przy 5 w nagłówku. | brak |

**Sprawdzenie Z9: uwaga błędna, odrzucona.** Nagłówek, separator i wszystkie wiersze mają po 5 kolumn (policzone skryptem).

## egm-inventive-catalyst

Dwa fałszywe kompromisy (I1, I2), jedna ukryta zależność (I3) i dwa nity.

| Nr | Ważność | Miejsce | Uwaga | Pokrycie w pytaniach |
| --- | --- | --- | --- | --- |
| I1 | Major | K3, K4 | Słowo „poprawny” łączy dwa warunki: „kwotę da się policzyć” i „kwotę przyjmie kalkulator”. Dotyczy przykładów 3, 4, 7 i 8. Czy zakresy mają być równe? Jeśli nie, czy koszyk ma z góry informować o odrzuceniu przez kalkulator? | 4 |
| I2 | Major | KN3, K2, przykład 4 | Przy liczeniu w złotych na `number` trzeba złamać KN3 albo zaokrąglić. Całkowite grosze usuwają ten wybór. Czy A14 obowiązuje też koszyk? W jakiej jednostce zwraca kwotę? | brak |
| I3 | Major | „zależą od odpowiedzi na pytania 1–3” | Limit sztuk może unieważnić K4, KN1 i górną część pytania 4. Czy limit sztuk ma zastąpić K4, czy działać obok? | zależność nieopisana |
| I4 | Nit | KN1–KN3 | Funkcja zwracająca zawsze 0,00 zł spełnia wszystkie niezmienniki. Funkcja odrzucająca wszystko też ich nie łamie. Propozycje: dodanie sztuki podnosi kwotę dokładnie o cenę; odrzucenie z K4 wtedy i tylko wtedy, gdy suma z K2 przekracza maksimum. | brak |
| I5 | Nit | K4 „jest odrzucany” | Nie wiadomo, czy odrzucenie to brak wyniku dla gotowej listy, blokada dodania sztuki czy utrata koszyka. | częściowo 10 |

Skutki limitu sztuk (I3):

| Limit | Najwyższa możliwa kwota | Skutek |
| --- | --- | --- |
| 1 sztuka każdego produktu | 238,16 zł | K4 nieosiągalna |
| do 4 sztuk każdego produktu | 952,64 zł | Znika górna część pytania 4 |
| do 41 sztuk każdego produktu | 9764,56 zł | K4 nieosiągalna |
| do 8 sztuk w koszyku | 952,00 zł | Znika górna część pytania 4 |
| do 84 sztuk w koszyku | 9996,00 zł | K4 nieosiągalna |

## Sprawdzenie (skrypt Node, liczenie na groszach i na `number`)

- Kwoty we wszystkich 9 przykładach i w tabeli limitów się zgadzają.
- `3 * 1.10` = `3.3000000000000003`: potwierdzone.
- Problem występuje też w zakresie R2: 3 × Kubek (`3 * 24.56`) = `73.67999999999999`. Według R9 kalkulator odrzuci taką kwotę, choć 73,68 zł jest poprawne.
- KN2 też jest zagrożony: 1 × Plecak, 2 × Kubek, 3 × Naklejka daje w jednej kolejności `171.42000000000002`, a w odwrotnej `171.42`.
