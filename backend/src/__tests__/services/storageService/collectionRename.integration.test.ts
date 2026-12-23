import fs from "fs-extra";
import path from "path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// Renaming a collection renames its folder. These tests run the real rename on
// real files, for the cases where that folder is not the collection's alone.

const testPaths = vi.hoisted(() => {
  const fs = require("fs-extra") as typeof import("fs-extra");
  const os = require("os") as typeof import("os");
  const path = require("path") as typeof import("path");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mytube-col-rename-"));

  return {
    root,
    videos: path.join(root, "videos"),
    images: path.join(root, "images"),
    imagesSmall: path.join(root, "images-small"),
    avatars: path.join(root, "avatars"),
    subtitles: path.join(root, "subtitles"),
    uploads: path.join(root, "uploads"),
    data: path.join(root, "data"),
  };
});

vi.mock("../../../config/paths", () => ({
  AVATARS_DIR: testPaths.avatars,
  DATA_DIR: testPaths.data,
  IMAGES_DIR: testPaths.images,
  IMAGES_SMALL_DIR: testPaths.imagesSmall,
  SUBTITLES_DIR: testPaths.subtitles,
  UPLOADS_DIR: testPaths.uploads,
  VIDEOS_DIR: testPaths.videos,
}));

vi.mock("../../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock("../../../services/storageService/settings", () => ({
  getSettings: () => ({}),
  invalidateSettingsCache: vi.fn(),
}));

const store = vi.hoisted(() => ({
  videos: new Map<string, any>(),
  collection: { id: "col-1", name: "", title: "", videos: [] as string[] },
  failUpdateOf: null as string | null,
}));

// Like the real database, a failed transaction leaves no change behind.
vi.mock("../../../db", () => ({
  db: {
    transaction: (run: () => unknown) => {
      const before = structuredClone({
        videos: store.videos,
        collection: store.collection,
      });
      try {
        return run();
      } catch (error) {
        Object.assign(store, before);
        throw error;
      }
    },
  },
}));

vi.mock("../../../services/storageService/videos", () => ({
  getVideos: () => Array.from(store.videos.values()),
  getArtifactOwners: () => Array.from(store.videos.values()),
  getVideoById: (id: string) => store.videos.get(id),
  updateVideo: (id: string, updates: Record<string, unknown>) => {
    if (id === store.failUpdateOf) {
      throw new Error("database is locked");
    }
    store.videos.set(id, { ...store.videos.get(id), ...updates });
    return store.videos.get(id);
  },
  deleteVideo: vi.fn(),
}));

vi.mock("../../../services/storageService/collectionRepository", () => ({
  getCollections: () => [store.collection],
  getCollectionById: () => store.collection,
  getCollectionByName: () => undefined,
  atomicUpdateCollection: (_id: string, update: any) => update(store.collection),
}));

const smallThumbnailMove = vi.hoisted(() => vi.fn());

vi.mock("../../../services/thumbnailMirrorService", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../../services/thumbnailMirrorService")
  >()),
  moveSmallThumbnailMirrorSync: smallThumbnailMove,
}));

const failingMove = vi.hoisted(() => ({ source: null as string | null }));

vi.mock(
  "../../../services/filenameTemplate/outputPathAllocator",
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import("../../../services/filenameTemplate/outputPathAllocator")
      >();
    return {
      ...actual,
      moveOutputFamilyWithJournalSync: (
        ...args: Parameters<typeof actual.moveOutputFamilyWithJournalSync>
      ) => {
        if (failingMove.source && args[0][0].from.endsWith(failingMove.source)) {
          throw new Error("disk error");
        }
        return actual.moveOutputFamilyWithJournalSync(...args);
      },
    };
  }
);

import { setOutputPathAllocatorVideoProviderForTests } from "../../../services/filenameTemplate/outputPathAllocator";
import { renameCollection } from "../../../services/storageService/collections";

/** A library video with a thumbnail and a subtitle, named after its id. */
function addVideo(id: string, dir: string, stem = id): void {
  fs.outputFileSync(path.join(testPaths.videos, dir, `${stem}.mp4`), id);
  fs.outputFileSync(path.join(testPaths.images, dir, `${stem}.jpg`), id);
  fs.outputFileSync(path.join(testPaths.subtitles, dir, `${stem}.en.vtt`), id);
  store.videos.set(id, {
    id,
    title: id,
    sourceUrl: `https://www.youtube.com/watch?v=${id}`,
    videoFilename: `${stem}.mp4`,
    videoPath: `/videos/${dir}/${stem}.mp4`,
    thumbnailFilename: `${stem}.jpg`,
    thumbnailPath: `/images/${dir}/${stem}.jpg`,
    subtitles: [
      {
        language: "en",
        filename: `${stem}.en.vtt`,
        path: `/subtitles/${dir}/${stem}.en.vtt`,
      },
    ],
    createdAt: "2024-01-01T00:00:00.000Z",
  });
}

function startCollection(name: string, videos: string[]): void {
  store.collection = { id: "col-1", name, title: name, videos };
}

/** Every stored path must lead to that video's own files. */
function expectAllFilesReachable(): void {
  for (const video of store.videos.values()) {
    for (const webPath of [
      video.videoPath,
      video.thumbnailPath,
      video.subtitles[0].path,
    ]) {
      const file = path.join(testPaths.root, webPath);
      expect(fs.existsSync(file), `${video.id}: ${webPath}`).toBe(true);
      expect(fs.readFileSync(file, "utf8")).toBe(video.id);
    }
  }
}

describe("renameCollection on real files", () => {
  beforeEach(() => {
    fs.emptyDirSync(testPaths.root);
    for (const dir of Object.values(testPaths)) {
      fs.ensureDirSync(dir);
    }
    store.videos.clear();
    failingMove.source = null;
    store.failUpdateOf = null;
    smallThumbnailMove.mockReset();
    setOutputPathAllocatorVideoProviderForTests(() =>
      Array.from(store.videos.values())
    );
  });

  afterAll(() => {
    setOutputPathAllocatorVideoProviderForTests(null);
    fs.removeSync(testPaths.root);
  });

  it("renames the whole folder when only the collection uses it", () => {
    addVideo("member", "Old");
    addVideo("nested-member", "Old/Season 01");
    fs.outputFileSync(path.join(testPaths.videos, "Old/notes.txt"), "notes");
    startCollection("Old", ["member", "nested-member"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expectAllFilesReachable();
    expect(store.videos.get("member").videoPath).toBe("/videos/New/member.mp4");
    expect(store.videos.get("nested-member").videoPath).toBe(
      "/videos/New/Season 01/nested-member.mp4"
    );
    expect(fs.existsSync(path.join(testPaths.videos, "New/notes.txt"))).toBe(true);
    expect(fs.existsSync(path.join(testPaths.videos, "Old"))).toBe(false);
  });

  it("keeps both sides when the new name's folder already has the same subfolder", () => {
    addVideo("member", "Old/Season 01");
    addVideo("resident", "New/Season 01");
    startCollection("Old", ["member"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expectAllFilesReachable();
    expect(store.videos.get("member").videoPath).toBe(
      "/videos/New/Season 01/member.mp4"
    );
    expect(fs.existsSync(path.join(testPaths.videos, "Old"))).toBe(false);
  });

  it("keeps both files when the new name's folder already has the same file name", () => {
    addVideo("member", "Old", "episode");
    addVideo("resident", "New", "episode");
    startCollection("Old", ["member"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expectAllFilesReachable();
    expect(store.videos.get("resident").videoPath).toBe("/videos/New/episode.mp4");
    expect(store.videos.get("member").videoPath).toMatch(/^\/videos\/New\//);
  });

  it("leaves videos of others in the old folder", () => {
    addVideo("member", "Old");
    addVideo("outsider", "Old/Season 01");
    startCollection("Old", ["member"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expectAllFilesReachable();
    expect(store.videos.get("member").videoPath).toBe("/videos/New/member.mp4");
    expect(store.videos.get("outsider").videoPath).toBe(
      "/videos/Old/Season 01/outsider.mp4"
    );
  });

  it("keeps every video playable when a move fails, and finishes on retry", () => {
    addVideo("first", "Old");
    addVideo("second", "Old");
    addVideo("resident", "New");
    startCollection("Old", ["first", "second"]);

    failingMove.source = "second.mp4";
    expect(() => renameCollection("col-1", "New")).toThrow(/Failed to rename/);
    expect(store.collection.name).toBe("Old");
    expectAllFilesReachable();

    failingMove.source = null;
    expect(renameCollection("col-1", "New")?.name).toBe("New");
    expectAllFilesReachable();
    expect(store.videos.get("second").videoPath).toBe("/videos/New/second.mp4");
  });

  it("moves a video back when its record cannot be saved, and finishes on retry", () => {
    addVideo("member", "Old");
    addVideo("resident", "New");
    startCollection("Old", ["member"]);

    store.failUpdateOf = "member";
    expect(() => renameCollection("col-1", "New")).toThrow(/Failed to rename/);
    expectAllFilesReachable();

    store.failUpdateOf = null;
    expect(renameCollection("col-1", "New")?.name).toBe("New");
    expectAllFilesReachable();
    expect(store.videos.get("member").videoPath).toBe("/videos/New/member.mp4");
  });

  it("puts the folders back when one of them cannot be renamed", () => {
    addVideo("member", "Old");
    startCollection("Old", ["member"]);
    const realMove = fs.moveSync.bind(fs);
    const move = vi.spyOn(fs, "moveSync").mockImplementation((...args) => {
      if (String(args[0]) === path.join(testPaths.subtitles, "Old")) {
        throw new Error("EACCES");
      }
      realMove(...args);
    });

    expect(() => renameCollection("col-1", "New")).toThrow(/Failed to rename/);
    move.mockRestore();

    expect(store.collection.name).toBe("Old");
    expectAllFilesReachable();

    expect(renameCollection("col-1", "New")?.name).toBe("New");
    expectAllFilesReachable();
  });

  it("finishes a whole-folder rename on retry when a record could not be saved", () => {
    addVideo("first", "Old");
    addVideo("second", "Old");
    startCollection("Old", ["first", "second"]);

    store.failUpdateOf = "second";
    expect(() => renameCollection("col-1", "New")).toThrow("database is locked");
    expect(store.collection.name).toBe("Old");
    expectAllFilesReachable();

    // The retry may use another name.
    store.failUpdateOf = null;
    expect(renameCollection("col-1", "Other")?.name).toBe("Other");
    expectAllFilesReachable();
    expect(store.videos.get("second").videoPath).toBe("/videos/Other/second.mp4");
  });

  it("gives a moved video its own stem when another one has it with another extension", () => {
    // Both would otherwise write their media server files to "clip.nfo".
    for (const [id, file] of [["member", "Old/clip.mp4"], ["resident", "New/clip.mkv"]]) {
      fs.outputFileSync(path.join(testPaths.videos, file), id);
      store.videos.set(id, {
        id,
        title: id,
        videoFilename: path.basename(file),
        videoPath: `/videos/${file}`,
        createdAt: "2024-01-01T00:00:00.000Z",
      });
    }
    startCollection("Old", ["member"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    const { videoPath } = store.videos.get("member");
    expect(videoPath).toMatch(/^\/videos\/New\/clip.+\.mp4$/);
    expect(fs.readFileSync(path.join(testPaths.root, videoPath), "utf8")).toBe("member");
    expect(store.videos.get("resident").videoPath).toBe("/videos/New/clip.mkv");
  });

  it("saves the new paths even when the small thumbnail cannot be moved", () => {
    addVideo("member", "Old");
    addVideo("resident", "New");
    startCollection("Old", ["member"]);
    smallThumbnailMove.mockImplementation(() => {
      throw new Error("EACCES");
    });

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expectAllFilesReachable();
    expect(store.videos.get("member").videoPath).toBe("/videos/New/member.mp4");
  });

  it.each([
    ["outside the old folder", "/images/shared.jpg"],
    ["in the old folder", "/images/Old/shared.jpg"],
  ])("leaves a thumbnail %s in place when several videos use it", (_where, shared) => {
    fs.outputFileSync(path.join(testPaths.root, shared), "shared");
    for (const [id, dir] of [["member", "Old"], ["second", "Old"], ["outsider", "Else"]]) {
      addVideo(id, dir);
      Object.assign(store.videos.get(id), {
        thumbnailPath: shared,
        thumbnailFilename: "shared.jpg",
      });
    }
    addVideo("resident", "New");
    startCollection("Old", ["member", "second"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expect(store.videos.get("member").videoPath).toBe("/videos/New/member.mp4");
    for (const id of ["member", "second", "outsider"]) {
      expect(store.videos.get(id).thumbnailPath).toBe(shared);
    }
    expect(fs.existsSync(path.join(testPaths.root, shared))).toBe(true);
  });

  it("does not take another video's file for a member whose own file is missing", () => {
    addVideo("ghost", "Old/Season 01", "episode");
    fs.removeSync(path.join(testPaths.videos, "Old/Season 01/episode.mp4"));
    addVideo("outsider", "Old", "episode");
    startCollection("Old", ["ghost"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    store.videos.delete("ghost");
    expectAllFilesReachable();
    expect(store.videos.get("outsider").videoPath).toBe("/videos/Old/episode.mp4");
  });

  it("leaves videos of a collection whose name differs only in letter case", () => {
    // On a case-insensitive disk both collections use one folder.
    addVideo("outsider", "Old");
    addVideo("member", "old");
    startCollection("old", ["member"]);

    expect(renameCollection("col-1", "New")?.name).toBe("New");

    expectAllFilesReachable();
    expect(store.videos.get("member").videoPath).toBe("/videos/New/member.mp4");
  });

  it.each([
    ["is shared", ["member"]],
    ["is the collection's alone", ["member", "neighbour"]],
  ])(
    "moves a member stored under another letter case when the folder %s",
    (_case, members) => {
      addVideo("neighbour", "Old");
      const isOneFolder = fs.existsSync(path.join(testPaths.videos, "old"));
      addVideo("member", "old");
      startCollection("Old", members);

      expect(renameCollection("col-1", "New")?.name).toBe("New");

      expectAllFilesReachable();
      // On a case-sensitive disk "old" is some other folder, so it stays.
      expect(store.videos.get("member").videoPath).toBe(
        isOneFolder ? "/videos/New/member.mp4" : "/videos/old/member.mp4"
      );
    }
  );

  it("keeps the files when only the letter case changes", () => {
    // On a case-insensitive disk both names are the same folder.
    addVideo("member", "My Show");
    startCollection("My Show", ["member"]);

    expect(renameCollection("col-1", "my show")?.name).toBe("my show");

    expectAllFilesReachable();
    expect(fs.readdirSync(testPaths.videos)).toEqual(["my show"]);
  });
});
