/* eslint-disable @typescript-eslint/no-explicit-any */
import express from "express";
import fs from "fs";
import http from "http";
import { AddressInfo } from "net";
import path from "path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const {
  isLoginRequiredMock,
  getRssTokenMock,
  classifyMediaVisibilityMock,
  mediaDir,
} = vi.hoisted(() => ({
  isLoginRequiredMock: vi.fn(),
  getRssTokenMock: vi.fn(),
  classifyMediaVisibilityMock: vi.fn(),
  // Named before the guard loads, so it can stand in for the videos root.
  mediaDir: `${(process.env.TMPDIR ?? "/tmp").replace(/\/+$/, "")}/mytube-media-guard-${process.pid}-${Date.now()}`,
}));

vi.mock("../../services/passwordService", () => ({
  isLoginRequired: isLoginRequiredMock,
}));
vi.mock("../../services/rssService", () => ({ getRssToken: getRssTokenMock }));
vi.mock("../../services/storageService", () => ({
  classifyMediaVisibility: classifyMediaVisibilityMock,
}));
vi.mock("../../utils/logger", () => ({ logger: { warn: vi.fn() } }));
vi.mock("../../config/paths", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../config/paths")>()),
  VIDEOS_DIR: mediaDir,
}));

import { requireVisibleMediaForVisitors } from "../../middleware/mediaAuthMiddleware";

// express.static resolves "//", "./", "%2F" and "x/.." to the same file, so the
// visibility guard must not let a spelling it cannot match reach a hidden
// video's file (GHSA-hcm6-w6x8-6jhr).
describe("media guard against path spellings express.static normalizes", () => {
  let server: http.Server;
  let port: number;

  beforeAll(async () => {
    fs.mkdirSync(mediaDir, { recursive: true });
    fs.writeFileSync(path.join(mediaDir, "hidden.mp4"), "HIDDEN BYTES");
    fs.writeFileSync(path.join(mediaDir, "orphan.mp4"), "ORPHAN BYTES");
    fs.symlinkSync("hidden.mp4", path.join(mediaDir, "alias.mp4"));

    const app = express();
    app.use((req, _res, next) => {
      (req as any).user = { role: "visitor" };
      next();
    });
    app.use(
      "/videos",
      requireVisibleMediaForVisitors("videos"),
      express.static(mediaDir, { fallthrough: false })
    );

    server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", resolve));
    port = (server.address() as AddressInfo).port;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(mediaDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    vi.clearAllMocks();
    isLoginRequiredMock.mockReturnValue(true);
    classifyMediaVisibilityMock.mockImplementation((opts: any) =>
      (opts.exactPaths ?? []).includes("/videos/hidden.mp4") ? "hidden" : "unknown"
    );
  });

  // A raw request: URL-based clients resolve "./" and ".." before sending.
  const get = (requestPath: string) =>
    new Promise<{ status: number; body: string }>((resolve, reject) => {
      http
        .get({ host: "127.0.0.1", port, path: requestPath }, (res) => {
          let body = "";
          res.setEncoding("utf8");
          res.on("data", (chunk: string) => {
            body += chunk;
          });
          res.on("end", () => resolve({ status: res.statusCode ?? 0, body }));
        })
        .on("error", reject);
    });

  it.each([
    "/videos/hidden.mp4",
    "/videos//hidden.mp4",
    "/videos/./hidden.mp4",
    "/videos/%2Fhidden.mp4",
    "/videos/x/../hidden.mp4",
    "/videos/%68idden.mp4",
    "/videos/hidden.mp4/",
    "/videos/x%2F..%2Fhidden.mp4",
    // Reaches the file only where the filesystem ignores case (macOS, Windows,
    // many NAS shares); elsewhere there is no such file.
    "/videos/HIDDEN.mp4",
    "/videos/hidden.MP4",
    // Another name for the same file.
    "/videos/alias.mp4",
  ])("does not serve a visitor a hidden video's file at %s", async (requestPath) => {
    const response = await get(requestPath);

    expect(response.body).not.toContain("HIDDEN BYTES");
    expect(response.status).toBe(404);
  });

  it("still serves a visitor an unreferenced file by its plain path", async () => {
    const response = await get("/videos/orphan.mp4");

    expect(response.status).toBe(200);
    expect(response.body).toBe("ORPHAN BYTES");
  });
});
