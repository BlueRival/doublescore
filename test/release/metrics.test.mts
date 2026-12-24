// metrics.mts, run the way npm run metrics and CI run it: as a command of its own, on the
// files that a test run leaves in coverage/. The rules themselves are tested where they are
// written. These tests cover what only a real run shows: that Node.js loads the script, that
// it reads its input, and what it prints and exits with.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, it } from 'vitest';
import { scratchIn } from '../../.github/scripts/scratch.mts';

const SCRIPT = fileURLToPath(
  new URL('../../.github/scripts/metrics.mts', import.meta.url),
);

const scratch = scratchIn(tmpdir());

// What a command left behind.
interface Ran {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

// The command gets only the search path, so that a variable of the machine the tests run on
// cannot change what it does.
function run(action: string, repo: string): Ran {
  const ran = spawnSync(process.execPath, [SCRIPT, action], {
    cwd: repo,
    env: { PATH: process.env['PATH'] },
    encoding: 'utf8',
  });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

function write(repo: string, file: string, text: string): void {
  writeFileSync(join(repo, file), text);
}

// Comparable packages of 4000, 5000 and 6000 bytes: median 5000, ceiling 6250.
const COMPARABLES = [
  { name: 'a', version: '1.0.0', bytes: 4000, why: 'Merges objects.' },
  { name: 'b', version: '1.0.0', bytes: 5000, why: 'Clones objects.' },
  { name: 'c', version: '1.0.0', bytes: 6000, why: 'Merges objects.' },
];

// A metrics file as the repository holds it, before a test run is recorded. Its ceiling is
// wrong, so the tests show that npm run metrics sets it from the comparable packages.
const METRICS = JSON.stringify({
  coverage: { lines: 1, branches: 1, functions: 1, statements: 1 },
  tests: 1,
  testSeconds: 1,
  lintWarnings: 9,
  vulnerabilities: 9,
  scorecard: 1,
  bestPracticesLevel: 'in_progress',
  releaseMinutes: 99,
  size: { bytes: 9999, ceiling: 1, comparables: COMPARABLES },
});

// What a test run leaves in coverage/: vitest's coverage summary and its JSON report.
function writeTestRun(repo: string, branches: number, tests: number): void {
  mkdirSync(join(repo, 'coverage'), { recursive: true });
  const total = {
    lines: { pct: 100 },
    branches: { pct: branches },
    functions: { pct: 100 },
    statements: { pct: 100 },
  };
  write(repo, 'coverage/coverage-summary.json', JSON.stringify({ total }));
  const assertionResults = Array.from({ length: tests }, () => ({
    duration: 1500,
  }));
  write(
    repo,
    'coverage/tests.json',
    JSON.stringify({
      numTotalTests: tests,
      testResults: [{ assertionResults }],
    }),
  );
}

// What npm pack --dry-run --json leaves in coverage/: the package and its unpacked size.
function writePack(repo: string, unpackedSize: number): void {
  write(
    repo,
    'coverage/pack.json',
    JSON.stringify([{ name: 'x', unpackedSize, files: [] }]),
  );
}

// What npm view leaves in coverage/ for version 2.0.1: when npm got each version.
function writePublished(
  repo: string,
  time: Readonly<Record<string, string>>,
): void {
  write(
    repo,
    'coverage/published.json',
    JSON.stringify({ version: '2.0.1', time }),
  );
}

// What npm run metrics leaves in coverage/ besides the test run: the lint report, the audit
// report, the Scorecard result, the Best Practices project, the merge and the npm time of the
// last release, and the pack report.
function writeHealthReports(repo: string): void {
  mkdirSync(join(repo, 'coverage'), { recursive: true });
  const diagnostics = [{ severity: 'warning' }, { severity: 'error' }];
  write(repo, 'coverage/lint.json', JSON.stringify({ diagnostics }));
  const vulnerabilities = { low: 1, high: 2, total: 3 };
  write(
    repo,
    'coverage/audit.json',
    JSON.stringify({ metadata: { vulnerabilities } }),
  );
  write(repo, 'coverage/scorecard.json', JSON.stringify({ score: 7.7 }));
  write(
    repo,
    'coverage/best-practices.json',
    JSON.stringify({ id: 1, ['badge_level']: 'passing' }),
  );
  const committer = { date: '2026-12-23T14:00:00Z' };
  write(repo, 'coverage/merge.json', JSON.stringify({ commit: { committer } }));
  writePublished(repo, { '2.0.1': '2026-12-23T14:03:30.123Z' });
  writePack(repo, 5000);
}

describe('metrics, run as a command', () => {
  let repo = '';

  beforeEach(() => {
    repo = scratch.make();
  });

  afterEach(() => {
    scratch.remove(repo);
  });

  it('metrics write records what the test run measured in .github/metrics.json', () => {
    mkdirSync(join(repo, '.github'));
    write(repo, '.github/metrics.json', METRICS);
    writeTestRun(repo, 99.5, 2);
    writeHealthReports(repo);

    const ran = run('write', repo);

    assert.equal(ran.status, 0, ran.stderr);
    assert.deepEqual(
      JSON.parse(readFileSync(join(repo, '.github/metrics.json'), 'utf8')),
      {
        coverage: {
          lines: 100,
          branches: 99.5,
          functions: 100,
          statements: 100,
        },
        tests: 2,
        testSeconds: 3,
        lintWarnings: 2,
        vulnerabilities: 3,
        scorecard: 7.7,
        bestPracticesLevel: 'passing',
        releaseMinutes: 3.5,
        size: { bytes: 5000, ceiling: 6250, comparables: COMPARABLES },
      },
    );
  });

  it('metrics write fails, and changes nothing, when npm has no time for the version', () => {
    mkdirSync(join(repo, '.github'));
    write(repo, '.github/metrics.json', METRICS);
    writeTestRun(repo, 99.5, 2);
    writeHealthReports(repo);
    writePublished(repo, { '2.0.0': '2026-12-23T14:03:30.123Z' });

    const ran = run('write', repo);

    assert.deepEqual(ran, {
      status: 1,
      stdout: '',
      stderr: 'coverage/published.json has no time for 2.0.1\n',
    });
    assert.equal(
      readFileSync(join(repo, '.github/metrics.json'), 'utf8'),
      METRICS,
    );
  });

  it('metrics check passes when the file matches the test run', () => {
    mkdirSync(join(repo, '.github'));
    write(repo, '.github/metrics.json', METRICS);
    writeTestRun(repo, 99.5, 2);
    writeHealthReports(repo);
    run('write', repo);

    const ran = run('check', repo);

    assert.deepEqual(ran, {
      status: 0,
      stdout: [
        '::notice::2 tests took 3 seconds here; .github/metrics.json records 2 tests in 3 seconds.',
        '::notice::The package is 5000 bytes, under its ceiling of 6250, as .github/metrics.json records.',
        '',
      ].join('\n'),
      stderr: '',
    });
  });

  it('metrics check passes a package that grew but stays under its ceiling', () => {
    mkdirSync(join(repo, '.github'));
    write(repo, '.github/metrics.json', METRICS);
    writeTestRun(repo, 99.5, 2);
    writeHealthReports(repo);
    run('write', repo);
    writePack(repo, 6250);

    const ran = run('check', repo);

    assert.equal(ran.status, 0, ran.stdout);
    assert.match(
      ran.stdout,
      /::notice::The package is 6250 bytes, under its ceiling of 6250; /u,
    );
  });

  it('metrics check fails when the package is above its ceiling', () => {
    mkdirSync(join(repo, '.github'));
    write(repo, '.github/metrics.json', METRICS);
    writeTestRun(repo, 99.5, 2);
    writeHealthReports(repo);
    run('write', repo);
    writePack(repo, 6251);

    const ran = run('check', repo);

    assert.equal(ran.status, 1);
    assert.match(
      ran.stdout,
      /::error::The package is 6251 bytes, above its ceiling of 6250: /u,
    );
  });

  it('metrics check fails and names coverage the file no longer matches', () => {
    mkdirSync(join(repo, '.github'));
    write(repo, '.github/metrics.json', METRICS);
    writeTestRun(repo, 99.5, 2);
    writeHealthReports(repo);
    run('write', repo);
    writeTestRun(repo, 100, 3);

    const ran = run('check', repo);

    assert.equal(ran.status, 1);
    assert.equal(
      ran.stdout,
      [
        '::error::Branch coverage changed from 99.5 to 100 percent. Run npm run metrics and commit .github/metrics.json.',
        '::notice::3 tests took 4.5 seconds here; .github/metrics.json records 2 tests in 3 seconds.',
        '::notice::The package is 5000 bytes, under its ceiling of 6250, as .github/metrics.json records.',
        '',
      ].join('\n'),
    );
  });

  it('metrics fails on a word other than write or check', () => {
    const ran = run('show', repo);

    assert.deepEqual(ran, {
      status: 1,
      stdout: '',
      stderr: 'Usage: node .github/scripts/metrics.mts write|check\n',
    });
  });
});
