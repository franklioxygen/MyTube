import { logger } from "../../utils/logger";
import { bilibiliDanmakuIdentity, fetchBilibiliPartCid } from "../danmaku/bilibili";
import * as storageService from "../storageService";
import type { Video } from "../storageService/types";
import {
  fetchSponsorSegments,
  SponsorBlockUnavailableError,
  type SponsorBlockProvider,
  type SponsorSegment,
} from "./client";

// `source` is not a typed member of Video; the row carries it all the same.
// `sourceUrl` says which part (分P) of a Bilibili video the file is.
type SponsorBlockVideo = Pick<Video, "sourceVideoId"> &
  Partial<Pick<Video, "sourceUrl">> & { source?: unknown };

/**
 * Playback-time SponsorBlock data for library videos (issue #555): YouTube
 * videos from SponsorBlock, Bilibili videos from BilibiliSponsorBlock.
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

export interface SponsorBlockIdentity {
  provider: SponsorBlockProvider;
  id: string;
}

interface CacheEntry {
  segments: SponsorSegment[];
  fetchedAt: number;
}

/** Keyed by provider and ID; a Bilibili entry holds every part of its BV ID. */
const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<CacheEntry | null>>();
const backoffUntil: Record<SponsorBlockProvider, number> = { youtube: 0, bilibili: 0 };
/** `${bvid}:${part}` → that part's CID, which never changes. */
const partCids = new Map<string, string>();
let partLookupBackoffUntil = 0;

/**
 * Which segment database knows this video, and by which ID. source_video_id
 * is backfilled from source_url at startup, so no URL parsing is needed here.
 * Bilibili videos stored by av number are not supported: BilibiliSponsorBlock
 * knows videos by BV ID only.
 */
export function sponsorBlockIdentity(video: SponsorBlockVideo): SponsorBlockIdentity | null {
  const id = video.sourceVideoId;
  if (!id) return null;
  if (video.source === "youtube" && YOUTUBE_ID.test(id)) return { provider: "youtube", id };
  if (video.source === "bilibili" && BILIBILI_BVID.test(id)) return { provider: "bilibili", id };
  return null;
}

function isFresh(entry: CacheEntry, now: number): boolean {
  const ttl = entry.segments.length > 0 ? TTL_WITH_SEGMENTS_MS : TTL_WITHOUT_SEGMENTS_MS;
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
function refresh(key: string, { provider, id }: SponsorBlockIdentity): Promise<CacheEntry | null> {
  const pending = inFlight.get(key);
  if (pending) return pending;
  if (Date.now() < backoffUntil[provider] || inFlight.size >= MAX_IN_FLIGHT) {
    return Promise.resolve(null);
  }
  const request = fetchSponsorSegments(id, provider)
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

/** The part a Bilibili file was downloaded from; 1, as on Bilibili, when the URL names none. */
function bilibiliPart(video: SponsorBlockVideo): number {
  try {
    return bilibiliDanmakuIdentity({ sourceUrl: video.sourceUrl ?? "" }).part;
  } catch {
    return 1;
  }
}

/** Null when Bilibili cannot say just now; failures back off. */
async function bilibiliPartCid(bvid: string, part: number): Promise<string | null> {
  const key = `${bvid}:${part}`;
  const known = partCids.get(key);
  if (known) {
    remember(partCids, key, known);
    return known;
  }
  if (Date.now() < partLookupBackoffUntil) return null;
  try {
    const cid = await fetchBilibiliPartCid(
      { id: bvid, part },
      AbortSignal.timeout(PART_LOOKUP_TIMEOUT_MS)
    );
    remember(partCids, key, cid);
    return cid;
  } catch (error) {
    partLookupBackoffUntil = Date.now() + PART_LOOKUP_BACKOFF_MS;
    logger.warn("Bilibili part lookup for SponsorBlock failed", {
      reason: error instanceof Error ? error.message : "unknown",
    });
    return null;
  }
}

/**
 * One BV ID covers every part (分P) of a video, and each segment names the
 * part it was made for by CID. A single-part video needs nothing more; for
 * a later part, or segments spread over several, Bilibili is asked for this
 * part's CID once. Without it every segment is passed on, and the player
 * still drops those whose recorded duration does not fit the file.
 */
async function segmentsForBilibiliPart(
  bvid: string,
  video: SponsorBlockVideo,
  segments: SponsorSegment[]
): Promise<SponsorSegment[]> {
  if (segments.length === 0) return segments;
  const part = bilibiliPart(video);
  if (part === 1 && new Set(segments.map((segment) => segment.cid)).size === 1) {
    return segments;
  }
  const cid = await bilibiliPartCid(bvid, part);
  return cid ? segments.filter((segment) => segment.cid === cid) : segments;
}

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
  if (storageService.getSettings()[ENABLED_SETTING[identity.provider]] !== true) {
    return { status: "disabled", segments: [] };
  }

  const key = `${identity.provider}:${identity.id}`;
  const cached = cache.get(key);
  let entry: CacheEntry | null | undefined = cached;
  if (cached && isFresh(cached, Date.now())) {
    remember(cache, key, cached);
  } else {
    // An expired answer is still better than none while upstream is down.
    entry = (await refresh(key, identity)) ?? cached;
  }
  if (!entry) return { status: "unavailable", segments: [] };
  return resultOf(
    identity.provider === "bilibili"
      ? await segmentsForBilibiliPart(identity.id, video, entry.segments)
      : entry.segments
  );
}

export function resetSponsorBlockCacheForTests(): void {
  cache.clear();
  inFlight.clear();
  partCids.clear();
  backoffUntil.youtube = 0;
  backoffUntil.bilibili = 0;
  partLookupBackoffUntil = 0;
}
