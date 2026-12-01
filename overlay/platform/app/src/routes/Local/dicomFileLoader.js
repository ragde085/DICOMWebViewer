import dcmjs from 'dcmjs';
import dicomImageLoader from '@cornerstonejs/dicom-image-loader';
import FileLoader from './fileLoader';

const PIXEL_DATA_TAG = '7FE00010';

// DICOMWebViewer change: OHIF's stock loader parses every file completely,
// pixel data included, and keeps all of it in the metadata store. For a 700 MB
// study that is gigabytes of heap and the tab runs out of memory. Pixel data is
// read again, one image at a time, by the image loader when a slice is shown, so
// indexing only needs the header: stop parsing right before (7FE0,0010).
const DICOMFileLoader = new (class extends FileLoader {
  fileType = 'application/dicom';
  loadFile(file, imageId) {
    return dicomImageLoader.wadouri.loadFileRequest(imageId);
  }

  getDataset(image, imageId) {
    const dicomData = dcmjs.data.DicomMessage.readFile(image, {
      untilTag: PIXEL_DATA_TAG,
      includeUntilTagValue: false,
      // No `noCopy`: with it, binary header values (for example Siemens CSA blocks in
      // every MR image) would be views over the whole file buffer and keep the pixel
      // data alive in the metadata store. Copying them lets the buffer be freed.
    });
    // the stop marker leaves an empty PixelData entry behind; remove it
    delete dicomData.dict[PIXEL_DATA_TAG];

    const dataset = dcmjs.data.DicomMetaDictionary.naturalizeDataset(dicomData.dict);

    dataset.url = imageId;

    dataset._meta = dcmjs.data.DicomMetaDictionary.namifyDataset(dicomData.meta);

    dataset.AvailableTransferSyntaxUID =
      dataset.AvailableTransferSyntaxUID || dataset._meta.TransferSyntaxUID?.Value?.[0];

    return dataset;
  }
})();

export default DICOMFileLoader;
