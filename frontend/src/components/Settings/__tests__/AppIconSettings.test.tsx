import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render as rtlRender, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AppIconSettings from '../AppIconSettings';
import { api } from '../../../utils/apiClient';

vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../utils/apiClient', async () => {
    const actual = await vi.importActual<any>('../../../utils/apiClient');
    return {
        ...actual,
        api: {
            get: vi.fn(),
            post: vi.fn(),
            delete: vi.fn(),
        },
    };
});

vi.mock('../../ConfirmationModal', () => ({
    default: ({ isOpen, onConfirm, onClose, message }: any) => {
        if (!isOpen) return null;
        return (
            <div data-testid="confirmation-modal">
                <div>{message}</div>
                <button onClick={() => { void Promise.resolve(onConfirm()).catch(() => undefined); }}>Confirm restore</button>
                <button onClick={onClose}>Cancel restore</button>
            </div>
        );
    },
}));

const render = (ui: React.ReactElement) => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return rtlRender(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};

const statusResponse = (exists: boolean) => Promise.resolve({ data: { exists } } as any);

const getFileInput = () => document.querySelector('input[type="file"]') as HTMLInputElement;

const getPreview = () => document.querySelector('img') as HTMLImageElement;

describe('AppIconSettings', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(api.get).mockImplementation(() => statusResponse(false));
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('shows the built-in icon as the default, with nothing to restore', async () => {
        render(<AppIconSettings />);

        expect(await screen.findByText('appIconDefault')).toBeInTheDocument();
        expect(api.get).toHaveBeenCalledWith('/settings/custom-icon');
        expect(getPreview().getAttribute('src')).toMatch(/^\/icon-192\.png/);
        expect(screen.queryByRole('button', { name: 'restoreDefaultAppIcon' })).not.toBeInTheDocument();
    });

    it('uploads an image and shows it at once', async () => {
        const user = userEvent.setup();
        vi.mocked(api.post).mockImplementation(() => statusResponse(true));
        render(<AppIconSettings />);
        await screen.findByText('appIconDefault');
        const previewBefore = getPreview().getAttribute('src');

        const file = new File(['png'], 'logo.png', { type: 'image/png' });
        await user.upload(getFileInput(), file);

        await waitFor(() => {
            expect(screen.getByText('appIconCustom')).toBeInTheDocument();
        });
        const [url, body] = vi.mocked(api.post).mock.calls[0];
        expect(url).toBe('/settings/custom-icon');
        expect((body as FormData).get('file')).toBe(file);
        // A new URL, so the browser fetches the uploaded icon.
        expect(getPreview().getAttribute('src')).not.toBe(previewBefore);
        expect(screen.getByRole('button', { name: 'restoreDefaultAppIcon' })).toBeInTheDocument();
    });

    it('turns down a file the backend would refuse, without uploading it', async () => {
        const user = userEvent.setup({ applyAccept: false });
        render(<AppIconSettings />);
        await screen.findByText('appIconDefault');

        await user.upload(getFileInput(), new File(['gif'], 'logo.gif', { type: 'image/gif' }));
        expect(await screen.findByText('appIconInvalidFile')).toBeInTheDocument();

        const tooLarge = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });
        await user.upload(getFileInput(), tooLarge);
        expect(screen.getByText('appIconInvalidFile')).toBeInTheDocument();

        expect(api.post).not.toHaveBeenCalled();
    });

    it("shows the backend's reason when an upload fails", async () => {
        const user = userEvent.setup();
        vi.mocked(api.post).mockRejectedValue({
            isAxiosError: true,
            message: 'Request failed',
            response: { status: 400, data: { error: 'Image dimensions must be between 1 and 4096 pixels' } },
        });
        render(<AppIconSettings />);
        await screen.findByText('appIconDefault');

        await user.upload(getFileInput(), new File(['png'], 'logo.png', { type: 'image/png' }));

        expect(await screen.findByText('Image dimensions must be between 1 and 4096 pixels')).toBeInTheDocument();
        expect(screen.getByText('appIconDefault')).toBeInTheDocument();
    });

    it('opens the file chooser from the keyboard', async () => {
        const user = userEvent.setup();
        render(<AppIconSettings />);
        await screen.findByText('appIconDefault');
        const click = vi.spyOn(getFileInput(), 'click');

        screen.getByRole('button', { name: 'uploadAppIcon' }).focus();
        await user.keyboard('{Enter}');
        await user.keyboard(' ');

        expect(click).toHaveBeenCalledTimes(2);
    });

    it('keeps the uploaded status when an earlier status read answers late', async () => {
        const user = userEvent.setup();
        let answerStatusRead: (value: any) => void = () => undefined;
        vi.mocked(api.get).mockImplementation(
            () => new Promise<any>((resolve) => { answerStatusRead = resolve; })
        );
        vi.mocked(api.post).mockImplementation(() => statusResponse(true));
        render(<AppIconSettings />);

        await user.upload(getFileInput(), new File(['png'], 'logo.png', { type: 'image/png' }));
        await waitFor(() => {
            expect(screen.getByText('appIconCustom')).toBeInTheDocument();
        });
        // Give the late answer time to land: React Query hands results to
        // the page on a timer.
        await act(async () => {
            answerStatusRead({ data: { exists: false } });
            await new Promise((resolve) => setTimeout(resolve, 50));
        });
        expect(screen.getByText('appIconCustom')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'restoreDefaultAppIcon' })).toBeInTheDocument();
    });

    it('cannot restore while an upload is still on its way', async () => {
        const user = userEvent.setup();
        vi.mocked(api.get).mockImplementation(() => statusResponse(true));
        vi.mocked(api.post).mockImplementation(() => new Promise(() => undefined));
        render(<AppIconSettings />);
        const restore = await screen.findByRole('button', { name: 'restoreDefaultAppIcon' });
        expect(restore).toBeEnabled();

        await user.upload(getFileInput(), new File(['png'], 'logo.png', { type: 'image/png' }));

        await waitFor(() => {
            expect(restore).toBeDisabled();
        });
    });

    it('closes the dialog to show why a restore failed', async () => {
        const user = userEvent.setup();
        vi.mocked(api.get).mockImplementation(() => statusResponse(true));
        vi.mocked(api.delete).mockRejectedValue({
            isAxiosError: true,
            message: 'Request failed',
            response: { status: 500, data: { error: 'Disk is read-only' } },
        });
        render(<AppIconSettings />);

        await user.click(await screen.findByRole('button', { name: 'restoreDefaultAppIcon' }));
        await user.click(screen.getByText('Confirm restore'));

        expect(await screen.findByText('Disk is read-only')).toBeInTheDocument();
        expect(screen.queryByTestId('confirmation-modal')).not.toBeInTheDocument();
        // Still there to try again.
        expect(screen.getByText('appIconCustom')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'restoreDefaultAppIcon' })).toBeEnabled();
    });

    it('restores the built-in icon after confirmation', async () => {
        const user = userEvent.setup();
        vi.mocked(api.get).mockImplementation(() => statusResponse(true));
        vi.mocked(api.delete).mockImplementation(() => statusResponse(false));
        render(<AppIconSettings />);

        await user.click(await screen.findByRole('button', { name: 'restoreDefaultAppIcon' }));
        expect(screen.getByText('confirmRestoreDefaultAppIcon')).toBeInTheDocument();
        expect(api.delete).not.toHaveBeenCalled();

        await user.click(screen.getByText('Confirm restore'));

        await waitFor(() => {
            expect(screen.getByText('appIconDefault')).toBeInTheDocument();
        });
        expect(api.delete).toHaveBeenCalledWith('/settings/custom-icon');
        expect(screen.queryByTestId('confirmation-modal')).not.toBeInTheDocument();
    });
});
