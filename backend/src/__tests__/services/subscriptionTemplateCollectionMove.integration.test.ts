import fs from "fs-extra";
import path from "path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// A playlist subscription can carry its own filename template while the global
// naming setting is still legacy. Joining the playlist collection used to look
// at the global setting alone, so the file was placed by the template and then
// moved into videos/<collection>/. Deleting the collection likewise pulled it
// out to the videos root. These tests run the real subscription check and the
// real backfill through the real collection linking, on real files.

const testPaths = vi.hoisted(() => {
  const fs = require("fs-extra") as typeof import("fs-extra");
  const os = require("os") as typeof import("os");
  const path = require("path") as typeof import("path");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mytube-sub-template-"));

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

vi.mock("../../config/paths", () => ({
  AVATARS_DIR: testPaths.avatars,
  DATA_DIR: testPaths.data,
  IMAGES_DIR: testPaths.images,
  IMAGES_SMALL_DIR: testPaths.imagesSmall,
  SUBTITLES_DIR: testPaths.subtitles,
  UPLOADS_DIR: testPaths.uploads,
  VIDEOS_DIR: testPaths.videos,
}));

vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

// Legacy naming with an author mode that lets collections own folders: the only
// global configuration in which joining a collection moves files.
const LEGACY_SETTINGS = {
  downloadFilenameMode: "legacy",
  downloadFilenamePresetId: "legacy",
  authorOrganizationMode: "root",
  moveThumbnailsToVideoFolder: true,
  maxConcurrentDownloads: 3,
};

vi.mock("../../services/storageService/settings", () => ({
  getSettings: () => LEGACY_SETTINGS,
  invalidateSettingsCache: vi.fn(),
}));

const store = vi.hoisted(() => ({
  videos: new Map<string, any>(),
  collection: { id: "col-1", name: "", videos: [] as string[] },
}));

vi.mock("../../services/storageService/videos", () => ({
  getVideos: () => Array.from(store.videos.values()),
  getVideoById: (id: string) => store.videos.get(id),
  updateVideo: (id: string, updates: Record<string, unknown>) => {
    store.videos.set(id, { ...store.videos.get(id), ...updates });
    return store.videos.get(id);
  },
  deleteVideo: vi.fn(),
}));

vi.mock("../../services/storageService/collectionRepository", () => ({
  getCollections: () => [store.collection],
  getCollectionById: () => store.collection,
  appendVideoToCollection: (_collectionId: string, videoId: string) => {
    store.collection.videos.push(videoId);
    return store.collection;
  },
  atomicUpdateCollection: (_id: string, update: any) => update(store.collection),
  deleteCollection: () => true,
}));

// The storage facade is stubbed except for the collection linking under test.
vi.mock("../../services/storageService", async () => {
  const { addVideoToCollection } = await vi.importActual<
    typeof import("../../services/storageService/collections")
  >("../../services/storageService/collections");
  return {
    addVideoToCollection,
    getSettings: () => LEGACY_SETTINGS,
    getVideoBySourceUrl: (url: string) =>
      Array.from(store.videos.values()).find((v) => v.sourceUrl === url),
    getCollectionVideoPaths: () => [],
    countSubscriptionVideoFailures: () => 0,
    getDownloadStatus: () => ({ activeDownloads: [] }),
    addDownloadHistoryItem: vi.fn(),
    addActiveDownload: vi.fn(),
    updateActiveDownload: vi.fn(),
    removeActiveDownload: vi.fn(),
  };
});

const subscriptionRows = vi.hoisted(() => ({ current: [] as any[] }));

vi.mock("../../db", () => {
  const builder: any = {
    then: (resolve: any, reject: any) =>
      Promise.resolve(subscriptionRows.current).then(resolve, reject),
  };
  for (const method of ["from", "where", "limit", "values", "set", "returning"]) {
    builder[method] = () => builder;
  }
  builder.all = () => subscriptionRows.current;
  builder.run = vi.fn();
  const start = () => builder;
  return { db: { select: start, insert: start, update: start, delete: start } };
});

vi.mock("../../services/continuousDownload/taskRepository", () => ({
  TaskRepository: class {
    getBackfillDownloadOrder = async () => null;
    getBackfillTotalVideos = async () => 0;
  },
}));
vi.mock("../../services/downloadManager", () => ({
  default: { addDownload: (run: any) => run(vi.fn()) },
}));
vi.mock("../../services/telegramService", () => ({
  TelegramService: {
    notifyTaskComplete: vi.fn().mockResolvedValue(undefined),
  },
}));
vi.mock("../../services/subscriptionRetentionService", () => ({
  runSubscriptionRetentionCleanup: vi.fn().mockResolvedValue({}),
}));
vi.mock("../../services/statistics", () => ({
  recordEvent: vi.fn(),
  bucketDownloadError: vi.fn(),
  platformFromUrl: () => "youtube",
}));
vi.mock("../../services/downloaders/BilibiliDownloader");
vi.mock("../../services/downloaders/YtDlpDownloader");
vi.mock("../../services/downloadService");
vi.mock("../../services/downloaders/ytdlp/ytdlpHelpers", () => ({
  getProviderScript: () => "",
}));
vi.mock("../../utils/ytDlpUtils", () => ({
  executeYtDlpJson: vi.fn().mockResolvedValue({ entries: [{ id: "vid1" }] }),
  getUserYtDlpConfig: () => ({}),
  getEffectiveUserYtDlpConfig: () => ({}),
  getNetworkConfigFromUserConfig: () => ({}),
}));

import { TaskProcessor } from "../../services/continuousDownload/taskProcessor";
import { downloadYouTubeVideo } from "../../services/downloadService";
import { deleteCollectionWithFiles } from "../../services/storageService/collections";
import { subscriptionService } from "../../services/subscriptionService";

const VIDEO_URL = "https://www.youtube.com/watch?v=vid1";
const COLLECTION_NAME = "My Playlist - Channel";
const TEMPLATE =
  "{{ source_custom_name }}/Season 01/s01e{{ media_playlist_index }} - {{ title }}.{{ ext }}";
const TEMPLATE_DIR = "My Playlist/Season 01";
const TEMPLATE_STEM = "s01e01 - Episode";
const LEGACY_STEM = "Episode-Channel-2024";

function makeSubscription(filenameTemplate: string | null): any {
  return {
    id: "sub-1",
    author: COLLECTION_NAME,
    authorUrl: "https://www.youtube.com/playlist?list=PL1",
    platform: "YouTube",
    interval: 60,
    lastCheck: 0,
    lastVideoLink: null,
    downloadCount: 0,
    createdAt: 1,
    subscriptionType: "playlist",
    playlistId: "PL1",
    playlistTitle: "My Playlist",
    channelName: "Channel",
    collectionId: "col-1",
    filenameTemplate,
  };
}

/** Leaves a finished download on disk where the given naming would place it. */
function placeDownload(template: string | null | undefined): any {
  const stem = template ? `${TEMPLATE_DIR}/${TEMPLATE_STEM}` : LEGACY_STEM;
  fs.outputFileSync(path.join(testPaths.videos, `${stem}.mp4`), "video");
  fs.outputFileSync(path.join(testPaths.videos, `${stem}.jpg`), "thumb");
  const video = {
    id: "video-1",
    title: "Episode",
    author: "Channel",
    sourceUrl: VIDEO_URL,
    videoFilename: `${path.basename(stem)}.mp4`,
    videoPath: `/videos/${stem}.mp4`,
    thumbnailFilename: `${path.basename(stem)}.jpg`,
    thumbnailPath: `/videos/${stem}.jpg`,
    createdAt: "2024-01-01T00:00:00.000Z",
  };
  store.videos.set(video.id, video);
  return video;
}

async function runIncrementalCheck(sub: any): Promise<void> {
  subscriptionRows.current = [sub];
  await subscriptionService.checkSubscriptions();
  expect(downloadYouTubeVideo).toHaveBeenCalledTimes(1);
}

async function runBackfill(sub: any): Promise<void> {
  const taskRepository = {
    getTaskById: vi.fn(),
    getTaskStatus: vi.fn().mockResolvedValue("active"),
    updateTotalVideos: vi.fn(),
    updateProgress: vi.fn(),
    completeTask: vi.fn(),
    getSubscriptionForTask: vi.fn().mockResolvedValue(sub),
  };
  const videoUrlFetcher = {
    getAllVideoUrls: vi.fn().mockResolvedValue([VIDEO_URL]),
    getVideoUrlsIncremental: vi.fn().mockResolvedValue([VIDEO_URL]),
    getVideoCount: vi.fn().mockResolvedValue(1),
  };
  await new TaskProcessor(
    taskRepository as any,
    videoUrlFetcher as any
  ).processTask({
    id: "task-1",
    subscriptionId: sub.id,
    collectionId: sub.collectionId,
    playlistName: COLLECTION_NAME,
    author: "Channel",
    authorUrl: sub.authorUrl,
    platform: "YouTube",
    status: "active",
    createdAt: 1,
    currentVideoIndex: 0,
    totalVideos: 0,
    downloadedCount: 0,
    skippedCount: 0,
    failedCount: 0,
  });
  expect(downloadYouTubeVideo).toHaveBeenCalledTimes(1);
}

/** The check finds its newest video already in the library and only links it. */
async function runRecoveredHead(sub: any): Promise<void> {
  placeDownload(sub.filenameTemplate);
  subscriptionRows.current = [sub];
  await subscriptionService.checkSubscriptions();
  expect(downloadYouTubeVideo).not.toHaveBeenCalled();
}

function listVideoFiles(dir = testPaths.videos): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const entryPath = path.join(dir, entry.name);
      return entry.isDirectory()
        ? listVideoFiles(entryPath)
        : [path.relative(testPaths.videos, entryPath)];
    })
    .sort();
}

describe("playlist subscription template under legacy global naming", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    for (const dir of Object.values(testPaths)) {
      fs.emptyDirSync(dir);
    }
    store.videos.clear();
    store.collection = { id: "col-1", name: COLLECTION_NAME, videos: [] };
    vi.mocked(downloadYouTubeVideo).mockImplementation(
      async (_url: string, options: any) =>
        placeDownload(options.subscriptionFilenameTemplate)
    );
  });

  afterAll(() => {
    fs.removeSync(testPaths.root);
  });

  const paths = [
    ["incremental check", runIncrementalCheck],
    ["backfill", runBackfill],
    ["already-downloaded head", runRecoveredHead],
  ] as const;

  it.each(paths)(
    "%s keeps files where the subscription's own template put them",
    async (_name, run) => {
      await run(makeSubscription(TEMPLATE));

      expect(store.collection.videos).toEqual(["video-1"]);
      expect(listVideoFiles()).toEqual([
        `${TEMPLATE_DIR}/${TEMPLATE_STEM}.jpg`,
        `${TEMPLATE_DIR}/${TEMPLATE_STEM}.mp4`,
      ]);
      expect(store.videos.get("video-1")).toMatchObject({
        videoPath: `/videos/${TEMPLATE_DIR}/${TEMPLATE_STEM}.mp4`,
        thumbnailPath: `/videos/${TEMPLATE_DIR}/${TEMPLATE_STEM}.jpg`,
      });
    }
  );

  it.each(paths)(
    "%s still moves files into the collection folder without an own template",
    async (_name, run) => {
      await run(makeSubscription(null));

      expect(store.collection.videos).toEqual(["video-1"]);
      expect(listVideoFiles()).toEqual([
        `${COLLECTION_NAME}/${LEGACY_STEM}.jpg`,
        `${COLLECTION_NAME}/${LEGACY_STEM}.mp4`,
      ]);
      expect(store.videos.get("video-1")).toMatchObject({
        videoPath: `/videos/${COLLECTION_NAME}/${LEGACY_STEM}.mp4`,
      });
    }
  );

  it.each([
    ["elsewhere", COLLECTION_NAME],
    // The season folder is then below the collection's folder, but joining a
    // collection only ever puts files directly in it.
    ["below a folder named like the collection", "My Playlist"],
  ])(
    "deleting the collection keeps template-placed files %s",
    async (_where, collectionName) => {
      store.collection.name = collectionName;
      await runIncrementalCheck(makeSubscription(TEMPLATE));

      expect(deleteCollectionWithFiles("col-1")).toBe(true);

      expect(store.collection.videos).toEqual([]);
      expect(listVideoFiles()).toEqual([
        `${TEMPLATE_DIR}/${TEMPLATE_STEM}.jpg`,
        `${TEMPLATE_DIR}/${TEMPLATE_STEM}.mp4`,
      ]);
      expect(store.videos.get("video-1")).toMatchObject({
        videoPath: `/videos/${TEMPLATE_DIR}/${TEMPLATE_STEM}.mp4`,
        thumbnailPath: `/videos/${TEMPLATE_DIR}/${TEMPLATE_STEM}.jpg`,
      });
    }
  );

  it("deleting the collection still moves files out of the collection folder", async () => {
    await runIncrementalCheck(makeSubscription(null));

    expect(deleteCollectionWithFiles("col-1")).toBe(true);

    expect(store.collection.videos).toEqual([]);
    expect(listVideoFiles()).toEqual([
      `${LEGACY_STEM}.jpg`,
      `${LEGACY_STEM}.mp4`,
    ]);
    expect(store.videos.get("video-1")).toMatchObject({
      videoPath: `/videos/${LEGACY_STEM}.mp4`,
    });
  });
});
