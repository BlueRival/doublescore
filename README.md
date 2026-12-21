# doublescore

<img src="https://bluerival.com/oss/doublescore/_assets/_mascot/icon_center_300.png" alt="The doublescore magpie" width="180" align="right">

[![Release](https://github.com/BlueRival/doublescore/actions/workflows/release.yml/badge.svg)](https://github.com/BlueRival/doublescore/actions/workflows/release.yml)
[![Security](https://github.com/BlueRival/doublescore/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/BlueRival/doublescore/actions/workflows/security.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/BlueRival/doublescore/badge)](https://scorecard.dev/viewer/?uri=github.com/BlueRival/doublescore)
[![npm](https://img.shields.io/npm/v/doublescore)](https://www.npmjs.com/package/doublescore)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Deep copy, merge and walk plain data, with types that follow your data.**

[Documentation and examples](https://bluerival.com/oss/doublescore) · [Change log](CHANGELOG.md)

doublescore copies, merges and walks plain data: objects, arrays, dates and regular expressions. It is for JavaScript and
TypeScript code that handles configuration, options and JSON.

- **Typed:** each function returns the type it is given.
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

## Usage

```typescript
import doublescore, { clone, mixin } from 'doublescore';
```

```javascript
const doublescore = require('doublescore');
const { clone, mixin } = doublescore;
```

Each function is a named export, and a member of the default export. `doublescore(value)` gives the same functions
with `value` as their first argument: `doublescore(config).mixin(overrides)` is `mixin(config, overrides)`.

The types are exported too: `Value`, `TypeName`, `Path`, `Visitor` and `Wrapped`. With `require`, name them as
`doublescore.Value` and so on.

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

| Value                                 | `getType(value)`             |
| ------------------------------------- | ---------------------------- |
| `null`                                | `'null'`                     |
| `undefined`                           | `'undefined'`                |
| `[]`                                  | `'array'`                    |
| `new Date()`                          | `'date'`                     |
| `/x/`                                 | `'regex'`                    |
| `1`, `0`, `-1`, `1.0`, `10n`          | `'integer'`                  |
| `1.5`, `-1.5`                         | `'float'`                    |
| `Infinity`, `-Infinity`               | `'infinity'`                 |
| `NaN`                                 | `'not-a-number'`             |
| `new Number(1.5)`                     | as for the number: `'float'` |
| any other object                      | `'object'`                   |
| a string, boolean, symbol or function | as `typeof`                  |

`1.0` is `'integer'`: JavaScript stores it as the same number as `1`.

### isArray(), isNumber() and isObject()

- `isArray(value)` is true for an array.
- `isNumber(value)` is true for a number that is not `NaN`. `Infinity` is a number.
- `isObject(value)` is true for any object that is not an array, a Number object or `null`: a date is an object.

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

Version 2 is a rewrite in strict TypeScript: each function returns the type of its input, and a wrong use fails to
compile. What changes when you move from version 1:

| Change                                          | Version 1                                                                                | Version 2                                                                                    |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Import                                          | `import * as __ from 'doublescore'`                                                      | `import doublescore from 'doublescore'` or `import { clone } from 'doublescore'`             |
| `require`                                       | `require('doublescore')`                                                                 | Unchanged                                                                                    |
| Types                                           | Every function takes and returns `any`                                                   | Each function returns the type of its input; `mixin()` checks each source against the target |
| `iterate()`                                     | Walks several values: `__.iterate(a, b, fn)`; the path starts with the argument's number | Walks one value: `iterate(value, visit)`; for the old paths, use `iterate([a, b], visit)`    |
| `flatten()`                                     | `__.iterate.flatten(...)`, `__(x).iterate.flatten()`                                     | `flatten(...)`, `doublescore(x).flatten()`                                                   |
| `clone()` of a class instance                   | Copied as a plain object                                                                 | TypeError, as for a Map, a Set and anything else that is not plain data                      |
| `clone()` of a regular expression               | Copied as an empty object                                                                | Copied as a regular expression                                                               |
| `clone()` of an object with no prototype        | Throws a TypeError, unless it is empty                                                   | Copied with no prototype                                                                     |
| `mixin()` target that is not an object or array | Returns the last source; `undefined` with no argument                                    | TypeError                                                                                    |
| `mixin()` into a function                       | Merges into it                                                                           | A source replaces it                                                                         |
| Depth                                           | Throws `max clone depth of 100 reached` past 100 levels                                  | Any depth                                                                                    |
| Circular structure                              | Throws `max clone depth of 100 reached`                                                  | TypeError that says it is circular                                                           |
| `getType(-Infinity)`                            | `'integer'`                                                                              | `'infinity'`                                                                                 |
| Node.js                                         | 10 and newer                                                                             | 22.18.0 and newer                                                                            |

## Versions and Support

| Version | Branch    | What it gets                                                           |
| ------- | --------- | ---------------------------------------------------------------------- |
| 2       | `main`    | New features and all fixes.                                            |
| 1       | `main_v1` | Security fixes only, for 12 months after the release of version 2.0.0. |

`npm install doublescore` installs version 2. `npm install doublescore@1` installs the latest version 1.

## Contribute

[CONTRIBUTING.md](CONTRIBUTING.md) says how to build and test doublescore, how to open a pull request, who may merge
it, and how a change is released.

## Security

See [SECURITY.md](SECURITY.md) to report a vulnerability.

## License

MIT. See [LICENSE](LICENSE).
