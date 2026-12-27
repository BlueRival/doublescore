// The entry point for import. Node.js gives an import of a CommonJS file the whole module as
// its default, and cannot see the functions that index.ts attaches to it. This file hands on
// the one function that require() also gets, and names each of its functions and types.

import doublescore from './index.js';

export const {
  clone,
  flatten,
  getType,
  isArray,
  isNumber,
  isObject,
  iterate,
  mixin,
  timer,
  wait,
} = doublescore;
export { doublescore as __, doublescore as default };
export type Path = doublescore.Path;
export type TypeName = doublescore.TypeName;
export type Value = doublescore.Value;
export type Visitor = doublescore.Visitor;
export type Wrapped<T> = doublescore.Wrapped<T>;
