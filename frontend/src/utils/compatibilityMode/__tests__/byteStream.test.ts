import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ByteStream } from "../byteStream";
import { createFakeMediaFetch } from "./fakeMediaFetch";

const bytes = Uint8Array.from({ length: 64 }, (_, index) => index);

const openStream = (options?: { ignoreRange?: boolean }) => {
  const fake = createFakeMediaFetch(bytes, options);
  return {
    fake,
    stream: new ByteStream("https://example.test/media", {
      fetchImpl: fake.fetchImpl,
    }),
  };
};

describe("ByteStream", () => {
  it("reads sequentially and reports the total size", async () => {
    const { stream } = openStream();

    expect(await stream.ensure(4)).toBe(true);
    expect(Array.from(stream.read(4))).toEqual([0, 1, 2, 3]);
    expect(stream.position).toBe(4);
    expect(stream.totalSize).toBe(64);

    expect(Array.from(await stream.require(2))).toEqual([4, 5]);
  });

  it("reports end of stream instead of over-reading", async () => {
    const { stream } = openStream();

    await stream.seek(60);
    expect(await stream.ensure(8)).toBe(false);
    await expect(stream.require(8)).rejects.toThrow(/Unexpected end of media/);
  });

  it("does not take the length of a compressed response for the file size", async () => {
    const fake = createFakeMediaFetch(bytes);
    const fetchImpl = (async (...args: Parameters<typeof fetch>) => {
      const response = await fake.fetchImpl(...args);
      response.headers.set("Content-Encoding", "gzip");
      response.headers.set("Content-Length", "20");
      return response;
    }) as typeof fetch;
    const stream = new ByteStream("https://example.test/media", { fetchImpl });

    expect(Array.from(await stream.require(64))).toEqual(Array.from(bytes));
    expect(stream.totalSize).toBeNull();
  });

  it("serves a short forward seek from the open connection", async () => {
    const { fake, stream } = openStream();

    await stream.require(1);
    await stream.seek(20);
    expect(Array.from(await stream.require(2))).toEqual([20, 21]);
    expect(fake.requestedOffsets).toEqual([0]);
  });

  it("reopens with a Range request when seeking backwards", async () => {
    const { fake, stream } = openStream();

    await stream.seek(40);
    expect(Array.from(await stream.require(2))).toEqual([40, 41]);
    await stream.seek(8);
    expect(Array.from(await stream.require(2))).toEqual([8, 9]);

    expect(fake.requestedOffsets).toEqual([40, 8]);
  });

  it("skips the prefix itself when the server ignores Range", async () => {
    const { fake, stream } = openStream({ ignoreRange: true });

    await stream.seek(40);
    expect(Array.from(await stream.require(3))).toEqual([40, 41, 42]);
    expect(fake.requestedOffsets).toEqual([0]);
  });

  it("returns copies so later reads cannot mutate earlier ones", async () => {
    const { stream } = openStream();

    const first = await stream.require(4);
    await stream.require(4);
    expect(Array.from(first)).toEqual([0, 1, 2, 3]);
  });
});

describe("ByteStream on an unreliable network", () => {
  const URL = "https://example.test/media";

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Let retries and timeouts elapse while `promise` is pending. */
  const settleWithin = async <T>(promise: Promise<T>, ms: number): Promise<T> => {
    promise.catch(() => undefined);
    await vi.advanceTimersByTimeAsync(ms);
    return promise;
  };

  it("continues from the last byte when the connection drops", async () => {
    const fake = createFakeMediaFetch(bytes, { dropAfter: 24 });
    const stream = new ByteStream(URL, { fetchImpl: fake.fetchImpl });

    const read = await settleWithin(stream.require(64), 60_000);

    expect(Array.from(read)).toEqual(Array.from(bytes));
    expect(fake.requestedOffsets).toEqual([0, 24, 48]);
  });

  it("continues when the server ends the response early", async () => {
    const fake = createFakeMediaFetch(bytes);
    let first = true;
    const fetchImpl = (async (...args: Parameters<typeof fetch>) => {
      const response = await fake.fetchImpl(...args);
      if (!first) return response;
      first = false;
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(bytes.slice(0, 10));
          controller.close();
        },
      });
      return { ok: true, status: 200, headers: response.headers, body };
    }) as typeof fetch;
    const stream = new ByteStream(URL, { fetchImpl });

    const read = await settleWithin(stream.require(20), 60_000);

    expect(Array.from(read)).toEqual(Array.from(bytes.subarray(0, 20)));
    expect(fake.requestedOffsets).toEqual([0, 10]);
  });

  it("replaces a connection that goes silent without failing", async () => {
    const fake = createFakeMediaFetch(bytes);
    const signals: AbortSignal[] = [];
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      signals.push(init!.signal!);
      const response = await fake.fetchImpl(input, init);
      if (signals.length > 1) return response;
      const body = new ReadableStream<Uint8Array>({
        start: (controller) => controller.enqueue(bytes.slice(0, 16)),
      });
      return { ok: true, status: 200, headers: response.headers, body };
    }) as typeof fetch;
    const stream = new ByteStream(URL, { fetchImpl });

    const read = await settleWithin(stream.require(32), 60_000);

    expect(Array.from(read)).toEqual(Array.from(bytes.subarray(0, 32)));
    expect(fake.requestedOffsets).toEqual([0, 16]);
    expect(signals[0].aborted).toBe(true);
  });

  it("retries a server that is briefly unavailable, but not a missing file", async () => {
    const fake = createFakeMediaFetch(bytes);
    const answerWith = (status: number, times: number) => {
      let calls = 0;
      const fetchImpl = (async (...args: Parameters<typeof fetch>) => {
        calls += 1;
        return calls <= times
          ? ({ ok: false, status, headers: new Headers(), body: null } as Response)
          : fake.fetchImpl(...args);
      }) as typeof fetch;
      return { stream: new ByteStream(URL, { fetchImpl }), calls: () => calls };
    };

    const unavailable = answerWith(503, 2);
    expect(await settleWithin(unavailable.stream.ensure(4), 60_000)).toBe(true);

    const missing = answerWith(404, 1);
    await expect(missing.stream.ensure(4)).rejects.toThrow(/status 404/);
    expect(missing.calls()).toBe(1);
  });

  it("reports a source that never worked within seconds", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const stream = new ByteStream(URL, { fetchImpl });

    await expect(settleWithin(stream.ensure(4), 5_000)).rejects.toThrow(
      "Failed to fetch"
    );
    expect(fetchImpl).toHaveBeenCalledTimes(4);
  });

  /** A source that delivers 16 bytes and is then unreachable until `restore`. */
  const openOutage = () => {
    const working = createFakeMediaFetch(bytes);
    const breaking = createFakeMediaFetch(bytes, { dropAfter: 16 });
    let online = false;
    let opened = false;
    const fetchImpl = (async (...args: Parameters<typeof fetch>) => {
      if (online) return working.fetchImpl(...args);
      if (opened) throw new TypeError("Failed to fetch");
      opened = true;
      return breaking.fetchImpl(...args);
    }) as typeof fetch;
    return {
      stream: new ByteStream(URL, { fetchImpl }),
      restore: () => {
        online = true;
      },
    };
  };

  it("waits minutes for a source that did work, then gives up", async () => {
    const recovering = openOutage();
    const read = recovering.stream.require(64);
    await vi.advanceTimersByTimeAsync(4 * 60_000);
    recovering.restore();
    expect(Array.from(await settleWithin(read, 10_000))).toEqual(
      Array.from(bytes)
    );

    const gone = openOutage();
    await expect(
      settleWithin(gone.stream.require(64), 6 * 60_000)
    ).rejects.toThrow("Failed to fetch");
  });

  it("gives up when a server without Range never gets past the old bytes", async () => {
    // Every connection restarts at byte 0 and breaks where the last one did.
    const fake = createFakeMediaFetch(bytes, { ignoreRange: true, dropAfter: 16 });
    const stream = new ByteStream(URL, { fetchImpl: fake.fetchImpl });

    await expect(
      settleWithin(stream.require(32), 6 * 60_000)
    ).rejects.toThrow("network error");
    // Backing off to one attempt per five seconds.
    expect(fake.requestedOffsets.length).toBeLessThan(80);
  });

  it("starts over after an outage that outlasted a pause", async () => {
    const { stream, restore } = openOutage();
    stream.startReadAhead(64);
    await stream.require(8);

    // Nobody is reading; the read-ahead alone runs into the outage and stops.
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    restore();

    const read = await settleWithin(stream.require(56), 10_000);
    expect(Array.from(read)).toEqual(Array.from(bytes.subarray(8)));
  });

  it("stops retrying once the player is gone", async () => {
    const controller = new AbortController();
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const stream = new ByteStream(URL, { fetchImpl, signal: controller.signal });

    const pending = stream.ensure(4);
    pending.catch(() => undefined);
    controller.abort();
    await expect(settleWithin(pending, 60_000)).rejects.toThrow();
    expect(fetchImpl.mock.calls.length).toBeLessThanOrEqual(2);
  });

  it("refuses to splice two different files together", async () => {
    const before = createFakeMediaFetch(bytes, { dropAfter: 16 });
    const after = createFakeMediaFetch(new Uint8Array(100));
    let calls = 0;
    const fetchImpl = ((...args: Parameters<typeof fetch>) => {
      calls += 1;
      return (calls === 1 ? before : after).fetchImpl(...args);
    }) as typeof fetch;
    const stream = new ByteStream(URL, { fetchImpl });

    await expect(settleWithin(stream.require(64), 60_000)).rejects.toThrow(
      /changed during playback/
    );
  });

  it("still refuses a changed file that the read-ahead met first", async () => {
    const before = createFakeMediaFetch(bytes, { dropAfter: 16 });
    const after = createFakeMediaFetch(new Uint8Array(100));
    let calls = 0;
    const fetchImpl = ((...args: Parameters<typeof fetch>) => {
      calls += 1;
      return (calls === 1 ? before : after).fetchImpl(...args);
    }) as typeof fetch;
    const stream = new ByteStream(URL, { fetchImpl });
    stream.startReadAhead(64);
    await stream.require(8);

    await vi.advanceTimersByTimeAsync(60_000);
    expect(calls).toBe(2);

    await expect(settleWithin(stream.require(32), 60_000)).rejects.toThrow(
      /changed during playback/
    );
  });

  it("refuses a changed file from a server that ignores Range", async () => {
    const before = createFakeMediaFetch(bytes, { dropAfter: 16 });
    const after = createFakeMediaFetch(new Uint8Array(100), { ignoreRange: true });
    let calls = 0;
    const fetchImpl = ((...args: Parameters<typeof fetch>) => {
      calls += 1;
      return (calls === 1 ? before : after).fetchImpl(...args);
    }) as typeof fetch;
    const stream = new ByteStream(URL, { fetchImpl });

    await expect(settleWithin(stream.require(64), 60_000)).rejects.toThrow(
      /changed during playback/
    );
  });

  it("never waits for the network to seek", async () => {
    const { stream, restore } = openOutage();
    stream.startReadAhead(64, 32);
    await stream.ensure(16);
    await vi.advanceTimersByTimeAsync(5_000);

    // Just past the downloaded bytes, which the open connection would reach.
    await settleWithin(stream.seek(32), 0);
    expect(stream.position).toBe(32);
    // Going back to what is there still works during the outage.
    await stream.seek(4);
    expect(Array.from(await stream.require(4))).toEqual([4, 5, 6, 7]);

    await stream.seek(32);
    restore();
    const read = await settleWithin(stream.require(8), 10_000);
    expect(Array.from(read)).toEqual(Array.from(bytes.subarray(32, 40)));
  });

  it("stays interrupted for a read that only starts waiting later", async () => {
    const { stream } = openOutage();
    await stream.ensure(16);

    stream.interrupt();
    // Downloaded bytes are still served; the wait after them is refused.
    expect(Array.from(await stream.require(4))).toEqual([0, 1, 2, 3]);
    await expect(
      settleWithin(stream.require(32), 1_000)
    ).rejects.toThrow(/interrupted/);

    stream.resume();
    expect(Array.from(await stream.require(4))).toEqual([4, 5, 6, 7]);
  });

  it("lets a waiting read be interrupted, keeping what was downloaded", async () => {
    const { stream, restore } = openOutage();
    const waiting = stream.require(64);
    waiting.catch(() => undefined);
    await vi.advanceTimersByTimeAsync(60_000);

    stream.interrupt();
    await expect(waiting).rejects.toThrow(/interrupted/);

    stream.resume();
    await stream.seek(4);
    expect(Array.from(await stream.require(8))).toEqual(
      Array.from(bytes.subarray(4, 12))
    );
    restore();
    const rest = await settleWithin(stream.require(52), 10_000);
    expect(Array.from(rest)).toEqual(Array.from(bytes.subarray(12)));
  });
});

describe("ByteStream read-ahead", () => {
  const turn = () => new Promise((resolve) => setTimeout(resolve, 0));

  it("keeps downloading up to its limit while nobody reads", async () => {
    const { stream } = openStream();
    stream.startReadAhead(32);
    await stream.require(1);
    expect(stream.hasReached(33)).toBe(false);

    await turn();
    expect(stream.available).toBeGreaterThanOrEqual(32);
    expect(stream.available).toBeLessThan(63);
    // Full: waiting would not bring the rest any closer.
    expect(stream.hasReached(64)).toBe(true);
  });

  it("drops a read for the old position when jumping away", async () => {
    const file = Uint8Array.from({ length: 2 * 1024 * 1024 }, (_, i) => i % 251);
    const fake = createFakeMediaFetch(file, { chunkSize: 64 * 1024 });
    const connections: AbortSignal[] = [];
    let deliverLate: () => void = () => undefined;
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      connections.push(init!.signal!);
      const response = await fake.fetchImpl(input, init);
      if (connections.length > 1) return response;
      // The first connection delivers a little and then holds the next read.
      let held = false;
      const reader = {
        read: () => {
          if (!held) {
            held = true;
            return Promise.resolve({ done: false, value: file.slice(0, 1024) });
          }
          return new Promise((resolve) => {
            deliverLate = () =>
              resolve({ done: false, value: new Uint8Array(4096).fill(255) });
          });
        },
        cancel: async () => undefined,
      };
      return {
        ok: true,
        status: 200,
        headers: response.headers,
        body: { getReader: () => reader },
      } as unknown as Response;
    }) as typeof fetch;
    const stream = new ByteStream("https://example.test/media", { fetchImpl });
    stream.startReadAhead(256 * 1024);
    await stream.require(16);
    await turn();

    const target = 1536 * 1024;
    await stream.seek(target);
    expect(connections[0].aborted).toBe(true);
    const read = stream.require(8192);
    deliverLate();

    expect(Array.from(await read)).toEqual(
      Array.from(file.subarray(target, target + 8192))
    );
    expect(fake.requestedOffsets).toEqual([0, target]);
  });
});
