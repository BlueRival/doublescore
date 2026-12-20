// Runs in an empty project where the packed package is installed. Fails with a message
// when the package does not load or a function gives the wrong answer.
'use strict';

const assert = require('assert');
const __ = require('doublescore');

assert.strictEqual(typeof __, 'function', 'require gives the doublescore function');
assert.strictEqual(__.getType(1.5), 'float');
assert.strictEqual(__.isObject({}), true);
assert.strictEqual(__.isArray([]), true);
assert.deepStrictEqual(__.mixin({ a: { b: 1 } }, { a: { c: 2 } }), { a: { b: 1, c: 2 } });
const input = { a: [1, { b: 2 }] };
const copy = __.clone(input);
assert.deepStrictEqual(copy, input);
assert.notStrictEqual(copy.a, input.a);
const seen = [];
__.iterate({ a: 1, b: [2] }, (value) => seen.push(value));
assert.deepStrictEqual(seen, [1, 2]);
assert.strictEqual(typeof __.timer()(), 'number');

console.log('doublescore ' + require('doublescore/package.json').version + ' loads on Node.js ' + process.version + '.');
