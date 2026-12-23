import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { afterAll, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ db: undefined as any }));
vi.mock('../../../db', () => ({
  get db() {
    return mocks.db;
  },
}));

import { getCollectionVideoPaths } from '../../../services/storageService/collectionRepository';

const sqlite = new Database(':memory:');
afterAll(() => sqlite.close());

it('returns the stored paths of the members of one collection', () => {
  sqlite.exec(`
    CREATE TABLE videos (id text PRIMARY KEY, video_path text);
    CREATE TABLE collection_videos (collection_id text, video_id text, "order" integer);
    INSERT INTO videos VALUES ('a', '/videos/a.mp4'), ('b', NULL), ('c', '/videos/c.mp4');
    INSERT INTO collection_videos VALUES ('one', 'a', 1), ('one', 'b', 2), ('two', 'c', 1);
  `);
  mocks.db = drizzle(sqlite);

  expect(getCollectionVideoPaths('one').sort()).toEqual(['', '/videos/a.mp4']);
  expect(getCollectionVideoPaths('missing')).toEqual([]);
});
