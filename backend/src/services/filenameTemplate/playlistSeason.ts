import path from "path";
import { VIDEOS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import {
  pathExistsSafeSync,
  readdirSafeSync,
  resolveSafeChildPath,
} from "../../utils/security";
import * as storageService from "../storageService";
import type { Video } from "../storageService/types";
import { PLAYLIST_SEASON_ALIAS } from "./aliases";
import { toFilenameNamingRuntimeConfig } from "./config";
import { normalizePathSegmentForCompare } from "./organizationPath";
import { replaceSegmentSeparators, sanitizeSegment } from "./sanitize";
import { getPlaylistSubscriptionShows } from "./sourceOptions";
import type {
  FilenameTemplateContext,
  FilenameTemplateSourceOptions,
} from "./types";

/**
 * Numbers for `{{ season_by_playlist__episode_by_date }}` (issue #411): one
 * season per playlist under its author, episodes numbered by upload date.
 *
 * Numbers are allocated once and then read back - the season from the
 * collection row, the episode from the file name - so later downloads,
 * deletions and rename runs never shift a file that already has them. Both
 * entry points return untouched input unless the template uses the variable.
 */

type NamingSettings = Parameters<typeof toFilenameNamingRuntimeConfig>[0];

interface SeasonPath {
  show: string;
  season: number;
  /** Upload date as YYMMDD. */
  date: string;
  index: number;
}

// Paths stored by a native Windows install keep their backslashes.
const SEASON_PATH_PATTERN =
  /([^\\/:]+)[\\/]Season (\d+)[\\/]s(\d+)e(\d{6})(\d{3})(?!\d)/;
const SHOW_AND_SEASON_PATTERN = /([^\\/:]+)[\\/]season\s+(\d+)[\\/]/i;
const SEASON_FOLDER_PATTERN = /^season\s+(\d+)$/i;
const MAX_SAME_DAY_INDEX = 999;

/** Videos outside every playlist are filed under their upload year instead. */
const isYearSeason = (season: number): boolean => season >= 1000;

/** Names used when a playlist's author could not be determined. */
const PLACEHOLDER_SHOW_PATTERN = /^(?:Playlist Author|Bilibili \d+)$/;

export function usesPlaylistSeason(settings: NamingSettings): boolean {
  const naming = toFilenameNamingRuntimeConfig(settings);
  return (
    naming.mode === "template" &&
    Boolean(naming.template?.includes(PLAYLIST_SEASON_ALIAS))
  );
}

function parseSeasonPath(videoPath?: string | null): SeasonPath | null {
  const match = videoPath ? SEASON_PATH_PATTERN.exec(videoPath) : null;
  if (!match || Number(match[2]) !== Number(match[3])) return null;
  return {
    show: match[1],
    season: Number(match[2]),
    date: match[4],
    index: Number(match[5]),
  };
}

/** The folder name the renderer will produce for a show. */
function toShowFolder(name: string | undefined, uploader: string): string {
  const usable = name && !PLACEHOLDER_SHOW_PATTERN.test(name) ? name : uploader;
  return sanitizeSegment(replaceSegmentSeparators(usable)) || "Unknown";
}

/**
 * Season numbers a show already uses without a collection holding them. The
 * library is asked as well as the show's folder, because a template can put
 * that folder below another one.
 */
function seasonNumbersInUse(show: string): Set<number> {
  const numbers = new Set<number>();
  for (const videoPath of storageService.getVideoPathsContaining("Season ")) {
    const match = SHOW_AND_SEASON_PATTERN.exec(videoPath);
    if (
      match &&
      normalizePathSegmentForCompare(match[1]) ===
        normalizePathSegmentForCompare(show)
    ) {
      numbers.add(Number(match[2]));
    }
  }
  try {
    const showDir = resolveSafeChildPath(VIDEOS_DIR, show);
    if (!pathExistsSafeSync(showDir, VIDEOS_DIR)) return numbers;
    for (const name of readdirSafeSync(showDir, VIDEOS_DIR)) {
      const match = SEASON_FOLDER_PATTERN.exec(path.basename(name));
      if (match) numbers.add(Number(match[1]));
    }
  } catch (error) {
    logger.warn("Could not list existing season folders", { show, error });
  }
  return numbers;
}

const episodeKey = (show: string, season: number, date: string): string =>
  JSON.stringify([normalizePathSegmentForCompare(show), season, date]);

/**
 * Highest index handed out by this process, so parallel downloads that are not
 * on disk yet do not share a number.
 */
const issuedIndexes = new Map<string, number>();

/** The number after `highest`; a fourth digit would no longer read as this date. */
function nextIndex(key: string, highest: number): number {
  if (highest >= MAX_SAME_DAY_INDEX) {
    logger.warn("More than 999 videos share one season and date", { key });
  }
  return Math.min(highest + 1, MAX_SAME_DAY_INDEX);
}

function highestStoredIndex(show: string, season: number, date: string): number {
  const number = String(season).padStart(2, "0");
  const key = episodeKey(show, season, date);
  return storageService
    .getVideoPathsContaining(`s${number}e${date}`)
    .map(parseSeasonPath)
    .reduce(
      (highest, stored) =>
        stored && episodeKey(stored.show, stored.season, stored.date) === key
          ? Math.max(highest, stored.index)
          : highest,
      0
    );
}

const toEpisodeNumber = (date: string, index: number): number =>
  Number(`${date}${String(index).padStart(3, "0")}`);

/**
 * Give a download its season and episode. Call after building the context and
 * before planning the output paths; previews must not call it, because it
 * allocates numbers.
 */
export function applyPlaylistSeason(
  context: FilenameTemplateContext,
  settings: NamingSettings,
  source: { collectionId?: string; existingLocalVideoId?: string } = {}
): FilenameTemplateContext {
  if (!usesPlaylistSeason(settings)) return context;

  // A redownload carries no playlist context and may come without an upload
  // date, so a video that has its numbers keeps them.
  const current = source.existingLocalVideoId
    ? parseSeasonPath(
        storageService.getVideoById(source.existingLocalVideoId)?.videoPath
      )
    : null;
  if (current) {
    return {
      ...context,
      sourceCustomName: current.show,
      seasonNumber: current.season,
      episodeNumber: toEpisodeNumber(current.date, current.index),
    };
  }

  const date = `${context.uploadYear.slice(-2)}${context.uploadMonth}${context.uploadDay}`;
  let show = toShowFolder(context.sourceCustomName, context.uploader);
  let season = Number(context.uploadYear);
  if (context.sourceCollectionType === "playlist" && source.collectionId) {
    const assigned = storageService.getOrAssignCollectionSeason(
      source.collectionId,
      show,
      seasonNumbersInUse(show)
    );
    if (assigned) ({ show, number: season } = assigned);
  }

  const key = episodeKey(show, season, date);
  const index = nextIndex(
    key,
    Math.max(highestStoredIndex(show, season, date), issuedIndexes.get(key) ?? 0)
  );
  issuedIndexes.set(key, index);
  return {
    ...context,
    sourceCustomName: show,
    seasonNumber: season,
    episodeNumber: toEpisodeNumber(date, index),
  };
}

type StoredCollection = ReturnType<typeof storageService.getCollections>[number];

interface StoredPlacement {
  video: Video;
  current: SeasonPath | null;
  collection?: StoredCollection;
  /** Position in the collection; keeps the parts of a multi-part video in order. */
  position: number;
  show: string;
  season: number;
  date: string;
}

const byCreation = (a: StoredCollection, b: StoredCollection): number =>
  (Date.parse(a.createdAt || "") || 0) - (Date.parse(b.createdAt || "") || 0) ||
  a.id.localeCompare(b.id);

/**
 * How strongly a collection claims a video as its season, or null when it is
 * not a playlist. Collections without a season, a playlist subscription or a
 * source key are left out on purpose: startup labels every unlabelled
 * collection "manual", so a hand-made list cannot be told from an old playlist.
 */
function seasonClaim(
  collection: StoredCollection,
  current: SeasonPath | null,
  playlistShows: ReadonlyMap<string, string>
): number | null {
  if (collection.origin === "author_auto") return null;
  if (collection.seasonNumber) {
    return current &&
      current.season === collection.seasonNumber &&
      normalizePathSegmentForCompare(current.show) ===
        normalizePathSegmentForCompare(collection.seasonShow)
      ? 0
      : 1;
  }
  if (playlistShows.has(collection.id)) return 2;
  return collection.sourceType ? 3 : null;
}

/**
 * The batch rename counterpart of {@link applyPlaylistSeason}: fills the season
 * and episode of every local video into `sourceOptions`. A file already in its
 * season and date keeps its number, so a second run changes nothing.
 *
 * Numbers come from the library alone. The rename job refuses to start while a
 * download is active and blocks new ones, so none can be in flight.
 */
export function assignStoredPlaylistSeasons(
  videos: Video[],
  sourceOptions: Map<string, FilenameTemplateSourceOptions>,
  settings: NamingSettings
): void {
  if (!usesPlaylistSeason(settings)) return;

  const playlistShows = getPlaylistSubscriptionShows();
  const memberships = new Map<
    string,
    Array<{ collection: StoredCollection; position: number }>
  >();
  for (const collection of storageService.getCollections().sort(byCreation)) {
    collection.videos.forEach((videoId, position) => {
      const list = memberships.get(videoId) ?? [];
      list.push({ collection, position });
      memberships.set(videoId, list);
    });
  }

  const highest = new Map<string, number>();
  const reserve = ({ show, season, date, index }: SeasonPath): void => {
    const key = episodeKey(show, season, date);
    highest.set(key, Math.max(highest.get(key) ?? 0, index));
  };

  const placements: StoredPlacement[] = [];
  for (const video of videos) {
    const current = parseSeasonPath(video.videoPath);
    if (!video.videoPath?.startsWith("/videos/")) {
      // Not renamed, but a file in cloud storage still holds its number.
      if (current) reserve(current);
      continue;
    }

    const best = (memberships.get(video.id) ?? [])
      .map((membership) => ({
        ...membership,
        claim: seasonClaim(membership.collection, current, playlistShows),
      }))
      .filter((membership) => membership.claim !== null)
      .sort((a, b) => a.claim! - b.claim!)[0];
    placements.push({
      video,
      current,
      collection: best?.collection,
      position: best?.position ?? 0,
      ...placeWithoutPlaylist(video, current, sourceOptions.get(video.id)),
    });
  }

  // Oldest playlist first, so the numbers follow the order they were added.
  const claimed = placements
    .filter((placement) => placement.collection)
    .sort((a, b) => byCreation(a.collection!, b.collection!));
  const seasons = new Map<
    string,
    ReturnType<typeof storageService.getOrAssignCollectionSeason>
  >();
  for (const placement of claimed) {
    const { id, seasonNumber } = placement.collection!;
    if (!seasons.has(id)) {
      const show = toShowFolder(
        playlistShows.get(id),
        placement.video.author || "Unknown"
      );
      seasons.set(
        id,
        storageService.getOrAssignCollectionSeason(
          id,
          show,
          seasonNumber ? new Set() : seasonNumbersInUse(show)
        )
      );
    }
    const assigned = seasons.get(id);
    if (assigned) {
      placement.show = assigned.show;
      placement.season = assigned.number;
    }
  }

  const waiting: StoredPlacement[] = [];
  for (const placement of placements) {
    const { current, video } = placement;
    if (
      current &&
      episodeKey(current.show, current.season, current.date) ===
        episodeKey(placement.show, placement.season, placement.date)
    ) {
      reserve(current);
      sourceOptions.set(video.id, {
        ...sourceOptions.get(video.id),
        sourceCustomName: current.show,
        seasonNumber: current.season,
        episodeNumber: toEpisodeNumber(current.date, current.index),
      });
    } else {
      waiting.push(placement);
    }
  }

  waiting.sort(
    (a, b) =>
      a.position - b.position ||
      (a.video.addedAt || "").localeCompare(b.video.addedAt || "") ||
      a.video.id.localeCompare(b.video.id)
  );
  for (const { video, show, season, date } of waiting) {
    const key = episodeKey(show, season, date);
    const index = nextIndex(key, highest.get(key) ?? 0);
    highest.set(key, index);
    sourceOptions.set(video.id, {
      ...sourceOptions.get(video.id),
      sourceCustomName: show,
      seasonNumber: season,
      episodeNumber: toEpisodeNumber(date, index),
    });
  }
}

/** Where a video goes when no playlist claims it: its upload year. */
function placeWithoutPlaylist(
  video: Video,
  current: SeasonPath | null,
  options: FilenameTemplateSourceOptions | undefined
): Pick<StoredPlacement, "show" | "season" | "date"> {
  const uploadDate = (video.date || "").replace(/[^0-9]/g, "").slice(0, 8);
  // A missing upload date is filled with today's, which would move the file
  // again tomorrow. Trust the date already in its name.
  const date = uploadDate.slice(2) || current?.date || todayAsDate();
  const year =
    Number(uploadDate.slice(0, 4)) ||
    (current && isYearSeason(current.season)
      ? current.season
      : new Date().getFullYear());
  // A file already in a playlist season stays there: its collection link may
  // have failed, and that must not undo the download's placement.
  if (current && (!isYearSeason(current.season) || current.season === year)) {
    return { show: current.show, season: current.season, date };
  }
  return {
    show: toShowFolder(options?.sourceCustomName, video.author || "Unknown"),
    season: year,
    date,
  };
}

function todayAsDate(): string {
  const today = new Date();
  return [today.getFullYear() % 100, today.getMonth() + 1, today.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("");
}

/** @internal Test helper: forget the numbers issued by this process. */
export function resetIssuedEpisodeIndexesForTests(): void {
  issuedIndexes.clear();
}
