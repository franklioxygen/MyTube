import fs from "fs-extra";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The custom icons folder points at a scratch directory instead of backend/data.
const paths = vi.hoisted(() => ({ customIconsDir: "" }));
vi.mock("../../config/paths", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../config/paths")>();
  return {
    ...actual,
    get CUSTOM_ICONS_DIR() {
      return paths.customIconsDir;
    },
  };
});

// ffprobe and ffmpeg are not installed everywhere the suite runs.
const media = vi.hoisted(() => ({
  execFileSafe: vi.fn(),
  resizeAvatar: vi.fn(),
}));
vi.mock("../../utils/security", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../utils/security")>()),
  execFileSafe: media.execFileSafe,
}));
vi.mock("../../utils/avatarUtils", () => ({
  resizeAvatar: media.resizeAvatar,
}));

import {
  getCustomIconStatus,
  removeCustomIcon,
  saveCustomIcon,
} from "../../services/customIconService";

// Enough of each format for file-type to recognise it.
const PNG = Buffer.from(
  "89504e470d0a1a0a0000000d494844520000000100000001080600000000",
  "hex"
);
const GIF = Buffer.from("GIF89a\x01\x00\x01\x00\x00\x00\x00", "latin1");

const probed = (width: number, height: number) => ({
  stdout: JSON.stringify({ streams: [{ width, height }] }),
});

describe("customIconService", () => {
  let root: string;
  let iconPath: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    root = await fs.mkdtemp(path.join(os.tmpdir(), "custom-icon-"));
    paths.customIconsDir = path.join(root, "custom-icons");
    iconPath = path.join(paths.customIconsDir, "icon.png");
    media.execFileSafe.mockResolvedValue(probed(1024, 768));
    media.resizeAvatar.mockImplementation(
      async (_input: string, output: string) => {
        await fs.writeFile(output, "resized");
        return true;
      }
    );
  });

  afterEach(async () => {
    await fs.remove(root);
  });

  it("should report no custom icon before one is uploaded", () => {
    expect(getCustomIconStatus()).toEqual({ exists: false });
  });

  it("should save the upload as a 512px icon.png", async () => {
    await expect(saveCustomIcon(PNG)).resolves.toEqual({ exists: true });

    expect(media.resizeAvatar).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringMatching(/icon\.png$/),
      512
    );
    expect(await fs.readFile(iconPath, "utf8")).toBe("resized");
    expect(getCustomIconStatus()).toEqual({ exists: true });
  });

  it("should replace an icon uploaded earlier", async () => {
    await fs.ensureDir(paths.customIconsDir);
    await fs.writeFile(iconPath, "earlier");

    await saveCustomIcon(PNG);

    expect(await fs.readFile(iconPath, "utf8")).toBe("resized");
    expect(await fs.readdir(paths.customIconsDir)).toEqual(["icon.png"]);
  });

  it("should reject a file that is not an image", async () => {
    await expect(saveCustomIcon(Buffer.from("#!/bin/sh\n"))).rejects.toThrow(
      "not a valid supported image"
    );
    expect(media.resizeAvatar).not.toHaveBeenCalled();
    expect(getCustomIconStatus()).toEqual({ exists: false });
  });

  it("should reject an image format the icon cannot use", async () => {
    await expect(saveCustomIcon(GIF)).rejects.toThrow(
      "Only PNG, JPEG or WebP images are allowed"
    );
    expect(media.resizeAvatar).not.toHaveBeenCalled();
  });

  it("should reject an image too large to decode", async () => {
    media.execFileSafe.mockResolvedValue(probed(8000, 8000));

    await expect(saveCustomIcon(PNG)).rejects.toThrow(
      "Image dimensions must be between 1 and 4096 pixels"
    );
    expect(media.resizeAvatar).not.toHaveBeenCalled();
  });

  it("should keep the current icon when processing fails", async () => {
    await fs.ensureDir(paths.customIconsDir);
    await fs.writeFile(iconPath, "earlier");
    media.resizeAvatar.mockResolvedValue(false);

    await expect(saveCustomIcon(PNG)).rejects.toThrow("Image processing failed");
    expect(await fs.readFile(iconPath, "utf8")).toBe("earlier");
  });

  it("should keep the current icon when the new one cannot be put in place", async () => {
    await fs.ensureDir(paths.customIconsDir);
    await fs.writeFile(iconPath, "earlier");
    const rename = vi.spyOn(fs, "renameSync").mockImplementationOnce(() => {
      throw Object.assign(new Error("EIO: i/o error"), { code: "EIO" });
    });

    await expect(saveCustomIcon(PNG)).rejects.toThrow("EIO");

    expect(rename).toHaveBeenCalledWith(
      expect.stringMatching(/custom-icons[\\/]\.[0-9a-f-]+\.png$/),
      iconPath
    );
    expect(await fs.readFile(iconPath, "utf8")).toBe("earlier");
    // The copy staged next to it is cleaned up.
    expect(await fs.readdir(paths.customIconsDir)).toEqual(["icon.png"]);
    rename.mockRestore();
  });

  it("should remove the icon, and do nothing when there is none", async () => {
    await fs.ensureDir(paths.customIconsDir);
    await fs.writeFile(iconPath, "earlier");

    expect(removeCustomIcon()).toEqual({ exists: false });
    expect(await fs.pathExists(iconPath)).toBe(false);
    expect(removeCustomIcon()).toEqual({ exists: false });
  });
});
