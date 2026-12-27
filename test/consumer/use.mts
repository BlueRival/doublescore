// A user's file that loads doublescore with import. It is type checked, never run.

import doublescore, {
  __,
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
  type Wrapped,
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

// __ and doublescore are the same function, and each names the types too.
const same: typeof doublescore = __;
const first: __.Value = leaves[0];
const second: doublescore.Value = leaves[1];

// The type of a wrapped value can be named.
const wrapper: Wrapped<typeof defaults> = __(defaults);
const wrapped: typeof defaults = wrapper.mixin({ port: 1 });

// A source gives any part of the target, at any depth: the example of the README.
interface Options {
  readonly port: number;
  readonly db: { readonly host: string; readonly pool: number };
  readonly hosts: readonly { readonly name: string; readonly weight: number }[];
  readonly started: Date;
}
const options: Options = {
  port: 80,
  db: { host: 'localhost', pool: 5 },
  hosts: [{ name: 'a', weight: 1 }],
  started: new Date(0),
};
const deep: Options = mixin(
  options,
  { port: 8080 },
  { db: { host: 'db.example.com' } },
  { hosts: [{ name: 'b', weight: 2 }] },
  { started: new Date(1) },
);
const deepWrapped: Options = __(options).mixin({ db: { pool: 10 } });
console.error(
  merged,
  copy,
  type,
  flags,
  elapsed,
  paused,
  leaves,
  same,
  first,
  second,
  wrapped,
  deep,
  deepWrapped,
);
