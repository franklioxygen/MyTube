import { spawn } from "child_process";
import os from "os";
import readline from "readline";
import { statTrustedSync } from "../../utils/security";
import { execFileSafe } from "../../utils/securityExec";
import { logger } from "../../utils/logger";

/** Kill ffmpeg when it has neither reported progress nor written output for this long. */
export const TRANSCODE_STALL_TIMEOUT_MS = 120_000;
const CANCEL_KILL_DELAY_MS = 5_000;
const STDERR_TAIL_BYTES = 2_000;
const LOW_PRIORITY = 10;

export class TranscodeCancelledError extends Error {
  constructor() {
    super("Transcode cancelled");
    this.name = "TranscodeCancelledError";
  }
}

export interface TranscodeRequest {
  inputPath: string;
  outputPath: string;
  height: number;
  durationSeconds: number | null;
  /** Copy the original's audio instead of re-encoding it; see canCopyAudio. */
  copyAudio?: boolean;
  onProgress?: (percent: number) => void;
  stallTimeoutMs?: number;
}

/**
 * AAC bitrate (bits/s) of a variant's audio. The small tiers are for slow
 * links and small screens, where the audio is a large share of the file.
 */
export function variantAudioBitRate(height: number): number {
  if (height <= 360) return 64_000;
  if (height <= 480) return 96_000;
  return 128_000;
}

export interface TranscodeHandle {
  done: Promise<void>;
  cancel: () => void;
}

/**
 * Arguments are built here and nowhere else: the paths come from resolved,
 * validated locations and the height from the fixed ladder, so no request
 * string ever reaches ffmpeg.
 */
export function buildTranscodeArgs(
  inputPath: string,
  outputPath: string,
  height: number,
  copyAudio = false
): string[] {
  return [
    "-nostdin", "-hide_banner", "-y",
    "-i", inputPath,
    "-map", "0:v:0", "-map", "0:a:0?", "-sn", "-dn",
    "-vf", `scale=-2:${height}`,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p",
    ...(copyAudio ? ["-c:a", "copy"] : ["-c:a", "aac", "-b:a", `${variantAudioBitRate(height) / 1000}k`, "-ac", "2"]),
    "-movflags", "+faststart",
    "-progress", "pipe:1", "-nostats",
    "-f", "mp4", outputPath,
  ];
}

/** Microseconds of output written, from one `-progress` line; null for other lines. */
export function parseProgressMicroseconds(line: string): number | null {
  const match = /^out_time_(?:us|ms)=(\d+)$/.exec(line.trim());
  return match ? Number(match[1]) : null;
}

export function progressPercent(outTimeUs: number, durationSeconds: number | null): number | null {
  if (!durationSeconds || durationSeconds <= 0) return null;
  return Math.max(0, Math.min(99, Math.floor((outTimeUs / 1_000_000 / durationSeconds) * 100)));
}

export function runTranscode(request: TranscodeRequest): TranscodeHandle {
  const child = spawn("ffmpeg", buildTranscodeArgs(request.inputPath, request.outputPath, request.height, request.copyAudio), {
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (child.pid !== undefined) {
    try { os.setPriority(child.pid, LOW_PRIORITY); }
    catch { /* not permitted here; run at normal priority */ }
  }

  let cancelled = false;
  let stalled = false;
  let stderrTail = "";
  let lastActivity = Date.now();
  let lastOutputMtimeMs: number | null = null;
  let killTimer: NodeJS.Timeout | null = null;
  const stallTimeout = request.stallTimeoutMs ?? TRANSCODE_STALL_TIMEOUT_MS;

  const lines = readline.createInterface({ input: child.stdout! });
  lines.on("line", (line) => {
    lastActivity = Date.now();
    const outTime = parseProgressMicroseconds(line);
    if (outTime === null) return;
    const percent = progressPercent(outTime, request.durationSeconds);
    if (percent !== null) request.onProgress?.(percent);
  });
  child.stderr!.on("data", (chunk: Buffer) => {
    stderrTail = (stderrTail + chunk.toString()).slice(-STDERR_TAIL_BYTES);
  });

  // Writes to the output count as activity: with +faststart, ffmpeg rewrites
  // the whole file after its last progress report, which on a slow disk can
  // take longer than the stall timeout.
  const outputWritten = (): boolean => {
    try {
      const { mtimeMs } = statTrustedSync(request.outputPath);
      if (mtimeMs === lastOutputMtimeMs) return false;
      lastOutputMtimeMs = mtimeMs;
      return true;
    } catch {
      return false;
    }
  };

  const watchdog = setInterval(() => {
    if (outputWritten()) lastActivity = Date.now();
    if (Date.now() - lastActivity < stallTimeout) return;
    stalled = true;
    child.kill("SIGKILL");
  }, Math.min(stallTimeout, 10_000));
  watchdog.unref?.();

  const done = new Promise<void>((resolve, reject) => {
    child.once("error", (error) => {
      clearInterval(watchdog);
      reject(error);
    });
    child.once("close", (code) => {
      clearInterval(watchdog);
      if (killTimer) clearTimeout(killTimer);
      lines.close();
      if (cancelled) return reject(new TranscodeCancelledError());
      if (stalled) return reject(new Error(`ffmpeg made no progress for ${Math.round(stallTimeout / 1000)} seconds`));
      if (code === 0) return resolve();
      const detail = stderrTail.trim().split(/\r?\n/).slice(-3).join(" ");
      reject(new Error(`ffmpeg exited with code ${code}${detail ? `: ${detail}` : ""}`));
    });
  });

  return {
    done,
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      child.kill("SIGTERM");
      killTimer = setTimeout(() => child.kill("SIGKILL"), CANCEL_KILL_DELAY_MS);
      killTimer.unref?.();
    },
  };
}

export interface MediaAudio {
  codec: string | null;
  channels: number | null;
  bitRate: number | null;
}

export interface MediaProbe {
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
  videoCodec: string | null;
  /** The first audio stream, the one a variant keeps; null when there is none. */
  audio: MediaAudio | null;
}

/**
 * Whether a variant of `height` can keep the original's audio as it is: AAC
 * in mono or stereo at no more than that tier's bitrate (with slack for how
 * ffprobe rounds it). Re-encoding that would lose quality and save nothing.
 */
export function canCopyAudio(audio: MediaAudio | null, height: number): boolean {
  return (
    audio?.codec === "aac" &&
    audio.channels !== null && audio.channels <= 2 &&
    audio.bitRate !== null && audio.bitRate <= variantAudioBitRate(height) * 1.05
  );
}

/** Duration, first video stream and first audio stream of a file. Throws when ffprobe cannot read it. */
export async function probeMedia(filePath: string): Promise<MediaProbe> {
  const { stdout } = await execFileSafe(
    "ffprobe",
    [
      "-v", "error",
      "-show_entries", "format=duration:stream=codec_type,codec_name,width,height,channels,bit_rate",
      "-of", "json",
      filePath,
    ],
    { timeout: 30_000 }
  );
  const payload = JSON.parse(stdout) as {
    format?: { duration?: string };
    streams?: Array<{
      codec_type?: string;
      codec_name?: string;
      width?: number;
      height?: number;
      channels?: number;
      bit_rate?: string;
    }>;
  };
  const video = payload.streams?.find((stream) => stream.codec_type === "video");
  const audio = payload.streams?.find((stream) => stream.codec_type === "audio");
  const duration = Number.parseFloat(payload.format?.duration ?? "");
  const audioBitRate = Number.parseInt(audio?.bit_rate ?? "", 10);
  return {
    durationSeconds: Number.isFinite(duration) && duration > 0 ? duration : null,
    width: typeof video?.width === "number" ? video.width : null,
    height: typeof video?.height === "number" ? video.height : null,
    videoCodec: video?.codec_name ?? null,
    audio: audio
      ? {
          codec: audio.codec_name ?? null,
          channels: typeof audio.channels === "number" ? audio.channels : null,
          bitRate: Number.isFinite(audioBitRate) && audioBitRate > 0 ? audioBitRate : null,
        }
      : null,
  };
}

/** How long a failed check stands before the next request checks again. */
export const TRANSCODER_RECHECK_MS = 60_000;

let transcoderCheck: Promise<boolean> | null = null;
let transcoderCheckExpiresAt = Number.POSITIVE_INFINITY;

/**
 * Whether this host can make variants: ffmpeg with libx264, and ffprobe to
 * check the result. Bare-metal installs may lack either. A success is kept;
 * a failure only for a minute, since a timeout on a busy host (the startup
 * backfills run ffprobe across the library) says nothing lasting.
 */
export function isTranscoderAvailable(): Promise<boolean> {
  if (transcoderCheck && Date.now() >= transcoderCheckExpiresAt) transcoderCheck = null;
  if (transcoderCheck) return transcoderCheck;

  transcoderCheckExpiresAt = Number.POSITIVE_INFINITY;
  const check = (async () => {
    try {
      const [{ stdout }] = await Promise.all([
        execFileSafe("ffmpeg", ["-hide_banner", "-encoders"], { timeout: 10_000 }),
        execFileSafe("ffprobe", ["-version"], { timeout: 10_000 }),
      ]);
      const available = /\blibx264\b/.test(stdout);
      if (!available) logger.warn("Quality variants are unavailable: this ffmpeg has no libx264 encoder.");
      return available;
    } catch {
      logger.warn("Quality variants are unavailable: ffmpeg or ffprobe was not found.");
      return false;
    }
  })();
  transcoderCheck = check;
  void check.then((available) => {
    if (!available && transcoderCheck === check) {
      transcoderCheckExpiresAt = Date.now() + TRANSCODER_RECHECK_MS;
    }
  });
  return check;
}

/** For tests. */
export function resetTranscoderCheck(): void {
  transcoderCheck = null;
  transcoderCheckExpiresAt = Number.POSITIVE_INFINITY;
}
