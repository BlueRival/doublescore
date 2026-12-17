import * as assert from 'assert';
import __ from '../../src/index';

describe('isNumber', () => {
  it('returns true for integers, floats and Infinity', () => {
    assert.deepStrictEqual(
      [0, -3, 1.5, Infinity].map(value => __.isNumber(value)),
      [true, true, true, true],
    );
  });

  it('returns false for NaN, numeric text, Number objects and null', () => {
    assert.deepStrictEqual(
      [NaN, '1', new Number(1), null].map(value => __.isNumber(value)),
      [false, false, false, false],
    );
  });

  it('gives the same answer from the wrapper', () => {
    assert.strictEqual(__(2).isNumber(), true);
    assert.strictEqual(__('2').isNumber(), false);
  });
});
