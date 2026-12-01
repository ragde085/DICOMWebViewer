# Developing DICOMWebViewer

For people who want to build, change or redeploy the app. If you only want to *use* it, see the
[User guide](USER-GUIDE.md) (English) or the [Guía de usuario](GUIA-USUARIO.md) (español).

## How it is built

This repo holds only our changes (`overlay/`) and a build script. `scripts/build.sh` fetches
[OHIF Viewer](https://github.com/OHIF/Viewers) at a pinned tag, copies `overlay/` over it, and builds `dist/`.

| Overlay file | Purpose |
|---|---|
| `platform/app/public/config/local-only.js` | OHIF config with only the local-file data source |
| `platform/app/src/routes/Local/Local.tsx` | Loader page: folders and `.zip`, Spanish/English, help link, error messages |
| `platform/app/src/routes/Local/expandInputFiles.js` | Streams zips in the browser (`fflate`) and keeps only real DICOM files |
| `platform/app/src/routes/Local/dicomFileLoader.js` | Memory fix: indexes only the DICOM header, not the pixel data |
| `platform/app/src/routes/Local/filesToStudies.js` | Memory fix: reads 6 files at a time instead of all at once |
| `platform/app/public/help/index.html` | In-app help and FAQ (`/help/`), Spanish and English, no dependencies |
| `platform/app/public/_headers` | Privacy-lock CSP and cache rules |
| `platform/app/public/_redirects` | `/` goes to the loader |

Requirements: git, Node 24+, pnpm 12+.

```bash
bash scripts/build.sh      # produces ./dist
python3 scripts/serve.py   # serves ./dist with the same headers/redirects as Cloudflare, on http://localhost:8788
```

To move to a newer OHIF release, change `OHIF_TAG` in `scripts/build.sh`. `Local.tsx`, `dicomFileLoader.js`
and `filesToStudies.js` are patched copies of OHIF files, so diff them against the new release first.

## Privacy design

- The only data source is `dicomlocal`. DICOMweb servers, `?url=` loading, `?customization=` and dynamic
  config are off.
- `_headers` sets a Content-Security-Policy with `connect-src 'self' blob: data:`, so the browser refuses
  requests to any other host.
- Cloudflare only serves static files. It never receives a study.

## Languages

The loader page (`Local.tsx`, the `TEXT` table) and the help page (`help/index.html`) are written in Spanish
and English. The choice is stored in `localStorage` (`lang`), defaults to the browser language, and also sets
OHIF's own language (`i18nextLng`; OHIF ships an `es` translation). To change wording, edit those two files
and keep both languages in sync.

## Deploy on Cloudflare (free)

Deployed as a Cloudflare Worker serving static assets (`wrangler.jsonc`); no Worker code runs.

1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → this repo.
2. Project name `dicomwebviewer` (must match `name` in `wrangler.jsonc`).
3. Build command `npm run build`, deploy command `npx wrangler deploy`. Node 24 comes from `.node-version`.
4. Every push to `main` redeploys (about 2 minutes). Limits (25 MiB per file, 20,000 files) are well above
   the build's output (largest file about 19 MB).

`dist/_headers` carries the CSP and `dist/_redirects` sends `/` to the loader; Cloudflare applies both.
Client-side routes work through `not_found_handling: single-page-application`.

## Never commit patient data

`.gitignore` excludes `DICOM/`, `*.dcm`, `DICOMDIR`, zips and disc launchers. Check `git status` before every
push. For tests use public sample DICOM files.
