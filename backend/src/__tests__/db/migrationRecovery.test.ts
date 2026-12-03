import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";
import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, describe, expect, it } from "vitest";
import { ROOT_DIR } from "../../config/paths";
import { db, sqlite } from "../../db";
import { runMigrations } from "../../db/migrate";
import { applyPendingMigrationsOverExistingSchema } from "../../db/migrationRecovery";
import {
  ensureAuthorProfilesTable,
  ensureFavoritesTables,
  ensureFederationTables,
  ensureGestureCredentialTable,
  ensureVideoAutoTagsColumn,
  ensureVisitorUsersTable,
  migrateColumnsAndTables,
  migrateTagsColumn,
} from "../../services/storageService/migrations/schemaMigrations";
import { migrateStatisticsSchema } from "../../services/storageService/migrations/statisticsSchema";

// runMigrations reads the same folder.
const migrationsFolder = path.join(ROOT_DIR, "drizzle");

const CREATE_MIGRATIONS_TABLE = `CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at numeric
)`;

function journalTags(folder: string): string[] {
  const journal = JSON.parse(
    fs.readFileSync(path.join(folder, "meta", "_journal.json"), "utf8")
  ) as { entries: Array<{ tag: string }> };
  return journal.entries.map((entry) => entry.tag);
}

function recordedMigrations(
  database: Database.Database
): Array<{ hash: string; created_at: number }> {
  return database
    .prepare(`SELECT hash, created_at FROM "__drizzle_migrations" ORDER BY created_at`)
    .all() as Array<{ hash: string; created_at: number }>;
}

type ColumnShape = {
  type: string;
  notnull: number;
  dflt_value: string | null;
  pk: number;
};

/** Tables with their columns, and index names, as SQLite reports them. */
function describeSchema(database: Database.Database) {
  const tables = database
    .prepare(
      `SELECT name FROM sqlite_master
        WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != '__drizzle_migrations'`
    )
    .all() as Array<{ name: string }>;
  const columns: Record<string, Record<string, ColumnShape>> = {};
  for (const { name } of tables) {
    const info = database.prepare(`PRAGMA table_info("${name}")`).all() as Array<
      ColumnShape & { name: string }
    >;
    columns[name] = Object.fromEntries(
      info.map((column) => [
        column.name,
        {
          type: column.type.toLowerCase(),
          notnull: column.notnull,
          dflt_value: column.dflt_value,
          pk: column.pk,
        },
      ])
    );
  }
  const indexes = (
    database
      .prepare(
        `SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%'`
      )
      .all() as Array<{ name: string }>
  ).map((index) => index.name);
  return { columns, indexes };
}

/**
 * The database of a long-running install that never got past 0013: 0000-0013
 * applied and recorded, then every boot since ran drizzle (which rolled back),
 * the self-heals in runMigrations, and initializeStorage's self-heals - one of
 * which added subscriptions.download_shorts, the column 0014 adds again.
 */
function buildStuckInstall(): void {
  const tags = journalTags(migrationsFolder);
  const migrations = readMigrationFiles({ migrationsFolder });
  const through0013 = tags.indexOf("0013_playlist_subscription") + 1;

  sqlite.exec(CREATE_MIGRATIONS_TABLE);
  const record = sqlite.prepare(
    `INSERT INTO "__drizzle_migrations" ("hash", "created_at") VALUES (?, ?)`
  );
  for (const migration of migrations.slice(0, through0013)) {
    for (const statement of migration.sql) {
      sqlite.prepare(statement).run();
    }
    record.run(migration.hash, migration.folderMillis);
  }

  ensureVideoAutoTagsColumn();
  ensureVisitorUsersTable();
  ensureFavoritesTables();
  ensureGestureCredentialTable();
  ensureAuthorProfilesTable();
  ensureFederationTables();
  migrateTagsColumn();
  migrateColumnsAndTables();
  migrateStatisticsSchema();
}

describe("recovering migrations drizzle rolled back", () => {
  it("brings an install stuck at 0013 up to date, so later boots migrate normally", async () => {
    buildStuckInstall();
    const before = recordedMigrations(sqlite);
    const lastRecorded = before[before.length - 1].created_at;
    expect(() => migrate(db, { migrationsFolder })).toThrow(
      expect.objectContaining({
        cause: expect.objectContaining({
          message: "duplicate column name: download_shorts",
        }),
      })
    );
    expect(recordedMigrations(sqlite)).toEqual(before);

    await runMigrations({ skipLegacyDataMigration: true });

    // Every migration a working migrate() would have applied - and none of
    // the out-of-order ones dated before 0013 (0015), which it skips.
    const expected = readMigrationFiles({ migrationsFolder })
      .filter((migration) => migration.folderMillis > lastRecorded)
      .map((migration) => ({
        hash: migration.hash,
        created_at: migration.folderMillis,
      }));
    expect(expected.length).toBeGreaterThan(20);
    expect(recordedMigrations(sqlite)).toEqual([...before, ...expected]);

    // The next boot finds nothing pending.
    expect(() => migrate(db, { migrationsFolder })).not.toThrow();
    expect(recordedMigrations(sqlite)).toHaveLength(before.length + expected.length);

    const clean = new Database(":memory:");
    migrate(drizzle(clean), { migrationsFolder });
    const cleanSchema = describeSchema(clean);
    clean.close();
    const recoveredSchema = describeSchema(sqlite);

    // Everything a clean migrate creates, with the same definitions. The
    // self-heals add a few columns and indexes no migration defines; a clean
    // install gets those too, from initializeStorage.
    expect(Object.keys(recoveredSchema.columns).sort()).toEqual(
      Object.keys(cleanSchema.columns).sort()
    );
    for (const [table, columns] of Object.entries(cleanSchema.columns)) {
      expect({ table, columns: recoveredSchema.columns[table] }).toEqual({
        table,
        columns: expect.objectContaining(columns),
      });
    }
    expect(recoveredSchema.indexes).toEqual(
      expect.arrayContaining(cleanSchema.indexes)
    );
  });

  describe("with a statement that fails for another reason", () => {
    let folder: string | undefined;

    afterEach(() => {
      if (folder) fs.rmSync(folder, { recursive: true, force: true });
      folder = undefined;
    });

    function writeMigrations(files: Record<string, string>): string {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytube-migrations-"));
      fs.mkdirSync(path.join(dir, "meta"));
      const entries = Object.keys(files).map((tag, idx) => ({
        idx,
        version: "6",
        when: 1_000 + idx,
        tag,
        breakpoints: true,
      }));
      fs.writeFileSync(
        path.join(dir, "meta", "_journal.json"),
        JSON.stringify({ version: "7", dialect: "sqlite", entries })
      );
      for (const [tag, sql] of Object.entries(files)) {
        fs.writeFileSync(path.join(dir, `${tag}.sql`), sql);
      }
      return dir;
    }

    it("applies and records nothing, so no later boot skips a migration", () => {
      folder = writeMigrations({
        "0000_base": "CREATE TABLE `items` (`id` text PRIMARY KEY NOT NULL);",
        "0001_add": [
          "ALTER TABLE `items` ADD `label` text;",
          "CREATE TABLE `tags` (`id` text PRIMARY KEY NOT NULL);",
        ].join("--> statement-breakpoint\n"),
        "0002_broken": "INSERT INTO `missing` VALUES (1);",
      });
      const database = new Database(":memory:");
      const [base] = readMigrationFiles({ migrationsFolder: folder });
      database.exec(CREATE_MIGRATIONS_TABLE);
      database.exec(base.sql[0]);
      database
        .prepare(`INSERT INTO "__drizzle_migrations" ("hash", "created_at") VALUES (?, ?)`)
        .run(base.hash, base.folderMillis);
      database.exec("ALTER TABLE items ADD COLUMN label TEXT");

      expect(() =>
        applyPendingMigrationsOverExistingSchema(database, folder!)
      ).toThrow("no such table: missing");

      expect(recordedMigrations(database)).toEqual([
        { hash: base.hash, created_at: base.folderMillis },
      ]);
      expect(
        database
          .prepare(`SELECT name FROM sqlite_master WHERE name = 'tags'`)
          .get()
      ).toBeUndefined();
      database.close();
    });
  });
});
