
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Home from '../Home';

const mockSetSearchParams = vi.fn();
const mockNavigate = vi.fn();
const mockHandleViewModeChange = vi.fn();
let mockViewMode = 'all-videos';
let mockPathname = '/';
vi.mock('react-router', () => ({
    useSearchParams: () => [new URLSearchParams(), mockSetSearchParams],
    useLocation: () => ({ pathname: mockPathname }),
    useNavigate: () => mockNavigate,
}));

vi.mock('../../contexts/AuthContext', () => ({
    useAuth: () => ({ userRole: 'visitor', loginRequired: true, checkingAuth: false }),
}));
vi.mock('../../contexts/SnackbarContext', () => ({
    useSnackbar: () => ({ showSnackbar: vi.fn() }),
}));

vi.mock('../../contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (key: string) => key }),
}));

// Mock useVideo
const mockUseVideoReturn = {
    videos: [],
    loading: false,
    error: null as string | null,
    availableTags: [],
    selectedTags: [] as string[],
    handleTagToggle: vi.fn(),
    clearSelectedTags: vi.fn(),
    deleteVideo: vi.fn(),
    deleteVideos: vi.fn(),
};

vi.mock('../../contexts/VideoContext', () => ({
    useVideo: () => mockUseVideoReturn,
}));

vi.mock('../../contexts/CollectionContext', () => ({
    useCollection: () => ({ collections: [] }),
}));

vi.mock('../../hooks/useViewMode', () => ({
    useViewMode: () => ({ viewMode: mockViewMode, handleViewModeChange: mockHandleViewModeChange }),
}));

vi.mock('../../hooks/useHomeSettings', () => ({
    useHomeSettings: () => ({
        isSidebarOpen: true,
        itemsPerPage: 20,
        infiniteScroll: false,
        videoColumns: 4,
        defaultSort: 'date_desc',
        showTagsOnThumbnail: true,
        settingsLoaded: true,
        handleSidebarToggle: vi.fn(),
    }),
}));

vi.mock('../../hooks/useGridLayout', () => ({
    useGridLayout: () => ({ xs: 12, sm: 6, lg: 4, xl: 3 }),
}));

const mockUseVideoFiltering = vi.fn().mockReturnValue([] as any[]);
vi.mock('../../hooks/useVideoFiltering', () => ({
    useVideoFiltering: (props: any) => mockUseVideoFiltering(props),
}));

const mockUseVideoSort = vi.fn((props: any) => ({
    sortedVideos: [],
    sortOption: 'date_desc',
    sortAnchorEl: null,
    handleSortClick: vi.fn(),
    handleSortClose: vi.fn(),
    onSortChange: props.onSortChange, // Ensure onSortChange is passed through
}));

vi.mock('../../hooks/useVideoSort', () => ({
    useVideoSort: (props: any) => mockUseVideoSort(props),
}));

vi.mock('../../hooks/useHomePagination', () => ({
    useHomePagination: () => ({
        page: 1,
        totalPages: 1,
        displayedVideos: [],
        handlePageChange: vi.fn(),
    }),
}));

vi.mock('../../hooks/useSettings', () => ({
    useSettings: () => ({
        data: {
            authorTags: [],
            collectionTags: [],
        },
        isLoading: false,
        error: null,
    }),
}));

// Mock child components
vi.mock('../../components/ConfirmationModal', () => ({
    default: ({ isOpen, onConfirm, onClose }: { isOpen: boolean; onConfirm: () => void; onClose: () => void }) => (
        isOpen ? (
            <div>
                <button data-testid="confirm-delete" onClick={onConfirm}>Confirm Delete</button>
                <button data-testid="cancel-delete" onClick={onClose}>Cancel Delete</button>
            </div>
        ) : null
    ),
}));
vi.mock('../../components/HomeHeader', () => ({
    HomeHeader: ({
        onDeleteFilteredClick,
        onViewModeChange,
    }: {
        onDeleteFilteredClick: () => void;
        onViewModeChange: (mode: string) => void;
    }) => (
        <div>
            <button data-testid="delete-filtered-btn" onClick={onDeleteFilteredClick}>Delete Filtered</button>
            <button data-testid="switch-to-favorite" onClick={() => onViewModeChange('favorite')}>
                Favorite
            </button>
            <button data-testid="switch-to-collections" onClick={() => onViewModeChange('collections')}>
                Collections
            </button>
            <button data-testid="switch-to-all-videos" onClick={() => onViewModeChange('all-videos')}>
                All Videos
            </button>
        </div>
    ),
}));
vi.mock('../FavoritePage', () => ({
    default: () => <div data-testid="FavoritePage" />,
}));
vi.mock('../../components/HomeSidebar', () => ({
    HomeSidebar: ({ onTagToggle }: { onTagToggle: (tag: string) => void }) => (
        <div data-testid="HomeSidebar">
            <button data-testid="sidebar-tag-toggle" onClick={() => onTagToggle('tag1')}>
                Toggle Tag
            </button>
        </div>
    ),
}));
vi.mock('../../components/LCPImagePreloader', () => ({
    LCPImagePreloader: () => <div data-testid="LCPImagePreloader" />,
}));
vi.mock('../../components/VideoGrid', () => ({
    VideoGrid: () => <div data-testid="VideoGrid" />,
}));

describe('Home Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset mocks to default
        mockUseVideoReturn.loading = false;
        mockUseVideoReturn.error = null;
        mockUseVideoReturn.videos = [];
        mockUseVideoReturn.selectedTags = [];
        mockViewMode = 'all-videos';
        mockPathname = '/';

        // Reset specific mocks if needed
        mockUseVideoSort.mockClear();
        mockHandleViewModeChange.mockClear();
        mockNavigate.mockClear();
        // Since we defined mockUseVideoSort with a specific implementation that returns an object, 
        // mockClear clears the call history but keeps the implementation.
        // mockClear clears the call history but keeps the implementation.
        mockSetSearchParams.mockClear();
        mockUseVideoFiltering.mockClear();
        mockUseVideoFiltering.mockReturnValue([]);
    });

    const renderHome = () => {
        const theme = createTheme();
        return render(
            <ThemeProvider theme={theme}>
                <Home />
            </ThemeProvider>
        );
    };

    it('navigates to /favorites when switching to Favorite from /collections', () => {
        mockPathname = '/collections';
        mockViewMode = 'collections';
        mockUseVideoReturn.videos = [{ id: '1' }] as any;

        renderHome();
        fireEvent.click(screen.getByTestId('switch-to-favorite'));

        expect(mockHandleViewModeChange).toHaveBeenCalledWith('favorite');
        expect(mockNavigate).toHaveBeenCalledWith('/favorites');
    });

    it('navigates home when leaving /collections for a non-favorite tab', () => {
        mockPathname = '/collections';
        mockViewMode = 'collections';
        mockUseVideoReturn.videos = [{ id: '1' }] as any;

        renderHome();
        fireEvent.click(screen.getByTestId('switch-to-all-videos'));

        expect(mockHandleViewModeChange).toHaveBeenCalledWith('all-videos');
        expect(mockNavigate).toHaveBeenCalledWith('/?page=1');
    });

    it('navigates to /collections when switching to Collections from /favorites', () => {
        mockPathname = '/favorites';
        mockViewMode = 'favorite';
        mockUseVideoReturn.videos = [{ id: '1' }] as any;

        renderHome();
        fireEvent.click(screen.getByTestId('switch-to-collections'));

        expect(mockHandleViewModeChange).toHaveBeenCalledWith('collections');
        expect(mockNavigate).toHaveBeenCalledWith('/collections');
    });

    it('loads the favorites view on demand while the rest of the page stays up', async () => {
        mockPathname = '/favorites';
        mockViewMode = 'favorite';
        mockUseVideoReturn.videos = [{ id: '1' }] as any;

        renderHome();

        // The header is outside the favorites view's own Suspense boundary.
        expect(screen.getByTestId('switch-to-collections')).toBeInTheDocument();
        expect(await screen.findByTestId('FavoritePage')).toBeInTheDocument();
    });

    it('renders loading skeleton when loading and no videos', () => {
        mockUseVideoReturn.loading = true;
        renderHome();
        expect(screen.getByTestId('home-loading-skeleton')).toBeInTheDocument();
    });

    it('renders error message when error and no videos', () => {
        mockUseVideoReturn.error = 'Test Error';
        renderHome();
        expect(screen.getByText('Test Error')).toBeInTheDocument();
    });

    it('renders no videos message when not loading, no error, and no videos', () => {
        renderHome();
        expect(screen.getByText('noVideosYet')).toBeInTheDocument();
    });

    it('tells the filter a visitor is signed in, so History reads this device', () => {
        renderHome();
        expect(mockUseVideoFiltering).toHaveBeenCalledWith(
            expect.objectContaining({ isVisitor: true })
        );
    });

    it('renders main content when videos exist', () => {
        // We need to trick the component to think videos exist
        // The component checks `videoArray.length > 0` directly from useVideo
        // AND also uses other hooks.
        // We mocked useVideoFiltering and useVideoSort and useHomePagination
        // to return empty arrays, but the conditional rendering for 'noVideosYet'
        // depends on `videoArray` from useVideo only.

        mockUseVideoReturn.videos = [{ id: '1' }] as any;

        renderHome();

        expect(screen.getByTestId('delete-filtered-btn')).toBeInTheDocument(); // HomeHeader
        expect(screen.getByTestId('HomeSidebar')).toBeInTheDocument();
        expect(screen.getByTestId('VideoGrid')).toBeInTheDocument();
    });

    it('switches to All Videos when a home sidebar tag is toggled', () => {
        mockViewMode = 'collections';
        mockUseVideoReturn.videos = [{ id: '1', tags: ['tag1'] }] as any;

        renderHome();

        fireEvent.click(screen.getByTestId('sidebar-tag-toggle'));

        expect(mockHandleViewModeChange).toHaveBeenCalledWith('all-videos');
        expect(mockUseVideoReturn.handleTagToggle).toHaveBeenCalledWith('tag1');
    });

    it('handles delete filtered videos flow', async () => {
        const mockVideos = [
            { id: '1', tags: ['tag1'] },
            { id: '2', tags: ['tag2'] },
            { id: '3', tags: ['tag1', 'tag2'] }
        ];
        mockUseVideoReturn.videos = mockVideos as any;
        mockUseVideoReturn.selectedTags = ['tag1'];

        // Mock useVideoFiltering to return something so logical flow holds (though Home logic uses videoArray filter implicitly for count)
        // Actually Home uses videoArray.filter internally for the delete logic, independent of useVideoFiltering hook result which is for display.

        // Return matching videos (1 and 3 have 'tag1')
        mockUseVideoFiltering.mockReturnValue([mockVideos[0], mockVideos[2]]);

        renderHome();

        // Open modal
        const deleteBtn = screen.getByTestId('delete-filtered-btn');
        fireEvent.click(deleteBtn);

        // Confirm delete
        const confirmBtn = await screen.findByTestId('confirm-delete');
        fireEvent.click(confirmBtn);

        // Expect deleteVideos to be called with IDs of videos having 'tag1'
        // Vid 1 has tag1. Vid 2 has tag2. Vid 3 has tag1, tag2.
        // So Vid 1 and Vid 3 should be deleted.
        expect(mockUseVideoReturn.deleteVideos).toHaveBeenCalledWith(['1', '3']);
    });

    it('deletes only filtered videos from this instance', async () => {
        const mockVideos = [
            { id: '1', tags: ['tag1'] },
            {
                id: 'fed_1',
                tags: ['tag1'],
                origin: { kind: 'remote', instanceId: 'peer', instanceName: 'NAS' },
                capabilities: { canPlay: true, canDelete: false },
            },
        ];
        mockUseVideoReturn.videos = mockVideos as any;
        mockUseVideoReturn.selectedTags = ['tag1'];
        mockUseVideoFiltering.mockReturnValue(mockVideos);

        renderHome();
        fireEvent.click(screen.getByTestId('delete-filtered-btn'));
        fireEvent.click(await screen.findByTestId('confirm-delete'));

        // The remote match is managed on its own instance.
        expect(mockUseVideoReturn.deleteVideos).toHaveBeenCalledWith(['1']);
    });

    it('closes the delete filtered videos modal', async () => {
        const mockVideos = [{ id: '1', tags: ['tag1'] }];
        mockUseVideoReturn.videos = mockVideos as any;
        mockUseVideoReturn.selectedTags = ['tag1'];

        renderHome();

        // Open modal
        fireEvent.click(screen.getByTestId('delete-filtered-btn'));
        expect(await screen.findByTestId('cancel-delete')).toBeInTheDocument();

        // Close modal
        fireEvent.click(screen.getByTestId('cancel-delete'));
        expect(screen.queryByTestId('cancel-delete')).not.toBeInTheDocument();
    });

    it('leaves the page reset on sort change to useVideoSort', () => {
        mockUseVideoReturn.videos = [{ id: '1' }] as any;
        renderHome();

        const { onSortChange, storageKey } = mockUseVideoSort.mock.calls[0][0];

        expect(storageKey).toBe('homeSortOption');
        // useVideoSort drops `page` in the same URL update as the new sort. A
        // second setSearchParams from here would start from the same stale
        // params and one of the two updates would be lost.
        expect(onSortChange).toBeUndefined();
    });
});
