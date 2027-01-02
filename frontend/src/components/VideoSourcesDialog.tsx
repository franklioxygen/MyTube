import { CloudUpload, DeleteOutline } from '@mui/icons-material';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    IconButton,
    LinearProgress,
    List,
    ListItem,
    Tooltip,
    Typography,
} from '@mui/material';
import axios from 'axios';
import React, { useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSnackbar } from '../contexts/SnackbarContext';
import { useVideoSources } from '../hooks/useVideoSources';
import { variantRequestErrorCode } from '../hooks/useVideoVariants';
import type { VideoSource } from '../types';
import { formatMediaCodec } from '../utils/downloadMediaInfo';
import { formatSize } from '../utils/formatUtils';
import { VIDEO_INPUT_ACCEPT } from '../utils/videoCodecs';
import { canBrowserPlay } from '../utils/videoQuality';
import ConfirmationModal from './ConfirmationModal';
import DialogHeader from './DialogHeader';

interface VideoSourcesDialogProps {
    videoId: string;
    videoTitle: string;
    onClose: () => void;
}

const describeSource = (source: VideoSource): string => [
    `${source.width} × ${source.height}`,
    formatMediaCodec(source.videoCodec ?? undefined),
    source.container.toUpperCase(),
    source.durationSeconds
        ? `${Number(((source.fileSize * 8) / source.durationSeconds / 1_000_000).toFixed(1))} Mbps`
        : undefined,
    formatSize(source.fileSize),
].filter(Boolean).join(' · ');

/** Lists, adds and removes the other versions of a video. For admins; the server checks too. */
const VideoSourcesDialog: React.FC<VideoSourcesDialogProps> = ({ videoId, videoTitle, onClose }) => {
    const { t } = useLanguage();
    const { showSnackbar } = useSnackbar();
    const { query, addSource, removeSource } = useVideoSources(videoId);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [removing, setRemoving] = useState<VideoSource | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const uploadRef = useRef<AbortController | null>(null);
    const uploading = addSource.isPending;
    const sources = query.data?.sources ?? [];

    const addFailedMessage = (failure: unknown): string => {
        if (variantRequestErrorCode(failure) === 'sourceExists') return t('videoSourcesExists');
        // Any other 400 is the server turning the file itself down.
        const status = axios.isAxiosError(failure) ? failure.response?.status : undefined;
        return t(status === 400 ? 'videoSourcesInvalid' : 'videoSourcesAddFailed');
    };

    const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        const controller = new AbortController();
        uploadRef.current = controller;
        setError(null);
        setProgress(0);
        addSource.mutate({ file, signal: controller.signal, onProgress: setProgress }, {
            onSuccess: () => showSnackbar(t('videoSourcesAdded'), 'success'),
            onError: (failure) => {
                if (!axios.isCancel(failure)) setError(addFailedMessage(failure));
            },
        });
    };

    const handleRemove = async () => {
        if (!removing) return;
        try {
            await removeSource.mutateAsync(removing.id);
        } catch (failure) {
            showSnackbar(t('videoSourcesRemoveFailed'), 'error');
            throw failure;
        }
    };

    return (
        <>
            <Dialog open onClose={uploading ? undefined : onClose} maxWidth="sm" fullWidth aria-labelledby="video-sources-title">
                <DialogHeader
                    id="video-sources-title"
                    title={t('videoSourcesTitle')}
                    onClose={onClose}
                    closeDisabled={uploading}
                    closeLabel={t('close')}
                />
                <DialogContent dividers>
                    <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{videoTitle}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {t('videoSourcesDescription')}
                    </Typography>

                    {query.isPending && <CircularProgress size={24} sx={{ display: 'block', mx: 'auto', my: 2 }} />}
                    {query.isError && <Alert severity="error" sx={{ mt: 2 }}>{t('error')}</Alert>}
                    {query.isSuccess && sources.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ my: 2 }}>{t('videoSourcesEmpty')}</Typography>
                    )}
                    <List disablePadding sx={{ mt: 1 }}>
                        {sources.map((source) => {
                            const warnings = source.available
                                ? [
                                    source.durationDiffers && t('videoSourcesDurationDiffers'),
                                    !canBrowserPlay(source) && t('qualityMayNotPlay'),
                                ].filter(Boolean)
                                : [t('videoSourcesMissing')];
                            return (
                                <ListItem key={source.id} disableGutters divider sx={{ gap: 1 }}>
                                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{describeSource(source)}</Typography>
                                        <Typography variant="caption" color="text.secondary" component="div" sx={{ overflowWrap: 'anywhere' }}>
                                            {source.originalName}
                                        </Typography>
                                        {warnings.map((warning) => (
                                            <Typography key={String(warning)} variant="caption" color="warning.main" component="div">
                                                {warning}
                                            </Typography>
                                        ))}
                                    </Box>
                                    <Tooltip title={t('videoSourcesRemove')}>
                                        <IconButton
                                            color="error"
                                            aria-label={`${t('videoSourcesRemove')} ${source.originalName}`}
                                            onClick={() => setRemoving(source)}
                                        >
                                            <DeleteOutline />
                                        </IconButton>
                                    </Tooltip>
                                </ListItem>
                            );
                        })}
                    </List>

                    {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                    {uploading && (
                        <Box sx={{ mt: 2 }}>
                            <LinearProgress variant={progress < 100 ? 'determinate' : 'indeterminate'} value={progress} />
                            <Typography variant="caption" color="text.secondary">
                                {progress < 100 ? `${t('uploading')} ${progress}%` : t('videoSourcesChecking')}
                            </Typography>
                        </Box>
                    )}
                    <input ref={inputRef} type="file" hidden accept={VIDEO_INPUT_ACCEPT} onChange={handleFile} data-testid="video-source-input" />
                </DialogContent>
                <DialogActions>
                    {/* Once the server has the whole file, aborting would only hide what it decides. */}
                    {uploading && <Button disabled={progress >= 100} onClick={() => uploadRef.current?.abort()}>{t('cancel')}</Button>}
                    <Button
                        variant="contained"
                        startIcon={<CloudUpload />}
                        loading={uploading}
                        loadingPosition="start"
                        onClick={() => inputRef.current?.click()}
                    >
                        {t('videoSourcesAdd')}
                    </Button>
                </DialogActions>
            </Dialog>
            <ConfirmationModal
                isOpen={removing !== null}
                onClose={() => setRemoving(null)}
                onConfirm={handleRemove}
                title={t('videoSourcesRemove')}
                message={t('videoSourcesRemoveConfirm', { name: removing?.originalName ?? '' })}
                confirmText={t('delete')}
                cancelText={t('cancel')}
                isDanger
            />
        </>
    );
};

export default VideoSourcesDialog;
