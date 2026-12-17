#!/usr/bin/env bash
# Zips each skill folder for upload to Claude (Settings → Capabilities → Skills).
# Usage: ./scripts/package-skills.sh   → creates dist/<skill>.zip
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rq '<<PROFILE_LIBRARY_PATH>>' skills; then
  echo "WARNING: <<PROFILE_LIBRARY_PATH>> is not set in some skills yet." >&2
fi
mkdir -p dist
for d in skills/*/; do
  name=$(basename "$d")
  rm -f "dist/$name.zip"
  (cd skills && zip -qr "../dist/$name.zip" "$name")
  echo "dist/$name.zip"
done
