import { CheckCircle, CloudUpload, RestartAlt } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Paper, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useRef, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api, getApiErrorMessage } from '../../utils/apiClient';
import { refreshAppIcons, useAppIconUrl } from '../../utils/appIcon';
import { runMutationAsync } from '../../utils/mutationUtils';
import ConfirmationModal from '../ConfirmationModal';

interface CustomIconStatus {
    exists: boolean;
}

const CUSTOM_ICON_QUERY_KEY = ['customIconStatus'] as const;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
// The backend's limit (customIconController).
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/**
 * Uploads the image that replaces MyTube's icons: the tab icon, the
 * home-screen icons and the header logo. While one is uploaded it is used
 * everywhere; removing it brings the built-in icons back.
 */
const AppIconSettings: React.FC = () => {
    const { t } = useLanguage();
    const queryClient = useQueryClient();
    const [error, setError] = useState<string | null>(null);
    const [confirmRestore, setConfirmRestore] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    // The icon in use, uploaded or built-in.
    const previewUrl = useAppIconUrl('/icon-192.png');

    const { data: status } = useQuery({
        queryKey: CUSTOM_ICON_QUERY_KEY,
        queryFn: async () => {
            const response = await api.get('/settings/custom-icon');
            return response.data as CustomIconStatus;
        },
    });

    const onChanged = async (nextStatus: CustomIconStatus) => {
        // A status read still on its way would otherwise land after this and
        // put back what it saw before the change.
        await queryClient.cancelQueries({ queryKey: CUSTOM_ICON_QUERY_KEY });
        queryClient.setQueryData(CUSTOM_ICON_QUERY_KEY, nextStatus);
        setError(null);
        refreshAppIcons();
    };

    const uploadMutation = useMutation({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append('file', file);
            const response = await api.post('/settings/custom-icon', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data as CustomIconStatus;
        },
        onSuccess: onChanged,
        onError: async (uploadError: unknown) => {
            setError(await getApiErrorMessage(uploadError, t) || t('uploadFailed'));
        },
    });

    const restoreMutation = useMutation({
        mutationFn: async () => {
            const response = await api.delete('/settings/custom-icon');
            return response.data as CustomIconStatus;
        },
        onSuccess: async (nextStatus) => {
            setConfirmRestore(false);
            await onChanged(nextStatus);
        },
        onError: async (restoreError: unknown) => {
            // The reason shows on the page, which the dialog would cover.
            setConfirmRestore(false);
            setError(await getApiErrorMessage(restoreError, t) || t('deleteFailed'));
        },
    });

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        // Reset the input so the same file can be chosen again.
        event.target.value = '';
        if (!file) return;

        if (!ACCEPTED_TYPES.includes(file.type) || file.size > MAX_UPLOAD_BYTES) {
            setError(t('appIconInvalidFile'));
            return;
        }
        setError(null);
        uploadMutation.mutate(file);
    };

    const isCustom = status?.exists === true;

    return (
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                    {t('appIcon')}
                </Typography>
                {/* Announce the change after an upload or a restore. */}
                <Box role="status" aria-atomic="true">
                    {status && (
                        <>
                            <Box component="span" sx={visuallyHidden}>{t('appIcon')}: </Box>
                            {isCustom ? (
                                <Chip
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                    icon={<CheckCircle />}
                                    label={t('appIconCustom')}
                                />
                            ) : (
                                <Chip size="small" variant="outlined" label={t('appIconDefault')} />
                            )}
                        </>
                    )}
                </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Box
                    component="img"
                    src={previewUrl}
                    alt=""
                    width={48}
                    height={48}
                    sx={{ flexShrink: 0, objectFit: 'contain' }}
                />
                <Typography variant="body2" color="text.secondary">
                    {t('appIconDescription')}
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => { setError(null); }}>
                    {error}
                </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {/* A real button, so Enter and Space open the file chooser too. */}
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={<CloudUpload />}
                    loading={uploadMutation.isPending}
                    loadingPosition="start"
                    onClick={() => { fileInputRef.current?.click(); }}
                >
                    {t('uploadAppIcon')}
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    accept={ACCEPTED_TYPES.join(',')}
                    onChange={handleFileChange}
                />
                {isCustom && (
                    <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<RestartAlt />}
                        onClick={() => { setConfirmRestore(true); }}
                        // Until a pending upload answers, it could still put an icon back.
                        disabled={uploadMutation.isPending}
                        loading={restoreMutation.isPending}
                        loadingPosition="start"
                    >
                        {t('restoreDefaultAppIcon')}
                    </Button>
                )}
            </Box>

            <ConfirmationModal
                isOpen={confirmRestore}
                onClose={() => { setConfirmRestore(false); }}
                onConfirm={async () => { await runMutationAsync(restoreMutation, undefined); }}
                title={t('restoreDefaultAppIcon')}
                message={t('confirmRestoreDefaultAppIcon')}
                confirmText={t('restoreDefaultAppIcon')}
                cancelText={t('cancel')}
                isDanger={true}
            />
        </Paper>
    );
};

export default AppIconSettings;
