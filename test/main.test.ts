import cloneTests from './clone';
import edgeTests from './edges';
import getTypeTests from './getType';
import isArrayTests from './isArray';
import isObjectTests from './isObject';
import iterateTests from './iterate';
import mixinTests from './mixin';
import timerTests from './timer';

// The same tests run twice: on the TypeScript source, and on the JavaScript that npm
// publishes, built by npm test before vitest starts.
const builds: Array<[ string, string ]> = [
  [ 'source', '../index' ],
  [ 'published build', '../dist/index.js' ]
];

describe.each( builds )( 'doublescore, %s', async ( _name: string, path: string ) => {

  const __ = ( await import( path ) ).default;

  cloneTests( __ );
  getTypeTests( __ );
  isArrayTests( __ );
  isObjectTests( __ );
  iterateTests( __ );
  mixinTests( __ );
  timerTests( __ );
  edgeTests( __ );

} );
