// A user's file that loads doublescore with require. It is type checked, never run.

import __ = require('doublescore');

const merged = __.mixin({ a: 1 }, { b: 2 });
const copy = __.clone([1, 2, 3]);
const type: string = __.getType(1.5);
const flags: boolean[] = [__.isArray([]), __.isNumber(1), __.isObject({})];
const elapsed: number = __.timer()();

__.iterate({ a: [1, 2] }, (value: number, path?: unknown[]) => {
  console.error(value, path);
});

const flat = __([[1], [2, 3]]).iterate.flatten();
console.error(merged, copy, type, flags, elapsed, flat, __({}).isObject());
