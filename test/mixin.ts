import * as assert from 'assert';
type __ = typeof import( '../index' );

export default function ( __: __ ) {

  describe( 'mixin', () => {

    const theObject = {
      statusCode: 200,
      data: {
        subscription: {
          id: '1234567890',
          principal_id: 'STACK',
          callback_url: 'https://a.host.com',
          date_created: '2013-02-04T06:57:18Z',
          tags: {
            string: 'germany'
          }
        },
        contacts: [
          {
            name: 'user1'
          },
          {
            name: 'user2'
          }
        ]
      },
      func: () => {
        // NO-op
      }
    };

    const theDefaultObject = {
      statusCode: 500,
      data: {
        subscription: {
          id: null
        },
        contacts: []
      }
    };

    const theArray = [
      'one',
      1,
      'onepointone',
      1.1,
      {
        'hi': 'germany',
        'bye': 'france',
        'an array': [
          'one',
          () => {
            // NO-OP
          },
          1,
          'onepointone',
          1.1,
          {
            'hi 2': 'germany',
            'bye 2': 'france',
            'an array 2': []
          }
        ]
      }
    ];

    const theDefaultArray = [
      'two',
      undefined,
      null,
      null,
      {
        hi: null
      }
    ];

    // original should not be modified
    it( 'should not modify original object', () => {

      __.mixin( theDefaultObject, theObject );
      assert.notDeepStrictEqual( theObject, theDefaultObject );

      __( theDefaultObject ).mixin( theObject );
      assert.notDeepStrictEqual( theObject, theDefaultObject );

    } );
    it( 'should not modify original array', () => {
      __.mixin( theDefaultArray, theArray );
      assert.notDeepStrictEqual( theArray, theDefaultArray );

      __( theDefaultArray ).mixin( theArray );
      assert.notDeepStrictEqual( theArray, theDefaultArray );
    } );

    // a new one
    it( 'should return a new object', () => {
      assert.notStrictEqual( __.mixin( theObject, {} ), theObject );
      assert.notStrictEqual( __( theObject ).mixin( {} ), theObject );
    } );
    it( 'should return a new array', () => {
      assert.notStrictEqual( __.mixin( theArray, [] ), theArray );
      assert.notStrictEqual( __( theArray ).mixin( [] ), theArray );
    } );

    // deep structure with empty default
    it( 'should return the same deep structure with empty default object', () => {
      assert.notStrictEqual( __.mixin( {}, theObject ), theObject );
      assert.notStrictEqual( __( {} ).mixin( theObject ), theObject );
    } );
    it( 'should return the same deep structure with empty default array', () => {
      assert.notStrictEqual( __.mixin( [], theArray ), theArray );
      assert.notStrictEqual( __( [] ).mixin( theArray ), theArray );
    } );

    // deep structure with empty input
    it( 'should return the same deep structure with empty input object', () => {
      assert.deepStrictEqual( __.mixin( theObject, {} ), theObject );
      assert.deepStrictEqual( __( theObject ).mixin( {} ), theObject );
    } );
    it( 'should return the same deep structure with empty input array', () => {
      assert.deepStrictEqual( __.mixin( theArray, [] ), theArray );
      assert.deepStrictEqual( __( theArray ).mixin( [] ), theArray );
    } );

    // deep structure with undefined input
    it( 'should return the same deep structure with undefined input object', () => {
      assert.deepStrictEqual( __.mixin( theObject, undefined ), theObject );
      assert.deepStrictEqual( __( theObject ).mixin( undefined ), theObject );
    } );
    it( 'should return the same deep structure with undefined input array', () => {
      assert.deepStrictEqual( __.mixin( theArray, undefined ), theArray );
      assert.deepStrictEqual( __( theArray ).mixin( undefined ), theArray );
    } );

    // deep structure with null input
    it( 'should return the same deep structure with null input object', () => {
      assert.deepStrictEqual( __.mixin( theObject, null ), theObject );
      assert.deepStrictEqual( __( theObject ).mixin( null ), theObject );
    } );
    it( 'should return the same deep structure with null input array', () => {
      assert.deepStrictEqual( __.mixin( theArray, null ), theArray );
      assert.deepStrictEqual( __( theArray ).mixin( null ), theArray );
    } );

    // deep structure with initialized default
    it( 'should return the same deep structure with initialized default object', () => {
      // assert.deepStrictEqual( __.mixin( theDefaultObject, theObject ), theObject );
      assert.deepStrictEqual( __( theDefaultObject ).mixin( theObject ), theObject );
    } );
    it( 'should return the same deep structure with initialized default array', () => {
      assert.deepStrictEqual( __.mixin( theDefaultArray, theArray ), theArray );
      assert.deepStrictEqual( __( theDefaultArray ).mixin( theArray ), theArray );
    } );

    // mixin an object to an array
    it( 'should mixin all integer fields from the object to the array', () => {

      const theArrayFromObject = {
        'zero': 0,
        'one': 1,
        'two': 2,
        '0': 0,
        '1': 1,
        '2': 2,
        '3.0': 'three.zero',
        '3': 3,
        '4.1': 4,
        '5.2': 5,
        '6six': 6,
        '7': 7
      };

      const theDefaultArrayFromObject = [
        'zero',
        [
          'one'
        ],
        'two',
        'three',
        {
          four: 4
        }
      ];

      const expectedArrayFromObject = [
        0,
        [ 'one' ],
        2,
        3,
        {
          four: 4
        }
      ];
      expectedArrayFromObject[ 7 ] = 7;

      assert.deepStrictEqual( __.mixin( theDefaultArrayFromObject, theArrayFromObject ), expectedArrayFromObject );
      assert.deepStrictEqual( __( theDefaultArrayFromObject ).mixin( theArrayFromObject ), expectedArrayFromObject );

    } );

    // mixin an array to an object
    it(
      'should mixin in an array to an object by converting the integer indexes in the array to string field names in the object',
      () => {

        const theObjectFromArray = [
          'zero',
          'one',
          'two',
          'three'
        ];
        theObjectFromArray[ 5 ] = 'five';


        const theDefaultObjectFromArray = {
          zero: 0,
          one: 1,
          two: 2,
          0: 0,
          1: 1,
          2: 2
        };

        const expectedObjectFromArray = {
          0: 'zero',
          1: 'one',
          2: 'two',
          3: 'three',
          5: 'five',
          zero: 0,
          one: 1,
          two: 2
        };

        assert.deepStrictEqual( __.mixin( theDefaultObjectFromArray, theObjectFromArray ), expectedObjectFromArray );
        assert.deepStrictEqual( __( theDefaultObjectFromArray ).mixin( theObjectFromArray ), expectedObjectFromArray );

      } );

    it( 'should mixin nested arrays to objects', () => {

      const theInput = {
        two: [
          'zero',
          'one',
          'two',
          'three'
        ]
      };
      theInput.two[ 5 ] = 'five';


      const theDefault = {
        zero: 0,
        one: 1,
        two: {
          zero: 0,
          one: 1,
          two: 'two',
          0: 0,
          1: 1,
          2: 2
        },
        0: 0,
        1: 1,
        2: 2
      };

      const expectedObject = {
        0: 0,
        1: 1,
        2: 2,
        zero: 0,
        one: 1,
        two: {
          0: 'zero',
          1: 'one',
          2: 'two',
          3: 'three',
          5: 'five',
          zero: 0,
          one: 1,
          two: 'two'
        }
      };

      assert.deepStrictEqual( __.mixin( theDefault, theInput ), expectedObject );
      assert.deepStrictEqual( __( theDefault ).mixin( theInput ), expectedObject );

    } );

    it( 'should mixin arrays over primitives', () => {

      const arrayOverPrimitives = [
        'one',
        'two',
        {
          three: 'four'
        },
        [
          'five'
        ]
      ];

      assert.deepStrictEqual( __.mixin( true, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( false, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( 1, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( -1, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( 1.1, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( -1.1, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( 0, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( 0.0, arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( 'string', arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __.mixin( '', arrayOverPrimitives ), arrayOverPrimitives );

      assert.deepStrictEqual( __( true ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( false ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( 1 ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( -1 ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( 1.1 ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( -1.1 ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( 0 ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( 0.0 ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( 'string' ).mixin( arrayOverPrimitives ), arrayOverPrimitives );
      assert.deepStrictEqual( __( '' ).mixin( arrayOverPrimitives ), arrayOverPrimitives );

    } );

    it( 'should mixin objects over primitives', () => {

      const objectOverPrimitives = {
        one: 1,
        two: 2,
        three: {
          four: 4
        },
        five: [
          'six'
        ]
      };

      assert.deepStrictEqual( __.mixin( true, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( false, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( 1, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( -1, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( 1.1, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( -1.1, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( 0, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( 0.0, objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( 'string', objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __.mixin( '', objectOverPrimitives ), objectOverPrimitives );

      assert.deepStrictEqual( __( true ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( false ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( 1 ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( -1 ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( 1.1 ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( -1.1 ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( 0 ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( 0.0 ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( 'string' ).mixin( objectOverPrimitives ), objectOverPrimitives );
      assert.deepStrictEqual( __( '' ).mixin( objectOverPrimitives ), objectOverPrimitives );

    } );

    it( 'should not mixin primitives over objects', () => {

      const objectOverArray = {
        one: 1,
        two: 2,
        three: {
          four: 4
        },
        five: [
          'six'
        ]
      };

      assert.deepStrictEqual( __.mixin( objectOverArray, undefined ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, null ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, true ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, false ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, 1 ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, -1 ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, 1.1 ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, -1.1 ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, 0 ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, 0.0 ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, 'string' ), objectOverArray );
      assert.deepStrictEqual( __.mixin( objectOverArray, '' ), objectOverArray );

      assert.deepStrictEqual( __( objectOverArray ).mixin( undefined ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( null ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( true ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( false ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( 1 ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( -1 ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( 1.1 ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( -1.1 ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( 0 ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( 0.0 ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( 'string' ), objectOverArray );
      assert.deepStrictEqual( __( objectOverArray ).mixin( '' ), objectOverArray );

    } );

    it( 'should not mixin primitives over arrays', () => {

      const arrayOverObject = [
        'one',
        'two',
        {
          three: 'four'
        },
        [
          'five'
        ]
      ];

      assert.deepStrictEqual( __.mixin( arrayOverObject, undefined ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, null ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, true ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, false ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, 1 ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, -1 ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, 1.1 ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, -1.1 ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, 0 ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, 0.0 ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, 'string' ), arrayOverObject );
      assert.deepStrictEqual( __.mixin( arrayOverObject, '' ), arrayOverObject );

      assert.deepStrictEqual( __( arrayOverObject ).mixin( undefined ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( null ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( true ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( false ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( 1 ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( -1 ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( 1.1 ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( -1.1 ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( 0 ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( 0.0 ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( 'string' ), arrayOverObject );
      assert.deepStrictEqual( __( arrayOverObject ).mixin( '' ), arrayOverObject );

    } );

    it( 'should not recurse beyond 100 levels', () => {
      assert.throws( () => {

        const mixinObject1: any = {};
        const mixinObject2: any = {};
        let ref1 = mixinObject1;
        let ref2 = mixinObject2;

        for ( let i = 0; i < 300; i++ ) {
          ref1.nesting = {};
          ref1 = ref1.nesting;
          ref2.nesting = {};
          ref2 = ref2.nesting;
        }

        ref1.final = 'hi';
        ref2.final = 'bye';

        __.mixin( mixinObject1, mixinObject2 );

      } );

      assert.throws( () => {

        const mixinObject1: any = {};
        const mixinObject2: any = {};
        let ref1 = mixinObject1;
        let ref2 = mixinObject2;

        for ( let i = 0; i < 300; i++ ) {
          ref1.nesting = {};
          ref1 = ref1.nesting;
          ref2.nesting = {};
          ref2 = ref2.nesting;
        }

        ref1.final = 'hi';
        ref2.final = 'bye';

        __( mixinObject1 ).mixin( mixinObject2 );

      } );
    } );

  } );

}
