import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import express from "express";
import fs from "fs-extra";
import path from "path";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Real files and SQLite: these tests are about which files survive.
vi.mock("../../config/paths", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../config/paths")>();
  const uploads = path.join(original.DATA_DIR, "uploads");
  return {
    ...original,
    UPLOADS_DIR: uploads,
    VIDEOS_DIR: path.join(uploads, "videos"),
    VARIANTS_DIR: path.join(uploads, "variants"),
    SOURCES_DIR: path.join(uploads, "sources"),
    IMAGES_DIR: path.join(uploads, "images"),
    IMAGES_SMALL_DIR: path.join(uploads, "images-small"),
    SUBTITLES_DIR: path.join(uploads, "subtitles"),
    AVATARS_DIR: path.join(uploads, "avatars"),
  };
});
vi.mock("../../services/passwordService", () => ({ isLoginRequired: vi.fn() }));
vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("../../services/videoVariants/transcode", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/videoVariants/transcode")>()),
  probeMedia: vi.fn(),
  isTranscoderAvailable: vi.fn(async () => true),
}));

import * as paths from "../../config/paths";
import { scanFiles } from "../../controllers/scanController";
import * as sources from "../../controllers/videoSourceController";
import * as variants from "../../controllers/videoVariantController";
import { db, sqlite } from "../../db";
import { errorHandler } from "../../middleware/errorHandler";
import { requireAdmin } from "../../middleware/requireAdmin";
import { roleBasedAuthMiddleware } from "../../middleware/roleBasedAuthMiddleware";
import { isLoginRequired } from "../../services/passwordService";
import * as storage from "../../services/storageService";
import type { Video } from "../../services/storageService";
import { deleteVideo } from "../../services/storageService/videoDeletion";
import {
  clearIncomingSources,
  getVideoSources,
  incomingSourcesDirectory,
  sourceDirectory,
} from "../../services/videoSources";
import { finishedVariantFileName, variantFilePath } from "../../services/videoVariants/files";
import { reconcileVariants } from "../../services/videoVariants/reconcile";
import { probeMedia } from "../../services/videoVariants/transcode";
import { removeVariantsForVideo } from "../../services/videoVariants/variantService";
import { saveVariantRow, sourceFingerprint } from "../../services/videoVariants/variantStore";

const app = express();
app.use((req, _res, next) => {
  const role = req.get("x-test-role");
  if (role) req.user = { role, id: "test" } as typeof req.user;
  next();
});
app.use(roleBasedAuthMiddleware);
app.get("/videos/:id/variants", variants.list);
app.get("/video-variants/:videoId/:variantId", variants.stream);
app.delete("/videos/:id/variants/:variantId", requireAdmin, variants.remove);
app.get("/videos/:id/sources", requireAdmin, sources.list);
app.post("/videos/:id/sources", requireAdmin, sources.checkTarget, sources.receiveSource, sources.add);
app.delete("/videos/:id/sources/:sourceId", requireAdmin, sources.remove);
app.post("/scan", scanFiles);
app.use(errorHandler);

/** Bytes with a real MP4 signature; `marker` makes the content, and so its hash, differ. */
const mp4 = (marker: string) =>
  Buffer.concat([Buffer.from([0, 0, 0, 16]), Buffer.from("ftypisom\0\0\0\0"), Buffer.from(marker)]);

const probe = (height: number, extra = {}) => ({
  durationSeconds: 100,
  width: Math.round((height * 16) / 9),
  height,
  videoCodec: "av1",
  audio: null,
  ...extra,
});

function saveVideo(id: string, extra: Partial<Video> = {}): Video {
  fs.outputFileSync(path.join(paths.VIDEOS_DIR, `${id}.webm`), "original");
  return storage.saveVideo(
    {
      id,
      title: id,
      sourceUrl: `https://example.com/${id}`,
      videoPath: `/videos/${id}.webm`,
      videoFilename: `${id}.webm`,
      createdAt: new Date().toISOString(),
      width: 1920,
      height: 1080,
      duration: "100",
      fileSize: "8",
      ...extra,
    },
    { suppressStatistics: true }
  );
}

const upload = (id: string, content = mp4("one"), name = "one.mp4") =>
  request(app).post(`/videos/${id}/sources`).set("x-test-role", "admin").attach("source", content, name);

const filesOf = (id: string): string[] =>
  fs.existsSync(sourceDirectory(id)) ? fs.readdirSync(sourceDirectory(id)) : [];

const incomingFiles = (): string[] =>
  fs.existsSync(incomingSourcesDirectory()) ? fs.readdirSync(incomingSourcesDirectory()) : [];

beforeAll(() => {
  migrate(db, { migrationsFolder: path.resolve("drizzle") });
  storage.initializeStorage();
});

beforeEach(() => {
  vi.mocked(isLoginRequired).mockReturnValue(true);
  vi.mocked(probeMedia).mockReset().mockResolvedValue(probe(720));
  sqlite.exec("DELETE FROM video_sources; DELETE FROM video_variants; DELETE FROM videos;");
  fs.emptyDirSync(paths.UPLOADS_DIR);
});

afterAll(() => sqlite.close());

describe("adding a source", () => {
  it("records what was measured, not what the file is called", async () => {
    saveVideo("film");
    const added = await upload("film", mp4("one"), "片名 2160p h264.mp4").expect(201);

    expect(added.body.sources).toEqual([
      {
        id: expect.any(String),
        originalName: "片名 2160p h264.mp4",
        height: 720,
        width: 1280,
        videoCodec: "av1",
        container: "mp4",
        fileSize: mp4("one").length,
        durationSeconds: 100,
        durationDiffers: false,
        available: true,
      },
    ]);
    expect(filesOf("film")).toHaveLength(1);
    expect(incomingFiles()).toEqual([]);
    // Still one library item, and the original is untouched.
    expect(storage.getVideos()).toHaveLength(1);
    expect(fs.readFileSync(path.join(paths.VIDEOS_DIR, "film.webm"), "utf8")).toBe("original");
  });

  it("keeps several files of the same height, next to a generated copy", async () => {
    const owner = saveVideo("film");
    fs.outputFileSync(variantFilePath("film", finishedVariantFileName(720)), "copy");
    saveVariantRow({
      id: "copy", videoId: "film", height: 720, width: 1280, videoCodec: "h264", container: "mp4",
      fileName: finishedVariantFileName(720), fileSize: 4, durationSeconds: 100,
      sourceFingerprint: sourceFingerprint(owner), createdAt: 1,
    });
    await upload("film").expect(201);
    await upload("film", mp4("two"), "two.mp4").expect(201);

    const listed = await request(app).get("/videos/film/variants").set("x-test-role", "visitor").expect(200);
    expect(listed.body.variants.map((entry: { kind: string; height: number }) => [entry.kind, entry.height])).toEqual([
      ["generated", 720], ["uploaded", 720], ["uploaded", 720],
    ]);
  });

  it("refuses the same file twice, but lets it repair one that went missing", async () => {
    saveVideo("film");
    await upload("film").expect(201);
    expect((await upload("film").expect(409)).body).toEqual({ error: "sourceExists" });
    expect(filesOf("film")).toHaveLength(1);

    fs.emptyDirSync(sourceDirectory("film"));
    const list = await request(app).get("/videos/film/sources").set("x-test-role", "admin").expect(200);
    expect(list.body.sources[0].available).toBe(false);
    expect((await request(app).get("/videos/film/variants").set("x-test-role", "admin")).body.variants).toEqual([]);

    const repaired = await upload("film").expect(201);
    expect(repaired.body.sources).toEqual([expect.objectContaining({ id: list.body.sources[0].id, available: true })]);
  });

  it("adds one source when the same file arrives twice at once", async () => {
    saveVideo("film");
    const statuses = (await Promise.all([upload("film"), upload("film")])).map((result) => result.status);
    expect(statuses.sort()).toEqual([201, 409]);
    expect(getVideoSources("film")).toHaveLength(1);
    expect(filesOf("film")).toHaveLength(1);
  });

  it("turns down files that are not videos and leaves nothing behind", async () => {
    saveVideo("film");
    await upload("film", Buffer.from("plain text, not a video at all"), "fake.mp4").expect(400);
    await upload("film", mp4("one"), "notes.txt").expect(400);
    await request(app).post("/videos/film/sources").set("x-test-role", "admin").expect(400);

    vi.mocked(probeMedia).mockRejectedValueOnce(new Error("moov atom not found"));
    expect((await upload("film").expect(400)).body).toEqual({ error: "invalidVideo" });
    vi.mocked(probeMedia).mockResolvedValueOnce(probe(0, { videoCodec: null, width: null, height: null }));
    expect((await upload("film").expect(400)).body).toEqual({ error: "invalidVideo" });
    vi.mocked(probeMedia).mockRejectedValueOnce(Object.assign(new Error("spawn ffprobe"), { code: "ENOENT" }));
    expect((await upload("film").expect(503)).body).toEqual({ error: "ffprobeUnavailable" });

    expect(getVideoSources("film")).toEqual([]);
    expect(filesOf("film")).toEqual([]);
    expect(incomingFiles()).toEqual([]);
  });

  it("refuses audio items and unknown videos", async () => {
    saveVideo("song", { mediaType: "audio" });
    expect((await upload("song").expect(400)).body).toEqual({ error: "audio" });
    await upload("none").expect(404);
  });

  it("discards the upload when the video is deleted while it is checked", async () => {
    saveVideo("film");
    vi.mocked(probeMedia).mockImplementationOnce(async () => {
      deleteVideo("film");
      return probe(720);
    });
    await upload("film").expect(404);
    expect(filesOf("film")).toEqual([]);
    expect(incomingFiles()).toEqual([]);
  });

  it("points out a file of another length", async () => {
    saveVideo("film");
    vi.mocked(probeMedia).mockResolvedValueOnce(probe(720, { durationSeconds: 140 }));
    expect((await upload("film").expect(201)).body.sources[0].durationDiffers).toBe(true);
  });
});

describe("access", () => {
  it("lets visitors play a source but not manage any", async () => {
    saveVideo("film");
    const { body } = await upload("film").expect(201);
    const id = body.sources[0].id;
    const asVisitor = (call: request.Test) => call.set("x-test-role", "visitor");

    const listed = await asVisitor(request(app).get("/videos/film/variants")).expect(200);
    expect(listed.body.variants).toEqual([
      {
        id, kind: "uploaded", height: 720, width: 1280, fileSize: mp4("one").length,
        container: "mp4", videoCodec: "av1", url: `/api/video-variants/film/${id}`,
      },
    ]);
    const played = await asVisitor(request(app).get(`/video-variants/film/${id}`)).set("Range", "bytes=4-7").expect(206);
    expect(played.headers["content-type"]).toBe("video/mp4");

    await asVisitor(request(app).get("/videos/film/sources")).expect(403);
    await asVisitor(request(app).post("/videos/film/sources")).expect(403);
    await asVisitor(request(app).delete(`/videos/film/sources/${id}`)).expect(403);
    await request(app).delete(`/videos/film/sources/${id}`).expect(401);
    expect(filesOf("film")).toHaveLength(1);
  });

  it("does not reveal a hidden video, or serve a source through another video", async () => {
    saveVideo("secret", { visibility: 0 });
    saveVideo("public");
    const { body } = await upload("secret").expect(201);
    const id = body.sources[0].id;
    await request(app).get(`/video-variants/secret/${id}`).set("x-test-role", "visitor").expect(404);
    await request(app).get(`/video-variants/public/${id}`).set("x-test-role", "visitor").expect(404);
    await request(app).get(`/video-variants/secret/${id}`).set("x-test-role", "admin").expect(200);
  });
});

describe("what removes a source", () => {
  it("removing it, through its own video only", async () => {
    saveVideo("film");
    saveVideo("other");
    const { body } = await upload("film").expect(201);
    await upload("film", mp4("two"), "two.mp4").expect(201);
    const id = body.sources[0].id;

    await request(app).delete(`/videos/other/sources/${id}`).set("x-test-role", "admin").expect(404);
    // The variant route does not reach it either.
    await request(app).delete(`/videos/film/variants/${id}`).set("x-test-role", "admin").expect(404);
    expect(filesOf("film")).toHaveLength(2);

    const left = await request(app).delete(`/videos/film/sources/${id}`).set("x-test-role", "admin").expect(200);
    expect(left.body.sources).toEqual([expect.objectContaining({ originalName: "two.mp4" })]);
    expect(filesOf("film")).toHaveLength(1);
  });

  it("deleting the video, and only that video's", async () => {
    saveVideo("film", { videoPath: "cloud:film.webm" });
    saveVideo("other");
    await upload("film").expect(201);
    await upload("other").expect(201);

    expect(deleteVideo("film")).toBe(true);
    expect(filesOf("film")).toEqual([]);
    expect(getVideoSources("film")).toEqual([]);
    expect(filesOf("other")).toHaveLength(1);
  });

  it("not a delete that failed", async () => {
    saveVideo("film");
    await upload("film").expect(201);
    sqlite.exec("CREATE TRIGGER refuse BEFORE DELETE ON videos BEGIN SELECT RAISE(ABORT, 'refused'); END;");
    try {
      expect(() => deleteVideo("film")).toThrow();
    } finally {
      sqlite.exec("DROP TRIGGER refuse");
    }
    expect(filesOf("film")).toHaveLength(1);
    expect(getVideoSources("film")).toHaveLength(1);
  });

  it("not a redownload, rescan, rename or cloud upload, which all drop generated copies", async () => {
    saveVideo("film");
    await upload("film").expect(201);

    // What a redownload leaves: the same row with new facts, and its copies dropped.
    saveVideo("film", { fileSize: "999", duration: "50", height: 480 });
    removeVariantsForVideo("film");
    storage.updateVideo("film", { videoPath: "cloud:moved/film.webm" });
    reconcileVariants();

    const list = await request(app).get("/videos/film/sources").set("x-test-role", "admin").expect(200);
    expect(list.body.sources).toEqual([expect.objectContaining({ available: true, durationDiffers: true })]);
    // Taller than the new original, and still offered.
    const played = await request(app).get("/videos/film/variants").set("x-test-role", "visitor").expect(200);
    expect(played.body.variants).toEqual([expect.objectContaining({ height: 720 })]);
  });

  it("not reconciliation or startup with a database that does not know it", async () => {
    saveVideo("film");
    await upload("film").expect(201);
    fs.outputFileSync(path.join(incomingSourcesDirectory(), "cut-off.mp4"), "partial");
    sqlite.exec("DELETE FROM video_sources");

    reconcileVariants();
    clearIncomingSources();
    expect(filesOf("film")).toHaveLength(1);
    expect(incomingFiles()).toEqual([]);

    // Adding the same file again takes the kept one's place.
    await upload("film").expect(201);
    expect(filesOf("film")).toHaveLength(1);
  });

  it("not a scan that finds the original missing", async () => {
    saveVideo("kept");
    saveVideo("plain");
    await upload("kept").expect(201);
    fs.removeSync(path.join(paths.VIDEOS_DIR, "kept.webm"));
    fs.removeSync(path.join(paths.VIDEOS_DIR, "plain.webm"));

    const scan = await request(app).post("/scan").set("x-test-role", "admin").expect(200);
    expect(scan.body.deletedCount).toBe(1);
    expect(storage.getVideoById("plain")).toBeUndefined();
    expect(storage.getVideoById("kept")).toBeDefined();
    expect(filesOf("kept")).toHaveLength(1);
  });
});
