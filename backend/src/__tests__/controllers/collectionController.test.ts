import { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCollection, deleteCollection, deleteEmptyCollections, getCollections, updateCollection } from '../../controllers/collectionController';
import * as storageService from '../../services/storageService';

vi.mock('../../services/storageService');

describe('CollectionController', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let json: any;
  let status: any;

  beforeEach(() => {
    vi.clearAllMocks();
    json = vi.fn();
    status = vi.fn().mockReturnValue({ json });
    req = {};
    res = {
      json,
      status,
    };
  });

  describe('getCollections', () => {
    it('should return collections', () => {
      const mockCollections = [{ id: '1', title: 'Col 1', videos: [] }];
      (storageService.getCollections as any).mockReturnValue(mockCollections);

      getCollections(req as Request, res as Response);

      expect(json).toHaveBeenCalledWith(mockCollections);
    });

    it('shows a visitor only the videos they may watch and no collection without any', () => {
      (storageService.getSettings as any).mockReturnValue({ loginEnabled: true });
      (storageService.getCollections as any).mockReturnValue([
        { id: 'mixed', title: 'Mixed', videos: ['hidden-1', 'public-1'] },
        { id: 'secret', title: 'Secret', videos: ['hidden-2'] },
      ]);
      (storageService.getVisitorVisibleVideoIds as any).mockReturnValue(new Set(['public-1']));
      req = { user: { role: 'visitor' } } as any;

      getCollections(req as Request, res as Response);

      expect(json).toHaveBeenCalledWith([
        { id: 'mixed', title: 'Mixed', videos: ['public-1'] },
      ]);
    });

    it('gives an admin every collection unfiltered', () => {
      const mockCollections = [{ id: 'secret', title: 'Secret', videos: ['hidden-2'] }];
      (storageService.getSettings as any).mockReturnValue({ loginEnabled: true });
      (storageService.getCollections as any).mockReturnValue(mockCollections);
      req = { user: { role: 'admin' } } as any;

      getCollections(req as Request, res as Response);

      expect(json).toHaveBeenCalledWith(mockCollections);
      expect(storageService.getVisitorVisibleVideoIds).not.toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      (storageService.getCollections as any).mockImplementation(() => {
        throw new Error('Error');
      });

      try {
        await getCollections(req as Request, res as Response);
        expect.fail('Should have thrown');
      } catch (error: any) {
        expect(error.message).toBe('Error');
      }
    });
  });

  describe('createCollection', () => {
    it('should create collection', () => {
      req.body = { name: 'New Col' };
      const mockCollection = { id: '1', title: 'New Col', videos: [] };
      (storageService.saveCollection as any).mockReturnValue(mockCollection);

      createCollection(req as Request, res as Response);

      expect(status).toHaveBeenCalledWith(201);
      // The controller creates a new object, so we check partial match or just that it was called
      expect(storageService.saveCollection).toHaveBeenCalled();
      expect(json).toHaveBeenCalledWith(expect.objectContaining({
        title: 'New Col'
      }));
    });

    it('should throw ValidationError if name is missing', async () => {
      req.body = {};

      try {
        await createCollection(req as Request, res as Response);
        expect.fail('Should have thrown');
      } catch (error: any) {
        expect(error.name).toBe('ValidationError');
      }
    });

    it('should throw DuplicateError if name already exists', async () => {
      req.body = { name: 'Existing Col' };
      (storageService.getCollectionByName as any).mockReturnValueOnce({
        id: '99',
        title: 'Existing Col',
        videos: [],
      });

      try {
        await createCollection(req as Request, res as Response);
        expect.fail('Should have thrown');
      } catch (error: any) {
        expect(error.name).toBe('DuplicateError');
      }

      expect(storageService.saveCollection).not.toHaveBeenCalled();
    });

    it('should add video to existing collection instead of duplicating when name exists', () => {
      req.body = { name: 'Existing Col', videoId: 'v1' };
      (storageService.getCollectionByName as any).mockReturnValueOnce({
        id: '99',
        title: 'Existing Col',
        videos: [],
      });
      const merged = { id: '99', title: 'Existing Col', videos: ['v1'] };
      (storageService.addVideoToCollection as any).mockReturnValue(merged);

      createCollection(req as Request, res as Response);

      expect(storageService.saveCollection).not.toHaveBeenCalled();
      expect(storageService.addVideoToCollection).toHaveBeenCalledWith(
        '99',
        'v1',
        { moveFiles: false }
      );
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith(merged);
    });

    it('should add video if videoId provided', () => {
      req.body = { name: 'New Col', videoId: 'v1' };
      const mockCollection = { id: '1', title: 'New Col', videos: ['v1'] };
      (storageService.addVideoToCollection as any).mockReturnValue(mockCollection);

      createCollection(req as Request, res as Response);

      expect(storageService.addVideoToCollection).toHaveBeenCalledWith(
        expect.any(String),
        "v1",
        { moveFiles: false }
      );
      expect(status).toHaveBeenCalledWith(201);
    });
  });

  describe('updateCollection', () => {
    it('should update collection name', () => {
      req.params = { id: '1' };
      req.body = { name: 'Updated Name' };
      const mockCollection = { id: '1', title: 'Updated Name', videos: [] };
      (storageService.renameCollection as any).mockReturnValue(mockCollection);

      updateCollection(req as Request, res as Response);

      expect(storageService.renameCollection).toHaveBeenCalledWith('1', 'Updated Name');
      expect(json).toHaveBeenCalledWith(mockCollection);
    });

    it('should add video', () => {
      req.params = { id: '1' };
      req.body = { videoId: 'v1', action: 'add' };
      const mockCollection = { id: '1', title: 'Col', videos: ['v1'] };
      (storageService.addVideoToCollection as any).mockReturnValue(mockCollection);

      updateCollection(req as Request, res as Response);

      expect(storageService.addVideoToCollection).toHaveBeenCalledWith(
        "1",
        "v1",
        { moveFiles: false }
      );
      expect(json).toHaveBeenCalledWith(mockCollection);
    });

    it('should remove video', () => {
      req.params = { id: '1' };
      req.body = { videoId: 'v1', action: 'remove' };
      const mockCollection = { id: '1', title: 'Col', videos: [] };
      (storageService.removeVideoFromCollection as any).mockReturnValue(mockCollection);

      updateCollection(req as Request, res as Response);

      expect(storageService.removeVideoFromCollection).toHaveBeenCalledWith(
        "1",
        "v1",
        { moveFiles: false }
      );
      expect(json).toHaveBeenCalledWith(mockCollection);
    });

    it('should throw NotFoundError if collection not found', async () => {
      req.params = { id: '1' };
      req.body = { name: 'Update' };
      (storageService.renameCollection as any).mockReturnValue(null);

      try {
        await updateCollection(req as Request, res as Response);
        expect.fail('Should have thrown');
      } catch (error: any) {
        expect(error.name).toBe('NotFoundError');
      }
    });
  });

  describe('deleteCollection', () => {
    it('should delete collection with files', () => {
      req.params = { id: '1' };
      req.query = {};
      (storageService.deleteCollectionWithFiles as any).mockReturnValue(true);

      deleteCollection(req as Request, res as Response);

      expect(storageService.deleteCollectionWithFiles).toHaveBeenCalledWith('1');
      expect(json).toHaveBeenCalledWith({ success: true, message: 'Collection deleted successfully' });
    });

    it('should delete collection and videos if deleteVideos is true', () => {
      req.params = { id: '1' };
      req.query = { deleteVideos: 'true' };
      (storageService.deleteCollectionAndVideos as any).mockReturnValue(true);

      deleteCollection(req as Request, res as Response);

      expect(storageService.deleteCollectionAndVideos).toHaveBeenCalledWith('1');
      expect(json).toHaveBeenCalledWith({ success: true, message: 'Collection deleted successfully' });
    });

    it('should throw NotFoundError if delete fails', async () => {
      req.params = { id: '1' };
      req.query = {};
      (storageService.deleteCollectionWithFiles as any).mockReturnValue(false);

      try {
        await deleteCollection(req as Request, res as Response);
        expect.fail('Should have thrown');
      } catch (error: any) {
        expect(error.name).toBe('NotFoundError');
      }
    });
  });

  describe('deleteEmptyCollections', () => {
    it('reports what was deleted', () => {
      (storageService.deleteEmptyCollections as any).mockReturnValue([
        { id: '1', name: 'Empty One', videos: [] },
        { id: '2', name: '', title: 'Empty Two', videos: [] },
      ]);

      deleteEmptyCollections(req as Request, res as Response);

      expect(json).toHaveBeenCalledWith({
        success: true,
        deletedCount: 2,
        deletedCollections: [
          { id: '1', name: 'Empty One' },
          { id: '2', name: 'Empty Two' },
        ],
      });
    });

    it('succeeds with a count of zero when nothing is empty', () => {
      (storageService.deleteEmptyCollections as any).mockReturnValue([]);

      deleteEmptyCollections(req as Request, res as Response);

      expect(json).toHaveBeenCalledWith({
        success: true,
        deletedCount: 0,
        deletedCollections: [],
      });
    });
  });
});
