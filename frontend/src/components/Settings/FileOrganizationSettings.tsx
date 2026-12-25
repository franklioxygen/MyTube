import {
    Alert,
    Box,
    Button,
    FormControl,
    FormControlLabel,
    Link,
    Radio,
    RadioGroup,
    Switch,
    Typography
} from '@mui/material';
import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { AuthorOrganizationMode, Settings, UploadFilenameMode } from '../../types';
import { FILENAME_BATCH_RENAME_SECTION_ID } from './filenameTemplateShared';

interface FileOrganizationSettingsProps {
    onCleanupAuthorCollections: () => void;
    isSaving: boolean;
    moveSubtitlesToVideoFolder: boolean;
    onMoveSubtitlesToVideoFolderChange: (checked: boolean) => void;
    moveThumbnailsToVideoFolder: boolean;
    onMoveThumbnailsToVideoFolderChange: (checked: boolean) => void;
    uploadFilenameMode: UploadFilenameMode;
    onUploadFilenameModeChange: (mode: UploadFilenameMode) => void;
    authorOrganizationMode: AuthorOrganizationMode;
    onAuthorOrganizationModeChange: (mode: AuthorOrganizationMode) => void;
    downloadFilenameMode?: Settings['downloadFilenameMode'];
}

/**
 * Where downloaded files live on disk and what they are called. Split out of
 * DatabaseSettings, which kept these next to database import/export purely for
 * historical reasons - they belong beside the filename template that produces
 * the names these controls then rearrange.
 */
const FileOrganizationSettings: React.FC<FileOrganizationSettingsProps> = ({
    onCleanupAuthorCollections,
    isSaving,
    moveSubtitlesToVideoFolder,
    onMoveSubtitlesToVideoFolderChange,
    moveThumbnailsToVideoFolder,
    onMoveThumbnailsToVideoFolderChange,
    uploadFilenameMode,
    onUploadFilenameModeChange,
    authorOrganizationMode,
    onAuthorOrganizationModeChange,
    downloadFilenameMode
}) => {
    const { t } = useLanguage();

    return (
        <Box>
            <Box id="moveSubtitlesToVideoFolder-setting">
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('moveSubtitlesToVideoFolder')}</Typography>
                <FormControlLabel
                    control={
                        <Switch
                            checked={moveSubtitlesToVideoFolder}
                            onChange={(e) => onMoveSubtitlesToVideoFolderChange(e.target.checked)}
                            disabled={isSaving}
                        />
                    }
                    label={t('moveSubtitlesToVideoFolderOn')}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {t('moveSubtitlesToVideoFolderDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="moveThumbnailsToVideoFolder-setting">
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('moveThumbnailsToVideoFolder')}</Typography>
                <FormControlLabel
                    control={
                        <Switch
                            checked={moveThumbnailsToVideoFolder}
                            onChange={(e) => onMoveThumbnailsToVideoFolderChange(e.target.checked)}
                            disabled={isSaving}
                        />
                    }
                    label={t('moveThumbnailsToVideoFolderOn')}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {t('moveThumbnailsToVideoFolderDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="uploadFilenameMode-setting">
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('uploadFilenameMode')}</Typography>
                <FormControlLabel
                    control={
                        <Switch
                            checked={uploadFilenameMode === 'original'}
                            onChange={(e) => onUploadFilenameModeChange(e.target.checked ? 'original' : 'generated')}
                            disabled={isSaving}
                        />
                    }
                    label={t('uploadFilenameModeOriginal')}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {t('uploadFilenameModeDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="authorOrganizationMode-setting">
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('authorOrganizationMode')}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('authorOrganizationModeDescription')}
                </Typography>
                {/* Without this each option's description wraps at its own
                    natural width, so the three rows end on different edges. */}
                <FormControl fullWidth sx={{ '& .MuiFormControlLabel-label': { flex: 1 } }}>
                    <RadioGroup
                        sx={{ gap: 1 }}
                        value={authorOrganizationMode}
                        onChange={(e) => onAuthorOrganizationModeChange(e.target.value as AuthorOrganizationMode)}
                    >
                        <FormControlLabel
                            value="root"
                            disabled={isSaving}
                            control={<Radio />}
                            label={
                                <Box>
                                    <Typography variant="body1">{t('authorOrganizationModeRoot')}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {t('authorOrganizationModeRootDescription')}
                                    </Typography>
                                </Box>
                            }
                        />
                        <FormControlLabel
                            value="author_folder_only"
                            disabled={isSaving}
                            control={<Radio />}
                            label={
                                <Box>
                                    <Typography variant="body1">{t('authorOrganizationModeAuthorFolderOnly')}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {t('authorOrganizationModeAuthorFolderOnlyDescription')}
                                    </Typography>
                                </Box>
                            }
                        />
                        <FormControlLabel
                            value="author_collection_linked"
                            disabled={isSaving}
                            control={<Radio />}
                            label={
                                <Box>
                                    <Typography variant="body1">{t('authorOrganizationModeAuthorCollectionLinked')}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {t('authorOrganizationModeAuthorCollectionLinkedDescription')}
                                    </Typography>
                                </Box>
                            }
                        />
                    </RadioGroup>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    {t('authorOrganizationModeExistingFiles')}{' '}
                    <Link
                        component="button"
                        type="button"
                        variant="body2"
                        onClick={() => {
                            const heading = document.getElementById(FILENAME_BATCH_RENAME_SECTION_ID);
                            // Tab goes on from there, not from this link further down.
                            heading?.focus({ preventScroll: true });
                            heading?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        sx={{ verticalAlign: 'baseline', textAlign: 'left' }}
                    >
                        {t('filenameBatchRenameButton')}
                    </Link>
                </Typography>
                <Alert severity="info" sx={{ mt: 2 }}>
                    {t('authorOrganizationModeRecommendation')}
                </Alert>
                {downloadFilenameMode === 'template' && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        {t('authorOrganizationModeTemplateNote')}
                    </Alert>
                )}
                {authorOrganizationMode === 'author_folder_only' && (
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                            {t('cleanupAuthorCollections')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {t('cleanupAuthorCollectionsDescription')}
                        </Typography>
                        <Button
                            variant="outlined"
                            color="error"
                            onClick={onCleanupAuthorCollections}
                            disabled={isSaving}
                        >
                            {t('cleanupAuthorCollectionsButton')}
                        </Button>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default FileOrganizationSettings;
