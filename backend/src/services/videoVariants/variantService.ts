import { logger } from "../../utils/logger";
import { removeVariantDirectory } from "./files";
import { cancelVariantJobsForVideo } from "./variantJobService";
import {
  deleteVariantRow,
  deleteVariantRowsForVideo,
  getVariantRows,
} from "./variantStore";

/**
 * Drops every variant of a video: its jobs, its rows and its folder. Called
 * when the video is deleted, when its original is replaced or rescanned, and
 * when it moves to cloud storage. Looks only at the id, never at videoPath, so
 * cloud and mount videos are cleaned too. Best effort: never throws, because
 * a leftover is harmless (hidden by its fingerprint, removed by reconciliation)
 * while a throw here would fail the operation that called it.
 */
export function removeVariantsForVideo(videoId: string): void {
  try {
    cancelVariantJobsForVideo(videoId);
    deleteVariantRowsForVideo(videoId);
    removeVariantDirectory(videoId);
  } catch (error) {
    logger.warn(
      `Could not remove the quality variants of video ${videoId}`,
      error instanceof Error ? error : new Error(String(error))
    );
  }
}

/** Deletes one variant of a video. False when it does not belong to that video. */
export function deleteVariant(videoId: string, variantId: string): boolean {
  const row = getVariantRows(videoId).find((variant) => variant.id === variantId);
  if (!row) return false;
  deleteVariantRow(row);
  return true;
}
