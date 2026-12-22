# Etap 7: Critic Review

**Cel:** `spec/fee-calculator.md` (całość). **Kontekst:** `spec/brief.md`.

| Recenzent | Status | Blocker | Major | Nit |
| --- | --- | --- | --- | --- |
| `egm-design` | completed | 0 | 5 | 6 |
| `egm-structural` | completed | 0 | 1 | 7 |
| `egm-style` | completed | 0 | 2 | 8 |

Powtarzające się uwagi są połączone. Oznaczenia w nawiasach wskazują uwagi źródłowe (D = design, S = structural, T = style).

## Major

### C1. Ścieżka błędu nie jest jednoznaczna (D-M1)
* **Miejsce:** P4, P6, P9, P10.
* **Powód:** Dla 10,567 zł dwie zgodne implementacje mogą zwrócić różne komunikaty. Nieznane są forma błędu i nazwy pól.
* **Rekomendacja:** Uzyskać decyzje autora. Przy każdym pytaniu dopisać, co blokuje. W P9 dodać kombinacje R10 + R11 i R10 + R12.

### C2. Wartości tuż poza zakresem i R12 nie mają przykładu (D-M2, S-4)
* **Miejsce:** „Przykłady” 7–10, R2, R11, R12.
* **Powód:** Implementacja, która odrzuca 0 zł, ale przyjmuje 49,99 zł i 1000,01 zł, przejdzie wszystkie przykłady i N1–N3.
* **Rekomendacja:** Zachować 10 przykładów, a wartości 49,99 zł i 1000,01 zł wskazać w R11. Przy R12 zaznaczyć potrzebę osobnego testu albo wymienić jeden przykład.
* **Różnica wag:** `egm-design` Major, `egm-structural` Nit.

### C3. Wiążące ustalenia poza numerowanymi regułami (S-1, T-M1, T-N-3)
* **Miejsce:** „Skutek A3: liczba JSON nie przechowuje końcowych zer” oraz „Zaokrąglenie z R4 dotyczy dokładnego wyniku mnożenia”.
* **Powód:** Czytelnik samego R9 może odrzucić `143.560`, a dokument każe je przyjąć. Zdanie o JSON jest też zbyt kategoryczne: tekst JSON może zawierać końcowe zera, znikają po odczytaniu jako liczby.
* **Rekomendacja:** Przenieść skutek A3 do R1, a zdanie o dokładnym wyniku do R4.

### C4. Nie wiadomo, czy R9 ocenia zapis JSON, czy odczytaną wartość (D-M5)
* **Miejsce:** R9, „Skutek A3”.
* **Powód:** Po odczycie `143.56000000000000001` jest nieodróżnialne od `143.56`. Test „kwota × 100 jest całkowita” może z kolei odrzucić poprawną kwotę.
* **Rekomendacja:** Zapisać, że ocena dotyczy wartości po odczycie (do potwierdzenia przez autora), a błąd reprezentacji nie może odrzucić kwoty zgodnej z R1.

### C5. „Brak kwoty” jest niejednoznaczny (T-M2, D-N-3)
* **Miejsce:** R12, P6.
* **Powód:** Nie wiadomo, czy obejmuje brak pola, `null` i `""`.
* **Rekomendacja:** Wymienić przypadki w R12 albo dopisać je do P6.
* **Różnica wag:** `egm-style` Major, `egm-design` Nit.

### C6. Brak sekcji o alternatywach (D-M3, S-8)
* **Miejsce:** cały dokument.
* **Powód:** Wymaga jej standard feature-spec.
* **Rekomendacja:** `egm-design`: dodać tabelę „opcja, wybór, powód” albo zapisać odstępstwo. `egm-structural`: nie dodawać.
* **Różnica wag:** `egm-design` Major, `egm-structural` Nit.

### C7. Brak sekcji o ryzykach, w tym prawnym (D-M4, S-8)
* **Miejsce:** wstęp, R3, R5.
* **Powód:** Dopłaty za metodę płatności są regulowane (PSD2 art. 62 ust. 4, art. 383¹ KC). Recenzent podał przepisy z pamięci: unverified.
* **Rekomendacja:** Zapisać zgodność prawną jako kwestię do potwierdzenia albo zaznaczyć, że to projekt ćwiczebny.
* **Różnica wag:** `egm-design` Major, `egm-structural` Nit (ogólny brak sekcji ryzyk).

## Nit

* **C8.** „Numery odpowiadają wcześniejszym pytaniom P1–P8”: P4 i P6 wyglądają na zamknięte i otwarte naraz. Zaznaczyć, że A4 i A6 zamykają je częściowo. (D-N-2, S-2, T-N-1)
* **C9.** R4–R6 nazywają wejście „opłatą”, a słownik rezerwuje to słowo dla wyniku. Użyć „opłata naliczona” i „zaokrąglona opłata naliczona”. (S-3)
* **C10.** Nie wiadomo, czy `karta` lub `BLIK` to nieznana metoda; „ó” w `Gotówka` ma dwa zapisy Unicode. Potwierdzić dokładne porównanie. (D-N-4)
* **C11.** Dodać informację, dla których metod i kwot działają limity. (D-N-5)
* **C12.** Brak przykładu pełnego grosza między limitami, np. `Karta` 150,00 zł → 3,00 zł. Dopisać w R4. (D-N-1, T-N-3)
* **C13.** Brak motywacji biznesowej we wstępie. (D-N-6)
* **C14.** R1 i R2 opisują wejście, a są pod „Obliczanie opłaty”. Zmienić układ albo nagłówek. (S-5)
* **C15.** Tabela decyzji nie zawiera dosłownych komunikatów, więc nie widać ich źródła. Wpisać je do A2, A4, A5, A6. (S-6)
* **C16.** „Decyzje podjęte po briefie” są poza układem autora. Przenieść na koniec za jego zgodą. (S-7)
* **C17.** „Odrzucone” i „błędne” wejście to dwa terminy na to samo. Ujednolicić i dodać do słownika. (T-N-2)
* **C18.** Redakcja: powtórzenia we wstępie do niezmienników i w R2, nierównoległe człony R9, „pokazana” w A5, „Potwierdza D4” w A7, „Draft”, BLIK i `Blik`, znak minus, symbole A i B w N3. (T-N-4 do T-N-8)

## Sprawdzone, bez uwag

Arytmetyka przykładów 1–6, komunikaty w przykładach 7–10, zgodność N1–N3 z regułami, dokładnie 10 przykładów i 3 niezmienniki, nagłówki, tabele i link do briefu.
