# Etap 7: Critic Review

- **Cel:** `drafts/cart.md`, `FeatureRange` 1–60
- **Kontekst:** `spec/glossary.md`, `spec/fee-calculator.md`
- **Recenzenci:** `egm-design` i `egm-structural` (standard `feature-spec-standard`), `egm-style`
- **Failed Reviewers:** brak

Uwagi są skrócone przez prowadzącego recenzję. Oceny ważności pochodzą od recenzentów.

## egm-design (2 Blocker, 5 Major, 5 Nit)

| Nr | Ważność | Miejsce | Uwaga | Pokrycie w pytaniach |
| --- | --- | --- | --- | --- |
| D1 | Blocker | K3, K4 | Kalkulator odrzuca ok. 90% zakresu z K4, a także pojedynczy Kubek, Notes i Naklejkę. Żadna reguła nie mówi, co wtedy widzi klient. Czy rozbieżność jest zamierzona? Jeśli tak, kto i kiedy informuje klienta? | 4 |
| D2 | Blocker | K2 „cena produktu × liczba sztuk”, „zależą od odpowiedzi na pytania 1–3” | Od odpowiedzi zależy też, czy K4 może zadziałać (martwa przy limicie do 84 sztuk w koszyku lub 41 sztuk każdego produktu). Słownik już dopuszcza kilka sztuk w pozycji. | 1–3, 6, 7 |
| D3 | Major | KN3 „bez zaokrąglania” | Brak reguły dokładności odpowiadającej A14. 50 × Naklejka = 55,00 zł mieści się w R2, ale `1.1 * 50` daje `55.00000000000001` i kalkulator odrzuci to według R9. | brak |
| D4 | Major | „Każdy niezmiennik obowiązuje dla każdego poprawnego koszyka.” | Implementacja zwracająca zawsze 100,00 zł spełnia KN1–KN3. KN1 to prawie tautologia. „Poprawny koszyk” nie ma definicji. Propozycje: przyrost o cenę sztuki; odrzucenie wtedy i tylko wtedy, gdy suma przekracza maksimum; kolejność nie wpływa na odrzucenie. | częściowo 11 |
| D5 | Major | Sekcja „Reguły” | Brak formy: funkcja, endpoint czy stan; oznaczenie produktu; pola wyniku. Nie zapisano, że cena pochodzi wyłącznie z katalogu. Czy wielkość liter w nazwie produktu ma znaczenie? | częściowo 9, 10 |
| D6 | Major | Pytanie 8 „równą 0, ujemną, ułamkową albo niepodaną” | Lista nie obejmuje `NaN`, nieskończoności, tekstu ani bardzo dużych liczb. `NaN > 10000` to fałsz, więc taki koszyk omija K4. 100 × Plecak i −50 × Plecak daje 5950,00 zł. 0,5 × Naklejka daje 0,55 zł, czego KN3 nie wykryje. Brak kolejności sprawdzania (wzór: R13). | 8, 10 |
| D7 | Major | Struktura dokumentu | Brak alternatyw, ryzyk, celu i zakresu wymaganych przez standard. | brak |
| D8 | Nit | Przykład 9 | Próg 10 001,00 zł przeszedłby przykłady 8 i 9. Najbliższa kwota nad maksimum to 10 000,02 zł: 82 × Plecak, 2 × Kubek, 12 × Notes, 39 × Naklejka. | zależy od 1–3 |
| D9 | Nit | K3 | Dosłownie dopuszcza 0,00 zł. Pytanie 4 nie wymienia tego przypadku. | 5 |
| D10 | Nit | K1 „Katalog zawiera pięć produktów.” | Czy katalog i ceny są stałe, czy to dane? | brak |
| D11 | Nit | Tabela „Przykłady” | Odsyłacz do pytania 4 mają tylko przykłady 3 i 7, brakuje go przy 4 i 8. | 4 |
| D12 | Nit | Nagłówek dokumentu | Brak statusu, daty i liczby otwartych pytań. | brak |

## egm-structural (1 Blocker, 5 Major, 5 Nit)

| Nr | Ważność | Miejsce | Uwaga | Pokrycie w pytaniach |
| --- | --- | --- | --- | --- |
| S1 | Blocker | Cały dokument | Brak oceny alternatyw, obowiązkowej w `feature-spec-standard`. `fee-calculator.md` też jej nie ma. Czy ten standard ma obowiązywać w całości przy tak małej specyfikacji? | częściowo 4 i 6 |
| S2 | Major | „# Specyfikacja: koszyk” | Brak opisu problemu, celu i zakresu. | brak |
| S3 | Major | Cały dokument | Brak kontraktu wejścia i wyniku oraz miejsca w przepływie. Tekst `"143.56"` kalkulator odrzuci według R9, a 14356 (grosze) według R11. | częściowo 10 |
| S4 | Major | Cały dokument | Brak sekcji ryzyk. Rozjazd zakresów jest tylko w pytaniu 4, więc po jego zamknięciu ryzyko może zniknąć z dokumentu. | 4, 11 |
| S5 | Major | „dla każdego poprawnego koszyka” | Brak definicji poprawnego i odrzuconego koszyka. Test KN1 może sam odfiltrować koszyki ponad maksimum i przejść mimo błędu. | częściowo 5, 8, 9 |
| S6 | Major | Tabela „Reguły”, K1–K4 | Nie podano pochodzenia reguł. Kalkulator oznacza je jako „D” i „A”. | brak |
| S7 | Nit | „Przykłady 4 i 6–9 […] pytania 1–3” | Limit liczby pozycji lub sztuk może objąć też przykład 5. Pominięto pytania 6 i 7. | 6, 7 |
| S8 | Nit | Kolumna „Wyjaśnienie” | Brak odsyłaczy: 4 i 8 do pytania 4, 9 do pytania 10. | 4, 10 |
| S9 | Nit | K4 „Koszyk, który przekracza to maksimum” | Według słownika koszyk to lista, a nie kwota. Zdanie można wziąć za limit sztuk. | brak |
| S10 | Nit | Wiersze 1–3 | Brak metryczki (autor, status, data). | brak |
| S11 | Nit | „## Pytania otwarte” | Brak stałych oznaczeń i wskazania, które pytania blokują. Usunięcie pytania przesunie numery. | cała sekcja |

## egm-style (0 Blocker, 4 Major, 7 Nit)

| Nr | Ważność | Miejsce | Uwaga | Pokrycie w pytaniach |
| --- | --- | --- | --- | --- |
| T1 | Major | „dla każdego poprawnego koszyka” | Pojęcie bez definicji. Czy „poprawny” znaczy „nieodrzucony”? | częściowo 5, 8, 9 |
| T2 | Major | „zależą od odpowiedzi na pytania 1–3” | Lista zależnych przykładów jest za wąska, a pytania 6 i 7 są pominięte. | 1–3, 6, 7 |
| T3 | Major | „ale patrz pytanie 4” (przykłady 3 i 7) | Zastrzeżenia brakuje przy 4 i 8. Propozycja: jedno zdanie nad tabelą dla przykładów 3, 4, 7 i 8. | 4 |
| T4 | Major | „Przykład 1 pochodzi z briefu.” | Nie wiadomo, skąd są przykłady 2–9 i czy ktoś je zatwierdził. | 12 |
| T5 | Nit | K4 | „Koszyk” użyty w znaczeniu kwoty. Propozycja: „Koszyk, którego kwota przekracza to maksimum, jest odrzucany.” | brak |
| T6 | Nit | K3 | Wygląda na odpowiedź w sprawie pustego koszyka. | 5, 8 |
| T7 | Nit | KN3 | „Bez zaokrąglania”: zakaz zaokrąglania czy uwaga, że nie jest potrzebne? | brak |
| T8 | Nit | Pytanie 10 „Który z nich” | Niejasny zaimek; koszyk jest listą i niczego nie zwraca. | 10 |
| T9 | Nit | Pytania 1–3 | Niejasne bez pytań 6 i 7; dodać odsyłacze. „Ilość” zamiast „liczba”. | 6, 7 |
| T10 | Nit | Pytanie 11 | Niezrozumiałe bez briefu. Czy odpowiedź ma się stać niezmiennikiem? | 11 |
| T11 | Nit | Wiersze 1–3 | Brak wstępu, statusu i zakresu. | brak |

## Sprawdzenie prowadzącego (skrypt Node)

- `1.1 * 50` = `55.00000000000001`.
- Koszyk z D8 daje 10 000,02 zł. Wszystkie ceny mają parzystą liczbę groszy, więc 10 000,01 zł jest nieosiągalne.
- Wyliczenia z D6 (5950,00 zł; 0,55 zł; `NaN > 10000` to fałsz) się zgadzają.
