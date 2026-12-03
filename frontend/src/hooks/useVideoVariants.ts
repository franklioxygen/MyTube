import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { VideoVariantJob, VideoVariantsResponse } from '../types';
import { api } from '../utils/apiClient';

const JOB_POLL_MS = 2000;

export const videoVariantsQueryKey = (videoId: string | undefined) => ['videoVariants', videoId] as const;

const isActive = (job: VideoVariantJob) => job.status === 'queued' || job.status === 'running';

const variantsPath = (videoId: string) => `/videos/${encodeURIComponent(videoId)}/variants`;

/** The reason code a variant request was refused with, if the server sent one. */
export const variantRequestErrorCode = (error: unknown): string | null => {
    const data = (error as { response?: { data?: { error?: unknown } } } | null)?.response?.data;
    return typeof data?.error === 'string' ? data.error : null;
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
        refetchInterval: (current) =>
            current.state.data?.jobs?.some(isActive) ? JOB_POLL_MS : false,
    });

    const refresh = () => queryClient.invalidateQueries({ queryKey });
    const replace = (data: VideoVariantsResponse) => queryClient.setQueryData(queryKey, data);

    const generate = useMutation({
        mutationFn: async (height: number) => {
            await api.post(variantsPath(videoId!), { height });
        },
        onSettled: refresh,
    });

    const cancelJob = useMutation({
        mutationFn: async (height: number) =>
            (await api.post<VideoVariantsResponse>(`${variantsPath(videoId!)}/jobs/${height}/cancel`)).data,
        onSuccess: replace,
    });

    const deleteVariant = useMutation({
        mutationFn: async (variantId: string) =>
            (await api.delete<VideoVariantsResponse>(`${variantsPath(videoId!)}/${encodeURIComponent(variantId)}`)).data,
        onSuccess: replace,
        onError: refresh,
    });

    return { query, generate, cancelJob, deleteVariant, refresh };
}
