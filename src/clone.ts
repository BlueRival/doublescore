import {
  createTrail,
  drain,
  isContainer,
  ownKeys,
  setField,
  type Task,
  type Trail,
} from './walk';

const notCopyable =
  'doublescore copies only plain objects, arrays, dates and regular expressions';

/** A copy of a value one level deep, and the tasks that copy the levels below it. */
interface Copied<T> {
  readonly copy: T;
  readonly tasks: readonly Task[];
}

type CopyLevel = <T>(value: T) => Copied<T>;

/** A copy of value one level deep. Throws for an object that is not a container, a date or a regular expression. */
function copyOf<T>(value: T): T {
  if (value instanceof Date) {
    return Object.assign(new Date(value.getTime()), value);
  }
  if (value instanceof RegExp) {
    return Object.assign(new RegExp(value), value);
  }
  if (Array.isArray(value)) {
    return Object.assign([], value);
  }
  if (typeof value !== 'object' || value === null) {
    return value;
  }
  if (!isContainer(value)) {
    throw new TypeError(notCopyable);
  }
  // A literal __proto__ sets the prototype of the copy. Spread then adds the fields as data.
  return Reflect.getPrototypeOf(value) === null
    ? { __proto__: null, ...value }
    : { ...value };
}

/** A copy of value one level deep, and the tasks that copy each object in its fields. */
function copyLevel<T>(value: T, trail: Trail, copyChild: CopyLevel): Copied<T> {
  const copy = copyOf(value);
  if (typeof copy !== 'object' || copy === null || !isContainer(copy)) {
    return { copy, tasks: [] };
  }
  const tasks: Task[] = [];
  for (const key of ownKeys(copy)) {
    const field = copy[key];
    if (typeof field === 'object' && field !== null) {
      tasks.push(() => {
        const child = copyChild(field);
        setField(copy, key, child.copy);
        return trail.enter(field, child.tasks);
      });
    }
  }
  return { copy, tasks };
}

/**
 * A deep copy of value. Copies plain objects, objects without a prototype, arrays, dates and
 * regular expressions. Returns primitive values and functions as they are. Throws a TypeError
 * for any other object, such as an instance of a class or a Map, and for a circular structure.
 */
export function clone<T>(value: T): T {
  const trail = createTrail('doublescore cannot copy a circular structure');
  const copyChild: CopyLevel = child => copyLevel(child, trail, copyChild);
  const root = copyChild(value);
  drain(
    typeof value === 'object' && value !== null
      ? trail.enter(value, root.tasks)
      : root.tasks,
  );
  return root.copy;
}
