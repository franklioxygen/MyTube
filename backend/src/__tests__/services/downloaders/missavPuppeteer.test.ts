import { afterEach, describe, expect, it, vi } from "vitest";
import {
  configureMissAvPage,
  deriveNonHeadlessUserAgent,
  getMissAvPuppeteerLaunchOptions,
  navigateMissAvPage,
  readMissAvPageMetadata,
} from "../../../services/downloaders/missav/puppeteer";

vi.mock("../../../services/downloaders/ytdlp/ytdlpHelpers", () => ({
  getProviderPluginPath: vi.fn(() => ""),
  getProviderScript: vi.fn(() => ""),
}));

describe("deriveNonHeadlessUserAgent", () => {
  it("rewrites only the headless marker, leaving platform and version alone", () => {
    // Verified against Chrome 152: headless reports HeadlessChrome/<version>
    // where headful reports Chrome/<version>, and nothing else differs.
    expect(
      deriveNonHeadlessUserAgent(
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/152.0.0.0 Safari/537.36",
      ),
    ).toBe(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36",
    );
  });

  it("leaves a headful User-Agent untouched", () => {
    const headful =
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36";

    expect(deriveNonHeadlessUserAgent(headful)).toBeNull();
  });

  it("returns null when the browser reports nothing usable", () => {
    expect(deriveNonHeadlessUserAgent(undefined)).toBeNull();
    expect(deriveNonHeadlessUserAgent("")).toBeNull();
  });
});

describe("configureMissAvPage", () => {
  it("replaces a headless User-Agent with the browser's own de-headlessed one", async () => {
    const setUserAgent = vi.fn();
    const page = {
      setExtraHTTPHeaders: vi.fn(),
      evaluateOnNewDocument: vi.fn(),
      setUserAgent,
      browser: () => ({
        userAgent: async () =>
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/152.0.0.0 Safari/537.36",
      }),
    };

    await configureMissAvPage(page);

    // Deriving it from the running browser is what keeps the platform and
    // version honest; a hardcoded string is what put a macOS UA on a Linux
    // container in the first place.
    expect(setUserAgent).toHaveBeenCalledWith(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36",
    );
  });

  it("leaves the User-Agent alone when the browser is already headful", async () => {
    const setUserAgent = vi.fn();
    const page = {
      setExtraHTTPHeaders: vi.fn(),
      evaluateOnNewDocument: vi.fn(),
      setUserAgent,
      browser: () => ({
        userAgent: async () =>
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36",
      }),
    };

    await configureMissAvPage(page);

    expect(setUserAgent).not.toHaveBeenCalled();
  });

  it("still configures the page when the browser handle is unreachable", async () => {
    const page = {
      setExtraHTTPHeaders: vi.fn(),
      evaluateOnNewDocument: vi.fn(),
      setUserAgent: vi.fn(),
      browser: () => {
        throw new Error("detached");
      },
    };

    await configureMissAvPage(page);

    // An honest-but-headless User-Agent beats failing the page load outright.
    expect(page.setExtraHTTPHeaders).toHaveBeenCalled();
    expect(page.evaluateOnNewDocument).toHaveBeenCalled();
  });
});

describe("getMissAvPuppeteerLaunchOptions", () => {
  it("does not hardcode a User-Agent at launch", () => {
    // A launch-time string cannot know the browser's real version or platform,
    // which is how a macOS UA ended up on a Linux container.
    const args = getMissAvPuppeteerLaunchOptions()?.args ?? [];

    expect(args.some((arg) => arg.startsWith("--user-agent"))).toBe(false);
  });
});

describe("navigateMissAvPage", () => {
  const gotoWith = (status: number) =>
    vi.fn().mockResolvedValue({ status: () => status });

  it("reports the response status when no challenge was involved", async () => {
    const result = await navigateMissAvPage(
      { goto: gotoWith(200), title: async () => "NHDTC-234" },
      "https://missav.ws/nhdtc-234",
    );

    expect(result).toEqual({ status: 200, clearedChallenge: false });
  });

  it("drops the status once a challenge has cleared, and says so instead", async () => {
    // A Cloudflare interstitial answers 403 and then navigates again on its own
    // once it clears, so the captured status describes the interstitial, not the
    // page in hand. Reporting it would blame a block that was already got past.
    const result = await navigateMissAvPage(
      {
        goto: gotoWith(403),
        title: async () => "Just a moment...",
        waitForFunction: vi.fn().mockResolvedValue(undefined),
      },
      "https://missav.ws/nhdtc-234",
    );

    expect(result).toEqual({ status: null, clearedChallenge: true });
  });

  it("reports no status when the navigation returned no response", async () => {
    const result = await navigateMissAvPage(
      { goto: vi.fn().mockResolvedValue(null), title: async () => "NHDTC-234" },
      "https://missav.ws/nhdtc-234",
    );

    expect(result).toEqual({ status: null, clearedChallenge: false });
  });
});

describe("readMissAvPageMetadata", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // Runs the page function here, against a document holding only these tags.
  const pageWith = (tags: Record<string, string>) => {
    vi.stubGlobal("document", {
      querySelector: (selector: string) =>
        selector in tags ? { getAttribute: () => tags[selector] } : null,
    });
    return { evaluate: async <T>(fn: () => T) => fn() };
  };

  it("reads the title and image tags", async () => {
    const page = pageWith({
      'meta[property="og:title"]': "NHDTC-234",
      'meta[property="og:image"]': "https://example.com/cover.jpg",
    });

    expect(await readMissAvPageMetadata(page)).toEqual({
      title: "NHDTC-234",
      thumbnailUrl: "https://example.com/cover.jpg",
    });
  });

  it("returns nulls when the tags are missing", async () => {
    expect(await readMissAvPageMetadata(pageWith({}))).toEqual({
      title: null,
      thumbnailUrl: null,
    });
  });

  it("returns nulls instead of throwing when the page cannot be read", async () => {
    const page = {
      evaluate: vi.fn().mockRejectedValue(new Error("Target closed")),
    };

    expect(await readMissAvPageMetadata(page)).toEqual({
      title: null,
      thumbnailUrl: null,
    });
  });
});
