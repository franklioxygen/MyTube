import { DEFAULT_BACKFILL_PAUSE_AFTER_FAILURES } from "../../types/settings";
import * as storageService from "../storageService";

export interface BackfillPacing {
  minIntervalMs: number;
  maxIntervalMs: number;
  /** 0 turns off pausing after failures and on a rate limit. */
  pauseAfterFailures: number;
}

function toCount(value: unknown, fallback: number): number {
  const count = Number(value ?? fallback);
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : fallback;
}

/**
 * The current backfill settings. Read them each time they are needed: a task
 * can run for days, and a changed value should apply to it.
 */
export function getBackfillPacing(): BackfillPacing {
  const settings = storageService.getSettings();
  const minIntervalMs = toCount(settings.backfillIntervalMinSeconds, 0) * 1000;
  const maxIntervalMs = toCount(settings.backfillIntervalMaxSeconds, 0) * 1000;
  return {
    minIntervalMs,
    maxIntervalMs: Math.max(minIntervalMs, maxIntervalMs),
    pauseAfterFailures: toCount(
      settings.backfillPauseAfterFailures,
      DEFAULT_BACKFILL_PAUSE_AFTER_FAILURES
    ),
  };
}
