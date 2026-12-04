import { randomUUID } from "node:crypto";
import fs from "fs-extra";
import { UPLOADS_DIR, VARIANTS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import { renameSafeSync, statTrusted, statTrustedSync } from "../../utils/security";
import { resolveManagedWebPath } from "../filenameTemplate/pathHelpers";
import { isRenameLockActive } from "../filenameTemplate/renameLockService";
import type { Video } from "../storageService/types";
import { updateVideo } from "../storageService/videoMutations";
import { getVideoById } from "../storageService/videoQueries";
import {
  ensureVariantDirectory,
  finishedVariantFileName,
  incompleteVariantFileName,
  removeVariantFile,
  variantDirectoryName,
  variantFilePath,
} from "./files";
import {
  TranscodeCancelledError,
  canCopyAudio,
  isTranscoderAvailable,
  probeMedia,
  runTranscode,
  type MediaProbe,
  type TranscodeHandle,
} from "./transcode";
import {
  VARIANT_LADDER,
  listPlayableVariants,
  parseDurationSeconds,
  parsePositiveInteger,
  saveVariantRow,
  sourceFingerprint,
} from "./variantStore";

/** Free space a transcode needs beyond the source's own size, which bounds the output. */
export const TRANSCODE_SPACE_MARGIN_BYTES = 1024 ** 3;
const RENAME_LOCK_POLL_MS = 5_000;
const OUTPUT_DURATION_TOLERANCE_SECONDS = 2;

export type VariantJobStatus = "queued" | "running" | "failed";

export interface VariantJobView {
  height: number;
  status: VariantJobStatus;
  progress: number;
  error: string | null;
}

interface VariantJob extends VariantJobView {
  id: string;
  videoId: string;
  cancelled: boolean;
  handle: TranscodeHandle | null;
}

export type VariantUnavailableReason =
  | "audio"
  | "cloud"
  | "mount"
  | "notLocal"
  | "sourceMissing"
  | "resolutionUnknown"
  | "ffmpegUnavailable";

export interface VariantCapability {
  canTranscode: boolean;
  reason: VariantUnavailableReason | null;
  busy: "renaming" | null;
  freeBytes: number | null;
  requiredBytes: number | null;
}

export class VariantRequestError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    readonly details: Record<string, unknown> = {}
  ) {
    super(code);
    this.name = "VariantRequestError";
  }
}

const jobs = new Map<string, VariantJob>();
const queue: VariantJob[] = [];
let running: VariantJob | null = null;
let idle: Promise<void> = Promise.resolve();
let markIdle: (() => void) | null = null;

const jobKey = (videoId: string, height: number) => `${videoId}:${height}`;

function toView(job: VariantJob): VariantJobView {
  return { height: job.height, status: job.status, progress: job.progress, error: job.error };
}

export function getVariantJobs(videoId: string): VariantJobView[] {
  return [...jobs.values()]
    .filter((job) => job.videoId === videoId)
    .sort((a, b) => b.height - a.height)
    .map(toView);
}

/** Only `/videos/…` originals for now: mount and cloud files are not ours to read. */
function resolveLocalSource(video: Video): string | null {
  const videoPath = typeof video.videoPath === "string" ? video.videoPath : "";
  const resolved = resolveManagedWebPath(videoPath);
  return resolved?.prefix === "/videos" ? resolved.absolutePath : null;
}

function unavailableReason(video: Video): VariantUnavailableReason | null {
  if (video.mediaType === "audio") return "audio";
  const videoPath = typeof video.videoPath === "string" ? video.videoPath : "";
  if (videoPath.startsWith("cloud:")) return "cloud";
  if (videoPath.startsWith("mount:")) return "mount";
  if (!resolveLocalSource(video)) return "notLocal";
  if (parsePositiveInteger(video.height) === null) return "resolutionUnknown";
  return null;
}

async function freeBytes(): Promise<number | null> {
  for (const directory of [VARIANTS_DIR, UPLOADS_DIR]) {
    try {
      const stats = await fs.promises.statfs(directory);
      return Number(stats.bavail) * Number(stats.bsize);
    } catch {
      // try the parent; the variants folder only exists after a first transcode
    }
  }
  return null;
}

async function sourceStats(video: Video): Promise<{ path: string; size: number; mtimeMs: number } | null> {
  const sourcePath = resolveLocalSource(video);
  if (!sourcePath) return null;
  try {
    const stats = await statTrusted(sourcePath);
    return stats.isFile() ? { path: sourcePath, size: stats.size, mtimeMs: stats.mtimeMs } : null;
  } catch {
    return null;
  }
}

export async function getVariantCapability(video: Video): Promise<VariantCapability> {
  const busy = isRenameLockActive() ? "renaming" : null;
  let reason = unavailableReason(video);
  let requiredBytes: number | null = null;
  if (!reason) {
    const source = await sourceStats(video);
    if (!source) reason = "sourceMissing";
    else requiredBytes = source.size + TRANSCODE_SPACE_MARGIN_BYTES;
  }
  if (!reason && !(await isTranscoderAvailable())) reason = "ffmpegUnavailable";
  return {
    canTranscode: reason === null,
    reason,
    busy,
    freeBytes: reason === null ? await freeBytes() : null,
    requiredBytes,
  };
}

/** Ladder heights below the original that have no playable variant yet. */
export function generatableHeights(video: Video): number[] {
  const originalHeight = parsePositiveInteger(video.height);
  if (originalHeight === null) return [];
  const existing = new Set(listPlayableVariants(video).map((variant) => variant.height));
  return VARIANT_LADDER.filter((height) => height < originalHeight && !existing.has(height));
}

/**
 * Queues a transcode of `video` to `height`, or returns the job already queued
 * or running for it. Throws VariantRequestError with a code the UI can show.
 */
export async function requestVariant(video: Video, height: number): Promise<VariantJobView> {
  const reason = unavailableReason(video);
  if (reason) throw new VariantRequestError(reason, 400);
  if (!VARIANT_LADDER.includes(height)) throw new VariantRequestError("invalidHeight", 400);
  if (!generatableHeights(video).includes(height)) {
    throw new VariantRequestError(
      listPlayableVariants(video).some((variant) => variant.height === height) ? "variantExists" : "invalidHeight",
      409
    );
  }

  const key = jobKey(video.id, height);
  const existing = jobs.get(key);
  if (existing && existing.status !== "failed") return toView(existing);

  if (isRenameLockActive()) throw new VariantRequestError("renaming", 409);
  const capability = await getVariantCapability(video);
  // A request for the same height may have queued it while this one waited.
  const queuedMeanwhile = jobs.get(key);
  if (queuedMeanwhile && queuedMeanwhile.status !== "failed") return toView(queuedMeanwhile);
  if (capability.reason) {
    throw new VariantRequestError(capability.reason, capability.reason === "ffmpegUnavailable" ? 503 : 409);
  }
  if (
    capability.freeBytes !== null &&
    capability.requiredBytes !== null &&
    capability.freeBytes < capability.requiredBytes
  ) {
    throw new VariantRequestError("insufficientSpace", 507, {
      freeBytes: capability.freeBytes,
      requiredBytes: capability.requiredBytes,
    });
  }

  const job: VariantJob = {
    id: randomUUID(),
    videoId: video.id,
    height,
    status: "queued",
    progress: 0,
    error: null,
    cancelled: false,
    handle: null,
  };
  jobs.set(key, job);
  queue.push(job);
  void pump();
  return toView(job);
}

/** Drops the job from the map unless a newer job for that height has replaced it. */
function forgetJob(job: VariantJob): void {
  const key = jobKey(job.videoId, job.height);
  if (jobs.get(key) === job) jobs.delete(key);
}

function cancelJob(job: VariantJob): void {
  job.cancelled = true;
  forgetJob(job);
  const queued = queue.indexOf(job);
  if (queued !== -1) queue.splice(queued, 1);
  job.handle?.cancel();
}

/** Cancels a queued or running job, or clears a failed one. */
export function cancelVariantJob(videoId: string, height: number): boolean {
  const job = jobs.get(jobKey(videoId, height));
  if (!job) return false;
  cancelJob(job);
  return true;
}

export function cancelVariantJobsForVideo(videoId: string): void {
  for (const job of [...jobs.values()]) {
    if (job.videoId === videoId) cancelJob(job);
  }
  // A running job that was already cleared from the map still holds ffmpeg.
  if (running?.videoId === videoId) cancelJob(running);
}

export function cancelAllVariantJobs(): void {
  for (const job of [...jobs.values()]) cancelJob(job);
  if (running) cancelJob(running);
}

/** Whether reconciliation must leave this file alone: a running job is still writing it. */
export function isActiveVariantJobFile(directoryName: string, fileName: string): boolean {
  return (
    running !== null &&
    !running.cancelled &&
    variantDirectoryName(running.videoId) === directoryName &&
    fileName === incompleteVariantFileName(running.height, running.id)
  );
}

/** Resolves once no job is queued or running. For tests and shutdown. */
export function waitForVariantJobsIdle(): Promise<void> {
  return idle;
}

async function pump(): Promise<void> {
  if (running) return;
  const next = queue.shift();
  if (!next) {
    markIdle?.();
    markIdle = null;
    return;
  }
  if (!markIdle) idle = new Promise((resolve) => (markIdle = resolve));
  running = next;
  try {
    await runJob(next);
  } finally {
    running = null;
    void pump();
  }
}

async function waitForRenameLock(job: VariantJob): Promise<void> {
  while (!job.cancelled && isRenameLockActive()) {
    await new Promise((resolve) => setTimeout(resolve, RENAME_LOCK_POLL_MS));
  }
}

async function probeOptional(filePath: string): Promise<MediaProbe | null> {
  try {
    return await probeMedia(filePath);
  } catch {
    return null;
  }
}

async function runJob(job: VariantJob): Promise<void> {
  // Queued behind a rename: wait for it rather than read a file being moved.
  await waitForRenameLock(job);
  if (job.cancelled) return;
  job.status = "running";
  const incompleteName = incompleteVariantFileName(job.height, job.id);

  try {
    const loaded = getVideoById(job.videoId);
    if (!loaded) throw new Error("The video no longer exists");
    const source = await sourceStats(loaded);
    if (!source) throw new Error("The original file is not available");

    // The fingerprint is made of the row's size, duration and dimensions, so
    // each must already be final: a stale size would make every variant look
    // out of date, and a missing duration or width would be filled in by the
    // startup backfills later, orphaning this variant. Settle them first.
    // The probe also says whether the audio can be copied, but only a missing
    // duration or width makes it required.
    const storedDuration = parseDurationSeconds(loaded.duration);
    const probed =
      storedDuration === null || parsePositiveInteger(loaded.width) === null
        ? await probeMedia(source.path)
        : await probeOptional(source.path);
    const updates: Partial<Video> = {};
    if (parsePositiveInteger(loaded.fileSize) !== source.size) updates.fileSize = String(source.size);
    // Rounded like the duration backfill stores it.
    if (storedDuration === null && probed?.durationSeconds) {
      updates.duration = String(Math.round(probed.durationSeconds));
    }
    if (parsePositiveInteger(loaded.width) === null && probed?.width) updates.width = probed.width;
    const video = Object.keys(updates).length > 0 ? updateVideo(loaded.id, updates) ?? loaded : loaded;

    const fingerprint = sourceFingerprint(video);
    const originalHeight = parsePositiveInteger(video.height);
    if (originalHeight === null || job.height >= originalHeight) {
      throw new Error("The original is no taller than this quality");
    }
    const durationSeconds = storedDuration ?? probed?.durationSeconds ?? null;
    // The output is checked against the file itself when it could be probed:
    // a stored duration from the site's metadata can be off by seconds.
    const expectedDuration = probed?.durationSeconds ?? durationSeconds;

    // Checked again now, not only when queued: jobs ahead of this one may
    // have used the space since.
    const free = await freeBytes();
    if (free !== null && free < source.size + TRANSCODE_SPACE_MARGIN_BYTES) {
      throw new Error("Not enough free disk space");
    }

    ensureVariantDirectory(job.videoId);
    const outputPath = variantFilePath(job.videoId, incompleteName);
    if (job.cancelled) return;
    job.handle = runTranscode({
      inputPath: source.path,
      outputPath,
      height: job.height,
      durationSeconds,
      copyAudio: canCopyAudio(probed?.audio ?? null, job.height),
      onProgress: (percent) => {
        job.progress = percent;
      },
    });
    await job.handle.done;
    if (job.cancelled) throw new TranscodeCancelledError();

    const output = await probeMedia(outputPath);
    if (output.height !== job.height || output.width === null) {
      throw new Error(`The output is ${output.height ?? "unknown"}p, expected ${job.height}p`);
    }
    if (
      expectedDuration !== null &&
      (output.durationSeconds === null ||
        Math.abs(output.durationSeconds - expectedDuration) > OUTPUT_DURATION_TOLERANCE_SECONDS)
    ) {
      throw new Error("The output's duration does not match the original");
    }

    // The original may have been replaced, healed to another file or uploaded
    // to the cloud while this ran; a variant of the old content is worthless.
    const current = getVideoById(job.videoId);
    const currentSource = current ? await sourceStats(current) : null;
    if (job.cancelled) throw new TranscodeCancelledError();
    if (
      !current ||
      !currentSource ||
      sourceFingerprint(current) !== fingerprint ||
      currentSource.size !== source.size ||
      currentSource.mtimeMs !== source.mtimeMs
    ) {
      throw new Error("The original file changed while this was being generated");
    }

    const fileName = finishedVariantFileName(job.height);
    // File first, then row, with no await in between: a cancel or cleanup
    // cannot slip in and be followed by a row for a variant it removed.
    renameSafeSync(outputPath, VARIANTS_DIR, variantFilePath(job.videoId, fileName), VARIANTS_DIR);
    const { size } = statTrustedSync(variantFilePath(job.videoId, fileName));
    saveVariantRow({
      id: randomUUID(),
      videoId: job.videoId,
      height: job.height,
      width: output.width,
      videoCodec: output.videoCodec,
      container: "mp4",
      fileName,
      fileSize: size,
      durationSeconds: output.durationSeconds,
      sourceFingerprint: fingerprint,
      createdAt: Date.now(),
    });
    forgetJob(job);
    logger.info(`Generated ${job.height}p variant for video ${job.videoId}`);
  } catch (error) {
    try { removeVariantFile(job.videoId, incompleteName); }
    catch { /* reconciliation removes leftovers */ }
    if (job.cancelled || error instanceof TranscodeCancelledError) {
      forgetJob(job);
      return;
    }
    job.status = "failed";
    job.error = error instanceof Error ? error.message : String(error);
    logger.warn(`Could not generate the ${job.height}p variant for video ${job.videoId}: ${job.error}`);
  } finally {
    job.handle = null;
  }
}
