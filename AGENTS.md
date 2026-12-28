# doublescore

Home page: https://bluerival.com/oss/doublescore. The `homepage` field of `package.json` and the README link to it.

CONTRIBUTING.md says how to work on this repository and how a change is released: see "Build and test" and "Releases" there.

## Commands

The Node.js version for development is in `.nvmrc`:

```sh
nvm use
```

Run all of these before a pull request:

```sh
npm run lint
npm run typecheck
npm run typecheck:package
npm run metrics
npm run test:real
```

The script `metrics` runs the tests and records their results, the health numbers and the package size in
`.github/metrics.json`. The script `test` fails when lines, branches, functions or statements have less than 90 percent
coverage; above that, coverage may fall. CI fails when the package is above the size ceiling the file records (125% of
the median of the comparable packages it names, license files not counted). Growth below the ceiling needs no approval.

## Pull requests

- Every change has a GitHub issue, and one pull request per issue, from its own branch into `main`. The description
  says `Closes #<number>`, and each commit message starts with `#<number> `.
- The description fills every section of `.github/PULL_REQUEST_TEMPLATE.md`, with exactly one `change_scope:` line
  and a `## Change log` list.
- Never set the version, and never edit `CHANGELOG.md` or `site/pages/overview/history.md`: the release bot writes
  them from the `## Change log` section.
- `site` is the folder of the home page. Its examples run in the script `test:real`, and a change to what a function
  does updates them in the same pull request.
- A merged pull request is a release on npm. A pull request merges only through the release queue, after its head
  commit is approved. CONTRIBUTING.md, under "Releases", says who may approve.
- An AI agent directed by an owner or a release manager approves its own finished work and internal work with the label
  `release`, without asking anyone. It never approves, labels or merges a pull request from the public: that waits for
  an owner.
- Nobody bypasses a test. Only an owner approves skipping one, case by case.

## Procedures

Read the file in `.agents/` that matches the work before starting it. `.agents/index.md` lists them.
