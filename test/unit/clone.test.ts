import * as assert from 'assert';
import __ from '../../src/index';

// A field named __proto__ as JSON.parse makes it: an own field that holds data, not the
// prototype. A computed key in an object literal makes the same own field.
const protoField = <V>(value: V): { readonly ['__proto__']: V } => ({
  ['__proto__']: value,
});

interface Link {
  readonly next?: Link;
}

const run = (): number => 1;

describe('clone', () => {
  it('returns each primitive value as it is', () => {
    const values = [
      1,
      1.5,
      'text',
      true,
      null,
      undefined,
      10n,
      Symbol.iterator,
    ];

    assert.deepStrictEqual(
      values.map(value => __.clone(value)),
      values,
    );
  });

  it('copies nested objects and arrays, sharing no object with the original', () => {
    const original = { a: 1, b: { c: [1, { d: 'x' }] } };
    const copy = __.clone(original);

    assert.deepStrictEqual(
      [
        copy,
        copy === original,
        copy.b === original.b,
        copy.b.c === original.b.c,
      ],
      [original, false, false, false],
    );
  });

  it('gives the same copy through the wrapper', () => {
    const original = [{ a: 1 }];

    assert.deepStrictEqual(__(original).clone(), original);
  });

  it('keeps the holes of an array', () => {
    const sparse: number[] = [];
    sparse[0] = 1;
    sparse[2] = 3;
    const copy = __.clone(sparse);

    assert.deepStrictEqual([copy.length, 1 in copy, copy[2]], [3, false, 3]);
  });

  it('copies a date and a regular expression as new values of their own class', () => {
    const date = new Date('2026-01-15T09:00:00.000Z');
    const pattern = /a+/giu;
    const copy = __.clone({ date, pattern });

    assert.deepStrictEqual(
      [
        copy.date instanceof Date && copy.date.getTime(),
        copy.date === date,
        copy.pattern instanceof RegExp && copy.pattern.toString(),
        copy.pattern === pattern,
      ],
      [date.getTime(), false, '/a+/giu', false],
    );
  });

  it('keeps the same function, since a function is not data', () => {
    assert.strictEqual(__.clone({ run }).run, run);
  });

  it('copies an object that has no prototype', () => {
    const original = { __proto__: null, a: 1 };
    const copy = __.clone(original);

    assert.deepStrictEqual(
      [Reflect.getPrototypeOf(copy), Object.entries(copy)],
      [null, [['a', 1]]],
    );
  });

  it('refuses an instance of a class, a map and a circular structure', () => {
    class Point {
      public readonly x = 1;
    }
    const circle: { self?: object } = {};
    circle.self = circle;
    const messages = [new Point(), new Map(), circle].map(value => {
      try {
        __.clone({ value });
        return 'no error';
      } catch (error) {
        return error instanceof TypeError ? error.message : 'not a TypeError';
      }
    });

    assert.deepStrictEqual(messages, [
      'doublescore copies only plain objects, arrays, dates and regular expressions',
      'doublescore copies only plain objects, arrays, dates and regular expressions',
      'doublescore cannot copy a circular structure',
    ]);
  });

  it('copies one object reached by two paths into two copies', () => {
    const shared = { a: 1 };
    const copy = __.clone({ left: shared, right: shared });

    assert.deepStrictEqual(
      [copy.left, copy.right, copy.left === copy.right],
      [shared, shared, false],
    );
  });

  it('keeps a field named __proto__ as data, and changes no prototype', () => {
    const copy = __.clone(protoField({ polluted: true }));

    assert.deepStrictEqual(
      [
        Object.getOwnPropertyDescriptor(copy, '__proto__')?.value,
        Reflect.getPrototypeOf(copy) === Object.prototype,
        Reflect.has({}, 'polluted'),
      ],
      [{ polluted: true }, true, false],
    );
  });

  it('copies structures nested deeper than the call stack could hold', () => {
    const depth = 100_000;
    let nested: Link = {};
    for (let level = 0; level < depth; level++) {
      nested = { next: nested };
    }
    let levels = 0;
    for (
      let node: Link | undefined = __.clone(nested);
      node !== undefined;
      node = node.next
    ) {
      levels++;
    }

    assert.strictEqual(levels, depth + 1);
  });
});
