# Contributing to doublescore

Thank you for helping. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

- To report a bug or ask for a feature, open an issue and pick its form.
- To report a vulnerability, never open an issue: follow [SECURITY.md](SECURITY.md).
- To change the code or the documentation, open a pull request.

## Build and test

Fork the repository on GitHub, make a branch from `main`, and open a pull request against `main`.

- Work with the latest LTS version of Node.js, which `.nvmrc` names. Lint, the type check, the build and the release
  run on that version. The tests also run on each older version that `engines` in `package.json` allows. To select
  it:

  ```sh
  nvm use
  ```

- The source is TypeScript, in `src`. The script `build` compiles it into `dist`, which is what the package publishes.
  `dist` is not in git. The scripts in `bin`, `lint` and `.github/scripts` are TypeScript too, and Node.js runs them
  as they are.
- `.github/pipeline.json` holds what CI runs, on which versions of Node.js, and the limits on the time of the checks and
  of a release. The steps are in the workflow that BlueRival's open-source projects share,
  https://github.com/BlueRival/.github-oss.
- Before you open the pull request, run:

  ```sh
  npm run lint
  npm run typecheck
  npm run typecheck:package
  npm run metrics
  npm run test:real
  ```

- Add tests with your change. `test/unit/properties.test.ts` checks properties of the functions on generated data.
- `.github/metrics.json` records the coverage, the test time, the lint problems, the known
  vulnerabilities in the dependencies, the OpenSSF Scorecard score, the minutes from
  the last merge until npm had the version, and the size of the package a user downloads. The script `test` fails when
  lines, branches, functions or statements have less than 90 percent coverage. Above that floor, coverage may fall, and
  the number of tests does not matter. Run the script `metrics` after a change: it runs the tests, packs
  the package, runs the linter and the npm audit, asks Scorecard, GitHub and npm for the rest, and
  records what they measured. CI fails when the package is above its size ceiling.
- The package may grow below its size ceiling with no approval. The ceiling is 125% of the median unpacked size of the
  comparable packages that `.github/metrics.json` names, each with why it compares. Measure them again, and choose them
  again, at each major version and when doublescore adds a feature they lack. Then run the script `metrics`, which sets
  the ceiling from them. License files do not count, neither for doublescore nor for the comparable packages, because
  the length of a license text says nothing about a package. To read the size of a package, from which you subtract the
  size of its license file:

  ```sh
  npm view <name> dist.unpackedSize
  ```

- The script `typecheck:package` builds the package and checks its types as a user sees them, with the files in
  `test/consumer`: one loads doublescore with `require`, one with `import`. `test/consumer/misuse` holds wrong uses,
  each marked `// does not compile:`, and `lint/must-not-compile.mts` fails unless the compiler reports an error on
  exactly those lines.
- The script `test:real` packs the package as it is published, installs it the way a user does, and loads it with
  `require` and with `import`. Then it runs each example of the home page: see the next point. CI does the same on
  each supported version of Node.js.
- `site` is the folder of doublescore's home page, https://bluerival.com/oss/doublescore. The website copies it from
  `main` once a day, and the release asks the website to copy it at once. The website's repository describes its
  format, in `docs/oss-project-page.md`. Each `javascript` code block in `site/pages/overview/examples` is a program
  that the script `test:real` runs with the packed package and no other package. The lines of a block that start with
  `// ` are what it must print, and it must print nothing else. So an example that fails, or shows output it does not
  print, fails the real run. The script `test` also checks the folder against every rule of that format, with
  `lint/site.mts`, so a page the website would refuse fails before it is released.
  `badges` in `site/project.yaml` repeats the badges of the README, in the same order. A badge added to one is added to
  the other in the same pull request; the script `test` compares them.
- `CHANGELOG.md` and `site/pages/overview/history.md` list the releases. Only the release bot writes them: see
  "Releases" below. Do not edit them by hand.
- No `any`, no `unknown`, no type assertion, no `!` after a value, and no function that calls itself. The script
  `lint` fails on each of them, and on any comment that switches a lint rule or the type check off. A rule changes only in
  `.oxlintrc.json` or `tsconfig.json`.
- A commit formats, lints and type checks. CI fails on a file Prettier would change. To format every file:

  ```sh
  npm run format
  ```

## Open a pull request

1. Make a branch from `main`, and open a pull request against `main`.
2. Fill in every section of the pull request template.
3. The description states the scope of the change on one line: `change_scope: revision`, `change_scope: minor` or
   `change_scope: major`. The release bot sets the version from it.
4. The section `## Change log` lists each thing a user of doublescore would notice, one item each. A change with
   nothing for users has one item that starts with `Internal:`.
5. Do not set the version, and do not edit `CHANGELOG.md` or `site/pages/overview/history.md`. The release bot
   writes them.

## Releases

Every change reaches `main` through a pull request, and every merged pull request is a release on npm, under the tag
`latest`.

Who may approve a pull request:

| Role               | Who                                                                            | May open a pull request on      | May approve                                                                            |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------- |
| Owner or admin     | The admins of the organization, the `maintainers` team                         | Anything                        | Anything: their own work, internal work, and work from the public or an unknown source |
| Release manager    | Some people, and a personal AI agent directed by an owner or a release manager | Anything                        | Their own work and internal work. Never work from the public or an unknown source      |
| Internal developer | The other engineers of the organization                                        | Private and public repositories | Nothing                                                                                |
| Public developer   | Everyone else                                                                  | Public repositories             | Nothing                                                                                |

- An approval counts for the current head commit only. Step 3 below lists the ways to give one.
- Owners and release managers, AI agents included, approve their own finished work with the label `release`, without
  asking anyone. GitHub does not let an author review their own pull request.
- A pull request from the public waits for an owner. A release manager or an AI agent reviews it and comments, and never
  approves, labels or merges it.
- A pull request from Dependabot is internal work. Whoever approves it first checks that only versions change, and that
  each pinned commit is the one of its release.
- The release queue checks the role of the account that approved, at that moment. An owner has
  the admin role, and that approves anything. A release manager has the maintain role, and that approves internal work
  only. The write role is not enough, and the bot never admits its own work.
- The release bot does the merging, through a bypass that works only on pull requests. It never pushes to `main`.

Nobody bypasses a test, in any role:

- Nothing merges into `main` past a required test that failed, was skipped or did not run. Only an owner approves
  skipping a test, or an exception to one, case by case, on the pull request. A check of
  another company whose service is down is not a skipped test: step 4 below says what the queue does then.
- The release tests that a merge to `main` starts are never disabled or bypassed, not even by an owner. The one exception
  is a stuck release, or a circular dependency that cannot be solved with the test on. An owner approves that one case,
  and the test is on again right after it.

Each GitHub release has the package exactly as npm has it, with its build provenance signed through Sigstore: which
workflow built it, from which commit. The shared workflow signs. To check a package:

```sh
gh attestation verify doublescore-<version>.tgz \
  --repo BlueRival/doublescore --signer-repo BlueRival/.github-oss
```

The steps are in the workflow that BlueRival's open-source projects share, https://github.com/BlueRival/.github-oss.
`.github/pipeline.json` holds what is particular to doublescore, and `.github/workflows/release.yml` names the exact
commit of the shared workflow that doublescore uses.

1. The pull request description has one line that states the scope of the change:
   - `change_scope: revision` for a fix, or a change users do not notice. 2.1.4 becomes 2.1.5.
   - `change_scope: minor` for a new feature that keeps existing code working. 2.1.4 becomes 2.2.0.
   - `change_scope: major` for a change that can break existing code. 2.1.4 becomes 3.0.0.
2. The description has a section `## Change log`: a list with one item for each thing a user of doublescore would
   notice. A change with nothing for users has one item that starts with `Internal:`. A description without the
   section, or with an empty one, fails the check `OSS / Description / Passed`.
3. A pull request enters the release queue only when an owner or a release manager who may approve it approves its
   current head commit. Passing checks alone never merge anything. There are three ways to approve:
   - an approving review on GitHub;
   - the label `release`, for your own pull request, because GitHub does not let the author of a pull request
     approve it. The label does not count on a pull request from a fork;
   - Actions, Release, Run workflow, with the number of the pull request, or:

     ```sh
     gh workflow run release.yml -f pull_request=<number>
     ```

   A push after the approval needs a new approval. Pull requests are merged one at a time, in the order they were
   approved. At its turn, the queue puts the branch on top of `main` as it is then, and adds one commit last. That
   commit sets the version in `package.json` and `package-lock.json`, and writes the release, with its version, the
   day and those items, at the top of `CHANGELOG.md` and of `site/pages/overview/history.md`, the release history of
   the home page. Do not set the version or write those two files by hand. When the branch does not apply on `main`,
   the queue says so on the pull request and moves on: rebase the branch on `main`, push, and approve it again.

4. Lint and the type checks run on the latest LTS version of Node.js, and the tests on each supported version. The
   package is built and packed once, as it is published, then installed and loaded with `require` and with `import`
   on each supported version, on Linux x64. doublescore has no code that depends on the operating system or the
   processor, so no other system is tested. Every check has to pass before the merge: lint, the type checks, the
   tests, the real runs, CodeQL, SonarQube Cloud, Socket, the dependency review and npm audit. When the service of
   SonarQube Cloud or Socket is down, the queue merges without its result, and opens an issue to read it later.
5. The queue marks that commit with the checks `Version` and `Outside checks`, which only the queue sets, waits until
   the required checks pass, and the release bot merges the pull request. Only then does the next pull request get its
   turn. Two rule sets guard `main`. The rule set `main` requires every check, so nothing reaches `main` outside the
   queue. The rule set `main review` requires a review from a code owner (`.github/CODEOWNERS`); the release bot may
   skip that one rule, on a pull request only, because the approval let the pull request into the queue. A
   failed check, or a push to the branch, ends the turn; the pull request needs a new approval. The queue never runs
   code from the pull request. It cannot push to a fork, so for a pull request from a fork it pushes the approved
   commit, with its version commit, to the branch `fork/<number>` of this repository, merges a pull request from that
   branch, and closes the fork's pull request with a link to it.
6. Merging tags the commit `v<version>`, and the tag publishes the package to npm and creates the GitHub release. The
   release packs the package from the tag, and publishes it only when it is the same, byte for byte, as the one the
   real runs installed. Then the release bot asks bluerival.com to deploy, so the home page shows the new version
   within minutes. If that signal fails, the release still passes, and the website's daily deploy catches up. Releases
   run one at a time, in the order of their tags. When GitHub cancels a job because no runner took it, the failed jobs
   run again, up to 3 attempts in all. A release that fails for any other reason opens an issue, and is run again by
   hand: Actions, Release, Run workflow, with the tag, or:

   ```sh
   gh workflow run release.yml -f tag=v<version>
   ```

A pull request from Dependabot needs no scope line and no change log. It counts as a revision, its one change log
item is `Internal:` and its title. It is approved as internal work.
