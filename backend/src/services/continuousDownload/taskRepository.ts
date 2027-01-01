import { and, desc, eq, inArray, type InferSelectModel } from "drizzle-orm";
import { db } from "../../db";
import { continuousDownloadTasks, subscriptions } from "../../db/schema";
import { logger } from "../../utils/logger";
import type { Subscription } from "../subscription/types";
import {
  ContinuousDownloadTask,
  ContinuousTaskRuntimeState,
  type DownloadOrder,
  parseDownloadOrder,
  type TaskPauseReason,
} from "./types";
import { parseTaskPauseReason, serializeTaskPauseReason } from "./pauseReason";
import { parseOrderingPlanningFailure } from "./planningErrors";

type TaskStatus = "active" | "paused" | "completed" | "cancelled";
type ContinuousDownloadTaskRow = InferSelectModel<typeof continuousDownloadTasks>;

const toOptional = <T>(value: T | null | undefined): T | undefined =>
  value ?? undefined;

const toCount = (value: number | null | undefined): number => value ?? 0;

const toTaskStatus = (value: unknown): TaskStatus =>
  value as TaskStatus;

const toDownloadOrder = (value: unknown) => parseDownloadOrder(value) ?? undefined;

function deriveRuntimeState(
  task: ContinuousDownloadTask
): ContinuousTaskRuntimeState {
  if (task.status === "completed" || task.status === "cancelled") {
    return { phase: "terminal" };
  }

  const processedCount =
    task.downloadedCount + task.skippedCount + task.failedCount + task.currentVideoIndex;
  const hasFrozenPlan = Boolean(task.frozenVideoListPath);
  if (task.status === "active" && !hasFrozenPlan && processedCount === 0) {
    return {
      phase: "planning",
      planningProgress: {
        enumerated: task.totalVideos,
        hydrated: 0,
        requiredMetadataKnown: 0,
        requiredMetadataUnknown: task.totalVideos,
      },
    };
  }

  return { phase: "downloading" };
}

const mapTaskRowToEntity = (
  task: ContinuousDownloadTaskRow,
  playlistName: string | null
): ContinuousDownloadTask => {
  const mapped: ContinuousDownloadTask = {
    ...task,
    subscriptionId: toOptional(task.subscriptionId),
    collectionId: toOptional(task.collectionId),
    playlistName: toOptional(playlistName),
    updatedAt: toOptional(task.updatedAt),
    completedAt: toOptional(task.completedAt),
    error: toOptional(task.error),
    status: toTaskStatus(task.status),
    totalVideos: toCount(task.totalVideos),
    downloadedCount: toCount(task.downloadedCount),
    skippedCount: toCount(task.skippedCount),
    failedCount: toCount(task.failedCount),
    currentVideoIndex: toCount(task.currentVideoIndex),
    downloadOrder: toDownloadOrder(task.downloadOrder),
    frozenVideoListPath: toOptional(task.frozenVideoListPath),
  };
  mapped.planningError = parseOrderingPlanningFailure(mapped.error) ?? undefined;
  if (mapped.status === "paused") {
    mapped.pauseReason = parseTaskPauseReason(mapped.error) ?? undefined;
  }
  mapped.runtimeState = deriveRuntimeState(mapped);
  return mapped;
};

/**
 * Repository for managing continuous download tasks in the database
 */
export class TaskRepository {
  /**
   * Create a new task in the database
   */
  async createTask(task: ContinuousDownloadTask): Promise<void> {
    // Remove playlistName from the insert object as it's not in the table
    const { playlistName, ...taskToInsert } = task;
    await db.insert(continuousDownloadTasks).values(taskToInsert);
    logger.info(
      `Created continuous download task ${task.id} for ${task.author} (${task.platform})`
    );
  }

  /**
   * Get all tasks with optional playlist name from collections
   */
  async getAllTasks(): Promise<ContinuousDownloadTask[]> {
    const { collections } = await import("../../db/schema");
    const result = await db
      .select({
        task: continuousDownloadTasks,
        playlistName: collections.name,
      })
      .from(continuousDownloadTasks)
      .leftJoin(
        collections,
        eq(continuousDownloadTasks.collectionId, collections.id)
      );

    return result.map(({ task, playlistName }) =>
      mapTaskRowToEntity(task, playlistName)
    );
  }

  /**
   * Get a task by ID with optional playlist name from collections
   */
  async getTaskById(id: string): Promise<ContinuousDownloadTask | null> {
    const { collections } = await import("../../db/schema");
    const result = await db
      .select({
        task: continuousDownloadTasks,
        playlistName: collections.name,
      })
      .from(continuousDownloadTasks)
      .leftJoin(
        collections,
        eq(continuousDownloadTasks.collectionId, collections.id)
      )
      .where(eq(continuousDownloadTasks.id, id))
      .limit(1);

    if (result.length === 0) return null;

    const { task, playlistName } = result[0];

    return mapTaskRowToEntity(task, playlistName);
  }

  /**
   * Get task status only (lightweight query for hot polling paths)
   */
  async getTaskStatus(
    id: string
  ): Promise<"active" | "paused" | "completed" | "cancelled" | null> {
    const result = await db
      .select({ status: continuousDownloadTasks.status })
      .from(continuousDownloadTasks)
      .where(eq(continuousDownloadTasks.id, id))
      .limit(1);

    if (result.length === 0) {
      return null;
    }

    return result[0].status as
      | "active"
      | "paused"
      | "completed"
      | "cancelled";
  }

  /**
   * Update task status to cancelled
   */
  async cancelTask(id: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "cancelled",
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
    logger.info(`Cancelled continuous download task ${id}`);
  }

  /**
   * Pause a task
   */
  async pauseTask(id: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "paused",
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
    logger.info(`Paused continuous download task ${id}`);
  }

  /**
   * Pause a task on MyTube's own initiative and record why. Only an active task
   * changes, so a pause or cancel the user made in the meantime stands.
   */
  async pauseActiveTask(id: string, reason: TaskPauseReason): Promise<void> {
    logger.info(`Pausing continuous download task ${id}: ${reason.code}`);
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "paused",
        error: serializeTaskPauseReason(reason),
        updatedAt: Date.now(),
      })
      .where(
        and(
          eq(continuousDownloadTasks.id, id),
          eq(continuousDownloadTasks.status, "active")
        )
      );
  }

  /**
   * Resume a task
   */
  async resumeTask(id: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "active",
        error: null,
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
    logger.info(`Resumed continuous download task ${id}`);
  }

  async activateTaskForPlanningRetry(id: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "active",
        error: null,
        frozenVideoListPath: null,
        totalVideos: 0,
        downloadedCount: 0,
        skippedCount: 0,
        failedCount: 0,
        currentVideoIndex: 0,
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
    logger.info(`Activated continuous download task ${id} for ordering retry`);
  }

  /**
   * Delete a task from the database
   */
  async deleteTask(id: string): Promise<void> {
    await db
      .delete(continuousDownloadTasks)
      .where(eq(continuousDownloadTasks.id, id));
    logger.info(`Deleted continuous download task ${id}`);
  }

  /**
   * Update task's total video count
   */
  async updateTotalVideos(id: string, totalVideos: number): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        totalVideos,
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
  }

  /**
   * Update task progress (downloaded, skipped, failed counts and current index)
   */
  async updateProgress(
    id: string,
    updates: {
      downloadedCount?: number;
      skippedCount?: number;
      failedCount?: number;
      currentVideoIndex?: number;
    }
  ): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        ...updates,
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
  }

  /**
   * Mark task as completed
   */
  async completeTask(id: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "completed",
        completedAt: Date.now(),
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
  }

  /**
   * Mark task as cancelled with error
   */
  async cancelTaskWithError(id: string, error: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({
        status: "cancelled",
        error,
        updatedAt: Date.now(),
      })
      .where(eq(continuousDownloadTasks.id, id));
  }

  /**
   * Get a task by authorUrl (playlist URL) with optional playlist name from collections
   */
  async getTaskByAuthorUrl(authorUrl: string): Promise<ContinuousDownloadTask | null> {
    const { collections } = await import("../../db/schema");
    const result = await db
      .select({
        task: continuousDownloadTasks,
        playlistName: collections.name,
      })
      .from(continuousDownloadTasks)
      .leftJoin(
        collections,
        eq(continuousDownloadTasks.collectionId, collections.id)
      )
      .where(eq(continuousDownloadTasks.authorUrl, authorUrl))
      .limit(1);

    if (result.length === 0) return null;

    const { task, playlistName } = result[0];

    return mapTaskRowToEntity(task, playlistName);
  }

  /**
   * The order the backfill for this subscription destination was built in,
   * from the most recent task regardless of status.
   *
   * `getBlockingPlaylistTaskByDestination` deliberately ignores terminal tasks,
   * but a recovered video is settled long after its backfill has completed, and
   * placing it in the collection needs the order that backfill used.
   */
  async getBackfillDownloadOrder(
    subscriptionId: string,
    collectionId: string
  ): Promise<DownloadOrder | null> {
    const rows = await db
      .select({ downloadOrder: continuousDownloadTasks.downloadOrder })
      .from(continuousDownloadTasks)
      .where(
        and(
          eq(continuousDownloadTasks.subscriptionId, subscriptionId),
          eq(continuousDownloadTasks.collectionId, collectionId)
        )
      )
      .orderBy(desc(continuousDownloadTasks.createdAt))
      .limit(1);

    return rows.length > 0 ? parseDownloadOrder(rows[0].downloadOrder) : null;
  }

  /**
   * The highest playlist position a backfill for this subscription destination
   * may use in a file name: 0 when no such task is recorded, null while a
   * running or paused one has not counted its videos yet.
   */
  async getBackfillTotalVideos(
    subscriptionId: string,
    collectionId: string
  ): Promise<number | null> {
    const rows = await db
      .select({
        status: continuousDownloadTasks.status,
        total: continuousDownloadTasks.totalVideos,
      })
      .from(continuousDownloadTasks)
      .where(
        and(
          eq(continuousDownloadTasks.subscriptionId, subscriptionId),
          eq(continuousDownloadTasks.collectionId, collectionId)
        )
      );

    // A paused backfill numbers its videos from 1 once it is resumed.
    if (
      rows.some(
        (row) =>
          (row.status === "active" || row.status === "paused") && !row.total
      )
    ) {
      return null;
    }
    return Math.max(0, ...rows.map((row) => row.total ?? 0));
  }

  /**
   * Find an active/paused playlist task for the exact subscription destination.
   * This avoids treating an arbitrary terminal or standalone same-URL task as
   * the linked subscription backfill.
   */
  async getBlockingPlaylistTaskByDestination(
    authorUrl: string,
    subscriptionId: string,
    collectionId: string
  ): Promise<ContinuousDownloadTask | null> {
    const { collections } = await import("../../db/schema");
    const result = await db
      .select({
        task: continuousDownloadTasks,
        playlistName: collections.name,
      })
      .from(continuousDownloadTasks)
      .leftJoin(
        collections,
        eq(continuousDownloadTasks.collectionId, collections.id)
      )
      .where(
        and(
          eq(continuousDownloadTasks.authorUrl, authorUrl),
          eq(continuousDownloadTasks.subscriptionId, subscriptionId),
          eq(continuousDownloadTasks.collectionId, collectionId),
          inArray(continuousDownloadTasks.status, ["active", "paused"])
        )
      )
      .orderBy(desc(continuousDownloadTasks.createdAt))
      .limit(1);

    if (result.length === 0) return null;

    const { task, playlistName } = result[0];
    return mapTaskRowToEntity(task, playlistName);
  }

  /**
   * Resolve the subscription that owns a task, preferring the linked collection
   * when present so playlist tasks inherit the same filename-template metadata
   * as subscription checks. Channel tasks (including the "/shorts" bulk task,
   * whose authorUrl never matches a subscription row) resolve through their
   * subscriptionId so they render with the same source options as checks.
   */
  async getSubscriptionForTask(
    task: Pick<
      ContinuousDownloadTask,
      "collectionId" | "subscriptionId" | "authorUrl"
    >
  ): Promise<Subscription | null> {
    // Resolve by the most specific identifier first. A bare collectionId can be
    // shared by multiple playlist subscriptions, so matching it first could
    // apply the wrong subscription's yt-dlp override (proxy/format) to another
    // playlist's URL enumeration and downloads (issue #345). Prefer the exact
    // subscriptionId, then the task's source URL, and only fall back to the
    // collection as a last resort.
    if (task.subscriptionId) {
      const bySubscriptionId = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, task.subscriptionId))
        .limit(1);

      if (bySubscriptionId[0]) {
        return bySubscriptionId[0] as Subscription;
      }
    }

    if (task.authorUrl) {
      const byAuthorUrl = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.authorUrl, task.authorUrl))
        .limit(1);

      if (byAuthorUrl[0]) {
        return byAuthorUrl[0] as Subscription;
      }
    }

    if (task.collectionId) {
      const byCollection = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.collectionId, task.collectionId))
        .limit(1);

      if (byCollection[0]) {
        return byCollection[0] as Subscription;
      }
    }

    return null;
  }

  /**
   * Persist the frozen video list path for a task
   */
  async updateFrozenVideoListPath(id: string, path: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({ frozenVideoListPath: path, updatedAt: Date.now() })
      .where(eq(continuousDownloadTasks.id, id));
  }

  /**
   * Clear the frozen video list path (called after file deletion on terminal state)
   */
  async clearFrozenVideoListPath(id: string): Promise<void> {
    await db
      .update(continuousDownloadTasks)
      .set({ frozenVideoListPath: null, updatedAt: Date.now() })
      .where(eq(continuousDownloadTasks.id, id));
  }
}
