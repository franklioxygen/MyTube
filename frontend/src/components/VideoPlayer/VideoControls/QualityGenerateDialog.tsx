import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Typography,
} from '@mui/material';
import React from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import type { VideoVariantCapabilities } from '../../../types';
import { formatDuration, formatSize } from '../../../utils/formatUtils';
import { qualityLabel } from '../../../utils/videoQuality';

interface QualityGenerateDialogProps {
    open: boolean;
    height: number;
    sourceHeight: number | null;
    estimatedBytes: number | null;
    durationSeconds?: number | null;
    capabilities: VideoVariantCapabilities;
    container?: Element | null;
    onClose: () => void;
    onConfirm: () => void;
}

/**
 * Confirms a transcode. The space check uses the server's threshold (the
 * source size plus a margin), not the estimate, and says so.
 */
const QualityGenerateDialog: React.FC<QualityGenerateDialogProps> = ({
    open,
    height,
    sourceHeight,
    estimatedBytes,
    durationSeconds,
    capabilities,
    container,
    onClose,
    onConfirm,
}) => {
    const { t } = useLanguage();
    const quality = qualityLabel(height);
    const { freeBytes, requiredBytes } = capabilities;
    const insufficientSpace = freeBytes !== null && requiredBytes !== null && freeBytes < requiredBytes;

    return (
        <Dialog open={open} onClose={onClose} container={container ?? undefined} maxWidth="xs" fullWidth>
            <DialogTitle>{t('qualityGenerateTitle', { quality })}</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    {t('qualityGenerateDescription', { source: qualityLabel(sourceHeight) || t('qualityOriginal'), quality })}
                </DialogContentText>
                <Typography component="ul" variant="body2" color="text.secondary" sx={{ pl: 2.5, mt: 1.5, mb: 0 }}>
                    {estimatedBytes !== null && (
                        <li>{t('qualityGenerateEstimate', { size: formatSize(estimatedBytes) })}</li>
                    )}
                    <li>{t('qualityGenerateBackground')}</li>
                    {durationSeconds ? (
                        <li>{t('qualityGenerateDuration', { duration: formatDuration(durationSeconds) })}</li>
                    ) : null}
                </Typography>
                {insufficientSpace && (
                    <Typography variant="body2" color="error" sx={{ mt: 1.5 }} role="alert">
                        {t('qualityInsufficientSpace', {
                            required: formatSize(requiredBytes),
                            free: formatSize(freeBytes),
                        })}
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t('cancel')}</Button>
                <Button onClick={onConfirm} variant="contained" disabled={insufficientSpace}>
                    {t('qualityGenerateConfirm')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default QualityGenerateDialog;
