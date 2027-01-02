import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { getVideoById } from "../services/storageService/videos";
import type { Video } from "../services/storageService/types";
import {
  VideoSourceError,
  addVideoSource,
  getVideoSources,
  incomingSourcesDirectory,
  isSourceFileIntact,
  removeVideoSource,
  type VideoSourceRow,
} from "../services/videoSources";
import { parseDurationSeconds } from "../services/videoVariants/variantStore";
import { createVideoUploadStorage, type UploadedVideoFile } from "../utils/videoUpload";
import { MAX_VIDEO_UPLOAD_FILE_SIZE, UPLOAD_FILENAME_CHARSET } from "./video/uploadMiddleware";

/** Differences up to this are ordinary muxing and metadata rounding, not another cut. */
const DURATION_TOLERANCE_SECONDS = 5;
const DURATION_TOLERANCE_RATIO = 0.01;

export const receiveSource = multer({
  storage: createVideoUploadStorage(incomingSourcesDirectory()),
  defParamCharset: UPLOAD_FILENAME_CHARSET,
  limits: { fileSize: MAX_VIDEO_UPLOAD_FILE_SIZE, files: 1, fields: 0 },
}).single("source");

function loadVideo(req: Request, res: Response): Video | undefined {
  res.set("Cache-Control", "private, no-store");
  const video = getVideoById(String(req.params.id));
  if (!video) res.status(404).json({ error: "videoNotFound" });
  return video;
}

function differsFromOriginal(row: VideoSourceRow, video: Video): boolean {
  const original = parseDurationSeconds(video.duration);
  if (original === null || row.durationSeconds === null) return false;
  const tolerance = Math.max(DURATION_TOLERANCE_SECONDS, original * DURATION_TOLERANCE_RATIO);
  return Math.abs(row.durationSeconds - original) > tolerance;
}

function describeSources(video: Video) {
  return {
    sources: getVideoSources(video.id).map((row) => ({
      id: row.id,
      originalName: row.originalName,
      height: row.height,
      width: row.width,
      videoCodec: row.videoCodec,
      container: row.container,
      fileSize: row.fileSize,
      durationSeconds: row.durationSeconds,
      // Compared on every read: a redownload can change the original.
      durationDiffers: differsFromOriginal(row, video),
      available: isSourceFileIntact(row),
    })),
  };
}

export async function list(req: Request, res: Response): Promise<void> {
  const video = loadVideo(req, res);
  if (video) res.json(describeSources(video));
}

/** Runs before the upload is read, so a file nobody can use is not received first. */
export function checkTarget(req: Request, res: Response, next: NextFunction): void {
  const video = loadVideo(req, res);
  if (!video) return;
  if (video.mediaType === "audio") {
    res.status(400).json({ error: "audio" });
    return;
  }
  next();
}

export async function add(req: Request, res: Response): Promise<void> {
  const videoId = String(req.params.id);
  try {
    if (!req.file) throw new VideoSourceError("invalidVideo", 400);
    await addVideoSource(videoId, req.file as UploadedVideoFile);
  } catch (error) {
    if (!(error instanceof VideoSourceError)) throw error;
    res.status(error.status).json({ error: error.code });
    return;
  }
  const video = loadVideo(req, res);
  if (video) res.status(201).json(describeSources(video));
}

export async function remove(req: Request, res: Response): Promise<void> {
  const video = loadVideo(req, res);
  if (!video) return;
  if (!removeVideoSource(video.id, String(req.params.sourceId))) {
    res.status(404).json({ error: "sourceNotFound" });
    return;
  }
  res.json(describeSources(video));
}
