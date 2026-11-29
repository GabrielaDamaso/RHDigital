import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    // Banco em memória e IA sem chave: os testes nunca tocam o disco nem a API real.
    env: {
      NODE_ENV: 'test',
      DATABASE_FILE: ':memory:',
      JWT_SECRET: 'test-secret',
      GEMINI_API_KEY: '',
      GEMINI_MODEL: 'gemini-test',
      DOTENV_CONFIG_QUIET: 'true',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts'], // só chama app.listen()
      reporter: ['text', 'html', 'lcov'],
      thresholds: { lines: 70, statements: 70, functions: 70, branches: 70 },
    },
  },
});
