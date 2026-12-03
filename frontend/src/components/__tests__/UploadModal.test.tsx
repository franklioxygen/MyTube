import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AxiosResponse } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import UploadModal from '../UploadModal';
import { api } from '../../utils/apiClient';

const authorState = vi.hoisted(() => ({ videos: [] as Array<{ author: string; authorAvatarPath?: string }> }));
vi.mock('../../contexts/VideoContext', () => ({ useVideo: () => ({ videos: authorState.videos }) }));
vi.mock('../../hooks/useAuthorProfile', () => ({ useAuthorProfile: () => ({ canManage: true, data: undefined }) }));
vi.mock('../AuthorAvatarEditor', () => ({ default: ({ author, onClose }: { author: string; onClose: () => void }) =>
    <div><output data-testid="editor-author">{JSON.stringify(author)}</output><button onClick={onClose}>Close editor</button></div> }));
vi.mock('../../utils/apiClient', () => ({ api: { post: vi.fn() } }));

// Mock dependencies
vi.mock('../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

vi.mock('@tanstack/react-query', () => ({
    useMutation: vi.fn(),
}));

// Mock axios just in case interaction reaches it, though we mock useMutation usually
vi.mock('axios');

import { useMutation } from '@tanstack/react-query';

describe('UploadModal', () => {
    const mockOnClose = vi.fn();
    const mockOnUploadSuccess = vi.fn();
    const mockMutate = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        authorState.videos = [];
        vi.mocked(api.post).mockResolvedValue({ data: { data: { summary: {} } } } as AxiosResponse);
        // Setup default useMutation mock
        vi.mocked(useMutation).mockReturnValue({
            mutate: mockMutate,
            isPending: false,
            reset: vi.fn(),
        } as any);
    });

    const defaultProps = {
        open: true,
        onClose: mockOnClose,
        onUploadSuccess: mockOnUploadSuccess,
    };

    it('should render correctly when open', () => {
        render(<UploadModal {...defaultProps} />);

        expect(screen.getByText('uploadVideo')).toBeInTheDocument();
        expect(screen.getByText('selectVideoFile')).toBeInTheDocument();
        expect(screen.getByText('Select Folder')).toBeInTheDocument();
        expect(
            screen.getByText('Upload up to 100 files and 100 GB total at a time. Folder uploads count each video and file size toward these limits.')
        ).toBeInTheDocument();
        expect(screen.getByLabelText('title')).toBeInTheDocument();
        expect(screen.getByLabelText('author')).toBeInTheDocument();
        expect(screen.getByText('upload')).toBeInTheDocument();
        expect(screen.getByText('cancel')).toBeInTheDocument();
    });

    it('should not render when closed', () => {
        render(<UploadModal {...defaultProps} open={false} />);

        // Dialog handles open/close, checking for title text usually suffices
        expect(screen.queryByText('uploadVideo')).not.toBeInTheDocument();
    });

    it('should handle file selection and auto-fill title', async () => {
        render(<UploadModal {...defaultProps} />);

        const file = new File(['dummy content'], 'test-video.mp4', { type: 'video/mp4' });

        // Find the hidden input
        // Using container to find input[type="file"] as it is hidden
        const input = document.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;

        // Use fireEvent for hidden input change
        if (input) {
            fireEvent.change(input, { target: { files: [file] } });
        }

        expect(screen.getByText('test-video.mp4')).toBeInTheDocument();
        expect(screen.getByDisplayValue('test-video')).toBeInTheDocument(); // Title auto-filled
    });

    it('should allow updating title and author', async () => {
        const user = userEvent.setup();
        render(<UploadModal {...defaultProps} />);

        const titleInput = screen.getByLabelText('title');
        const authorInput = screen.getByLabelText('author');

        await user.clear(titleInput);
        await user.type(titleInput, 'New Title');
        expect(titleInput).toHaveValue('New Title');

        await user.clear(authorInput);
        await user.type(authorInput, 'New Author');
        expect(authorInput).toHaveValue('New Author');
    });

    it('should validate file selection before upload', async () => {
        render(<UploadModal {...defaultProps} />);

        // Verify upload button is disabled initially (when no file selected)
        const uploadBtn = screen.getByRole('button', { name: /upload/i });
        // Note: material ui button might be disabled using disabled attribute
        expect(uploadBtn).toBeDisabled();

        // Validation effectively handled by disabling the button
    });

    it('should trigger upload on valid submission', async () => {
        const user = userEvent.setup();
        render(<UploadModal {...defaultProps} />);

        const file = new File(['dummy content'], 'video.mp4', { type: 'video/mp4' });
        const input = document.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;
        if (input) {
            fireEvent.change(input, { target: { files: [file] } });
        }

        // Wait for state update
        await waitFor(() => {
            expect(screen.getByText('video.mp4')).toBeInTheDocument();
        });

        const uploadButton = screen.getByText('upload');
        expect(uploadButton.closest('button')).toBeEnabled();

        await user.click(uploadButton);

        expect(mockMutate).toHaveBeenCalled();
        const payload = mockMutate.mock.calls[0][0];
        expect(payload).toEqual({
            files: [file],
            title: 'video',
            author: 'Admin',
            publishDate: '',
        });
    });

    it('sends the chosen publish date for the whole upload and omits an empty one', async () => {
        const user = userEvent.setup();
        render(<UploadModal {...defaultProps} />);
        const files = [
            new File(['one'], 'one.mp4', { type: 'video/mp4' }),
            new File(['two'], 'two.mp4', { type: 'video/mp4' }),
        ];
        fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files } });
        expect(screen.getByText('publishDateUploadHelper')).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('publishDate'), { target: { value: '2015-06-01' } });
        await user.click(screen.getByText('upload'));

        const payload = mockMutate.mock.calls[0][0];
        expect(payload).toMatchObject({ files, publishDate: '2015-06-01' });
        const optionsForMutation = vi.mocked(useMutation).mock.calls.at(-1)![0] as any;
        await act(async () => { await optionsForMutation.mutationFn(payload); });
        expect((vi.mocked(api.post).mock.calls[0][1] as FormData).get('date')).toBe('2015-06-01');

        await act(async () => { await optionsForMutation.mutationFn({ ...payload, publishDate: '' }); });
        expect((vi.mocked(api.post).mock.calls[1][1] as FormData).has('date')).toBe(false);
    });

    it('should allow selecting multiple files and disable custom title', () => {
        render(<UploadModal {...defaultProps} />);

        const firstFile = new File(['dummy content'], 'video-1.mp4', { type: 'video/mp4' });
        const secondFile = new File(['dummy content'], 'video-2.mkv', { type: 'video/x-matroska' });
        const input = document.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;

        fireEvent.change(input, { target: { files: [firstFile, secondFile] } });

        expect(screen.getByText('video-1.mp4')).toBeInTheDocument();
        expect(screen.getByText('video-2.mkv')).toBeInTheDocument();
        expect(screen.getByLabelText('title')).toBeDisabled();
        expect(screen.getByText('Multiple uploads use each filename as the title')).toBeInTheDocument();
    });

    it('keeps whitespace-sensitive existing authors separate for editing and upload', async () => {
        authorState.videos = [{ author: ' Alice ' }, { author: ' Alice ' }, { author: 'Alice' }];
        const user = userEvent.setup();
        render(<UploadModal {...defaultProps} />);
        const file = new File(['video'], 'video.mp4', { type: 'video/mp4' });
        fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [file] } });
        const authorInput = screen.getByLabelText('author');
        await user.clear(authorInput);
        await user.click(authorInput);
        const options = screen.getAllByRole('option');
        expect(options).toHaveLength(2);
        const padded = options.find(option => option.textContent?.includes('“ Alice ”'))!;
        expect(within(padded).getByText('2 videos')).toBeInTheDocument();
        const plain = options.find(option => option !== padded)!;
        expect(within(plain).getByText('1 videos')).toBeInTheDocument();
        await user.click(padded);
        expect(authorInput).toHaveValue(' Alice ');
        await user.click(screen.getByText('authorAvatarSet'));
        expect(screen.getByTestId('editor-author').textContent).toBe(JSON.stringify(' Alice '));
        await user.click(screen.getByText('Close editor'));
        await user.click(screen.getByText('upload'));
        const payload = mockMutate.mock.calls[0][0];
        expect(payload).toMatchObject({ author: ' Alice ', authorKey: ' Alice ' });
        const optionsForMutation = vi.mocked(useMutation).mock.calls.at(-1)![0] as any;
        await act(async () => { await optionsForMutation.mutationFn(payload); });
        const form = vi.mocked(api.post).mock.calls[0][1] as FormData;
        expect(form.get('authorKey')).toBe(' Alice ');

        // Editing the selected text makes it a new name and removes the exact-key override.
        await user.clear(authorInput);
        await user.type(authorInput, ' New Author ');
        await user.click(screen.getByText('upload'));
        const typedPayload = mockMutate.mock.calls[1][0];
        expect(typedPayload).not.toHaveProperty('authorKey');
        await act(async () => { await optionsForMutation.mutationFn(typedPayload); });
        const typedForm = vi.mocked(api.post).mock.calls[1][1] as FormData;
        expect(typedForm.get('author')).toBe('New Author');
        expect(typedForm.has('authorKey')).toBe(false);
    });

    it('should skip unsupported files automatically', () => {
        render(<UploadModal {...defaultProps} />);

        const validFile = new File(['dummy content'], 'video.mp4', { type: 'video/mp4' });
        const invalidFile = new File(['dummy content'], 'notes.txt', { type: 'text/plain' });
        const input = document.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;

        fireEvent.change(input, { target: { files: [validFile, invalidFile] } });

        expect(screen.getByText('video.mp4')).toBeInTheDocument();
        expect(screen.getByText('Skipped 1 unsupported files')).toBeInTheDocument();
        expect(screen.queryByText('notes.txt')).not.toBeInTheDocument();
    });

    it('should block selections that exceed the maximum upload file count', () => {
        render(<UploadModal {...defaultProps} />);

        const files = Array.from({ length: 101 }, (_, index) =>
            new File(['dummy content'], `video-${index + 1}.mp4`, { type: 'video/mp4' })
        );
        const input = document.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;

        fireEvent.change(input, { target: { files } });

        expect(
            screen.getByText('You can upload up to 100 files at a time. Please reduce your selection and try again.')
        ).toBeInTheDocument();
        expect(screen.queryByText('video-1.mp4')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: /upload/i })).toBeDisabled();
    });

    it('should block selections that exceed the maximum total upload size', () => {
        render(<UploadModal {...defaultProps} />);

        const firstFile = new File(['a'], 'large-1.mp4', { type: 'video/mp4' });
        const secondFile = new File(['b'], 'large-2.mp4', { type: 'video/mp4' });
        Object.defineProperty(firstFile, 'size', { value: 60 * 1024 * 1024 * 1024 });
        Object.defineProperty(secondFile, 'size', { value: 50 * 1024 * 1024 * 1024 });
        const input = document.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;

        fireEvent.change(input, { target: { files: [firstFile, secondFile] } });

        expect(
            screen.getByText('Selected files exceed the 100 GB total upload limit. Please reduce your selection and try again.')
        ).toBeInTheDocument();
        expect(screen.queryByText('large-1.mp4')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: /upload/i })).toBeDisabled();
    });

    it('should show loading state during upload', () => {
        vi.mocked(useMutation).mockReturnValue({
            mutate: mockMutate,
            isPending: true, // mutation in progress
            reset: vi.fn(),
        } as any);

        render(<UploadModal {...defaultProps} />);

        expect(screen.getByText('uploading 0%')).toBeInTheDocument();
        // There might be multiple progress bars (linear and button circular).
        // Check for presence of any progressbar is usually enough or distinct them.
        expect(screen.getAllByRole('progressbar').length).toBeGreaterThan(0);
        // Inputs should be disabled
        expect(screen.getByLabelText('title')).toBeDisabled();
        expect(screen.getByLabelText('author')).toBeDisabled();
    });

    it('should display error when upload fails', async () => {
        // Define a mock implementation where we simulate onError being called by the useMutation config.
        // However, useMutation hook structure in component is:
        // const uploadMutation = useMutation({ ... onError: (err) => setError(...) })

        // Since we mock useMutation, the component's onError callback passed TO useMutation is what matters.
        // But we are mocking the return value. To test component's reaction to error, 
        // usually we'd need to invoke the options.onError passed to useMutation, 
        // OR simply set a state if the component exposed it, but here it's internal state.

        // Testing internal state set by callback passed to mocked hook is hard without a refined mock.
        // Refined Mock: capture the options passed to useMutation.
        let capturedOptions: any = {};
        vi.mocked(useMutation).mockImplementation((options: any) => {
            capturedOptions = options;
            return {
                mutate: mockMutate,
                isPending: false,
                reset: vi.fn(),
            } as any;
        });

        render(<UploadModal {...defaultProps} />);

        // Simulate upload action (optional, just to set context if needed, but not strictly required for this test)
        // Trigger onError manually
        const error = { response: { data: { error: 'Upload Error Message' } } };

        expect(capturedOptions.onError).toBeDefined();

        await act(async () => {
            capturedOptions.onError(error);
        });

        expect(await screen.findByText('Upload Error Message')).toBeInTheDocument();
    });
});
