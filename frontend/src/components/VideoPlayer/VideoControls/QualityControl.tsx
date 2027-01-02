import { Check, Close, DeleteOutline, HighQuality } from '@mui/icons-material';
import {
    Box,
    Divider,
    IconButton,
    ListSubheader,
    Menu,
    MenuItem,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material';
import React, { useState, useSyncExternalStore } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSnackbar } from '../../../contexts/SnackbarContext';
import { useVideoVariants, variantRequestErrorCode } from '../../../hooks/useVideoVariants';
import type { VideoVariant, VideoVariantJob, VideoVariantsResponse, VideoVariantUnavailableReason } from '../../../types';
import type { TranslationKey } from '../../../utils/translations';
import { formatSize } from '../../../utils/formatUtils';
import { formatMediaCodec } from '../../../utils/downloadMediaInfo';
import { canBrowserPlay, qualityLabel } from '../../../utils/videoQuality';
import QualityGenerateDialog from './QualityGenerateDialog';

interface QualityControlProps {
    videoId: string;
    data: VideoVariantsResponse;
    /** null while the original plays. */
    selectedVariantId: string | null;
    onSelect: (variantId: string | null) => void;
    durationSeconds?: number | null;
}

const UNAVAILABLE_REASON_KEYS: Partial<Record<VideoVariantUnavailableReason | string, TranslationKey>> = {
    cloud: 'qualityUnavailableCloud',
    mount: 'qualityUnavailableMount',
    notLocal: 'qualityUnavailableNotLocal',
    sourceMissing: 'qualityUnavailableSourceMissing',
    resolutionUnknown: 'qualityUnavailableResolution',
    ffmpegUnavailable: 'qualityUnavailableFfmpeg',
    renaming: 'qualityBusyRenaming',
};

// The control is a node the page builds, so it follows fullscreen itself
// instead of taking the player's state: its menu and dialog must render
// inside the fullscreen element to be seen.
const subscribeFullscreen = (onChange: () => void) => {
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
};
const useFullscreenElement = () =>
    useSyncExternalStore(subscribeFullscreen, () => document.fullscreenElement, () => null);

const isActiveJob = (job: VideoVariantJob) => job.status === 'queued' || job.status === 'running';

/**
 * The menu's arrow keys move between rows and Tab closes it, so a row's own
 * button (delete, cancel) is reached with Right and left with Left. Up and
 * Down from the button carry on from its row.
 */
const focusRowButton = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowRight' || event.target !== event.currentTarget) return;
    const button = event.currentTarget.querySelector<HTMLElement>('button');
    if (!button) return;
    event.preventDefault();
    button.focus();
};

const leaveRowButton = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!['ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.currentTarget.closest<HTMLElement>('[role="menuitem"]')?.focus();
    if (event.key === 'ArrowLeft') event.preventDefault();
};

/**
 * The player's quality menu: the files that exist, added versions included, then (for admins) the
 * lower qualities that can be transcoded, with their progress.
 */
const QualityControl: React.FC<QualityControlProps> = ({
    videoId,
    data,
    selectedVariantId,
    onSelect,
    durationSeconds,
}) => {
    const { t } = useLanguage();
    const { showSnackbar } = useSnackbar();
    const isTouch = useMediaQuery('(hover: none), (pointer: coarse)');
    const fullscreenElement = useFullscreenElement();
    const { generate, cancelJob, deleteVariant } = useVideoVariants(videoId);
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [confirmHeight, setConfirmHeight] = useState<number | null>(null);

    const selectedVariant = data.variants.find((variant) => variant.id === selectedVariantId) ?? null;

    const files = [
        { id: null as string | null, height: data.original.height, fileSize: data.original.fileSize, added: null as VideoVariant | null },
        ...data.variants.map((variant) => ({ id: variant.id as string | null, height: variant.height, fileSize: variant.fileSize, added: variant.kind === 'uploaded' ? variant : null })),
    ].sort((a, b) => (b.height ?? Number.POSITIVE_INFINITY) - (a.height ?? Number.POSITIVE_INFINITY));

    const capabilities = data.capabilities;
    const generatable = data.generatable ?? [];
    const jobs = data.jobs ?? [];
    const unavailableKey = capabilities
        ? capabilities.reason
            ? UNAVAILABLE_REASON_KEYS[capabilities.reason]
            : capabilities.busy
                ? UNAVAILABLE_REASON_KEYS[capabilities.busy]
                : undefined
        : undefined;
    const unavailableText = unavailableKey ? t(unavailableKey) : null;
    const showGenerateSection = Boolean(capabilities) && (generatable.length > 0 || Boolean(capabilities?.reason));
    const confirming = generatable.find((entry) => entry.height === confirmHeight) ?? null;

    const close = () => setAnchor(null);

    const handleSelect = (variantId: string | null) => {
        if (variantId !== (selectedVariant?.id ?? null)) onSelect(variantId);
        close();
    };

    const requestFailedMessage = (error: unknown, height: number) => {
        const code = variantRequestErrorCode(error);
        const details = (error as { response?: { data?: { freeBytes?: number; requiredBytes?: number } } })
            ?.response?.data;
        if (code === 'insufficientSpace' && details?.requiredBytes) {
            return t('qualityInsufficientSpace', {
                required: formatSize(details.requiredBytes),
                free: formatSize(details.freeBytes ?? 0),
            });
        }
        const reasonKey = code ? UNAVAILABLE_REASON_KEYS[code] : undefined;
        return reasonKey ? t(reasonKey) : t('qualityGenerateRequestFailed', { quality: qualityLabel(height) });
    };

    const startGenerating = (height: number) => {
        generate.mutate({ videoId, height }, {
            onError: (error) => showSnackbar(requestFailedMessage(error, height), 'error'),
        });
    };

    const handleDelete = (event: React.MouseEvent, variantId: string, height: number) => {
        event.stopPropagation();
        deleteVariant.mutate({ videoId, variantId }, {
            onError: () => showSnackbar(t('qualityDeleteFailed', { quality: qualityLabel(height) }), 'error'),
        });
    };

    const handleCancel = (event: React.MouseEvent, height: number) => {
        event.stopPropagation();
        cancelJob.mutate({ videoId, height }, {
            onError: () => showSnackbar(t('qualityCancelFailed', { quality: qualityLabel(height) }), 'error'),
        });
    };

    const fileLabel = (height: number | null) => qualityLabel(height) || t('qualityOriginal');

    return (
        <>
            <Tooltip title={t('quality')} disableHoverListener={isTouch}>
                <IconButton
                    onClick={(event) => setAnchor(event.currentTarget)}
                    size="small"
                    color={selectedVariant ? 'primary' : 'default'}
                    aria-label={t('quality')}
                    aria-haspopup="menu"
                >
                    <HighQuality />
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={close}
                container={(fullscreenElement as HTMLElement | null) ?? undefined}
                slotProps={{ list: { dense: true, sx: { minWidth: 220 } } }}
            >
                {files.map((file) => {
                    const selected = file.id === (selectedVariant?.id ?? null);
                    const size = file.fileSize ? formatSize(file.fileSize) : null;
                    const detail = file.id === null
                        ? [t('qualityOriginal'), size].filter(Boolean).join(' · ')
                        : file.added
                            ? [t('qualityAdded'), formatMediaCodec(file.added.videoCodec ?? undefined), size].filter(Boolean).join(' · ')
                            : size;
                    return (
                        <MenuItem
                            key={file.id ?? 'original'}
                            selected={selected}
                            onClick={() => handleSelect(file.id)}
                            onKeyDown={focusRowButton}
                        >
                            <Box sx={{ width: 24, display: 'flex', flexShrink: 0 }}>
                                {selected && <Check fontSize="small" />}
                            </Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 56 }}>
                                {fileLabel(file.height)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1, ml: 1 }}>
                                {detail}
                                {file.added && !canBrowserPlay(file.added) && (
                                    <Typography variant="caption" color="warning.main" component="span" sx={{ display: 'block' }}>
                                        {t('qualityMayNotPlay')}
                                    </Typography>
                                )}
                            </Typography>
                            {/* An added file cannot be made again: it is removed in its own dialog, which asks first. */}
                            {capabilities && file.id !== null && !file.added && (
                                <Tooltip title={t('qualityDeleteVariant')}>
                                    <IconButton
                                        size="small"
                                        edge="end"
                                        aria-label={`${t('qualityDeleteVariant')} ${fileLabel(file.height)}`}
                                        onClick={(event) => handleDelete(event, file.id as string, file.height ?? 0)}
                                        onKeyDown={leaveRowButton}
                                        sx={{ ml: 1 }}
                                    >
                                        <DeleteOutline fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </MenuItem>
                    );
                })}
                {showGenerateSection && <Divider />}
                {showGenerateSection && (
                    <ListSubheader sx={{ lineHeight: '32px', bgcolor: 'transparent' }}>
                        {t('qualityGenerateSection')}
                    </ListSubheader>
                )}
                {showGenerateSection && generatable.length === 0 && unavailableText && (
                    <MenuItem disabled>
                        <Typography variant="body2" color="text.secondary">{unavailableText}</Typography>
                    </MenuItem>
                )}
                {showGenerateSection && generatable.map(({ height }) => {
                    const job = jobs.find((candidate) => candidate.height === height);
                    const label = qualityLabel(height);
                    if (job && isActiveJob(job)) {
                        return (
                            <MenuItem
                                key={height}
                                onClick={(event) => event.stopPropagation()}
                                onKeyDown={focusRowButton}
                                disableRipple
                            >
                                <Box sx={{ width: 24, flexShrink: 0 }} />
                                <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 56 }}>{label}</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1, ml: 1 }}>
                                    {job.status === 'queued'
                                        ? t('qualityQueued')
                                        : t('qualityGenerating', { progress: job.progress })}
                                </Typography>
                                <Tooltip title={t('qualityCancelGeneration')}>
                                    <IconButton
                                        size="small"
                                        edge="end"
                                        aria-label={`${t('qualityCancelGeneration')} ${label}`}
                                        onClick={(event) => handleCancel(event, height)}
                                        onKeyDown={leaveRowButton}
                                        sx={{ ml: 1 }}
                                    >
                                        <Close fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </MenuItem>
                        );
                    }
                    const failed = job?.status === 'failed';
                    const detail = unavailableText
                        ?? (failed ? `${t('qualityGenerateFailed')} · ${t('qualityRetry')}` : t('qualityGenerate'));
                    const item = (
                        <MenuItem
                            key={height}
                            disabled={Boolean(unavailableText)}
                            onClick={() => {
                                if (failed) {
                                    startGenerating(height);
                                } else {
                                    setConfirmHeight(height);
                                    close();
                                }
                            }}
                        >
                            <Box sx={{ width: 24, flexShrink: 0 }} />
                            <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 56 }}>{label}</Typography>
                            <Typography
                                variant="body2"
                                color={failed && !unavailableText ? 'error' : 'text.secondary'}
                                sx={{ flexGrow: 1, ml: 1 }}
                            >
                                {detail}
                            </Typography>
                        </MenuItem>
                    );
                    return failed && job?.error && !unavailableText ? (
                        <Tooltip key={height} title={job.error} placement="left">
                            {item}
                        </Tooltip>
                    ) : item;
                })}
            </Menu>
            {capabilities && confirming && (
                <QualityGenerateDialog
                    open
                    height={confirming.height}
                    sourceHeight={data.original.height}
                    estimatedBytes={confirming.estimatedBytes}
                    durationSeconds={durationSeconds}
                    capabilities={capabilities}
                    container={fullscreenElement}
                    onClose={() => setConfirmHeight(null)}
                    onConfirm={() => {
                        startGenerating(confirming.height);
                        setConfirmHeight(null);
                    }}
                />
            )}
        </>
    );
};

export default QualityControl;
