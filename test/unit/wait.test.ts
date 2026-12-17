import * as assert from 'assert';
import __ from '../../src/index';

// wait() uses setTimeout. A fake clock moves time forward by hand, so no test waits for time
// to pass. Each test records whether the promise has settled at each step of the clock.
describe('wait', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves once the given milliseconds have passed, and not before', async () => {
    const steps: string[] = [];
    const waiting = __.wait(100).then(() => {
      steps.push('resolved');
    });

    await vi.advanceTimersByTimeAsync(99);
    steps.push('99 ms');
    await vi.advanceTimersByTimeAsync(1);
    await waiting;

    assert.deepStrictEqual(steps, ['99 ms', 'resolved']);
  });

  it('resolves after 0 ms, once the timers run', async () => {
    const steps: string[] = [];
    const waiting = __.wait(0).then(() => {
      steps.push('resolved');
    });
    steps.push('called');
    await vi.advanceTimersByTimeAsync(0);
    await waiting;

    assert.deepStrictEqual(steps, ['called', 'resolved']);
  });

  it('resolves after the longest delay setTimeout supports', async () => {
    const longest = 2_147_483_647;
    const steps: string[] = [];
    const waiting = __.wait(longest).then(() => {
      steps.push('resolved');
    });

    await vi.advanceTimersByTimeAsync(longest - 1);
    steps.push('one ms before');
    await vi.advanceTimersByTimeAsync(1);
    await waiting;

    assert.deepStrictEqual(steps, ['one ms before', 'resolved']);
  });

  it('rejects a time that setTimeout would not wait for', async () => {
    const rejected: string[] = [];
    for (const ms of [
      -1,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      2_147_483_648,
    ]) {
      try {
        await __.wait(ms);
        rejected.push('resolved');
      } catch (error) {
        rejected.push(
          error instanceof RangeError ? error.message : 'not a RangeError',
        );
      }
    }

    assert.deepStrictEqual(rejected, [
      'wait() needs a number of milliseconds from 0 to 2147483647, and got -1',
      'wait() needs a number of milliseconds from 0 to 2147483647, and got NaN',
      'wait() needs a number of milliseconds from 0 to 2147483647, and got Infinity',
      'wait() needs a number of milliseconds from 0 to 2147483647, and got 2147483648',
    ]);
  });
});
