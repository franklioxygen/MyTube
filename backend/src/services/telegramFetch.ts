import axios from "axios";
import { isAdminTrustLevelAtLeast } from "../config/adminTrust";
import { getErrorMessage } from "../utils/errors";
import { parseYtDlpConfig } from "../utils/ytdlp/config";
import { getAxiosProxyConfig } from "../utils/ytdlp/proxy";
import * as storageService from "./storageService";

type TelegramFetch = (
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => Promise<Response>;

const PROXY_REQUEST_TIMEOUT_MS = 30_000;

// The bot polls every few seconds, so keep the agent for as long as the proxy
// stays the same.
let cachedProxy: { url: string; axiosConfig: Record<string, unknown> } | null =
  null;

/**
 * The proxy from the yt-dlp configuration. "Proxy only apply to Youtube" is
 * ignored on purpose: the bot has a switch of its own. Without a proxy there,
 * axios uses the one from the environment, if any.
 */
function getProxyConfig(): Record<string, unknown> {
  const configText = isAdminTrustLevelAtLeast("container")
    ? storageService.getSettings().ytDlpConfig
    : undefined;
  const proxy = configText ? parseYtDlpConfig(configText).proxy : undefined;
  if (typeof proxy !== "string") {
    return {};
  }

  if (cachedProxy?.url !== proxy) {
    // Throws on an invalid proxy, so the request never goes out directly instead.
    cachedProxy = { url: proxy, axiosConfig: getAxiosProxyConfig(proxy) };
  }
  return cachedProxy.axiosConfig;
}

const fetchThroughProxy: TelegramFetch = async (url, init) => {
  try {
    const response = await axios.request<string>({
      ...getProxyConfig(),
      url, // nosemgrep
      method: init?.method ?? "GET",
      headers: init?.headers,
      data: init?.body,
      timeout: PROXY_REQUEST_TIMEOUT_MS,
      responseType: "text",
      validateStatus: () => true,
    });
    return new Response(response.data, { status: response.status });
  } catch (error) {
    // An axios error holds the request URL, which contains the bot token.
    throw new Error(getErrorMessage(error));
  }
};

/** How to reach the Telegram API: with fetch, or through the configured proxy. */
export function getTelegramFetch(useProxy: boolean | undefined): TelegramFetch {
  return useProxy === true ? fetchThroughProxy : fetch;
}
