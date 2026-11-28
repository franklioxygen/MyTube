import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getYtDlpErrorDetails,
  getYtDlpFailureDetails,
  getYtDlpFailureReason,
  isMembersOnlyError,
} from "../../utils/ytdlp/errorClassification";
import { YtDlpExecutionError } from "../../utils/ytdlp/execute";

describe("isMembersOnlyError", () => {
  it("detects the members-only content error from stderr", () => {
    const error = new YtDlpExecutionError("yt-dlp process exited with code 1", {
      stderr:
        "ERROR: [youtube] v8INHztfIzs: Join this channel to get access to members-only content like this video, and other exclusive perks.\n",
      code: 1,
    });

    expect(isMembersOnlyError(error)).toBe(true);
  });

  it("detects the tiered members-only error from stderr", () => {
    const error = new YtDlpExecutionError("yt-dlp process exited with code 1", {
      stderr:
        "ERROR: [youtube] xbxWkOmaqfU: This video is available to this channel's members on level: LTT Members Plus (or any higher level). Join this channel to get access to members-only content and other exclusive perks.\n",
      code: 1,
    });

    expect(isMembersOnlyError(error)).toBe(true);
  });

  it("detects the members-only text carried in the error message", () => {
    expect(
      isMembersOnlyError(
        new Error("Join this channel to get access to members-only content")
      )
    ).toBe(true);
  });

  it("detects a plain string containing the members-only text", () => {
    expect(isMembersOnlyError("members-only content")).toBe(true);
  });

  it("unwraps a nested cause / originalError", () => {
    const inner = new YtDlpExecutionError("boom", {
      stderr: "members on level: Tier 1",
    });
    const wrapper = Object.assign(new Error("Download failed"), {
      originalError: inner,
    });

    expect(isMembersOnlyError(wrapper)).toBe(true);
  });

  it("returns false for unrelated yt-dlp failures", () => {
    const error = new YtDlpExecutionError("yt-dlp process exited with code 1", {
      stderr: "ERROR: [youtube] abc: Video unavailable\n",
      code: 1,
    });

    expect(isMembersOnlyError(error)).toBe(false);
  });

  it("returns false for null / undefined / empty input", () => {
    expect(isMembersOnlyError(null)).toBe(false);
    expect(isMembersOnlyError(undefined)).toBe(false);
    expect(isMembersOnlyError("")).toBe(false);
    expect(isMembersOnlyError(new Error(""))).toBe(false);
  });
});

describe("getYtDlpFailureReason", () => {
  const geoBlockedStderr =
    "ERROR: [youtube] WTbGSD_UHZk: The uploader has not made this video available in your country\n" +
    "This video is available in Poland.\n" +
    "You might want to use a VPN or a proxy server (with --proxy) to workaround.\n";

  // Without a proxy argument the inherited *_proxy variables are checked, so
  // clear any this test process inherited.
  beforeEach(() => {
    for (const name of Object.keys(process.env)) {
      if (/_proxy$/i.test(name) && !/^no_proxy$/i.test(name)) {
        vi.stubEnv(name, "");
      }
    }
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the ERROR line without its prefix and extractor id", () => {
    expect(getYtDlpFailureReason(geoBlockedStderr)).toBe(
      "The uploader has not made this video available in your country"
    );
  });

  it("uses the last ERROR line, including one after a progress carriage return", () => {
    const stderr =
      "ERROR: first attempt failed\n" +
      "[download]  45.0% of 10.00MiB\rERROR: unable to download video data: HTTP Error 404: Not Found\n";

    expect(getYtDlpFailureReason(stderr)).toBe(
      "unable to download video data: HTTP Error 404: Not Found"
    );
  });

  it("keeps text that only looks like an id when there is no extractor tag", () => {
    expect(
      getYtDlpFailureReason("ERROR: Unsupported URL: https://example.com/video\n")
    ).toBe("Unsupported URL: https://example.com/video");
  });

  it("returns null when stderr has no ERROR line", () => {
    expect(getYtDlpFailureReason("")).toBeNull();
    expect(
      getYtDlpFailureReason("WARNING: [youtube] abc: some warning\nfatal error\n")
    ).toBeNull();
    expect(getYtDlpFailureReason("ERROR: [youtube] abc: \n")).toBeNull();
  });

  it("caps a long reason at 300 characters", () => {
    const reason = getYtDlpFailureReason(`ERROR: ${"x".repeat(1000)}\n`);

    expect(reason).toHaveLength(300);
    expect(reason?.endsWith("…")).toBe(true);
  });

  it("drops a line that carries proxy credentials", () => {
    const stderr =
      "ERROR: [youtube] abc: Unable to download webpage: Unable to connect to proxy http://alice:s3cret@proxy.example:8080 (caused by ProxyError)\n";

    expect(getYtDlpFailureReason(stderr)).toBeNull();
  });

  it("cuts the query string and fragment off every URL", () => {
    expect(
      getYtDlpFailureReason(
        "ERROR: Unsupported URL: https://cdn.example/video.mp4?Signature=abc123&Policy=xyz\n"
      )
    ).toBe("Unsupported URL: https://cdn.example/video.mp4");
    expect(
      getYtDlpFailureReason(
        "ERROR: Unsupported URL: https://share.example/video#access-key-123 (try again)\n"
      )
    ).toBe("Unsupported URL: https://share.example/video (try again)");
  });

  it("drops a line that carries a local path, such as the cookies file", () => {
    expect(
      getYtDlpFailureReason(
        "ERROR: '/app/data/cookies.txt' does not look like a Netscape format cookies file\n"
      )
    ).toBeNull();
    expect(
      getYtDlpFailureReason(
        "ERROR: unable to open for writing: [Errno 13] Permission denied: C:\\mytube\\video.mp4\n"
      )
    ).toBeNull();
    expect(
      getYtDlpFailureReason(
        "ERROR: unable to open for writing: Permission denied: C:/Users/alice/video.mp4\n"
      )
    ).toBeNull();
    expect(
      getYtDlpFailureReason(
        "ERROR: unable to open for writing: Permission denied: \\\\nas\\share\\video.mp4\n"
      )
    ).toBeNull();
    expect(
      getYtDlpFailureReason(
        "ERROR: unable to open for writing: Permission denied: '/媒体/alice/video.mp4'\n"
      )
    ).toBeNull();
    expect(
      getYtDlpFailureReason(
        "ERROR: unable to open for writing: Permission denied: '/ media/alice/video.mp4'\n"
      )
    ).toBeNull();
    // yt-dlp hands FFmpeg its paths as `file:` URLs.
    for (const line of [
      "ERROR: Error opening output file:/home/alice/videos/clip.temp.mp4: Permission denied",
      "ERROR: Error opening output file:///home/alice/videos/clip.temp.mp4",
      "ERROR: Error opening output FILE:C:\\Users\\alice\\clip.temp.mp4",
    ]) {
      expect(getYtDlpFailureReason(`${line}\n`)).toBeNull();
    }
  });

  it("keeps a line with a slash between words", () => {
    expect(
      getYtDlpFailureReason("ERROR: [generic] video: No audio / video formats found\n")
    ).toBe("No audio / video formats found");
  });

  it("uses no line when the proxy's credentials would be split by a parser", () => {
    const stderr = "ERROR: Failed to parse: 'alice:pa' is not a valid host or port\n";

    expect(getYtDlpFailureReason(stderr, "http://alice:pa#ss@proxy.example:8080")).toBeNull();
    expect(getYtDlpFailureReason(stderr, "alice:pa/ss@proxy.example:8080")).toBeNull();
    // Well-formed credentials can't be split, so the line is used.
    expect(
      getYtDlpFailureReason(geoBlockedStderr, "http://alice:s3cret@proxy.example:8080")
    ).toBe("The uploader has not made this video available in your country");
    expect(getYtDlpFailureReason(geoBlockedStderr, "")).toBe(
      "The uploader has not made this video available in your country"
    );
  });

  it("drops a URL parser's complaint, whatever set the proxy", () => {
    // Such as a proxy from yt-dlp's own config file, which is never passed in.
    for (const line of [
      "ERROR: Failed to parse: 'alice:pa' is not a valid host or port",
      "ERROR: Unable to download webpage: Port could not be cast to integer value as 'pa'",
      "ERROR: Unable to download webpage: nonnumeric port: 'pa'",
    ]) {
      expect(getYtDlpFailureReason(`${line}\n`)).toBeNull();
      expect(getYtDlpFailureDetails(`${line}\nERROR: [youtube] abc: Video unavailable\n`)).toBe(
        "ERROR: [youtube] abc: Video unavailable"
      );
    }
    // A bad video URL or JSON is not a parser's complaint about a host or port.
    expect(
      getYtDlpFailureReason("ERROR: [generic] '# 嵌入视频封面' is not a valid URL\n")
    ).toBe("'# 嵌入视频封面' is not a valid URL");
    expect(
      getYtDlpFailureReason("ERROR: [youtube] abc: Failed to parse JSON (caused by JSONDecodeError)\n")
    ).toBe("Failed to parse JSON (caused by JSONDecodeError)");
  });

  it("checks the inherited proxy environment when no proxy is passed", () => {
    const stderr = "ERROR: Failed to parse: 'alice:pa' is not a valid host or port\n";
    vi.stubEnv("https_proxy", "http://alice:pa#ss@proxy.example:8080");
    expect(getYtDlpFailureReason(stderr)).toBeNull();
    expect(getYtDlpFailureReason(stderr, null)).toBeNull();
    // An explicit --proxy replaces the environment, as it does for yt-dlp.
    expect(getYtDlpFailureReason(geoBlockedStderr, "")).toBe(
      "The uploader has not made this video available in your country"
    );
    vi.stubEnv("https_proxy", "http://alice:s3cret@proxy.example:8080");
    vi.stubEnv("NO_PROXY", "a/b@c");
    expect(getYtDlpFailureReason(geoBlockedStderr)).toBe(
      "The uploader has not made this video available in your country"
    );
  });

  it("keeps a line whose only slashes belong to URLs", () => {
    const stderr =
      "ERROR: [youtube] abc: Sign in to confirm you're not a bot. See https://github.com/yt-dlp/yt-dlp/wiki/FAQ#how-do-i-pass-cookies-to-yt-dlp for help\n";

    expect(getYtDlpFailureReason(stderr)).toBe(
      "Sign in to confirm you're not a bot. See https://github.com/yt-dlp/yt-dlp/wiki/FAQ for help"
    );
  });

  it("drops a line that would be read as a cancellation or a paused task", () => {
    expect(
      getYtDlpFailureReason("ERROR: [twitch] abc: This stream was cancelled\n")
    ).toBeNull();
    expect(
      getYtDlpFailureReason("ERROR: [vimeo] abc: This account is not active\n")
    ).toBeNull();
    expect(
      getYtDlpFailureReason("ERROR: [twitch] abc: The stream is paused\n")
    ).toBeNull();
  });
});

describe("getYtDlpFailureDetails", () => {
  // Without a proxy argument the inherited *_proxy variables are checked, so
  // clear any this test process inherited.
  beforeEach(() => {
    for (const name of Object.keys(process.env)) {
      if (/_proxy$/i.test(name) && !/^no_proxy$/i.test(name)) {
        vi.stubEnv(name, "");
      }
    }
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps every line that is safe to show, with URL queries cut", () => {
    const stderr =
      "WARNING: [youtube] abc: Some formats are missing\n" +
      "[download]  45.0% of 10.00MiB\r" +
      "ERROR: [generic] '# 嵌入视频封面' is not a valid URL\n" +
      "ERROR: Unsupported URL: https://cdn.example/video.mp4?Signature=abc123\n";

    expect(getYtDlpFailureDetails(stderr)).toBe(
      "WARNING: [youtube] abc: Some formats are missing\n" +
        "[download]  45.0% of 10.00MiB\n" +
        "ERROR: [generic] '# 嵌入视频封面' is not a valid URL\n" +
        "ERROR: Unsupported URL: https://cdn.example/video.mp4"
    );
  });

  it("leaves out lines with a credential, a local path or debug output", () => {
    const stderr =
      "[debug] Command-line config: ['--cookies', 'cookies.txt', '--embed-thumbnail']\n" +
      "[download] Destination: /app/uploads/videos/video.mp4\n" +
      "  File \"/usr/lib/python3/site-packages/yt_dlp/YoutubeDL.py\", line 1\n" +
      "Error opening output file:/home/alice/videos/clip.temp.mp4: Permission denied\n" +
      "ERROR: Unable to connect to proxy http://alice:s3cret@proxy.example:8080\n" +
      "ERROR: [youtube] abc: Video unavailable\n";

    expect(getYtDlpFailureDetails(stderr)).toBe(
      "ERROR: [youtube] abc: Video unavailable"
    );
  });

  it("leaves out HTTP traffic and cookie or authorization headers (--print-traffic)", () => {
    const stderr =
      "send: b'GET /watch HTTP/1.1\\r\\nHost: www.youtube.com\\r\\nCookie: SID=abc123\\r\\n\\r\\n'\n" +
      "reply: 'HTTP/1.1 403 Forbidden\\r\\n'\n" +
      "header: Set-Cookie: YSC=xyz; path=/\n" +
      "WARNING: request sent with Authorization: Bearer token123\n" +
      "ERROR: [youtube] abc: Video unavailable\n";

    expect(getYtDlpFailureDetails(stderr)).toBe(
      "ERROR: [youtube] abc: Video unavailable"
    );
    expect(
      getYtDlpFailureReason("ERROR: Unable to download: Cookie: SID=abc123\n")
    ).toBeNull();
    // The plural is ordinary wording.
    expect(
      getYtDlpFailureReason("ERROR: [youtube] abc: Sign in to confirm. Use --cookies-from-browser or --cookies for the authentication\n")
    ).toBe("Sign in to confirm. Use --cookies-from-browser or --cookies for the authentication");
  });

  it("removes terminal colours before reading the lines (--color stderr:always)", () => {
    const stderr =
      "\u001b[0;34m[debug]\u001b[0m Command-line config: ['--password', 's3cret']\n" +
      "\u001b[0;31mERROR:\u001b[0m [youtube] abc: Video unavailable\n";

    expect(getYtDlpFailureDetails(stderr)).toBe(
      "ERROR: [youtube] abc: Video unavailable"
    );
    expect(getYtDlpFailureReason(stderr)).toBe("Video unavailable");
  });

  it("keeps nothing when the proxy's credentials would be split by a parser", () => {
    expect(
      getYtDlpFailureDetails(
        "ERROR: [youtube] abc: Video unavailable\n",
        "http://alice:pa#ss@proxy.example:8080"
      )
    ).toBeNull();
    vi.stubEnv("ALL_PROXY", "http://alice:pa/ss@proxy.example:8080");
    expect(
      getYtDlpFailureDetails("ERROR: [youtube] abc: Video unavailable\n")
    ).toBeNull();
  });

  it("keeps the last 30 lines and at most 3000 characters", () => {
    const manyLines = Array.from({ length: 40 }, (_, i) => `line ${i}`).join("\n");
    expect(getYtDlpFailureDetails(manyLines)?.split("\n")).toEqual(
      Array.from({ length: 30 }, (_, i) => `line ${i + 10}`)
    );

    const details = getYtDlpFailureDetails(`ERROR: ${"x".repeat(5000)}\nlast line\n`);
    expect(details).toHaveLength(3000);
    expect(details?.startsWith("…")).toBe(true);
    expect(details?.endsWith("\nlast line")).toBe(true);
  });

  it("returns null when no line is left", () => {
    expect(getYtDlpFailureDetails("")).toBeNull();
    expect(getYtDlpFailureDetails("[debug] yt-dlp version 2026.11.23\n\n")).toBeNull();
  });
});

describe("getYtDlpErrorDetails", () => {
  const failure = () =>
    new YtDlpExecutionError("Video unavailable", {
      stderr: "ERROR: [youtube] abc: Video unavailable\n",
      code: 1,
      details: "ERROR: [youtube] abc: Video unavailable",
    });

  it("reads the details of a yt-dlp failure, also when it is wrapped", () => {
    expect(getYtDlpErrorDetails(failure())).toBe(
      "ERROR: [youtube] abc: Video unavailable"
    );
    expect(
      getYtDlpErrorDetails(
        Object.assign(new Error("Download failed"), { cause: failure() })
      )
    ).toBe("ERROR: [youtube] abc: Video unavailable");
    expect(
      getYtDlpErrorDetails(
        Object.assign(new Error("Download failed"), { originalError: failure() })
      )
    ).toBe("ERROR: [youtube] abc: Video unavailable");
  });

  it("ignores other errors and a yt-dlp failure without details", () => {
    expect(getYtDlpErrorDetails(undefined)).toBeUndefined();
    expect(getYtDlpErrorDetails("boom")).toBeUndefined();
    expect(
      getYtDlpErrorDetails(Object.assign(new Error("other"), { details: "x" }))
    ).toBeUndefined();
    expect(
      getYtDlpErrorDetails(new YtDlpExecutionError("yt-dlp process cancelled"))
    ).toBeUndefined();
  });
});
