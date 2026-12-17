import {
  createTrail,
  drain,
  isContainer,
  ownKeys,
  type Task,
  type Trail,
  type Value,
} from './walk';

/** Where a leaf sits: the index or key of each container on the way down to it. */
export type Path = readonly (number | string)[];

/** Called once for each leaf, in order, with the leaf and its path. */
export type Visitor = (leaf: Value, path: Path) => void;

/** The way down to a value, last key first. Each level shares the levels above it. */
interface Trace {
  readonly key: number | string;
  readonly up: Trace | undefined;
}

type Step = (value: Value, trace: Trace | undefined) => readonly Task[];

/** The path that trace stands for, first key first. */
function pathOf(trace: Trace | undefined): Path {
  const keys: (number | string)[] = [];
  for (let level = trace; level !== undefined; level = level.up) {
    keys.push(level.key);
  }
  return keys.toReversed();
}

/** The tasks that step into each field of container, first field first. */
function fieldTasks(
  container: object,
  trace: Trace | undefined,
  step: Step,
): readonly Task[] {
  if (!isContainer(container)) {
    throw new TypeError(
      'doublescore walks only plain objects and arrays, not instances of classes',
    );
  }
  const tasks = ownKeys(container).map(key => {
    const down: Trace = {
      key: Array.isArray(container) ? Number(key) : key,
      up: trace,
    };
    return () => step(container[key], down);
  });
  return tasks.toReversed();
}

/** A step that visits value when it is a leaf, and returns the steps into its fields when it is not. */
function createStep(visit: Visitor, trail: Trail): Step {
  const step: Step = (value, trace) => {
    if (
      typeof value !== 'object' ||
      value === null ||
      value instanceof Date ||
      value instanceof RegExp
    ) {
      visit(value, pathOf(trace));
      return [];
    }
    return trail.enter(value, fieldTasks(value, trace, step));
  };
  return step;
}

/**
 * Calls visit for each leaf inside value, in order, with its path. A leaf is any value but a
 * plain object or an array. Throws a TypeError for an instance of a class and for a circular
 * structure.
 */
export function iterate(value: Value, visit: Visitor): void {
  const step = createStep(
    visit,
    createTrail('doublescore cannot walk a circular structure'),
  );
  drain(step(value, undefined));
}

/** The leaves inside each of values, in order. */
export function flatten(...values: readonly Value[]): Value[] {
  const leaves: Value[] = [];
  iterate(values, leaf => {
    leaves.push(leaf);
  });
  return leaves;
}
