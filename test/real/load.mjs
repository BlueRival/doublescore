// A real run of the installed package: loads it with import, as an ECMAScript module user
// does, and checks that the named exports are the functions of the default export. Any
// difference ends the run with an error.
//
//   node .real/load.mjs   (test/real/install-package.sh puts it there)

import assert from 'node:assert';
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
} from 'doublescore';

assert.strictEqual(__, doublescore);
assert.deepStrictEqual(
  [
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
  ],
  [
    doublescore.clone,
    doublescore.flatten,
    doublescore.getType,
    doublescore.isArray,
    doublescore.isNumber,
    doublescore.isObject,
    doublescore.iterate,
    doublescore.mixin,
    doublescore.timer,
    doublescore.wait,
  ],
);
assert.deepStrictEqual(mixin({ a: 1 }, { a: 2 }), { a: 2 });
assert.deepStrictEqual(flatten([1, [2]]), [1, 2]);
console.log('import loads doublescore');
