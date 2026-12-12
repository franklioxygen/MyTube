import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ db: undefined as any }));

vi.mock("../../../db", () => ({
  get db() {
    return mocks.db;
  },
}));

describe("visitor-visible video queries", () => {
  let sqlite: Database.Database;
  let videoQueries: typeof import("../videoQueries");

  beforeAll(async () => {
    sqlite = new Database(":memory:");
    sqlite.exec(`
      CREATE TABLE videos (id text PRIMARY KEY, author text, visibility integer);
      INSERT INTO videos (id, author, visibility) VALUES
        ('public', 'Public Author', 1),
        ('legacy', 'Legacy Author', NULL),
        ('hidden', 'Hidden Author', 0),
        ('anonymous', NULL, 1),
        ('second', 'Public Author', 1);
    `);
    mocks.db = drizzle(sqlite);
    videoQueries = await import("../videoQueries");
  });

  afterAll(() => sqlite.close());

  it("lists the IDs of public videos, counting a NULL visibility as public", () => {
    expect(videoQueries.getVisitorVisibleVideoIds()).toEqual(
      new Set(["public", "legacy", "anonymous", "second"])
    );
  });

  it("lists each author of a public video once", () => {
    expect(videoQueries.getVisitorVisibleAuthors().sort()).toEqual([
      "Legacy Author",
      "Public Author",
    ]);
  });
});
