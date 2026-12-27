import type { TaskPauseReason } from "./types";

const PAUSE_CODES: ReadonlySet<unknown> = new Set<TaskPauseReason["code"]>([
  "rate_limited",
  "consecutive_failures",
  "listing_failed",
  "stalled",
]);

/** Stored in the task's `error` column, next to ordering planning failures. */
export function serializeTaskPauseReason(reason: TaskPauseReason): string {
  return JSON.stringify({ kind: "task_pause", ...reason });
}

export function parseTaskPauseReason(
  raw: string | null | undefined
): TaskPauseReason | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as {
      kind?: unknown;
      code?: unknown;
      failureCount?: unknown;
    } | null;
    if (parsed?.kind !== "task_pause" || !PAUSE_CODES.has(parsed.code)) {
      return null;
    }
    return {
      code: parsed.code as TaskPauseReason["code"],
      ...(typeof parsed.failureCount === "number"
        ? { failureCount: parsed.failureCount }
        : {}),
    };
  } catch {
    return null;
  }
}
