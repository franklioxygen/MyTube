import { createHash } from "node:crypto";
import axios from "axios";
import { SPONSORBLOCK_CATEGORIES } from "../../types/settings";
import { VERSION } from "../../version";
import { resolveProxiedAxiosConfigForUrl } from "../downloaders/bilibili/bilibiliConfig";

/**
 * Read-only SponsorBlock lookups (issue #555). Only the server talks to the
 * segment databases, and only through the hash-prefix endpoint, so upstream
 * learns that one of roughly 1/65536 of all videos was looked up, never which.
 *
 * YouTube videos are looked up on sponsor.ajay.app; Bilibili videos on the
 * BilibiliSponsorBlock server the admin names (issue #596), which runs the
 * same API keyed by BV ID. bsbsb.top, its first home, is gone.
 */

export type SponsorBlockProvider = "youtube" | "bilibili";

/** YouTube's segment database. Bilibili has none of its own: see the settings. */
export const YOUTUBE_SPONSORBLOCK_SERVER = "https://sponsor.ajay.app";

/** Which segment database knows a video, and by which ID. */
export interface SponsorBlockIdentity {
  provider: SponsorBlockProvider;
  id: string;
}

const HASH_PREFIX_LENGTH = 4;
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const MAX_SEGMENTS = 200;
/** What one cache entry holds at most: a Bilibili answer covers every part of a BV id. */
const MAX_TOTAL_SEGMENTS = 1_000;
const MAX_UUID_LENGTH = 128;
const BILIBILI_CID = /^[1-9]\d{0,19}$/;

// Everything a later phase may use is fetched up front, so the cache never
// depends on the viewer's category settings. Chapters are not fetched.
const NON_SKIP_CATEGORIES = ["poi_highlight", "exclusive_access"];

interface ProviderConfig {
  categories: readonly string[];
  /** The video's own URL: the lookup goes through the proxy yt-dlp uses for it. */
  videoUrl: (id: string) => string;
  headers?: Record<string, string>;
}

const PROVIDERS: Record<SponsorBlockProvider, ProviderConfig> = {
  youtube: {
    categories: [...SPONSORBLOCK_CATEGORIES, ...NON_SKIP_CATEGORIES],
    videoUrl: (id) => `https://www.youtube.com/watch?v=${id}`,
  },
  bilibili: {
    // Its servers answer 400 to the whole request for a category they lack.
    categories: [
      ...SPONSORBLOCK_CATEGORIES.filter((category) => category !== "hook"),
      ...NON_SKIP_CATEGORIES,
    ],
    videoUrl: (id) => `https://www.bilibili.com/video/${id}`,
    // Its API asks every client to name itself and its version in these two headers.
    headers: {
      Origin: "https://github.com/franklioxygen/MyTube",
      "X-Ext-Version": VERSION.number,
    },
  },
};

const FETCHED_ACTION_TYPES = ["skip", "mute", "poi", "full"] as const;
export type SponsorActionType = (typeof FETCHED_ACTION_TYPES)[number];

export interface SponsorSegment {
  uuid: string;
  category: string;
  actionType: SponsorActionType;
  start: number;
  end: number;
  /** Duration of the video the segment was submitted against; 0 when unknown. */
  videoDuration: number;
  /** Bilibili only: the CID of the part (分P) the segment was submitted for. */
  cid?: string;
}

/**
 * `proxy`: the configured proxy is unusable, so nothing was sent.
 * `rateLimited`: upstream answered 429. `upstream`: any other failure.
 */
export type SponsorBlockFailureKind = "proxy" | "rateLimited" | "upstream";

export class SponsorBlockUnavailableError extends Error {
  constructor(readonly kind: SponsorBlockFailureKind) {
    super(`SponsorBlock lookup failed (${kind})`);
    this.name = "SponsorBlockUnavailableError";
  }
}

/** Both databases hash the raw ID: a YouTube ID, or a BV ID as written. */
export function sponsorBlockHashPrefix(videoId: string): string {
  return createHash("sha256")
    .update(videoId)
    .digest("hex")
    .slice(0, HASH_PREFIX_LENGTH);
}

const finiteNonNegative = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

/** Upstream data is untrusted: keep only well-formed, known segments. */
export function normalizeSponsorSegments(
  raw: unknown,
  provider: SponsorBlockProvider = "youtube"
): SponsorSegment[] {
  const { categories } = PROVIDERS[provider];
  if (!Array.isArray(raw)) return [];
  const segments: SponsorSegment[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const { segment, category, actionType, UUID, videoDuration, cid } =
      item as Record<string, unknown>;
    if (!Array.isArray(segment) || segment.length !== 2) continue;
    const [start, end] = segment;
    if (!finiteNonNegative(start) || !finiteNonNegative(end) || end < start) continue;
    if (typeof category !== "string" || !categories.includes(category)) continue;
    if (!FETCHED_ACTION_TYPES.includes(actionType as SponsorActionType)) continue;
    if (typeof UUID !== "string" || !UUID || UUID.length > MAX_UUID_LENGTH) continue;
    const normalized: SponsorSegment = {
      uuid: UUID,
      category,
      actionType: actionType as SponsorActionType,
      start,
      end,
      videoDuration: finiteNonNegative(videoDuration) ? videoDuration : 0,
    };
    if (
      provider === "bilibili" &&
      (typeof cid === "string" || Number.isSafeInteger(cid)) &&
      BILIBILI_CID.test(String(cid))
    ) {
      normalized.cid = String(cid);
    }
    segments.push(normalized);
  }
  // A Bilibili answer covers every part, so each part (CID) gets its own cap;
  // YouTube segments carry no CID and share one.
  const perPart = new Map<string | undefined, number>();
  return segments
    .sort((a, b) => a.start - b.start)
    .filter((segment) => {
      const count = (perPart.get(segment.cid) ?? 0) + 1;
      perPart.set(segment.cid, count);
      return count <= MAX_SEGMENTS;
    })
    .slice(0, MAX_TOTAL_SEGMENTS);
}

/**
 * Segments for one video from the server at `serverUrl`, a base URL without
 * a trailing slash; an empty list when it has none.
 */
export async function fetchSponsorSegments(
  { provider, id: videoId }: SponsorBlockIdentity,
  serverUrl: string
): Promise<SponsorSegment[]> {
  const { categories, videoUrl, headers } = PROVIDERS[provider];
  // Resolved for the video's own URL on purpose: "proxy only YouTube" users
  // need the proxy for YouTube-side services, and a broken proxy must mean
  // "do not send", never "send directly".
  const proxyConfig = resolveProxiedAxiosConfigForUrl(videoUrl(videoId));
  if (proxyConfig === null) throw new SponsorBlockUnavailableError("proxy");

  try {
    // serverUrl is sponsor.ajay.app or the admin's own setting, an http(s) URL
    // checked on save and again on read; only the fixed lookup path is added.
    const response = await axios.get(
      `${serverUrl}/api/skipSegments/${sponsorBlockHashPrefix(videoId)}`, // nosemgrep
      {
        ...proxyConfig,
        params: {
          categories: JSON.stringify(categories),
          actionTypes: JSON.stringify(FETCHED_ACTION_TYPES),
        },
        headers: {
          Accept: "application/json",
          "User-Agent": `MyTube/${VERSION.number}`,
          ...headers,
        },
        responseType: "json",
        timeout: REQUEST_TIMEOUT_MS,
        maxRedirects: 0,
        maxContentLength: MAX_RESPONSE_BYTES,
        // SponsorBlock says "no video with this prefix" with a 404 and an
        // empty list. Any other 404, such as a dead server's error page, is a
        // failure: read as "no segments", it would hide that nothing works.
        validateStatus: (status) => status === 200 || status === 404,
      }
    );
    if (!Array.isArray(response.data)) {
      throw new SponsorBlockUnavailableError("upstream");
    }
    const entry = response.data.find(
      (item: unknown) =>
        typeof item === "object" &&
        item !== null &&
        (item as { videoID?: unknown }).videoID === videoId
    ) as { segments?: unknown } | undefined;
    return entry ? normalizeSponsorSegments(entry.segments, provider) : [];
  } catch (error) {
    if (error instanceof SponsorBlockUnavailableError) throw error;
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    throw new SponsorBlockUnavailableError(
      status === 429 ? "rateLimited" : "upstream"
    );
  }
}
