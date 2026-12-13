/* ============================================================
   Ghar Poshan — configuration
   ------------------------------------------------------------
   After you deploy the Apps Script web app, paste its /exec URL
   into API_URL below. That is the ONLY thing you must change.
   ============================================================ */

window.APP_CONFIG = {

  // 👇 PASTE YOUR APPS SCRIPT WEB APP URL HERE
  API_URL: 'PASTE_YOUR_APPS_SCRIPT_URL_HERE',

  APP_NAME: 'Ghar Poshan',
  VERSION: '0.1.0',          // bump together with CACHE in sw.js on every release

  // Short prefix for this app's browser storage, so two apps on the same
  // GitHub Pages domain never read each other's login or cache.
  STORAGE_PREFIX: 'ghar-poshan',


  // Google Sheet used as the database (for the "Open Sheet" link in More)
  SHEET_URL: ''
};
