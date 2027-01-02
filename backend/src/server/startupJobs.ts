import { logger } from "../utils/logger";
import { startCloudflaredIfEnabled } from "./cloudRoutes";

export const startBackgroundJobs = (port: number): void => {
  import("../services/subscriptionService")
    .then(({ subscriptionService }) => {
      subscriptionService.startScheduler();
    })
    .catch((error) => {
      logger.error(
        "Failed to start subscription service:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Continue backfill tasks the last shutdown interrupted. The delay gives the
  // network, a proxy or a VPN sidecar time to come up on a host that just booted.
  import("../services/continuousDownloadService")
    .then(({ continuousDownloadService }) => {
      setTimeout(() => {
        continuousDownloadService.resumeInterruptedTasks().catch((error) => {
          logger.error(
            "Failed to continue interrupted download tasks:",
            error instanceof Error ? error : new Error(String(error))
          );
        });
      }, 60_000);
    })
    .catch((error) => {
      logger.error(
        "Failed to load the continuous download service:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  import("../services/metadataService")
    .then((service) => {
      void Promise.resolve(service.backfillDurations()).then(() =>
        service.backfillVideoDimensions()
      );
    })
    .catch((error) => {
      logger.error(
        "Failed to start metadata service:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Quality variants: drop rows whose files are gone and files no row
  // accounts for, such as a transcode interrupted by the last shutdown.
  import("../services/videoVariants/reconcile")
    .then(({ reconcileVariantsSafely }) => reconcileVariantsSafely())
    .catch((error) => {
      logger.warn(
        "Failed to reconcile quality variants:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Uploads of other video versions that the last shutdown cut off.
  import("../services/videoSources")
    .then(({ clearIncomingSources }) => clearIncomingSources())
    .catch((error) => {
      logger.warn(
        "Failed to clear unfinished source uploads:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Probe ffmpeg now rather than on the first variants list an admin opens:
  // with a quality preference, playback waits for that list.
  import("../services/videoVariants/transcode")
    .then(({ isTranscoderAvailable }) => isTranscoderAvailable())
    .catch((error) => {
      logger.warn(
        "Failed to check for a quality variant transcoder:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Report - never remove - download artifacts abandoned in the library. The
  // existing cleanup endpoint cannot see unmarked temp directories or
  // split-stream files, so they accumulate with nothing to surface them.
  import("../services/downloadArtifactSweep")
    .then(({ reportAbandonedDownloadArtifacts }) => {
      setTimeout(() => void reportAbandonedDownloadArtifacts(), 60_000);
    })
    .catch((error) => {
      logger.warn(
        "Failed to schedule the abandoned download artifact report:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Download-history retention (opt-in via downloadHistoryRetentionDays):
  // prune shortly after boot, then daily. No-op while the setting is 0/unset.
  import("../services/storageService")
    .then((storage) => {
      const runHistoryPrune = () => {
        try {
          storage.pruneDownloadHistory();
        } catch (error) {
          logger.error(
            "Download history retention prune failed:",
            error instanceof Error ? error : new Error(String(error))
          );
        }
      };
      setTimeout(runHistoryPrune, 30_000);
      setInterval(runHistoryPrune, 24 * 60 * 60 * 1000);
    })
    .catch((error) => {
      logger.error(
        "Failed to schedule download history retention:",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  // Federation: keep registered peers' libraries in sync. Idle when there
  // are no enabled peers.
  import("../services/federation/syncScheduler")
    .then(({ startFederationSyncScheduler }) => startFederationSyncScheduler())
    .catch((error) =>
      logger.warn(
        "Failed to start the federation sync scheduler",
        error instanceof Error ? error : new Error(String(error))
      )
    );

  // Library-wide auto-delete sweep (opt-in via autoDeleteEnabled): a daily
  // 03:00 cron plus a boot-time catch-up after downtime. No-op while disabled.
  import("../services/autoDeleteScheduler")
    .then(({ startAutoDeleteScheduler }) => startAutoDeleteScheduler())
    .catch((error) =>
      logger.warn(
        "Failed to start auto-delete scheduler",
        error instanceof Error ? error : new Error(String(error))
      )
    );

  // Statistics rollup + retention workers and the alert dispatch loop.
  import("../services/statistics")
    .then((statistics) => {
      try {
        statistics.startRollupWorker();
        statistics.startRetentionWorker();
      } catch (error) {
        logger.warn(
          "Failed to start statistics workers",
          error instanceof Error ? error : new Error(String(error))
        );
      }
    })
    .catch((error) => {
      logger.warn(
        "Failed to load statistics service",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  import("../services/statisticsAlertDispatcher")
    .then(({ startStatisticsAlertDispatcher }) => {
      try {
        startStatisticsAlertDispatcher();
      } catch (error) {
        logger.warn(
          "Failed to start statistics alert dispatcher",
          error instanceof Error ? error : new Error(String(error))
        );
      }
    })
    .catch(() => {
      // Optional module; tolerate absence.
    });

  import("../services/telegramDownloadService")
    .then(({ startTelegramDownloadPolling }) => {
      try {
        startTelegramDownloadPolling();
      } catch (error) {
        logger.warn(
          "Failed to start Telegram download polling",
          error instanceof Error ? error : new Error(String(error))
        );
      }
    })
    .catch((error) => {
      logger.warn(
        "Failed to load Telegram download service",
        error instanceof Error ? error : new Error(String(error))
      );
    });

  startCloudflaredIfEnabled(port);
};
