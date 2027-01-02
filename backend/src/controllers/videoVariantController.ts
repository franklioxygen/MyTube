import type { Request, Response } from "express";
import path from "path";
import { isOwnerSession } from "../middleware/requireAdmin";
import { getVideoById } from "../services/storageService/videos";
import type { Video } from "../services/storageService/types";
import { listPlayableSources, sourceDirectory, type VideoSourceRow } from "../services/videoSources";
import { variantDirectory } from "../services/videoVariants/files";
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

type PlayableFile =
  | { kind: "generated"; row: VideoVariantRow }
  | { kind: "uploaded"; row: VideoSourceRow };

/**
 * What the player can switch to, highest first: copies made from the original,
 * then files an admin added. At the same height the copy comes first, since
 * it is known to be H.264.
 */
function listPlayableFiles(video: Video): PlayableFile[] {
  return [
    ...listPlayableVariants(video).map((row) => ({ kind: "generated" as const, row })),
    ...listPlayableSources(video.id).map((row) => ({ kind: "uploaded" as const, row })),
  ].sort((a, b) => b.row.height - a.row.height);
}

function describeFile(videoId: string, { kind, row }: PlayableFile) {
  return {
    id: row.id,
    kind,
    height: row.height,
    width: row.width,
    fileSize: row.fileSize,
    container: row.container,
    videoCodec: row.videoCodec,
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
    variants: listPlayableFiles(video).map((file) => describeFile(video.id, file)),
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
 * Streams one variant or added source. Visibility is checked against the parent video on
 * every request, so hiding a video hides them at once; Range requests
 * are handled by sendFile.
 */
export async function stream(req: Request, res: Response): Promise<void> {
  const video = getVideoById(String(req.params.videoId), getVisibilityScopedRole(req));
  const variantId = String(req.params.variantId);
  const file = video ? listPlayableFiles(video).find(({ row }) => row.id === variantId) : undefined;
  if (!video || !file) {
    res.status(404).json({ error: "variantNotFound" });
    return;
  }
  setMountVideoHeaders(res, file.row.fileName);
  res.setHeader("Cache-Control", "private");
  const root = file.kind === "uploaded" ? sourceDirectory(video.id) : variantDirectory(video.id);
  res.sendFile(file.row.fileName, { root });
}
