# DICOMWebViewer

A free, browser-only viewer for DICOM studies (MRI, CT, X-ray…) that people receive on a disc or as a
zip. Drop a **folder** or a **.zip** on the page and read it in any modern browser on Windows, macOS,
Linux, iPadOS or Android. No install, no account, no executable.

Built on [OHIF Viewer](https://github.com/OHIF/Viewers) (MIT), with stacks, MPR, measurements, windowing
and compressed-DICOM support (JPEG, JPEG-LS, JPEG 2000, RLE) that OHIF already provides.

## Privacy

Everything runs in the visitor's browser. Files are read locally and never uploaded.

- The only data source enabled is `dicomlocal` (see `overlay/platform/app/public/config/local-only.js`).
  DICOMweb servers, `?url=` loading, `?customization=` and dynamic config are all off.
- `overlay/platform/app/public/_headers` sets a Content-Security-Policy with
  `connect-src 'self' blob: data:`, so the browser itself refuses requests to any other host.
- Cloudflare Pages only serves the static app. It never receives a study.

## Not a medical device

For review and convenience only. It is not cleared for diagnosis. Diagnostic reads should use the original
DICOM files in certified software.

## How it is built

This repo holds only our changes (`overlay/`) and a build script. `scripts/build.sh` fetches OHIF at a
pinned tag, copies `overlay/` over it, and builds `dist/`.

| Overlay file | Purpose |
|---|---|
| `platform/app/public/config/local-only.js` | OHIF config with only the local-file data source |
| `platform/app/src/routes/Local/Local.tsx` | Loader page: accepts folders and `.zip`, shows errors |
| `platform/app/src/routes/Local/expandInputFiles.js` | Unzips in the browser (`fflate`) and keeps only real DICOM files |
| `platform/app/src/routes/Local/dicomFileLoader.js` | Memory fix: indexes only the DICOM header, not the pixel data (stock OHIF ran a 700 MB study out of memory) |
| `platform/app/src/routes/Local/filesToStudies.js` | Memory fix: reads 6 files at a time instead of all at once |
| `platform/app/public/_headers` | Privacy-lock CSP and cache rules (Cloudflare Pages format) |
| `platform/app/public/_redirects` | `/` goes to the loader; SPA fallback |

Requirements: git, Node 24+, pnpm 12+.

```bash
bash scripts/build.sh      # produces ./dist
python3 scripts/serve.py   # serves ./dist with the same headers/redirects as Pages, on http://localhost:8788
```

To move to a newer OHIF release, change `OHIF_TAG` in `scripts/build.sh`. Because `Local.tsx` is a patched
copy of OHIF's file, diff it against the new release's version first.

## Deploy on Cloudflare (free)

Deployed as a Cloudflare Worker serving static assets (`wrangler.jsonc`); no Worker code runs.

1. Push this repo to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create → Import a repository → pick this repo.
3. Project name: `dicomwebviewer` (must match `name` in `wrangler.jsonc`).
4. Build settings:
   - Build command: `npm run build` (runs `npm i -g pnpm@12 && bash scripts/build.sh`)
   - Deploy command: `npx wrangler deploy`
   - Node 24 is picked up from `.node-version`; if the build image ignores it, add the build variable
     `NODE_VERSION` = `24`.
5. Save and deploy. Every push to `main` redeploys. Cloudflare's limits (25 MiB per file, 20,000 files)
   are well above what the build produces (largest file about 19 MB).

`dist/_headers` carries the privacy-lock CSP and `dist/_redirects` sends `/` to the loader; Cloudflare applies
both automatically. Client-side routes work through `not_found_handling: single-page-application`.

The Cloudflare build itself has not been tried yet (locally the build takes about a minute plus the
dependency install). If it runs out of time or memory, build locally with `bash scripts/build.sh`, then
upload with `npx wrangler deploy`.

## Limits

- Large studies are held in browser memory. A 700 MB study is fine on a desktop; very large zips (1 GB+)
  may fail on phones. Dropping the extracted folder instead of the zip uses less memory.
- Files without the `DICM` marker at byte 128 are ignored unless nothing in the selection has it.
- Folder selection is not offered by iOS Safari; use a zip there.

## Never commit patient data

`.gitignore` excludes `DICOM/`, `*.dcm`, `DICOMDIR`, zips and disc launchers. Check `git status` before
every push. For tests use public sample DICOM files.
