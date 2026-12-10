export const SNACKBAR_AUTO_HIDE_DURATION = 6000;

/**
 * The logo in the header and on the login page. A URL rather than a bundled
 * import, so that an icon the admin put in the backend's custom-icons folder,
 * which the backend serves in place of this file, shows here too. The ?v=
 * matches favicon.ico's in index.html: earlier nginx.conf versions let
 * browsers keep /favicon.svg, then the old TV-set logo, for a year.
 */
export const APP_LOGO_URL = '/favicon.svg?v=3';

/** Playback rates offered by the speed menu and stepped through by < and >. */
export const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
