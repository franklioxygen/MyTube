import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import express from "express";
import fs from "fs-extra";
import path from "path";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../config/paths", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../config/paths")>();
  const uploads = path.join(original.DATA_DIR, "uploads");
  return {
    ...original,
    UPLOADS_DIR: uploads,
    VIDEOS_DIR: path.join(uploads, "videos"),
    VARIANTS_DIR: path.join(uploads, "variants"),
    IMAGES_DIR: path.join(uploads, "images"),
    SUBTITLES_DIR: path.join(uploads, "subtitles"),
    AVATARS_DIR: path.join(uploads, "avatars"),
  };
});
vi.mock("../../services/passwordService", () => ({ isLoginRequired: vi.fn() }));
vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("../../services/videoVariants/transcode", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/videoVariants/transcode")>();
  return {
    ...actual,
    // Runs until cancelled, like ffmpeg on a long video: the routes only need
    // a job that has been accepted.
    runTranscode: vi.fn(() => {
      let cancel!: () => void;
      const done = new Promise<void>((_resolve, reject) => {
        cancel = () => reject(new actual.TranscodeCancelledError());
      });
      return { done, cancel };
    }),
    probeMedia: vi.fn(),
    isTranscoderAvailable: vi.fn(async () => true),
  };
});

import * as paths from "../../config/paths";
import * as controller from "../../controllers/videoVariantController";
import { db, sqlite } from "../../db";
import { requireAdmin } from "../../middleware/requireAdmin";
import { roleBasedAuthMiddleware } from "../../middleware/roleBasedAuthMiddleware";
import { isLoginRequired } from "../../services/passwordService";
import * as storage from "../../services/storageService";
import type { Video } from "../../services/storageService";
import { finishedVariantFileName, variantFilePath } from "../../services/videoVariants/files";
import { cancelAllVariantJobs, waitForVariantJobsIdle } from "../../services/videoVariants/variantJobService";
import { saveVariantRow, sourceFingerprint } from "../../services/videoVariants/variantStore";

const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  const role = req.get("x-test-role");
  if (role) req.user = { role, id: "test" } as typeof req.user;
  next();
});
app.use(roleBasedAuthMiddleware);
app.get("/videos/:id/variants", controller.list);
app.post("/videos/:id/variants", requireAdmin, controller.create);
app.delete("/videos/:id/variants/:variantId", requireAdmin, controller.remove);
app.post("/videos/:id/variants/jobs/:height/cancel", requireAdmin, controller.cancel);
app.get("/video-variants/:videoId/:variantId", controller.stream);

const VARIANT_BYTES = "0123456789abcdefghij";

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

function plantVariant(owner: Video, height: number, fingerprint = sourceFingerprint(owner)) {
  const fileName = finishedVariantFileName(height);
  fs.outputFileSync(variantFilePath(owner.id, fileName), VARIANT_BYTES);
  const id = `${owner.id}-${height}`;
  saveVariantRow({
    id,
    videoId: owner.id,
    height,
    width: Math.round((height * 16) / 9),
    videoCodec: "h264",
    container: "mp4",
    fileName,
    fileSize: VARIANT_BYTES.length,
    durationSeconds: 100,
    sourceFingerprint: fingerprint,
    createdAt: 1,
  });
  return id;
}

beforeAll(() => {
  migrate(db, { migrationsFolder: path.resolve("drizzle") });
  storage.initializeStorage();
});

beforeEach(async () => {
  cancelAllVariantJobs();
  await waitForVariantJobsIdle();
  vi.mocked(isLoginRequired).mockReturnValue(true);
  sqlite.exec("DELETE FROM video_variants; DELETE FROM videos;");
  fs.emptyDirSync(paths.UPLOADS_DIR);
});

afterAll(() => {
  cancelAllVariantJobs();
  sqlite.close();
});

describe("listing variants", () => {
  it("gives visitors the playable files only, and admins what can be made too", async () => {
    const owner = saveVideo("film");
    const variantId = plantVariant(owner, 480);
    plantVariant(owner, 360, "stale:fingerprint");

    const visitor = await request(app).get("/videos/film/variants").set("x-test-role", "visitor").expect(200);
    expect(visitor.body).toEqual({
      original: { height: 1080, width: 1920, fileSize: 8, container: "webm" },
      variants: [
        {
          id: variantId,
          kind: "generated",
          height: 480,
          width: 853,
          fileSize: VARIANT_BYTES.length,
          container: "mp4",
          videoCodec: "h264",
          url: `/api/video-variants/film/${variantId}`,
        },
      ],
    });
    expect(visitor.headers["cache-control"]).toBe("private, no-store");

    const admin = await request(app).get("/videos/film/variants").set("x-test-role", "admin").expect(200);
    expect(admin.body.generatable).toEqual([
      { height: 720, estimatedBytes: Math.round(((2_200_000 + 128_000) * 100) / 8) },
      { height: 360, estimatedBytes: Math.round(((700_000 + 64_000) * 100) / 8) },
    ]);
    expect(admin.body.jobs).toEqual([]);
    expect(admin.body.capabilities).toMatchObject({ canTranscode: true, reason: null, busy: null, requiredBytes: 8 + 1024 ** 3 });
  });

  it("explains why a cloud video cannot get variants", async () => {
    saveVideo("cloudy", { videoPath: "cloud:cloudy.webm" });
    const admin = await request(app).get("/videos/cloudy/variants").set("x-test-role", "admin").expect(200);
    expect(admin.body.capabilities).toMatchObject({ canTranscode: false, reason: "cloud" });
  });

  it("hides a hidden video's variants from visitors", async () => {
    const owner = saveVideo("secret", { visibility: 0 });
    const variantId = plantVariant(owner, 480);
    await request(app).get("/videos/secret/variants").set("x-test-role", "visitor").expect(404);
    await request(app).get(`/video-variants/secret/${variantId}`).set("x-test-role", "visitor").expect(404);
    await request(app).get(`/video-variants/secret/${variantId}`).set("x-test-role", "admin").expect(200);
  });
});

describe("streaming a variant", () => {
  it("serves the file with byte ranges and private caching", async () => {
    const owner = saveVideo("stream");
    const variantId = plantVariant(owner, 480);

    const full = await request(app).get(`/video-variants/stream/${variantId}`).set("x-test-role", "visitor").expect(200);
    expect(full.headers["content-type"]).toBe("video/mp4");
    expect(full.headers["cache-control"]).toBe("private");
    expect(full.headers["accept-ranges"]).toBe("bytes");

    const partial = await request(app)
      .get(`/video-variants/stream/${variantId}`)
      .set("x-test-role", "visitor")
      .set("Range", "bytes=5-9")
      .buffer(true)
      .parse((res, callback) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => callback(null, data));
      })
      .expect(206);
    expect(partial.headers["content-range"]).toBe(`bytes 5-9/${VARIANT_BYTES.length}`);
    expect(partial.body).toBe("56789");
  });

  it("refuses a variant through another video, or one made from an older original", async () => {
    const owner = saveVideo("owner");
    saveVideo("intruder");
    const variantId = plantVariant(owner, 480);
    await request(app).get(`/video-variants/intruder/${variantId}`).set("x-test-role", "admin").expect(404);

    storage.updateVideo("owner", { fileSize: "999" });
    await request(app).get(`/video-variants/owner/${variantId}`).set("x-test-role", "admin").expect(404);
  });
});

describe("changing variants", () => {
  it("is admin-only", async () => {
    const owner = saveVideo("locked");
    const variantId = plantVariant(owner, 480);
    await request(app).post("/videos/locked/variants").set("x-test-role", "visitor").send({ height: 360 }).expect(403);
    await request(app).delete(`/videos/locked/variants/${variantId}`).set("x-test-role", "visitor").expect(403);
    await request(app).post("/videos/locked/variants/jobs/360/cancel").set("x-test-role", "visitor").expect(403);
    await request(app).post("/videos/locked/variants").send({ height: 360 }).expect(401);
  });

  it("queues a transcode, shows it in the list and cancels it", async () => {
    saveVideo("make");
    const created = await request(app).post("/videos/make/variants").set("x-test-role", "admin").send({ height: 480 }).expect(202);
    expect(created.body.job).toMatchObject({ height: 480, status: "queued" });

    const listed = await request(app).get("/videos/make/variants").set("x-test-role", "admin").expect(200);
    expect(listed.body.jobs).toEqual([expect.objectContaining({ height: 480 })]);

    const cancelled = await request(app).post("/videos/make/variants/jobs/480/cancel").set("x-test-role", "admin").expect(200);
    expect(cancelled.body.jobs).toEqual([]);
  });

  it("returns a reason code for a request that cannot run", async () => {
    saveVideo("song", { mediaType: "audio" });
    saveVideo("small", { height: 360 });
    expect((await request(app).post("/videos/song/variants").set("x-test-role", "admin").send({ height: 360 }).expect(400)).body).toEqual({ error: "audio" });
    expect((await request(app).post("/videos/small/variants").set("x-test-role", "admin").send({ height: 480 }).expect(409)).body).toEqual({ error: "invalidHeight" });
    expect((await request(app).post("/videos/small/variants").set("x-test-role", "admin").send({ height: "x" }).expect(400)).body).toEqual({ error: "invalidHeight" });
    await request(app).post("/videos/none/variants").set("x-test-role", "admin").send({ height: 480 }).expect(404);
  });

  it("deletes a variant and its file", async () => {
    const owner = saveVideo("drop");
    const variantId = plantVariant(owner, 480);
    const result = await request(app).delete(`/videos/drop/variants/${variantId}`).set("x-test-role", "admin").expect(200);
    expect(result.body.variants).toEqual([]);
    expect(fs.existsSync(variantFilePath(owner.id, "480p.mp4"))).toBe(false);
    await request(app).delete(`/videos/drop/variants/${variantId}`).set("x-test-role", "admin").expect(404);
  });
});
