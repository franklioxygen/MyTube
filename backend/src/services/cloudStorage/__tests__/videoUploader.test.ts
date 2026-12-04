import fs from 'fs-extra';
import path from 'path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as storageService from '../../storageService';
import * as fileLister from '../fileLister';
import * as fileUploader from '../fileUploader';
import * as pathUtils from '../pathUtils';
import { CloudDriveConfig } from '../types';
import * as urlSigner from '../urlSigner';
import { uploadVideo } from '../videoUploader';
import { removeVariantsForVideo } from '../../videoVariants/variantService';

vi.mock('fs-extra');
vi.mock('../fileUploader');
vi.mock('../pathUtils');
// Make sure to match the import path used in videoUploader.ts for storageService: 
// import { updateVideo } from "../storageService"; 
// So mocking "../../storageService" matches if paths resolve correctly.
vi.mock('../../storageService'); 
vi.mock('../urlSigner');
vi.mock('../fileLister');
vi.mock('../../videoVariants/variantService', () => ({ removeVariantsForVideo: vi.fn() }));

describe('cloudStorage videoUploader', () => {
    const mockConfig: CloudDriveConfig = {
        enabled: true,
        apiUrl: 'https://api.example.com/api/fs/put',
        token: 'test-token',
        uploadPath: '/uploads',
        publicUrl: 'https://cdn.example.com',
    };

    const mockVideoData = {
        id: 'video-123',
        title: 'Test Video',
        videoPath: 'videos/test.mp4',
        thumbnailPath: 'images/test.jpg',
        description: 'Test Description',
        author: 'Test Author',
    };

    beforeEach(() => {
        vi.clearAllMocks();

        // Default Mocks
        vi.mocked(fs.existsSync).mockReturnValue(true);
        vi.mocked(fs.ensureDirSync).mockReturnValue(undefined);
        vi.mocked(fs.writeFileSync).mockReturnValue(undefined);
        vi.mocked(fs.unlinkSync).mockReturnValue(undefined);

        vi.mocked(pathUtils.resolveAbsolutePath).mockImplementation((p) => `/abs/${p}`);
        vi.mocked(pathUtils.sanitizeFilename).mockReturnValue('Test_Video');
        vi.mocked(pathUtils.normalizeUploadPath).mockReturnValue('/uploads');

        vi.mocked(fileUploader.uploadFile).mockResolvedValue({ uploaded: true, skipped: false });

        vi.mocked(storageService.updateVideo).mockReturnValue(null);
    });

    it('should upload video, thumbnail and metadata', async () => {
        await uploadVideo(mockVideoData, mockConfig);
        
        // Check uploads
        expect(fileUploader.uploadFile).toHaveBeenCalledTimes(3); 
        // 1. Video
        expect(fileUploader.uploadFile).toHaveBeenCalledWith('/abs/videos/test.mp4', mockConfig, 'test.mp4');
        // 2. Thumbnail
        expect(fileUploader.uploadFile).toHaveBeenCalledWith('/abs/images/test.jpg', mockConfig, 'test.jpg');
        // 3. Metadata
        expect(fileUploader.uploadFile).toHaveBeenCalledWith(
            expect.stringContaining('test.json'),
            mockConfig,
            'test.json'
        );
        
        // Check DB update
        expect(storageService.updateVideo).toHaveBeenCalledWith('video-123', expect.objectContaining({
            videoPath: 'cloud:test.mp4',
            thumbnailPath: 'cloud:test.jpg'
        }));
        
        // Check Cleanup
        expect(fs.unlinkSync).toHaveBeenCalledTimes(3); // Metadata + Video + Thumbnail
    });

    it('should keep the per-attempt incomplete-download note out of metadata', async () => {
        await uploadVideo(
            {
                ...mockVideoData,
                incompleteDownloadNote: { kind: 'incomplete_download', skippedFragments: 1 },
            },
            mockConfig,
        );

        const metadataJson = vi.mocked(fs.writeFileSync).mock.calls
            .find(([filePath]) => String(filePath).endsWith('test.json'))?.[1];
        const metadata = JSON.parse(String(metadataJson));
        expect(metadata).toMatchObject({ id: 'video-123', title: 'Test Video' });
        expect(metadata).not.toHaveProperty('incompleteDownloadNote');
    });

    it('should handle skipped uploads (already exists)', async () => {
        vi.mocked(fileUploader.uploadFile).mockResolvedValue({ uploaded: false, skipped: true });
        
        await uploadVideo(mockVideoData, mockConfig);
        
        // DB should still update
         expect(storageService.updateVideo).toHaveBeenCalledWith('video-123', expect.objectContaining({
            videoPath: 'cloud:test.mp4'
        }));
        
        // Metadata temp file deleted
        // But local video/thumb NOT deleted (only deleted if uploaded: true)
        // Wait, logic says:
        // if (uploadedFiles.length > 0) ... loop uploadedFiles delete
        // uploadedFiles only gets added if uploaded: true.
        // filesToUpdate gets added if uploaded or skipped.
        
        // Metadata is always temp file unlinkSync'd separately.
        
        expect(fs.unlinkSync).toHaveBeenCalledTimes(1); // Metadata only
    });

    it('should preserve nested template paths for upload, metadata, and database storage', async () => {
        const nestedThumbnailVideoData = {
            ...mockVideoData,
            videoPath: 'videos/collection/test.mp4',
            thumbnailPath: 'images/collection/test.jpg',
        };

        await uploadVideo(nestedThumbnailVideoData, mockConfig);

        expect(fs.ensureDirSync).toHaveBeenCalledWith(
            expect.stringContaining(`${path.sep}temp_metadata${path.sep}collection`)
        );
        expect(fileUploader.uploadFile).toHaveBeenCalledWith(
            '/abs/videos/collection/test.mp4',
            mockConfig,
            'collection/test.mp4'
        );
        expect(fileUploader.uploadFile).toHaveBeenCalledWith(
            '/abs/images/collection/test.jpg',
            mockConfig,
            'collection/test.jpg'
        );
        expect(fileUploader.uploadFile).toHaveBeenCalledWith(
            expect.stringContaining(`${path.sep}temp_metadata${path.sep}collection${path.sep}test.json`),
            mockConfig,
            'collection/test.json'
        );
        expect(storageService.updateVideo).toHaveBeenCalledWith('video-123', expect.objectContaining({
            videoPath: 'cloud:collection/test.mp4',
            thumbnailPath: 'cloud:collection/test.jpg'
        }));
    });

    it('should skip file if local file missing', async () => {
         vi.mocked(fs.existsSync).mockImplementation((p) => {
             return p !== '/abs/videos/test.mp4';
         });

         await uploadVideo(mockVideoData, mockConfig);
         
         expect(fileUploader.uploadFile).not.toHaveBeenCalledWith('/abs/videos/test.mp4', mockConfig, 'test.mp4');
         // Thumbnail exists
         expect(fileUploader.uploadFile).toHaveBeenCalledWith('/abs/images/test.jpg', mockConfig, 'test.jpg');
    });

    it('should handle failures gracefully', async () => {
        vi.mocked(fileUploader.uploadFile).mockRejectedValue(new Error('Upload Failed'));
        
        await uploadVideo(mockVideoData, mockConfig);
        
        // Should not crash
        // Should log error
        // Should NOT delete files
        expect(fs.unlinkSync).not.toHaveBeenCalledWith('/abs/videos/test.mp4');
    });

    it('drops local quality variants once the video lives in the cloud', async () => {
        await uploadVideo(mockVideoData, mockConfig);
        expect(removeVariantsForVideo).toHaveBeenCalledWith('video-123');
    });

    it('keeps quality variants when the video itself did not reach the cloud', async () => {
        vi.mocked(fs.existsSync).mockImplementation((p) => p !== '/abs/videos/test.mp4');
        await uploadVideo(mockVideoData, mockConfig);
        expect(removeVariantsForVideo).not.toHaveBeenCalled();

        vi.mocked(fs.existsSync).mockReturnValue(true);
        vi.mocked(fileUploader.uploadFile).mockRejectedValue(new Error('Upload Failed'));
        await uploadVideo(mockVideoData, mockConfig);
        expect(removeVariantsForVideo).not.toHaveBeenCalled();
    });

    it('should clear caches after update', async () => {
        await uploadVideo(mockVideoData, mockConfig);
        
        expect(urlSigner.clearSignedUrlCache).toHaveBeenCalledTimes(2); // video + thumbnail
        expect(fileLister.clearFileListCache).toHaveBeenCalled();
    });
});
