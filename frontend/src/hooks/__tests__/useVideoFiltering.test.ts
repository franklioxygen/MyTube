import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Collection, Video } from "../../types";
import { writeVideoResumeProgress } from "../../utils/videoResumeProgress";
import { useVideoFiltering } from "../useVideoFiltering";

describe("useVideoFiltering", () => {
  const mockVideos: Video[] = [
    {
      id: "v1",
      title: "Video 1",
      tags: ["tag1"],
      author: "Alice",
      lastPlayedAt: 100,
    } as Video,
    {
      id: "v2",
      title: "Video 2",
      tags: ["tag2"],
      author: "Bob",
      lastPlayedAt: 200,
    } as Video,
    {
      id: "v3",
      title: "Video 3",
      tags: ["tag1", "tag2"],
      author: "Alice",
      lastPlayedAt: undefined,
    } as Video,
  ];

  const mockCollections: Collection[] = [
    { id: "c1", name: "Collection 1", videos: ["v1", "v3"] } as Collection,
    { id: "c2", name: "Collection 2", videos: ["v2"] } as Collection,
  ];

  it('should return all videos when viewMode is "all-videos"', () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "all-videos",
        selectedTags: [],
        collections: mockCollections,
      })
    );

    expect(result.current).toHaveLength(3);
    expect(result.current).toEqual(mockVideos);
  });

  it('should filter by tags in "all-videos" mode', () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "all-videos",
        selectedTags: ["tag1"],
        collections: mockCollections,
      })
    );

    expect(result.current).toHaveLength(2);
    expect(result.current.map((v) => v.id)).toContain("v1");
    expect(result.current.map((v) => v.id)).toContain("v3");
  });

  it('should return only videos with lastPlayedAt in "history" mode and sort by date desc', () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "history",
        selectedTags: [],
        collections: mockCollections,
      })
    );

    expect(result.current).toHaveLength(2);
    // v2 (200) > v1 (100)
    expect(result.current[0].id).toBe("v2");
    expect(result.current[1].id).toBe("v1");
  });

  it('should filter by tags in "history" mode', () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "history",
        selectedTags: ["tag1"],
        collections: mockCollections,
      })
    );

    expect(result.current).toHaveLength(1);
    expect(result.current[0].id).toBe("v1");
  });

  describe('"history" mode and this device\'s resume store', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(1_000);
      writeVideoResumeProgress("v1", 30);
      vi.setSystemTime(2_000);
      writeVideoResumeProgress("v3", 45);
      vi.useRealTimers();
    });

    afterEach(() => {
      window.localStorage.clear();
    });

    it("lists a visitor's locally played videos, newest first, ignoring lastPlayedAt", () => {
      const { result } = renderHook(() =>
        useVideoFiltering({
          videos: mockVideos,
          viewMode: "history",
          selectedTags: [],
          collections: mockCollections,
          isVisitor: true,
        })
      );

      // v2 has only the server's lastPlayedAt, which is the admin's.
      expect(result.current.map((v) => v.id)).toEqual(["v3", "v1"]);
    });

    it("filters a visitor's history by tags", () => {
      const { result } = renderHook(() =>
        useVideoFiltering({
          videos: mockVideos,
          viewMode: "history",
          selectedTags: ["tag2"],
          collections: mockCollections,
          isVisitor: true,
        })
      );

      expect(result.current.map((v) => v.id)).toEqual(["v3"]);
    });

    it("re-reads a visitor's history when this tab regains focus after another tab played", () => {
      const { result } = renderHook(() =>
        useVideoFiltering({
          videos: mockVideos,
          viewMode: "history",
          selectedTags: [],
          collections: mockCollections,
          isVisitor: true,
        })
      );
      const before = result.current;

      // Another tab's player writes v2; jsdom only fires storage events
      // for other windows, so send the one this tab would receive.
      vi.useFakeTimers();
      vi.setSystemTime(3_000);
      writeVideoResumeProgress("v2", 10);
      vi.useRealTimers();
      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "mytube:video-resume-progress:v2",
          })
        );
      });

      // The write only marks History stale: nothing re-renders yet.
      expect(result.current).toBe(before);

      act(() => {
        window.dispatchEvent(new Event("focus"));
      });

      expect(result.current.map((v) => v.id)).toEqual(["v2", "v3", "v1"]);
    });

    it("keeps an admin's history on the server's lastPlayedAt", () => {
      const { result } = renderHook(() =>
        useVideoFiltering({
          videos: mockVideos,
          viewMode: "history",
          selectedTags: [],
          collections: mockCollections,
        })
      );

      expect(result.current.map((v) => v.id)).toEqual(["v2", "v1"]);
    });
  });

  it('should return first video of each collection in "collections" mode', () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "collections",
        selectedTags: [],
        collections: mockCollections,
      })
    );

    // c1 starts with v1, c2 starts with v2
    // v3 is in c1 but not first, so should not show
    const ids = result.current.map((v) => v.id);
    expect(ids).toContain("v1");
    expect(ids).toContain("v2");
    expect(ids).not.toContain("v3");
    expect(result.current).toHaveLength(2);
  });

  it("should return empty array if videos is undefined", () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: undefined as any,
        viewMode: "all-videos",
        selectedTags: [],
        collections: mockCollections,
      })
    );

    expect(result.current).toEqual([]);
  });

  it('should filter by tags in "collections" mode', () => {
    // v1 (tag1) is first in c1. v2 (tag2) is first in c2.
    // If we filter by tag1, only v1 should show.
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "collections",
        selectedTags: ["tag1"],
        collections: mockCollections,
      })
    );

    expect(result.current).toHaveLength(1);
    expect(result.current[0].id).toBe("v1");
  });

  it("should match by author tags with case-insensitive normalization", () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "all-videos",
        selectedTags: ["TagX"],
        collections: mockCollections,
        authorTags: {
          alice: ["tagx"],
        },
      })
    );

    expect(result.current.map((v) => v.id)).toEqual(["v1", "v3"]);
  });

  it("should match by collection tags with case-insensitive normalization", () => {
    // Use videos where v2 has no tag2 so only c1's collection tag match applies (v1, v3 in c1)
    const videosNoTag2OnV2: Video[] = [
      { ...mockVideos[0], tags: ["tag1"] },
      { ...mockVideos[1], tags: ["other"] },
      { ...mockVideos[2], tags: ["tag1"] },
    ];
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: videosNoTag2OnV2,
        viewMode: "all-videos",
        selectedTags: ["TAG2"],
        collections: mockCollections,
        collectionTags: {
          c1: ["tag2"],
        },
      })
    );

    expect(result.current.map((v) => v.id)).toEqual(["v1", "v3"]);
  });

  it("should show first video in collections mode when any video in the collection matches", () => {
    const { result } = renderHook(() =>
      useVideoFiltering({
        videos: mockVideos,
        viewMode: "collections",
        selectedTags: ["tag2"],
        collections: [mockCollections[0]],
      })
    );

    expect(result.current).toHaveLength(1);
    expect(result.current[0].id).toBe("v1");
  });
});
