import express, { Express, Request, Response } from "express";
import fs from "fs-extra";
import path from "path";
import {
  AVATARS_DIR,
  CLOUD_THUMBNAIL_CACHE_DIR,
  CUSTOM_ICONS_DIR,
  IMAGES_DIR,
  IMAGES_SMALL_DIR,
  SUBTITLES_DIR,
  VIDEOS_DIR,
} from "../config/paths";
import { authMiddleware } from "../middleware/authMiddleware";
import {
  requireAuthenticatedMediaAccess,
  requireVisibleMediaForVisitors,
} from "../middleware/mediaAuthMiddleware";
import {
  ensureSmallThumbnailForRelativePath,
  getThumbnailRelativePath,
} from "../services/thumbnailMirrorService";
import { getWildcardParam } from "../utils/paramUtils";
import {
  normalizeSafeAbsolutePath,
  resolveSafeChildPath,
} from "../utils/security";

// Media-serving routes were historically mounted before the API auth stack,
// leaving them fully unauthenticated (GHSA-rwwf-29mq-5j43). These two
// middlewares re-introduce the credential check for media access:
//  - authMiddleware: resolves req.user / req.apiKeyAuthenticated (does not block)
//  - requireAuthenticatedMediaAccess: enforces login when loginEnabled=true
const mediaAuthStack = [authMiddleware, requireAuthenticatedMediaAccess];

const setCommonImageHeaders = (res: Response): void => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("X-Content-Type-Options", "nosniff");
};

const IMAGE_MIME_TYPES = new Map([
  [".gif", "image/gif"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

const getImageMimeType = (filePath: string): string | null =>
  IMAGE_MIME_TYPES.get(path.extname(filePath).toLowerCase()) ?? null;

// Vite content-hashes every file under /assets, so a given URL never changes
// what it serves and the browser can keep it without revalidating.
const FRONTEND_ASSET_CACHE_OPTIONS = {
  immutable: true,
  maxAge: "1y",
} as const;

// The frontend build writes a .br and a .gz copy next to each of these
// (frontend/vite.config.js). Brotli first: it is the smaller of the two.
const PRECOMPRESSED_ASSET_EXTENSIONS = new Set([".css", ".js", ".svg"]);
const PRECOMPRESSED_ENCODINGS = [
  { encoding: "br", extension: ".br" },
  { encoding: "gzip", extension: ".gz" },
] as const;

// Answers a frontend asset request with the copy the build compressed ahead
// of time. Without it the backend sends the bundle as-is, about four times
// the bytes, to every deployment that has no nginx in front of it.
//
// Each copy is looked up by express.static, with the encoding's extension
// added to the request path, so this code never builds a file path from the
// request itself.
const servePrecompressedFrontendAsset = (
  assetsDir: string,
): express.RequestHandler => {
  const copies = PRECOMPRESSED_ENCODINGS.map(({ encoding, extension }) => ({
    encoding,
    extension,
    serve: express.static(assetsDir, {
      ...FRONTEND_ASSET_CACHE_OPTIONS,
      index: false,
      redirect: false,
      // Called only once the copy is found, so a miss leaves the response
      // untouched for the next handler.
      setHeaders: (res: Response, filePath: string) => {
        res.setHeader("Content-Encoding", encoding);
        // Otherwise the type would come from the ".br" or ".gz" ending.
        res.type(path.extname(filePath.slice(0, -extension.length)));
      },
    }),
  }));

  return (req, res, next) => {
    const assetExtension = path.posix.extname(req.path).toLowerCase();
    if (
      (req.method !== "GET" && req.method !== "HEAD") ||
      !PRECOMPRESSED_ASSET_EXTENSIONS.has(assetExtension)
    ) {
      next();
      return;
    }

    res.vary("Accept-Encoding");
    // A byte range addresses the original file, not the compressed copy.
    if (req.headers.range !== undefined) {
      next();
      return;
    }

    const originalUrl = req.url;
    const queryStart = originalUrl.indexOf("?");
    const pathname =
      queryStart === -1 ? originalUrl : originalUrl.slice(0, queryStart);
    const query = queryStart === -1 ? "" : originalUrl.slice(queryStart);

    const tryCopy = (index: number): void => {
      const copy = copies[index];
      if (!copy) {
        next();
        return;
      }
      if (!req.acceptsEncodings(copy.encoding)) {
        tryCopy(index + 1);
        return;
      }

      req.url = `${pathname}${copy.extension}${query}`;
      copy.serve(req, res, (error?: unknown) => {
        req.url = originalUrl;
        if (error != null) {
          next(error);
          return;
        }
        tryCopy(index + 1);
      });
    };

    tryCopy(0);
  };
};

// The icons the frontend links from the site root (frontend/public). favicon.svg
// is also the logo in the header and on the login page.
const APP_ICON_NAMES = new Set([
  "apple-touch-icon.png",
  "favicon-16.png",
  "favicon-32.png",
  "favicon-48.png",
  "favicon.ico",
  "favicon.png",
  "favicon.svg",
  "icon-192.png",
  "icon-maskable-192.png",
  "icon-maskable-512.png",
]);

// Stands in for every icon the admin has not replaced one by one.
const CUSTOM_ICON_FALLBACK_NAME = "icon.png";

// Answers an app icon request with the admin's replacement from
// customIconsDir: a file with the icon's own name, or else icon.png. With
// neither, the request goes on to the built-in icon. Only the names above are
// looked up, so nothing else in the folder is reachable.
const serveCustomAppIcon = (
  customIconsDir: string,
): express.RequestHandler => {
  const serve = express.static(customIconsDir, {
    dotfiles: "ignore",
    index: false,
    redirect: false,
  });

  return (req, res, next) => {
    if (
      (req.method !== "GET" && req.method !== "HEAD") ||
      !APP_ICON_NAMES.has(req.path.slice(1))
    ) {
      next();
      return;
    }

    serve(req, res, (error?: unknown) => {
      if (error != null) {
        next(error);
        return;
      }

      const originalUrl = req.url;
      req.url = `/${CUSTOM_ICON_FALLBACK_NAME}`;
      serve(req, res, (fallbackError?: unknown) => {
        req.url = originalUrl;
        next(fallbackError);
      });
    });
  };
};

const isReservedBackendPath = (requestPath: string): boolean =>
  requestPath.startsWith("/api") ||
  requestPath.startsWith("/cloud") ||
  requestPath.startsWith("/feed");

const isSingleSegmentRootFileRequest = (requestPath: string): boolean => {
  const segments = requestPath.split("/").filter(Boolean);
  return (
    segments.length === 1 && path.posix.extname(segments[0] ?? "") !== ""
  );
};

const resolveOriginalThumbnailAbsolutePath = async (
  relativePath: string,
): Promise<string | null> => {
  const candidates: string[] = [];

  for (const baseDir of [IMAGES_DIR, VIDEOS_DIR]) {
    try {
      candidates.push(resolveSafeChildPath(baseDir, relativePath));
    } catch {
      // Ignore traversal attempts and continue checking other managed roots.
    }
  }

  for (const candidate of candidates) {
    if (await fs.pathExists(candidate)) {
      return candidate;
    }
  }

  return null;
};

const ensureSmallThumbnail = async (
  req: Request,
  res: Response,
  next: express.NextFunction,
): Promise<void> => {
  const wildcardPath = getWildcardParam(req.params);
  const relativePath = getThumbnailRelativePath(
    typeof wildcardPath === "string" ? wildcardPath : req.path,
  );

  if (!relativePath) {
    res.status(400).send("Invalid image path");
    return;
  }

  try {
    await ensureSmallThumbnailForRelativePath(relativePath);
    next();
  } catch (error) {
    const fallbackAbsolutePath = await resolveOriginalThumbnailAbsolutePath(
      relativePath,
    );
    if (!fallbackAbsolutePath) {
      next(error);
      return;
    }

    setCommonImageHeaders(res);
    res.sendFile(fallbackAbsolutePath, (sendFileError?: Error | null) => {
      if (sendFileError != null) {
        next(sendFileError);
      }
    });
  }
};

export const registerStaticRoutes = (
  app: Express,
  frontendDist: string,
  customIconsDir: string = CUSTOM_ICONS_DIR
): void => {
  const safeFrontendDist = normalizeSafeAbsolutePath(frontendDist);
  const safeFrontendAssetsDir = resolveSafeChildPath(safeFrontendDist, "assets");

  app.use(
    "/videos",
    ...mediaAuthStack,
    requireVisibleMediaForVisitors("videos"),
    express.static(VIDEOS_DIR, {
      fallthrough: false,
      setHeaders: (res, filePath) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader(
          "Access-Control-Expose-Headers",
          "Accept-Ranges, Content-Range, Content-Length"
        );

        const lowerPath = filePath.toLowerCase();
        const imageMimeType = getImageMimeType(lowerPath);
        if (imageMimeType) {
          res.setHeader("Content-Type", imageMimeType);
        } else if (lowerPath.endsWith(".mp4")) {
          res.setHeader("Content-Type", "video/mp4");
        } else if (lowerPath.endsWith(".webm")) {
          res.setHeader("Content-Type", "video/webm");
        } else if (lowerPath.endsWith(".mkv")) {
          res.setHeader("Content-Type", "video/x-matroska");
        } else if (lowerPath.endsWith(".avi")) {
          res.setHeader("Content-Type", "video/x-msvideo");
        } else if (lowerPath.endsWith(".mov")) {
          res.setHeader("Content-Type", "video/quicktime");
        } else if (lowerPath.endsWith(".m4v")) {
          res.setHeader("Content-Type", "video/x-m4v");
        } else if (lowerPath.endsWith(".flv")) {
          res.setHeader("Content-Type", "video/x-flv");
        } else if (lowerPath.endsWith(".3gp")) {
          res.setHeader("Content-Type", "video/3gpp");
        } else if (lowerPath.endsWith(".m4a")) {
          res.setHeader("Content-Type", "audio/mp4");
        } else if (lowerPath.endsWith(".mp3")) {
          res.setHeader("Content-Type", "audio/mpeg");
        } else if (lowerPath.endsWith(".opus")) {
          res.setHeader("Content-Type", "audio/ogg");
        } else if (lowerPath.endsWith(".vtt")) {
          res.setHeader("Content-Type", "text/vtt");
        } else if (lowerPath.endsWith(".srt")) {
          res.setHeader("Content-Type", "application/x-subrip");
        } else if (lowerPath.endsWith(".ass") || lowerPath.endsWith(".ssa")) {
          res.setHeader("Content-Type", "text/x-ssa");
        } else {
          res.setHeader("Content-Type", "video/mp4");
        }
      },
    })
  );

  app.use(
    "/images",
    ...mediaAuthStack,
    requireVisibleMediaForVisitors("images"),
    express.static(IMAGES_DIR, {
      fallthrough: false,
      setHeaders: setCommonImageHeaders,
    })
  );

  app.get(
    "/images-small/{*splat}",
    ...mediaAuthStack,
    requireVisibleMediaForVisitors("images-small"),
    (req, res, next) => {
      void ensureSmallThumbnail(req, res, next);
    }
  );

  app.use(
    "/images-small",
    ...mediaAuthStack,
    requireVisibleMediaForVisitors("images-small"),
    express.static(IMAGES_SMALL_DIR, {
      fallthrough: false,
      setHeaders: setCommonImageHeaders,
    })
  );

  app.use(
    "/avatars",
    ...mediaAuthStack,
    express.static(AVATARS_DIR, {
      fallthrough: false,
      setHeaders: setCommonImageHeaders,
    })
  );

  app.use(
    "/api/cloud/thumbnail-cache",
    ...mediaAuthStack,
    requireVisibleMediaForVisitors("cloud-thumbnail-cache"),
    express.static(CLOUD_THUMBNAIL_CACHE_DIR, {
      fallthrough: false,
    })
  );

  app.use(
    "/subtitles",
    ...mediaAuthStack,
    requireVisibleMediaForVisitors("subtitles"),
    express.static(SUBTITLES_DIR, {
      fallthrough: false,
      setHeaders: (res, filePath) => {
        const lower = filePath.toLowerCase();
        if (lower.endsWith(".vtt")) {
          res.setHeader("Content-Type", "text/vtt");
          res.setHeader("Access-Control-Allow-Origin", "*");
        } else if (lower.endsWith(".srt")) {
          res.setHeader("Content-Type", "application/x-subrip");
          res.setHeader("Access-Control-Allow-Origin", "*");
        } else if (lower.endsWith(".ass") || lower.endsWith(".ssa")) {
          res.setHeader("Content-Type", "text/x-ssa");
          res.setHeader("Access-Control-Allow-Origin", "*");
        }
      },
    })
  );

  app.use(
    "/assets",
    servePrecompressedFrontendAsset(safeFrontendAssetsDir),
    express.static(safeFrontendAssetsDir, {
      ...FRONTEND_ASSET_CACHE_OPTIONS,
      fallthrough: false,
    })
  );

  app.use(serveCustomAppIcon(normalizeSafeAbsolutePath(customIconsDir)));
  app.use(express.static(safeFrontendDist));
};

export const registerSpaFallback = (
  app: Express,
  frontendDist: string
): void => {
  const safeFrontendDist = normalizeSafeAbsolutePath(frontendDist);

  app.get("/{*splat}", (req, res) => {
    if (isReservedBackendPath(req.path)) {
      res.status(404).json({ error: "Not Found" });
      return;
    }

    if (isSingleSegmentRootFileRequest(req.path)) {
      res.status(404).send("Not Found");
      return;
    }

    res.sendFile("index.html", { root: safeFrontendDist });
  });
};
