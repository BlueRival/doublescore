// Wrong uses of doublescore that must not compile. Each ends with a comment that says so,
// and lint/must-not-compile.mts checks that the compiler reports an error on each such line
// and on no other. It is type checked, never run.

import doublescore, {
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

// The wrapper keeps the type of the value it wraps.
const wrapped: Config = doublescore(config).mixin({ port: 1 });
doublescore(config).mixin({ db: 5 }); // does not compile: db is an object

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
  wrapped,
  kind,
  notAKind,
  leaves,
);
