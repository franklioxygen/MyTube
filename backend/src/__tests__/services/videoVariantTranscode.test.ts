import { EventEmitter } from "events";
import { PassThrough } from "stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("child_process", () => ({ spawn: vi.fn() }));
vi.mock("../../utils/securityExec", () => ({ execFileSafe: vi.fn() }));
vi.mock("../../utils/security", () => ({ statTrustedSync: vi.fn() }));
vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import { spawn } from "child_process";
import os from "os";
import { statTrustedSync } from "../../utils/security";
import { execFileSafe } from "../../utils/securityExec";
import {
  TRANSCODER_RECHECK_MS,
  TranscodeCancelledError,
  buildTranscodeArgs,
  canCopyAudio,
  variantAudioBitRate,
  isTranscoderAvailable,
  parseProgressMicroseconds,
  probeMedia,
  progressPercent,
  resetTranscoderCheck,
  runTranscode,
} from "../../services/videoVariants/transcode";

class FakeChild extends EventEmitter {
  pid = 4321;
  stdout = new PassThrough();
  stderr = new PassThrough();
  kill = vi.fn((signal: string) => {
    this.signals.push(signal);
    return true;
  });
  signals: string[] = [];
  exit(code: number | null) {
    this.stdout.end();
    this.emit("close", code);
  }
}

let child: FakeChild;

beforeEach(() => {
  vi.clearAllMocks();
  child = new FakeChild();
  vi.mocked(spawn).mockReturnValue(child as never);
  vi.mocked(statTrustedSync).mockImplementation(() => {
    throw Object.assign(new Error("ENOENT"), { code: "ENOENT" });
  });
  vi.spyOn(os, "setPriority").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("ffmpeg arguments", () => {
  it("builds a fixed H.264/AAC faststart MP4 command scaled to the height", () => {
    const args = buildTranscodeArgs("/in/source.webm", "/out/480p.job.incomplete", 480);
    expect(args.slice(0, 5)).toEqual(["-nostdin", "-hide_banner", "-y", "-i", "/in/source.webm"]);
    expect(args).toEqual(expect.arrayContaining(["scale=-2:480", "libx264", "aac", "+faststart", "pipe:1"]));
    expect(args.slice(-3)).toEqual(["-f", "mp4", "/out/480p.job.incomplete"]);
    expect(args.join(" ")).toContain("-map 0:v:0 -map 0:a:0? -sn -dn");
    expect(args.join(" ")).toContain("-c:a aac -b:a 96k -ac 2");
  });

  it("encodes less audio for the smaller tiers", () => {
    expect([1080, 720, 480, 360].map(variantAudioBitRate)).toEqual([128_000, 128_000, 96_000, 64_000]);
    expect(buildTranscodeArgs("/in/a.mp4", "/out/b", 720).join(" ")).toContain("-b:a 128k");
    expect(buildTranscodeArgs("/in/a.mp4", "/out/b", 360).join(" ")).toContain("-b:a 64k");
  });

  it("copies the audio when asked to, without encoder options", () => {
    const args = buildTranscodeArgs("/in/source.mp4", "/out/360p.job.incomplete", 360, true);
    expect(args.join(" ")).toContain("-c:a copy -movflags +faststart");
    expect(args).not.toContain("-b:a");
    expect(args).not.toContain("-ac");
  });

  it("copies only AAC audio in mono or stereo at no more than the tier's bitrate", () => {
    const aac = { codec: "aac", channels: 2, bitRate: 128_017 };
    expect(canCopyAudio(aac, 720)).toBe(true);
    expect(canCopyAudio(aac, 480)).toBe(false);
    expect(canCopyAudio(aac, 360)).toBe(false);
    expect(canCopyAudio({ ...aac, channels: 1, bitRate: 64_000 }, 360)).toBe(true);
    expect(canCopyAudio({ ...aac, bitRate: 192_000 }, 1080)).toBe(false);
    expect(canCopyAudio({ ...aac, channels: 6 }, 720)).toBe(false);
    expect(canCopyAudio({ ...aac, codec: "opus" }, 720)).toBe(false);
    // Unknown bitrate or layout: re-encode rather than guess.
    expect(canCopyAudio({ ...aac, bitRate: null }, 720)).toBe(false);
    expect(canCopyAudio({ ...aac, channels: null }, 720)).toBe(false);
    expect(canCopyAudio(null, 720)).toBe(false);
  });

  it("reads output time from progress lines and turns it into a capped percentage", () => {
    expect(parseProgressMicroseconds("out_time_us=30000000")).toBe(30_000_000);
    expect(parseProgressMicroseconds("out_time_ms=30000000")).toBe(30_000_000);
    expect(parseProgressMicroseconds("frame=10")).toBeNull();
    expect(progressPercent(30_000_000, 120)).toBe(25);
    expect(progressPercent(500_000_000, 120)).toBe(99);
    expect(progressPercent(1, null)).toBeNull();
  });
});

describe("runTranscode", () => {
  it("lowers ffmpeg's priority, reports progress and resolves on a clean exit", async () => {
    const onProgress = vi.fn();
    const handle = runTranscode({ inputPath: "/in", outputPath: "/out", height: 720, durationSeconds: 100, onProgress });
    expect(spawn).toHaveBeenCalledWith("ffmpeg", expect.any(Array), { stdio: ["ignore", "pipe", "pipe"] });
    expect(os.setPriority).toHaveBeenCalledWith(4321, 10);

    child.stdout.write("frame=1\nout_time_us=50000000\nprogress=continue\n");
    await new Promise((resolve) => setImmediate(resolve));
    expect(onProgress).toHaveBeenCalledWith(50);

    child.exit(0);
    await expect(handle.done).resolves.toBeUndefined();
  });

  it("rejects with the end of stderr on a failed exit", async () => {
    const handle = runTranscode({ inputPath: "/in", outputPath: "/out", height: 720, durationSeconds: 100 });
    child.stderr.write("line one\nUnknown encoder 'libx264'\n");
    await new Promise((resolve) => setImmediate(resolve));
    child.exit(1);
    await expect(handle.done).rejects.toThrow("ffmpeg exited with code 1: line one Unknown encoder 'libx264'");
  });

  it("cancels with SIGTERM, then SIGKILL if ffmpeg lingers", async () => {
    vi.useFakeTimers();
    const handle = runTranscode({ inputPath: "/in", outputPath: "/out", height: 720, durationSeconds: 100 });
    handle.cancel();
    expect(child.signals).toEqual(["SIGTERM"]);
    vi.advanceTimersByTime(5_000);
    expect(child.signals).toEqual(["SIGTERM", "SIGKILL"]);
    child.exit(null);
    await expect(handle.done).rejects.toBeInstanceOf(TranscodeCancelledError);
  });

  it("kills a transcode that stops reporting progress", async () => {
    vi.useFakeTimers();
    const handle = runTranscode({
      inputPath: "/in",
      outputPath: "/out",
      height: 720,
      durationSeconds: 100,
      stallTimeoutMs: 1_000,
    });
    const settled = handle.done.catch((error: Error) => error);
    vi.advanceTimersByTime(1_500);
    expect(child.signals).toEqual(["SIGKILL"]);
    child.exit(null);
    expect(String(await settled)).toContain("no progress");
  });

  it("keeps a transcode alive while it writes the output without progress lines", async () => {
    // The +faststart pass rewrites the file after ffmpeg's last progress report.
    vi.useFakeTimers();
    let mtimeMs = 1;
    vi.mocked(statTrustedSync).mockImplementation(() => ({ mtimeMs: mtimeMs++ }) as never);
    const handle = runTranscode({
      inputPath: "/in",
      outputPath: "/out",
      height: 720,
      durationSeconds: 100,
      stallTimeoutMs: 1_000,
    });
    vi.advanceTimersByTime(5_000);
    expect(child.signals).toEqual([]);
    expect(statTrustedSync).toHaveBeenCalledWith("/out");

    // Once the file stops changing, the stall timeout applies again.
    vi.mocked(statTrustedSync).mockImplementation(() => ({ mtimeMs: 42 }) as never);
    const settled = handle.done.catch((error: Error) => error);
    vi.advanceTimersByTime(1_000);
    expect(child.signals).toEqual([]);
    vi.advanceTimersByTime(1_000);
    expect(child.signals).toEqual(["SIGKILL"]);
    child.exit(null);
    expect(String(await settled)).toContain("no progress");
  });
});

describe("probing", () => {
  it("reads duration and the first video and audio streams", async () => {
    vi.mocked(execFileSafe).mockResolvedValue({
      stdout: JSON.stringify({
        format: { duration: "600.5" },
        streams: [
          { codec_type: "audio", codec_name: "aac", channels: 2, bit_rate: "127999" },
          { codec_type: "video", codec_name: "h264", width: 854, height: 480 },
          { codec_type: "audio", codec_name: "opus", channels: 6 },
        ],
      }),
      stderr: "",
    });
    await expect(probeMedia("/v/480p.mp4")).resolves.toEqual({
      durationSeconds: 600.5,
      width: 854,
      height: 480,
      videoCodec: "h264",
      audio: { codec: "aac", channels: 2, bitRate: 127_999 },
    });
  });

  it("reports no audio for a silent file and an unknown bitrate as null", async () => {
    vi.mocked(execFileSafe).mockResolvedValue({
      stdout: JSON.stringify({ format: {}, streams: [{ codec_type: "video", codec_name: "h264", width: 640, height: 360 }] }),
      stderr: "",
    });
    await expect(probeMedia("/v/silent.mp4")).resolves.toMatchObject({ audio: null });

    vi.mocked(execFileSafe).mockResolvedValue({
      stdout: JSON.stringify({ format: {}, streams: [{ codec_type: "audio", codec_name: "aac", channels: 2, bit_rate: "N/A" }] }),
      stderr: "",
    });
    await expect(probeMedia("/v/source.mkv")).resolves.toMatchObject({
      audio: { codec: "aac", channels: 2, bitRate: null },
    });
  });

  it("needs ffmpeg with libx264 and ffprobe, and checks once", async () => {
    resetTranscoderCheck();
    vi.mocked(execFileSafe).mockImplementation(async (command: string) => ({
      stdout: command === "ffmpeg" ? " V....D libx264  libx264 H.264 / AVC" : "ffprobe version 6",
      stderr: "",
    }));
    await expect(isTranscoderAvailable()).resolves.toBe(true);
    await isTranscoderAvailable();
    expect(execFileSafe).toHaveBeenCalledTimes(2);

    resetTranscoderCheck();
    vi.mocked(execFileSafe).mockRejectedValue(Object.assign(new Error("spawn ffmpeg ENOENT"), { code: "ENOENT" }));
    await expect(isTranscoderAvailable()).resolves.toBe(false);
  });

  it("checks again a minute after a failure, so one timeout does not disable variants", async () => {
    resetTranscoderCheck();
    let now = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    vi.mocked(execFileSafe).mockRejectedValue(Object.assign(new Error("timed out"), { killed: true }));
    await expect(isTranscoderAvailable()).resolves.toBe(false);
    expect(execFileSafe).toHaveBeenCalledTimes(2);

    // Within the minute the failure stands.
    now += TRANSCODER_RECHECK_MS - 1;
    await expect(isTranscoderAvailable()).resolves.toBe(false);
    expect(execFileSafe).toHaveBeenCalledTimes(2);

    vi.mocked(execFileSafe).mockImplementation(async (command: string) => ({
      stdout: command === "ffmpeg" ? " V....D libx264  libx264 H.264 / AVC" : "ffprobe version 6",
      stderr: "",
    }));
    now += 1;
    await expect(isTranscoderAvailable()).resolves.toBe(true);
    expect(execFileSafe).toHaveBeenCalledTimes(4);

    // A success is kept.
    now += TRANSCODER_RECHECK_MS * 10;
    await expect(isTranscoderAvailable()).resolves.toBe(true);
    expect(execFileSafe).toHaveBeenCalledTimes(4);
  });
});
