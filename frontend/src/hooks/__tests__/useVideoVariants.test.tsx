import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { VideoVariantJob, VideoVariantsResponse } from '../../types';
import { useVideoVariants, variantJobPollInterval, videoVariantsQueryKey } from '../useVideoVariants';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn() }));
vi.mock('../../utils/apiClient', () => ({ api }));

const withJobs = (statuses: VideoVariantJob['status'][]): VideoVariantsResponse => ({
    original: { height: 1080, width: 1920, fileSize: 1000, container: 'mp4' },
    variants: [],
    jobs: statuses.map((status, index) => ({ height: 720 - index * 240, status, progress: 0, error: null })),
});

describe('variantJobPollInterval', () => {
    it('polls often while a transcode runs', () => {
        expect(variantJobPollInterval(withJobs(['queued', 'running']))).toBe(2000);
    });

    it('polls rarely while jobs only wait in the queue', () => {
        expect(variantJobPollInterval(withJobs(['queued']))).toBe(10_000);
    });

    it('stops polling when nothing is queued or running', () => {
        expect(variantJobPollInterval(withJobs(['failed']))).toBe(false);
        expect(variantJobPollInterval(withJobs([]))).toBe(false);
        expect(variantJobPollInterval(undefined)).toBe(false);
    });
});

describe('useVideoVariants', () => {
    const renderForVideo = (id: string) => {
        const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        );
        const hook = renderHook(({ videoId }) => useVideoVariants(videoId), { wrapper, initialProps: { videoId: id } });
        return { queryClient, ...hook };
    };

    it("files a response under the video it was sent for, after the page has moved to another", async () => {
        api.get.mockImplementation(async () => ({ data: withJobs([]) }));
        let respond!: (response: { data: VideoVariantsResponse }) => void;
        api.post.mockReturnValue(new Promise((resolve) => (respond = resolve)));
        const { queryClient, result, rerender } = renderForVideo('a');

        // The page moves on before the request even goes out (a paused, offline mutation).
        act(() => {
            result.current.cancelJob.mutate({ videoId: 'a', height: 720 });
            rerender({ videoId: 'b' });
        });
        await waitFor(() => expect(api.post).toHaveBeenCalledWith('/videos/a/variants/jobs/720/cancel'));
        const fromA = withJobs(['failed']);
        await act(async () => respond({ data: fromA }));

        await waitFor(() => expect(queryClient.getQueryData(videoVariantsQueryKey('a'))).toEqual(fromA));
        expect(queryClient.getQueryData(videoVariantsQueryKey('b'))).toEqual(withJobs([]));
    });
});
