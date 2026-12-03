import { beforeEach, describe, expect, it } from 'vitest';
import type { VideoVariantsResponse } from '../../types';
import {
    QUALITY_PREFERENCE_STORAGE_KEY,
    pickVariantForPreference,
    qualityLabel,
    readQualityPreference,
    writeQualityPreference,
} from '../videoQuality';

const list = (originalHeight: number | null, heights: number[]): VideoVariantsResponse => ({
    original: { height: originalHeight, width: null, fileSize: 1000, container: 'webm' },
    variants: heights.map((height) => ({
        id: `v${height}`,
        height,
        width: Math.round((height * 16) / 9),
        fileSize: height,
        container: 'mp4',
        url: `/api/video-variants/film/v${height}`,
    })),
});

describe('pickVariantForPreference', () => {
    it('plays the original without a preference', () => {
        expect(pickVariantForPreference('original', list(1080, [480]))).toBeNull();
    });

    it('picks the highest existing file no taller than the preference', () => {
        expect(pickVariantForPreference(720, list(1080, [480, 360]))).toBe('v480');
        expect(pickVariantForPreference(480, list(1080, [480, 360]))).toBe('v480');
    });

    it('prefers the original when it fits the preference', () => {
        expect(pickVariantForPreference(720, list(720, [480]))).toBeNull();
        expect(pickVariantForPreference(1080, list(720, [480]))).toBeNull();
    });

    it('falls back to the original when nothing is small enough, or the list is missing', () => {
        expect(pickVariantForPreference(360, list(1080, [480]))).toBeNull();
        expect(pickVariantForPreference(480, undefined)).toBeNull();
    });

    it('does not pick an original of unknown height for a preference', () => {
        expect(pickVariantForPreference(720, list(null, [480]))).toBe('v480');
    });
});

describe('quality preference storage', () => {
    beforeEach(() => localStorage.clear());

    it('reads the original by default and for anything that is not a height', () => {
        expect(readQualityPreference()).toBe('original');
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, 'nonsense');
        expect(readQualityPreference()).toBe('original');
        localStorage.setItem(QUALITY_PREFERENCE_STORAGE_KEY, '-5');
        expect(readQualityPreference()).toBe('original');
    });

    it('round-trips a height and the original', () => {
        writeQualityPreference(480);
        expect(readQualityPreference()).toBe(480);
        writeQualityPreference('original');
        expect(readQualityPreference()).toBe('original');
    });
});

describe('qualityLabel', () => {
    it('names standard tiers and keeps odd heights exact', () => {
        expect(qualityLabel(1080)).toBe('1080P');
        expect(qualityLabel(2160)).toBe('4K');
        expect(qualityLabel(608)).toBe('608P');
        expect(qualityLabel(null)).toBe('');
    });
});
