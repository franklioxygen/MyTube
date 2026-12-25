import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Settings } from '../../../types';
import FilenameBatchRenameSection from '../FilenameBatchRenameSection';
import FileOrganizationSettings from '../FileOrganizationSettings';

// Mock language context
vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

describe('FileOrganizationSettings', () => {
    const defaultProps = {
        onCleanupAuthorCollections: vi.fn(),
        isSaving: false,
        moveSubtitlesToVideoFolder: false,
        onMoveSubtitlesToVideoFolderChange: vi.fn(),
        moveThumbnailsToVideoFolder: false,
        onMoveThumbnailsToVideoFolderChange: vi.fn(),
        uploadFilenameMode: 'generated' as const,
        onUploadFilenameModeChange: vi.fn(),
        authorOrganizationMode: 'root' as const,
        onAuthorOrganizationModeChange: vi.fn(),
        downloadFilenameMode: 'legacy' as const,
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render all sections and buttons', () => {
        render(<FileOrganizationSettings {...defaultProps} />);

        expect(screen.getByText('moveSubtitlesToVideoFolder')).toBeInTheDocument();
        expect(screen.getByText('moveThumbnailsToVideoFolder')).toBeInTheDocument();
        expect(screen.getByText('authorOrganizationModeRecommendation')).toBeInTheDocument();
    });

    it('should render switches for moving files', async () => {
        const user = userEvent.setup();
        render(<FileOrganizationSettings {...defaultProps} />);

        // The label says what "on" does, whichever way the switch is set.
        const subtitleSwitch = screen.getByLabelText(/moveSubtitlesToVideoFolderOn/i);
        expect(subtitleSwitch).not.toBeChecked();
        await user.click(subtitleSwitch);
        expect(defaultProps.onMoveSubtitlesToVideoFolderChange).toHaveBeenCalledWith(true);
    });

    it('should toggle thumbnail switch and author organization mode', async () => {
        const user = userEvent.setup();
        render(<FileOrganizationSettings {...defaultProps} />);

        const thumbnailSwitch = screen.getByLabelText(/moveThumbnailsToVideoFolderOn/i);
        expect(thumbnailSwitch).not.toBeChecked();
        await user.click(thumbnailSwitch);
        expect(defaultProps.onMoveThumbnailsToVideoFolderChange).toHaveBeenCalledWith(true);

        await user.click(
            screen.getByRole('radio', { name: /authorOrganizationModeAuthorFolderOnly/i })
        );
        expect(defaultProps.onAuthorOrganizationModeChange).toHaveBeenCalledWith('author_folder_only');
    });

    it('should turn on original upload filenames', async () => {
        const user = userEvent.setup();
        render(<FileOrganizationSettings {...defaultProps} />);

        expect(screen.getByText('uploadFilenameModeDescription')).toBeInTheDocument();
        const uploadSwitch = screen.getByLabelText(/uploadFilenameModeOriginal/i);
        expect(uploadSwitch).not.toBeChecked();
        await user.click(uploadSwitch);
        expect(defaultProps.onUploadFilenameModeChange).toHaveBeenCalledWith('original');
    });

    it('should turn original upload filenames back off', async () => {
        const user = userEvent.setup();
        render(<FileOrganizationSettings {...defaultProps} uploadFilenameMode="original" />);

        const uploadSwitch = screen.getByLabelText(/uploadFilenameModeOriginal/i);
        expect(uploadSwitch).toBeChecked();
        await user.click(uploadSwitch);
        expect(defaultProps.onUploadFilenameModeChange).toHaveBeenCalledWith('generated');
    });

    it('should show template note for template naming mode', () => {
        render(
            <FileOrganizationSettings
                {...defaultProps}
                downloadFilenameMode="template"
            />
        );

        expect(screen.getByText('authorOrganizationModeTemplateNote')).toBeInTheDocument();
    });

    it('should point at the rename that moves existing files', async () => {
        const user = userEvent.setup();
        // jsdom has no scrollIntoView.
        const scrollIntoView = vi.fn();
        Element.prototype.scrollIntoView = scrollIntoView;
        render(
            <QueryClientProvider client={new QueryClient()}>
                <FilenameBatchRenameSection
                    settings={{} as Settings}
                    namingMode="legacy"
                    effectiveTemplate=""
                    currentTemplateInvalid={false}
                />
                <FileOrganizationSettings {...defaultProps} />
            </QueryClientProvider>
        );

        expect(screen.getByText('authorOrganizationModeExistingFiles')).toBeInTheDocument();
        const [renameButton, link] = screen.getAllByRole('button', { name: 'filenameBatchRenameButton' });
        await user.click(link);
        const heading = screen.getByRole('heading', { name: 'filenameBatchRenameButton' });
        expect(scrollIntoView.mock.contexts).toEqual([heading]);
        // The keyboard goes along.
        expect(heading).toHaveFocus();
        await user.tab();
        expect(renameButton).toHaveFocus();
    });

    it('should show author collection cleanup action in folder-only mode', async () => {
        const user = userEvent.setup();
        render(
            <FileOrganizationSettings
                {...defaultProps}
                authorOrganizationMode="author_folder_only"
            />
        );

        expect(screen.getByText('cleanupAuthorCollections')).toBeInTheDocument();
        expect(screen.getByText('cleanupAuthorCollectionsDescription')).toBeInTheDocument();
        await user.click(screen.getByText('cleanupAuthorCollectionsButton'));
        expect(defaultProps.onCleanupAuthorCollections).toHaveBeenCalled();
    });

    it('should disable every control while a save is in flight', () => {
        render(<FileOrganizationSettings {...defaultProps} isSaving />);

        expect(screen.getByLabelText(/moveSubtitlesToVideoFolderOn/i)).toBeDisabled();
        expect(screen.getByLabelText(/moveThumbnailsToVideoFolderOn/i)).toBeDisabled();
    });
});
