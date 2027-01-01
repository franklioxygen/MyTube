import { AutoDelete, Cancel, Check, Close, Delete, DeleteOutline, DriveFileRenameOutline, Edit, HelpOutline, Pause, PlayArrow, Replay, Tune } from '@mui/icons-material';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    LinearProgress,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Tab,
    Tabs,
    TextField,
    Typography,
    useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import ConfirmationModal from '../components/ConfirmationModal';
import SubscriptionFilenameTemplateField from '../components/SubscriptionFilenameTemplateField';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSnackbar } from '../contexts/SnackbarContext';
import { api } from '../utils/apiClient';
import { useSubscriptions } from '../hooks/useSubscriptions';
import { useSettings } from '../hooks/useSettings';
import { formatDisplayDateTimeMinutes } from '../utils/formatUtils';
import type { TranslationKey } from '../utils/translations';
import type { ContinuousDownloadTask, TaskPauseReason } from '../types';

const TASK_PAUSE_REASON_KEYS: Record<TaskPauseReason['code'], TranslationKey> = {
    rate_limited: 'taskPausedRateLimited',
    consecutive_failures: 'taskPausedConsecutiveFailures',
    listing_failed: 'taskPausedListingFailed',
    stalled: 'taskPausedStalled',
};

interface Subscription {
    id: string;
    author: string;
    authorUrl: string;
    interval: number;
    lastVideoLink?: string;
    lastCheck?: number;
    downloadCount: number;
    createdAt: number;
    platform: string;
    paused?: number;
    // Playlist subscription fields
    playlistId?: string;
    playlistTitle?: string;
    subscriptionType?: string; // 'author' or 'playlist'
    collectionId?: string;
    retentionDays?: number | null;
    ytdlpConfig?: string | null;
    filenameTemplate?: string | null;
}

const getNextCheckTimestamp = (subscription: Subscription) => {
    if (subscription.lastCheck === undefined || subscription.lastCheck === null) {
        return undefined;
    }

    return subscription.lastCheck + (subscription.interval * 60 * 1000);
};

const parsePositiveInteger = (value: string): number | null => {
    const trimmedValue = value.trim();
    if (!/^\d+$/.test(trimmedValue)) {
        return null;
    }

    const parsedValue = Number(trimmedValue);
    return Number.isSafeInteger(parsedValue) && parsedValue > 0
        ? parsedValue
        : null;
};

const DEFAULT_SUBSCRIPTIONS_ROWS_PER_PAGE = 10;
const SUBSCRIPTION_CATEGORIES = [
    { value: 'all', label: 'allSubscriptions', emptyLabel: 'noSubscriptions' },
    { value: 'author', label: 'authorSubscriptions', emptyLabel: 'noAuthorSubscriptions' },
    { value: 'playlist', label: 'playlistSubscriptions', emptyLabel: 'noPlaylistSubscriptions' },
] as const;
type SubscriptionCategory = typeof SUBSCRIPTION_CATEGORIES[number]['value'];

const getSubscriptionCategory = (subscription: Subscription): SubscriptionCategory => {
    if (subscription.subscriptionType == null || subscription.subscriptionType === 'author') return 'author';
    if (subscription.subscriptionType === 'playlist' || subscription.subscriptionType === 'channel_playlists') return 'playlist';
    return 'all'; // Unknown future types remain visible in the overview.
};

const SubscriptionsPage: React.FC = () => {
    const theme = useTheme();
    const isMobileLayout = useMediaQuery(theme.breakpoints.down('md'));
    const { t } = useLanguage();
    const { showSnackbar } = useSnackbar();
    const { userRole } = useAuth();
    const isVisitor = userRole === 'visitor';
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedCategory = SUBSCRIPTION_CATEGORIES.find((category) => category.value === searchParams.get('type'))
        ?? SUBSCRIPTION_CATEGORIES[0];
    const subscriptionCategory = selectedCategory.value;
    const [isUnsubscribeModalOpen, setIsUnsubscribeModalOpen] = useState(false);
    const [selectedSubscription, setSelectedSubscription] = useState<{ id: string; author: string } | null>(null);
    const [isCancelTaskModalOpen, setIsCancelTaskModalOpen] = useState(false);
    const [isDeleteTaskModalOpen, setIsDeleteTaskModalOpen] = useState(false);
    const [isClearFinishedModalOpen, setIsClearFinishedModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<ContinuousDownloadTask | null>(null);
    const [editingSubscriptionId, setEditingSubscriptionId] = useState<string | null>(null);
    const [editedInterval, setEditedInterval] = useState<string>('');
    const [isSavingInterval, setIsSavingInterval] = useState(false);
    const [editingRetentionId, setEditingRetentionId] = useState<string | null>(null);
    const [editedRetention, setEditedRetention] = useState<string>('');
    const [isSavingRetention, setIsSavingRetention] = useState(false);
    const [isRetentionHelpOpen, setIsRetentionHelpOpen] = useState(false);
    // Per-subscription yt-dlp config override (issue #345). Edited in a dialog.
    const [ytdlpConfigSub, setYtdlpConfigSub] = useState<Subscription | null>(null);
    const [editedYtdlpConfig, setEditedYtdlpConfig] = useState<string>('');
    const [isSavingYtdlpConfig, setIsSavingYtdlpConfig] = useState(false);
    // Per-subscription filename-template override (issue #368). Edited in a
    // dialog. Not secret and not trust-gated, so available to all non-visitor
    // users. null/blank means inherit the global filename naming setting.
    const [filenameTemplateSub, setFilenameTemplateSub] = useState<Subscription | null>(null);
    const [editedFilenameTemplate, setEditedFilenameTemplate] = useState<string>('');
    const [isFilenameTemplateValid, setIsFilenameTemplateValid] = useState<boolean>(true);
    const [isSavingFilenameTemplate, setIsSavingFilenameTemplate] = useState(false);
    const [pagination, setPagination] = useState<{ category: SubscriptionCategory; page: number }>({ category: subscriptionCategory, page: 0 });
    const [subscriptionsRowsPerPage, setSubscriptionsRowsPerPage] = useState(DEFAULT_SUBSCRIPTIONS_ROWS_PER_PAGE);
    const [subscriptionActionId, setSubscriptionActionId] = useState<string | null>(null);
    const [taskActionId, setTaskActionId] = useState<string | null>(null);

    // Use React Query for better caching and memory management
    const { data: subscriptions = [], refetch: refetchSubscriptions } = useSubscriptions<Subscription[]>({
        refetchInterval: 30000, // Refetch every 30 seconds (less frequent)
        staleTime: 10000, // Consider data fresh for 10 seconds
        gcTime: 10 * 60 * 1000, // Garbage collect after 10 minutes
    });

    // The per-subscription yt-dlp override is trust-gated to "container" (same as
    // the global ytDlpConfig). Hide the editor entirely below that trust level.
    const { data: settingsData } = useSettings();
    const canEditYtdlpConfig = settingsData?.deploymentSecurity?.adminTrustedWithContainer === true;

    const { data: tasks = [], refetch: refetchTasks } = useQuery({
        queryKey: ['subscriptionTasks'],
        queryFn: async () => {
            const response = await api.get('/subscriptions/tasks');
            return response.data as ContinuousDownloadTask[];
        },
        // Only poll when there are active tasks
        refetchInterval: (query) => {
            const data = query.state.data as ContinuousDownloadTask[] | undefined;
            const hasActive = data?.some(task => task.status === 'active' || task.status === 'paused') ?? false;
            // Poll every 10 seconds if there are active tasks, otherwise every 60 seconds
            return hasActive ? 10000 : 60000;
        },
        staleTime: 5000, // Consider data fresh for 5 seconds
        gcTime: 10 * 60 * 1000, // Garbage collect after 10 minutes
    });

    // Newest-first task list. Memoized so we don't allocate a fresh reversed
    // array on every render (this polls every 10s while tasks are active).
    const reversedTasks = useMemo(() => [...tasks].reverse(), [tasks]);
    const subscriptionsByCategory = useMemo(() => ({
        all: subscriptions,
        author: subscriptions.filter((subscription) => getSubscriptionCategory(subscription) === 'author'),
        playlist: subscriptions.filter((subscription) => getSubscriptionCategory(subscription) === 'playlist'),
    }), [subscriptions]);
    const filteredSubscriptions = subscriptionsByCategory[subscriptionCategory];
    const maxSubscriptionsPage = Math.max(
        0,
        Math.ceil(filteredSubscriptions.length / subscriptionsRowsPerPage) - 1
    );
    const safeSubscriptionsPage = Math.min(pagination.category === subscriptionCategory ? pagination.page : 0, maxSubscriptionsPage);
    const paginatedSubscriptions = useMemo(() => {
        const start = safeSubscriptionsPage * subscriptionsRowsPerPage;
        return filteredSubscriptions.slice(start, start + subscriptionsRowsPerPage);
    }, [filteredSubscriptions, safeSubscriptionsPage, subscriptionsRowsPerPage]);

    const handleCategoryChange = (_event: React.SyntheticEvent, category: SubscriptionCategory) => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            if (category === 'all') next.delete('type');
            else next.set('type', category);
            return next;
        });
        setPagination({ category, page: 0 });
        setEditingSubscriptionId(null);
        setEditingRetentionId(null);
    };

    const handleSubscriptionsPageChange = (_event: unknown, page: number) => {
        setPagination({ category: subscriptionCategory, page });
    };

    const handleSubscriptionsRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSubscriptionsRowsPerPage(parseInt(event.target.value, 10));
        setPagination({ category: subscriptionCategory, page: 0 });
    };

    const handleUnsubscribeClick = (id: string, author: string, subscriptionType?: string) => {
        // Format display name with translated suffix for playlists watchers
        const displayName = subscriptionType === 'channel_playlists' 
            ? `${author} (${t('playlistsWatcher')})`
            : author;
        setSelectedSubscription({ id, author: displayName });
        setIsUnsubscribeModalOpen(true);
    };

    const handleConfirmUnsubscribe = async () => {
        if (!selectedSubscription) return;

        try {
            await api.delete(`/subscriptions/${selectedSubscription.id}`);
            showSnackbar(t('unsubscribedSuccessfully'));
            refetchSubscriptions();
        } catch (error) {
            console.error('Error unsubscribing:', error);
            showSnackbar(t('error'));
            throw error;
        }
        setSelectedSubscription(null);
    };

    const handleCancelTaskClick = (task: ContinuousDownloadTask) => {
        setSelectedTask(task);
        setIsCancelTaskModalOpen(true);
    };

    const handleConfirmCancelTask = async () => {
        if (!selectedTask) return;

        try {
            await api.delete(`/subscriptions/tasks/${selectedTask.id}`);
            showSnackbar(t('taskCancelled'));
            refetchTasks();
        } catch (error) {
            console.error('Error cancelling task:', error);
            showSnackbar(t('error'));
            throw error;
        }
        setSelectedTask(null);
    };

    const handleDeleteTaskClick = (task: ContinuousDownloadTask) => {
        setSelectedTask(task);
        setIsDeleteTaskModalOpen(true);
    };

    const handleConfirmDeleteTask = async () => {
        if (!selectedTask) return;

        try {
            await api.delete(`/subscriptions/tasks/${selectedTask.id}/delete`);
            showSnackbar(t('taskDeleted'));
            refetchTasks();
        } catch (error) {
            console.error('Error deleting task:', error);
            showSnackbar(t('error'));
            throw error;
        }
        setSelectedTask(null);
    };

    const handleClearFinishedClick = () => {
        setIsClearFinishedModalOpen(true);
    };

    const handleConfirmClearFinished = async () => {
        try {
            await api.delete('/subscriptions/tasks/clear-finished');
            showSnackbar(t('tasksCleared'));
            refetchTasks();
        } catch (error) {
            console.error('Error clearing finished tasks:', error);
            showSnackbar(t('error'));
            throw error;
        }
    };

    const handlePauseSubscription = async (id: string) => {
        setSubscriptionActionId(id);
        try {
            await api.put(`/subscriptions/${id}/pause`);
            showSnackbar(t('subscriptionPaused'));
            refetchSubscriptions();
        } catch (error) {
            console.error('Error pausing subscription:', error);
            showSnackbar(t('error'));
        } finally {
            setSubscriptionActionId(null);
        }
    };

    const handleResumeSubscription = async (id: string) => {
        setSubscriptionActionId(id);
        try {
            await api.put(`/subscriptions/${id}/resume`);
            showSnackbar(t('subscriptionResumed'));
            refetchSubscriptions();
        } catch (error) {
            console.error('Error resuming subscription:', error);
            showSnackbar(t('error'));
        } finally {
            setSubscriptionActionId(null);
        }
    };

    const handleStartEditingInterval = (subscription: Subscription) => {
        setEditingSubscriptionId(subscription.id);
        setEditedInterval(String(subscription.interval));
    };

    const handleCancelEditingInterval = () => {
        setEditingSubscriptionId(null);
        setEditedInterval('');
        setIsSavingInterval(false);
    };

    const parsedEditedInterval = parsePositiveInteger(editedInterval);
    const isEditedIntervalValid = parsedEditedInterval !== null;

    const handleSaveSubscriptionInterval = async (id: string) => {
        if (parsedEditedInterval === null) return;

        setIsSavingInterval(true);

        try {
            await api.put(`/subscriptions/${id}`, { interval: parsedEditedInterval });
            showSnackbar(t('subscriptionUpdated'));
            await refetchSubscriptions();
            handleCancelEditingInterval();
        } catch (error) {
            console.error('Error updating subscription interval:', error);
            showSnackbar(t('subscriptionUpdateFailed'));
            setIsSavingInterval(false);
        }
    };

    const handleStartEditingRetention = (subscription: Subscription) => {
        setEditingRetentionId(subscription.id);
        setEditedRetention(subscription.retentionDays != null ? String(subscription.retentionDays) : '');
    };

    const handleRetentionInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setEditedRetention(event.target.value);
    };

    function createUnsubscribeHandler(subscription: Subscription) {
        return () => {
            handleUnsubscribeClick(subscription.id, subscription.author, subscription.subscriptionType);
        };
    }

    const handleCancelEditingRetention = () => {
        setEditingRetentionId(null);
        setEditedRetention('');
        setIsSavingRetention(false);
    };

    const handleOpenRetentionHelp = () => {
        setIsRetentionHelpOpen(true);
    };

    const handleCloseRetentionHelp = () => {
        setIsRetentionHelpOpen(false);
    };

    const parsedEditedRetention = editedRetention.trim() === ''
        ? null
        : parsePositiveInteger(editedRetention);
    const isEditedRetentionValid = editedRetention.trim() === '' || parsedEditedRetention !== null;

    const handleSaveRetention = async (id: string) => {
        if (!isEditedRetentionValid) return;

        setIsSavingRetention(true);

        try {
            await api.put(`/subscriptions/${id}`, { retentionDays: parsedEditedRetention });
            showSnackbar(t('retentionDaysUpdated'));
            await refetchSubscriptions();
            handleCancelEditingRetention();
        } catch (error) {
            console.error('Error updating subscription retention:', error);
            showSnackbar(t('retentionDaysUpdateFailed'));
            setIsSavingRetention(false);
        }
    };

    const handleStartEditingYtdlpConfig = (subscription: Subscription) => {
        setYtdlpConfigSub(subscription);
        setEditedYtdlpConfig(subscription.ytdlpConfig ?? '');
    };

    const handleCancelEditingYtdlpConfig = () => {
        setYtdlpConfigSub(null);
        setEditedYtdlpConfig('');
        setIsSavingYtdlpConfig(false);
    };

    const handleSaveYtdlpConfig = async () => {
        if (!ytdlpConfigSub) return;
        setIsSavingYtdlpConfig(true);
        try {
            await api.put(`/subscriptions/${ytdlpConfigSub.id}`, {
                ytdlpConfig: editedYtdlpConfig,
            });
            showSnackbar(t('ytdlpConfigOverrideUpdated'));
            await refetchSubscriptions();
            handleCancelEditingYtdlpConfig();
        } catch (error) {
            console.error('Error updating subscription yt-dlp config:', error);
            showSnackbar(t('ytdlpConfigOverrideUpdateFailed'));
            setIsSavingYtdlpConfig(false);
        }
    };

    const handleStartEditingFilenameTemplate = (subscription: Subscription) => {
        setFilenameTemplateSub(subscription);
        setEditedFilenameTemplate(subscription.filenameTemplate ?? '');
        setIsFilenameTemplateValid(true);
    };

    const handleCancelEditingFilenameTemplate = () => {
        setFilenameTemplateSub(null);
        setEditedFilenameTemplate('');
        setIsFilenameTemplateValid(true);
        setIsSavingFilenameTemplate(false);
    };

    const handleSaveFilenameTemplate = async () => {
        if (!filenameTemplateSub) return;
        setIsSavingFilenameTemplate(true);
        try {
            await api.put(`/subscriptions/${filenameTemplateSub.id}`, {
                filenameTemplate: editedFilenameTemplate.trim() || null,
            });
            showSnackbar(t('subscriptionFilenameTemplateUpdated'));
            await refetchSubscriptions();
            handleCancelEditingFilenameTemplate();
        } catch (error) {
            console.error('Error updating subscription filename template:', error);
            showSnackbar(t('subscriptionFilenameTemplateUpdateFailed'));
            setIsSavingFilenameTemplate(false);
        }
    };

    const formatRetentionDays = (retentionDays: number | null | undefined) => (
        retentionDays != null
            ? `${retentionDays} ${t('retentionDaysUnit')}`
            : t('retentionDaysDisabled')
    );

    const handlePauseTask = async (task: ContinuousDownloadTask) => {
        setTaskActionId(task.id);
        try {
            await api.put(`/subscriptions/tasks/${task.id}/pause`);
            showSnackbar(t('taskPaused'));
            refetchTasks();
        } catch (error) {
            console.error('Error pausing task:', error);
            showSnackbar(t('error'));
        } finally {
            setTaskActionId(null);
        }
    };

    const handleResumeTask = async (task: ContinuousDownloadTask) => {
        setTaskActionId(task.id);
        try {
            await api.put(`/subscriptions/tasks/${task.id}/resume`);
            showSnackbar(t('taskResumed'));
            refetchTasks();
        } catch (error) {
            console.error('Error resuming task:', error);
            showSnackbar(t('error'));
        } finally {
            setTaskActionId(null);
        }
    };

    const handleRetryTaskPlanning = async (task: ContinuousDownloadTask) => {
        setTaskActionId(task.id);
        try {
            await api.post(`/subscriptions/tasks/${task.id}/retry-planning`);
            showSnackbar(t('orderPreparationRetryStarted'));
            refetchTasks();
        } catch (error) {
            console.error('Error retrying task order preparation:', error);
            showSnackbar(t('orderPreparationRetryFailed'));
        } finally {
            setTaskActionId(null);
        }
    };

    const getTaskProgress = (task: ContinuousDownloadTask) => {
        if (task.totalVideos === 0) return 0;
        return Math.round((task.currentVideoIndex / task.totalVideos) * 100);
    };

    const isTaskPlanning = (task: ContinuousDownloadTask) =>
        task.runtimeState?.phase === 'planning';

    const getTaskOrderLabel = (task: ContinuousDownloadTask) => {
        const order = task.downloadOrder || 'dateDesc';
        const keyByOrder: Record<NonNullable<ContinuousDownloadTask['downloadOrder']>, TranslationKey> = {
            dateDesc: 'downloadOrderDateDesc',
            dateAsc: 'downloadOrderDateAsc',
            viewsDesc: 'downloadOrderViewsDesc',
            viewsAsc: 'downloadOrderViewsAsc',
        };
        return t(keyByOrder[order]);
    };

    const renderIntervalEditor = (subscriptionId: string, compact: boolean = false) => (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                minWidth: compact ? 0 : 180,
                flexWrap: compact ? 'wrap' : 'nowrap',
            }}
        >
            <TextField
                value={editedInterval}
                onChange={(e) => setEditedInterval(e.target.value)}
                size="small"
                type="number"
                autoFocus
                slotProps={{
                    htmlInput: {
                        min: 1,
                        step: 1,
                        'aria-label': t('checkIntervalMinutes'),
                    },
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        void handleSaveSubscriptionInterval(subscriptionId);
                    }
                    if (e.key === 'Escape') {
                        handleCancelEditingInterval();
                    }
                }}
                sx={{ width: compact ? 88 : 96 }}
            />
            <Typography variant="body2" color="text.secondary">
                {t('minutes')}
            </Typography>
            <IconButton
                size="small"
                color="primary"
                title={t('save')}
                onClick={() => void handleSaveSubscriptionInterval(subscriptionId)}
                disabled={!isEditedIntervalValid}
                loading={isSavingInterval}
            >
                <Check fontSize="small" />
            </IconButton>
            <IconButton
                size="small"
                color="inherit"
                title={t('cancel')}
                onClick={handleCancelEditingInterval}
                disabled={isSavingInterval}
            >
                <Close fontSize="small" />
            </IconButton>
        </Box>
    );

    function renderRetentionEditor(subscriptionId: string, compact: boolean = false) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    minWidth: compact ? 0 : 210,
                    flexWrap: compact ? 'wrap' : 'nowrap',
                }}
            >
                <TextField
                    value={editedRetention}
                    onChange={handleRetentionInputChange}
                    size="small"
                    type="number"
                    placeholder={t('retentionDaysDisabled')}
                    autoFocus
                    slotProps={{
                        htmlInput: {
                            min: 1,
                            step: 1,
                            'aria-label': t('retentionDays'),
                        },
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            void handleSaveRetention(subscriptionId);
                        }
                        if (e.key === 'Escape') {
                            handleCancelEditingRetention();
                        }
                    }}
                    sx={{ width: compact ? 88 : 96 }}
                />
                <Typography variant="body2" color="text.secondary">
                    {t('retentionDaysUnit')}
                </Typography>
                <IconButton
                    size="small"
                    color="primary"
                    title={t('save')}
                    onClick={() => {
                        void handleSaveRetention(subscriptionId);
                    }}
                    disabled={!isEditedRetentionValid}
                    loading={isSavingRetention}
                >
                    <Check fontSize="small" />
                </IconButton>
                <IconButton
                    size="small"
                    color="inherit"
                    title={t('cancel')}
                    onClick={handleCancelEditingRetention}
                    disabled={isSavingRetention}
                >
                    <Close fontSize="small" />
                </IconButton>
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
                {t(subscriptionCategory === 'all' ? 'subscriptions' : selectedCategory.label)}
            </Typography>

            <Tabs
                value={subscriptionCategory}
                onChange={handleCategoryChange}
                aria-label={t('subscriptionCategories')}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
            >
                {SUBSCRIPTION_CATEGORIES.map((category) => (
                    <Tab
                        key={category.value}
                        id={`subscription-category-${category.value}`}
                        aria-controls="subscription-list-panel"
                        value={category.value}
                        label={`${t(category.label)} (${subscriptionsByCategory[category.value].length})`}
                    />
                ))}
            </Tabs>

            <TableContainer
                component={Paper}
                id="subscription-list-panel"
                role="tabpanel"
                aria-labelledby={`subscription-category-${subscriptionCategory}`}
                tabIndex={0}
                sx={{ mt: 3 }}
            >
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>{t(subscriptionCategory === 'author' ? 'author' : 'authorOrPlaylist')}</TableCell>
                            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('platform')}</TableCell>
                            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('interval')}</TableCell>
                            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, whiteSpace: 'nowrap' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1.4 }}>
                                    <Box component="span">{t('lastCheck')} /</Box>
                                    <Box component="span">{t('nextCheck')}</Box>
                                </Box>
                            </TableCell>
                            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('downloads')}</TableCell>
                            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Box component="span">{t('retentionDays')}</Box>
                                    <IconButton
                                        size="small"
                                        onClick={handleOpenRetentionHelp}
                                        aria-label={t('retentionDaysHelpTitle')}
                                        title={t('retentionDaysHelpTitle')}
                                        sx={{ p: 0.25 }}
                                    >
                                        <HelpOutline fontSize="small" />
                                    </IconButton>
                                </Box>
                            </TableCell>
                            {!isVisitor && <TableCell align="right">{t('actions')}</TableCell>}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredSubscriptions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={isVisitor ? 6 : 7} align="center">
                                    <Typography color="text.secondary" sx={{ py: 4 }}>
                                        {t(selectedCategory.emptyLabel)}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedSubscriptions.map((sub) => {
                                const isEditingInterval = editingSubscriptionId === sub.id;
                                const isEditingRetention = editingRetentionId === sub.id;

                                return (
                                <TableRow key={sub.id}>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                            <Button
                                                href={sub.authorUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                sx={{ textTransform: 'none', justifyContent: 'flex-start', p: 0 }}
                                            >
                                                {sub.subscriptionType === 'channel_playlists'
                                                    ? `${sub.author} (${t('playlistsWatcher')})`
                                                    : sub.author}
                                            </Button>
                                            {isMobileLayout && (
                                                isEditingInterval ? (
                                                    renderIntervalEditor(sub.id, true)
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        {t('interval')}: {sub.interval} {t('minutes')}
                                                    </Typography>
                                                )
                                            )}
                                            {isMobileLayout && (
                                                isEditingRetention && !isVisitor ? (
                                                    renderRetentionEditor(sub.id, true)
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        {t('retentionDays')}: {formatRetentionDays(sub.retentionDays)}
                                                    </Typography>
                                                )
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{sub.platform}</TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                        {isEditingInterval && !isMobileLayout ? (
                                            renderIntervalEditor(sub.id)
                                        ) : (
                                            <>{sub.interval} {t('minutes')}</>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, whiteSpace: 'nowrap' }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1.4 }}>
                                            <Box component="span">
                                                {formatDisplayDateTimeMinutes(sub.lastCheck, t('never'))}
                                            </Box>
                                            <Box component="span">
                                                {formatDisplayDateTimeMinutes(getNextCheckTimestamp(sub), t('never'))}
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{sub.downloadCount}</TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                        {isEditingRetention && !isMobileLayout ? (
                                            renderRetentionEditor(sub.id)
                                        ) : (
                                            <Typography variant="body2" color={sub.retentionDays != null ? 'text.primary' : 'text.secondary'}>
                                                {formatRetentionDays(sub.retentionDays)}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    {!isVisitor && (
                                        <TableCell align="right">
                                            <IconButton
                                                color="primary"
                                                onClick={() => handleStartEditingInterval(sub)}
                                                title={t('editInterval')}
                                                disabled={isEditingInterval || isSavingInterval || isEditingRetention}
                                            >
                                                <Edit />
                                            </IconButton>
                                            <IconButton
                                                color="primary"
                                                onClick={() => void handleStartEditingRetention(sub)}
                                                title={t('editRetention')}
                                                disabled={isEditingRetention || isSavingRetention || isEditingInterval}
                                            >
                                                <AutoDelete />
                                            </IconButton>
                                            {canEditYtdlpConfig && (
                                                <IconButton
                                                    color={sub.ytdlpConfig ? 'secondary' : 'primary'}
                                                    onClick={() => handleStartEditingYtdlpConfig(sub)}
                                                    title={t('editYtdlpConfigOverride')}
                                                    disabled={isEditingInterval || isEditingRetention}
                                                >
                                                    <Tune />
                                                </IconButton>
                                            )}
                                            <IconButton
                                                color={sub.filenameTemplate ? 'secondary' : 'primary'}
                                                onClick={() => handleStartEditingFilenameTemplate(sub)}
                                                title={sub.filenameTemplate ? t('subscriptionFilenameTemplateCustom') : t('editSubscriptionFilenameTemplate')}
                                                disabled={isEditingInterval || isEditingRetention}
                                            >
                                                <DriveFileRenameOutline />
                                            </IconButton>
                                            <IconButton
                                                color="error"
                                                onClick={createUnsubscribeHandler(sub)}
                                                title={t('unsubscribe')}
                                                disabled={(isEditingInterval && isSavingInterval) || (isEditingRetention && isSavingRetention)}
                                            >
                                                <Delete />
                                            </IconButton>
                                            {sub.paused ? (
                                                <IconButton
                                                    color="success"
                                                    onClick={() => {
                                                        void handleResumeSubscription(sub.id);
                                                    }}
                                                    title={t('resumeSubscription')}
                                                    disabled={(isEditingInterval && isSavingInterval) || (isEditingRetention && isSavingRetention)}
                                                    loading={subscriptionActionId === sub.id}
                                                >
                                                    <PlayArrow />
                                                </IconButton>
                                            ) : (
                                                <IconButton
                                                    color="warning"
                                                    onClick={() => {
                                                        void handlePauseSubscription(sub.id);
                                                    }}
                                                    title={t('pauseSubscription')}
                                                    disabled={(isEditingInterval && isSavingInterval) || (isEditingRetention && isSavingRetention)}
                                                    loading={subscriptionActionId === sub.id}
                                                >
                                                    <Pause />
                                                </IconButton>
                                            )}
                                        </TableCell>
                                    )}
                                </TableRow>
                            )})
                        )}
	                    </TableBody>
	                </Table>
                    {filteredSubscriptions.length > DEFAULT_SUBSCRIPTIONS_ROWS_PER_PAGE && (
                        <TablePagination
                            component="div"
                            count={filteredSubscriptions.length}
                            page={safeSubscriptionsPage}
                            onPageChange={handleSubscriptionsPageChange}
                            rowsPerPage={subscriptionsRowsPerPage}
                            onRowsPerPageChange={handleSubscriptionsRowsPerPageChange}
                            rowsPerPageOptions={[10, 25, 50]}
                        />
                    )}
	            </TableContainer>

            {tasks.length > 0 && (
                <Box sx={{ mt: 4 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5" component="h2" fontWeight="bold">
                            {t('continuousDownloadTasks')}
                        </Typography>
                        {!isVisitor && (
                            <Button
                                variant="outlined"
                                color="error"
                                onClick={handleClearFinishedClick}
                                startIcon={<DeleteOutline />}
                                size="small"
                            >
                                {t('clearFinishedTasks')}
                            </Button>
                        )}
                    </Box>
                    {subscriptionCategory !== 'all' && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {t('subscriptionTasksAllCategories')}
                        </Typography>
                    )}
                    <TableContainer component={Paper} sx={{ mt: 2 }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>{t('authorOrPlaylist')}</TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('platform')}</TableCell>
                                    <TableCell>{t('status')}</TableCell>
                                    <TableCell>{t('progress')}</TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('downloaded')}</TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('skipped')}</TableCell>
                                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{t('failed')}</TableCell>
                                    {!isVisitor && <TableCell align="right">{t('actions')}</TableCell>}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {reversedTasks.map((task) => (
                                    <TableRow key={task.id}>
                                        <TableCell>{task.playlistName || task.author}</TableCell>
                                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{task.platform}</TableCell>
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                color={
                                                    task.status === 'completed'
                                                        ? 'success.main'
                                                        : task.status === 'cancelled'
                                                            ? 'error.main'
                                                            : 'info.main'
                                                }
                                            >
                                                {t(`taskStatus${task.status.charAt(0).toUpperCase() + task.status.slice(1)}` as TranslationKey)}
                                            </Typography>
                                            {isTaskPlanning(task) && (
                                                <Typography variant="caption" color="text.secondary">
                                                    {t('preparingOrderMetadata')}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ minWidth: 100 }}>
                                                {isTaskPlanning(task) ? (
                                                    <>
                                                        <LinearProgress
                                                            variant="indeterminate"
                                                            sx={{ mb: 0.5 }}
                                                        />
                                                        <Typography variant="caption" color="text.secondary" display="block">
                                                            {t('preparingOrderMetadata')}
                                                        </Typography>
                                                    </>
                                                ) : (
                                                    <>
                                                        <LinearProgress
                                                            variant="determinate"
                                                            value={getTaskProgress(task)}
                                                            sx={{ mb: 0.5 }}
                                                        />
                                                        <Typography variant="caption" color="text.secondary" display="block">
                                                            {task.currentVideoIndex} / {task.totalVideos || '?'}
                                                        </Typography>
                                                    </>
                                                )}
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    {t('selectedDownloadOrder', { order: getTaskOrderLabel(task) })}
                                                </Typography>
                                                {task.planningError && (
                                                    <Typography variant="caption" color="error" display="block">
                                                        {task.planningError.message}
                                                    </Typography>
                                                )}
                                                {task.pauseReason && (
                                                    <Typography variant="caption" color="warning.main" display="block">
                                                        {t(TASK_PAUSE_REASON_KEYS[task.pauseReason.code], {
                                                            count: task.pauseReason.failureCount ?? 0,
                                                        })}
                                                    </Typography>
                                                )}
                                                {task.orderingWarnings?.map((warning) => (
                                                    <Typography
                                                        key={`${warning.code}-${warning.message}`}
                                                        variant="caption"
                                                        color="warning.main"
                                                        display="block"
                                                    >
                                                        {warning.message}
                                                    </Typography>
                                                ))}
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{task.downloadedCount}</TableCell>
                                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{task.skippedCount}</TableCell>
                                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{task.failedCount}</TableCell>
                                        {!isVisitor && (
                                            <TableCell align="right">
                                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                                    {task.status !== 'completed' && task.status !== 'cancelled' && (
                                                        <IconButton
                                                            color="error"
                                                            onClick={() => handleCancelTaskClick(task)}
                                                            title={t('cancelTask')}
                                                            size="small"
                                                        >
                                                            <Cancel />
                                                        </IconButton>
                                                    )}
                                                    {(task.status === 'active') && (
                                                        <IconButton
                                                            color="warning"
                                                            onClick={() => handlePauseTask(task)}
                                                            title={t('pauseTask')}
                                                            size="small"
                                                            loading={taskActionId === task.id}
                                                        >
                                                            <Pause />
                                                        </IconButton>
                                                    )}
                                                    {(task.status === 'paused') && (
                                                        <IconButton
                                                            color="success"
                                                            onClick={() => handleResumeTask(task)}
                                                            title={t('resumeTask')}
                                                            size="small"
                                                            loading={taskActionId === task.id}
                                                        >
                                                            <PlayArrow />
                                                        </IconButton>
                                                    )}
                                                    {task.status === 'cancelled' && task.planningError?.retryable && (
                                                        <IconButton
                                                            color="primary"
                                                            onClick={() => void handleRetryTaskPlanning(task)}
                                                            title={t('retryOrderPreparation')}
                                                            size="small"
                                                            loading={taskActionId === task.id}
                                                        >
                                                            <Replay />
                                                        </IconButton>
                                                    )}
                                                    {(task.status === 'completed' || task.status === 'cancelled') && (
                                                        <IconButton
                                                            color="error"
                                                            onClick={() => handleDeleteTaskClick(task)}
                                                            title={t('deleteTask')}
                                                            size="small"
                                                        >
                                                            <DeleteOutline />
                                                        </IconButton>
                                                    )}
                                                </Box>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            <ConfirmationModal
                isOpen={isUnsubscribeModalOpen}
                onClose={() => setIsUnsubscribeModalOpen(false)}
                onConfirm={handleConfirmUnsubscribe}
                title={t('unsubscribe')}
                message={t('confirmUnsubscribe', { author: selectedSubscription?.author || '' })}
                confirmText={t('unsubscribe')}
                cancelText={t('cancel')}
                isDanger
            />
            <ConfirmationModal
                isOpen={isCancelTaskModalOpen}
                onClose={() => setIsCancelTaskModalOpen(false)}
                onConfirm={handleConfirmCancelTask}
                title={t('cancelTask')}
                message={t('confirmCancelTask', { author: selectedTask?.author || '' })}
                confirmText={t('cancelTask')}
                cancelText={t('cancel')}
                isDanger
            />
            <ConfirmationModal
                isOpen={isDeleteTaskModalOpen}
                onClose={() => setIsDeleteTaskModalOpen(false)}
                onConfirm={handleConfirmDeleteTask}
                title={t('deleteTask')}
                message={t('confirmDeleteTask', { author: selectedTask?.author || '' })}
                confirmText={t('deleteTask')}
                cancelText={t('cancel')}
                isDanger
            />
            <ConfirmationModal
                isOpen={isClearFinishedModalOpen}
                onClose={() => setIsClearFinishedModalOpen(false)}
                onConfirm={handleConfirmClearFinished}
                title={t('clearFinishedTasks')}
                message={t('confirmClearFinishedTasks')}
                confirmText={t('clear')}
                cancelText={t('cancel')}
                isDanger
            />
            <ConfirmationModal
                isOpen={isRetentionHelpOpen}
                onClose={handleCloseRetentionHelp}
                onConfirm={handleCloseRetentionHelp}
                title={t('retentionDaysHelpTitle')}
                message={t('retentionDaysHelpMessage')}
                confirmText={t('ok')}
                showCancel={false}
            />
            <Dialog
                open={ytdlpConfigSub !== null}
                onClose={handleCancelEditingYtdlpConfig}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>{t('editYtdlpConfigOverride')}</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        {t('ytdlpConfigOverrideHelp')}
                    </DialogContentText>
                    <TextField
                        autoFocus
                        fullWidth
                        multiline
                        minRows={3}
                        variant="outlined"
                        placeholder={t('ytdlpConfigOverridePlaceholder')}
                        value={editedYtdlpConfig}
                        onChange={(e) => setEditedYtdlpConfig(e.target.value)}
                        slotProps={{ htmlInput: { spellCheck: false, style: { fontFamily: 'monospace' } } }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCancelEditingYtdlpConfig} color="inherit" disabled={isSavingYtdlpConfig}>
                        {t('cancel')}
                    </Button>
                    <Button
                        onClick={() => void handleSaveYtdlpConfig()}
                        variant="contained"
                        color="primary"
                        disabled={isSavingYtdlpConfig}
                    >
                        {t('save')}
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={filenameTemplateSub !== null}
                onClose={handleCancelEditingFilenameTemplate}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>{t('editSubscriptionFilenameTemplate')}</DialogTitle>
                <DialogContent>
                    {filenameTemplateSub && (
                        <DialogContentText sx={{ mb: 2 }}>
                            {filenameTemplateSub.author}
                        </DialogContentText>
                    )}
                    <SubscriptionFilenameTemplateField
                        value={editedFilenameTemplate}
                        onChange={setEditedFilenameTemplate}
                        sourceCollectionType={
                            filenameTemplateSub?.subscriptionType === 'playlist' ||
                            filenameTemplateSub?.subscriptionType === 'channel_playlists'
                                ? 'playlist'
                                : 'channel'
                        }
                        disabled={isSavingFilenameTemplate}
                        onValidityChange={setIsFilenameTemplateValid}
                    />
                    <DialogContentText sx={{ mt: 2, color: 'text.secondary' }}>
                        {t('subscriptionFilenameTemplateFutureOnly')}
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCancelEditingFilenameTemplate} color="inherit" disabled={isSavingFilenameTemplate}>
                        {t('cancel')}
                    </Button>
                    <Button
                        onClick={() => void handleSaveFilenameTemplate()}
                        variant="contained"
                        color="primary"
                        disabled={isSavingFilenameTemplate || !isFilenameTemplateValid}
                    >
                        {t('save')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container >
    );
};

export default SubscriptionsPage;
