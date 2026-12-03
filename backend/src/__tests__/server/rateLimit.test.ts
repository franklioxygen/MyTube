/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocked = vi.hoisted(() => {
  const createdLimiters: Array<ReturnType<typeof vi.fn>> = [];
  const rateLimitFactory = vi.fn((options: any) => {
    const handler = vi.fn((_req, _res, next) => next());
    (handler as any).__options = options;
    createdLimiters.push(handler);
    return handler;
  });
  return {
    createdLimiters,
    rateLimitFactory,
  };
});

vi.mock("express-rate-limit", () => ({
  default: mocked.rateLimitFactory,
}));

vi.mock("../../utils/security", () => ({
  getClientIp: vi.fn(() => "203.0.113.1"),
}));

vi.mock("../../services/federation/tokenService", () => ({
  hasUsableFederationCredential: vi.fn((authorization?: string) => authorization === "Federation usable"),
}));

vi.mock("../../utils/logger", () => ({
  logger: {
    warn: vi.fn(),
  },
}));

vi.mock("../../services/rssService", () => ({
  buildErrorRssXml: vi.fn(() => "<rss><channel><title>Rate limit exceeded</title></channel></rss>"),
  getBaseUrl: vi.fn(() => "https://mytube.example"),
  setRssNoStoreHeaders: vi.fn(),
}));

import { configureRateLimiting } from "../../server/rateLimit";
import { getClientIp } from "../../utils/security";
import { logger } from "../../utils/logger";
import { buildErrorRssXml, getBaseUrl, setRssNoStoreHeaders } from "../../services/rssService";

describe("configureRateLimiting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.createdLimiters.length = 0;
  });

  it("creates general, scoped auth, and live translation limiters", () => {
    const app = { use: vi.fn() } as any;

    const authLimiters = configureRateLimiting(app);

    expect(mocked.rateLimitFactory).toHaveBeenCalledTimes(11);
    expect(mocked.createdLimiters[1]).toBe(authLimiters.adminPasswordLimiter);
    expect(mocked.createdLimiters[2]).toBe(authLimiters.visitorPasswordLimiter);
    expect(mocked.createdLimiters[3]).toBe(authLimiters.adminReauthLimiter);
    expect(mocked.createdLimiters[4]).toBe(authLimiters.passkeyAuthLimiter);
    expect(mocked.createdLimiters[5]).toBe(authLimiters.passkeyRegistrationLimiter);
    expect(mocked.createdLimiters[6]).toBe(authLimiters.gestureAuthLimiter);
    expect(mocked.createdLimiters[7]).toBe(authLimiters.feedLimiter);
    expect(mocked.createdLimiters[8]).toBe(authLimiters.statisticsIngestionLimiter);
    expect(mocked.createdLimiters[9]).toBe(
      authLimiters.liveTranslationSessionLimiter
    );
    expect(mocked.createdLimiters[10]).toBe(authLimiters.federationProtocolLimiter);

    // The gesture bucket must stay separate from the password bucket, or an
    // attacker could burn the password recovery allowance by drawing gestures.
    expect(authLimiters.gestureAuthLimiter).not.toBe(
      authLimiters.adminPasswordLimiter
    );
    expect(app.use).toHaveBeenCalledTimes(1);

    const generalOptions = (mocked.createdLimiters[0] as any).__options;
    const authOptions = (mocked.createdLimiters[1] as any).__options;
    const liveTranslationOptions = (mocked.createdLimiters[9] as any).__options;

    expect(generalOptions.max).toBe(1000);
    expect(authOptions.max).toBe(5);
    expect(authOptions.skipSuccessfulRequests).toBe(true);
    expect(liveTranslationOptions.max).toBe(5);
    expect(liveTranslationOptions.skipSuccessfulRequests).toBeUndefined();
    expect(typeof authOptions.handler).toBe("function");

    // Federation consumers poll on a schedule, so only rejected requests
    // count, with a looser budget than interactive logins.
    const federationOptions = (mocked.createdLimiters[10] as any).__options;
    expect(federationOptions.max).toBe(30);
    expect(federationOptions.skipSuccessfulRequests).toBe(true);
    // Only failed authentication counts: an authenticated consumer's 404 for
    // a missing thumbnail is normal traffic and must not lock it out.
    expect(federationOptions.requestWasSuccessful({}, { statusCode: 401 })).toBe(false);
    expect(
      federationOptions.requestWasSuccessful({ federationPrincipal: {} }, { statusCode: 404 })
    ).toBe(true);
    expect(federationOptions.requestWasSuccessful({}, { statusCode: 200 })).toBe(true);
    // Traffic with a usable credential is never counted, so a prime's
    // concurrent thumbnails and streams cannot fill the failed-auth window.
    expect(federationOptions.skip({ headers: { authorization: "Federation usable" } })).toBe(true);
    expect(federationOptions.skip({ headers: { authorization: "Federation forged" } })).toBe(false);
    expect(federationOptions.skip({ headers: {} })).toBe(false);
    const status = vi.fn(() => ({ json: vi.fn() }));
    federationOptions.handler({ method: "GET", path: "/capabilities" }, { status });
    expect(status).toHaveBeenCalledWith(429);

    const req = { path: "/api/anything" } as any;
    expect(generalOptions.keyGenerator(req)).toBe("203.0.113.1");
    expect(getClientIp).toHaveBeenCalledWith(req);
  });

  it("bypasses static/media and known API paths", () => {
    const app = { use: vi.fn() } as any;
    configureRateLimiting(app);

    const middleware = app.use.mock.calls[0][0];
    const generalLimiter = mocked.createdLimiters[0];
    const next = vi.fn();

    middleware({ path: "/videos/abc.mp4" }, {}, next);
    middleware({ path: "/images-small/thumb.jpg" }, {}, next);
    middleware({ path: "/images/thumb.jpg" }, {}, next);
    middleware({ path: "/api/download" }, {}, next);
    middleware({ path: "/api/check-playlist" }, {}, next);
    middleware({ path: "/api/statistics/events" }, {}, next);
    middleware({ path: "/api/settings/password-enabled" }, {}, next);
    middleware({ path: "/feed/token" }, {}, next);
    middleware({ path: "/api/rss/feed/token" }, {}, next);
    middleware({ path: "/api/federation/v1/videos/v1/assets/media" }, {}, next);
    middleware({ path: "/api/video-variants/video-1/variant-1" }, {}, next);

    expect(next).toHaveBeenCalledTimes(11);
    expect(generalLimiter).not.toHaveBeenCalled();
  });

  it("uses general limiter for normal API endpoints", () => {
    const app = { use: vi.fn() } as any;
    configureRateLimiting(app);

    const middleware = app.use.mock.calls[0][0];
    const generalLimiter = mocked.createdLimiters[0];
    const next = vi.fn();

    middleware({ path: "/api/videos" }, {}, next);

    expect(generalLimiter).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("logs scoped auth throttling and returns a wait time payload", () => {
    const app = { use: vi.fn() } as any;
    const authLimiters = configureRateLimiting(app);
    const authOptions = (authLimiters.adminPasswordLimiter as any).__options;
    const json = vi.fn();
    const res = {
      status: vi.fn(() => ({ json })),
    } as any;
    const req = {
      method: "POST",
      path: "/api/settings/verify-admin-password",
      rateLimit: {
        resetTime: Date.now() + 12_000,
      },
    } as any;

    authOptions.handler(req, res);

    expect(logger.warn).toHaveBeenCalledWith(
      "Authentication rate limit triggered",
      expect.objectContaining({
        scope: "admin-password",
        ip: "203.0.113.1",
        method: "POST",
        path: "/api/settings/verify-admin-password",
        maxAttempts: 5,
      })
    );
    expect(res.status).toHaveBeenCalledWith(429);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        waitTime: expect.any(Number),
        statusCode: 429,
      })
    );
  });

  it("returns RSS XML from the feed-specific rate limit handler", () => {
    const app = { use: vi.fn() } as any;
    const authLimiters = configureRateLimiting(app);
    const feedOptions = (authLimiters.feedLimiter as any).__options;
    const send = vi.fn();
    const type = vi.fn(() => ({ send }));
    const status = vi.fn(() => ({ type }));
    const res = {
      set: vi.fn(),
      status,
    } as any;
    const req = {
      protocol: "https",
      get: vi.fn(() => "mytube.example"),
      path: "/feed/token",
    } as any;

    feedOptions.handler(req, res);

    expect(getBaseUrl).toHaveBeenCalledWith(req);
    expect(setRssNoStoreHeaders).toHaveBeenCalledWith(res);
    expect(buildErrorRssXml).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Rate limit exceeded",
      })
    );
    expect(status).toHaveBeenCalledWith(429);
    expect(type).toHaveBeenCalledWith("application/rss+xml; charset=utf-8");
    expect(send).toHaveBeenCalledWith(expect.stringContaining("<rss>"));
  });
});
