---
name: ireb-pytania
description: Sprawdza szkic specyfikacji trzema szablonami IREB AI4RE i zamienia wynik w listę pytań do człowieka. Użyj przed napisaniem testów i kodu.
---
# Pytania do wymagań szablonami IREB

## Kroki
1. Przeczytaj wskazane pliki specyfikacji.
2. Przeczytaj trzy szablony z folderu `.claude/skills/ireb-pytania/szablony/`:
   - `spojnosc.md`: sprzeczności,
   - `synonimy.md`: dwie nazwy jednej rzeczy,
   - `przypadki.md`: przypadki testowe.
   Jeśli któregoś brakuje albo jest pusty, napisz to na początku raportu i nie udawaj, że go użyłeś.
3. Zastosuj każdy szablon osobno. Miejsca na dane w szablonie wypełnij treścią specyfikacji.
4. Przy `przypadki.md` szukaj przypadków, dla których ze specyfikacji nie da się podać oczekiwanego wyniku. Każdy taki przypadek to pytanie.
5. Połącz powtórzenia i ułóż pytania od najważniejszego.

## Wynik
Tabela, najwyżej 15 wierszy:

| Nr | Miejsce w specyfikacji | Pytanie | Przykład wejścia | Szablon | Waga |
| --- | --- | --- | --- | --- | --- |

- Pytanie ma być takie, żeby człowiek mógł odpowiedzieć jednym zdaniem.
- Waga „ważne”: zły wynik oznacza złą kwotę, przyjęcie błędnych danych albo dwie możliwe implementacje. Inaczej „drobne”.

Pod tabelą sekcja „Czego nie zweryfikowałem”: czego nie sprawdziłeś i dlaczego. Nie pomijaj jej.