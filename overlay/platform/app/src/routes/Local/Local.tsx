import React, { useEffect, useRef } from 'react';
import classnames from 'classnames';
import { useNavigate } from 'react-router-dom';
import { DicomMetadataStore, MODULE_TYPES, useSystem } from '@ohif/core';

import Dropzone from 'react-dropzone';
import filesToStudies from './filesToStudies';
import expandInputFiles from './expandInputFiles';

import i18n from '@ohif/i18n';

import { extensionManager } from '../../App';

import { Button, Icons } from '@ohif/ui-next';

// DICOMWebViewer: loader page in Spanish (Mexico) and English. The language is
// shared with /help/ through localStorage ("lang"); default follows the browser.
type Lang = 'es' | 'en';
const TEXT = {
  es: {
    drop1: 'Arrastre aquí la carpeta DICOM o un archivo .zip',
    drop2: 'para verlo en su navegador.',
    privacy1: 'Su estudio no sale de este equipo: lo lee su navegador',
    privacy2: 'y nunca se sube a ningún servidor.',
    notDiagnostic: 'Solo para consulta; no es para diagnóstico.',
    loadZip: 'Cargar zip/archivos',
    loadFolder: 'Cargar carpeta',
    help: 'Ayuda y preguntas frecuentes',
    partialTitle: 'Estudio posiblemente incompleto',
    partial: n =>
      `No se pudieron leer ${n} archivo(s), por lo que pueden faltar imágenes. No decida un diagnóstico o tratamiento con este visor; use el estudio original.`,
    donate: 'Apoyar este proyecto con PayPal',
    donateNote: 'Gratis y sin publicidad. Donar es opcional; su estudio nunca se envía.',
    none: 'No se encontraron archivos DICOM en lo que seleccionó.',
    zip: 'No se pudo leer el archivo zip: ',
    unreadable: 'No se pudieron leer los archivos como imágenes DICOM.',
  },
  en: {
    drop1: 'Drag and drop a DICOM folder or .zip here',
    drop2: 'to view it in your browser.',
    privacy1: 'Your study stays on this device: it is read by your browser',
    privacy2: 'and is never uploaded to any server.',
    notDiagnostic: 'For review only, not for diagnostic use.',
    loadZip: 'Load zip/files',
    loadFolder: 'Load folder',
    help: 'Help and FAQ',
    partialTitle: 'Study may be incomplete',
    partial: n =>
      `${n} file(s) could not be read, so images may be missing. Do not base a diagnosis or treatment on this viewer; use the original study.`,
    donate: 'Support this project with PayPal',
    donateNote: 'Free and ad-free. Donating is optional; your study is never sent.',
    none: 'No DICOM files were found in what you selected.',
    zip: 'Could not read the zip file: ',
    unreadable: 'The files could not be read as DICOM images.',
  },
};

const initialLang = (): Lang => {
  try {
    const saved = window.localStorage.getItem('lang');
    if (saved === 'es' || saved === 'en') {
      return saved;
    }
  } catch (e) {
    /* storage blocked: fall through */
  }
  return (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
};

// Phones and tablets cannot pick whole folders (iOS Safari and Android Chrome
// ignore directory selection), so only offer the zip/files button there.
const isTouchDevice = (): boolean => {
  const ua = navigator.userAgent || '';
  return (
    /Android|iPhone|iPad|iPod/i.test(ua) ||
    (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform || '')) // iPadOS reports as Mac
  );
};

// Donate link comes from the app config (config/local-only.js -> donateUrl). Only
// https links are used; an empty value hides the button.
const getDonateUrl = (): string => {
  const url = (window as any).config?.donateUrl;
  return typeof url === 'string' && url.startsWith('https://') ? url : '';
};

const getLoadButton = (onDrop, text, isDir) => {
  return (
    <Dropzone
      onDrop={onDrop}
      noDrag
    >
      {({ getRootProps, getInputProps }) => (
        <div
          {...getRootProps()}
          className="w-full sm:w-auto"
        >
          <Button
            variant="default"
            className="h-11 w-full sm:h-9 sm:w-44"
            disabled={false}
            onClick={() => {}}
          >
            {text}
            {isDir ? (
              <input
                {...getInputProps()}
                webkitdirectory="true"
                mozdirectory="true"
                style={{ display: 'none' }}
              />
            ) : (
              <input
                {...getInputProps()}
                style={{ display: 'none' }}
              />
            )}
          </Button>
        </div>
      )}
    </Dropzone>
  );
};

type LocalProps = {
  modePath: string;
};

function Local({ modePath }: LocalProps) {
  const { servicesManager } = useSystem();
  const { customizationService, uiNotificationService } = servicesManager.services;
  const navigate = useNavigate();
  const dropzoneRef = useRef();
  const [dropInitiated, setDropInitiated] = React.useState(false);
  const [message, setMessage] = React.useState<{ key: string; detail?: string } | null>(null);
  const [lang, setLangState] = React.useState<Lang>(initialLang);
  const t = TEXT[lang];
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem('lang', l);
    } catch (e) {
      /* storage blocked: language just is not remembered */
    }
    // OHIF's own UI language (it ships an `es` translation) follows the same choice.
    // changeLanguage also updates the localStorage/cookie cache OHIF reads at startup.
    i18n.changeLanguage(l === 'es' ? 'es' : 'en-US');
  };

  const LoadingIndicatorProgress = customizationService.getCustomization(
    'ui.loadingIndicatorProgress'
  );

  // Initializing the dicom local dataSource
  const dataSourceModules = extensionManager.modules[MODULE_TYPES.DATA_SOURCE];
  const localDataSources = dataSourceModules.reduce((acc, curr) => {
    const mods = [];
    curr.module.forEach(mod => {
      if (mod.type === 'localApi') {
        mods.push(mod);
      }
    });
    return acc.concat(mods);
  }, []);

  const firstLocalDataSource = localDataSources[0];
  const dataSource = firstLocalDataSource.createDataSource({});

  const microscopyExtensionLoaded = extensionManager.registeredExtensionIds.includes(
    '@ohif/extension-dicom-microscopy'
  );

  const onDrop = async acceptedFiles => {
    setMessage(null);
    setDropInitiated(true);

    // Unpack .zip archives and drop non-DICOM files (viewers, DLLs, readmes...)
    const { files, errors } = await expandInputFiles(acceptedFiles);
    if (files.length === 0) {
      setDropInitiated(false);
      setMessage(errors.length ? { key: 'zip', detail: errors[0] } : { key: 'none' });
      return;
    }

    const { studyUIDs: studies, failed } = await filesToStudies(files, dataSource);
    if (!studies.length) {
      setDropInitiated(false);
      setMessage({ key: 'unreadable' });
      return;
    }
    if (failed > 0) {
      // the notification outlives the route change into the viewer
      uiNotificationService?.show({
        title: t.partialTitle,
        message: t.partial(failed),
        type: 'warning',
        duration: 30000,
      });
    }

    const query = new URLSearchParams();

    if (microscopyExtensionLoaded) {
      // TODO: for microscopy, we are forcing microscopy mode, which is not ideal.
      //     we should make the local drag and drop navigate to the worklist and
      //     there user can select microscopy mode
      const smStudies = studies.filter(id => {
        const study = DicomMetadataStore.getStudy(id);
        return (
          study.series.findIndex(s => s.Modality === 'SM' || s.instances[0].Modality === 'SM') >= 0
        );
      });

      if (smStudies.length > 0) {
        smStudies.forEach(id => query.append('StudyInstanceUIDs', id));

        modePath = 'microscopy';
      }
    }

    // Todo: navigate to work list and let user select a mode
    studies.forEach(id => query.append('StudyInstanceUIDs', id));
    query.append('datasources', 'dicomlocal');

    navigate(`/${modePath}?${decodeURIComponent(query.toString())}`);
  };

  // The in-memory study store survives route changes inside the single-page app. If the
  // user comes back to this page (browser Back) after viewing a study, reload so no
  // previous patient's data stays in memory or gets opened together with the next study.
  useEffect(() => {
    if (DicomMetadataStore.getStudyInstanceUIDs().length > 0) {
      window.location.reload();
      return;
    }
    // keep OHIF's own language in step with the language chosen on this page
    const want = lang === 'es' ? 'es' : 'en-US';
    if (!(i18n.language || '').toLowerCase().startsWith(want.slice(0, 2))) {
      i18n.changeLanguage(want);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Set body style
  useEffect(() => {
    document.body.classList.add('bg-background');
    return () => {
      document.body.classList.remove('bg-background');
    };
  }, []);

  return (
    <Dropzone
      ref={dropzoneRef}
      onDrop={acceptedFiles => {
        onDrop(acceptedFiles);
      }}
      noClick
    >
      {({ getRootProps }) => (
        <div
          {...getRootProps()}
          style={{ width: '100%', height: '100%' }}
        >
          <div className="flex min-h-screen w-screen items-center justify-center py-4">
            <div className="bg-muted border-primary/60 mx-4 w-full max-w-xl space-y-2 rounded-xl border border-dashed px-5 py-8 drop-shadow-md sm:px-12 sm:py-12">
              <div className="flex items-center justify-center">
                <Icons.OHIFLogoColorDarkBackground className="h-14 sm:h-18" />
              </div>
              <div className="space-y-2 py-6 text-center">
                {dropInitiated ? (
                  <div className="flex flex-col items-center justify-center pt-12">
                    <LoadingIndicatorProgress className={'h-full w-full bg-background'} />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-primary pt-0 text-lg sm:text-xl">
                      {t.drop1} <br className="hidden sm:inline" />
                      {t.drop2}
                    </p>
                    <p className="text-muted-foreground text-base">
                      {t.privacy1} <br className="hidden sm:inline" />
                      {t.privacy2}
                    </p>
                    <p className="text-muted-foreground text-sm">{t.notDiagnostic}</p>
                    {message && (
                      <p className="text-destructive text-base">
                        {t[message.key]}
                        {message.detail || ''}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-col items-stretch justify-center gap-3 pt-4 sm:flex-row sm:items-center sm:gap-2">
                {getLoadButton(onDrop, t.loadZip, false)}
                {!isTouchDevice() && getLoadButton(onDrop, t.loadFolder, true)}
              </div>
              <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-4 text-sm">
                <a
                  href="/help/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  {t.help}
                </a>
                <span>
                  <button
                    type="button"
                    onClick={() => setLang('es')}
                    className={lang === 'es' ? 'text-primary font-semibold' : 'underline'}
                  >
                    ES
                  </button>
                  {' | '}
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={lang === 'en' ? 'text-primary font-semibold' : 'underline'}
                  >
                    EN
                  </button>
                </span>
              </div>
              {getDonateUrl() && (
                <div className="flex flex-col items-center gap-1 pt-4">
                  <a
                    href={getDonateUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center rounded-full bg-[#0070ba] px-5 text-sm font-semibold text-white hover:bg-[#005ea6]"
                  >
                    {t.donate}
                  </a>
                  <span className="text-muted-foreground text-xs">{t.donateNote}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Dropzone>
  );
}

export default Local;
