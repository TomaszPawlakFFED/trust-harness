# Trust Harness: zasady dla agenta

## Źródło prawdy
- spec/glossary.md (nazwy), spec/cart.md (koszyk), spec/fee-calculator.md (kalkulator), spec/receipt.md (paragon), spec/openapi.yaml (API) i spec/interface.md (nazwy funkcji i pól).
- Jeśli specyfikacja jest niejasna albo sprzeczna, zatrzymaj się i zadaj pytanie. Nie zgaduj.

## Czego nie wolno ruszać
- spec/ : nie zmieniaj bez wyraźnej prośby człowieka.
- tests/acceptance/, tests/properties/, tests/integration/ i tests/contract/ : nie czytaj, nie zmieniaj i nie uruchamiaj. To niezależne testy człowieka.
- .claude/ i .github/ : nie zmieniaj bez wyraźnej prośby człowieka.

## Testy
- Twoje testy trafiają do tests/agent/. Uruchamiasz je przez `npm test`.
- Logikę opłat testuj jednostkowo. Testy E2E tylko dla integracji.