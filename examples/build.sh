#!/bin/sh
# Builds the documentation with every example inside it, the way it is published.
#   sh examples/build.sh ./orbita
set -e
orbita=${1:-./orbita}
"$orbita" build docs
for site in examples/*/; do
  name=$(basename "$site")
  "$orbita" build "examples/$name"
  mkdir -p docs/dist/examples
  cp -r "examples/$name/dist" "docs/dist/examples/$name"
done
