import { Request } from "express";
import { getDeploymentSecurityModel } from "../../config/adminTrust";
import { resolveFilenameNamingConfig } from "../../services/filenameTemplate/config";
import * as storageService from "../../services/storageService";
import { Settings } from "../../types/settings";

export type PersistedSettingsResponse = Settings & { passkeys?: unknown };

const RESPONSE_HIDDEN_SETTINGS_KEYS = new Set([
  "password",
  "visitorPassword",
  // Gemini key has per-use billing cost; never round-trip it to any client,
  // not even admins. Clients learn only the derived liveTranslationApiKeyConfigured flag.
  "liveTranslationApiKey",
]);

const ADMIN_ONLY_SETTINGS_KEYS = new Set([
  // Secrets and tokens should only round-trip to admin clients.
  "apiKey",
  "apiKeyEnabled",
  "openListToken",
  "cloudflaredToken",
  "tmdbApiKey",
  "telegramBotToken",
  "twitchClientId",
  "twitchClientSecret",
  // Players need only the switch; a self-hosted server's address stays with admins.
  "bilibiliSponsorBlockServerUrl",
  // Server configuration no visitor screen reads. yt-dlp options can carry
  // proxy or site credentials; the rest are host paths, internal addresses
  // and the owner's Telegram chat.
  "ytDlpConfig",
  "ytDlpProxyBypassHosts",
  "mountDirectories",
  "openListApiUrl",
  "openListPublicUrl",
  "cloudDrivePath",
  "cloudDriveScanPaths",
  "allowedHosts",
  "telegramChatId",
  // Statistics settings: hidden from visitor-safe responses
  "statisticsEnabled",
  "statisticsRetentionDays",
  "statisticsCaptureSearchText",
  "statisticsTrackVisitorActivity",
  "statisticsKeepDataWhenDisabled",
  "statisticsTimezone",
]);

const RESPONSE_VISIBLE_SETTINGS_KEYS =
  storageService.WHITELISTED_SETTINGS.filter(
    (key) =>
      !RESPONSE_HIDDEN_SETTINGS_KEYS.has(key) &&
      !ADMIN_ONLY_SETTINGS_KEYS.has(key)
  );

// Matches the frontend's tag filter, which looks authors up trimmed and
// case-insensitively (normalizeTagKey).
const toAuthorTagKey = (author: string): string => author.trim().toLowerCase();

/**
 * authorTags is keyed by author name and collectionTags by collection ID, so a
 * visitor would learn authors and collections that have only hidden videos.
 * The visitor's tag filters need only the entries of an author or collection
 * with a video they can see, so only those are kept.
 */
const getVisitorTagMaps = (
  settings: PersistedSettingsResponse
): Pick<Settings, "authorTags" | "collectionTags"> => {
  const result: Pick<Settings, "authorTags" | "collectionTags"> = {};

  if (settings.authorTags) {
    const visibleAuthors = new Set(
      storageService.getVisitorVisibleAuthors().map(toAuthorTagKey)
    );
    result.authorTags = Object.fromEntries(
      Object.entries(settings.authorTags).filter(([author]) =>
        visibleAuthors.has(toAuthorTagKey(author))
      )
    );
  }

  if (settings.collectionTags) {
    const visibleVideoIds = storageService.getVisitorVisibleVideoIds();
    const visibleCollectionIds = new Set(
      storageService
        .getCollections()
        .filter((collection) =>
          collection.videos.some((id) => visibleVideoIds.has(id))
        )
        .map((collection) => collection.id)
    );
    result.collectionTags = Object.fromEntries(
      Object.entries(settings.collectionTags).filter(([collectionId]) =>
        visibleCollectionIds.has(collectionId)
      )
    );
  }

  return result;
};

export const buildSafeSettingsPayload = (
  req: Request,
  settings: PersistedSettingsResponse
): Record<string, unknown> => {
  const resolvedFilenameNaming = resolveFilenameNamingConfig(settings);
  const canExposeAdminOnlySettings =
    req.user?.role === "admin" || settings.loginEnabled !== true;
  const safeSettings = Object.fromEntries(
    RESPONSE_VISIBLE_SETTINGS_KEYS
      .filter((key) => Object.prototype.hasOwnProperty.call(settings, key))
      .map((key) => [key, settings[key as keyof PersistedSettingsResponse]])
  );
  const adminOnlySettings =
    canExposeAdminOnlySettings
      ? Object.fromEntries(
          Array.from(ADMIN_ONLY_SETTINGS_KEYS)
            .filter((key) =>
              Object.prototype.hasOwnProperty.call(settings, key)
            )
            .map((key) => [key, settings[key as keyof PersistedSettingsResponse]])
        )
      : {};

  const hasLiveTranslationApiKey =
    typeof settings.liveTranslationApiKey === "string" &&
    settings.liveTranslationApiKey.trim().length > 0;

  return {
    ...safeSettings,
    ...adminOnlySettings,
    ...(canExposeAdminOnlySettings ? {} : getVisitorTagMaps(settings)),
    // Gate the configured flag behind the same admin/login check used for
    // adminOnlySettings so visitors do not learn whether a key is configured.
    ...(canExposeAdminOnlySettings
      ? { liveTranslationApiKeyConfigured: hasLiveTranslationApiKey }
      : {}),
    downloadFilenameMode: resolvedFilenameNaming.mode,
    downloadFilenamePresetId: resolvedFilenameNaming.matchedPresetId,
    deploymentSecurity: getDeploymentSecurityModel(),
    password: undefined,
    visitorPassword: undefined,
    liveTranslationApiKey: undefined,
    passkeys: undefined,
  };
};
