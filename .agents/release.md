# Release

README "Releases" describes the whole process. The points below are what a maintainer does by hand.

- Every merged pull request is released. Marking a draft ready lets the release bot approve and merge it once every
  required check passes.
- Release one pull request at a time. After a merge, the bot rebuilds every other open pull request on the new
  `main` and gives it the next version. Wait for that before marking the next one ready.
- A pull request from a fork: the bot cannot push to it, so the author sets the version and writes `CHANGELOG.md` and
  `site/pages/overview/history.md`, as the Version check says. A maintainer merges it with
  `gh workflow run merge.yml -f pull_request=<number>`.
- A Dependabot pull request needs no scope line and no change log. It merges and releases itself once every check
  passes.
- A release that failed: fix the cause, then `gh workflow run release.yml -f tag=v<version>`. Never make a new tag
  for the same version.
- After a release, check: `npm view doublescore version`, the GitHub release with the package attached, and
  `gh attestation verify doublescore-<version>.tgz --repo BlueRival/doublescore`.
