import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VideoCardActions } from '../VideoCardActions';

// Mock dependencies
vi.mock('../../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

const mockAddToCollection = vi.fn();
const mockCreateCollection = vi.fn();
const mockRemoveFromCollection = vi.fn();
const mockHandleShare = vi.fn();
const mockCollectionContextValue = {
    collections: [
        { id: 'col1', name: 'Collection 1', videos: ['vid1'] },
        { id: 'col2', name: 'Collection 2', videos: [] }
    ],
    addToCollection: mockAddToCollection,
    createCollection: mockCreateCollection,
    removeFromCollection: mockRemoveFromCollection
};

vi.mock('../../../contexts/CollectionContext', () => ({
    useCollection: () => mockCollectionContextValue,
}));

vi.mock('../../../hooks/useShareVideo', () => ({
    useShareVideo: () => ({
        handleShare: mockHandleShare
    }),
}));

const mockShowSnackbar = vi.fn();
vi.mock('../../../contexts/SnackbarContext', () => ({
    useSnackbar: () => ({ showSnackbar: mockShowSnackbar }),
}));

const mockUpdateVideo = vi.fn();
// Mock child components that trigger complex logic or portals
vi.mock('../../../contexts/VideoContext', () => {
    return {
        useVideoActions: () => ({
            updateVideo: mockUpdateVideo,
            incrementView: vi.fn(),
        }),
        useVideoTags: () => ({
            availableTags: []
        }),
        VideoProvider: ({ children }: any) => <div>{children}</div>
    };
});

// Mock child components that trigger complex logic or portals
vi.mock('../../VideoPlayer/VideoInfo/VideoKebabMenuButtons', () => ({
    default: ({ onPlayWith, onShare, onAddToCollection, onDelete, onToggleVisibility, onToggleLock, isLocked, onAddTag }: any) => (
        <div data-testid="kebab-menu">
            {onPlayWith && <button onClick={(e) => onPlayWith(e.currentTarget)}>Play With</button>}
            {onShare && <button onClick={onShare}>Share</button>}
            {onAddToCollection && <button onClick={onAddToCollection}>Add to Collection</button>}
            {onDelete && <button onClick={onDelete}>Delete</button>}
            {onToggleVisibility && <button onClick={onToggleVisibility}>Toggle Visibility</button>}
            {onToggleLock && <button onClick={onToggleLock}>{isLocked ? 'Unlock Video' : 'Lock Video'}</button>}
            {onAddTag && <button onClick={onAddTag}>Add Tag</button>}
        </div>
    )
}));

vi.mock('../../ConfirmationModal', () => ({
    default: ({ isOpen, onConfirm }: any) => isOpen ? (
        <div data-testid="delete-modal">
            <button onClick={onConfirm}>Confirm Delete</button>
        </div>
    ) : null
}));

vi.mock('../../CollectionModal', () => ({
    default: ({ open, onAddToCollection, onCreateCollection, onRemoveFromCollection }: any) => open ? (
        <div data-testid="collection-modal">
            <button onClick={() => onAddToCollection('col2')}>Add to Col 2</button>
            <button onClick={() => onCreateCollection('Collection 3')}>Create Col 3</button>
            <button onClick={() => onRemoveFromCollection('col1')}>Remove From Collection</button>
        </div>
    ) : null
}));

vi.mock('../../TagsModal', () => ({
    default: ({ open, onSave }: any) => open ? (
        <div data-testid="tags-modal">
            <button onClick={() => onSave([' tag1 ', 'tag1', '', 'tag2 '])}>Save Tags</button>
        </div>
    ) : null
}));

describe('VideoCardActions', () => {
    const mockSetPlayerMenuAnchor = vi.fn();
    const mockHandlePlayerSelect = vi.fn();
    const mockSetShowDeleteModal = vi.fn();
    const mockConfirmDelete = vi.fn();
    const mockHandleToggleVisibility = vi.fn();

    const defaultProps = {
        video: { id: 'vid1', title: 'Test Video', author: 'Author' } as any,
        playerMenuAnchor: null,
        setPlayerMenuAnchor: mockSetPlayerMenuAnchor,
        handlePlayerSelect: mockHandlePlayerSelect,
        getAvailablePlayers: () => [{ id: 'mpv', name: 'MPV' }],
        showDeleteModal: false,
        setShowDeleteModal: mockSetShowDeleteModal,
        confirmDelete: mockConfirmDelete,
        isDeleting: false,
        handleToggleVisibility: mockHandleToggleVisibility,
        canDelete: true,
        isMobile: false,
        isTouch: false,
        isHovered: true, // Visible by default for tests
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockUpdateVideo.mockResolvedValue({ success: true });
    });

    it('offers a remote item only what this instance can do with it', () => {
        const remote = {
            id: 'fed_1',
            title: 'Remote',
            author: 'Author',
            origin: { kind: 'remote', instanceId: 'peer', instanceName: 'NAS' },
            capabilities: {
                canPlay: true, canShare: false, canAddToCollection: false, canDelete: false, canEdit: false,
            },
        } as any;
        render(<VideoCardActions {...defaultProps} video={remote} />);

        expect(screen.getByText('Play With')).toBeInTheDocument();
        for (const label of ['Share', 'Add to Collection', 'Delete', 'Toggle Visibility', 'Lock Video', 'Add Tag']) {
            expect(screen.queryByText(label)).not.toBeInTheDocument();
        }
    });

    it('offers no external player for a remote item that cannot play', () => {
        const offline = {
            id: 'fed_1',
            title: 'Remote',
            author: 'Author',
            origin: { kind: 'remote', instanceId: 'peer', instanceName: 'NAS' },
            availability: 'offline',
            capabilities: { canPlay: false },
        } as any;
        render(<VideoCardActions {...defaultProps} video={offline} />);
        expect(screen.queryByText('Play With')).not.toBeInTheDocument();
    });

    it('should render actions when hovered', () => {
        render(<VideoCardActions {...defaultProps} />);
        expect(screen.getByTestId('kebab-menu')).toBeInTheDocument();
    });

    it('should hide actions when not hovered and not mobile/touch', () => {
        render(<VideoCardActions {...defaultProps} isHovered={false} />);
        // The component uses opacity: 0, but is valid in DOM.
        // We check style.
        const container = screen.getByTestId('kebab-menu').parentElement;
        expect(container).toHaveStyle({ opacity: '0' });
    });

    it('should handle share action', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);
        await user.click(screen.getByText('Share'));
        expect(mockHandleShare).toHaveBeenCalled();
    });

    it('should set the player menu anchor when Play With is clicked', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);

        await user.click(screen.getByText('Play With'));

        expect(mockSetPlayerMenuAnchor).toHaveBeenCalledTimes(1);
        expect(mockSetPlayerMenuAnchor.mock.calls[0][0]).toBeInstanceOf(HTMLButtonElement);
    });

    it('should handle toggle visibility', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);
        await user.click(screen.getByText('Toggle Visibility'));
        expect(mockHandleToggleVisibility).toHaveBeenCalled();
    });

    it('should lock an unlocked video using the canonical payload', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);

        await user.click(screen.getByText('Lock Video'));

        expect(mockUpdateVideo).toHaveBeenCalledWith('vid1', { autoDeleteLocked: 1 });
        // VideoContext owns the single lock-specific success snackbar.
        expect(mockShowSnackbar).not.toHaveBeenCalled();
    });

    it('should unlock a locked video using null', async () => {
        const user = userEvent.setup();
        render(
            <VideoCardActions
                {...defaultProps}
                video={{ ...defaultProps.video, autoDeleteLocked: 1 }}
            />
        );

        await user.click(screen.getByText('Unlock Video'));

        expect(mockUpdateVideo).toHaveBeenCalledWith('vid1', { autoDeleteLocked: null });
    });

    it('should show a lock update error returned by VideoContext', async () => {
        const user = userEvent.setup();
        mockUpdateVideo.mockResolvedValue({ success: false, error: 'lock failed' });
        render(<VideoCardActions {...defaultProps} />);

        await user.click(screen.getByText('Lock Video'));

        expect(mockShowSnackbar).toHaveBeenCalledWith('lock failed', 'error');
    });

    it('should open delete modal', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);
        await user.click(screen.getByText('Delete'));
        expect(mockSetShowDeleteModal).toHaveBeenCalledWith(true);
    });

    it('should not show delete button if canDelete is false', () => {
        render(<VideoCardActions {...defaultProps} canDelete={false} />);
        expect(screen.queryByText('Delete')).not.toBeInTheDocument();
    });

    it('should render delete confirmation modal', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} showDeleteModal={true} />);

        expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
        await user.click(screen.getByText('Confirm Delete'));
        expect(mockConfirmDelete).toHaveBeenCalled();
    });

    it('should handle add to collection flow', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);

        // Open collection modal
        await user.click(screen.getByText('Add to Collection'));
        expect(screen.getByTestId('collection-modal')).toBeInTheDocument();

        // Add to collection
        await user.click(screen.getByText('Add to Col 2'));
        expect(mockAddToCollection).toHaveBeenCalledWith('col2', 'vid1');
    });

    it('should handle create collection flow', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);

        await user.click(screen.getByText('Add to Collection'));
        await user.click(screen.getByText('Create Col 3'));

        expect(mockCreateCollection).toHaveBeenCalledWith('Collection 3', 'vid1');
    });

    it('should handle remove from collection flow', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);

        await user.click(screen.getByText('Add to Collection'));
        await user.click(screen.getByText('Remove From Collection'));

        expect(mockRemoveFromCollection).toHaveBeenCalledWith('col1', 'vid1');
    });

    it('should open tags modal and normalize tags before saving', async () => {
        const user = userEvent.setup();
        render(<VideoCardActions {...defaultProps} />);

        await user.click(screen.getByText('Add Tag'));
        expect(screen.getByTestId('tags-modal')).toBeInTheDocument();

        await user.click(screen.getByText('Save Tags'));

        expect(mockUpdateVideo).toHaveBeenCalledWith('vid1', { tags: ['tag1', 'tag2'] });
    });

    it('should handle player menu selection', async () => {
        const user = userEvent.setup();
        // Render with anchor set to simulate open menu
        const anchor = document.createElement('div');
        render(<VideoCardActions {...defaultProps} playerMenuAnchor={anchor} />);

        // Menu should be open
        expect(screen.getByText('MPV')).toBeInTheDocument();
        expect(screen.getByText('copyUrl')).toBeInTheDocument();

        await user.click(screen.getByText('MPV'));
        expect(mockHandlePlayerSelect).toHaveBeenCalledWith('mpv');
    });

    it('should translate a player label that has a labelKey', async () => {
        const user = userEvent.setup();
        const anchor = document.createElement('div');
        render(
            <VideoCardActions
                {...defaultProps}
                playerMenuAnchor={anchor}
                getAvailablePlayers={() => [{ id: 'system', name: 'System player', labelKey: 'systemPlayer' }]}
            />
        );

        expect(screen.queryByText('System player')).not.toBeInTheDocument();
        await user.click(screen.getByText('systemPlayer'));
        expect(mockHandlePlayerSelect).toHaveBeenCalledWith('system');
    });
});
