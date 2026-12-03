import crypto from "crypto";
import { eq } from "drizzle-orm";
import { Request } from "express";
import path from "path";
import sanitizeFilename from "sanitize-filename";
import { IMAGES_DIR, VIDEOS_DIR } from "../../config/paths";
import { db } from "../../db";
import { videos } from "../../db/schema";
import { ValidationError } from "../../errors/DownloadErrors";
import * as storageService from "../../services/storageService";
import {
  deleteSmallThumbnailMirrorSync,
  regenerateSmallThumbnailForThumbnailPath,
  resolveManagedThumbnailTarget,
} from "../../services/thumbnailMirrorService";
import {
  getUploadVideoId,
  UploadedVideoFile,
} from "../../utils/videoUpload";
import {
  pathExistsSafeSync,
  resolveSafePath,
  unlinkSafeSync,
} from "../../utils/security";
import { logger } from "../../utils/logger";
import {
  execFileSafe,
  getVideoDimensions,
  getVideoDuration,
  uploadedFileHasVideoStream,
} from "./mediaProbe";
import { parsePublishDate } from "./publishDate";
import { placeUploadUnderOriginalName } from "./uploadNaming";

// Helper validate paths functions
export const validateVideoPath = (inputPath: string): string => {
  try {
    return resolveSafePath(inputPath, VIDEOS_DIR);
  } catch {
    throw new ValidationError("Invalid video path", "path");
  }
};

export const getStoredUploadFilename = (
  file: Pick<UploadedVideoFile, "filename">
): string | undefined => {
  if (typeof file.filename !== "string" || file.filename.length === 0) {
    return undefined;
  }

  const safeFilename = sanitizeFilename(file.filename);
  if (!safeFilename || safeFilename !== file.filename) {
    return undefined;
  }

  return safeFilename;
};

const cleanupUploadedVideo = (storedVideoFilename: string | undefined): void => {
  if (!storedVideoFilename) {
    return;
  }

  try {
    const storedVideoPath = validateVideoPath(
      `${VIDEOS_DIR}/${storedVideoFilename}`
    );
    if (pathExistsSafeSync(storedVideoPath, VIDEOS_DIR)) {
      unlinkSafeSync(storedVideoPath, VIDEOS_DIR);
    }
  } catch (error) {
    logger.error("Failed to clean up uploaded video:", error);
  }
};

const cleanupGeneratedThumbnail = (thumbnailPath: string | undefined): void => {
  if (!thumbnailPath) {
    return;
  }

  try {
    if (pathExistsSafeSync(thumbnailPath, [IMAGES_DIR, VIDEOS_DIR])) {
      unlinkSafeSync(thumbnailPath, [IMAGES_DIR, VIDEOS_DIR]);
    }
    deleteSmallThumbnailMirrorSync(thumbnailPath);
  } catch (error) {
    logger.error("Failed to clean up generated thumbnail:", error);
  }
};

export type UploadStatus = "uploaded" | "duplicate" | "failed";

export interface UploadResultItem {
  originalName: string;
  status: UploadStatus;
  message: string;
  video?: storageService.Video;
}

export interface UploadSummary {
  total: number;
  uploaded: number;
  duplicates: number;
  failed: number;
}

export const getUploadSummary = (results: UploadResultItem[]): UploadSummary =>
  results.reduce(
    (summary, result) => {
      summary.total += 1;
      if (result.status === "uploaded") {
        summary.uploaded += 1;
      } else if (result.status === "duplicate") {
        summary.duplicates += 1;
      } else {
        summary.failed += 1;
      }
      return summary;
    },
    { total: 0, uploaded: 0, duplicates: 0, failed: 0 }
  );

export const getDefaultUploadTitle = (originalName: string): string =>
  path.basename(originalName).replace(/\.[^/.]+$/, "");

export const readStringField = (
  value: unknown,
  fallback: string = ""
): string => {
  if (typeof value === "string") {
    return value.trim() || fallback;
  }
  if (Array.isArray(value)) {
    const firstString = value.find(
      (entry): entry is string =>
        typeof entry === "string" && entry.trim().length > 0
    );
    return firstString?.trim() || fallback;
  }
  return fallback;
};

// Multer has already written these files; rejected metadata must not orphan them.
const discardStagedUploads = (files: UploadedVideoFile[]): void => {
  for (const file of files) cleanupUploadedVideo(getStoredUploadFilename(file));
};

/** Existing picker selections preserve the database key; new names retain legacy trimming. */
export const readUploadAuthor = (
  body: { author?: unknown; authorKey?: unknown } | undefined,
  files: UploadedVideoFile[]
): string => {
  if (body?.authorKey === undefined) return readStringField(body?.author, "Admin");

  try {
    const key = body.authorKey;
    if (typeof key !== "string" || !key || !db.select({ id: videos.id })
      .from(videos).where(eq(videos.author, key)).limit(1).get()) {
      throw new ValidationError("Selected author no longer exists. Select an author again.", "authorKey");
    }
    return key;
  } catch (error) {
    discardStagedUploads(files);
    throw error;
  }
};

/** Optional publish date for every file in the request; absent means the upload day. */
export const readUploadDate = (
  body: { date?: unknown } | undefined,
  files: UploadedVideoFile[]
): string | undefined => {
  if (body?.date === undefined) return undefined;
  try {
    return parsePublishDate(body.date);
  } catch (error) {
    discardStagedUploads(files);
    throw error;
  }
};

export const buildUploadResponseMessage = (summary: UploadSummary): string => {
  if (summary.failed === 0 && summary.duplicates === 0) {
    return `Uploaded ${summary.uploaded} video${summary.uploaded === 1 ? "" : "s"} successfully.`;
  }

  return `Upload finished. Uploaded: ${summary.uploaded}, duplicates skipped: ${summary.duplicates}, failed: ${summary.failed}.`;
};

export const buildUploadFailureResult = (
  file: Pick<UploadedVideoFile, "originalname">,
  message: string
): UploadResultItem => ({
  originalName: path.basename(file.originalname),
  status: "failed",
  message,
});

const buildUploadDuplicateResult = (
  file: Pick<UploadedVideoFile, "originalname">,
  video: storageService.Video
): UploadResultItem => ({
  originalName: path.basename(file.originalname),
  status: "duplicate",
  message: "Video already exists. Skipped duplicate upload",
  video,
});

const buildUploadSuccessResult = (
  file: Pick<UploadedVideoFile, "originalname">,
  video: storageService.Video,
  status: Exclude<UploadStatus, "failed"> = "uploaded"
): UploadResultItem => ({
  originalName: path.basename(file.originalname),
  status,
  message:
    status === "uploaded"
      ? "Video uploaded successfully"
      : "Video already exists. Skipped duplicate upload",
  video,
});

export const getUploadedFilesFromRequest = (
  req: Request
): UploadedVideoFile[] => {
  if (Array.isArray(req.files)) {
    return req.files as UploadedVideoFile[];
  }

  if (req.file) {
    return [req.file as UploadedVideoFile];
  }

  const filesByField = req.files as
    | Record<string, Express.Multer.File[]>
    | undefined;
  if (!filesByField) {
    return [];
  }

  return Object.values(filesByField).flat() as UploadedVideoFile[];
};

export const getUploadVideoPayload = async (
  file: UploadedVideoFile,
  title: string,
  author: string,
  date?: string
): Promise<UploadResultItem> => {
  const storedVideoFilename = getStoredUploadFilename(file);

  if (file.validationError) {
    cleanupUploadedVideo(storedVideoFilename);
    return buildUploadFailureResult(file, file.validationError);
  }

  if (!storedVideoFilename) {
    return buildUploadFailureResult(file, "No video file uploaded");
  }

  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal
  const rawVideoPath = path.join(VIDEOS_DIR, storedVideoFilename);
  const validatedVideoPath = validateVideoPath(rawVideoPath);
  const contentHash = file.contentHash;
  const videoId =
    typeof contentHash === "string" && contentHash.length > 0
      ? getUploadVideoId(contentHash)
      : crypto.randomUUID();
  const existingVideo = storageService.getVideoById(videoId);

  if (existingVideo) {
    cleanupUploadedVideo(storedVideoFilename);
    return buildUploadDuplicateResult(file, existingVideo);
  }

  // Checked before naming so an invalid file is never moved to its final name.
  const hasVideoStream = await uploadedFileHasVideoStream(validatedVideoPath);
  if (!hasVideoStream) {
    cleanupUploadedVideo(storedVideoFilename);
    return buildUploadFailureResult(
      file,
      "Uploaded file is not a valid supported video"
    );
  }

  const settings = storageService.getSettings();
  const placement =
    settings.uploadFilenameMode === "original"
      ? placeUploadUnderOriginalName({
          storedFilename: storedVideoFilename,
          originalname: file.originalname,
          videoId,
          moveThumbnailsToVideoFolder:
            settings.moveThumbnailsToVideoFolder || false,
          moveSubtitlesToVideoFolder:
            settings.moveSubtitlesToVideoFolder || false,
        })
      : null;

  try {
    return await saveUploadedVideo({
      file,
      title,
      author,
      date,
      videoId,
      videoFilename: placement?.videoFilename ?? storedVideoFilename,
      requestedThumbnailFilename:
        placement?.thumbnailFilename ??
        `${path.parse(storedVideoFilename).name}.jpg`,
      moveThumbnailsToVideoFolder: settings.moveThumbnailsToVideoFolder || false,
    });
  } finally {
    placement?.release();
  }
};

interface SaveUploadedVideoInput {
  file: UploadedVideoFile;
  title: string;
  author: string;
  date?: string;
  videoId: string;
  videoFilename: string;
  requestedThumbnailFilename: string;
  moveThumbnailsToVideoFolder: boolean;
}

const saveUploadedVideo = async ({
  file,
  title,
  author,
  date,
  videoId,
  videoFilename,
  requestedThumbnailFilename,
  moveThumbnailsToVideoFolder,
}: SaveUploadedVideoInput): Promise<UploadResultItem> => {
  let validatedThumbnailPath: string | undefined;
  try {
    // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal
    const validatedVideoPath = validateVideoPath(path.join(VIDEOS_DIR, videoFilename));
    const thumbnailTarget = resolveManagedThumbnailTarget(
      {
        videoPath: `/videos/${videoFilename}`,
      },
      requestedThumbnailFilename,
      moveThumbnailsToVideoFolder
    );
    const thumbnailFilename = path.basename(thumbnailTarget.relativePath);
    validatedThumbnailPath = thumbnailTarget.absolutePath;
    const thumbnailWebPath = thumbnailTarget.webPath;

    try {
      await execFileSafe("ffmpeg", [
        "-i",
        validatedVideoPath,
        "-ss",
        "00:00:00",
        "-vframes",
        "1",
        validatedThumbnailPath,
      ]);
    } catch (error) {
      logger.error("Error generating thumbnail:", error);
    }

    const thumbnailExists = pathExistsSafeSync(validatedThumbnailPath, [
      IMAGES_DIR,
      VIDEOS_DIR,
    ]);
    if (thumbnailExists) {
      await regenerateSmallThumbnailForThumbnailPath(thumbnailWebPath);
    }

    const duration = await getVideoDuration(validatedVideoPath);
    const dimensions = await getVideoDimensions(validatedVideoPath);

    const fileSize =
      typeof file.size === "number" && Number.isFinite(file.size)
        ? file.size.toString()
        : undefined;

    const newVideo = {
      id: videoId,
      title: title || getDefaultUploadTitle(file.originalname),
      author: author || "Admin",
      source: "local",
      sourceUrl: "",
      videoFilename,
      thumbnailFilename: thumbnailExists ? thumbnailFilename : undefined,
      videoPath: `/videos/${videoFilename}`,
      thumbnailPath: thumbnailExists ? thumbnailWebPath : undefined,
      thumbnailUrl: thumbnailExists ? thumbnailWebPath : undefined,
      duration: duration ? duration.toString() : undefined,
      width: dimensions?.width,
      height: dimensions?.height,
      fileSize,
      createdAt: new Date().toISOString(),
      date: date ?? new Date().toISOString().split("T")[0].replace(/-/g, ""),
      addedAt: new Date().toISOString(),
    };

    const inserted = storageService.saveVideoIfAbsent(newVideo);
    if (!inserted) {
      cleanupUploadedVideo(videoFilename);
      cleanupGeneratedThumbnail(validatedThumbnailPath);
      const concurrentVideo = storageService.getVideoById(videoId);
      if (concurrentVideo) {
        return buildUploadDuplicateResult(file, concurrentVideo);
      }

      throw new Error(
        `Concurrent upload conflict for ${videoId}: existing record could not be loaded`
      );
    }

    return buildUploadSuccessResult(file, newVideo);
  } catch (error) {
    cleanupUploadedVideo(videoFilename);
    cleanupGeneratedThumbnail(validatedThumbnailPath);
    throw error;
  }
};
