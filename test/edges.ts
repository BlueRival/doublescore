import * as assert from 'assert';
type __ = typeof import( '../index' );

// Inputs at the edges of each function, which the other tests do not reach.
export default function ( __: __ ) {

  describe( 'edges', () => {

    it( 'iterate does nothing without a value and a visitor', () => {
      assert.strictEqual( __.iterate( { a: 1 } ), undefined );
    } );

    it( 'mixin returns undefined when given nothing', () => {
      assert.strictEqual( __.mixin(), undefined );
    } );

    it( 'clone stops at a depth of 100', () => {
      const root: any = {};
      let node = root;
      for ( let i = 0; i < 101; i++ ) {
        node.next = {};
        node = node.next;
      }

      assert.throws( () => __.clone( root ), /max clone depth of 100 reached/ );
      // The depth counter starts again after the error.
      assert.deepStrictEqual( __.clone( { a: { b: 1 } } ), { a: { b: 1 } } );
    } );

    it( 'mixin fills an empty field from the source, and keeps it when the source has none', () => {
      assert.deepStrictEqual( __.mixin( { a: null }, { a: null } ), { a: null } );
      assert.deepStrictEqual( __.mixin( { a: undefined }, { a: null } ), { a: null } );
      assert.deepStrictEqual( __.mixin( { a: null }, { a: undefined } ), { a: null } );
      assert.deepStrictEqual( __.mixin( { a: undefined }, { a: { b: [ 1 ] } } ), { a: { b: [ 1 ] } } );
    } );

    it( 'isNumber is true for numbers and false for NaN', () => {
      assert.strictEqual( __.isNumber( 5 ), true );
      assert.strictEqual( __.isNumber( NaN ), false );
      assert.strictEqual( __.isNumber( '5' ), false );
      assert.strictEqual( __( 5.5 ).isNumber(), true );
    } );

    it( 'getType names the special numbers', () => {
      assert.strictEqual( __.getType( NaN ), 'not-a-number' );
      assert.strictEqual( __.getType( Infinity ), 'infinity' );
      assert.strictEqual( __.getType( new Number( 3 ) ), 'integer' );
      assert.strictEqual( __.getType( new Number( 3.5 ) ), 'float' );
      assert.strictEqual( __.getType( BigInt( 7 ) ), 'integer' );
    } );

  } );

}
