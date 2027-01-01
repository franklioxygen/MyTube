import { randomInt } from 'crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskProcessor } from '../../../services/continuousDownload/taskProcessor';
import { TaskRepository } from '../../../services/continuousDownload/taskRepository';
import { ContinuousDownloadTask } from '../../../services/continuousDownload/types';
import { VideoUrlFetcher } from '../../../services/continuousDownload/videoUrlFetcher';
import * as downloadService from '../../../services/downloadService';
import * as storageService from '../../../services/storageService';
import { subscriptionService } from '../../../services/subscriptionService';
import { YtDlpExecutionError } from '../../../utils/ytdlp/execute';

// Mock dependencies
vi.mock('crypto', async (importOriginal) => {
  const actual = await importOriginal<typeof import('crypto')>();
  return { ...actual, randomInt: vi.fn(actual.randomInt) };
});
vi.mock('../../../services/continuousDownload/taskRepository');
vi.mock('../../../services/continuousDownload/videoUrlFetcher');
vi.mock('../../../services/downloadService');
vi.mock('../../../services/storageService');
vi.mock('../../../services/subscriptionService', () => ({
  subscriptionService: {
    clearVideoCursorIfUnchanged: vi.fn().mockResolvedValue(true),
  },
}));
vi.mock('../../../utils/logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

describe('TaskProcessor', () => {
  let taskProcessor: TaskProcessor;
  let mockTaskRepository: any;
  let mockVideoUrlFetcher: any;

  const mockTask: ContinuousDownloadTask = {
    id: 'task-1',
    author: 'Test Author',
    authorUrl: 'https://youtube.com/channel/test',
    platform: 'YouTube',
    status: 'active',
    createdAt: Date.now(),
    currentVideoIndex: 0,
    totalVideos: 0,
    downloadedCount: 0,
    skippedCount: 0,
    failedCount: 0,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockTaskRepository = {
      getTaskById: vi.fn().mockResolvedValue(mockTask),
      getTaskStatus: vi.fn().mockResolvedValue('active'),
      updateTotalVideos: vi.fn().mockResolvedValue(undefined),
      updateProgress: vi.fn().mockResolvedValue(undefined),
      completeTask: vi.fn().mockResolvedValue(undefined),
      pauseActiveTask: vi.fn().mockResolvedValue(undefined),
      getSubscriptionForTask: vi.fn().mockResolvedValue(null),
    };

    mockVideoUrlFetcher = {
      getAllVideoUrls: vi.fn().mockResolvedValue([]),
      getVideoUrlsIncremental: vi.fn().mockResolvedValue([]),
      getVideoCount: vi.fn().mockResolvedValue(0),
    };

    taskProcessor = new TaskProcessor(
      mockTaskRepository as unknown as TaskRepository,
      mockVideoUrlFetcher as unknown as VideoUrlFetcher
    );

    // Mock storageService methods needed for waitForDownloadSlot
    (storageService.getSettings as any).mockReturnValue({ maxConcurrentDownloads: 3 });
    (storageService.getDownloadStatus as any).mockReturnValue({ activeDownloads: [] });
  });

  it('should initialize total videos and process all urls for non-incremental task', async () => {
    const videoUrls = ['http://vid1', 'http://vid2'];
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({ 
        videoData: { id: 'v1', title: 'Video 1', videoPath: '/tmp/1', thumbnailPath: '/tmp/t1' } 
    });
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);

    await taskProcessor.processTask({ ...mockTask });

    expect(mockVideoUrlFetcher.getAllVideoUrls).toHaveBeenCalledWith(mockTask.authorUrl, mockTask.platform, null);
    expect(mockTaskRepository.updateTotalVideos).toHaveBeenCalledWith(mockTask.id, 2);
    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledTimes(2);
    expect(mockTaskRepository.getTaskStatus).toHaveBeenCalledTimes(1);
    expect(mockTaskRepository.completeTask).toHaveBeenCalledWith(mockTask.id);
  });

  it('records an audio download as audio, so Download Again keeps its mode', async () => {
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(['http://vid1']);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
        videoData: {
          id: 'a1', title: 'Audio 1', mediaType: 'audio',
          incompleteDownloadNote: { kind: 'incomplete_download', skippedFragments: 1, gaps: [] },
        }
    });
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);

    await taskProcessor.processTask({ ...mockTask });

    expect(storageService.addDownloadHistoryItem).toHaveBeenCalledWith(expect.objectContaining({
        status: 'success',
        videoId: 'a1',
        mediaType: 'audio',
        incompleteDownloadNote: { kind: 'incomplete_download', skippedFragments: 1, gaps: [] },
    }));
  });

  it('should skip videos that already exist', async () => {
    const videoUrls = ['http://vid1'];
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);
    (storageService.getVideoBySourceUrl as any).mockReturnValue({ id: 'existing-id' });

    await taskProcessor.processTask({ ...mockTask });

    expect(downloadService.downloadYouTubeVideo).not.toHaveBeenCalled();
    expect(storageService.addVideoToCollection).not.toHaveBeenCalled();
    expect(mockTaskRepository.updateProgress).toHaveBeenCalledWith(mockTask.id, expect.objectContaining({
        skippedCount: 1,
        currentVideoIndex: 1
    }));
  });

  it('adds a video that already exists to the playlist collection without moving its files', async () => {
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(['http://vid1', 'http://vid2']);
    (storageService.getVideoBySourceUrl as any).mockImplementation((url: string) => ({
      id: url === 'http://vid1' ? 'existing-1' : 'existing-2',
    }));
    // A link that fails must not stop the task.
    (storageService.addVideoToCollection as any).mockImplementationOnce(() => {
      throw new Error('database is locked');
    });

    await taskProcessor.processTask({ ...mockTask, collectionId: 'col-1' });

    expect((storageService.addVideoToCollection as any).mock.calls).toEqual([
      ['col-1', 'existing-1', { moveFiles: false }],
      ['col-1', 'existing-2', { moveFiles: false }],
    ]);
    expect(downloadService.downloadYouTubeVideo).not.toHaveBeenCalled();
    expect(mockTaskRepository.updateProgress).toHaveBeenLastCalledWith(mockTask.id, expect.objectContaining({
        skippedCount: 2,
        failedCount: 0,
        currentVideoIndex: 2
    }));
    expect(mockTaskRepository.completeTask).toHaveBeenCalledWith(mockTask.id);
  });

  it('should handle download errors gracefully', async () => {
    const videoUrls = ['http://vid1'];
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockRejectedValue(new Error('Download failed'));

    await taskProcessor.processTask({ ...mockTask });

    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalled();
    expect(storageService.addDownloadHistoryItem).toHaveBeenCalledWith(expect.objectContaining({
        status: 'failed',
        error: 'Download failed'
    }));
    expect(mockTaskRepository.updateProgress).toHaveBeenCalledWith(mockTask.id, expect.objectContaining({
        failedCount: 1,
        currentVideoIndex: 1
    }));
  });

  it('puts a failed video back in front of its subscription check', async () => {
    // A playlist subscription seeds its cursor to the collection head before
    // this task runs, so a failure here would otherwise leave the cursor past a
    // video nothing downloaded and the check would never look at it again.
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(['http://vid1']);
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockRejectedValue(
      new Error('timed out')
    );

    await taskProcessor.processTask({ ...mockTask, subscriptionId: 'sub-1' });

    expect(subscriptionService.clearVideoCursorIfUnchanged).toHaveBeenCalledWith(
      'sub-1',
      'http://vid1'
    );
  });

  it('leaves the cursor alone for a task with no subscription', async () => {
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(['http://vid1']);
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockRejectedValue(
      new Error('timed out')
    );

    await taskProcessor.processTask({ ...mockTask });

    expect(
      subscriptionService.clearVideoCursorIfUnchanged
    ).not.toHaveBeenCalled();
  });

  it('passes clean playlist source options to playlist downloads', async () => {
    const playlistTask: ContinuousDownloadTask = {
      ...mockTask,
      collectionId: 'col-1',
      playlistName: 'Travel Playlist - Test Author',
    };
    const videoUrls = ['http://vid1'];
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
      videoData: {
        id: 'v1',
        title: 'Video 1',
        videoPath: '/videos/Test Author/Travel Playlist/Video 1.mp4',
        thumbnailPath: '/videos/Test Author/Travel Playlist/Video 1.jpg',
      },
    });

    await taskProcessor.processTask(playlistTask);

    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledWith(
      'http://vid1',
      expect.objectContaining({
        downloadId: expect.any(String),
        subscriptionYtdlpConfig: null,
        filenameTemplateSourceOptions: expect.objectContaining({
          sourceCustomName: 'Test Author',
          sourceCollectionName: 'Travel Playlist',
          sourceCollectionType: 'playlist',
          mediaPlaylistIndex: 1,
        }),
      })
    );
  });

  it('uses linked subscription source options for playlist task downloads', async () => {
    const playlistTask: ContinuousDownloadTask = {
      ...mockTask,
      collectionId: 'col-1',
      playlistName: 'Travel Playlist - Test Author',
    };
    mockTaskRepository.getSubscriptionForTask.mockResolvedValue({
      id: 'sub-1',
      author: 'Renamed Subscription Label',
      authorUrl: playlistTask.authorUrl,
      interval: 60,
      downloadCount: 0,
      createdAt: Date.now(),
      platform: 'YouTube',
      playlistId: 'PL123',
      playlistTitle: 'Travel Playlist',
      channelName: 'Test Author',
      subscriptionType: 'playlist',
      collectionId: 'col-1',
    });
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(['http://vid1']);
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
      videoData: {
        id: 'v1',
        title: 'Video 1',
        videoPath: '/videos/Test Author/Travel Playlist/Video 1.mp4',
        thumbnailPath: '/videos/Test Author/Travel Playlist/Video 1.jpg',
      },
    });

    await taskProcessor.processTask(playlistTask);

    expect(mockTaskRepository.getSubscriptionForTask).toHaveBeenCalledWith(
      playlistTask
    );
    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledWith(
      'http://vid1',
      expect.objectContaining({
        downloadId: expect.any(String),
        subscriptionYtdlpConfig: null,
        filenameTemplateSourceOptions: expect.objectContaining({
          sourceCustomName: 'Test Author',
          sourceCollectionName: 'Travel Playlist',
          sourceCollectionId: 'PL123',
          sourceCollectionType: 'playlist',
          mediaPlaylistIndex: 1,
        }),
      })
    );
  });

  it('passes filenameTemplate only for exactly linked subscription tasks', async () => {
    const filenameTemplate = '{{ source_custom_name }}/{{ title }}.{{ ext }}';
    const playlistTask: ContinuousDownloadTask = {
      ...mockTask,
      authorUrl: 'https://youtube.com/playlist?list=PL123',
      collectionId: 'col-1',
      playlistName: 'Travel Playlist - Test Author',
      subscriptionId: 'sub-1',
      totalVideos: 1,
    };
    mockTaskRepository.getSubscriptionForTask.mockResolvedValue({
      id: 'sub-1',
      author: 'Renamed Subscription Label',
      authorUrl: playlistTask.authorUrl,
      interval: 60,
      downloadCount: 0,
      createdAt: Date.now(),
      platform: 'YouTube',
      playlistId: 'PL123',
      playlistTitle: 'Travel Playlist',
      channelName: 'Test Author',
      subscriptionType: 'playlist',
      collectionId: 'col-1',
      filenameTemplate,
    });
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
      videoData: {
        id: 'v1',
        title: 'Video 1',
        videoPath: '/videos/Test Author/Travel Playlist/Video 1.mp4',
        thumbnailPath: '/videos/Test Author/Travel Playlist/Video 1.jpg',
      },
    });

    await taskProcessor.processTask(playlistTask, ['http://vid1']);

    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledWith(
      'http://vid1',
      expect.objectContaining({
        subscriptionFilenameTemplate: filenameTemplate,
      })
    );
  });

  it('does not apply fallback subscription filenameTemplate to standalone playlist tasks', async () => {
    const playlistTask: ContinuousDownloadTask = {
      ...mockTask,
      authorUrl: 'https://youtube.com/playlist?list=PL123',
      collectionId: 'col-1',
      playlistName: 'Travel Playlist - Test Author',
      totalVideos: 1,
    };
    mockTaskRepository.getSubscriptionForTask.mockResolvedValue({
      id: 'sub-1',
      author: 'Renamed Subscription Label',
      authorUrl: playlistTask.authorUrl,
      interval: 60,
      downloadCount: 0,
      createdAt: Date.now(),
      platform: 'YouTube',
      playlistId: 'PL123',
      playlistTitle: 'Travel Playlist',
      channelName: 'Test Author',
      subscriptionType: 'playlist',
      collectionId: 'col-1',
      ytdlpConfig: '--cookies /tmp/cookies.txt',
      filenameTemplate: '{{ source_custom_name }}/{{ title }}.{{ ext }}',
    });
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
      videoData: {
        id: 'v1',
        title: 'Video 1',
        videoPath: '/videos/Test Author/Travel Playlist/Video 1.mp4',
        thumbnailPath: '/videos/Test Author/Travel Playlist/Video 1.jpg',
      },
    });

    await taskProcessor.processTask(playlistTask, ['http://vid1']);

    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledWith(
      'http://vid1',
      expect.objectContaining({
        subscriptionYtdlpConfig: '--cookies /tmp/cookies.txt',
        subscriptionFilenameTemplate: null,
        filenameTemplateSourceOptions: expect.objectContaining({
          sourceCustomName: 'Test Author',
          sourceCollectionName: 'Travel Playlist',
          sourceCollectionId: 'PL123',
          sourceCollectionType: 'playlist',
        }),
      })
    );
  });

  it('uses the channel subscription source options for Shorts bulk tasks', async () => {
    // Shorts tasks are created with author "<channel> (Shorts)" and a /shorts
    // authorUrl; resolving the owning subscription must give them the same
    // source options as regular channel subscription checks.
    const shortsTask: ContinuousDownloadTask = {
      ...mockTask,
      author: 'Test Author (Shorts)',
      authorUrl: 'https://youtube.com/channel/test/shorts',
      subscriptionId: 'sub-1',
    };
    mockTaskRepository.getSubscriptionForTask.mockResolvedValue({
      id: 'sub-1',
      author: 'Test Author',
      authorUrl: 'https://youtube.com/channel/test',
      interval: 60,
      downloadCount: 0,
      createdAt: Date.now(),
      platform: 'YouTube',
      subscriptionType: 'author',
    });
    mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(['http://short1']);
    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
      videoData: {
        id: 's1',
        title: 'Short 1',
        videoPath: '/videos/Test Author/Test Author/Short 1.mp4',
        thumbnailPath: '/videos/Test Author/Test Author/Short 1.jpg',
      },
    });

    await taskProcessor.processTask(shortsTask);

    expect(mockTaskRepository.getSubscriptionForTask).toHaveBeenCalledWith(
      shortsTask
    );
    expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledWith(
      'http://short1',
      expect.objectContaining({
        downloadId: expect.any(String),
        subscriptionYtdlpConfig: null,
        filenameTemplateSourceOptions: expect.objectContaining({
          sourceCustomName: 'Test Author',
          sourceCollectionName: 'Test Author',
          sourceCollectionType: 'channel',
          mediaPlaylistIndex: 1,
        }),
      })
    );
  });

  it('should stop processing if task is cancelled', async () => {
     // Return cancelled logic:
     // If we return 'cancelled' immediately, the loop breaks at check #1.
     // Then validation check at the end should also see 'cancelled' and not complete.
     
     // Override the default mock implementation to always return cancelled for this test
     mockTaskRepository.getTaskStatus.mockResolvedValue('cancelled');
     mockTaskRepository.getTaskById.mockResolvedValue({ ...mockTask, status: 'cancelled' });

     const videoUrls = ['http://vid1', 'http://vid2'];
     mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);

     await taskProcessor.processTask({ ...mockTask });

     expect(mockTaskRepository.completeTask).not.toHaveBeenCalled();
  });

  it('continues and clears the flag when an interruption signal is stale (quick pause→resume)', async () => {
     // Simulate a pause that was immediately followed by a resume: the in-memory
     // interruption flag is set, but the DB status is back to "active".
     const videoUrls = ['http://vid1', 'http://vid2'];
     mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);
     (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
     (downloadService.downloadYouTubeVideo as any).mockResolvedValue({
       videoData: { id: 'v1', title: 'V', videoPath: '/tmp/1', thumbnailPath: '/tmp/t1' },
     });
     mockTaskRepository.getTaskStatus.mockResolvedValue('active');

     taskProcessor.signalInterruption(mockTask.id);

     await taskProcessor.processTask({ ...mockTask });

     // Loop confirmed against the DB, saw "active", dropped the stale flag, and
     // finished normally instead of leaving the task active with no worker.
     expect(taskProcessor.isTaskInterrupted(mockTask.id)).toBe(false);
     expect(downloadService.downloadYouTubeVideo).toHaveBeenCalledTimes(2);
     expect(mockTaskRepository.completeTask).toHaveBeenCalledWith(mockTask.id);
  });

  it('stops when an interruption signal is confirmed by a non-active DB status', async () => {
     const videoUrls = ['http://vid1', 'http://vid2'];
     mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(videoUrls);
     mockTaskRepository.getTaskStatus.mockResolvedValue('paused');
     mockTaskRepository.getTaskById.mockResolvedValue({ ...mockTask, status: 'paused' });

     taskProcessor.signalInterruption(mockTask.id);

     await taskProcessor.processTask({ ...mockTask });

     expect(downloadService.downloadYouTubeVideo).not.toHaveBeenCalled();
     expect(mockTaskRepository.completeTask).not.toHaveBeenCalled();
  });

  it('should use incremental fetching for YouTube playlists', async () => {
    vi.useFakeTimers();
    
    const playlistTask = { ...mockTask, authorUrl: 'https://youtube.com/playlist?list=PL123', platform: 'YouTube' };
    mockVideoUrlFetcher.getVideoCount.mockResolvedValue(55); // > 50 batch size
    mockVideoUrlFetcher.getVideoUrlsIncremental
        .mockResolvedValue(Array(50).fill('http://vid'));

    (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
    (downloadService.downloadYouTubeVideo as any).mockResolvedValue({ id: 'v1', title: 'V' });

    // Warning: processTask creates a promise that waits 1000ms. 
    // We can't await processTask directly because it will hang waiting for timers if we strictly use fake timers without advancing them?
    // Actually, if we use fake timers, the promise `setTimeout` will effectively pause until we advance.
    // But we are `await`ing processTask. We need to advance timers "while" awaiting?
    // This is tricky with `await`.
    // Easier approach: Mock the delay mechanism or `global.setTimeout`?
    // Or simpler: Mock `TaskProcessor` private method? No.
    
    // Alternative: Just run the promise and advance timers in a loop?
    const promise = taskProcessor.processTask(playlistTask);
    
    // We need to advance time 55 times * 1000ms.
    await vi.runAllTimersAsync(); 
    
    await promise;

    expect(mockVideoUrlFetcher.getVideoCount).toHaveBeenCalled();
    expect(mockVideoUrlFetcher.getVideoUrlsIncremental).toHaveBeenCalledTimes(2); // Called for batch 0-50, then 50-55
    
    vi.useRealTimers();
  });

  describe('pacing and self-pausing', () => {
    const downloaded = { videoData: { id: 'v', title: 'V', videoPath: '/tmp/v' } };
    const rateLimited = () =>
      new YtDlpExecutionError('HTTP Error 429: Too Many Requests', {
        stderr: 'ERROR: [youtube] abc: HTTP Error 429: Too Many Requests\n',
        code: 1,
      });
    const download = () => vi.mocked(downloadService.downloadYouTubeVideo) as any;
    const urls = (count: number) =>
      Array.from({ length: count }, (_, index) => `http://vid${index}`);

    const useSettings = (settings: Record<string, unknown>) =>
      (storageService.getSettings as any).mockReturnValue({
        maxConcurrentDownloads: 3,
        ...settings,
      });

    /** Run a task to its end, however long its waits are. */
    const run = async (task: Partial<ContinuousDownloadTask> = {}) => {
      const promise = taskProcessor.processTask({ ...mockTask, ...task });
      await vi.runAllTimersAsync();
      await promise;
    };

    beforeEach(() => {
      vi.useFakeTimers();
      (storageService.getVideoBySourceUrl as any).mockReturnValue(null);
      download().mockReset().mockResolvedValue(downloaded);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('waits for the interval after a success and after a failure', async () => {
      useSettings({ backfillIntervalMinSeconds: 300, backfillIntervalMaxSeconds: 300 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(3));
      download().mockResolvedValueOnce(downloaded).mockRejectedValueOnce(new Error('boom'));

      const promise = taskProcessor.processTask({ ...mockTask });
      await vi.advanceTimersByTimeAsync(299_000);
      expect(download()).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(download()).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(299_000);
      expect(download()).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(download()).toHaveBeenCalledTimes(3);
      await promise;
    });

    it('picks a random time between the two values', async () => {
      useSettings({ backfillIntervalMinSeconds: 100, backfillIntervalMaxSeconds: 200 });
      vi.mocked(randomInt).mockImplementationOnce(() => 150_000);
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(2));

      const promise = taskProcessor.processTask({ ...mockTask });
      await vi.advanceTimersByTimeAsync(149_000);
      expect(download()).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(download()).toHaveBeenCalledTimes(2);
      expect(randomInt).toHaveBeenCalledExactlyOnceWith(100_000, 200_001);
      await promise;
    });

    it('does not apply the interval to videos that are already in the library', async () => {
      useSettings({ backfillIntervalMinSeconds: 300, backfillIntervalMaxSeconds: 300 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(3));
      (storageService.getVideoBySourceUrl as any).mockImplementation((url: string) =>
        url === 'http://vid2' ? null : { id: 'existing' }
      );

      const promise = taskProcessor.processTask({ ...mockTask });
      await vi.advanceTimersByTimeAsync(2_000);
      expect(download()).toHaveBeenCalledTimes(1);
      await promise;
    });

    it('applies an interval that is changed while the task runs', async () => {
      useSettings({ backfillIntervalMinSeconds: 300, backfillIntervalMaxSeconds: 300 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(3));

      const promise = taskProcessor.processTask({ ...mockTask });
      await vi.advanceTimersByTimeAsync(1_000);
      useSettings({ backfillIntervalMinSeconds: 10, backfillIntervalMaxSeconds: 10 });
      await vi.advanceTimersByTimeAsync(299_000);
      expect(download()).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(download()).toHaveBeenCalledTimes(3);
      await promise;
    });

    it('stops within a second when the task is paused during the wait', async () => {
      useSettings({ backfillIntervalMinSeconds: 600, backfillIntervalMaxSeconds: 600 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(2));

      let finished = false;
      const promise = taskProcessor.processTask({ ...mockTask }).then(() => {
        finished = true;
      });
      await vi.advanceTimersByTimeAsync(60_000);
      mockTaskRepository.getTaskStatus.mockResolvedValue('paused');
      mockTaskRepository.getTaskById.mockResolvedValue({ ...mockTask, status: 'paused' });
      taskProcessor.signalInterruption(mockTask.id);
      await vi.advanceTimersByTimeAsync(1_000);

      expect(finished).toBe(true);
      expect(download()).toHaveBeenCalledTimes(1);
      await promise;
    });

    it('notices a status change in the database during the wait', async () => {
      useSettings({ backfillIntervalMinSeconds: 600, backfillIntervalMaxSeconds: 600 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(2));

      const promise = taskProcessor.processTask({ ...mockTask });
      await vi.advanceTimersByTimeAsync(1_000);
      mockTaskRepository.getTaskStatus.mockResolvedValue('cancelled');
      await vi.advanceTimersByTimeAsync(10_000);
      await promise;

      expect(download()).toHaveBeenCalledTimes(1);
    });

    it('pauses after five failures in a row by default', async () => {
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(8));
      download().mockRejectedValue(new Error('timed out'));

      await run();

      expect(download()).toHaveBeenCalledTimes(5);
      expect(mockTaskRepository.updateProgress).toHaveBeenLastCalledWith(
        mockTask.id,
        expect.objectContaining({ failedCount: 5, currentVideoIndex: 5 })
      );
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        { code: 'consecutive_failures', failureCount: 5 }
      );
    });

    it('starts counting again after a download, but not after a skip or a private video', async () => {
      useSettings({ backfillPauseAfterFailures: 3 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(9));
      (storageService.getVideoBySourceUrl as any).mockImplementation((url: string) =>
        url === 'http://vid4' ? { id: 'existing' } : null
      );
      const boom = new Error('timed out');
      const privateVideo = new Error("Private video. Sign in if you've been granted access");
      download()
        .mockRejectedValueOnce(boom) // 0
        .mockRejectedValueOnce(boom) // 1
        .mockResolvedValueOnce(downloaded) // 2: back to zero
        .mockRejectedValueOnce(boom) // 3
        // 4 is in the library
        .mockRejectedValueOnce(privateVideo) // 5
        .mockRejectedValueOnce(boom) // 6
        .mockRejectedValueOnce(boom); // 7: the third

      await run();

      expect(download()).toHaveBeenCalledTimes(7);
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        { code: 'consecutive_failures', failureCount: 3 }
      );
    });

    it('does not pause for a run of private videos', async () => {
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(8));
      download().mockRejectedValue(new Error('Private video'));

      await run();

      expect(download()).toHaveBeenCalledTimes(8);
      expect(mockTaskRepository.pauseActiveTask).not.toHaveBeenCalled();
    });

    it('completes instead of pausing when the last video fails', async () => {
      useSettings({ backfillPauseAfterFailures: 3 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(3));
      download().mockRejectedValue(new Error('timed out'));

      await run();

      expect(mockTaskRepository.pauseActiveTask).not.toHaveBeenCalled();
      expect(mockTaskRepository.completeTask).toHaveBeenCalledWith(mockTask.id);
    });

    it('does not count or pause when the user cancelled during the failing download', async () => {
      useSettings({ backfillPauseAfterFailures: 1 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(3));
      download().mockImplementation(async () => {
        mockTaskRepository.getTaskStatus.mockResolvedValue('cancelled');
        taskProcessor.signalInterruption(mockTask.id);
        throw new Error('timed out');
      });

      await run();

      expect(download()).toHaveBeenCalledTimes(1);
      expect(mockTaskRepository.updateProgress).not.toHaveBeenCalled();
      expect(mockTaskRepository.pauseActiveTask).not.toHaveBeenCalled();
    });

    it('pauses at once on a rate limit and keeps the video for the resume', async () => {
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(3));
      download().mockResolvedValueOnce(downloaded).mockRejectedValueOnce(rateLimited());

      await run({ subscriptionId: 'sub-1' });

      expect(download()).toHaveBeenCalledTimes(2);
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        { code: 'rate_limited' }
      );
      expect(mockTaskRepository.updateProgress).toHaveBeenLastCalledWith(
        mockTask.id,
        expect.objectContaining({ failedCount: 0, currentVideoIndex: 1 })
      );
      expect(storageService.addDownloadHistoryItem).not.toHaveBeenCalledWith(
        expect.objectContaining({ status: 'failed' })
      );
    });

    it('moves past a video that is rate-limited a second time, but not the next one', async () => {
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(4));
      download().mockRejectedValue(rateLimited());

      await run({ currentVideoIndex: 1, totalVideos: 4 });
      expect(mockTaskRepository.updateProgress).not.toHaveBeenCalled();

      await run({ currentVideoIndex: 1, totalVideos: 4 });
      expect(mockTaskRepository.updateProgress).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        expect.objectContaining({ failedCount: 1, currentVideoIndex: 2 })
      );

      await run({ currentVideoIndex: 2, totalVideos: 4 });
      expect(mockTaskRepository.updateProgress).toHaveBeenCalledTimes(1);
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledTimes(3);
    });

    it('never pauses by itself after a failed download when the setting is 0', async () => {
      useSettings({ backfillPauseAfterFailures: 0 });
      mockVideoUrlFetcher.getAllVideoUrls.mockResolvedValue(urls(8));
      download().mockRejectedValue(rateLimited());

      await run();

      expect(download()).toHaveBeenCalledTimes(8);
      expect(mockTaskRepository.pauseActiveTask).not.toHaveBeenCalled();
    });

    it('pauses when the next batch of an incremental listing is empty', async () => {
      mockVideoUrlFetcher.getVideoCount.mockResolvedValue(60);
      mockVideoUrlFetcher.getVideoUrlsIncremental
        .mockResolvedValueOnce(urls(50))
        .mockResolvedValueOnce([]);

      await run({ authorUrl: 'https://youtube.com/playlist?list=UU123' });

      expect(download()).toHaveBeenCalledTimes(50);
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        { code: 'listing_failed' }
      );
    });

    it('still reaches a rate-limited video when a new upload moved it down the list', async () => {
      const authorUrl = 'https://youtube.com/playlist?list=UU123';
      let list = ['http://a', 'http://b', 'http://c'];
      const saved = new Set<string>();
      mockVideoUrlFetcher.getVideoCount.mockImplementation(async () => list.length);
      mockVideoUrlFetcher.getVideoUrlsIncremental.mockImplementation(
        async (_url: string, _platform: string, start: number, size: number) =>
          list.slice(start, start + size)
      );
      (storageService.getVideoBySourceUrl as any).mockImplementation((url: string) =>
        saved.has(url) ? { id: url } : null
      );
      let limited = true;
      download().mockImplementation(async (url: string) => {
        if (url === 'http://c' && limited) throw rateLimited();
        saved.add(url);
        return downloaded;
      });

      await run({ authorUrl });
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        { code: 'rate_limited' }
      );

      list = ['http://new', ...list];
      limited = false;
      await run({ authorUrl, currentVideoIndex: 2, totalVideos: 3 });

      expect(mockTaskRepository.updateTotalVideos).toHaveBeenLastCalledWith(mockTask.id, 4);
      expect(saved).toContain('http://c');
    });

    it('keeps the saved total when the list cannot be counted on resume', async () => {
      mockVideoUrlFetcher.getVideoCount.mockResolvedValue(0);
      mockVideoUrlFetcher.getVideoUrlsIncremental.mockResolvedValue(['http://c']);

      await run({
        authorUrl: 'https://youtube.com/playlist?list=UU123',
        currentVideoIndex: 2,
        totalVideos: 3,
      });

      expect(download()).toHaveBeenCalledTimes(1);
      expect(mockTaskRepository.updateTotalVideos).not.toHaveBeenCalled();
    });

    it('pauses instead of completing when an incremental list cannot be read at all', async () => {
      const task = { ...mockTask, authorUrl: 'https://youtube.com/playlist?list=UU123' };
      mockTaskRepository.getTaskById.mockImplementation(async () => task);
      mockTaskRepository.pauseActiveTask.mockImplementation(async () => {
        task.status = 'paused';
      });

      await run(task);

      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledExactlyOnceWith(
        mockTask.id,
        { code: 'listing_failed' }
      );
      expect(mockTaskRepository.updateTotalVideos).not.toHaveBeenCalled();
      expect(mockTaskRepository.completeTask).not.toHaveBeenCalled();
    });

    it.each([
      ['completes at the end of a list that got shorter', 2, 'completed'],
      ['pauses when the list still has videos there', 3, 'paused'],
      ['pauses when the list cannot be counted', 0, 'paused'],
    ])('%s', async (_name, count, expected) => {
      const task = {
        ...mockTask,
        authorUrl: 'https://youtube.com/playlist?list=UU123',
        currentVideoIndex: 2,
        totalVideos: 3,
      };
      mockTaskRepository.getTaskById.mockImplementation(async () => task);
      mockTaskRepository.updateTotalVideos.mockImplementation(async (_id: string, total: number) => {
        task.totalVideos = total;
      });
      mockTaskRepository.pauseActiveTask.mockImplementation(async () => {
        task.status = 'paused';
      });
      mockVideoUrlFetcher.getVideoCount.mockResolvedValue(count);

      await run(task);

      const completed = expected === 'completed';
      expect(mockTaskRepository.completeTask).toHaveBeenCalledTimes(completed ? 1 : 0);
      expect(mockTaskRepository.pauseActiveTask).toHaveBeenCalledTimes(completed ? 0 : 1);
    });
  });
});
