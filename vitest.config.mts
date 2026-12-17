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
        lines: 98.67,
        branches: 94.04,
        functions: 100,
        statements: 98.69,
        autoUpdate: true,
      },
    },
  },
});
