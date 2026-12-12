import { randomUUID } from "crypto";
import fs from "fs-extra";
import os from "os";
import path from "path";
import { CUSTOM_ICON_FILENAME, CUSTOM_ICONS_DIR } from "../config/paths";
import { ValidationError } from "../errors/DownloadErrors";
import { resizeAvatar } from "../utils/avatarUtils";
import { logger } from "../utils/logger";
import {
  copySafe,
  ensureDirSafeSync,
  execFileSafe,
  pathExistsSafeSync,
  removeSafe,
  renameSafeSync,
  resolveSafeChildPath,
  unlinkSafeSync,
  writeFileSafe,
} from "../utils/security";
import { validateUploadedImageContent } from "../utils/uploadedImage";

export const CUSTOM_ICON_UPLOAD_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

// The largest icon the web app links (favicon.png, icon-maskable-512.png).
const CUSTOM_ICON_SIZE = 512;
// Bounds what ffmpeg is asked to decode.
const MAX_SOURCE_DIMENSION = 4096;

export interface CustomIconStatus {
  exists: boolean;
}

const getCustomIconPath = (): string =>
  resolveSafeChildPath(CUSTOM_ICONS_DIR, CUSTOM_ICON_FILENAME);

export const getCustomIconStatus = (): CustomIconStatus => ({
  exists: pathExistsSafeSync(getCustomIconPath(), CUSTOM_ICONS_DIR),
});

const readImageDimensions = async (
  imagePath: string
): Promise<{ width: number; height: number } | null> => {
  const { stdout } = await execFileSafe(
    "ffprobe",
    [
      "-v", "error",
      "-select_streams", "v:0",
      "-show_entries", "stream=width,height",
      "-of", "json",
      imagePath,
    ],
    { timeout: 5000 }
  );
  const stream = JSON.parse(stdout).streams?.[0];
  if (!Number.isInteger(stream?.width) || !Number.isInteger(stream?.height)) {
    return null;
  }
  return { width: stream.width, height: stream.height };
};

/**
 * Saves an uploaded image as the custom app icon: a 512px square PNG, cut from
 * the middle of the image when it is not square. From then on it stands in
 * for every built-in icon (see registerStaticRoutes).
 */
export const saveCustomIcon = async (
  upload: Buffer
): Promise<CustomIconStatus> => {
  const mime = await validateUploadedImageContent(upload);
  if (!CUSTOM_ICON_UPLOAD_MIMES.has(mime)) {
    throw new ValidationError("Only PNG, JPEG or WebP images are allowed", "file");
  }

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "mytube-icon-"));
  try {
    const input = resolveSafeChildPath(tempDir, "input");
    const output = resolveSafeChildPath(tempDir, CUSTOM_ICON_FILENAME);
    await writeFileSafe(input, tempDir, upload);

    const dimensions = await readImageDimensions(input);
    if (
      !dimensions ||
      dimensions.width < 1 ||
      dimensions.height < 1 ||
      dimensions.width > MAX_SOURCE_DIMENSION ||
      dimensions.height > MAX_SOURCE_DIMENSION
    ) {
      throw new ValidationError(
        `Image dimensions must be between 1 and ${MAX_SOURCE_DIMENSION} pixels`,
        "file"
      );
    }

    if (!(await resizeAvatar(input, output, CUSTOM_ICON_SIZE))) {
      throw new ValidationError(
        "Image processing failed; please try another image",
        "file"
      );
    }

    ensureDirSafeSync(CUSTOM_ICONS_DIR, CUSTOM_ICONS_DIR);
    // Copy next to icon.png, then rename over it. A rename within one folder
    // swaps the file in one step, so a failed save keeps the current icon and
    // no request reads half a file. The temp folder is often on another disk,
    // where fs.move would delete icon.png before copying. The dot keeps the
    // copy out of reach while it is written (serveCustomAppIcon).
    const staged = resolveSafeChildPath(CUSTOM_ICONS_DIR, `.${randomUUID()}.png`);
    try {
      await copySafe(output, tempDir, staged, CUSTOM_ICONS_DIR);
      renameSafeSync(staged, CUSTOM_ICONS_DIR, getCustomIconPath(), CUSTOM_ICONS_DIR);
    } catch (error) {
      await removeSafe(staged, CUSTOM_ICONS_DIR);
      throw error;
    }
  } finally {
    await fs.remove(tempDir);
  }

  logger.info("[CustomIcon] Saved a custom app icon");
  return getCustomIconStatus();
};

/** Removes the uploaded icon, which brings the built-in icons back. */
export const removeCustomIcon = (): CustomIconStatus => {
  const iconPath = getCustomIconPath();
  if (pathExistsSafeSync(iconPath, CUSTOM_ICONS_DIR)) {
    unlinkSafeSync(iconPath, CUSTOM_ICONS_DIR);
    logger.info("[CustomIcon] Removed the custom app icon");
  }
  return getCustomIconStatus();
};
