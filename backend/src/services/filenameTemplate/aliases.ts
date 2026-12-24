import { FilenameTemplateContext } from "./types";

/** One season per playlist, or per upload year outside a playlist (issue #411). */
export const PLAYLIST_SEASON_ALIAS = "season_by_playlist__episode_by_date";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Computes alias variable values from the normalized context.
 * Returns a map of alias variable name -> rendered string.
 * All aliases are injected into the renderer before segment sanitization.
 */
export function computeAliases(
  ctx: FilenameTemplateContext
): Record<string, string> {
  const year = ctx.uploadYear || "0000";
  const month = ctx.uploadMonth || "00";
  const day = ctx.uploadDay || "00";
  const idx = ctx.mediaPlaylistIndexWithinDate ?? ctx.mediaPlaylistIndex;
  const idxStr = idx !== undefined ? pad2(idx) : "00";

  const seasonFromDate = year; // e.g. "2026"
  const seasonEpisodeFromDate = `s${year}e${month}${day}`; // e.g. "s2026e0430"
  const seasonEpisodeIndexFromDate = `s${year}e${month}${day}${idxStr}`; // e.g. "s2026e043001"

  const seasonByYearEpByDate = `Season ${year}/s${year}e${month}${day}`;
  const seasonByYearEpByDateAndIndex = `Season ${year}/s${year}e${month}${day}${idxStr}`;

  const playlistIndex = ctx.mediaPlaylistIndex ?? 0;
  const staticSeasonEpByIndex = `Season 1/s01e${pad2(playlistIndex)}`;
  const staticSeasonEpByDate = `Season 1/s01e${year}${month}${day}`;

  // Numbered by playlistSeason.ts; the fallbacks only serve contexts that never
  // reach it.
  const playlistSeason = pad2(ctx.seasonNumber ?? Number(year));
  const playlistEpisode = String(
    ctx.episodeNumber ?? `${year.slice(-2)}${month}${day}001`
  ).padStart(9, "0");

  return {
    [PLAYLIST_SEASON_ALIAS]: `Season ${playlistSeason}/s${playlistSeason}e${playlistEpisode}`,
    season_from_date: seasonFromDate,
    season_episode_from_date: seasonEpisodeFromDate,
    season_episode_index_from_date: seasonEpisodeIndexFromDate,
    season_by_year__episode_by_date: seasonByYearEpByDate,
    season_by_year__episode_by_date_and_index: seasonByYearEpByDateAndIndex,
    static_season__episode_by_index: staticSeasonEpByIndex,
    static_season__episode_by_date: staticSeasonEpByDate,
  };
}

/**
 * The playlist index a `static_season__episode_by_index` name was rendered
 * with, or 0 for any other path. Five digits at most: the by-date variant
 * writes an eight-digit date in the same place. Paths stored by a native
 * Windows install keep their backslashes.
 */
export function parseStaticSeasonIndex(videoPath: string): number {
  return Number(/[\\/]Season 1[\\/]s01e(\d{2,5})(?!\d)/.exec(videoPath)?.[1] ?? 0);
}
