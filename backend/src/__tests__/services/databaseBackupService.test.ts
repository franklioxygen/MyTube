vi.mock("../../services/storageService/videoListRevision", () => ({ bumpVideosListRevision: vi.fn() }));
vi.mock("../../services/videoVariants/reconcile", () => ({ reconcileVariantsSafely: vi.fn() }));
vi.mock("../../services/federation/tokenService", () => ({ suspendUsableFederationTokens: vi.fn(() => 2) }));
vi.mock("../../services/federation/peerService", () => ({
  disablePeersAfterRestore: vi.fn(() => 0),
  invalidateInFlightSyncs: vi.fn(),
}));
import Database from "better-sqlite3";
import crypto from "crypto";
import fs from "fs-extra";
import path from "path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { reinitializeDatabase as reinitDb, sqlite } from "../../db";
import * as databaseBackupService from "../../services/databaseBackupService";
import { invalidateSettingsCache } from "../../services/storageService/settings";
import { runMigrations } from "../../db/migrate";
import { suspendUsableFederationTokens } from "../../services/federation/tokenService";
import { disablePeersAfterRestore, invalidateInFlightSyncs } from "../../services/federation/peerService";
import { bumpVideosListRevision } from "../../services/storageService/videoListRevision";
import { reconcileVariantsSafely } from "../../services/videoVariants/reconcile";
import { invalidateUserCache } from "../../services/userService";
import { logger } from "../../utils/logger";
import { isPathWithinDirectory, resolveSafePath } from "../../utils/security";

vi.mock("fs-extra", () => ({
  default: {
    existsSync: vi.fn(),
    readdirSync: vi.fn(),
    statSync: vi.fn(),
    copyFileSync: vi.fn(),
    writeFileSync: vi.fn(),
    unlinkSync: vi.fn(),
  },
}));
vi.mock("better-sqlite3", () => ({
  default: vi.fn(),
}));
vi.mock("crypto", () => ({
  default: {
    randomBytes: vi.fn(),
    randomUUID: vi.fn(() => "generated-uuid"),
  },
}));
vi.mock("../../db", () => ({
  reinitializeDatabase: vi.fn(),
  sqlite: {
    close: vi.fn(),
    backup: vi.fn().mockResolvedValue({}),
    prepare: vi.fn(),
    transaction: vi.fn((callback: () => void) => callback),
  },
}));
vi.mock("../../services/storageService/settings", () => ({
  invalidateSettingsCache: vi.fn(),
}));
vi.mock("../../services/userService", () => ({
  invalidateUserCache: vi.fn(),
}));
vi.mock("../../db/migrate", () => ({
  runMigrations: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../../utils/helpers", () => ({
  generateTimestamp: vi.fn(() => "20240101010101"),
}));
vi.mock("../../utils/security", () => ({
  resolveSafePath: vi.fn((targetPath: string) => targetPath),
  isPathWithinDirectory: vi.fn(() => true),
  pathExistsSafeSync: vi.fn((targetPath: string) => fs.existsSync(targetPath)),
  readdirSafeSync: vi.fn((targetPath: string) => fs.readdirSync(targetPath)),
  statSafeSync: vi.fn((targetPath: string) => fs.statSync(targetPath)),
  copyFileSafeSync: vi.fn((sourcePath: string, _sourceAllowed: string, destinationPath: string) =>
    fs.copyFileSync(sourcePath, destinationPath)
  ),
  writeFileSafeSync: vi.fn((targetPath: string, _allowed: string, data: Buffer) =>
    fs.writeFileSync(targetPath, data)
  ),
  unlinkSafeSync: vi.fn((targetPath: string) => fs.unlinkSync(targetPath)),
}));
vi.mock("../../utils/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

type TableRows = Record<string, Array<Record<string, any>>>;
type TableColumns = Record<string, string[]>;

const createStatement = ({
  allResult = [],
  getResult,
  runImpl,
}: {
  allResult?: any[];
  getResult?: any;
  runImpl?: (params?: any) => void;
} = {}) => ({
  all: vi.fn(() => allResult),
  get: vi.fn((..._args: any[]) => getResult),
  run: vi.fn((params?: any) => {
    runImpl?.(params);
    return { changes: 1 };
  }),
});

const inferTableColumns = (tables: TableRows): TableColumns =>
  Object.fromEntries(
    Object.entries(tables).map(([tableName, rows]) => [
      tableName,
      rows.length > 0 ? Object.keys(rows[0]) : [],
    ])
  );

const createSourceDbHandle = (
  tables: TableRows,
  columns: TableColumns = inferTableColumns(tables)
) => {
  const prepare = vi.fn((sql: string) => {
    if (sql.includes("SELECT name FROM sqlite_master WHERE type='table' LIMIT 1")) {
      return createStatement({
        getResult: Object.keys(tables).length > 0 ? { name: Object.keys(tables)[0] } : undefined,
      });
    }

    if (sql.includes("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1")) {
      return {
        all: vi.fn(),
        run: vi.fn(),
        get: vi.fn((tableName: string) =>
          Object.prototype.hasOwnProperty.call(columns, tableName) ? { 1: 1 } : undefined
        ),
      };
    }

    const pragmaMatch = sql.match(/^PRAGMA table_info\("(.+)"\)$/);
    if (pragmaMatch) {
      const [, tableName] = pragmaMatch;
      return createStatement({
        allResult: (columns[tableName] || []).map((name) => ({ name })),
      });
    }

    if (sql === "SELECT value FROM settings WHERE key = 'tags' LIMIT 1") {
      const tagsRow = tables.settings?.find((row) => row.key === "tags");
      return createStatement({ getResult: tagsRow ? { value: tagsRow.value } : undefined });
    }

    const tableMatch = sql.match(/FROM "([^"]+)"/);
    if (sql.startsWith("SELECT") && tableMatch) {
      return createStatement({ allResult: tables[tableMatch[1]] || [] });
    }

    return createStatement();
  });

  const close = vi.fn();
  return { prepare, close, pragma: vi.fn(() => [{ integrity_check: "ok" }]) };
};

const createSqlitePrepareMock = (
  tables: TableRows,
  columns: TableColumns = inferTableColumns(tables)
) =>
  vi.fn((sql: string) => {
    if (sql.includes("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1")) {
      return {
        all: vi.fn(),
        run: vi.fn(),
        get: vi.fn((tableName: string) =>
          Object.prototype.hasOwnProperty.call(columns, tableName) ? { 1: 1 } : undefined
        ),
      };
    }

    const pragmaMatch = sql.match(/^PRAGMA table_info\("(.+)"\)$/);
    if (pragmaMatch) {
      const [, tableName] = pragmaMatch;
      return createStatement({
        allResult: (columns[tableName] || []).map((name) => ({ name })),
      });
    }

    if (sql === "SELECT id, source_url AS source_url, media_type AS media_type FROM videos") {
      return createStatement({ allResult: tables.videos || [] });
    }

    if (sql === "SELECT id, name, title FROM collections") {
      return createStatement({ allResult: tables.collections || [] });
    }

    if (
      sql ===
      "SELECT collection_id AS collection_id, video_id AS video_id FROM collection_videos"
    ) {
      return createStatement({ allResult: tables.collection_videos || [] });
    }

    if (sql === "SELECT id, author_url AS author_url FROM subscriptions") {
      return createStatement({ allResult: tables.subscriptions || [] });
    }

    if (
      sql ===
      "SELECT id, title, source_url AS source_url, finished_at AS finished_at, status FROM download_history"
    ) {
      return createStatement({ allResult: tables.download_history || [] });
    }

    if (
      sql ===
      "SELECT id, source_video_id AS source_video_id, platform, media_type AS media_type FROM video_downloads"
    ) {
      return createStatement({ allResult: tables.video_downloads || [] });
    }

    if (sql === "SELECT value FROM settings WHERE key = 'tags' LIMIT 1") {
      const tagsRow = tables.settings?.find((row) => row.key === "tags");
      return createStatement({ getResult: tagsRow ? { value: tagsRow.value } : undefined });
    }

    if (
      sql ===
      "SELECT user_id AS user_id, collection_id AS collection_id FROM favorite_collections"
    ) {
      return createStatement({ allResult: tables.favorite_collections || [] });
    }

    if (
      sql === "SELECT user_id AS user_id, author AS author FROM favorite_authors"
    ) {
      return createStatement({ allResult: tables.favorite_authors || [] });
    }

    if (sql === "SELECT id FROM users") {
      return createStatement({ allResult: tables.users || [] });
    }

    if (sql.startsWith("INSERT INTO")) {
      return createStatement();
    }

    return createStatement();
  });

/** One bump once the replaced file is live, before migrations yield, and one after. */
// Restored federation rows are quarantined as soon as the file is live,
// before migrations yield, and again once the schema is current.
const expectQuarantineAroundMigrations = () => {
  const suspends = vi.mocked(suspendUsableFederationTokens).mock.invocationCallOrder;
  const migration = vi.mocked(runMigrations).mock.invocationCallOrder[0];
  expect(suspends).toHaveLength(2);
  expect(vi.mocked(reinitDb).mock.invocationCallOrder[0]).toBeLessThan(suspends[0]);
  expect(suspends[0]).toBeLessThan(migration);
  expect(migration).toBeLessThan(suspends[1]);
  expect(disablePeersAfterRestore).toHaveBeenCalledTimes(2);
};

const expectBumpsAroundMigrations = () => {
  const bumps = vi.mocked(bumpVideosListRevision).mock.invocationCallOrder;
  const migration = vi.mocked(runMigrations).mock.invocationCallOrder[0];
  expect(bumps).toHaveLength(2);
  expect(vi.mocked(reinitDb).mock.invocationCallOrder[0]).toBeLessThan(bumps[0]);
  expect(bumps[0]).toBeLessThan(migration);
  expect(migration).toBeLessThan(bumps[1]);
};

describe("databaseBackupService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    let uuidCounter = 0;

    vi.mocked(fs.existsSync as any).mockReturnValue(true);
    vi.mocked(fs.readdirSync as any).mockReturnValue([]);
    vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 1000 });
    vi.mocked(fs.copyFileSync as any).mockImplementation(() => undefined);
    vi.mocked(fs.writeFileSync as any).mockImplementation(() => undefined);
    vi.mocked(fs.unlinkSync as any).mockImplementation(() => undefined);

    vi.mocked(resolveSafePath as any).mockImplementation((input: string) => input);
    vi.mocked(isPathWithinDirectory as any).mockReturnValue(true);

    vi.mocked(crypto.randomBytes as any).mockReturnValue(Buffer.from("12345678"));
    vi.mocked(crypto.randomUUID as any).mockImplementation(
      () => `generated-uuid-${++uuidCounter}`
    );
    vi.mocked(Database as any).mockImplementation(function () {
      return createSourceDbHandle({ videos: [{ id: "db", source_url: "source" }] });
    });
    vi.mocked(sqlite.prepare as any).mockImplementation(() => createStatement());
    vi.mocked(sqlite.transaction as any).mockImplementation(
      (callback: () => void) => callback
    );
  });

  describe("exportDatabase", () => {
    it("creates a SQLite snapshot rather than returning the live database path", async () => {
      vi.mocked(fs.existsSync as any).mockReturnValue(true);

      const exported = await databaseBackupService.exportDatabase();

      expect(exported).toMatch(/export-.*\.db\.tmp$/);
      expect(sqlite.backup).toHaveBeenCalledWith(exported);
    });

    it("throws when database is missing", async () => {
      vi.mocked(fs.existsSync as any).mockReturnValue(false);

      await expect(databaseBackupService.exportDatabase()).rejects.toThrow(
        "Database file not found"
      );
    });
    it("removes an incomplete export when the backup operation fails", async () => {
      vi.mocked(fs.existsSync as any).mockReturnValue(true);
      vi.mocked(sqlite.backup).mockRejectedValueOnce(new Error("disk full"));
      await expect(databaseBackupService.exportDatabase()).rejects.toThrow("disk full");
      expect(fs.unlinkSync).toHaveBeenCalledWith(expect.stringMatching(/export-.*\.db\.tmp$/));
    });
  });

  describe("importDatabase", () => {
    it("rejects invalid buffers", async () => {
      await expect(
        databaseBackupService.importDatabase(Buffer.alloc(0))
      ).rejects.toThrow("Invalid uploaded database file");
      await expect(
        databaseBackupService.importDatabase(null as any)
      ).rejects.toThrow("Invalid uploaded database file");
    });

    it("rejects when resolved db path is unsafe", async () => {
      vi.mocked(isPathWithinDirectory as any).mockImplementation(
        (candidate: string) => !candidate.includes("mytube.db")
      );

      await expect(
        databaseBackupService.importDatabase(Buffer.from("sqlite"))
      ).rejects.toThrow("Invalid database path");
    });

    it("rejects invalid sqlite uploads during validation", async () => {
      vi.mocked(Database as any).mockImplementation(function () {
        throw new Error("bad sqlite");
      });

      await expect(
        databaseBackupService.importDatabase(Buffer.from("sqlite"))
      ).rejects.toThrow("Invalid database file");
    });

    it("imports database successfully", async () => {
      await databaseBackupService.importDatabase(Buffer.from("sqlite-bytes"));

      expect(fs.writeFileSync).toHaveBeenCalledTimes(1);
      expect(fs.copyFileSync).toHaveBeenCalledTimes(2);
      expect(sqlite.close).toHaveBeenCalledTimes(2);
      expect(reinitDb).toHaveBeenCalledTimes(1);
      expect(invalidateUserCache).toHaveBeenCalledTimes(1);
      // Migrations run against the imported DB so a pre-migration backup is
      // brought up to schema and the Drizzle journal is recorded (avoiding a
      // "table already exists" crash on the next startup), but the legacy JSON
      // data migration is skipped so it cannot overwrite the imported backup.
      expect(runMigrations).toHaveBeenCalledTimes(1);
      expect(runMigrations).toHaveBeenCalledWith({
        skipLegacyDataMigration: true,
      });
      expect(fs.unlinkSync).toHaveBeenCalledTimes(1);
      expect(logger.info).toHaveBeenCalledWith(
        "Closed current database connection for import"
      );
      // The library was replaced, so clients must not get a 304 for the old
      // list, neither while migrations run nor after they finish.
      expectBumpsAroundMigrations();
      // An imported backup can resurrect revoked federation tokens, so they
      // wait for the owner, as do restored peer bindings.
      expectQuarantineAroundMigrations();
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining("Suspended 2 federation token(s)"));
      // Syncs begun against the old file are invalidated before it is
      // replaced (the first copy is the pre-import safety backup).
      expect(invalidateInFlightSyncs).toHaveBeenCalledTimes(1);
      expect(vi.mocked(invalidateInFlightSyncs).mock.invocationCallOrder[0]).toBeLessThan(
        vi.mocked(fs.copyFileSync).mock.invocationCallOrder[1]
      );
      // Quality variants follow the imported library: transcodes stop and the
      // variants folder is reconciled once, against the migrated database.
      expect(reconcileVariantsSafely).toHaveBeenCalledTimes(1);
      expect(reconcileVariantsSafely).toHaveBeenCalledWith({ cancelJobs: true });
      expect(vi.mocked(runMigrations).mock.invocationCallOrder[0]).toBeLessThan(
        vi.mocked(reconcileVariantsSafely).mock.invocationCallOrder[0]
      );
    });

    it("defers the early quarantine when the file lacks federation tables", async () => {
      // An older backup gets its federation tables from the migrations.
      vi.mocked(suspendUsableFederationTokens).mockImplementationOnce(() => {
        throw new Error("no such table: federation_tokens");
      });

      await databaseBackupService.importDatabase(Buffer.from("sqlite-bytes"));

      expect(suspendUsableFederationTokens).toHaveBeenCalledTimes(2);
      expect(logger.info).not.toHaveBeenCalledWith("Restored database from backup after failed import");
    });

    it("rolls the import back when restored tokens cannot be suspended", async () => {
      // The pass after migrations is the one that must hold.
      vi.mocked(suspendUsableFederationTokens)
        .mockImplementationOnce(() => 0)
        .mockImplementationOnce(() => {
          throw new Error("no such table: federation_tokens");
        });

      await expect(
        databaseBackupService.importDatabase(Buffer.from("sqlite-bytes"))
      ).rejects.toThrow("no such table: federation_tokens");

      expect(logger.info).toHaveBeenCalledWith(
        "Restored database from backup after failed import"
      );
    });

    it("restores backup when replacement fails", async () => {
      let copyCall = 0;
      vi.mocked(fs.copyFileSync as any).mockImplementation(() => {
        copyCall += 1;
        if (copyCall === 2) {
          throw new Error("replace failed");
        }
      });

      await expect(
        databaseBackupService.importDatabase(Buffer.from("sqlite-bytes"))
      ).rejects.toThrow("replace failed");

      expect(fs.copyFileSync).toHaveBeenCalledTimes(3);
      expect(logger.info).toHaveBeenCalledWith(
        "Restored database from backup after failed import"
      );
      // The rolled-back database is the live one again.
      expect(reconcileVariantsSafely).toHaveBeenCalledTimes(1);
      expect(reconcileVariantsSafely).toHaveBeenCalledWith({ cancelJobs: true });
      // Requests may have read the imported file before the rollback.
      expect(bumpVideosListRevision).toHaveBeenCalledTimes(1);
      const reinitOrder = vi.mocked(reinitDb).mock.invocationCallOrder;
      expect(reinitOrder[reinitOrder.length - 1]).toBeLessThan(
        vi.mocked(bumpVideosListRevision).mock.invocationCallOrder[0]
      );
      expect(logger.error).toHaveBeenCalledWith(
        "Database import failed:",
        expect.any(Error)
      );
    });

    it("logs restore failure when backup validation fails during rollback", async () => {
      let copyCall = 0;
      vi.mocked(fs.copyFileSync as any).mockImplementation(() => {
        copyCall += 1;
        if (copyCall === 2) {
          // The rollback's own path check, next, rejects the backup.
          vi.mocked(resolveSafePath as any).mockImplementationOnce(() => {
            throw new Error("Path traversal detected");
          });
          throw new Error("replace failed");
        }
      });

      await expect(
        databaseBackupService.importDatabase(Buffer.from("sqlite-bytes"))
      ).rejects.toThrow("replace failed");

      expect(logger.error).toHaveBeenCalledWith(
        "Failed to restore database from backup:",
        expect.any(Error)
      );
      // The rollback failed, so whatever file is live may not be the library
      // clients last listed.
      expect(bumpVideosListRevision).toHaveBeenCalledTimes(1);
    });

    it("logs temp cleanup error if unlink fails", async () => {
      vi.mocked(fs.unlinkSync as any).mockImplementation(() => {
        throw new Error("unlink failed");
      });

      await databaseBackupService.importDatabase(Buffer.from("sqlite-bytes"));

      expect(logger.error).toHaveBeenCalledWith(
        "Error cleaning up temp file:",
        expect.any(Error)
      );
    });
  });

  describe("mergeDatabase", () => {
    it("merges missing records while keeping existing data", () => {
      const sourceTables = {
        videos: [
          {
            id: "source-video-existing",
            title: "Existing Source Video",
            source_url: "https://example.com/watch/existing",
            video_path: "/videos/existing.mp4",
            created_at: "2024-01-01T00:00:00.000Z",
            tags: JSON.stringify(["local", "video-only"]),
          },
          {
            id: "source-video-new",
            title: "New Source Video",
            source_url: "https://example.com/watch/new",
            video_path: "/videos/new.mp4",
            created_at: "2024-01-02T00:00:00.000Z",
            tags: JSON.stringify(["local", "video-only"]),
          },
        ],
        collections: [
          {
            id: "source-collection-existing",
            name: "Watch Later",
            title: "Watch Later",
            created_at: "2024-01-01T00:00:00.000Z",
          },
          {
            id: "collection-existing",
            name: "Imported Queue",
            title: "Imported Queue",
            created_at: "2024-01-02T00:00:00.000Z",
          },
        ],
        collection_videos: [
          {
            collection_id: "source-collection-existing",
            video_id: "source-video-existing",
            order: 1,
          },
          {
            collection_id: "collection-existing",
            video_id: "source-video-new",
            order: 2,
          },
        ],
        subscriptions: [
          {
            id: "source-subscription-existing",
            author: "Existing Author",
            author_url: "https://example.com/channel/existing",
            interval: 60,
            created_at: 1704067200000,
            collection_id: "source-collection-existing",
          },
          {
            id: "subscription-existing",
            author: "New Author",
            author_url: "https://example.com/channel/new",
            interval: 120,
            created_at: 1704153600000,
            collection_id: "collection-existing",
          },
        ],
        download_history: [
          {
            id: "source-history-existing",
            title: "Existing History",
            source_url: "https://example.com/watch/existing",
            finished_at: 1704067200000,
            status: "success",
            video_id: "source-video-existing",
            subscription_id: "source-subscription-existing",
            task_id: "task-old",
          },
          {
            id: "history-existing",
            title: "Merged History",
            source_url: "https://example.com/watch/new",
            finished_at: 1704153600000,
            status: "success",
            video_id: "source-video-new",
            subscription_id: "subscription-existing",
            task_id: "task-new",
          },
        ],
        video_downloads: [
          {
            id: "source-vd-existing",
            source_video_id: "platform-existing",
            source_url: "https://example.com/watch/existing",
            platform: "YouTube",
            video_id: "source-video-existing",
            status: "exists",
            downloaded_at: 1704067200000,
          },
          {
            id: "vd-existing",
            source_video_id: "platform-new",
            source_url: "https://example.com/watch/new",
            platform: "YouTube",
            video_id: "source-video-new",
            status: "exists",
            downloaded_at: 1704153600000,
          },
        ],
        settings: [
          {
            key: "tags",
            value: JSON.stringify(["local", "imported-setting"]),
          },
        ],
      };

      const sourceColumns = {
        videos: ["id", "title", "source_url", "video_path", "created_at", "tags"],
        collections: ["id", "name", "title", "created_at"],
        collection_videos: ["collection_id", "video_id", "order"],
        subscriptions: [
          "id",
          "author",
          "author_url",
          "interval",
          "created_at",
          "collection_id",
        ],
        download_history: [
          "id",
          "title",
          "source_url",
          "finished_at",
          "status",
          "video_id",
          "subscription_id",
          "task_id",
        ],
        video_downloads: [
          "id",
          "source_video_id",
          "source_url",
          "platform",
          "video_id",
          "status",
          "downloaded_at",
        ],
        settings: ["key", "value"],
      };

      const targetTables = {
        videos: [
          {
            id: "video-existing",
            source_url: "https://example.com/watch/existing",
          },
        ],
        collections: [
          {
            id: "collection-existing",
            name: "Watch Later",
            title: "Watch Later",
          },
        ],
        collection_videos: [
          {
            collection_id: "collection-existing",
            video_id: "video-existing",
          },
        ],
        subscriptions: [
          {
            id: "subscription-existing",
            author_url: "https://example.com/channel/existing",
          },
        ],
        download_history: [
          {
            id: "history-existing-local",
            title: "Existing History",
            source_url: "https://example.com/watch/existing",
            finished_at: 1704067200000,
            status: "success",
          },
        ],
        video_downloads: [
          {
            id: "vd-existing",
            source_video_id: "platform-existing",
            platform: "YouTube",
          },
        ],
        settings: [
          {
            key: "tags",
            value: JSON.stringify(["local"]),
          },
        ],
      };

      const targetColumns = {
        videos: ["id", "title", "source_url", "video_path", "created_at"],
        collections: ["id", "name", "title", "created_at"],
        collection_videos: ["collection_id", "video_id", "order"],
        subscriptions: [
          "id",
          "author",
          "author_url",
          "interval",
          "created_at",
          "collection_id",
        ],
        download_history: [
          "id",
          "title",
          "source_url",
          "finished_at",
          "status",
          "video_id",
          "subscription_id",
          "task_id",
        ],
        video_downloads: [
          "id",
          "source_video_id",
          "source_url",
          "platform",
          "video_id",
          "status",
          "downloaded_at",
        ],
        settings: ["key", "value"],
      };

      vi.mocked(Database as any).mockImplementation(function () {
        return createSourceDbHandle(sourceTables, sourceColumns);
      });
      vi.mocked(sqlite.prepare as any).mockImplementation(
        createSqlitePrepareMock(targetTables, targetColumns)
      );

      const summary = databaseBackupService.mergeDatabase(
        Buffer.from("sqlite-bytes")
      );

      expect(summary).toEqual({
        videos: { merged: 1, skipped: 1 },
        collections: { merged: 1, skipped: 1 },
        collectionLinks: { merged: 1, skipped: 1 },
        subscriptions: { merged: 1, skipped: 1 },
        downloadHistory: { merged: 1, skipped: 1 },
        videoDownloads: { merged: 1, skipped: 1 },
        tags: { merged: 2, skipped: 1 },
        favoriteCollections: { merged: 0, skipped: 0 },
        favoriteAuthors: { merged: 0, skipped: 0 },
        authorProfiles: { merged: 0, skipped: 0 },
      });
      // Merged videos bypass videoMutations, so the merge itself must move
      // list ETags and the federation export revision.
      expect(bumpVideosListRevision).toHaveBeenCalledTimes(1);
      expect(sqlite.transaction).toHaveBeenCalledTimes(1);
      expect(invalidateSettingsCache).toHaveBeenCalledTimes(1);
      expect(fs.copyFileSync).toHaveBeenCalledTimes(1);
    });

    it("only merges favorites whose owner resolves on the target", () => {
      const sourceTables = {
        collections: [
          {
            id: "source-collection",
            name: "Watch Later",
            title: "Watch Later",
            created_at: "2024-01-01T00:00:00.000Z",
          },
        ],
        favorite_collections: [
          // Shared owner sentinel: always resolvable across instances.
          { user_id: "__admin__", collection_id: "source-collection" },
          // Visitor whose durable users.id also exists on the target.
          { user_id: "visitor-known", collection_id: "source-collection" },
          // Visitor with no matching target user: unmappable, must be skipped.
          { user_id: "visitor-orphan", collection_id: "source-collection" },
        ],
        favorite_authors: [
          { user_id: "__admin__", author: "Owner Author" },
          { user_id: "visitor-orphan", author: "Orphan Author" },
        ],
      };

      const sourceColumns = {
        collections: ["id", "name", "title", "created_at"],
        favorite_collections: ["user_id", "collection_id"],
        favorite_authors: ["user_id", "author"],
      };

      const targetTables = {
        collections: [
          {
            id: "target-collection",
            name: "Watch Later",
            title: "Watch Later",
          },
        ],
        users: [{ id: "visitor-known" }],
        favorite_collections: [],
        favorite_authors: [],
      };

      const targetColumns = {
        collections: ["id", "name", "title", "created_at"],
        users: ["id"],
        favorite_collections: ["user_id", "collection_id"],
        favorite_authors: ["user_id", "author"],
      };

      vi.mocked(Database as any).mockImplementation(function () {
        return createSourceDbHandle(sourceTables, sourceColumns);
      });
      vi.mocked(sqlite.prepare as any).mockImplementation(
        createSqlitePrepareMock(targetTables, targetColumns)
      );

      const summary = databaseBackupService.mergeDatabase(
        Buffer.from("sqlite-bytes")
      );

      // sentinel + known visitor merge; the orphaned visitor is skipped.
      expect(summary.favoriteCollections).toEqual({ merged: 2, skipped: 1 });
      expect(summary.favoriteAuthors).toEqual({ merged: 1, skipped: 1 });
    });

    it("does not deduplicate videos by local path across instances", () => {
      const sourceTables = {
        videos: [
          {
            id: "source-video-path-only",
            title: "Imported Local Video",
            source_url: null,
            video_path: "/videos/shared.mp4",
            created_at: "2024-01-03T00:00:00.000Z",
          },
        ],
      };

      const targetTables = {
        videos: [
          {
            id: "target-video-path-only",
            source_url: null,
            video_path: "/videos/shared.mp4",
          },
        ],
        settings: [],
      };

      const videoInsertRun = vi.fn(() => ({ changes: 1 }));
      vi.mocked(Database as any).mockImplementation(function () {
        return createSourceDbHandle(sourceTables, {
          videos: ["id", "title", "source_url", "video_path", "created_at"],
        });
      });
      vi.mocked(sqlite.prepare as any).mockImplementation((sql: string) => {
        if (sql === "SELECT id, source_url AS source_url, media_type AS media_type FROM videos") {
          return createStatement({ allResult: targetTables.videos });
        }

        if (sql.includes("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1")) {
          return {
            all: vi.fn(),
            run: vi.fn(),
            get: vi.fn((tableName: string) =>
              tableName === "videos" || tableName === "settings"
                ? { 1: 1 }
                : undefined
            ),
          };
        }

        if (sql === 'PRAGMA table_info("videos")') {
          return createStatement({
            allResult: [
              { name: "id" },
              { name: "title" },
              { name: "source_url" },
              { name: "video_path" },
              { name: "created_at" },
            ],
          });
        }

        if (sql === 'PRAGMA table_info("settings")') {
          return createStatement({
            allResult: [
              { name: "key" },
              { name: "value" },
            ],
          });
        }

        if (sql.startsWith('INSERT INTO "videos"')) {
          return {
            all: vi.fn(() => []),
            get: vi.fn(),
            run: videoInsertRun,
          };
        }

        if (sql === "SELECT value FROM settings WHERE key = 'tags' LIMIT 1") {
          return createStatement({ getResult: undefined });
        }

        return createStatement();
      });

      const summary = databaseBackupService.mergeDatabase(
        Buffer.from("sqlite-bytes")
      );

      expect(summary.videos).toEqual({ merged: 1, skipped: 0 });
      expect(videoInsertRun).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "source-video-path-only",
          video_path: "/videos/shared.mp4",
        })
      );
    });

    it("keeps audio and video items sharing a source_url as separate library entries", () => {
      const sourceTables = {
        videos: [
          {
            id: "source-video",
            title: "Video",
            source_url: "https://example.com/watch/1",
            media_type: "video",
            created_at: "2024-01-01T00:00:00.000Z",
          },
          {
            id: "source-audio",
            title: "Audio",
            source_url: "https://example.com/watch/1",
            media_type: "audio",
            created_at: "2024-01-02T00:00:00.000Z",
          },
        ],
      };

      const targetTables = {
        videos: [
          {
            id: "target-video",
            source_url: "https://example.com/watch/1",
            media_type: "video",
          },
        ],
        settings: [],
      };

      const videoInsertRun = vi.fn(() => ({ changes: 1 }));
      vi.mocked(Database as any).mockImplementation(function () {
        return createSourceDbHandle(sourceTables, {
          videos: ["id", "title", "source_url", "media_type", "created_at"],
        });
      });
      vi.mocked(sqlite.prepare as any).mockImplementation((sql: string) => {
        if (
          sql ===
          "SELECT id, source_url AS source_url, media_type AS media_type FROM videos"
        ) {
          return createStatement({ allResult: targetTables.videos });
        }

        if (sql.includes("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1")) {
          return {
            all: vi.fn(),
            run: vi.fn(),
            get: vi.fn((tableName: string) =>
              tableName === "videos" || tableName === "settings"
                ? { 1: 1 }
                : undefined
            ),
          };
        }

        if (sql === 'PRAGMA table_info("videos")') {
          return createStatement({
            allResult: [
              { name: "id" },
              { name: "title" },
              { name: "source_url" },
              { name: "media_type" },
              { name: "created_at" },
            ],
          });
        }

        if (sql === 'PRAGMA table_info("settings")') {
          return createStatement({
            allResult: [{ name: "key" }, { name: "value" }],
          });
        }

        if (sql.startsWith('INSERT INTO "videos"')) {
          return { all: vi.fn(() => []), get: vi.fn(), run: videoInsertRun };
        }

        if (sql === "SELECT value FROM settings WHERE key = 'tags' LIMIT 1") {
          return createStatement({ getResult: undefined });
        }

        return createStatement();
      });

      const summary = databaseBackupService.mergeDatabase(
        Buffer.from("sqlite-bytes")
      );

      // The video matches the existing row (skipped); the audio for the same URL
      // is a distinct item and must be inserted, not dropped.
      expect(summary.videos).toEqual({ merged: 1, skipped: 1 });
      expect(videoInsertRun).toHaveBeenCalledTimes(1);
      expect(videoInsertRun).toHaveBeenCalledWith(
        expect.objectContaining({ id: "source-audio", media_type: "audio" })
      );
    });

    it("rejects databases without compatible tables", () => {
      vi.mocked(Database as any).mockImplementation(function () {
        return createSourceDbHandle({});
      });

      expect(() =>
        databaseBackupService.mergeDatabase(Buffer.from("sqlite-bytes"))
      ).toThrow("compatible MyTube tables");
      expect(logger.error).toHaveBeenCalledWith(
        "Database merge failed:",
        expect.any(Error)
      );
    });
  });

  describe("previewMergeDatabase", () => {
    it("summarizes the merge without mutating current data", () => {
      const sourceTables = {
        videos: [
          {
            id: "source-video-existing",
            title: "Existing Source Video",
            source_url: "https://example.com/watch/existing",
            tags: JSON.stringify(["video-tag", "shared"]),
          },
          {
            id: "source-video-new",
            title: "New Source Video",
            source_url: "https://example.com/watch/new",
            tags: JSON.stringify(["video-tag", "imported"]),
          },
        ],
        settings: [
          {
            key: "tags",
            value: JSON.stringify(["shared", "settings-tag"]),
          },
        ],
      };

      const sourceColumns = {
        videos: ["id", "title", "source_url", "tags"],
        settings: ["key", "value"],
      };

      const targetTables = {
        videos: [
          {
            id: "video-existing",
            source_url: "https://example.com/watch/existing",
          },
        ],
        settings: [
          {
            key: "tags",
            value: JSON.stringify(["shared"]),
          },
        ],
      };

      const targetColumns = {
        videos: ["id", "title", "source_url"],
        settings: ["key", "value"],
      };

      vi.mocked(Database as any).mockImplementation(function () {
        return createSourceDbHandle(sourceTables, sourceColumns);
      });
      vi.mocked(sqlite.prepare as any).mockImplementation(
        createSqlitePrepareMock(targetTables, targetColumns)
      );

      const summary = databaseBackupService.previewMergeDatabase(
        Buffer.from("sqlite-bytes")
      );

      expect(summary).toEqual({
        videos: { merged: 1, skipped: 1 },
        collections: { merged: 0, skipped: 0 },
        collectionLinks: { merged: 0, skipped: 0 },
        subscriptions: { merged: 0, skipped: 0 },
        downloadHistory: { merged: 0, skipped: 0 },
        videoDownloads: { merged: 0, skipped: 0 },
        tags: { merged: 3, skipped: 1 },
        favoriteCollections: { merged: 0, skipped: 0 },
        favoriteAuthors: { merged: 0, skipped: 0 },
        authorProfiles: { merged: 0, skipped: 0 },
      });
      expect(sqlite.transaction).not.toHaveBeenCalled();
      expect(fs.copyFileSync).not.toHaveBeenCalled();
      expect(invalidateSettingsCache).not.toHaveBeenCalled();
    });
  });

  describe("getLastBackupInfo", () => {
    it("returns exists=false when no backup files are present", () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue(["readme.txt"]);

      expect(databaseBackupService.getLastBackupInfo()).toEqual({ exists: false });
    });

    it("returns latest backup file by mtime", () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-old.db.backup",
        "mytube-backup-new.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockImplementation((targetPath: string) => {
        // Match the filename, not the whole path: a bare includes("old") also
        // matches any temp directory under /var/folders, which made this
        // depend on where the data directory happened to live.
        if (path.basename(String(targetPath)).includes("-old.")) {
          return { mtimeMs: 100 };
        }
        return { mtimeMs: 900 };
      });

      const result = databaseBackupService.getLastBackupInfo();

      expect(result).toEqual({
        exists: true,
        filename: "mytube-backup-new.db.backup",
        timestamp: "new",
      });
      expect(resolveSafePath).toHaveBeenCalled();
    });
  });

  describe("restoreFromLastBackup", () => {
    it("throws when no backups are available", async () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([]);

      await expect(
        databaseBackupService.restoreFromLastBackup()
      ).rejects.toThrow("Backup database file not found");
    });

    it("throws when backup path is unsafe", async () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-unsafe.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 500 });
      vi.mocked(isPathWithinDirectory as any).mockImplementation(
        (candidate: string) => !candidate.includes("unsafe")
      );

      await expect(
        databaseBackupService.restoreFromLastBackup()
      ).rejects.toThrow("Invalid backup file path");
    });

    it("throws when backup file is not a valid sqlite database", async () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-corrupt.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 500 });
      vi.mocked(Database as any).mockImplementation(function () {
        throw new Error("corrupt");
      });

      await expect(
        databaseBackupService.restoreFromLastBackup()
      ).rejects.toThrow("Invalid database file");
    });

    it("restores from latest backup and reinitializes DB", async () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-ok.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 500 });

      await databaseBackupService.restoreFromLastBackup();

      expect(fs.copyFileSync).toHaveBeenCalledTimes(2);
      expect(sqlite.close).toHaveBeenCalledTimes(2);
      expect(reinitDb).toHaveBeenCalledTimes(1);
      expect(invalidateUserCache).toHaveBeenCalledTimes(1);
      // Restored DB is migrated up to schema (journal recorded), skipping the
      // legacy JSON data migration so it cannot overwrite the restored backup.
      expect(runMigrations).toHaveBeenCalledTimes(1);
      expect(runMigrations).toHaveBeenCalledWith({
        skipLegacyDataMigration: true,
      });
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Database file restored successfully")
      );
      expectBumpsAroundMigrations();
      expectQuarantineAroundMigrations();
      expect(reconcileVariantsSafely).toHaveBeenCalledTimes(1);
      expect(reconcileVariantsSafely).toHaveBeenCalledWith({ cancelJobs: true });
    });

    it("moves the list revision even when migrating the restored file fails", async () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-ok.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 500 });
      vi.mocked(runMigrations).mockRejectedValueOnce(new Error("migration failed"));

      await expect(databaseBackupService.restoreFromLastBackup()).rejects.toThrow(
        "migration failed"
      );

      // Clients may have read the restored file meanwhile, so the list still
      // moves; then the pre-restore database goes back, as for an import, so
      // its unsuspended federation credentials are not left live.
      expectBumpsAroundMigrations();
      expect(reinitDb).toHaveBeenCalledTimes(2);
      expect(logger.info).toHaveBeenCalledWith(
        "Restored database from backup after failed restore"
      );
      // Quarantined before the migration could yield; never left usable.
      expect(suspendUsableFederationTokens).toHaveBeenCalledTimes(1);
      expect(vi.mocked(suspendUsableFederationTokens).mock.invocationCallOrder[0]).toBeLessThan(
        vi.mocked(runMigrations).mock.invocationCallOrder[0]
      );
    });

    it("rolls the restore back when restored tokens cannot be suspended", async () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-ok.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 500 });
      vi.mocked(suspendUsableFederationTokens)
        .mockImplementationOnce(() => 0)
        .mockImplementationOnce(() => {
          throw new Error("no such table: federation_tokens");
        });

      await expect(databaseBackupService.restoreFromLastBackup()).rejects.toThrow(
        "no such table: federation_tokens"
      );

      expect(logger.info).toHaveBeenCalledWith(
        "Restored database from backup after failed restore"
      );
      expect(reinitDb).toHaveBeenCalledTimes(2);
    });

    it.each([
      ["copying the backup", () => {
        let copyCall = 0;
        vi.mocked(fs.copyFileSync as any).mockImplementation(() => {
          copyCall += 1;
          // The first copy is the pre-restore safety backup.
          if (copyCall === 2) throw new Error("restore step failed");
        });
      }],
      ["reconnecting to the restored file", () => {
        vi.mocked(reinitDb).mockImplementationOnce(() => {
          throw new Error("restore step failed");
        });
      }],
    ])("moves the list revision when %s fails", async (_step, arrange) => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-ok.db.backup",
      ]);
      vi.mocked(fs.statSync as any).mockReturnValue({ mtimeMs: 500 });
      arrange();

      await expect(databaseBackupService.restoreFromLastBackup()).rejects.toThrow(
        "restore step failed"
      );

      // The restored file may be live (a later request can reopen it).
      expect(bumpVideosListRevision).toHaveBeenCalledTimes(1);
      expect(runMigrations).not.toHaveBeenCalled();
    });
  });

  describe("cleanupBackupDatabases", () => {
    it("deletes backups and records failures", () => {
      vi.mocked(fs.readdirSync as any).mockReturnValue([
        "mytube-backup-a.db.backup",
        "mytube-backup-b.db.backup",
        "note.txt",
      ]);
      vi.mocked(fs.unlinkSync as any)
        .mockImplementationOnce(() => undefined)
        .mockImplementationOnce(() => {
          throw new Error("permission denied");
        });

      const result = databaseBackupService.cleanupBackupDatabases();

      expect(result.deleted).toBe(1);
      expect(result.failed).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain("Failed to delete mytube-backup-b.db.backup");
    });

    it("throws when listing directory fails", () => {
      vi.mocked(fs.readdirSync as any).mockImplementation(() => {
        throw new Error("disk error");
      });

      expect(() => databaseBackupService.cleanupBackupDatabases()).toThrow(
        "disk error"
      );
      expect(logger.error).toHaveBeenCalledWith(
        "Error cleaning up backup databases:",
        expect.any(Error)
      );
    });
  });
});
