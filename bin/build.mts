// Builds the package that is published: removes dist, then compiles src into it. A file
// left in dist from an earlier build would otherwise be published with the new ones.

import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

rmSync(join(root, 'dist'), { recursive: true, force: true });

const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const compile = (...options: readonly string[]): boolean =>
  spawnSync(process.execPath, [tsc, '-p', 'tsconfig.build.json', ...options], {
    cwd: root,
    stdio: 'inherit',
  }).status === 0;

// The comments are published once, in the type files, where editors show them.
const built =
  compile('--emitDeclarationOnly') &&
  compile('--declaration', 'false', '--removeComments');
process.exitCode = built ? 0 : 1;
