import * as assert from 'assert';
import __, { type Value } from '../../src/index';

// Widens the type of a value, so a test can pass a source of another kind than the target,
// as data parsed from JSON can.
const loose = <V>(value: V): V | number | null => value;

// A target whose fields may hold any value, as one parsed from JSON may.
const anyFields = (
  fields: Readonly<Record<string, Value>>,
): Readonly<Record<string, Value>> => fields;

const errorOf = (attempt: () => Value): string => {
  try {
    attempt();
    return 'no error';
  } catch (error) {
    return error instanceof TypeError ? error.message : 'not a TypeError';
  }
};

interface Link {
  readonly next?: Link;
  readonly mark?: number;
}

const run = (): number => 1;
const other = (): number => 2;

describe('mixin', () => {
  it('merges nested objects of each source in turn into a copy, and changes no input', () => {
    const defaults = {
      port: 80,
      db: { host: 'localhost', pool: 5 },
      tags: ['a'],
    };
    const first = { port: 8080 };
    const second = { db: { host: 'db', pool: 10 } };
    const merged = __.mixin(defaults, first, second);

    assert.deepStrictEqual(
      [merged, defaults, first, second, merged.db === second.db],
      [
        { port: 8080, db: { host: 'db', pool: 10 }, tags: ['a'] },
        { port: 80, db: { host: 'localhost', pool: 5 }, tags: ['a'] },
        { port: 8080 },
        { db: { host: 'db', pool: 10 } },
        false,
      ],
    );
  });

  it('gives the same result through the wrapper', () => {
    assert.deepStrictEqual(__({ a: 1, b: 2 }).mixin({ b: 3 }), { a: 1, b: 3 });
  });

  it('never lets undefined or a missing field change a value', () => {
    const target: { a: number | undefined; b: string } = { a: 1, b: 'x' };
    const merged = __.mixin(target, { a: undefined }, {});

    assert.deepStrictEqual(merged, { a: 1, b: 'x' });
  });

  it('replaces any value but an object or array, null included', () => {
    const merged = __.mixin(
      { a: loose(1), b: loose('x'), c: run, d: new Date(0) },
      { a: null, b: 'y', c: other, d: new Date(5) },
    );

    assert.deepStrictEqual(
      [merged.a, merged.b, merged.c === other, merged.d.getTime()],
      [null, 'y', true, 5],
    );
  });

  it('keeps an object or array in the target when the source has another kind of value', () => {
    const merged = __.mixin(
      { a: loose({ b: 1 }), c: loose([1]) },
      { a: null, c: 5 },
    );

    assert.deepStrictEqual(merged, { a: { b: 1 }, c: [1] });
  });

  it('merges by index into an array, and ignores any key that is not an index', () => {
    const merged = __.mixin(anyFields({ list: [1, 2, 3], more: [1, 2, 3] }), {
      list: { 1: 9, x: 1 },
      more: [9],
    });

    assert.deepStrictEqual(merged, { list: [1, 9, 3], more: [9, 2, 3] });
  });

  it('merges an array into an object by its indexes as keys', () => {
    const merged = __.mixin(anyFields({ a: { x: 1 } }), { a: [7, 8] });

    assert.deepStrictEqual(merged, { a: { 0: 7, 1: 8, x: 1 } });
  });

  it('refuses a target that is not a plain object or an array', () => {
    const messages = [
      errorOf(() => __.mixin<number>(1, 2)),
      errorOf(() => __.mixin(new Map(), {})),
    ];

    assert.deepStrictEqual(messages, [
      'doublescore mixin needs a plain object or an array to merge into',
      'doublescore copies only plain objects, arrays, dates and regular expressions',
    ]);
  });

  it('keeps fields named __proto__ and constructor as data, and changes no prototype', () => {
    const merged = __.mixin(
      {},
      { ['__proto__']: { polluted: true } },
      { constructor: { prototype: { polluted: true } } },
    );

    assert.deepStrictEqual(
      [
        Object.getOwnPropertyDescriptor(merged, '__proto__')?.value,
        Object.getOwnPropertyDescriptor(merged, 'constructor')?.value,
        Reflect.getPrototypeOf(merged) === Object.prototype,
        Reflect.has({}, 'polluted'),
      ],
      [{ polluted: true }, { prototype: { polluted: true } }, true, false],
    );
  });

  it('merges structures nested deeper than the call stack could hold', () => {
    const depth = 100_000;
    let target: Link = {};
    let source: Link = { mark: 1 };
    for (let level = 0; level < depth; level++) {
      target = { next: target };
      source = { next: source };
    }
    let deepest: Link = __.mixin(target, source);
    for (let node = deepest.next; node !== undefined; node = node.next) {
      deepest = node;
    }

    assert.strictEqual(deepest.mark, 1);
  });
});
