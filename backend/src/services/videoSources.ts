import { randomUUID } from "node:crypto";
import fs from "fs-extra";
import path from "path";
import { eq } from "drizzle-orm";
import { SOURCES_DIR } from "../config/paths";
import { db } from "../db";
import { videoSources } from "../db/schema";
import { logger } from "../utils/logger";
import {
  ensureDirSafeSync,
  lstatSafeSync,
  pathExistsSafeSync,
  renameSafeSync,
  resolveSafeChildPath,
} from "../utils/security";
import type { UploadedVideoFile } from "../utils/videoUpload";
import { getVideoById } from "./storageService/videoQueries";
import { variantDirectoryName } from "./videoVariants/files";
import { probeMedia, type MediaProbe } from "./videoVariants/transcode";

export type VideoSourceRow = typeof videoSources.$inferSelect;

/** Where an upload is written until it has been checked. Emptied at startup. */
export function incomingSourcesDirectory(): string {
  return resolveSafeChildPath(SOURCES_DIR, ".incoming");
}

const MAX_ORIGINAL_NAME_LENGTH = 255;

export class VideoSourceError extends Error {
  constructor(
    readonly code: "audio" | "ffprobeUnavailable" | "invalidVideo" | "sourceExists" | "videoNotFound",
    readonly status: number
  ) {
    super(code);
    this.name = "VideoSourceError";
  }
}

/**
 * Files an admin added to a video live in uploads/sources/<sha256(videoId)>/,
 * named by their content. They cannot be made again, so only two things delete
 * them: removing that one source, and deleting its video. A redownload, a
 * rescan, a cloud upload and a replaced database all leave them alone; files
 * no row accounts for (an older backup was restored) are kept as well.
 */
export function sourceDirectory(videoId: string): string {
  return resolveSafeChildPath(SOURCES_DIR, variantDirectoryName(videoId));
}

function sourceFilePath(row: Pick<VideoSourceRow, "videoId" | "fileName">): string {
  return resolveSafeChildPath(sourceDirectory(row.videoId), row.fileName);
}

/** Whether the file is there whole: a regular file of the recorded size. */
export function isSourceFileIntact(row: VideoSourceRow): boolean {
  try {
    const stats = lstatSafeSync(sourceFilePath(row), SOURCES_DIR);
    return stats.isFile() && stats.size === row.fileSize;
  } catch {
    return false;
  }
}

/** Every recorded source of a video, highest first, whether or not its file is still there. */
export function getVideoSources(videoId: string): VideoSourceRow[] {
  return db
    .select()
    .from(videoSources)
    .where(eq(videoSources.videoId, videoId))
    .all()
    .sort((a, b) => b.height - a.height || a.createdAt - b.createdAt);
}

export function listPlayableSources(videoId: string): VideoSourceRow[] {
  return getVideoSources(videoId).filter(isSourceFileIntact);
}

function removeIfPresent(target: string): void {
  if (pathExistsSafeSync(target, SOURCES_DIR)) fs.removeSync(target);
}

async function probeUpload(filePath: string): Promise<MediaProbe> {
  try {
    return await probeMedia(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new VideoSourceError("ffprobeUnavailable", 503);
    }
    throw new VideoSourceError("invalidVideo", 400);
  }
}

/**
 * Checks an uploaded file and adds it to the video. The upload is always gone
 * from the incoming folder afterwards: moved into place, or deleted.
 */
export async function addVideoSource(
  videoId: string,
  file: UploadedVideoFile
): Promise<VideoSourceRow> {
  // Set only when the storage engine accepted and wrote the file.
  if (file.validationError || !file.filename || !file.contentHash) {
    throw new VideoSourceError("invalidVideo", 400);
  }
  const incomingPath = resolveSafeChildPath(incomingSourcesDirectory(), file.filename);
  try {
    const probe = await probeUpload(incomingPath);
    if (!probe.videoCodec || !probe.width || !probe.height) {
      throw new VideoSourceError("invalidVideo", 400);
    }

    // No await from here on, so neither deleting the video nor the same file
    // uploaded twice at once can come between these checks and the row.
    if (!getVideoById(videoId)) throw new VideoSourceError("videoNotFound", 404);
    const existing = getVideoSources(videoId).find((row) => row.contentHash === file.contentHash);
    if (existing && isSourceFileIntact(existing)) throw new VideoSourceError("sourceExists", 409);

    const extension = path.extname(file.filename).toLowerCase();
    const row: VideoSourceRow = {
      id: existing?.id ?? randomUUID(),
      videoId,
      fileName: `${file.contentHash}${extension}`,
      originalName: path.basename(file.originalname).slice(0, MAX_ORIGINAL_NAME_LENGTH),
      contentHash: file.contentHash,
      fileSize: file.size,
      width: probe.width,
      height: probe.height,
      videoCodec: probe.videoCodec,
      container: extension.slice(1),
      durationSeconds: probe.durationSeconds,
      createdAt: Date.now(),
    };
    ensureDirSafeSync(sourceDirectory(videoId), SOURCES_DIR);
    renameSafeSync(incomingPath, SOURCES_DIR, sourceFilePath(row), SOURCES_DIR);
    // The same file again for a source whose own file went missing repairs it.
    db.insert(videoSources).values(row).onConflictDoUpdate({ target: videoSources.id, set: row }).run();
    return row;
  } finally {
    removeIfPresent(incomingPath);
  }
}

/** Removes one source and its file. False when it does not belong to that video. */
export function removeVideoSource(videoId: string, sourceId: string): boolean {
  const row = getVideoSources(videoId).find((source) => source.id === sourceId);
  if (!row) return false;
  // File first: one that cannot be deleted keeps its row, so it can be retried.
  removeIfPresent(sourceFilePath(row));
  db.delete(videoSources).where(eq(videoSources.id, row.id)).run();
  return true;
}

/**
 * Removes the files of a video that has just been deleted; its rows went with
 * it. Only ever called after the delete succeeded. Never throws.
 */
export function removeDeletedVideoSources(videoId: string): void {
  try {
    removeIfPresent(sourceDirectory(videoId));
  } catch (error) {
    logger.warn(
      `Could not remove the added sources of deleted video ${videoId}`,
      error instanceof Error ? error : new Error(String(error))
    );
  }
}

/** Drops uploads cut off by the last shutdown. They were never added to a video. */
export function clearIncomingSources(): void {
  removeIfPresent(incomingSourcesDirectory());
}
