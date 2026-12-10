# MyTube brand

[中文](README-zh.md)

![The MyTube mark](preview/hero.svg)

**One play button, and one line that loops round into infinity.**

A solid play triangle sits on the left. A single line of constant width leaves its tip, passes through the centre, goes round the right-hand loop and stops at the upper right. Together the two halves make an infinity sign.

This folder holds the mark, the wordmark, the icons and the script that draws all of them. Everything MyTube ships, from the browser tab icon to the iOS app icon, is exported from here.

## Idea

- **Play.** The solid triangle points right, so the mark says video at a glance. It is the only solid shape in the mark.
- **Infinity.** Two facing loops make ∞: a saved video stays, and can be watched again and again.
- **One tube.** The right-hand loop is a line of constant width with round ends, drawn in one stroke. It is itself a tube.

## Construction

![Construction of the mark](preview/construction.svg)

The grey shape is the finished mark. The teal lines are what it is built from: the outline of the triangle, and the centre line of the loop from its start (a) to its end (b).

- **Two straight lines.** The triangle's top edge carries on through the crossing to become the loop's lower edge. The loop's end lies on the line of the triangle's bottom edge. The dashed lines show both.
- **Height 140, line width 22.** The loop is thick enough that it does not look much weaker than the solid triangle when the mark is small.
- **The loop is rounder than the triangle.** The triangle's corners have radius 16 and the loop's have radius 22. Rounder corners sit further inside their box, so the loop is 8% wider, which puts its top and bottom on the same lines as the triangle's.
- **The opening is 1.4 line widths.** The round end stops above the crossing and touches nothing.
- **Slightly right of centre in a container.** The solid half is heavier. Inside a square or a circle the mark moves right by 3.5% of its own width, and is centred on its bounding box vertically.

These numbers are the constants at the top of [`source/build.py`](source/build.py).

## Mark

![The mark in its five colourings](preview/marks.svg)

The mark is one colour, or two: one for the play triangle and one for the line. From left to right: ink, teal and two-tone for light backgrounds, then mint and white for dark ones.

## Lockups

![Horizontal and stacked lockups on light and dark](preview/lockups.svg)

The wordmark MYTUBE is drawn by hand with the same round-ended line, so it needs no font.

## Icons

![App icon: default, dark and tinted](preview/app-icons.svg)

The app icon has three appearances, shown here as default, dark and tinted. The default has a white line and a mint triangle on the teal gradient. The dark one swaps to a mint line and a white triangle on near-black. The tinted one is greyscale on black, which iOS then colours.

The web app and the browser extension use the default appearance only.

![The icon from 120 to 16 pixels](preview/sizes.svg)

Small sizes are not plain reductions:

- The web icons (`favicon.svg` and the 48px and 128px PNGs) use a bolder drawing: the mark is larger inside the badge and its line is thicker.
- The 32px and 16px icons are drawn on the pixel grid, so their edges fall on whole pixels.
- At 16px there is no room for the opening, so the loop closes.

## Colour

![Colour swatches](preview/colours.svg)

| Name | Value | Use |
| --- | --- | --- |
| Ink | `#0B1F1E` | Mark and wordmark on light backgrounds |
| Teal | `#0F766E` | The brand colour, and the web app's primary colour |
| Mint | `#2DD4BF` | Mark on dark backgrounds |
| Paper | `#F6F8F7` | Light background |
| Icon gradient | `#15968A → #0B524C` | Background of the app icon and the web icons |
| Icon mint | `#7FF3E1` | Play triangle on the default icon |

## Usage

- Keep clear space of at least two line widths on every side. That is 2/7 of the mark's height.
- The bare mark is at least 24px wide, and the horizontal lockup at least 120px. Below that, use the web icons.
- In a square or round container, move the mark right by 3.5% of its width. The `app-icon`, `badge` and `favicon` files and `png/mark-*-1024.png` already do.
- Use ink or teal on light backgrounds, and white or mint on dark ones.
- Gradients are only for the icon background and the tinted appearance.
- Do not stretch or rotate the mark, and do not add an outline or a shadow.
- Do not close the opening or hollow out the play triangle. The 16px icon is the one exception.
- Do not put the mark in a red rounded rectangle.

## Files

Every SVG is made of filled paths, with no strokes and no transforms inside the artwork, so the files open the same way in Figma, Illustrator and Xcode, and in print.

| File | What it is |
| --- | --- |
| `svg/mark-{ink,teal,mint,white}.svg` | The mark alone, with a small margin |
| `svg/mark-two-tone.svg` | Teal play triangle, ink line |
| `svg/logo-horizontal-*.svg`, `svg/logo-stacked-*.svg` | Mark with wordmark |
| `svg/wordmark-*.svg` | The wordmark alone |
| `png/app-icon-1024.png`, `-dark-`, `-tinted-` | The iOS app icon's default, dark and tinted appearances (RGB, no alpha) |
| `svg/app-icon-foreground.svg` | The mark alone on a transparent 1024px canvas, for layered icon tools |
| `svg/android-adaptive-foreground.svg` | The same, shrunk into the 66/108 safe circle of an Android adaptive icon |
| `svg/badge.svg`, `png/badge-1024.png` | The icon with its own rounded corners, for places that do not mask it |
| `svg/favicon.svg`, `png/favicon.ico`, `png/favicon-{16,32,48,128}.png` | Web icons |
| `png/icon-{192,512}.png` | Web app icons, `purpose: any`, with rounded corners |
| `png/icon-maskable-{192,512}.png` | Web app icons, `purpose: maskable`, full bleed |
| `png/apple-touch-icon.png` | The icon iOS uses when the web app is added to the home screen |
| `png/extension-128.png` | Chrome Web Store icon: 96px of artwork inside a 128px canvas |
| `png/mark-{ink,white}-1024.png`, `png/mark-white-512.png` | The mark on a transparent square |
| `preview/*.svg` | The pictures on this page |

## Where the files are used

The apps keep copies of these files. The copies are identical to the kit, byte for byte.

| Kit file | Copy |
| --- | --- |
| `png/favicon.ico` | `frontend/public/favicon.ico` |
| `svg/favicon.svg` | `frontend/public/favicon.svg` (also the header and login page logo) |
| `png/favicon-{16,32,48}.png` | `frontend/public/favicon-{16,32,48}.png` and `chrome-extension/icons/icon{16,32,48}.png` |
| `png/icon-512.png` | `frontend/public/favicon.png` |
| `png/icon-192.png` | `frontend/public/icon-192.png` |
| `png/icon-maskable-{192,512}.png` | `frontend/public/icon-maskable-{192,512}.png` |
| `png/apple-touch-icon.png` | `frontend/public/apple-touch-icon.png` |
| `png/extension-128.png` | `chrome-extension/icons/icon128.png` |
| `png/mark-white-512.png` | `chrome-extension/icons/mytube-logo.png` (popup and options headers) |
| `png/app-icon-1024.png`, `-dark-`, `-tinted-` | The iOS app's icon set, in its own project |

After changing the artwork:

1. Rebuild the kit and copy the files in the table to their places.
2. Run `npm run package` in `chrome-extension` to rebuild the extension archive.

An admin can replace the web app's icons on their own server without a rebuild, under Settings → Interface & Display → App Icon: see "Custom app icons" in the [Docker guide](../documents/en/docker-guide.md#custom-app-icons).

## Classic icon

`legacy/mytube-classic-512.png` is the TV-set icon MyTube used before this mark. It is not part of the kit: no app ships it and `build.py` does not draw it. It is kept for anyone who prefers it on their own server, who can upload it under Settings → Interface & Display → App Icon. It is the old `favicon.svg` on an opaque white square, so iOS does not fill the corners with black.

## Rebuilding

Every file is drawn by `source/build.py` from the constants at its top. It needs Python 3 with Pillow, and Google Chrome or Chromium, which it runs headless to turn SVG into PNG. Set `CHROME` to the browser binary if the script does not find it.

```bash
python3 brand/source/build.py
```

```bash
python3 brand/source/preview.py
```

The SVG files come out the same on every machine. The PNG files can differ by a few bytes from one browser version to the next, so commit them only when the artwork has changed.
