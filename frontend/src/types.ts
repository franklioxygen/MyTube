export interface Video {
  id: string;
  title: string;
  author: string;
  date: string;
  source: "youtube" | "bilibili" | "twitch" | "local" | "missav";
  sourceUrl: string;
  videoFilename?: string;
  thumbnailFilename?: string;
  thumbnailUrl?: string;
  videoPath?: string;
  thumbnailPath?: string | null;
  addedAt: string;
  partNumber?: number;
  totalParts?: number;
  seriesTitle?: string;
  rating?: number;
  tags?: string[];
  /** Source tag suggestions (issue #546). Only present on the detail response. */
  autoTags?: string[];
  viewCount?: number;
  progress?: number;
  progressUpdatedAt?: number;
  duration?: string;
  fileSize?: string; // Size in bytes as string
  width?: number;
  height?: number;
  mediaType?: 'video' | 'audio';
  lastPlayedAt?: number;
  subtitles?: Array<{ language: string; filename: string; path: string }>;
  description?: string;
  visibility?: number; // 1 = visible, 0 = hidden
  autoDeleteLocked?: number | null; // 1 = locked (protected from auto-delete); null/0 = unlocked
  signedUrl?: string; // Pre-signed URL for cloud video
  signedThumbnailUrl?: string; // Pre-signed URL for cloud thumbnail
  authorAvatarFilename?: string;
  authorAvatarPath?: string;
  authorAvatarOrigin?: "custom" | "auto" | "none";
  /** Set on items synced from another instance; absent on native videos. */
  origin?: LibraryOrigin;
  /** Remote items only: `stale` after a failed sync, `offline` when unreachable now. */
  availability?: "online" | "stale" | "offline";
  lastSyncedAt?: number | null;
  /** Remote items only: what this instance can do with them. */
  capabilities?: LibraryCapabilities;
  [key: string]: any;
}

export type LibraryOrigin =
  | { kind: "local" }
  | { kind: "remote"; instanceId: string; instanceName: string };

export interface LibraryCapabilities {
  canPlay: boolean;
  canSaveProgress: boolean;
  canRecordView: boolean;
  canAddToCollection: boolean;
  canEdit: boolean;
  canRate: boolean;
  canDelete: boolean;
  canReadComments: boolean;
  canUseDanmaku: boolean;
  canManageSubtitles: boolean;
  canRefreshThumbnail: boolean;
  canExport: boolean;
  canShare: boolean;
}

/**
 * One entry of the external (YouTube/Bilibili) search results returned by
 * GET /api/search — see backend ytdlpSearch.ts for the field mapping.
 */
export interface VideoSearchResult {
  id: string;
  title: string;
  author?: string;
  thumbnailUrl?: string;
  duration?: number | string;
  viewCount?: number;
  sourceUrl: string;
  source: "youtube" | "bilibili";
}

export interface Collection {
  id: string;
  name: string;
  videos: string[];
  createdAt: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface FavoriteCollectionItem {
  collectionId: string;
  name: string;
  title?: string;
  sourcePlatform?: string;
  videoCount: number;
  thumbnailVideoId?: string;
  favoritedAt: number;
}

export interface FavoriteAuthorItem {
  author: string;
  displayName: string;
  avatarPath?: string;
  channelUrl?: string;
  videoCount: number;
  favoritedAt: number;
}

export interface DownloadInfo {
  author?: string;
  sourceCollectionName?: string;
  id: string;
  title: string;
  timestamp?: number;
  progress?: number;
  speed?: string;
  totalSize?: string;
  downloadedSize?: string;
  filename?: string;
  sourceUrl?: string;
  type?: string;
}

export type DownloadOrder = 'dateDesc' | 'dateAsc' | 'viewsDesc' | 'viewsAsc';

export interface TaskPlanningError {
  message: string;
  retryable: boolean;
  code: string;
}

export interface TaskOrderingWarning {
  code: 'ORDERING_METADATA_PARTIAL' | string;
  message: string;
  knownCount: number;
  unknownCount: number;
}

/** Why MyTube paused a task by itself. Absent when the user paused it. */
export interface TaskPauseReason {
  code: 'rate_limited' | 'consecutive_failures' | 'listing_failed' | 'stalled';
  failureCount?: number;
}

export interface TaskPlanningProgress {
  enumerated: number;
  hydrated: number;
  requiredMetadataKnown: number;
  requiredMetadataUnknown: number;
}

export interface ContinuousTaskRuntimeState {
  phase: 'planning' | 'downloading' | 'terminal';
  planningProgress?: TaskPlanningProgress;
}

export interface ContinuousDownloadTask {
  id: string;
  subscriptionId?: string;
  collectionId?: string;
  playlistName?: string;
  authorUrl: string;
  author: string;
  platform: string;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  totalVideos: number;
  downloadedCount: number;
  skippedCount: number;
  failedCount: number;
  currentVideoIndex: number;
  createdAt: number;
  updatedAt?: number;
  completedAt?: number;
  error?: string;
  downloadOrder?: DownloadOrder;
  frozenVideoListPath?: string;
  planningError?: TaskPlanningError;
  pauseReason?: TaskPauseReason;
  orderingWarnings?: TaskOrderingWarning[];
  runtimeState?: ContinuousTaskRuntimeState;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  date: string;
  avatar?: string;
}

export type AuthorOrganizationMode =
  | 'root'
  | 'author_folder_only'
  | 'author_collection_linked';

export type UploadFilenameMode = 'generated' | 'original';

export type AdminTrustLevel = 'application' | 'container' | 'host';

export type LiveTranslationModel = 'gemini-3.5-live-translate-preview';

export interface VisitorUser {
  id: string;
  username: string;
  role: 'visitor';
  enabled: boolean;
  isLegacyShared: boolean;
  sessionVersion?: number;
  createdAt: number;
  updatedAt: number;
  lastLoginAt: number | null;
}

export interface DeploymentSecurityModel {
  adminTrustLevel: AdminTrustLevel;
  adminTrustedWithContainer: boolean;
  adminTrustedWithHost: boolean;
  source: 'env';
}

/** Keep in sync with SPONSORBLOCK_CATEGORIES in backend/src/types/settings.ts. */
export type SponsorBlockCategory =
  | 'sponsor'
  | 'selfpromo'
  | 'interaction'
  | 'intro'
  | 'outro'
  | 'preview'
  | 'hook'
  | 'music_offtopic'
  | 'filler';
export type SponsorBlockMode = 'auto' | 'manual' | 'off';
/** Whose segments a video gets: SponsorBlock for YouTube, BilibiliSponsorBlock for Bilibili. */
export type SponsorBlockProvider = 'youtube' | 'bilibili';

/** One segment as GET /api/videos/:id/sponsorblock returns it. */
export interface SponsorSegment {
  uuid: string;
  /** Any upstream category; only SponsorBlockCategory values can be skipped. */
  category: string;
  actionType: 'skip' | 'mute' | 'poi' | 'full';
  start: number;
  end: number;
  /** Duration of the video the segment was submitted against; 0 when unknown. */
  videoDuration: number;
}

/** Another file of a video that the player can switch to (player quality menu). */
export interface VideoVariant {
  id: string;
  /** `generated` was transcoded from the original; `uploaded` is a version an admin added. */
  kind: 'generated' | 'uploaded';
  height: number;
  width: number;
  fileSize: number;
  container: string;
  videoCodec: string | null;
  /** Relative to the backend; prefix with getBackendUrl() like other media. */
  url: string;
}

/** A version an admin added to a video, as its management dialog lists it. */
export interface VideoSource {
  id: string;
  originalName: string;
  height: number;
  width: number;
  videoCodec: string | null;
  container: string;
  fileSize: number;
  durationSeconds: number | null;
  durationDiffers: boolean;
  /** False when its file is missing or incomplete on the server. */
  available: boolean;
}

export interface VideoSourcesResponse {
  sources: VideoSource[];
}

export interface VideoVariantJob {
  height: number;
  status: 'queued' | 'running' | 'failed';
  progress: number;
  error: string | null;
}

export type VideoVariantUnavailableReason =
  | 'audio'
  | 'cloud'
  | 'mount'
  | 'notLocal'
  | 'sourceMissing'
  | 'resolutionUnknown'
  | 'ffmpegUnavailable';

export interface VideoVariantCapabilities {
  canTranscode: boolean;
  reason: VideoVariantUnavailableReason | null;
  busy: 'renaming' | null;
  freeBytes: number | null;
  requiredBytes: number | null;
}

export interface VideoVariantsResponse {
  original: {
    height: number | null;
    width: number | null;
    fileSize: number | null;
    container: string | null;
  };
  variants: VideoVariant[];
  /** The rest is sent to admins only. */
  generatable?: Array<{ height: number; estimatedBytes: number | null }>;
  jobs?: VideoVariantJob[];
  capabilities?: VideoVariantCapabilities;
}

export interface SponsorBlockResponse {
  status: 'disabled' | 'unsupported' | 'ready' | 'none' | 'unavailable';
  segments: SponsorSegment[];
}

export interface Settings {
  loginEnabled: boolean;
  password?: string;
  apiKeyEnabled?: boolean;
  apiKey?: string;
  isPasswordSet?: boolean;
  passwordLoginAllowed?: boolean;
  isVisitorPasswordSet?: boolean;
  hasVisitorUsers?: boolean;
  defaultAutoPlay: boolean;
  defaultAutoLoop: boolean;
  maxConcurrentDownloads: number;
  autoRetryEnabled?: boolean;
  autoRetryTimes?: number;
  autoRetryIntervalMinutes?: number;
  // Days to keep completed download-history entries; 0 = keep forever.
  downloadHistoryRetentionDays?: number;
  // Wait between two videos of a continuous download task; 0 = the built-in pause.
  backfillIntervalMinSeconds?: number;
  backfillIntervalMaxSeconds?: number;
  // 0 = never pause a task automatically.
  backfillPauseAfterFailures?: number;
  dontSkipDeletedVideo?: boolean;
  // Auto-delete interval (library-wide age-based cleanup). autoDeleteLastRunAt is
  // system-managed and read-only if surfaced.
  autoDeleteEnabled?: boolean;
  autoDeleteIntervalDays?: number;
  autoDeleteLastRunAt?: number;
  language: string;
  tags: string[];
  cloudDriveEnabled: boolean;
  openListApiUrl: string;
  openListToken: string;
  openListPublicUrl?: string;
  cloudDrivePath: string;
  cloudDriveScanPaths?: string;
  homeSidebarOpen?: boolean;
  subtitlesEnabled?: boolean;
  downloadBilibiliDanmaku?: boolean;
  playerSeekShortSeconds?: number;
  playerSeekMediumSeconds?: number;
  playerSeekLongSeconds?: number;
  websiteName?: string;
  itemsPerPage?: number;
  ytDlpConfig?: string;
  showYoutubeSearch?: boolean;
  showBilibiliSearch?: boolean;
  proxyOnlyYoutube?: boolean;
  ytDlpProxyBypassHosts?: string;
  moveSubtitlesToVideoFolder?: boolean;
  moveThumbnailsToVideoFolder?: boolean;
  authorOrganizationMode?: AuthorOrganizationMode;
  saveAuthorFilesToCollection?: boolean;
  uploadFilenameMode?: UploadFilenameMode;
  visitorPassword?: string;
  visitorUserEnabled?: boolean;
  infiniteScroll?: boolean;
  videoColumns?: number;
  cloudflaredTunnelEnabled?: boolean;
  cloudflaredToken?: string;
  allowedHosts?: string;
  pauseOnFocusLoss?: boolean;
  hooks?: {
    task_before_start?: string;
    task_success?: string;
    task_fail?: string;
    task_cancel?: string;
  };
  playSoundOnTaskComplete?: string;
  tmdbApiKey?: string;
  mountDirectories?: string;
  defaultSort?: string;
  showTagsOnThumbnail?: boolean;
  autoTagsFromSource?: boolean;
  searchAutoTags?: boolean;
  tagAliases?: Record<string, string>;
  /** Skip SponsorBlock segments of YouTube videos during playback (issue #555). */
  sponsorBlockEnabled?: boolean;
  /** The same for Bilibili videos, with BilibiliSponsorBlock's data. */
  bilibiliSponsorBlockEnabled?: boolean;
  /** Where Bilibili segments are looked up (issue #596); empty means nowhere. Admins only. */
  bilibiliSponsorBlockServerUrl?: string;
  /** Per-category mode, shared by both; a missing category is "off". */
  sponsorBlockCategories?: Partial<Record<SponsorBlockCategory, SponsorBlockMode>>;
  preferredAudioLanguage?: string;
  audioFormat?: 'm4a' | 'mp3' | 'opus';
  defaultVideoCodec?: string;
  preferredVideoContainer?: 'auto' | 'mp4' | 'webm' | 'mkv';
  preferredVideoResolution?: string;
  preferredVideoResolutionStrict?: boolean;
  authorTags?: Record<string, string[]>;
  collectionTags?: Record<string, string[]>;
  playFromBeginning?: boolean;
  theme?: 'light' | 'dark' | 'system';
  showThemeButton?: boolean;
  showAudioDownloadButton?: boolean;
  telegramEnabled?: boolean;
  telegramBotToken?: string;
  telegramChatId?: string;
  telegramDownloadEnabled?: boolean;
  telegramNotifyOnSuccess?: boolean;
  telegramNotifyOnFail?: boolean;
  telegramUseProxy?: boolean;
  twitchClientId?: string;
  twitchClientSecret?: string;
  deploymentSecurity?: DeploymentSecurityModel;
  downloadFilenameMode?: 'legacy' | 'template';
  downloadFilenamePresetId?:
    | 'legacy'
    | 'media_center_date_index'
    | 'media_center_playlist_season'
    | 'source_date_flat'
    | 'source_date_id'
    | 'channel_year_date_index'
    | 'playlist_static_index'
    | 'playlist_static_date'
    | 'custom';
  downloadFilenameTemplate?: string;
  mediaServerExportMode?: 'off' | 'nfo' | 'nfo_and_source_json';
  // Statistics
  statisticsEnabled?: boolean;
  statisticsRetentionDays?: number | null;
  statisticsCaptureSearchText?: boolean;
  statisticsTrackVisitorActivity?: boolean;
  statisticsKeepDataWhenDisabled?: boolean;
  statisticsTimezone?: string;
  // Live audio translation
  liveTranslationEnabled?: boolean;
  liveTranslationModel?: LiveTranslationModel;
  liveTranslationApiKey?: string;
  liveTranslationSourceLanguage?: string; // currently "auto" only
  liveTranslationTargetLanguage?: string; // BCP-47
  /** When true, live translation shows subtitles and keeps original audio; translated speech is not played. */
  liveTranslationOriginalAudioWithSubtitles?: boolean;
  liveTranslationApiKeyConfigured?: boolean; // response-only, not persisted
}
