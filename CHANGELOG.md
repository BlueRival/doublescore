# Change log

## 2.2.1 - 2027-01-01

- SECURITY.md says that version 0 is strictly for non-production use, and that all our software is used at your own risk and has no warranty.

## 2.2.0 - 2026-12-28

- Changed: doublescore is under the Apache License 2.0. Versions up to 2.1.4 stay under the MIT License.
- Internal: the size check of the package does not count license files.

## 2.1.4 - 2026-12-28

- Changed: the package has more keywords, so a search on npm finds it by what it does.

## 2.1.3 - 2026-12-27

- Internal: The release workflow is version 0.0.9 of the shared one, so a release manager can approve internal work.

## 2.1.2 - 2026-12-27

- Internal: Coverage has a floor of 90 percent for each kind and is no longer a ratchet. The number of tests is not judged.

## 2.1.1 - 2026-12-27

- Added: The README and the home page say what doublescore is for, next to underscore and async, with an example that builds two functions from its primitives.
- Changed: The package is smaller. The comments are only in the type files, where editors show them.

## 2.1.0 - 2026-12-27

- Added: `__` is another name of doublescore: `import doublescore, { __, mixin } from 'doublescore'`, or `const { __, mixin } = require('doublescore')`.
- Changed: The README and the examples of the home page use `__`.

## 2.0.72 - 2026-12-26

- Internal: The documents say who may approve a pull request, and that nobody bypasses a test.

## 2.0.71 - 2026-12-26

- Changed: The home page says in plainer words what each function is for.

## 2.0.70 - 2026-12-26

- Fixed: The README and the package description say which functions return the type of their input: `clone()` and `mixin()`, not every function.

## 2.0.69 - 2026-12-24

- Internal: `CODEOWNERS` names the team that reviews every change by its new name.

## 2.0.68 - 2026-12-24

- Internal: oxlint 1.99.0 and marked 18.4.4.

## 2.0.67 - 2026-12-24

- Internal: Bump typescript from 7.0.2 to 7.1.2

## 2.0.66 - 2026-12-24

- Internal: Bump oxlint-tsgolint from 7.0.2009 to 7.1.2000

## 2.0.65 - 2026-12-24

- Changed: Version 1 is no longer maintained and gets no more releases, security fixes included. The README says how to move to version 2.

## 2.0.64 - 2026-12-24

- Changed: The README no longer shows the OpenSSF Best Practices badge. The OpenSSF Scorecard badge stays.

## 2.0.63 - 2026-12-24

- Internal: `npm run metrics` works while a release is on its way.

## 2.0.62 - 2026-12-24

- Changed: The install commands in the README are in code blocks with a copy button.

## 2.0.61 - 2026-12-24

- Fixed: The notes of a GitHub release are the change log entries of its version.

## 2.0.60 - 2026-12-24

- Changed: The README shows only badges that a test, a scanner or an outside service gives a result for. The npm version and license badges are gone.

## 2.0.59 - 2026-12-24

- Internal: Dependabot also updates version 1.

## 2.0.58 - 2026-12-24

- Internal: the metrics file records how long the last release took and the OpenSSF Best Practices level.

## 2.0.57 - 2026-12-24

- The README shows the OpenSSF Best Practices badge.

## 2.0.56 - 2026-12-23

- Internal: The release queue takes pull requests for version 1 again.

## 2.0.55 - 2026-12-23

- Fixed: The documented command to check a published package works again.

## 2.0.54 - 2026-12-23

- Internal: The old release scripts and checks are gone. The shared workflow does their work.

## 2.0.53 - 2026-12-23

- Internal: Releases come from the workflow that BlueRival's open-source projects share.

## 2.0.52 - 2026-12-22

- Internal: the release queue can merge while a scanning service of another company is down, and reports it.

## 2.0.51 - 2026-12-22

- The test coverage badge in the README shows the coverage of the latest release.

## 2.0.50 - 2026-12-22

- Internal: no script of a development package runs while CI installs it, and the check of the website folder is faster on long text.

## 2.0.49 - 2026-12-22

- Internal: a release started by hand packs a release tag and nothing else.

## 2.0.48 - 2026-12-22

- The README shows the test coverage and the result of the code quality check.

## 2.0.47 - 2026-12-22

- Internal: the packed package is tested on the oldest release of each supported Node.js line, 24.0.0 and 26.0.0 added.

## 2.0.46 - 2026-12-22

- Internal: Socket checks the dependency changes of every pull request for supply chain attacks.

## 2.0.45 - 2026-12-22

- Internal: CodeQL scans the GitHub Actions workflows too.

## 2.0.44 - 2026-12-22

- Internal: the project's website page shows the badges of the README.

## 2.0.43 - 2026-12-22

- Internal: the check of the website folder covers every rule of the website's specification that the folder alone can break.

## 2.0.42 - 2026-12-21

- Internal: the release queue runs a check again when its failure is from an earlier turn, instead of dropping the pull request.

## 2.0.41 - 2026-12-21

- Internal: the type of a wrapped value, Wrapped, is declared where the next TypeScript can name it. It is the same type.

## 2.0.40 - 2026-12-21

- Internal: a release script is written so that the next version of the linter accepts it.

## 2.0.39 - 2026-12-21

- Internal: site/ is checked against every rule of the website's specification before a release.

## 2.0.38 - 2026-12-21

- Docs: the website shows the examples page again, with the wrapped-value example as its own step.

## 2.0.37 - 2026-12-21

- Docs: the README and the examples page show code in code blocks, and the changes from version 1 show the old and new code side by side.

## 2.0.36 - 2026-12-21

- Docs: the README shows the package's Socket score.

## 2.0.35 - 2026-12-21

- Docs: the README's links to repository files work on the npm page.

## 2.0.34 - 2026-12-21

- Docs: the README shows the changes from version 1 to version 2 as a table.

## 2.0.33 - 2026-12-21

- Docs: the README title's underline no longer runs through the mascot.

## 2.0.32 - 2026-12-21

- Internal: CI checks the formatting of every file.

## 2.0.31 - 2026-12-21

- Internal: the package size has a ceiling of 125% of comparable packages, in place of a ratchet.

## 2.0.30 - 2026-12-21

- Internal: a release that takes more than 6 minutes from the merge to npm now fails its time check.

## 2.0.29 - 2026-12-21

- The README shows the mascot beside the opening text, with a short feature list and links to the documentation, npm and the change log.

## 2.0.28 - 2026-12-21

- Fixed: mixin() accepts a source that gives part of a nested object, as the README shows.

## 2.0.27 - 2026-12-21

- The README on npm and GitHub has a Quick start example, a table of the functions, and a list of the changes from version 1.

## 2.0.26 - 2026-12-20

- Internal: Record the Scorecard score of 9.6.

## 2.0.25 - 2026-12-20

- Internal: Upgrade the test tool fast-check to 5.

## 2.0.24 - 2026-12-20

- Internal: Update the CodeQL action steps together, to v4.39.7.

## 2.0.23 - 2026-12-20

- Internal: Merge only through the release queue, after an admin's approval.

## 2.0.22 - 2026-12-20

- Internal: Add the release queue beside the automatic merge.

## 2.0.21 - 2026-12-20

- Changed: CI records the size of the published package and fails when it grows.

## 2.0.20 - 2026-12-20

- Internal: `.github/metrics.json` records the lint problems, the known vulnerabilities and the Scorecard score.

## 2.0.19 - 2026-12-20

- Internal: each release reports its time from the merge to npm against a limit in `.github/metrics.json`.

## 2.0.18 - 2026-12-20

- Internal: the test time limit is 6 minutes.

## 2.0.17 - 2026-12-20

- Internal: Bump @types/node from 26.6.11 to 26.6.12

## 2.0.16 - 2026-12-20

- CI tests on Linux x64 only, which makes each release faster.

## 2.0.15 - 2026-12-20

- Internal: the pre-commit hook runs the linter too.

## 2.0.14 - 2026-12-20

- Internal: Bump prettier from 3.10.2 to 3.10.3

## 2.0.13 - 2026-12-20

- Internal: Bump oxlint from 1.95.0 to 1.98.0

## 2.0.12 - 2026-12-20

- Internal: Bump ossf/scorecard-action from 2.5.0 to 2.6.0

## 2.0.11 - 2026-12-20

- Internal: Bump actions/dependency-review-action from 5.0.0 to 5.0.1

## 2.0.10 - 2026-12-20

- Internal: Bump github/codeql-action/upload-sarif from 4.39.3 to 4.39.7

## 2.0.9 - 2026-12-20

- Internal: contributing guide, code of conduct, issue forms and Dependabot configuration.

## 2.0.8 - 2026-12-20

- CI checks again that `.github/metrics.json` holds the coverage it measured.

## 2.0.7 - 2026-12-20

- Internal: procedures for developing and releasing doublescore, in `.agents/`.

## 2.0.6 - 2026-12-20

- Internal: `.github/metrics.json` records coverage, test count and test time; `npm run metrics` writes it.

## 2.0.5 - 2026-12-20

- Internal: the home page's paragraphs stay within the website's limit of 260 characters, and a test checks it.

## 2.0.4 - 2026-12-20

- Internal: CI runs on macOS only for pull requests that are ready to merge.

## 2.0.3 - 2026-12-20

- Internal: a release publishes only the merge commit of a pull request into main or main_v<major>.

## 2.0.2 - 2026-12-20

- Fixed: the examples on https://bluerival.com/oss/doublescore show version 2, and each one is run before every release. change_scope: revision

## 2.0.1 - 2026-12-20

- Internal: the release bot writes `CHANGELOG.md` and the release history of the project's page.

## 2.0.0 - 2026-12-17

- Rewritten in strict TypeScript: each function returns the type of its input, and `mixin()` checks each source against the target.
- Named exports and an ES module entry: `import { clone } from 'doublescore'`. `require('doublescore')` works as before.
- New: `wait(ms)`, a promise that resolves after `ms` milliseconds.
- `iterate(value, visit)` walks one value, and the path starts inside it. `flatten()` replaces `iterate.flatten()`.
- `clone()` copies regular expressions and objects with no prototype, and throws a TypeError for an instance of a class, a Map, a Set or any other object that is not plain data.
- `mixin()` throws a TypeError when the target is not a plain object or an array.
- Any depth works. A circular structure throws a TypeError that says it is circular.
- `getType(-Infinity)` is `'infinity'`.
- Needs Node.js 22.18.0 or newer.

## 1.0.2 - 2022-06-24

## 1.0.1 - 2022-06-24

## 1.0.0 - 2019-08-08

## 0.3.7 - 2016-06-30

## 0.3.5 - 2016-05-01

## 0.3.4 - 2016-05-01

## 0.3.3 - 2016-05-01

## 0.3.2 - 2016-05-01

## 0.3.1 - 2016-01-28

## 0.3.0 - 2016-01-28

## 0.2.1 - 2016-01-27

## 0.2.0 - 2016-01-27

## 0.1.0 - 2016-01-08

## 0.0.3 - 2014-06-27

## 0.0.2 - 2014-04-30

## 0.0.1 - 2014-04-30
