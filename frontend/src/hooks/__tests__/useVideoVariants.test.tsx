import { describe, expect, it } from 'vitest';
import type { VideoVariantJob, VideoVariantsResponse } from '../../types';
import { variantJobPollInterval } from '../useVideoVariants';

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
