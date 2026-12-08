import { Box, FormControl, FormControlLabel, MenuItem, Select, Switch, TextField, Typography } from '@mui/material';
import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { sponsorBlockCategory } from '../../theme/colors';
import type { Settings, SponsorBlockCategory, SponsorBlockMode } from '../../types';
import {
    normalizeSponsorBlockServerUrl,
    resolveSponsorBlockCategories,
    SPONSORBLOCK_CATEGORY_DESCRIPTION_KEYS,
    SPONSORBLOCK_CATEGORY_LABEL_KEYS,
    sponsorBlockCategoriesFor,
} from '../../utils/sponsorBlock';
import type { TranslationKey } from '../../utils/translations';
import { SETTINGS_CONTROL_MAX_WIDTH } from './settingsLayout';

interface SponsorBlockSettingsProps {
    settings: Settings;
    onChange: (field: keyof Settings, value: any) => void;
}

const MODE_LABEL_KEYS: Record<SponsorBlockMode, TranslationKey> = {
    auto: 'sponsorBlockModeAuto',
    manual: 'sponsorBlockModeManual',
    off: 'sponsorBlockModeOff',
};
const MODES: SponsorBlockMode[] = ['auto', 'manual', 'off'];

/**
 * Playback-time skipping (issue #555): SponsorBlock for YouTube videos and
 * BilibiliSponsorBlock for Bilibili videos, each with its own switch and
 * sharing the category modes. Bilibili has no fixed server: the admin enters
 * one (issue #596).
 */
const SponsorBlockSettings: React.FC<SponsorBlockSettingsProps> = ({ settings, onChange }) => {
    const { t } = useLanguage();
    const youtubeEnabled = settings.sponsorBlockEnabled === true;
    const bilibiliEnabled = settings.bilibiliSponsorBlockEnabled === true;
    const bilibiliServerUrl = settings.bilibiliSponsorBlockServerUrl ?? '';
    const normalizedBilibiliServerUrl = normalizeSponsorBlockServerUrl(bilibiliServerUrl);
    const bilibiliServerUrlInvalid = normalizedBilibiliServerUrl === null;
    const shownCategories = sponsorBlockCategoriesFor({ youtube: youtubeEnabled, bilibili: bilibiliEnabled });
    const categories = resolveSponsorBlockCategories(settings);

    const changeMode = (category: SponsorBlockCategory, mode: SponsorBlockMode) => {
        onChange('sponsorBlockCategories', { ...categories, [category]: mode });
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h6">{t('sponsorBlockTitle')}</Typography>
            <Typography variant="body2" color="text.secondary">
                {t('sponsorBlockDescription')}
            </Typography>
            <FormControlLabel
                control={
                    <Switch
                        checked={youtubeEnabled}
                        onChange={(event) => onChange('sponsorBlockEnabled', event.target.checked)}
                    />
                }
                label={t('sponsorBlockEnable')}
            />
            <Typography variant="body2" color="text.secondary">
                {t('sponsorBlockBilibiliDescription')}
            </Typography>
            <FormControlLabel
                control={
                    <Switch
                        checked={bilibiliEnabled}
                        onChange={(event) => onChange('bilibiliSponsorBlockEnabled', event.target.checked)}
                    />
                }
                label={t('sponsorBlockBilibiliEnable')}
            />
            {/* An invalid address blocks Save, so it stays in view to be fixed or cleared. */}
            {(bilibiliEnabled || bilibiliServerUrlInvalid) && (
                <TextField
                    label={t('sponsorBlockBilibiliServerUrl')}
                    value={bilibiliServerUrl}
                    onChange={(event) => onChange('bilibiliSponsorBlockServerUrl', event.target.value)}
                    // Stored as the server saves it, so a saved address never reads as unsaved.
                    onBlur={() => {
                        if (normalizedBilibiliServerUrl !== null && normalizedBilibiliServerUrl !== bilibiliServerUrl) {
                            onChange('bilibiliSponsorBlockServerUrl', normalizedBilibiliServerUrl);
                        }
                    }}
                    error={bilibiliServerUrlInvalid}
                    helperText={t(
                        bilibiliServerUrlInvalid
                            ? 'sponsorBlockBilibiliServerUrlInvalid'
                            : 'sponsorBlockBilibiliServerUrlHelper'
                    )}
                    placeholder="https://"
                    size="small"
                    slotProps={{ htmlInput: { inputMode: 'url', spellCheck: 'false', autoCapitalize: 'off' } }}
                    sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}
                    fullWidth
                />
            )}
            {shownCategories.length > 0 && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {shownCategories.map((category) => {
                        const labelId = `sponsorblock-${category}-label`;
                        return (
                            <Box key={category} sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box
                                        aria-hidden="true"
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: 0.5,
                                            flexShrink: 0,
                                            bgcolor: sponsorBlockCategory[category],
                                            border: 1,
                                            borderColor: 'divider',
                                        }}
                                    />
                                    <Typography id={labelId} variant="subtitle2">
                                        {t(SPONSORBLOCK_CATEGORY_LABEL_KEYS[category])}
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary">
                                    {t(SPONSORBLOCK_CATEGORY_DESCRIPTION_KEYS[category])}
                                </Typography>
                                <FormControl size="small" sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }} fullWidth>
                                    <Select
                                        labelId={labelId}
                                        value={categories[category] ?? 'off'}
                                        onChange={(event) => changeMode(category, event.target.value as SponsorBlockMode)}
                                    >
                                        {MODES.map((mode) => (
                                            <MenuItem key={mode} value={mode}>
                                                {t(MODE_LABEL_KEYS[mode])}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>
                        );
                    })}
                </Box>
            )}
        </Box>
    );
};

export default SponsorBlockSettings;
