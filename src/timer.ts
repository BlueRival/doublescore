/**
 * Starts a timer, and returns the function that reads it: the milliseconds since the timer
 * started. Reading it with reset set to true also starts it again.
 */
export default function timer(): (reset?: boolean) => number {
  // Counts from 1 ms after now, for the time this function itself takes.
  const offset = 1;
  let start = new Date().getTime() + offset;
  return (reset = false) => {
    const now = new Date().getTime();
    const elapsed = Math.max(0, now - start);
    if (reset) {
      start = now + offset;
    }
    return elapsed;
  };
}
