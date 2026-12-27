import * as assert from 'assert';
import __ from '../../src/index';
import esm, * as named from '../../src/index.mts';

describe('ESM entry', () => {
  it('hands on the same function that require gets', () => {
    assert.strictEqual(esm, __);
  });

  it('names that function __ too, for import and for require', () => {
    assert.strictEqual(named.__, __);
    assert.strictEqual(__.__, __);
  });

  it('names each member of that function', () => {
    assert.deepStrictEqual(
      [
        named.clone,
        named.flatten,
        named.getType,
        named.isArray,
        named.isNumber,
        named.isObject,
        named.iterate,
        named.mixin,
        named.timer,
        named.wait,
      ],
      [
        __.clone,
        __.flatten,
        __.getType,
        __.isArray,
        __.isNumber,
        __.isObject,
        __.iterate,
        __.mixin,
        __.timer,
        __.wait,
      ],
    );
  });
});
