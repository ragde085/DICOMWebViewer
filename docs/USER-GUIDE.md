# User guide

*[Versión en español](GUIA-USUARIO.md)*

DICOMWebViewer lets you look at a medical imaging study (MRI, CT, X-ray…) in a web browser, without
installing anything. It works on Windows, Mac, Linux, iPad and Android.

> **Your study never leaves your device.** Your browser reads the files directly from your computer. Nothing
> is uploaded to the internet or to any server.
>
> **For review only.** This is not a medical device and does not replace the original study or a
> radiologist's report. Do not make diagnostic or treatment decisions based only on this viewer.

## 1. Open your study

Open the viewer: **https://ohifviewer.garyvm.dev**

### You have a disc (CD/DVD)

1. Insert the disc and open it in your file manager. Do **not** run `autorun.exe` or `syngo_fV.exe`; they only
   work on Windows and you do not need them.
2. You will see a folder called `DICOM` and a file called `DICOMDIR`.
3. Drag the `DICOM` folder (or the whole disc) onto the dotted area of the page, or press **Load folder**.
4. Wait for it to load. The viewer opens with the images.

No disc drive? Ask the hospital or imaging center for the study as a ZIP file or a download link.

### You received a .zip file

You do not need to unzip it. Drag the `.zip` onto the page, or press **Load zip/files**.

### On a phone or tablet

Phones and tablets cannot pick whole folders. Use a `.zip` and the **Load zip/files** button. For big studies
(hundreds of MB) use a computer.

## 2. Use the viewer

- **Series (left panel):** the image sets of the study, for example axial or coronal slices, with or without
  contrast. Double-click or drag a series into the image area.
- **Scroll through slices:** mouse wheel over the image, or swipe up and down on a touch screen.
- **Brightness and contrast, zoom, pan:** use the icons in the top toolbar, then drag over the image.
- **Measure:** the toolbar has measurement tools, for example length. Measurements are approximate.
- **Several windows:** the layout button shows several series at once, for example to compare.
- **Language:** switch between Spanish and English with **ES | EN** on the first page. The help page has the
  same switch.

## 3. Share the study with your doctor

1. Make a ZIP of the `DICOM` folder and the `DICOMDIR` file (right-click → Compress / Send to compressed folder).
2. Send it through a secure channel: your hospital's portal, a private shared drive, or whatever your doctor
   uses.
3. Your doctor opens the viewer link in any browser and drags in the ZIP. No Windows needed.

The study contains personal and health data. Do not post it on social media or send it over open channels.

## FAQ

**Is my study uploaded to the internet?**
No. The service only delivers the viewer (a web page). The browser on your computer reads and processes your
files, and the page has no upload code; its security policy also blocks background connections to other sites.

**Do I need to install something or create an account?**
No. An up-to-date Chrome, Edge, Firefox or Safari is enough.

**My Mac/Linux cannot open autorun.exe.**
You do not need it. It is the manufacturer's Windows-only viewer. Load the `DICOM` folder on the web page.

**I get “Out of memory” or the tab goes blank.**
Close other tabs and reload. If you loaded a ZIP, unzip it and drag the folder instead (it uses less memory).
Use a computer with 64-bit Chrome or Edge. Studies over 1 GB may need more RAM.

**It says “No DICOM files were found”.**
Make sure you dragged the `DICOM` folder (or the whole disc). If it is a ZIP, check it has no password and is
not damaged. If it contains another ZIP, unzip the outer one first.

**It loads, but some series are missing or very dark.**
Some series are special: localizers (reference images), MIP projections, protocol reports. Adjust brightness
and contrast from the toolbar. If a whole series is missing, tell whoever gave you the study.

**Can I use it for diagnosis?**
No. Diagnosis is made by the specialist with the original study and certified software.

**Does it work offline?**
You need internet to open the page. Your studies are then read locally, but the page is not built for offline use.

**Is anything stored? Can I save my measurements?**
The viewer does not store your study. To keep an image or measurement, take a screenshot. What you marked is
lost when you close the tab.

**Does it cost anything?**
No. It is free and open source, built on [OHIF Viewer](https://github.com/OHIF/Viewers) (MIT license).
Report problems at <https://github.com/ragde085/DICOMWebViewer/issues>.

## Support the project

DICOMWebViewer is free and ad-free. If it helps you, you can [donate with PayPal](https://www.paypal.com/qrcodes/p2pqrc/P789U8EKNCYX6). It is optional, and your
study is never sent anywhere when you do.

## Glossary

- **DICOM**: the standard format of medical images. Each image or slice is a file, sometimes with no extension.
- **DICOMDIR**: the disc's index file, listing studies and series.
- **Series**: a group of slices taken with the same sequence or plane, for example “axial T2”.
- **Slice**: one image of a series.
- **MPR**: slices reconstructed in other planes from the originals.
- **MIP**: maximum intensity projection, a summary image (for example of vessels or bile ducts).
