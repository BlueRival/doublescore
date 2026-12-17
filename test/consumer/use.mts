// A user's file that loads doublescore with import. It is type checked, never run.

import __, {
  clone,
  getType,
  isArray,
  isNumber,
  isObject,
  iterate,
  mixin,
  timer,
} from 'doublescore';

const merged = mixin({ a: 1 }, { b: 2 });
const copy = clone([1, 2, 3]);
const type: string = getType(1.5);
const flags: boolean[] = [isArray([]), isNumber(1), isObject({})];
const elapsed: number = timer()();

iterate({ a: [1, 2] }, (value: number, path?: unknown[]) => {
  console.error(value, path);
});

const flat = __([[1], [2, 3]]).iterate.flatten();
console.error(merged, copy, type, flags, elapsed, flat, __.mixin({}, {}));
