import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AxiosError, AxiosHeaders, CanceledError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { videoVariantsQueryKey } from '../../hooks/useVideoVariants';
import type { VideoSource } from '../../types';
import { api } from '../../utils/apiClient';
import VideoSourcesDialog from '../VideoSourcesDialog';

const showSnackbar = vi.hoisted(() => vi.fn());

vi.mock('../../contexts/LanguageContext', () => ({
    useLanguage: () => ({
        t: (key: string, replacements?: Record<string, unknown>) =>
            replacements ? `${key}(${Object.values(replacements).join(',')})` : key,
    }),
}));
vi.mock('../../contexts/SnackbarContext', () => ({ useSnackbar: () => ({ showSnackbar }) }));
vi.mock('../../utils/apiClient', () => ({ api: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));

const source: VideoSource = {
    id: 's1', originalName: 'film 2160p.mp4', height: 720, width: 1280, videoCodec: 'av1', container: 'mp4',
    fileSize: 15_000_000, durationSeconds: 80, durationDiffers: false, available: true,
};

const refusal = (status: number, error: string) =>
    new AxiosError('refused', undefined, undefined, undefined, {
        status, data: { error }, statusText: '', headers: {}, config: { headers: new AxiosHeaders() },
    });

const file = new File(['video'], 'next.mp4', { type: 'video/mp4' });

function renderDialog(sources: VideoSource[] = [source], list = Promise.resolve({ data: { sources } })) {
    vi.mocked(api.get).mockReturnValue(list as never);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const onClose = vi.fn();
    render(
        <QueryClientProvider client={client}>
            <VideoSourcesDialog videoId="film" videoTitle="Film" onClose={onClose} />
        </QueryClientProvider>
    );
    return { invalidate, onClose };
}

const choose = () => fireEvent.change(screen.getByTestId('video-source-input'), { target: { files: [file] } });

describe('VideoSourcesDialog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('probably');
    });

    it('lists what each file really is, with its problems', async () => {
        renderDialog([
            source,
            { ...source, id: 's2', originalName: 'cut.mkv', container: 'mkv', durationDiffers: true },
            { ...source, id: 's3', originalName: 'gone.mp4', available: false },
        ]);
        const rows = await screen.findAllByRole('listitem');
        expect(rows[0]).toHaveTextContent('1280 × 720 · AV1 · MP4 · 1.5 Mbps · 14.31 MB');
        expect(rows[0]).toHaveTextContent('film 2160p.mp4');
        expect(rows[0]).not.toHaveTextContent('videoSourcesMissing');
        expect(rows[1]).toHaveTextContent('videoSourcesDurationDiffers');
        expect(rows[1]).toHaveTextContent('qualityMayNotPlay');
        expect(rows[2]).toHaveTextContent('videoSourcesMissing');
    });

    it('uploads a chosen file and refreshes the player menu', async () => {
        const { invalidate } = renderDialog([]);
        expect(await screen.findByText('videoSourcesEmpty')).toBeInTheDocument();
        vi.mocked(api.post).mockResolvedValue({ data: { sources: [source] } } as never);
        choose();

        expect(await screen.findByText('film 2160p.mp4')).toBeInTheDocument();
        const [url, body] = vi.mocked(api.post).mock.calls[0];
        expect(url).toBe('/videos/film/sources');
        expect((body as FormData).get('source')).toBeInstanceOf(File);
        expect(invalidate).toHaveBeenCalledWith({ queryKey: videoVariantsQueryKey('film') });
        expect(showSnackbar).toHaveBeenCalledWith('videoSourcesAdded', 'success');
    });

    it.each([
        [409, 'sourceExists', 'videoSourcesExists'],
        [400, 'invalidVideo', 'videoSourcesInvalid'],
        [500, 'boom', 'videoSourcesAddFailed'],
    ])('explains a %i refusal', async (status, code, message) => {
        renderDialog();
        await screen.findAllByRole('listitem');
        vi.mocked(api.post).mockRejectedValue(refusal(status, code));
        choose();
        expect(await screen.findByText(message)).toBeInTheDocument();
    });

    it('stays open during an upload, which can be cancelled', async () => {
        renderDialog();
        await screen.findAllByRole('listitem');
        vi.mocked(api.post).mockImplementation((_url, _body, config) => new Promise((_resolve, reject) => {
            config!.signal!.addEventListener!('abort', () => reject(new CanceledError()));
        }));
        choose();
        const cancel = await screen.findByRole('button', { name: 'cancel' });
        expect(screen.getByRole('button', { name: 'close' })).toBeDisabled();

        fireEvent.click(cancel);
        await waitFor(() => expect(screen.getByRole('button', { name: 'close' })).toBeEnabled());
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('can be cancelled until the server has the whole file', async () => {
        renderDialog();
        await screen.findAllByRole('listitem');
        let sent!: (loaded: number) => void;
        vi.mocked(api.post).mockImplementation((_url, _body, config) => {
            sent = (loaded) => config!.onUploadProgress!({ loaded, total: 1000 } as never);
            return new Promise(() => {});
        });
        choose();
        await waitFor(() => expect(api.post).toHaveBeenCalled());
        act(() => sent(999));
        expect(screen.getByText('uploading 99%')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'cancel' })).toBeEnabled();

        act(() => sent(1000));
        expect(screen.getByText('videoSourcesChecking')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'cancel' })).toBeDisabled();
    });

    it('keeps an added version when an older list arrives after it', async () => {
        let answerList!: (response: { data: { sources: VideoSource[] } }) => void;
        renderDialog([], new Promise((resolve) => { answerList = resolve; }));
        vi.mocked(api.post).mockResolvedValue({ data: { sources: [source] } } as never);
        choose();
        expect(await screen.findByText('film 2160p.mp4')).toBeInTheDocument();

        await act(async () => {
            answerList({ data: { sources: [] } });
            // The query cache tells its observers in a later task.
            await new Promise((resolve) => setTimeout(resolve, 20));
        });
        expect(screen.getByText('film 2160p.mp4')).toBeInTheDocument();
    });

    it('asks before removing a version', async () => {
        renderDialog();
        fireEvent.click(await screen.findByRole('button', { name: 'videoSourcesRemove film 2160p.mp4' }));
        expect(api.delete).not.toHaveBeenCalled();

        vi.mocked(api.delete).mockResolvedValue({ data: { sources: [] } } as never);
        const confirm = await screen.findByText('videoSourcesRemoveConfirm(film 2160p.mp4)');
        fireEvent.click(within(confirm.closest('[role="dialog"]') as HTMLElement).getByRole('button', { name: 'delete' }));
        expect(await screen.findByText('videoSourcesEmpty')).toBeInTheDocument();
        expect(api.delete).toHaveBeenCalledWith('/videos/film/sources/s1');
    });
});
