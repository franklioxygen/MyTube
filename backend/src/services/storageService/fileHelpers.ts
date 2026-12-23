import fs from "fs-extra";
import path from "path";
import {
  AVATARS_DIR,
  IMAGES_DIR,
  IMAGES_SMALL_DIR,
  SUBTITLES_DIR,
  VIDEOS_DIR,
} from "../../config/paths";
import { logger } from "../../utils/logger";
import {
  ensureDirSafeSync,
  isPathWithinDirectories,
  lstatSafeSync,
  moveSafeSync,
  normalizeSafeAbsolutePath,
  pathExistsTrustedSync,
  sanitizePathSegment,
  statSafeSync,
} from "../../utils/security";
import { Collection } from "./types";

const ALLOWED_STORAGE_DIRS = [
  VIDEOS_DIR,
  IMAGES_DIR,
  IMAGES_SMALL_DIR,
  SUBTITLES_DIR,
  AVATARS_DIR,
]
  .filter((dir): dir is string => typeof dir === "string" && dir.length > 0);

class SafePathValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SafePathValidationError";
  }
}

/**
 * Validates that a path is within the allowed directories (Videos, Images, Subtitles)
 * @throws Error if path is outside allowed directories
 */
function validateSafePath(targetPath: string): string {
  let resolvedPath: string;
  try {
    resolvedPath = normalizeSafeAbsolutePath(targetPath);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : `Invalid path: ${targetPath}`;
    throw new SafePathValidationError(message);
  }
  const isSafe = isPathWithinDirectories(resolvedPath, ALLOWED_STORAGE_DIRS);

  if (!isSafe) {
    throw new SafePathValidationError(
      `Security Error: Path traversal attempted. Access denied to ${targetPath}`
    );
  }

  return resolvedPath;
}

function splitSafeSegments(segment: string): string[] {
  return segment
    .split(/[\\/]+/)
    .map((part) => sanitizePathSegment(part))
    .filter((part) => part.length > 0);
}

function tryBuildStoragePath(
  baseDir: string,
  ...segments: Array<string | null | undefined>
): string | null {
  try {
    return buildStoragePath(baseDir, ...segments);
  } catch (error) {
    if (error instanceof SafePathValidationError) {
      return null;
    }
    throw error;
  }
}

export function buildStoragePath(
  baseDir: string,
  ...segments: Array<string | null | undefined>
): string {
  const safeSegments = segments.flatMap((segment) =>
    typeof segment === "string" ? splitSafeSegments(segment) : []
  );
  const targetPath = safeSegments.reduce(
    (currentPath, segment) => `${currentPath}${path.sep}${segment}`,
    baseDir
  );
  return validateSafePath(targetPath);
}

function readDirectoryEntries(targetPath: string): string[] {
  const safePath = validateSafePath(targetPath);
  const directory = fs.opendirSync(safePath);
  try {
    const entries: string[] = [];
    let entry = directory.readSync();
    while (entry) {
      entries.push(entry.name);
      entry = directory.readSync();
    }
    return entries;
  } finally {
    directory.closeSync();
  }
}

export function pathExists(targetPath: string): boolean {
  const safePath = validateSafePath(targetPath);
  return pathExistsTrustedSync(safePath);
}

/** Whether two paths are one directory, as "Show" and "show" are on a case-insensitive disk. */
export function isSameDirectory(firstPath: string, secondPath: string): boolean {
  const first = statSafeSync(firstPath, ALLOWED_STORAGE_DIRS);
  const second = statSafeSync(secondPath, ALLOWED_STORAGE_DIRS);
  return first.ino !== 0 && first.ino === second.ino && first.dev === second.dev;
}

export function renamePath(sourcePath: string, destPath: string): void {
  const safeSourcePath = validateSafePath(sourcePath);
  const safeDestPath = validateSafePath(destPath);
  moveSafeSync(
    safeSourcePath,
    ALLOWED_STORAGE_DIRS,
    safeDestPath,
    ALLOWED_STORAGE_DIRS
  );
}

export function removeFileIfExists(targetPath: string): void {
  const safePath = validateSafePath(targetPath);
  if (fs.pathExistsSync(safePath)) {
    fs.removeSync(safePath);
  }
}

export function removeDirectoryIfEmpty(targetPath: string): boolean {
  const safePath = validateSafePath(targetPath);
  if (!fs.pathExistsSync(safePath)) {
    return false;
  }
  if (readDirectoryEntries(safePath).length > 0) {
    return false;
  }
  fs.removeSync(safePath);
  return true;
}

export function removeEmptyDirectoryChain(
  startPath: string,
  stopPath: string,
): void {
  let currentPath = validateSafePath(startPath);
  const safeStopPath = validateSafePath(stopPath);

  while (currentPath !== safeStopPath) {
    const relative = path.relative(safeStopPath, currentPath);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
      return;
    }

    if (!fs.pathExistsSync(currentPath)) {
      currentPath = path.dirname(currentPath);
      continue;
    }

    if (readDirectoryEntries(currentPath).length > 0) {
      return;
    }

    fs.removeSync(currentPath);
    currentPath = path.dirname(currentPath);
  }
}

export function removeDirectoryTreeIfEmpty(targetPath: string): boolean {
  const safePath = validateSafePath(targetPath);
  if (!fs.pathExistsSync(safePath)) {
    return false;
  }

  const entries = readDirectoryEntries(safePath);
  for (const entry of entries) {
    const childPath = buildStoragePath(safePath, entry);
    if (!fs.pathExistsSync(childPath)) {
      continue;
    }

    const stats = statSafeSync(childPath, ALLOWED_STORAGE_DIRS);
    if (stats.isDirectory()) {
      removeDirectoryTreeIfEmpty(childPath);
    }
  }

  if (readDirectoryEntries(safePath).length > 0) {
    return false;
  }

  fs.removeSync(safePath);
  return true;
}

function findFileInStorage(
  baseDir: string,
  fileLabel: "video" | "image",
  filename: string,
  collections: Collection[] = []
): string | null {
  try {
    const sanitizedFilename = sanitizePathSegment(filename);
    if (!sanitizedFilename) {
      logger.warn(`Invalid filename provided: ${filename}`);
      return null;
    }

    const rootPath = tryBuildStoragePath(baseDir, sanitizedFilename);
    if (rootPath) {
      if (pathExistsTrustedSync(rootPath)) return rootPath;
    } else {
      logger.warn(
        `Unsafe root path detected for ${fileLabel} file: ${sanitizedFilename}`
      );
    }

    for (const collection of collections) {
      const collectionName = collection.name || collection.title;
      if (!collectionName) {
        continue;
      }

      const sanitizedName = sanitizePathSegment(collectionName);
      if (!sanitizedName) {
        continue;
      }

      const collectionPath = tryBuildStoragePath(
        baseDir,
        sanitizedName,
        sanitizedFilename
      );
      if (collectionPath && pathExistsTrustedSync(collectionPath)) {
        return collectionPath;
      }
    }
  } catch (error) {
    logger.error(
      `Error finding ${fileLabel} file`,
      error instanceof Error ? error : new Error(String(error))
    );
  }
  return null;
}

export function findVideoFile(
  filename: string,
  collections: Collection[] = []
): string | null {
  return findFileInStorage(VIDEOS_DIR, "video", filename, collections);
}

export function findVideoFilesByFilename(filename: string): string[] {
  return findFilesByFilenameInStorage(VIDEOS_DIR, "video", filename);
}

export function findImageFile(
  filename: string,
  collections: Collection[] = []
): string | null {
  return findFileInStorage(IMAGES_DIR, "image", filename, collections);
}

function findFilesByFilenameInStorage(
  baseDir: string,
  fileLabel: "video" | "image",
  filename: string
): string[] {
  try {
    const sanitizedFilename = sanitizePathSegment(filename);
    if (!sanitizedFilename) {
      logger.warn(`Invalid filename provided: ${filename}`);
      return [];
    }

    const safeBaseDir = validateSafePath(baseDir);
    if (!fs.pathExistsSync(safeBaseDir)) {
      return [];
    }

    const matches: string[] = [];
    const pendingDirs = [safeBaseDir];

    while (pendingDirs.length > 0) {
      const currentDir = pendingDirs.pop();
      if (!currentDir) {
        continue;
      }

      for (const entry of readDirectoryEntries(currentDir)) {
        const childPath = buildStoragePath(currentDir, entry);
        if (!fs.pathExistsSync(childPath)) {
          continue;
        }

        const stats = lstatSafeSync(childPath, ALLOWED_STORAGE_DIRS);
        if (stats.isSymbolicLink()) {
          continue;
        }

        if (stats.isDirectory()) {
          pendingDirs.push(childPath);
          continue;
        }

        if (entry === sanitizedFilename) {
          matches.push(childPath);
        }
      }
    }

    return matches;
  } catch (error) {
    logger.error(
      `Error finding ${fileLabel} files`,
      error instanceof Error ? error : new Error(String(error))
    );
    return [];
  }
}

export function moveFile(sourcePath: string, destPath: string): void {
  try {
    // Validate strict path security
    validateSafePath(sourcePath);
    validateSafePath(destPath);

    if (pathExistsTrustedSync(sourcePath)) {
      ensureDirSafeSync(path.dirname(destPath), ALLOWED_STORAGE_DIRS);
      moveSafeSync(
        sourcePath,
        ALLOWED_STORAGE_DIRS,
        destPath,
        ALLOWED_STORAGE_DIRS
      );
      logger.info(`Moved file from ${sourcePath} to ${destPath}`);
    }
  } catch (error) {
    logger.error(
      `Error moving file from ${sourcePath} to ${destPath}`,
      error instanceof Error ? error : new Error(String(error))
    );
    // Re-throw file operation errors as they're critical
    throw error;
  }
}
