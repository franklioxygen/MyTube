#!/usr/bin/env python3
"""Writes ../preview/*.svg: the pictures the brand README shows.

They are drawn from the same geometry as the kit, so they cannot drift from it.
Each one carries its own background, so it reads on a light and on a dark page,
and none of them contains words, so both language versions of the README share them.

    python3 brand/source/preview.py
"""
# pylint: disable=invalid-name,line-too-long,missing-function-docstring
import re
from pathlib import Path

import build as b

OUT = Path(__file__).resolve().parent.parent / "preview"
NIGHT = "#0C1211"
MUTE = "#5D6B69"
MONO = 'font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"'
WIDTH = 960


def doc(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{b.n(w)}" height="{b.n(h)}" viewBox="0 0 {b.n(w)} {b.n(h)}">{body}</svg>\n'


def panel(x, y, w, h, fill, r=22):
    return f'<rect x="{b.n(x)}" y="{b.n(y)}" width="{b.n(w)}" height="{b.n(h)}" rx="{r}" fill="{fill}"/>'


def place(svg_text, cx, cy, height):
    """Nest one of the kit's SVG files, centred on (cx, cy) and scaled to the given height."""
    w, h = (float(v) for v in re.search(r'width="([\d.]+)" height="([\d.]+)"', svg_text).groups())
    width = w * height / h
    inner = re.sub(r"<title>.*?</title>", "", svg_text[svg_text.index(">") + 1:svg_text.rindex("</svg>")])
    return (f'<svg x="{b.n(cx - width / 2)}" y="{b.n(cy - height / 2)}" width="{b.n(width)}" height="{b.n(height)}" '
            f'viewBox="0 0 {b.n(w)} {b.n(h)}">{inner}</svg>')


def hero():
    h = 380
    return doc(WIDTH, h, panel(0, 0, WIDTH, h, b.PAPER, 28) + b.mark(WIDTH / 2, h / 2, 1.8, colour=b.INK))


def construction():
    """The mark's skeleton: the triangle's outline, the loop's centre line, and the two straight lines they share."""
    w, h, k = WIDTH, 420, 1.9
    cx, cy = w / 2, h / 2
    (tri, tri_r), (loop, loop_r) = b.mark_parts(cx, cy, k)
    left, top, bottom, right, x = tri[0][0], tri[0][1], tri[2][1], loop[1][0], tri[1][0]
    ghost = b.mark(cx, cy, k, colour=b.INK).replace("<path ", '<path fill-opacity=".1" ', 1)
    edge = f'stroke="{b.TEAL}" stroke-width="1.8" stroke-linecap="round" fill="none"'
    label = f'{MONO} font-size="15" fill="{MUTE}"'
    start, end = loop[0], loop[-1]
    axes = (f'<path d="M{b.n(left - 44)} {b.n(cy)}H{b.n(right + 44)}M{b.n(x)} {b.n(top - 36)}V{b.n(bottom + 36)}" '
            f'stroke="{b.TEAL}" stroke-opacity=".3"/>')
    shared = (f'<path d="M{b.n(tri[0][0])} {b.n(tri[0][1])}L{b.n(loop[1][0])} {b.n(loop[1][1])}'
              f'M{b.n(tri[2][0])} {b.n(tri[2][1])}L{b.n(loop[2][0])} {b.n(loop[2][1])}" '
              f'stroke="{b.TEAL}" stroke-opacity=".5" stroke-dasharray="3 5"/>')
    dots = "".join(f'<circle cx="{b.n(px)}" cy="{b.n(py)}" r="3.6" fill="#fff" stroke="{b.TEAL}" stroke-width="1.6"/>'
                   for px, py in (start, end))
    return doc(w, h, panel(0, 0, w, h, b.PAPER) + ghost + axes + shared
               + f'<path d="{b.round_polygon(tri, tri_r)}" {edge}/><path d="{b.centre_line(loop, loop_r)}" {edge}/>' + dots
               + f'<text x="{b.n(start[0] + 9)}" y="{b.n(start[1] - 12)}" {label}>a</text>'
               + f'<text x="{b.n(end[0] - 12)}" y="{b.n(end[1] - 10)}" text-anchor="end" {label}>b</text>')


def marks():
    """The mark in each permitted colouring, on the kind of background it is meant for."""
    cells = [(b.PAPER, b.INK, None), (b.PAPER, b.TEAL, None), (b.PAPER, b.INK, b.TEAL), (NIGHT, b.MINT, None), (NIGHT, b.WHITE, None)]
    gap, h = 20, 150
    cw = (WIDTH - gap * (len(cells) - 1)) / len(cells)
    body = "".join(panel(i * (cw + gap), 0, cw, h, bg, 18) + b.mark(i * (cw + gap) + cw / 2, h / 2, 0.5, colour=c, play=play)
                   for i, (bg, c, play) in enumerate(cells))
    return doc(WIDTH, h, body)


def lockups():
    gap, cw = 20, (WIDTH - 20) / 2
    rows = [(b.horizontal, 220, 104), (b.stacked, 290, 190)]
    body, y = "", 0
    for make, ph, height in rows:
        for i, (bg, colour) in enumerate(((b.PAPER, b.INK), (NIGHT, b.WHITE))):
            x0 = i * (cw + gap)
            body += panel(x0, y, cw, ph, bg) + place(make(colour), x0 + cw / 2, y + ph / 2, height)
        y += ph + gap
    return doc(WIDTH, y - gap, body)


def app_icons():
    """Default, dark and tinted, in that order."""
    size, gap, h = 168, 56, 280
    x0 = (WIDTH - (3 * size + 2 * gap)) / 2
    body = panel(0, 0, WIDTH, h, b.PAPER)
    for i, kind in enumerate(("light", "dark", "tinted")):
        icon = b.app_icon(kind, radius=0.225, prefix=f"mt-pv-{kind}")
        body += place(icon, x0 + i * (size + gap) + size / 2, h / 2, size)
    return doc(WIDTH, h, body)


def sizes():
    """The icon from 120 px down to 16 px, each with its pixel size underneath."""
    steps, gap, h, base = (120, 76, 60, 48, 32, 16), 40, 230, 160
    x = (WIDTH - (sum(steps) + gap * (len(steps) - 1))) / 2
    body = panel(0, 0, WIDTH, h, b.PAPER)
    for s in steps:
        icon = b.pixel_badge(s) if s <= 32 else b.badge(small=s <= 48, prefix=f"mt-pv-{s}")
        body += place(icon, x + s / 2, base - s / 2, s)
        body += f'<text x="{b.n(x + s / 2)}" y="{base + 28}" text-anchor="middle" {MONO} font-size="13" fill="{MUTE}">{s}</text>'
        x += s + gap
    return doc(WIDTH, h, body)


def colours():
    swatches = [(b.INK, "#fff"), (b.TEAL, "#fff"), (b.MINT, b.INK), (b.PAPER, b.INK)]
    gap, h = 14, 120
    cw = (WIDTH - gap * 4) / 5
    body = ('<defs><linearGradient id="mt-pv-icon" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="{b.ICON_TOP}"/><stop offset="1" stop-color="{b.ICON_BOTTOM}"/></linearGradient></defs>')
    for i, (fill, ink) in enumerate(swatches + [("url(#mt-pv-icon)", "#fff")]):
        x = i * (cw + gap)
        text = fill if fill.startswith("#") else f"{b.ICON_TOP} → {b.ICON_BOTTOM}"
        body += (f'<rect x="{b.n(x + .5)}" y=".5" width="{b.n(cw - 1)}" height="{h - 1}" rx="16" fill="{fill}" stroke="{b.INK}" stroke-opacity=".08"/>'
                 f'<text x="{b.n(x + 16)}" y="{h - 18}" {MONO} font-size="12.5" fill="{ink}">{text}</text>')
    return doc(WIDTH, h, body)


def main():
    OUT.mkdir(exist_ok=True)
    for old in OUT.iterdir():
        old.unlink()
    pictures = {"hero": hero, "construction": construction, "marks": marks, "lockups": lockups,
                "app-icons": app_icons, "sizes": sizes, "colours": colours}
    for name, draw in pictures.items():
        (OUT / f"{name}.svg").write_text(draw())
    print("wrote", len(pictures), "previews")


if __name__ == "__main__":
    main()
