// A user's file that loads doublescore with require. It is type checked, never run.

import __ = require('doublescore');

const defaults = { port: 80, db: { host: 'localhost' } };
const merged: typeof defaults = __.mixin(defaults, { port: 8080 });
const copy: number[] = __.clone([1, 2, 3]);
const type: __.TypeName = __.getType(1.5);
// __ is a member too, for const { __, mixin } = require('doublescore').
const alias: number[] = __.__([1, 2]).clone();
const flags: boolean[] = [__.isArray([]), __.isNumber(1), __.isObject({})];
const elapsed: number = __.timer()();
const paused: Promise<void> = __.wait(1);
// The type of a wrapped value can be named.
const wrapper: __.Wrapped<object> = __({});
const leaves: __.Value[] = __.flatten([1, [2, 3]]);

__.iterate({ a: [1, 2] }, (leaf: __.Value, path: __.Path) => {
  console.error(leaf, path);
});

console.error(
  merged,
  copy,
  type,
  alias,
  flags,
  elapsed,
  paused,
  leaves,
  wrapper.isObject(),
);
