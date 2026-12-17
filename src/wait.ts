// setTimeout stores its delay as a signed 32-bit integer. A longer delay, or one that is not a
// number of milliseconds at all, makes it fire at once instead of waiting.
const longestMs = 2_147_483_647;

/**
 * Returns a promise that resolves once ms milliseconds have passed. It rejects with a RangeError
 * when ms is not a number from 0 to 2147483647, the delays setTimeout can wait for.
 */
export default async function wait(ms: number): Promise<void> {
  if (!(ms >= 0 && ms <= longestMs)) {
    throw new RangeError(
      `wait() needs a number of milliseconds from 0 to ${String(longestMs)}, and got ${String(ms)}`,
    );
  }
  await new Promise(done => {
    setTimeout(done, ms);
  });
}
