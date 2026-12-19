## Examples

Each function of doublescore, with a short example. The comments show what each line prints. Every function except timer can also be called on a wrapped value: __(value).clone() does the same as __.clone(value).

### mixin {#mixin}

Merges objects into a new one, all the way down. Where two objects set the same value, the one passed later wins. The objects you pass in stay the same.

```javascript Example of mixin
import __ from 'doublescore';

const defaults = { port: 80, log: { level: 'info', color: true } };

console.log(__(defaults).mixin({ log: { level: 'debug' } }));
// { port: 80, log: { level: 'debug', color: true } }

console.log(defaults);
// { port: 80, log: { level: 'info', color: true } }

console.log(__.mixin(defaults, { port: 8080 }, { port: 3000 }));
// { port: 3000, log: { level: 'info', color: true } }
```

### clone {#clone}

Makes a full copy of an object or array, with nested values and dates copied too. Changing the copy leaves the original as it was.

```javascript Example of clone
import __ from 'doublescore';

const order = { id: 7, placed: new Date('2026-12-16'), items: [{ name: 'tea', count: 2 }] };
const copy = __.clone(order);

copy.items[0].count = 5;
console.log(order.items[0].count);
// 2

console.log(copy.placed instanceof Date, copy.placed === order.placed);
// true false
```

### iterate {#iterate}

Calls your function for every value inside nested objects and arrays, with the path that leads to it. The path starts with the position of the argument the value came from.

```javascript Example of iterate
import __ from 'doublescore';

const settings = { port: 80, log: { level: 'info', files: ['app.log', 'error.log'] } };

__(settings).iterate((value, path) => console.log(path.join('.'), value));
// 0.port 80
// 0.log.level info
// 0.log.files.0 app.log
// 0.log.files.1 error.log
```

### iterate.flatten {#iterate-flatten}

Returns every value inside nested objects and arrays as one flat list.

```javascript Example of iterate.flatten
import __ from 'doublescore';

console.log(__.iterate.flatten([1, [2, 3]], { a: 4, b: [5, 6] }));
// [ 1, 2, 3, 4, 5, 6 ]
```

### getType {#getType}

Names the type of a value. It tells apart what typeof does not: null, arrays, dates, regular expressions, not-a-number, infinity, whole numbers and fractions.

```javascript Example of getType
import __ from 'doublescore';

console.log(__.getType(null)); // null
console.log(__.getType(undefined)); // undefined
console.log(__.getType([1, 2])); // array
console.log(__.getType(new Date())); // date
console.log(__.getType(/tea/)); // regex
console.log(__.getType(Number('tea'))); // not-a-number
console.log(__.getType(Infinity)); // infinity
console.log(__.getType(1.5)); // float
console.log(__.getType(2)); // integer
console.log(__.getType('tea')); // string
console.log(__.getType({})); // object
```

### isArray {#isArray}

Says whether a value is an array.

```javascript Example of isArray
import __ from 'doublescore';

console.log(__.isArray([1, 2])); // true
console.log(__.isArray({ 0: 1, length: 1 })); // false
```

### isNumber {#isNumber}

Says whether a value is a number. NaN is not.

```javascript Example of isNumber
import __ from 'doublescore';

console.log(__.isNumber(42)); // true
console.log(__.isNumber(NaN)); // false
console.log(__.isNumber('42')); // false
```

### isObject {#isObject}

Says whether a value is an object. Arrays and null are not.

```javascript Example of isObject
import __ from 'doublescore';

console.log(__.isObject({ name: 'tea' })); // true
console.log(__.isObject(new Date())); // true
console.log(__.isObject([])); // false
console.log(__.isObject(null)); // false
```

### timer {#timer}

Starts a clock and returns a function that gives the milliseconds since the start. Pass true to start the clock again. It still returns the time up to that moment.

```javascript Example of timer
import __ from 'doublescore';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const elapsed = __.timer();

await wait(100);
console.log(elapsed());
// 100, give or take a millisecond

await wait(50);
console.log(elapsed(true));
// 150, give or take a millisecond, and the clock starts again

await wait(20);
console.log(elapsed());
// 20, give or take a millisecond
```
