import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VideoVariantsResponse } from '../../../../types';
import QualityControl from '../QualityControl';

const mutations = vi.hoisted(() => ({
    generate: { mutate: vi.fn() },
    cancelJob: { mutate: vi.fn() },
    deleteVariant: { mutate: vi.fn() },
}));
const showSnackbar = vi.hoisted(() => vi.fn());

vi.mock('../../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({
        t: (key: string, replacements?: Record<string, unknown>) =>
            replacements ? `${key}(${Object.values(replacements).join(',')})` : key,
    }),
}));
vi.mock('../../../../contexts/SnackbarContext', () => ({
    useSnackbar: () => ({ showSnackbar }),
}));
vi.mock('../../../../hooks/useVideoVariants', () => ({
    useVideoVariants: () => mutations,
    variantRequestErrorCode: () => null,
}));

const visitorList: VideoVariantsResponse = {
    original: { height: 1080, width: 1920, fileSize: 1024 * 1024 * 1024, container: 'webm' },
    variants: [
        { id: 'v480', kind: 'generated', videoCodec: 'h264', height: 480, width: 854, fileSize: 90 * 1024 * 1024, container: 'mp4', url: '/api/video-variants/film/v480' },
    ],
};

const adminList = (overrides: Partial<VideoVariantsResponse> = {}): VideoVariantsResponse => ({
    ...visitorList,
    generatable: [
        { height: 720, estimatedBytes: 200 * 1024 * 1024 },
        { height: 360, estimatedBytes: 60 * 1024 * 1024 },
    ],
    jobs: [],
    capabilities: {
        canTranscode: true,
        reason: null,
        busy: null,
        freeBytes: 100 * 1024 ** 3,
        requiredBytes: 2 * 1024 ** 3,
    },
    ...overrides,
});

const renderControl = (data: VideoVariantsResponse, selectedVariantId: string | null = null) => {
    const onSelect = vi.fn();
    render(
        <QualityControl
            videoId="film"
            data={data}
            selectedVariantId={selectedVariantId}
            onSelect={onSelect}
            durationSeconds={2520}
        />
    );
    return { onSelect };
};

const openMenu = () => fireEvent.click(screen.getByRole('button', { name: 'quality' }));

describe('QualityControl', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('is an icon button, highlighted only while a variant plays', () => {
        renderControl(visitorList, 'v480');
        const button = screen.getByRole('button', { name: 'quality' });
        expect(within(button).getByTestId('HighQualityIcon')).toBeInTheDocument();
        expect(button).toHaveTextContent('');
        expect(button.className).toContain('colorPrimary');
    });

    it('is not highlighted on the original', () => {
        renderControl(visitorList);
        expect(screen.getByRole('button', { name: 'quality' }).className).not.toContain('colorPrimary');
    });

    it('lets a visitor switch between existing files and nothing else', () => {
        const { onSelect } = renderControl(visitorList);
        openMenu();

        const items = screen.getAllByRole('menuitem');
        expect(items.map((item) => item.textContent)).toEqual([
            expect.stringContaining('1080P'),
            expect.stringContaining('480P'),
        ]);
        expect(items[0]).toHaveTextContent('qualityOriginal · 1 GB');
        expect(within(items[0]).getByTestId('CheckIcon')).toBeInTheDocument();
        expect(screen.queryByText('qualityGenerateSection')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /qualityDeleteVariant/ })).not.toBeInTheDocument();

        fireEvent.click(items[1]);
        expect(onSelect).toHaveBeenCalledWith('v480');
    });

    it('marks added versions with their codec, and leaves removing them to their own dialog', () => {
        const { onSelect } = renderControl(adminList({
            variants: [
                { id: 'a720', kind: 'uploaded', videoCodec: 'hevc', height: 720, width: 1280, fileSize: 50 * 1024 * 1024, container: 'mkv', url: '' },
                ...visitorList.variants,
            ],
        }));
        openMenu();
        const row = screen.getByText(/qualityAdded/).closest('li')!;
        expect(row).toHaveTextContent('720PqualityAdded · HEVC · 50 MB');
        expect(row).toHaveTextContent('qualityMayNotPlay');
        expect(within(row).queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: /qualityDeleteVariant/ })).toHaveLength(1);

        // Only a hint: it can still be tried.
        fireEvent.click(row);
        expect(onSelect).toHaveBeenCalledWith('a720');
    });

    it('does not reselect the file already playing', () => {
        const { onSelect } = renderControl(visitorList, 'v480');
        openMenu();
        fireEvent.click(screen.getAllByRole('menuitem')[1]);
        expect(onSelect).not.toHaveBeenCalled();
    });

    it('offers admins the lower qualities, confirmed with an estimate first', () => {
        renderControl(adminList());
        openMenu();

        expect(screen.getByText('qualityGenerateSection')).toBeInTheDocument();
        fireEvent.click(screen.getByText('720P').closest('li')!);

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveTextContent('qualityGenerateTitle(720P)');
        expect(dialog).toHaveTextContent('qualityGenerateEstimate(200 MB)');
        expect(dialog).toHaveTextContent('qualityGenerateDuration(42:00)');
        fireEvent.click(within(dialog).getByRole('button', { name: 'qualityGenerateConfirm' }));
        expect(mutations.generate.mutate).toHaveBeenCalledWith({ videoId: 'film', height: 720 }, expect.any(Object));
    });

    it('will not confirm a transcode the disk has no room for', () => {
        renderControl(adminList({
            capabilities: { canTranscode: true, reason: null, busy: null, freeBytes: 800 * 1024 * 1024, requiredBytes: 2 * 1024 ** 3 },
        }));
        openMenu();
        fireEvent.click(screen.getByText('360P').closest('li')!);

        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByRole('alert')).toHaveTextContent('qualityInsufficientSpace(2 GB,800 MB)');
        expect(within(dialog).getByRole('button', { name: 'qualityGenerateConfirm' })).toBeDisabled();
    });

    it('shows progress with a cancel button, and a retry for a failed job', () => {
        renderControl(adminList({
            jobs: [
                { height: 720, status: 'running', progress: 42, error: null },
                { height: 360, status: 'failed', progress: 0, error: 'ffmpeg exited with code 1' },
            ],
        }));
        openMenu();

        expect(screen.getByText('qualityGenerating(42)')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'qualityCancelGeneration 720P' }));
        expect(mutations.cancelJob.mutate).toHaveBeenCalledWith({ videoId: 'film', height: 720 }, expect.any(Object));
        mutations.cancelJob.mutate.mock.calls[0][1].onError(new Error('offline'));
        expect(showSnackbar).toHaveBeenCalledWith('qualityCancelFailed(720P)', 'error');

        fireEvent.click(screen.getByText('qualityGenerateFailed · qualityRetry').closest('li')!);
        expect(mutations.generate.mutate).toHaveBeenCalledWith({ videoId: 'film', height: 360 }, expect.any(Object));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('reaches a row\'s delete and cancel buttons from the keyboard', () => {
        renderControl(adminList({ jobs: [{ height: 720, status: 'running', progress: 42, error: null }] }));
        openMenu();
        const row = screen.getByRole('menuitem', { name: /^480P/ });
        const jobRow = screen.getByRole('menuitem', { name: /qualityGenerating\(42\)/ });

        row.focus();
        fireEvent.keyDown(row, { key: 'ArrowRight' });
        const deleteButton = screen.getByRole('button', { name: 'qualityDeleteVariant 480P' });
        expect(deleteButton).toHaveFocus();
        fireEvent.keyDown(deleteButton, { key: 'ArrowLeft' });
        expect(row).toHaveFocus();

        // Down from the button moves on from its row, as from the row itself.
        fireEvent.keyDown(row, { key: 'ArrowRight' });
        fireEvent.keyDown(deleteButton, { key: 'ArrowDown' });
        expect(jobRow).toHaveFocus();
        fireEvent.keyDown(jobRow, { key: 'ArrowRight' });
        expect(screen.getByRole('button', { name: 'qualityCancelGeneration 720P' })).toHaveFocus();
    });

    it('lets admins delete a variant but never the original', () => {
        renderControl(adminList());
        openMenu();
        expect(screen.getAllByRole('button', { name: /qualityDeleteVariant/ })).toHaveLength(1);
        fireEvent.click(screen.getByRole('button', { name: 'qualityDeleteVariant 480P' }));
        expect(mutations.deleteVariant.mutate).toHaveBeenCalledWith({ videoId: 'film', variantId: 'v480' }, expect.any(Object));
    });

    it('greys the lower qualities out with the reason when transcoding cannot run', () => {
        renderControl(adminList({
            capabilities: { canTranscode: false, reason: 'cloud', busy: null, freeBytes: null, requiredBytes: null },
        }));
        openMenu();
        const item = screen.getByText('720P').closest('li')!;
        expect(item).toHaveAttribute('aria-disabled', 'true');
        expect(item).toHaveTextContent('qualityUnavailableCloud');
    });
});
