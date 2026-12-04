import fs from "fs-extra";
import { VARIANTS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import {
  lstatSafeSync,
  pathExistsSafeSync,
  readdirSafeSync,
  resolveSafeChildPath,
} from "../../utils/security";
import { getVideoById } from "../storageService/videoQueries";
import { variantDirectoryName, variantFileExists, variantFileIntact } from "./files";
import { cancelAllVariantJobs, isActiveVariantJobFile } from "./variantJobService";
import {
  deleteVariantRecord,
  deleteVariantRow,
  getAllVariantRows,
  sourceFingerprint,
} from "./variantStore";

export interface VariantReconcileResult {
  removedRows: number;
  removedFiles: number;
  removedBytes: number;
}

function entrySize(target: string): number {
  try {
    const stats = lstatSafeSync(target, VARIANTS_DIR);
    if (!stats.isDirectory()) return stats.size;
    return readdirSafeSync(target, VARIANTS_DIR).reduce(
      (total, name) => total + entrySize(resolveSafeChildPath(target, name)),
      0
    );
  } catch {
    return 0;
  }
}

/**
 * Makes the variants folder match the database, which wins:
 * 1. a row whose file is gone is dropped;
 * 2. a row whose video is gone, that was made from a different original, or
 *    whose file is no longer the one recorded (truncated, replaced), is
 *    dropped with its file;
 * 3. anything in the folder no row accounts for is deleted, `.incomplete`
 *    leftovers included (except the file a running job is writing).
 *
 * Deleting unclaimed files is safe because only this feature writes here and
 * every file can be made again from its original. Nothing outside
 * uploads/variants is ever touched.
 */
export function reconcileVariants(): VariantReconcileResult {
  const result: VariantReconcileResult = { removedRows: 0, removedFiles: 0, removedBytes: 0 };
  const keep = new Map<string, Set<string>>();
  const hasFolder = pathExistsSafeSync(VARIANTS_DIR, VARIANTS_DIR);

  // Anything at the top that is not a real folder goes first, before any row
  // is looked at: a row's file is reached through its video's folder, and a
  // symlink there would lead the cleanup below outside VARIANTS_DIR. lstat,
  // like a Dirent: a symlink is removed, never followed.
  if (hasFolder) {
    for (const directoryName of readdirSafeSync(VARIANTS_DIR, VARIANTS_DIR)) {
      const entryPath = resolveSafeChildPath(VARIANTS_DIR, directoryName);
      if (lstatSafeSync(entryPath, VARIANTS_DIR).isDirectory()) continue;
      result.removedBytes += entrySize(entryPath);
      fs.removeSync(entryPath);
      result.removedFiles += 1;
    }
  }

  for (const row of getAllVariantRows()) {
    const video = getVideoById(row.videoId);
    if (!variantFileExists(row.videoId, row.fileName)) {
      deleteVariantRecord(row.id);
      result.removedRows += 1;
      continue;
    }
    if (
      !video ||
      sourceFingerprint(video) !== row.sourceFingerprint ||
      !variantFileIntact(row.videoId, row.fileName, row.fileSize)
    ) {
      result.removedBytes += row.fileSize;
      deleteVariantRow(row);
      result.removedRows += 1;
      result.removedFiles += 1;
      continue;
    }
    const directory = variantDirectoryName(row.videoId);
    if (!keep.has(directory)) keep.set(directory, new Set());
    keep.get(directory)!.add(row.fileName);
  }

  if (hasFolder) {
    for (const directoryName of readdirSafeSync(VARIANTS_DIR, VARIANTS_DIR)) {
      const entryPath = resolveSafeChildPath(VARIANTS_DIR, directoryName);
      const kept = keep.get(directoryName);
      for (const name of readdirSafeSync(entryPath, VARIANTS_DIR)) {
        if (kept?.has(name) || isActiveVariantJobFile(directoryName, name)) continue;
        const filePath = resolveSafeChildPath(entryPath, name);
        result.removedBytes += entrySize(filePath);
        fs.removeSync(filePath);
        result.removedFiles += 1;
      }
      if (readdirSafeSync(entryPath, VARIANTS_DIR).length === 0) fs.removeSync(entryPath);
    }
  }

  if (result.removedRows > 0 || result.removedFiles > 0) {
    logger.info(
      `Quality variants reconciled: removed ${result.removedRows} record(s) and ${result.removedFiles} file(s), ${result.removedBytes} bytes`
    );
  }
  return result;
}

/** Best effort: a failure is logged, never raised into startup or a database restore. */
export function reconcileVariantsSafely(options: { cancelJobs?: boolean } = {}): void {
  try {
    if (options.cancelJobs) cancelAllVariantJobs();
    reconcileVariants();
  } catch (error) {
    logger.warn(
      "Could not reconcile quality variants with the database",
      error instanceof Error ? error : new Error(String(error))
    );
  }
}
