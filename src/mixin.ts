import { clone } from './clone';
import { drain, isContainer, ownKeys, setField, type Task } from './walk';

type Merge = <T extends object>(
  target: T,
  source: Partial<T>,
) => readonly Task[];

/** True for a key that is an index of an array: "0", "1", and so on. */
function isIndex(key: string): boolean {
  return String(Number.parseInt(key, 10)) === key && !key.startsWith('-');
}

/** One field of the target and the value the source has for it. */
interface Field<V> {
  readonly current: V | undefined;
  readonly value: V | undefined;
  readonly assign: (next: V) => void;
}

/**
 * Merges one field. undefined changes nothing. A container merges into a container, and any
 * other value leaves a container as it is. Any value but undefined replaces a value that is
 * not a container.
 */
function fieldTasks<V>(
  { current, value, assign }: Field<V>,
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
    assign(value);
    return [];
  }
  return typeof value === 'object' && value !== null && isContainer(value)
    ? [() => merge(current, value)]
    : [];
}

/** The tasks that merge each field of source into target. An array takes only its indexes. */
function mergeTasks<T extends object>(
  target: T,
  source: Partial<T>,
  merge: Merge,
): readonly Task[] {
  const indexesOnly = Array.isArray(target);
  return ownKeys(source)
    .filter(key => !indexesOnly || isIndex(key))
    .flatMap(key =>
      fieldTasks<T[typeof key]>(
        {
          current: Object.hasOwn(target, key) ? target[key] : undefined,
          value: source[key],
          assign: next => {
            setField(target, key, next);
          },
        },
        merge,
      ),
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
export function mixin<T>(target: T, ...sources: readonly Partial<T>[]): T {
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
