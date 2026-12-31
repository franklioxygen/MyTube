import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DownloadSettings from '../DownloadSettings';

// Mock language context
vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

// FilenameTemplateSettings fetches its catalog and preview. Left unmocked, the
// failed requests log from the API client after the file ends, which Vitest
// reports as an unhandled teardown error under load.
vi.mock('../../../utils/apiClient', () => ({
    api: {
        get: vi.fn(() => new Promise(() => {})),
        post: vi.fn(() => new Promise(() => {})),
    },
}));

describe('DownloadSettings', () => {
    const mockOnChange = vi.fn();
    const mockOnCleanup = vi.fn();
    const mockOnAutoDeleteValidityChange = vi.fn();

    const defaultProps = {
        settings: {
            maxConcurrentDownloads: 3,
            autoRetryEnabled: false,
            autoRetryTimes: 3,
            autoRetryIntervalMinutes: 5,
            preferredAudioLanguage: '',
        } as any,
        onChange: mockOnChange,
        activeDownloadsCount: 0,
        onCleanup: mockOnCleanup,
        isSaving: false,
        onAutoDeleteValidityChange: mockOnAutoDeleteValidityChange,
    };

    const renderDownloadSettings = (
        props: Partial<ComponentProps<typeof DownloadSettings>> = {}
    ) => {
        const queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
                mutations: { retry: false },
            },
        });

        return render(
            <QueryClientProvider client={queryClient}>
                <DownloadSettings {...defaultProps} {...props} />
            </QueryClientProvider>
        );
    };

    const getFinalContainerSelect = () =>
        screen.getByRole('combobox', { name: 'preferredVideoContainer' });
    const getAudioLanguageSelect = () =>
        screen.getByRole('combobox', { name: 'preferredAudioLanguage' });
    const getVideoCodecSelect = () =>
        screen.getByRole('combobox', { name: 'defaultVideoCodec' });

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render slider and cleanup button', () => {
        renderDownloadSettings();

        expect(screen.getByText('maxConcurrent: 3')).toBeInTheDocument();
        expect(screen.getAllByText('cleanupTempFiles')[0]).toBeInTheDocument();
        expect(screen.getByRole('slider')).toHaveValue('3');
    });

    it('should call onCleanup when button clicked', async () => {
        const user = userEvent.setup();
        renderDownloadSettings();

        await user.click(screen.getByRole('button', { name: 'cleanupTempFiles' }));
        expect(mockOnCleanup).toHaveBeenCalled();
    });

    it('should disable cleanup button when active downloads exist', () => {
        renderDownloadSettings({ activeDownloadsCount: 1 });

        expect(screen.getByText('cleanupTempFilesActiveDownloads')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'cleanupTempFiles' })).toBeDisabled();
    });

    it('should change max concurrent downloads via slider', () => {
        renderDownloadSettings();

        const slider = screen.getByRole('slider');
        fireEvent.change(slider, { target: { value: 5 } });

        expect(mockOnChange).toHaveBeenCalledWith('maxConcurrentDownloads', 5);
    });

    it('should render preferred audio language dropdown and call onChange when selection changes', async () => {
        const user = userEvent.setup();
        renderDownloadSettings();

        const dropdown = getAudioLanguageSelect();
        expect(dropdown).toBeInTheDocument();

        await user.click(dropdown);
        const option = await screen.findByRole('option', { name: 'preferredAudioLanguage_ja' });
        await user.click(option);

        expect(mockOnChange).toHaveBeenCalledWith('preferredAudioLanguage', 'ja');
    });

    it('should show preferred audio language description', () => {
        renderDownloadSettings();

        expect(screen.getByText('preferredAudioLanguageDescription')).toBeInTheDocument();
    });

    it('should render video codec dropdown and call onChange when selection changes', async () => {
        const user = userEvent.setup();
        renderDownloadSettings();

        const codecDropdown = getVideoCodecSelect();
        expect(codecDropdown).toBeInTheDocument();

        await user.click(codecDropdown);
        const option = await screen.findByRole('option', { name: 'defaultVideoCodec_h265' });
        await user.click(option);

        expect(mockOnChange).toHaveBeenCalledWith('defaultVideoCodec', 'h265');
    });

    it('should show video codec description', () => {
        renderDownloadSettings();

        expect(screen.getByText('defaultVideoCodecDescription')).toBeInTheDocument();
    });

    it('should render final container dropdown and call onChange when selection changes', async () => {
        const user = userEvent.setup();
        renderDownloadSettings();

        const containerDropdown = getFinalContainerSelect();
        expect(containerDropdown).toBeInTheDocument();

        await user.click(containerDropdown);
        const option = await screen.findByRole('option', { name: 'preferredVideoContainer_mkv' });
        await user.click(option);

        expect(mockOnChange).toHaveBeenCalledWith('preferredVideoContainer', 'mkv');
    });

    it('should show final container description', () => {
        renderDownloadSettings();

        expect(screen.getByText('preferredVideoContainerDescription')).toBeInTheDocument();
    });

    it('should toggle dont skip deleted video setting', async () => {
        const user = userEvent.setup();
        renderDownloadSettings({ settings: { ...defaultProps.settings, dontSkipDeletedVideo: false } });

        await user.click(screen.getByRole('switch', { name: 'dontSkipDeletedVideo' }));

        expect(mockOnChange).toHaveBeenCalledWith('dontSkipDeletedVideo', true);
    });

    it.each([
        ['300', 300],
        ['', 0],
        ['-5', 0],
        ['12.7', 12],
        ['100000', 86400],
    ])('should turn a wait of "%s" into %i seconds', (typed, expected) => {
        renderDownloadSettings({
            settings: { ...defaultProps.settings, backfillIntervalMinSeconds: 60 },
        });

        fireEvent.change(screen.getByRole('spinbutton', { name: 'backfillIntervalMin' }), {
            target: { value: typed },
        });

        expect(mockOnChange).toHaveBeenCalledWith('backfillIntervalMinSeconds', expected);
    });

    it('should show five as the default failure limit and allow turning it off', async () => {
        const user = userEvent.setup();
        renderDownloadSettings();

        const select = screen.getByRole('combobox', { name: 'backfillPauseAfterFailures' });
        expect(select).toHaveTextContent('5');

        await user.click(select);
        await user.click(await screen.findByRole('option', { name: 'off' }));

        expect(mockOnChange).toHaveBeenCalledWith('backfillPauseAfterFailures', 0);
    });

    it('should show a saved failure limit that is not one of the presets', async () => {
        const user = userEvent.setup();
        renderDownloadSettings({
            settings: { ...defaultProps.settings, backfillPauseAfterFailures: 7 },
        });

        const select = screen.getByRole('combobox', { name: 'backfillPauseAfterFailures' });
        expect(select).toHaveTextContent('7');

        await user.click(select);
        const options = await screen.findAllByRole('option');
        expect(options.map((option) => option.textContent)).toEqual(['off', '3', '5', '7', '10', '20']);
    });

    it('should render the history retention select and call onChange with days', async () => {
        const user = userEvent.setup();
        renderDownloadSettings();

        const retentionSelect = screen.getByRole('combobox', { name: 'downloadHistoryRetention' });
        expect(retentionSelect).toHaveTextContent('downloadHistoryRetentionKeepForever');

        await user.click(retentionSelect);
        const option = await screen.findByRole('option', { name: '90 retentionDaysUnit' });
        await user.click(option);

        expect(mockOnChange).toHaveBeenCalledWith('downloadHistoryRetentionDays', 90);
    });

    it('should disable cleanup button while saving', () => {
        renderDownloadSettings({ isSaving: true });

        expect(screen.getByRole('button', { name: 'cleanupTempFiles' })).toBeDisabled();
    });

    it('should toggle auto retry setting', async () => {
        const user = userEvent.setup();
        renderDownloadSettings({ settings: { ...defaultProps.settings, autoRetryEnabled: false } });

        await user.click(screen.getByRole('switch', { name: 'autoRetry' }));

        expect(mockOnChange).toHaveBeenCalledWith('autoRetryEnabled', true);
    });

    it('should render auto retry dropdowns when enabled', () => {
        renderDownloadSettings({
            settings: {
                ...defaultProps.settings,
                autoRetryEnabled: true,
                autoRetryTimes: 4,
                autoRetryIntervalMinutes: 10,
            } as any,
        });

        expect(screen.getByLabelText('retryTimes')).toBeInTheDocument();
        expect(screen.getByLabelText('retryInterval')).toBeInTheDocument();
    });

    it('should render the default preferred audio language label when empty', () => {
        renderDownloadSettings({ settings: { ...defaultProps.settings, preferredAudioLanguage: '' } });

        expect(getAudioLanguageSelect()).toHaveTextContent('preferredAudioLanguageDefault');
    });

    it('should render the translated preferred audio language label for known values', () => {
        renderDownloadSettings({ settings: { ...defaultProps.settings, preferredAudioLanguage: 'ja' } });

        expect(getAudioLanguageSelect()).toHaveTextContent('preferredAudioLanguage_ja');
    });

    it('should render the raw preferred audio language value when it is unknown', () => {
        const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        renderDownloadSettings({ settings: { ...defaultProps.settings, preferredAudioLanguage: 'xx' } });

        expect(getAudioLanguageSelect()).toHaveTextContent('xx');
        consoleWarnSpy.mockRestore();
    });

    it('should render the default video codec label when empty', () => {
        renderDownloadSettings({ settings: { ...defaultProps.settings, defaultVideoCodec: '' } });

        expect(getVideoCodecSelect()).toHaveTextContent('defaultVideoCodecDefault');
    });

    it('should render the translated video codec label for known values', () => {
        renderDownloadSettings({ settings: { ...defaultProps.settings, defaultVideoCodec: 'av1' } });

        expect(getVideoCodecSelect()).toHaveTextContent('defaultVideoCodec_av1');
    });

    it('should render the raw video codec value when it is unknown', () => {
        const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        renderDownloadSettings({ settings: { ...defaultProps.settings, defaultVideoCodec: 'xvid' } });

        expect(getVideoCodecSelect()).toHaveTextContent('xvid');
        consoleWarnSpy.mockRestore();
    });

    it('should render the default final container label when missing', () => {
        renderDownloadSettings({ settings: { ...defaultProps.settings, preferredVideoContainer: undefined } });

        expect(getFinalContainerSelect()).toHaveTextContent('preferredVideoContainer_auto');
    });

    it('should render the translated final container label for known values', () => {
        renderDownloadSettings({ settings: { ...defaultProps.settings, preferredVideoContainer: 'mkv' } });

        expect(getFinalContainerSelect()).toHaveTextContent('preferredVideoContainer_mkv');
    });

    it('should render the raw final container value when it is unknown', () => {
        const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        renderDownloadSettings({ settings: { ...defaultProps.settings, preferredVideoContainer: 'ogv' as any } });

        expect(getFinalContainerSelect()).toHaveTextContent('ogv');
        consoleWarnSpy.mockRestore();
    });

    describe('auto delete', () => {
        it('hides the interval field and instruction panel while disabled', () => {
            renderDownloadSettings({ settings: { ...defaultProps.settings, autoDeleteEnabled: false } });

            expect(screen.getByRole('switch', { name: 'autoDelete' })).not.toBeChecked();
            expect(screen.queryByText('autoDeleteInterval')).not.toBeInTheDocument();
            expect(screen.queryByText('autoDeleteHowItWorks')).not.toBeInTheDocument();
        });

        it('enables auto delete via the toggle', async () => {
            const user = userEvent.setup();
            renderDownloadSettings({ settings: { ...defaultProps.settings, autoDeleteEnabled: false } });

            await user.click(screen.getByRole('switch', { name: 'autoDelete' }));

            expect(mockOnChange).toHaveBeenCalledWith('autoDeleteEnabled', true);
        });

        it('reveals the required interval and instruction panel when enabled', () => {
            renderDownloadSettings({
                settings: { ...defaultProps.settings, autoDeleteEnabled: true, autoDeleteIntervalDays: 30 },
            });

            expect(screen.getByText('autoDeleteInterval')).toBeInTheDocument();
            expect(screen.getByText('autoDeleteHowItWorks')).toBeInTheDocument();
            expect(screen.getByRole('spinbutton', { name: 'autoDeleteInterval' })).toHaveValue(30);
        });

        it('reports invalid validity to the parent for an out-of-range interval', () => {
            renderDownloadSettings({
                settings: { ...defaultProps.settings, autoDeleteEnabled: true, autoDeleteIntervalDays: 0 },
            });

            // The last validity report reflects the current (invalid) interval.
            const lastCall = mockOnAutoDeleteValidityChange.mock.calls.at(-1);
            expect(lastCall?.[0]).toBe(false);
            expect(screen.getByText('autoDeleteIntervalError')).toBeInTheDocument();
        });

        it('reports valid validity to the parent for an in-range interval', () => {
            renderDownloadSettings({
                settings: { ...defaultProps.settings, autoDeleteEnabled: true, autoDeleteIntervalDays: 30 },
            });

            const lastCall = mockOnAutoDeleteValidityChange.mock.calls.at(-1);
            expect(lastCall?.[0]).toBe(true);
        });

        it('reports valid validity when the feature is off regardless of interval', () => {
            renderDownloadSettings({
                settings: { ...defaultProps.settings, autoDeleteEnabled: false, autoDeleteIntervalDays: 0 },
            });

            const lastCall = mockOnAutoDeleteValidityChange.mock.calls.at(-1);
            expect(lastCall?.[0]).toBe(true);
        });
    });
});
