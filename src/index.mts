// The entry point for import. Node.js gives an import of a CommonJS file the whole module as
// its default, and cannot see the functions that index.ts attaches to it. This file hands on
// the one function that require() also gets, and names each of its functions.

import doublescore from './index.js';

export const {
  clone,
  getType,
  isArray,
  isNumber,
  isObject,
  iterate,
  mixin,
  timer,
} = doublescore;
export default doublescore;
