import { createHash } from "node:crypto";
import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveProxiedAxiosConfigForUrl } from "../../services/downloaders/bilibili/bilibiliConfig";
import {
  fetchSponsorSegments,
  normalizeSponsorSegments,
  sponsorBlockHashPrefix,
  SponsorBlockUnavailableError,
  YOUTUBE_SPONSORBLOCK_SERVER,
} from "../../services/sponsorBlock/client";

vi.mock("axios", () => ({ default: { get: vi.fn(), isAxiosError: vi.fn() } }));
vi.mock("../../services/downloaders/bilibili/bilibiliConfig", () => ({
  resolveProxiedAxiosConfigForUrl: vi.fn(),
}));

const ID = "dQw4w9WgXcQ";
const segment = (overrides: Record<string, unknown> = {}) => ({
  segment: [10, 20],
  UUID: "uuid-1",
  category: "sponsor",
  actionType: "skip",
  videoDuration: 212.1,
  locked: 1,
  votes: 3,
  description: "",
  ...overrides,
});

const lookUpYoutube = () => fetchSponsorSegments({ provider: "youtube", id: ID }, YOUTUBE_SPONSORBLOCK_SERVER);

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(resolveProxiedAxiosConfigForUrl).mockReturnValue({ proxy: false });
});

describe("sponsorBlockHashPrefix", () => {
  it("is the first four hex digits of the sha256 of the raw video id", () => {
    const expected = createHash("sha256").update(ID).digest("hex").slice(0, 4);
    expect(sponsorBlockHashPrefix(ID)).toBe(expected);
    expect(expected).toMatch(/^[0-9a-f]{4}$/);
  });
});

describe("fetchSponsorSegments", () => {
  it("asks only for the hash prefix and picks this video out of the matches", async () => {
    vi.mocked(axios.get).mockResolvedValue({
      status: 200,
      data: [
        { videoID: "otherVideo1", segments: [segment({ UUID: "other" })] },
        { videoID: ID, segments: [segment()] },
      ],
    });

    const segments = await lookUpYoutube();

    expect(segments).toEqual([
      { uuid: "uuid-1", category: "sponsor", actionType: "skip", start: 10, end: 20, videoDuration: 212.1 },
    ]);
    const [url, config] = vi.mocked(axios.get).mock.calls[0];
    expect(url).toBe(`https://sponsor.ajay.app/api/skipSegments/${sponsorBlockHashPrefix(ID)}`);
    expect(url).not.toContain(ID);
    expect(config).toMatchObject({ proxy: false, maxRedirects: 0, timeout: 8000, maxContentLength: 2 * 1024 * 1024 });
    expect(JSON.parse((config as any).params.categories)).toContain("music_offtopic");
    expect(Object.keys((config as any).headers)).toEqual(["Accept", "User-Agent"]);
    expect(resolveProxiedAxiosConfigForUrl).toHaveBeenCalledWith(`https://www.youtube.com/watch?v=${ID}`);
  });

  it("treats a 404 and a prefix without this video as no segments", async () => {
    vi.mocked(axios.get).mockResolvedValueOnce({ status: 404, data: [] });
    expect(await lookUpYoutube()).toEqual([]);
    vi.mocked(axios.get).mockResolvedValueOnce({ status: 200, data: [{ videoID: "otherVideo1", segments: [segment()] }] });
    expect(await lookUpYoutube()).toEqual([]);
  });

  it("does not take a dead server's 404 page for no segments", async () => {
    vi.mocked(axios.get).mockResolvedValueOnce({ status: 404, data: "<html><center>nginx</center></html>" });
    await expect(lookUpYoutube()).rejects.toMatchObject({ kind: "upstream" });
  });

  it("sends nothing when the configured proxy is unusable", async () => {
    vi.mocked(resolveProxiedAxiosConfigForUrl).mockReturnValue(null);
    await expect(lookUpYoutube()).rejects.toMatchObject({ kind: "proxy" });
    expect(axios.get).not.toHaveBeenCalled();
  });

  it("reports 429 apart from other failures", async () => {
    vi.mocked(axios.isAxiosError).mockReturnValue(true);
    vi.mocked(axios.get).mockRejectedValueOnce({ response: { status: 429 } });
    await expect(lookUpYoutube()).rejects.toMatchObject({ kind: "rateLimited" });
    vi.mocked(axios.get).mockRejectedValueOnce({ response: { status: 503 } });
    await expect(lookUpYoutube()).rejects.toMatchObject({ kind: "upstream" });
  });

  it("rejects a body that is not a list", async () => {
    vi.mocked(axios.get).mockResolvedValue({ status: 200, data: "<html>maintenance</html>" });
    await expect(lookUpYoutube()).rejects.toBeInstanceOf(SponsorBlockUnavailableError);
  });
});

describe("fetchSponsorSegments for Bilibili", () => {
  const BVID = "BV1D4411t7Ci";

  it("asks the given server by the hash prefix of the BV id, without YouTube-only categories", async () => {
    vi.mocked(axios.get).mockResolvedValue({
      status: 200,
      data: [
        { videoID: "BV1ua7pzrEQB", segments: [segment({ UUID: "other", cid: "1" })] },
        { videoID: BVID, segments: [segment({ cid: "89475708" })] },
      ],
    });

    const segments = await fetchSponsorSegments({ provider: "bilibili", id: BVID }, "https://bsb.example.org/mirror");

    expect(segments).toEqual([
      { uuid: "uuid-1", category: "sponsor", actionType: "skip", start: 10, end: 20, videoDuration: 212.1, cid: "89475708" },
    ]);
    const [url, config] = vi.mocked(axios.get).mock.calls[0];
    // The prefix upstream itself documents for this video.
    expect(url).toBe("https://bsb.example.org/mirror/api/skipSegments/abcd");
    const categories = JSON.parse((config as any).params.categories);
    expect(categories).toContain("sponsor");
    // Its servers reject the whole request for a category they do not have.
    expect(categories).not.toContain("hook");
    // Its API asks every client to name itself and its version.
    expect((config as any).headers).toMatchObject({
      Origin: "https://github.com/franklioxygen/MyTube",
      "X-Ext-Version": expect.any(String),
    });
    expect(resolveProxiedAxiosConfigForUrl).toHaveBeenCalledWith(`https://www.bilibili.com/video/${BVID}`);
  });
});

describe("normalizeSponsorSegments", () => {
  it("drops malformed and unknown segments and keeps the rest in time order", () => {
    const result = normalizeSponsorSegments([
      segment({ UUID: "late", segment: [50, 60] }),
      segment({ UUID: "early", segment: [1, 2], videoDuration: "212" }),
      segment({ UUID: "nan", segment: [Number.NaN, 2] }),
      segment({ UUID: "backwards", segment: [9, 3] }),
      segment({ UUID: "negative", segment: [-1, 3] }),
      segment({ UUID: "chapter", category: "chapter", actionType: "chapter" }),
      segment({ UUID: "unknown-action", actionType: "explode" }),
      segment({ UUID: "x".repeat(129) }),
      segment({ UUID: "" }),
      "not a segment",
      null,
    ]);
    expect(result.map((item) => item.uuid)).toEqual(["early", "late"]);
    expect(result[0].videoDuration).toBe(0);
  });

  it("keeps point and full-video labels for later phases", () => {
    const result = normalizeSponsorSegments([
      segment({ UUID: "poi", category: "poi_highlight", actionType: "poi", segment: [9.7, 9.7] }),
      segment({ UUID: "full", category: "exclusive_access", actionType: "full", segment: [0, 0] }),
    ]);
    expect(result.map((item) => item.actionType)).toEqual(["full", "poi"]);
  });

  it("keeps a valid CID for Bilibili segments only", () => {
    const raw = [
      segment({ UUID: "string", cid: "42542826778" }),
      segment({ UUID: "number", cid: 89475708, segment: [30, 40] }),
      segment({ UUID: "bad", cid: "1; drop", segment: [50, 60] }),
    ];
    expect(normalizeSponsorSegments(raw, "bilibili").map((item) => item.cid)).toEqual([
      "42542826778", "89475708", undefined,
    ]);
    expect(normalizeSponsorSegments(raw).some((item) => "cid" in item)).toBe(false);
    expect(normalizeSponsorSegments([segment({ category: "hook" })], "bilibili")).toEqual([]);
  });

  it("caps the number of segments", () => {
    const many = Array.from({ length: 250 }, (_, index) => segment({ UUID: `u${index}`, segment: [index, index + 1] }));
    expect(normalizeSponsorSegments(many)).toHaveLength(200);
  });

  it("caps each Bilibili part on its own", () => {
    const busyPart = Array.from({ length: 250 }, (_, index) =>
      segment({ UUID: `u${index}`, cid: "111", segment: [index, index + 1] })
    );
    const result = normalizeSponsorSegments([...busyPart, segment({ UUID: "late", cid: "222", segment: [900, 910] })], "bilibili");
    expect(result.filter((item) => item.cid === "111")).toHaveLength(200);
    expect(result.filter((item) => item.cid === "222").map((item) => item.uuid)).toEqual(["late"]);
  });

  it("bounds a Bilibili answer in total, however many parts it names", () => {
    const manyParts = Array.from({ length: 1500 }, (_, index) =>
      segment({ UUID: `u${index}`, cid: String(index + 1), segment: [index, index + 1] })
    );
    expect(normalizeSponsorSegments(manyParts, "bilibili")).toHaveLength(1000);
  });
});
