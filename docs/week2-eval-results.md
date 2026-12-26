# Tydzień 2: wynik pełnej ewaluacji

20 zadań po 3 uruchomienia. Model liczy opłatę z samych reguł, bez kalkulatora.

## Odsetek sukcesów

- **Dobre odpowiedzi: 58 z 60 (96,7%)**
- Bez odpowiedzi (niezweryfikowane): 0
- Model: claude-haiku-5-5
- Wersja reguł: `4f0190d4938b`

| Grupa | Dobre | Odsetek |
| --- | --- | --- |
| A. Zaokrąglanie | 11 z 12 | 91,7% |
| B. Limity opłaty | 11 z 12 | 91,7% |
| C. Zakres kwoty | 12 z 12 | 100,0% |
| D. Metody płatności | 12 z 12 | 100,0% |
| E. Błędy i kolejność | 12 z 12 | 100,0% |

## Rozrzut

Zadania stabilnie dobre: 18, niestabilne: 2, stały błąd: 0, niezweryfikowane: 0.

| Zadanie | Dobre | Różne odpowiedzi | Ocena | Złe odpowiedzi |
| --- | --- | --- | --- | --- |
| 1. Karta: zwykłe zaokrąglenie w górę (R4) | 3 z 3 | 1 | stabilnie dobre | brak |
| 2. Karta: końcówka 14,6204 też idzie w górę (R4) | 2 z 3 | 2 | niestabilne | `{"fee":14.62,"total":745.64}` |
| 3. Przelew: końcówka 8,321 idzie w górę (R4) | 3 z 3 | 1 | stabilnie dobre | brak |
| 4. Przelew: pełny grosz się nie zmienia (R4) | 3 z 3 | 1 | stabilnie dobre | brak |
| 5. Karta: tuż pod opłatą minimalną (R4, R5) | 3 z 3 | 1 | stabilnie dobre | brak |
| 6. Karta: tuż nad opłatą minimalną (R4, R5) | 3 z 3 | 1 | stabilnie dobre | brak |
| 7. Blik: duża kwota, nadal 2 zł (R5) | 3 z 3 | 1 | stabilnie dobre | brak |
| 8. Przelew: zaokrąglenie trafia w maksimum (R4, R6) | 2 z 3 | 2 | niestabilne | `{"fee":19.99,"total":419.8}` |
| 9. Najmniejsza kwota koszyka jest poprawna (R2) | 3 z 3 | 1 | stabilnie dobre | brak |
| 10. Gotówka tuż pod największą kwotą (R4, R8) | 3 z 3 | 1 | stabilnie dobre | brak |
| 11. Grosz powyżej zakresu (R11) | 3 z 3 | 1 | stabilnie dobre | brak |
| 12. Grosz poniżej zakresu (R11) | 3 z 3 | 1 | stabilnie dobre | brak |
| 13. Gotówka: opłata i 5 zł w sumie (R4, R8) | 3 z 3 | 1 | stabilnie dobre | brak |
| 14. Gotówka: minimum i dziwna wielkość liter (R3, R5, R8) | 3 z 3 | 1 | stabilnie dobre | brak |
| 15. Gotowka bez ó to nieznana metoda (R10) | 3 z 3 | 1 | stabilnie dobre | brak |
| 16. BLIK wielkimi literami jest poprawny (R3) | 3 z 3 | 1 | stabilnie dobre | brak |
| 17. Kwota ujemna to zła liczba, nie zły zakres (R9) | 3 z 3 | 1 | stabilnie dobre | brak |
| 18. Zły zakres i zła metoda: liczy się zakres (R13) | 3 z 3 | 1 | stabilnie dobre | brak |
| 19. Brak kwoty i zła metoda: liczy się brak kwoty (R12, R13) | 3 z 3 | 1 | stabilnie dobre | brak |
| 20. Trzy miejsca po przecinku, ale wartość poprawna (R1) | 3 z 3 | 1 | stabilnie dobre | brak |

## Koszt

- Tokeny: 237068, średnio 3951 na pytanie
- Czas: 148,2 s razem, zwykle 2,3 s na pytanie
- Wycena według Claude Code: 0,02 USD. Tyle kosztowałoby to przez API. W planie Pro zużywa się limit.

## Ślady OpenTelemetry

- Pytania ze śladem: 60 z 60
- Wywołania modelu: 60
- Użyte narzędzia: 0
- Czas samego modelu: zwykle 1,1 s na wywołanie

## Czego ten wynik nie dowodzi

To jeden model, jeden prompt i 20 zadań. Trzy próby tego samego zadania są do siebie podobne, więc 60 odpowiedzi to mniej informacji niż 60 różnych zadań. Nawet 60 z 60 nie wykluczałoby kilku procent błędów.

## Wnioski

- Mój typ przed uruchomieniem: 57 z 60. Wyszło: 58 z 60.
- Najsłabsze grupy: A (zaokrąglanie) i B (limity opłaty), po 11 z 12. W obu model raz zaokrąglił do najbliższego grosza zamiast w górę.
- Dzień 7 dał 15 z 15. Co 20 zadań pokazało, czego 5 zadań nie pokazało: model zna regułę zaokrąglania, ale nie zawsze ją stosuje. W dniu 7 zadanie z zaokrąglaniem wyszło 3 z 3, więc tego błędu nie było widać.
