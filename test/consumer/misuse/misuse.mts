// Wrong uses of doublescore that must not compile. Each ends with a comment that says so,
// and lint/must-not-compile.mts checks that the compiler reports an error on each such line
// and on no other. It is type checked, never run.

import doublescore, {
  __,
  clone,
  flatten,
  getType,
  iterate,
  mixin,
  type TypeName,
  type Value,
} from 'doublescore';

interface Config {
  readonly port: number;
  readonly db: { readonly host: string };
}

const config: Config = { port: 80, db: { host: 'localhost' } };

// The copy has the type of what was copied.
const copied: Config = clone(config);
const notString: string = clone(config); // does not compile: a copy of Config is not a string
const lostField: { readonly name: string } = clone(config); // does not compile: Config has no name

// mixin returns the type of its target, and each source holds fields of that type.
const merged: Config = mixin(config, { port: 8080 });
mixin(config, { port: '8080' }); // does not compile: port is a number
mixin(config, { name: 'x' }); // does not compile: Config has no name
const mergedWrong: string = mixin(config, {}); // does not compile: the result is a Config
const mergedDeep: Config = mixin(config, { db: { host: 'db.example.com' } });
mixin(config, { db: { host: 5 } }); // does not compile: host is a string
mixin(config, { db: { name: 'x' } }); // does not compile: db has no name
const timed: { readonly started: Date } = { started: new Date(0) };
mixin(timed, { started: {} }); // does not compile: a source replaces a Date whole, so it gives a Date

// A part merges only where the target is sure to hold an object. Anywhere else a source gives the whole value.
interface Loose {
  readonly db?: { readonly host: string; readonly pool: number };
  readonly cache: { readonly size: number } | null;
  readonly list: readonly { readonly a: number; readonly b: number }[];
}
const loose: Loose = { cache: null, list: [] };
mixin(loose, { db: { host: 'x' } }); // does not compile: db is optional, so the target may have none to merge into
mixin(loose, { cache: {} }); // does not compile: cache may be null, so a source gives all of it
mixin(loose, { list: [{ a: 1 }] }); // does not compile: an element of an array is given whole
const looseWhole: Loose = mixin(loose, {
  db: { host: 'x', pool: 1 },
  list: [{ a: 1, b: 2 }],
});

// The wrapper keeps the type of the value it wraps.
const wrapped: Config = doublescore(config).mixin({ port: 1 });
doublescore(config).mixin({ db: 5 }); // does not compile: db is an object
doublescore(config).mixin({ db: { host: 5 } }); // does not compile: host is a string
__(config).mixin({ port: '1' }); // does not compile: port is a number

// getType names one of its kinds, and nothing else.
const kind: TypeName = getType(1);
const notAKind: 'number' = getType(1); // does not compile: getType says integer or float, never number

// The visitor of iterate gets a leaf and its path, nothing else.
iterate(config, (leaf, path) => {
  const key: number | string | undefined = path[0];
  console.error(leaf, key);
});
const byName = (leaf: Value, path: string): void => {
  console.error(leaf, path);
};
iterate(config, byName); // does not compile: a path is a list of keys
const leaves: string[] = flatten(config); // does not compile: leaves can be any value

console.error(
  copied,
  notString,
  lostField,
  merged,
  mergedWrong,
  mergedDeep,
  looseWhole,
  wrapped,
  kind,
  notAKind,
  leaves,
);
