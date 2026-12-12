import { NextFunction, Request, Response } from "express";
import multer from "multer";
import { DownloadError, ServiceError } from "../errors/DownloadErrors";
import { isCsrfTokenError } from "./csrfMiddleware";
import { logger } from "../utils/logger";

const STATIC_ASSET_PATH_PREFIXES = [
  "/assets",
  "/images",
  "/images-small",
  "/videos",
  "/avatars",
  "/subtitles",
  "/favicon",
  "/site.webmanifest",
];

type ErrorWithHttpMetadata = Error & {
  code?: string;
  status?: number;
  statusCode?: number;
  type?: string;
};

function getErrorStatus(err: ErrorWithHttpMetadata): number | undefined {
  const status = err.status ?? err.statusCode;
  return typeof status === "number" ? status : undefined;
}

function getRequestPath(req: Request): string {
  return typeof req.path === "string" ? req.path : "";
}

function isStaticAssetRequest(req: Request): boolean {
  const requestPath = getRequestPath(req);
  return STATIC_ASSET_PATH_PREFIXES.some((prefix) =>
    requestPath.startsWith(prefix)
  );
}

function isApiOrCloudRequest(req: Request): boolean {
  const requestPath = getRequestPath(req);
  return requestPath.startsWith("/api") || requestPath.startsWith("/cloud");
}

function respondNotFound(req: Request, res: Response): void {
  if (isApiOrCloudRequest(req)) {
    res.status(404).json({ error: "Not Found" });
    return;
  }

  res.status(404).send("Not Found");
}

/**
 * Global error handling middleware
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Once streaming starts, Express must close the response on failure rather
  // than attempting to send a second set of headers.
  if (res.headersSent) {
    next(err);
    return;
  }
  if (res.destroyed) return;

  // Handle Multer errors (file size exceeded, unexpected field, etc.)
  if (err instanceof multer.MulterError) {
    const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? req.path === "/api/authors/avatar" || req.path === "/authors/avatar"
          ? "File too large. Maximum avatar size is 2 MiB."
          : req.path.includes("/subtitles")
          ? "File too large. Maximum size is 10 MB."
          : req.path.endsWith("/settings/custom-icon")
          ? "File too large. Maximum icon size is 5 MiB."
          : "File too large. Maximum size is 100 GB per file."
        : err.message;
    res.status(status).json({ error: message, type: "validation" });
    return;
  }

  // Handle DownloadErrors (expected errors during download/processing)
  if (err instanceof DownloadError) {
    logger.warn(`[DownloadError] ${err.type}: ${err.message}`);

    res.status(400).json({
      error: err.message,
      type: err.type,
      recoverable: err.recoverable,
    });
    return;
  }

  // Handle ServiceErrors (business logic errors)
  if (err instanceof ServiceError) {
    logger.warn(`[ServiceError] ${err.type}: ${err.message}`);

    // Determine status code based on error type
    let statusCode = 400;
    if (err.type === "not_found") statusCode = 404;
    else if (err.type === "duplicate") statusCode = 409; // Conflict
    else if (err.type === "execution") statusCode = 500;
    else if (err.type === "database") statusCode = 500;
    else if (err.type === "migration") statusCode = 500;

    res.status(statusCode).json({
      error: err.message,
      type: err.type,
      recoverable: err.recoverable,
    });
    return;
  }

  if (isCsrfTokenError(err)) {
    logger.warn(`[CSRF] ${err.message}`);
    res.status(403).json({
      error: err.message || "invalid csrf token",
      type: "csrf",
    });
    return;
  }

  const errorWithHttpMetadata = err as ErrorWithHttpMetadata;
  const errorStatus = getErrorStatus(errorWithHttpMetadata);

  if (
    errorStatus === 413 ||
    errorWithHttpMetadata.type === "entity.too.large"
  ) {
    res.status(413).json({
      error: "Payload too large.",
      type: "validation",
    });
    return;
  }

  // send/serve-static reject an unsatisfiable Range with a 416 error, having
  // already set the Content-Range header that tells the client the real length.
  // Without this the error falls through to the unknown branch below and the
  // response becomes a 500, hiding the status a range-requesting player needs
  // to recover from a stale length. A malformed or empty Range reaches here too
  // on Express 4; Express 5's send ignores those and serves the full body.
  if (errorStatus === 416) {
    res.status(416).send("Range Not Satisfiable");
    return;
  }

  const isStaticAssetNotFound =
    isStaticAssetRequest(req) &&
    (errorStatus === 404 || errorWithHttpMetadata.code === "ENOENT");
  const isApiOrCloudNotFound =
    isApiOrCloudRequest(req) && errorStatus === 404;

  if (isStaticAssetNotFound || isApiOrCloudNotFound) {
    respondNotFound(req, res);
    return;
  }

  // Handle unknowns
  logger.error("Unhandled error", err);

  res.status(500).json({
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
}

/**
 * Wrapper for async route handlers to catch errors
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
