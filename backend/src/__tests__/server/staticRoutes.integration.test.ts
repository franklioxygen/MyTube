import express, { Express } from "express";
import fs from "fs-extra";
import os from "os";
import path from "path";
import request from "supertest";
import zlib from "zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { errorHandler } from "../../middleware/errorHandler";
import {
  registerSpaFallback,
  registerStaticRoutes,
} from "../../server/staticRoutes";

/**
 * `registerStaticRoutes` mounts the media auth stack on /images and /videos,
 * and `requireAuthenticatedMediaAccess` decides what to do by calling
 * `isLoginRequired()`. Unmocked, that reads `loginEnabled` out of the
 * developer's real database at backend/data/mytube.db, which made this suite
 * pass or fail depending on what happened to be in that file and on which
 * other test in the run had last written settings.
 *
 * Only `mediaAuthMiddleware` reaches into passwordService anywhere in this
 * graph, and only for this one function, so replacing it outright is enough.
 */
const auth = vi.hoisted(() => ({ loginRequired: false }));
vi.mock("../../services/passwordService", () => ({
  isLoginRequired: () => auth.loginRequired,
}));

describe("server/staticRoutes integration", () => {
  const tempDirs: string[] = [];
  let app: Express;

  beforeEach(async () => {
    auth.loginRequired = false;

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "static-routes-"));
    tempDirs.push(tempDir);

    const frontendDist = path.join(tempDir, "frontend-dist");
    await fs.ensureDir(path.join(frontendDist, "assets"));
    await fs.writeFile(path.join(frontendDist, "index.html"), "SPA");

    app = express();
    registerStaticRoutes(app, frontendDist);
    registerSpaFallback(app, frontendDist);
    app.use(errorHandler);
  });

  afterEach(async () => {
    await Promise.all(tempDirs.splice(0).map((dir) => fs.remove(dir)));
  });

  describe("frontend assets", () => {
    const script = `console.log("${"mytube ".repeat(200)}");`;
    let assetsDir: string;

    beforeEach(async () => {
      assetsDir = path.join(tempDirs[tempDirs.length - 1], "frontend-dist", "assets");
      await fs.ensureDir(path.join(assetsDir, "js"));
      await fs.writeFile(path.join(assetsDir, "js", "app-abc123.js"), script);
      await fs.writeFile(
        path.join(assetsDir, "js", "app-abc123.js.br"),
        zlib.brotliCompressSync(script)
      );
      await fs.writeFile(
        path.join(assetsDir, "js", "app-abc123.js.gz"),
        zlib.gzipSync(script)
      );
      await fs.writeFile(path.join(assetsDir, "js", "plain-abc123.js"), script);
    });

    it("should serve the brotli copy to a client that accepts it", async () => {
      const res = await request(app)
        .get("/assets/js/app-abc123.js")
        .set("Accept-Encoding", "gzip, deflate, br")
        .buffer(true)
        .parse((response, callback) => {
          const chunks: Buffer[] = [];
          response.on("data", (chunk: Buffer) => chunks.push(chunk));
          response.on("end", () => callback(null, Buffer.concat(chunks)));
        });

      expect(res.status).toBe(200);
      expect(res.headers["content-encoding"]).toBe("br");
      expect(res.headers["content-type"]).toMatch(/^text\/javascript/);
      expect(res.headers["vary"]).toContain("Accept-Encoding");
      expect(res.headers["cache-control"]).toBe(
        "public, max-age=31536000, immutable"
      );
      expect(Number(res.headers["content-length"])).toBeLessThan(script.length);
    });

    it("should fall back to the gzip copy, which decodes to the original file", async () => {
      const res = await request(app)
        .get("/assets/js/app-abc123.js")
        .set("Accept-Encoding", "gzip");

      expect(res.status).toBe(200);
      expect(res.headers["content-encoding"]).toBe("gzip");
      expect(res.headers["content-type"]).toMatch(/^text\/javascript/);
      expect(res.text).toBe(script);
    });

    it("should serve the original file when the client accepts no encoding", async () => {
      const res = await request(app)
        .get("/assets/js/app-abc123.js")
        .set("Accept-Encoding", "identity");

      expect(res.status).toBe(200);
      expect(res.headers["content-encoding"]).toBeUndefined();
      expect(res.headers["vary"]).toContain("Accept-Encoding");
      expect(res.headers["cache-control"]).toBe(
        "public, max-age=31536000, immutable"
      );
      expect(res.text).toBe(script);
    });

    it("should serve the original file when the build left no compressed copy", async () => {
      const res = await request(app)
        .get("/assets/js/plain-abc123.js")
        .set("Accept-Encoding", "gzip, deflate, br");

      expect(res.status).toBe(200);
      expect(res.headers["content-encoding"]).toBeUndefined();
      expect(res.text).toBe(script);
    });

    it("should answer a byte range from the original file", async () => {
      const res = await request(app)
        .get("/assets/js/app-abc123.js")
        .set("Accept-Encoding", "gzip, deflate, br")
        .set("Range", "bytes=0-10");

      expect(res.status).toBe(206);
      expect(res.headers["content-encoding"]).toBeUndefined();
      expect(res.text).toBe(script.slice(0, 11));
    });

    it("should find the compressed copy for a request with a query string", async () => {
      const res = await request(app)
        .get("/assets/js/app-abc123.js?v=2")
        .set("Accept-Encoding", "gzip");

      expect(res.status).toBe(200);
      expect(res.headers["content-encoding"]).toBe("gzip");
      expect(res.text).toBe(script);
    });

    it("should not look for compressed copies outside the assets directory", async () => {
      await fs.writeFile(
        path.join(assetsDir, "..", "secret.js.br"),
        zlib.brotliCompressSync("secret")
      );

      const res = await request(app)
        .get("/assets/%2e%2e/secret.js")
        .set("Accept-Encoding", "br");

      expect(res.headers["content-encoding"]).toBeUndefined();
      expect(res.status).not.toBe(200);
    });
  });

  describe("when login is not required", () => {
    it("should return 404 for missing static assets instead of the SPA fallback", async () => {
      const imageRes = await request(app).get("/images/missing.jpg");
      expect(imageRes.status).toBe(404);
      expect(imageRes.text).not.toBe("SPA");

      const videoRes = await request(app).get("/videos/missing.mp4");
      expect(videoRes.status).toBe(404);
      expect(videoRes.text).not.toBe("SPA");

      const assetRes = await request(app).get("/assets/missing.js");
      expect(assetRes.status).toBe(404);
      expect(assetRes.text).not.toBe("SPA");

      const faviconRes = await request(app).get("/favicon-missing.ico");
      expect(faviconRes.status).toBe(404);
      expect(faviconRes.text).toBe("Not Found");

      const apiRes = await request(app).get("/api/missing");
      expect(apiRes.status).toBe(404);
      expect(apiRes.body).toEqual({ error: "Not Found" });

      const feedRes = await request(app).get("/feed/not-a-real-token");
      expect(feedRes.status).toBe(404);
      expect(feedRes.text).not.toBe("SPA");
    });

    it("should serve the SPA for application routes", async () => {
      const spaRes = await request(app).get("/home");
      expect(spaRes.status).toBe(200);
      expect(spaRes.text).toBe("SPA");

      const dottedSpaRes = await request(app).get("/author/jane.doe");
      expect(dottedSpaRes.status).toBe(200);
      expect(dottedSpaRes.text).toBe("SPA");
    });
  });

  describe("when login is required", () => {
    beforeEach(() => {
      auth.loginRequired = true;
    });

    it("should return 401 for unauthenticated media requests", async () => {
      // The guard runs ahead of the static handler, so an unauthenticated
      // caller cannot tell a missing file from one that exists.
      for (const url of ["/images/missing.jpg", "/videos/missing.mp4"]) {
        const res = await request(app).get(url);
        expect(res.status).toBe(401);
        expect(res.body).toMatchObject({ success: false });
        expect(res.text).not.toBe("SPA");
      }
    });

    it("should still 404 for non-media assets, which carry no media guard", async () => {
      const assetRes = await request(app).get("/assets/missing.js");
      expect(assetRes.status).toBe(404);

      const faviconRes = await request(app).get("/favicon-missing.ico");
      expect(faviconRes.status).toBe(404);

      const apiRes = await request(app).get("/api/missing");
      expect(apiRes.status).toBe(404);
    });

    it("should still serve the SPA, which is what renders the login wall", async () => {
      const spaRes = await request(app).get("/home");
      expect(spaRes.status).toBe(200);
      expect(spaRes.text).toBe("SPA");
    });
  });
});
