import { InfoOutlined } from '@mui/icons-material';
import {
    Alert,
    Box,
    Button,
    Divider,
    FormControl,
    FormControlLabel,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    Slider,
    Switch,
    TextField,
    Typography
} from '@mui/material';
import React, { useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Settings } from '../../types';
import { PREFERRED_AUDIO_LANGUAGE_OPTIONS } from '../../utils/audioLanguages';
import { VIDEO_CODEC_OPTIONS, VIDEO_CONTAINER_OPTIONS } from '../../utils/videoCodecs';
import FilenameTemplateSettings from './FilenameTemplateSettings';
import { SETTINGS_CONTROL_MAX_WIDTH } from './settingsLayout';

const MIN_AUTO_DELETE_INTERVAL_DAYS = 1;
const MAX_AUTO_DELETE_INTERVAL_DAYS = 3650;
const MAX_BACKFILL_INTERVAL_SECONDS = 24 * 60 * 60;
const DEFAULT_BACKFILL_PAUSE_AFTER_FAILURES = 5;
const BACKFILL_PAUSE_AFTER_FAILURES_OPTIONS = [3, 5, 10, 20];
const BACKFILL_INTERVAL_FIELDS = [
    { key: 'backfillIntervalMinSeconds', labelKey: 'backfillIntervalMin' },
    { key: 'backfillIntervalMaxSeconds', labelKey: 'backfillIntervalMax' },
] as const;

function isValidAutoDeleteInterval(value: number | undefined): boolean {
    return (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= MIN_AUTO_DELETE_INTERVAL_DAYS &&
        value <= MAX_AUTO_DELETE_INTERVAL_DAYS
    );
}

interface DownloadSettingsProps {
    settings: Settings;
    onChange: (field: keyof Settings, value: any) => void;
    activeDownloadsCount: number;
    onCleanup: () => void;
    isSaving: boolean;
    onAutoDeleteValidityChange: (valid: boolean) => void;
}

const DownloadSettings: React.FC<DownloadSettingsProps> = ({
    settings,
    onChange,
    activeDownloadsCount,
    onCleanup,
    isSaving,
    onAutoDeleteValidityChange,
}) => {
    const { t } = useLanguage();
    const pauseAfterFailures = settings.backfillPauseAfterFailures ?? DEFAULT_BACKFILL_PAUSE_AFTER_FAILURES;
    // The API accepts values that are not in the list; show a saved one too.
    const pauseAfterFailuresOptions = [
        ...new Set([...BACKFILL_PAUSE_AFTER_FAILURES_OPTIONS, pauseAfterFailures]),
    ].filter((value) => value > 0).sort((a, b) => a - b);
    const retryIntervalOptions = [1, 5, 10, 30, 60];

    // Lift validity to SettingsPage so the sticky Save buttons can block on an
    // invalid interval, mirroring the SeekIntervalSettings precedent. Valid when
    // the feature is off, or on with a whole-day interval in range.
    const autoDeleteValid =
        !settings.autoDeleteEnabled ||
        isValidAutoDeleteInterval(settings.autoDeleteIntervalDays);
    useEffect(() => {
        onAutoDeleteValidityChange(autoDeleteValid);
    }, [onAutoDeleteValidityChange, autoDeleteValid]);

    return (
        <Box>
            <Box sx={{ mb: 3 }} id="downloadBilibiliDanmaku-setting">
                <FormControlLabel control={<Switch checked={settings.downloadBilibiliDanmaku === true}
                    onChange={event => onChange('downloadBilibiliDanmaku', event.target.checked)} />}
                    label={t('downloadBilibiliDanmaku')} />
                <Typography variant="body2" color="text.secondary">{t('downloadBilibiliDanmakuDescription')}</Typography>
            </Box>
            <Typography id="max-concurrent-downloads-label" gutterBottom>
                {t('maxConcurrent')}: {settings.maxConcurrentDownloads}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('maxConcurrentDescription')}
            </Typography>
            <Box sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                <Slider
                    aria-labelledby="max-concurrent-downloads-label"
                    value={settings.maxConcurrentDownloads}
                    onChange={(_, value) => onChange('maxConcurrentDownloads', value)}
                    min={1}
                    max={10}
                    step={1}
                    marks
                    valueLabelDisplay="auto"
                />
            </Box>

            <Box sx={{ mt: 3 }} id="autoRetry-setting">
                <FormControlLabel
                    control={
                        <Switch
                            checked={settings.autoRetryEnabled || false}
                            onChange={(e) => onChange('autoRetryEnabled', e.target.checked)}
                        />
                    }
                    label={t('autoRetry') || 'Auto Retry'}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('autoRetryDescription') || 'Automatically reschedule failed downloads after a fixed delay.'}
                </Typography>

                {settings.autoRetryEnabled && (
                    <Box
                        sx={{
                            display: 'grid',
                            gap: 2,
                            // Two-up, but the pair spans the same width a single
                            // control would, so the column edge stays straight.
                            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                            maxWidth: SETTINGS_CONTROL_MAX_WIDTH,
                            alignItems: 'start',
                            mb: 2,
                        }}
                    >
                        <Box>
                            <FormControl fullWidth>
                                <InputLabel id="retry-times-label">{t('retryTimes')}</InputLabel>
                                <Select
                                    labelId="retry-times-label"
                                    id="retry-times"
                                    label={t('retryTimes')}
                                    value={settings.autoRetryTimes ?? 3}
                                    onChange={(e) => onChange('autoRetryTimes', Number(e.target.value))}
                                >
                                    {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
                                        <MenuItem key={value} value={value}>
                                            {value}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {t('retryTimesDescription') || 'Select how many times the system retries a failed task.'}
                            </Typography>
                        </Box>

                        <Box>
                            <FormControl fullWidth>
                                <InputLabel id="retry-interval-label">{t('retryInterval')}</InputLabel>
                                <Select
                                    labelId="retry-interval-label"
                                    id="retry-interval"
                                    label={t('retryInterval')}
                                    value={settings.autoRetryIntervalMinutes ?? 5}
                                    onChange={(e) => onChange('autoRetryIntervalMinutes', Number(e.target.value))}
                                >
                                    {retryIntervalOptions.map((value) => (
                                        <MenuItem key={value} value={value}>
                                            {`${value} ${t('minuteShort') || 'min'}`}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {t('retryIntervalDescription') || 'Select how long the system waits before retrying a failed task.'}
                            </Typography>
                        </Box>
                    </Box>
                )}
            </Box>

            <Box sx={{ mt: 3 }} id="backfillInterval-setting">
                <Box
                    sx={{
                        display: 'grid',
                        gap: 2,
                        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                        maxWidth: SETTINGS_CONTROL_MAX_WIDTH,
                    }}
                >
                    {BACKFILL_INTERVAL_FIELDS.map(({ key, labelKey }) => (
                        <TextField
                            key={key}
                            type="number"
                            label={t(labelKey)}
                            // Empty at 0, so typing does not start behind a zero.
                            value={settings[key] || ''}
                            placeholder="0"
                            onChange={(e) => onChange(key, Math.min(
                                MAX_BACKFILL_INTERVAL_SECONDS,
                                Math.max(0, Math.trunc(Number(e.target.value)))
                            ))}
                            slotProps={{
                                htmlInput: { min: 0, max: MAX_BACKFILL_INTERVAL_SECONDS, step: 1 },
                                inputLabel: { shrink: true },
                                input: {
                                    endAdornment: (
                                        <InputAdornment position="end">{t('seekUnitSeconds')}</InputAdornment>
                                    ),
                                },
                            }}
                        />
                    ))}
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('backfillIntervalDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="backfillPauseAfterFailures-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="backfill-pause-after-failures-label">{t('backfillPauseAfterFailures')}</InputLabel>
                    <Select
                        labelId="backfill-pause-after-failures-label"
                        id="backfill-pause-after-failures"
                        label={t('backfillPauseAfterFailures')}
                        value={pauseAfterFailures}
                        onChange={(e) => onChange('backfillPauseAfterFailures', Number(e.target.value))}
                    >
                        <MenuItem value={0}>{t('off')}</MenuItem>
                        {pauseAfterFailuresOptions.map((value) => (
                            <MenuItem key={value} value={value}>
                                {value}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('backfillPauseAfterFailuresDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="downloadHistoryRetention-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="download-history-retention-label">{t('downloadHistoryRetention')}</InputLabel>
                    <Select
                        labelId="download-history-retention-label"
                        id="download-history-retention"
                        label={t('downloadHistoryRetention')}
                        value={settings.downloadHistoryRetentionDays ?? 0}
                        onChange={(e) => onChange('downloadHistoryRetentionDays', Number(e.target.value))}
                    >
                        <MenuItem value={0}>
                            {t('downloadHistoryRetentionKeepForever') || 'Keep forever'}
                        </MenuItem>
                        {[30, 90, 180, 365].map((days) => (
                            <MenuItem key={days} value={days}>
                                {`${days} ${t('retentionDaysUnit') || 'days'}`}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('downloadHistoryRetentionDescription') ||
                        'Automatically delete completed download history entries older than this. Entries for deleted videos and scheduled retries are always kept.'}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="autoDelete-setting">
                <FormControlLabel
                    control={
                        <Switch
                            checked={settings.autoDeleteEnabled || false}
                            onChange={(e) => onChange('autoDeleteEnabled', e.target.checked)}
                        />
                    }
                    label={t('autoDelete')}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('autoDeleteDescription')}
                </Typography>

                {settings.autoDeleteEnabled && (
                    <Box sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                        <TextField
                            type="number"
                            label={t('autoDeleteInterval')}
                            required
                            value={settings.autoDeleteIntervalDays ?? ''}
                            onChange={(e) => onChange('autoDeleteIntervalDays', Number(e.target.value))}
                            error={!isValidAutoDeleteInterval(settings.autoDeleteIntervalDays)}
                            helperText={
                                isValidAutoDeleteInterval(settings.autoDeleteIntervalDays)
                                    ? t('autoDeleteIntervalHelp')
                                    : t('autoDeleteIntervalError')
                            }
                            inputProps={{
                                min: MIN_AUTO_DELETE_INTERVAL_DAYS,
                                max: MAX_AUTO_DELETE_INTERVAL_DAYS,
                                step: 1,
                            }}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        {t('retentionDaysUnit')}
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Alert severity="info" icon={<InfoOutlined />} sx={{ mt: 2 }}>
                            <Typography variant="subtitle2" gutterBottom>
                                {t('autoDeleteHowItWorks')}
                            </Typography>
                            <Typography variant="body2" component="ul" sx={{ pl: 2, m: 0 }}>
                                <li>{t('autoDeleteHowItWorksScan')}</li>
                                <li>{t('autoDeleteHowItWorksDelete')}</li>
                                <li>{t('autoDeleteHowItWorksLock')}</li>
                                <li>{t('autoDeleteHowItWorksDisable')}</li>
                                <li>{t('autoDeleteHowItWorksDowntime')}</li>
                            </Typography>
                        </Alert>
                    </Box>
                )}
            </Box>

            <Box sx={{ mt: 3 }} id="dontSkipDeletedVideo-setting">
                <FormControlLabel
                    control={
                        <Switch
                            checked={settings.dontSkipDeletedVideo || false}
                            onChange={(e) => onChange('dontSkipDeletedVideo', e.target.checked)}
                        />
                    }
                    label={t('dontSkipDeletedVideo')}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('dontSkipDeletedVideoDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="preferredAudioLanguage-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="preferred-audio-language-label" shrink>{t('preferredAudioLanguage')}</InputLabel>
                    <Select
                        labelId="preferred-audio-language-label"
                        id="preferred-audio-language"
                        label={t('preferredAudioLanguage')}
                        notched
                        value={settings.preferredAudioLanguage ?? ''}
                        onChange={(e) => onChange('preferredAudioLanguage', e.target.value)}
                        displayEmpty
                        renderValue={(v) =>
                            v === ''
                                ? t('preferredAudioLanguageDefault')
                                : (() => {
                                      const opt = PREFERRED_AUDIO_LANGUAGE_OPTIONS.find((o) => o.value === v);
                                      return opt ? t(opt.labelKey) : v;
                                  })()
                        }
                    >
                        <MenuItem value="">
                            <em>{t('preferredAudioLanguageDefault')}</em>
                        </MenuItem>
                        {PREFERRED_AUDIO_LANGUAGE_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {t(opt.labelKey)}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('preferredAudioLanguageDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="audioFormat-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="audio-format-label">{t('audioFormat')}</InputLabel>
                    <Select
                        labelId="audio-format-label"
                        id="audio-format"
                        label={t('audioFormat')}
                        value={settings.audioFormat ?? 'm4a'}
                        onChange={(e) => onChange('audioFormat', e.target.value)}
                    >
                        <MenuItem value="m4a">{t('audioFormatM4a')}</MenuItem>
                        <MenuItem value="mp3">{t('audioFormatMp3')}</MenuItem>
                        <MenuItem value="opus">{t('audioFormatOpus')}</MenuItem>
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('downloadAudioOnlyHint')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="defaultVideoCodec-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="default-video-codec-label" shrink>{t('defaultVideoCodec')}</InputLabel>
                    <Select
                        labelId="default-video-codec-label"
                        id="default-video-codec"
                        label={t('defaultVideoCodec')}
                        notched
                        value={settings.defaultVideoCodec ?? ''}
                        onChange={(e) => onChange('defaultVideoCodec', e.target.value)}
                        displayEmpty
                        renderValue={(v) =>
                            v === ''
                                ? t('defaultVideoCodecDefault')
                                : (() => {
                                      const opt = VIDEO_CODEC_OPTIONS.find((o) => o.value === v);
                                      return opt ? t(opt.labelKey) : v;
                                  })()
                        }
                    >
                        <MenuItem value="">
                            <em>{t('defaultVideoCodecDefault')}</em>
                        </MenuItem>
                        {VIDEO_CODEC_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {t(opt.labelKey)}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('defaultVideoCodecDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="preferredVideoContainer-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="preferred-video-container-label">{t('preferredVideoContainer')}</InputLabel>
                    <Select
                        labelId="preferred-video-container-label"
                        id="preferred-video-container"
                        label={t('preferredVideoContainer')}
                        value={settings.preferredVideoContainer ?? 'auto'}
                        onChange={(e) => onChange('preferredVideoContainer', e.target.value)}
                        renderValue={(v) => {
                            const opt = VIDEO_CONTAINER_OPTIONS.find((o) => o.value === v);
                            return opt ? t(opt.labelKey) : v;
                        }}
                    >
                        {VIDEO_CONTAINER_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {t(opt.labelKey)}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                    {t('preferredVideoContainerDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }} id="preferredVideoResolution-setting">
                <FormControl fullWidth sx={{ maxWidth: SETTINGS_CONTROL_MAX_WIDTH }}>
                    <InputLabel id="preferred-video-resolution-label">{t('preferredVideoResolution')}</InputLabel>
                    <Select
                        labelId="preferred-video-resolution-label"
                        id="preferred-video-resolution"
                        label={t('preferredVideoResolution')}
                        value={settings.preferredVideoResolution ?? 'auto'}
                        onChange={(e) => onChange('preferredVideoResolution', e.target.value)}
                    >
                        <MenuItem value="auto">{t('preferredVideoResolutionAuto')}</MenuItem>
                        <MenuItem value="2160">2160p (4K)</MenuItem>
                        <MenuItem value="1440">1440p (2K)</MenuItem>
                        <MenuItem value="1080">1080p</MenuItem>
                        <MenuItem value="720">720p</MenuItem>
                        <MenuItem value="480">480p</MenuItem>
                        <MenuItem value="360">360p</MenuItem>
                    </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 1 }}>
                    {t('preferredVideoResolutionDescription')}
                </Typography>
                <FormControlLabel
                    control={
                        <Switch
                            checked={settings.preferredVideoResolutionStrict ?? false}
                            onChange={(e) => onChange('preferredVideoResolutionStrict', e.target.checked)}
                            disabled={(settings.preferredVideoResolution ?? 'auto') === 'auto'}
                        />
                    }
                    label={t('preferredVideoResolutionStrict')}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                    {t('preferredVideoResolutionStrictDescription')}
                </Typography>
            </Box>

            <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('cleanupTempFiles')}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {t('cleanupTempFilesDescription')}
                </Typography>
                {activeDownloadsCount > 0 && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        {t('cleanupTempFilesActiveDownloads')}
                    </Alert>
                )}
                <Button
                    variant="outlined"
                    color="error"
                    onClick={onCleanup}
                    disabled={isSaving || activeDownloadsCount > 0}
                >
                    {t('cleanupTempFiles')}
                </Button>
            </Box>

            <Divider sx={{ my: 3 }} />

            <FilenameTemplateSettings
                settings={settings}
                onChange={onChange}
            />

        </Box>
    );
};

export default DownloadSettings;
