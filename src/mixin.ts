import { clone } from './clone';
import { drain, isContainer, setField, type Task, type Value } from './walk';

type Merge = (target: object, source: {}) => readonly Task[];

/** A field type that is replaced whole, never merged into. */
type Whole =
  Date | RegExp | ((...args: readonly never[]) => void) | readonly Value[];

/** True when T is a union of two or more types. */
type IsUnion<T, U = T> = T extends U ? ([U] extends [T] ? false : true) : never;

/**
 * True when a source may give part of a field of type V: V is one plain object type. The
 * target then always holds an object there for the part to merge into.
 */
type MergesInPart<V> = [V] extends [object]
  ? [V] extends [Whole]
    ? false
    : IsUnion<V> extends false
      ? true
      : false
  : false;

/**
 * What a source gives for field K of T. A required field that holds one plain object type
 * may be given in part, at any depth. Any other field is given whole: an optional field and
 * an index signature, since the target may not have it, and a union, since the target may
 * hold another member of it.
 */
type FieldPatch<T, K extends keyof T> =
  {} extends Pick<T, K>
    ? T[K]
    : MergesInPart<T[K]> extends true
      ? Patch<T[K]>
      : T[K];

/**
 * What one source of mixin gives: any part of the target. An array is given by its indexes,
 * each element whole.
 */
export type Patch<T> = T extends readonly Value[]
  ? Partial<T>
  : { readonly [K in keyof T]?: FieldPatch<T, K> };

/** True for a key that is an index of an array: "0", "1", and so on. */
function isIndex(key: string): boolean {
  return String(Number.parseInt(key, 10)) === key && !key.startsWith('-');
}

/** One field of a source, and where it goes in the target. */
interface Field {
  readonly target: object;
  readonly key: string;
  readonly current: Value;
  readonly value: Value;
}

/**
 * Merges one field. undefined changes nothing. A container merges into a container, and any
 * other value leaves a container as it is. Any value but undefined replaces a value that is
 * not a container.
 */
function fieldTasks(
  { target, key, current, value }: Field,
  merge: Merge,
): readonly Task[] {
  if (value === undefined) {
    return [];
  }
  if (
    typeof current !== 'object' ||
    current === null ||
    !isContainer(current)
  ) {
    setField(target, key, value);
    return [];
  }
  return typeof value === 'object' && value !== null && isContainer(value)
    ? [() => merge(current, value)]
    : [];
}

/** The tasks that merge each field of source into target. An array takes only its indexes. */
function mergeTasks(target: object, source: {}, merge: Merge): readonly Task[] {
  const indexesOnly = Array.isArray(target);
  const current = new Map<string, Value>(Object.entries(target));
  return Object.entries(source)
    .filter(([key]) => !indexesOnly || isIndex(key))
    .flatMap(([key, value]) =>
      fieldTasks({ target, key, current: current.get(key), value }, merge),
    );
}

/**
 * A deep copy of target with each source merged into it in turn. No input is changed.
 *
 * Each source gives some of the fields of target. A field that is undefined or missing in a
 * source changes nothing. Plain objects and arrays merge into each other, an array by its
 * indexes only. Any other value replaces the value of the target, unless that value is a
 * plain object or an array, which stays.
 *
 * Throws a TypeError when target is not a plain object or an array, and for what clone
 * refuses in an input.
 */
export function mixin<T>(target: T, ...sources: readonly Patch<T>[]): T {
  const result = clone(target);
  if (typeof result !== 'object' || result === null || !isContainer(result)) {
    throw new TypeError(
      'doublescore mixin needs a plain object or an array to merge into',
    );
  }
  const merge: Merge = (into, from) => mergeTasks(into, from, merge);
  for (const source of sources) {
    drain(merge(result, clone(source)));
  }
  return result;
}
