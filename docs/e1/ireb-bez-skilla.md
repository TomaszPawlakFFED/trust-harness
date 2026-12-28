**Nie znalazłem `.claude/skills/ireb-pytania/SKILL.md`, więc to nie jest recenzja według skilla.** W katalogu skilla jest tylko `szablony/przypadki.md`. Szablon służy do tworzenia przypadków testowych, a te wymagałyby podania oczekiwanych wyników, więc go nie użyłem. Poniższe pytania są wstępne i opierają się tylko na zasadach z mojej roli. Po przywróceniu pliku recenzję trzeba powtórzyć.

## Nowe pytania do `drafts/cart.md`

**Najważniejsze**

1. **Pojęcie „poprawny koszyk” (Niezmienniki, pytanie 4):** jakie warunki musi spełnić koszyk, żeby był poprawny? Szkic używa tego pojęcia, ale go nie definiuje.
2. **K4:** kiedy koszyk jest odrzucany: przy dodawaniu produktu czy dopiero przy liczeniu kwoty? Co dzieje się wtedy z wybranymi już pozycjami?
3. **K1, K2:** co dokładnie koszyk dostaje na wejściu i co zwraca? Czy cena zawsze pochodzi z katalogu, czy może przyjść razem z pozycją?
4. **K2, KN3:** czy koszyk ma ten sam wymóg dokładności co kalkulator (liczenie na całkowitych groszach, A14)? Szkic o tym nie mówi.

**Pozostałe**

5. **K1:** czy nazwa produktu musi zgadzać się dokładnie? Co z wielkością liter i spacjami? Pytanie 9 dotyczy produktu spoza katalogu, ale nie mówi, kiedy nazwa do niego pasuje.
6. **K1:** czy katalog i ceny są stałe, czy mogą się zmieniać? Jeśli mogą, która cena obowiązuje dla produktu już wybranego?
7. **K3:** co ma sprawdzić test tej reguły, skoro mówi ona tylko, czego nie ma?
8. **KN1:** czy ma sprawdzać coś ponad K4? Teraz obie reguły mówią to samo.
9. **Zakres:** co jest poza zakresem koszyka? Kalkulator wymienia rabaty, wiele walut i zwroty, a szkic nie ma takiej sekcji.

## Pytania już zapisane w szkicu

Nie powtarzam ich, ale te trzeba rozstrzygnąć najpierw:

- **Pytanie 4:** koszyk dopuszcza kwoty, które kalkulator odrzuca (R2, R11).
- **Pytania 1–3, 6 i 7:** zależą od nich przykłady 4 i 6–9.
- **Pytania 5 i 8–10:** bez nich nie da się sprawdzić pustego koszyka, błędnych danych ani treści odrzucenia.

## Co sprawdziłem

- Kwoty w przykładach 1–9 są policzone poprawnie według K1 i K2.
- Nie sprawdziłem zgodności szkicu z briefem, bo nie wolno mi go czytać.

**Do decyzji:** czy przywrócisz `SKILL.md`, czy wskażesz inne miejsce, w którym leży?
