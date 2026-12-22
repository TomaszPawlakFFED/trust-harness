# Checklista EGM Lite: rozstrzygnięcie P20–P24

**Zadanie:** wprowadzić odpowiedzi autora na pytania P20–P24 do specyfikacji i kontraktu OpenAPI.
Zmienia się tylko nazewnictwo. Opłaty, sumy, kody, komunikaty i pola odpowiedzi zostają bez zmian.

**Źródło decyzji:** odpowiedzi autora z 22.12.2026. Sekcji „Decyzje po review (22.12)” nie ma w
[brief.md](spec/brief.md), więc decyzje trafiają do tabeli A, a brief zostaje bez zmian.

| Pytanie | Odpowiedź autora |
| --- | --- |
| P20 | „Kwota koszyka” wszędzie tam, gdzie chodzi o daną wejściową; komunikaty bez zmian |
| P21 | `calculateFee` zostaje nazwą funkcji i `operationId`; w tekście „funkcja `calculateFee`” albo „endpoint” |
| P22 | „Odrzucone wejście”, dodane do słownika |
| P23 | `Blik` |
| P24 | Schemat `Error` zmienia nazwę na `ErrorResponse`; pole `error` zostaje |

## Zmiany w spec/fee-calculator.md

- [x] **Słownik** ([linie 17–26](spec/fee-calculator.md#L17-L26)): dodać hasło „Odrzucone wejście”: wejście,
  dla którego funkcja zwraca błąd z R9–R12. Nieczytelne żądanie (R17) nim nie jest, bo nie dociera do funkcji. (P22)
- [x] **Reguły** ([linia 44](spec/fee-calculator.md#L44), [linie 64–66](spec/fee-calculator.md#L64-L66),
  [linia 79](spec/fee-calculator.md#L79)): „kwota” → „kwota koszyka” w akapicie o dokładności oraz w R12, R9, R11
  i R17. R1 zostaje, bo dotyczy wszystkich kwot. Komunikaty w cudzysłowach zostają. (P20)
- [x] **Tabela pól** ([linie 87–88](spec/fee-calculator.md#L87-L88)): `code` i `error` występują „tylko dla
  odrzuconego wejścia albo nieczytelnego żądania (R17)”. (P22)
- [x] **Przykłady 8–10** ([linie 103–105](spec/fee-calculator.md#L103-L105)): „Błędne wejście” → „Odrzucone
  wejście”. Kwoty i wyniki bez zmian. (P22)
- [x] **Przykłady 5, 6 i 12 oraz lista testów** ([linie 100–101](spec/fee-calculator.md#L100-L101),
  [linia 107](spec/fee-calculator.md#L107), [linie 118–119](spec/fee-calculator.md#L118-L119)): „kwota” → „kwota
  koszyka” w wyjaśnieniach. (P20)
- [x] **Decyzje A1, A2, A6, A9, A11, A17** ([linie 150–166](spec/fee-calculator.md#L150-L166)): w A1 „BLIK” →
  `Blik` (P23), w pozostałych „kwota” → „kwota koszyka” (P20). Sens decyzji bez zmian. A3 zostaje.
- [x] **Nowe decyzje A22–A26** ([po linii 170](spec/fee-calculator.md#L170)): po jednej dla P20–P24, w tej
  kolejności. Treść powtarza odpowiedzi autora z tabeli powyżej, z odsyłaczem (P20)–(P24). Relacja do briefu:
  „Nie dotyczy briefu (tylko nazewnictwo)”. Zaktualizować też [wstęp do
  tabeli](spec/fee-calculator.md#L144-L146). (P20–P24)
- [x] **Pytania otwarte** ([linie 172–185](spec/fee-calculator.md#L172-L185)): usunąć P20–P24 i napisać, że
  otwartych pytań nie ma, a P1–P24 rozstrzygnięto.
- [x] **Status** ([linia 4](spec/fee-calculator.md#L4)): liczba pytań otwartych 5 → 0. Status „Draft” zostaje.

## Zmiany w spec/openapi.yaml

- [x] **Schemat błędu** ([linia 124](spec/openapi.yaml#L124), [linia 215](spec/openapi.yaml#L215)): `Error` →
  `ErrorResponse` w definicji i w odwołaniu. Schematy `EmptyAmountError` itd. zostają. (P24)
- [x] **Opis tego schematu** ([linia 126](spec/openapi.yaml#L126)): „Odrzucone wejście (R9–R12) albo nieczytelne
  żądanie (R17)”. (P22)
- [x] **Opis odpowiedzi 400** ([linia 211](spec/openapi.yaml#L211)): „R9–R13” → „R9–R12”, bo R13 to kolejność
  sprawdzania, a nie przypadek odrzucenia. (P22)
- [x] **Opisy** ([linia 79](spec/openapi.yaml#L79), [linia 147](spec/openapi.yaml#L147),
  [linia 160](spec/openapi.yaml#L160), [linia 173](spec/openapi.yaml#L173), [linia 273](spec/openapi.yaml#L273)):
  „kwota” → „kwota koszyka”. Wartości `const` i klucze przykładów zostają. (P20)

`operationId: calculateFee` zostaje bez zmian (P21).

## Sprawdzenie po zmianach

- [x] `openapi.yaml` jest poprawnym YAML-em, a każde `$ref` i `mapping` prowadzi do istniejącego elementu.
  Sprawdza to skrypt Node z pakietem `yaml` zainstalowanym w katalogu tymczasowym, poza projektem.
- [x] W obu plikach nie ma „BLIK” ani „Błędne wejście”, a w `openapi.yaml` nie ma `schemas/Error'` ani definicji
  `Error:`. P20–P24 nie występują jako pytania otwarte; dozwolone są w A22–A26, we wstępie do tabeli i w zdaniu
  o rozstrzygnięciu P1–P24.
- [x] Każde wystąpienie „kwot” bez „koszyka” dotyczy kwoty w ogóle (np. R1, A3, A14), opłaty lub dodatkowej
  opłaty, dosłownego komunikatu albo klucza przykładu. (P20)
- [x] Porównanie z wersją sprzed zmian: kwoty, kody, komunikaty i wartości przykładów są identyczne.

## Ustalenia i wyłączenia

* `brief.md` nie jest zmieniany.
* Numer wersji w `openapi.yaml` (0.2.0) zostaje, bo autor o nim nie decydował.
* Kod i testy są poza zakresem.
* Raporty z wcześniejszych recenzji zostają bez zmian, bo opisują stan z chwili recenzji.
* Katalog `spec/` nie jest śledzony przez git, więc `git diff` nie pokaże zmian. Przed edycją trzeba zachować kopię
  obu plików jako punkt odniesienia dla recenzji.
* Recenzja checklisty: 4 uwagi (3 × P2, 1 × P3), wszystkie przyjęte i uwzględnione powyżej.
* Niezweryfikowanych założeń i odroczonych testów brak.

## Punkt odniesienia dla recenzji

* Commit początkowy: `6550979`, gałąź `main`.
* Kopie plików sprzed zmian: `C:/Users/Tomasz/AppData/Local/Temp/claude/s/123163070597/scratchpad/baseline/` (`fee-calculator.md`, `openapi.yaml`, `brief.md`).
* Nieśledzone już wcześniej i spoza zadania: `experiments/`, `spec/brief.md` oraz raporty `*_report.md`.

---

### 🔍 Assumption Lifecycle Legend:

- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable evidence to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk accepted and opaque-box empirical test
  strictly scheduled.
