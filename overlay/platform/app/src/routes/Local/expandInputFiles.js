import { Unzip, AsyncUnzipInflate, UnzipPassThrough } from 'fflate';

/**
 * DICOMWebViewer addition: accept .zip archives (and whole folders) in the
 * local-file loader. Everything happens in the browser; nothing is uploaded.
 *
 * Archives are streamed: the zip is read in 4 MiB slices and each entry is
 * inflated and turned into a File on its own, so the whole archive is never
 * held in memory twice. Entries that are not DICOM (viewers, DLLs, readmes) are
 * dropped as soon as their first bytes show there is no "DICM" marker.
 */

const CHUNK = 4 * 1024 * 1024;

const isZip = file =>
  /\.zip$/i.test(file.name) ||
  file.type === 'application/zip' ||
  file.type === 'application/x-zip-compressed';

const isDicomMagic = b => b[128] === 0x44 && b[129] === 0x49 && b[130] === 0x43 && b[131] === 0x4d;

// DICOM Part 10 files carry the 4 bytes "DICM" at offset 128.
async function hasDicomMagic(file) {
  if (file.size < 132) {
    return false;
  }
  const head = new Uint8Array(await file.slice(128, 132).arrayBuffer());
  return head[0] === 0x44 && head[1] === 0x49 && head[2] === 0x43 && head[3] === 0x4d;
}

const skipEntry = name =>
  name.endsWith('/') ||
  name.startsWith('__MACOSX/') ||
  /(^|\/)\._/.test(name) ||
  /\.zip$/i.test(name);

function unzipToFiles(zipFile) {
  return new Promise((resolve, reject) => {
    const out = [];
    let started = 0;
    let finished = 0;
    let allPushed = false;
    let failed = false;

    const maybeDone = () => {
      if (!failed && allPushed && finished === started) {
        resolve(out);
      }
    };
    const fail = err => {
      if (!failed) {
        failed = true;
        reject(err);
      }
    };

    const uz = new Unzip();
    uz.register(AsyncUnzipInflate);
    uz.register(UnzipPassThrough);

    uz.onfile = entry => {
      if (skipEntry(entry.name)) {
        return; // never started: fflate skips its data
      }
      started++;
      let chunks = [];
      let size = 0;
      let checked = false;
      let dropped = false;
      let head = null;

      const finish = () => {
        finished++;
        maybeDone();
      };

      entry.ondata = (err, chunk, final) => {
        if (err) {
          return fail(err);
        }
        if (dropped) {
          return;
        }
        chunks.push(chunk);
        size += chunk.length;
        if (!checked && size >= 132) {
          checked = true;
          head = new Uint8Array(size);
          let o = 0;
          for (const c of chunks) {
            head.set(c, o);
            o += c.length;
          }
          if (!isDicomMagic(head)) {
            dropped = true;
            chunks = null;
            try {
              entry.terminate();
            } catch (e) {
              /* already finished */
            }
            return finish();
          }
          head = null;
        }
        if (final) {
          if (checked) {
            out.push(new File(chunks, entry.name.split('/').pop() || entry.name));
          }
          chunks = null;
          finish();
        }
      };
      entry.start();
    };

    (async () => {
      try {
        for (let o = 0; o < zipFile.size; o += CHUNK) {
          const buf = new Uint8Array(await zipFile.slice(o, o + CHUNK).arrayBuffer());
          uz.push(buf, o + CHUNK >= zipFile.size);
          if (failed) {
            return;
          }
        }
        if (zipFile.size === 0) {
          uz.push(new Uint8Array(0), true);
        }
        allPushed = true;
        maybeDone();
      } catch (e) {
        fail(e);
      }
    })();
  });
}

/**
 * @param {File[]} files dropped or picked files (folders arrive already flattened)
 * @returns {Promise<{files: File[], errors: string[]}>}
 */
export default async function expandInputFiles(files) {
  const candidates = [];
  const dicomFromZips = [];
  const errors = [];

  for (const file of files) {
    if (!isZip(file)) {
      candidates.push(file);
      continue;
    }
    try {
      dicomFromZips.push(...(await unzipToFiles(file)));
    } catch (e) {
      errors.push(`${file.name}: ${e.message || e}`);
    }
  }

  const kept = [...dicomFromZips];
  for (const file of candidates) {
    if (await hasDicomMagic(file)) {
      kept.push(file);
    }
  }
  // Old DICOM files can lack the "DICM" preamble; if nothing has it, let the
  // loader try everything rather than reporting an empty study.
  if (kept.length === 0 && candidates.length) {
    return { files: candidates, errors };
  }
  return { files: kept, errors };
}
