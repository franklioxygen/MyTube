import { useCallback, useEffect, useRef, useState } from "react";

interface UseVideoPlayerProps {
  src: string;
  /**
   * What the source is a file of - the video id. A src change under the same
   * key is a quality switch: another file of the same video, which keeps the
   * position and the playing state instead of starting over.
   */
  mediaKey?: string | null;
  autoPlay?: boolean;
  autoLoop?: boolean;
  startTime?: number;
  onTimeUpdate?: (currentTime: number) => void;
  onLoadedMetadata?: (duration: number) => void;
}

const START_TIME_APPLY_TOLERANCE_SECONDS = 1;
const START_TIME_RETRY_INTERVAL_MS = 1500;
const END_SEEK_GUARD_SECONDS = 0.25;
const FRAME_STEP_SECONDS = 1 / 30;

interface SourceHandoff {
  mediaKey: string;
  time: number;
  playing: boolean;
}

export const useVideoPlayer = ({
  src,
  mediaKey = null,
  autoPlay = false,
  autoLoop = false,
  startTime = 0,
  onTimeUpdate,
  onLoadedMetadata,
}: UseVideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [loopOverride, setLoopOverride] = useState<boolean | null>(null);
  const isLooping = loopOverride ?? autoLoop;
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isSeeking, setIsSeeking] = useState<boolean>(false);
  const videoSrcRef = useRef<string>("");
  // Track if startTime has been applied for this video source
  const startTimeAppliedRef = useRef<boolean>(false);
  // Track last applied startTime so we apply again when it updates (e.g. progress loaded after initial render)
  const lastAppliedStartTimeRef = useRef<number>(-1);
  const pendingStartTimeRestoreRef = useRef<number | null>(null);
  const lastStartTimeRetryAtRef = useRef<number>(0);
  // Read by the src effect without being its dependencies: a new key or
  // resume position alone must not reload the element.
  const latestPropsRef = useRef({ mediaKey, startTime, autoPlay });
  // Where the previous source left off, written as it is torn down.
  const sourceHandoffRef = useRef<SourceHandoff | null>(null);
  // A quality switch keeps a paused video paused, so it turns autoplay off
  // until the next source change puts the setting back.
  const autoplaySuppressedRef = useRef<boolean>(false);

  const getMaxPlayableTime = useCallback((videoDuration: number): number => {
    if (!isFinite(videoDuration) || videoDuration <= 0) {
      return 0;
    }

    return Math.max(0, videoDuration - END_SEEK_GUARD_SECONDS);
  }, []);

  const clampPlaybackTime = useCallback(
    (time: number, videoDuration: number): number => {
      if (!isFinite(time) || time <= 0) {
        return 0;
      }
      if (!isFinite(videoDuration) || videoDuration <= 0) {
        return time;
      }

      return Math.max(0, Math.min(time, getMaxPlayableTime(videoDuration)));
    },
    [getMaxPlayableTime]
  );

  const seekTo = useCallback((
    videoElement: HTMLVideoElement,
    time: number,
    // The end guard keeps ordinary seeks and progress restores off the last
    // quarter second, where landing fires 'ended'. Frame stepping has to be
    // able to reach that region - inspecting the final frames is the point -
    // so it opts out and brings its own clamp.
    options: { skipEndGuard?: boolean } = {}
  ) => {
    const safeTime = options.skipEndGuard
      ? Math.max(0, Math.min(time, videoElement.duration))
      : clampPlaybackTime(time, videoElement.duration);

    // Issue exactly one seek, via currentTime only. Pairing fastSeek()
    // with a currentTime assignment queues two seek operations, and
    // Safari's linear WebM loader restarts its full-file download for
    // each one. fastSeek() alone is not an option either: Safari
    // silently ignores it for the saved-progress seek issued right
    // after loadedmetadata, so playback would start from the beginning.
    videoElement.currentTime = safeTime;
    setCurrentTime(safeTime);
    return safeTime;
  }, [clampPlaybackTime]);

  const markStartTimeRestorePending = useCallback((targetTime: number) => {
    startTimeAppliedRef.current = true;
    lastAppliedStartTimeRef.current = targetTime;
    pendingStartTimeRestoreRef.current = targetTime;
    lastStartTimeRetryAtRef.current = 0;
  }, []);

  const applyStartTime = useCallback(
    (videoElement: HTMLVideoElement, targetTime: number) => {
      const appliedTime = seekTo(videoElement, targetTime);
      markStartTimeRestorePending(appliedTime);
    },
    [markStartTimeRestorePending, seekTo]
  );

  const clearPendingStartTimeRestore = useCallback(() => {
    pendingStartTimeRestoreRef.current = null;
    lastStartTimeRetryAtRef.current = 0;
  }, []);

  // Against the target this file can reach: a position carried over from a
  // longer version lies past the end of a shorter one. The pending target
  // itself keeps the full position, for a fallback to the longer file.
  const isAtOrPastStartTimeRestore = useCallback(
    (videoElement: HTMLVideoElement, time: number, targetTime: number) =>
      time + START_TIME_APPLY_TOLERANCE_SECONDS >=
      clampPlaybackTime(targetTime, videoElement.duration),
    [clampPlaybackTime]
  );

  const retryPendingStartTimeRestore = useCallback(
    (videoElement: HTMLVideoElement) => {
      const targetTime = pendingStartTimeRestoreRef.current;
      if (targetTime === null) {
        return;
      }

      const currentTime = videoElement.currentTime;
      if (isAtOrPastStartTimeRestore(videoElement, currentTime, targetTime)) {
        clearPendingStartTimeRestore();
        return;
      }

      const now = Date.now();
      if (
        lastStartTimeRetryAtRef.current > 0 &&
        now - lastStartTimeRetryAtRef.current < START_TIME_RETRY_INTERVAL_MS
      ) {
        return;
      }

      lastStartTimeRetryAtRef.current = now;
      seekTo(videoElement, targetTime);
    },
    [clearPendingStartTimeRestore, isAtOrPastStartTimeRestore, seekTo]
  );

  const suppressUntilStartTimeRestored = useCallback(
    (videoElement: HTMLVideoElement, time: number): boolean => {
      const targetTime = pendingStartTimeRestoreRef.current;
      if (targetTime === null) {
        return false;
      }

      if (isAtOrPastStartTimeRestore(videoElement, time, targetTime)) {
        clearPendingStartTimeRestore();
        return false;
      }

      retryPendingStartTimeRestore(videoElement);
      return true;
    },
    [
      clearPendingStartTimeRestore,
      isAtOrPastStartTimeRestore,
      retryPendingStartTimeRestore,
    ]
  );

  const shouldApplyStartTime = useCallback(
    (videoElement: HTMLVideoElement) => {
      if (startTime <= 0) return false;

      if (lastAppliedStartTimeRef.current === startTime) {
        return false;
      }

      const isNearBeginning =
        videoElement.currentTime < START_TIME_APPLY_TOLERANCE_SECONDS;
      const isNearPreviousStartTime =
        lastAppliedStartTimeRef.current > 0 &&
        Math.abs(videoElement.currentTime - lastAppliedStartTimeRef.current) <
          START_TIME_APPLY_TOLERANCE_SECONDS;

      if (!startTimeAppliedRef.current) {
        return isNearBeginning;
      }

      return isNearPreviousStartTime;
    },
    [startTime]
  );

  // Declared before the src effect so its setup sees this render's props;
  // its cleanup still sees the previous ones.
  useEffect(() => {
    latestPropsRef.current = { mediaKey, startTime, autoPlay };
  });

  // Memory management: Clean up video source when component unmounts or src changes
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const previousSrc = videoSrcRef.current;
    videoSrcRef.current = src;
    const handoff = sourceHandoffRef.current;
    sourceHandoffRef.current = null;
    const latest = latestPropsRef.current;
    const isQualitySwitch = Boolean(
      src &&
        previousSrc &&
        previousSrc !== src &&
        handoff &&
        latest.mediaKey &&
        handoff.mediaKey === latest.mediaKey
    );

    if (previousSrc && previousSrc !== src) {
      videoElement.pause();
      videoElement.src = "";
      videoElement.load();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setIsDragging(false);
      setIsSeeking(false);
      // Reset startTime flag for new video
      startTimeAppliedRef.current = false;
      lastAppliedStartTimeRef.current = -1;
      clearPendingStartTimeRestore();
    }

    if (autoplaySuppressedRef.current && !isQualitySwitch && previousSrc !== src) {
      videoElement.autoplay = latest.autoPlay;
      autoplaySuppressedRef.current = false;
    }

    if (src) {
      // preload is governed by the <video preload> prop in VideoElement;
      // overriding it here would defeat the adaptive preload strategy.
      if (isQualitySwitch && handoff) {
        videoElement.autoplay = false;
        autoplaySuppressedRef.current = true;
      }
      videoElement.src = src;
      // Reset flag when setting new source (for initial load)
      if (!previousSrc) {
        startTimeAppliedRef.current = false;
        lastAppliedStartTimeRef.current = -1;
        clearPendingStartTimeRestore();
      }
      if (isQualitySwitch && handoff) {
        // Back to where the other file was, not to the saved progress: the
        // resume position counts as applied, and the switch position is the
        // restore the low early ticks and Safari's retries wait for.
        const time = seekTo(videoElement, handoff.time);
        startTimeAppliedRef.current = true;
        lastAppliedStartTimeRef.current = latest.startTime;
        pendingStartTimeRestoreRef.current = time;
        lastStartTimeRetryAtRef.current = 0;
        if (handoff.playing) {
          videoElement.play().catch(() => {
            // Refused (no gesture on this load): it stays paused.
          });
        }
      }
    }

    return () => {
      const key = latestPropsRef.current.mediaKey;
      if (src && key) {
        sourceHandoffRef.current = {
          mediaKey: key,
          time: pendingStartTimeRestoreRef.current ?? videoElement.currentTime,
          // A file that failed before its autoplay began was still meant to
          // play; the original it falls back to keeps that.
          playing: !videoElement.paused || (videoElement.autoplay && Boolean(videoElement.error)),
        };
      }
      videoElement.pause();
      videoElement.src = "";
      videoElement.load();
    };
  }, [clearPendingStartTimeRestore, seekTo, src]);

  useEffect(() => {
    if (videoRef.current) {
      // Not while a quality switch holds autoplay off: the new file must not
      // start a paused viewer's video. The next video gets it back.
      if (autoPlay && !autoplaySuppressedRef.current) {
        videoRef.current.autoplay = true;
      }
      videoRef.current.loop = isLooping;
    }
  }, [autoPlay, isLooping]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const handleDurationChange = () => {
      setDuration(videoElement.duration);
    };

    videoElement.addEventListener("durationchange", handleDurationChange);
    return () => {
      videoElement.removeEventListener("durationchange", handleDurationChange);
    };
  }, [videoRef]);

  // Handle startTime changes (e.g. async fetch of saved progress)
  // When startTime updates from 0 to a positive value (e.g. video.progress loaded after initial render),
  // we must apply it even if the video has already started playing from 0.
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || startTime <= 0) return;

    if (shouldApplyStartTime(videoElement)) {
      applyStartTime(videoElement, startTime);
    }
  }, [applyStartTime, shouldApplyStartTime, startTime]);

  const handlePlayPause = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (isPlaying) {
      videoElement.pause();
    } else {
      void videoElement.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = useCallback((seconds: number) => {
    const videoElement = videoRef.current;
    if (!videoElement || !isFinite(videoElement.duration)) return;

    const newTime = Math.max(
      0,
      Math.min(videoElement.duration, videoElement.currentTime + seconds)
    );

    clearPendingStartTimeRestore();
    seekTo(videoElement, newTime);
  }, [clearPendingStartTimeRestore, seekTo]);

  // A SponsorBlock skip (issue #555). A range that reaches the end skips past
  // the end guard on purpose: clamped back inside the range, the skip would
  // land where it started and 'ended' (Up Next, loop) would never fire.
  const skipTo = useCallback((time: number, options: { toEnd?: boolean } = {}) => {
    const videoElement = videoRef.current;
    if (!videoElement || !isFinite(videoElement.duration)) return;

    clearPendingStartTimeRestore();
    seekTo(
      videoElement,
      options.toEnd ? videoElement.duration : time,
      { skipEndGuard: options.toEnd }
    );
  }, [clearPendingStartTimeRestore, seekTo]);

  // While a resume position is still being applied, nothing may move the
  // playhead: the restore would be lost.
  const isStartTimeRestorePending = useCallback(
    () => pendingStartTimeRestoreRef.current !== null,
    []
  );

  // A single frame step. HTMLVideoElement exposes no frame rate, so this
  // assumes 30fps like every other web player has to; the point of the
  // shortcut is inspecting a still, not exact frame accounting. Stepping
  // pauses first - a moving picture would swallow the step.
  const handleFrameStep = useCallback(
    (direction: -1 | 1) => {
      const videoElement = videoRef.current;
      if (!videoElement || !isFinite(videoElement.duration)) return;

      if (!videoElement.paused) {
        videoElement.pause();
        setIsPlaying(false);
      }

      // Stop one frame short of the duration: landing exactly on it ends
      // playback rather than showing the last frame.
      const lastFrameTime = Math.max(0, videoElement.duration - FRAME_STEP_SECONDS);
      const clamped = Math.max(
        0,
        Math.min(
          lastFrameTime,
          videoElement.currentTime + direction * FRAME_STEP_SECONDS
        )
      );

      // Already past the last frame - a paused position inside the final
      // frame - the clamp alone would drag a forward step backwards. A step
      // never moves against its own direction: it holds position instead.
      const newTime = direction > 0
        ? Math.max(clamped, videoElement.currentTime)
        : Math.min(clamped, videoElement.currentTime);

      clearPendingStartTimeRestore();
      seekTo(videoElement, newTime, { skipEndGuard: true });
    },
    [clearPendingStartTimeRestore, seekTo]
  );

  const handleProgressChange = (newTime: number) => {
    if (!videoRef.current || duration <= 0 || !isFinite(duration)) return;
    setCurrentTime(clampPlaybackTime(newTime, duration));
  };

  const handleProgressChangeCommitted = (newTime: number) => {
    const videoElement = videoRef.current;
    if (!videoElement || duration <= 0 || !isFinite(duration)) return;

    clearPendingStartTimeRestore();
    seekTo(videoElement, newTime);
    setIsDragging(false);
  };

  const handleProgressMouseDown = () => {
    setIsDragging(true);
  };

  const handlePlaybackRateChange = useCallback((rate: number) => {
    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.playbackRate = rate;
      // load() resets playbackRate to this, so the rate survives a quality
      // switch.
      videoElement.defaultPlaybackRate = rate;
    }
    setPlaybackRate(rate);
  }, []);

  const handleToggleLoop = () => {
    if (videoRef.current) {
      const newState = !isLooping;
      videoRef.current.loop = newState;
      setLoopOverride(newState);
      return newState;
    }
    return isLooping;
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const time = e.currentTarget.currentTime;

    // Don't update UI during dragging or seeking
    if (isDragging || isSeeking) {
      return;
    }

    // Drop pre-restore ticks. Safari can accept a currentTime assignment for
    // a large WebM and still keep reporting playback near zero until its
    // linear loader catches up. Do not publish those low ticks as real
    // progress; retry the restore seek instead.
    if (
      startTime > 0 &&
      !startTimeAppliedRef.current &&
      time < START_TIME_APPLY_TOLERANCE_SECONDS
    ) {
      return;
    }
    if (suppressUntilStartTimeRestored(e.currentTarget, time)) {
      return;
    }

    setCurrentTime(time);

    if (onTimeUpdate) {
      onTimeUpdate(time);
    }
  };

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const videoDuration = e.currentTarget.duration;
    if (videoDuration && isFinite(videoDuration) && videoDuration > 0) {
      setDuration(videoDuration);
    }
    if (shouldApplyStartTime(e.currentTarget)) {
      applyStartTime(e.currentTarget, startTime);
    }
    if (onLoadedMetadata) {
      onLoadedMetadata(videoDuration);
    }
  };

  const handleCanPlay = useCallback(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (
      videoElement.duration &&
      isFinite(videoElement.duration) &&
      videoElement.duration > 0
    ) {
      if (
        duration === 0 ||
        (videoElement.duration > duration &&
          videoElement.duration < duration * 1.1)
      ) {
        setDuration(videoElement.duration);
      }
    }

    // Apply startTime when not yet applied or when it updated (e.g. progress loaded after first paint)
    if (shouldApplyStartTime(videoElement)) {
      applyStartTime(videoElement, startTime);
    } else {
      retryPendingStartTimeRestore(videoElement);
    }
  }, [
    applyStartTime,
    duration,
    retryPendingStartTimeRestore,
    shouldApplyStartTime,
    startTime,
  ]);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleSeeking = useCallback(() => {
    setIsSeeking(true);
  }, []);

  const handleSeeked = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const time = e.currentTarget.currentTime;
      setIsSeeking(false);
      if (suppressUntilStartTimeRestored(e.currentTarget, time)) {
        return;
      }
      setCurrentTime(time);

      if (onTimeUpdate) {
        onTimeUpdate(time);
      }
    },
    [onTimeUpdate, suppressUntilStartTimeRestored]
  );

  return {
    videoRef,
    isPlaying,
    isLooping,
    currentTime,
    duration,
    isDragging,
    playbackRate,
    handlePlayPause,
    handleSeek,
    skipTo,
    isStartTimeRestorePending,
    handleFrameStep,
    handleProgressChange,
    handleProgressChangeCommitted,
    handleProgressMouseDown,
    handleToggleLoop,
    handlePlaybackRateChange,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleCanPlay,
    handlePlay,
    handlePause,
    handleSeeking,
    handleSeeked,
  };
};
