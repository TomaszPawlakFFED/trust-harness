Status: resolved

# Goldfish Annotated Review Report

## Decyzje autora (2026-12-22, tryb interactive breakdown)

Tam, gdzie decyzja różni się od propozycji poniżej, obowiązuje decyzja. Numery wierszy w raporcie dotyczą wersji sprzed zmian.

| Uwaga | Decyzja |
| --- | --- |
| K1 | Dodano kolejność błędów i brakujące komunikaty (R9, R10, R13, A9) |
| K7 | Projekt ćwiczebny, dopisano zdanie we wstępie |
| K2 | Rozstrzygnięto: funkcja TypeScript bez HTTP, błąd jako pole w wyniku bez kodu (R14, A10) |
| K3 | Zaakceptowano |
| K4 | Zaakceptowano |
| K5 | Rozstrzygnięto: wartość niepodana, `null` i `""` to brak kwoty (R12, A11) |
| K6 | Zaakceptowano, z dodanym przypadkiem łamiącym kilka reguł |
| K8 | Zaakceptowano w nowej wersji, bo P4 i P6 zostały zamknięte |
| K9 | Zaakceptowano |
| K10 | Rozstrzygnięto: wielkość liter nie ma znaczenia (R3, A12) |
| K11 | Zaakceptowano |
| K13 | Zaakceptowano, R9 z uwzględnieniem K1 |
| X1 | Pominięto za zgodą autora |

**Target:** `spec/fee-calculator.md` (`full file`)
**Źródło uwag:** `consolidated_review_report.md` (K1–K14 i rekomendacje odrzucone)

| Kategoria | Liczba | Uwagi |
| --- | --- | --- |
| ESCALATE (potrzebna wiedza autora) | 2 | K1, K7 |
| PROPOSE FIX | 10 | K2–K6, K8–K11, K13 |
| CONTEST | 1 | X1 |
| DECLINE | 8 | K12, K14, X2–X7 |

K1 to trafna uwaga. Oznaczenie ESCALATE oznacza tu, że poprawka wymaga decyzji, której nie ma w żadnym pliku.

## Prioritized Findings & AI Suggestions

### K1. Ścieżka błędu nie jest jednoznaczna [`egm-zoom-out`, `egm-design`] - Severity: Major
* **Affected Scope:** [Lines 107-115](spec/fee-calculator.md#L107-L115) (Pytania otwarte: P4, P6, P9)
* **Discrepancy Description:** Dla 10,567 zł pasują R9 i R11, więc dwie zgodne implementacje mogą zwrócić różne komunikaty. Brak metody i kwota `"abc"` nie mają komunikatu.
* **Rationale:** Obsługi błędów nie da się jednoznacznie zaimplementować ani przetestować.
* ***AI Suggestion:*** ESCALATE
* ***Justification:*** Wpisanie odpowiedzi bez autora byłoby wymyśloną regułą. Pytania są już w dokumencie.
* ***Proposed Edit:*** Brak do czasu decyzji. Pytania do autora:
  1. W jakiej kolejności sprawdzać błędy? Propozycja: R12, R9, R11, R10, zwracany tylko pierwszy.
  2. Jaki komunikat dla braku metody? Propozycja: „Nieznana metoda płatności”.
  3. Jaki komunikat dla kwoty `"abc"`? Propozycja: „Liczba nie spełnia warunku”.

### K7. Zgodność z prawem dopłat za metodę płatności [`egm-design`, `egm-zoom-out`] - Severity: Major (etap 7), Nit (etap 8)
* **Affected Scope:** [Lines 35-37](spec/fee-calculator.md#L35-L37) (R3, R5)
* **Discrepancy Description:** Dopłaty za metodę płatności mogą być ograniczone przepisami. **Unverified.**
* **Rationale:** Istotne tylko dla prawdziwego sklepu.
* ***AI Suggestion:*** ESCALATE
* ***Justification:*** Żaden plik nie mówi, czy to projekt ćwiczebny, czy prawdziwy sklep.
* ***Proposed Edit:*** Brak. Pytanie do autora: czy to projekt ćwiczebny?

### K2. Nie wiadomo, czym jest „API” [`egm-zoom-out`, `egm-comprehension`] - Severity: Major
* **Affected Scope:** [Lines 4, 109-110](spec/fee-calculator.md#L109-L110) (Status, P4)
* **Discrepancy Description:** Kalkulator może być funkcją TypeScript albo usługą HTTP.
* **Rationale:** Od tego zależą forma błędu i nazwy pól.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Tej luki nie ma na liście pytań. Poprawka dodaje pytanie, a nie odpowiedź.
* ***Proposed Edit:***
    * Location: Status
    * Change: „Draft. Pytania otwarte dotyczą tylko obsługi błędów i kształtu API, nie obliczania opłaty”
    * Location: P4
    * Change: „**P4. Czym jest API kalkulatora i jaka jest techniczna forma błędu?** Nie wiadomo, czy kalkulator jest funkcją w kodzie, czy usługą HTTP. Komunikaty są ustalone (R9–R12), ale nie wiadomo, czy błąd jest wyjątkiem, czy polem w odpowiedzi, i czy ma kod.”

### K3. Wymóg dokładności jest za wąski [`egm-zoom-out`] - Severity: Major
* **Affected Scope:** [Lines 40-41, 80-81](spec/fee-calculator.md#L40-L41) (Obliczanie opłaty, Niezmienniki)
* **Discrepancy Description:** Zdanie nie obejmuje dodawania (R7) ani sprawdzania miejsc po przecinku (R9). Test zaokrąglający do groszy przepuści błędną opłatę 7,178 zł.
* **Rationale:** Błąd o ułamek grosza może przejść testy.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Doprecyzowuje R1, R4 i R7 bez nowej reguły biznesowej.
* ***Proposed Edit:***
    * Location: akapit pod R6
    * Change: „Zaokrąglenie z R4 dotyczy dokładnego wyniku mnożenia. Błąd reprezentacji liczb w programie nie może zmienić opłaty ani sumy, ani spowodować odrzucenia kwoty zgodnej z R1.”
    * Location: wstęp do niezmienników
    * Change: „Każdy niezmiennik obowiązuje dla każdego poprawnego wejścia. W testach należy porównywać kwoty dokładnie, bez tolerancji. Przeliczenie na grosze nie może ukryć ułamków grosza: opłata 7,178 zł to błąd, a nie 718 groszy.”

### K4. „Liczy się wartość, nie zapis” leży poza regułami [`egm-structural`, `egm-style`, `egm-comprehension`] - Severity: Major
* **Affected Scope:** [Lines 33, 104-105](spec/fee-calculator.md#L104-L105) (R1, Skutek A3)
* **Discrepancy Description:** Czytelnik samego R9 może odrzucić `143.560`, a dokument każe je przyjąć.
* **Rationale:** Zachowanie kalkulatora powinno wynikać z numerowanej reguły.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Treść zostaje ta sama, zmienia się miejsce.
* ***Proposed Edit:***
    * Location: R1, po „np. `143.56`”
    * Change: dodać „Liczy się wartość po odczycie, nie zapis: `143.5` to 143,50 zł, a `143.560` to 143,56 zł”
    * Location: akapit „Skutek A3”
    * Change: usunąć

### K5. „Brak kwoty” jest niejednoznaczny [`egm-comprehension`, `egm-style`] - Severity: Major
* **Affected Scope:** [Lines 59, 111-112](spec/fee-calculator.md#L111-L112) (R12, P6)
* **Discrepancy Description:** Nie wiadomo, czy obejmuje brak pola, `null` i `""`.
* **Rationale:** Dwie osoby mogą napisać różne testy.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Autor tego nie ustalił, więc poprawka dodaje pytanie.
* ***Proposed Edit:***
    * Location: P6, na końcu
    * Change: dodać „Czy `null` i pusty tekst `""` to też brak kwoty z R12?”

### K6. Granice zakresu i R12 nie mają przykładu [`egm-design`, `egm-zoom-out`] - Severity: Major (etap 7), Nit (etap 8)
* **Affected Scope:** [Lines 61-76](spec/fee-calculator.md#L61-L76) (Przykłady)
* **Discrepancy Description:** Implementacja przyjmująca 49,99 zł i 1000,01 zł przejdzie wszystkie przykłady.
* **Rationale:** Niezmienniki dotyczą tylko poprawnego wejścia, więc tego nie wykryją.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Limit 10 przykładów zostaje zachowany.
* ***Proposed Edit:***
    * Location: pod tabelą przykładów
    * Change: dodać „Osobnych testów wymagają też przypadki spoza tabeli: 49,99 zł i 1000,01 zł (R11) oraz brak kwoty (R12).”

### K8. A4 i A6 zamykają P4 i P6 tylko częściowo [`egm-comprehension`, `egm-structural`, `egm-style`] - Severity: Nit
* **Affected Scope:** [Line 91](spec/fee-calculator.md#L91) (Decyzje podjęte po briefie)
* **Discrepancy Description:** P4 i P6 wyglądają na zamknięte i otwarte naraz.
* **Rationale:** Nowy czytelnik nie wie, co rozstrzygnięto.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Jedno zdanie usuwa niejasność.
* ***Proposed Edit:***
    * Location: po pierwszym zdaniu sekcji
    * Change: dodać „A4 i A6 zamykają P4 i P6 tylko częściowo; reszta jest w pytaniach otwartych.”

### K9. „Opłata” oznacza wynik pośredni i końcowy [`egm-structural`, `egm-comprehension`] - Severity: Nit
* **Affected Scope:** [Lines 36-38](spec/fee-calculator.md#L36-L38) (R4–R6)
* **Discrepancy Description:** Reguły nazywają wejście słowem, które słownik rezerwuje dla wyniku.
* **Rationale:** Reguły powinny używać pojęć ze słownika.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Zmiana słów bez zmiany obliczeń.
* ***Proposed Edit:***
    * Location: R4
    * Change: „Opłatę naliczoną zaokrągla się w górę…”
    * Location: R5
    * Change: „Opłata minimalna wynosi 2,00 zł: niższą zaokrągloną opłatę naliczoną podnosi się do 2,00 zł…”
    * Location: R6
    * Change: „Opłata maksymalna wynosi 20,00 zł: wyższą zaokrągloną opłatę naliczoną obniża się do 20,00 zł…”

### K10. Wielkość liter w metodach płatności [`egm-comprehension`, `egm-design`] - Severity: Nit
* **Affected Scope:** [Lines 111-112](spec/fee-calculator.md#L111-L112) (P6)
* **Discrepancy Description:** Nie wiadomo, czy `karta` i `BLIK` to nieznane metody.
* **Rationale:** Od tego zależy zastosowanie R10.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Poprawka dodaje pytanie, a nie odpowiedź.
* ***Proposed Edit:***
    * Location: P6, na końcu
    * Change: dodać „Czy zapis inną wielkością liter, np. `karta` lub `BLIK`, to nieznana metoda z R10?”

### K11. Brak treści zmienianej decyzji [`egm-comprehension`] - Severity: Nit
* **Affected Scope:** [Lines 95, 98](spec/fee-calculator.md#L95-L98) (A1, A4)
* **Discrepancy Description:** Bez briefu nie widać, co było sprzeczne i co się zmieniło.
* **Rationale:** Dokument powinien być zrozumiały samodzielnie.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Wystarczy po jednym krótkim dopisku.
* ***Proposed Edit:***
    * Location: A1, ostatnia kolumna
    * Change: „Rozstrzyga sprzeczność: D1 podaje 0% dla BLIK-a, a D6 minimum 2 zł bez wyjątków”
    * Location: A4, ostatnia kolumna
    * Change: „**Zmienia D7**, która przewidywała tu ogólny błąd z R9”

### K13. Redakcja [`egm-style`] - Severity: Nit
* **Affected Scope:** [Lines 34, 56, 86-87, 99, 101](spec/fee-calculator.md#L34) (R2, R9, N3, A5, A7)
* **Discrepancy Description:** Powtórzenia i nieprecyzyjne słowa.
* **Rationale:** Krótsze zdania i symbole, które nie mylą się z numerami decyzji.
* ***AI Suggestion:*** PROPOSE FIX
* ***Justification:*** Bez zmiany znaczenia. „Draft” i znak minus zostają bez zmian.
* ***Proposed Edit:***
    * R2: „Kwota koszyka wynosi od 50,00 zł do 1000,00 zł włącznie (D5).”
    * R9: „Kwota ujemna albo kwota z więcej niż 2 miejscami po przecinku (D7)”
    * N3: symbole A i B zamienić na *x* i *y*
    * A5: „jest zwracana jako osobna pozycja” zamiast „jest pokazana jako osobna pozycja”
    * A7: „Wyjaśnia D4” zamiast „Potwierdza D4”

### X1. Brak sekcji o alternatywach [`egm-design`] - Severity: Major
* **Affected Scope:** cały dokument
* **Discrepancy Description:** Standard feature-spec wymaga oceny alternatyw.
* **Rationale:** Specyfikacja podaje wybór, ale nie powód.
* ***AI Suggestion:*** CONTEST
* ***Justification:*** Dokument zapisuje reguły biznesowe, a nie wybór rozwiązania. Rozważane opcje są w `spec/brief.md` (np. decyzja 3: grosze albo złote) i w tabeli A1–A8. Brief nie podaje powodów, więc sekcja wymagałaby ich wymyślenia. `egm-structural` też zaleca jej nie dodawać.
* ***Proposed Edit:*** Brak.

### DECLINE (wszystkie Nit)

| Nr | Uwaga | Powód |
| --- | --- | --- |
| K12 | „Odrzucone” i „błędne” wejście | Autor sam wymagał przykładów „błędnych wejść”; etykieta odpowiada temu wymaganiu |
| K14 | R8 powiela kwotę opłaty | Wynika z D8 i A5 |
| X2 | Dodatkowe kombinacje w P9 i opis blokad (część K1) | P9 jest już ogólne |
| X3 | Nota o działaniu limitów | Wynika z R3, R5 i R6 |
| X4 | Przykład 150,00 zł w R4 | R4 mówi to wprost |
| X5 | Motywacja biznesowa | Brief jej nie podaje |
| X6 | Zmiana układu sekcji | Układ ustalił autor |
| X7 | Komunikaty w tabeli decyzji | Dwa miejsca do utrzymania |

Ogólny postulat sekcji ryzyk (`egm-design`, Major) jest ujęty w K7, bo to jedyne wskazane ryzyko.
