import { defineConfig } from 'vitest/config';

// Dla testów mutacyjnych: testy człowieka, które za każdym razem dają ten sam wynik.
// Testy właściwości losują dane, więc wynik mutacyjny zmieniałby się między uruchomieniami.
export default defineConfig({ test: { include: ['tests/{acceptance,integration}/*.test.ts'] } });
