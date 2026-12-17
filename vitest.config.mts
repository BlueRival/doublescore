import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.{js,ts,mts}'],
    environment: 'node',
    globals: true,
    bail: 1,
    // The tests of the release scripts start real node and git processes, whose wall time
    // depends on how busy the machine is. The clock only ends a test that hangs; it never
    // judges speed.
    testTimeout: 60_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**'],
      // Coverage never falls: autoUpdate raises each bar to the measured value.
      thresholds: {
        lines: 100,
        branches: 99.03,
        functions: 100,
        statements: 100,
        autoUpdate: true,
      },
    },
  },
});
