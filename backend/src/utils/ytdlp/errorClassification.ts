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

/**
 * Failure message for a YouTube download that got HTTP 403 while cookies were
 * in use — typically a session YouTube has since invalidated. The frontend
 * matches this exact text to show a localized hint
 * (frontend/src/utils/downloadErrorMessage.ts), so keep the two in sync.
 */
export const YOUTUBE_COOKIES_EXPIRED_MESSAGE =
  "YouTube refused the download (HTTP 403). Your YouTube cookies may have expired; please re-upload them.";

/** Detect an HTTP 403 Forbidden reported by yt-dlp. */
export function isHttpForbiddenError(error: unknown): boolean {
  return collectErrorText(error).includes("HTTP Error 403");
}

/** Longest yt-dlp reason kept in a failure message. */
const MAX_FAILURE_REASON_LENGTH = 300;

// Wording the continuous download task processor reads as its task being
// paused or stopped rather than as a failed download.
const PAUSE_WORDING_PATTERN = /not active|paused/i;

/** Most stderr lines, and longest text, kept as a failure's details. */
const MAX_FAILURE_DETAILS_LINES = 30;
const MAX_FAILURE_DETAILS_LENGTH = 3000;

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

// HTTP traffic that `--print-traffic` dumps untagged (`send: b'GET ...'`,
// `reply: ...`, `header: ...`), or any line carrying a cookie or authorization
// header, which can hold a session.
const HTTP_TRAFFIC_PATTERN =
  /^(?:send|reply|header):|\b(?:set-)?cookie:|\b(?:proxy-)?authorization:/i;

// A terminal escape sequence (CSI, OSC or a two-character one). With `--color
// stderr:always` yt-dlp colours its output, so a line can start with one
// before its `ERROR:` or `[debug]`.
const ANSI_ESCAPE_PATTERN =
  /\u001b(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007\u001b]*(?:\u0007|\u001b\\)|[@-Z\\-_])/g;

/** stderr's lines, without terminal escape sequences. */
function stderrLines(stderr: string): string[] {
  return stderr.replace(ANSI_ESCAPE_PATTERN, "").split(/[\r\n]+/);
}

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
 * A stderr line with every URL's query string and fragment cut off, or null
 * when it is empty, carries a credential (such as a proxy URL) or a local
 * path, reports a malformed URL, or is HTTP traffic.
 */
function sanitizeStderrLine(line: string): string | null {
  const sanitized = line.replace(URL_QUERY_OR_FRAGMENT_PATTERN, "$1").trim();
  return sanitized &&
    redactSensitive(sanitized) === sanitized &&
    !LOCAL_PATH_PATTERN.test(sanitized) &&
    !URL_PARSE_FAILURE_PATTERN.test(sanitized) &&
    !HTTP_TRAFFIC_PATTERN.test(sanitized)
    ? sanitized
    : null;
}

/**
 * yt-dlp's own reason for a failure: the last `ERROR:` line on stderr without
 * its `ERROR: [extractor] id:` prefix, capped in length. For a geo-blocked
 * video that is "The uploader has not made this video available in your
 * country".
 *
 * The reason is stored in download history and shown to the user, so every
 * URL's query string and fragment are cut off, and a line that carries a
 * credential (such as a proxy URL) or a local path is dropped rather than
 * redacted. So is one that would read as a cancellation or a paused task, since
 * isAnyCancellationError and the task processor match on message text. No line
 * is used at all when
 * a proxy the run can use has ambiguous credentials: `proxy`, or the inherited
 * proxy environment when `proxy` is unset. Returns null when no usable line is
 * left.
 */
export function getYtDlpFailureReason(
  stderr: string,
  proxy?: unknown
): string | null {
  const errorLine = stderrLines(stderr)
    .filter((line) => line.startsWith("ERROR:"))
    .pop();
  if (!errorLine || proxiesInUse(proxy).some(hasAmbiguousProxyCredentials)) {
    return null;
  }

  const reason = sanitizeStderrLine(
    errorLine.replace(/^ERROR:\s*(?:\[[^\]]+\]\s*(?:[^\s:]+:\s+)?)?/, "")
  );
  if (
    !reason ||
    isAnyCancellationError(new Error(reason)) ||
    PAUSE_WORDING_PATTERN.test(reason)
  ) {
    return null;
  }

  return reason.length <= MAX_FAILURE_REASON_LENGTH
    ? reason
    : `${reason.slice(0, MAX_FAILURE_REASON_LENGTH - 1).trimEnd()}…`;
}

/**
 * yt-dlp's stderr as it can be stored with a failure and shown to the user
 * (issue #561): its last lines, each cleaned as getYtDlpFailureReason cleans
 * its reason. A line that can't be cleaned is left out, and so is every
 * `[debug]` line, since verbose output echoes the whole command line and
 * config. Nothing is kept when a proxy the run can use has ambiguous
 * credentials. Returns null when no line is left.
 */
export function getYtDlpFailureDetails(
  stderr: string,
  proxy?: unknown
): string | null {
  if (proxiesInUse(proxy).some(hasAmbiguousProxyCredentials)) return null;

  const details = stderrLines(stderr)
    .filter((line) => !line.trimStart().startsWith("[debug]"))
    .map(sanitizeStderrLine)
    .filter((line): line is string => line !== null)
    .slice(-MAX_FAILURE_DETAILS_LINES)
    .join("\n");
  if (!details) return null;

  return details.length <= MAX_FAILURE_DETAILS_LENGTH
    ? details
    : `…${details.slice(-(MAX_FAILURE_DETAILS_LENGTH - 1))}`;
}

/**
 * The details a yt-dlp failure carries (YtDlpExecutionError.details), looking
 * through `cause` and `originalError` wrappers.
 */
export function getYtDlpErrorDetails(
  error: unknown,
  depth = 0
): string | undefined {
  if (error == null || typeof error !== "object" || depth > 3) return undefined;
  const err = error as {
    name?: unknown;
    details?: unknown;
    cause?: unknown;
    originalError?: unknown;
  };
  if (err.name === "YtDlpExecutionError" && typeof err.details === "string") {
    return err.details;
  }
  return (
    getYtDlpErrorDetails(err.cause, depth + 1) ??
    getYtDlpErrorDetails(err.originalError, depth + 1)
  );
}
