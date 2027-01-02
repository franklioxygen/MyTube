/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from "crypto";
import { Request, Response } from "express";
import fs from "fs-extra";
import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IMAGES_DIR, VIDEOS_DIR } from "../../config/paths";
import { scanFiles, scanMountDirectories } from "../../controllers/scanController";
import * as storageService from "../../services/storageService";
import { regenerateSmallThumbnailForThumbnailPath } from "../../services/thumbnailMirrorService";
import { scrapeMetadataFromTMDB } from "../../services/tmdbService";
import { removeVariantsForVideo } from "../../services/videoVariants/variantService";
import {
  execFileSafe,
  imagePathExists,
  isPathWithinDirectory,
  removeImagePath,
  resolveSafePath,
} from "../../utils/security";

vi.mock("../../services/storageService", () => ({
  getVideos: vi.fn(),
  deleteVideo: vi.fn(),
  saveVideo: vi.fn(),
  addVideoToCollection: vi.fn(),
  getCollections: vi.fn(),
  getCollectionById: vi.fn(),
  atomicUpdateCollection: vi.fn(),
  saveCollection: vi.fn(),
}));

vi.mock("../../services/videoSources", () => ({
  getVideoSources: vi.fn(() => []),
}));

vi.mock("../../services/videoVariants/variantService", () => ({
  removeVariantsForVideo: vi.fn(),
}));

vi.mock("../../services/tmdbService", () => ({
  scrapeMetadataFromTMDB: vi.fn().mockResolvedValue(null),
}));

vi.mock("../../services/thumbnailMirrorService", () => ({
  regenerateSmallThumbnailForThumbnailPath: vi.fn().mockResolvedValue(null),
}));

vi.mock("../../utils/helpers", () => ({
  formatVideoFilename: vi.fn((title: string, author: string, date: string) =>
    `${title}_${author}_${date}`
  ),
}));

vi.mock("../../utils/security", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../utils/security")>();
  return {
    ...actual,
    execFileSafe: vi.fn().mockResolvedValue({ stdout: "61", stderr: "" }),
    imagePathExists: vi.fn(async () => true),
    isPathWithinDirectory: vi.fn((target: string, allowedDir: string) =>
      actual.isPathWithinDirectory(target, allowedDir)
    ),
    normalizeSafeAbsolutePath: vi.fn((target: string) =>
      actual.normalizeSafeAbsolutePath(target)
    ),
    pathExistsSafe: vi.fn((target: string, allowedDirOrDirs: string | readonly string[]) =>
      actual.pathExistsSafe(target, allowedDirOrDirs)
    ),
    readdirDirentsSafe: vi.fn((target: string, allowedDirOrDirs: string | readonly string[]) =>
      actual.readdirDirentsSafe(target, allowedDirOrDirs)
    ),
    removeImagePath: vi.fn(async () => undefined),
    resolveSafeChildPath: vi.fn((baseDir: string, childPath: string) =>
      actual.resolveSafeChildPath(baseDir, childPath)
    ),
    resolveSafePath: vi.fn((target: string, allowedDir: string) =>
      actual.resolveSafePath(target, allowedDir)
    ),
    statSafe: vi.fn((target: string, allowedDirOrDirs: string | readonly string[]) =>
      actual.statSafe(target, allowedDirOrDirs)
    ),
    validateImagePath: vi.fn((target: string) => actual.validateImagePath(target)),
  };
});

vi.mock("fs-extra", () => ({
  default: {
    existsSync: vi.fn(),
    pathExists: vi.fn(),
    readdir: vi.fn(),
    stat: vi.fn(),
    remove: vi.fn(),
    move: vi.fn(),
  },
  existsSync: vi.fn(),
  pathExists: vi.fn(),
  readdir: vi.fn(),
  stat: vi.fn(),
  remove: vi.fn(),
  move: vi.fn(),
}));

describe("scanController extra coverage", () => {
  const originalTrustLevel = process.env.MYTUBE_ADMIN_TRUST_LEVEL;
  let randomUuidSpy: { mockRestore: () => void };
  let req: Partial<Request>;
  let res: Partial<Response>;
  let json: any;
  let status: any;

  afterEach(() => {
    randomUuidSpy.mockRestore();
    if (originalTrustLevel === undefined) {
      delete process.env.MYTUBE_ADMIN_TRUST_LEVEL;
    } else {
      process.env.MYTUBE_ADMIN_TRUST_LEVEL = originalTrustLevel;
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
    const generatedUuids: Array<ReturnType<typeof crypto.randomUUID>> = [
      "11111111-1111-1111-1111-111111111111" as ReturnType<typeof crypto.randomUUID>,
      "22222222-2222-2222-2222-222222222222" as ReturnType<typeof crypto.randomUUID>,
      "33333333-3333-3333-3333-333333333333" as ReturnType<typeof crypto.randomUUID>,
    ];
    randomUuidSpy = vi
      .spyOn(crypto, "randomUUID")
      .mockImplementation(
        () =>
          generatedUuids.shift() ||
          ("ffffffff-ffff-ffff-ffff-ffffffffffff" as ReturnType<
            typeof crypto.randomUUID
          >)
      );
    process.env.MYTUBE_ADMIN_TRUST_LEVEL = "host";
    json = vi.fn();
    status = vi.fn(() => ({ json }));
    req = { body: {} };
    res = { status, json };

    vi.mocked(storageService.getCollections).mockReturnValue([] as any);
    vi.mocked(storageService.deleteVideo).mockReturnValue(true as any);
    vi.mocked(fs.pathExists).mockResolvedValue(true as any);
    vi.mocked(fs.readdir).mockResolvedValue([] as any);
  });

  it("scanFiles returns success message when videos directory is missing", async () => {
    vi.mocked(storageService.getVideos).mockReturnValue([] as any);
    vi.mocked(fs.pathExists).mockResolvedValue(false as any);

    await scanFiles(req as Request, res as Response);

    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        message: "Videos directory does not exist",
      })
    );
  });

  it("scanFiles deletes missing current and legacy videos", async () => {
    vi.mocked(storageService.getVideos).mockReturnValue([
      {
        id: "missing-current",
        title: "Missing Current",
        videoPath: "/videos/missing-current.mp4",
      },
      {
        id: "missing-legacy",
        title: "Missing Legacy",
        videoFilename: "missing-legacy.mp4",
        videoPath: undefined,
      },
    ] as any);

    vi.mocked(fs.pathExists).mockResolvedValue(true as any);
    vi.mocked(fs.readdir).mockResolvedValue([] as any);

    await scanFiles(req as Request, res as Response);

    expect(storageService.deleteVideo).toHaveBeenCalledWith("missing-current");
    expect(storageService.deleteVideo).toHaveBeenCalledWith("missing-legacy");
    expect(json).toHaveBeenCalledWith({ addedCount: 0, deletedCount: 2 });
  });

  it("scanMountDirectories rejects empty/missing directory list", async () => {
    req.body = {};

    await scanMountDirectories(req as Request, res as Response);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "Directories array is required and must not be empty",
      })
    );
  });

  it("scanMountDirectories rejects blank directory values", async () => {
    req.body = {
      directories: ["   ", ""],
    };

    await scanMountDirectories(req as Request, res as Response);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "No valid directories provided",
      })
    );
  });

  it("scanMountDirectories rejects invalid mount directories", async () => {
    req.body = {
      directories: ["../unsafe", "/tmp/ok", "/tmp/../still-bad"],
    };

    await scanMountDirectories(req as Request, res as Response);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "Invalid mount directories detected (must be absolute safe paths)",
        invalidDirectories: ["../unsafe", "/tmp/../still-bad"],
      })
    );
  });

  it("scanMountDirectories scans mount paths and removes missing mount videos", async () => {
    req.body = {
      directories: ["/mnt/library"],
    };

    vi.mocked(storageService.getVideos).mockReturnValue([
      {
        id: "missing-mount-video",
        title: "Missing Mount",
        videoPath: "mount:/mnt/library/missing.mp4",
        fileSize: "200",
      },
    ] as any);

    vi.mocked(fs.pathExists).mockImplementation(async (target: any) => {
      const value = String(target);
      return value === "/mnt/library";
    });

    vi.mocked(fs.readdir).mockImplementation(async (target: any) => {
      if (String(target) === "/mnt/library") {
        return [
          {
            name: "new.mp4",
            isDirectory: () => false,
            isSymbolicLink: () => false,
          },
        ] as any;
      }
      return [] as any;
    });

    vi.mocked(fs.stat).mockResolvedValue({
      size: 100,
      birthtime: new Date("2024-01-01T00:00:00.000Z"),
    } as any);

    await scanMountDirectories(req as Request, res as Response);

    expect(execFileSafe).toHaveBeenCalled();
    expect(storageService.saveVideo).toHaveBeenCalledWith(
      expect.objectContaining({
        videoPath: "mount:/mnt/library/new.mp4",
        videoFilename: "new.mp4",
        duration: "61",
        fileSize: "100",
      }),
      { statisticsReason: "scan" }
    );
    expect(storageService.deleteVideo).toHaveBeenCalledWith("missing-mount-video");
    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({
      addedCount: 1,
      deletedCount: 1,
      scannedDirectories: 1,
    });
    expect(execFileSafe).toHaveBeenCalledWith(
      "ffmpeg",
      expect.arrayContaining(["-nostdin", "-y", "-update", "1"]),
      expect.objectContaining({ timeout: 30000 })
    );
    expect(execFileSafe).toHaveBeenCalledWith(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        "/mnt/library/new.mp4",
      ],
      expect.objectContaining({ timeout: 15000 })
    );
  });

  it("scanMountDirectories still saves videos when small thumbnail generation fails", async () => {
    req.body = {
      directories: ["/mnt/library"],
    };

    vi.mocked(storageService.getVideos).mockReturnValue([] as any);

    vi.mocked(fs.pathExists).mockImplementation(async (target: any) => {
      const value = String(target);
      return value === "/mnt/library" || value === path.join(IMAGES_DIR, "new.jpg");
    });

    vi.mocked(fs.readdir).mockImplementation(async (target: any) => {
      if (String(target) === "/mnt/library") {
        return [
          {
            name: "new.mp4",
            isDirectory: () => false,
            isSymbolicLink: () => false,
          },
        ] as any;
      }
      return [] as any;
    });

    vi.mocked(fs.stat).mockResolvedValue({
      size: 100,
      birthtime: new Date("2024-01-01T00:00:00.000Z"),
    } as any);

    vi.mocked(regenerateSmallThumbnailForThumbnailPath).mockRejectedValueOnce(
      new Error("EACCES: permission denied")
    );

    await scanMountDirectories(req as Request, res as Response);

    expect(regenerateSmallThumbnailForThumbnailPath).toHaveBeenCalledWith(
      "/images/new.jpg"
    );
    expect(storageService.saveVideo).toHaveBeenCalledWith(
      expect.objectContaining({
        videoPath: "mount:/mnt/library/new.mp4",
        thumbnailFilename: "new.jpg",
        thumbnailPath: "/images/new.jpg",
      }),
      { statisticsReason: "scan" }
    );
    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({
      addedCount: 1,
      deletedCount: 0,
      scannedDirectories: 1,
    });
  });

  it("scanMountDirectories removes failed ffmpeg thumbnails before saving the video", async () => {
    req.body = {
      directories: ["/mnt/library"],
    };

    vi.mocked(storageService.getVideos).mockReturnValue([] as any);

    const existingPaths = new Set<string>([
      "/mnt/library",
      path.join(IMAGES_DIR, ".scan-11111111-1111-1111-1111-111111111111.jpg"),
    ]);

    vi.mocked(fs.pathExists).mockImplementation(async (target: any) =>
      existingPaths.has(String(target))
    );
    vi.mocked(imagePathExists).mockImplementation(async (target: any) =>
      existingPaths.has(String(target))
    );
    vi.mocked(removeImagePath).mockImplementation(async (target: any) => {
      existingPaths.delete(String(target));
    });

    vi.mocked(fs.readdir).mockImplementation(async (target: any) => {
      if (String(target) === "/mnt/library") {
        return [
          {
            name: "new.mp4",
            isDirectory: () => false,
            isSymbolicLink: () => false,
          },
        ] as any;
      }
      return [] as any;
    });

    vi.mocked(fs.stat).mockResolvedValue({
      size: 100,
      birthtime: new Date("2024-01-01T00:00:00.000Z"),
    } as any);

    vi.mocked(execFileSafe).mockImplementation(async (command: string) => {
      if (command === "ffmpeg") {
        throw new Error("ffmpeg timed out");
      }

      return { stdout: "61", stderr: "" } as any;
    });

    await scanMountDirectories(req as Request, res as Response);

    expect(removeImagePath).toHaveBeenCalledWith(
      path.join(IMAGES_DIR, ".scan-11111111-1111-1111-1111-111111111111.jpg")
    );
    expect(storageService.saveVideo).toHaveBeenCalledWith(
      expect.objectContaining({
        videoPath: "mount:/mnt/library/new.mp4",
        thumbnailFilename: undefined,
        thumbnailPath: undefined,
        thumbnailUrl: undefined,
      }),
      { statisticsReason: "scan" }
    );
    expect(status).toHaveBeenCalledWith(200);
  });

  it("drops the quality variants of a file whose content changed, and only of that file", async () => {
    req.body = { directories: ["/mnt/library"] };
    vi.mocked(storageService.getVideos).mockReturnValue([
      { id: "changed-video", title: "Changed", videoPath: "mount:/mnt/library/changed.mp4", fileSize: "200" },
      { id: "same-video", title: "Same", videoPath: "mount:/mnt/library/same.mp4", fileSize: "100" },
    ] as any);
    vi.mocked(fs.pathExists).mockImplementation(async (target: any) => String(target) === "/mnt/library");
    vi.mocked(fs.readdir).mockImplementation(async (target: any) =>
      String(target) === "/mnt/library"
        ? ([
            { name: "changed.mp4", isDirectory: () => false, isSymbolicLink: () => false },
            { name: "same.mp4", isDirectory: () => false, isSymbolicLink: () => false },
          ] as any)
        : ([] as any)
    );
    vi.mocked(fs.stat).mockResolvedValue({ size: 100, birthtime: new Date("2024-01-01T00:00:00.000Z") } as any);

    await scanMountDirectories(req as Request, res as Response);

    expect(storageService.saveVideo).toHaveBeenCalledWith(
      expect.objectContaining({ id: "changed-video", fileSize: "100" }),
      { statisticsReason: "scan" }
    );
    expect(removeVariantsForVideo).toHaveBeenCalledTimes(1);
    expect(removeVariantsForVideo).toHaveBeenCalledWith("changed-video");
  });

  it("scanMountDirectories does not delete local /videos records when scanning a separate mount path", async () => {
    req.body = {
      directories: ["/mnt/remote"],
    };

    vi.mocked(storageService.getVideos).mockReturnValue([
      {
        id: "local-video",
        title: "Local Video",
        videoPath: "/videos/local-video.mp4",
        fileSize: "200",
      },
    ] as any);

    vi.mocked(fs.pathExists).mockImplementation(async (target: any) => {
      return String(target) === "/mnt/remote";
    });
    vi.mocked(fs.readdir).mockResolvedValue([] as any);

    await scanMountDirectories(req as Request, res as Response);

    expect(storageService.deleteVideo).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({
      addedCount: 0,
      deletedCount: 0,
      scannedDirectories: 1,
    });
  });

  it("scanMountDirectories rejects directories that overlap the local videos directory", async () => {
    req.body = {
      directories: [VIDEOS_DIR, path.dirname(VIDEOS_DIR)],
    };

    await scanMountDirectories(req as Request, res as Response);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "Invalid mount directories detected (must be absolute safe paths)",
        invalidDirectories: [VIDEOS_DIR, path.dirname(VIDEOS_DIR)],
      })
    );
    expect(storageService.saveVideo).not.toHaveBeenCalled();
  });

  it("scanFiles skips entries outside directory, symlinks and non-video extensions", async () => {
    vi.mocked(storageService.getVideos).mockReturnValue([] as any);

    vi.mocked(fs.pathExists).mockResolvedValue(true as any);
    vi.mocked(isPathWithinDirectory).mockImplementation((target: string) => {
      return !String(target).includes("outside");
    });
    vi.mocked(fs.readdir).mockImplementation(async (target: any) => {
      if (String(target) === VIDEOS_DIR) {
        return [
          {
            name: "../outside.mp4",
            isDirectory: () => false,
            isSymbolicLink: () => false,
          },
          {
            name: "link.mp4",
            isDirectory: () => false,
            isSymbolicLink: () => true,
          },
          {
            name: "note.txt",
            isDirectory: () => false,
            isSymbolicLink: () => false,
          },
        ] as any;
      }
      return [] as any;
    });

    await scanFiles(req as Request, res as Response);

    expect(storageService.saveVideo).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({ addedCount: 0, deletedCount: 0 });
  });

  it("scanFiles skips 0-byte videos", async () => {
    vi.mocked(storageService.getVideos).mockReturnValue([] as any);
    vi.mocked(fs.pathExists).mockResolvedValue(true as any);
    vi.mocked(fs.readdir).mockImplementation(async () => {
      return [
        {
          name: "zero.mp4",
          isDirectory: () => false,
          isSymbolicLink: () => false,
        },
      ] as any;
    });
    vi.mocked(fs.stat).mockResolvedValue({
      size: 0,
      birthtime: new Date("2024-01-01T00:00:00.000Z"),
    } as any);

    await scanFiles(req as Request, res as Response);

    expect(storageService.saveVideo).not.toHaveBeenCalled();
    expect(json).toHaveBeenCalledWith({ addedCount: 0, deletedCount: 0 });
  });

  it("scanFiles should still save video and create collection when TMDB scraping fails", async () => {
    vi.mocked(storageService.getVideos).mockReturnValue([] as any);
    vi.mocked(storageService.getCollections).mockReturnValue([] as any);
    vi.mocked(scrapeMetadataFromTMDB).mockRejectedValue(
      new Error("tmdb unavailable")
    );
    vi.mocked(fs.pathExists).mockResolvedValue(true as any);
    vi.mocked(fs.readdir).mockImplementation(async (target: any) => {
      const current = String(target);
      if (current === VIDEOS_DIR) {
        return [
          {
            name: "Action",
            isDirectory: () => true,
            isSymbolicLink: () => false,
          },
        ] as any;
      }
      if (current === path.join(VIDEOS_DIR, "Action")) {
        return [
          {
            name: "movie.mp4",
            isDirectory: () => false,
            isSymbolicLink: () => false,
          },
        ] as any;
      }
      return [] as any;
    });
    vi.mocked(fs.stat).mockResolvedValue({
      size: 2048,
      birthtime: new Date("2020-02-02T00:00:00.000Z"),
    } as any);
    vi.mocked(execFileSafe).mockResolvedValue({ stdout: "88", stderr: "" } as any);

    await scanFiles(req as Request, res as Response);

    expect(storageService.saveVideo).toHaveBeenCalledWith(
      expect.objectContaining({
        videoFilename: "movie.mp4",
        videoPath: "/videos/Action/movie.mp4",
      }),
      { statisticsReason: "scan" }
    );
    expect(storageService.saveCollection).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Action",
        name: "Action",
      })
    );
    const savedCollection = vi.mocked(storageService.saveCollection).mock.calls[0][0] as any;
    expect(storageService.addVideoToCollection).toHaveBeenCalledWith(
      savedCollection.id,
      expect.any(String),
      // Local scans keep the legacy relocation behaviour; only mount scans opt out.
      undefined
    );
    expect(status).toHaveBeenCalledWith(200);
  });

  it("scanFiles continues when local safe path resolution fails", async () => {
    vi.mocked(storageService.getVideos).mockReturnValue([] as any);
    vi.mocked(fs.pathExists).mockResolvedValue(true as any);
    vi.mocked(resolveSafePath).mockImplementation((target: string) => {
      if (String(target).endsWith(".mp4")) {
        throw new Error("unsafe local path");
      }
      return target;
    });
    vi.mocked(fs.readdir).mockResolvedValue([
      {
        name: "safe.mp4",
        isDirectory: () => false,
        isSymbolicLink: () => false,
      },
    ] as any);
    vi.mocked(fs.stat).mockResolvedValue({
      size: 1024,
      birthtime: new Date("2021-01-01T00:00:00.000Z"),
    } as any);

    await scanFiles(req as Request, res as Response);

    expect(storageService.saveVideo).toHaveBeenCalledWith(
      expect.objectContaining({
        videoFilename: "safe.mp4",
      }),
      { statisticsReason: "scan" }
    );
  });

  it("scanMountDirectories handles missing directories and malformed existing mount paths", async () => {
    req.body = {
      directories: ["/mnt/missing"],
    };
    vi.mocked(storageService.getVideos).mockReturnValue([
      {
        id: "no-path",
        title: "No Path",
      },
      {
        id: "malformed",
        title: "Malformed",
        videoPath: "mount:\0bad-path",
      },
      {
        id: "outside",
        title: "Outside",
        videoPath: "mount:/mnt/other/video.mp4",
      },
    ] as any);
    vi.mocked(fs.pathExists).mockResolvedValue(false as any);

    await scanMountDirectories(req as Request, res as Response);

    // A mount record the scan did not reach is dropped even though it sits
    // outside every configured directory - that is how removing a directory
    // from the setting cleans up its videos. Non-mount records are untouched.
    expect(storageService.deleteVideo).toHaveBeenCalledWith("outside");
    expect(storageService.deleteVideo).not.toHaveBeenCalledWith("no-path");
    expect(status).toHaveBeenCalledWith(200);
    // Both unreachable mount records go: the one outside every configured
    // directory, and the one whose stored path can never resolve on disk.
    expect(json).toHaveBeenCalledWith({
      addedCount: 0,
      deletedCount: 2,
      scannedDirectories: 1,
    });
  });

  it("scanMountDirectories rejects null-byte paths in request", async () => {
    req.body = {
      directories: ["/mnt/\0bad"],
    };

    await scanMountDirectories(req as Request, res as Response);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "Invalid mount directories detected (must be absolute safe paths)",
      })
    );
  });
});
