import path from "path";
import { DATA_DIR, IMAGES_DIR, SUBTITLES_DIR, VIDEOS_DIR } from "../../config/paths";
import { logger } from "../../utils/logger";
import {
  ensureDirSafeSync,
  moveSafeSync,
  pathExistsSafeSync,
  readdirSafeSync,
  readFileSafeSync,
  resolveSafeChildPath,
  unlinkSafeSync,
} from "../../utils/security";
import { createArtifactReferenceGuard } from "../storageService/artifactReferences";
import { getArtifactOwners } from "../storageService/videos";
import { getOutputFamilyJournalRoot } from "./outputPathAllocator";

const MEDIA_ROOTS = [VIDEOS_DIR, IMAGES_DIR, SUBTITLES_DIR];

type JournaledMove = { from: string; to: string };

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
  isReferenced: (absolutePath: string) => boolean
): boolean {
  const fromExists = pathExistsSafeSync(from, MEDIA_ROOTS);
  const toExists = pathExistsSafeSync(to, MEDIA_ROOTS);
  const fromUsed = isReferenced(from);
  const toUsed = isReferenced(to);
  if (!fromUsed && !toUsed) {
    return true;
  }
  if (fromUsed && toUsed) {
    return fromExists && toExists;
  }
  if (fromUsed ? fromExists : toExists) {
    return true;
  }
  if (!fromExists && !toExists) {
    return false;
  }

  const [source, destination] = fromUsed ? [to, from] : [from, to];
  ensureDirSafeSync(path.dirname(destination), MEDIA_ROOTS);
  moveSafeSync(source, MEDIA_ROOTS, destination, MEDIA_ROOTS, {
    overwrite: false,
  });
  logger.info(`Recovered an interrupted file move: ${source} to ${destination}`);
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
    const isReferenced = createArtifactReferenceGuard(getArtifactOwners());
    for (const journalName of journalNames) {
      try {
        const journalPath = resolveSafeChildPath(journalRoot, journalName);
        const moves = getJournaledMoves(
          JSON.parse(readFileSafeSync(journalPath, journalRoot, "utf8"))
        );
        if (!moves) {
          continue;
        }
        const unsettled = moves.filter((move) => !settleMove(move, isReferenced));
        if (unsettled.length > 0) {
          logger.warn("Could not tell where interrupted file moves belong; leaving them", {
            journalName,
            unsettled,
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
