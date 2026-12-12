import { Request, Response } from "express";
import multer from "multer";
import { ValidationError } from "../errors/DownloadErrors";
import {
  CUSTOM_ICON_UPLOAD_MIMES,
  getCustomIconStatus,
  removeCustomIcon,
  saveCustomIcon,
} from "../services/customIconService";

export const MAX_CUSTOM_ICON_UPLOAD_BYTES = 5 * 1024 * 1024;

export const customIconUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CUSTOM_ICON_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) =>
    CUSTOM_ICON_UPLOAD_MIMES.has(file.mimetype)
      ? cb(null, true)
      : cb(new ValidationError("Only PNG, JPEG or WebP images are allowed", "file")),
}).single("file");

export const getCustomIcon = async (
  _req: Request,
  res: Response
): Promise<void> => {
  res.json(getCustomIconStatus());
};

export const uploadCustomIcon = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.file?.buffer?.length) {
    throw new ValidationError("No image provided", "file");
  }
  res.json(await saveCustomIcon(req.file.buffer));
};

export const deleteCustomIcon = async (
  _req: Request,
  res: Response
): Promise<void> => {
  res.json(removeCustomIcon());
};
