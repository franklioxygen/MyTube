import { and, asc, desc, eq, inArray, isNotNull, lt, ne } from "drizzle-orm";
import { DatabaseError } from "../../errors/DownloadErrors";
import { db } from "../../db";
import { downloadHistory, subscriptions, videos } from "../../db/schema";
import { logger } from "../../utils/logger";
import { parseStoredMediaInfo } from "../mediaInfoService";
import { parseRetryMetadata } from "../downloadRetryMetadata";
import { MAX_SUBSCRIPTION_VIDEO_FAILURES } from "../subscription/constants";
import { getSettings } from "./settings";
import {
  DownloadHistoryItem,
  MediaType,
  normalizeMediaType,
} from "./types";
import { PARTIAL_STATUS, PENDING_RETRY_STATUS } from "./downloadHistoryStatus";

function mapDownloadHistoryRow(row: typeof downloadHistory.$inferSelect): DownloadHistoryItem {
  return {
    ...row,
    status: row.status as DownloadHistoryItem["status"],
    author: row.author || undefined,
    mediaInfo: parseStoredMediaInfo(row.mediaInfo),
    sourceUrl: row.sourceUrl || undefined,
    error: row.error || undefined,
    videoPath: row.videoPath || undefined,
    thumbnailPath: row.thumbnailPath || undefined,
    totalSize: row.totalSize || undefined,
    videoId: row.videoId || undefined,
    downloadedAt: row.downloadedAt || undefined,
    deletedAt: row.deletedAt || undefined,
    mediaType: (row.mediaType as DownloadHistoryItem["mediaType"]) || undefined,
    subscriptionId: row.subscriptionId || undefined,
    taskId: row.taskId || undefined,
    platform: row.platform || undefined,
    sourceKind: row.sourceKind || undefined,
    downloadType: row.downloadType || undefined,
    retryCount: row.retryCount ?? undefined,
    retryLimit: row.retryLimit ?? undefined,
    retryIntervalMinutes: row.retryIntervalMinutes ?? undefined,
    nextRetryAt: row.nextRetryAt ?? undefined,
    retryMetadata: row.retryMetadata || undefined,
  };
}

export function addDownloadHistoryItem(item: DownloadHistoryItem): void {
  try {
    const retry = parseRetryMetadata(item.retryMetadata);
    const sourceCollectionName = item.sourceCollectionName ?? item.mediaInfo?.sourceCollectionName ?? (retry?.shape !== "download_mode" ? retry?.collectionName : undefined);
    const mediaInfo = ["success", "deleted", "skipped"].includes(item.status) ? item.mediaInfo : undefined;
    const snapshot = mediaInfo ?? (sourceCollectionName ? {
      version: 1, state: "unavailable", capturedAt: item.finishedAt, sourceCollectionName,
    } : undefined);
    // The row stays "success": retention, renames and deletion tombstones all
    // key on that status, and the video is in the library. The note rides in
    // `error` as JSON, which the history view renders, localized, as an
    // incomplete download.
    const values = {
      id: item.id,
      title: item.title,
      author: item.author ?? null,
      mediaInfo: snapshot ? JSON.stringify({ ...snapshot, sourceCollectionName }) : null,
      sourceUrl: item.sourceUrl ?? null,
      finishedAt: item.finishedAt,
      status: item.status,
      error: item.error ?? (item.status === "success" && item.incompleteDownloadNote
        ? JSON.stringify(item.incompleteDownloadNote)
        : null),
      videoPath: item.videoPath ?? null,
      thumbnailPath: item.thumbnailPath ?? null,
      totalSize: item.totalSize ?? null,
      videoId: item.videoId ?? null,
      downloadedAt: item.downloadedAt ?? null,
      deletedAt: item.deletedAt ?? null,
      mediaType: item.mediaType ?? null,
      subscriptionId: item.subscriptionId ?? null,
      taskId: item.taskId ?? null,
      platform: item.platform ?? null,
      sourceKind: item.sourceKind ?? null,
      downloadType: item.downloadType ?? null,
      retryCount: item.retryCount ?? null,
      retryLimit: item.retryLimit ?? null,
      retryIntervalMinutes: item.retryIntervalMinutes ?? null,
      nextRetryAt: item.nextRetryAt ?? null,
      retryMetadata: item.retryMetadata ?? null,
    } as const;

    db.insert(downloadHistory)
      .values(values)
      .onConflictDoUpdate({
        target: downloadHistory.id,
        set: values,
      })
      .run();
  } catch (error) {
    logger.error("Error adding download history item", error instanceof Error ? error : new Error(String(error)));
    // Don't throw - download history is non-critical
  }
}

export function getDownloadHistory(): DownloadHistoryItem[] {
  try {
    const history = db
      .select()
      .from(downloadHistory)
      .orderBy(desc(downloadHistory.finishedAt))
      .all();
    return history.map(mapDownloadHistoryRow);
  } catch (error) {
    logger.error("Error getting download history", error instanceof Error ? error : new Error(String(error)));
    // Return empty array for backward compatibility
    return [];
  }
}

export function getDownloadHistoryItem(id: string): DownloadHistoryItem | undefined {
  try {
    const item = db
      .select()
      .from(downloadHistory)
      .where(eq(downloadHistory.id, id))
      .get();

    return item ? mapDownloadHistoryRow(item) : undefined;
  } catch (error) {
    logger.error("Error getting download history item", error instanceof Error ? error : new Error(String(error)));
    return undefined;
  }
}

export function getLatestRetryHistoryItemBySourceUrl(
  sourceUrl: string,
  downloadType?: string,
): DownloadHistoryItem | undefined {
  try {
    // Filter in SQL so we only hydrate matching rows: retryMetadata must be
    // present, the status must be retryable, and downloadType is optional.
    const conditions = [
      eq(downloadHistory.sourceUrl, sourceUrl),
      isNotNull(downloadHistory.retryMetadata),
      ne(downloadHistory.retryMetadata, ""),
      inArray(downloadHistory.status, [
        "failed",
        PARTIAL_STATUS,
        PENDING_RETRY_STATUS,
      ]),
    ];
    if (downloadType) {
      conditions.push(eq(downloadHistory.downloadType, downloadType));
    }

    const item = db
      .select()
      .from(downloadHistory)
      .where(and(...conditions))
      .orderBy(desc(downloadHistory.finishedAt))
      .limit(1)
      .get();

    return item ? mapDownloadHistoryRow(item) : undefined;
  } catch (error) {
    logger.error(
      "Error getting latest retry history item by source URL",
      error instanceof Error ? error : new Error(String(error))
    );
    return undefined;
  }
}

/**
 * Latest deleted-history entry for an exact source URL.
 *
 * Acts as the per-item tombstone that the source-level tracking row cannot
 * provide: videoDownloads keeps one row per (sourceVideoId, platform,
 * mediaType), so deleting one part of a multipart video reassigns that row to a
 * surviving part and leaves its status as "exists". History rows, by contrast,
 * carry the individual item's own source URL, so a deleted part is still
 * recorded here under its own ?p=N URL.
 */
export function getLatestDeletedHistoryItemBySourceUrl(
  sourceUrl: string,
  mediaType: MediaType = "video",
): DownloadHistoryItem | undefined {
  try {
    const item = db
      .select()
      .from(downloadHistory)
      .where(
        and(
          eq(downloadHistory.sourceUrl, sourceUrl),
          eq(downloadHistory.status, "deleted"),
          eq(downloadHistory.mediaType, mediaType),
        ),
      )
      .orderBy(desc(downloadHistory.finishedAt))
      .limit(1)
      .get();

    return item ? mapDownloadHistoryRow(item) : undefined;
  } catch (error) {
    logger.error(
      "Error getting latest deleted history item by source URL",
      error instanceof Error ? error : new Error(String(error))
    );
    return undefined;
  }
}

/**
 * Failed attempts history holds for one video of one subscription. Every
 * attempt the subscription makes (its checks and its backfill task) records
 * a failed row stamped with the subscription, so this counts them.
 */
export function countSubscriptionVideoFailures(
  subscriptionId: string,
  sourceUrl: string,
): number {
  try {
    return db
      .select({ id: downloadHistory.id })
      .from(downloadHistory)
      .where(
        and(
          eq(downloadHistory.subscriptionId, subscriptionId),
          eq(downloadHistory.sourceUrl, sourceUrl),
          eq(downloadHistory.status, "failed"),
        ),
      )
      .all().length;
  } catch (error) {
    logger.error(
      "Error counting subscription video failures",
      error instanceof Error ? error : new Error(String(error))
    );
    return 0;
  }
}

export function getPendingRetryHistoryItems(): DownloadHistoryItem[] {
  try {
    const items = db
      .select()
      .from(downloadHistory)
      .where(eq(downloadHistory.status, PENDING_RETRY_STATUS))
      .orderBy(asc(downloadHistory.nextRetryAt))
      .all();

    return items.map(mapDownloadHistoryRow);
  } catch (error) {
    logger.error(
      "Error getting pending retry download history items",
      error instanceof Error ? error : new Error(String(error))
    );
    return [];
  }
}

export function removeDownloadHistoryItem(id: string): void {
  try {
    db.delete(downloadHistory)
      .where(
        and(
          eq(downloadHistory.id, id),
          ne(downloadHistory.status, PENDING_RETRY_STATUS)
        )
      )
      .run();
  } catch (error) {
    logger.error("Error removing download history item", error instanceof Error ? error : new Error(String(error)));
    // Don't throw - download history operations are non-critical
  }
}

export function finalizePendingRetryHistoryItem(
  id: string,
  errorMessage?: string
): void {
  const item = getDownloadHistoryItem(id);
  if (!item || item.status !== PENDING_RETRY_STATUS) {
    return;
  }

  addDownloadHistoryItem({
    ...item,
    status: "failed",
    error: errorMessage ?? item.error,
    nextRetryAt: undefined,
  });
}

export function markDownloadHistoryDeletedByVideoId(
  videoId: string,
  deletedAt: number = Date.now()
): void {
  try {
    // This is the last reliable point at which the referenced video is still
    // present. It also repairs a legacy success row before it becomes a
    // per-item tombstone; rows with no surviving reference remain untyped and
    // are intentionally ignored by media-scoped tombstone lookups.
    const video = db
      .select({ mediaType: videos.mediaType })
      .from(videos)
      .where(eq(videos.id, videoId))
      .get();
    const mediaType = video ? normalizeMediaType(video.mediaType) : undefined;

    db.update(downloadHistory)
      .set({
        status: "deleted",
        deletedAt,
        ...(mediaType ? { mediaType } : {}),
      })
      .where(
        and(
          eq(downloadHistory.videoId, videoId),
          eq(downloadHistory.status, "success")
        )
      )
      .run();
  } catch (error) {
    logger.error(
      "Error marking download history as deleted",
      error instanceof Error ? error : new Error(String(error))
    );
    // Don't throw - download history operations are non-critical
  }
}

export function clearDownloadHistory(): void {
  try {
    db.delete(downloadHistory)
      .where(ne(downloadHistory.status, PENDING_RETRY_STATUS))
      .run();
  } catch (error) {
    logger.error("Error clearing download history", error instanceof Error ? error : new Error(String(error)));
    throw new DatabaseError(
      "Failed to clear download history",
      error instanceof Error ? error : new Error(String(error)),
      "clearDownloadHistory"
    );
  }
}

// Statuses eligible for retention pruning. 'deleted' rows back the
// re-download skip logic and the deleted-videos history tab; 'pending_retry'
// rows drive the retry scheduler — both are always kept.
const PRUNABLE_HISTORY_STATUSES = [
  "success",
  "failed",
  PARTIAL_STATUS,
  "skipped",
];

export interface DownloadHistoryPruneResult {
  deletedRows: number;
  effectiveRetentionDays: number;
}

/**
 * Opt-in retention for the append-only download history. No-op unless the
 * `downloadHistoryRetentionDays` setting is a positive number.
 *
 * The cutoff never reaches inside the widest per-subscription retention
 * window (+1 day margin): subscription retention discovers expired videos
 * through their success rows, so pruning those early would silently disable
 * it. Nor inside the failure window of the slowest subscription (+1 day
 * margin): a subscription gives up on a video once its failed rows, written
 * one check interval apart, reach MAX_SUBSCRIPTION_VIDEO_FAILURES, so pruning
 * them early would keep it retrying forever.
 */
export function pruneDownloadHistory(): DownloadHistoryPruneResult | null {
  try {
    const configured = Number(getSettings().downloadHistoryRetentionDays);
    if (!Number.isFinite(configured) || configured <= 0) {
      return null;
    }

    const subscriptionRows = db
      .select({
        retentionDays: subscriptions.retentionDays,
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .all();
    const maxSubscriptionDays = subscriptionRows.reduce(
      (max, row) => Math.max(max, row.retentionDays ?? 0),
      0
    );
    const maxFailureWindowDays = subscriptionRows.reduce(
      (max, row) =>
        Math.max(
          max,
          Math.ceil(
            (MAX_SUBSCRIPTION_VIDEO_FAILURES * (row.interval ?? 0)) /
              (24 * 60)
          )
        ),
      0
    );

    const effectiveRetentionDays = Math.max(
      Math.floor(configured),
      maxSubscriptionDays > 0 ? maxSubscriptionDays + 1 : 0,
      maxFailureWindowDays > 0 ? maxFailureWindowDays + 1 : 0
    );
    const cutoff = Date.now() - effectiveRetentionDays * 24 * 60 * 60 * 1000;

    const result = db
      .delete(downloadHistory)
      .where(
        and(
          lt(downloadHistory.finishedAt, cutoff),
          inArray(downloadHistory.status, PRUNABLE_HISTORY_STATUSES)
        )
      )
      .run();

    if (result.changes > 0) {
      logger.info(
        `Download history retention pruned ${result.changes} rows older than ${effectiveRetentionDays} days`
      );
    }
    return { deletedRows: result.changes, effectiveRetentionDays };
  } catch (error) {
    logger.error(
      "Error pruning download history",
      error instanceof Error ? error : new Error(String(error))
    );
    // Don't throw - retention is best-effort maintenance
    return null;
  }
}
