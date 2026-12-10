import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The revision lives in module state: every test starts from a fresh module.
const loadAppIcon = async () => {
    vi.resetModules();
    return import('../appIcon');
};

const addLink = (rel: string, href: string) => {
    const link = document.createElement('link');
    link.rel = rel;
    link.setAttribute('href', href);
    document.head.appendChild(link);
    return link;
};

describe('appIcon', () => {
    beforeEach(() => {
        document.head.innerHTML = '';
    });

    afterEach(() => {
        document.head.innerHTML = '';
    });

    it('serves the logo from the URL the backend can replace', async () => {
        const { APP_LOGO_URL } = await loadAppIcon();
        expect(APP_LOGO_URL).toBe('/favicon.svg?v=4');
    });

    it('keeps icon URLs as they are until an icon changes', async () => {
        const { APP_LOGO_URL, useAppIconUrl } = await loadAppIcon();
        const { result } = renderHook(() => useAppIconUrl(APP_LOGO_URL));
        expect(result.current).toBe('/favicon.svg?v=4');
    });

    it('gives every icon on the page a new URL when an icon changes', async () => {
        const { APP_LOGO_URL, refreshAppIcons, useAppIconUrl } = await loadAppIcon();
        const ico = addLink('icon', '/favicon.ico?v=4');
        const png = addLink('icon', '/favicon-32.png');
        const touch = addLink('apple-touch-icon', '/apple-touch-icon.png');
        const manifest = addLink('manifest', '/site.webmanifest');
        const logo = renderHook(() => useAppIconUrl(APP_LOGO_URL));
        const preview = renderHook(() => useAppIconUrl('/icon-192.png'));

        act(() => {
            refreshAppIcons();
        });

        expect(logo.result.current).toBe('/favicon.svg?v=4&r=1');
        expect(preview.result.current).toBe('/icon-192.png?r=1');
        expect(ico.getAttribute('href')).toBe('/favicon.ico?v=4&r=1');
        expect(png.getAttribute('href')).toBe('/favicon-32.png?r=1');
        expect(touch.getAttribute('href')).toBe('/apple-touch-icon.png?r=1');
        expect(manifest.getAttribute('href')).toBe('/site.webmanifest');

        act(() => {
            refreshAppIcons();
        });

        expect(logo.result.current).toBe('/favicon.svg?v=4&r=2');
        expect(ico.getAttribute('href')).toBe('/favicon.ico?v=4&r=2');
    });
});
