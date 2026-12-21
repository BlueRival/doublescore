# doublescore

Home page: https://bluerival.com/oss/doublescore. The `homepage` field of `package.json` and the README link to it.

CONTRIBUTING.md says how to work on this repository and how a change is released: see "Build and test" and "Releases" there.

## Commands

- `nvm use`: the Node.js version for development, from `.nvmrc`.
- `npm run lint`, `npm run typecheck`, `npm run typecheck:package`, `npm run metrics`, `npm run test:real`: run all
  five before a pull request.
- `npm run metrics` runs the tests and records coverage, test count, test time and the package size in
  `.github/metrics.json`. `npm test` fails when coverage drops below what that file records, and CI fails when the
  package is above the size ceiling it records (125% of the median of the comparable packages it names). Growth
  below the ceiling needs no approval.

## Pull requests

- Every change has a GitHub issue, and one pull request per issue, from its own branch into `main`. The description
  says `Closes #<number>`, and each commit message starts with `#<number> `.
- The description fills every section of `.github/PULL_REQUEST_TEMPLATE.md`, with exactly one `change_scope:` line
  and a `## Change log` list.
- Never set the version, and never edit `CHANGELOG.md` or `site/pages/overview/history.md`: the release bot writes
  them from the `## Change log` section.
- `site` is the folder of the home page. Its examples run in `npm run test:real`, and a change to what a function
  does updates them in the same pull request.
- A merged pull request is a release on npm. A pull request merges only through the release queue, after an admin
  approves its head commit: an approving review, or the label `release` on the admin's own pull request. An agent
  never approves or labels a pull request it did not get the admin's go-ahead for.

## Procedures

Read the file in `.agents/` that matches the work before starting it. `.agents/index.md` lists them.
