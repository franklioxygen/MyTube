import { Check, Close, Edit } from '@mui/icons-material';
import { Box, IconButton, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Video } from '../../types';
import { formatDate } from '../../utils/formatUtils';

interface PublishDateFieldProps {
    video: Video;
    canEdit: boolean;
    onUpdateVideo: (id: string, data: Partial<Video>) => Promise<{ success?: boolean; error?: string } | undefined>;
}

// videos.date is stored as YYYYMMDD; a date input reads and writes YYYY-MM-DD.
const toInputValue = (date?: string): string =>
    date && /^\d{8}$/.test(date) ? `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}` : '';

const PublishDateField: React.FC<PublishDateFieldProps> = ({ video, canEdit, onUpdateVideo }) => {
    const { t } = useLanguage();
    // null while not editing.
    const [draft, setDraft] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');

    const close = () => {
        setDraft(null);
        setError('');
    };

    const save = async () => {
        if (!draft || isSaving) return;
        setIsSaving(true);
        setError('');
        try {
            const result = await onUpdateVideo(video.id, { date: draft.replace(/-/g, '') });
            if (result?.success === false) {
                setError(result.error || t('videoUpdateFailed'));
                return;
            }
            close();
        } catch {
            setError(t('videoUpdateFailed'));
        } finally {
            setIsSaving(false);
        }
    };

    if (draft !== null) {
        return (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto auto', alignItems: 'center', mt: 1 }}>
                <TextField
                    label={t('publishDate')}
                    type="date"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    size="small"
                    fullWidth
                    sx={{ minWidth: 0 }}
                    autoFocus
                    disabled={isSaving}
                    error={!!error}
                    helperText={error}
                    slotProps={{ inputLabel: { shrink: true } }}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') void save();
                        if (event.key === 'Escape' && !isSaving) close();
                    }}
                />
                <IconButton
                    size="small"
                    color="primary"
                    aria-label={t('save')}
                    onClick={() => void save()}
                    loading={isSaving}
                    disabled={!draft}
                >
                    <Check />
                </IconButton>
                <IconButton size="small" color="error" aria-label={t('cancel')} onClick={close} disabled={isSaving}>
                    <Close />
                </IconButton>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 0 }, mt: 0.5 }}>
            {canEdit && (
                <IconButton
                    size="small"
                    onClick={() => setDraft(toInputValue(video.date))}
                    aria-label={t('editPublishDate')}
                    sx={{ order: { xs: 1, md: 0 }, flexShrink: 0, mr: { xs: 0, md: 1 }, opacity: 0.6, '&:hover': { opacity: 1 } }}
                >
                    <Edit fontSize="small" />
                </IconButton>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ flex: 1, minWidth: 0 }}>
                {t('publishDate')}: <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                    {video.date ? formatDate(video.date) : t('unknownDate')}
                </Box>
            </Typography>
        </Box>
    );
};

export default PublishDateField;
