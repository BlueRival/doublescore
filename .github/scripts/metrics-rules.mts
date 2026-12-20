// The health numbers of the tests, kept in .github/metrics.json: coverage, how many tests
// there are, and how long they take. vitest.config.mts reads the coverage from the file as
// its limits, so coverage that falls fails npm test. These rules say what a test run
// measured, and which numbers of the file no longer match it.

export const METRICS_FILE = '.github/metrics.json';

export const COVERAGE_KINDS = [
  'lines',
  'branches',
  'functions',
  'statements',
] as const;

type CoverageKind = (typeof COVERAGE_KINDS)[number];

export type Coverage = Readonly<Record<CoverageKind, number>>;

export interface Metrics {
  /** Percent of the source the tests cover, per kind. */
  readonly coverage: Coverage;
  /** How many tests there are. */
  readonly tests: number;
  /** Every test's own time added up, in seconds, on the machine that measured it. */
  readonly testSeconds: number;
}

/** The part of vitest's coverage summary (coverage-summary.json) the rules read. */
export interface CoverageSummary {
  readonly total: Readonly<Record<CoverageKind, { readonly pct: number }>>;
}

/** The part of vitest's JSON report the rules read. */
export interface TestReport {
  readonly numTotalTests: number;
  readonly testResults: readonly {
    readonly assertionResults: readonly {
      readonly duration?: number | null | undefined;
    }[];
  }[];
}

const NAMES: Readonly<Record<CoverageKind, string>> = {
  lines: 'Line',
  branches: 'Branch',
  functions: 'Function',
  statements: 'Statement',
};

const RUN = `Run npm run metrics and commit ${METRICS_FILE}.`;

const MS_PER_SECOND = 1000;

/** The numbers one test run measured. */
export function measuredMetrics(
  summary: CoverageSummary,
  report: TestReport,
): Metrics {
  let milliseconds = 0;
  for (const file of report.testResults) {
    for (const test of file.assertionResults) {
      milliseconds += test.duration ?? 0;
    }
  }
  return {
    coverage: {
      lines: summary.total.lines.pct,
      branches: summary.total.branches.pct,
      functions: summary.total.functions.pct,
      statements: summary.total.statements.pct,
    },
    tests: report.numTotalTests,
    // To a tenth of a second: finer than that is noise.
    testSeconds: Math.round(milliseconds / (MS_PER_SECOND / 10)) / 10,
  };
}

/**
 * One line for each kind of coverage the run measured differently from the file, saying how
 * to bring the file up to date. Coverage that rose moves its bar up; coverage that fell has
 * already failed npm test. The test count and the test time are recorded, never judged here:
 * fewer, better tests are fine, and the test time depends on the machine.
 */
export function staleCoverage(
  recorded: Metrics,
  measured: Metrics,
): readonly string[] {
  const lines: string[] = [];
  for (const kind of COVERAGE_KINDS) {
    const before = recorded.coverage[kind];
    const after = measured.coverage[kind];
    if (before !== after) {
      lines.push(
        `${NAMES[kind]} coverage changed from ${String(before)} to ${String(after)} percent. ${RUN}`,
      );
    }
  }
  return lines;
}

/** The test count and the test time of a run, against the ones the file records. */
export function testReport(recorded: Metrics, measured: Metrics): string {
  return `${String(measured.tests)} tests took ${String(measured.testSeconds)} seconds here; ${METRICS_FILE} records ${String(recorded.tests)} tests in ${String(recorded.testSeconds)} seconds.`;
}
