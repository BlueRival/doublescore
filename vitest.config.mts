import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.{ts,js}'],
    environment: 'node',
    globals: true,
    bail: 1,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['index.ts', 'lib/**'],
      // The measured coverage. It may rise, never fall: autoUpdate raises these numbers
      // when a run measures more.
      thresholds: {
        autoUpdate: true,
        lines: 98.67,
        branches: 94.04,
        functions: 100,
        statements: 98.69,
      },
    },
  },
});
