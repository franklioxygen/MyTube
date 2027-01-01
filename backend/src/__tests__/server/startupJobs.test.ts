import { beforeEach, describe, expect, it, vi } from "vitest";
import { startBackgroundJobs } from "../../server/startupJobs";
import { subscriptionService } from "../../services/subscriptionService";
import { continuousDownloadService } from "../../services/continuousDownloadService";
import * as metadataService from "../../services/metadataService";
import { startCloudflaredIfEnabled } from "../../server/cloudRoutes";
import { startTelegramDownloadPolling } from "../../services/telegramDownloadService";
import { startFederationSyncScheduler } from "../../services/federation/syncScheduler";
import { isTranscoderAvailable } from "../../services/videoVariants/transcode";
import { logger } from "../../utils/logger";

vi.mock("../../services/subscriptionService", () => ({
  subscriptionService: {
    startScheduler: vi.fn(),
  },
}));

vi.mock("../../services/metadataService", () => ({
  backfillDurations: vi.fn(),
  backfillVideoDimensions: vi.fn(),
}));

vi.mock("../../services/continuousDownloadService", () => ({
  continuousDownloadService: {
    resumeInterruptedTasks: vi.fn(async () => {}),
  },
}));

vi.mock("../../server/cloudRoutes", () => ({
  startCloudflaredIfEnabled: vi.fn(),
}));

vi.mock("../../services/telegramDownloadService", () => ({
  startTelegramDownloadPolling: vi.fn(),
}));

vi.mock("../../services/federation/syncScheduler", () => ({
  startFederationSyncScheduler: vi.fn(),
}));

vi.mock("../../services/videoVariants/transcode", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/videoVariants/transcode")>()),
  isTranscoderAvailable: vi.fn(async () => true),
}));

vi.mock("../../utils/logger", () => ({
  logger: {
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

const flushBackgroundWork = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const startSchedulerMock = vi.mocked(subscriptionService.startScheduler);
const backfillDurationsMock = vi.mocked(metadataService.backfillDurations);
const backfillVideoDimensionsMock = vi.mocked(metadataService.backfillVideoDimensions);
const startCloudflaredIfEnabledMock = vi.mocked(startCloudflaredIfEnabled);
const startTelegramDownloadPollingMock = vi.mocked(startTelegramDownloadPolling);
const loggerErrorMock = vi.mocked(logger.error);

describe("startBackgroundJobs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts scheduler, metadata backfill, telegram polling and cloudflared bootstrap", async () => {
    startBackgroundJobs(3000);
    await flushBackgroundWork();

    expect(startSchedulerMock).toHaveBeenCalledTimes(1);
    expect(backfillDurationsMock).toHaveBeenCalledTimes(1);
    expect(backfillVideoDimensionsMock).toHaveBeenCalledTimes(1);
    expect(startTelegramDownloadPollingMock).toHaveBeenCalledTimes(1);
    expect(startCloudflaredIfEnabledMock).toHaveBeenCalledWith(3000);
    expect(startFederationSyncScheduler).toHaveBeenCalledTimes(1);
    // Probed at boot so the first player request does not wait for ffmpeg.
    expect(isTranscoderAvailable).toHaveBeenCalledTimes(1);
    expect(loggerErrorMock).not.toHaveBeenCalled();
  });

  it("continues interrupted backfill tasks a minute after startup", async () => {
    const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout");
    const resumeMock = vi.mocked(continuousDownloadService.resumeInterruptedTasks);

    startBackgroundJobs(3000);
    await flushBackgroundWork();
    expect(resumeMock).not.toHaveBeenCalled();

    // Other jobs are scheduled for the same delay, so run all of that length.
    for (const [callback, delay] of setTimeoutSpy.mock.calls) {
      if (delay === 60_000) (callback as () => void)();
    }
    expect(resumeMock).toHaveBeenCalledTimes(1);
    setTimeoutSpy.mockRestore();
  });

  it("logs subscription startup failure and keeps other jobs running", async () => {
    const startSchedulerError = new Error("subscription boom");
    startSchedulerMock.mockImplementation(() => {
      throw startSchedulerError;
    });

    startBackgroundJobs(8080);
    await flushBackgroundWork();

    expect(backfillDurationsMock).toHaveBeenCalledTimes(1);
    expect(startCloudflaredIfEnabledMock).toHaveBeenCalledWith(8080);
    expect(loggerErrorMock).toHaveBeenCalledWith(
      "Failed to start subscription service:",
      startSchedulerError
    );
  });

  it("logs metadata startup failure", async () => {
    const metadataError = new Error("metadata boom");
    backfillDurationsMock.mockImplementation(() => {
      throw metadataError;
    });

    startBackgroundJobs(9090);
    await flushBackgroundWork();

    expect(startSchedulerMock).toHaveBeenCalledTimes(1);
    expect(startCloudflaredIfEnabledMock).toHaveBeenCalledWith(9090);
    expect(loggerErrorMock).toHaveBeenCalledWith(
      "Failed to start metadata service:",
      metadataError
    );
  });
});
