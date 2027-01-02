/**
 * Sequential byte reader over an HTTP media URL, with seek support.
 *
 * Compatibility mode has to do the job the browser normally does inside
 * `<video>`: pull the container bytes itself. This reader keeps a small sliding
 * window of a streamed `fetch` response so a demuxer can walk the file
 * forwards cheaply, and re-issues a ranged request when it needs to jump
 * (an MP4 `moov` box sitting after `mdat` is the motivating case).
 *
 * The browser also rides out a bad network for `<video>`, so this does too: it
 * downloads ahead of the demuxer, and a connection that drops or goes silent
 * is replaced by one that continues from the last byte received.
 */

const INITIAL_CAPACITY = 1 << 16; // 64 KiB
const TRIM_THRESHOLD = 1 << 20; // reclaim consumed bytes past 1 MiB
/** Jumping further ahead than this reopens the connection instead of draining. */
const MAX_FORWARD_DRAIN = 512 * 1024;

/** A connection that delivers nothing for this long is replaced. */
const STALL_TIMEOUT_MS = 20_000;
const RETRY_BASE_DELAY_MS = 500;
const RETRY_MAX_DELAY_MS = 5_000;
/** Retries before the first byte ever arrives: a source that never worked should say so soon. */
const MAX_OPENING_RETRIES = 3;
/** How long a reader waits for a source that did work to come back. */
const RETRY_GIVE_UP_MS = 5 * 60_000;

/** An answer that asking again will not change, such as a deleted file. */
class MediaRequestError extends Error {}

const INTERRUPTED = "Media read was interrupted";

const isTransientStatus = (status: number): boolean =>
  status >= 500 || status === 408 || status === 425 || status === 429;

export interface ByteStreamOptions {
  signal?: AbortSignal;
  credentials?: RequestCredentials;
  fetchImpl?: typeof fetch;
}

const nextCapacity = (needed: number): number => {
  let capacity = INITIAL_CAPACITY;
  while (capacity < needed) {
    capacity *= 2;
  }
  return capacity;
};

export class ByteStream {
  /** Total file size once the server has told us, otherwise null. */
  totalSize: number | null = null;

  private readonly url: string;
  private readonly signal?: AbortSignal;
  private readonly credentials: RequestCredentials;
  private readonly fetchImpl: typeof fetch;

  private data = new Uint8Array(INITIAL_CAPACITY);
  private dataStart = 0;
  private dataEnd = 0;
  /** Absolute file offset of `data[dataStart]`. */
  private windowStart = 0;
  /** Absolute file offset of the read position. */
  private cursor = 0;

  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private connection: AbortController | null = null;
  private pendingSkip = 0;
  private eof = false;
  /** Whether this source has ever delivered a byte. */
  private delivered = false;

  /** The one network read in flight, shared by the demuxer and the read-ahead. */
  private pullTask: Promise<boolean> | null = null;
  /** Bumped by every jump and by close, so a read for the old position is dropped. */
  private epoch = 0;
  /** When the demuxer last asked for bytes. */
  private askedAt = 0;

  private readAheadBytes = 0;
  /** How far the demuxer jumps back and forth around its furthest read. */
  private reach = 0;
  /** The epoch the read-ahead is running for, or null while it is idle. */
  private fillingEpoch: number | null = null;
  private interrupted = false;
  private rejectWait: ((error: Error) => void) | null = null;

  constructor(url: string, options: ByteStreamOptions = {}) {
    this.url = url;
    this.signal = options.signal;
    this.credentials = options.credentials ?? "same-origin";
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.signal?.addEventListener("abort", () => this.connection?.abort());
  }

  get position(): number {
    return this.cursor;
  }

  /** Bytes already buffered ahead of the cursor; negative after a seek past them. */
  get available(): number {
    return this.windowEnd - this.cursor;
  }

  /**
   * Open an independent cursor over the same resource and request options.
   * MP4 uses one cursor per selected track so a physically non-interleaved file
   * can feed audio and video without repeatedly reopening the same connection.
   */
  fork(): ByteStream {
    return new ByteStream(this.url, {
      signal: this.signal,
      credentials: this.credentials,
      fetchImpl: this.fetchImpl,
    });
  }

  /**
   * From here on, keep `bytes` downloaded ahead of the cursor. `reach` is for a
   * demuxer that moves between tracks: jumps up to that far back or forward
   * stay on the open connection.
   */
  startReadAhead(bytes: number, reach = 0): void {
    this.readAheadBytes = bytes;
    this.reach = reach;
  }

  /**
   * Whether the bytes up to `offset` have arrived, or will not arrive any
   * sooner by waiting: the read-ahead is full, finished, failed or not running.
   */
  hasReached(offset: number): boolean {
    return offset <= this.windowEnd || this.fillingEpoch !== this.epoch;
  }

  private get windowEnd(): number {
    return this.windowStart + (this.dataEnd - this.dataStart);
  }

  private get cursorIndex(): number {
    return this.dataStart + (this.cursor - this.windowStart);
  }

  /**
   * Buffer at least `count` bytes ahead of the cursor.
   * Returns false when the stream ended first.
   */
  async ensure(count: number): Promise<boolean> {
    void this.readAhead();
    this.askedAt = Date.now();
    while (this.available < count) {
      if (this.interrupted) throw new Error(INTERRUPTED);
      const interruption = new Promise<never>((_, reject) => {
        this.rejectWait = reject;
      });
      if (!(await Promise.race([this.pull(), interruption]))) {
        return false;
      }
    }
    return true;
  }

  /**
   * Fail every read that has to wait for the network, which can take minutes,
   * until `resume`. That includes a read still working through downloaded bytes
   * now. The connection stays for the seek that follows to reuse or replace.
   */
  interrupt(): void {
    this.interrupted = true;
    this.rejectWait?.(new Error(INTERRUPTED));
  }

  resume(): void {
    this.interrupted = false;
  }

  /**
   * A view of the next `count` buffered bytes without advancing.
   * The view aliases the internal buffer — copy it before the next read.
   */
  peek(count: number): Uint8Array {
    const start = this.cursorIndex;
    return this.data.subarray(start, start + count);
  }

  /** Read `count` buffered bytes as a copy and advance the cursor. */
  read(count: number): Uint8Array {
    const bytes = this.peek(count).slice();
    this.cursor += bytes.length;
    this.trim();
    return bytes;
  }

  /** Ensure + read, throwing when the stream ends early. */
  async require(count: number): Promise<Uint8Array> {
    if (!(await this.ensure(count))) {
      throw new Error(
        `Unexpected end of media at byte ${this.cursor} (needed ${count})`
      );
    }
    return this.read(count);
  }

  /** Move the read position, reusing the open connection where sensible. */
  async seek(offset: number): Promise<void> {
    if (offset >= this.windowStart && offset <= this.windowEnd) {
      this.cursor = offset;
      this.trim();
      return;
    }

    const drainLimit = Math.max(this.reach, this.reader ? MAX_FORWARD_DRAIN : 0);
    if (
      offset > this.windowEnd &&
      offset - this.windowEnd <= drainLimit
    ) {
      // The next read waits for it, so that a seek never waits for the network.
      this.cursor = offset;
      return;
    }

    this.supersede();
    this.dataStart = 0;
    this.dataEnd = 0;
    this.windowStart = offset;
    this.cursor = offset;
    this.eof = false;
  }

  async close(): Promise<void> {
    this.readAheadBytes = 0;
    this.supersede();
  }

  /** Abandon the connection and whatever is waiting on it. */
  private supersede(): void {
    this.epoch += 1;
    this.pullTask = null;
    this.dropConnection();
  }

  /** Download until `readAheadBytes` are waiting, without holding up the demuxer. */
  private async readAhead(): Promise<void> {
    const epoch = this.epoch;
    if (this.fillingEpoch === epoch) {
      return;
    }
    this.fillingEpoch = epoch;
    try {
      while (this.available < this.readAheadBytes && (await this.pull())) {
        if (epoch !== this.epoch) return;
      }
    } catch {
      // Only matters once the demuxer runs out, and its own read reports it.
    } finally {
      if (this.fillingEpoch === epoch) this.fillingEpoch = null;
    }
  }

  /** Append the next bytes from the network. Returns false at the end of the file. */
  private pull(): Promise<boolean> {
    if (!this.pullTask) {
      const task = this.pullWithRetry(this.epoch).finally(() => {
        if (this.pullTask === task) this.pullTask = null;
      });
      this.pullTask = task;
    }
    return this.pullTask;
  }

  private async pullWithRetry(epoch: number): Promise<boolean> {
    let failingSince: number | null = null;
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await this.pullOnce(epoch);
      } catch (error) {
        if (epoch !== this.epoch) throw error;
        this.dropConnection();
        failingSince ??= Date.now();
        if (!this.canRetry(error, attempt, failingSince)) throw error;
        const delay = Math.min(
          RETRY_MAX_DELAY_MS,
          RETRY_BASE_DELAY_MS * 2 ** attempt
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        if (epoch !== this.epoch) throw error;
      }
    }
  }

  private canRetry(
    error: unknown,
    attempt: number,
    failingSince: number
  ): boolean {
    if (this.signal?.aborted || error instanceof MediaRequestError) {
      return false;
    }
    if (!this.delivered) {
      return attempt < MAX_OPENING_RETRIES;
    }
    // Counted from the demuxer's latest request: an outage the read-ahead met
    // while playback was paused must not use up the time it has now.
    return Date.now() - Math.max(failingSince, this.askedAt) < RETRY_GIVE_UP_MS;
  }

  private async pullOnce(epoch: number): Promise<boolean> {
    // Checked against the size too: a connection lost right after the last byte
    // would otherwise be reopened past the end of the file, which is an error.
    if (
      this.eof ||
      (this.totalSize !== null && this.windowEnd >= this.totalSize)
    ) {
      this.eof = true;
      return false;
    }
    const reader = this.reader ?? (await this.openReader(epoch));
    for (;;) {
      const { done, value } = await this.orStall(reader.read());
      if (epoch !== this.epoch) {
        throw new Error("Media read was superseded");
      }
      if (done || !value) {
        if (this.totalSize !== null && this.windowEnd < this.totalSize) {
          throw new Error("Media connection closed early");
        }
        this.eof = true;
        return false;
      }

      const skipped = Math.min(this.pendingSkip, value.length);
      this.pendingSkip -= skipped;
      // Bytes that are only skipped are no progress: returning for them would
      // restart the retry limit on a connection that never gets past them.
      if (skipped < value.length) {
        this.append(value.subarray(skipped));
        this.delivered = true;
        return true;
      }
    }
  }

  /** `promise`, or a failure once the network has been silent for too long. */
  private async orStall<T>(promise: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("Media connection timed out")),
            STALL_TIMEOUT_MS
          );
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  /** Connect at the end of the window, so a replaced connection leaves no gap. */
  private async openReader(
    epoch: number
  ): Promise<ReadableStreamDefaultReader<Uint8Array>> {
    const offset = this.windowEnd;
    const headers: Record<string, string> = {};
    if (offset > 0) {
      headers.Range = `bytes=${offset}-`;
    }

    const connection = new AbortController();
    this.connection = connection;
    if (this.signal?.aborted) connection.abort();
    const response = await this.orStall(
      this.fetchImpl(this.url, {
        headers,
        credentials: this.credentials,
        signal: connection.signal,
      })
    );
    if (epoch !== this.epoch) {
      void response.body?.cancel().catch(() => undefined);
      throw new Error("Media read was superseded");
    }

    if (!response.ok) {
      const message = `Media request failed with status ${response.status}`;
      throw isTransientStatus(response.status)
        ? new Error(message)
        : new MediaRequestError(message);
    }
    if (!response.body) {
      throw new MediaRequestError("Media response has no readable body");
    }

    // Kept as first reported: the read-ahead swallows this error, and adopting
    // the new size would let the demuxer's next read accept the other file.
    const size = this.statedSize(response);
    if (size !== null && this.totalSize !== null && size !== this.totalSize) {
      throw new MediaRequestError("The media file changed during playback");
    }
    this.totalSize ??= size;

    // A server that ignores Range restarts at byte 0; drop the prefix by hand.
    this.pendingSkip = offset > 0 && response.status !== 206 ? offset : 0;
    this.reader = response.body.getReader();
    return this.reader;
  }

  /** The size of the whole file according to this response, if it says. */
  private statedSize(response: Response): number | null {
    const contentRange = response.headers.get("Content-Range");
    if (contentRange) {
      const total = Number.parseInt(contentRange.split("/")[1] ?? "", 10);
      if (Number.isFinite(total)) {
        return total;
      }
    }
    // A partial response states the length of its part here, and a compressed
    // one its compressed length, not the size of the file.
    if (
      response.status !== 206 &&
      !response.headers.get("Content-Encoding")
    ) {
      const length = Number.parseInt(
        response.headers.get("Content-Length") ?? "",
        10
      );
      if (Number.isFinite(length)) {
        return length;
      }
    }
    return null;
  }

  private append(bytes: Uint8Array): void {
    const used = this.dataEnd - this.dataStart;
    if (this.data.length - this.dataEnd < bytes.length) {
      if (this.data.length - used >= bytes.length) {
        this.data.copyWithin(0, this.dataStart, this.dataEnd);
      } else {
        const grown = new Uint8Array(nextCapacity(used + bytes.length));
        grown.set(this.data.subarray(this.dataStart, this.dataEnd));
        this.data = grown;
      }
      this.dataStart = 0;
      this.dataEnd = used;
    }
    this.data.set(bytes, this.dataEnd);
    this.dataEnd += bytes.length;
  }

  private trim(): void {
    const consumed = this.cursor - this.reach - this.windowStart;
    if (consumed >= TRIM_THRESHOLD) {
      this.dataStart += consumed;
      this.windowStart += consumed;
    }
  }

  private dropConnection(): void {
    const { reader, connection } = this;
    this.reader = null;
    this.connection = null;
    this.pendingSkip = 0;
    connection?.abort();
    // A cancelled/aborted body is expected when we jump or tear down.
    void reader?.cancel().catch(() => undefined);
  }
}
