#!/usr/bin/env bash
# bash engine/studio.sh build <deck.json> [extra build.mjs args]   → full build + classroom pptx
# bash engine/studio.sh index <file.pdf> [indexer args]            → add a source to the library
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; 
cmd="${1:-}"; shift || true
case "$cmd" in
  build) deck="$1"; shift; node "$ROOT/engine/build.mjs" "$deck" "$@" || echo "⚠ QC reported failures — fix before delivery";
         python3 -I "$ROOT/engine/pptx_pack.py" "$(dirname "$deck")/build" --notes "$deck" ;;
  index) python3 -I "$ROOT/engine/source_index.py" add "$@" ;;
  *) echo "usage: studio.sh build <deck.json> | index <file.pdf> [--slug S --kind textbook|qbank --title T]"; exit 2 ;;
esac
