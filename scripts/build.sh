#!/usr/bin/env bash
# Build the static site into ./dist (what Cloudflare Pages serves).
#
# 1. fetch OHIF Viewers at a pinned release
# 2. copy ./overlay on top of it (local-only config, zip upload, headers)
# 3. add the one extra dependency (fflate, for .zip support)
# 4. build the app with the local-only config
# 5. copy platform/app/dist -> ./dist
#
# Requires: git, Node >= 24, pnpm >= 12 (Cloudflare Pages: set NODE_VERSION=24
# and use `corepack enable` or `npm i -g pnpm@12`).
set -euo pipefail

OHIF_TAG="${OHIF_TAG:-v3.13.16}"
FFLATE_VERSION="${FFLATE_VERSION:-0.8.2}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/ohif-src"

if [ ! -d "$SRC/.git" ]; then
  git clone --depth 1 --branch "$OHIF_TAG" https://github.com/OHIF/Viewers.git "$SRC"
fi

cp -R "$ROOT/overlay/." "$SRC/"

cd "$SRC"
export CYPRESS_INSTALL_BINARY=0          # test-only download, not needed to build
pnpm install --frozen-lockfile
pnpm --filter @ohif/app add "fflate@$FFLATE_VERSION"

cd "$SRC/platform/app"
# (OHIF's `version:update` step needs full git history and only stamps a version file; skipped.)
NODE_ENV=production PUBLIC_URL=/ APP_CONFIG=config/local-only.js QUICK_BUILD=false \
  pnpm run build

rm -rf "$ROOT/dist"
cp -R "$SRC/platform/app/dist" "$ROOT/dist"
# Source maps are not needed in production (53 MB, one file near Pages' 25 MiB limit).
find "$ROOT/dist" -name '*.map' -delete
echo "Built $(find "$ROOT/dist" -type f | wc -l) files, $(du -sh "$ROOT/dist" | cut -f1) -> $ROOT/dist"
