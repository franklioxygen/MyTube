import { createSvgIcon } from "@mui/material/utils";

/*
 * Seek glyphs shared with the iOS app (Assets.xcassets/Seek): one, two or
 * three chevrons for the short, medium and long intervals. Backward is the
 * forward glyph mirrored; the round-joined stroke rounds the points.
 */

const ONE = "M7.35 4.50L17.35 12L7.35 19.50L11.25 12Z";
const TWO =
  "M4.40 4.70L13.00 12L4.40 19.30L7.70 12Z M11.70 4.70L20.30 12L11.70 19.30L15.00 12Z";
const THREE =
  "M2.35 5.20L9.55 12L2.35 18.80L5.15 12Z M8.75 5.20L15.95 12L8.75 18.80L11.55 12Z M15.15 5.20L22.35 12L15.15 18.80L17.95 12Z";

const MIRROR = "matrix(-1 0 0 1 24 0)";

const glyph = (d: string, mirrored: boolean) => (
  <path
    d={d}
    transform={mirrored ? MIRROR : undefined}
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinejoin="round"
  />
);

export const SeekForward1 = createSvgIcon(glyph(ONE, false), "SeekForward1");
export const SeekForward2 = createSvgIcon(glyph(TWO, false), "SeekForward2");
export const SeekForward3 = createSvgIcon(glyph(THREE, false), "SeekForward3");
export const SeekBackward1 = createSvgIcon(glyph(ONE, true), "SeekBackward1");
export const SeekBackward2 = createSvgIcon(glyph(TWO, true), "SeekBackward2");
export const SeekBackward3 = createSvgIcon(glyph(THREE, true), "SeekBackward3");
