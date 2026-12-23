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
        ...data.variants.map((variant) => ({ id: variant.id, height: variant.height })),
    ];
    const fitting = candidates
        .filter((candidate) => candidate.height <= preference)
        .sort((a, b) => b.height - a.height);
    return fitting[0]?.id ?? null;
};

/** The best existing copy below the file that is playing, or null when that is the smallest. */
export const pickLowerVariant = (
    data: VideoVariantsResponse | undefined,
    selectedVariant: VideoVariant | null
): VideoVariant | null => {
    if (!data) return null;
    const currentHeight = selectedVariant?.height ?? data.original.height ?? Number.POSITIVE_INFINITY;
    return data.variants
        .filter((variant) => variant.height < currentHeight)
        .sort((a, b) => b.height - a.height)[0] ?? null;
};
