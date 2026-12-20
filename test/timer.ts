import * as assert from 'assert';
type __ = typeof import( '../index' );

// The timer reads the clock of Date. A fake clock makes each reading exact, so no test waits
// for time to pass. The timer starts counting 1 ms after it is created or reset.
export default function ( __: __ ) {

  describe( 'timer', () => {

    beforeEach( () => {
      vi.useFakeTimers( { now: new Date( '2026-01-15T09:00:00.000Z' ) } );
    } );

    afterEach( () => {
      vi.useRealTimers();
    } );

    it( 'returns 0 when read before any time has passed', () => {
      const timer = __.timer();

      assert.strictEqual( timer(), 0 );
    } );

    it( 'returns the time since it started', () => {
      const timer = __.timer();
      vi.advanceTimersByTime( 100 );

      assert.strictEqual( timer(), 99 );
    } );

    it( 'keeps counting from the start across readings', () => {
      const timer = __.timer();
      const readings: number[] = [];
      for ( let i = 0; i < 3; i++ ) {
        vi.advanceTimersByTime( 50 );
        readings.push( timer() );
      }

      assert.deepStrictEqual( readings, [ 49, 99, 149 ] );
    } );

    it( 'starts again from the reading when reset', () => {
      const timer = __.timer();
      const readings: number[] = [];
      for ( let i = 0; i < 3; i++ ) {
        vi.advanceTimersByTime( 50 );
        readings.push( timer( true ) );
      }

      assert.deepStrictEqual( readings, [ 49, 49, 49 ] );
    } );

  } );

}
