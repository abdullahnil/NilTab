#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="$(node -e "console.log(JSON.parse(require('fs').readFileSync('manifest.json','utf8')).version)")"
OUT_DIR="$ROOT_DIR/dist"
mkdir -p "$OUT_DIR"

COMMON_FILES=(
  background.js
  overlay.js
  index.html
  index.css
  index.js
  logo.png
  niltablogo.png
  LICENSE
  icons/icon-16.png
  icons/icon-48.png
  icons/icon-128.png
)

CHROME_ZIP="$OUT_DIR/NilTab-v${VERSION}-chrome-edge.zip"
FIREFOX_ZIP="$OUT_DIR/NilTab-v${VERSION}-firefox.zip"
rm -f "$CHROME_ZIP" "$FIREFOX_ZIP"

# 1. Chrome / Brave / Edge MV3 package
zip -q -r "$CHROME_ZIP" manifest.json "${COMMON_FILES[@]}"

# 2. Firefox AMO MV3 package (places manifest.firefox.json as manifest.json at zip root)
TMP_FF="$(mktemp -d)"
trap 'rm -rf "$TMP_FF"' EXIT
cp manifest.firefox.json "$TMP_FF/manifest.json"
for f in "${COMMON_FILES[@]}"; do
  mkdir -p "$TMP_FF/$(dirname "$f")"
  cp "$f" "$TMP_FF/$f"
done
(cd "$TMP_FF" && zip -q -r "$FIREFOX_ZIP" .)

echo "Built:"
ls -lh "$CHROME_ZIP" "$FIREFOX_ZIP"
