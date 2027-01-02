import { Add, Cast, Delete, Lock, LockOpen, Replay, Share, VideoLibrary, Visibility, VisibilityOff } from '@mui/icons-material';
import { Button, Menu, MenuItem, Stack, Tooltip, useMediaQuery, useTheme } from '@mui/material';
import React, { Suspense, useState } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSnackbar } from '../../../contexts/SnackbarContext';
import { useVideo } from '../../../contexts/VideoContext';
import { useAuth } from '../../../contexts/AuthContext';
import { useCloudStorageUrl } from '../../../hooks/useCloudStorageUrl';
import { encodeLocalMediaPath, isHttpUrl, toAbsoluteMediaUrl } from '../../../utils/localMediaPath';
import { useShareVideo } from '../../../hooks/useShareVideo';
import { Video } from '../../../types'; // Add imports
import { getAvailablePlayers, getPlayerUrl } from '../../../utils/playerUtils'; // Import new utils
import VideoKebabMenuButtons from './VideoKebabMenuButtons';
import { isRemoteVideo, videoCan } from '../../../utils/libraryItem';
import { lazyWithRetry } from '../../../utils/lazyWithRetry';

const VideoSourcesDialog = lazyWithRetry(() => import('../../VideoSourcesDialog'), 'video-sources-dialog');

interface VideoActionButtonsProps {
    video: Video;
    onAddToCollection?: () => void;
    onDelete?: () => void;
    isDeleting: boolean;
    isTogglingVisibility?: boolean;
    onToggleVisibility?: () => void;
    isTogglingLock?: boolean;
    onToggleLock?: () => void;
    isReDownloading?: boolean;
    onReDownload?: () => void;
}

const VideoActionButtons: React.FC<VideoActionButtonsProps> = ({
    video,
    onAddToCollection,
    onDelete,
    isDeleting,
    isTogglingVisibility = false,
    onToggleVisibility,
    isTogglingLock = false,
    onToggleLock,
    isReDownloading = false,
    onReDownload
}) => {
    const { t } = useLanguage();
    const { handleShare: shareVideo } = useShareVideo(video);
    const handleShare = videoCan(video, 'canShare') ? shareVideo : undefined;
    const { showSnackbar } = useSnackbar();
    const { userRole } = useAuth();
    const isVisitor = userRole === 'visitor';
    const { incrementView } = useVideo();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const isTouch = useMediaQuery('(hover: none), (pointer: coarse)');
    const [playerMenuAnchor, setPlayerMenuAnchor] = useState<null | HTMLElement>(null);
    // The video it was opened for: the page can move on to the next one meanwhile.
    const [sourcesVideo, setSourcesVideo] = useState<Video | null>(null);
    const mediaType = video.mediaType === 'audio' ? 'audio' : 'video';
    const videoUrl = useCloudStorageUrl(video.videoPath, mediaType);
    const isLocked = video.autoDeleteLocked === 1;

    const getVideoUrl = async (): Promise<string> => {
        // If we have a resolved URL, use it, made absolute for the player
        if (videoUrl) {
            return toAbsoluteMediaUrl(videoUrl);
        }

        // If cloud storage path but URL not loaded yet, try to get it directly
        if (video.videoPath?.startsWith('cloud:')) {
            // Try to get the signed URL directly
            const { getFileUrl } = await import('../../../utils/cloudStorage');
            const cloudUrl = await getFileUrl(video.videoPath, mediaType);
            if (cloudUrl) {
                return cloudUrl;
            }
            // If still not available, return empty string
            return '';
        }

        // Otherwise, construct URL from videoPath
        if (video.videoPath) {
            if (isHttpUrl(video.videoPath)) return video.videoPath;
            const videoPath = video.videoPath.startsWith('/') ? video.videoPath : `/${video.videoPath}`;

            // Always use current origin for external players to ensure accessibility
            // The browser's same-origin policy means videos are served from the same origin
            // when accessed remotely, so window.location.origin is the correct base URL
            return `${window.location.origin}${encodeLocalMediaPath(videoPath)}`;
        }
        // A remote item plays only through the gateway, never its source page.
        return isRemoteVideo(video) ? '' : video.sourceUrl || '';
    };

    const handlePlayerMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setPlayerMenuAnchor(event.currentTarget);
    };

    const handlePlayerMenuClose = () => {
        setPlayerMenuAnchor(null);
    };

    const getSyncVideoUrl = (): string | null => {
        if (videoUrl) return toAbsoluteMediaUrl(videoUrl);

        if (video.videoPath && !video.videoPath.startsWith('cloud:')) {
            if (isHttpUrl(video.videoPath)) return video.videoPath;
            const videoPath = video.videoPath.startsWith('/') ? video.videoPath : `/${video.videoPath}`;
            return `${window.location.origin}${encodeLocalMediaPath(videoPath)}`;
        }

        if (video.sourceUrl && !isRemoteVideo(video)) return video.sourceUrl;

        return null;
    };

    const copyToClipboard = (text: string) => {
        // 1. Try modern Clipboard API (if secure context)
        if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
            navigator.clipboard.writeText(text)
                .then(() => showSnackbar(t('linkCopied'), 'success'))
                .catch((err) => {
                    console.warn('Clipboard writeText failed:', err);
                    // If writeText fails, we inform the user and try fallback
                    fallbackCopy(text);
                });
            return;
        }

        // 2. Fallback for non-secure context or older browsers
        fallbackCopy(text);
    };

    const fallbackCopy = (text: string) => {
        try {
            const textArea = document.createElement("textarea");
            textArea.value = text;

            // Ensure strictly hidden but selectable
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            textArea.style.top = "0";
            textArea.style.opacity = "0";
            textArea.setAttribute('readonly', '');

            document.body.appendChild(textArea);

            // iOS-specific selection
            if (navigator.userAgent.match(/ipad|iphone/i)) {
                const range = document.createRange();
                range.selectNodeContents(textArea);
                const selection = window.getSelection();
                if (selection) {
                    selection.removeAllRanges();
                    selection.addRange(range);
                }
                textArea.setSelectionRange(0, 999999);
            } else {
                textArea.select();
            }

            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);

            if (successful) {
                showSnackbar(t('linkCopied'), 'success');
            } else {
                throw new Error('execCommand returned false');
            }
        } catch (err) {
            console.error('Fallback copy failed:', err);
            // Final fallback: show URL in snackbar/alert for manual copy
            showSnackbar(`${t('copyFailed')}: ${text}`, 'error');
        }
    };

    const handlePlayerSelect = async (player: string) => {
        // Try to get URL synchronously first to preserve user gesture
        let resolvedVideoUrl = getSyncVideoUrl();

        // If we found it synchronously and we're just copying, do it strictly synchronously if possible
        if (resolvedVideoUrl && player === 'copy') {
            copyToClipboard(resolvedVideoUrl);
            handlePlayerMenuClose();
            return;
        }

        if (!resolvedVideoUrl) {
            // Must fetch async - might lose user gesture for clipboard
            resolvedVideoUrl = await getVideoUrl();
        }

        if (!resolvedVideoUrl) {
            showSnackbar(t('error') || 'Video URL not available', 'error');
            handlePlayerMenuClose();
            return;
        }

        if (player === 'copy') {
            copyToClipboard(resolvedVideoUrl);
            handlePlayerMenuClose();
            return;
        }

        // Increment view count since we can't track watch time in external players
        if (videoCan(video, 'canRecordView')) await incrementView(video.id);

        try {
            const playerUrl = getPlayerUrl(player, resolvedVideoUrl, mediaType);

            // Try to open the player URL using a hidden anchor element
            // This prevents navigation away from the page
            const link = document.createElement('a');
            link.href = playerUrl;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Show a message after a short delay
            setTimeout(() => {
                showSnackbar(t('openInExternalPlayer'), 'info');
            }, 500);

        } catch (error) {
            console.error('Error opening player:', error);
            showSnackbar(t('copyFailed'), 'error');
        }

        handlePlayerMenuClose();
    };

    const canPlay = videoCan(video, 'canPlay');
    const handleManageSources = !isVisitor && mediaType === 'video' && videoCan(video, 'canEdit')
        ? () => setSourcesVideo(video)
        : undefined;
    const sourcesDialog = sourcesVideo && !isVisitor && (
        <Suspense fallback={null}>
            <VideoSourcesDialog
                videoId={sourcesVideo.id}
                videoTitle={sourcesVideo.title}
                onClose={() => setSourcesVideo(null)}
            />
        </Suspense>
    );
    const actionButtons = (
        <Stack direction="row" spacing={1}>
            {canPlay && (
                <Tooltip title={t('playWith')} disableHoverListener={isTouch}>
                    <Button
                        variant="outlined"
                        color="inherit"
                        onClick={handlePlayerMenuOpen}
                        sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                    >
                        <Cast />
                    </Button>
                </Tooltip>
            )}
            <Menu
                anchorEl={playerMenuAnchor}
                open={Boolean(playerMenuAnchor)}
                onClose={handlePlayerMenuClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                {getAvailablePlayers().map((player) => (
                    <MenuItem key={player.id} onClick={() => handlePlayerSelect(player.id)}>
                        {player.labelKey ? t(player.labelKey) : player.name}
                    </MenuItem>
                ))}
                <MenuItem onClick={() => handlePlayerSelect('copy')}>{t('copyUrl')}</MenuItem>
            </Menu>

            {handleShare && (
                <Tooltip title={t('share')} disableHoverListener={isTouch}>
                    <Button
                        variant="outlined"
                        color="inherit"
                        onClick={handleShare}
                        sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                    >
                        <Share />
                    </Button>
                </Tooltip>
            )}
            {!isVisitor && (
                <>
                    {onToggleVisibility && (
                        <Tooltip title={video.visibility === 0 ? t('showVideo') : t('hideVideo')} disableHoverListener={isTouch}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={onToggleVisibility}
                                loading={isTogglingVisibility}
                                sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                            >
                                {video.visibility === 0 ? <Visibility /> : <VisibilityOff />}
                            </Button>
                        </Tooltip>
                    )}
                    {onToggleLock && (
                        <Tooltip title={isLocked ? t('unlockVideo') : t('lockVideo')} disableHoverListener={isTouch}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={onToggleLock}
                                loading={isTogglingLock}
                                sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                            >
                                {isLocked ? <Lock /> : <LockOpen />}
                            </Button>
                        </Tooltip>
                    )}
                    {onAddToCollection && (
                        <Tooltip title={t('addToCollection')} disableHoverListener={isTouch}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={() => onAddToCollection()}
                                sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                            >
                                <Add />
                            </Button>
                        </Tooltip>
                    )}
                    {onReDownload && (
                        <Tooltip title={t('redownloadVideo')} disableHoverListener={isTouch}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                aria-label={t('redownloadVideo')}
                                onClick={onReDownload}
                                loading={isReDownloading}
                                sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                            >
                                <Replay />
                            </Button>
                        </Tooltip>
                    )}
                    {handleManageSources && (
                        <Tooltip title={t('videoSourcesTitle')} disableHoverListener={isTouch}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                aria-label={t('videoSourcesTitle')}
                                onClick={handleManageSources}
                                sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'primary.main', borderColor: 'primary.main' } }}
                            >
                                <VideoLibrary />
                            </Button>
                        </Tooltip>
                    )}
                    {onDelete && (
                        <Tooltip title={t('delete')} disableHoverListener={isTouch}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={onDelete}
                                loading={isDeleting}
                                sx={{ minWidth: 'auto', p: 1, color: 'text.secondary', borderColor: 'text.secondary', '&:hover': { color: 'error.main', borderColor: 'error.main' } }}
                            >
                                <Delete />
                            </Button>
                        </Tooltip>
                    )}
                </>
            )}
        </Stack>
    );

    if (isMobile) {
        return (
            <>
                <VideoKebabMenuButtons
                    onPlayWith={canPlay ? (anchor) => setPlayerMenuAnchor(anchor) : undefined}
                    onShare={handleShare}
                    onAddToCollection={onAddToCollection}
                    onDelete={onDelete}
                    isDeleting={isDeleting}
                    isTogglingVisibility={isTogglingVisibility}
                    onToggleVisibility={onToggleVisibility}
                    isTogglingLock={isTogglingLock}
                    onToggleLock={onToggleLock}
                    isReDownloading={isReDownloading}
                    onReDownload={onReDownload}
                    onManageSources={handleManageSources}
                    isLocked={isLocked}
                    video={video}
                />
                <Menu
                    anchorEl={playerMenuAnchor}
                    open={Boolean(playerMenuAnchor)}
                    onClose={handlePlayerMenuClose}
                    anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                    }}
                >
                    {getAvailablePlayers().map((player) => (
                        <MenuItem key={player.id} onClick={() => handlePlayerSelect(player.id)}>
                            {player.labelKey ? t(player.labelKey) : player.name}
                        </MenuItem>
                    ))}
                    <MenuItem onClick={() => handlePlayerSelect('copy')}>{t('copyUrl')}</MenuItem>
                </Menu>
                {sourcesDialog}
            </>
        );
    }

    return <>{actionButtons}{sourcesDialog}</>;
};

export default VideoActionButtons;
