import fs from "fs-extra";
import path from "path";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A process that is killed while it moves a video's files runs no cleanup. These
// tests run the real moves on real files, keep a copy of the disk and the
// library as they are at one moment, and start again from that copy.

const testPaths = vi.hoisted(() => {
  const fs = require("fs-extra") as typeof import("fs-extra");
  const os = require("os") as typeof import("os");
  const path = require("path") as typeof import("path");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mytube-move-recovery-"));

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

const library = vi.hoisted(() => ({
  videos: {} as Record<string, any>,
  collection: { id: "col-1", name: "Old", title: "Old", videos: [] as string[] },
  beforeSave: null as (() => void) | null,
  afterSave: null as (() => void) | null,
  readError: null as Error | null,
}));

vi.mock("../../../services/storageService/videos", () => ({
  getVideos: () => Object.values(library.videos),
  getArtifactOwners: () => {
    if (library.readError) throw library.readError;
    return Object.values(library.videos);
  },
  getVideoById: (id: string) => library.videos[id],
  updateVideo: (id: string, updates: Record<string, unknown>) => {
    library.beforeSave?.();
    library.videos[id] = { ...library.videos[id], ...updates };
    library.afterSave?.();
    return library.videos[id];
  },
  deleteVideo: vi.fn(),
}));

vi.mock("../../../services/storageService/collectionRepository", () => ({
  getCollections: () => [library.collection],
  getCollectionById: () => library.collection,
  getCollectionByName: () => undefined,
  appendVideoToCollection: (_id: string, videoId: string) => {
    library.collection.videos = [...library.collection.videos, videoId];
    return library.collection;
  },
  atomicUpdateCollection: (_id: string, update: any) =>
    update(library.collection),
  deleteCollection: () => true,
}));

import { recoverInterruptedMoves } from "../../../services/filenameTemplate/interruptedMoveRecovery";
import {
  replaceOwnedFileWithBackupSync,
  setOutputPathAllocatorVideoProviderForTests,
} from "../../../services/filenameTemplate/outputPathAllocator";
import {
  addVideoToCollection,
  deleteCollectionWithFiles,
  renameCollection,
} from "../../../services/storageService/collections";

const JOURNAL_DIR = path.join(testPaths.data, "output-family-journals");
const SNAPSHOT_DIR = `${testPaths.root}-snapshot`;

function addVideo(id: string, dir: string): void {
  const at = (extension: string) => path.posix.join("/", dir, `${id}${extension}`);
  fs.outputFileSync(path.join(testPaths.videos, at(".mp4")), id);
  fs.outputFileSync(path.join(testPaths.images, at(".jpg")), id);
  fs.outputFileSync(path.join(testPaths.subtitles, at(".en.vtt")), id);
  library.videos[id] = {
    id,
    title: id,
    videoFilename: `${id}.mp4`,
    videoPath: `/videos${at(".mp4")}`,
    thumbnailFilename: `${id}.jpg`,
    thumbnailPath: `/images${at(".jpg")}`,
    subtitles: [
      { language: "en", filename: `${id}.en.vtt`, path: `/subtitles${at(".en.vtt")}` },
    ],
    createdAt: "2024-01-01T00:00:00.000Z",
  };
}

function expectAllFilesReachable(): void {
  for (const video of Object.values(library.videos)) {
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

function journals(): string[] {
  return fs.existsSync(JOURNAL_DIR) ? fs.readdirSync(JOURNAL_DIR) : [];
}

function writeJournal(name: string, content: unknown): void {
  fs.outputFileSync(
    path.join(JOURNAL_DIR, name),
    typeof content === "string" ? content : JSON.stringify(content)
  );
}

type Moment = "before the first move" | "after the first move" | "before the save" | "after the save";

/** Runs the operation, then puts disk and library back to how they were at `moment`. */
function killDuring(moment: Moment, operation: () => void): void {
  let saved: string | null = null;
  const capture = () => {
    if (saved !== null) return;
    fs.copySync(testPaths.root, SNAPSHOT_DIR);
    saved = JSON.stringify({
      videos: library.videos,
      collection: library.collection,
    });
  };

  const realMove = fs.moveSync.bind(fs);
  const moveSpy = vi.spyOn(fs, "moveSync").mockImplementation((...args) => {
    if (moment === "before the first move") capture();
    realMove(...args);
    if (moment === "after the first move") capture();
  });
  if (moment === "before the save") library.beforeSave = capture;
  if (moment === "after the save") library.afterSave = capture;

  operation();

  moveSpy.mockRestore();
  library.beforeSave = null;
  library.afterSave = null;
  if (saved === null) throw new Error(`The operation never reached: ${moment}`);
  fs.emptyDirSync(testPaths.root);
  fs.copySync(SNAPSHOT_DIR, testPaths.root);
  // A name reserved by a dead process counts as free, but this one is alive.
  fs.removeSync(path.join(testPaths.data, "output-path-reservations"));
  Object.assign(library, JSON.parse(saved));
}

describe("recoverInterruptedMoves", () => {
  beforeEach(() => {
    fs.emptyDirSync(testPaths.root);
    fs.removeSync(SNAPSHOT_DIR);
    for (const dir of Object.values(testPaths)) {
      fs.ensureDirSync(dir);
    }
    library.videos = {};
    library.collection = { id: "col-1", name: "Old", title: "Old", videos: [] };
    library.readError = null;
    setOutputPathAllocatorVideoProviderForTests(() => Object.values(library.videos));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(() => {
    setOutputPathAllocatorVideoProviderForTests(null);
    fs.removeSync(testPaths.root);
    fs.removeSync(SNAPSHOT_DIR);
  });

  const operations: Array<[string, () => () => void]> = [
    [
      "renaming a collection",
      () => {
        addVideo("member", "Old");
        addVideo("resident", "New");
        library.collection.videos = ["member"];
        return () => renameCollection("col-1", "New");
      },
    ],
    [
      "joining a collection",
      () => {
        addVideo("member", "");
        return () => addVideoToCollection("col-1", "member");
      },
    ],
    [
      "deleting a collection",
      () => {
        addVideo("member", "Old");
        library.collection.videos = ["member"];
        return () => deleteCollectionWithFiles("col-1");
      },
    ],
  ];
  const moments: Moment[] = [
    "before the first move",
    "after the first move",
    "before the save",
    "after the save",
  ];

  it.each(
    operations.flatMap(([name, prepare]) =>
      moments.map((moment) => [name, moment, prepare] as const)
    )
  )("makes videos playable again after a kill while %s, %s", (_name, moment, prepare) => {
    killDuring(moment, prepare());
    expect(journals()).toHaveLength(1);

    recoverInterruptedMoves();

    expectAllFilesReachable();
    expect(journals()).toEqual([]);
  });

  it("lets a killed rename be finished afterwards", () => {
    const rename = operations[0][1]();
    killDuring("before the save", rename);

    recoverInterruptedMoves();
    rename();

    expectAllFilesReachable();
    expect(library.collection.name).toBe("New");
    expect(library.videos.member.videoPath).toBe("/videos/New/member.mp4");
  });

  it("restores the old file when a replacement was cut off", () => {
    addVideo("member", "Old");
    const destination = path.join(testPaths.videos, "Old/member.mp4");
    const download = path.join(testPaths.videos, "download.mp4");
    fs.outputFileSync(download, "replacement");

    // The old file has just been set aside when the process stops.
    const realRename = fs.renameSync.bind(fs);
    let stopped = false;
    vi.spyOn(fs, "renameSync").mockImplementation((from, to) => {
      realRename(from, to);
      if (String(from) === destination && !stopped) {
        stopped = true;
        fs.copySync(testPaths.root, SNAPSHOT_DIR);
      }
    });
    replaceOwnedFileWithBackupSync(
      download,
      testPaths.videos,
      destination,
      testPaths.videos,
      "member"
    );
    vi.restoreAllMocks();
    expect(stopped).toBe(true);
    fs.emptyDirSync(testPaths.root);
    fs.copySync(SNAPSHOT_DIR, testPaths.root);
    expect(fs.existsSync(destination)).toBe(false);

    recoverInterruptedMoves();

    expectAllFilesReachable();
    expect(journals()).toEqual([]);
  });

  it.each([
    ["removes the old file once the new one is in place", null],
    ["keeps the old file when the new one looks incomplete", "repl"],
  ])("%s", (_name, damagedContent) => {
    addVideo("member", "Old");
    const destination = path.join(testPaths.videos, "Old/member.mp4");
    const download = path.join(testPaths.videos, "download.mp4");
    fs.outputFileSync(download, "replacement");

    // The process stops right before it removes the old file.
    const realUnlink = fs.unlinkSync.bind(fs);
    vi.spyOn(fs, "unlinkSync").mockImplementation((target) => {
      if (path.basename(String(target)).startsWith(".mytube-replace-backup")) {
        fs.copySync(testPaths.root, SNAPSHOT_DIR);
      }
      realUnlink(target);
    });
    replaceOwnedFileWithBackupSync(
      download,
      testPaths.videos,
      destination,
      testPaths.videos,
      "member"
    );
    vi.restoreAllMocks();
    fs.emptyDirSync(testPaths.root);
    fs.copySync(SNAPSHOT_DIR, testPaths.root);
    if (damagedContent) fs.writeFileSync(destination, damagedContent);
    const backups = () =>
      fs
        .readdirSync(path.join(testPaths.videos, "Old"))
        .filter((name) => name.startsWith(".mytube-replace-backup"));
    expect(backups()).toHaveLength(1);

    recoverInterruptedMoves();

    expect(fs.readFileSync(destination, "utf8")).toBe(damagedContent ?? "replacement");
    expect(backups()).toHaveLength(damagedContent ? 1 : 0);
    expect(journals()).toHaveLength(damagedContent ? 1 : 0);
  });

  it("never leaves half a file at the recorded path when it is stopped as well", () => {
    killDuring("before the save", operations[1][1]());
    const recorded = path.join(testPaths.root, library.videos.member.videoPath);

    // Every folder is a disk of its own, as a mounted video folder can be, so
    // the file has to be copied. The process stops halfway through that.
    const realRename = fs.renameSync.bind(fs);
    vi.spyOn(fs, "renameSync").mockImplementation((from, to) => {
      if (path.dirname(String(from)) !== path.dirname(String(to))) {
        throw Object.assign(new Error("EXDEV"), { code: "EXDEV" });
      }
      realRename(from, to);
    });
    const copy = vi.spyOn(fs, "copyFileSync").mockImplementation((_from, to) => {
      fs.writeFileSync(String(to), "mem");
      throw new Error("stopped");
    });
    recoverInterruptedMoves();
    copy.mockRestore();

    expect(fs.existsSync(recorded)).toBe(false);
    expect(journals()).toHaveLength(1);

    recoverInterruptedMoves();
    expectAllFilesReachable();
    expect(journals()).toEqual([]);
    expect(fs.readdirSync(path.dirname(recorded)).filter((name) => /recovery|staging/.test(name))).toEqual([]);
  });

  it("recovers a move between names that only look alike", () => {
    // Shared-file checks treat these as one name, as they do "Episode" and
    // "episode", which this disk may not be able to hold side by side.
    addVideo("\uFF25pisode", "Show");
    const from = path.join(testPaths.videos, "Show/\uFF25pisode.mp4");
    const to = path.join(testPaths.videos, "Show/Episode.mp4");
    fs.moveSync(from, to);
    writeJournal("alike.json", { purpose: "relocation", moves: [{ from, to }] });

    recoverInterruptedMoves();

    expectAllFilesReachable();
    expect(journals()).toEqual([]);
  });

  it("leaves files and journal alone when the right place is unclear", () => {
    addVideo("a", "A");
    addVideo("b", "B");
    const from = path.join(testPaths.videos, "A/a.mp4");
    const to = path.join(testPaths.videos, "B/b.mp4");
    fs.removeSync(from);
    // "b" owns the only file there is, so it must not be given to "a".
    writeJournal("owned.json", { purpose: "relocation", moves: [{ from, to }] });
    // Neither file exists, as when a disk is not mounted.
    writeJournal("missing.json", {
      purpose: "relocation",
      moves: [{ from, to: path.join(testPaths.videos, "C/a.mp4") }],
    });

    recoverInterruptedMoves();

    expect(fs.readFileSync(to, "utf8")).toBe("b");
    expect(fs.existsSync(from)).toBe(false);
    expect(journals().sort()).toEqual(["missing.json", "owned.json"]);
  });

  it("skips damaged and foreign journals and still handles the others", () => {
    addVideo("member", "Old");
    const from = path.join(testPaths.videos, "Old/member.mp4");
    const to = path.join(testPaths.videos, "New/member.mp4");
    fs.moveSync(from, to);
    const outside = path.join(testPaths.data, "secret.json");
    fs.outputFileSync(outside, "secret");
    writeJournal("1-truncated.json", '{"purpose":"relo');
    writeJournal("2-outside.json", {
      purpose: "relocation",
      moves: [{ from: path.join(testPaths.videos, "Old/x.mp4"), to: outside }],
    });
    writeJournal("3-publication.json", { purpose: "publication", step: "staged" });
    writeJournal("4-good.json", { purpose: "relocation", moves: [{ from, to }] });

    recoverInterruptedMoves();

    expectAllFilesReachable();
    expect(fs.readFileSync(outside, "utf8")).toBe("secret");
    expect(journals().sort()).toEqual([
      "1-truncated.json",
      "2-outside.json",
      "3-publication.json",
    ]);
  });

  it("moves nothing when the library cannot be read", () => {
    killDuring("before the save", operations[1][1]());
    library.readError = new Error("database is locked");

    expect(() => recoverInterruptedMoves()).not.toThrow();
    expect(journals()).toHaveLength(1);

    library.readError = null;
    recoverInterruptedMoves();
    expectAllFilesReachable();
  });
});
