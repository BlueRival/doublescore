import { clone } from './clone';
import { flatten, iterate, type Path, type Visitor } from './iterate';
import { mixin } from './mixin';
import timer from './timer';
import { getType, isArray, isNumber, isObject, type TypeName } from './types';
import type { Value } from './walk';

/** Each function of doublescore, applied to the value given to doublescore(). */
interface Wrapped<T> {
  readonly clone: () => T;
  readonly flatten: () => Value[];
  readonly getType: () => TypeName;
  readonly isArray: () => boolean;
  readonly isNumber: () => boolean;
  readonly isObject: () => boolean;
  readonly iterate: (visit: Visitor) => void;
  readonly mixin: (...sources: readonly Partial<T>[]) => T;
}

/** Each function of doublescore, applied to value. */
function doublescore<T>(value: T): Wrapped<T> {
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
// The compiler sees these assignments as the declaration of each member.
doublescore.clone = clone;
doublescore.flatten = flatten;
doublescore.getType = getType;
doublescore.isArray = isArray;
doublescore.isNumber = isNumber;
doublescore.isObject = isObject;
doublescore.iterate = iterate;
doublescore.mixin = mixin;
doublescore.timer = timer;

// A namespace of the same name adds the types to what require('doublescore') gives.
// The namespace holds only types, so require() users can name them, for example doublescore.Value.
declare namespace doublescore {
  export type { Path, TypeName, Value, Visitor, Wrapped };
}

// `export =` makes module.exports the function itself, so require('doublescore') is the
// function, as it was in version 1. index.mts gives the same function to import.
export = doublescore;
