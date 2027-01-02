import React, { useEffect } from "react";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useVideoPlayer } from "../useVideoPlayer";

const HookHarness = ({
  props,
  onReady,
}: {
  props: Parameters<typeof useVideoPlayer>[0];
  onReady: (hook: ReturnType<typeof useVideoPlayer>) => void;
}) => {
  const hook = useVideoPlayer(props);

  useEffect(() => {
    onReady(hook);
  }, [hook, onReady]);

  return React.createElement("video", {
    "data-testid": "player",
    ref: hook.videoRef,
  });
};

describe("useVideoPlayer seek behavior", () => {
  let videoElement: HTMLVideoElement;

  beforeEach(() => {
    // Mock the video element attached to the ref
    videoElement = document.createElement("video");

    // Mock fastSeek method
    videoElement.fastSeek = vi.fn();

    // Mock other properties
    Object.defineProperty(videoElement, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    Object.defineProperty(videoElement, "currentTime", {
      configurable: true,
      writable: true,
      value: 0,
    });
  });

  it("seeks via a single currentTime assignment, never fastSeek", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));

    // Manually set the current ref value since renderHook won't attach it to our mock
    result.current.videoRef.current = videoElement;

    // Initialize duration state and set initial position
    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    // Set currentTime to 50 for the seek test
    videoElement.currentTime = 50;

    // Simulate seeking to 10 seconds
    act(() => {
      // Seek via handleSeek (button jump)
      result.current.handleSeek(-40); // 50 - 40 = 10
    });

    expect(videoElement.currentTime).toBe(10);
    // Safari silently ignores fastSeek() for the saved-progress seek
    // issued right after loadedmetadata, so it must never be used.
    expect(videoElement.fastSeek).not.toHaveBeenCalled();
  });

  it("should allow seeking to 0 via handleSeek", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));

    result.current.videoRef.current = videoElement;

    // Initialize duration state
    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    // Set currentTime to 50 for the seek test
    videoElement.currentTime = 50;

    // Simulate seeking to 0 seconds (e.g. from 50s, jump back 60s)
    act(() => {
      result.current.handleSeek(-60); // max(0, 50 - 60) = 0
    });

    expect(videoElement.currentTime).toBe(0);
    expect(videoElement.fastSeek).not.toHaveBeenCalled();
  });

  it("should allow seeking to 0 via slider", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));

    result.current.videoRef.current = videoElement;

    // Initialize duration state
    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    // Set currentTime to 50 for the seek test
    videoElement.currentTime = 50;

    // Simulate dragging slider to 0%
    act(() => {
      result.current.handleProgressChangeCommitted(0);
    });

    expect(videoElement.currentTime).toBe(0);
    expect(videoElement.fastSeek).not.toHaveBeenCalled();
  });

  it("treats progress slider values as seconds instead of percent", () => {
    Object.defineProperty(videoElement, "duration", {
      writable: true,
      value: 200,
    });
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    act(() => {
      result.current.handleProgressChangeCommitted(50);
    });

    expect(videoElement.currentTime).toBe(50);
  });

  it("does not seek progress slider commits to the exact end", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    act(() => {
      result.current.handleProgressChangeCommitted(100);
    });

    expect(videoElement.currentTime).toBe(99.75);
  });
});

describe("useVideoPlayer SponsorBlock skips", () => {
  let videoElement: HTMLVideoElement;

  beforeEach(() => {
    videoElement = document.createElement("video");
    Object.defineProperty(videoElement, "duration", { configurable: true, writable: true, value: 100 });
    Object.defineProperty(videoElement, "currentTime", { configurable: true, writable: true, value: 20 });
  });

  const mountWith = () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    result.current.videoRef.current = videoElement;
    return result;
  };

  it("keeps an ordinary skip off the end guard", () => {
    const result = mountWith();
    act(() => result.current.skipTo(99.95));
    expect(videoElement.currentTime).toBe(99.75);
  });

  it("lets a skip of a range that reaches the end land on the end, so playback ends", () => {
    const result = mountWith();
    act(() => result.current.skipTo(99.95, { toEnd: true }));
    expect(videoElement.currentTime).toBe(100);
  });

  it("reports nothing pending when no resume position is being applied", () => {
    const result = mountWith();
    expect(result.current.isStartTimeRestorePending()).toBe(false);
  });
});

describe("useVideoPlayer startTime behavior", () => {
  let videoElement: HTMLVideoElement;

  beforeEach(() => {
    videoElement = document.createElement("video");
    videoElement.fastSeek = vi.fn();

    Object.defineProperty(videoElement, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    Object.defineProperty(videoElement, "currentTime", {
      configurable: true,
      writable: true,
      value: 0,
    });
  });

  it("should apply startTime on initial load via handleLoadedMetadata", () => {
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 30 })
    );

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    // startTime must be applied via currentTime: Safari silently ignores
    // fastSeek() for this restore seek and playback would start from 0.
    expect(videoElement.currentTime).toBe(30);
    expect(videoElement.fastSeek).not.toHaveBeenCalled();
  });

  it("should apply startTime only once via handleCanPlay", () => {
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 30 })
    );

    result.current.videoRef.current = videoElement;

    // First handleCanPlay should apply startTime
    act(() => {
      result.current.handleCanPlay();
    });

    expect(videoElement.currentTime).toBe(30);

    // Reset currentTime to 0 through the real user seek path.
    act(() => {
      result.current.handleProgressChangeCommitted(0);
    });

    // Second handleCanPlay should NOT reset to startTime
    act(() => {
      result.current.handleCanPlay();
    });

    // currentTime should remain at 0, not reset to 30
    expect(videoElement.currentTime).toBe(0);
  });

  it("should not reset to startTime after user seeks to 0", () => {
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 30 })
    );

    result.current.videoRef.current = videoElement;

    // Initial load - startTime applied
    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(videoElement.currentTime).toBe(30);

    // User seeks to 0
    act(() => {
      result.current.handleProgressChangeCommitted(0);
    });

    expect(videoElement.currentTime).toBe(0);

    // Simulate canplay event after seek
    act(() => {
      result.current.handleCanPlay();
    });

    // Should stay at 0, not seek back to startTime
    expect(videoElement.currentTime).toBe(0);
  });

  it("should apply startTime when it changes after initial load (async fetch)", () => {
    // Start with startTime 0
    const { result, rerender } = renderHook(
      (props) => useVideoPlayer(props),
      {
        initialProps: { src: "test.mp4", startTime: 0 }
      }
    );

    result.current.videoRef.current = videoElement;

    // Initial load with startTime 0
    act(() => {
      result.current.handleCanPlay();
    });

    expect(videoElement.currentTime).toBe(0);

    // Simulate fetch completing and updating startTime to 45
    rerender({ src: "test.mp4", startTime: 45 });

    // Should update to new startTime
    expect(videoElement.currentTime).toBe(45);
  });

  it("should apply a fresher positive startTime while playback is still near the previous resume point", () => {
    const { result, rerender } = renderHook(
      (props) => useVideoPlayer(props),
      {
        initialProps: { src: "test.mp4", startTime: 10 }
      }
    );

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({
        currentTarget: videoElement,
      } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(videoElement.currentTime).toBe(10);

    videoElement.currentTime = 10.4;

    rerender({ src: "test.mp4", startTime: 45 });

    expect(videoElement.currentTime).toBe(45);
  });

  it("should not seek again when startTime changes during active playback", () => {
    const { result, rerender } = renderHook(
      (props) => useVideoPlayer(props),
      {
        initialProps: { src: "test.mp4", startTime: 0 }
      }
    );

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    videoElement.fastSeek = vi.fn();
    videoElement.currentTime = 35;

    rerender({ src: "test.mp4", startTime: 35 });

    expect(videoElement.fastSeek).not.toHaveBeenCalled();
    expect(videoElement.currentTime).toBe(35);
  });

  it("suppresses pre-restore timeupdates so they cannot clobber saved progress", () => {
    const onTimeUpdate = vi.fn();
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 30, onTimeUpdate })
    );

    result.current.videoRef.current = videoElement;

    // Safari emits a timeupdate at ~0 before the restore seek is issued
    // at loadedmetadata; it must not reach the progress tracker.
    videoElement.currentTime = 0.4;
    act(() => {
      result.current.handleTimeUpdate({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(onTimeUpdate).not.toHaveBeenCalled();
    expect(result.current.currentTime).toBe(0);

    // Restore applies at loadedmetadata...
    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });
    expect(videoElement.currentTime).toBe(30);

    // ...after which timeupdates flow again.
    videoElement.currentTime = 30.2;
    act(() => {
      result.current.handleTimeUpdate({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(onTimeUpdate).toHaveBeenCalledWith(30.2);
  });

  it("suppresses low timeupdates after restore assignment until the target time is observed", () => {
    const onTimeUpdate = vi.fn();
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 30, onTimeUpdate })
    );

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(videoElement.currentTime).toBe(30);

    // Safari can report low playback after accepting the restore seek
    // assignment for a large WebM. The hook must not publish that as real
    // progress, because the progress saver would persist it.
    videoElement.currentTime = 5;
    act(() => {
      result.current.handleTimeUpdate({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(onTimeUpdate).not.toHaveBeenCalled();
    expect(result.current.currentTime).toBe(30);

    videoElement.currentTime = 30.1;
    act(() => {
      result.current.handleTimeUpdate({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(onTimeUpdate).toHaveBeenCalledWith(30.1);
  });

  it("suppresses low seeked events while a startTime restore is pending", () => {
    const onTimeUpdate = vi.fn();
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 30, onTimeUpdate })
    );

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    videoElement.currentTime = 4;
    act(() => {
      result.current.handleSeeked({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(onTimeUpdate).not.toHaveBeenCalled();
    expect(result.current.currentTime).toBe(30);
  });

  it("tracks the clamped startTime as the pending restore target", () => {
    const onTimeUpdate = vi.fn();
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", startTime: 150, onTimeUpdate })
    );

    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(videoElement.currentTime).toBe(99.75);

    act(() => {
      result.current.handleTimeUpdate({ currentTarget: videoElement } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(onTimeUpdate).toHaveBeenCalledWith(99.75);
  });
});

describe("useVideoPlayer playbackRate behavior", () => {
  let videoElement: HTMLVideoElement;

  beforeEach(() => {
    videoElement = document.createElement("video");
    Object.defineProperty(videoElement, "playbackRate", {
      writable: true,
      value: 1,
    });
  });

  it("should have an initial playbackRate of 1", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    expect(result.current.playbackRate).toBe(1);
  });

  it("should update playbackRate state when handlePlaybackRateChange is called", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handlePlaybackRateChange(1.5);
    });

    expect(result.current.playbackRate).toBe(1.5);
  });

  it("should set videoElement.playbackRate when handlePlaybackRateChange is called", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    result.current.videoRef.current = videoElement;

    act(() => {
      result.current.handlePlaybackRateChange(2);
    });

    expect(videoElement.playbackRate).toBe(2);
  });

  it("should update state even when no video element is attached", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    // videoRef.current remains null

    act(() => {
      result.current.handlePlaybackRateChange(0.5);
    });

    expect(result.current.playbackRate).toBe(0.5);
  });

  it("should reflect the latest rate after multiple changes", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    result.current.videoRef.current = videoElement;

    act(() => { result.current.handlePlaybackRateChange(0.75); });
    act(() => { result.current.handlePlaybackRateChange(2); });

    expect(result.current.playbackRate).toBe(2);
    expect(videoElement.playbackRate).toBe(2);
  });
});

describe("useVideoPlayer lifecycle and interaction behavior", () => {
  let videoElement: HTMLVideoElement;

  beforeEach(() => {
    videoElement = screen.queryByTestId("player") as HTMLVideoElement;
  });

  const setupVideoElement = () => {
    videoElement = screen.getByTestId("player") as HTMLVideoElement;
    Object.defineProperty(videoElement, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    Object.defineProperty(videoElement, "currentTime", {
      configurable: true,
      writable: true,
      value: 0,
    });
    Object.defineProperty(videoElement, "playbackRate", {
      configurable: true,
      writable: true,
      value: 1,
    });
    videoElement.play = vi.fn().mockResolvedValue(undefined);
    videoElement.pause = vi.fn();
    videoElement.load = vi.fn();
    videoElement.fastSeek = vi.fn();
    return videoElement;
  };

  it("cleans up the previous source and resets state when src changes", async () => {
    let latestHook!: ReturnType<typeof useVideoPlayer>;
    const onReady = (hook: ReturnType<typeof useVideoPlayer>) => {
      latestHook = hook;
    };

    const { rerender } = render(
      React.createElement(HookHarness, {
        props: { src: "first.mp4" },
        onReady,
      })
    );

    const player = setupVideoElement();

    act(() => {
      latestHook.handleLoadedMetadata({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
      player.currentTime = 25;
      latestHook.handleTimeUpdate({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
      latestHook.handlePlay();
    });

    rerender(
      React.createElement(HookHarness, {
        props: { src: "second.mp4" },
        onReady,
      })
    );

    await waitFor(() => {
      expect(player.pause).toHaveBeenCalled();
      expect(player.load).toHaveBeenCalled();
      expect(latestHook.isPlaying).toBe(false);
      expect(latestHook.currentTime).toBe(0);
      expect(latestHook.duration).toBe(0);
    });
  });

  it("applies autoplay and loop settings when they change", async () => {
    let latestHook!: ReturnType<typeof useVideoPlayer>;
    const { rerender } = render(
      React.createElement(HookHarness, {
        props: { src: "test.mp4", autoPlay: false, autoLoop: false },
        onReady: (hook: ReturnType<typeof useVideoPlayer>) => {
          latestHook = hook;
        },
      })
    );

    const player = setupVideoElement();

    rerender(
      React.createElement(HookHarness, {
        props: { src: "test.mp4", autoPlay: true, autoLoop: true },
        onReady: (hook: ReturnType<typeof useVideoPlayer>) => {
          latestHook = hook;
        },
      })
    );

    await waitFor(() => {
      expect(player.autoplay).toBe(true);
      expect(player.loop).toBe(true);
      expect(latestHook.isLooping).toBe(true);
    });
  });

  it("updates duration from durationchange events and canplay within tolerance", async () => {
    let latestHook!: ReturnType<typeof useVideoPlayer>;
    render(
      React.createElement(HookHarness, {
        props: { src: "test.mp4" },
        onReady: (hook: ReturnType<typeof useVideoPlayer>) => {
          latestHook = hook;
        },
      })
    );

    const player = setupVideoElement();
    Object.defineProperty(player, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    fireEvent(player, new Event("durationchange"));

    await waitFor(() => {
      expect(latestHook.duration).toBe(100);
    });

    Object.defineProperty(player, "duration", {
      configurable: true,
      writable: true,
      value: 105,
    });
    act(() => {
      latestHook.handleCanPlay();
    });

    expect(latestHook.duration).toBe(105);
  });

  it("toggles playback and loop state through handlers", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    const player = document.createElement("video");
    player.play = vi.fn().mockResolvedValue(undefined);
    player.pause = vi.fn();
    Object.defineProperty(player, "loop", {
      configurable: true,
      writable: true,
      value: false,
    });
    result.current.videoRef.current = player;

    act(() => {
      result.current.handlePlayPause();
    });
    expect(player.play).toHaveBeenCalled();
    expect(result.current.isPlaying).toBe(true);

    act(() => {
      result.current.handlePlayPause();
    });
    expect(player.pause).toHaveBeenCalled();
    expect(result.current.isPlaying).toBe(false);

    act(() => {
      result.current.handleToggleLoop();
    });
    expect(player.loop).toBe(true);
    expect(result.current.isLooping).toBe(true);
  });

  it("seeks via currentTime when fastSeek is not defined on the element", () => {
    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    const player = document.createElement("video");
    Object.defineProperty(player, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    Object.defineProperty(player, "currentTime", {
      configurable: true,
      writable: true,
      value: 50,
    });
    Object.defineProperty(player, "fastSeek", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    result.current.videoRef.current = player;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
    });

    act(() => {
      result.current.handleSeek(-20);
    });

    act(() => {
      result.current.handleProgressChangeCommitted(25);
    });

    expect(player.currentTime).toBe(25);
  });

  it("tracks dragging and seeking state around time updates", () => {
    const onTimeUpdate = vi.fn();
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", onTimeUpdate })
    );
    const player = document.createElement("video");
    Object.defineProperty(player, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    Object.defineProperty(player, "currentTime", {
      configurable: true,
      writable: true,
      value: 10,
    });
    result.current.videoRef.current = player;

    act(() => {
      result.current.handleLoadedMetadata({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
    });

    act(() => {
      result.current.handleProgressMouseDown();
    });

    act(() => {
      result.current.handleTimeUpdate({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(result.current.isDragging).toBe(true);
    expect(result.current.currentTime).toBe(0);
    expect(onTimeUpdate).not.toHaveBeenCalled();

    act(() => {
      result.current.handleProgressChangeCommitted(50);
      result.current.handleSeeking();
    });

    act(() => {
      player.currentTime = 30;
      result.current.handleTimeUpdate({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
      result.current.handleSeeked({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
    });

    expect(result.current.isDragging).toBe(false);
    expect(result.current.currentTime).toBe(30);
    expect(onTimeUpdate).toHaveBeenCalledWith(30);
  });

  it("returns the existing loop state when no video element is attached", () => {
    const { result } = renderHook(() =>
      useVideoPlayer({ src: "test.mp4", autoLoop: true })
    );

    let loopState = false;
    act(() => {
      loopState = result.current.handleToggleLoop();
    });

    expect(loopState).toBe(true);
    expect(result.current.isLooping).toBe(true);
  });
});

describe("useVideoPlayer frame stepping", () => {
  let videoElement: HTMLVideoElement;

  const mountWithTime = (currentTime: number) => {
    videoElement = document.createElement("video");
    videoElement.fastSeek = vi.fn();
    Object.defineProperty(videoElement, "duration", {
      configurable: true,
      writable: true,
      value: 100,
    });
    Object.defineProperty(videoElement, "currentTime", {
      configurable: true,
      writable: true,
      value: currentTime,
    });
    Object.defineProperty(videoElement, "paused", {
      configurable: true,
      writable: true,
      value: true,
    });

    const { result } = renderHook(() => useVideoPlayer({ src: "test.mp4" }));
    result.current.videoRef.current = videoElement;
    return result;
  };

  it("steps one frame forward", () => {
    const result = mountWithTime(50);

    act(() => { result.current.handleFrameStep(1); });

    expect(videoElement.currentTime).toBeCloseTo(50 + 1 / 30, 5);
  });

  it("steps one frame back", () => {
    const result = mountWithTime(50);

    act(() => { result.current.handleFrameStep(-1); });

    expect(videoElement.currentTime).toBeCloseTo(50 - 1 / 30, 5);
  });

  // The ordinary end guard keeps seeks off the last quarter second, which
  // would drag a frame step near the end backwards by a fifth of a second.
  it("still steps forward inside the end guard region", () => {
    const result = mountWithTime(99.95);

    act(() => { result.current.handleFrameStep(1); });

    expect(videoElement.currentTime).toBeGreaterThan(99.9);
    expect(videoElement.currentTime).toBeLessThan(100);
  });

  it("steps back by one frame inside the end guard region", () => {
    const result = mountWithTime(99.95);

    act(() => { result.current.handleFrameStep(-1); });

    expect(videoElement.currentTime).toBeCloseTo(99.95 - 1 / 30, 5);
  });

  // Past the last frame the clamp alone would pull a forward step backwards.
  it("holds position rather than stepping backwards at the very end", () => {
    const result = mountWithTime(99.999);

    act(() => { result.current.handleFrameStep(1); });

    expect(videoElement.currentTime).toBeGreaterThanOrEqual(99.999);
    expect(videoElement.currentTime).toBeLessThan(100);
  });

  it("still steps backwards from inside the final frame", () => {
    const result = mountWithTime(99.999);

    act(() => { result.current.handleFrameStep(-1); });

    expect(videoElement.currentTime).toBeCloseTo(99.999 - 1 / 30, 5);
  });

  it("does not step below zero", () => {
    const result = mountWithTime(0.01);

    act(() => { result.current.handleFrameStep(-1); });

    expect(videoElement.currentTime).toBe(0);
  });
});

describe("useVideoPlayer quality switch", () => {
  type Props = Parameters<typeof useVideoPlayer>[0];
  let latestHook!: ReturnType<typeof useVideoPlayer>;
  const onReady = (hook: ReturnType<typeof useVideoPlayer>) => {
    latestHook = hook;
  };
  const harness = (props: Props) => React.createElement(HookHarness, { props, onReady });

  const setupPlayer = (paused: boolean) => {
    const player = screen.getByTestId("player") as HTMLVideoElement;
    for (const [name, value] of Object.entries({ duration: 100, currentTime: 0, playbackRate: 1, paused })) {
      Object.defineProperty(player, name, { configurable: true, writable: true, value });
    }
    player.play = vi.fn().mockResolvedValue(undefined);
    player.pause = vi.fn();
    player.load = vi.fn();
    return player;
  };

  const loaded = (player: HTMLVideoElement) =>
    act(() => {
      latestHook.handleLoadedMetadata({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
    });

  const playTo = (player: HTMLVideoElement, time: number) =>
    act(() => {
      player.currentTime = time;
      latestHook.handleTimeUpdate({ currentTarget: player } as React.SyntheticEvent<HTMLVideoElement>);
    });

  it("resumes another file of the same video where the last one was, not at the saved progress", async () => {
    const onTimeUpdate = vi.fn();
    const { rerender } = render(harness({ src: "1080.webm", mediaKey: "v1", onTimeUpdate }));
    const player = setupPlayer(false);
    loaded(player);
    // Saved progress arrives after the first render, as it does on the page.
    rerender(harness({ src: "1080.webm", mediaKey: "v1", startTime: 10, onTimeUpdate }));
    expect(player.currentTime).toBe(10);
    playTo(player, 42);

    rerender(harness({ src: "480.mp4", mediaKey: "v1", startTime: 10, onTimeUpdate }));

    await waitFor(() => expect(latestHook.currentTime).toBe(42));
    expect(player.currentTime).toBe(42);
    expect(player.play).toHaveBeenCalled();

    // The new file's metadata must not pull playback back to the saved 10s.
    loaded(player);
    expect(player.currentTime).toBe(42);

    // Early ticks of the new file are not reported as progress.
    onTimeUpdate.mockClear();
    playTo(player, 0);
    expect(onTimeUpdate).not.toHaveBeenCalled();
    expect(player.currentTime).toBe(42);
  });

  it("reports progress again after a switch to a version that ends before the position", async () => {
    const onTimeUpdate = vi.fn();
    const { rerender } = render(harness({ src: "long.webm", mediaKey: "v1", onTimeUpdate }));
    const player = setupPlayer(false);
    loaded(player);
    playTo(player, 42);

    // As in a browser, the new file's duration is unknown until its metadata.
    Object.assign(player, { duration: NaN });
    rerender(harness({ src: "short.mp4", mediaKey: "v1", onTimeUpdate }));
    await waitFor(() => expect(latestHook.currentTime).toBe(42));
    Object.assign(player, { duration: 20, currentTime: 0 });
    loaded(player);
    onTimeUpdate.mockClear();
    playTo(player, 0);
    expect(player.currentTime).toBe(19.75);
    expect(onTimeUpdate).not.toHaveBeenCalled();

    playTo(player, 19.75);
    expect(latestHook.isStartTimeRestorePending()).toBe(false);
    expect(onTimeUpdate).toHaveBeenCalledWith(19.75);
  });

  it("returns to the full position when a shorter version fails before reaching its end", async () => {
    const { rerender } = render(harness({ src: "long.webm", mediaKey: "v1" }));
    const player = setupPlayer(false);
    loaded(player);
    playTo(player, 42);
    Object.assign(player, { duration: NaN });
    rerender(harness({ src: "short.mp4", mediaKey: "v1" }));
    await waitFor(() => expect(latestHook.currentTime).toBe(42));
    Object.assign(player, { duration: 20, currentTime: 0 });
    loaded(player);
    playTo(player, 0);

    Object.assign(player, { duration: 100 });
    rerender(harness({ src: "long.webm", mediaKey: "v1" }));
    await waitFor(() => expect(player.currentTime).toBe(42));
  });

  it("keeps a paused video paused even with autoplay on, and restores autoplay for the next video", async () => {
    const { rerender } = render(harness({ src: "1080.webm", mediaKey: "v1", autoPlay: true }));
    const player = setupPlayer(true);
    await waitFor(() => expect(player.autoplay).toBe(true));
    loaded(player);
    playTo(player, 30);

    rerender(harness({ src: "480.mp4", mediaKey: "v1", autoPlay: true }));
    await waitFor(() => expect(latestHook.currentTime).toBe(30));
    expect(player.autoplay).toBe(false);
    expect(player.play).not.toHaveBeenCalled();

    rerender(harness({ src: "next.webm", mediaKey: "v2", autoPlay: true }));
    await waitFor(() => expect(player.autoplay).toBe(true));
  });

  it("keeps autoplay off after a switch when loop is toggled before the new file plays", async () => {
    const { rerender } = render(harness({ src: "1080.webm", mediaKey: "v1", autoPlay: true }));
    const player = setupPlayer(true);
    await waitFor(() => expect(player.autoplay).toBe(true));
    loaded(player);
    playTo(player, 30);

    rerender(harness({ src: "480.mp4", mediaKey: "v1", autoPlay: true }));
    await waitFor(() => expect(latestHook.currentTime).toBe(30));
    act(() => {
      latestHook.handleToggleLoop();
    });

    await waitFor(() => expect(latestHook.isLooping).toBe(true));
    expect(player.loop).toBe(true);
    expect(player.autoplay).toBe(false);

    rerender(harness({ src: "next.webm", mediaKey: "v2", autoPlay: true }));
    await waitFor(() => expect(player.autoplay).toBe(true));
  });

  it("plays the original a failed variant falls back to when autoplay had not begun", async () => {
    const { rerender } = render(harness({ src: "480.mp4", mediaKey: "v1", autoPlay: true }));
    const player = setupPlayer(true);
    await waitFor(() => expect(player.autoplay).toBe(true));
    Object.defineProperty(player, "error", { configurable: true, value: { code: 4 } });

    rerender(harness({ src: "1080.webm", mediaKey: "v1", autoPlay: true }));

    await waitFor(() => expect(player.play).toHaveBeenCalled());
  });

  it("does not carry the position over to a different video", async () => {
    const { rerender } = render(harness({ src: "a.webm", mediaKey: "v1" }));
    const player = setupPlayer(false);
    loaded(player);
    playTo(player, 42);

    rerender(harness({ src: "b.webm", mediaKey: "v2" }));

    await waitFor(() => expect(latestHook.currentTime).toBe(0));
    expect(player.play).not.toHaveBeenCalled();
    expect(latestHook.isStartTimeRestorePending()).toBe(false);
  });

  it("keeps the playback rate across the reload a switch causes", () => {
    render(harness({ src: "1080.webm", mediaKey: "v1" }));
    const player = setupPlayer(true);
    act(() => latestHook.handlePlaybackRateChange(1.5));
    expect(player.playbackRate).toBe(1.5);
    expect(player.defaultPlaybackRate).toBe(1.5);
  });
});
