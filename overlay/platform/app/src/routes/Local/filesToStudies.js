import FileLoaderService from './fileLoaderService';
import { DicomMetadataStore } from '@ohif/core';

// DICOMWebViewer changes versus stock OHIF:
//  - files are processed a few at a time (stock starts every file at once, so
//    thousands of buffers are alive together);
//  - only the studies that THIS batch added are returned (stock returns every study
//    ever added to the in-memory store, which mixes patients when a second study
//    is loaded in the same tab);
//  - files that cannot be read are counted so the UI can warn the user instead of
//    silently opening an incomplete study;
//  - the DICOMDIR index file and other non-image objects without study/series UIDs
//    are skipped rather than registered as instances.
const CONCURRENCY = 6;
const DICOMDIR_SOP_CLASS = '1.2.840.10008.1.3.10';

const processFile = async file => {
  try {
    const fileLoaderService = new FileLoaderService(file);
    const imageId = fileLoaderService.addFile(file);
    const image = await fileLoaderService.loadFile(file, imageId);
    const dataset = await fileLoaderService.getDataset(image, imageId);

    const mediaStorage = dataset?._meta?.MediaStorageSOPClassUID?.Value?.[0];
    if (
      mediaStorage === DICOMDIR_SOP_CLASS ||
      !dataset?.StudyInstanceUID ||
      !dataset?.SeriesInstanceUID
    ) {
      return { status: 'skipped' };
    }

    DicomMetadataStore.addInstance(dataset);
    return { status: 'loaded', studyUID: dataset.StudyInstanceUID };
  } catch (error) {
    console.log(error.name, ':Error when trying to load and process local files:', error.message);
    return { status: 'failed' };
  }
};

/**
 * @returns {Promise<{studyUIDs: string[], loaded: number, failed: number, skipped: number}>}
 */
export default async function filesToStudies(files) {
  const studyUIDs = new Set();
  const counts = { loaded: 0, failed: 0, skipped: 0 };

  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      const result = await processFile(files[next++]);
      counts[result.status]++;
      if (result.studyUID) {
        studyUIDs.add(result.studyUID);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker));

  return { studyUIDs: [...studyUIDs], ...counts };
}
