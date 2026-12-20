# Add or drop a Node.js line

doublescore supports every Node.js line that the Node.js project still maintains, from one code base. The schedule
is at https://github.com/nodejs/Release. `engines` in `package.json` names the oldest release that works.

Every place that lists the lines changes in the same pull request:

1. `package.json`: `engines.node`, when the oldest line changes.
2. `.github/workflows/ci.yml`: the `node` list of the test matrix, and its `include` entries. Test the oldest
   supported release of each line and its latest release.
3. `.github/workflows/real.yml`: the `node` list and its `include` entries.
4. README.md: the Node.js version in "Install" and in "Version 2".
5. `site/project.yaml`, when that folder exists: the Node.js line under facts.
6. `.nvmrc`, when the newest line becomes the latest LTS.

Then, after the merge, the `main` ruleset must list the new check names by name, and drop the old ones. An
organization admin changes the ruleset. A check that is required and never runs blocks every pull request, and a
check that runs and is not required protects nothing.

Scope: dropping a line is `major`. Adding a line is `revision`.
