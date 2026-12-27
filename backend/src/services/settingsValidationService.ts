import { ValidationError } from "../errors/DownloadErrors";
import {
  isAuthorOrganizationMode,
  Settings,
  defaultSettings,
  isPreferredVideoContainer,
  isUploadFilenameMode,
  AUDIO_FORMATS,
  MAX_PLAYER_SEEK_SECONDS,
  MIN_PLAYER_SEEK_SECONDS,
  MIN_AUTO_DELETE_INTERVAL_DAYS,
  MAX_AUTO_DELETE_INTERVAL_DAYS,
  MAX_BACKFILL_INTERVAL_SECONDS,
  MAX_BACKFILL_PAUSE_AFTER_FAILURES,
  normalizeSponsorBlockCategories,
  normalizeSponsorBlockServerUrl,
} from "../types/settings";
import { logger } from "../utils/logger";
import { normalizeTagAliases } from "../utils/sourceTags";
import {
  getTwitchCredentialValidationCode,
  normalizeTwitchCredential,
} from "../utils/twitch";
import { validateFilenameNamingSelection } from "./filenameTemplate/config";
import {
  isSupportedSourceLanguage,
  isSupportedTargetLanguage,
  LIVE_TRANSLATION_MODELS,
  LIVE_TRANSLATION_SOURCE_AUTO,
} from "./liveTranslation/languages";
const VALID_MEDIA_SERVER_EXPORT_MODES = new Set([
  "off",
  "nfo",
  "nfo_and_source_json",
]);
const PLAYER_SEEK_SETTING_KEYS = [
  "playerSeekShortSeconds",
  "playerSeekMediumSeconds",
  "playerSeekLongSeconds",
] as const;
const BACKFILL_SETTING_LIMITS = [
  ["backfillIntervalMinSeconds", MAX_BACKFILL_INTERVAL_SECONDS],
  ["backfillIntervalMaxSeconds", MAX_BACKFILL_INTERVAL_SECONDS],
  ["backfillPauseAfterFailures", MAX_BACKFILL_PAUSE_AFTER_FAILURES],
] as const;

function assertValidPlayerSeekSeconds(
  key: (typeof PLAYER_SEEK_SETTING_KEYS)[number],
  value: unknown
): asserts value is number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < MIN_PLAYER_SEEK_SECONDS ||
    value > MAX_PLAYER_SEEK_SECONDS
  ) {
    throw new ValidationError(
      `${key} must be a whole number from ${MIN_PLAYER_SEEK_SECONDS} through ${MAX_PLAYER_SEEK_SECONDS}.`,
      key
    );
  }
}

/**
 * Check if a tags array has any case-insensitive duplicates.
 * Returns the first conflicting pair [a, b] where a !== b but a.toLowerCase() === b.toLowerCase(), or null.
 */
function findCaseInsensitiveTagCollision(
  tags: string[]
): [string, string] | null {
  const seen = new Map<string, string>(); // lower -> first occurrence
  for (const tag of tags) {
    const lower = tag.toLowerCase();
    const first = seen.get(lower);
    if (first !== undefined && first !== tag) {
      return [first, tag];
    }
    if (!seen.has(lower)) {
      seen.set(lower, tag);
    }
  }
  return null;
}

/**
 * Validate and normalize settings values
 */
export function validateSettings(newSettings: Partial<Settings>): void {
  if (typeof newSettings.twitchClientId === "string") {
    newSettings.twitchClientId = normalizeTwitchCredential(
      newSettings.twitchClientId
    );
  }

  if (typeof newSettings.twitchClientSecret === "string") {
    newSettings.twitchClientSecret = normalizeTwitchCredential(
      newSettings.twitchClientSecret
    );
  }

  if (
    newSettings.password !== undefined &&
    typeof newSettings.password !== "string"
  ) {
    throw new ValidationError("Password must be a string.", "password");
  }

  if (
    newSettings.apiKeyEnabled !== undefined &&
    typeof newSettings.apiKeyEnabled !== "boolean"
  ) {
    throw new ValidationError("API key enabled flag must be a boolean.", "apiKeyEnabled");
  }

  if (newSettings.autoTagsFromSource !== undefined && typeof newSettings.autoTagsFromSource !== "boolean") {
    throw new ValidationError("Auto tags from source flag must be a boolean.", "autoTagsFromSource");
  }
  if (newSettings.searchAutoTags !== undefined && typeof newSettings.searchAutoTags !== "boolean") {
    throw new ValidationError("Search auto tags flag must be a boolean.", "searchAutoTags");
  }
  if (newSettings.tagAliases !== undefined) {
    try {
      newSettings.tagAliases = normalizeTagAliases(newSettings.tagAliases);
    } catch (error) {
      throw new ValidationError(
        error instanceof Error ? error.message : "Invalid tag aliases.",
        "tagAliases"
      );
    }
  }
  if (newSettings.sponsorBlockEnabled !== undefined && typeof newSettings.sponsorBlockEnabled !== "boolean") {
    throw new ValidationError("SponsorBlock enabled flag must be a boolean.", "sponsorBlockEnabled");
  }
  if (
    newSettings.bilibiliSponsorBlockEnabled !== undefined &&
    typeof newSettings.bilibiliSponsorBlockEnabled !== "boolean"
  ) {
    throw new ValidationError(
      "Bilibili SponsorBlock enabled flag must be a boolean.",
      "bilibiliSponsorBlockEnabled"
    );
  }
  if (newSettings.bilibiliSponsorBlockServerUrl !== undefined) {
    const serverUrl = normalizeSponsorBlockServerUrl(newSettings.bilibiliSponsorBlockServerUrl);
    if (serverUrl === null) {
      throw new ValidationError(
        "Bilibili SponsorBlock server must be an http or https URL.",
        "bilibiliSponsorBlockServerUrl"
      );
    }
    newSettings.bilibiliSponsorBlockServerUrl = serverUrl;
  }
  if (newSettings.sponsorBlockCategories !== undefined) {
    const categories = normalizeSponsorBlockCategories(newSettings.sponsorBlockCategories);
    if (!categories) {
      throw new ValidationError(
        "SponsorBlock categories must map each category to auto, manual or off.",
        "sponsorBlockCategories"
      );
    }
    newSettings.sponsorBlockCategories = categories;
  }
  if (newSettings.downloadBilibiliDanmaku !== undefined && typeof newSettings.downloadBilibiliDanmaku !== "boolean") {
    throw new ValidationError("Bilibili danmaku download flag must be a boolean.", "downloadBilibiliDanmaku");
  }

  if (
    newSettings.apiKey !== undefined &&
    typeof newSettings.apiKey !== "string"
  ) {
    throw new ValidationError("API key must be a string.", "apiKey");
  }

  if (
    newSettings.telegramDownloadEnabled !== undefined &&
    typeof newSettings.telegramDownloadEnabled !== "boolean"
  ) {
    throw new ValidationError(
      "Telegram download enabled flag must be a boolean.",
      "telegramDownloadEnabled"
    );
  }

  // Reject a non-boolean auto-delete toggle. Without this, a truthy non-boolean
  // (e.g. "true" or 1) would be persisted by the whitelist writer and pass the
  // `!== true` disabled-path early return in validateAutoDeleteFinalSettings, so
  // the UI switch (truthy) would read as enabled while readAutoDeletePolicy()
  // (requires literal true) never runs the sweep.
  if (
    newSettings.autoDeleteEnabled !== undefined &&
    typeof newSettings.autoDeleteEnabled !== "boolean"
  ) {
    throw new ValidationError(
      "Auto-delete enabled flag must be a boolean.",
      "autoDeleteEnabled"
    );
  }

  if (
    newSettings.tmdbApiKey !== undefined &&
    typeof newSettings.tmdbApiKey !== "string"
  ) {
    throw new ValidationError("TMDB API key must be a string.", "tmdbApiKey");
  }

  if (
    newSettings.twitchClientId !== undefined &&
    typeof newSettings.twitchClientId !== "string"
  ) {
    throw new ValidationError(
      "Twitch client ID must be a string.",
      "twitchClientId"
    );
  }

  if (
    newSettings.twitchClientSecret !== undefined &&
    typeof newSettings.twitchClientSecret !== "string"
  ) {
    throw new ValidationError(
      "Twitch client secret must be a string.",
      "twitchClientSecret"
    );
  }

  const twitchCredentialValidationCode = getTwitchCredentialValidationCode(
    newSettings.twitchClientId,
    newSettings.twitchClientSecret
  );
  if (twitchCredentialValidationCode === "missing_client_id") {
    throw new ValidationError(
      "Twitch client ID is required when a Twitch client secret is provided.",
      "twitchClientId"
    );
  }
  if (twitchCredentialValidationCode === "missing_client_secret") {
    throw new ValidationError(
      "Twitch client secret is required when a Twitch client ID is provided.",
      "twitchClientSecret"
    );
  }
  if (twitchCredentialValidationCode === "invalid_client_id") {
    throw new ValidationError(
      "Twitch client ID format is invalid.",
      "twitchClientId"
    );
  }
  if (twitchCredentialValidationCode === "invalid_client_secret") {
    throw new ValidationError(
      "Twitch client secret format is invalid.",
      "twitchClientSecret"
    );
  }

  if (
    newSettings.visitorPassword !== undefined &&
    typeof newSettings.visitorPassword !== "string"
  ) {
    throw new ValidationError(
      "Visitor password must be a string.",
      "visitorPassword"
    );
  }

  // Validate maxConcurrentDownloads
  if (
    newSettings.maxConcurrentDownloads !== undefined &&
    newSettings.maxConcurrentDownloads < 1
  ) {
    newSettings.maxConcurrentDownloads = 1;
  }

  for (const [key, max] of BACKFILL_SETTING_LIMITS) {
    const value: unknown = newSettings[key];
    if (
      value !== undefined &&
      (!Number.isInteger(value) || Number(value) < 0 || Number(value) > max)
    ) {
      throw new ValidationError(
        `${key} must be a whole number from 0 through ${max}.`,
        key
      );
    }
  }

  // Validate websiteName length
  if (newSettings.websiteName && newSettings.websiteName.length > 15) {
    newSettings.websiteName = newSettings.websiteName.substring(0, 15);
  }

  // Validate itemsPerPage
  if (newSettings.itemsPerPage !== undefined && newSettings.itemsPerPage < 1) {
    newSettings.itemsPerPage = 12; // Default fallback if invalid
  }

  for (const key of PLAYER_SEEK_SETTING_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(newSettings, key)) {
      continue;
    }

    const value = newSettings[key];
    assertValidPlayerSeekSeconds(key, value);
  }

  // Validate defaultSort
  const validSorts = [
    "dateDesc",
    "dateAsc",
    "viewsDesc",
    "viewsAsc",
    "nameAsc",
    "videoDateDesc",
    "videoDateAsc",
    "random",
  ];
  if (
    newSettings.defaultSort !== undefined &&
    !validSorts.includes(newSettings.defaultSort)
  ) {
    newSettings.defaultSort = "dateDesc";
  }

  const filenameNamingValidation = validateFilenameNamingSelection(newSettings);
  if (filenameNamingValidation.errors.length > 0) {
    const [error] = filenameNamingValidation.errors;
    throw new ValidationError(error.message, error.field);
  }

  if (
    newSettings.mediaServerExportMode !== undefined &&
    !VALID_MEDIA_SERVER_EXPORT_MODES.has(newSettings.mediaServerExportMode)
  ) {
    throw new ValidationError(
      `Invalid mediaServerExportMode: "${newSettings.mediaServerExportMode}".`,
      "mediaServerExportMode"
    );
  }

  if (
    newSettings.preferredVideoContainer !== undefined &&
    !isPreferredVideoContainer(newSettings.preferredVideoContainer)
  ) {
    throw new ValidationError(
      `Invalid preferredVideoContainer: "${newSettings.preferredVideoContainer}".`,
      "preferredVideoContainer"
    );
  }

  if (
    newSettings.audioFormat !== undefined &&
    (typeof newSettings.audioFormat !== "string" ||
      !AUDIO_FORMATS.includes(newSettings.audioFormat as (typeof AUDIO_FORMATS)[number]))
  ) {
    throw new ValidationError(
      `Invalid audioFormat: "${newSettings.audioFormat}".`,
      "audioFormat"
    );
  }

  if (
    newSettings.authorOrganizationMode !== undefined &&
    !isAuthorOrganizationMode(newSettings.authorOrganizationMode)
  ) {
    throw new ValidationError(
      `Invalid authorOrganizationMode: "${newSettings.authorOrganizationMode}".`,
      "authorOrganizationMode"
    );
  }

  if (
    newSettings.uploadFilenameMode !== undefined &&
    !isUploadFilenameMode(newSettings.uploadFilenameMode)
  ) {
    throw new ValidationError(
      `Invalid uploadFilenameMode: "${newSettings.uploadFilenameMode}".`,
      "uploadFilenameMode"
    );
  }

  validateLiveTranslationIncomingSettings(newSettings);

  // Validate tags: no case-insensitive duplicates (e.g. "aaa" and "Aaa" cannot both exist)
  if (newSettings.tags !== undefined && Array.isArray(newSettings.tags)) {
    const collision = findCaseInsensitiveTagCollision(newSettings.tags);
    if (collision) {
      const [a, b] = collision;
      throw new ValidationError(
        `Tags must be unique (case-insensitive). "${a}" and "${b}" conflict.`,
        "tags"
      );
    }
  }
}

/**
 * Validate per-field live translation settings on an incoming patch. This runs
 * with only the incoming fields, so it cannot enforce "API key required when
 * enabled" (the key may already be persisted). That cross-field rule is enforced
 * by validateLiveTranslationFinalSettings against the merged final settings.
 */
function validateLiveTranslationIncomingSettings(
  newSettings: Partial<Settings>
): void {
  if (
    newSettings.liveTranslationEnabled !== undefined &&
    typeof newSettings.liveTranslationEnabled !== "boolean"
  ) {
    throw new ValidationError(
      "Live translation enabled flag must be a boolean.",
      "liveTranslationEnabled"
    );
  }

  if (
    newSettings.liveTranslationOriginalAudioWithSubtitles !== undefined &&
    typeof newSettings.liveTranslationOriginalAudioWithSubtitles !== "boolean"
  ) {
    throw new ValidationError(
      "Live translation original audio with subtitles flag must be a boolean.",
      "liveTranslationOriginalAudioWithSubtitles"
    );
  }

  if (
    newSettings.liveTranslationModel !== undefined &&
    !LIVE_TRANSLATION_MODELS.has(newSettings.liveTranslationModel)
  ) {
    throw new ValidationError(
      `Invalid live translation model: "${newSettings.liveTranslationModel}".`,
      "liveTranslationModel"
    );
  }

  if (newSettings.liveTranslationApiKey !== undefined) {
    if (typeof newSettings.liveTranslationApiKey !== "string") {
      throw new ValidationError(
        "Live translation API key must be a string.",
        "liveTranslationApiKey"
      );
    }
    newSettings.liveTranslationApiKey = newSettings.liveTranslationApiKey.trim();
  }

  if (
    newSettings.liveTranslationSourceLanguage !== undefined &&
    !isSupportedSourceLanguage(newSettings.liveTranslationSourceLanguage)
  ) {
    throw new ValidationError(
      `Invalid live translation source language: "${newSettings.liveTranslationSourceLanguage}".`,
      "liveTranslationSourceLanguage"
    );
  }

  if (newSettings.liveTranslationTargetLanguage !== undefined) {
    if (
      newSettings.liveTranslationTargetLanguage === LIVE_TRANSLATION_SOURCE_AUTO
    ) {
      throw new ValidationError(
        "Live translation target language cannot be auto.",
        "liveTranslationTargetLanguage"
      );
    }
    if (
      !isSupportedTargetLanguage(newSettings.liveTranslationTargetLanguage)
    ) {
      throw new ValidationError(
        `Invalid live translation target language: "${newSettings.liveTranslationTargetLanguage}".`,
        "liveTranslationTargetLanguage"
      );
    }
  }
}

/**
 * Cross-field validation that runs against the merged final settings, before
 * persisting. When the feature is enabled it requires a stored or incoming API
 * key, a valid model, and a valid target language. Must run before
 * storageService.saveSettings(...) and before any enable side effects so an
 * invalid enable request rejects without partially persisting.
 */
export function validateLiveTranslationFinalSettings(
  finalSettings: Partial<Settings>
): void {
  if (finalSettings.liveTranslationEnabled !== true) {
    return;
  }

  const apiKey =
    typeof finalSettings.liveTranslationApiKey === "string"
      ? finalSettings.liveTranslationApiKey.trim()
      : "";
  if (apiKey.length === 0) {
    throw new ValidationError(
      "A Gemini API key is required to enable live translation.",
      "liveTranslationApiKey"
    );
  }

  const model = finalSettings.liveTranslationModel;
  if (model === undefined || !LIVE_TRANSLATION_MODELS.has(model)) {
    throw new ValidationError(
      "A valid live translation model is required to enable live translation.",
      "liveTranslationModel"
    );
  }

  const targetLanguage = finalSettings.liveTranslationTargetLanguage;
  if (
    targetLanguage === undefined ||
    targetLanguage === LIVE_TRANSLATION_SOURCE_AUTO ||
    !isSupportedTargetLanguage(targetLanguage)
  ) {
    throw new ValidationError(
      "A valid target language is required to enable live translation.",
      "liveTranslationTargetLanguage"
    );
  }
}

/**
 * Enforce "required interval when the toggle is ON" server-side, against the
 * merged final settings. While disabled the interval is irrelevant and any
 * stored/incoming value is ignored. autoDeleteLastRunAt is system-managed (not
 * in the writable WHITELISTED_SETTINGS), so a client patch containing it is
 * silently dropped by saveSettings; the sweep writes it via extraWhitelistedKeys.
 */
export function validateAutoDeleteFinalSettings(
  finalSettings: Partial<Settings>
): void {
  if (finalSettings.autoDeleteEnabled !== true) {
    return; // interval irrelevant while disabled
  }
  const days = finalSettings.autoDeleteIntervalDays;
  if (
    typeof days !== "number" ||
    !Number.isInteger(days) ||
    days < MIN_AUTO_DELETE_INTERVAL_DAYS ||
    days > MAX_AUTO_DELETE_INTERVAL_DAYS
  ) {
    throw new ValidationError(
      `autoDeleteIntervalDays must be a whole number from ${MIN_AUTO_DELETE_INTERVAL_DAYS} through ${MAX_AUTO_DELETE_INTERVAL_DAYS} when auto-delete is enabled.`,
      "autoDeleteIntervalDays"
    );
  }
}

/**
 * Validate the complete seek-button configuration after a partial settings
 * patch has been merged with persisted values.
 */
export function validatePlayerSeekIntervalsFinalSettings(
  finalSettings: Partial<Settings>
): void {
  const shortSeconds = finalSettings.playerSeekShortSeconds;
  const mediumSeconds = finalSettings.playerSeekMediumSeconds;
  const longSeconds = finalSettings.playerSeekLongSeconds;

  assertValidPlayerSeekSeconds("playerSeekShortSeconds", shortSeconds);
  assertValidPlayerSeekSeconds("playerSeekMediumSeconds", mediumSeconds);
  assertValidPlayerSeekSeconds("playerSeekLongSeconds", longSeconds);

  if (!(shortSeconds < mediumSeconds && mediumSeconds < longSeconds)) {
    throw new ValidationError(
      "Player seek intervals must increase from short to medium to long.",
      "playerSeekShortSeconds"
    );
  }
}

/**
 * Merge settings with defaults and existing settings
 */
export function mergeSettings(
  existingSettings: Partial<Settings>,
  newSettings: Partial<Settings>
): Settings {
  return { ...defaultSettings, ...existingSettings, ...newSettings };
}

/**
 * True when this update would switch password login on with no usable admin
 * password. There is deliberately no built-in default to fall back to: a shared,
 * documented default let anyone sign in as admin on every install that enabled
 * login without typing one (GHSA-8g5g-544w-xhgv).
 *
 * A stored copy of that retired default counts as no password, since logins
 * refuse it and enabling login on it would lock the admin out. Checking it costs
 * a bcrypt comparison, so `isRetiredDefaultStored` only runs when the update
 * would switch password login on without a new password.
 */
export async function isAdminPasswordMissingForLogin(
  existingSettings: Settings,
  newSettings: Partial<Settings>,
  isRetiredDefaultStored: (storedPassword: string) => Promise<boolean>
): Promise<boolean> {
  const hasField = <K extends keyof Settings>(field: K): boolean =>
    Object.prototype.hasOwnProperty.call(newSettings, field);
  const wasOn =
    existingSettings.loginEnabled === true &&
    existingSettings.passwordLoginAllowed !== false;
  const willBeOn =
    (hasField("loginEnabled")
      ? newSettings.loginEnabled === true
      : existingSettings.loginEnabled === true) &&
    (hasField("passwordLoginAllowed")
      ? newSettings.passwordLoginAllowed !== false
      : existingSettings.passwordLoginAllowed !== false);
  const passwordProvided = hasField("password") && !!newSettings.password;

  if (!willBeOn || wasOn || passwordProvided) {
    return false;
  }

  return (
    !existingSettings.password ||
    (await isRetiredDefaultStored(existingSettings.password))
  );
}

interface PrepareSettingsOptions {
  // For legacy full-save semantics, preserve unspecified values.
  // For PATCH semantics, only include explicitly changed fields.
  preserveUnsetFields?: boolean;
}

/**
 * Prepare settings for saving (handle password, tags, CloudFlare settings)
 */
export async function prepareSettingsForSave(
  existingSettings: Settings,
  newSettings: Partial<Settings>,
  hashPassword: (password: string) => Promise<string>,
  options: PrepareSettingsOptions = {}
): Promise<Partial<Settings>> {
  const prepared: Partial<Settings> = {};
  const preserveUnsetFields = options.preserveUnsetFields ?? true;
  const hasField = <K extends keyof Settings>(field: K): boolean =>
    Object.prototype.hasOwnProperty.call(newSettings, field);

  // Handle password hashing
  // Check if password login is allowed (defaults to true for backward compatibility)
  const passwordLoginAllowed =
    hasField("passwordLoginAllowed")
      ? newSettings.passwordLoginAllowed !== false
      : existingSettings.passwordLoginAllowed !== false;

  if (hasField("password")) {
    if (newSettings.password) {
      // If password login is not allowed, reject password updates
      if (!passwordLoginAllowed) {
        logger.warn("Password update rejected: password login is not allowed");
      } else {
        prepared.password = await hashPassword(newSettings.password);
      }
    } else {
      // Empty password means "unchanged" for current UI flows.
      if (preserveUnsetFields) {
        prepared.password = existingSettings.password;
      }
    }
  } else if (preserveUnsetFields) {
    prepared.password = existingSettings.password;
  }

  // Handle tags
  const oldTags: string[] = existingSettings.tags || [];
  if (!hasField("tags")) {
    if (preserveUnsetFields) {
      prepared.tags = existingSettings.tags;
    }
  } else if (
    Array.isArray(newSettings.tags) &&
    newSettings.tags.length === 0 &&
    oldTags.length > 0
  ) {
    // Empty array sent but existing tags exist - preserve them for legacy full-save mode.
    // For PATCH mode, keep it omitted to avoid accidental mass deletion.
    if (preserveUnsetFields) {
      prepared.tags = existingSettings.tags;
    }
  } else {
    // Videos are updated by processTagChanges once the save has succeeded,
    // so a save rejected after this point leaves their tags untouched.
    prepared.tags = newSettings.tags;
  }

  // Preserve CloudFlare settings if not explicitly provided
  if (preserveUnsetFields && !hasField("cloudflaredTunnelEnabled")) {
    prepared.cloudflaredTunnelEnabled =
      existingSettings.cloudflaredTunnelEnabled;
  }
  if (preserveUnsetFields && !hasField("cloudflaredToken")) {
    prepared.cloudflaredToken = existingSettings.cloudflaredToken;
  }
  if (preserveUnsetFields && !hasField("allowedHosts")) {
    prepared.allowedHosts = existingSettings.allowedHosts;
  }

  return prepared;
}
