#!/bin/sh
# Builds the documentation with every example inside it, the way it is published.
#   sh examples/build.sh ./proximity
set -e
proximity=${1:-./proximity}
"$proximity" build docs
for site in examples/*/; do
  name=$(basename "$site")
  "$proximity" build "examples/$name"
  mkdir -p docs/dist/examples
  cp -r "examples/$name/dist" "docs/dist/examples/$name"
done
