import { useSyncExternalStore } from 'react';

/**
 * The logo in the header and on the login page. A URL rather than a bundled
 * import, so that the app icon uploaded in Settings, which the backend serves
 * in place of this file, shows here too. The ?v= matches favicon.ico's in
 * index.html: earlier nginx.conf versions let browsers keep /favicon.svg, then
 * the old TV-set logo, for a year.
 */
export const APP_LOGO_URL = '/favicon.svg?v=3';

// Raised when the app icon is uploaded or removed, so that this page fetches
// its icons again: their URLs stay the same. Other tabs and other people get
// the new icon on their next page load.
let revision = 0;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

const getRevision = () => revision;

const withRevision = (url: string, currentRevision: number): string => {
    if (currentRevision === 0) {
        return url;
    }
    const [pathname, query = ''] = url.split('?');
    const params = new URLSearchParams(query);
    params.set('r', String(currentRevision));
    return `${pathname}?${params.toString()}`;
};

/** An icon URL that changes whenever refreshAppIcons() is called. */
export const useAppIconUrl = (url: string): string =>
    withRevision(url, useSyncExternalStore(subscribe, getRevision));

/** Shows a newly uploaded or removed app icon everywhere on this page. */
export const refreshAppIcons = (): void => {
    revision += 1;
    document
        .querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]')
        .forEach((link) => {
            const href = link.getAttribute('href');
            if (href) {
                link.setAttribute('href', withRevision(href, revision));
            }
        });
    listeners.forEach((listener) => listener());
};
