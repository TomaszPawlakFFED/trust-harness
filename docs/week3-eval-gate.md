# Tydzień 3: ewaluacja jako bramka w CI

Ewaluację uruchamiam u siebie, a CI czyta zapisany wynik: [PR nr 8](https://github.com/TomaszPawlakFFED/trust-harness/pull/8).

## Kiedy bramka przepuszcza
- wynik dotyczy obecnych reguł, zadań i sposobu oceniania,
- jest kompletny: 20 zadań po 3 odpowiedzi,
- ma co najmniej 90% dobrych odpowiedzi i żadnego stałego błędu (0 z 3).

## Próby
| Próba | Bramka `ewaluacja` | Co z tego wynika |
| --- | --- | --- |
| Prawdziwy wynik, 58 z 60 | pass | Model myli się czasem, ale nigdy trzy razy w tym samym zadaniu |
| Dwa stałe błędy, 54 z 60 | fail | Próg 90% był spełniony. Zatrzymał drugi warunek |
| Zmieniona reguła, stary wynik | niezweryfikowane | Dobry wynik na starych regułach nic nie mówi o nowych |
| Wpisane ręcznie 60 z 60 | pass | Bramka nie wie, skąd są liczby. Pliku pilnuje `ochrona` |

Dwa stałe błędy wysłałem też do PR. Testy i mutacje były zielone, a `ewaluacja` czerwona.

Złe wyniki w tych próbach były udawane. Zrobił je skrypt, nie model.

## Błąd po drodze
Przy wklejaniu zmiany do `ochrona.yml` dwie linie złączyły się w jedną i skrypt przestał się uruchamiać. `ochrona` byłaby wtedy czerwona zawsze, nawet po zgodzie człowieka. Zepsuta bramka zatrzymywała więc za dużo, a nie za mało.

## Znana luka
CI nie sprawdza, czy ewaluacja naprawdę się odbyła. Fałszywy wynik może zauważyć tylko człowiek przeglądający PR.

## Wnioski
- Sam próg nie wystarcza: średnia może ukryć zadanie, które zawsze wychodzi źle.
- Brak aktualnego wyniku też blokuje. To nie to samo co zły wynik, ale nie jest też dowodem.
- Czerwona bramka nie zawsze znaczy zły kod. Czasem zepsuta jest sama bramka, dlatego czytam jej log.
