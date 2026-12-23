#!/bin/sh
# Installs the packed package and runs it for real, on the Node.js that is active: loads it
# with require and with import, and runs the examples of the home page.
#
#   sh test/real/run-package.sh <packed package, doublescore-<version>.tgz>
set -eu
sh test/real/install-package.sh "${1:?the packed package}"
node .real/load.cjs
node .real/load.mjs
node test/real/examples.mts .real
