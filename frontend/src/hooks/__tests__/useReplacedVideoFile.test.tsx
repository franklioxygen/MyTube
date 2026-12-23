import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Video } from '../../types';
import { useReplacedVideoFile } from '../useReplacedVideoFile';

const makeVideo = (overrides: Partial<Video> = {}) =>
    ({ id: 'film', videoPath: '/videos/film.mp4', fileSize: '100', ...overrides }) as Video;

const queryClient = new QueryClient();
const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const setup = (initial: Partial<Parameters<typeof useReplacedVideoFile>[0]> = {}) =>
    renderHook((props: Parameters<typeof useReplacedVideoFile>[0]) => useReplacedVideoFile(props), {
        wrapper,
        initialProps: {
            videoId: 'film',
            video: makeVideo(),
            videos: [makeVideo()],
            hasSettledDetail: true,
            ...initial,
        },
    });

describe('useReplacedVideoFile', () => {
    beforeEach(() => { invalidate.mockClear(); });

    it('re-reads the detail and the copies when the list shows another file, then returns a token', () => {
        const { result, rerender } = setup();
        expect(invalidate).not.toHaveBeenCalled();
        expect(result.current).toBeNull();

        const base = { videoId: 'film', hasSettledDetail: true };
        const replaced = makeVideo({ fileSize: '250' });
        rerender({ ...base, video: makeVideo(), videos: [replaced] });
        expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
            ['video', 'film'],
            ['videoVariants', 'film'],
        ]);
        // Not before the detail, whose path may have changed as well.
        expect(result.current).toBeNull();

        rerender({ ...base, video: replaced, videos: [replaced] });
        expect(result.current).toBe('250');
        expect(invalidate).toHaveBeenCalledTimes(2);
    });

    it('re-reads the detail when only the path changed', () => {
        setup({ videos: [makeVideo({ videoPath: '/videos/Author/film.mp4' })] });
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['video', 'film'] });
    });

    it('does not keep asking when the list is the older of the two', () => {
        const props = {
            videoId: 'film',
            hasSettledDetail: true,
            video: makeVideo({ fileSize: '250' }),
            videos: [makeVideo()],
        };
        const { rerender } = setup(props);
        rerender({ ...props, video: { ...props.video } });
        rerender({ ...props, videos: [makeVideo()] });
        expect(invalidate).toHaveBeenCalledTimes(2);
    });

    it('takes neither the list row nor another video for a replaced file', () => {
        const { result, rerender } = setup({ hasSettledDetail: false });
        const detail = makeVideo({ fileSize: '250' });
        rerender({ videoId: 'film', video: detail, videos: [detail], hasSettledDetail: true });
        expect(result.current).toBeNull();

        const other = makeVideo({ id: 'other', fileSize: '999' });
        rerender({ videoId: 'other', video: other, videos: [detail, other], hasSettledDetail: true });
        expect(result.current).toBeNull();
        expect(invalidate).not.toHaveBeenCalled();
    });

    it('leaves videos of another instance alone', () => {
        const origin = { kind: 'remote', instanceId: 'peer', instanceName: 'Peer' } as Video['origin'];
        setup({ video: makeVideo({ origin }), videos: [makeVideo({ origin, fileSize: '250' })] });
        expect(invalidate).not.toHaveBeenCalled();
    });
});
