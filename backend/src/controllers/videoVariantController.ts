import type { Request, Response } from "express";
import path from "path";
import { isOwnerSession } from "../middleware/requireAdmin";
import { getVideoById } from "../services/storageService/videos";
import type { Video } from "../services/storageService/types";
import { variantDirectory, variantFilePath } from "../services/videoVariants/files";
import {
  VariantRequestError,
  cancelVariantJob,
  generatableHeights,
  getVariantCapability,
  getVariantJobs,
  requestVariant,
} from "../services/videoVariants/variantJobService";
import { deleteVariant } from "../services/videoVariants/variantService";
import {
  estimateVariantBytes,
  listPlayableVariants,
  parseDurationSeconds,
  parsePositiveInteger,
  type VideoVariantRow,
} from "../services/videoVariants/variantStore";
import { setMountVideoHeaders } from "./video/mountVideo";
import { getVisibilityScopedRole } from "./video/visibility";

function visibleVideo(req: Request, res: Response, idParam = "id"): Video | undefined {
  res.set("Cache-Control", "private, no-store");
  const video = getVideoById(String(req.params[idParam]), getVisibilityScopedRole(req));
  if (!video) res.status(404).json({ error: "videoNotFound" });
  return video;
}

function variantUrl(videoId: string, variantId: string): string {
  return `/api/video-variants/${encodeURIComponent(videoId)}/${encodeURIComponent(variantId)}`;
}

function describeVariant(videoId: string, row: VideoVariantRow) {
  return {
    id: row.id,
    height: row.height,
    width: row.width,
    fileSize: row.fileSize,
    container: row.container,
    url: variantUrl(videoId, row.id),
  };
}

function originalContainer(video: Video): string | null {
  const name = typeof video.videoPath === "string" ? video.videoPath : video.videoFilename ?? "";
  const extension = path.extname(name.split(/[?#]/, 1)[0] ?? "").slice(1).toLowerCase();
  return extension || null;
}

async function describeVariants(req: Request, video: Video) {
  const response = {
    original: {
      height: parsePositiveInteger(video.height),
      width: parsePositiveInteger(video.width),
      fileSize: parsePositiveInteger(video.fileSize),
      container: originalContainer(video),
    },
    variants: listPlayableVariants(video).map((row) => describeVariant(video.id, row)),
  };
  if (!isOwnerSession(req)) return response;

  const durationSeconds = parseDurationSeconds(video.duration);
  return {
    ...response,
    generatable: generatableHeights(video).map((height) => ({
      height,
      estimatedBytes: estimateVariantBytes(height, durationSeconds),
    })),
    jobs: getVariantJobs(video.id),
    capabilities: await getVariantCapability(video),
  };
}

function sendRequestError(res: Response, error: unknown): void {
  if (error instanceof VariantRequestError) {
    res.status(error.status).json({ error: error.code, ...error.details });
    return;
  }
  throw error;
}

export async function list(req: Request, res: Response): Promise<void> {
  const video = visibleVideo(req, res);
  if (video) res.json(await describeVariants(req, video));
}

export async function create(req: Request, res: Response): Promise<void> {
  const video = visibleVideo(req, res);
  if (!video) return;
  const height = Number((req.body as { height?: unknown } | undefined)?.height);
  if (!Number.isInteger(height)) {
    res.status(400).json({ error: "invalidHeight" });
    return;
  }
  try {
    const job = await requestVariant(video, height);
    res.status(202).json({ job });
  } catch (error) {
    sendRequestError(res, error);
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  const video = visibleVideo(req, res);
  if (!video) return;
  if (!deleteVariant(video.id, String(req.params.variantId))) {
    res.status(404).json({ error: "variantNotFound" });
    return;
  }
  res.json(await describeVariants(req, video));
}

export async function cancel(req: Request, res: Response): Promise<void> {
  const video = visibleVideo(req, res);
  if (!video) return;
  cancelVariantJob(video.id, Number(req.params.height));
  res.json(await describeVariants(req, video));
}

/**
 * Streams one variant. Visibility is checked against the parent video on
 * every request, so hiding a video hides its variants at once; Range requests
 * are handled by sendFile.
 */
export async function stream(req: Request, res: Response): Promise<void> {
  const video = getVideoById(String(req.params.videoId), getVisibilityScopedRole(req));
  const variantId = String(req.params.variantId);
  const row = video ? listPlayableVariants(video).find((variant) => variant.id === variantId) : undefined;
  if (!video || !row) {
    res.status(404).json({ error: "variantNotFound" });
    return;
  }
  setMountVideoHeaders(res, variantFilePath(video.id, row.fileName));
  res.setHeader("Cache-Control", "private");
  res.sendFile(row.fileName, { root: variantDirectory(video.id) });
}
