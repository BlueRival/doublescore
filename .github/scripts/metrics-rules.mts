// The health numbers kept in .github/metrics.json: coverage, how long the tests take, lint
// problems, known vulnerabilities, the Scorecard score, the time of the last release and the
// size of the package. These rules say what a test run measured, and whether the package is
// under its size ceiling. The coverage is recorded, never judged here: vitest.config.mts holds
// its floor.

import { z } from 'zod';

export const METRICS_FILE = '.github/metrics.json';

type CoverageKind = 'lines' | 'branches' | 'functions' | 'statements';

export type Coverage = Readonly<Record<CoverageKind, number>>;

export interface Metrics {
  /** Percent of the source the tests cover, per kind. */
  readonly coverage: Coverage;
  /** Every test's own time added up, in seconds, on the machine that measured it. */
  readonly testSeconds: number;
}

/** What the file holds: the numbers of the tests, and those of the other reports. */
export interface MetricsFile extends Metrics {
  /** Lint problems. Every warning fails the lint here, so this stays 0. */
  readonly lintWarnings: number;
  /** Known vulnerabilities in the dependencies, as npm audit counts them. */
  readonly vulnerabilities: number;
  /** The public OpenSSF Scorecard score, 0 to 10. */
  readonly scorecard: number;
  /** Minutes from the merge of the last release until npm had it. */
  readonly releaseMinutes: number;
  /** The size of the package against its ceiling. */
  readonly size: Size;
}

/** A published package that does the same job, measured the same way as this one. */
export interface Comparable {
  readonly name: string;
  readonly version: string;
  /** Its unpacked size on npm (dist.unpackedSize) without its license file, in bytes. */
  readonly bytes: number;
  /** One line on why it compares. */
  readonly why: string;
}

/**
 * The size of what a user downloads: npm's unpacked size of the package, without its license
 * file. It may grow freely up to the ceiling, 125 percent of the median of the comparable
 * packages.
 */
export interface Size {
  /** The size of this package, as sizeWithoutLicense gives it, in bytes. */
  readonly bytes: number;
  /** The most bytes the package may have: sizeCeiling of the comparable packages. */
  readonly ceiling: number;
  readonly comparables: readonly Comparable[];
}

const MAX_COUNT = 1_000_000;
const MAX_SECONDS = 1_000_000;
const MAX_BYTES = 1_000_000_000;

const MAX_TEXT = 100;
const MIN_COMPARABLES = 2;
const MAX_COMPARABLES = 5;

const percent = z.number().min(0).max(100);
const bytes = z.number().int().min(0).max(MAX_BYTES);

/** The schema of the file. */
export const metricsFileSchema = z.object({
  coverage: z.object({
    lines: percent,
    branches: percent,
    functions: percent,
    statements: percent,
  }),
  testSeconds: z.number().min(0).max(MAX_SECONDS),
  lintWarnings: z.number().int().min(0).max(MAX_COUNT),
  vulnerabilities: z.number().int().min(0).max(MAX_COUNT),
  scorecard: z.number().min(0).max(10),
  releaseMinutes: z.number().min(0).max(MAX_SECONDS),
  size: z.object({
    bytes,
    ceiling: bytes,
    comparables: z
      .array(
        z.object({
          name: z.string().min(1).max(MAX_TEXT),
          version: z.string().min(1).max(MAX_TEXT),
          bytes,
          why: z
            .string()
            .min(1)
            .max(MAX_TEXT * 4),
        }),
      )
      .min(MIN_COMPARABLES)
      .max(MAX_COMPARABLES),
  }),
});

/** The part of vitest's coverage summary (coverage-summary.json) the rules read. */
export interface CoverageSummary {
  readonly total: Readonly<Record<CoverageKind, { readonly pct: number }>>;
}

/** The part of vitest's JSON report the rules read. */
export interface TestReport {
  readonly testResults: readonly {
    readonly assertionResults: readonly {
      readonly duration?: number | null | undefined;
    }[];
  }[];
}

const RUN = `Run npm run metrics and commit ${METRICS_FILE}.`;

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60_000;

/** The minutes between two times, to a tenth of a minute. */
export function minutesBetween(from: string, to: string): number {
  const minutes = (Date.parse(to) - Date.parse(from)) / MS_PER_MINUTE;
  return Math.round(minutes * 10) / 10;
}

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
    // To a tenth of a second: finer than that is noise.
    testSeconds: Math.round(milliseconds / (MS_PER_SECOND / 10)) / 10,
  };
}

/** The test time of a run, against the one the file records. It depends on the machine, so nothing judges it. */
export function testReport(recorded: Metrics, measured: Metrics): string {
  return `The tests took ${String(measured.testSeconds)} seconds here; ${METRICS_FILE} records ${String(recorded.testSeconds)}.`;
}

/** The part of the report of npm pack --json the rules read. */
export interface PackReport {
  readonly unpackedSize: number;
  readonly files: readonly { readonly path: string; readonly size: number }[];
}

// The license file at the root of a package, under the names npm packages give it.
const LICENSE_FILE = /^licen[cs]e(?:\.(?:md|txt))?$/iu;

/**
 * The unpacked size of a package without its license file. The length of a license text says
 * nothing about the package: the Apache License is ten times as long as the MIT License.
 */
export function sizeWithoutLicense({
  unpackedSize,
  files,
}: PackReport): number {
  return files
    .filter(file => LICENSE_FILE.test(file.path))
    .reduce((size, file) => size - file.size, unpackedSize);
}

const CEILING_PERCENT = 125;
const PERCENT = 100;

/** 125 percent of the median size of the comparable packages, in whole bytes. */
export function sizeCeiling(comparables: readonly Comparable[]): number {
  const sizes = comparables
    .map(comparable => comparable.bytes)
    .toSorted((a, b) => a - b);
  const middle = Math.floor(sizes.length / 2);
  const median =
    sizes.length % 2 === 1
      ? (sizes[middle] ?? 0)
      : ((sizes[middle - 1] ?? 0) + (sizes[middle] ?? 0)) / 2;
  return Math.floor((median * CEILING_PERCENT) / PERCENT);
}

/** What the size of the packed package says against the file. */
export interface PackageSize {
  /** True when the package is above its ceiling, or the file's ceiling is wrong. */
  readonly fails: boolean;
  readonly text: string;
}

/**
 * The unpacked size of the packed package against the ceiling the file records. Growth below
 * the ceiling passes: only a package above it fails, and a ceiling that does not follow from
 * the comparable packages.
 */
export function packageSize(size: Size, measured: number): PackageSize {
  const ceiling = sizeCeiling(size.comparables);
  if (size.ceiling !== ceiling) {
    return {
      fails: true,
      text: `${METRICS_FILE} records a ceiling of ${String(size.ceiling)} bytes; its comparable packages give ${String(ceiling)}. ${RUN}`,
    };
  }
  if (measured > ceiling) {
    return {
      fails: true,
      text: `The package is ${String(measured)} bytes, above its ceiling of ${String(ceiling)}: ${String(CEILING_PERCENT)} percent of the median of ${String(size.comparables.length)} comparable packages. Make the package smaller.`,
    };
  }
  const under = `The package is ${String(measured)} bytes, under its ceiling of ${String(ceiling)}`;
  if (measured === size.bytes) {
    return { fails: false, text: `${under}, as ${METRICS_FILE} records.` };
  }
  return {
    fails: false,
    text: `${under}; ${METRICS_FILE} records ${String(size.bytes)}. ${RUN}`,
  };
}
