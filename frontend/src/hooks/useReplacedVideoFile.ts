import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { Video } from '../types';
import { isRemoteVideo } from '../utils/libraryItem';
import { videoVariantsQueryKey } from './useVideoVariants';

interface UseReplacedVideoFileOptions {
    videoId: string | undefined;
    video: Video | undefined;
    /** The library list, which is re-read whenever a download finishes. */
    videos: Video[];
    /** True once `video` is the full detail rather than the list row. */
    hasSettledDetail: boolean;
}

/**
 * Follows a re-download that replaces the file of the open video. The list
 * notices first; the detail and the quality copies, which the server deletes
 * with the old file, are then read again.
 *
 * Returns a token once the file has changed while the page is open, else
 * null. A replacement usually keeps its path, so without the token in the URL
 * the player would go on reading what it loaded from the old file.
 *
 * Compares size and path: the added date is no signal, because a Bilibili
 * re-download keeps it.
 */
export function useReplacedVideoFile({
    videoId,
    video,
    videos,
    hasSettledDetail,
}: UseReplacedVideoFileOptions): string | null {
    const queryClient = useQueryClient();
    const detail = hasSettledDetail && video?.id === videoId && !isRemoteVideo(video) ? video : undefined;

    const row = videos.find((candidate) => candidate.id === videoId);
    const rowFileSize = row?.fileSize ?? null;
    const rowPath = row?.videoPath ?? null;
    const isOutdated = Boolean(
        row && detail && (rowFileSize !== (detail.fileSize ?? null) || rowPath !== (detail.videoPath ?? null))
    );
    // Runs once per change of the row, not until both agree: the detail may
    // just as well be the newer of the two.
    useEffect(() => {
        if (!isOutdated) return;
        void queryClient.invalidateQueries({ queryKey: ['video', videoId] });
        void queryClient.invalidateQueries({ queryKey: videoVariantsQueryKey(videoId) });
    }, [isOutdated, queryClient, rowFileSize, rowPath, videoId]);

    const fileSize = detail?.fileSize;
    const [seen, setSeen] = useState<{ videoId?: string; fileSize?: string; replaced: boolean }>({
        videoId,
        fileSize,
        replaced: false,
    });
    if (seen.videoId !== videoId) {
        setSeen({ videoId, fileSize, replaced: false });
    } else if (fileSize && fileSize !== seen.fileSize) {
        setSeen({ videoId, fileSize, replaced: Boolean(seen.fileSize) });
    }

    return seen.videoId === videoId && seen.replaced ? seen.fileSize ?? null : null;
}
