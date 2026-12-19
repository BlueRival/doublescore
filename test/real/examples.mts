// A real run of the examples on the project's page, https://bluerival.com/oss/doublescore,
// as they stand, with the installed package.
//
// Each Markdown file in site/pages/overview/examples holds code blocks. A block whose
// language is javascript is a program. It runs with Node.js next to the installed package,
// so `doublescore` is the package and no other package can be loaded. Its lines that start
// with "// " are what it must print, in that order, and it must print nothing else. So the
// page never shows code that fails, or output that the code does not print.
//
//   node test/real/examples.mts .real   (after test/real/install-package.sh)
//
// Exits with 1 when any program differs.

import { execFile } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXAMPLES = fileURLToPath(
  new URL('../../site/pages/overview/examples/', import.meta.url),
);

// A javascript code block: the line that opens it, its code, and the line that closes it.
const BLOCK = /^```javascript[^\n]*\n(?<code>.*?)^```[ \t]*$/gmsu;

// A line of a program that starts with this shows what the program prints.
const PRINTS = '// ';

// Far longer than any example takes.
const LIMIT_MS = 10_000;

interface Program {
  /** The file of the example, and which of its programs this is. */
  readonly name: string;
  readonly code: string;
}

/** How a run of a program ended. `failure` is '' when it exited by itself with code 0. */
interface Outcome {
  readonly failure: string;
  readonly stdout: string;
  readonly stderr: string;
}

// Every program of every example, in the order of the files' names.
function programs(): readonly Program[] {
  const files = readdirSync(EXAMPLES).filter(file => file.endsWith('.md'));
  return files
    .toSorted((one, other) => one.localeCompare(other))
    .flatMap(file => {
      const text = readFileSync(join(EXAMPLES, file), 'utf8');
      return [...text.matchAll(BLOCK)].map((block, at) => ({
        name: `${file}, program ${String(at + 1)}`,
        code: block.groups?.['code'] ?? '',
      }));
    });
}

// What a program says it prints.
function expected(code: string): string {
  return code
    .split('\n')
    .filter(line => line.startsWith(PRINTS))
    .map(line => `${line.slice(PRINTS.length)}\n`)
    .join('');
}

// What is wrong with a run of a program, or '' when it printed what it says it prints.
function faultOf(
  { name, code }: Program,
  { failure, stdout, stderr }: Outcome,
): string {
  if (failure !== '') {
    return `${name}: failed, or did not exit in time: ${failure}`;
  }
  if (stdout !== expected(code) || stderr !== '') {
    return (
      `${name}: printed ${JSON.stringify(stdout)} and wrote ${JSON.stringify(stderr)} ` +
      `to stderr. It says it prints ${JSON.stringify(expected(code))}`
    );
  }
  return '';
}

// Runs one program to its end, from a file in `folder`. Returns what is wrong with the run.
async function check(
  program: Program,
  folder: string,
  at: number,
): Promise<string> {
  const file = join(folder, `example-${String(at + 1)}.mjs`);
  writeFileSync(file, program.code);
  const outcome = await new Promise<Outcome>(done => {
    execFile(
      process.execPath,
      [file],
      { cwd: folder, timeout: LIMIT_MS, killSignal: 'SIGKILL' },
      (error, stdout, stderr) => {
        done({ failure: error === null ? '' : error.message, stdout, stderr });
      },
    );
  });
  return faultOf(program, outcome);
}

async function main(): Promise<void> {
  const installed = process.argv[2];
  if (installed === undefined) {
    throw new Error(
      'Usage: node test/real/examples.mts <folder of the installed package>',
    );
  }
  // A new folder inside the one that holds node_modules, so `doublescore` resolves to the
  // installed package.
  const folder = mkdtempSync(join(resolve(installed), 'examples-'));
  const found = programs();
  const faults =
    found.length === 0
      ? [`No javascript code block found in ${EXAMPLES}`]
      : (
          await Promise.all(
            found.map(async (program, at) => await check(program, folder, at)),
          )
        ).filter(fault => fault !== '');
  for (const fault of faults) {
    console.error(fault);
  }
  console.log(
    `${String(found.length - faults.length)} of ${String(found.length)} examples printed what they show.`,
  );
  if (faults.length > 0) {
    process.exitCode = 1;
  }
}

await main();
