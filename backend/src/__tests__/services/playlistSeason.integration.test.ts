import Database from "better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import fs from "fs-extra";
import path from "path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Issue #411: one season per playlist. Everything below runs the real planner,
// rename job and NFO export against a scratch database and scratch folders.
vi.mock("../../config/paths", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../config/paths")>();
  const uploads = path.join(original.DATA_DIR, "uploads");
  return {
    ...original,
    UPLOADS_DIR: uploads,
    VIDEOS_DIR: path.join(uploads, "videos"),
    IMAGES_DIR: path.join(uploads, "images"),
    IMAGES_SMALL_DIR: path.join(uploads, "images-small"),
    SUBTITLES_DIR: path.join(uploads, "subtitles"),
    AVATARS_DIR: path.join(uploads, "avatars"),
  };
});
vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("../../services/mediaServerExport/nfoBuilders", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../services/mediaServerExport/nfoBuilders")>();
  return { ...original, buildSeasonNfo: vi.fn(original.buildSeasonNfo) };
});

import * as paths from "../../config/paths";
import { getFilenameTemplatePresets } from "../../controllers/filenameTemplateController";
import { db, sqlite } from "../../db";
import { subscriptions } from "../../db/schema";
import { executeDatabaseMerge } from "../../services/databaseBackup/tableMerges";
import { renameFilesWithMetadata } from "../../services/downloaders/bilibili/bilibiliFileManager";
import { planDownloadPaths } from "../../services/downloaders/ytdlp/downloadPathPlanner";
import { setOutputPathAllocatorVideoProviderForTests } from "../../services/filenameTemplate/outputPathAllocator";
import {
  assignStoredPlaylistSeasons,
  resetIssuedEpisodeIndexesForTests,
} from "../../services/filenameTemplate/playlistSeason";
import { getPresetById } from "../../services/filenameTemplate/presets";
import { getActiveRenameJob, startRenameJob } from "../../services/filenameTemplate/renameJobService";
import { setCollectionTypeRowsLoaderForTests } from "../../services/filenameTemplate/sourceOptions";
import { validateTemplate } from "../../services/filenameTemplate/validators";
import { syncMediaServerArtifactsForVideo } from "../../services/mediaServerExport";
import { getActiveMediaServerExportJob, startMediaServerExportJob } from "../../services/mediaServerExport/jobService";
import { buildSeasonNfo } from "../../services/mediaServerExport/nfoBuilders";
import * as storage from "../../services/storageService";

const PRESET = getPresetById("media_center_playlist_season")!.template;
const settingsFor = (template = PRESET, authorOrganizationMode = "root") => ({
  downloadFilenameMode: "template",
  downloadFilenamePresetId: "custom",
  downloadFilenameTemplate: template,
  authorOrganizationMode,
});

let settings = settingsFor();
let clock = 0;

/** Plan with these settings and store them, since collection links read them too. */
function use(next: ReturnType<typeof settingsFor>): void {
  settings = next;
  storage.saveSettings({ ...next, mediaServerExportMode: "nfo" });
}

interface Download {
  id: string;
  date?: string;
  author?: string;
  channel?: string;
  collection?: string;
  redownload?: boolean;
  link?: boolean;
}

function plan({ id, date = "20220815", author = "Lei", channel = "Lei", collection, redownload }: Download): string {
  const planned = planDownloadPaths({
    videoUrl: `https://www.youtube.com/watch?v=${id}`,
    info: { id, title: id, uploader: author, channel: author, upload_date: date, extractor: "youtube" },
    settings,
    filenameTemplateSourceOptions: collection
      ? { sourceCustomName: channel, sourceCollectionType: "playlist", collectionId: collection }
      : redownload ? undefined : { sourceCustomName: channel, sourceCollectionType: "channel" },
    videoTitle: id,
    videoAuthor: author,
    videoDate: date,
    videoExtension: "mp4",
    existingLocalVideoId: redownload ? id : undefined,
    moveThumbnailsToVideoFolder: false,
    moveSubtitlesToVideoFolder: false,
  });
  planned.releaseOutputReservation();
  return path.relative(paths.VIDEOS_DIR, planned.videoAbsolutePath);
}

function download(input: Download): string {
  const relative = plan(input);
  store(input.id, relative, input);
  if (input.collection && input.link !== false) storage.addVideoToCollection(input.collection, input.id);
  return relative;
}

function store(id: string, relative: string, { date = "20220815", author = "Lei" }: Partial<Download> = {}): void {
  fs.outputFileSync(path.join(paths.VIDEOS_DIR, relative), id);
  clock += 1;
  storage.saveVideo({
    id, title: id, author, date, source: "youtube",
    sourceUrl: `https://www.youtube.com/watch?v=${id}`,
    videoPath: `/videos/${relative}`, videoFilename: path.basename(relative),
    addedAt: new Date(1_700_000_000_000 + clock * 1000).toISOString(),
    createdAt: new Date(1_700_000_000_000 + clock * 1000).toISOString(),
  } as never, { suppressStatistics: true });
  syncMediaServerArtifactsForVideo(id);
}

function playlist(id: string, extra: Record<string, unknown> = {}): string {
  clock += 1;
  storage.saveCollection({
    id, name: `${id} - Lei`, title: `${id} - Lei`, videos: [],
    createdAt: new Date(1_700_000_000_000 + clock * 1000).toISOString(), ...extra,
  });
  return id;
}

function subscribe(collectionId: string): void {
  sqlite.prepare(
    `INSERT INTO subscriptions (id, author, author_url, interval, created_at, subscription_type, playlist_id, playlist_title, channel_name, collection_id)
     VALUES (?, 'label', ?, 60, 1, 'playlist', ?, ?, 'Lei', ?)`
  ).run(`sub-${collectionId}`, `https://youtube.com/playlist?list=${collectionId}`, `PL${collectionId}`, collectionId, collectionId);
}

const season = (id: string) =>
  sqlite.prepare("SELECT season_show AS show, season_number AS number FROM collections WHERE id = ?").get(id);
const pathOf = (id: string) => storage.getVideoById(id)!.videoPath!.replace("/videos/", "");
const read = (relative: string) => fs.readFileSync(path.join(paths.VIDEOS_DIR, relative), "utf8");
const exists = (relative: string) => fs.existsSync(path.join(paths.VIDEOS_DIR, relative));

async function rename(): Promise<Record<string, string>> {
  await startRenameJob(settings, false, false);
  await vi.waitFor(() => expect(getActiveRenameJob()!.status).toBe("completed"));
  return Object.fromEntries(getActiveRenameJob()!.items.map((item) => [item.videoId, item.status]));
}

beforeAll(() => {
  migrate(db, { migrationsFolder: path.resolve("drizzle") });
  storage.initializeStorage();
  // Both load the database through a lazy require(), which vitest cannot resolve.
  setOutputPathAllocatorVideoProviderForTests(() => storage.getVideos());
  setCollectionTypeRowsLoaderForTests(() => db.select().from(subscriptions).all());
});

beforeEach(() => {
  sqlite.exec("DELETE FROM videos; DELETE FROM collections; DELETE FROM subscriptions; DELETE FROM settings;");
  storage.invalidateSettingsCache();
  use(settingsFor());
  resetIssuedEpisodeIndexesForTests();
  fs.emptyDirSync(paths.UPLOADS_DIR);
  for (const dir of [paths.VIDEOS_DIR, paths.IMAGES_DIR, paths.SUBTITLES_DIR, paths.AVATARS_DIR]) fs.ensureDirSync(dir);
});

afterAll(() => {
  setOutputPathAllocatorVideoProviderForTests(null);
  setCollectionTypeRowsLoaderForTests();
  sqlite.close();
});

describe("season numbers", () => {
  it("gives each playlist its own season and files other videos by year", () => {
    playlist("one");
    playlist("two");

    expect(download({ id: "a", collection: "one" })).toBe("Lei/Season 01/s01e220815001 - a.mp4");
    expect(download({ id: "b", collection: "two" })).toBe("Lei/Season 02/s02e220815001 - b.mp4");
    expect(download({ id: "c", collection: "one", date: "20220816" })).toBe("Lei/Season 01/s01e220816001 - c.mp4");
    expect(download({ id: "d", date: "20230501" })).toBe("Lei/Season 2023/s2023e230501001 - d.mp4");
    expect(season("two")).toEqual({ show: "Lei", number: 2 });
  });

  it("counts a season taken as soon as it is allocated, before any file exists", () => {
    playlist("one");
    playlist("two");
    expect(plan({ id: "a", collection: "one" })).toContain("/Season 01/");
    expect(plan({ id: "b", collection: "two" })).toContain("/Season 02/");
  });

  it("uses the lowest number no other preset or deleted playlist left on disk", () => {
    fs.outputFileSync(path.join(paths.VIDEOS_DIR, "Lei/Season 1/s01e20210101 - old.mp4"), "x");
    fs.outputFileSync(path.join(paths.VIDEOS_DIR, "Lei/Season 2022/s2022e010100 - old.mp4"), "x");
    playlist("one");
    expect(download({ id: "a", collection: "one" })).toContain("/Season 02/");

    storage.deleteCollection("one");
    playlist("two");
    expect(download({ id: "b", collection: "two" })).toContain("/Season 03/");
  });

  it("sees seasons of a show folder that the template puts below another folder", () => {
    use(settingsFor(`Archive/${PRESET}`));
    store("old", "Archive/Lei/Season 1/s01e20210101 - old.mp4");
    playlist("one");
    expect(download({ id: "a", collection: "one" })).toBe("Archive/Lei/Season 02/s02e220815001 - a.mp4");
  });

  it("never turns an automatic author collection into a season", () => {
    playlist("auto", { origin: "author_auto" });
    expect(download({ id: "a", collection: "auto" })).toBe("Lei/Season 2022/s2022e220815001 - a.mp4");
    expect(season("auto")).toEqual({ show: null, number: null });
  });

  it("keeps seasons unique across show names that share a folder on case-insensitive disks", () => {
    playlist("one");
    playlist("two");
    download({ id: "a", collection: "one", channel: "Lei" });
    expect(plan({ id: "b", collection: "two", channel: "LEI" })).toContain("/Season 02/");
  });

  it("numbers each show on its own", () => {
    playlist("one");
    playlist("two");
    expect(download({ id: "a", collection: "one" })).toContain("Lei/Season 01/");
    expect(download({ id: "b", collection: "two", channel: "Other", author: "Other" })).toContain("Other/Season 01/");
  });

  it("survives saveCollection, which rewrites the whole row", () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    storage.renameCollection("one", "Renamed");
    storage.saveCollection({ id: "one", name: "Again", title: "Again", videos: ["a"] });
    expect(season("one")).toEqual({ show: "Lei", number: 1 });
  });
});

describe("the show a playlist belongs to", () => {
  it.each(["root", "author_folder_only", "author_collection_linked"])(
    "keeps guest uploads and a renamed channel in one show (%s)",
    (mode) => {
      use(settingsFor(PRESET, mode));
      playlist("one");
      download({ id: "a", collection: "one" });
      expect(download({ id: "b", collection: "one", author: "Guest" })).toBe("Lei/Season 01/s01e220815002 - b.mp4");
      expect(download({ id: "c", collection: "one", channel: "Lei New" })).toBe("Lei/Season 01/s01e220815003 - c.mp4");
    }
  );

  it.each(["Playlist Author", "Bilibili 12345"])("does not pin the placeholder name %s", (channel) => {
    playlist("one");
    expect(download({ id: "a", collection: "one", channel })).toBe("Lei/Season 01/s01e220815001 - a.mp4");
  });
});

describe("episode numbers", () => {
  it("separates videos of one day, also while their downloads overlap", () => {
    playlist("one");
    expect(plan({ id: "a", collection: "one" })).toContain("e220815001");
    expect(plan({ id: "b", collection: "one" })).toContain("e220815002");
  });

  it("does not reuse the number of a later episode after an earlier one is deleted", () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    download({ id: "b", collection: "one" });
    storage.deleteVideo("a");
    resetIssuedEpisodeIndexesForTests(); // as after a restart
    expect(download({ id: "c", collection: "one" })).toContain("e220815003");
  });

  it("handles more than 99 parts on one day and stops at 999", () => {
    playlist("one");
    store("p120", "Lei/Season 01/s01e220815120 - p120.mp4");
    sqlite.prepare("UPDATE collections SET season_show = 'Lei', season_number = 1 WHERE id = 'one'").run();
    expect(download({ id: "next", collection: "one" })).toContain("e220815121");
    store("p999", "Lei/Season 01/s01e220815999 - p999.mp4");
    expect(download({ id: "over", collection: "one" })).toContain("e220815999");
  });

  it("numbers the parts of a Bilibili multi-part video in download order", () => {
    playlist("course", { sourcePlatform: "bilibili", sourceType: "series" });
    const placed = [1, 2].map((part) => {
      const incoming = path.join(paths.VIDEOS_DIR, `temp/part${part}.mp4`);
      fs.outputFileSync(incoming, `part ${part}`);
      const { newVideoPath } = renameFilesWithMetadata(
        "Same title", "UP", "20220815", "mp4", incoming, path.join(paths.IMAGES_DIR, "none.jpg"), false,
        paths.VIDEOS_DIR, paths.IMAGES_DIR,
        {
          settings, sourceUrl: `https://www.bilibili.com/video/BV1?p=${part}`, sourceVideoId: "BV1", partNumber: part,
          filenameTemplateSourceOptions: { sourceCollectionType: "playlist", mediaPlaylistIndex: part, collectionId: "course" },
        }
      );
      return path.relative(paths.VIDEOS_DIR, newVideoPath);
    });
    expect(placed).toEqual([
      "UP/Season 01/s01e220815001 - Same title.mp4",
      "UP/Season 01/s01e220815002 - Same title.mp4",
    ]);
  });

  it("leaves a video where it is when it is downloaded again without its playlist", () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    const original = download({ id: "b", collection: "one" });
    expect(plan({ id: "b", redownload: true })).toBe(original);
    // Without an upload date the context is dated today.
    expect(plan({ id: "b", redownload: true, date: "20261223" })).toBe(original);
    const byYear = download({ id: "c" });
    expect(plan({ id: "c", redownload: true, date: "20261223" })).toBe(byYear);
  });

  it("reads numbers from paths stored by a native Windows install", () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    sqlite.exec("UPDATE videos SET video_path = '/videos/Lei\\Season 01\\s01e220815001 - a.mp4'");
    resetIssuedEpisodeIndexesForTests(); // as after a restart
    expect(plan({ id: "b", collection: "one" })).toContain("e220815002");
    expect(plan({ id: "a", redownload: true })).toBe("Lei/Season 01/s01e220815001 - a.mp4");
  });
});

describe("batch rename", () => {
  it("changes nothing right after downloading, and nothing on later runs", async () => {
    playlist("one");
    subscribe("one");
    download({ id: "a", collection: "one" });
    download({ id: "b", collection: "one", author: "Guest" });
    download({ id: "c", date: "20230501" });
    download({ id: "unlinked", collection: "one", link: false });
    const before = ["a", "b", "c", "unlinked"].map(pathOf);

    for (let run = 0; run < 2; run += 1) {
      expect(await rename()).toEqual({ a: "skipped", b: "skipped", c: "skipped", unlinked: "skipped" });
    }
    expect(["a", "b", "c", "unlinked"].map(pathOf)).toEqual(before);
  });

  it("keeps the other numbers after a video is deleted", async () => {
    playlist("one");
    for (const id of ["a", "b", "c"]) download({ id, collection: "one" });
    storage.deleteVideo("a");
    expect(await rename()).toEqual({ b: "skipped", c: "skipped" });
  });

  it("converts an existing library, but only collections known to be playlists", async () => {
    // Created newest first on purpose: seasons follow the creation date.
    playlist("bili", { createdAt: "2022-03-01T00:00:00.000Z", sourcePlatform: "bilibili", sourceType: "series" });
    playlist("sub", { createdAt: "2022-02-01T00:00:00.000Z" });
    playlist("favourites", { createdAt: "2022-01-01T00:00:00.000Z", origin: "manual" });
    playlist("auto", { createdAt: "2022-01-01T00:00:00.000Z", origin: "author_auto" });
    subscribe("sub");
    // Saved out of order: the part order comes from the collection.
    for (const id of ["p2", "p1", "x", "loose"]) store(id, `Lei/old/${id}.mp4`);
    storage.addVideoToCollection("bili", "p1", { moveFiles: false });
    storage.addVideoToCollection("bili", "p2", { moveFiles: false });
    storage.addVideoToCollection("sub", "x", { moveFiles: false });
    for (const id of ["loose", "x"]) storage.addVideoToCollection("favourites", id, { moveFiles: false });
    for (const id of ["p1", "p2", "x", "loose"]) storage.addVideoToCollection("auto", id, { moveFiles: false });

    await rename();
    expect(["x", "p1", "p2", "loose"].map(pathOf)).toEqual([
      "Lei/Season 01/s01e220815001 - x.mp4",
      "Lei/Season 02/s02e220815001 - p1.mp4",
      "Lei/Season 02/s02e220815002 - p2.mp4",
      "Lei/Season 2022/s2022e220815001 - loose.mp4",
    ]);
    expect(season("favourites")).toEqual({ show: null, number: null });
    expect(season("auto")).toEqual({ show: null, number: null });
    expect(Object.values(await rename())).toEqual(["skipped", "skipped", "skipped", "skipped"]);
  });

  it("does not move a video without an upload date again on another day", () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    sqlite.exec("UPDATE videos SET date = NULL");
    const options = new Map();
    assignStoredPlaylistSeasons(storage.getVideos(), options, settings);
    expect(options.get("a")).toMatchObject({ seasonNumber: 1, episodeNumber: 220815001 });
  });

  it("does not move a video whose redownload came without an upload date", async () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    download({ id: "b" });
    const before = [pathOf("a"), pathOf("b")];
    // The downloader then stores the day of the redownload.
    sqlite.exec("UPDATE videos SET date = '20261223'");
    expect(await rename()).toEqual({ a: "skipped", b: "skipped" });
    expect([pathOf("a"), pathOf("b")]).toEqual(before);
  });

  it("counts numbers held by files in cloud storage", () => {
    playlist("one");
    download({ id: "cloud", collection: "one" });
    sqlite.exec("UPDATE videos SET video_path = 'cloud:Lei/Season 01/s01e220815001 - cloud.mp4'");
    resetIssuedEpisodeIndexesForTests();
    expect(plan({ id: "next", collection: "one" })).toContain("e220815002");

    store("local", "Lei/old/local.mp4");
    storage.addVideoToCollection("one", "local", { moveFiles: false });
    const options = new Map();
    assignStoredPlaylistSeasons(storage.getVideos(), options, settings);
    expect(options.get("local")).toMatchObject({ seasonNumber: 1, episodeNumber: 220815002 });
    expect(options.has("cloud")).toBe(false);
  });
});

describe("season.nfo", () => {
  it("names a playlist season, and only that, even before the video is in the collection", () => {
    playlist("Trip & Tour");
    download({ id: "a", collection: "Trip & Tour", link: false });
    download({ id: "b", date: "20230501" });

    const nfo = read("Lei/Season 01/season.nfo");
    expect(nfo).toContain("<title>Trip &amp; Tour</title>");
    expect(nfo).toContain("<seasonnumber>1</seasonnumber>");
    expect(read("Lei/Season 01/s01e220815001 - a.nfo")).toContain("<episode>220815001</episode>");
    expect(exists("Lei/tvshow.nfo")).toBe(true);
    expect(exists("Lei/Season 2023/season.nfo")).toBe(false);

    // The folder of the "Playlist - Season 1" presets.
    store("c", "Lei/Season 1/s01e07 - c.mp4");
    expect(exists("Lei/Season 1/s01e07 - c.nfo")).toBe(true);
    expect(exists("Lei/Season 1/season.nfo")).toBe(false);
  });

  it("goes away with the last episode of the season, not before", () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    download({ id: "b", collection: "one" });
    storage.deleteVideo("a");
    expect(exists("Lei/Season 01/season.nfo")).toBe(true);
    storage.deleteVideo("b");
    expect(exists("Lei/Season 01")).toBe(false);
  });

  it("never overwrites or deletes one the user wrote", () => {
    playlist("one");
    fs.outputFileSync(path.join(paths.VIDEOS_DIR, "Lei/Season 2023/season.nfo"), "<season>mine</season>");
    download({ id: "b", date: "20230501" });
    storage.deleteVideo("b");
    expect(read("Lei/Season 2023/season.nfo")).toBe("<season>mine</season>");

    download({ id: "a", collection: "one" });
    fs.outputFileSync(path.join(paths.VIDEOS_DIR, "Lei/Season 01/season.nfo"), "<season>mine</season>");
    syncMediaServerArtifactsForVideo("a");
    expect(read("Lei/Season 01/season.nfo")).toBe("<season>mine</season>");
  });

  it("does not cost the other files when it cannot be written", () => {
    storage.saveSettings({ ...settings, mediaServerExportMode: "nfo_and_source_json" });
    playlist("one");
    vi.mocked(buildSeasonNfo).mockImplementationOnce(() => {
      throw new Error("disk full");
    });
    download({ id: "a", collection: "one", link: false });
    expect(exists("Lei/Season 01/season.nfo")).toBe(false);
    expect(exists("Lei/Season 01/s01e220815001 - a.info.json")).toBe(true);
    expect(exists("Lei/tvshow.nfo")).toBe(true);
  });

  it("is kept by a rebuild and removed by a cleanup, which leaves the posters of the show", async () => {
    playlist("one");
    download({ id: "a", collection: "one" });
    download({ id: "b", collection: "one" });
    const run = async (mode: "nfo" | "off") => {
      await startMediaServerExportJob(mode);
      await vi.waitFor(() => expect(getActiveMediaServerExportJob()!.status).toBe("completed"));
    };
    await run("nfo");
    expect(exists("Lei/Season 01/season.nfo")).toBe(true);
    fs.outputFileSync(path.join(paths.VIDEOS_DIR, "Lei/poster.jpg"), "mine");
    await run("off");
    expect(read("Lei/poster.jpg")).toBe("mine");
    expect(fs.readdirSync(path.join(paths.VIDEOS_DIR, "Lei/Season 01")).every((name) => name.endsWith(".mp4"))).toBe(true);
  });
});

describe("users of other presets", () => {
  it("allocates nothing and writes no season.nfo", async () => {
    use(settingsFor(getPresetById("media_center_date_index")!.template));
    playlist("one");
    subscribe("one");
    expect(download({ id: "a", collection: "one" })).toMatch(/^Lei\/Season 2022\/s2022e0815/);
    await rename();
    expect(season("one")).toEqual({ show: null, number: null });
    expect(exists("Lei/Season 2022/season.nfo")).toBe(false);
  });

  it("allocates nothing when the settings page renders its examples", async () => {
    playlist("one");
    const json = vi.fn();
    await getFilenameTemplatePresets({} as never, { json } as never);
    const example = json.mock.calls[0][0].presets.find((p: { id: string }) => p.id === "media_center_playlist_season");
    expect(example.examplePath).toBe("Sample Channel/Season 01/s01e260430001 - Sample Video.mp4");
    expect(season("one")).toEqual({ show: null, number: null });
  });
});

it("clears season numbers of collections merged in from a backup", () => {
  const schema = "CREATE TABLE collections (id text PRIMARY KEY, name text NOT NULL, title text, created_at text NOT NULL, season_show text, season_number integer)";
  const source = new Database(":memory:");
  const target = new Database(":memory:");
  source.exec(`${schema}; INSERT INTO collections VALUES ('s', 'Imported', 'Imported', '2022', 'Lei', 1)`);
  target.exec(`${schema}; INSERT INTO collections VALUES ('t', 'Mine', 'Mine', '2022', 'Lei', 1)`);
  executeDatabaseMerge(source, target, { applyChanges: true, persistTagSettings: false });
  expect(target.prepare("SELECT name, season_show, season_number FROM collections ORDER BY name").all()).toEqual([
    { name: "Imported", season_show: null, season_number: null },
    { name: "Mine", season_show: "Lei", season_number: 1 },
  ]);
  source.close();
  target.close();
});

it("warns when the variable is not directly below the show folder", () => {
  const codes = (template: string) => validateTemplate(template, "playlist").warnings.map((w) => w.code);
  expect(codes(PRESET)).toEqual([]);
  expect(codes(PRESET.replace("source_custom_name", "uploader"))).toEqual(["playlist_season_needs_show_folder"]);
  expect(codes(`Archive/${PRESET}`)).toEqual(["playlist_season_needs_show_folder"]);
});
