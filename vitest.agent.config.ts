import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/agent/fee-calculator*.test.ts'] } });