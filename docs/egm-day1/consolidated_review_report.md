# Raport zbiorczy: `spec/fee-calculator.md`

**Data:** 2026-12-22. **Tryb:** bez przerw, etapy 5–8. **Kontekst:** `spec/brief.md`.

**Wynik:** 🔴 0 blokerów, 🟡 5 poważnych, 🟢 9 drobnych, 8 rekomendacji odrzuconych.

Obliczanie opłaty jest jednoznaczne i spójne z przykładami 1–6 oraz N1–N3. Obsługa błędów i kształt API wymagają decyzji autora przed implementacją.

## Status recenzji

| Etap | Recenzenci | Status |
| --- | --- | --- |
| 5 | `egm-zoom-out`, `egm-inventive-catalyst` | completed |
| 6 | `egm-comprehension` | completed |
| 7 | `egm-design`, `egm-structural`, `egm-style` | completed |
| 8 | `egm-zoom-out` | completed |
| 9 | gotowość do implementacji | not run: dokument nie ma planu implementacji |

Rachunki sprawdzono ręcznie, bez uruchamiania kodu.

## 🟡 Poważne

Wszystkie cytaty pochodzą z `spec/fee-calculator.md`.

### K1. Ścieżka błędu nie jest jednoznaczna. Wymaga decyzji autora
* **Miejsce:** „Pytania otwarte”: P4, P6, P9.
* **Problem:** Dla 10,567 zł pasują R9 i R11, więc dwie zgodne implementacje mogą zwrócić różne komunikaty. Brak metody i kwota `"abc"` nie mają komunikatu.
* **Działanie:** Autor ustala kolejność sprawdzania, brakujące komunikaty i formę błędu.
* **Propozycja recenzenta (niezatwierdzona):** zwracać pierwszy błąd w kolejności R12, R9, R11, R10; brak metody jako R10; kwota niebędąca liczbą jako R9.

### K2. Nie wiadomo, czym jest „API”. Wymaga decyzji autora
* **Miejsce:** R1 „W API kwota jest liczbą JSON”; P4, P10.
* **Problem:** Kalkulator może być funkcją TypeScript albo usługą HTTP. Od tego zależą forma błędu i nazwy pól. Repozytorium nie ma warstwy HTTP.
* **Działanie:** Dopisać pytanie do P4. Najprostsza opcja to czysta funkcja.

### K3. Wymóg dokładności jest za wąski, a wskazówka testowa może ukryć błąd
* **Miejsce:** „Zaokrąglenie z R4 dotyczy dokładnego wyniku mnożenia”; „bez tolerancji, np. po przeliczeniu na grosze”.
* **Problem:** Zdanie nie obejmuje dodawania (R7) ani sprawdzania miejsc po przecinku (R9). Test zaokrąglający do groszy przepuści błędną opłatę 7,178 zł w przykładzie 2.
* **Działanie:** Rozszerzyć wymóg na sumę i odrzucanie kwot. Dopisać, że przeliczenie w teście nie może ukryć ułamków grosza.

### K4. Zasada „liczy się wartość, nie zapis” leży poza regułami
* **Miejsce:** „Skutek A3: liczba JSON nie przechowuje końcowych zer”; R1; R9.
* **Problem:** Czytelnik samego R9 może odrzucić `143.560`, a dokument każe je przyjąć.
* **Działanie:** Przenieść zasadę do R1 jako jedno zdanie i usunąć akapit pod tabelą decyzji.
* **Waga:** etap 7 Major, etapy 6 i 8 Nit. Przyjęto wyższą.

### K5. „Brak kwoty” jest niejednoznaczny. Wymaga decyzji autora
* **Miejsce:** R12 „Brak kwoty (A6)”; P6.
* **Problem:** Nie wiadomo, czy obejmuje brak pola, `null` i `""`.
* **Działanie:** Dopisać te przypadki do P6.
* **Waga:** etap 6 i `egm-style` Major, `egm-design` i etap 8 Nit. Przyjęto wyższą.

## 🟢 Drobne

* **K6.** Pod przykładami dopisać, że 49,99 zł, 1000,01 zł i brak kwoty wymagają osobnych testów. Bez tego błędna implementacja może przejść wszystkie przykłady. Limit 10 przykładów zostaje. (`egm-design`: Major; etap 8 obniżył wagę, bo reguła R11 jest jednoznaczna)
* **K7.** Zgodność z prawem dopłat za metodę płatności (R3, R5): **unverified**, recenzenci podali przepisy z pamięci. Istotne tylko dla prawdziwego sklepu. (`egm-design`: Major; etap 8: Nit)
* **K8.** Dopisać, że A4 i A6 zamykają P4 i P6 tylko częściowo.
* **K9.** W R4 użyć „opłatę naliczoną”, w R5 i R6 „zaokrągloną opłatę naliczoną”.
* **K10.** Dopisać do P6 pytanie, czy `karta` i `BLIK` to nieznane metody.
* **K11.** W A1 i A4 dodać po kilka słów o sprzecznej lub zmienianej decyzji.
* **K12.** Ujednolicić „odrzucone” i „błędne” wejście.
* **K13.** Redakcja: powtórzenia, człony R9, A5 „pokazana”, A7 „Potwierdza”, symbole A i B w N3, „Draft”.
* **K14.** R8 powiela kwotę opłaty. Zostawić, bo wynika z D8 i A5.

## Odrzucone rekomendacje

| Rekomendacja | Powód |
| --- | --- |
| Sekcja alternatyw (`egm-design`: Major) | To zapis reguł, a nie projekt rozwiązania. `egm-structural` i etap 8 są przeciw |
| Sekcja ryzyk (`egm-design`: Major) | Jedyne konkretne ryzyko jest w K7 |
| Dodatkowe kombinacje w P9 i opis blokad | P9 jest już ogólne |
| Nota o działaniu limitów | Wynika z R3, R5 i R6 |
| Przykład 150,00 zł w R4 | R4 mówi to wprost |
| Motywacja biznesowa | Brief jej nie podaje, trzeba by ją wymyślić |
| Zmiana układu sekcji | Układ ustalił autor |
| Komunikaty w tabeli decyzji | Dwa miejsca do utrzymania |

## Macierz powiązań

| Zadanie | Etap 5 | Etap 6 | Etap 7 | Etap 8 |
| --- | --- | --- | --- | --- |
| K1 | M2 | – | C1 | audyt |
| K2 | M1 | 1 | C1 (częściowo) | Z1 |
| K3 | – | – | C3, C4 (częściowo) | Z2 |
| K4 | – | 6 | C3, C4 | Z3 |
| K5 | – | 2 | C5 | Z4 |
| K6 | N4 | 8 | C2 | Z7 |
| K7 | N3 | – | C7 | Z8 |
| K8 | N5 | 3 | C8 | Z5 |
| K9 | – | 5 | C9 | Z6 |
| K10 | – | 7 | C10 | audyt |
| K11 | – | 4 | – | audyt |
| K12 | – | – | C17 | audyt |
| K13 | – | – | C18 | audyt |
| K14 | N1 | – | – | audyt |
| Odrzucone | N2, N3 | – | C1 (częściowo), C6, C7 (sekcja), C11–C16 | audyt |
