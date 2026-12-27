## Examples

There's a short example for each function in doublescore. The comments show what each example prints.

### mixin {#mixin}

When you call `mixin`, it makes a deep copy of the first object and merges the others into the copy from left to right. In the last call, both sources set `port`, so the last one wins. The original objects stay the same.

```javascript Example of mixin
import __, { mixin } from 'doublescore';

const defaults = { port: 80, log: { level: 'info', color: true } };

console.log(__(defaults).mixin({ log: { level: 'debug' } }));
// { port: 80, log: { level: 'debug', color: true } }

console.log(defaults);
// { port: 80, log: { level: 'info', color: true } }

console.log(mixin(defaults, { port: 8080 }, { port: 3000 }));
// { port: 3000, log: { level: 'info', color: true } }
```

### clone {#clone}

A call to `clone` copies plain objects and arrays at every level, including dates and regular expressions. You can change the copy without changing the original.

```javascript Example of clone
import { clone } from 'doublescore';

const order = {
  id: 7,
  placed: new Date('2026-12-16'),
  items: [{ name: 'tea', count: 2 }],
};
const copy = clone(order);

copy.items[0].count = 5;
console.log(order.items[0].count);
// 2

console.log(copy.placed instanceof Date, copy.placed === order.placed);
// true false
```

### iterate {#iterate}

You pass `iterate` a value and a function. Each time `iterate` reaches a leaf, like a file name in the `files` array, it calls your function with that value and the path of keys and indexes that led to it.

```javascript Example of iterate
import { iterate } from 'doublescore';

const settings = {
  port: 80,
  log: { level: 'info', files: ['app.log', 'error.log'] },
};

iterate(settings, (value, path) => console.log(path.join('.'), value));
// port 80
// log.level info
// log.files.0 app.log
// log.files.1 error.log
```

### flatten {#flatten}

Pass nested objects and arrays to `flatten` and you get their leaf values in order in one flat array.

```javascript Example of flatten
import { flatten } from 'doublescore';

console.log(flatten([1, [2, 3]], { a: 4, b: [5, 6] }));
// [ 1, 2, 3, 4, 5, 6 ]
```

### getType {#getType}

You get a more specific type from `getType` than from `typeof`. It distinguishes `null`, arrays, dates and regular expressions. For numbers, it tells integers, fractions, infinity and `NaN` (`not-a-number`) apart.

```javascript Example of getType
import { getType } from 'doublescore';

console.log(getType(null));
// null
console.log(getType(undefined));
// undefined
console.log(getType([1, 2]));
// array
console.log(getType(new Date()));
// date
console.log(getType(/tea/));
// regex
console.log(getType(Number('tea')));
// not-a-number
console.log(getType(-Infinity));
// infinity
console.log(getType(1.5));
// float
console.log(getType(2));
// integer
console.log(getType('tea'));
// string
console.log(getType({}));
// object
```

### isArray {#isArray}

Use `isArray` to check whether a value is an array.

```javascript Example of isArray
import { isArray } from 'doublescore';

console.log(isArray([1, 2]), isArray({ 0: 1, length: 1 }));
// true false
```

### isNumber {#isNumber}

You get `true` from `isNumber` for a number, including `Infinity`. You get `false` for `NaN` and for a string like `'42'`.

```javascript Example of isNumber
import { isNumber } from 'doublescore';

console.log(isNumber(42), isNumber(NaN), isNumber('42'));
// true false false
```

### isObject {#isObject}

The `isObject` check returns `true` for objects, including dates. It returns `false` for arrays, `Number` objects and `null`.

```javascript Example of isObject
import { isObject } from 'doublescore';

console.log(
  isObject({ name: 'tea' }),
  isObject(new Date()),
  isObject([]),
  isObject(null),
);
// true true false false
```

### timer and wait {#timer}

Call `timer` to start the clock. It returns a function, called `elapsed` here, that tells you how many milliseconds have passed. Call `elapsed(true)` to get the time so far and start counting again.

When you call `wait`, you get a promise that resolves after the number of milliseconds you specify. The clock measures time in 1 ms steps, so the example allows for that when it checks how much time has passed.

```javascript Example of timer and wait
import { timer, wait } from 'doublescore';

const elapsed = timer();

await wait(100);
console.log(elapsed(true) >= 98);
// true

await wait(20);
console.log(elapsed() >= 18);
// true
```

### Wrapped values {#wrapped}

Every function except timer and wait can also be called on a wrapped value, with the same result. The examples import doublescore as `__`, a short name for it. To use both names, write `import doublescore, { __ } from 'doublescore'`.

```javascript Example of a wrapped value
import __, { clone } from 'doublescore';

const value = { tea: [1, 2] };

console.log(__(value).clone(), clone(value));
// { tea: [ 1, 2 ] } { tea: [ 1, 2 ] }
```

### Build your own functions with doublescore {#build-your-own}

Say you want to combine several lists and keep each value just once. In underscore, you'd use `union`. That's one of many functions for working with data that you can build from the primitives in doublescore.

Here we use `flatten` to write our own `union`. Then we use `iterate` and `getType` to write `countTypes`, which tells you how many values of each type you have in nested data.

```javascript Example of functions built from doublescore
import { flatten, getType, iterate } from 'doublescore';

const union = (...lists) => [...new Set(flatten(...lists))];

const countTypes = data => {
  const counts = {};
  iterate(data, leaf => {
    counts[getType(leaf)] = (counts[getType(leaf)] ?? 0) + 1;
  });
  return counts;
};

console.log(union([1, 2, 3], [2, 3, 4]));
// [ 1, 2, 3, 4 ]

console.log(countTypes({ name: 'tea', sizes: [1, 2.5], price: 4 }));
// { string: 1, integer: 2, float: 1 }
```
