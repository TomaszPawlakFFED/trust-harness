# Etap 8: Intermediate Zoom Out Review

- **Cel:** `drafts/cart.md` (cały plik, bez zmian od etapu 5)
- **Kontekst:** `spec/glossary.md`, `spec/fee-calculator.md`
- **Recenzent:** `egm-zoom-out` (standard `zoom-out-standard`)
- **Failed Reviewers:** brak
- **Odstępstwo od EGM:** recenzent nie dostał pliku `zoom_out_report.md`, bo zlecenie zabrania dodawania innych plików. Listę propozycji P1–P12 z wcześniejszych etapów dostał w treści zadania.

Uwagi są skrócone przez prowadzącego recenzję. Oceny pochodzą od recenzenta.

Werdykt recenzenta: do poprawy, bez blockerów. Wystarczy teraz kilka zdań; żadna nowa rozbudowana sekcja nie jest potrzebna.

## Ocena proponowanych uzupełnień

| Nr | Propozycja | Werdykt | Powód |
| --- | --- | --- | --- |
| P1 | Cel, status, „Poza zakresem” | Teraz, 2–3 linie | Dokument nie mówi, co koszyk robi i po co. |
| P2 | Sekcja „Rozważane alternatywy” | Odrzucić | Cztery reguły i jedno sumowanie; warianty są w pytaniach 4, 6 i 7. |
| P3 | Sekcja „Ryzyka i ograniczenia” | Odrzucić | Powtórzyłaby pytanie 4. |
| P4 | Sekcja „Forma koszyka” | Po decyzjach, skrócić | Wystarczy wejście, wynik i kto przekazuje kwotę. Cena z katalogu: najwyżej jedno zdanie przy K1. |
| P5 | Liczenie na groszach i jednostka | Teraz, jedna reguła | R1 wymaga złotych. Wystarczy odesłanie do A14, jeśli autor potwierdzi, że obejmuje koszyk. |
| P6 | Definicja poprawnego i odrzuconego koszyka | Teraz, 1–2 zdania | Opierają się na niej wszystkie niezmienniki. |
| P7 | Nowe niezmienniki | „Wtedy i tylko wtedy” teraz, „+1 sztuka” po pytaniu 1 | Pierwszy powinien zastąpić KN1. |
| P8 | Pochodzenie reguł i tabela decyzji | Skrócić; tabela po decyzjach | Teraz wystarczy jedno zdanie, które reguły są z briefu. |
| P9 | Niepoprawne liczby sztuk i kolejność sprawdzania | Po pytaniach 8 i 10, skrócić | Zdanie „liczba sztuk jest liczbą całkowitą, co najmniej 1” wyklucza też `NaN`, nieskończoność i tekst. |
| P10 | Dodatkowe przykłady | Najwyżej jeden, po pytaniu 1 | 50 × Naklejka może zastąpić przykład 4. Koszyk za 10 000,02 zł jest sztuczny. |
| P11 | Usunięcie lub zmiana KN1 | Przeredagować teraz | Zastąpić wersją z P7. |
| P12 | Grupowanie i identyfikatory pytań | Grupowanie teraz, identyfikatory odrzucić | Numery 1–12 są już cytowane w tekście. |

## Ustalenia

| Nr | Ważność | Miejsce | Uwaga | Pokrycie w pytaniach |
| --- | --- | --- | --- | --- |
| E1 | Major | Pytanie 1 i K4 | Odpowiedź „nie” daje najwyżej 238,16 zł, więc K4 i KN1 są martwe. Czy K2 i K4 oznaczają, że wiele sztuk jest dozwolone? | 1 |
| E2 | Major | Pytanie 4 | Najważniejsza decyzja jest czwarta z dwunastu. Może zmienić K3, K4, KN1 i przykłady 3, 4 oraz 7–9. | 4 |
| E3 | Major | „dla każdego poprawnego koszyka” | Funkcja zwracająca zawsze 0,00 zł spełnia KN1–KN3. Niezmienniki nie wykryją też niesłusznego odrzucenia. | brak |
| E4 | Major | Nagłówek i „Źródło: …” | Brak celu i granicy. Czy wyłączenia z kalkulatora (rabaty, wiele walut, zwroty) obowiązują też tutaj? | brak |
| E5 | Major | „## Pytania otwarte” | 12 pytań to około sześciu decyzji: 4; 1 + 6; 2 + 3 + 7; 5 + 8 + 9; 10; 11. Czy limit ilości jest potrzebny, skoro K4 już ogranicza koszyk? | cała sekcja |
| E6 | Nit | Pytanie 12 | To brakujący materiał, a nie decyzja. Można poprosić autora o potwierdzenie przykładów 2–9. | 12 |
| E7 | Nit | „zależą od odpowiedzi na pytania 1–3” | Zależność od pytania 4 zaznaczono przy 3 i 7, a pominięto przy 4 i 8. | 4 |
