export type DownloadFilenameMode = "legacy" | "template";

export type DownloadFilenamePresetId =
  | "legacy"
  | "media_center_date_index"
  | "media_center_playlist_season"
  | "source_date_flat"
  | "source_date_id"
  | "channel_year_date_index"
  | "playlist_static_index"
  | "playlist_static_date"
  | "custom";

export const LEGACY_DOWNLOAD_FILENAME_TEMPLATE =
  "{{ title }}-{{ uploader }}-{{ upload_year }}.{{ ext }}";

export type MediaServerExportMode = "off" | "nfo" | "nfo_and_source_json";
export type AuthorOrganizationMode =
  | "root"
  | "author_folder_only"
  | "author_collection_linked";
// How uploaded video files are named on disk. "generated" keeps the historical
// <epoch-ms>-<hex>.<ext> names; "original" keeps the uploaded filename and adds
// a short ID only on collision. Only new uploads are affected.
export const UPLOAD_FILENAME_MODES = ["generated", "original"] as const;
export type UploadFilenameMode = (typeof UPLOAD_FILENAME_MODES)[number];
export const PREFERRED_VIDEO_CONTAINERS = [
  "auto",
  "mp4",
  "webm",
  "mkv",
] as const;
export type PreferredVideoContainer = (typeof PREFERRED_VIDEO_CONTAINERS)[number];
export type ExplicitPreferredVideoContainer = Exclude<
  PreferredVideoContainer,
  "auto"
>;

export type LiveTranslationModel = "gemini-3.5-live-translate-preview";
export const AUDIO_FORMATS = ["m4a", "mp3", "opus"] as const;
export type AudioFormat = (typeof AUDIO_FORMATS)[number];
export const DEFAULT_PLAYER_SEEK_SHORT_SECONDS = 10;
export const DEFAULT_PLAYER_SEEK_MEDIUM_SECONDS = 60;
export const DEFAULT_PLAYER_SEEK_LONG_SECONDS = 600;
export const MIN_PLAYER_SEEK_SECONDS = 1;
export const MAX_PLAYER_SEEK_SECONDS = 3600;

// Auto-delete interval (library-wide age-based cleanup). Whole days, required
// when the feature is enabled.
export const MIN_AUTO_DELETE_INTERVAL_DAYS = 1;
export const MAX_AUTO_DELETE_INTERVAL_DAYS = 3650;
export const DEFAULT_AUTO_DELETE_INTERVAL_DAYS = 30;

// SponsorBlock categories a viewer can choose to skip during playback
// (issue #555). poi_highlight and exclusive_access are not skips, so they are
// fetched but not configurable yet. "hook" exists on YouTube's SponsorBlock
// only; BilibiliSponsorBlock servers have the rest. Keep in sync with
// frontend/src/utils/sponsorBlock.ts.
export const SPONSORBLOCK_CATEGORIES = [
  "sponsor",
  "selfpromo",
  "interaction",
  "intro",
  "outro",
  "preview",
  "hook",
  "music_offtopic",
  "filler",
] as const;
export type SponsorBlockCategory = (typeof SPONSORBLOCK_CATEGORIES)[number];
export const SPONSORBLOCK_MODES = ["auto", "manual", "off"] as const;
export type SponsorBlockMode = (typeof SPONSORBLOCK_MODES)[number];
export type SponsorBlockCategorySettings = Partial<
  Record<SponsorBlockCategory, SponsorBlockMode>
>;

/**
 * Validates a sponsorBlockCategories value. Categories this version does not
 * know are dropped so a newer client cannot make an older server reject the
 * whole save; a known category with an unknown mode is invalid (null).
 */
export function normalizeSponsorBlockCategories(
  value: unknown
): SponsorBlockCategorySettings | null {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    return null;
  }
  const result: SponsorBlockCategorySettings = {};
  for (const category of SPONSORBLOCK_CATEGORIES) {
    if (!Object.prototype.hasOwnProperty.call(value, category)) continue;
    const mode = (value as Record<string, unknown>)[category];
    if (!SPONSORBLOCK_MODES.includes(mode as SponsorBlockMode)) return null;
    result[category] = mode as SponsorBlockMode;
  }
  return result;
}

/**
 * Validates a BilibiliSponsorBlock server address (issue #596): "" when none
 * is set, the URL without a trailing slash, or null when it is not an http(s)
 * URL. Credentials, a query and a fragment are refused, since the lookup path
 * is appended to it.
 */
export function normalizeSponsorBlockServerUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password || url.search || url.hash) return null;
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}

export function normalizeAudioFormat(value: unknown): AudioFormat {
  return typeof value === "string" && AUDIO_FORMATS.includes(value as AudioFormat)
    ? (value as AudioFormat)
    : "m4a";
}

export interface Settings {
  loginEnabled: boolean;
  password?: string;
  apiKeyEnabled?: boolean;
  apiKey?: string;
  passwordLoginAllowed?: boolean;
  defaultAutoPlay: boolean;
  defaultAutoLoop: boolean;
  maxConcurrentDownloads: number;
  autoRetryEnabled?: boolean;
  autoRetryTimes?: number;
  autoRetryIntervalMinutes?: number;
  // Days to keep completed download-history rows (success/failed/partial/
  // skipped). 0 disables pruning. Rows for deleted videos and pending retries
  // are always kept — other features read them.
  downloadHistoryRetentionDays?: number;
  // Wait between two videos of a backfill task, picked at random between the
  // two values. 0 keeps the built-in one-second pause.
  backfillIntervalMinSeconds?: number;
  backfillIntervalMaxSeconds?: number;
  // Consecutive failures after which a backfill task pauses itself. 0 also
  // turns off pausing on a rate limit.
  backfillPauseAfterFailures?: number;
  dontSkipDeletedVideo?: boolean;
  // Auto-delete interval (library-wide age-based cleanup)
  autoDeleteEnabled?: boolean; // master toggle; off by default
  autoDeleteIntervalDays?: number; // required when enabled; whole days 1..3650
  autoDeleteLastRunAt?: number; // epoch ms of the last successful sweep (system-managed)
  language: string;
  tags?: string[];
  cloudDriveEnabled?: boolean;
  openListApiUrl?: string;
  openListToken?: string;
  openListPublicUrl?: string;
  cloudDrivePath?: string;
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
  visitorPasswordMigratedAt?: number;
  visitorUserEnabled?: boolean;
  infiniteScroll?: boolean;
  videoColumns?: number;
  cloudflaredTunnelEnabled?: boolean;
  cloudflaredToken?: string;
  allowedHosts?: string;
  pauseOnFocusLoss?: boolean;
  playSoundOnTaskComplete?: string;
  tmdbApiKey?: string;
  mountDirectories?: string;
  defaultSort?: string;
  preferredAudioLanguage?: string;
  audioFormat?: AudioFormat;
  defaultVideoCodec?: string;
  preferredVideoContainer?: PreferredVideoContainer;
  // Preferred maximum video resolution height (issue #295). "auto" lets the
  // downloader pick the best available; a numeric string (e.g. "1080") caps the
  // selection. When preferredVideoResolutionStrict is true, an episode that
  // cannot meet the cap fails instead of falling back to a lower resolution.
  preferredVideoResolution?: string;
  preferredVideoResolutionStrict?: boolean;
  authorTags?: Record<string, string[]>;
  collectionTags?: Record<string, string[]>;
  showTagsOnThumbnail?: boolean;
  // Store yt-dlp source tags as per-video suggestions (videos.auto_tags,
  // issue #546). Off by default; never feeds settings.tags.
  autoTagsFromSource?: boolean;
  // Library search also matches those suggestions (issue #546 phase three).
  // Off by default; filters, RSS and recommendations still read tags only.
  searchAutoTags?: boolean;
  // Lowercase alias → canonical tag, applied to source tags before they are
  // stored as suggestions (issue #546 phase two).
  tagAliases?: Record<string, string>;
  // Skip SponsorBlock segments of YouTube videos during playback (issue #555).
  // Off by default; while off the server never contacts sponsor.ajay.app.
  sponsorBlockEnabled?: boolean;
  // The same for Bilibili videos, from a BilibiliSponsorBlock server. Off by
  // default; while off the server never contacts one.
  bilibiliSponsorBlockEnabled?: boolean;
  // That server's address, such as one BiliFlashDrop lists (issue #596).
  // Empty by default: nothing is looked up until the admin names a server.
  bilibiliSponsorBlockServerUrl?: string;
  // Per-category mode, shared by both; a category that is missing is "off".
  sponsorBlockCategories?: SponsorBlockCategorySettings;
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
  // Reach Telegram through the proxy of the yt-dlp configuration, whatever
  // proxyOnlyYoutube says.
  telegramUseProxy?: boolean;
  twitchClientId?: string;
  twitchClientSecret?: string;
  downloadFilenameMode?: DownloadFilenameMode;
  downloadFilenamePresetId?: DownloadFilenamePresetId;
  downloadFilenameTemplate?: string;
  mediaServerExportMode?: MediaServerExportMode;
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

export const DEFAULT_BACKFILL_PAUSE_AFTER_FAILURES = 5;
export const MAX_BACKFILL_INTERVAL_SECONDS = 24 * 60 * 60;
export const MAX_BACKFILL_PAUSE_AFTER_FAILURES = 100;

/**
 * The admin password older versions stored when login was enabled without one
 * (GHSA-8g5g-544w-xhgv). It is public, so it is refused at login even where it
 * is still stored, and can never be set again.
 */
// nosemgrep: codacy.javascript.security.hard-coded-password
export const RETIRED_DEFAULT_ADMIN_PASSWORD = "123";

export const defaultSettings: Settings = {
  loginEnabled: false,
  password: "",
  apiKeyEnabled: false,
  apiKey: "",
  defaultAutoPlay: false,
  defaultAutoLoop: false,
  maxConcurrentDownloads: 3,
  autoRetryEnabled: false,
  autoRetryTimes: 3,
  autoRetryIntervalMinutes: 5,
  downloadHistoryRetentionDays: 0,
  backfillIntervalMinSeconds: 0,
  backfillIntervalMaxSeconds: 0,
  backfillPauseAfterFailures: DEFAULT_BACKFILL_PAUSE_AFTER_FAILURES,
  autoDeleteEnabled: false,
  autoDeleteIntervalDays: DEFAULT_AUTO_DELETE_INTERVAL_DAYS, // sensible starting value; inert while disabled
  // autoDeleteLastRunAt is written by the sweep, not seeded
  language: "en",
  theme: "system",
  defaultSort: "dateDesc",
  cloudDriveEnabled: false,
  openListApiUrl: "",
  openListToken: "",
  openListPublicUrl: "",
  cloudDrivePath: "",
  cloudDriveScanPaths: "",
  homeSidebarOpen: true,
  subtitlesEnabled: true,
  downloadBilibiliDanmaku: false,
  playerSeekShortSeconds: DEFAULT_PLAYER_SEEK_SHORT_SECONDS,
  playerSeekMediumSeconds: DEFAULT_PLAYER_SEEK_MEDIUM_SECONDS,
  playerSeekLongSeconds: DEFAULT_PLAYER_SEEK_LONG_SECONDS,
  websiteName: "MyTube",
  itemsPerPage: 12,
  showYoutubeSearch: true,
  showBilibiliSearch: false,
  authorOrganizationMode: "root",
  uploadFilenameMode: "generated",
  preferredVideoContainer: "auto",
  audioFormat: "m4a",
  preferredVideoResolution: "auto",
  preferredVideoResolutionStrict: false,
  infiniteScroll: false,
  videoColumns: 4,
  pauseOnFocusLoss: false,
  playSoundOnTaskComplete: "",
  tmdbApiKey: "",
  showTagsOnThumbnail: true,
  autoTagsFromSource: false,
  searchAutoTags: false,
  sponsorBlockEnabled: false,
  bilibiliSponsorBlockEnabled: false,
  bilibiliSponsorBlockServerUrl: "",
  sponsorBlockCategories: { sponsor: "auto" },
  playFromBeginning: false,
  showThemeButton: true,
  showAudioDownloadButton: true,
  telegramEnabled: false,
  telegramBotToken: "",
  telegramChatId: "",
  telegramDownloadEnabled: false,
  telegramNotifyOnSuccess: true,
  telegramNotifyOnFail: true,
  telegramUseProxy: false,
  twitchClientId: "",
  twitchClientSecret: "",
  downloadFilenameMode: "legacy",
  downloadFilenameTemplate: LEGACY_DOWNLOAD_FILENAME_TEMPLATE,
  mediaServerExportMode: "off",
  statisticsEnabled: false,
  statisticsRetentionDays: 365,
  statisticsCaptureSearchText: false,
  statisticsTrackVisitorActivity: false,
  statisticsKeepDataWhenDisabled: true,
  liveTranslationEnabled: false,
  liveTranslationModel: "gemini-3.5-live-translate-preview",
  liveTranslationApiKey: "",
  liveTranslationSourceLanguage: "auto",
  liveTranslationTargetLanguage: "en",
  liveTranslationOriginalAudioWithSubtitles: false,
};

export function isUploadFilenameMode(
  value: unknown
): value is UploadFilenameMode {
  return (
    typeof value === "string" &&
    UPLOAD_FILENAME_MODES.includes(value as UploadFilenameMode)
  );
}

export function isAuthorOrganizationMode(
  value: unknown
): value is AuthorOrganizationMode {
  return (
    value === "root" ||
    value === "author_folder_only" ||
    value === "author_collection_linked"
  );
}

export function resolveAuthorOrganizationMode(settings: {
  authorOrganizationMode?: unknown;
  saveAuthorFilesToCollection?: unknown;
}): AuthorOrganizationMode {
  if (isAuthorOrganizationMode(settings.authorOrganizationMode)) {
    return settings.authorOrganizationMode;
  }

  return settings.saveAuthorFilesToCollection === true
    ? "author_collection_linked"
    : "root";
}

export function authorOrganizationModeToLegacySetting(
  mode: AuthorOrganizationMode
): boolean {
  return mode === "author_collection_linked";
}

export function usesAuthorCollectionLinking(
  mode: AuthorOrganizationMode
): boolean {
  return mode === "author_collection_linked";
}

export function usesAuthorFolderOrganization(
  mode: AuthorOrganizationMode
): boolean {
  return mode !== "root";
}

export function isPreferredVideoContainer(
  value: unknown
): value is PreferredVideoContainer {
  return (
    typeof value === "string" &&
    PREFERRED_VIDEO_CONTAINERS.includes(value as PreferredVideoContainer)
  );
}

export function normalizePreferredVideoContainer(
  value: unknown
): PreferredVideoContainer {
  if (typeof value !== "string") {
    return "auto";
  }

  const normalized = value.trim().toLowerCase();
  return isPreferredVideoContainer(normalized) ? normalized : "auto";
}

export function resolveExplicitPreferredVideoContainer(settings: {
  preferredVideoContainer?: unknown;
}): ExplicitPreferredVideoContainer | null {
  const normalized = normalizePreferredVideoContainer(
    settings.preferredVideoContainer
  );
  return normalized === "auto" ? null : normalized;
}
