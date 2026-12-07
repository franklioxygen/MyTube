import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import ConsoleManager from '../../utils/consoleManager';

interface DebugModeSettingsProps {
    debugMode: boolean;
    onDebugModeChange: (enabled: boolean) => void;
}

/**
 * Debug mode lives in this browser's storage and takes effect without the
 * page's Save button, so it sits apart at the end of the Integrations tab.
 */
const DebugModeSettings: React.FC<DebugModeSettingsProps> = ({ debugMode, onDebugModeChange }) => {
    const { t } = useLanguage();

    const handleDebugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const checked = e.target.checked;
        onDebugModeChange(checked);
        ConsoleManager.setDebugMode(checked);
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                {t('debugMode')}
            </Typography>
            <FormControlLabel
                control={<Switch checked={debugMode} onChange={handleDebugChange} />}
                label={t('debugModeToggle')}
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {t('debugModeDescription')}
            </Typography>
        </Box>
    );
};

export default DebugModeSettings;
