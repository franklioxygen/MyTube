import { useAuthorProfile } from '../../hooks/useAuthorProfile';
import AuthorAvatarEditor from '../../components/AuthorAvatarEditor';
import { useAuth } from '../../contexts/AuthContext';
import { Box, CircularProgress, Container } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import ConfirmationModal from '../../components/ConfirmationModal';
import TagsModal from '../../components/TagsModal';
import { TagsSidebar } from '../../components/TagsSidebar';
import { useCollection } from '../../contexts/CollectionContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { useVideo } from '../../contexts/VideoContext';
import { useCloudStorageUrl } from '../../hooks/useCloudStorageUrl';
import { useSettings } from '../../hooks/useSettings';
import { useVideoSort } from '../../hooks/useVideoSort';
import { useFavoriteAuthors } from '../../hooks/useFavoriteAuthors';
import AuthorVideosContent from './AuthorVideosContent';
import AuthorVideosHeader from './AuthorVideosHeader';
import { useAuthorTagFilter } from './useAuthorTagFilter';
import { useAuthorVideoActions } from './useAuthorVideoActions';
import { getAuthorVideos, getVideoCountLabel } from './utils';
import { viewportHeight } from '../../utils/viewportUnits';
import { isRemoteVideo } from '../../utils/libraryItem';

const AUTHOR_SORT_STORAGE_SLOT = 'authorSortOption';

const AuthorVideosPage: React.FC = () => {
    const { t } = useLanguage();
    const { loginRequired, userRole } = useAuth();
    const [editingAvatar, setEditingAvatar] = useState(false);
    const { authorName } = useParams<{ authorName: string }>();
    const { videos, loading, deleteVideo, availableTags: globalAvailableTags, updateVideo } = useVideo();
    const { collections, createCollection, addToCollection } = useCollection();
    const { showSnackbar } = useSnackbar();
    const navigate = useNavigate();
    const { data: settings, isLoading: settingsLoading } = useSettings();
    const {
        isFavorite: isFavoriteAuthor,
        toggle: toggleFavoriteAuthor,
        refreshMetadata: refreshFavoriteAuthorMetadata,
        isToggling: isFavoriteToggling,
    } = useFavoriteAuthors();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const authorVideos = useMemo(
        () => getAuthorVideos(videos, authorName),
        [videos, authorName]
    );
    const nativeAuthorVideos = useMemo(
        () => authorVideos.filter((video) => !isRemoteVideo(video)),
        [authorVideos]
    );
    const authorDisplayName = authorVideos[0]?.author || authorName || '';
    const showTagsOnThumbnail = settings?.showTagsOnThumbnail ?? true;

    const {
        availableTags,
        selectedTags,
        commonTags,
        videosFilteredByTags,
        handleTagToggle
    } = useAuthorTagFilter(authorVideos);

    const {
        sortedVideos,
        sortOption,
        sortAnchorEl,
        handleSortClick,
        handleSortClose
    } = useVideoSort({
        videos: videosFilteredByTags,
        defaultSort: settings?.defaultSort,
        storageKey: AUTHOR_SORT_STORAGE_SLOT
    });

    const videoAvatarPath = useMemo(
        () => authorVideos.find((video) => video.authorAvatarPath)?.authorAvatarPath ?? null,
        [authorVideos]
    );
    const authorProfile = useAuthorProfile(authorDisplayName, !videoAvatarPath && !loading);
    const authorAvatarPath = videoAvatarPath ?? (authorProfile.canManage ? authorProfile.data?.effectiveAvatarPath : null);
    const avatarUrl = useCloudStorageUrl(authorAvatarPath, 'thumbnail') ?? null;
    const favoriteAuthorDraft = useMemo(() => ({
        author: authorDisplayName,
        displayName: authorDisplayName,
        avatarPath: authorVideos.find((video) => video.authorAvatarPath)?.authorAvatarPath,
        channelUrl: authorVideos.find((video) => video.channelUrl)?.channelUrl,
    }), [authorDisplayName, authorVideos]);
    const refreshedFavoriteAuthor = useRef<string | null>(null);

    useEffect(() => {
        if (
            authorVideos.length > 0 &&
            isFavoriteAuthor(authorDisplayName) &&
            refreshedFavoriteAuthor.current !== authorDisplayName
        ) {
            refreshedFavoriteAuthor.current = authorDisplayName;
            refreshFavoriteAuthorMetadata(favoriteAuthorDraft);
        }
    }, [authorDisplayName, authorVideos.length, favoriteAuthorDraft, isFavoriteAuthor, refreshFavoriteAuthorMetadata]);

    const actions = useAuthorVideoActions({
        authorDisplayName,
        // Delete, tag and collection actions act on this instance's videos.
        authorVideos: nativeAuthorVideos,
        commonTags,
        collections,
        deleteVideo,
        updateVideo,
        createCollection,
        addToCollection,
        showSnackbar,
        t,
        navigateHome: () => navigate('/')
    });

    const videoCountLabel = useMemo(
        () => getVideoCountLabel(authorVideos.length, sortedVideos.length, selectedTags.length, t('videos')),
        [authorVideos.length, selectedTags.length, sortedVideos.length, t]
    );

    // Wait for settings so the saved default sort applies on first paint.
    if (loading || settingsLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: viewportHeight(50) }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'stretch' }}>
                <TagsSidebar
                    isSidebarOpen={isSidebarOpen}
                    availableTags={availableTags}
                    selectedTags={selectedTags}
                    onTagToggle={handleTagToggle}
                />

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <AuthorVideosHeader
                        onEditAvatar={!loginRequired || userRole === 'admin' ? () => setEditingAvatar(true) : undefined}
                        editAvatarLabel={t(avatarUrl ? 'authorAvatarChange' : 'authorAvatarSet')}
                        authorDisplayName={authorDisplayName}
                        unknownAuthorLabel={t('unknownAuthor')}
                        avatarUrl={avatarUrl}
                        videoCountLabel={videoCountLabel}
                        hasVideos={authorVideos.length > 0}
                        // Tag, collection and delete act on this instance's videos only.
                        canManageVideos={nativeAuthorVideos.length > 0}
                        isBusy={actions.isCreatingCollection || actions.isDeleting}
                        addTagsLabel={t('addTags')}
                        createCollectionTooltip={t('createCollectionFromAuthorTooltip')}
                        deleteAuthorLabel={t('deleteAuthor')}
                        sortOption={sortOption}
                        sortAnchorEl={sortAnchorEl}
                        onSortClick={handleSortClick}
                        onSortClose={handleSortClose}
                        onToggleSidebar={() => {
                            setIsSidebarOpen((prev) => !prev);
                        }}
                        onOpenTagsModal={actions.openTagsModal}
                        onOpenCreateCollectionModal={actions.openCreateCollectionModal}
                        onOpenDeleteModal={actions.openDeleteModal}
                        isFavorite={isFavoriteAuthor(authorDisplayName)}
                        onToggleFavorite={() => toggleFavoriteAuthor(favoriteAuthorDraft)}
                        favoriteLabel={t('favoriteAuthor')}
                        unfavoriteLabel={t('unfavorite')}
                        favoriteDisabled={isFavoriteToggling}
                    />

                    <AuthorVideosContent
                        authorVideosLength={authorVideos.length}
                        sortedVideos={sortedVideos}
                        noVideosMessage={t('noVideosForAuthor')}
                        noFilteredVideosMessage={t('noVideosFoundMatching')}
                        showTagsOnThumbnail={showTagsOnThumbnail}
                        onDeleteVideo={deleteVideo}
                    />
                </Box>
            </Box>

            {editingAvatar && <AuthorAvatarEditor key={authorDisplayName} author={authorDisplayName} onClose={() => setEditingAvatar(false)} />}

            <ConfirmationModal
                isOpen={actions.isDeleteModalOpen}
                onClose={actions.closeDeleteModal}
                onConfirm={actions.handleDeleteAuthor}
                title={t('deleteAuthor')}
                message={t('deleteAuthorConfirmation', { author: authorDisplayName || '' })}
                confirmText={actions.isDeleting ? t('deleting') : t('delete')}
                cancelText={t('cancel')}
                isDanger={true}
            />

            <ConfirmationModal
                isOpen={actions.isCreateCollectionModalOpen}
                onClose={actions.closeCreateCollectionModal}
                onConfirm={actions.handleCreateCollectionFromAuthor}
                title={actions.createCollectionModalTitle}
                message={actions.createCollectionMessage}
                confirmText={actions.isCreatingCollection ? t('creatingCollection') : t('create')}
                cancelText={t('cancel')}
                isDanger={false}
            />

            <TagsModal
                open={actions.isTagsModalOpen}
                onClose={actions.closeTagsModal}
                identityKey={`author:${authorName ?? authorDisplayName}`}
                videoTags={commonTags}
                availableTags={globalAvailableTags}
                onSave={actions.handleSaveAuthorTags}
            />
        </Container>
    );
};

export default AuthorVideosPage;
