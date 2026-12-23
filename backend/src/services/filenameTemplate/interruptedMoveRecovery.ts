import crypto from "crypto";
import path from "path";
import { DATA_DIR, IMAGES_DIR, SUBTITLES_DIR, VIDEOS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import {
  copyFileSafeSync,
  ensureDirSafeSync,
  pathExistsSafeSync,
  readdirSafeSync,
  readFileSafeSync,
  renameSafeSync,
  resolveSafeChildPath,
  statSafeSync,
  unlinkSafeSync,
} from "../../utils/security";
import { createSharedArtifactGuard } from "../storageService/artifactReferences";
import type { Video } from "../storageService/types";
import { getArtifactOwners } from "../storageService/videos";
import {
  getOutputFamilyJournalRoot,
  REPLACEMENT_BACKUP_SUFFIX,
} from "./outputPathAllocator";
import { resolveManagedWebPath } from "./pathHelpers";

const MEDIA_ROOTS = [VIDEOS_DIR, IMAGES_DIR, SUBTITLES_DIR];

type JournaledMove = { from: string; to: string };

type LibraryFiles = {
  /** The video whose record names exactly this file. */
  ownerOf: (absolutePath: string) => string | null;
  /** Whether another video may use the file. Treats look-alike names as one. */
  isUsedByOther: (absolutePath: string, videoId: string | null) => boolean;
};

function indexLibraryFiles(videos: Video[]): LibraryFiles {
  const owners = new Map<string, string>();
  for (const video of videos) {
    for (const webPath of [
      video.videoPath,
      video.thumbnailPath,
      ...(video.subtitles ?? []).map((subtitle) => subtitle.path),
    ]) {
      const file = webPath ? resolveManagedWebPath(webPath) : null;
      if (file) {
        owners.set(path.normalize(file.absolutePath), video.id);
      }
    }
  }
  return {
    ownerOf: (absolutePath) => owners.get(path.normalize(absolutePath)) ?? null,
    isUsedByOther: createSharedArtifactGuard(videos),
  };
}

/** The moves that can leave a library record pointing at a missing file. */
function getJournaledMoves(journal: any): JournaledMove[] | null {
  if (journal.purpose === "relocation") {
    return journal.moves;
  }
  if (journal.purpose === "owned_replacement") {
    // The old file waits at backupPath until the new one takes its place.
    return [{ from: journal.destinationPath, to: journal.backupPath }];
  }
  // "publication" writes files that no record points at yet.
  return null;
}

/**
 * Makes sure the file is where the library says it is. The library decides, not
 * the journal's step, because the process can stop between any two steps.
 * Answers false, touching nothing, when the right place is unclear.
 */
function settleMove(
  { from, to }: JournaledMove,
  { ownerOf, isUsedByOther }: LibraryFiles
): boolean {
  const fromExists = pathExistsSafeSync(from, MEDIA_ROOTS);
  const toExists = pathExistsSafeSync(to, MEDIA_ROOTS);
  const fromOwner = ownerOf(from);
  const toOwner = ownerOf(to);
  if (fromOwner && toOwner) {
    return fromExists && toExists;
  }
  if (!fromOwner && !toOwner) {
    return !isUsedByOther(from, null) && !isUsedByOther(to, null);
  }

  const [source, destination] = fromOwner ? [to, from] : [from, to];
  const [sourceExists, destinationExists] = fromOwner
    ? [toExists, fromExists]
    : [fromExists, toExists];
  if (destinationExists) {
    return true;
  }
  if (!sourceExists || isUsedByOther(source, fromOwner ?? toOwner)) {
    return false;
  }

  ensureDirSafeSync(path.dirname(destination), MEDIA_ROOTS);
  try {
    renameSafeSync(source, MEDIA_ROOTS, destination, MEDIA_ROOTS);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EXDEV") {
      throw error;
    }
    // Between disks the file is copied: first beside its place, which is on the
    // right disk even when the folder is a mount, so that another stop cannot
    // leave half a file at the recorded path. The name is the same each time,
    // so the next attempt replaces such a half file.
    const pendingPath = resolveSafeChildPath(
      path.dirname(destination),
      `.mytube-recovery-${crypto.createHash("sha256").update(destination).digest("hex").slice(0, 16)}`
    );
    copyFileSafeSync(source, MEDIA_ROOTS, pendingPath, MEDIA_ROOTS);
    renameSafeSync(pendingPath, MEDIA_ROOTS, destination, MEDIA_ROOTS);
    unlinkSafeSync(source, MEDIA_ROOTS);
  }
  logger.info(`Recovered an interrupted file move: ${source} to ${destination}`);
  return true;
}

/**
 * Removes the old file that a finished replacement left behind, as the
 * replacement itself was about to. Answers false, keeping it, unless the new
 * file is in place with the size it should have.
 */
function removeReplacedFile(journal: any): boolean {
  const { backupPath, destinationPath, expectedSize } = journal;
  if (
    journal.purpose !== "owned_replacement" ||
    !pathExistsSafeSync(backupPath, MEDIA_ROOTS)
  ) {
    return true;
  }
  if (
    !path.basename(backupPath).startsWith(REPLACEMENT_BACKUP_SUFFIX) ||
    !pathExistsSafeSync(destinationPath, MEDIA_ROOTS) ||
    statSafeSync(destinationPath, MEDIA_ROOTS).size !== expectedSize
  ) {
    return false;
  }
  unlinkSafeSync(backupPath, MEDIA_ROOTS);
  return true;
}

/**
 * Finishes or undoes file moves that a stopped process left half done, using the
 * journals it left behind. Must run at startup, before anything else uses the
 * library. Never throws, so that a bad journal cannot keep the server down.
 */
export function recoverInterruptedMoves(): void {
  try {
    const journalRoot = getOutputFamilyJournalRoot();
    if (!pathExistsSafeSync(journalRoot, DATA_DIR)) {
      return;
    }
    const journalNames = readdirSafeSync(journalRoot, DATA_DIR).filter((name) =>
      name.endsWith(".json")
    );
    if (journalNames.length === 0) {
      return;
    }

    // Throws when the library cannot be read, so that nothing moves then.
    const libraryFiles = indexLibraryFiles(getArtifactOwners());
    for (const journalName of journalNames) {
      try {
        const journalPath = resolveSafeChildPath(journalRoot, journalName);
        const journal = JSON.parse(
          readFileSafeSync(journalPath, journalRoot, "utf8")
        );
        const moves = getJournaledMoves(journal);
        if (!moves) {
          continue;
        }
        const unsettled = moves.filter((move) => !settleMove(move, libraryFiles));
        if (unsettled.length > 0 || !removeReplacedFile(journal)) {
          logger.warn("Could not tell where interrupted file moves belong; leaving them", {
            journalName,
            moves: unsettled.length > 0 ? unsettled : moves,
          });
          continue;
        }
        unlinkSafeSync(journalPath, journalRoot);
      } catch (error) {
        logger.warn("Could not recover an interrupted file move; leaving its journal", {
          journalName,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
  } catch (error) {
    logger.error(
      "Could not check for interrupted file moves",
      error instanceof Error ? error : new Error(String(error))
    );
  }
}
