import * as assert from 'assert';
import __, { type Path, type Value } from '../../src/index';

const visits = (value: Value): (readonly [Value, Path])[] => {
  const seen: (readonly [Value, Path])[] = [];
  __.iterate(value, (leaf, path) => {
    seen.push([leaf, path]);
  });
  return seen;
};

interface Link {
  readonly next?: Link;
  readonly mark?: number;
}

const run = (): number => 1;

describe('iterate', () => {
  it('visits every leaf in order, with the indexes and keys that lead to it', () => {
    assert.deepStrictEqual(
      visits({ list: [1, { a: 'x' }], b: true, c: { d: { e: null } } }),
      [
        [1, ['list', 0]],
        ['x', ['list', 1, 'a']],
        [true, ['b']],
        [null, ['c', 'd', 'e']],
      ],
    );
  });

  it('visits a value that is not a container once, with an empty path', () => {
    assert.deepStrictEqual(visits(5), [[5, []]]);
  });

  it('visits nothing inside an empty object, an empty array or a hole', () => {
    const sparse: number[] = [];
    sparse[1] = 2;

    assert.deepStrictEqual(visits({ a: {}, b: [], c: sparse }), [
      [2, ['c', 1]],
    ]);
  });

  it('treats a date, a regular expression and a function as leaves', () => {
    const date = new Date(0);
    const pattern = /a/u;

    assert.deepStrictEqual(visits([date, pattern, run]), [
      [date, [0]],
      [pattern, [1]],
      [run, [2]],
    ]);
  });

  it('gives the same visits through the wrapper', () => {
    const seen: Path[] = [];
    __({ a: [1, 2] }).iterate((_leaf, path) => {
      seen.push(path);
    });

    assert.deepStrictEqual(seen, [
      ['a', 0],
      ['a', 1],
    ]);
  });

  it('refuses an instance of a class and a circular structure', () => {
    const circle: { self?: object } = {};
    circle.self = circle;
    const messages = [{ value: new Map() }, circle].map(value => {
      try {
        visits(value);
        return 'no error';
      } catch (error) {
        return error instanceof TypeError ? error.message : 'not a TypeError';
      }
    });

    assert.deepStrictEqual(messages, [
      'doublescore walks only plain objects and arrays, not instances of classes',
      'doublescore cannot walk a circular structure',
    ]);
  });

  it('walks structures nested deeper than the call stack could hold', () => {
    const depth = 100_000;
    let nested: Link = { mark: 1 };
    for (let level = 0; level < depth; level++) {
      nested = { next: nested };
    }
    const seen = visits(nested);

    assert.deepStrictEqual(
      [seen.length, seen[0]?.[0], seen[0]?.[1].length],
      [1, 1, depth + 1],
    );
  });
});

describe('flatten', () => {
  it('lists the leaves of every value in order', () => {
    assert.deepStrictEqual(
      __.flatten([1, [2, { a: 3, b: [4] }]], 5, {
        c: null,
        d: undefined,
        f: run,
      }),
      [1, 2, 3, 4, 5, null, undefined, run],
    );
  });

  it('gives the same leaves through the wrapper', () => {
    assert.deepStrictEqual(__([[1], [2, 3]]).flatten(), [1, 2, 3]);
  });

  it('lists nothing for no values', () => {
    assert.deepStrictEqual(__.flatten(), []);
  });
});
