import { createHash } from "node:crypto";
import fs from "fs-extra";
import { VARIANTS_DIR } from "../../config/paths";
import {
  ensureDirSafeSync,
  lstatSafeSync,
  pathExistsSafeSync,
  resolveSafeChildPath,
} from "../../utils/security";

/**
 * Variant files live under uploads/variants/<sha256(videoId)>/, keyed by id
 * alone like danmaku files: moving, renaming or reorganizing the original
 * never changes where its variants are, so none of those paths need to know
 * about them. Every path here is resolved inside VARIANTS_DIR.
 */
export function variantDirectoryName(videoId: string): string {
  return createHash("sha256").update(videoId).digest("hex");
}

export function variantDirectory(videoId: string): string {
  return resolveSafeChildPath(VARIANTS_DIR, variantDirectoryName(videoId));
}

export function finishedVariantFileName(height: number): string {
  return `${height}p.mp4`;
}

export function incompleteVariantFileName(height: number, jobId: string): string {
  return `${height}p.${jobId}.incomplete`;
}

export function variantFilePath(videoId: string, fileName: string): string {
  return resolveSafeChildPath(variantDirectory(videoId), fileName);
}

export function ensureVariantDirectory(videoId: string): string {
  ensureDirSafeSync(VARIANTS_DIR, VARIANTS_DIR);
  const directory = variantDirectory(videoId);
  ensureDirSafeSync(directory, VARIANTS_DIR);
  return directory;
}

export function variantFileExists(videoId: string, fileName: string): boolean {
  try {
    return pathExistsSafeSync(variantFilePath(videoId, fileName), VARIANTS_DIR);
  } catch {
    return false;
  }
}

/** Whether a finished variant is still what was recorded: a regular file of the recorded size. */
export function variantFileIntact(videoId: string, fileName: string, fileSize: number): boolean {
  try {
    const stats = lstatSafeSync(variantFilePath(videoId, fileName), VARIANTS_DIR);
    return stats.isFile() && stats.size === fileSize;
  } catch {
    return false;
  }
}

export function removeVariantFile(videoId: string, fileName: string): void {
  const file = variantFilePath(videoId, fileName);
  if (pathExistsSafeSync(file, VARIANTS_DIR)) fs.removeSync(file);
}

export function removeVariantDirectory(videoId: string): void {
  const directory = variantDirectory(videoId);
  if (pathExistsSafeSync(directory, VARIANTS_DIR)) fs.removeSync(directory);
}
