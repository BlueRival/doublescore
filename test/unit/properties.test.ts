import * as assert from 'assert';
import * as fc from 'fast-check';
import __ from '../../src/index';

// Laws that hold for any value JSON can hold, checked on values that fast-check makes.
const json = fc.jsonValue();
const jsonObject = fc.dictionary(fc.string(), json);

describe('properties', () => {
  it('clone gives a value equal to its input, and leaves the input as it was', async () => {
    await fc.assert(
      fc.property(json, value => {
        const before = JSON.stringify(value);
        assert.deepStrictEqual(
          [__.clone(value), JSON.stringify(value)],
          [value, before],
        );
      }),
    );
  });

  it('mixin of an object with itself, or with an empty object, gives the object', async () => {
    await fc.assert(
      fc.property(jsonObject, value => {
        assert.deepStrictEqual(
          [__.mixin(value, value), __.mixin(value, {})],
          [value, value],
        );
      }),
    );
  });

  it('mixin leaves its inputs as they were', async () => {
    await fc.assert(
      fc.property(jsonObject, jsonObject, (target, source) => {
        const before = JSON.stringify([target, source]);
        __.mixin(target, source);
        assert.strictEqual(JSON.stringify([target, source]), before);
      }),
    );
  });

  it('flatten of a copy gives the leaves of the original', async () => {
    await fc.assert(
      fc.property(json, value => {
        assert.deepStrictEqual(__.flatten(__.clone(value)), __.flatten(value));
      }),
    );
  });
});
