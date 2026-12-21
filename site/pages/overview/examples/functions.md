## Examples

Each function of doublescore, with a short example. The comments show what the example prints.

### mixin {#mixin}

Merges objects into a new one, all the way down. Where two objects set the same value, the one passed later wins. The objects you pass in stay the same.

```javascript Example of mixin
import doublescore, { mixin } from 'doublescore';

const defaults = { port: 80, log: { level: 'info', color: true } };

console.log(doublescore(defaults).mixin({ log: { level: 'debug' } }));
// { port: 80, log: { level: 'debug', color: true } }

console.log(defaults);
// { port: 80, log: { level: 'info', color: true } }

console.log(mixin(defaults, { port: 8080 }, { port: 3000 }));
// { port: 3000, log: { level: 'info', color: true } }
```

### clone {#clone}

Makes a full copy of plain objects and arrays, with nested values, dates and regular expressions copied too. Changing the copy leaves the original as it was.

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

Calls your function for every value inside nested objects and arrays, with the path that leads to it.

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

Returns every value inside nested objects and arrays as one flat list.

```javascript Example of flatten
import { flatten } from 'doublescore';

console.log(flatten([1, [2, 3]], { a: 4, b: [5, 6] }));
// [ 1, 2, 3, 4, 5, 6 ]
```

### getType {#getType}

Names the type of a value. It tells apart what typeof does not: null, arrays, dates, regular expressions, not-a-number, infinity, whole numbers and fractions.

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

Says whether a value is an array.

```javascript Example of isArray
import { isArray } from 'doublescore';

console.log(isArray([1, 2]), isArray({ 0: 1, length: 1 }));
// true false
```

### isNumber {#isNumber}

Says whether a value is a number. NaN is not.

```javascript Example of isNumber
import { isNumber } from 'doublescore';

console.log(isNumber(42), isNumber(NaN), isNumber('42'));
// true false false
```

### isObject {#isObject}

Says whether a value is an object. Arrays and null are not.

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

timer starts a clock and returns a function that gives the milliseconds since the start. Pass true to start the clock again. It still returns the time up to that moment.

wait returns a promise that resolves after the milliseconds you give it. The example checks only that at least the time waited has passed, give or take the clock's 1 ms steps.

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

### wrapped values {#wrapped}

Every function except timer and wait can also be called on a wrapped value, with the same result.

```javascript Example of a wrapped value
import doublescore, { clone } from 'doublescore';

const value = { tea: [1, 2] };

console.log(doublescore(value).clone(), clone(value));
// { tea: [ 1, 2 ] } { tea: [ 1, 2 ] }
```
