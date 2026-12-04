import { and, eq } from "drizzle-orm";
import { db } from "../../db";
import { videoVariants } from "../../db/schema";
import type { Video } from "../storageService/types";
import { removeVariantFile, variantFileIntact } from "./files";
import { variantAudioBitRate } from "./transcode";

export type VideoVariantRow = typeof videoVariants.$inferSelect;

/** Heights the player can generate, highest first. Only ever below the original. */
export const VARIANT_LADDER: readonly number[] = [1080, 720, 480, 360];

/** Rough video bitrates (bits/s) for a size estimate; never used to decide anything. */
const ESTIMATED_VIDEO_BITRATE: Record<number, number> = {
  1080: 4_000_000,
  720: 2_200_000,
  480: 1_100_000,
  360: 700_000,
};

export function parseDurationSeconds(value: unknown): number | null {
  const seconds =
    typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

export function parsePositiveInteger(value: unknown): number | null {
  const number =
    typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : null;
}

/**
 * What the original file was when a variant was made: size, duration and
 * dimensions, deliberately without the path, so a move or rename keeps the
 * variant valid while replacing the file's content invalidates it.
 */
export function sourceFingerprint(
  video: Pick<Video, "fileSize" | "width" | "height"> & { duration?: unknown }
): string {
  const size = parsePositiveInteger(video.fileSize) ?? "";
  const duration = parseDurationSeconds(video.duration);
  return `${size}:${duration === null ? "" : Math.round(duration)}:${video.width ?? ""}x${video.height ?? ""}`;
}

export function estimateVariantBytes(height: number, durationSeconds: number | null): number | null {
  const bitrate = ESTIMATED_VIDEO_BITRATE[height];
  if (!bitrate || durationSeconds === null) return null;
  return Math.round(((bitrate + variantAudioBitRate(height)) * durationSeconds) / 8);
}

export function getVariantRows(videoId: string): VideoVariantRow[] {
  return db.select().from(videoVariants).where(eq(videoVariants.videoId, videoId)).all();
}

export function getAllVariantRows(): VideoVariantRow[] {
  return db.select().from(videoVariants).all();
}

/**
 * The variants of `video` that can be played: the file is there whole, it was made
 * from the current original, and it is still lower than the original. Anything
 * else stays out of every response until reconciliation removes it.
 */
export function listPlayableVariants(video: Video): VideoVariantRow[] {
  const fingerprint = sourceFingerprint(video);
  const originalHeight = parsePositiveInteger(video.height);
  return getVariantRows(video.id)
    .filter(
      (row) =>
        row.sourceFingerprint === fingerprint &&
        originalHeight !== null &&
        row.height < originalHeight &&
        variantFileIntact(video.id, row.fileName, row.fileSize)
    )
    .sort((a, b) => b.height - a.height);
}

/**
 * Records a finished file that is already in place, replacing a stale row for
 * the same height (one made from an earlier original). The new file has the
 * same name, so the rename that put it there already replaced the old one.
 */
export function saveVariantRow(row: VideoVariantRow): void {
  db.transaction((tx) => {
    tx.delete(videoVariants)
      .where(and(eq(videoVariants.videoId, row.videoId), eq(videoVariants.height, row.height)))
      .run();
    tx.insert(videoVariants).values(row).run();
  });
}

/**
 * File first, then row: a file that cannot be removed keeps its row, so the
 * delete can be retried. A crash in between leaves a row without its file,
 * which is never listed and which reconciliation drops.
 */
export function deleteVariantRow(row: VideoVariantRow): void {
  removeVariantFile(row.videoId, row.fileName);
  db.delete(videoVariants).where(eq(videoVariants.id, row.id)).run();
}

/** The row alone, for a row whose file is already gone. */
export function deleteVariantRecord(id: string): void {
  db.delete(videoVariants).where(eq(videoVariants.id, id)).run();
}

export function deleteVariantRowsForVideo(videoId: string): void {
  db.delete(videoVariants).where(eq(videoVariants.videoId, videoId)).run();
}
