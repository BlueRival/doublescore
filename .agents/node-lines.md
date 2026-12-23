# Add or drop a Node.js line

doublescore supports every Node.js line that the Node.js project still maintains, from one code base. The schedule
is at https://github.com/nodejs/Release. `engines` in `package.json` names the oldest release that works.

Every place that lists the lines changes in the same pull request:

1. `package.json`: `engines.node`, when the oldest line changes.
2. `.github/pipeline.json`: the lists `on` under `test` and under `real`. Test the oldest supported release of each
   line and its latest release.
3. README.md: the Node.js version in "Install" and in "Version 2".
4. `site/project.yaml`, when that folder exists: the Node.js line under facts.
5. `.nvmrc`, when the newest line becomes the latest LTS.

The branch rules stay as they are: they name one result, `Passed`, which covers every version in the settings.

Scope: dropping a line is `major`. Adding a line is `revision`.
