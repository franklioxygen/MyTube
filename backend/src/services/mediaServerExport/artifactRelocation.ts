import path from "path";
import { VIDEOS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import {
  copyFileSafeSync,
  ensureDirSafeSync,
  pathExistsSafeSync,
  readFileSafeSync,
} from "../../utils/security";
import { getSettings } from "../storageService/settings";
import { getVideoById } from "../storageService/videos";
import type { Video } from "../storageService/types";
import { planMediaServerExportPaths } from "./pathPlanner";
import {
  removeMediaServerArtifactsForVideo,
  syncMediaServerArtifactsForRecord,
  syncMediaServerShowArtifactsForShowRoot,
} from "./syncService";
import type { MediaServerExportMode } from "./types";

function getMediaServerExportMode(): MediaServerExportMode {
  const settings = getSettings() as {
    mediaServerExportMode?: MediaServerExportMode;
  };
  return settings.mediaServerExportMode || "off";
}

function readExistingSourceInfoForRelocation(
  mode: MediaServerExportMode,
  sourceJsonPath: string
): unknown {
  if (mode !== "nfo_and_source_json") {
    return undefined;
  }

  try {
    if (!pathExistsSafeSync(sourceJsonPath, VIDEOS_DIR)) {
      return undefined;
    }
    return JSON.parse(readFileSafeSync(sourceJsonPath, VIDEOS_DIR, "utf8"));
  } catch {
    return undefined;
  }
}

/**
 * Puts a copy of the source JSON beside the moved video. Unlike the other
 * sidecars it cannot be rebuilt, so the old one may only be removed once this
 * copy exists. Answers false when it could not be made.
 */
function copySourceJson(
  mode: MediaServerExportMode,
  oldPath: string,
  videoAfter: Video
): boolean {
  const newPath =
    planMediaServerExportPaths(videoAfter)?.episodeSourceJsonAbsolutePath;
  if (mode !== "nfo_and_source_json" || !newPath) {
    return true;
  }

  try {
    if (
      pathExistsSafeSync(oldPath, VIDEOS_DIR) &&
      !pathExistsSafeSync(newPath, VIDEOS_DIR)
    ) {
      ensureDirSafeSync(path.dirname(newPath), VIDEOS_DIR);
      copyFileSafeSync(oldPath, VIDEOS_DIR, newPath, VIDEOS_DIR);
    }
    return true;
  } catch (error) {
    logger.error(
      "Could not copy the source JSON of a moved video; keeping its old sidecar files",
      error instanceof Error ? error : new Error(String(error)),
      { videoId: videoAfter.id }
    );
    return false;
  }
}

export function relocateMediaServerArtifactsAroundMove(
  videoBefore: Video,
  performMove: () => boolean
): boolean {
  const mode = getMediaServerExportMode();
  const oldPlan = mode === "off" ? null : planMediaServerExportPaths(videoBefore);

  const moved = performMove();
  if (!moved || mode === "off" || !oldPlan) {
    return moved;
  }

  const rawSourceInfo = readExistingSourceInfoForRelocation(
    mode,
    oldPlan.episodeSourceJsonAbsolutePath
  );

  const videoAfter = getVideoById(videoBefore.id);
  if (
    videoAfter &&
    !copySourceJson(mode, oldPlan.episodeSourceJsonAbsolutePath, videoAfter)
  ) {
    return moved;
  }

  removeMediaServerArtifactsForVideo(videoBefore, {
    preserveSharedArtifacts: true,
  });

  if (oldPlan.tvLayout.isTvCompatible && oldPlan.tvLayout.showRootRelativeDir) {
    syncMediaServerShowArtifactsForShowRoot(oldPlan.tvLayout.showRootRelativeDir, {
      modeOverride: mode,
    });
  }

  if (videoAfter) {
    syncMediaServerArtifactsForRecord(videoAfter, {
      modeOverride: mode,
      rawSourceInfo,
    });
  }

  return moved;
}
