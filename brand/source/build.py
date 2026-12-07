#!/usr/bin/env python3
"""MyTube brand kit generator.

Rebuilds every file in ../svg and ../png from the geometry below.
Needs Python 3 with Pillow, and Google Chrome or Chromium, which is run headless to rasterise SVG.

    python3 brand/source/build.py

Set CHROME to the browser binary if it is not in one of the usual places.
"""
# The geometry keeps the short names the maths uses (x, r, k, ...) and compact one-line helpers.
# pylint: disable=invalid-name,multiple-statements,unnecessary-lambda-assignment,line-too-long
# pylint: disable=too-many-arguments,too-many-positional-arguments,too-many-locals
# pylint: disable=missing-function-docstring,import-outside-toplevel
import math
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SVG, PNG = ROOT / "svg", ROOT / "png"
CHROME_PLACES = (
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
)

# ── Colour ────────────────────────────────────────────────────────────────
INK, TEAL, MINT, PAPER, WHITE = "#0B1F1E", "#0F766E", "#2DD4BF", "#F6F8F7", "#FFFFFF"
ICON_TOP, ICON_BOTTOM = "#15968A", "#0B524C"
NIGHT_TOP, NIGHT_BOTTOM = "#14201F", "#070B0B"
MINT_HI, MINT_LO = "#7FF3E1", "#1FBFA9"

# ── Mark geometry (units; the play triangle sits on a 100 × 140 centre-line box) ──
W, H, S = 200, 140, 22          # width of the two lobes before the loop is widened, height, line width
RC, RL, RV = 16, 22, 6          # corner radius of the play triangle, of the loop, of the triangle's tip
GAP = 1.4                       # opening where the loop's end stops short of the crossing (× line width)
# The solid triangle is heavier than the open loop, so inside a square or round container the mark
# is nudged right by this much (in mark units). No vertical nudge.
OPTICAL_X, OPTICAL_Y = 8.0, 0.0


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def fillets(pts, radii):
    """Per interior vertex: (t1, t2, r, clockwise) or None for a sharp corner."""
    out = [None] * len(pts)
    for i in range(1, len(pts) - 1):
        p0, p1, p2 = pts[i - 1], pts[i], pts[i + 1]
        a = (p0[0] - p1[0], p0[1] - p1[1]); b = (p2[0] - p1[0], p2[1] - p1[1])
        la, lb = math.hypot(*a), math.hypot(*b)
        ua, ub = (a[0] / la, a[1] / la), (b[0] / lb, b[1] / lb)
        ang = math.acos(max(-1, min(1, ua[0] * ub[0] + ua[1] * ub[1])))
        r = radii[i]
        if r <= 0:
            continue
        # a segment shared with another corner gives each half its length; a free end gives all of it
        room_a = la if i == 1 else la / 2
        room_b = lb if i == len(pts) - 2 else lb / 2
        d = min(r / math.tan(ang / 2), room_a, room_b)
        r = d * math.tan(ang / 2)
        t1 = (p1[0] + ua[0] * d, p1[1] + ua[1] * d)
        t2 = (p1[0] + ub[0] * d, p1[1] + ub[1] * d)
        cw = (ua[0] * ub[1] - ua[1] * ub[0]) < 0
        out[i] = (t1, t2, r, cw)
    return out


def centre_line(pts, radii):
    f = fillets(pts, radii)
    d = [f"M{n(pts[0][0])} {n(pts[0][1])}"]
    for i in range(1, len(pts) - 1):
        if f[i] is None:
            d.append(f"L{n(pts[i][0])} {n(pts[i][1])}")
        else:
            t1, t2, r, cw = f[i]
            d.append(f"L{n(t1[0])} {n(t1[1])}A{n(r)} {n(r)} 0 0 {int(cw)} {n(t2[0])} {n(t2[1])}")
    d.append(f"L{n(pts[-1][0])} {n(pts[-1][1])}")
    return "".join(d)


def outline(pts, radii, s):
    """The same line expanded to a single filled shape (round caps and joins)."""
    h = s / 2
    f = fillets(pts, radii)
    dirs = []
    for i in range(len(pts) - 1):
        dx, dy = pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]
        l = math.hypot(dx, dy); dirs.append((dx / l, dy / l))
    left = lambda d: (d[1], -d[0])
    off = lambda p, d, k: (p[0] + k * h * left(d)[0], p[1] + k * h * left(d)[1])

    def side(k):
        cmds = []
        for i in range(1, len(pts) - 1):
            d1, d2 = dirs[i - 1], dirs[i]
            if f[i] is None:
                t1 = t2 = pts[i]; r = 0; cw = (d1[0] * d2[1] - d1[1] * d2[0]) > 0
            else:
                t1, t2, r, cw = f[i]
            a, b = off(t1, d1, k), off(t2, d2, k)
            rr = r + h if (cw and k > 0) or (not cw and k < 0) else r - h
            if rr > 0.01:
                cmds.append(("L", a)); cmds.append(("A", rr, cw, a, b))
            else:  # offset lines cross: sharp inner corner
                den = d1[0] * d2[1] - d1[1] * d2[0]
                t = ((b[0] - a[0]) * d2[1] - (b[1] - a[1]) * d2[0]) / den
                cmds.append(("L", (a[0] + d1[0] * t, a[1] + d1[1] * t)))
        return cmds

    start_l, end_l = off(pts[0], dirs[0], 1), off(pts[-1], dirs[-1], 1)
    start_r, end_r = off(pts[0], dirs[0], -1), off(pts[-1], dirs[-1], -1)
    d = [f"M{n(start_l[0])} {n(start_l[1])}"]
    for c in side(1):
        if c[0] == "L":
            d.append(f"L{n(c[1][0])} {n(c[1][1])}")
        else:
            d.append(f"A{n(c[1])} {n(c[1])} 0 0 {int(c[2])} {n(c[4][0])} {n(c[4][1])}")
    d.append(f"L{n(end_l[0])} {n(end_l[1])}A{n(h)} {n(h)} 0 0 1 {n(end_r[0])} {n(end_r[1])}")
    for c in reversed(side(-1)):
        if c[0] == "L":
            d.append(f"L{n(c[1][0])} {n(c[1][1])}")
        else:
            d.append(f"L{n(c[4][0])} {n(c[4][1])}A{n(c[1])} {n(c[1])} 0 0 {int(not c[2])} {n(c[3][0])} {n(c[3][1])}")
    d.append(f"L{n(start_r[0])} {n(start_r[1])}A{n(h)} {n(h)} 0 0 1 {n(start_l[0])} {n(start_l[1])}Z")
    return "".join(d)


def round_polygon(pts, radii):
    """Closed convex polygon (clockwise on screen) with filleted corners."""
    f = fillets([pts[-1]] + list(pts) + [pts[0]], [0] + list(radii) + [0])[1:-1]
    d = [f"M{n(f[-1][1][0])} {n(f[-1][1][1])}"]
    for t1, t2, r, cw in f:
        d.append(f"L{n(t1[0])} {n(t1[1])}A{n(r)} {n(r)} 0 0 {int(cw)} {n(t2[0])} {n(t2[1])}")
    return "".join(d) + "Z"


def grow_polygon(pts, h):
    """Move every edge of a clockwise convex polygon outward by h."""
    m, lines = len(pts), []
    for i in range(m):
        a, b = pts[i], pts[(i + 1) % m]
        dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy); dx, dy = dx / l, dy / l
        lines.append(((a[0] + h * dy, a[1] - h * dx), (dx, dy)))
    out = []
    for i in range(m):
        (p, d1), (q, d2) = lines[i - 1], lines[i]
        den = d1[0] * d2[1] - d1[1] * d2[0]
        t = ((q[0] - p[0]) * d2[1] - (q[1] - p[1]) * d2[0]) / den
        out.append((p[0] + d1[0] * t, p[1] + d1[1] * t))
    return out


def loop_scale(rc=RC, rl=RL, w=W, h=H):
    """Rounder corners sit further inside their box. The loop is widened by this factor so that its
    top and bottom edges land on the same lines as the triangle's."""
    half = math.atan2(w / 2, h / 2) / 2
    inset = lambda r: r / math.tan(half) - r
    return (h / 2 - inset(rc) + inset(rl)) / (h / 2)


def mark_parts(cx=0.0, cy=0.0, k=1.0, s=S, gap=GAP, rc=RC, rl=RL, rv=RV, w=W, h=H, lam=None):
    """(triangle points, triangle radii), (loop points, loop radii), with the bounding box centred on cx.

    The triangle's top edge runs on through the crossing to the loop's bottom corner; the loop climbs
    its right side and comes back toward the crossing along the line of the triangle's bottom edge."""
    lam = loop_scale(rc, rl, w, h) if lam is None else lam
    x = cx - (lam - 1) * w * k / 4                      # the crossing; the loop is wider than the triangle
    l, t, b = x - w * k / 2, cy - h * k / 2, cy + h * k / 2
    r, t2, b2 = x + w * k / 2 * lam, cy - h * k / 2 * lam, cy + h * k / 2 * lam
    ux, uy = w / 2, -h / 2; ln = math.hypot(ux, uy); ux, uy = ux / ln, uy / ln
    reach = (s * k + gap * s * k) / math.sin(2 * math.atan2(h, w))
    tail = (x + ux * reach, cy + uy * reach)
    triangle = ([(l, t), (x, cy), (l, b)], [rc * k, rv * k, rc * k])
    loop = ([(x, cy), (r, b2), (r, t2), tail], [0, rl * k, rl * k, 0])
    return triangle, loop


def mark_width(k=1.0, s=S):
    return (W * (1 + loop_scale()) / 2 + s) * k


def shape(strokes, s, colour, filled=True):
    """Draw a list of (points, radii) lines of width s: as one filled outline, or as live strokes."""
    if filled:
        return f'<path fill="{colour}" d="{"".join(outline(p, r, s) for p, r in strokes)}"/>'
    return (f'<path fill="none" stroke="{colour}" stroke-width="{n(s)}" stroke-linecap="round" '
            f'stroke-linejoin="round" d="{"".join(centre_line(p, r) for p, r in strokes)}"/>')


def mark(cx=0.0, cy=0.0, k=1.0, colour=INK, play=None, s=S, gap=GAP, rc=RC, rl=RL, rv=RV, w=W, h=H, lam=None):
    """The mark as filled paths. `play` gives the triangle its own colour (it is then drawn on top)."""
    (tri, tri_r), (loop, loop_r) = mark_parts(cx, cy, k, s, gap, rc, rl, rv, w, h, lam)
    half = s * k / 2
    solid = round_polygon(grow_polygon(tri, half), [r + half for r in tri_r])
    line = outline(loop, loop_r, s * k)
    if play is None or play == colour:
        return f'<path fill="{colour}" d="{solid}{line}"/>'
    return f'<path fill="{colour}" d="{line}"/><path fill="{play}" d="{solid}"/>'


# ── Wordmark: MYTUBE drawn with the same round line (cap height 100 before scaling) ──
def word_strokes(x0=0.0, baseline=0.0, k=1.0, track=44):
    c, x, out = 100, 0.0, []
    add = lambda pts, radii=None: out.append(([(x0 + (x + px) * k, baseline + py * k) for px, py in pts],
                                              [r * k for r in (radii or [0] * len(pts))]))
    w = 104; add([(0, 0), (0, -c), (w / 2, -c * .5), (w, -c), (w, 0)], [0, 3, 3, 3, 0]); x += w + track * .85   # the valley stops at half height
    w = 92;  add([(0, -c), (w / 2, -c * .46), (w, -c)]); add([(w / 2, -c * .46), (w / 2, 0)]); x += w + track * .75
    w = 84;  add([(0, -c), (w, -c)]); add([(w / 2, -c), (w / 2, 0)]); x += w + track * .8
    w = 82;  add([(0, -c), (0, 0), (w, 0), (w, -c)], [0, w / 2, w / 2, 0]); x += w + track
    r1, r2, sw = 24, 26, 40
    add([(0, 0), (0, -c)])
    add([(0, -c), (sw + r1, -c), (sw + r1, -c + 2 * r1), (0, -c + 2 * r1)], [0, r1, r1, 0])
    add([(0, -c + 2 * r1), (sw + 2 + r2, -c + 2 * r1), (sw + 2 + r2, 0), (0, 0)], [0, r2, r2, 0]); x += sw + 2 + r2 + track
    w = 62;  add([(w, -c), (0, -c), (0, 0), (w, 0)]); add([(0, -53), (w * .78, -53)]); x += w
    return out, x * k


WORD_W = word_strokes()[1]


def wordmark(x, baseline, k, colour, s=16, filled=True):
    return shape(word_strokes(x, baseline, k)[0], s * k, colour, filled)


def svg(w, h, body, defs="", title="MyTube"):
    d = f"<defs>{defs}</defs>" if defs else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{n(w)}" height="{n(h)}" viewBox="0 0 {n(w)} {n(h)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{d}{body}</svg>\n')


# ── Compositions ──────────────────────────────────────────────────────────
def mark_file(colour, play=None):
    return svg(mark_width() + 40, H + S + 40, mark(mark_width() / 2 + 20, (H + S) / 2 + 20, colour=colour, play=play))


def mark_square(colour):
    return svg(1024, 1024, mark(512 + OPTICAL_X * 3.3, 512, k=3.3, colour=colour))


def horizontal(colour):
    k = 0.6; mw = mark_width(); wm_x = 20 + mw + 50; cy = (H + S) / 2 + 20
    return svg(wm_x + WORD_W * k + 28, H + S + 40, mark(20 + mw / 2, cy, colour=colour) + wordmark(wm_x, cy + 50 * k, k, colour, s=16))


def stacked(colour):
    k = 0.4; ww = WORD_W * k; width = ww + 60; cy = (H + S) / 2 + 20
    return svg(width, 278, mark(width / 2 + OPTICAL_X / 2, cy, colour=colour) + wordmark((width - ww) / 2, 244, k, colour, s=20))


def wordmark_only(colour):
    return svg(WORD_W + 40, 140, wordmark(20, 120, 1, colour))


ICON_K = 2.6


def icon_defs(kind, p):
    if kind == "light":
        return (f'<linearGradient id="{p}-bg" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="{ICON_TOP}"/>'
                f'<stop offset="1" stop-color="{ICON_BOTTOM}"/></linearGradient>')
    if kind == "dark":
        return (f'<linearGradient id="{p}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{NIGHT_TOP}"/>'
                f'<stop offset="1" stop-color="{NIGHT_BOTTOM}"/></linearGradient>')
    if kind == "tinted":
        return (f'<linearGradient id="{p}-line" gradientUnits="userSpaceOnUse" x1="512" y1="300" x2="512" y2="730">'
                '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9b9b9"/></linearGradient>')
    return ""


def app_icon(kind="light", size=1024, radius=0.0, k=ICON_K, inset=1.0, prefix=None, **geometry):
    """kind: light | dark | tinted | foreground. inset < 1 shrinks the whole icon inside a transparent canvas."""
    p = prefix or f"mt-{kind}"
    m = lambda colour, play=None: mark(512 + OPTICAL_X * k, 512 + OPTICAL_Y * k, k=k, colour=colour, play=play, **geometry)
    defs = icon_defs(kind, p)
    if kind == "light":                                   # white loop, mint play triangle
        body = f'<rect width="1024" height="1024" fill="url(#{p}-bg)"/>' + m(WHITE, MINT_HI)
    elif kind == "dark":                                  # mint loop, white play triangle
        body = f'<rect width="1024" height="1024" fill="url(#{p}-bg)"/>' + m(MINT, WHITE)
    elif kind == "tinted":
        body = '<rect width="1024" height="1024" fill="#000"/>' + m(f"url(#{p}-line)")
    else:
        body = m(WHITE)
    if radius:
        defs += f'<clipPath id="{p}-clip"><rect width="1024" height="1024" rx="{n(1024 * radius)}"/></clipPath>'
        body = f'<g clip-path="url(#{p}-clip)">{body}</g>'
    if inset != 1.0:
        body = f'<g transform="translate({n(512 * (1 - inset))} {n(512 * (1 - inset))}) scale({n(inset)})">{body}</g>'
    out = svg(1024, 1024, body, defs)
    return out.replace('width="1024" height="1024" viewBox', f'width="{size}" height="{size}" viewBox', 1)


def badge(size=1024, small=False, inset=1.0, prefix=None):
    """Rounded-square badge for favicons and anywhere the platform does not mask the icon."""
    extra = dict(k=3.0, s=27, gap=1.1) if small else {}
    return app_icon("light", size, radius=0.225, inset=inset, prefix=prefix or ("mt-fav" if small else "mt-badge"), **extra)


def pixel_badge(px):
    """16 and 32 px favicons drawn on the pixel grid: edges sit on whole pixels."""
    if px == 16:
        geo, rx = dict(cx=8, cy=8, w=10, h=6, s=2, gap=-0.55, rc=0.01, rl=0.01, rv=0.01, lam=1), 3.6   # too small for an opening: the loop closes
    else:
        geo, rx = dict(cx=16, cy=16, w=19, h=11, s=3, gap=1.0, rc=1, rl=1.5, rv=0.5, lam=1), 7.2
    body = f'<rect width="{px}" height="{px}" rx="{rx}" fill="url(#mt-px{px}-bg)"/>' + mark(colour=WHITE, play=MINT_HI, **geo)
    return svg(px, px, body, icon_defs("light", f"mt-px{px}"))


# ── Output ────────────────────────────────────────────────────────────────
def write(name, text):
    (SVG / name).write_text(text)


def chrome():
    """The browser binary: $CHROME if set, otherwise the first usual place that exists."""
    for place in (os.environ.get("CHROME"),) + CHROME_PLACES:
        found = place and (place if Path(place).is_file() else shutil.which(place))
        if found:
            return found
    raise SystemExit("Chrome or Chromium not found. Set CHROME to the browser binary.")


def render(svg_text, out, w, h):
    """Rasterise at exactly w × h. Chrome will not open a window smaller than ~500 px, so small sizes are cropped."""
    from PIL import Image
    win_w, win_h = max(w, 600), max(h, 600)
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "p.html"
        page.write_text(f'<!doctype html><style>html,body{{margin:0;background:transparent}}svg{{display:block;width:{w}px;height:{h}px}}</style>{svg_text}')
        subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
                        "--force-device-scale-factor=1", f"--window-size={win_w},{win_h}", f"--screenshot={out}", page.as_uri()],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if (win_w, win_h) != (w, h):
        Image.open(out).crop((0, 0, w, h)).save(out)


def main():
    from PIL import Image
    SVG.mkdir(exist_ok=True); PNG.mkdir(exist_ok=True)
    for old in list(SVG.iterdir()) + list(PNG.iterdir()):
        old.unlink()

    # Every shipped SVG is plain filled paths.
    for name, colour in (("ink", INK), ("teal", TEAL), ("mint", MINT), ("white", WHITE)):
        write(f"mark-{name}.svg", mark_file(colour))
    write("mark-two-tone.svg", mark_file(INK, play=TEAL))
    for name, colour in (("ink", INK), ("white", WHITE)):
        write(f"logo-horizontal-{name}.svg", horizontal(colour))
        write(f"logo-stacked-{name}.svg", stacked(colour))
        write(f"wordmark-{name}.svg", wordmark_only(colour))
    write("app-icon.svg", app_icon("light"))
    write("app-icon-dark.svg", app_icon("dark"))
    write("app-icon-tinted.svg", app_icon("tinted"))
    write("app-icon-foreground.svg", app_icon("foreground"))
    write("android-adaptive-foreground.svg", app_icon("foreground", k=2.1))      # inside the 66/108 safe circle
    write("badge.svg", badge())
    write("favicon.svg", badge(small=True))

    for kind in ("light", "dark", "tinted"):
        out = PNG / ("app-icon-1024.png" if kind == "light" else f"app-icon-{kind}-1024.png")
        render(app_icon(kind), out, 1024, 1024)
        Image.open(out).convert("RGB").save(out)                                 # iOS icons carry no alpha
    render(app_icon("foreground"), PNG / "app-icon-foreground-1024.png", 1024, 1024)
    render(app_icon("foreground", k=2.1), PNG / "android-adaptive-foreground-1024.png", 1024, 1024)
    render(mark_square(INK), PNG / "mark-ink-1024.png", 1024, 1024)
    render(mark_square(WHITE), PNG / "mark-white-1024.png", 1024, 1024)
    # The browser extension shows the white mark in its popup and options headers.
    Image.open(PNG / "mark-white-1024.png").resize((512, 512), Image.LANCZOS).save(PNG / "mark-white-512.png")
    for name, colour in (("ink", INK), ("white", WHITE)):
        text = horizontal(colour); w = float(text.split('width="')[1].split('"')[0])
        render(text, PNG / f"logo-horizontal-{name}.png", round(w * 4), 800)

    # Web: maskable icons are full-bleed squares, "any" icons carry their own rounded corners.
    render(badge(), PNG / "badge-1024.png", 1024, 1024)
    square, rounded = Image.open(PNG / "app-icon-1024.png"), Image.open(PNG / "badge-1024.png")
    for size in (512, 192):
        square.resize((size, size), Image.LANCZOS).save(PNG / f"icon-maskable-{size}.png")
        rounded.resize((size, size), Image.LANCZOS).save(PNG / f"icon-{size}.png")
    square.resize((180, 180), Image.LANCZOS).save(PNG / "apple-touch-icon.png")

    # Favicons: 16 and 32 are drawn on the pixel grid, larger sizes come from the bold small-size badge.
    render(badge(small=True), PNG / "_small.png", 1024, 1024)
    small = Image.open(PNG / "_small.png")
    for size in (128, 48):
        small.resize((size, size), Image.LANCZOS).save(PNG / f"favicon-{size}.png")
    for size in (32, 16):
        render(pixel_badge(size), PNG / f"favicon-{size}.png", size, size)
        write(f"favicon-{size}.svg", pixel_badge(size))
    ico = [Image.open(PNG / f"favicon-{s}.png").convert("RGBA") for s in (48, 32, 16)]
    ico[0].save(PNG / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=ico[1:])
    # Chrome extension: 96 px of artwork inside a 128 px canvas, as the store guidelines ask.
    render(badge(inset=0.75), PNG / "extension-128.png", 1024, 1024)
    Image.open(PNG / "extension-128.png").resize((128, 128), Image.LANCZOS).save(PNG / "extension-128.png")
    (PNG / "_small.png").unlink()
    print("built", len(list(SVG.iterdir())), "svg,", len(list(PNG.iterdir())), "png")


if __name__ == "__main__":
    main()
