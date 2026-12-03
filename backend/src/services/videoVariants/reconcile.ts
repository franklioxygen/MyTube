import fs from "fs-extra";
import { VARIANTS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import { pathExistsSafeSync, resolveSafeChildPath } from "../../utils/security";
import { getVideoById } from "../storageService/videoQueries";
import { variantDirectoryName, variantFileExists } from "./files";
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
    const stats = fs.lstatSync(target);
    if (!stats.isDirectory()) return stats.size;
    return fs.readdirSync(target).reduce((total, name) => total + entrySize(resolveSafeChildPath(target, name)), 0);
  } catch {
    return 0;
  }
}

/**
 * Makes the variants folder match the database, which wins:
 * 1. a row whose file is gone is dropped;
 * 2. a row whose video is gone, or was made from a different original, is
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

  for (const row of getAllVariantRows()) {
    const video = getVideoById(row.videoId);
    if (!variantFileExists(row.videoId, row.fileName)) {
      deleteVariantRecord(row.id);
      result.removedRows += 1;
      continue;
    }
    if (!video || sourceFingerprint(video) !== row.sourceFingerprint) {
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

  if (pathExistsSafeSync(VARIANTS_DIR, VARIANTS_DIR)) {
    for (const entry of fs.readdirSync(VARIANTS_DIR, { withFileTypes: true })) {
      const entryPath = resolveSafeChildPath(VARIANTS_DIR, entry.name);
      if (!entry.isDirectory()) {
        result.removedBytes += entrySize(entryPath);
        fs.removeSync(entryPath);
        result.removedFiles += 1;
        continue;
      }
      const kept = keep.get(entry.name);
      for (const name of fs.readdirSync(entryPath)) {
        if (kept?.has(name) || isActiveVariantJobFile(entry.name, name)) continue;
        const filePath = resolveSafeChildPath(entryPath, name);
        result.removedBytes += entrySize(filePath);
        fs.removeSync(filePath);
        result.removedFiles += 1;
      }
      if (fs.readdirSync(entryPath).length === 0) fs.removeSync(entryPath);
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
