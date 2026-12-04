import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { VideoVariantsResponse } from '../types';
import { api } from '../utils/apiClient';

const RUNNING_POLL_MS = 2000;
// A queued job can wait behind other transcodes for a long time.
const QUEUED_POLL_MS = 10_000;

export const videoVariantsQueryKey = (videoId: string | undefined) => ['videoVariants', videoId] as const;

type ForVideo<T = object> = T & { videoId: string };

const variantsPath = (videoId: string) => `/videos/${encodeURIComponent(videoId)}/variants`;

/** The reason code a variant request was refused with, if the server sent one. */
export const variantRequestErrorCode = (error: unknown): string | null => {
    const data = (error as { response?: { data?: { error?: unknown } } } | null)?.response?.data;
    return typeof data?.error === 'string' ? data.error : null;
};

/** How often to re-read the list: often while a transcode runs, rarely while one waits. */
export const variantJobPollInterval = (data: VideoVariantsResponse | undefined): number | false => {
    const jobs = data?.jobs ?? [];
    if (jobs.some((job) => job.status === 'running')) return RUNNING_POLL_MS;
    if (jobs.some((job) => job.status === 'queued')) return QUEUED_POLL_MS;
    return false;
};

/**
 * The quality variants of one video, polled while a transcode runs. Enabled
 * as soon as the id is known, not after the detail: a viewer with a quality
 * preference waits for this before the player gets a source.
 */
export function useVideoVariants(videoId: string | undefined, enabled = true) {
    const queryClient = useQueryClient();
    const queryKey = videoVariantsQueryKey(videoId);

    const query = useQuery({
        queryKey,
        queryFn: async () => (await api.get<VideoVariantsResponse>(variantsPath(videoId!))).data,
        enabled: Boolean(videoId) && enabled,
        retry: false,
        refetchOnWindowFocus: false,
        refetchInterval: (current) => variantJobPollInterval(current.state.data),
    });

    const refresh = () => queryClient.invalidateQueries({ queryKey });

    // Each request names its video: the page can move to another one while a
    // request waits (offline, or just slow), and both the request and its
    // response belong to the video it was made for.
    const refreshVideo = ({ videoId: id }: ForVideo) =>
        queryClient.invalidateQueries({ queryKey: videoVariantsQueryKey(id) });
    const replace = (data: VideoVariantsResponse, { videoId: id }: ForVideo) =>
        queryClient.setQueryData(videoVariantsQueryKey(id), data);

    const generate = useMutation({
        mutationFn: async ({ videoId: id, height }: ForVideo<{ height: number }>) => {
            await api.post(variantsPath(id), { height });
        },
        onSettled: (_data, _error, variables) => refreshVideo(variables),
    });

    const cancelJob = useMutation({
        mutationFn: async ({ videoId: id, height }: ForVideo<{ height: number }>) =>
            (await api.post<VideoVariantsResponse>(`${variantsPath(id)}/jobs/${height}/cancel`)).data,
        onSuccess: replace,
    });

    const deleteVariant = useMutation({
        mutationFn: async ({ videoId: id, variantId }: ForVideo<{ variantId: string }>) =>
            (await api.delete<VideoVariantsResponse>(`${variantsPath(id)}/${encodeURIComponent(variantId)}`)).data,
        onSuccess: replace,
        onError: (_error, variables) => refreshVideo(variables),
    });

    return { query, generate, cancelJob, deleteVariant, refresh };
}
