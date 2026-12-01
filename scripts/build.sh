#!/usr/bin/env bash
# Build the static site into ./dist (what Cloudflare serves).
#
# 1. fetch OHIF Viewers at a pinned release and verify the exact commit
# 2. copy ./overlay on top of it (local-only config, zip upload, headers)
# 3. add the one extra dependency (fflate, for .zip support)
# 4. build the app with the local-only config
# 5. copy platform/app/dist -> ./dist, drop source maps, then harden it
#    (scripts/postbuild.mjs writes the CSP script hashes into dist/_headers)
#
# Requires: git, Node >= 24. pnpm 12 is used if installed; otherwise it is installed into
# ./.tools for this build only, with no global install.
set -euo pipefail

OHIF_TAG="${OHIF_TAG:-v3.13.16}"
# The tag is only a convenience: the build refuses any checkout that is not this commit,
# so a moved or replaced upstream tag cannot slip into a privacy-sensitive build.
OHIF_SHA="${OHIF_SHA:-03a573c42727bf6f11071093b90c8e93a61f2345}"
FFLATE_VERSION="${FFLATE_VERSION:-0.8.2}"
PNPM_VERSION="${PNPM_VERSION:-12.23.0}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/ohif-src"

# Use a working pnpm 12 if there is one. Some CI images ship a `pnpm` shim with no version
# set (it exists but fails), so test that it actually runs. Otherwise install pnpm into
# ./.tools (local, not global) and put it first on PATH so nested `pnpm` calls find it too.
if ! pnpm --version 2>/dev/null | grep -q '^12\.'; then
  npm install --silent --no-audit --no-fund --prefix "$ROOT/.tools" "pnpm@$PNPM_VERSION"
  export PATH="$ROOT/.tools/node_modules/.bin:$PATH"
fi

if [ ! -d "$SRC/.git" ]; then
  git clone --depth 1 --branch "$OHIF_TAG" https://github.com/OHIF/Viewers.git "$SRC"
fi
ACTUAL_SHA="$(git -C "$SRC" rev-parse HEAD)"
if [ "$ACTUAL_SHA" != "$OHIF_SHA" ]; then
  echo "ERROR: OHIF checkout is $ACTUAL_SHA but $OHIF_SHA is pinned. Refusing to build." >&2
  echo "If you meant to upgrade OHIF, update OHIF_TAG and OHIF_SHA together." >&2
  exit 1
fi

cp -R "$ROOT/overlay/." "$SRC/"

cd "$SRC"
export CYPRESS_INSTALL_BINARY=0          # test-only download, not needed to build
pnpm install --frozen-lockfile --ignore-scripts   # no dependency install scripts run during the build
pnpm --filter @ohif/app add "fflate@$FFLATE_VERSION"

cd "$SRC/platform/app"
# (OHIF's `version:update` step needs full git history and only stamps a version file; skipped.)
NODE_ENV=production PUBLIC_URL=/ APP_CONFIG=config/local-only.js QUICK_BUILD=false \
  pnpm run build

rm -rf "$ROOT/dist"
cp -R "$SRC/platform/app/dist" "$ROOT/dist"
# Source maps are not needed in production (53 MB, one file near the 25 MiB per-file limit).
find "$ROOT/dist" -name '*.map' -delete
node "$ROOT/scripts/postbuild.mjs" "$ROOT/dist"
echo "Built $(find "$ROOT/dist" -type f | wc -l) files, $(du -sh "$ROOT/dist" | cut -f1) -> $ROOT/dist"
