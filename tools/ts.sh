#!/bin/sh
# Run a TypeScript tool under node: sh tools/ts.sh tools/x.ts args
f=$1; shift; o=${TMPDIR:-/tmp}/bb-$(basename "$f" .ts)-$$.mjs
npx --no-install rolldown "$f" --platform node -o "$o" >/dev/null && node "$o" "$@"; r=$?; rm -f "$o"; exit $r
