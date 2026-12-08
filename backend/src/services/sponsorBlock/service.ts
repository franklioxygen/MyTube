import { normalizeSponsorBlockServerUrl } from "../../types/settings";
import { logger } from "../../utils/logger";
import { bilibiliDanmakuIdentity, fetchBilibiliPartCid } from "../danmaku/bilibili";
import * as storageService from "../storageService";
import type { Video } from "../storageService/types";
import {
  fetchSponsorSegments,
  SponsorBlockUnavailableError,
  YOUTUBE_SPONSORBLOCK_SERVER,
  type SponsorBlockIdentity,
  type SponsorBlockProvider,
  type SponsorSegment,
} from "./client";

// `source` is not a typed member of Video; the row carries it all the same.
// `sourceUrl` says which part (分P) of a Bilibili video the file is.
type SponsorBlockVideo = Pick<Video, "sourceVideoId"> &
  Partial<Pick<Video, "sourceUrl">> & { source?: unknown };

/**
 * Playback-time SponsorBlock data for library videos (issue #555): YouTube
 * videos from SponsorBlock, Bilibili videos from the BilibiliSponsorBlock
 * server the admin names (issue #596).
 *
 * Results live in memory only: a restart costs one lookup per video watched
 * again, and playback never waits on them. Persisting them is the second
 * phase, together with fetching at download time, which is what offline
 * playback would need.
 */

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const BILIBILI_BVID = /^BV[0-9A-Za-z]{10}$/;
const CACHE_LIMIT = 500;
const TTL_WITH_SEGMENTS_MS = 24 * 60 * 60 * 1000;
// Fresh subscription downloads are often watched before anyone has submitted
// segments, so an empty answer is rechecked sooner.
const TTL_WITHOUT_SEGMENTS_MS = 60 * 60 * 1000;
const MAX_IN_FLIGHT = 4;
const UPSTREAM_BACKOFF_MS = 60 * 1000;
const RATE_LIMIT_BACKOFF_MS = 5 * 60 * 1000;
const PART_LOOKUP_TIMEOUT_MS = 8_000;
const PART_LOOKUP_BACKOFF_MS = 60 * 1000;

const ENABLED_SETTING = {
  youtube: "sponsorBlockEnabled",
  bilibili: "bilibiliSponsorBlockEnabled",
} as const satisfies Record<SponsorBlockProvider, string>;

export type SponsorBlockStatus =
  | "disabled"
  | "unsupported"
  | "ready"
  | "none"
  | "unavailable";

export interface SponsorBlockResult {
  status: SponsorBlockStatus;
  segments: SponsorSegment[];
}

interface CacheEntry {
  segments: SponsorSegment[];
  fetchedAt: number;
}

/**
 * Keyed by provider, server and ID, so another server's answer is never
 * reused; a Bilibili entry holds every part of its BV ID.
 */
const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<CacheEntry | null>>();
const backoffUntil: Record<SponsorBlockProvider, number> = { youtube: 0, bilibili: 0 };
/** `${bvid}:${part}` → that part's CID, which never changes. */
const partCids = new Map<string, string>();
const partLookups = new Map<string, Promise<string | null>>();
let partLookupBackoffUntil = 0;
/** `${bvid}:${part}` → until when a part Bilibili does not list is not asked about again. */
const missingPartsUntil = new Map<string, number>();

/**
 * Which segment database knows this video, and by which ID. source_video_id
 * is backfilled from source_url at startup. Bilibili videos stored by av
 * number are not supported, since BilibiliSponsorBlock knows videos by BV ID
 * only, nor ones whose source URL cannot say which part (分P) they are:
 * another part's segments could skip the wrong content.
 */
export function sponsorBlockIdentity(video: SponsorBlockVideo): SponsorBlockIdentity | null {
  const id = video.sourceVideoId;
  if (!id) return null;
  if (video.source === "youtube" && YOUTUBE_ID.test(id)) return { provider: "youtube", id };
  if (video.source === "bilibili" && BILIBILI_BVID.test(id) && bilibiliPart(video) !== null) {
    return { provider: "bilibili", id };
  }
  return null;
}

/**
 * Counted by the segments this video gets, so a Bilibili part without any is
 * rechecked as soon as an empty answer, even when other parts have some.
 */
function isFresh(entry: CacheEntry, segmentCount: number, now: number): boolean {
  const ttl = segmentCount > 0 ? TTL_WITH_SEGMENTS_MS : TTL_WITHOUT_SEGMENTS_MS;
  return now - entry.fetchedAt < ttl;
}

/** Re-inserting keeps Map order as least-recently-used first. */
function remember<T>(map: Map<string, T>, key: string, value: T): void {
  map.delete(key);
  map.set(key, value);
  while (map.size > CACHE_LIMIT) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

/** Never rejects: a failed lookup is null, and upstream trouble backs off. */
function refresh(
  key: string,
  identity: SponsorBlockIdentity,
  serverUrl: string
): Promise<CacheEntry | null> {
  const { provider } = identity;
  const pending = inFlight.get(key);
  if (pending) return pending;
  if (Date.now() < backoffUntil[provider] || inFlight.size >= MAX_IN_FLIGHT) {
    return Promise.resolve(null);
  }
  const request = fetchSponsorSegments(identity, serverUrl)
    .then((segments) => {
      const entry = { segments, fetchedAt: Date.now() };
      remember(cache, key, entry);
      return entry;
    })
    .catch((error: unknown) => {
      const kind = error instanceof SponsorBlockUnavailableError ? error.kind : "upstream";
      // A broken proxy sends nothing, so there is nothing to back off from.
      // A shorter backoff never cuts a longer one short (a 503 after a 429).
      if (kind !== "proxy") {
        backoffUntil[provider] = Math.max(
          backoffUntil[provider],
          Date.now() + (kind === "rateLimited" ? RATE_LIMIT_BACKOFF_MS : UPSTREAM_BACKOFF_MS)
        );
      }
      logger.warn("SponsorBlock lookup failed", { provider, kind });
      return null;
    })
    .finally(() => {
      inFlight.delete(key);
    });
  inFlight.set(key, request);
  return request;
}

/**
 * The part a Bilibili file was downloaded from: 1, as on Bilibili, when its
 * URL names none, and null when there is no readable Bilibili URL.
 */
function bilibiliPart(video: SponsorBlockVideo): number | null {
  try {
    return bilibiliDanmakuIdentity({ sourceUrl: video.sourceUrl ?? "" }).part;
  } catch {
    return null;
  }
}

/** Null when Bilibili cannot say just now; failures back off. Concurrent readers share one lookup. */
function bilibiliPartCid(bvid: string, part: number): Promise<string | null> {
  const key = `${bvid}:${part}`;
  const known = partCids.get(key);
  if (known) {
    remember(partCids, key, known);
    return Promise.resolve(known);
  }
  const pending = partLookups.get(key);
  if (pending) return pending;
  if (Date.now() < Math.max(partLookupBackoffUntil, missingPartsUntil.get(key) ?? 0)) {
    return Promise.resolve(null);
  }
  const lookup = fetchBilibiliPartCid({ id: bvid, part }, AbortSignal.timeout(PART_LOOKUP_TIMEOUT_MS))
    .then((cid) => {
      remember(partCids, key, cid);
      return cid;
    })
    .catch((error: unknown) => {
      const reason = error instanceof Error ? error.message : "unknown";
      // A part the page list lacks (a stale ?p=) says nothing about other videos.
      if (reason === "danmakuMissingCid") {
        remember(missingPartsUntil, key, Date.now() + PART_LOOKUP_BACKOFF_MS);
      } else {
        partLookupBackoffUntil = Date.now() + PART_LOOKUP_BACKOFF_MS;
      }
      logger.warn("Bilibili part lookup for SponsorBlock failed", { reason });
      return null;
    })
    .finally(() => {
      partLookups.delete(key);
    });
  partLookups.set(key, lookup);
  return lookup;
}

/**
 * One BV ID covers every part (分P) of a video, and each segment names the
 * part it was made for by CID, so only segments with this part's CID are
 * used. Bilibili is asked for that CID once per part. Null while it cannot
 * say: a segment of another part could skip this part's content, even one
 * of the same length, so nothing is passed on unchecked.
 */
async function segmentsForBilibiliPart(
  bvid: string,
  video: SponsorBlockVideo,
  segments: SponsorSegment[]
): Promise<SponsorSegment[] | null> {
  if (segments.length === 0) return segments;
  const part = bilibiliPart(video);
  const cid = part === null ? null : await bilibiliPartCid(bvid, part);
  return cid ? segments.filter((segment) => segment.cid === cid) : null;
}

/** Where a provider's segments are looked up; "" while the admin has named no Bilibili server. */
function serverUrlFor(provider: SponsorBlockProvider, bilibiliServerUrl: unknown): string {
  if (provider === "youtube") return YOUTUBE_SPONSORBLOCK_SERVER;
  return normalizeSponsorBlockServerUrl(bilibiliServerUrl) ?? "";
}

const unavailable = (): SponsorBlockResult => ({ status: "unavailable", segments: [] });

/** The CID only chooses the part; the response shape stays the same for both providers. */
const resultOf = (segments: SponsorSegment[]): SponsorBlockResult => ({
  status: segments.length > 0 ? "ready" : "none",
  segments: segments.map(({ uuid, category, actionType, start, end, videoDuration }) => ({
    uuid, category, actionType, start, end, videoDuration,
  })),
});

export async function getSponsorBlockSegments(
  video: SponsorBlockVideo
): Promise<SponsorBlockResult> {
  const identity = sponsorBlockIdentity(video);
  if (!identity) return { status: "unsupported", segments: [] };
  // Checked here too: a client can hold settings older than the switch.
  const settings = storageService.getSettings();
  const serverUrl = serverUrlFor(identity.provider, settings.bilibiliSponsorBlockServerUrl);
  if (settings[ENABLED_SETTING[identity.provider]] !== true || !serverUrl) {
    return { status: "disabled", segments: [] };
  }

  const segmentsOf = (entry: CacheEntry): Promise<SponsorSegment[] | null> =>
    identity.provider === "youtube"
      ? Promise.resolve(entry.segments)
      : segmentsForBilibiliPart(identity.id, video, entry.segments);

  const key = `${identity.provider}:${serverUrl}:${identity.id}`;
  const cached = cache.get(key);
  if (cached) {
    // Touched before the part lookup, so a refresh finishing meanwhile is not overwritten.
    remember(cache, key, cached);
    const segments = await segmentsOf(cached);
    // A refresh cannot name the part either.
    if (!segments) return unavailable();
    if (isFresh(cached, segments.length, Date.now())) return resultOf(segments);
  }
  // An expired answer is still better than none while upstream is down.
  const entry = (await refresh(key, identity, serverUrl)) ?? cached;
  if (!entry) return unavailable();
  const segments = await segmentsOf(entry);
  return segments ? resultOf(segments) : unavailable();
}

export function resetSponsorBlockCacheForTests(): void {
  cache.clear();
  inFlight.clear();
  partCids.clear();
  partLookups.clear();
  missingPartsUntil.clear();
  backoffUntil.youtube = 0;
  backoffUntil.bilibili = 0;
  partLookupBackoffUntil = 0;
}
