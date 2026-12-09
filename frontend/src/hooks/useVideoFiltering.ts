import { useEffect, useMemo, useState } from "react";
import { Collection, Video } from "../types";
import { normalizeTagKey } from "../utils/tagUtils";
import {
  isVideoResumeProgressKey,
  readVideoResumeProgress,
} from "../utils/videoResumeProgress";
import { ViewMode } from "./useViewMode";

const EMPTY_TAG_SET = new Set<string>();

function normalizeTag(value: string | undefined | null): string {
  return normalizeTagKey(value);
}

function normalizeTagList(tags: string[] | undefined | null): string[] {
  if (!Array.isArray(tags)) return [];
  return tags.map(normalizeTag).filter((tag) => tag.length > 0);
}

function hasAllSelectedTags(
  tagSet: Set<string>,
  normalizedSelectedTags: string[]
): boolean {
  for (const tag of normalizedSelectedTags) {
    if (!tagSet.has(tag)) return false;
  }
  return true;
}

function videoMatchesTags(
  video: Video,
  normalizedSelectedTags: string[],
  videoTagSetById: Map<string, Set<string>>,
  authorTagSetByAuthor: Map<string, Set<string>>,
  collectionTagSetById: Map<string, Set<string>>,
  collectionIdsByVideoId: Map<string, string[]>
): boolean {
  if (normalizedSelectedTags.length === 0) return true;

  const videoTagSet = videoTagSetById.get(video.id) ?? EMPTY_TAG_SET;
  if (hasAllSelectedTags(videoTagSet, normalizedSelectedTags)) return true;

  const authorKey = normalizeTag(video.author);
  const authorTagSet = authorTagSetByAuthor.get(authorKey);
  if (
    authorTagSet &&
    hasAllSelectedTags(authorTagSet, normalizedSelectedTags)
  ) {
    return true;
  }

  const collectionIds = collectionIdsByVideoId.get(video.id);
  if (!collectionIds) return false;

  for (const collectionId of collectionIds) {
    const collectionTagSet = collectionTagSetById.get(collectionId);
    if (
      collectionTagSet &&
      hasAllSelectedTags(collectionTagSet, normalizedSelectedTags)
    ) {
      return true;
    }
  }

  return false;
}

interface UseVideoFilteringProps {
  videos: Video[];
  viewMode: ViewMode;
  selectedTags: string[];
  collections: Collection[];
  authorTags?: Record<string, string[]>;
  collectionTags?: Record<string, string[]>;
  isVisitor?: boolean;
}

export const useVideoFiltering = ({
  videos,
  viewMode,
  selectedTags,
  collections,
  authorTags,
  collectionTags,
  isVisitor = false,
}: UseVideoFilteringProps): Video[] => {
  const videoArray = useMemo(
    () => (Array.isArray(videos) ? videos : []),
    [videos]
  );

  // A visitor's History is read from this device's resume store, which a
  // player in another tab writes several times a second. Such a write only
  // marks History stale; it is read again when this tab is shown or focused,
  // so a History left open behind the player does not re-render on each one.
  const [resumeStoreVersion, setResumeStoreVersion] = useState(0);
  useEffect(() => {
    if (!isVisitor || viewMode !== "history") return;

    let stale = false;
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || isVideoResumeProgressKey(event.key)) {
        stale = true;
      }
    };
    const refreshIfStale = () => {
      if (!stale || document.visibilityState === "hidden") return;
      stale = false;
      setResumeStoreVersion((version) => version + 1);
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", refreshIfStale);
    document.addEventListener("visibilitychange", refreshIfStale);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", refreshIfStale);
      document.removeEventListener("visibilitychange", refreshIfStale);
    };
  }, [isVisitor, viewMode]);
  const normalizedSelectedTags = useMemo(
    () =>
      selectedTags
        .filter((tag) => tag.trim() !== "")
        .map(normalizeTag),
    [selectedTags]
  );

  const videoById = useMemo(
    () => new Map(videoArray.map((video) => [video.id, video])),
    [videoArray]
  );

  const videoTagSetById = useMemo(
    () =>
      new Map(
        videoArray.map((video) => [video.id, new Set(normalizeTagList(video.tags))])
      ),
    [videoArray]
  );

  const authorTagSetByAuthor = useMemo(() => {
    const map = new Map<string, Set<string>>();
    if (!authorTags) return map;

    for (const [author, tags] of Object.entries(authorTags)) {
      map.set(normalizeTag(author), new Set(normalizeTagList(tags)));
    }
    return map;
  }, [authorTags]);

  const collectionTagSetById = useMemo(() => {
    const map = new Map<string, Set<string>>();
    if (!collectionTags) return map;

    for (const [collectionId, tags] of Object.entries(collectionTags)) {
      map.set(collectionId, new Set(normalizeTagList(tags)));
    }
    return map;
  }, [collectionTags]);

  const collectionIdsByVideoId = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const collection of collections) {
      for (const videoId of collection.videos) {
        const existing = map.get(videoId);
        if (existing) {
          existing.push(collection.id);
        } else {
          map.set(videoId, [collection.id]);
        }
      }
    }
    return map;
  }, [collections]);

  const firstVideoIdSet = useMemo(
    () => new Set(collections.map((collection) => collection.videos[0]).filter(Boolean)),
    [collections]
  );

  return useMemo(() => {
    if (viewMode === "favorite") {
      return [];
    }

    if (viewMode === "all-videos") {
      return videoArray.filter((video) =>
        videoMatchesTags(
          video,
          normalizedSelectedTags,
          videoTagSetById,
          authorTagSetByAuthor,
          collectionTagSetById,
          collectionIdsByVideoId
        )
      );
    }

    if (viewMode === "history") {
      // A visitor's list carries no lastPlayedAt: the server's is the admin's.
      // Their history is what this device's resume store recorded instead.
      const getLastPlayedAt = (video: Video): number =>
        (isVisitor
          ? readVideoResumeProgress(video.id)?.updatedAt
          : video.lastPlayedAt) || 0;

      return videoArray
        .map((video) => ({ video, lastPlayedAt: getLastPlayedAt(video) }))
        .filter(({ video, lastPlayedAt }) => {
          if (!lastPlayedAt) return false;
          return videoMatchesTags(
            video,
            normalizedSelectedTags,
            videoTagSetById,
            authorTagSetByAuthor,
            collectionTagSetById,
            collectionIdsByVideoId
          );
        })
        .sort((a, b) => b.lastPlayedAt - a.lastPlayedAt)
        .map(({ video }) => video);
    }

    // Collections mode: show first video of each collection that has any matching video
    if (normalizedSelectedTags.length === 0) {
      return videoArray.filter((video) => firstVideoIdSet.has(video.id));
    }

    const collectionIdsWithMatch = new Set<string>();
    for (const collection of collections) {
      for (const videoId of collection.videos) {
        const video = videoById.get(videoId);
        if (
          video &&
          videoMatchesTags(
            video,
            normalizedSelectedTags,
            videoTagSetById,
            authorTagSetByAuthor,
            collectionTagSetById,
            collectionIdsByVideoId
          )
        ) {
          collectionIdsWithMatch.add(collection.id);
          break;
        }
      }
    }

    if (collectionIdsWithMatch.size === 0) return [];

    const matchingFirstVideoIds = new Set<string>();
    for (const collection of collections) {
      if (!collectionIdsWithMatch.has(collection.id)) continue;
      const firstVideoId = collection.videos[0];
      if (firstVideoId) matchingFirstVideoIds.add(firstVideoId);
    }

    return videoArray.filter((video) => matchingFirstVideoIds.has(video.id));
    // resumeStoreVersion is a re-read signal for the visitor's History.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional re-read signal
  }, [
    viewMode,
    isVisitor,
    resumeStoreVersion,
    videoArray,
    normalizedSelectedTags,
    collections,
    videoById,
    videoTagSetById,
    authorTagSetByAuthor,
    collectionTagSetById,
    collectionIdsByVideoId,
    firstVideoIdSet,
  ]);
};
