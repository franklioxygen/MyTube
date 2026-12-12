import { Request, Response } from "express";
import { isCancelledError, ValidationError } from "../errors/DownloadErrors";
import downloadManager from "../services/downloadManager";
import { buildBilibiliDownloadTask } from "../services/bilibiliDownloadTask";
import { BilibiliSearchUnavailableError } from "../errors/BilibiliSearchError";
import {
  createBilibiliRetryMetadata,
  createDownloadModeRetryMetadata,
  mergeBilibiliRetryMetadata,
  parseRetryMetadata,
} from "../services/downloadRetryMetadata";
import { normalizeAudioFormat } from "../types/settings";
import * as downloadService from "../services/downloadService";
import {
  recordEvent,
  normalizeSourceKind,
  normalizeSurface,
  platformFromUrl,
} from "../services/statistics";
import { isLoginRequired } from "../services/passwordService";
import * as storageService from "../services/storageService";
import {
  bilibiliPartSourceUrlAliases,
  extractBilibiliVideoId,
  getBilibiliPartNumber,
  getMissAVPlaceholderTitle,
  isBilibiliShortUrl,
  isBilibiliUrl,
  isMissAVUrl,
  isTwitchVideoUrl,
  isYouTubeUrl,
  isValidUrl,
  processVideoUrl,
  resolveShortUrl,
  trimBilibiliUrl,
} from "../utils/helpers";
import { logger } from "../utils/logger";
import { getLimitParam, getPositiveIntegerParam, getStringParam } from "../utils/paramUtils";
import { sendBadRequest, sendData, sendInternalError } from "../utils/response";
import { validateUrl } from "../utils/security";

function isDownloadStillQueued(downloadId: string): boolean {
  try {
    const status = storageService.getDownloadStatus();
    return status.queuedDownloads.some((download) => download.id === downloadId);
  } catch (error) {
    logger.debug("Unable to inspect queued downloads for title update:", error);
    return false;
  }
}

const getVisibilityScopedRole = (
  req: Request
): storageService.VideoCallerRole | undefined => {
  if (!isLoginRequired()) {
    return undefined;
  }
  return req.user?.role as storageService.VideoCallerRole | undefined;
};

/**
 * Search for videos
 * Errors are automatically handled by asyncHandler middleware
 * Note: Returns { results } format for backward compatibility with frontend
 */
export const searchVideos = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const query = getStringParam(req.query.query);

  if (!query) {
    throw new ValidationError("Search query is required", "query");
  }

  const limit = getLimitParam(req.query.limit, 8, 50);
  const offset = getPositiveIntegerParam(req.query.offset, 1);
  // Unspecified means YouTube, so a caller that predates the Bilibili search
  // setting keeps the behavior it already had.
  const source = getStringParam(req.query.source) || "youtube";

  if (source !== "youtube" && source !== "bilibili") {
    throw new ValidationError(
      "Search source must be either youtube or bilibili",
      "source",
    );
  }

  try {
    const results =
      source === "bilibili"
        ? await downloadService.searchBilibili(query, limit, offset)
        : await downloadService.searchYouTube(query, limit, offset);
    // Return { results } format for backward compatibility (frontend expects response.data.results)
    sendData(res, { results });
  } catch (error) {
    if (source !== "bilibili" || !(error instanceof BilibiliSearchUnavailableError)) throw error;
    res.status(502).json({ error: error.message, code: error.code });
  }
};

/**
 * Look up a previous download for this request.
 *
 * Keyed on the source video id, but every part of a multipart Bilibili video
 * shares one source video id (videoDownloads is unique on sourceVideoId +
 * platform + mediaType), so that lookup answers "some part of this video was
 * downloaded", not "this part was". Taken at face value it reports part 2 as
 * already downloaded because part 1 exists — and equally reports part 1 as
 * downloaded when only part 2 exists.
 *
 * Neither field of that row can stand in for the requested part.
 * persistDownloadedMediaIdentity overwrites sourceUrl with whichever part was
 * saved last, while deliberately keeping videoId on the lowest-numbered
 * surviving part — so the row can say "?p=2" while pointing at part 1's video.
 * Trusting either would skip a part that is genuinely missing.
 *
 * The per-video rows do have one entry per part, so for Bilibili they decide
 * existence. The tracking row is consulted only for the deleted state it alone
 * records, and only when it is about the requested part.
 */
function checkPreviousDownload(
  videoUrl: string,
  sourceVideoId: string,
  platform: string,
  mediaType: "audio" | "video",
): storageService.VideoDownloadCheckResult {
  const downloadCheck = storageService.checkVideoDownloadBySourceId(
    sourceVideoId,
    platform,
    mediaType,
  );

  if (!isBilibiliUrl(videoUrl)) {
    return downloadCheck;
  }

  // A bare URL and ?p=1 are the same part, so both normalize to 1.
  const requestedPart = getBilibiliPartNumber(videoUrl) ?? 1;

  for (const candidateUrl of bilibiliPartSourceUrlAliases(videoUrl)) {
    const existingPart = storageService.getVideoBySourceUrl(
      candidateUrl,
      mediaType,
    );
    if (existingPart) {
      const downloadedAt = Date.parse(existingPart.createdAt ?? "");
      return {
        found: true,
        status: "exists" as const,
        videoId: existingPart.id,
        title: existingPart.title,
        author: existingPart.author,
        downloadedAt: Number.isNaN(downloadedAt) ? undefined : downloadedAt,
        sourceUrl: existingPart.sourceUrl,
      };
    }
  }

  // No saved item for this part, so the question becomes whether it was
  // downloaded and then deleted. The tracking row answers that only when it is
  // about this part rather than another.
  const matchedPart = downloadCheck.sourceUrl
    ? (getBilibiliPartNumber(downloadCheck.sourceUrl) ?? 1)
    : requestedPart;

  if (
    downloadCheck.found &&
    matchedPart === requestedPart &&
    downloadCheck.status === "deleted"
  ) {
    return downloadCheck;
  }

  // Deleting one part of a multipart video hands the shared tracking row to a
  // surviving part and leaves it reading "exists", so that row cannot record a
  // per-part deletion. History rows can: each carries its own item's source
  // URL, so the deleted part is still on file under its own ?p=N URL.
  //
  // Scoped to the requested media type like every other lookup here: history
  // rows carry their own, so a deleted video item cannot suppress a first-time
  // audio request for the same part.
  for (const candidateUrl of bilibiliPartSourceUrlAliases(videoUrl)) {
    const deletedItem = storageService.getLatestDeletedHistoryItemBySourceUrl(
      candidateUrl,
      mediaType,
    );
    if (deletedItem) {
      return {
        found: true,
        status: "deleted" as const,
        videoId: deletedItem.videoId,
        title: deletedItem.title,
        author: deletedItem.author,
        downloadedAt: deletedItem.downloadedAt ?? undefined,
        deletedAt: deletedItem.deletedAt ?? undefined,
        sourceUrl: candidateUrl,
      };
    }
  }

  if (downloadCheck.found) {
    logger.info(
      `Bilibili duplicate check matched part ${matchedPart} but part ${requestedPart} has no saved item; treating as a new download.`,
    );
  }

  return { found: false };
}

/**
 * Check video download status
 * Errors are automatically handled by asyncHandler middleware
 */
export const checkVideoDownloadStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const url = getStringParam(req.query.url);
  // Audio and video are tracked independently; scope the check so an existing
  // video download does not report an audio-only request as already present.
  const audioOnly = getStringParam(req.query.audioOnly) === "true";

  if (!url) {
    throw new ValidationError("URL is required", "url");
  }

  // Process URL: extract from text, resolve shortened URLs, extract source video ID
  const { videoUrl, sourceVideoId, platform } = await processVideoUrl(url);

  // Validate the extracted URL to prevent SSRF attacks while allowing
  // Telegram/share text that includes a title plus the actual URL.
  try {
    validateUrl(videoUrl);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Invalid URL format",
      "url",
    );
  }

  if (!sourceVideoId) {
    // Return object directly for backward compatibility (frontend expects response.data.found)
    sendData(res, { found: false });
    return;
  }

  // MissAV/123av/njavtv always download a normal video even for audio requests,
  // so treat an audio check there as video to match what actually gets saved.
  const effectiveAudioOnly = audioOnly && !isMissAVUrl(videoUrl);

  // Check if video was previously downloaded
  const downloadCheck = checkPreviousDownload(
    videoUrl,
    sourceVideoId,
    platform,
    effectiveAudioOnly ? "audio" : "video",
  );

  if (downloadCheck.found) {
    const visibilityScopedRole = getVisibilityScopedRole(req);
    const getVisibleVideoById = (videoId: string) =>
      storageService.getVideoById(videoId, visibilityScopedRole);

    if (
      visibilityScopedRole === "visitor" &&
      downloadCheck.status === "exists" &&
      downloadCheck.videoId &&
      !getVisibleVideoById(downloadCheck.videoId)
    ) {
      sendData(res, { found: false });
      return;
    }

    // Verify video exists if status is "exists"
    const verification = storageService.verifyVideoExists(
      downloadCheck,
      getVisibleVideoById,
    );

    if (verification.updatedCheck) {
      // Video was deleted but not marked, return deleted status
      sendData(res, {
        found: true,
        status: "deleted",
        title: verification.updatedCheck.title,
        author: verification.updatedCheck.author,
        downloadedAt: verification.updatedCheck.downloadedAt,
      });
      return;
    }

    if (verification.exists && verification.video) {
      // Video exists, return exists status
      sendData(res, {
        found: true,
        status: "exists",
        videoId: downloadCheck.videoId,
        title: downloadCheck.title || verification.video.title,
        author: downloadCheck.author || verification.video.author,
        downloadedAt: downloadCheck.downloadedAt,
        videoPath: verification.video.videoPath,
        thumbnailPath: verification.video.thumbnailPath,
      });
      return;
    }

    // Return object directly for backward compatibility
    sendData(res, {
      found: true,
      status: downloadCheck.status,
      title: downloadCheck.title,
      author: downloadCheck.author,
      downloadedAt: downloadCheck.downloadedAt,
      deletedAt: downloadCheck.deletedAt,
    });
    return;
  }

  // Return object directly for backward compatibility
  sendData(res, { found: false });
};

/**
 * Download video
 * Errors are automatically handled by asyncHandler middleware
 */
export const downloadVideo = async (
  req: Request,
  res: Response,
): Promise<any> => {
  try {
    const {
      youtubeUrl,
      downloadAllParts,
      collectionName,
      downloadCollection,
      collectionInfo,
      forceDownload, // Allow re-download of deleted videos
      statisticsContext, // optional attribution metadata for the statistics feature
      audioOnly,
    } = req.body;
    // Audio-only is an explicit per-request intent. Never fall back to a
    // persisted setting so extensions, API callers, and subscriptions remain
    // video downloads unless they opt in themselves.
    const effectiveAudioOnly = audioOnly === true;
    const audioFormat = normalizeAudioFormat(
      storageService.getSettings()?.audioFormat,
    );
    let videoUrl = youtubeUrl;

    if (!videoUrl) {
      return sendBadRequest(res, "Video URL is required");
    }

    logger.info("Processing download request for input:", videoUrl);
    // Resolve attribution surface and source for statistics ingestion.
    const clientHeader = req.headers?.["x-mytube-client"];
    const isExtensionRequest =
      typeof clientHeader === "string" && clientHeader.toLowerCase() === "extension";
    const statisticsSurface = isExtensionRequest
      ? "extension"
      : req.apiKeyAuthenticated === true
        ? "api"
        : "web";
    const statisticsSourceKind = (() => {
      const fromCtx = statisticsContext?.sourceKind;
      if (typeof fromCtx === "string") return normalizeSourceKind(fromCtx);
      if (isExtensionRequest) return "extension";
      if (req.apiKeyAuthenticated === true) return "api";
      return "manual";
    })();
    const statisticsRelatedEventId =
      typeof statisticsContext?.relatedEventId === "string"
        ? statisticsContext.relatedEventId
        : null;

    // Process URL: extract from text, resolve shortened URLs, extract source video ID
    const {
      videoUrl: processedUrl,
      sourceVideoId,
      platform,
    } = await processVideoUrl(videoUrl);
    logger.info("Processed URL:", processedUrl);

    // Validate the extracted URL to prevent SSRF attacks while accepting
    // Telegram/share text that includes surrounding title or commentary.
    let validatedVideoUrl: string;
    try {
      validatedVideoUrl = validateUrl(processedUrl);
    } catch (error) {
      return sendBadRequest(
        res,
        error instanceof Error ? error.message : "Invalid URL format",
      );
    }

    // Check if the input is a valid URL
    if (!isValidUrl(validatedVideoUrl)) {
      // If not a valid URL, treat it as a search term
      return sendBadRequest(res, "Not a valid URL");
    }

    // Use processed URL as resolved URL
    const resolvedUrl = isBilibiliUrl(validatedVideoUrl)
      ? trimBilibiliUrl(validatedVideoUrl)
      : validatedVideoUrl;
    logger.info("Resolved URL to:", resolvedUrl);
    // The MissAV/123av/njavtv branch ignores audio mode and always downloads a
    // normal video, so an audio request there is effectively a video download.
    // Mirror that here (as the retry metadata already does) so the media type
    // used for dedupe/recording matches what actually gets saved.
    const effectiveMediaType: "audio" | "video" =
      effectiveAudioOnly && !isMissAVUrl(resolvedUrl) ? "audio" : "video";
    // Check if video was previously downloaded (skip for collections/multi-part).
    // Scope the lookup to the requested media type so an existing video download
    // never masks a new audio-only request (and vice versa).
    if (sourceVideoId && !downloadAllParts && !downloadCollection) {
      const downloadCheck = checkPreviousDownload(
        resolvedUrl,
        sourceVideoId,
        platform,
        effectiveMediaType,
      );

      // Get settings to check dontSkipDeletedVideo
      const settings = storageService.getSettings();
      const dontSkipDeletedVideo = settings.dontSkipDeletedVideo || false;

      // Use the consolidated handler to check download status
      const checkResult = storageService.handleVideoDownloadCheck(
        downloadCheck,
        resolvedUrl,
        storageService.getVideoById,
        (item) => storageService.addDownloadHistoryItem(item),
        forceDownload,
        dontSkipDeletedVideo,
        {
          platform: platformFromUrl(resolvedUrl),
          sourceKind: statisticsSourceKind,
        }
      );

      if (checkResult.shouldSkip && checkResult.response) {
        // Video should be skipped, return response
        return sendData(res, checkResult.response);
      }
    }

    // Emit download_enqueued only after duplicate/deleted short-circuits so the
    // queue metrics represent accepted work that actually entered the queue.
    const downloadEnqueuedEventId = recordEvent({
      eventType: "download_enqueued",
      actorRole: req.user?.role === "visitor" ? "visitor" : "admin",
      surface: normalizeSurface(statisticsSurface),
      sessionId: null,
      relatedEventId: statisticsRelatedEventId,
      platform: platformFromUrl(resolvedUrl),
      sourceKind: statisticsSourceKind,
      payload: {
        downloadAllParts: !!downloadAllParts,
        downloadCollection: !!downloadCollection,
      },
    });

    // Determine initial title for the download task
    let initialTitle = "Pending...";
    // We purposefully delay title fetching to the background task to make the API response instant
    if (isYouTubeUrl(resolvedUrl)) {
      initialTitle = "YouTube Video";
    } else if (isBilibiliUrl(resolvedUrl)) {
      initialTitle = "Bilibili Video";
    } else if (isTwitchVideoUrl(resolvedUrl)) {
      initialTitle = "Twitch Video";
    } else if (isMissAVUrl(resolvedUrl)) {
      initialTitle = getMissAVPlaceholderTitle(resolvedUrl);
    }

    // Generate a unique ID for this download task
    const downloadId = Date.now().toString();
    const parsedPreviousRetryMetadata = isBilibiliUrl(resolvedUrl)
      ? parseRetryMetadata(
          storageService.getLatestRetryHistoryItemBySourceUrl(
            resolvedUrl,
            "bilibili",
          )?.retryMetadata,
        )
      : undefined;
    // An explicit audio-only request is a fresh intent that must not resurrect a
    // previously failed all-parts/collection retry for the same URL. Ignoring
    // the prior aggregate retry state keeps bilibiliRetryMetadata undefined for
    // a single audio request, so the audio track is downloaded (audioOnly: true)
    // and download-mode retry metadata is stored instead of the old aggregate.
    const isExplicitBilibiliAudioRequest =
      isBilibiliUrl(resolvedUrl) &&
      !isMissAVUrl(resolvedUrl) &&
      effectiveAudioOnly;
    const previousBilibiliRetryMetadata =
      parsedPreviousRetryMetadata?.shape !== "download_mode" &&
      !isExplicitBilibiliAudioRequest
        ? parsedPreviousRetryMetadata
        : undefined;
    const currentBilibiliRetryMetadata = isBilibiliUrl(resolvedUrl)
      ? createBilibiliRetryMetadata({
          downloadAllParts: !!downloadAllParts,
          downloadCollection: !!downloadCollection,
          collectionName,
          collectionInfo,
          normalizedSourceUrl: resolvedUrl,
        })
      : undefined;
    const bilibiliRetryMetadata = isBilibiliUrl(resolvedUrl)
      ? currentBilibiliRetryMetadata
        ? mergeBilibiliRetryMetadata(
            currentBilibiliRetryMetadata,
            previousBilibiliRetryMetadata,
          )
        : previousBilibiliRetryMetadata
      : undefined;
    const shouldReuseRetryAggregateMode =
      isBilibiliUrl(resolvedUrl) &&
      !downloadAllParts &&
      !downloadCollection &&
      !!bilibiliRetryMetadata;
    const retryCollectionInfo =
      bilibiliRetryMetadata?.shape === "bilibili_collection"
        ? bilibiliRetryMetadata.collectionInfo
        : undefined;
    const effectiveDownloadAllParts =
      !!downloadAllParts ||
      (shouldReuseRetryAggregateMode &&
        bilibiliRetryMetadata?.shape === "bilibili_all_parts");
    const effectiveDownloadCollection =
      !!downloadCollection ||
      (shouldReuseRetryAggregateMode &&
        bilibiliRetryMetadata?.shape === "bilibili_collection");
    const effectiveCollectionName =
      collectionName ?? bilibiliRetryMetadata?.collectionName;
    const effectiveCollectionInfo = collectionInfo ?? retryCollectionInfo;
    const isAggregateBilibiliDownload =
      effectiveDownloadAllParts || effectiveDownloadCollection;
    const modeRetryMetadata =
      effectiveAudioOnly && !isMissAVUrl(resolvedUrl) && !isAggregateBilibiliDownload
        ? createDownloadModeRetryMetadata({ audioOnly: true, audioFormat })
        : undefined;

    // Define the download task function
    const downloadTask = async (
      registerCancel: (cancel: () => void) => void,
    ) => {
      // Use resolved URL for download (already processed)
      let downloadUrl = resolvedUrl;

      if (isBilibiliUrl(downloadUrl)) {
        return buildBilibiliDownloadTask({
          downloadUrl,
          downloadId,
          initialTitle,
          downloadAllParts: effectiveDownloadAllParts,
          downloadCollection: effectiveDownloadCollection,
          collectionName: effectiveCollectionName,
          collectionInfo: effectiveCollectionInfo,
          retryMetadata: bilibiliRetryMetadata,
          audioOnly: effectiveAudioOnly && !isAggregateBilibiliDownload,
          audioFormat,
          onTitleUpdate: (id, title) => {
            storageService.updateActiveDownloadTitle(id, title);
            downloadManager.updateTaskTitle(id, title);
          },
        })(registerCancel);
      } else if (isMissAVUrl(downloadUrl)) {
        // MissAV/123av/njavtv download
        const videoData = await downloadService.downloadMissAVVideo(
          downloadUrl,
          downloadId,
          registerCancel,
        );
        return { success: true, video: videoData };
      } else {
        // YouTube download
        const videoData = effectiveAudioOnly
          ? await downloadService.downloadYouTubeVideo(downloadUrl, {
              downloadId,
              onStart: registerCancel,
              audioOnly: true,
              audioFormat,
            })
          : await downloadService.downloadYouTubeVideo(
              downloadUrl,
              downloadId,
              registerCancel,
            );
        return { success: true, video: videoData };
      }
    };

    // Determine type
    let type = "youtube";
    if (isMissAVUrl(resolvedUrl)) {
      type = "missav";
    } else if (isBilibiliUrl(resolvedUrl)) {
      type = "bilibili";
    }

    // Add to download manager immediately with initial title to show in queue
    // We don't await the result here because we want to return response immediately
    // and let the download happen in background
    downloadManager
      .addDownload(downloadTask, downloadId, initialTitle, resolvedUrl, type, {
        actorRole: req.user?.role === "visitor" ? "visitor" : "admin",
        surface: statisticsSurface,
        sourceKind: statisticsSourceKind,
        relatedEventId: statisticsRelatedEventId,
        enqueuedEventId: downloadEnqueuedEventId,
      }, bilibiliRetryMetadata ?? modeRetryMetadata)
      .then((result: any) => {
        logger.info("Download completed successfully:", result);
      })
      .catch((error: any) => {
        if (isCancelledError(error)) {
          logger.info("Download cancelled:", {
            downloadId,
            title: initialTitle,
          });
          return;
        }

        logger.error("Download failed:", error);
      });

    // Send success response immediately
    sendData(res, {
      success: true,
      message: "Download queued",
      downloadId,
    });

    // Process metadata update in background
    (async () => {
      let videoTitle = initialTitle;

      try {
        // MissAV metadata extraction uses Puppeteer. Running it while the task is
        // still queued can launch extra Chromium instances on weak hosts; the
        // MissAV downloader fetches and applies the real title when the task starts.
        if (isMissAVUrl(resolvedUrl)) {
          logger.debug(
            "Skipping queued MissAV title lookup; metadata will be fetched when the download starts.",
          );
          return;
        }

        // Active downloads fetch metadata inside the downloader. Only queued tasks
        // need this lightweight background lookup to improve their displayed title.
        if (!isDownloadStillQueued(downloadId)) {
          return;
        }

        // Fetch video info for title
        logger.info("Fetching video info for title update...");
        const info = await downloadService.getVideoInfo(resolvedUrl);
        if (info && info.title) {
          videoTitle = info.title;
          logger.info("Fetched title:", videoTitle);
          // Update the task title in manager (handles both queued and active)
          downloadManager.updateTaskTitle(downloadId, videoTitle);
        }
      } catch (err) {
        logger.warn("Failed to fetch video info for title:", err);
      }
    })();
  } catch (error: unknown) {
    logger.error("Error queuing download:", error);
    sendInternalError(res, "Failed to queue download");
  }
};

/**
 * Get download status
 * Errors are automatically handled by asyncHandler middleware
 * Note: Returns status object directly for backward compatibility with frontend
 */
export const getDownloadStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // Visitors cannot download and the UI shows them no download menu, but every
  // page still polls this. Answer with an empty queue rather than a 403 so the
  // poll stays quiet, and never send them titles or source URLs of downloads.
  if (getVisibilityScopedRole(req) === "visitor") {
    sendData(res, { activeDownloads: [], queuedDownloads: [] });
    return;
  }

  const status = storageService.getDownloadStatus();
  // Debug log to verify progress data is included
  if (status.activeDownloads.length > 0) {
    status.activeDownloads.forEach((d) => {
      if (d.progress !== undefined || d.speed) {
        logger.debug(
          `[API] Download ${d.id}: progress=${d.progress}%, speed=${d.speed}, totalSize=${d.totalSize}`,
        );
      }
    });
  }
  // Return status object directly for backward compatibility (frontend expects response.data to be DownloadStatus)
  sendData(res, status);
};

/**
 * Check Bilibili parts
 * Errors are automatically handled by asyncHandler middleware
 */
export const checkBilibiliParts = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const url = getStringParam(req.query.url);

  if (!url) {
    throw new ValidationError("URL is required", "url");
  }

  if (!isBilibiliUrl(url)) {
    throw new ValidationError("Not a valid Bilibili URL", "url");
  }

  // Resolve shortened URLs (like b23.tv)
  let videoUrl = url;
  if (isBilibiliShortUrl(videoUrl)) {
    videoUrl = await resolveShortUrl(videoUrl);
    logger.info("Resolved shortened URL to:", videoUrl);
  }

  // Trim Bilibili URL if needed
  videoUrl = trimBilibiliUrl(videoUrl);

  // Extract video ID
  const videoId = extractBilibiliVideoId(videoUrl);

  if (!videoId) {
    throw new ValidationError("Could not extract Bilibili video ID", "url");
  }

  const result = await downloadService.checkBilibiliVideoParts(videoId);

  // Return result object directly for backward compatibility (frontend expects response.data.success, response.data.videosNumber)
  sendData(res, result);
};

/**
 * Check if Bilibili URL is a collection or series
 * Errors are automatically handled by asyncHandler middleware
 */
export const checkBilibiliCollection = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const url = getStringParam(req.query.url);

  if (!url) {
    throw new ValidationError("URL is required", "url");
  }

  if (!isBilibiliUrl(url)) {
    throw new ValidationError("Not a valid Bilibili URL", "url");
  }

  // Resolve shortened URLs (like b23.tv)
  let videoUrl = url;
  if (isBilibiliShortUrl(videoUrl)) {
    videoUrl = await resolveShortUrl(videoUrl);
    logger.info("Resolved shortened URL to:", videoUrl);
  }

  // Trim Bilibili URL if needed
  videoUrl = trimBilibiliUrl(videoUrl);

  // Extract video ID
  const videoId = extractBilibiliVideoId(videoUrl);

  if (!videoId) {
    throw new ValidationError("Could not extract Bilibili video ID", "url");
  }

  // Check if it's a collection or series
  const result = await downloadService.checkBilibiliCollectionOrSeries(videoId);

  // Return result object directly for backward compatibility (frontend expects response.data.success, response.data.type)
  sendData(res, result);
};

/**
 * Check if URL is a playlist (supports YouTube and Bilibili)
 * Errors are automatically handled by asyncHandler middleware
 */
export const checkPlaylist = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const url = getStringParam(req.query.url);

  if (!url) {
    throw new ValidationError("URL is required", "url");
  }

  let playlistUrl: string;
  try {
    playlistUrl = validateUrl(url);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Invalid URL format",
      "url",
    );
  }

  // For YouTube, validate that it has a playlist parameter
  if (isYouTubeUrl(playlistUrl)) {
    const playlistRegex = /[?&]list=([a-zA-Z0-9_-]+)/;
    if (!playlistRegex.test(playlistUrl)) {
      throw new ValidationError(
        "YouTube URL must contain a playlist parameter (list=)",
        "url",
      );
    }
  }
  // For Bilibili and other platforms, let checkPlaylist service function validate
  // (it uses yt-dlp which can handle various playlist formats)

  try {
    const result = await downloadService.checkPlaylist(playlistUrl);
    sendData(res, result);
  } catch (error) {
    logger.error("Error checking playlist:", error);
    sendData(res, {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to check playlist",
    });
  }
};
