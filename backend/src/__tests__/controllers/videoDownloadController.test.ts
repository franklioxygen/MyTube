
import { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as videoDownloadController from '../../controllers/videoDownloadController';
import * as storageService from '../../services/storageService';
import * as helpers from '../../utils/helpers';

// Mock dependencies
vi.mock('../../services/downloadManager', () => ({
    default: {
        addDownload: vi.fn(),
    }
}));
vi.mock('../../services/storageService');
vi.mock('../../utils/helpers');
vi.mock('../../utils/logger');

describe('videoDownloadController', () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let jsonMock: any;
    let statusMock: any;

    beforeEach(() => {
        vi.clearAllMocks();
        jsonMock = vi.fn();
        statusMock = vi.fn().mockReturnValue({ json: jsonMock });
        mockReq = {
            body: {},
            headers: {}
        };
        mockRes = {
            json: jsonMock,
            status: statusMock,
            send: vi.fn()
        };
    });

    describe('checkVideoDownloadStatus', () => {
        it('should return existing video if found', async () => {
            const mockUrl = 'http://example.com/video';
            mockReq.query = { url: mockUrl };
            (helpers.trimBilibiliUrl as any).mockReturnValue(mockUrl);
            (helpers.isValidUrl as any).mockReturnValue(true);
            (helpers.processVideoUrl as any).mockResolvedValue({
                videoUrl: mockUrl,
                sourceVideoId: '123',
                platform: 'youtube',
            });
            (storageService.checkVideoDownloadBySourceId as any).mockReturnValue({ found: true, status: 'exists', videoId: '123' });
            (storageService.verifyVideoExists as any).mockReturnValue({ exists: true, video: { id: '123', title: 'Existing Video' } });

            await videoDownloadController.checkVideoDownloadStatus(mockReq as Request, mockRes as Response);

            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                found: true,
                status: 'exists',
                videoId: '123'
            }));
        });

        it('treats an audio-only request for MissAV as a video lookup', async () => {
             const mockUrl = 'https://missav.com/en/abc';
             mockReq.query = { url: mockUrl, audioOnly: 'true' };
             (helpers.trimBilibiliUrl as any).mockReturnValue(mockUrl);
             (helpers.isValidUrl as any).mockReturnValue(true);
             (helpers.isMissAVUrl as any).mockReturnValue(true);
             (helpers.processVideoUrl as any).mockResolvedValue({
                 videoUrl: mockUrl,
                 sourceVideoId: 'abc',
                 platform: 'missav',
             });
             (storageService.checkVideoDownloadBySourceId as any).mockReturnValue({ found: false });

             await videoDownloadController.checkVideoDownloadStatus(mockReq as Request, mockRes as Response);

             expect(storageService.checkVideoDownloadBySourceId).toHaveBeenCalledWith('abc', 'missav', 'video');
        });

        it('scopes a non-MissAV audio-only request to the audio media type', async () => {
             const mockUrl = 'https://youtube.com/watch?v=abc';
             mockReq.query = { url: mockUrl, audioOnly: 'true' };
             (helpers.trimBilibiliUrl as any).mockReturnValue(mockUrl);
             (helpers.isValidUrl as any).mockReturnValue(true);
             (helpers.isMissAVUrl as any).mockReturnValue(false);
             (helpers.processVideoUrl as any).mockResolvedValue({
                 videoUrl: mockUrl,
                 sourceVideoId: 'abc',
                 platform: 'youtube',
             });
             (storageService.checkVideoDownloadBySourceId as any).mockReturnValue({ found: false });

             await videoDownloadController.checkVideoDownloadStatus(mockReq as Request, mockRes as Response);

             expect(storageService.checkVideoDownloadBySourceId).toHaveBeenCalledWith('abc', 'youtube', 'audio');
        });

        it('should return not found if video does not exist', async () => {
             const mockUrl = 'http://example.com/new';
             mockReq.query = { url: mockUrl };
             (helpers.trimBilibiliUrl as any).mockReturnValue(mockUrl);
             (helpers.isValidUrl as any).mockReturnValue(true);
             (helpers.processVideoUrl as any).mockResolvedValue({
                 videoUrl: mockUrl,
                 sourceVideoId: '123',
                 platform: 'youtube',
             });
             (storageService.checkVideoDownloadBySourceId as any).mockReturnValue({ found: false });

             await videoDownloadController.checkVideoDownloadStatus(mockReq as Request, mockRes as Response);

             expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                 found: false
             }));
        });
    });

    describe('getDownloadStatus', () => {
        it('should return status from manager', async () => {
            (storageService.getDownloadStatus as any).mockReturnValue({ activeDownloads: [], queuedDownloads: [] });

            await videoDownloadController.getDownloadStatus(mockReq as Request, mockRes as Response);

            expect(mockRes.json).toHaveBeenCalledWith({ activeDownloads: [], queuedDownloads: [] });
        });

        it('sends a visitor an empty queue without reading the real one', async () => {
            (storageService.getSettings as any).mockReturnValue({ loginEnabled: true });
            (storageService.getDownloadStatus as any).mockReturnValue({
                activeDownloads: [{ id: 'd1', title: 'Private download', sourceUrl: 'https://example.com/v' }],
                queuedDownloads: [],
            });
            mockReq = { ...mockReq, user: { role: 'visitor' } } as any;

            await videoDownloadController.getDownloadStatus(mockReq as Request, mockRes as Response);

            expect(mockRes.json).toHaveBeenCalledWith({ activeDownloads: [], queuedDownloads: [] });
            expect(storageService.getDownloadStatus).not.toHaveBeenCalled();
        });
    });

    // Add more tests for downloadVideo, checkBilibiliParts, checkPlaylist, etc.
});
