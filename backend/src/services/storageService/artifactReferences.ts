import path from "path";
import { AVATARS_DIR } from "../../config/paths";
import { resolveSafeChildPath } from "../../utils/security";
import { resolveManagedWebPath } from "../filenameTemplate/pathHelpers";
import type { Video } from "./types";
import { logger } from "../../utils/logger";

// Keep the absolute root in the key: /videos/a.jpg and /images/a.jpg are
// different files. Case/Unicode folding conservatively protects aliases on
// filesystems that do not distinguish them.
function pathKey(value: string): string {
  return path.normalize(value).replace(/\\/g, "/").normalize("NFKC").toLowerCase();
}

/** Build once from a successful library read, excluding any row being deleted. */
export function createArtifactReferenceGuard(libraryVideos: Video[]): (absolutePath: string) => boolean {
  const isUsedByOther = createSharedArtifactGuard(libraryVideos);
  return (absolutePath) => isUsedByOther(absolutePath, null);
}

/** As createArtifactReferenceGuard, but asks whether any video except the given one uses the file. */
export function createSharedArtifactGuard(
  libraryVideos: Video[]
): (absolutePath: string, videoId: string | null) => boolean {
  const paths = new Map<string, Set<string>>();
  const legacyFilenames = new Map<string, Set<string>>();

  const claim = (owners: Map<string, Set<string>>, key: string, videoId: string): void => {
    const ids = owners.get(key);
    if (ids) ids.add(videoId);
    else owners.set(key, new Set([videoId]));
  };

  const add = (videoId: string, webPath: unknown, filename: unknown): void => {
    if (typeof webPath === "string" && webPath) {
      let absolutePath: string | undefined;
      if (webPath.startsWith("mount:")) {
        absolutePath = webPath.slice("mount:".length);
      } else if (webPath.startsWith("/avatars/")) {
        try {
          absolutePath = resolveSafeChildPath(AVATARS_DIR, webPath.slice("/avatars/".length));
        } catch {
          logger.warn("Ignoring invalid avatar path during ownership checks", { webPath });
        }
      } else {
        absolutePath = resolveManagedWebPath(webPath)?.absolutePath;
      }
      if (absolutePath) {
        claim(paths, pathKey(absolutePath), videoId);
        return;
      }
    }
    if (typeof filename === "string" && filename) {
      // Legacy rows do not identify a folder. Preserve all possible owners
      // instead of assuming a basename-only row lives at the storage root.
      claim(legacyFilenames, pathKey(path.basename(filename.replace(/\\/g, "/"))), videoId);
    }
  };

  for (const video of libraryVideos) {
    add(video.id, video.videoPath, video.videoFilename);
    add(video.id, video.thumbnailPath, video.thumbnailFilename);
    add(video.id, video.authorAvatarPath, video.authorAvatarFilename);
    for (const subtitle of video.subtitles ?? []) add(video.id, subtitle.path, subtitle.filename);
  }

  return (absolutePath, videoId) =>
    [paths.get(pathKey(absolutePath)), legacyFilenames.get(pathKey(path.basename(absolutePath)))]
      .some((ids) => ids !== undefined && [...ids].some((id) => id !== videoId));
}
