# Dzień 1: ten sam prompt 10 razy

## Ustawienia
- Prompt: `prompt.txt` (opłata 2% kartą, koszyk 143,56 zł, „zaokrąglana do grosza”)
- Uruchomienia: 10 × `claude -p`, każde w świeżej sesji, data: 2026-12-21
- Sprawdzenie: `node check.mjs` (czysty JSON, 4 klucze, typy, currency = PLN)

## Wyniki
| Miara | Wynik |
| --- | --- |
| Odpowiedzi łamiące schemat | X / 10 |
| Rodzaje błędów | np. blok ```json, tekst przed JSON-em, liczba jako tekst |
| Opłata 2,88 (w górę) | Y / 10 |
| Opłata 2,87 (zwykłe zaokrąglenie) | Z / 10 |
| Inne wyniki | … |

## Wnioski
1. Format: …
2. Wynik: wymaganie „do grosza” nie mówi, w którą stronę, więc model …
3. Dla specyfikacji: kierunek zaokrąglenia zapisuję jawnie („w górę do pełnego grosza”)
   i dodaję przykład 143,56 zł → 2,88 zł, który go rozstrzyga.