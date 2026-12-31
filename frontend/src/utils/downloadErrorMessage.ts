import type { TranslationKey } from './translations';

/**
 * Backend failure messages that have a translation. Each key must match the
 * backend text exactly - see YOUTUBE_COOKIES_EXPIRED_MESSAGE and
 * YOUTUBE_NO_FORMATS_MESSAGE in backend/src/utils/ytdlp/errorClassification.ts.
 */
const LOCALIZED_DOWNLOAD_ERRORS: Record<string, TranslationKey> = {
    "YouTube refused the download (HTTP 403). Try updating yt-dlp in Settings first. If that doesn't help, your YouTube cookies may have expired; please re-upload them.":
        'youtubeCookiesMayHaveExpired',
    // The wording up to v1.11.33, still stored in the download history.
    'YouTube refused the download (HTTP 403). Your YouTube cookies may have expired; please re-upload them.':
        'youtubeCookiesMayHaveExpired',
    'YouTube returned no downloadable formats. Try updating yt-dlp in Settings first, then download the video again.':
        'youtubeNoFormats',
};

/** The translation key for a stored download error, if it has one. */
export function getDownloadErrorKey(error: string): TranslationKey | undefined {
    return LOCALIZED_DOWNLOAD_ERRORS[error];
}
