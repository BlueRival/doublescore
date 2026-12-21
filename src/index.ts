import { clone } from './clone';
import {
  flatten,
  iterate,
  type Path as PathType,
  type Visitor as VisitorType,
} from './iterate';
import { mixin, type Patch } from './mixin';
import timer from './timer';
import {
  getType,
  isArray,
  isNumber,
  isObject,
  type TypeName as TypeNameType,
} from './types';
import wait from './wait';
import type { Value as ValueType } from './walk';

/** Each function of doublescore, applied to the value given to doublescore(). */
interface WrappedType<T> {
  readonly clone: () => T;
  readonly flatten: () => ValueType[];
  readonly getType: () => TypeNameType;
  readonly isArray: () => boolean;
  readonly isNumber: () => boolean;
  readonly isObject: () => boolean;
  readonly iterate: (visit: VisitorType) => void;
  readonly mixin: (...sources: readonly Patch<T>[]) => T;
}

/** Each function of doublescore, applied to value. */
function wrap<T>(value: T): WrappedType<T> {
  return {
    clone: () => clone(value),
    flatten: () => flatten(value),
    getType: () => getType(value),
    isArray: () => isArray(value),
    isNumber: () => isNumber(value),
    isObject: () => isObject(value),
    iterate: visit => {
      iterate(value, visit);
    },
    mixin: (...sources) => mixin(value, ...sources),
  };
}

// The functions are members of doublescore too, as require('doublescore').clone and so on.
const doublescore = Object.assign(wrap, {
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
});

// A namespace of the same name adds the types to what require('doublescore') gives.
// The namespace holds only types, so require() users can name them, for example doublescore.Value.
namespace doublescore {
  export type Path = PathType;
  export type TypeName = TypeNameType;
  export type Value = ValueType;
  export type Visitor = VisitorType;
  export type Wrapped<T> = WrappedType<T>;
}

// `export =` makes module.exports the function itself, so require('doublescore') is the
// function, as it was in version 1. index.mts gives the same function to import.
export = doublescore;
