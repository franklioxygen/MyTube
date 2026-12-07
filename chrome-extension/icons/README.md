# Icons Directory

This directory contains the MyTube brand icon in the sizes Chrome needs:

- `icon16.png` (16x16 pixels)
- `icon32.png` (32x32 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)
- `mytube-logo.png` (512x512 pixels, the white mark shown in the popup and options headers)

## Creating Icons

See `../ICONS.md` for instructions on creating icons.

## Quick Option

The MyTube web icon comes in the sizes the extension needs:
1. Copy `../../frontend/public/favicon-16.png`, `favicon-32.png` and `favicon-48.png` as they are
2. Resize `../../frontend/public/favicon.png` (512x512) for the 128x128 icon
3. Save in this directory with the appropriate names

## Testing Without Icons

The extension will work without icons, but Chrome will show a default extension icon. The functionality is not dependent on custom icons.
