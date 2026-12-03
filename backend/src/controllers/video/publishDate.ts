import { ValidationError } from "../../errors/DownloadErrors";

// YYYY-MM-DD or YYYYMMDD, never a mix of the two.
const PUBLISH_DATE_PATTERN = /^(\d{4})(-?)(\d{2})\2(\d{2})$/;

/**
 * Normalizes a publish date to the YYYYMMDD form stored in `videos.date`.
 * Rejects anything that is not a real calendar date, such as February 30.
 */
export const parsePublishDate = (value: unknown): string => {
  const match =
    typeof value === "string" ? PUBLISH_DATE_PATTERN.exec(value) : null;
  if (match) {
    const [, year, , month, day] = match;
    const isoDate = `${year}-${month}-${day}`;
    const parsed = new Date(`${isoDate}T00:00:00Z`);
    if (
      Number.isFinite(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === isoDate
    ) {
      return `${year}${month}${day}`;
    }
  }
  throw new ValidationError(
    "date must be a valid calendar date (YYYY-MM-DD)",
    "date"
  );
};
