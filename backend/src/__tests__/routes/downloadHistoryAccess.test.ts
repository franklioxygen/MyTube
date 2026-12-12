/* eslint-disable @typescript-eslint/no-explicit-any */
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getDownloadHistoryMock = vi.hoisted(() =>
  vi.fn((_req, res) => res.status(200).json([{ id: "h1" }]))
);

vi.mock("../../controllers/downloadController", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../controllers/downloadController")>()),
  getDownloadHistory: getDownloadHistoryMock,
}));

vi.mock("../../services/passwordService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/passwordService")>()),
  isLoginRequired: () => true,
}));

import { buildApiRouter } from "../../routes/api";

// Download history lists every download, hidden videos included, with their
// file paths, so it is the owner's alone.
describe("GET /downloads/history access", () => {
  const buildApp = (role: "admin" | "visitor") => {
    const app = express();
    app.use((req, _res, next) => {
      (req as any).user = { role };
      next();
    });
    app.use(buildApiRouter());
    return app;
  };

  beforeEach(() => {
    getDownloadHistoryMock.mockClear();
  });

  it("refuses a visitor", async () => {
    const response = await request(buildApp("visitor")).get("/downloads/history");

    expect(response.status).toBe(403);
    expect(getDownloadHistoryMock).not.toHaveBeenCalled();
  });

  it("serves an admin", async () => {
    const response = await request(buildApp("admin")).get("/downloads/history");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: "h1" }]);
  });
});
