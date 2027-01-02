import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Video } from '../../../types';
import VideoActionButtons from '../VideoInfo/VideoActionButtons';

let userRole = 'admin';

vi.mock('../../../contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (key: string) => key }) }));
vi.mock('../../../contexts/SnackbarContext', () => ({ useSnackbar: () => ({ showSnackbar: vi.fn() }) }));
vi.mock('../../../contexts/VideoContext', () => ({ useVideo: () => ({ incrementView: vi.fn() }) }));
vi.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ userRole }) }));
vi.mock('../../../hooks/useCloudStorageUrl', () => ({ useCloudStorageUrl: () => undefined }));
vi.mock('../../../hooks/useShareVideo', () => ({ useShareVideo: () => ({ handleShare: vi.fn() }) }));
vi.mock('../../VideoSourcesDialog', () => ({
    default: ({ videoId }: { videoId: string }) => <div role="dialog">{videoId}</div>,
}));

const film = { id: 'film', title: 'Film', videoPath: '/videos/film.mp4', mediaType: 'video' } as Video;
const entry = () => screen.queryByRole('button', { name: 'videoSourcesTitle' });

describe('VideoActionButtons: video versions', () => {
    beforeEach(() => {
        userRole = 'admin';
    });

    it('opens them for the video being watched, and stays on it when the page moves on', async () => {
        const { rerender } = render(<VideoActionButtons video={film} isDeleting={false} />);
        fireEvent.click(entry()!);
        expect(await screen.findByRole('dialog')).toHaveTextContent('film');

        rerender(<VideoActionButtons video={{ ...film, id: 'next' }} isDeleting={false} />);
        expect(screen.getByRole('dialog')).toHaveTextContent('film');
    });

    it('keeps the dialog mounted when the window crosses to the phone layout', async () => {
        let isPhone = false;
        const originalMatchMedia = window.matchMedia;
        window.matchMedia = (query) => ({
            get matches() { return isPhone; },
            media: query,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList;
        const { rerender } = render(<VideoActionButtons video={film} isDeleting={false} />);
        fireEvent.click(entry()!);
        const dialog = await screen.findByRole('dialog');

        isPhone = true;
        rerender(<VideoActionButtons video={film} isDeleting={false} />);
        expect(entry()).not.toBeInTheDocument();
        expect(screen.getByRole('dialog')).toBe(dialog);
        window.matchMedia = originalMatchMedia;
    });

    it('is not offered to visitors, or for audio and remote items', () => {
        const { rerender } = render(<VideoActionButtons video={{ ...film, mediaType: 'audio' }} isDeleting={false} />);
        expect(entry()).not.toBeInTheDocument();
        rerender(<VideoActionButtons video={{ ...film, origin: { kind: 'remote' } } as unknown as Video} isDeleting={false} />);
        expect(entry()).not.toBeInTheDocument();
        userRole = 'visitor';
        rerender(<VideoActionButtons video={film} isDeleting={false} />);
        expect(entry()).not.toBeInTheDocument();
    });
});
