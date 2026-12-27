/**
 * Classification helpers for yt-dlp failures.
 *
 * Kept intentionally dependency-light (no spawn/install imports) so any service
 * can import it without pulling in the full yt-dlp runtime.
 */

import { isAnyCancellationError } from "../../errors/DownloadErrors";
import { redactSensitive } from "../logger";

// yt-dlp emits one of these fragments when a video is gated behind a channel
// membership. The exact wording varies by membership tier / video, so match on
// the stable substrings rather than the whole message. Examples:
//   "Join this channel to get access to members-only content like this video…"
//   "This video is available to this channel's members on level: … Join this
//    channel to get access to members-only content and other exclusive perks."
const MEMBERS_ONLY_ERROR_NEEDLES = [
  "members-only content",
  "join this channel to get access",
  "members on level",
] as const;

/**
 * Collect the human-readable text carried by an error into a single string.
 *
 * yt-dlp reports failures on stderr while exiting non-zero, so the resulting
 * error carries the useful detail on `stderr` rather than in `message`. Walk
 * `message`, `stderr`, and any nested `cause`/`originalError` (bounded depth)
 * so classification is robust to wrapping.
 */
function collectErrorText(error: unknown, depth = 0): string {
  if (error == null || depth > 3) return "";
  if (typeof error === "string") return error;
  if (typeof error !== "object") return String(error);

  const err = error as {
    message?: unknown;
    stderr?: unknown;
    cause?: unknown;
    originalError?: unknown;
  };

  const parts: string[] = [];
  if (typeof err.message === "string") parts.push(err.message);
  if (typeof err.stderr === "string") parts.push(err.stderr);
  if (err.cause) parts.push(collectErrorText(err.cause, depth + 1));
  if (err.originalError) parts.push(collectErrorText(err.originalError, depth + 1));
  return parts.join("\n");
}

/**
 * Detect whether a yt-dlp failure was caused by members-only content.
 *
 * Such videos can never be downloaded without an authenticated channel
 * membership, so callers should treat them as skipped rather than retrying.
 */
export function isMembersOnlyError(error: unknown): boolean {
  const haystack = collectErrorText(error).toLowerCase();
  if (!haystack) return false;
  return MEMBERS_ONLY_ERROR_NEEDLES.some((needle) => haystack.includes(needle));
}

// Wording that means the source is refusing this client rather than this video.
// yt-dlp adds the last two itself, for example "Video unavailable. This content
// isn't available, try again later. The current session has been rate-limited by
// YouTube for up to an hour."
const RATE_LIMIT_ERROR_NEEDLES = [
  "http error 429",
  "not a bot",
  "rate-limited by youtube",
  "requiring a captcha challenge",
] as const;

/**
 * The lines that state why yt-dlp failed, in lower case: its `ERROR:` lines, or
 * all of the text when it has none. A warning earlier in the output, such as a
 * 429 that yt-dlp recovered from, is not the reason.
 */
function collectFailureLines(error: unknown): string[] {
  const lines = collectErrorText(error)
    .replace(ANSI_ESCAPE_PATTERN, "")
    .toLowerCase()
    .split(/[\r\n]+/);
  const errorLines = lines.filter((line) => line.startsWith("error:"));
  return errorLines.length > 0 ? errorLines : lines;
}

/**
 * Detect a failure caused by the source refusing this client: HTTP 429, a bot
 * check or a rate limit. Further requests would fail the same way.
 *
 * A 429 on subtitles does not count. YouTube limits those separately, and the
 * videos themselves still download.
 */
export function isRateLimitError(error: unknown): boolean {
  return collectFailureLines(error).some(
    (line) =>
      !line.includes("subtitle") &&
      RATE_LIMIT_ERROR_NEEDLES.some((needle) => line.includes(needle))
  );
}

/**
 * Detect a video this client may not watch, which says nothing about the health
 * of the connection. "Video unavailable" alone is not enough: YouTube uses it
 * when it blocks a client too.
 */
export function isRestrictedVideoError(error: unknown): boolean {
  return (
    isMembersOnlyError(error) ||
    collectFailureLines(error).some((line) => line.includes("private video"))
  );
}

/**
 * Failure message for a YouTube download that got HTTP 403 while cookies were
 * in use: either yt-dlp is too old for YouTube's current player, or YouTube has
 * since invalidated the session. Updating is the easier one to rule out, so it
 * comes first. The frontend matches this exact text to show a localized hint
 * (frontend/src/utils/downloadErrorMessage.ts), so keep the two in sync.
 */
export const YOUTUBE_COOKIES_EXPIRED_MESSAGE =
  "YouTube refused the download (HTTP 403). Try updating yt-dlp in Settings first. If that doesn't help, your YouTube cookies may have expired; please re-upload them.";

/**
 * Failure message for a YouTube video without any usable format, even with the
 * default format selection. yt-dlp drops the formats whose player challenge it
 * can't solve, so this usually means it is too old for YouTube's current
 * player. The frontend matches this exact text too.
 */
export const YOUTUBE_NO_FORMATS_MESSAGE =
  "YouTube returned no downloadable formats. Try updating yt-dlp in Settings first, then download the video again.";

/** Detect an HTTP 403 Forbidden reported by yt-dlp. */
export function isHttpForbiddenError(error: unknown): boolean {
  return collectErrorText(error).includes("HTTP Error 403");
}

/** Longest yt-dlp reason kept in a failure message. */
const MAX_FAILURE_REASON_LENGTH = 300;

// Wording the continuous download task processor reads as its task being
// paused or stopped rather than as a failed download.
const PAUSE_WORDING_PATTERN = /not active|paused/i;

// A local absolute path (POSIX, Windows drive or UNC), such as the cookies file
// or an output path, in any script. A quoted one may start with anything; an
// unquoted one must not start with a space, so prose like "audio / video"
// doesn't count. The slashes of a URL never start a token, so URLs don't match,
// except a `file:` one, which is how yt-dlp hands FFmpeg its paths.
const LOCAL_PATH_PATTERN =
  /['"](?:\\\\|\/)|(?:^|[\s(=[])(?:\\\\|\/)(?=[^\s/\\'"])|\b[A-Za-z]:[\\/]|\bfile:[\\/]/i;

// A URL's query string or fragment, through to the next space. Either can carry
// a signature or token under a name redactSensitive doesn't know, such as in a
// signed CDN URL or a share link's `#key`.
const URL_QUERY_OR_FRAGMENT_PATTERN = /(:\/\/[^\s?#]*)[?#]\S*/g;

// A URL parser's complaint about a malformed host or port. It can quote a piece
// of a proxy's credentials that the parser split in the wrong place, such as
// `'alice:pa'`, and the proxy may come from yt-dlp's own config files, which
// hasAmbiguousProxyCredentials never sees.
const URL_PARSE_FAILURE_PATTERN =
  /failed to parse:|not a valid (?:host|port)|could not be cast to integer|nonnumeric port|invalid (?:ipv6 )?url|port out of range/i;

// A cookie or authorization header, which can hold a session.
const SESSION_HEADER_PATTERN = /\b(?:set-)?cookie:|\b(?:proxy-)?authorization:/i;

// A terminal escape sequence (CSI, OSC or a two-character one). With `--color
// stderr:always` yt-dlp colours its output, so a line can start with one
// before its `ERROR:`.
const ANSI_ESCAPE_PATTERN =
  /\u001b(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007\u001b]*(?:\u0007|\u001b\\)|[@-Z\\-_])/g;

/**
 * Whether the proxy's credentials hold a character that ends a URL's userinfo
 * early (`/`, `?`, `#`, `@` or a space). A parser then splits them in the wrong
 * place, and yt-dlp can echo a piece such as `'alice:pa'` that no pattern can
 * tell from ordinary text.
 */
function hasAmbiguousProxyCredentials(proxy: unknown): boolean {
  if (typeof proxy !== "string") return false;
  const authority = proxy.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  const lastAt = authority.lastIndexOf("@");
  return lastAt > 0 && /[\s/?#@]/.test(authority.slice(0, lastAt));
}

/**
 * The proxies a yt-dlp run can use: its `--proxy` when set, else every
 * `*_proxy` variable it inherits from this process, which yt-dlp reads on its
 * own (such as HTTPS_PROXY).
 */
function proxiesInUse(proxy: unknown): unknown[] {
  if (proxy != null) return [proxy];
  return Object.entries(process.env)
    .filter(([name]) => /_proxy$/i.test(name) && !/^no_proxy$/i.test(name))
    .map(([, value]) => value);
}

/**
 * yt-dlp's own reason for a failure: the last `ERROR:` line on stderr without
 * its `ERROR: [extractor] id:` prefix, capped in length. For a geo-blocked
 * video that is "The uploader has not made this video available in your
 * country".
 *
 * The reason is stored in download history and shown to the user, so every
 * URL's query string and fragment are cut off, and a line that carries a
 * credential (such as a proxy URL or a cookie header) or a local path, or
 * reports a malformed URL, is dropped rather than redacted. So is one that would read as a
 * cancellation or a paused task, since isAnyCancellationError and the task
 * processor match on message text. No line is used at all when a proxy the
 * run can use has ambiguous credentials: `proxy`, or the inherited proxy
 * environment when `proxy` is unset. Returns null when no usable line is left.
 */
export function getYtDlpFailureReason(
  stderr: string,
  proxy?: unknown
): string | null {
  const errorLine = stderr
    .replace(ANSI_ESCAPE_PATTERN, "")
    .split(/[\r\n]+/)
    .filter((line) => line.startsWith("ERROR:"))
    .pop();
  if (!errorLine || proxiesInUse(proxy).some(hasAmbiguousProxyCredentials)) {
    return null;
  }

  const rawReason = errorLine
    .replace(/^ERROR:\s*(?:\[[^\]]+\]\s*(?:[^\s:]+:\s+)?)?/, "")
    .trim();
  // Cutting a URL's query can also cut the `@` of a password holding `?` or
  // `#`, after which redactSensitive no longer sees a credential in what's left.
  const reason = rawReason.replace(URL_QUERY_OR_FRAGMENT_PATTERN, "$1").trim();
  if (
    !reason ||
    redactSensitive(rawReason) !== rawReason ||
    redactSensitive(reason) !== reason ||
    LOCAL_PATH_PATTERN.test(reason) ||
    URL_PARSE_FAILURE_PATTERN.test(reason) ||
    SESSION_HEADER_PATTERN.test(reason) ||
    isAnyCancellationError(new Error(reason)) ||
    PAUSE_WORDING_PATTERN.test(reason)
  ) {
    return null;
  }

  return reason.length <= MAX_FAILURE_REASON_LENGTH
    ? reason
    : `${reason.slice(0, MAX_FAILURE_REASON_LENGTH - 1).trimEnd()}…`;
}
