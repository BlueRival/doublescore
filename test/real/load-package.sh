#!/bin/sh
# Installs the packed package given as the only argument into an empty project, the way a
# user installs it, and loads it there with require. Only what a user of the package gets
# is present: no source, no tests, no development dependencies.
set -eu

package="$(cd "$(dirname "${1:?the packed package}")" && pwd)/$(basename "$1")"
here="$(cd "$(dirname "$0")" && pwd)"
dir="$(mktemp -d)"
cd "$dir"
npm init --yes >/dev/null
npm install --no-audit --no-fund "$package" >/dev/null
cp "$here/load.js" load.js
node load.js
