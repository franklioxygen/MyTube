import http from "http";
import type { AddressInfo } from "net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("../storageService", () => ({ getSettings: vi.fn() }));
vi.mock("../../controllers/videoDownloadController", () => ({
  downloadVideo: vi.fn(),
}));

import * as storageService from "../storageService";
import {
  pollTelegramUpdates,
  stopTelegramDownloadPolling,
} from "../telegramDownloadService";
import { getTelegramFetch } from "../telegramFetch";
import { TelegramService } from "../telegramService";

const TOKEN = "123456789:ABC-def";
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("Telegram through the proxy", () => {
  // Refuses every tunnel, so no test reaches Telegram.
  const tunnels: string[] = [];
  const proxy = http.createServer();
  let proxyUrl: string;

  const useSettings = (settings: Record<string, unknown>) =>
    vi.mocked(storageService.getSettings).mockReturnValue({
      telegramEnabled: true,
      telegramDownloadEnabled: true,
      telegramBotToken: TOKEN,
      telegramChatId: "123456",
      ytDlpConfig: `--proxy ${proxyUrl}`,
      proxyOnlyYoutube: true,
      ...settings,
    });

  beforeAll(async () => {
    proxy.on("connect", (req, socket) => {
      tunnels.push(req.url ?? "");
      socket.end("HTTP/1.1 502 Bad Gateway\r\nContent-Length: 2\r\n\r\n{}");
    });
    await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
    proxyUrl = `http://127.0.0.1:${(proxy.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => proxy.close(resolve));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    stopTelegramDownloadPolling();
    tunnels.length = 0;
    mockFetch.mockImplementation(async () => Response.json({ ok: true, result: [] }));
  });

  it("stays direct by default", async () => {
    useSettings({});

    expect(await TelegramService.sendConfiguredPlainMessage("hi")).toBe(true);
    await pollTelegramUpdates();

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(tunnels).toEqual([]);
  });

  it("tunnels messages and polling through the proxy, also when it is for YouTube only", async () => {
    useSettings({ telegramUseProxy: true });

    expect(await TelegramService.sendConfiguredPlainMessage("hi")).toBe(false);
    await expect(pollTelegramUpdates()).rejects.toThrow("502");

    expect(tunnels).toEqual(["api.telegram.org:443", "api.telegram.org:443"]);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("tests with the switch from the form, or the saved one when it is not sent", async () => {
    useSettings({ telegramUseProxy: false });
    await TelegramService.sendTestMessage(TOKEN, "123456", true);
    expect(tunnels).toHaveLength(1);

    useSettings({ telegramUseProxy: true });
    await TelegramService.sendTestMessage(TOKEN, "123456", false);
    expect(tunnels).toHaveLength(1);
    await TelegramService.sendTestMessage(TOKEN, "123456");
    expect(tunnels).toHaveLength(2);
  });

  it("does not fall back to a direct request when the proxy is invalid", async () => {
    useSettings({ telegramUseProxy: true, ytDlpConfig: "--proxy ftp://127.0.0.1:1" });

    const result = await TelegramService.sendTestMessage(TOKEN, "123456");

    expect(result.ok).toBe(false);
    expect(result.error).toContain("Invalid proxy URL");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("keeps the bot token out of a connection error", async () => {
    // Port 1 refuses connections.
    useSettings({ ytDlpConfig: "--proxy http://127.0.0.1:1" });

    const error = await getTelegramFetch(true)(
      `https://api.telegram.org/bot${TOKEN}/getUpdates`
    ).catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain("ECONNREFUSED");
    expect(JSON.stringify(error, Object.getOwnPropertyNames(error))).not.toContain(TOKEN);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
