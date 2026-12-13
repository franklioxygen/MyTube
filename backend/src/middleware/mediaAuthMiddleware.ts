import { NextFunction, Request, Response } from "express";
import path from "path";
import {
  IMAGES_DIR,
  IMAGES_SMALL_DIR,
  SUBTITLES_DIR,
  VIDEOS_DIR,
} from "../config/paths";
import { isLoginRequired } from "../services/passwordService";
import { getRssToken } from "../services/rssService";
import * as storageService from "../services/storageService";
import { getThumbnailRelativePath } from "../services/thumbnailMirrorService";
import { getStringParam, getWildcardParam } from "../utils/paramUtils";
import { logger } from "../utils/logger";
import {
  lstatSafeSync,
  readdirSafeSync,
  resolveSafeChildPath,
} from "../utils/security";

declare global {
  namespace Express {
    interface Request {
      rssTokenRole?: storageService.VideoCallerRole;
    }
  }
}

// Cookie/query key that carries an RSS feed token so media URLs emitted by the
// RSS feed (which have no session cookie) can still authenticate against the
// media routes when login is enabled. The token id is already the feed's
// secret credential, so this introduces no new secret surface.
export const RSS_MEDIA_TOKEN_COOKIE = "mytube_rss_token";
export const RSS_MEDIA_TOKEN_QUERY = "rss";

// Minimum length a token id must have before we bother hitting the database.
// Matches the feed route's own sanity check in rssController.serveFeed.
const MIN_RSS_TOKEN_LENGTH = 10;

const isLikelyRssToken = (value: unknown): value is string =>
  typeof value === "string" && value.length >= MIN_RSS_TOKEN_LENGTH;

/**
 * Resolve an RSS token from the request (query param first, then cookie).
 * RSS readers fetch feed-emitted image URLs as plain GETs with no session
 * cookie, so the feed appends `?rss=<token>` to those URLs (see rssService).
 */
const getRssTokenFromRequest = (req: Request): string | undefined => {
  const fromQuery = req.query[RSS_MEDIA_TOKEN_QUERY];
  if (isLikelyRssToken(fromQuery)) {
    return fromQuery;
  }

  const fromCookie = req.cookies?.[RSS_MEDIA_TOKEN_COOKIE];
  return isLikelyRssToken(fromCookie) ? fromCookie : undefined;
};

/**
 * Guard for static + cloud media routes (videos/images/subtitles/cloud files).
 *
 * When `loginEnabled` is false (single-user mode), every caller is
 * owner-equivalent and media is served as before.
 *
 * When `loginEnabled` is true, media access requires one of:
 *  - an authenticated session (req.user, admin or visitor — visitor scoping
 *    for hidden content is enforced separately in the video query layer), or
 *  - a valid API key (req.apiKeyAuthenticated), or
 *  - a valid, active RSS feed token (query `?rss=` or cookie), so that media
 *    URLs emitted by an RSS feed keep resolving for RSS readers.
 *
 * Must be mounted AFTER `authMiddleware` (which populates req.user /
 * req.apiKeyAuthenticated) and AFTER cookieParser.
 *
 * Fixes GHSA-rwwf-29mq-5j43: static and cloud media routes were registered
 * before the auth stack and were fully unauthenticated, bypassing the login
 * wall that the frontend enforces.
 */
export const requireAuthenticatedMediaAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!isLoginRequired()) {
    next();
    return;
  }

  if (req.user?.role === "admin" || req.apiKeyAuthenticated === true) {
    next();
    return;
  }

  // RSS readers don't carry a session cookie; allow a feed token and preserve
  // its role so admin RSS feeds can resolve hidden media URLs they emit.
  const rssTokenId = getRssTokenFromRequest(req);
  if (rssTokenId) {
    try {
      const token = await getRssToken(rssTokenId);
      if (token?.isActive) {
        req.rssTokenRole = token.role;
        next();
        return;
      }
    } catch (error) {
      logger.warn("Failed to validate RSS media token", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  if (req.user) {
    next();
    return;
  }

  res.status(401).json({
    success: false,
    error: "Authentication required. Please log in to access this resource.",
  });
};

// The static media mounts strip their route prefix from req.path, so it is
// re-added here to reconstruct the stored web path (e.g. videoPath
// "/videos/foo.mp4"). Cloud routes carry the cloud filename as a route param.
type MediaKind =
  | "videos"
  | "images"
  | "images-small"
  | "subtitles"
  | "cloud-video"
  | "cloud-image"
  | "cloud-thumbnail-cache";

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const isSubtitlePath = (value: string): boolean =>
  /\.(ass|srt|ssa|vtt)$/i.test(value);

const isCloudMediaKind = (kind: MediaKind): boolean =>
  kind === "cloud-video" || kind === "cloud-image";

// The path a local media route reads, decoded the way the handler that serves
// it decodes it: express.static decodes req.path once. Express has already
// decoded the explicit images-small route's wildcard segments, and that route
// finds the original through getThumbnailRelativePath, which drops a "?"
// suffix, blank segments and padding and reads "\" as "/".
const getLocalMediaRequestPath = (kind: MediaKind, req: Request): string => {
  if (kind === "images-small") {
    const wildcardPath = getWildcardParam(req.params);
    if (wildcardPath) {
      const relativePath = getThumbnailRelativePath(wildcardPath);
      return `/${
        relativePath ? relativePath.split(path.sep).join("/") : wildcardPath
      }`;
    }
  }
  return safeDecode(req.path);
};

// Where each local media route reads files. A small thumbnail is made on
// demand from an original under /images or /videos.
const LOCAL_MEDIA_ROOTS: Partial<Record<MediaKind, readonly string[]>> = {
  videos: [VIDEOS_DIR],
  images: [IMAGES_DIR],
  "images-small": [IMAGES_SMALL_DIR, IMAGES_DIR, VIDEOS_DIR],
  subtitles: [SUBTITLES_DIR],
};

const isMissingFileError = (error: unknown): boolean => {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === "ENOENT" || code === "ENOTDIR";
};

// Whether the file a request reaches under a media root is named on disk
// exactly as requested. A filesystem that ignores case or Unicode form (macOS,
// Windows, many NAS shares), a Windows backslash or short name, and a symlink
// each open one file under several names, and only the name the library
// stored matches a video. Every segment is looked up among its directory's
// entries: realpath keeps the requested case on some case-insensitive Linux
// mounts, so it cannot tell the names apart.
const isSpelledAsOnDisk = (root: string, requestPath: string): boolean => {
  const relativePath = requestPath.replace(/^\/+/, "");
  try {
    // lstat, not exists: a dangling symlink still counts as an entry, so it
    // reaches the symlink refusal below instead of passing as missing.
    lstatSafeSync(relativePath, root);
  } catch (error) {
    // No entry under any name: there is nothing to serve from this root.
    return isMissingFileError(error);
  }

  try {
    let directory = root;
    for (const segment of relativePath.split("/")) {
      const name = readdirSafeSync(directory, root).find(
        (entry) => entry === segment,
      );
      if (name === undefined) {
        return false;
      }
      directory = resolveSafeChildPath(directory, name);
      if (lstatSafeSync(directory, root).isSymbolicLink()) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
};

const classifyMediaRequest = (
  kind: MediaKind,
  req: Request
): storageService.MediaVisibility => {
  if (isCloudMediaKind(kind)) {
    const filename = getStringParam(req.params.filename) ?? "";
    return storageService.classifyMediaVisibility({
      exactPaths: [`cloud:${filename}`],
    });
  }

  const requestPath = getLocalMediaRequestPath(kind, req);
  switch (kind) {
    case "videos": {
      const mediaPath = `/videos${requestPath}`;
      const opts: {
        exactPaths: string[];
        subtitlePaths?: string[];
      } = {
        exactPaths: [mediaPath],
      };
      if (isSubtitlePath(mediaPath)) {
        opts.subtitlePaths = [mediaPath];
      }
      return storageService.classifyMediaVisibility(opts);
    }
    case "images":
      return storageService.classifyMediaVisibility({
        exactPaths: [`/images${requestPath}`],
      });
    case "images-small":
      // Small thumbnails mirror the original thumbnail, which may live under
      // either /images or /videos. Check both candidate originals.
      return storageService.classifyMediaVisibility({
        exactPaths: [`/images${requestPath}`, `/videos${requestPath}`],
      });
    case "subtitles":
      return storageService.classifyMediaVisibility({
        subtitlePaths: [`/subtitles${requestPath}`],
      });
    case "cloud-thumbnail-cache":
      return storageService.classifyMediaVisibility({
        cloudThumbnailCacheKeys: [requestPath],
      });
    default:
      return "unknown";
  }
};

/**
 * Whether a non-admin may be served media that no video references. Orphan
 * files and shared assets have no video to check, so they stay reachable, but
 * only when the request names the file exactly as the library stores paths.
 * express.static resolves "//", "./" and "x/.." before reading a file, the
 * filesystem may resolve another case or a symlink, and the cloud resolver
 * strips a leading slash and searches subfolders for a bare filename, so any
 * other spelling could reach a hidden video's file without matching its
 * stored path.
 */
const mayServeUnreferencedMedia = (kind: MediaKind, req: Request): boolean => {
  if (isCloudMediaKind(kind)) {
    // Every cloud file a visitor is sent comes from a stored `cloud:` path.
    return false;
  }
  const requestPath = getLocalMediaRequestPath(kind, req);
  return (
    path.posix.normalize(requestPath) === requestPath &&
    (LOCAL_MEDIA_ROOTS[kind] ?? []).every((root) =>
      isSpelledAsOnDisk(root, requestPath)
    )
  );
};

/**
 * Defense-in-depth per-file visibility guard for static + cloud media routes.
 *
 * `requireAuthenticatedMediaAccess` only enforces *authentication* (the login
 * wall). A logged-in visitor passes that wall, so without this guard they could
 * still fetch a hidden video's file by a known path. This guard closes that gap
 * by classifying the requested media against the videos that reference it and
 * blocking non-admin callers from media that belongs solely to hidden videos.
 * Public media stays reachable, so RSS clients keep working, and so does
 * unreferenced local media requested by its plain path (see
 * mayServeUnreferencedMedia). Part of GHSA-hcm6-w6x8-6jhr.
 *
 * Must be mounted AFTER `authMiddleware` (so `req.user` / `req.apiKeyAuthenticated`
 * are populated) and AFTER `requireAuthenticatedMediaAccess`.
 */
export const requireVisibleMediaForVisitors =
  (kind: MediaKind) =>
  (req: Request, res: Response, next: NextFunction): void => {
    // Single-user mode: no roles, owner-equivalent access to everything.
    if (!isLoginRequired()) {
      next();
      return;
    }

    // Admins and API-key automation (admin-configured owner access) may always
    // reach hidden media.
    if (
      req.user?.role === "admin" ||
      req.rssTokenRole === "admin" ||
      req.apiKeyAuthenticated === true
    ) {
      next();
      return;
    }

    // Visitors and RSS-token callers: never media that belongs solely to a
    // hidden video, nor unreferenced media that may resolve to one.
    const visibility = classifyMediaRequest(kind, req);
    if (
      visibility === "hidden" ||
      (visibility === "unknown" && !mayServeUnreferencedMedia(kind, req))
    ) {
      res.status(404).send("Not Found");
      return;
    }

    next();
  };
