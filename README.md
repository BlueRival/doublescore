# doublescore

<img src="https://bluerival.com/oss/doublescore/_assets/_mascot/icon_center_300.png" alt="The doublescore magpie" width="180" align="right">

[![Release](https://github.com/BlueRival/doublescore/actions/workflows/release.yml/badge.svg)](https://github.com/BlueRival/doublescore/actions/workflows/release.yml)
[![codecov](https://codecov.io/gh/BlueRival/doublescore/branch/main/graph/badge.svg)](https://codecov.io/gh/BlueRival/doublescore)
[![Quality Gate Status](https://sonarqube.us/api/project_badges/measure?project=BlueRival_doublescore&metric=alert_status)](https://sonarqube.us/summary/new_code?id=BlueRival_doublescore)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/BlueRival/doublescore/badge)](https://scorecard.dev/viewer/?uri=github.com/BlueRival/doublescore)
[![Socket Badge](https://badge.socket.dev/npm/package/doublescore)](https://badge.socket.dev/npm/package/doublescore)

**Deep copy, merge and walk plain data, with types that follow your data.**

[Documentation and examples](https://bluerival.com/oss/doublescore) · [Change log](https://github.com/BlueRival/doublescore/blob/main/CHANGELOG.md)

doublescore copies, merges and walks plain data: objects, arrays, dates and regular expressions. It is for JavaScript and
TypeScript code that handles configuration, options and JSON.

We kept doublescore small on purpose because we're aiming for the 1% of things you use 99% of the time.

- **Typed:** `clone()` and `mixin()` return the type of their input.
- **Safe:** no function changes its input.
- **Deep:** no function calls itself, so the depth of a structure is limited only by memory.
- **Clear errors:** a circular structure, or an object that is not plain data, such as an instance of a class or a
  Map, throws a TypeError that says why.
- **No dependencies.**

<br clear="right">

## Install

```sh
npm install doublescore
```

doublescore runs on Node.js 22.18.0 and newer.

## Quick start

```typescript
import { clone, mixin } from 'doublescore';

const defaults = { port: 80, db: { host: 'localhost', pool: 5 } };

const options = mixin(defaults, { port: 8080 });
// { port: 8080, db: { host: 'localhost', pool: 5 } }, and defaults is unchanged

const copy = clone(options); // a deep copy, typed like options
```

## Functions

| Function                                                            | What it does                                                                 |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`clone`](#clone)                                                   | Makes a deep copy.                                                           |
| [`mixin`](#mixin)                                                   | Merges sources into a deep copy of a target: defaults and overrides at once. |
| [`iterate`](#iterate-and-flatten)                                   | Calls a function for each leaf, with its path.                               |
| [`flatten`](#iterate-and-flatten)                                   | Lists the leaves.                                                            |
| [`getType`](#gettype)                                               | `typeof` with finer answers: `'array'`, `'date'`, `'integer'`, `'float'`.    |
| [`isArray`, `isNumber`, `isObject`](#isarray-isnumber-and-isobject) | Answer one question each.                                                    |
| [`timer`](#timer)                                                   | Measures elapsed milliseconds.                                               |
| [`wait`](#wait)                                                     | Resolves after a number of milliseconds.                                     |

## How doublescore compares with underscore and async

If you know underscore, six names in doublescore will look familiar. Only `isArray` works the same way. In underscore, `clone` copies just the top level. In doublescore, it copies every level.

We limited doublescore to 10 primitives for everyday tasks. You can use them to build many of underscore's data functions.

By comparison, underscore is big and comes with its own style of programming. Unpacked on npm, underscore 1.13.9 is 963 KB, async 3.2.6 is 808 KB and doublescore is under 39 KB.

If you want all of underscore or async, use that library. We don't claim doublescore is more complete or more robust, and it isn't a replacement for either.

## Usage

```typescript
import __, { clone, mixin } from 'doublescore';
```

```javascript
const { __, clone, mixin } = require('doublescore');
```

Each function is a named export, and a member of the default export. `__` is a named export too, the same as the
default, so `import doublescore, { __ } from 'doublescore'` gives both names. A wrapped value gives the same functions
with that value as their first argument:

```typescript
__(config).mixin(overrides); // the same as mixin(config, overrides)
```

The types are exported too: `Value`, `TypeName`, `Path`, `Visitor` and `Wrapped`. With `import __ = require('doublescore')`,
name them as `__.Value` and so on.

### clone()

```typescript
const copy = clone(config); // the type of copy is the type of config
```

Copies plain objects, objects with no prototype, arrays, dates and regular expressions, at every depth. The fields
of each copy are its own fields, so a copy of an object with a `__proto__` field has that field as data. A string,
number, boolean, bigint, symbol, function, `null` or `undefined` is returned as it is.

Throws a TypeError for any other object, such as an instance of a class, a Map, a Set or a Promise, and for a
circular structure.

### mixin()

```typescript
interface Options {
  readonly port: number;
  readonly db: { readonly host: string; readonly pool: number };
}

const defaults: Options = { port: 80, db: { host: 'localhost', pool: 5 } };

const options = mixin(
  defaults,
  { port: 8080 },
  { db: { host: 'db.example.com' } },
);
// { port: 8080, db: { host: 'db.example.com', pool: 5 } }
```

Returns a deep copy of the target with each source merged into it, left to right, so the last source wins. No input
is changed. Each source gives some of the fields of the target: the compiler refuses a field the target does not
have, or a value of the wrong type.

- A field that is `undefined` or missing in a source changes nothing.
- An object or array merges into an object or array, field by field. A source merges into an array by its indexes
  only: other fields of the source are left out.
- Any other value replaces the field, including `null`. The one exception: a field of the target that is an object
  or array stays, when the source gives a value that is not one.

Throws a TypeError when the target is not a plain object or an array, and for anything `clone()` refuses.

### iterate() and flatten()

```typescript
iterate({ a: [1, 2], b: { c: 'x' } }, (leaf, path) => {
  // called 3 times: 1 with ['a', 0], 2 with ['a', 1], 'x' with ['b', 'c']
});

flatten([1, [2, 3]], { a: 4 }); // [1, 2, 3, 4]
```

`iterate()` walks plain objects and arrays, depth first, in the order of their keys, and calls `visit` for each leaf:
any value that is not a plain object or array. A date and a regular expression are leaves. The path holds the key or
index of each level on the way to the leaf. An index is a number and a key is a string. An empty object or array has
no leaves.

`flatten()` returns the leaves of each of its arguments, in order, in one array.

Both throw a TypeError for an instance of a class and for a circular structure.

### getType()

```typescript
getType(null); // 'null'
getType(undefined); // 'undefined'
getType([]); // 'array'
getType(new Date()); // 'date'
getType(/x/); // 'regex'
getType(1); // 'integer', as for 0, -1, 1.0 and 10n
getType(1.5); // 'float', as for -1.5
getType(-Infinity); // 'infinity', as for Infinity
getType(NaN); // 'not-a-number'
getType(new Number(1.5)); // as for the number: 'float'
getType({}); // 'object', as for any other object
getType('x'); // 'string': a string, boolean, symbol or function as typeof names it
```

`1.0` is `'integer'`: JavaScript stores it as the same number as `1`.

### isArray(), isNumber() and isObject()

```typescript
isArray([]); // true for an array
isNumber(Infinity); // true for a number that is not NaN
isNumber(NaN); // false
isObject(new Date()); // true for any object that is not an array, a Number object or null
isObject([]); // false
```

### timer()

```typescript
const elapsed = timer();
// ...
elapsed(); // milliseconds since timer() was called
elapsed(true); // the same, and starts counting again from now
```

The clock has a resolution of 1 ms. To time something that takes less than about 10 ms, run it many times and divide.

### wait()

```typescript
await wait(250); // resolves after 250 ms
```

`ms` is a number from 0 to 2147483647, the longest delay `setTimeout` supports. Any other value rejects with a
`RangeError`, where `setTimeout` would fire at once.

## Version 2

Version 2 is a rewrite in strict TypeScript: `clone()` and `mixin()` return the type of their input, and a wrong use
fails to compile. What changes when you move from version 1:

### Import

```typescript
// Version 1
import * as __ from 'doublescore';

// Version 2
import __ from 'doublescore';
import { clone } from 'doublescore';
```

`require()` works as before.

### Types

```typescript
// Version 1
const copy = __.clone(config); // any

// Version 2
const copy = clone(config); // the type of config
mixin(defaults, { port: '80' }); // fails to compile: port is a number
```

### iterate()

```typescript
// Version 1
__.iterate(a, b, visit); // each path starts with the number of the argument

// Version 2
iterate(value, visit); // each path starts inside value
iterate([a, b], visit); // the paths of version 1
```

`iterate()` walks one value. To walk several and keep the paths of version 1, walk an array of them.

### flatten()

```typescript
// Version 1
__.iterate.flatten(a, b);
__(a).iterate.flatten();

// Version 2
flatten(a, b);
__(a).flatten();
```

`flatten()` is a function of its own.

### clone()

```typescript
// Version 1
__.clone(new Point(1, 2)); // { x: 1, y: 2 }
__.clone(/x/g); // {}
__.clone(noPrototype); // throws a TypeError, unless it is empty

// Version 2
clone(new Point(1, 2)); // throws a TypeError, as for a Map or a Set
clone(/x/g); // /x/g
clone(noPrototype); // a copy with no prototype
```

Version 2 copies plain data only, and throws a TypeError for anything else.

### mixin()

```typescript
// Version 1
__.mixin(5, { a: 1 }); // { a: 1 }, the last source
__.mixin({ run: fn }, { run: { retries: 3 } }); // merges retries into fn

// Version 2
mixin(5, { a: 1 }); // throws a TypeError
mixin({ run: fn }, { run: other }); // { run: other }
```

The target must be a plain object or an array. A function is a value like any other: a source replaces it.

### Depth

```typescript
// Version 1
__.clone(deep); // throws "max clone depth of 100 reached" past 100 levels
__.clone(circular); // throws the same error

// Version 2
clone(deep); // any depth
clone(circular); // throws a TypeError that says it is circular
```

### getType()

```typescript
// Version 1
__.getType(-Infinity); // 'integer'

// Version 2
getType(-Infinity); // 'infinity'
```

### Node.js

Version 1 runs on Node.js 10 and newer, version 2 on Node.js 22.18.0 and newer.

## Versions and Support

| Version | Branch | What it gets                |
| ------- | ------ | --------------------------- |
| 2       | `main` | New features and all fixes. |

```sh
npm install doublescore
```

Version 1 is no longer maintained and gets no security fixes. [Version 2](#version-2) says what changes when you move from it.

## Contribute

[CONTRIBUTING.md](https://github.com/BlueRival/doublescore/blob/main/CONTRIBUTING.md) says how to build and test doublescore, how to open a pull request, who may merge
it, and how a change is released.

## Security

See [SECURITY.md](https://github.com/BlueRival/doublescore/blob/main/SECURITY.md) to report a vulnerability.

## License

Apache License 2.0. See [LICENSE](https://github.com/BlueRival/doublescore/blob/main/LICENSE).
