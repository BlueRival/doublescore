// A user's file that loads doublescore with import. It is type checked, never run.

import __, {
  clone,
  flatten,
  getType,
  isArray,
  isNumber,
  isObject,
  iterate,
  mixin,
  timer,
  wait,
  type Path,
  type TypeName,
  type Value,
} from 'doublescore';

const defaults = { port: 80, db: { host: 'localhost' } };
const merged: typeof defaults = mixin(defaults, { port: 8080 });
const copy: number[] = clone([1, 2, 3]);
const type: TypeName = getType(1.5);
const flags: boolean[] = [isArray([]), isNumber(1), isObject({})];
const elapsed: number = timer()();
const paused: Promise<void> = wait(1);
const leaves: Value[] = flatten([1, [2, 3]]);

iterate({ a: [1, 2] }, (leaf: Value, path: Path) => {
  console.error(leaf, path);
});

const wrapped: typeof defaults = __(defaults).mixin({ port: 1 });
console.error(merged, copy, type, flags, elapsed, paused, leaves, wrapped);
