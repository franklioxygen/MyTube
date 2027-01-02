import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSnackbar } from '../contexts/SnackbarContext';
import type { Video, VideoVariant, VideoVariantJob } from '../types';
import { isRemoteVideo } from '../utils/libraryItem';
import { canChooseAutomatically, pickLowerVariant, pickVariantForPreference, qualityLabel } from '../utils/videoQuality';
import { usePreferredQuality } from './usePreferredQuality';
import { useVideoVariants } from './useVideoVariants';

interface UseVideoQualityOptions {
    videoId: string | undefined;
    video: Video | undefined;
    /** What the page would play without variants. */
    originalSrc: string | null;
    originalMediaPath: string | null | undefined;
}

/** Which file of a video is playing. variantId null is the original. */
interface QualityChoice {
    videoId: string;
    variantId: string | null;
}

const isActiveJob = (job: VideoVariantJob) => job.status === 'queued' || job.status === 'running';

/**
 * The page's quality selection. A video opens in the file the device's
 * preference picks among the files that exist, decided once: a variant that
 * finishes later is offered, never switched to on its own.
 */
export function useVideoQuality({ videoId, video, originalSrc, originalMediaPath }: UseVideoQualityOptions) {
    const { t } = useLanguage();
    const { showSnackbar } = useSnackbar();
    const [preference, setPreference] = usePreferredQuality();

    const isAudio = (video?.mediaType ?? 'video') === 'audio';
    // Variants exist only for this server's own video files.
    const playsElsewhere = Boolean(video) && (isAudio || isRemoteVideo(video));
    const variants = useVideoVariants(videoId, !playsElsewhere);
    const { data } = variants.query;
    const listSettled = variants.query.isSuccess || variants.query.isError;

    const [choice, setChoice] = useState<QualityChoice | null>(null);
    const hasChoice = Boolean(videoId) && choice?.videoId === videoId;
    if (videoId && !hasChoice && (preference === 'original' || playsElsewhere || listSettled)) {
        setChoice({
            videoId,
            variantId: playsElsewhere ? null : pickVariantForPreference(preference, data),
        });
    }

    // A chosen variant the list no longer has (deleted, reconciled away)
    // plays the original.
    const chosenVariantId = hasChoice ? choice?.variantId ?? null : null;
    const selectedVariant: VideoVariant | null = chosenVariantId
        ? data?.variants.find((variant) => variant.id === chosenVariantId) ?? null
        : null;

    // With a preference, the original must not start loading before the list
    // says whether a smaller file exists. Only once the video is known to be
    // local: a deep link to a remote one would otherwise wait for nothing.
    const waitingForList = Boolean(video) && !playsElsewhere && !hasChoice && preference !== 'original';
    const src = waitingForList
        ? null
        : selectedVariant
            // Relative, like a local original: through the page's own proxy, so
        // the session cookie goes with it.
        ? selectedVariant.url
            : originalSrc;
    const mediaPath = selectedVariant ? selectedVariant.url : originalMediaPath;

    const select = (variantId: string | null) => {
        if (!videoId) return;
        setChoice({ videoId, variantId });
        const variant = variantId ? data?.variants.find((candidate) => candidate.id === variantId) : undefined;
        // Trying a file this browser will probably refuse says nothing about
        // the quality wanted for other videos.
        if (variant && !canChooseAutomatically(variant)) return;
        setPreference(variant?.height ?? 'original');
    };

    // For this video only: an offer taken because playback stalls now says
    // nothing about the quality the device should open videos in.
    const switchTo = (variantId: string) => {
        if (videoId) setChoice({ videoId, variantId });
    };

    // A variant that fails to load falls back to the original, which the
    // player resumes at the same position.
    const handleSourceError = () => {
        if (!videoId || !selectedVariant) return;
        setChoice({ videoId, variantId: null });
        showSnackbar(
            t(selectedVariant.kind === 'uploaded' ? 'qualityAddedUnplayable' : 'qualityVariantUnavailable', { quality: qualityLabel(selectedVariant.height) }),
            'warning'
        );
        void variants.refresh();
    };

    // A transcode that finishes while the page is open is offered once.
    const activeHeights = (data?.jobs ?? []).filter(isActiveJob).map((job) => job.height);
    const activeKey = `${videoId ?? ''}:${activeHeights.join(',')}`;
    const [trackedJobs, setTrackedJobs] = useState({ key: activeKey, videoId, heights: activeHeights });
    const [ready, setReady] = useState<{ videoId: string; variant: VideoVariant } | null>(null);
    if (trackedJobs.key !== activeKey) {
        if (videoId && trackedJobs.videoId === videoId && data) {
            const finished = trackedJobs.heights.filter((height) => !activeHeights.includes(height));
            const variant = data.variants.find((candidate) => candidate.kind !== 'uploaded' && finished.includes(candidate.height));
            if (variant) setReady({ videoId, variant });
        }
        setTrackedJobs({ key: activeKey, videoId, heights: activeHeights });
    }
    // Only while the list still has it: a deleted file is no longer offered.
    const readyVariant = ready && ready.videoId === videoId && ready.variant.id !== selectedVariant?.id
        ? data?.variants.find((variant) => variant.id === ready.variant.id) ?? null
        : null;

    // Visitors only get a button when there is something to switch to.
    const showControl = Boolean(data) && !playsElsewhere && (Boolean(data?.capabilities) || (data?.variants.length ?? 0) > 0);

    return {
        src,
        mediaPath,
        data,
        selectedVariantId: selectedVariant?.id ?? null,
        select,
        switchTo,
        lowerVariant: playsElsewhere ? null : pickLowerVariant(data, selectedVariant),
        handleSourceError,
        showControl,
        readyVariant,
        dismissReady: () => setReady(null),
    };
}
