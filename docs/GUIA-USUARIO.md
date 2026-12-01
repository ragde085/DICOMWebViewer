# Guía de usuario

*[English version](USER-GUIDE.md)*

DICOMWebViewer permite ver un estudio de imagen médica (resonancia magnética, tomografía, rayos X…) en el
navegador, sin instalar nada. Funciona en Windows, Mac, Linux, iPad y celulares Android.

> **Su estudio no sale de su equipo.** El navegador lee los archivos directamente de su computadora. No se
> suben a internet ni a ningún servidor.
>
> **Solo para consulta.** No es un dispositivo médico y no sustituye el estudio original ni la interpretación
> del médico radiólogo. No tome decisiones de diagnóstico o tratamiento con base únicamente en este visor.

## 1. Abrir su estudio

Abra el visor: **https://ohifviewer.garyvm.dev**

### Si tiene un disco (CD/DVD)

1. Inserte el disco y ábralo desde el explorador de archivos. **No** ejecute `autorun.exe` ni `syngo_fV.exe`:
   solo funcionan en Windows y no hacen falta.
2. Verá una carpeta llamada `DICOM` y un archivo llamado `DICOMDIR`.
3. Arrastre la carpeta `DICOM` (o el disco completo) a la zona punteada de la página, o pulse **Cargar carpeta**.
4. Espere a que cargue. Se abrirá el visor con las imágenes.

¿Su computadora no tiene lector de discos? Pida al hospital o centro de imagen el estudio en un archivo ZIP o
con un enlace de descarga.

### Si recibió un archivo .zip

No necesita descomprimirlo. Arrastre el `.zip` a la página, o pulse **Cargar zip/archivos**.

### En celular o tableta

Los celulares y tabletas no permiten elegir carpetas completas. Use un `.zip` y el botón **Cargar zip/archivos**.
Para estudios grandes (cientos de MB) use una computadora.

## 2. Usar el visor

- **Series (panel izquierdo):** los conjuntos de imágenes del estudio, por ejemplo cortes axiales o coronales,
  con o sin contraste. Haga doble clic o arrastre una serie al área de imagen.
- **Recorrer los cortes:** rueda del ratón sobre la imagen, o deslice el dedo hacia arriba y abajo en pantalla táctil.
- **Brillo y contraste, zoom, mover:** use los iconos de la barra superior y arrastre sobre la imagen.
- **Medir:** la barra incluye herramientas de medición, por ejemplo longitud. Las mediciones son aproximadas.
- **Varias ventanas:** el botón de diseño (layout) muestra varias series a la vez, por ejemplo para comparar.
- **Idioma:** cambie entre español e inglés con **ES | EN** en la primera página. La página de ayuda tiene el
  mismo selector.

## 3. Compartir el estudio con su médico

1. Genere un ZIP con la carpeta `DICOM` y el archivo `DICOMDIR` (clic derecho → Comprimir / Enviar a carpeta
   comprimida).
2. Envíelo por un medio seguro: el portal de su hospital, una unidad compartida privada o el que use su médico.
3. Su médico abre el enlace del visor en cualquier navegador y arrastra el ZIP. No necesita Windows.

El estudio contiene datos personales y de salud. No lo publique en redes sociales ni lo envíe por canales abiertos.

## Preguntas frecuentes

**¿Se sube mi estudio a internet?**
No. El servicio solo entrega el visor (una página web). El navegador de su computadora lee y procesa sus
archivos, y la página no tiene código para subir archivos; su política de seguridad también bloquea las conexiones en segundo plano hacia otros sitios.

**¿Necesito instalar algo o crear una cuenta?**
No. Basta con Chrome, Edge, Firefox o Safari actualizados.

**Mi Mac/Linux no abre autorun.exe.**
No lo necesita. Es el visor del fabricante y solo funciona en Windows. Cargue la carpeta `DICOM` en la página.

**Me aparece “Sin memoria” (Out of memory) o la pestaña se pone en blanco.**
Cierre otras pestañas y recargue. Si cargó un ZIP, descomprímalo y arrastre la carpeta (usa menos memoria).
Use una computadora con Chrome o Edge de 64 bits. Los estudios de más de 1 GB pueden necesitar más RAM.

**Dice “No se encontraron archivos DICOM”.**
Verifique que arrastró la carpeta `DICOM` (o el disco completo). Si es un ZIP, compruebe que no tenga contraseña
ni esté dañado. Si contiene otro ZIP, descomprima el primero.

**Carga, pero faltan series o hay imágenes muy oscuras.**
Algunas series son especiales: localizadores (imágenes de referencia), proyecciones MIP, reportes de protocolo.
Ajuste el brillo y el contraste desde la barra. Si falta una serie completa, avise a quien le entregó el estudio.

**¿Puedo usarlo para diagnóstico?**
No. El diagnóstico lo hace el médico especialista con el estudio original y software certificado.

**¿Funciona sin internet?**
Necesita internet para abrir la página. Sus estudios se leen localmente, pero la página no está pensada para
uso sin conexión.

**¿Se guarda algo? ¿Puedo guardar mis mediciones?**
El visor no guarda su estudio. Para conservar una imagen o medición, tome una captura de pantalla. Lo que marcó
se pierde al cerrar la pestaña.

**¿Cuánto cuesta?**
Nada. Es gratuito y de código abierto, basado en [OHIF Viewer](https://github.com/OHIF/Viewers) (licencia MIT).
Reporte problemas en <https://github.com/ragde085/DICOMWebViewer/issues>.

## Apoyar el proyecto

DICOMWebViewer es gratuito y sin publicidad. Si le resulta útil, puede [donar con PayPal](https://www.paypal.com/qrcodes/p2pqrc/P789U8EKNCYX6). Es opcional y su
estudio nunca se envía a ningún lado cuando lo hace.

## Glosario

- **DICOM**: formato estándar de las imágenes médicas. Cada imagen o corte es un archivo, a veces sin extensión.
- **DICOMDIR**: archivo índice del disco, con la lista de estudios y series.
- **Serie**: grupo de cortes tomados con la misma secuencia o plano, por ejemplo “T2 axial”.
- **Corte**: una sola imagen de la serie.
- **MPR**: cortes reconstruidos en otros planos a partir de los originales.
- **MIP**: proyección de máxima intensidad, una imagen de resumen (por ejemplo, de vasos o vías biliares).
