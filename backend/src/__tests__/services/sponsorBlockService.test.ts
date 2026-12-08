import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as storageService from "../../services/storageService";
import {
  fetchSponsorSegments,
  SponsorBlockUnavailableError,
  type SponsorSegment,
} from "../../services/sponsorBlock/client";
import {
  getSponsorBlockSegments,
  resetSponsorBlockCacheForTests,
  sponsorBlockIdentity,
} from "../../services/sponsorBlock/service";
import { fetchBilibiliPartCid } from "../../services/danmaku/bilibili";

vi.mock("../../services/storageService", () => ({ getSettings: vi.fn() }));
vi.mock("../../services/sponsorBlock/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/sponsorBlock/client")>()),
  fetchSponsorSegments: vi.fn(),
}));
vi.mock("../../services/danmaku/bilibili", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/danmaku/bilibili")>()),
  fetchBilibiliPartCid: vi.fn(),
}));

const HOUR = 60 * 60 * 1000;
const BVID = "BV1D4411t7Ci";
const youtube = (id = "dQw4w9WgXcQ") => ({ source: "youtube", sourceVideoId: id });
const bilibili = (part?: number, id = BVID) => ({
  source: "bilibili",
  sourceVideoId: id,
  sourceUrl: `https://www.bilibili.com/video/${id}${part ? `?p=${part}` : ""}`,
});
const sponsor: SponsorSegment = {
  uuid: "u1", category: "sponsor", actionType: "skip", start: 10, end: 20, videoDuration: 100,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-25T00:00:00Z"));
  resetSponsorBlockCacheForTests();
  vi.mocked(storageService.getSettings).mockReturnValue({ sponsorBlockEnabled: true });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("sponsorBlockIdentity", () => {
  it("uses the stored id of a YouTube video", () => {
    expect(sponsorBlockIdentity(youtube())).toEqual({ provider: "youtube", id: "dQw4w9WgXcQ" });
    expect(sponsorBlockIdentity({ source: "youtube", sourceVideoId: null })).toBeNull();
    expect(sponsorBlockIdentity({ source: "youtube", sourceVideoId: "../../etc/pass" })).toBeNull();
  });

  it("uses the BV id of a Bilibili video, and nothing else", () => {
    expect(sponsorBlockIdentity(bilibili())).toEqual({ provider: "bilibili", id: BVID });
    expect(sponsorBlockIdentity({ source: "bilibili", sourceVideoId: "dQw4w9WgXcQ" })).toBeNull();
    expect(sponsorBlockIdentity({ source: "bilibili", sourceVideoId: "av170001" })).toBeNull();
    // Without a readable source URL, the part the file came from is unknown.
    for (const sourceUrl of [undefined, "", "not a url", `https://b23.tv/${BVID}`]) {
      expect(sponsorBlockIdentity({ source: "bilibili", sourceVideoId: BVID, sourceUrl })).toBeNull();
    }
    expect(sponsorBlockIdentity({ source: "youtube", sourceVideoId: BVID.slice(1) })).toEqual({
      provider: "youtube", id: BVID.slice(1),
    });
    expect(sponsorBlockIdentity({ source: "twitch", sourceVideoId: BVID })).toBeNull();
  });
});

describe("getSponsorBlockSegments", () => {
  it("does not reach upstream while the feature is off or the video is not YouTube", async () => {
    vi.mocked(storageService.getSettings).mockReturnValue({ sponsorBlockEnabled: false });
    expect(await getSponsorBlockSegments(youtube())).toEqual({ status: "disabled", segments: [] });
    vi.mocked(storageService.getSettings).mockReturnValue({ sponsorBlockEnabled: true });
    expect(await getSponsorBlockSegments({ source: "twitch", sourceVideoId: "123" })).toEqual({ status: "unsupported", segments: [] });
    expect(fetchSponsorSegments).not.toHaveBeenCalled();
  });

  it("serves a fresh answer from memory", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([sponsor]);
    expect(await getSponsorBlockSegments(youtube())).toEqual({ status: "ready", segments: [sponsor] });
    vi.setSystemTime(Date.now() + 23 * HOUR);
    expect(await getSponsorBlockSegments(youtube())).toEqual({ status: "ready", segments: [sponsor] });
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(1);
  });

  it("rechecks an empty answer after an hour and a non-empty one after a day", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValueOnce([]).mockResolvedValueOnce([sponsor]);
    expect((await getSponsorBlockSegments(youtube())).status).toBe("none");
    vi.setSystemTime(Date.now() + HOUR + 1);
    expect((await getSponsorBlockSegments(youtube())).status).toBe("ready");
    vi.setSystemTime(Date.now() + 2 * HOUR);
    await getSponsorBlockSegments(youtube());
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(2);
  });

  it("keeps an expired answer when the refresh fails, and backs off", async () => {
    vi.mocked(fetchSponsorSegments)
      .mockResolvedValueOnce([sponsor])
      .mockRejectedValueOnce(new SponsorBlockUnavailableError("upstream"));
    await getSponsorBlockSegments(youtube());
    vi.setSystemTime(Date.now() + 25 * HOUR);
    expect(await getSponsorBlockSegments(youtube())).toEqual({ status: "ready", segments: [sponsor] });
    // Backing off: another video is not looked up for a minute.
    expect((await getSponsorBlockSegments(youtube("aaaaaaaaaaa"))).status).toBe("unavailable");
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(2);
    vi.setSystemTime(Date.now() + 61 * 1000);
    vi.mocked(fetchSponsorSegments).mockResolvedValueOnce([]);
    expect((await getSponsorBlockSegments(youtube("aaaaaaaaaaa"))).status).toBe("none");
  });

  it("backs off for five minutes after a 429", async () => {
    vi.mocked(fetchSponsorSegments).mockRejectedValueOnce(new SponsorBlockUnavailableError("rateLimited"));
    expect((await getSponsorBlockSegments(youtube())).status).toBe("unavailable");
    vi.setSystemTime(Date.now() + 4 * 60 * 1000);
    expect((await getSponsorBlockSegments(youtube())).status).toBe("unavailable");
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(1);
  });

  it("keeps a 429's longer backoff when another lookup then fails with a 503", async () => {
    let failSecond!: (error: Error) => void;
    vi.mocked(fetchSponsorSegments)
      .mockRejectedValueOnce(new SponsorBlockUnavailableError("rateLimited"))
      .mockReturnValueOnce(new Promise((_, reject) => { failSecond = reject; }));
    const first = getSponsorBlockSegments(youtube("aaaaaaaaaa1"));
    const second = getSponsorBlockSegments(youtube("aaaaaaaaaa2"));
    await first;
    failSecond(new SponsorBlockUnavailableError("upstream"));
    await second;
    vi.setSystemTime(Date.now() + 2 * 60 * 1000);
    expect((await getSponsorBlockSegments(youtube("aaaaaaaaaa3"))).status).toBe("unavailable");
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(2);
  });

  it("does not back off when a broken proxy meant nothing was sent", async () => {
    vi.mocked(fetchSponsorSegments)
      .mockRejectedValueOnce(new SponsorBlockUnavailableError("proxy"))
      .mockResolvedValueOnce([]);
    expect((await getSponsorBlockSegments(youtube())).status).toBe("unavailable");
    expect((await getSponsorBlockSegments(youtube())).status).toBe("none");
  });

  it("shares one upstream request between concurrent readers of a video", async () => {
    let resolve!: (segments: SponsorSegment[]) => void;
    vi.mocked(fetchSponsorSegments).mockReturnValue(new Promise((done) => { resolve = done; }));
    const first = getSponsorBlockSegments(youtube());
    const second = getSponsorBlockSegments(youtube());
    resolve([sponsor]);
    expect(await first).toEqual(await second);
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(1);
  });

  it("caps how many different videos are looked up at once", async () => {
    vi.mocked(fetchSponsorSegments).mockReturnValue(new Promise(() => undefined));
    const ids = ["aaaaaaaaaa1", "aaaaaaaaaa2", "aaaaaaaaaa3", "aaaaaaaaaa4"];
    ids.forEach((id) => void getSponsorBlockSegments(youtube(id)));
    expect((await getSponsorBlockSegments(youtube("aaaaaaaaaa5"))).status).toBe("unavailable");
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(4);
  });

  it("forgets the least recently used video past the cache limit", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([]);
    const id = (n: number) => `v${String(n).padStart(10, "0")}`;
    for (let n = 0; n <= 500; n += 1) {
      await getSponsorBlockSegments(youtube(id(n)));
      // Reading video 0 again keeps it the most recently used.
      if (n === 250) await getSponsorBlockSegments(youtube(id(0)));
    }
    vi.mocked(fetchSponsorSegments).mockClear();
    await getSponsorBlockSegments(youtube(id(0)));
    expect(fetchSponsorSegments).not.toHaveBeenCalled();
    await getSponsorBlockSegments(youtube(id(1)));
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(1);
  });
});

describe("getSponsorBlockSegments for Bilibili", () => {
  const SERVER = "https://bsb.example.org";
  const part1 = { ...sponsor, uuid: "p1", cid: "111", videoDuration: 300 };
  const part2 = { ...sponsor, uuid: "p2", cid: "222", videoDuration: 600 };
  const plain = ({ cid: _cid, ...segment }: SponsorSegment) => segment;

  beforeEach(() => {
    vi.mocked(storageService.getSettings).mockReturnValue({
      bilibiliSponsorBlockEnabled: true,
      bilibiliSponsorBlockServerUrl: SERVER,
    });
  });

  it("has its own switch, apart from YouTube's", async () => {
    expect(await getSponsorBlockSegments(youtube())).toEqual({ status: "disabled", segments: [] });
    vi.mocked(storageService.getSettings).mockReturnValue({
      sponsorBlockEnabled: true,
      bilibiliSponsorBlockServerUrl: SERVER,
    });
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "disabled", segments: [] });
    expect(fetchSponsorSegments).not.toHaveBeenCalled();
  });

  it("asks no one until the admin names a server", async () => {
    vi.mocked(storageService.getSettings).mockReturnValue({ bilibiliSponsorBlockEnabled: true });
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "disabled", segments: [] });
    vi.mocked(storageService.getSettings).mockReturnValue({
      bilibiliSponsorBlockEnabled: true,
      bilibiliSponsorBlockServerUrl: "  ",
    });
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "disabled", segments: [] });
    expect(fetchSponsorSegments).not.toHaveBeenCalled();
  });

  it("does not serve one server's answer after the admin picks another", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValueOnce([]).mockResolvedValueOnce([part1]);
    vi.mocked(fetchBilibiliPartCid).mockResolvedValue("111");
    expect((await getSponsorBlockSegments(bilibili())).status).toBe("none");
    vi.mocked(storageService.getSettings).mockReturnValue({
      bilibiliSponsorBlockEnabled: true,
      bilibiliSponsorBlockServerUrl: "https://mirror.example.org/",
    });
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "ready", segments: [plain(part1)] });
    expect(fetchSponsorSegments).toHaveBeenLastCalledWith(
      { provider: "bilibili", id: BVID },
      "https://mirror.example.org"
    );
  });

  it("looks a BV id up on the named server and leaves the CID out of the answer", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part1]);
    vi.mocked(fetchBilibiliPartCid).mockResolvedValue("111");
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "ready", segments: [plain(part1)] });
    expect(fetchSponsorSegments).toHaveBeenCalledWith({ provider: "bilibili", id: BVID }, SERVER);
  });

  it("asks Bilibili nothing for a video without segments", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([]);
    expect(await getSponsorBlockSegments(bilibili(2))).toEqual({ status: "none", segments: [] });
    expect(fetchBilibiliPartCid).not.toHaveBeenCalled();
  });

  it("does not hand part 1 the segments of the only other part that has some", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part2]);
    vi.mocked(fetchBilibiliPartCid).mockResolvedValue("111");
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "none", segments: [] });
  });

  it("keeps only this part's segments when they span several parts", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part1, part2]);
    vi.mocked(fetchBilibiliPartCid).mockImplementation(async ({ part }) => (part === 2 ? "222" : "111"));
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "ready", segments: [plain(part1)] });
    expect(await getSponsorBlockSegments(bilibili(2))).toEqual({ status: "ready", segments: [plain(part2)] });
    expect(vi.mocked(fetchBilibiliPartCid).mock.calls.map(([identity]) => identity)).toEqual([
      { id: BVID, part: 1 },
      { id: BVID, part: 2 },
    ]);
    // Both parts share one BilibiliSponsorBlock lookup, and each CID is asked for once.
    await getSponsorBlockSegments(bilibili(2));
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(1);
    expect(fetchBilibiliPartCid).toHaveBeenCalledTimes(2);
  });

  it("shares one part lookup between concurrent readers", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part1]);
    vi.mocked(fetchBilibiliPartCid).mockResolvedValue("111");
    const results = await Promise.all([getSponsorBlockSegments(bilibili()), getSponsorBlockSegments(bilibili())]);
    expect(results.map((result) => result.status)).toEqual(["ready", "ready"]);
    expect(fetchBilibiliPartCid).toHaveBeenCalledTimes(1);
  });

  it("checks the part of a later-part file even when one part has segments", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part1]);
    vi.mocked(fetchBilibiliPartCid).mockResolvedValue("222");
    expect(await getSponsorBlockSegments(bilibili(2))).toEqual({ status: "none", segments: [] });
  });

  it("rechecks a part without segments after an hour, even when another part has some", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValueOnce([part2]).mockResolvedValueOnce([part1, part2]);
    vi.mocked(fetchBilibiliPartCid).mockImplementation(async ({ part }) => (part === 2 ? "222" : "111"));
    expect((await getSponsorBlockSegments(bilibili())).status).toBe("none");
    vi.setSystemTime(Date.now() + HOUR + 1);
    expect((await getSponsorBlockSegments(bilibili(2))).status).toBe("ready");
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(1);
    expect(await getSponsorBlockSegments(bilibili())).toEqual({ status: "ready", segments: [plain(part1)] });
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(2);
  });

  it("pauses only the part Bilibili does not list", async () => {
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part1]);
    vi.mocked(fetchBilibiliPartCid).mockImplementation(async ({ part }) => {
      if (part === 9) throw new Error("danmakuMissingCid");
      return "111";
    });
    expect((await getSponsorBlockSegments(bilibili(9))).status).toBe("unavailable");
    expect(await getSponsorBlockSegments(bilibili(1, "BV1xx411c7mD"))).toEqual({
      status: "ready",
      segments: [plain(part1)],
    });
    await getSponsorBlockSegments(bilibili(9));
    expect(fetchBilibiliPartCid).toHaveBeenCalledTimes(2);
    vi.setSystemTime(Date.now() + 61 * 1000);
    await getSponsorBlockSegments(bilibili(9));
    expect(fetchBilibiliPartCid).toHaveBeenCalledTimes(3);
  });

  it("passes nothing on while Bilibili cannot name the part, and backs off", async () => {
    // Parts of the same length: the player's duration check could not tell them apart.
    vi.mocked(fetchSponsorSegments).mockResolvedValue([part1, { ...part2, videoDuration: 300 }]);
    vi.mocked(fetchBilibiliPartCid).mockRejectedValue(new Error("danmakuFetchFailed"));
    expect(await getSponsorBlockSegments(bilibili(2))).toEqual({ status: "unavailable", segments: [] });
    await getSponsorBlockSegments(bilibili(2));
    expect(fetchBilibiliPartCid).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 61 * 1000);
    vi.mocked(fetchBilibiliPartCid).mockResolvedValue("222");
    expect((await getSponsorBlockSegments(bilibili(2))).segments).toEqual([plain({ ...part2, videoDuration: 300 })]);
  });

  it("backs off each database on its own", async () => {
    vi.mocked(storageService.getSettings).mockReturnValue({
      sponsorBlockEnabled: true,
      bilibiliSponsorBlockEnabled: true,
      bilibiliSponsorBlockServerUrl: SERVER,
    });
    vi.mocked(fetchSponsorSegments)
      .mockRejectedValueOnce(new SponsorBlockUnavailableError("rateLimited"))
      .mockResolvedValueOnce([]);
    expect((await getSponsorBlockSegments(youtube())).status).toBe("unavailable");
    expect((await getSponsorBlockSegments(bilibili())).status).toBe("none");
    expect((await getSponsorBlockSegments(youtube("aaaaaaaaaaa"))).status).toBe("unavailable");
    expect(fetchSponsorSegments).toHaveBeenCalledTimes(2);
  });
});
