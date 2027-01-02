import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { VideoSourcesResponse } from '../types';
import { api } from '../utils/apiClient';
import { videoVariantsQueryKey } from './useVideoVariants';

const sourcesPath = (videoId: string) => `/videos/${encodeURIComponent(videoId)}/sources`;

interface AddSourceRequest {
    file: File;
    signal: AbortSignal;
    onProgress: (percent: number) => void;
}

/** The versions an admin has added to one video, and adding and removing them. */
export function useVideoSources(videoId: string) {
    const queryClient = useQueryClient();
    const queryKey = ['videoSources', videoId] as const;

    const query = useQuery({
        queryKey,
        queryFn: async () => (await api.get<VideoSourcesResponse>(sourcesPath(videoId))).data,
    });

    // The player's menu lists them too. It only gains or loses an entry: what
    // is playing changes when the viewer picks it, or when it is removed.
    const replace = async (data: VideoSourcesResponse) => {
        // A list request still under way would put the older list back.
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData(queryKey, data);
        void queryClient.invalidateQueries({ queryKey: videoVariantsQueryKey(videoId) });
    };

    const addSource = useMutation({
        mutationFn: async ({ file, signal, onProgress }: AddSourceRequest) => {
            const formData = new FormData();
            formData.append('source', file);
            const response = await api.post<VideoSourcesResponse>(sourcesPath(videoId), formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 0,
                signal,
                // Rounded down: 100 means the server has the whole file.
                onUploadProgress: ({ loaded, total }) => onProgress(Math.floor((loaded * 100) / (total || 1))),
            });
            return response.data;
        },
        onSuccess: replace,
    });

    const removeSource = useMutation({
        mutationFn: async (sourceId: string) =>
            (await api.delete<VideoSourcesResponse>(`${sourcesPath(videoId)}/${encodeURIComponent(sourceId)}`)).data,
        onSuccess: replace,
        onError: () => queryClient.invalidateQueries({ queryKey }),
    });

    return { query, addSource, removeSource };
}
