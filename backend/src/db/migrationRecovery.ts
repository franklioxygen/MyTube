import type Database from "better-sqlite3";
import { readMigrationFiles } from "drizzle-orm/migrator";

const MIGRATIONS_TABLE = "__drizzle_migrations";

// What SQLite says when a statement would create a column, table or index that
// is already there. It says it while preparing the statement, so nothing of
// that statement has run and the transaction around it is untouched.
const EXISTING_SCHEMA_OBJECT_MESSAGE =
  /^(duplicate column name: .+|(table|index|view|trigger) .+ already exists)$/;

function matchesExistingSchemaObject(candidate: unknown): boolean {
  const error = candidate as { code?: unknown; message?: unknown } | undefined;
  return (
    error?.code === "SQLITE_ERROR" &&
    typeof error.message === "string" &&
    EXISTING_SCHEMA_OBJECT_MESSAGE.test(error.message)
  );
}

/**
 * True for a SQLite error, or a drizzle error wrapping one, that only says the
 * statement's column, table or index already exists.
 */
export function isExistingSchemaObjectError(error: unknown): boolean {
  return (
    matchesExistingSchemaObject(error) ||
    matchesExistingSchemaObject((error as { cause?: unknown } | undefined)?.cause)
  );
}

export interface PendingMigrationsResult {
  /** Migrations applied and recorded in __drizzle_migrations. */
  applied: number;
  /** SQLite's message for each statement skipped because its object existed. */
  skipped: string[];
}

/**
 * Apply the migrations drizzle's migrate() just rolled back, skipping only the
 * statements whose column, table or index already exists, and record each one
 * exactly as drizzle does.
 *
 * drizzle runs every pending migration in one transaction. When a runtime
 * self-heal has already added a column that a pending migration adds again,
 * that one statement rolls the whole batch back - on every boot, so nothing
 * after it is ever recorded. Recording the batch here lets later boots
 * migrate normally.
 */
export function applyPendingMigrationsOverExistingSchema(
  sqlite: Database.Database,
  migrationsFolder: string
): PendingMigrationsResult {
  const migrations = readMigrationFiles({ migrationsFolder });
  const last = sqlite
    .prepare(
      `SELECT created_at FROM "${MIGRATIONS_TABLE}" ORDER BY created_at DESC LIMIT 1`
    )
    .get() as { created_at: unknown } | undefined;

  // drizzle's own rule: pending means newer than the newest recorded
  // created_at, not missing from the table. 0004 and 0015 are dated before
  // their neighbours, so installs that were already past them never ran them;
  // this run must not apply anything a successful migrate() would not.
  const pending = migrations.filter(
    (migration) =>
      last === undefined || Number(last.created_at) < migration.folderMillis
  );
  const record = sqlite.prepare(
    `INSERT INTO "${MIGRATIONS_TABLE}" ("hash", "created_at") VALUES (?, ?)`
  );
  const skipped: string[] = [];

  // One transaction, as in migrate(): stopping part way must not record a
  // newer created_at ahead of a migration that never ran, because every later
  // boot would then skip that migration for good.
  sqlite.transaction(() => {
    for (const migration of pending) {
      for (const statement of migration.sql) {
        try {
          sqlite.prepare(statement).run();
        } catch (error) {
          if (!isExistingSchemaObjectError(error)) {
            throw error;
          }
          skipped.push((error as Error).message);
        }
      }
      record.run(migration.hash, migration.folderMillis);
    }
  })();

  return { applied: pending.length, skipped };
}
