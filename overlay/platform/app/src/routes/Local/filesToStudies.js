import FileLoaderService from './fileLoaderService';
import { DicomMetadataStore } from '@ohif/core';

// DICOMWebViewer change: the stock version starts every file at once
// (Promise.all over all files), so thousands of file buffers are alive at the
// same time. Process a few at a time instead; each buffer is released as soon
// as its header has been parsed.
const CONCURRENCY = 6;

const processFile = async file => {
  try {
    const fileLoaderService = new FileLoaderService(file);
    const imageId = fileLoaderService.addFile(file);
    const image = await fileLoaderService.loadFile(file, imageId);
    const dicomJSONDataset = await fileLoaderService.getDataset(image, imageId);

    DicomMetadataStore.addInstance(dicomJSONDataset);
  } catch (error) {
    console.log(error.name, ':Error when trying to load and process local files:', error.message);
  }
};

export default async function filesToStudies(files) {
  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      await processFile(files[next++]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker));

  return DicomMetadataStore.getStudyInstanceUIDs();
}
