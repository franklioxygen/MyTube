import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Video, VideoVariantsResponse } from '../../types';
import { QUALITY_PREFERENCE_STORAGE_KEY } from '../../utils/videoQuality';
import { useVideoQuality } from '../useVideoQuality';

const variantsState = vi.hoisted(() => ({
    query: { data: undefined as unknown, isSuccess: false, isError: false },
    enabled: [] as boolean[],
    refresh: vi.fn(),
}));
const showSnackbar = vi.hoisted(() => vi.fn());

vi.mock('../useVideoVariants', () => ({
    useVideoVariants: (_videoId: string | undefined, enabled: boolean) => {
        variantsState.enabled.push(enabled);
        return { query: variantsState.query, refresh: variantsState.refresh };
    },
}));
vi.mock('../../contexts/SnackbarContext', () => ({
    useSnackbar: () => ({ showSnackbar }),
}));
vi.mock('../../contexts/LanguageContext', () => ({
    useLanguage: () => ({
        t: (key: string, replacements?: Record<string, unknown>) =>
            replacements ? `${key}(${Object.values(replacements).join(',')})` : key,
    }),
}));
vi.mock('../../utils/apiUrl', () => ({ getBackendUrl: () => 'http://backend' }));

const video = { id: 'film', title: 'Film', videoPath: '/videos/film.webm', mediaType: 'video' } as Video;

const variant = (height: number) => ({
    id: `v${height}`,
    kind: 'generated' as const,
    videoCodec: 'h264',
    height,
    width: Math.round((height * 16) / 9),
    fileSize: height,
    container: 'mp4',
    url: `/api/video-variants/film/v${height}`,
});

const list = (heights: number[], extra: Partial<VideoVariantsResponse> = {}): VideoVariantsResponse => ({
    original: { height: 1080, width: 1920, fileSize: 1000, container: 'webm' },
    variants: heights.map(variant),
    ...extra,
});

const settle = (data: VideoVariantsResponse) => {
    variantsState.query = { data, isSuccess: true, isError: false };
};

const renderQuality = (target: Video = video) =>
    renderHook(() =>
        useVideoQuality({
            videoId: target.id,
            video: target,
            originalSrc: '/videos/film.webm',
            originalMediaPath: target.videoPath,
        })
    );

describe('useVideoQuality', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        variantsState.query = { data: undefined, isSuccess: false, isError: false };
        variantsState.enabled = [];
    });

    it('holds the source back for a preference until the list says what exists', () => {
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, '480');
        const { result, rerender } = renderQuality();
        expect(result.current.src).toBeNull();

        settle(list([480]));
        rerender();
        // Relative even with a backend on another origin, so the session cookie goes along.
        expect(result.current.src).toBe('/api/video-variants/film/v480');
        expect(result.current.mediaPath).toBe('/api/video-variants/film/v480');
        expect(result.current.selectedVariantId).toBe('v480');
    });

    it('plays the original at once without a preference', () => {
        const { result } = renderQuality();
        expect(result.current.src).toBe('/videos/film.webm');
        expect(result.current.selectedVariantId).toBeNull();
    });

    it('plays the original when the list cannot be loaded', () => {
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, '480');
        const { result, rerender } = renderQuality();
        variantsState.query = { data: undefined, isSuccess: false, isError: true };
        rerender();
        expect(result.current.src).toBe('/videos/film.webm');
    });

    it('decides once: a variant that appears later does not switch on its own', () => {
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, '480');
        settle(list([]));
        const { result, rerender } = renderQuality();
        expect(result.current.src).toBe('/videos/film.webm');

        settle(list([480]));
        rerender();
        expect(result.current.src).toBe('/videos/film.webm');
    });

    it('remembers what the viewer picks for the next video', () => {
        settle(list([480]));
        const { result } = renderQuality();

        act(() => result.current.select('v480'));
        expect(result.current.selectedVariantId).toBe('v480');
        expect(localStorage.getItem(QUALITY_PREFERENCE_STORAGE_KEY)).toBe('480');

        act(() => result.current.select(null));
        expect(result.current.src).toBe('/videos/film.webm');
        expect(localStorage.getItem(QUALITY_PREFERENCE_STORAGE_KEY)).toBe('original');
    });

    it('offers the next smaller copy, and takes the offer for this video only', () => {
        settle(list([480, 720]));
        const { result } = renderQuality();
        expect(result.current.lowerVariant?.id).toBe('v720');

        act(() => result.current.switchTo('v720'));
        expect(result.current.selectedVariantId).toBe('v720');
        expect(localStorage.getItem(QUALITY_PREFERENCE_STORAGE_KEY)).toBeNull();
        expect(result.current.lowerVariant?.id).toBe('v480');

        act(() => result.current.switchTo('v480'));
        expect(result.current.lowerVariant).toBeNull();
    });

    it('falls back to the original when a variant fails to load', () => {
        settle(list([480]));
        const { result } = renderQuality();
        act(() => result.current.select('v480'));

        act(() => result.current.handleSourceError());
        expect(result.current.src).toBe('/videos/film.webm');
        expect(showSnackbar).toHaveBeenCalledWith('qualityVariantUnavailable(480P)', 'warning');
        expect(variantsState.refresh).toHaveBeenCalled();
    });

    it('says so when an added version cannot be played, and resumes the original', () => {
        settle({ ...list([]), variants: [{ ...variant(720), kind: 'uploaded', videoCodec: 'hevc' }] });
        const { result } = renderQuality();
        act(() => result.current.select('v720'));
        expect(result.current.src).toBe('/api/video-variants/film/v720');

        act(() => result.current.handleSourceError());
        expect(result.current.src).toBe('/videos/film.webm');
        expect(showSnackbar).toHaveBeenCalledWith('qualityAddedUnplayable(720P)', 'warning');
        // jsdom plays nothing, so trying it did not become the preference.
        expect(localStorage.getItem(QUALITY_PREFERENCE_STORAGE_KEY)).toBeNull();
    });

    it('does not take an added version for a finished transcode', () => {
        const added = { ...variant(720), kind: 'uploaded' as const };
        settle({ ...list([], { jobs: [{ height: 720, status: 'running', progress: 50, error: null }] }), variants: [added] });
        const { result, rerender } = renderQuality();
        settle({ ...list([], { jobs: [] }), variants: [added] });
        rerender();
        expect(result.current.readyVariant).toBeNull();
    });

    it('ignores a load error of the original', () => {
        settle(list([480]));
        const { result } = renderQuality();
        act(() => result.current.handleSourceError());
        expect(showSnackbar).not.toHaveBeenCalled();
    });

    it('plays the original when the chosen variant leaves the list', () => {
        settle(list([480]));
        const { result, rerender } = renderQuality();
        act(() => result.current.select('v480'));

        settle(list([]));
        rerender();
        expect(result.current.src).toBe('/videos/film.webm');
        expect(result.current.selectedVariantId).toBeNull();
    });

    it('offers a transcode that finishes while the page is open', () => {
        settle(list([], { jobs: [{ height: 720, status: 'running', progress: 50, error: null }] }));
        const { result, rerender } = renderQuality();
        expect(result.current.readyVariant).toBeNull();

        settle(list([720], { jobs: [] }));
        rerender();
        expect(result.current.readyVariant?.id).toBe('v720');
        expect(result.current.src).toBe('/videos/film.webm');

        act(() => result.current.dismissReady());
        expect(result.current.readyVariant).toBeNull();
    });

    it('stops offering a finished transcode once its file is deleted', () => {
        settle(list([], { jobs: [{ height: 720, status: 'running', progress: 50, error: null }] }));
        const { result, rerender } = renderQuality();
        settle(list([720], { jobs: [] }));
        rerender();
        expect(result.current.readyVariant?.id).toBe('v720');

        settle(list([], { jobs: [] }));
        rerender();
        expect(result.current.readyVariant).toBeNull();
    });

    it('offers nothing for a cancelled or failed transcode', () => {
        settle(list([], { jobs: [{ height: 720, status: 'running', progress: 50, error: null }] }));
        const { result, rerender } = renderQuality();
        settle(list([], { jobs: [{ height: 720, status: 'failed', progress: 0, error: 'boom' }] }));
        rerender();
        expect(result.current.readyVariant).toBeNull();
    });

    it('leaves audio and remote videos alone', () => {
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, '480');
        const { result } = renderQuality({ ...video, mediaType: 'audio' } as Video);
        expect(result.current.src).toBe('/videos/film.webm');
        expect(result.current.showControl).toBe(false);
        expect(variantsState.enabled.every((enabled) => enabled === false)).toBe(true);
    });

    it('shows visitors the button only when there is a file to switch to', () => {
        settle(list([]));
        expect(renderQuality().result.current.showControl).toBe(false);

        settle(list([480]));
        expect(renderQuality().result.current.showControl).toBe(true);

        settle(list([], { capabilities: { canTranscode: true, reason: null, busy: null, freeBytes: 1, requiredBytes: 1 } }));
        expect(renderQuality().result.current.showControl).toBe(true);
    });
});
