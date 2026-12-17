import type { Value } from './walk';

/** What getType tells a value to be. */
export type TypeName =
  | 'array'
  | 'bigint'
  | 'boolean'
  | 'date'
  | 'float'
  | 'function'
  | 'infinity'
  | 'integer'
  | 'not-a-number'
  | 'null'
  | 'object'
  | 'regex'
  | 'string'
  | 'symbol'
  | 'undefined';

/** True for a Number object, as new Number(1) makes. Unlike instanceof, true for one made in another realm too. */
function isNumberObject(value: object): boolean {
  return Object.prototype.toString.call(value) === '[object Number]';
}

/** True for an array. */
export function isArray(value: Value): boolean {
  return Array.isArray(value);
}

/** True for a number that is not NaN. */
export function isNumber(value: Value): boolean {
  return typeof value === 'number' && !Number.isNaN(value);
}

/** True for any object but an array, a Number object and null. */
export function isObject(value: Value): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !isNumberObject(value)
  );
}

/** The kind of a number: float, integer, infinity (either sign) or not-a-number. */
function numberType(value: number): TypeName {
  if (Number.isNaN(value)) {
    return 'not-a-number';
  }
  if (value === Infinity || value === -Infinity) {
    return 'infinity';
  }
  return Number.isInteger(value) ? 'integer' : 'float';
}

/** The kind of an object: array, date, regex, a kind of number for a Number object, or object. */
function objectType(value: object): TypeName {
  if (Array.isArray(value)) {
    return 'array';
  }
  if (value instanceof Date) {
    return 'date';
  }
  if (value instanceof RegExp) {
    return 'regex';
  }
  return isNumberObject(value) ? numberType(Number(value)) : 'object';
}

/**
 * The kind of value. Finer than typeof: it tells apart null, arrays, dates and regular
 * expressions from other objects, and the kinds of number. A Number object counts as its
 * number, and a bigint as an integer.
 */
export function getType(value: Value): TypeName {
  if (value === null) {
    return 'null';
  }
  if (typeof value === 'object') {
    return objectType(value);
  }
  const kind = typeof value;
  if (kind === 'number') {
    return numberType(Number(value));
  }
  return kind === 'bigint' ? 'integer' : kind;
}
