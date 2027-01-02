import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// Real in-memory sqlite handed to the self-heal via the mocked db module.
const mocks = vi.hoisted(() => ({ sqlite: undefined as any }));

vi.mock("../../db", () => ({
  get sqlite() {
    return mocks.sqlite;
  },
  db: {},
}));

vi.mock("../../services/storageService/authorCollectionUtils", () => ({
  backfillLegacyCollectionOrigins: vi.fn(),
}));
vi.mock("../../services/storageService/migrations/legacyTwitchDownloads", () => ({
  deduplicateVideoDownloadsBySourceAndPlatform: vi.fn(),
  normalizeLegacyTwitchDownloads: vi.fn(),
}));
vi.mock("../../services/storageService/migrations/dataBackfill", () => ({
  backfillDownloadHistoryMediaTypes: vi.fn(),
  backfillDownloadHistoryVideoIds: vi.fn(),
  populateVideoFileSizes: vi.fn(),
}));

const MIGRATION = path.resolve(__dirname, "../../../drizzle/0035_video_variants.sql");
const VIDEOS_TABLE = "CREATE TABLE videos (id text PRIMARY KEY NOT NULL)";

const describeIndexes = (sqlite: Database.Database) =>
  (sqlite.prepare("PRAGMA index_list(video_variants)").all() as Array<{ name: string; unique: number }>)
    .filter((index) => !index.name.startsWith("sqlite_autoindex"))
    .map((index) => ({
      name: index.name,
      unique: index.unique,
      columns: sqlite.prepare(`PRAGMA index_info(${index.name})`).all(),
    }));

/**
 * drizzle's migrate() rolls back its whole batch at the first failing
 * statement, so on an install that trips an earlier duplicate column,
 * migration 0035 never runs. The self-heal must build the same table.
 */
describe("ensureVideoVariantsTable (migration 0035 self-heal)", () => {
  let migrated: Database.Database;
  let healed: Database.Database;
  let ensureVideoVariantsTable: typeof import("../../services/storageService/migrations/schemaMigrations").ensureVideoVariantsTable;

  beforeAll(async () => {
    migrated = new Database(":memory:");
    migrated.exec(VIDEOS_TABLE);
    for (const statement of fs.readFileSync(MIGRATION, "utf8").split("--> statement-breakpoint")) {
      migrated.exec(statement);
    }

    healed = new Database(":memory:");
    healed.exec(VIDEOS_TABLE);
    mocks.sqlite = healed;
    ({ ensureVideoVariantsTable } = await import(
      "../../services/storageService/migrations/schemaMigrations"
    ));
  });

  afterAll(() => {
    migrated.close();
    healed.close();
  });

  it("matches the migration's columns, index and foreign key, and is idempotent", () => {
    ensureVideoVariantsTable();
    ensureVideoVariantsTable();

    expect(healed.prepare("PRAGMA table_info(video_variants)").all()).toEqual(
      migrated.prepare("PRAGMA table_info(video_variants)").all()
    );
    expect(describeIndexes(healed)).toEqual(describeIndexes(migrated));
    expect(healed.prepare("PRAGMA foreign_key_list(video_variants)").all()).toEqual(
      migrated.prepare("PRAGMA foreign_key_list(video_variants)").all()
    );
  });

  it("enforces one variant per height", () => {
    ensureVideoVariantsTable();
    healed.prepare("INSERT INTO videos (id) VALUES ('v1')").run();
    const insert = healed.prepare(
      `INSERT INTO video_variants
         (id, video_id, height, width, container, file_name, file_size, source_fingerprint, created_at)
       VALUES (?, 'v1', 720, 1280, 'mp4', '720p.mp4', 1, 'fp', 0)`
    );
    insert.run("a");

    expect(() => insert.run("b")).toThrow(/UNIQUE constraint/);
  });
});

describe("ensureVideoSourcesTable (migration 0037 self-heal)", () => {
  it("builds the same table as the migration, and is idempotent", async () => {
    const migrated = new Database(":memory:");
    const healed = new Database(":memory:");
    migrated.exec(VIDEOS_TABLE);
    healed.exec(VIDEOS_TABLE);
    const migration = path.resolve(__dirname, "../../../drizzle/0037_video_sources.sql");
    for (const statement of fs.readFileSync(migration, "utf8").split("--> statement-breakpoint")) {
      migrated.exec(statement);
    }
    mocks.sqlite = healed;
    const { ensureVideoSourcesTable } = await import("../../services/storageService/migrations/schemaMigrations");
    ensureVideoSourcesTable();
    ensureVideoSourcesTable();

    for (const pragma of ["table_info(video_sources)", "foreign_key_list(video_sources)", "index_info(video_sources_video_hash_uidx)"]) {
      const expected = migrated.prepare(`PRAGMA ${pragma}`).all();
      expect(expected.length).toBeGreaterThan(0);
      expect(healed.prepare(`PRAGMA ${pragma}`).all()).toEqual(expected);
    }
    migrated.close();
    healed.close();
  });
});
