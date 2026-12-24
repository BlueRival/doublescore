# Release

CONTRIBUTING.md, under "Releases", describes the whole process. The points below are what a maintainer does by hand.

- Every merged pull request is released. A pull request enters the release queue only when an admin approves its
  head commit: an approving review, the label `release` on the admin's own pull request, or the command below. The
  queue merges one pull request at a time, so several may be approved at once.

  ```sh
  gh workflow run release.yml -f pull_request=<number>
  ```

- A push after the approval ends the turn. Approve the new head again.
- When the queue says a branch does not apply on `main`: rebase it on `main`, push, and approve it again.
- A pull request from a fork: the queue pushes it, with its version commit, to `fork/<number>`, merges that, and
  closes the fork's pull request with a link.
- A Dependabot pull request needs no scope line and no change log, and it waits for an admin's approval like any
  other.
- An issue "Read the late result of ...": the queue merged without a check of another company whose service was down.
  Once the service works, read its result for that code, fix what it finds in a new pull request, and close the issue.
- A release that failed: fix the cause, then run it again for its tag. Never make a new tag for the same version.

  ```sh
  gh workflow run release.yml -f tag=v<version>
  ```

- After a release, check that the GitHub release has the package attached, that npm has the version, and that the
  provenance of the package is right:

  ```sh
  npm view doublescore version
  gh attestation verify doublescore-<version>.tgz \
    --repo BlueRival/doublescore --signer-repo BlueRival/.github-oss
  ```
