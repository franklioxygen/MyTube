import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControl,
    LinearProgress,
    MenuItem,
    Select,
    Tooltip,
    Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSettingsJobPolling } from '../../hooks/useSettingsJobPolling';
import { Settings } from '../../types';
import { api } from '../../utils/apiClient';
import {
    MEDIA_SERVER_EXPORT_OPTIONS,
    MediaServerExportJob,
    getMediaServerExportErrorMessage,
    mediaServerExportJobUrl,
} from './filenameTemplateShared';
import { SETTINGS_CONTROL_MAX_WIDTH } from './settingsLayout';

interface MediaServerExportSettingsProps {
    settings: Settings;
    onChange: (field: keyof Settings, value: any) => void;
    // True when the current filename template produces a Season/Episode-style
    // layout, which media servers expect for NFO export.
    recommendedTvLayout: boolean;
}


/**
 * Media-server export mode selector plus the rebuild/cleanup job runner.
 * Owns the export job state and its polling; the parent only supplies the
 * saved settings and whether the active template yields a TV-style layout.
 */
const MediaServerExportSettings: React.FC<MediaServerExportSettingsProps> = ({
    settings,
    onChange,
    recommendedTvLayout,
}) => {
    const { t } = useLanguage();
    const [exportConfirmOpen, setExportConfirmOpen] = useState(false);
    const [exportJob, setExportJob] = useState<MediaServerExportJob | null>(null);
    const [exportError, setExportError] = useState<string | null>(null);
    const [startingExport, setStartingExport] = useState(false);

    useSettingsJobPolling(exportJob, mediaServerExportJobUrl, setExportJob);

    const handleStartMediaServerExportRebuild = async () => {
        setStartingExport(true);
        setExportError(null);
        const mode = settings.mediaServerExportMode || 'off';
        try {
            const res = await api.post<{
                jobId: string;
                status: string;
                total: number;
                processed: number;
                succeeded: number;
                skipped: number;
                failed: number;
                action: 'rebuild' | 'cleanup';
                mode: 'off' | 'nfo' | 'nfo_and_source_json';
            }>(
                '/settings/media-server-export/rebuild',
                { mediaServerExportMode: mode }
            );
            const jobData = res.data;
            setExportJob({
                id: jobData.jobId,
                status: jobData.status as any,
                lockedAt: Date.now(),
                mode: jobData.mode,
                action: jobData.action,
                total: jobData.total,
                processed: jobData.processed,
                succeeded: jobData.succeeded,
                skipped: jobData.skipped,
                failed: jobData.failed,
                items: [],
            });
            setExportConfirmOpen(false);
        } catch (e: unknown) {
            setExportError(getMediaServerExportErrorMessage(e, mode, t));
        } finally {
            setStartingExport(false);
        }
    };

    const isExportRunning = exportJob?.status === 'running';
    const isExportComplete = exportJob?.status === 'completed';
    const exportMode = settings.mediaServerExportMode || 'off';
    const exportAction = exportMode === 'off' ? 'cleanup' : 'rebuild';
    const activeExportAction = exportJob?.action || exportAction;

    return (
        <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom id="media-server-export-mode-label">
                {t('mediaServerExportMode')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {exportMode === 'off'
                    ? t('mediaServerExportModeOffDescription')
                    : t('mediaServerExportModeDescription')}
            </Typography>

            <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                {/* The section heading above names this select. */}
                <Select
                    labelId="media-server-export-mode-label"
                    id="media-server-export-mode"
                    value={settings.mediaServerExportMode || 'off'}
                    onChange={(e) => onChange('mediaServerExportMode', e.target.value)}
                >
                    {MEDIA_SERVER_EXPORT_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                            {t(opt.labelKey)}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            {(settings.mediaServerExportMode || 'off') !== 'off' && !recommendedTvLayout && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                    {t('mediaServerExportRecommendedLayoutWarning')}
                </Alert>
            )}

            {exportMode === 'off' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                    {t('mediaServerExportCleanupHint')}
                </Alert>
            )}

            {exportError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {exportError}
                </Alert>
            )}

            {isExportRunning && exportJob && (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" sx={{ mb: 0.75 }}>
                        {t(activeExportAction === 'cleanup'
                            ? 'mediaServerExportCleanupRunning'
                            : 'mediaServerExportRebuildRunning')} {exportJob.processed}/{exportJob.total}
                        {exportJob.currentTitle && ` – ${exportJob.currentTitle}`}
                    </Typography>
                    <LinearProgress
                        variant="determinate"
                        value={exportJob.total > 0 ? (exportJob.processed / exportJob.total) * 100 : 0}
                    />
                </Box>
            )}

            {isExportComplete && exportJob && (
                <Alert severity="success" sx={{ mt: 2 }}>
                    {t(activeExportAction === 'cleanup'
                        ? 'mediaServerExportCleanupComplete'
                        : 'mediaServerExportRebuildComplete')} –{' '}
                    {t(activeExportAction === 'cleanup'
                        ? 'mediaServerExportCleanupSummary'
                        : 'mediaServerExportRebuildSummary')
                        .replace('{succeeded}', String(exportJob.succeeded))
                        .replace('{skipped}', String(exportJob.skipped))
                        .replace('{failed}', String(exportJob.failed))}
                    {exportJob.sweptFiles && exportJob.sweptFiles > 0
                        ? ` ${t('mediaServerExportSweptSummary').replace('{count}', String(exportJob.sweptFiles))}`
                        : ''}
                </Alert>
            )}

            <Tooltip
                title={
                    isExportRunning
                            ? t('mediaServerExportRebuildDisabledRunning')
                            : ''
                }
                disableHoverListener={!isExportRunning}
            >
                <span>
                    <Button
                        variant="outlined"
                        color={exportAction === 'cleanup' ? 'error' : 'primary'}
                        onClick={() => setExportConfirmOpen(true)}
                        disabled={isExportRunning}
                        sx={{ mt: 2 }}
                    >
                        {t(exportAction === 'cleanup'
                            ? 'mediaServerExportCleanup'
                            : 'mediaServerExportRebuild')}
                    </Button>
                </span>
            </Tooltip>

            <Dialog
                open={exportConfirmOpen}
                onClose={() => {
                    if (!startingExport) {
                        setExportConfirmOpen(false);
                    }
                }}
                disableEscapeKeyDown={startingExport}
            >
                <DialogTitle>{t(exportAction === 'cleanup'
                    ? 'mediaServerExportCleanupConfirmTitle'
                    : 'mediaServerExportRebuildConfirmTitle')}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {t(exportAction === 'cleanup'
                            ? 'mediaServerExportCleanupConfirmBody'
                            : 'mediaServerExportRebuildConfirmBody')}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setExportConfirmOpen(false)} disabled={startingExport}>{t('cancel')}</Button>
                    <Button
                        onClick={() => { void handleStartMediaServerExportRebuild(); }}
                        color={exportAction === 'cleanup' ? 'error' : 'primary'}
                        variant="contained"
                        loading={startingExport}
                        loadingPosition="start"
                    >
                        {t(exportAction === 'cleanup'
                            ? 'mediaServerExportCleanup'
                            : 'mediaServerExportRebuild')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default MediaServerExportSettings;
