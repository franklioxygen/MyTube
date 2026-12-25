// Main index file that re-exports all storage service functionality
// This maintains backward compatibility while allowing modular organization

// Types
export * from "./types";

// Initialization
export { initializeStorage } from "./initialization";

// Download Status
export {
    addActiveDownload,
    getActiveDownload,
    getDownloadStatus,
    removeActiveDownload,
    setQueuedDownloads,
    updateActiveDownload,
    updateActiveDownloadTitle
} from "./downloadStatus";

// Download History
export {
    addDownloadHistoryItem,
    clearDownloadHistory,
    countSubscriptionVideoFailures,
    getDownloadHistory,
    getDownloadHistoryItem,
    getLatestDeletedHistoryItemBySourceUrl,
    getLatestRetryHistoryItemBySourceUrl,
    pruneDownloadHistory,
    getPendingRetryHistoryItems,
    finalizePendingRetryHistoryItem,
    markDownloadHistoryDeletedByVideoId,
    removeDownloadHistoryItem
} from "./downloadHistory";
export type { IncompleteDownloadNote } from "./types";

// Video Download Tracking
export {
    checkVideoDownloadBySourceId,
    checkVideoDownloadByUrl,
    handleVideoDownloadCheck,
    markVideoDownloadDeleted,
    recordVideoDownload,
    updateVideoDownloadRecord,
    verifyVideoExists
} from "./videoDownloadTracking";

// Settings
export {
    deleteSettingsKeys,
    getSettings,
    invalidateSettingsCache,
    saveSettings,
    WHITELISTED_SETTINGS
} from "./settings";

// Videos
export {
    bumpVideosListRevision,
    classifyMediaVisibility,
    deleteVideo,
    getVideoById,
    getVideoBySourceUrl,
    getVideos,
    getVideosStrict,
    getArtifactOwners,
    getVideoSummaries,
    getVideoPathsContaining,
    getVideosListETag,
    getVisitorVisibleAuthors,
    getVisitorVisibleVideoIds,
    isCloudFileVisibleToVisitor,
    isThumbnailReferencedByOtherVideo,
    isVideoFileReferencedByOtherVideo,
    isVideoPublic,
    saveVideo,
    saveVideoIfAbsent,
    saveVideoWithInsertFlag,
    updateVideo
} from "./videos";
export type { MediaVisibility, VideoCallerRole } from "./videos";

// Downloaded media identity persistence
export {
    persistDownloadedMediaIdentity
} from "./downloadedMediaIdentity";
export type {
    DownloadedMediaTrackingMode,
    PersistDownloadedMediaInput
} from "./downloadedMediaIdentity";

// Collections
export {
    addVideoToCollection,
    atomicUpdateCollection,
    deleteCollection,
    deleteCollectionAndVideos,
    deleteCollectionWithFiles,
    deleteEmptyCollections,
    generateUniqueCollectionName,
    getCollectionById,
    getCollectionByName,
    getCollectionBySourceKey,
    getCollectionByVideoId,
    getCollectionsByVideoId,
    getCollections,
    linkVideoToCollection,
    moveVideoToExclusiveCollection,
    removeVideoFromCollection,
    renameCollection,
    saveCollection
} from "./collections";
export {
    getCollectionVideoPaths,
    getOrAssignCollectionSeason,
    getSeasonCollectionName
} from "./collectionRepository";

// Author Collection Utils
export {
    addVideoToAuthorCollection,
    backfillLegacyCollectionOrigins,
    cleanupRedundantAuthorCollectionLinks,
    findOrCreateAuthorCollection,
    organizeVideoByAuthor,
    validateCollectionName
} from "./authorCollectionUtils";

// File Helpers
export { findImageFile, findVideoFile, moveFile } from "./fileHelpers";
export { cleanupCollectionDirectories } from "./collectionFileManager";

// Filename Template path helpers (re-exported for convenience)
export {
    canonicalizeManagedPath,
    getManagedRelativePath,
    resolveManagedWebPath
} from "../filenameTemplate/pathHelpers";
