// What clone, mixin and iterate share: the type of any value, and a way to walk a structure
// of any depth without recursion. Work is split into tasks. A task does one level and returns
// the tasks for the level below it, and drain runs them all from one stack.

/** Any value at all: what a generic type T, or a field of it, may hold. */
export type Value = {} | null | undefined;

/** One step of a walk. It returns the steps that follow from it. */
export type Task = () => readonly Task[];

/**
 * Runs the tasks and every task they return, until none is left. The last task returned runs
 * first, so the tasks of one level all run before the task listed ahead of them.
 */
export function drain(first: readonly Task[]): void {
  const tasks = [...first];
  for (let task = tasks.pop(); task !== undefined; task = tasks.pop()) {
    tasks.push(...task());
  }
}

/** True for an array, and for an object whose prototype is Object.prototype or null. */
export function isContainer(value: object): boolean {
  const prototype = Reflect.getPrototypeOf(value);
  return (
    Array.isArray(value) || prototype === Object.prototype || prototype === null
  );
}

/**
 * Sets a field as data of the object itself. Assignment would call a setter instead, such as
 * the one Object.prototype has for __proto__.
 */
export function setField<T extends object, K extends keyof T>(
  target: T,
  key: K,
  value: T[K],
): void {
  Object.defineProperty(target, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });
}

/** The own enumerable string keys of container, in order. */
export function ownKeys<T extends object>(
  container: T,
): Extract<keyof T, string>[] {
  const keys: Extract<keyof T, string>[] = [];
  for (const key in container) {
    if (Object.hasOwn(container, key)) {
      keys.push(key);
    }
  }
  return keys;
}

/** The containers on the way from the root of a walk to the one in work. One for each walk. */
export interface Trail {
  /**
   * Adds container to the trail, and returns tasks: those given, and after them one that takes
   * container off the trail again. Throws a TypeError with the message of the trail when
   * container is on the trail already, since the structure is then circular.
   */
  readonly enter: (
    container: object,
    tasks: readonly Task[],
  ) => readonly Task[];
}

/** A new, empty trail. message is the message of the error for a circular structure. */
export function createTrail(message: string): Trail {
  const onTrail = new Set<object>();
  return {
    enter: (container, tasks) => {
      if (onTrail.has(container)) {
        throw new TypeError(message);
      }
      onTrail.add(container);
      const leave: Task = () => {
        onTrail.delete(container);
        return [];
      };
      return [leave, ...tasks];
    },
  };
}
