import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  customIconUpload,
  deleteCustomIcon,
  getCustomIcon,
  MAX_CUSTOM_ICON_UPLOAD_BYTES,
  uploadCustomIcon,
} from "../../controllers/customIconController";
import { asyncHandler, errorHandler } from "../../middleware/errorHandler";
import {
  getCustomIconStatus,
  removeCustomIcon,
  saveCustomIcon,
} from "../../services/customIconService";

vi.mock("../../services/customIconService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/customIconService")>()),
  getCustomIconStatus: vi.fn(),
  removeCustomIcon: vi.fn(),
  saveCustomIcon: vi.fn(),
}));

describe("customIconController", () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getCustomIconStatus).mockReturnValue({ exists: false });
    vi.mocked(saveCustomIcon).mockResolvedValue({ exists: true });
    vi.mocked(removeCustomIcon).mockReturnValue({ exists: false });

    // The same chain settingsRoutes mounts, under the same path.
    app = express();
    app.get("/api/settings/custom-icon", asyncHandler(getCustomIcon));
    app.post(
      "/api/settings/custom-icon",
      customIconUpload,
      asyncHandler(uploadCustomIcon)
    );
    app.delete("/api/settings/custom-icon", asyncHandler(deleteCustomIcon));
    app.use(errorHandler);
  });

  it("should report whether a custom icon is set", async () => {
    const res = await request(app).get("/api/settings/custom-icon");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ exists: false });
  });

  it("should hand an uploaded image to the service", async () => {
    const res = await request(app)
      .post("/api/settings/custom-icon")
      .attach("file", Buffer.from("png bytes"), {
        filename: "logo.png",
        contentType: "image/png",
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ exists: true });
    expect(saveCustomIcon).toHaveBeenCalledWith(Buffer.from("png bytes"));
  });

  it("should reject a request without a file", async () => {
    const res = await request(app).post("/api/settings/custom-icon");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("No image provided");
    expect(saveCustomIcon).not.toHaveBeenCalled();
  });

  it("should reject a file that is not declared as a supported image", async () => {
    const res = await request(app)
      .post("/api/settings/custom-icon")
      .attach("file", Buffer.from("#!/bin/sh"), {
        filename: "hook.sh",
        contentType: "text/x-sh",
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Only PNG, JPEG or WebP images are allowed");
    expect(saveCustomIcon).not.toHaveBeenCalled();
  });

  it("should name the icon limit when the file is too large", async () => {
    const res = await request(app)
      .post("/api/settings/custom-icon")
      .attach("file", Buffer.alloc(MAX_CUSTOM_ICON_UPLOAD_BYTES + 1), {
        filename: "big.png",
        contentType: "image/png",
      });

    expect(res.status).toBe(413);
    expect(res.body.error).toBe("File too large. Maximum icon size is 5 MiB.");
    expect(saveCustomIcon).not.toHaveBeenCalled();
  });

  it("should remove the custom icon", async () => {
    const res = await request(app).delete("/api/settings/custom-icon");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ exists: false });
    expect(removeCustomIcon).toHaveBeenCalled();
  });
});
