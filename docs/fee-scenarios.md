# Scenariusze kalkulatora opłat

Droga od kwoty koszyka i metody płatności do wyniku albo błędu. „R” to numer reguły,
a „nr” to numer przykładu ze [specyfikacji](../spec/fee-calculator.md). „Brak przykładu” oznacza,
że tabela przykładów w specyfikacji nie obejmuje tego przypadku.

```mermaid
flowchart TD
    input(["Wejście<br/>kwota i metoda"])

    subgraph validation["Walidacja (kolejność: R13)"]
        v12{"R12: kwota podana?"}
        v9{"R9: poprawna liczba?"}
        v11{"R11: w zakresie?"}
        v10{"R10: znana metoda?"}
    end

    subgraph rates["Stawka"]
        rate["R3: wybór stawki"]
        karta["R3: Karta 2%<br/>nr 1, 5, 11–14, 20"]
        blik["R3: Blik 0%<br/>nr 4"]
        przelew["R3: Przelew 5%<br/>nr 2, 6, 15–17, 22"]
        gotowka["R3: Gotówka 2%<br/>nr 3, 18, 19, 21, 23"]
    end

    subgraph result["Zaokrąglenie, limity, wynik"]
        round["R4: w górę do grosza<br/>nr 1, 2, 11, 14, 17, 20, 21"]
        min["R5: min. 2,00 zł<br/>nr 4, 5, 12–14, 18, 20, 21"]
        max["R6: maks. 20,00 zł<br/>nr 6, 15–17, 19, 22, 23"]
        res(["R7: opłata i suma<br/>nr 1, 2, 4–6, 11–17, 20, 22"])
        resg(["R7, R8: opłata, suma i dodatkowa opłata 5,00 zł<br/>nr 3, 18, 19, 21, 23"])
    end

    e17["R17: nieczytelne żądanie (tylko endpoint)<br/>MALFORMED_REQUEST<br/>brak przykładu"]
    e12["R12: brak kwoty<br/>EMPTY_AMOUNT<br/>brak przykładu"]
    e9a["R9: nie liczba<br/>INVALID_AMOUNT<br/>brak przykładu"]
    e9b["R9, R13: ujemna<br/>INVALID_AMOUNT<br/>nr 8"]
    e9c["R9: więcej niż 2 miejsca<br/>INVALID_AMOUNT<br/>nr 9"]
    e11a["R11: 0 zł<br/>AMOUNT_OUT_OF_RANGE<br/>nr 7"]
    e11b["R11: powyżej 10 000 zł<br/>AMOUNT_OUT_OF_RANGE<br/>brak przykładu"]
    e10a["R10: brak metody<br/>UNKNOWN_PAYMENT_METHOD<br/>brak przykładu"]
    e10b["R10: metoda spoza R3<br/>UNKNOWN_PAYMENT_METHOD<br/>nr 10"]

    input --> v12
    v12 -->|tak| v9
    v9 -->|"tak (R1: nr 12)"| v11
    v11 -->|"tak (R2: nr 20–23)"| v10
    v10 -->|tak| rate

    input --> e17
    v12 --> e12
    v9 --> e9a & e9b & e9c
    v11 --> e11a & e11b
    v10 --> e10a & e10b

    rate --> karta & blik & przelew & gotowka
    karta & blik & przelew & gotowka --> round
    round --> min --> max
    max -->|"Karta, Blik, Przelew"| res
    max -->|Gotówka| resg

    classDef error fill:#fde8e8,stroke:#c53030,color:#742a2a
    class e17,e12,e9a,e9b,e9c,e11a,e11b,e10a,e10b error
```

Wersja interaktywna: [diagrams/fee-scenarios.html](diagrams/fee-scenarios.html)
(pobierz plik i otwórz w przeglądarce). Pokazuje jeszcze zakres sprzed 28.12.2026: od 50 do 1000 zł.
