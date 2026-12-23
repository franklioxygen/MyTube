import { Close } from '@mui/icons-material';
import { Box, Button, IconButton, Typography, useMediaQuery } from '@mui/material';
import React from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { overlay } from '../../../theme/colors';

interface QualityStallNoticeProps {
    /** The lower quality on offer, such as "480P". */
    quality: string;
    onSwitch: () => void;
    onDismiss: () => void;
}

// Clicks on the picture toggle playback, so nothing pressed here may reach it.
const stop = (event: React.SyntheticEvent) => event.stopPropagation();

/**
 * Offers a lower quality while playback keeps stalling. Drawn inside the
 * player so that it shows in fullscreen, and at the top, clear of the control
 * bar and the SponsorBlock notice.
 */
const QualityStallNotice: React.FC<QualityStallNoticeProps> = ({ quality, onSwitch, onDismiss }) => {
    const { t } = useLanguage();
    const isTouch = useMediaQuery('(hover: none), (pointer: coarse)');
    const size = isTouch ? 44 : 32;

    return (
        <Box
            role="status"
            aria-live="polite"
            onClick={stop}
            onPointerDown={stop}
            onDoubleClick={stop}
            sx={{
                position: 'absolute',
                top: { xs: 8, sm: 16 },
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                pl: 1.5,
                pr: 0.5,
                width: 'max-content',
                maxWidth: 'calc(100% - 16px)',
                borderRadius: 1,
                bgcolor: overlay.black75,
                color: overlay.white92,
            }}
        >
            <Typography variant="body2" sx={{ minWidth: 0, py: 0.5 }}>
                {t('qualityStallSuggestion', { quality })}
            </Typography>
            <Button
                size="small"
                onClick={onSwitch}
                sx={{ color: overlay.white92, minHeight: size, flexShrink: 0, textTransform: 'none', fontWeight: 600 }}
            >
                {t('qualitySwitch')}
            </Button>
            <IconButton
                size="small"
                aria-label={t('close')}
                onClick={onDismiss}
                sx={{ color: overlay.white92, minWidth: size, minHeight: size, flexShrink: 0 }}
            >
                <Close fontSize="small" />
            </IconButton>
        </Box>
    );
};

export default QualityStallNotice;
