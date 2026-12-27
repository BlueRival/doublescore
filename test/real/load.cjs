'use strict';

// A real run of the installed package: loads it with require, as a CommonJS user does, and
// calls its functions. Any difference ends the run with an error.
//
//   node .real/load.cjs   (test/real/install-package.sh puts it there)

const assert = require('node:assert');
const doublescore = require('doublescore');

const source = { list: [1, { a: 2 }] };
const copy = doublescore.clone(source);
assert.deepStrictEqual(copy, source);
assert.notStrictEqual(copy.list, source.list);
assert.deepStrictEqual(
  doublescore.mixin({ a: 1, b: { c: 2 } }, { b: { d: 3 } }),
  {
    a: 1,
    b: { c: 2, d: 3 },
  },
);
assert.deepStrictEqual(doublescore.flatten([1, [2, { c: 3 }]]), [1, 2, 3]);
assert.strictEqual(doublescore.getType(1.5), 'float');
assert.strictEqual(doublescore({ a: 1 }).isObject(), true);
const { __, mixin } = doublescore;
assert.strictEqual(__, doublescore);
assert.deepStrictEqual(__({ a: 1 }).mixin({ a: 2 }), mixin({ a: 1 }, { a: 2 }));
console.log('require loads doublescore');
