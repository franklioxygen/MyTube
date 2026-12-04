import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import fs from "fs-extra";
import path from "path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Real files and SQLite, with every media path inside this file's scratch dir.
vi.mock("../../config/paths", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../config/paths")>();
  const uploads = path.join(original.DATA_DIR, "uploads");
  return {
    ...original,
    UPLOADS_DIR: uploads,
    VIDEOS_DIR: path.join(uploads, "videos"),
    VARIANTS_DIR: path.join(uploads, "variants"),
    IMAGES_DIR: path.join(uploads, "images"),
    IMAGES_SMALL_DIR: path.join(uploads, "images-small"),
    SUBTITLES_DIR: path.join(uploads, "subtitles"),
    AVATARS_DIR: path.join(uploads, "avatars"),
  };
});
vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("../../services/videoVariants/transcode", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/videoVariants/transcode")>();
  return { ...actual, runTranscode: vi.fn(), probeMedia: vi.fn(), isTranscoderAvailable: vi.fn() };
});

import * as paths from "../../config/paths";
import { db, sqlite } from "../../db";
import { videoVariants } from "../../db/schema";
import { acquireRenameLock, releaseRenameLock } from "../../services/filenameTemplate/renameLockService";
import * as storage from "../../services/storageService";
import type { Video } from "../../services/storageService";
import { deleteVideo } from "../../services/storageService/videoDeletion";
import {
  finishedVariantFileName,
  variantDirectory,
  variantFilePath,
} from "../../services/videoVariants/files";
import { reconcileVariants } from "../../services/videoVariants/reconcile";
import {
  TranscodeCancelledError,
  isTranscoderAvailable,
  probeMedia,
  runTranscode,
  type TranscodeRequest,
} from "../../services/videoVariants/transcode";
import {
  TRANSCODE_SPACE_MARGIN_BYTES,
  VariantRequestError,
  cancelAllVariantJobs,
  cancelVariantJob,
  generatableHeights,
  getVariantJobs,
  requestVariant,
  waitForVariantJobsIdle,
} from "../../services/videoVariants/variantJobService";
import { deleteVariant, removeVariantsForVideo } from "../../services/videoVariants/variantService";
import {
  listPlayableVariants,
  saveVariantRow,
  sourceFingerprint,
} from "../../services/videoVariants/variantStore";

const ORIGINAL = "original media bytes";

function saveVideo(id: string, extra: Partial<Video> = {}): Video {
  const relative = `videos/${id}.webm`;
  fs.outputFileSync(path.join(paths.UPLOADS_DIR, relative), ORIGINAL);
  return storage.saveVideo(
    {
      id,
      title: id,
      sourceUrl: `https://example.com/${id}`,
      videoPath: `/${relative}`,
      videoFilename: `${id}.webm`,
      createdAt: new Date().toISOString(),
      width: 1920,
      height: 1080,
      duration: "600",
      fileSize: String(Buffer.byteLength(ORIGINAL)),
      ...extra,
    },
    { suppressStatistics: true }
  );
}

function video(id: string): Video {
  return storage.getVideoById(id)!;
}

/** A finished variant on disk with its row, as a completed job leaves it. */
function plantVariant(owner: Video, height: number, fingerprint = sourceFingerprint(owner)) {
  const fileName = finishedVariantFileName(height);
  const content = `variant ${height}`;
  fs.outputFileSync(variantFilePath(owner.id, fileName), content);
  const row = {
    id: `${owner.id}-${height}`,
    videoId: owner.id,
    height,
    width: Math.round((height * 16) / 9),
    videoCodec: "h264",
    container: "mp4",
    fileName,
    fileSize: Buffer.byteLength(content),
    durationSeconds: 600,
    sourceFingerprint: fingerprint,
    createdAt: Date.now(),
  };
  saveVariantRow(row);
  return row;
}

type Pending = { request: TranscodeRequest; finish: () => void; fail: (error: Error) => void; cancel: ReturnType<typeof vi.fn> };
let pending: Pending[] = [];

/** ffmpeg stand-in: writes the output when told to finish, rejects when cancelled. */
function fakeTranscoder() {
  vi.mocked(runTranscode).mockImplementation((request) => {
    let resolveDone!: () => void;
    let rejectDone!: (error: Error) => void;
    const done = new Promise<void>((resolve, reject) => {
      resolveDone = resolve;
      rejectDone = reject;
    });
    fs.outputFileSync(request.outputPath, "partial");
    const cancel = vi.fn(() => rejectDone(new TranscodeCancelledError()));
    pending.push({
      request,
      finish: () => {
        fs.outputFileSync(request.outputPath, `transcoded ${request.height}`);
        resolveDone();
      },
      fail: rejectDone,
      cancel,
    });
    return { done, cancel };
  });
  vi.mocked(probeMedia).mockImplementation(async (filePath) => {
    const height = Number(/(\d+)p\./.exec(path.basename(filePath))?.[1] ?? 1080);
    return { durationSeconds: 600.4, width: Math.round((height * 16) / 9), height, videoCodec: "h264", audio: null };
  });
}

async function flush(): Promise<void> {
  for (let i = 0; i < 5; i += 1) await new Promise((resolve) => setImmediate(resolve));
}

/**
 * Waits until `count` transcodes have started. A job reaches ffmpeg only after
 * real file I/O, which a fixed number of event-loop turns does not always cover.
 */
async function untilTranscodes(count: number): Promise<void> {
  await vi.waitFor(() => expect(pending).toHaveLength(count));
}

beforeAll(() => {
  migrate(db, { migrationsFolder: path.resolve("drizzle") });
  storage.initializeStorage();
});

beforeEach(async () => {
  cancelAllVariantJobs();
  await waitForVariantJobsIdle();
  pending = [];
  vi.mocked(runTranscode).mockReset();
  vi.mocked(probeMedia).mockReset();
  vi.mocked(isTranscoderAvailable).mockResolvedValue(true);
  releaseRenameLock();
  sqlite.exec("DELETE FROM video_variants; DELETE FROM videos;");
  fs.emptyDirSync(paths.UPLOADS_DIR);
  fakeTranscoder();
});

afterAll(() => sqlite.close());

describe("playable variants", () => {
  it("lists only files made from the current original that are lower than it", () => {
    const owner = saveVideo("list");
    plantVariant(owner, 480);
    plantVariant(owner, 360, "1:1:1x1");
    plantVariant({ ...owner, height: 2160 } as Video, 1080, sourceFingerprint(owner));
    const missing = plantVariant(owner, 720);
    fs.removeSync(variantFilePath(owner.id, missing.fileName));

    expect(listPlayableVariants(owner).map((variant) => variant.height)).toEqual([480]);
    expect(generatableHeights(owner)).toEqual([720, 360]);
  });

  it("does not offer a file that is no longer the one recorded", () => {
    const owner = saveVideo("truncated");
    const row = plantVariant(owner, 480);
    fs.writeFileSync(variantFilePath(owner.id, row.fileName), "");

    expect(listPlayableVariants(owner)).toEqual([]);
    expect(generatableHeights(owner)).toEqual([720, 480, 360]);
    reconcileVariants();
    expect(db.select().from(videoVariants).all()).toEqual([]);
    expect(fs.existsSync(variantFilePath(owner.id, row.fileName))).toBe(false);
  });

  it("keeps a variant valid when the original moves and drops it when the content changes", () => {
    const owner = saveVideo("move");
    plantVariant(owner, 480);
    storage.updateVideo(owner.id, { videoPath: "/videos/elsewhere/move.webm", videoFilename: "move.webm" });
    expect(listPlayableVariants(video(owner.id))).toHaveLength(1);

    storage.updateVideo(owner.id, { fileSize: "999999", height: 1080 });
    expect(listPlayableVariants(video(owner.id))).toHaveLength(0);
  });
});

describe("variant jobs", () => {
  it("transcodes in the background, then records the verified file and leaves the original alone", async () => {
    const owner = saveVideo("make", { fileSize: "1" });
    const job = await requestVariant(owner, 480);
    // Accepted at once; ffmpeg starts on the next tick.
    expect(job).toMatchObject({ height: 480, status: "queued", progress: 0 });
    await untilTranscodes(1);

    expect(pending[0].request).toMatchObject({ height: 480, durationSeconds: 600 });
    expect(pending[0].request.inputPath).toBe(path.join(paths.VIDEOS_DIR, "make.webm"));
    expect(pending[0].request.outputPath).toMatch(/480p\.[0-9a-f-]+\.incomplete$/);
    // The stale size was corrected from disk before fingerprinting.
    expect(video(owner.id).fileSize).toBe(String(Buffer.byteLength(ORIGINAL)));

    pending[0].request.onProgress?.(42);
    expect(getVariantJobs(owner.id)).toEqual([{ height: 480, status: "running", progress: 42, error: null }]);

    pending[0].finish();
    await waitForVariantJobsIdle();

    const [variant] = listPlayableVariants(video(owner.id));
    expect(variant).toMatchObject({ height: 480, container: "mp4", fileName: "480p.mp4", videoCodec: "h264" });
    expect(fs.readdirSync(variantDirectory(owner.id))).toEqual(["480p.mp4"]);
    expect(fs.readFileSync(path.join(paths.VIDEOS_DIR, "make.webm"), "utf8")).toBe(ORIGINAL);
    expect(getVariantJobs(owner.id)).toEqual([]);
  });

  it("stores a missing duration and width first, so the startup backfills cannot orphan the variant", async () => {
    // backfillDurations and backfillVideoDimensions fill exactly these fields,
    // and both are part of the fingerprint.
    const owner = saveVideo("unprobed", { duration: undefined, width: undefined });
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    expect(pending[0].request.durationSeconds).toBe(600.4);
    expect(video(owner.id)).toMatchObject({ duration: "600", width: 1920, height: 1080 });

    pending[0].finish();
    await waitForVariantJobsIdle();
    const [variant] = listPlayableVariants(video(owner.id));
    expect(variant).toMatchObject({ height: 480, sourceFingerprint: sourceFingerprint(video(owner.id)) });
  });

  it("copies AAC audio a re-encode could not improve on, and re-encodes the rest", async () => {
    const sourceAudio = new Map<string, { codec: string; channels: number; bitRate: number }>();
    const fakeProbe = vi.mocked(probeMedia).getMockImplementation()!;
    vi.mocked(probeMedia).mockImplementation(async (filePath) => ({
      ...(await fakeProbe(filePath)),
      audio: sourceAudio.get(path.basename(filePath)) ?? null,
    }));
    const stereo = saveVideo("aac-stereo");
    const surround = saveVideo("aac-surround");
    sourceAudio.set("aac-stereo.webm", { codec: "aac", channels: 2, bitRate: 127_999 });
    sourceAudio.set("aac-surround.webm", { codec: "aac", channels: 6, bitRate: 384_000 });

    await requestVariant(stereo, 720);
    await untilTranscodes(1);
    expect(pending[0].request.copyAudio).toBe(true);
    pending[0].finish();
    // The same audio is more than 360p's 64k: re-encoded smaller.
    await requestVariant(stereo, 360);
    await untilTranscodes(2);
    expect(pending[1].request.copyAudio).toBe(false);
    pending[1].finish();
    await requestVariant(surround, 720);
    await untilTranscodes(3);
    expect(pending[2].request.copyAudio).toBe(false);
    pending[2].finish();
    await waitForVariantJobsIdle();
  });

  it("still transcodes, re-encoding the audio, when only the optional source probe fails", async () => {
    const owner = saveVideo("probe-fails");
    const fakeProbe = vi.mocked(probeMedia).getMockImplementation()!;
    vi.mocked(probeMedia).mockImplementation(async (filePath) => {
      if (!/\d+p\./.test(path.basename(filePath))) throw new Error("ffprobe timed out");
      return fakeProbe(filePath);
    });

    await requestVariant(owner, 480);
    await untilTranscodes(1);
    expect(pending[0].request.copyAudio).toBe(false);
    pending[0].finish();
    await waitForVariantJobsIdle();
    expect(listPlayableVariants(video(owner.id)).map((variant) => variant.height)).toEqual([480]);
  });

  it("returns the job already queued or running for the same height", async () => {
    const owner = saveVideo("twice");
    await requestVariant(owner, 720);
    await untilTranscodes(1);
    expect(await requestVariant(owner, 720)).toMatchObject({ height: 720, status: "running" });
    await flush();
    expect(pending).toHaveLength(1);
    expect(getVariantJobs(owner.id)).toHaveLength(1);
  });

  it("queues one job when requests for the same height arrive together", async () => {
    // A double-clicked Retry: both requests pass the first check before either queues.
    const owner = saveVideo("together");
    const views = await Promise.all([requestVariant(owner, 720), requestVariant(owner, 720)]);
    expect(views.map((view) => view.height)).toEqual([720, 720]);
    await untilTranscodes(1);
    await flush();
    expect(pending).toHaveLength(1);
    expect(getVariantJobs(owner.id)).toHaveLength(1);

    pending[0].finish();
    await waitForVariantJobsIdle();
    expect(runTranscode).toHaveBeenCalledTimes(1);
    expect(listPlayableVariants(video(owner.id)).map((variant) => variant.height)).toEqual([720]);
  });

  it("runs one transcode at a time", async () => {
    const owner = saveVideo("serial");
    await requestVariant(owner, 720);
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    expect(getVariantJobs(owner.id).map((job) => job.status)).toEqual(["running", "queued"]);

    pending[0].finish();
    await untilTranscodes(2);
    pending[1].finish();
    await waitForVariantJobsIdle();
    expect(listPlayableVariants(video(owner.id)).map((variant) => variant.height)).toEqual([720, 480]);
  });

  it.each([
    ["audio", { mediaType: "audio" as const }, 480, "audio"],
    ["cloud", { videoPath: "cloud:make.webm" }, 480, "cloud"],
    ["mount", { videoPath: "mount:/media/film.mkv" }, 480, "mount"],
    ["unknown height", { height: undefined }, 480, "resolutionUnknown"],
    ["off the ladder", {}, 540, "invalidHeight"],
    ["not lower", { height: 720 }, 720, "invalidHeight"],
  ])("refuses %s", async (_label, extra, height, code) => {
    const owner = saveVideo(`refuse-${code}-${height}`, extra as Partial<Video>);
    await expect(requestVariant(owner, height)).rejects.toMatchObject({ code });
    expect(runTranscode).not.toHaveBeenCalled();
  });

  it("refuses a height that already has a variant, a host without ffmpeg, and a missing original", async () => {
    const owner = saveVideo("refuse-more");
    plantVariant(owner, 480);
    await expect(requestVariant(owner, 480)).rejects.toMatchObject({ code: "variantExists" });

    vi.mocked(isTranscoderAvailable).mockResolvedValue(false);
    await expect(requestVariant(owner, 360)).rejects.toMatchObject({ code: "ffmpegUnavailable", status: 503 });

    vi.mocked(isTranscoderAvailable).mockResolvedValue(true);
    fs.removeSync(path.join(paths.VIDEOS_DIR, "refuse-more.webm"));
    await expect(requestVariant(owner, 360)).rejects.toMatchObject({ code: "sourceMissing" });
  });

  it("refuses to start without room for the source size plus a margin", async () => {
    const owner = saveVideo("space");
    const statfs = vi.spyOn(fs.promises, "statfs").mockResolvedValue({ bavail: 1, bsize: 1024 } as never);
    try {
      const error = await requestVariant(owner, 480).catch((caught) => caught);
      expect(error).toBeInstanceOf(VariantRequestError);
      expect(error).toMatchObject({
        code: "insufficientSpace",
        status: 507,
        details: { freeBytes: 1024, requiredBytes: Buffer.byteLength(ORIGINAL) + TRANSCODE_SPACE_MARGIN_BYTES },
      });
    } finally {
      statfs.mockRestore();
    }
  });

  it("fails a queued job that no longer has room when its turn comes", async () => {
    const owner = saveVideo("space-later");
    await requestVariant(owner, 720);
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    // The first output used up the space the second was accepted with.
    const statfs = vi.spyOn(fs.promises, "statfs").mockResolvedValue({ bavail: 1, bsize: 1024 } as never);
    try {
      pending[0].finish();
      await waitForVariantJobsIdle();
    } finally {
      statfs.mockRestore();
    }

    expect(pending).toHaveLength(1);
    expect(getVariantJobs(owner.id)).toEqual([
      { height: 480, status: "failed", progress: 0, error: "Not enough free disk space" },
    ]);
    expect(listPlayableVariants(video(owner.id)).map((variant) => variant.height)).toEqual([720]);
  });

  it("refuses while a rename job runs, and a queued job waits for it to finish", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      const owner = saveVideo("rename");
      acquireRenameLock("rename_test");
      await expect(requestVariant(owner, 480)).rejects.toMatchObject({ code: "renaming" });
      releaseRenameLock();

      await requestVariant(owner, 720);
      await requestVariant(owner, 480);
      await untilTranscodes(1);
      acquireRenameLock("rename_test");
      pending[0].finish();
      await vi.waitFor(() => expect(listPlayableVariants(video(owner.id))).toHaveLength(1));
      await vi.advanceTimersByTimeAsync(5_000);
      expect(pending).toHaveLength(1);
      expect(getVariantJobs(owner.id).find((job) => job.height === 480)?.status).toBe("queued");

      releaseRenameLock();
      await vi.advanceTimersByTimeAsync(5_000);
      await untilTranscodes(2);
    } finally {
      releaseRenameLock();
      // Wake a job still polling the lock, or a failed assertion above would
      // leave it waiting on a timer that never fires and hang the next setup.
      await vi.advanceTimersByTimeAsync(5_000);
      vi.useRealTimers();
    }
  });

  it("cancels a running job without leaving a file behind", async () => {
    const owner = saveVideo("cancel");
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    expect(cancelVariantJob(owner.id, 480)).toBe(true);
    await waitForVariantJobsIdle();

    expect(pending[0].cancel).toHaveBeenCalled();
    expect(getVariantJobs(owner.id)).toEqual([]);
    expect(fs.readdirSync(variantDirectory(owner.id))).toEqual([]);
    expect(listPlayableVariants(video(owner.id))).toEqual([]);
  });

  it("discards the output when the original changes while it is transcoded", async () => {
    const owner = saveVideo("changed");
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    fs.outputFileSync(path.join(paths.VIDEOS_DIR, "changed.webm"), "a different, longer original");
    pending[0].finish();
    await waitForVariantJobsIdle();

    expect(listPlayableVariants(video(owner.id))).toEqual([]);
    expect(fs.readdirSync(variantDirectory(owner.id))).toEqual([]);
    expect(getVariantJobs(owner.id)).toEqual([
      expect.objectContaining({ status: "failed", error: expect.stringContaining("changed") }),
    ]);
  });

  it("rejects an output of the wrong height even when its length is right", async () => {
    const owner = saveVideo("wrong-height");
    vi.mocked(probeMedia).mockResolvedValue({ durationSeconds: 600, width: 640, height: 360, videoCodec: "h264", audio: null });
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    pending[0].finish();
    await waitForVariantJobsIdle();

    expect(getVariantJobs(owner.id)).toEqual([
      expect.objectContaining({ status: "failed", error: "The output is 360p, expected 480p" }),
    ]);
    expect(fs.readdirSync(variantDirectory(owner.id))).toEqual([]);
    expect(db.select().from(videoVariants).all()).toEqual([]);
  });

  it("checks the output's length against the original file, not the stored metadata", async () => {
    // The site said 600s; the file is 300.5s, and so is its transcode.
    const owner = saveVideo("metadata-off");
    const fakeProbe = vi.mocked(probeMedia).getMockImplementation()!;
    vi.mocked(probeMedia).mockImplementation(async (filePath) => ({ ...(await fakeProbe(filePath)), durationSeconds: 300.5 }));
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    pending[0].finish();
    await waitForVariantJobsIdle();

    expect(getVariantJobs(owner.id)).toEqual([]);
    expect(listPlayableVariants(video(owner.id)).map((variant) => variant.height)).toEqual([480]);
  });

  it("rejects an output of the wrong length and keeps the failure for a retry", async () => {
    const owner = saveVideo("bad-output");
    const fakeProbe = vi.mocked(probeMedia).getMockImplementation()!;
    vi.mocked(probeMedia).mockImplementation(async (filePath) => ({
      ...(await fakeProbe(filePath)),
      durationSeconds: filePath.endsWith(".incomplete") ? 300 : 600,
    }));
    await requestVariant(owner, 480);
    await untilTranscodes(1);
    pending[0].finish();
    await waitForVariantJobsIdle();

    expect(getVariantJobs(owner.id)).toEqual([
      expect.objectContaining({ status: "failed", error: expect.stringContaining("duration") }),
    ]);
    expect(fs.readdirSync(variantDirectory(owner.id))).toEqual([]);

    // A retry replaces the failed job.
    vi.mocked(probeMedia).mockResolvedValue({ durationSeconds: 600, width: 854, height: 480, videoCodec: "h264", audio: null });
    expect(await requestVariant(owner, 480)).toMatchObject({ status: "queued", error: null });
  });
});

describe("variant lifecycle", () => {
  it("deleting the video stops its transcode and removes its folder and rows", async () => {
    const owner = saveVideo("delete");
    plantVariant(owner, 720);
    await requestVariant(owner, 480);
    await untilTranscodes(1);

    expect(deleteVideo(owner.id)).toBe(true);
    await waitForVariantJobsIdle();

    expect(pending[0].cancel).toHaveBeenCalled();
    expect(fs.existsSync(variantDirectory(owner.id))).toBe(false);
    expect(db.select().from(videoVariants).all()).toEqual([]);
  });

  it("removeVariantsForVideo ignores videoPath, so cloud videos are cleaned too", () => {
    const owner = saveVideo("cloudy");
    plantVariant(owner, 480);
    storage.updateVideo(owner.id, { videoPath: "cloud:cloudy.webm" });
    removeVariantsForVideo(owner.id);
    expect(fs.existsSync(variantDirectory(owner.id))).toBe(false);
    expect(db.select().from(videoVariants).all()).toEqual([]);
  });

  it("deletes a single variant only through its own video", () => {
    const owner = saveVideo("single");
    const other = saveVideo("other");
    const row = plantVariant(owner, 480);
    expect(deleteVariant(other.id, row.id)).toBe(false);
    expect(deleteVariant(owner.id, row.id)).toBe(true);
    expect(fs.existsSync(variantFilePath(owner.id, row.fileName))).toBe(false);
  });

  it("keeps the row of a variant whose file could not be removed, so the delete can be retried", () => {
    const owner = saveVideo("read-only");
    const row = plantVariant(owner, 480);
    const removeSync = vi.spyOn(fs, "removeSync").mockImplementationOnce(() => {
      throw new Error("EROFS: read-only file system");
    });
    try {
      expect(() => deleteVariant(owner.id, row.id)).toThrow("EROFS");
    } finally {
      removeSync.mockRestore();
    }
    expect(listPlayableVariants(video(owner.id))).toHaveLength(1);

    expect(deleteVariant(owner.id, row.id)).toBe(true);
    expect(fs.existsSync(variantFilePath(owner.id, row.fileName))).toBe(false);
    expect(db.select().from(videoVariants).all()).toEqual([]);
  });
});

describe("reconcileVariants", () => {
  it("makes the folder match the database and touches nothing else", async () => {
    const owner = saveVideo("keep");
    const kept = plantVariant(owner, 480);
    const stale = plantVariant(owner, 360, "1:1:1x1");
    const dangling = plantVariant(owner, 720);
    fs.removeSync(variantFilePath(owner.id, dangling.fileName));
    fs.outputFileSync(variantFilePath(owner.id, "720p.dead.incomplete"), "leftover");
    fs.outputFileSync(path.join(paths.VARIANTS_DIR, "f".repeat(64), "480p.mp4"), "orphan");
    fs.outputFileSync(path.join(paths.VARIANTS_DIR, "stray.txt"), "stray");
    const outside = path.join(paths.VIDEOS_DIR, "untouched.mp4");
    fs.outputFileSync(outside, "library");

    const running = saveVideo("running");
    await requestVariant(running, 480);
    await untilTranscodes(1);
    const activeFile = path.basename(pending[0].request.outputPath);

    const result = reconcileVariants();

    expect(result).toMatchObject({ removedRows: 2 });
    expect(db.select().from(videoVariants).all().map((row) => row.id)).toEqual([kept.id]);
    expect(fs.readdirSync(variantDirectory(owner.id))).toEqual(["480p.mp4"]);
    expect(fs.existsSync(variantFilePath(owner.id, stale.fileName))).toBe(false);
    expect(fs.existsSync(path.join(paths.VARIANTS_DIR, "f".repeat(64)))).toBe(false);
    expect(fs.existsSync(path.join(paths.VARIANTS_DIR, "stray.txt"))).toBe(false);
    expect(fs.readdirSync(variantDirectory(running.id))).toEqual([activeFile]);
    expect(fs.readFileSync(outside, "utf8")).toBe("library");
  });

  it("removes a symlinked video folder itself and never deletes through it", () => {
    const owner = saveVideo("linked");
    const row = plantVariant(owner, 480, "1:1:1x1");
    const outside = path.join(paths.UPLOADS_DIR, "elsewhere");
    fs.moveSync(variantDirectory(owner.id), outside);
    fs.symlinkSync(outside, variantDirectory(owner.id));

    reconcileVariants();

    expect(fs.readFileSync(path.join(outside, row.fileName), "utf8")).toBe("variant 480");
    expect(() => fs.lstatSync(variantDirectory(owner.id))).toThrow(/ENOENT/);
    expect(db.select().from(videoVariants).all()).toEqual([]);
  });

  it("removes variants whose video no longer exists", () => {
    const owner = saveVideo("gone");
    plantVariant(owner, 480);
    sqlite.pragma("foreign_keys = OFF");
    try {
      sqlite.exec("DELETE FROM videos WHERE id = 'gone'");
    } finally {
      sqlite.pragma("foreign_keys = ON");
    }
    reconcileVariants();
    expect(db.select().from(videoVariants).all()).toEqual([]);
    expect(fs.existsSync(variantDirectory(owner.id))).toBe(false);
  });
});
