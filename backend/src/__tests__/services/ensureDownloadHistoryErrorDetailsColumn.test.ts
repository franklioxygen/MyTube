import Database from "better-sqlite3";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ sqlite: undefined as Database.Database | undefined }));
vi.mock("../../db", () => ({ get sqlite() { return state.sqlite; }, db: {} }));
vi.mock("../../services/storageService/authorCollectionUtils", () => ({ backfillLegacyCollectionOrigins: vi.fn() }));
vi.mock("../../services/storageService/migrations/legacyTwitchDownloads", () => ({ deduplicateVideoDownloadsBySourceAndPlatform: vi.fn(), normalizeLegacyTwitchDownloads: vi.fn() }));
vi.mock("../../services/storageService/migrations/dataBackfill", () => ({ backfillDownloadHistoryMediaTypes: vi.fn(), backfillDownloadHistoryVideoIds: vi.fn(), populateVideoFileSizes: vi.fn() }));
import { ensureDownloadHistoryErrorDetailsColumn } from "../../services/storageService/migrations/schemaMigrations";

let sqlite: Database.Database;
beforeEach(() => { sqlite = new Database(":memory:"); state.sqlite = sqlite; });
afterEach(() => { sqlite.close(); });

const columns = () => (sqlite.prepare("PRAGMA table_info(download_history)").all() as { name: string }[]).map((c) => c.name);

it("adds error_details to a restored history table that skipped migration 0035, once", () => {
  sqlite.exec("CREATE TABLE download_history (id TEXT PRIMARY KEY NOT NULL, error TEXT)");
  ensureDownloadHistoryErrorDetailsColumn();
  ensureDownloadHistoryErrorDetailsColumn();
  expect(columns()).toEqual(["id", "error", "error_details"]);
});

it("leaves a database without a download_history table alone", () => {
  ensureDownloadHistoryErrorDetailsColumn();
  expect(columns()).toEqual([]);
});
