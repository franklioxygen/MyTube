import axios from "axios";
import { isAdminTrustLevelAtLeast } from "../config/adminTrust";
import { getErrorMessage } from "../utils/errors";
import { parseYtDlpConfig } from "../utils/ytdlp/config";
import { getAxiosProxyConfig } from "../utils/ytdlp/proxy";
import * as storageService from "./storageService";

const { getProxyForUrl } = require("proxy-from-env") as {
  getProxyForUrl(url: string): string;
};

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
 * The proxy from the yt-dlp configuration, or else the one from the environment.
 * "Proxy only apply to Youtube" is ignored on purpose: the bot has a switch of
 * its own.
 *
 * Throws when there is no usable proxy. The switch asks for one, so a direct
 * request would show Telegram the address it may be there to hide.
 */
function getProxyConfig(url: string): Record<string, unknown> {
  const configText = isAdminTrustLevelAtLeast("container")
    ? storageService.getSettings().ytDlpConfig
    : undefined;
  const configured = configText
    ? parseYtDlpConfig(configText).proxy
    : undefined;
  // Read the environment here. Axios would do it too, but it has bypass rules of
  // its own and could still decide to connect directly.
  const proxy = configured ?? getProxyForUrl(url);
  if (!proxy) {
    throw new Error(
      "No proxy is configured. Set one in the yt-dlp configuration, or turn off the proxy for the bot."
    );
  }

  // A `--proxy` line without a value is parsed as `true`, which is no valid URL.
  const proxyUrl = String(proxy);
  if (cachedProxy?.url !== proxyUrl) {
    cachedProxy = { url: proxyUrl, axiosConfig: getAxiosProxyConfig(proxyUrl) };
  }
  return cachedProxy.axiosConfig;
}

const fetchThroughProxy: TelegramFetch = async (url, init) => {
  try {
    const response = await axios.request<string>({
      ...getProxyConfig(url),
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
  return useProxy ? fetchThroughProxy : fetch;
}
