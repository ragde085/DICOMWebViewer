# DICOMWebViewer

[English](README.md) · **Español**

Visor gratuito que abre estudios de imagen médica (resonancia magnética, tomografía, rayos X…) en cualquier
navegador. Arrastre a la página la **carpeta** o el **.zip** que recibió en un disco o por descarga y véalo en
Windows, Mac, Linux, iPad o Android. Sin instalar nada, sin cuenta y sin `autorun.exe`.

**Abrir el visor: https://ohifviewer.garyvm.dev**

## Inicio rápido

1. Abra el enlace de arriba.
2. Arrastre a la página la carpeta `DICOM` de su disco (o el `.zip` que le enviaron), o pulse **Cargar carpeta** /
   **Cargar zip/archivos**.
3. Recorra las imágenes con la rueda del ratón. Use la barra de herramientas para brillo, zoom y mediciones.

La página tiene su propia ayuda y preguntas frecuentes en español e inglés: `/help/`. Guías completas:
[Guía de usuario](docs/GUIA-USUARIO.md) · [User guide](docs/USER-GUIDE.md).

## Privacidad

Todo se ejecuta en su navegador. Sus archivos se leen localmente y **nunca se suben**: la aplicación no tiene
código para subir archivos y la política de seguridad de la página (`connect-src 'self'`) bloquea las conexiones
de red en segundo plano (fetch, XHR, WebSocket) hacia otros sitios. Los enlaces que usted pulsa, como ayuda o
donar, sí abren otras páginas. Cloudflare solo entrega la aplicación y limita el tráfico abusivo.

## No es un dispositivo médico

Solo para consulta y comodidad. No está autorizado para diagnóstico. La lectura diagnóstica debe hacerse con los
archivos DICOM originales en software certificado.

## Apoyar el proyecto

Es gratuito y sin publicidad. Si le resulta útil, puede [donar con PayPal](https://www.paypal.com/qrcodes/p2pqrc/P789U8EKNCYX6); es totalmente opcional. El
visor también muestra un botón de donación en la primera página y en la página de ayuda.

## Conviene saber

- Está basado en [OHIF Viewer](https://github.com/OHIF/Viewers) (MIT): recorrer cortes, brillo y contraste, zoom,
  mediciones, MPR y DICOM comprimido (JPEG, JPEG-LS, JPEG 2000, RLE).
- Los estudios grandes se cargan en la memoria del navegador. Uno de 700 MB funciona en una computadora; los zips
  muy grandes (1 GB o más) pueden fallar en celulares. Arrastrar la carpeta descomprimida usa menos memoria que el zip.
- iOS Safari no permite elegir carpetas; allí use un zip.

## Para desarrolladores

Consulte [docs/DEVELOPING.md](docs/DEVELOPING.md) (en inglés): cómo funciona la compilación, cómo se despliega en
Cloudflare y cómo cambiar los textos en español e inglés. Reporte problemas o ideas en el
[seguimiento de incidencias](https://github.com/ragde085/DICOMWebViewer/issues).

**Nunca suba datos de pacientes.** `.gitignore` excluye carpetas DICOM, `.dcm`, `DICOMDIR` y zips; revise
`git status` antes de cada push.
