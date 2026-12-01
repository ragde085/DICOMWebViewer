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
| `platform/app/src/routes/Local/filesToStudies.js` | Reads 6 files at a time; returns only this batch's studies; counts failed files; skips DICOMDIR |
| `platform/app/public/help/index.html`, `help.js` | In-app help and FAQ (`/help/`), Spanish and English, no dependencies |
| `platform/app/public/_headers` | Security headers and CSP template (script hashes filled in by `scripts/postbuild.mjs`) |
| `platform/app/public/_redirects` | `/` goes to the loader |

Requirements: git, Node 24+, pnpm 12+.

```bash
bash scripts/build.sh      # produces ./dist
python3 scripts/serve.py   # serves ./dist with the same headers/redirects as Cloudflare, on http://localhost:8788
```

To move to a newer OHIF release, change `OHIF_TAG` in `scripts/build.sh`. `Local.tsx`, `dicomFileLoader.js`
and `filesToStudies.js` are patched copies of OHIF files, so diff them against the new release first.

## Security model

**What the app guarantees**
- The only data source is `dicomlocal`. DICOMweb servers, `?url=` loading, `?customization=` and dynamic
  config are off, and the app has no upload code. Cloudflare only serves static files and never receives a study.
- `dist/_headers` sets a Content-Security-Policy. `connect-src 'self' blob: data:` blocks fetch, XHR and
  WebSocket connections to other sites. `script-src` has **no** `'unsafe-inline'` or `'unsafe-eval'`: the few
  inline scripts OHIF ships are allowed by SHA-256 hash, written into `_headers` by `scripts/postbuild.mjs` at
  build time (the build fails if the policy would loosen). `object-src`, `frame-src`, `form-action` are `none`.
- Other headers: HSTS (this host only), `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`,
  `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `X-Content-Type-Options`, a locked-down
  `Permissions-Policy`.
- Build integrity: `scripts/build.sh` refuses to build unless the OHIF checkout is exactly the pinned commit
  (`OHIF_SHA`), and uses pnpm's frozen lockfile.
- The loader reloads the page if a previous study is still in memory, and only opens the studies from the files
  just dropped, so two patients are never shown together. Files that fail to parse trigger a visible warning.

**What it does not guarantee**
- CSP cannot stop top-level navigation (links, `window.open`), so a hypothetical script injection could still
  leak data by navigating away. Keeping scripts hash-only is the mitigation, not a guarantee.
- Style attributes are allowed (`style-src 'unsafe-inline'`) because OHIF's UI needs them.

**Abuse protection**
- `workers_dev` and preview URLs are off in `wrangler.jsonc`, so all traffic goes through the custom domain
  `ohifviewer.garyvm.dev`, where Cloudflare's WAF applies.
- Rate limiting is a Cloudflare WAF rate-limiting rule on that zone (Security -> WAF -> Rate limiting rules),
  set in the dashboard: 300 requests per 10 seconds per IP, then block for 10 seconds. A normal page load is
  about 100 requests. The free plan allows one rule with a 10-second window.
- Cloudflare's automatic DDoS protection also applies. A rate limit cannot be set inside a static-assets
  Worker without running Worker code on every file request, which would count against the free request quota.

## GitHub app access

Cloudflare builds on push only if the *Cloudflare Workers and Pages* GitHub app can see this repository
(GitHub -> Settings -> Applications -> Configure -> Repository access). If pushes stop deploying, check that first.

## Languages

The loader page (`Local.tsx`, the `TEXT` table) and the help page (`help/index.html`) are written in Spanish
and English. The choice is stored in `localStorage` (`lang`), defaults to the browser language, and also sets
OHIF's own language (through `i18n.changeLanguage`; OHIF ships an `es` translation). To change wording, edit those two files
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
