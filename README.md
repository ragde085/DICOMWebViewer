# DICOMWebViewer

**English** · [Español](README.es.md)

A free viewer that opens medical imaging studies (MRI, CT, X-ray…) in any web browser. Drop the **folder** or
the **.zip** you received on a disc or by download onto the page and read it, on Windows, Mac, Linux, iPad or
Android. No install, no account, no `autorun.exe`.

**Open the viewer: https://ohifviewer.garyvm.dev**

## Quick start

1. Open the link above.
2. Drag the `DICOM` folder from your disc (or the `.zip` you were sent) onto the page, or press **Load folder** /
   **Load zip/files**.
3. Scroll through the images with the mouse wheel. Use the toolbar for brightness, zoom and measurements.

The page has its own help and FAQ in Spanish and English: `/help/`. Full guides:
[User guide](docs/USER-GUIDE.md) · [Guía de usuario](docs/GUIA-USUARIO.md).

## Privacy

Everything runs in your browser. Your files are read locally and **never uploaded**: the app has no upload code,
and the page's security policy (`connect-src 'self'`) blocks background network connections (fetch, XHR,
WebSocket) to other sites. Links you click, such as help or donate, do open other pages. Cloudflare only serves
the app and rate-limits abusive traffic.

## Not a medical device

For review and convenience only. It is not cleared for diagnosis. Diagnostic reads should use the original DICOM
files in certified software.

## Support the project

It is free and ad-free. If it helps you, you can [donate with PayPal](https://www.paypal.com/qrcodes/p2pqrc/P789U8EKNCYX6); it is entirely optional. The viewer
also shows a Donate button on its first page and on the help page.

## Good to know

- Built on [OHIF Viewer](https://github.com/OHIF/Viewers) (MIT): scrolling, windowing, zoom, measurements, MPR,
  and compressed DICOM (JPEG, JPEG-LS, JPEG 2000, RLE).
- Large studies live in browser memory. A 700 MB study works on a desktop; very large zips (1 GB+) can fail on
  phones. Dropping the unzipped folder uses less memory than the zip.
- Folder selection is not offered by iOS Safari; use a zip there.

## For developers

See [docs/DEVELOPING.md](docs/DEVELOPING.md): how the build works, how it is deployed on Cloudflare, and how to
change the Spanish/English text. Report problems or ideas in the
[issue tracker](https://github.com/ragde085/DICOMWebViewer/issues).

**Never commit patient data.** `.gitignore` excludes DICOM folders, `.dcm`, `DICOMDIR` and zips; check
`git status` before every push.
