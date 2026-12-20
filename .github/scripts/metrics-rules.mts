// The health numbers kept in .github/metrics.json: coverage, how many tests there are, how
// long they take, the limit on the time from a merge to npm, lint problems, known
// vulnerabilities, the Scorecard score and the size of the package. vitest.config.mts reads the
// coverage from the file as its limits, so coverage that falls fails npm test. These rules
// say what a test run measured, and which numbers of the file no longer match it.

import { z } from 'zod';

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

/** What the file holds: the numbers of the tests, and the release time limit. */
export interface MetricsFile extends Metrics {
  /** The limit on the minutes from the merge of a pull request to its version on npm. */
  readonly releaseMinutes: number;
  /** Lint problems. Every warning fails the lint here, so this stays 0. */
  readonly lintWarnings: number;
  /** Known vulnerabilities in the dependencies, as npm audit counts them. */
  readonly vulnerabilities: number;
  /** The public OpenSSF Scorecard score, 0 to 10. */
  readonly scorecard: number;
  /** The bytes of the files a user downloads in the package, package.json left out. */
  readonly packageBytes: number;
}

const MAX_TESTS = 1_000_000;
const MAX_SECONDS = 1_000_000;
const MAX_MINUTES = 100_000;
const MAX_BYTES = 1_000_000_000;

const percent = z.number().min(0).max(100);

/** The schema of the file. */
export const metricsFileSchema = z.object({
  coverage: z.object({
    lines: percent,
    branches: percent,
    functions: percent,
    statements: percent,
  }),
  tests: z.number().int().min(0).max(MAX_TESTS),
  testSeconds: z.number().min(0).max(MAX_SECONDS),
  releaseMinutes: z.number().int().min(1).max(MAX_MINUTES),
  lintWarnings: z.number().int().min(0).max(MAX_TESTS),
  vulnerabilities: z.number().int().min(0).max(MAX_TESTS),
  scorecard: z.number().min(0).max(10),
  packageBytes: z.number().int().min(0).max(MAX_BYTES),
});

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

/** One file of the package, as npm pack --dry-run --json lists it. */
export interface PackedFile {
  readonly path: string;
  readonly size: number;
}

/**
 * The bytes of the files in the package, package.json left out: the release bot sets the
 * version in package.json after the checks run, and a longer version is not a larger package.
 * The bytes of each file, not the size of the tarball: gzip packs the same files to a size
 * that differs by a few bytes from one machine to another.
 */
export function packageBytes(files: readonly PackedFile[]): number {
  let bytes = 0;
  for (const file of files) {
    if (file.path !== 'package.json') {
      bytes += file.size;
    }
  }
  return bytes;
}

/** What the size of the packed package says against the file. */
export interface PackageSize {
  /** True when the package is larger than the file records. */
  readonly fails: boolean;
  readonly text: string;
}

/**
 * The size of the packed package against the size the file records. A package that grew
 * fails: the size only holds or comes down, unless the maintainer approves one larger size,
 * which the pull request then records.
 */
export function packageSize(recorded: number, measured: number): PackageSize {
  if (measured > recorded) {
    return {
      fails: true,
      text: `The package grew from ${String(recorded)} to ${String(measured)} bytes. A larger package needs the maintainer's approval: state both sizes in the pull request and record the new size with npm run metrics.`,
    };
  }
  if (measured < recorded) {
    return {
      fails: false,
      text: `The package is ${String(measured)} bytes; ${METRICS_FILE} records ${String(recorded)}. ${RUN}`,
    };
  }
  return {
    fails: false,
    text: `The package is ${String(measured)} bytes, as ${METRICS_FILE} records.`,
  };
}
