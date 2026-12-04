import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import { Video } from "../types";
import {
  getRandomSeed,
  sortVideos,
  SortOption,
  validateSortOption,
} from "../utils/videoSort";

// Random sort without a seed in the URL (from defaultSort, a remembered sort,
// or a plain link to the list) reuses one seed per list for the whole tab, so
// opening a video and going back shows the same shuffle on the same page.
const getSessionShuffleSeed = (key: string): number => {
  try {
    const storedSeed = Number.parseInt(window.sessionStorage.getItem(key) ?? "", 10);
    if (Number.isInteger(storedSeed) && storedSeed >= 0) return storedSeed;

    const seed = getRandomSeed();
    window.sessionStorage.setItem(key, String(seed));
    return seed;
  } catch {
    return getRandomSeed();
  }
};

interface UseVideoSortProps {
  videos: Video[] | undefined;
  defaultSort?: string;
  onSortChange?: (option: string) => void;
  preserveOrder?: boolean;
  storageKey?: string;
}

export const useVideoSort = ({
  videos,
  defaultSort = "dateDesc",
  onSortChange,
  preserveOrder = false,
  storageKey,
}: UseVideoSortProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [fallbackShuffleSeed] = useState(() =>
    getSessionShuffleSeed(`${storageKey ?? "videoSort"}:shuffleSeed`)
  );

  // Validate defaultSort
  const validatedDefaultSort = validateSortOption(defaultSort, "dateDesc");

  const getStoredSort = useCallback((): SortOption | null => {
    if (!storageKey || typeof window === "undefined") return null;

    try {
      const storedSort = window.localStorage.getItem(storageKey);
      if (!storedSort) return null;
      return validateSortOption(storedSort, validatedDefaultSort);
    } catch {
      return null;
    }
  }, [storageKey, validatedDefaultSort]);

  const paramSort = searchParams.get("sort");
  const sortOption = validateSortOption(
    paramSort,
    getStoredSort() ?? validatedDefaultSort
  );
  const seedParam = searchParams.get("seed");
  const seedFromParams = seedParam ? parseInt(seedParam, 10) : NaN;
  const shuffleSeed =
    sortOption === "random"
      ? Math.max(0, Number.isNaN(seedFromParams) ? fallbackShuffleSeed : seedFromParams)
      : 0;
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null);

  const handleSortClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = (option?: string) => {
    if (option) {
      // Validate the sort option
      const validatedOption = validateSortOption(option, validatedDefaultSort);

      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, validatedOption);
        } catch {
          // Ignore storage failures; URL state still reflects the selected sort.
        }
      }

      // Notify parent if callback provided (e.g. to reset local page state)
      if (onSortChange) {
        onSortChange(validatedOption);
      }

      // Update URL params. A new order starts at page 1; this is done here,
      // not in onSortChange, because two setSearchParams calls in one tick
      // both start from this render's params and the second one wins.
      setSearchParams((prev: URLSearchParams) => {
        const newParams = new URLSearchParams(prev);
        newParams.delete("page");
        if (validatedOption === "random") {
          newParams.set("sort", "random");
          newParams.set("seed", getRandomSeed().toString());
        } else {
          newParams.set("sort", validatedOption);
          newParams.delete("seed");
        }
        return newParams;
      });
    }
    setSortAnchorEl(null);
  };

  const sortedVideos = useMemo(() => {
    if (preserveOrder) {
      return videos ? [...videos] : [];
    }

    return sortVideos(videos, sortOption, shuffleSeed);
  }, [videos, sortOption, shuffleSeed, preserveOrder]);

  return {
    sortedVideos,
    sortOption,
    sortAnchorEl,
    handleSortClick,
    handleSortClose,
  };
};
