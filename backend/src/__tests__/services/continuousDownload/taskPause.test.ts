import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../db', async () => {
  const { default: Database } = await import('better-sqlite3');
  const { drizzle } = await import('drizzle-orm/better-sqlite3');
  const sqlite = new Database(':memory:');
  sqlite.exec(`
    CREATE TABLE collections (id TEXT PRIMARY KEY, name TEXT);
    CREATE TABLE continuous_download_tasks (
      id TEXT PRIMARY KEY, subscription_id TEXT, collection_id TEXT,
      author_url TEXT NOT NULL, author TEXT NOT NULL, platform TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active', total_videos INTEGER DEFAULT 0,
      downloaded_count INTEGER DEFAULT 0, skipped_count INTEGER DEFAULT 0,
      failed_count INTEGER DEFAULT 0, current_video_index INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL, updated_at INTEGER, completed_at INTEGER,
      error TEXT, download_order TEXT NOT NULL DEFAULT 'dateDesc',
      frozen_video_list_path TEXT
    );
  `);
  return { db: drizzle(sqlite), sqlite };
});
vi.mock('../../../utils/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import * as database from '../../../db';
import { TaskRepository } from '../../../services/continuousDownload/taskRepository';

const sqlite = (database as any).sqlite;

describe('TaskRepository.pauseActiveTask', () => {
  const repository = new TaskRepository();

  const insertTask = (id: string, status: string, error: string | null = null) =>
    sqlite
      .prepare(
        `INSERT INTO continuous_download_tasks
           (id, author_url, author, platform, status, created_at, error)
         VALUES (?, 'url', 'Author', 'YouTube', ?, 1, ?)`
      )
      .run(id, status, error);

  beforeEach(() => {
    sqlite.exec('DELETE FROM continuous_download_tasks');
  });

  it('pauses only that task and reports why until it is resumed', async () => {
    insertTask('a', 'active');
    insertTask('b', 'active');

    await repository.pauseActiveTask('a', {
      code: 'consecutive_failures',
      failureCount: 5,
    });

    const paused = await repository.getTaskById('a');
    expect(paused?.status).toBe('paused');
    expect(paused?.pauseReason).toEqual({
      code: 'consecutive_failures',
      failureCount: 5,
    });
    expect(paused?.planningError).toBeUndefined();
    expect((await repository.getTaskById('b'))?.status).toBe('active');

    await repository.resumeTask('a');

    const resumed = await repository.getTaskById('a');
    expect(resumed?.status).toBe('active');
    expect(resumed?.pauseReason).toBeUndefined();
    expect(resumed?.error).toBeUndefined();
  });

  it.each(['cancelled', 'paused', 'completed'])(
    'leaves a task alone that is already %s',
    async (status) => {
      insertTask('a', status);

      await repository.pauseActiveTask('a', { code: 'rate_limited' });

      const task = await repository.getTaskById('a');
      expect(task?.status).toBe(status);
      expect(task?.pauseReason).toBeUndefined();
    }
  );

  it.each(['not json', 'null', '{"kind":"task_pause","code":"other"}', '{"code":"stalled"}'])(
    'ignores an error text that is not a pause reason: %s',
    async (error) => {
      insertTask('a', 'paused', error);
      expect((await repository.getTaskById('a'))?.pauseReason).toBeUndefined();
    }
  );
});
