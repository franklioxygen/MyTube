import type { VideoVariant, VideoVariantsResponse } from '../types';

/** The player's quality preference: the original file, or a maximum height. */
export type QualityPreference = 'original' | number;

export const QUALITY_PREFERENCE_STORAGE_KEY = 'mytube:preferredQualityHeight';

export const readQualityPreference = (): QualityPreference => {
    try {
        const stored = localStorage.getItem(QUALITY_PREFERENCE_STORAGE_KEY);
        const height = stored === null ? NaN : Number(stored);
        return Number.isInteger(height) && height > 0 ? height : 'original';
    } catch {
        return 'original';
    }
};

export const writeQualityPreference = (preference: QualityPreference): void => {
    try {
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, String(preference));
    } catch {
        // storage unavailable (private mode); the choice still applies to this video
    }
};

/**
 * "1080P", "4K". Exact below 4K rather than rounded to a tier like the video
 * cards: a 608p original and its 480p variant must not both read "480P".
 */
export const qualityLabel = (height: number | null | undefined): string => {
    if (!height || height <= 0) return '';
    return height >= 2160 ? '4K' : `${height}P`;
};

// A common profile of each codec, asked in the container browsers know it in.
const CODEC_PROBES: Record<string, string> = {
    h264: 'video/mp4; codecs="avc1.640028"',
    hevc: 'video/mp4; codecs="hvc1.1.6.L120.B0"',
    av1: 'video/mp4; codecs="av01.0.08M.08"',
    vp9: 'video/webm; codecs="vp9"',
    vp8: 'video/webm; codecs="vp8"',
};
const BROWSER_CONTAINERS = new Set(['mp4', 'm4v', 'mov', 'webm']);

/**
 * Whether this browser is likely to play a file. Only a hint: a file it says
 * no to can still be tried, but is never chosen on the viewer's behalf.
 */
export const canBrowserPlay = ({ container, videoCodec }: Pick<VideoVariant, 'container' | 'videoCodec'>): boolean => {
    const probe = videoCodec ? CODEC_PROBES[videoCodec] : undefined;
    return BROWSER_CONTAINERS.has(container)
        && probe !== undefined
        && document.createElement('video').canPlayType(probe) !== '';
};

/** Generated copies are H.264 MP4, so only added files are in question. */
export const canChooseAutomatically = (variant: VideoVariant): boolean =>
    variant.kind !== 'uploaded' || canBrowserPlay(variant);

/**
 * Which file to open for a preference: the highest existing file (the
 * original included) no taller than the preferred height, or the original
 * when none fits. Only files that exist are considered, so a preference never
 * starts a transcode. Returns a variant id, or null for the original.
 */
export const pickVariantForPreference = (
    preference: QualityPreference,
    data: VideoVariantsResponse | undefined
): string | null => {
    if (preference === 'original' || !data) return null;
    const candidates: Array<{ id: string | null; height: number }> = [
        { id: null, height: data.original.height ?? Number.POSITIVE_INFINITY },
        ...data.variants.filter(canChooseAutomatically).map((variant) => ({ id: variant.id, height: variant.height })),
    ];
    const fitting = candidates
        .filter((candidate) => candidate.height <= preference)
        .sort((a, b) => b.height - a.height);
    return fitting[0]?.id ?? null;
};

/** The best existing file below the one that is playing, or null when that is the smallest. */
export const pickLowerVariant = (
    data: VideoVariantsResponse | undefined,
    selectedVariant: VideoVariant | null
): VideoVariant | null => {
    if (!data) return null;
    const currentHeight = selectedVariant?.height ?? data.original.height ?? Number.POSITIVE_INFINITY;
    return data.variants
        .filter((variant) => variant.height < currentHeight && canChooseAutomatically(variant))
        .sort((a, b) => b.height - a.height)[0] ?? null;
};
