import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.{js,ts,mts}'],
    environment: 'node',
    globals: true,
    bail: 1,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**'],
      // Coverage never falls: autoUpdate raises each bar to the measured value.
      thresholds: {
        lines: 100,
        branches: 98.97,
        functions: 100,
        statements: 100,
        autoUpdate: true,
      },
    },
  },
});
