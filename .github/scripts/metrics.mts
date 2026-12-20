// Keeps .github/metrics.json in step with the tests. Run after npm test, from the root of the
// repository; npm test leaves its coverage summary and its JSON report in coverage/.
//
//   write  records what the test run measured in the file (npm run metrics does this).
//   check  fails when the file no longer holds the coverage the run measured, and notes the
//          test count and the test time against the file (CI does this).

import { readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import { parseWith } from './parse.mts';
import {
  METRICS_FILE,
  measuredMetrics,
  staleCoverage,
  testReport,
} from './metrics-rules.mts';

const SUMMARY_FILE = 'coverage/coverage-summary.json';
const REPORT_FILE = 'coverage/tests.json';
const USAGE = 'Usage: node .github/scripts/metrics.mts write|check';

const MAX_TESTS = 1_000_000;
const MAX_SECONDS = 1_000_000;

const percent = z.number().min(0).max(100);
const count = z.number().int().min(0).max(MAX_TESTS);
const seconds = z.number().min(0).max(MAX_SECONDS);

const coverageSchema = z.object({
  lines: percent,
  branches: percent,
  functions: percent,
  statements: percent,
});

const metricsSchema = z.object({
  coverage: coverageSchema,
  tests: count,
  testSeconds: seconds,
});

const total = z.object({ pct: percent });

const summarySchema = z.object({
  total: z.object({
    lines: total,
    branches: total,
    functions: total,
    statements: total,
  }),
});

const reportSchema = z.object({
  numTotalTests: count,
  testResults: z
    .array(
      z.object({
        assertionResults: z
          .array(z.object({ duration: z.number().min(0).nullish() }))
          .max(MAX_TESTS),
      }),
    )
    .max(MAX_TESTS),
});

const readText = (file: string): string => readFileSync(file, 'utf8');

try {
  const action = process.argv[2];
  if (action !== 'write' && action !== 'check') {
    throw new Error(USAGE);
  }
  const measured = measuredMetrics(
    parseWith(
      summarySchema,
      JSON.parse(readText(SUMMARY_FILE)),
      `${SUMMARY_FILE} is not a coverage summary`,
    ),
    parseWith(
      reportSchema,
      JSON.parse(readText(REPORT_FILE)),
      `${REPORT_FILE} is not a vitest JSON report`,
    ),
  );
  if (action === 'write') {
    writeFileSync(METRICS_FILE, `${JSON.stringify(measured, null, 2)}\n`);
  } else {
    const recorded = parseWith(
      metricsSchema,
      JSON.parse(readText(METRICS_FILE)),
      `${METRICS_FILE} is not valid`,
    );
    const stale = staleCoverage(recorded, measured);
    for (const line of stale) {
      console.log(`::error::${line}`);
    }
    console.log(`::notice::${testReport(recorded, measured)}`);
    if (stale.length > 0) {
      process.exitCode = 1;
    }
  }
} catch (caught) {
  if (!(caught instanceof Error)) {
    throw caught;
  }
  console.error(caught.message);
  process.exitCode = 1;
}
