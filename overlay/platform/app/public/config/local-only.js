/** @type {AppTypes.Config} */

// DICOMWebViewer: fully client-side OHIF configuration.
//
// The only data source is `dicomlocal`: studies are read from files the user
// drops into the page and stay in the browser tab. No DICOMweb server, no
// ?url= sources, no ?customization= loading, no dynamic config.
window.config = {
  name: 'config/local-only.js',
  routerBasename: null,
  extensions: [],
  modes: [],
  customizationService: {},

  showStudyList: true,
  // some windows systems have issues with more than 3 web workers
  maxNumberOfWebWorkers: 3,
  showWarningMessageForCrossOrigin: false,
  showCPUFallbackMessage: true,
  showLoadingIndicator: true,
  experimentalStudyBrowserSort: false,
  strictZSpacingForVolumeViewport: true,
  groupEnabledModesFirst: true,
  allowMultiSelectExport: false,
  maxNumRequests: {
    interaction: 100,
    thumbnail: 5,
    prefetch: 25,
  },
  showErrorDetails: 'production',

  // Donate button (loader page and /help/). PayPal link from the owner's QR code.
  // Set it to '' to hide every donate button.
  donateUrl: 'https://www.paypal.com/qrcodes/p2pqrc/P789U8EKNCYX6',

  defaultDataSourceName: 'dicomlocal',
  dataSources: [
    {
      namespace: '@ohif/extension-default.dataSourcesModule.dicomlocal',
      sourceName: 'dicomlocal',
      configuration: {
        friendlyName: 'Local files',
      },
    },
  ],
};
