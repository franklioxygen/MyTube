import { Settings } from "../../types/settings";
import { logger } from "../../utils/logger";

const hasOwnSetting = (
  settings: Partial<Settings>,
  key: keyof Settings
): boolean => Object.prototype.hasOwnProperty.call(settings, key);

const getDeletedTags = (oldTags: string[], newTags: string[]): string[] =>
  oldTags.filter((old) => !newTags.some((n) => n.toLowerCase() === old.toLowerCase()));

const getRenamedTagPairs = (
  oldTags: string[],
  newTags: string[]
): [string, string][] => {
  const renamedPairs: [string, string][] = [];
  for (const oldTag of oldTags) {
    const newTag = newTags.find((n) => n.toLowerCase() === oldTag.toLowerCase());
    if (newTag !== undefined && newTag !== oldTag) {
      renamedPairs.push([oldTag, newTag]);
    }
  }
  return renamedPairs;
};

const applyTagMutations = async (
  renamedPairs: [string, string][],
  deletedTags: string[]
): Promise<void> => {
  try {
    const { deleteTagsFromVideos, renameTag: renameTagFn } = await import(
      "../../services/tagService"
    );
    for (const [oldTag, newTag] of renamedPairs) {
      renameTagFn(oldTag, newTag);
    }
    if (deletedTags.length > 0) {
      deleteTagsFromVideos(deletedTags);
    }
  } catch (err) {
    logger.error("Error processing tag deletions/renames:", err);
  }
};

/**
 * Rename and remove tags on videos after the settings save has succeeded.
 * Awaited by the save, so a client that refetches videos after the response
 * no longer sees deleted tags.
 */
export const processTagChanges = async (
  existingSettings: Settings,
  settingsToPersist: Partial<Settings>
): Promise<void> => {
  if (
    !hasOwnSetting(settingsToPersist, "tags") ||
    !Array.isArray(settingsToPersist.tags)
  ) {
    return;
  }

  const oldTags = Array.isArray(existingSettings.tags)
    ? (existingSettings.tags as string[])
    : [];
  const newTags = settingsToPersist.tags as string[];
  const deletedTags = getDeletedTags(oldTags, newTags);
  const renamedPairs = getRenamedTagPairs(oldTags, newTags);

  if (deletedTags.length === 0 && renamedPairs.length === 0) {
    return;
  }

  await applyTagMutations(renamedPairs, deletedTags);
};

/**
 * Apply added or retargeted tag aliases to suggestions that are already
 * stored (issue #546). Removing an alias leaves stored suggestions alone.
 */
export const processTagAliasChanges = async (
  existingSettings: Settings,
  settingsToPersist: Partial<Settings>
): Promise<void> => {
  if (!hasOwnSetting(settingsToPersist, "tagAliases")) return;

  const before = existingSettings.tagAliases ?? {};
  const after = settingsToPersist.tagAliases ?? {};
  const changedKeys = Object.keys(after).filter((key) => before[key] !== after[key]);
  if (changedKeys.length === 0) return;

  // Awaited by the settings save, so a client that refetches videos after
  // the response sees the rewritten suggestions.
  try {
    const { rewriteAutoTagsForAliases } = await import("../../services/tagService");
    rewriteAutoTagsForAliases(changedKeys);
  } catch (err) {
    logger.error("Error applying tag aliases:", err);
  }
};
