import { and, eq } from "drizzle-orm";
import { ScheduledTask } from "node-cron";
import { v4 as uuidv4 } from "uuid";
import { db } from "../db";
import { subscriptions } from "../db/schema";
import {
  DuplicateError,
  NotFoundError,
  ValidationError,
} from "../errors/DownloadErrors";
import {
    extractBilibiliVideoId,
    extractBilibiliMid,
    bilibiliPartSourceUrlAliases,
    extractTwitchChannelLogin,
    isBilibiliSpaceUrl,
    isBilibiliUrl,
    isTwitchChannelUrl,
    isYouTubeUrl,
    normalizeTwitchChannelUrl,
    normalizeYouTubeAuthorUrl,
} from "../utils/helpers";
import { logger } from "../utils/logger";
import { getBilibiliAuthorId } from "../utils/bilibiliAuthor";
import { runWithConcurrencyLimit } from "../utils/concurrency";
import { isMembersOnlyError } from "../utils/ytdlp/errorClassification";
import { getEffectiveUserYtDlpConfig } from "../utils/ytDlpUtils";
import { resolveDownloadAudioMode } from "./downloaders/ytdlp/ytdlpConfig";
import downloadManager from "./downloadManager";
import {
    downloadSingleBilibiliPart,
    downloadYouTubeVideo,
} from "./downloadService";
import { BilibiliDownloader } from "./downloaders/BilibiliDownloader";
import { getTwitchChannelVideos } from "./downloaders/ytdlp/ytdlpTwitch";
import { YtDlpDownloader } from "./downloaders/YtDlpDownloader";
import { recordEvent, bucketDownloadError } from "./statistics";
import * as storageService from "./storageService";
import { twitchApiService } from "./twitchService";
import { parseStaticSeasonIndex } from "./filenameTemplate/aliases";
import {
  buildFilenameTemplateSourceOptions,
  getErrorMessage,
  getSubscriptionLogContext,
  hasExhaustedSubscriptionVideoRetries,
  notifySubscriptionDownloadResult,
} from "./subscription/helpers";
import { Subscription } from "./subscription/types";
import {
  createSubscriptionSchedulerTasks,
  stopSubscriptionSchedulerTasks,
} from "./subscription/scheduler";
import { checkChannelPlaylistsForWatcher } from "./subscription/channelPlaylists";
import {
  getBilibiliCollectionHeadSnapshot,
  getPlaylistHeadSnapshot,
} from "./subscription/playlistFeed";
import { saveBilibiliCollectionSourceIfCompatible } from "./subscription/playlistResolution";
import { resolveYouTubeAuthorName } from "./subscription/youtubeAuthor";
import {
  checkTwitchSubscription as checkTwitchSubscriptionImpl,
  isEligibleTwitchVideo,
  processTwitchSubscriptionVideos as processTwitchSubscriptionVideosImpl,
} from "./subscription/twitchSubscription";

export type { Subscription } from "./subscription/types";

/**
 * Options for creating a playlist subscription (design §7.2 / §18).
 *
 * `initialHeadVideoUrl` + `baselineObservedAt` form the required server-side
 * baseline; `filenameTemplate` stores an optional per-subscription naming
 * override for downloads created from the subscription.
 */
export interface SubscribePlaylistOptions {
  playlistUrl: string;
  interval: number;
  playlistTitle: string;
  playlistId: string;
  author: string;
  platform: string;
  collectionId: string | null;
  initialHeadVideoUrl: string | null;
  baselineObservedAt: number;
  ytdlpConfig?: string | null;
  filenameTemplate?: string | null;
}

export class SubscriptionService {
  private static instance: SubscriptionService;
  // How many due subscriptions may be checked at once. Bounded so a sweep
  // cannot fan out into an unbounded burst of yt-dlp probes/downloads, while
  // still keeping one stalled subscription from serializing all the rest.
  private static readonly CHECK_CONCURRENCY = 3;
  private checkTask: ScheduledTask | null = null;
  private retentionCleanupTask: ScheduledTask | null = null;
  private isCheckingSubscriptions = false;

  private constructor() {}

  public static getInstance(): SubscriptionService {
    if (!SubscriptionService.instance) {
      SubscriptionService.instance = new SubscriptionService();
    }
    return SubscriptionService.instance;
  }

  async subscribe(
    authorUrl: string,
    interval: number,
    providedAuthorName?: string,
    downloadShorts: boolean = false,
    ytdlpConfig?: string | null,
    filenameTemplate?: string | null
  ): Promise<Subscription> {
    // Detect platform and validate URL
    let platform: string;
    let authorName = providedAuthorName || "Unknown Author";
    let lastVideoLink = "";
    let twitchBroadcasterId: string | undefined;
    let twitchBroadcasterLogin: string | undefined;
    let lastTwitchVideoId: string | undefined;

    if (isBilibiliSpaceUrl(authorUrl)) {
      platform = "Bilibili";
      const authorId = getBilibiliAuthorId(authorUrl);
      if (!authorId) throw ValidationError.invalidBilibiliSpaceUrl(authorUrl);
      authorUrl = `https://space.bilibili.com/${authorId}`;

      // If author name not provided, try to get it from Bilibili API
      if (!providedAuthorName) {
        // Extract mid from the space URL
        const mid = extractBilibiliMid(authorUrl);
        if (!mid) {
          throw ValidationError.invalidBilibiliSpaceUrl(authorUrl);
        }

        // Try to get author name from Bilibili API. The subscription's own
        // proxy is not persisted yet, so pass the requested config directly —
        // otherwise this lookup goes out over the global settings alone.
        try {
          const authorInfo = await BilibiliDownloader.getAuthorInfo(
            mid,
            ytdlpConfig
          );
          authorName = authorInfo.name;
        } catch (error) {
          logger.error("Error fetching Bilibili author info:", error);
          // Use mid as fallback author name
          authorName = `Bilibili User ${mid}`;
        }
      }
    } else if (isYouTubeUrl(authorUrl)) {
      authorUrl = normalizeYouTubeAuthorUrl(authorUrl);
      platform = "YouTube";

      // If author name not provided, try to get it from channel URL using yt-dlp
      if (!providedAuthorName) {
        authorName = await resolveYouTubeAuthorName(authorUrl, providedAuthorName);
      }
    } else if (isTwitchChannelUrl(authorUrl)) {
      authorUrl = normalizeTwitchChannelUrl(authorUrl);
      platform = "Twitch";

      const channelLogin = extractTwitchChannelLogin(authorUrl);
      if (!channelLogin) {
        throw new ValidationError(`Invalid Twitch channel URL: ${authorUrl}`, "url");
      }

      if (twitchApiService.isConfigured()) {
        const channel = await twitchApiService.getChannelByLogin(channelLogin);
        if (!channel) {
          throw new ValidationError(
            `Twitch channel not found: ${channelLogin}`,
            "url"
          );
        }

        const { videos } = await twitchApiService.listVideosByBroadcaster(
          channel.id,
          {
            first: 20,
            type: "all",
          }
        );
        const newestEligibleVideo = videos.find((video) =>
          isEligibleTwitchVideo(video)
        );

        authorName = channel.displayName || providedAuthorName || channel.login;
        twitchBroadcasterId = channel.id;
        twitchBroadcasterLogin = channel.login;
        lastTwitchVideoId = newestEligibleVideo?.id;
        lastVideoLink = newestEligibleVideo?.url || "";
      } else {
        const fallbackResult = await getTwitchChannelVideos(authorUrl, {
          startIndex: 0,
          limit: 20,
          // Apply the (about-to-be-saved) override to the initial probe too, so
          // subscribing works when the override carries the proxy/cookies needed
          // to list the channel (issue #345).
          subscriptionYtdlpConfig: ytdlpConfig ?? null,
        });
        const newestVideo = fallbackResult.videos[0];

        authorName =
          providedAuthorName ||
          fallbackResult.channelName ||
          fallbackResult.channelLogin ||
          channelLogin;
        twitchBroadcasterLogin = fallbackResult.channelLogin || channelLogin;
        lastTwitchVideoId = newestVideo?.id;
        lastVideoLink = newestVideo?.url || "";
      }
    } else {
      throw ValidationError.unsupportedPlatform(authorUrl);
    }

    // Check if already subscribed
    // Bilibili identity is its UID, including legacy HTTP/trailing-slash/tab
    // URLs. Keep its check and insert synchronous to prevent double clicks in
    // concurrent requests from both passing the duplicate check.
    const existing = platform === "Bilibili"
      ? db.select().from(subscriptions).all().filter((item) =>
        (!item.subscriptionType || item.subscriptionType === "author") &&
        getBilibiliAuthorId(item.authorUrl) === getBilibiliAuthorId(authorUrl))
      : await db.select().from(subscriptions).where(eq(subscriptions.authorUrl, authorUrl));
    if (existing.length > 0) {
      throw DuplicateError.subscription();
    }

    // We skip heavy getVideoInfo here to ensure fast response.
    // The scheduler will eventually fetch new videos and we can update author name then if needed.
    if (platform === "Twitch" && downloadShorts) {
      logger.info(
        "Ignoring downloadShorts for Twitch subscriptions because Twitch Shorts are not supported."
      );
    }

    const newSubscription: Subscription = {
      id: uuidv4(),
      author: authorName,
      authorUrl,
      interval,
      lastVideoLink,
      lastCheck: Date.now(),
      downloadCount: 0,
      createdAt: Date.now(),
      platform,
      paused: 0,
      downloadShorts: platform === "Twitch" ? 0 : downloadShorts ? 1 : 0,
      twitchBroadcasterId,
      twitchBroadcasterLogin,
      lastTwitchVideoId,
      ytdlpConfig: ytdlpConfig ?? null,
      filenameTemplate: filenameTemplate ?? null,
    };

    const insert = db.insert(subscriptions).values(newSubscription);
    if (platform === "Bilibili") insert.run();
    else await insert;
    return newSubscription;
  }

  /**
   * Subscribe to a playlist to automatically download new videos.
   *
   * Requires an explicit baseline (design §7.2): the server-observed current
   * playlist head (or null for a verified empty playlist) plus the observation
   * timestamp. The baseline is captured by the caller via playlistFeed before
   * any persistent side effect, so the scheduler's first poll has a real
   * comparison cursor and an item that already existed at subscription time is
   * not treated as new. Requiring the value at the type boundary prevents
   * future callers from accidentally reintroducing `lastVideoLink: ""` for a
   * non-empty playlist.
   */
  async subscribePlaylist(
    options: SubscribePlaylistOptions
  ): Promise<Subscription> {
    const {
      playlistUrl,
      interval,
      playlistTitle,
      playlistId,
      author,
      platform,
      collectionId,
      initialHeadVideoUrl,
      baselineObservedAt,
      ytdlpConfig,
      filenameTemplate,
    } = options;

    // Check if already subscribed to this playlist. Kept in the service as the
    // final race-safe guard even when the controller performs an early duplicate
    // check for user experience (design §7.2).
    const existing = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.authorUrl, playlistUrl));
    if (existing.length > 0) {
      throw DuplicateError.subscription();
    }

    // Create display name as "playlistTitle - author"
    const displayName = `${playlistTitle} - ${author}`;

    const newSubscription: Subscription = {
      id: uuidv4(),
      author: displayName,
      authorUrl: playlistUrl,
      interval,
      // Store the captured head (or "" for a verified empty playlist) as the
      // scheduler cursor. lastCheck is the observation timestamp, not an
      // unrelated earlier time (design §4.3 / §7.2).
      lastVideoLink: initialHeadVideoUrl ?? "",
      lastCheck: baselineObservedAt,
      downloadCount: 0,
      createdAt: Date.now(),
      platform,
      paused: 0,
      playlistId,
      playlistTitle,
      channelName: author,
      subscriptionType: "playlist",
      collectionId: collectionId || undefined,
      ytdlpConfig: ytdlpConfig ?? null,
      filenameTemplate: filenameTemplate ?? null,
    };

    await db.insert(subscriptions).values(newSubscription);
    logger.info(
      "Created playlist subscription",
      getSubscriptionLogContext(newSubscription, {
        baselineState: initialHeadVideoUrl ? "item" : "empty",
        baselineObservedAt,
      })
    );
    return newSubscription;
  }

  /**
   * Create a watcher subscription that monitors a channel's playlists
   */
  async subscribeChannelPlaylistsWatcher(
    channelUrl: string,
    interval: number,
    channelName: string,
    platform: string,
    filenameTemplate?: string | null
  ): Promise<Subscription> {
    // Check if watcher already exists
    const existing = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.authorUrl, channelUrl));

    if (existing.length > 0) {
      const existingSubscription = existing[0] as unknown as Subscription;
      if (
        filenameTemplate !== undefined &&
        (existingSubscription.filenameTemplate ?? null) !== filenameTemplate
      ) {
        await db
          .update(subscriptions)
          .set({ filenameTemplate })
          .where(eq(subscriptions.id, existingSubscription.id));

        return {
          ...existingSubscription,
          filenameTemplate,
        };
      }

      // If it exists, just return it (idempotent)
      return existingSubscription;
    }

    const newSubscription: Subscription = {
      id: uuidv4(),
      author: channelName, // Store clean channel name, frontend will add translated suffix
      authorUrl: channelUrl,
      interval,
      lastVideoLink: "",
      lastCheck: Date.now(),
      downloadCount: 0,
      createdAt: Date.now(),
      platform,
      paused: 0,
      subscriptionType: "channel_playlists",
      filenameTemplate: filenameTemplate ?? null,
    };

    await db.insert(subscriptions).values(newSubscription);
    logger.info(
      "Created channel playlists watcher",
      getSubscriptionLogContext(newSubscription)
    );
    return newSubscription;
  }

  /**
   * Check for new playlists on a channel and subscribe to them.
   *
   * Retained as an instance method because tests spy on it directly; it now
   * delegates to the extracted module function, passing the service's own
   * subscribe/list methods as dependencies.
   */
  async checkChannelPlaylists(sub: Subscription): Promise<number> {
    return checkChannelPlaylistsForWatcher(sub, {
      listSubscriptions: () => this.listSubscriptions(),
      subscribePlaylist: (options) => this.subscribePlaylist(options),
    });
  }

  async unsubscribe(id: string): Promise<void> {
    // Verify subscription exists before deletion
    const existing = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id))
      .limit(1);

    if (existing.length === 0) {
      logger.warn(`Attempted to unsubscribe non-existent subscription: ${id}`);
      return; // Subscription doesn't exist, consider it already deleted
    }

    const subscription = existing[0];
    logger.info(
      "Unsubscribing from subscription",
      getSubscriptionLogContext(subscription)
    );

    // Delete the subscription. better-sqlite3's run() reports the affected row
    // count in `.changes`, so we can confirm the deletion took effect without a
    // follow-up SELECT.
    const result = await db
      .delete(subscriptions)
      .where(eq(subscriptions.id, id))
      .run();

    if (result.changes === 0) {
      logger.error(
        `Failed to delete subscription ${id} - no rows affected`
      );
      throw new Error(`Failed to delete subscription ${id}`);
    }

    logger.info(
      "Successfully unsubscribed from subscription",
      getSubscriptionLogContext(subscription)
    );
  }

  async pauseSubscription(id: string): Promise<void> {
    const existing = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id))
      .limit(1);

    if (existing.length === 0) {
      throw new Error(`Subscription ${id} not found`);
    }

    await db
      .update(subscriptions)
      .set({ paused: 1 })
      .where(eq(subscriptions.id, id));

    logger.info("Paused subscription", {
      subscriptionId: id,
      author: existing[0].author,
    });
  }

  async updateSubscriptionSettings(
    id: string,
    updates: {
      interval?: number;
      retentionDays?: number | null;
      ytdlpConfig?: string | null;
      filenameTemplate?: string | null;
    }
  ): Promise<void> {
    if (Object.keys(updates).length === 0) {
      throw new ValidationError(
        "At least one subscription setting is required",
        "body"
      );
    }

    const updated = await db
      .update(subscriptions)
      .set(updates)
      .where(eq(subscriptions.id, id))
      .returning({
        id: subscriptions.id,
        author: subscriptions.author,
      });

    if (updated.length === 0) {
      throw NotFoundError.subscription(id);
    }

    logger.info("Updated subscription settings", {
      subscriptionId: updated[0].id,
      author: updated[0].author,
      updates,
    });
  }

  async updatePlaylistSubscriptionCollection(
    id: string,
    collectionId: string
  ): Promise<void> {
    const updated = await db
      .update(subscriptions)
      .set({ collectionId })
      .where(eq(subscriptions.id, id))
      .returning({
        id: subscriptions.id,
        author: subscriptions.author,
      });

    if (updated.length === 0) {
      throw NotFoundError.subscription(id);
    }

    logger.info("Linked playlist subscription to collection", {
      subscriptionId: updated[0].id,
      author: updated[0].author,
      collectionId,
    });
  }

  async updatePlaylistSubscriptionCursor(
    id: string,
    lastVideoLink: string,
    lastCheck: number
  ): Promise<void> {
    const updated = await db
      .update(subscriptions)
      .set({ lastVideoLink, lastCheck })
      .where(eq(subscriptions.id, id))
      .returning({
        id: subscriptions.id,
        author: subscriptions.author,
      });

    if (updated.length === 0) {
      throw NotFoundError.subscription(id);
    }

    logger.info("Updated playlist subscription cursor", {
      subscriptionId: updated[0].id,
      author: updated[0].author,
      lastVideoLink,
      lastCheck,
    });
  }

  async resumeSubscription(id: string): Promise<void> {
    const existing = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id))
      .limit(1);

    if (existing.length === 0) {
      throw new Error(`Subscription ${id} not found`);
    }

    await db
      .update(subscriptions)
      .set({ paused: 0 })
      .where(eq(subscriptions.id, id));

    logger.info("Resumed subscription", {
      subscriptionId: id,
      author: existing[0].author,
    });
  }

  async listSubscriptions(): Promise<Subscription[]> {
    // @ts-ignore - Drizzle type inference might be tricky with raw select sometimes, but this should be fine.
    // Actually, db.select().from(subscriptions) returns the inferred type.
    return await db.select().from(subscriptions);
  }

  async getSubscriptionById(id: string): Promise<Subscription | null> {
    const rows = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id))
      .limit(1);
    // @ts-ignore - Drizzle infers `string | null` for nullable columns while the
    // Subscription interface uses `string | undefined`; same shim as listSubscriptions.
    return rows[0] ?? null;
  }

  // Update durable subscription counters in-band with the statistics event so
  // streak state and event history cannot drift (design §6.5/§8.5).
  private async recordSubscriptionCheckCompleted(
    sub: Subscription,
    status: "success" | "fail",
    options: { newVideoCount?: number; failureReason?: string | null } = {}
  ): Promise<void> {
    try {
      if (status === "success") {
        await db
          .update(subscriptions)
          .set({
            consecutiveFailureCount: 0,
            lastCheckStatus: "success",
            lastFailureReason: null,
          })
          .where(eq(subscriptions.id, sub.id))
          .run();
      } else {
        const next = (sub.consecutiveFailureCount ?? 0) + 1;
        await db
          .update(subscriptions)
          .set({
            consecutiveFailureCount: next,
            lastCheckStatus: "fail",
            lastFailureReason: options.failureReason ?? "unknown",
          })
          .where(eq(subscriptions.id, sub.id))
          .run();
      }
    } catch (counterError) {
      logger.debug(
        "Failed to update subscription durable counters",
        counterError instanceof Error
          ? counterError
          : new Error(String(counterError))
      );
    }
    try {
      const subPlatform =
        typeof sub.platform === "string" ? sub.platform.toLowerCase() : null;
      recordEvent({
        eventType: "subscription_check_completed",
        actorRole: "system",
        surface: "background",
        sessionId: null,
        subscriptionId: sub.id,
        platform: subPlatform as any,
        payload: {
          status,
          subscriptionAuthor: sub.author,
          newVideoCount: options.newVideoCount ?? 0,
        },
      });
    } catch {
      // statistics is best-effort
    }
  }

  async checkSubscriptions(): Promise<void> {
    if (this.isCheckingSubscriptions) {
      logger.debug("Subscription check already running, skipping this tick");
      return;
    }

    this.isCheckingSubscriptions = true;
    try {
      const allSubs = await this.listSubscriptions();

      // Due-ness is evaluated once per sweep; checks then run with bounded
      // concurrency so one stalled probe or long inline download no longer
      // delays every later subscription by its full duration.
      const now = Date.now();
      const dueSubs = allSubs.filter((sub) => {
        if (sub.paused) {
          // We can log this at debug level to avoid spamming logs
          logger.debug(
            "Skipping paused subscription",
            getSubscriptionLogContext(sub)
          );
          return false;
        }
        const lastCheck = sub.lastCheck || 0;
        const intervalMs = sub.interval * 60 * 1000;
        return now - lastCheck >= intervalMs;
      });

      await runWithConcurrencyLimit(
        dueSubs,
        SubscriptionService.CHECK_CONCURRENCY,
        (sub) => this.checkSingleSubscription(sub)
      );
    } finally {
      this.isCheckingSubscriptions = false;
    }
  }

  /**
   * Check one due subscription end-to-end: dispatch to the platform/type
   * handler or probe for the latest video, download inline, and record
   * history plus the statistics outcome. Extracted from the former
   * checkSubscriptions loop body (`continue` became `return`); never throws —
   * failures land in the finally-recorded check outcome.
   */
  private async checkSingleSubscription(sub: Subscription): Promise<void> {
    const now = Date.now();
    let checkStatus: "success" | "fail" = "success";
    let checkFailureReason: string | null = null;
    let checkNewVideoCount = 0;
    try {
      logger.info(
        "Checking subscription",
        getSubscriptionLogContext(sub)
      );

    // 1. Fetch latest video link based on platform and subscription type
      if (sub.subscriptionType === "channel_playlists") {
        checkNewVideoCount = await this.checkChannelPlaylists(sub);
        return; // Watcher handled, move to next subscription
      }

      if (sub.platform === "Twitch") {
        checkNewVideoCount = await this.checkTwitchSubscription(sub);
        return;
      }

      const isPlaylistSubscription = sub.subscriptionType === "playlist";

      // Playlist polls use the typed, fail-closed head snapshot (design §9.1).
      // The old nullable/error-swallowing probe could not distinguish a valid
      // empty playlist from an extraction/network failure, which let a failed
      // probe look like an empty playlist and update lastCheck as if it
      // succeeded. Now a probe throw marks the check failed and leaves the
      // cursor unchanged; a verified-empty result updates only lastCheck
      // (design §9.2) and never clears a previously non-empty cursor.
      // Shared by both probe shapes: mark the check failed, leave the cursor
      // alone, and advance lastCheck so a persistent failure backs off to the
      // configured interval instead of retrying every tick.
      const recordProbeFailure = async (
        probeError: unknown,
        message: string
      ): Promise<void> => {
        logger.error(
          message,
          probeError instanceof Error
            ? probeError
            : new Error(String(probeError)),
          getSubscriptionLogContext(sub)
        );
        checkStatus = "fail";
        checkFailureReason = bucketDownloadError(
          probeError instanceof Error ? probeError.message : String(probeError)
        );
        const updateResult = await db
          .update(subscriptions)
          .set({ lastCheck: now })
          .where(eq(subscriptions.id, sub.id))
          .returning({ id: subscriptions.id });

        if (updateResult.length === 0) {
          logger.warn(
            "Subscription was deleted before failed probe backoff update",
            getSubscriptionLogContext(sub)
          );
        }
      };

      let latestVideoUrl: string | null = null;
      if (isPlaylistSubscription) {
        try {
          const snapshot = await this.getPlaylistSubscriptionHeadSnapshot(sub);
          latestVideoUrl = snapshot.headVideoUrl;
        } catch (probeError) {
          await recordProbeFailure(
            probeError,
            "Playlist probe failed during subscription check"
          );
          return;
        }
      } else {
        // The channel/space probe is fail-closed for the same reason: a failure
        // that returned null was indistinguishable from "no new video".
        try {
          latestVideoUrl = await this.getLatestVideoUrl(
            sub.authorUrl,
            sub.platform,
            sub.ytdlpConfig
          );
        } catch (probeError) {
          await recordProbeFailure(
            probeError,
            "Channel probe failed during subscription check"
          );
          return;
        }
      }

      // The cursor can point behind a video the library already holds: a
      // backfill that failed on it clears the cursor so this check retries it
      // (see clearVideoCursorIfUnchanged), and a retry that finds the item
      // present must settle the cursor rather than download a second copy.
      // Scoped to the media type the effective config would save under, the
      // same way the backfill's own duplicate check is.
      const existingHead =
        latestVideoUrl && latestVideoUrl !== sub.lastVideoLink
          ? this.getExistingSubscriptionVideo(sub, latestVideoUrl)
          : undefined;
      if (existingHead && latestVideoUrl) {
        // Linked first: the cursor may only move past a video the collection
        // has actually received.
        if (
          await this.linkExistingHeadToCollection(
            sub,
            existingHead.id,
            latestVideoUrl
          )
        ) {
          logger.info(
            "Subscription head is already downloaded; advancing cursor without re-downloading",
            getSubscriptionLogContext(sub, { latestVideoUrl })
          );
          await this.advanceVideoCursor(sub, latestVideoUrl);
        } else {
          checkStatus = "fail";
          checkFailureReason = bucketDownloadError("Collection update failed");
        }
      }

      // Falls through rather than returning: the Shorts probe below is
      // independent of the main feed, and advanceVideoCursor refreshes
      // lastCheck, so returning here would hide a new Short for a full interval.
      if (
        latestVideoUrl &&
        latestVideoUrl !== sub.lastVideoLink &&
        !existingHead
      ) {
        logger.info(
          "New video found for subscription",
          getSubscriptionLogContext(sub, { latestVideoUrl })
        );

        // 2. Update lastCheck *before* download to prevent concurrent processing
        // If no rows were updated, the subscription was removed concurrently.
        const lockResult = await db
          .update(subscriptions)
          .set({
            lastCheck: now,
          })
          .where(eq(subscriptions.id, sub.id))
          .returning({ id: subscriptions.id });

        if (lockResult.length === 0) {
          logger.warn(
            "Subscription was deleted during processing, skipping download",
            getSubscriptionLogContext(sub)
          );
          return;
        }

        // 3. Download the video through the queue so it is visible and
        // cancellable in the downloads UI, counts against the global
        // concurrency limit, and gains cloud upload / hooks / dedupe
        // tracking. addDownload resolves with the download result on
        // completion; the manager's own history rows, Telegram notification,
        // and auto-retry are suppressed because this check owns those
        // (subscription-stamped history below, notifySubscriptionDownloadResult,
        // and the check interval as backoff).
        let downloadResult: any;
        let videoDownloaded = false;
        let downloadedVideoTitle = `New video from ${sub.author}`;
        try {
          downloadResult = await this.enqueueSubscriptionDownload(
            sub,
            latestVideoUrl,
            downloadedVideoTitle,
            await this.resolveNextPlaylistIndex(sub)
          );

          // Add to download history on success
          const videoData =
            downloadResult?.videoData || downloadResult || {};
          downloadedVideoTitle =
            videoData.title || `New video from ${sub.author}`;
          videoDownloaded = true;
          checkNewVideoCount += 1;
          storageService.addDownloadHistoryItem({
            id: uuidv4(),
            title: downloadedVideoTitle,
            author: videoData.author || sub.author,
            sourceUrl: latestVideoUrl,
            finishedAt: Date.now(),
            status: "success",
            videoPath: videoData.videoPath,
            thumbnailPath: videoData.thumbnailPath,
            videoId: videoData.id,
            incompleteDownloadNote: videoData.incompleteDownloadNote,
            mediaInfo: videoData.downloadMediaInfo,
            mediaType: videoData.mediaType === "audio" ? "audio" : "video",
            subscriptionId: sub.id,
            sourceCollectionName: sub.subscriptionType === "playlist" ? sub.playlistTitle : undefined,
            platform:
              typeof sub.platform === "string"
                ? sub.platform.toLowerCase()
                : undefined,
            sourceKind: "subscription",
            totalSize:
              typeof videoData.fileSize === "string" ||
              typeof videoData.fileSize === "number"
                ? String(videoData.fileSize)
                : undefined,
          });

          // For playlist subscriptions, add video to the associated collection
          if (isPlaylistSubscription && sub.collectionId && videoData.id) {
            try {
              // The subscription's own template already placed the files;
              // linking would otherwise follow the global naming and move them.
              storageService.addVideoToCollection(
                sub.collectionId,
                videoData.id,
                sub.filenameTemplate ? { moveFiles: false } : undefined
              );
              logger.info(
                `Added video ${videoData.id} to collection ${sub.collectionId} from playlist subscription`
              );
            } catch (collectionError) {
              logger.error(
                `Error adding video to collection ${sub.collectionId}:`,
                collectionError
              );
              // Don't fail the subscription check if collection add fails
            }
          }

          // 4. Update subscription record with new video link and stats on success
          const updateResult = await db
            .update(subscriptions)
            .set({
              lastVideoLink: latestVideoUrl,
              downloadCount: (sub.downloadCount || 0) + 1,
            })
            .where(eq(subscriptions.id, sub.id))
            .returning({ id: subscriptions.id });

          if (updateResult.length === 0) {
              logger.warn(
                "Subscription was deleted after download completed",
                getSubscriptionLogContext(sub, { latestVideoUrl })
              );
            return;
          } else {
            notifySubscriptionDownloadResult({
              taskTitle: downloadedVideoTitle,
              status: "success",
              sourceUrl: latestVideoUrl,
            });
            logger.debug(
              "Successfully processed subscription",
              getSubscriptionLogContext(sub, { latestVideoUrl })
            );
          }
        } catch (downloadError: unknown) {
          const errorMessage = getErrorMessage(
            downloadError,
            "Download failed"
          );

          if (videoDownloaded) {
            logger.error(
              "Error updating subscription after video download",
              downloadError,
              getSubscriptionLogContext(sub, { latestVideoUrl })
            );

            notifySubscriptionDownloadResult({
              taskTitle: downloadedVideoTitle,
              status: "fail",
              sourceUrl: latestVideoUrl,
              error: `Subscription processing failed after download: ${errorMessage}`,
            });
            return;
          }

          // Members-only uploads can't be fetched without a channel membership,
          // so retrying every check is pointless. Treat them as skipped and
          // advance the cursor instead of failing the check (issue #393). Fall
          // through (no return) so an independent new Short is still checked
          // this cycle, matching the ordinary-failure path below.
          if (isMembersOnlyError(downloadError)) {
            await this.markSubscriptionVideoSkipped(
              sub,
              latestVideoUrl,
              "video",
              "members-only"
            );
          } else {
            logger.error(
              "Error downloading subscription video",
              downloadError,
              getSubscriptionLogContext(sub, { latestVideoUrl })
            );
            notifySubscriptionDownloadResult({
              taskTitle: `Video from ${sub.author}`,
              status: "fail",
              sourceUrl: latestVideoUrl,
              error: errorMessage,
            });

            // Add to download history on failure
            storageService.addDownloadHistoryItem({
              id: uuidv4(),
              title: `Video from ${sub.author}`,
              author: sub.author,
              sourceUrl: latestVideoUrl,
              finishedAt: Date.now(),
              status: "failed",
              error: errorMessage,
              subscriptionId: sub.id,
              sourceCollectionName: sub.subscriptionType === "playlist" ? sub.playlistTitle : undefined,
              platform:
                typeof sub.platform === "string"
                  ? sub.platform.toLowerCase()
                  : undefined,
              sourceKind: "subscription",
            });
            checkStatus = "fail";
            checkFailureReason = bucketDownloadError(errorMessage);

            // lastCheck was updated before the download, so the check interval
            // is the backoff before the next attempt. A video that keeps
            // failing is given up on so it is not retried forever.
            if (hasExhaustedSubscriptionVideoRetries(sub.id, latestVideoUrl)) {
              logger.warn(
                "Subscription video kept failing; no longer retrying it",
                getSubscriptionLogContext(sub, { latestVideoUrl })
              );
              await this.advanceVideoCursor(sub, latestVideoUrl);
            }
          }
        }
      } else {
        // Just update lastCheck.
        const updateResult = await db
          .update(subscriptions)
          .set({ lastCheck: now })
          .where(eq(subscriptions.id, sub.id))
          .returning({ id: subscriptions.id });

        if (updateResult.length === 0) {
          logger.warn(
            "Subscription was deleted before lastCheck update",
            getSubscriptionLogContext(sub)
          );
          return;
        }
      }

      // Check for Shorts if enabled
      if (sub.downloadShorts === 1 && sub.platform === "YouTube") {
        const shortCheckSubscription = await db
          .select({ id: subscriptions.id })
          .from(subscriptions)
          .where(eq(subscriptions.id, sub.id))
          .limit(1);

        if (shortCheckSubscription.length === 0) {
          logger.debug(
            "Skipping shorts check for deleted subscription",
            getSubscriptionLogContext(sub)
          );
          return;
        }

        try {
          const latestShortUrl = await YtDlpDownloader.getLatestShortsUrl(
            sub.authorUrl,
            sub.ytdlpConfig
          );

        if (latestShortUrl && latestShortUrl !== sub.lastShortVideoLink) {
          logger.info(
            "New short found for subscription",
            getSubscriptionLogContext(sub, { latestShortUrl })
          );

          // Download the short (queue-routed; see the main-video comment).
          let shortDownloaded = false;
          let downloadedShortTitle = `New short from ${sub.author}`;
          try {
            const downloadResult = await this.enqueueSubscriptionDownload(
              sub,
              latestShortUrl,
              downloadedShortTitle
            );

            // Add to download history on success
            const videoData =
              downloadResult?.videoData || downloadResult || {};
            downloadedShortTitle =
              videoData.title || `New short from ${sub.author}`;
            shortDownloaded = true;
            storageService.addDownloadHistoryItem({
              id: uuidv4(),
              title: downloadedShortTitle,
              author: videoData.author || sub.author,
              sourceUrl: latestShortUrl,
              finishedAt: Date.now(),
              status: "success",
              videoPath: videoData.videoPath,
              thumbnailPath: videoData.thumbnailPath,
              videoId: videoData.id,
              incompleteDownloadNote: videoData.incompleteDownloadNote,
              mediaInfo: videoData.downloadMediaInfo,
              mediaType: videoData.mediaType === "audio" ? "audio" : "video",
              subscriptionId: sub.id,
              sourceCollectionName: sub.subscriptionType === "playlist" ? sub.playlistTitle : undefined,
              platform:
                typeof sub.platform === "string"
                  ? sub.platform.toLowerCase()
                  : undefined,
              sourceKind: "subscription",
              totalSize:
                typeof videoData.fileSize === "string" ||
                typeof videoData.fileSize === "number"
                  ? String(videoData.fileSize)
                  : undefined,
            });
            checkNewVideoCount += 1;

            // Update subscription record with new short link
            const shortUpdateResult = await db
              .update(subscriptions)
              .set({
                lastShortVideoLink: latestShortUrl,
                downloadCount: (sub.downloadCount || 0) + 1,
              })
              .where(eq(subscriptions.id, sub.id))
              .returning({ id: subscriptions.id });

            if (shortUpdateResult.length === 0) {
              logger.warn(
                "Subscription was deleted after short download completed",
                getSubscriptionLogContext(sub, { latestShortUrl })
              );
              return;
            }

            notifySubscriptionDownloadResult({
              taskTitle: downloadedShortTitle,
              status: "success",
              sourceUrl: latestShortUrl,
            });

            logger.debug(
              "Successfully processed subscription short",
              getSubscriptionLogContext(sub, { latestShortUrl })
            );
          } catch (downloadError: unknown) {
            // Members-only shorts can't be fetched without a channel
            // membership; skip and advance the cursor rather than failing
            // and retrying every check (issue #393).
            if (!shortDownloaded && isMembersOnlyError(downloadError)) {
              await this.markSubscriptionVideoSkipped(
                sub,
                latestShortUrl,
                "short",
                "members-only"
              );
              return;
            }

            logger.error(
              shortDownloaded
                ? "Error updating subscription after short download"
                : "Error downloading subscription short",
              downloadError instanceof Error
                ? downloadError
                : new Error(String(downloadError)),
              getSubscriptionLogContext(sub, { latestShortUrl })
            );

            const errorMessage = getErrorMessage(
              downloadError,
              "Download failed"
            );
            if (shortDownloaded) {
              notifySubscriptionDownloadResult({
                taskTitle: downloadedShortTitle,
                status: "fail",
                sourceUrl: latestShortUrl,
                error: `Subscription processing failed after short download: ${errorMessage}`,
              });
              return;
            }

            notifySubscriptionDownloadResult({
              taskTitle: `Short from ${sub.author}`,
              status: "fail",
              sourceUrl: latestShortUrl,
              error: errorMessage,
            });

            storageService.addDownloadHistoryItem({
              id: uuidv4(),
              title: `Short from ${sub.author}`,
              author: sub.author,
              sourceUrl: latestShortUrl,
              finishedAt: Date.now(),
              status: "failed",
              error: errorMessage,
              subscriptionId: sub.id,
              sourceCollectionName: sub.subscriptionType === "playlist" ? sub.playlistTitle : undefined,
              platform:
                typeof sub.platform === "string"
                  ? sub.platform.toLowerCase()
                  : undefined,
              sourceKind: "subscription",
            });
            checkStatus = "fail";
            checkFailureReason = bucketDownloadError(errorMessage);

            if (hasExhaustedSubscriptionVideoRetries(sub.id, latestShortUrl)) {
              logger.warn(
                "Subscription short kept failing; no longer retrying it",
                getSubscriptionLogContext(sub, { latestShortUrl })
              );
              await this.advanceVideoCursor(sub, latestShortUrl, "short");
            }
          }
        }
        } catch (shortsError) {
          logger.error(
            "Error checking subscription shorts",
            shortsError,
            getSubscriptionLogContext(sub)
          );
        }
      }
    } catch (error) {
      logger.error(
        "Error checking subscription",
        error,
        getSubscriptionLogContext(sub)
      );
      checkStatus = "fail";
      checkFailureReason = bucketDownloadError(
        error instanceof Error ? error.message : String(error)
      );
    } finally {
      try {
        await this.recordSubscriptionCheckCompleted(sub, checkStatus, {
          newVideoCount: checkNewVideoCount,
          failureReason: checkFailureReason,
        });
      } catch {
        // statistics is best-effort
      }
    }
  }

  /**
   * Record a subscription upload that cannot be downloaded (currently only
   * members-only YouTube videos) as skipped and advance the subscription's
   * cursor so the same upload isn't retried on every check (issue #393).
   *
   * The download genuinely failed at yt-dlp, but retrying is pointless without
   * a channel membership, so we treat it as a benign skip rather than a
   * failure: an informational log, a "skipped" history row, and a cursor bump.
   * The subscription's downloadCount is intentionally left unchanged since
   * nothing was downloaded.
   */
  /**
   * Whether the library already holds `videoUrl` for this subscription, scoped
   * to the media type its effective config would save under - an audio-only
   * override stores the item as "audio", and a video-scoped lookup would miss
   * it and download it again.
   */
  private getExistingSubscriptionVideo(sub: Subscription, videoUrl: string) {
    const { audioOnly } = resolveDownloadAudioMode({
      userConfig: getEffectiveUserYtDlpConfig(videoUrl, sub.ytdlpConfig),
    });
    const mediaType = audioOnly ? "audio" : "video";

    // An all-parts Bilibili download stores part one as `...?p=1` while the
    // playlist probe hands back the bare `/video/BV...`. An exact lookup misses
    // that, so the check would enqueue a download the Bilibili downloader then
    // recognises as a redownload of the same part - the duplicate this guard
    // exists to prevent. Same alias set the download preflights already use.
    for (const candidateUrl of isBilibiliUrl(videoUrl)
      ? bilibiliPartSourceUrlAliases(videoUrl)
      : [videoUrl]) {
      const existing = storageService.getVideoBySourceUrl(
        candidateUrl,
        mediaType
      );
      if (existing) {
        return existing;
      }
    }

    return undefined;
  }

  /**
   * Put an already-downloaded head into the subscription's collection.
   *
   * Only the download path below links what it fetches, so settling a head the
   * library already holds without this would advance the cursor past a video
   * the collection never receives. Returns false when the membership was not
   * created - `addVideoToCollection` answers null for a deleted collection
   * rather than throwing - so the caller can leave the cursor where it is and
   * let the next check try again.
   */
  /**
   * Where a recovered head belongs in its collection.
   *
   * The head is the newest item, and the backfill appended as it went, so a
   * `dateDesc` collection runs newest-first and the head belongs at the front -
   * appending it there would put the newest video behind every older one. Every
   * other order either already appends correctly (`dateAsc`) or depends on a
   * value this cannot know (the view-count orders), so those keep appending.
   */
  private async resolveRecoveredHeadOrder(
    sub: Subscription
  ): Promise<number | undefined> {
    if (!sub.collectionId) {
      return undefined;
    }

    try {
      const { TaskRepository } = await import(
        "./continuousDownload/taskRepository"
      );
      const downloadOrder = await new TaskRepository().getBackfillDownloadOrder(
        sub.id,
        sub.collectionId
      );
      return downloadOrder === "dateDesc" ? 1 : undefined;
    } catch (error) {
      // Placement is a presentation detail; never let it cost the link itself.
      logger.warn(
        "Could not resolve the backfill order for a recovered head; appending",
        error
      );
      return undefined;
    }
  }

  private async linkExistingHeadToCollection(
    sub: Subscription,
    videoId: string | undefined,
    videoUrl: string
  ): Promise<boolean> {
    if (sub.subscriptionType !== "playlist" || !sub.collectionId) {
      return true;
    }
    if (!videoId) {
      logger.error(
        "Subscription video has no id to link into its collection",
        getSubscriptionLogContext(sub, { videoUrl })
      );
      return false;
    }

    const order = await this.resolveRecoveredHeadOrder(sub);

    try {
      if (
        !storageService.addVideoToCollection(sub.collectionId, videoId, {
          order,
          // With its own template, the subscription never uses the collection
          // folder, so a file already in the library stays where it is.
          moveFiles: sub.filenameTemplate ? false : undefined,
        })
      ) {
        logger.error(
          "Subscription collection is missing; leaving the cursor for the next check",
          getSubscriptionLogContext(sub, { videoUrl })
        );
        return false;
      }
      return true;
    } catch (error) {
      logger.error(
        `Error adding video to collection ${sub.collectionId}:`,
        error,
        getSubscriptionLogContext(sub, { videoUrl })
      );
      return false;
    }
  }

  /** Move the video (or Shorts) cursor to `videoUrl` without recording a download. */
  private async advanceVideoCursor(
    sub: Subscription,
    videoUrl: string,
    kind: "video" | "short" = "video"
  ): Promise<void> {
    const cursorUpdate =
      kind === "short"
        ? { lastShortVideoLink: videoUrl }
        : { lastVideoLink: videoUrl };
    const updateResult = await db
      .update(subscriptions)
      .set({ ...cursorUpdate, lastCheck: Date.now() })
      .where(eq(subscriptions.id, sub.id))
      .returning({ id: subscriptions.id });

    if (updateResult.length === 0) {
      logger.warn(
        "Subscription was deleted before its cursor could be advanced",
        getSubscriptionLogContext(sub, { videoUrl })
      );
    }
  }

  /**
   * Clear the video cursor when it still points at `videoUrl`, so the next
   * scheduled check treats that video as new again and retries it.
   *
   * A playlist subscription seeds its cursor to the collection head at creation
   * time, before the backfill task that downloads the history has run. If that
   * task then fails on the head - a transient yt-dlp timeout is enough - the
   * cursor is already past a video nothing downloaded, the check sees
   * `head === lastVideoLink` on every later poll, and the gap is permanent.
   * Clearing the cursor puts the video back in front of the check, which
   * already retries an ordinary download failure by leaving the cursor alone.
   *
   * Conditional on the cursor being unchanged so a check that has since moved
   * on - to a genuinely newer upload - is not rewound underneath itself.
   */
  async clearVideoCursorIfUnchanged(
    subscriptionId: string,
    videoUrl: string
  ): Promise<boolean> {
    const updateResult = await db
      .update(subscriptions)
      .set({ lastVideoLink: null })
      .where(
        and(
          eq(subscriptions.id, subscriptionId),
          eq(subscriptions.lastVideoLink, videoUrl)
        )
      )
      .returning({ id: subscriptions.id });

    return updateResult.length > 0;
  }

  private async markSubscriptionVideoSkipped(
    sub: Subscription,
    videoUrl: string,
    kind: "video" | "short",
    reason: string
  ): Promise<void> {
    logger.info(
      `Skipping members-only ${kind} for subscription; marking as processed`,
      getSubscriptionLogContext(sub, { videoUrl, reason })
    );

    const cursorUpdate =
      kind === "short"
        ? { lastShortVideoLink: videoUrl }
        : { lastVideoLink: videoUrl };

    const updateResult = await db
      .update(subscriptions)
      .set(cursorUpdate)
      .where(eq(subscriptions.id, sub.id))
      .returning({ id: subscriptions.id });

    if (updateResult.length === 0) {
      logger.warn(
        "Subscription was deleted before members-only skip could be recorded",
        getSubscriptionLogContext(sub, { videoUrl })
      );
      return;
    }

    storageService.addDownloadHistoryItem({
      id: uuidv4(),
      title: `${kind === "short" ? "Short" : "Video"} from ${sub.author}`,
      author: sub.author,
      sourceUrl: videoUrl,
      finishedAt: Date.now(),
      status: "skipped",
      error: `Skipped ${reason} content`,
      subscriptionId: sub.id,
      sourceCollectionName: sub.subscriptionType === "playlist" ? sub.playlistTitle : undefined,
      platform:
        typeof sub.platform === "string"
          ? sub.platform.toLowerCase()
          : undefined,
      sourceKind: "subscription",
    });
  }

  /**
   * The `media_playlist_index` for the next video a playlist check downloads,
   * or undefined when there is none to give: the source is not a playlist, or
   * nothing is known yet about the numbers in use.
   *
   * No single source covers every case. A backfill numbers items by position
   * up to its total, so failed or still-pending items leave fewer files than
   * numbers; its task row can be cleared; and retention shrinks the collection.
   * Counting up from the backfill total covers the first, and the highest
   * number among the remaining files covers the other two.
   */
  private async resolveNextPlaylistIndex(
    sub: Subscription
  ): Promise<number | undefined> {
    if (sub.subscriptionType !== "playlist" || !sub.collectionId) {
      return undefined;
    }

    // Numbering is a naming detail; a failed read must never cost the download.
    let highestUsed: number | undefined;
    try {
      const paths = storageService.getCollectionVideoPaths(sub.collectionId);
      highestUsed = paths.reduce(
        (highest, path) => Math.max(highest, parseStaticSeasonIndex(path)),
        paths.length
      );
    } catch (error) {
      logger.warn("Could not read the collection for playlist numbering", error);
    }

    let backfillTotal: number | null | undefined;
    try {
      const { TaskRepository } = await import(
        "./continuousDownload/taskRepository"
      );
      backfillTotal = await new TaskRepository().getBackfillTotalVideos(
        sub.id,
        sub.collectionId
      );
    } catch (error) {
      logger.warn(
        "Could not resolve the backfill size for playlist numbering",
        error
      );
    }

    // A backfill that is still counting will hand out 1..N for an unknown N, so
    // any number picked now could be one of them.
    if (
      backfillTotal === null ||
      (highestUsed === undefined && backfillTotal === undefined)
    ) {
      return undefined;
    }

    return (
      Math.max(
        highestUsed ?? 0,
        (backfillTotal ?? 0) + (sub.downloadCount || 0)
      ) + 1
    );
  }

  /**
   * Run one subscription download through downloadManager's queue and await
   * its completion. The queue provides UI visibility, cancellation, the
   * global concurrency limit, cloud upload, hooks, and dedupe tracking; the
   * manager's duplicate side effects (history rows, Telegram notification,
   * auto-retry) are suppressed because the calling check owns them.
   */
  private enqueueSubscriptionDownload(
    sub: Subscription,
    videoUrl: string,
    initialTitle: string,
    playlistIndex?: number
  ): Promise<any> {
    const downloadTaskId = uuidv4();
    const isBilibili = sub.platform === "Bilibili";
    const filenameTemplateSourceOptions = {
      ...buildFilenameTemplateSourceOptions(sub, playlistIndex),
      // Date-based names fall back to the playlist index for their same-day
      // suffix. Pin it to the "00" they have always used here, so numbering the
      // playlist does not rename them.
      ...(playlistIndex !== undefined && { mediaPlaylistIndexWithinDate: 0 }),
    };
    return downloadManager.addDownload(
      (registerCancel) =>
        isBilibili
          ? downloadSingleBilibiliPart(
              videoUrl,
              1,
              1,
              "",
              downloadTaskId,
              registerCancel,
              undefined,
              filenameTemplateSourceOptions,
              {
                subscriptionYtdlpConfig: sub.ytdlpConfig,
                subscriptionFilenameTemplate: sub.filenameTemplate,
              }
            )
          : downloadYouTubeVideo(videoUrl, {
              downloadId: downloadTaskId,
              onStart: registerCancel,
              filenameTemplateSourceOptions,
              subscriptionYtdlpConfig: sub.ytdlpConfig,
              subscriptionFilenameTemplate: sub.filenameTemplate,
            }),
      downloadTaskId,
      initialTitle,
      videoUrl,
      isBilibili ? "bilibili" : "youtube",
      {
        actorRole: "system",
        surface: "background",
        sourceKind: "subscription",
      },
      undefined,
      {
        suppressHistory: true,
        suppressCompletionNotification: true,
        disableAutoRetry: true,
        author: sub.author,
        sourceCollectionName: sub.subscriptionType === "playlist" ? sub.playlistTitle : undefined,
      }
    );
  }

  /**
   * Whether `sub` is the only subscription pointing at this collection.
   *
   * A source-less collection can be shared - subscriptions get-or-create it by
   * name - and once it carries a source key, every subscription on it prefers
   * the collection's type/mid/id over its own `playlistId`. Stamping one
   * subscription's source therefore repoints the others, and checks run
   * concurrently, so two of them could also race to stamp different sources.
   * A Bilibili source is the compound (platform, type, mid, id) the collections
   * table is keyed on, but a subscription row stores only the id half, so two
   * subscribers cannot be shown to be equivalent without resolving each one's
   * full source against Bilibili. Exclusivity is the condition that can be
   * decided from the rows in hand.
   */
  private collectionIsExclusiveToSubscription(
    collectionId: string,
    sub: Subscription
  ): boolean {
    // Synchronous (better-sqlite3) and called from inside the collection write,
    // so this cannot observe membership that changes before the stamp lands.
    const referencing = db
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(eq(subscriptions.collectionId, collectionId))
      .all();

    // Not `every`: an empty set would pass it, and the only way this
    // subscription is missing from its own collection's referrers is that it
    // was repointed or removed while the probe was in flight - in which case
    // this poll has no business stamping the collection it left behind.
    return referencing.length === 1 && referencing[0].id === sub.id;
  }

  private async getPlaylistSubscriptionHeadSnapshot(
    sub: Subscription
  ): Promise<{ headVideoUrl: string | null }> {
    if (sub.platform === "Bilibili") {
      const collection = sub.collectionId
        ? storageService.getCollectionById(sub.collectionId)
        : undefined;
      const sourceType =
        collection?.sourcePlatform === "bilibili" &&
        (collection.sourceType === "collection" ||
          collection.sourceType === "series")
          ? collection.sourceType
          : undefined;
      const hasCollectionSource =
        Boolean(sourceType && collection?.sourceMid) &&
        Boolean(collection?.sourceId || sub.playlistId);

      if (hasCollectionSource || extractBilibiliVideoId(sub.authorUrl)) {
        const snapshot = await getBilibiliCollectionHeadSnapshot(
          sub.authorUrl,
          {
            type: sourceType,
            mid: collection?.sourceMid,
            id: collection?.sourceId ?? sub.playlistId,
          },
          { subscriptionYtdlpConfig: sub.ytdlpConfig }
        );

        // Subscriptions created before the collection carried a source key have
        // to re-derive it from the video URL on every poll, and that derivation
        // goes through Bilibili's risk-controlled view endpoint. Stamp what we
        // just resolved so the next poll addresses the collection directly.
        if (collection && !hasCollectionSource) {
          saveBilibiliCollectionSourceIfCompatible(
            collection,
            snapshot.bilibiliSource,
            () => this.collectionIsExclusiveToSubscription(collection.id, sub)
          );
        }

        return snapshot;
      }
    }

    return getPlaylistHeadSnapshot(sub.authorUrl, sub.platform, {
      subscriptionYtdlpConfig: sub.ytdlpConfig,
    });
  }

  /**
   * Thin delegations to the extracted Twitch implementation. Retained as
   * instance methods because tests spy on / exercise them directly.
   */
  private checkTwitchSubscription(sub: Subscription): Promise<number> {
    return checkTwitchSubscriptionImpl(sub);
  }

  private processTwitchSubscriptionVideos(
    sub: Subscription,
    videosToProcess: Array<{
      id: string;
      url: string;
      title: string;
      authorName?: string | null;
    }>
  ): Promise<number> {
    return processTwitchSubscriptionVideosImpl(sub, videosToProcess);
  }

  startScheduler() {
    stopSubscriptionSchedulerTasks({
      checkTask: this.checkTask,
      retentionCleanupTask: this.retentionCleanupTask,
    });

    const tasks = createSubscriptionSchedulerTasks(() =>
      this.checkSubscriptions()
    );
    this.checkTask = tasks.checkTask;
    this.retentionCleanupTask = tasks.retentionCleanupTask;
  }

  // Helper to get latest video URL based on platform
  private async getLatestVideoUrl(
    channelUrl: string,
    platform?: string,
    subscriptionYtdlpConfig?: string | null
  ): Promise<string | null> {
    if (platform === "Bilibili" || isBilibiliSpaceUrl(channelUrl)) {
      return await BilibiliDownloader.getLatestVideoUrl(
        channelUrl,
        subscriptionYtdlpConfig
      );
    }

    // Default to YouTube/yt-dlp
    return await YtDlpDownloader.getLatestVideoUrl(
      channelUrl,
      subscriptionYtdlpConfig
    );
  }
}

export const subscriptionService = SubscriptionService.getInstance();
