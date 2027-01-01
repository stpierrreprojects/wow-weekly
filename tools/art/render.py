#!/usr/bin/env python3
"""Generate retro 1980s MAD Magazine / National Lampoon tabloid art for W.O.W. Weekly."""

from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
PUBLIC.mkdir(parents=True, exist_ok=True)

NEWSPRINT = (244, 236, 216)   # #f4ecd8
NEWSPRINT_DARK = (232, 221, 194)
INK = (24, 21, 18)            # #181512
CRIMSON = (201, 42, 42)       # #c92a2a
MUSTARD = (230, 168, 23)      # #e6a817
CYAN = (11, 114, 133)         # #0b7285
CREAM = (252, 248, 238)

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def draw_halftone(draw: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, step: int, radius: int, color):
    for y in range(y0, y1, step):
        for x in range(x0, x1, step):
            draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color)


def draw_starburst(draw: ImageDraw.ImageDraw, cx: float, cy: float, r_outer: float, r_inner: float, points: int, fill, outline, width: int = 4):
    coords = []
    for i in range(points * 2):
        angle = math.pi * i / points - math.pi / 2
        r = r_outer if i % 2 == 0 else r_inner
        coords.append((cx + r * math.cos(angle), cy + r * math.sin(angle)))
    draw.polygon(coords, fill=fill, outline=outline)
    # Thick outline pass
    for i in range(len(coords)):
        p1 = coords[i]
        p2 = coords[(i + 1) % len(coords)]
        draw.line([p1, p2], fill=outline, width=width)


def draw_3d_text(draw: ImageDraw.ImageDraw, pos, text: str, font, fill, shadow_color, depth: int = 8, stroke_width: int = 4):
    x, y = pos
    # Extruded 3D comic shadow
    for d in range(depth, 0, -1):
        draw.text((x + d, y + d), text, font=font, fill=shadow_color, stroke_width=stroke_width, stroke_fill=shadow_color)
    # Main face with thick ink stroke
    draw.text((x, y), text, font=font, fill=fill, stroke_width=stroke_width, stroke_fill=INK)


def write_favicon_svg():
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="2" y="2" width="60" height="60" rx="8" fill="#f4ecd8" stroke="#181512" stroke-width="4"/>
  <rect x="6" y="6" width="52" height="52" rx="5" fill="#e6a817" stroke="#181512" stroke-width="2.5"/>
  <polygon points="32,7 37,16 47,12 45,22 55,25 48,33 54,42 43,43 44,53 34,49 27,57 23,47 13,50 16,40 8,34 16,27 11,17 21,18 24,8 30,15" fill="#c92a2a" stroke="#181512" stroke-width="2"/>
  <text x="33.5" y="40" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="18" fill="#181512">WOW</text>
  <text x="32" y="38.5" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="18" fill="#fcf8ee" stroke="#181512" stroke-width="1.2">WOW</text>
</svg>
"""
    (PUBLIC / "favicon.svg").write_text(svg, encoding="utf-8")


def make_icon(size: int, maskable: bool = False) -> Image.Image:
    img = Image.new("RGB", (size, size), NEWSPRINT)
    draw = ImageDraw.Draw(img)

    pad = int(size * (0.14 if maskable else 0.06))
    inner = size - pad * 2

    # Background halftone texture
    draw_halftone(draw, 0, 0, size, size, max(14, size // 26), max(2, size // 160), NEWSPRINT_DARK)

    # Outer comic box
    if not maskable:
        draw.rectangle((pad + 10, pad + 10, size - pad + 10, size - pad + 10), fill=INK)
    draw.rectangle((pad, pad, size - pad, size - pad), fill=MUSTARD, outline=INK, width=max(4, size // 42))

    # Inner starburst
    cx, cy = size / 2, size * 0.45
    draw_starburst(draw, cx, cy, inner * 0.44, inner * 0.31, 16, CRIMSON, INK, width=max(3, size // 70))

    # Big chunky W.O.W.
    f_wow = ImageFont.truetype(FONT_BOLD, int(inner * 0.215))
    bbox = draw.textbbox((0, 0), "W.O.W.", font=f_wow)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw_3d_text(
        draw,
        (cx - tw / 2 - bbox[0], cy - th / 2 - bbox[1] - inner * 0.02),
        "W.O.W.",
        f_wow,
        CREAM,
        INK,
        depth=max(4, size // 45),
        stroke_width=max(2, size // 85),
    )

    # Bottom banner "WEEKLY"
    banner_h = int(inner * 0.19)
    by0 = size - pad - banner_h - int(inner * 0.05)
    by1 = by0 + banner_h
    bx0 = pad + int(inner * 0.09)
    bx1 = size - pad - int(inner * 0.09)
    draw.rectangle((bx0 + 6, by0 + 6, bx1 + 6, by1 + 6), fill=INK)
    draw.rectangle((bx0, by0, bx1, by1), fill=INK, outline=INK)
    f_wk = ImageFont.truetype(FONT_MONO, int(banner_h * 0.62))
    wb = draw.textbbox((0, 0), "WEEKLY", font=f_wk)
    wtw, wth = wb[2] - wb[0], wb[3] - wb[1]
    draw.text(
        (cx - wtw / 2 - wb[0], by0 + (banner_h - wth) / 2 - wb[1]),
        "WEEKLY",
        font=f_wk,
        fill=MUSTARD,
    )

    return img


def make_og() -> Image.Image:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), NEWSPRINT)
    draw = ImageDraw.Draw(img)

    # Subtle halftone grid across background
    draw_halftone(draw, 12, 12, W - 12, H - 12, 22, 3, NEWSPRINT_DARK)

    # Double newspaper border
    draw.rectangle((24, 24, W - 24, H - 24), outline=INK, width=7)
    draw.rectangle((38, 38, W - 38, H - 38), outline=INK, width=3)

    # Top ear boxes
    f_ear = ImageFont.truetype(FONT_MONO, 19)
    f_ear_big = ImageFont.truetype(FONT_BOLD, 22)

    # Left ear box (centered)
    lx0, ly0, lx1, ly1 = 66, 62, 300, 140
    draw.rectangle((lx0 + 5, ly0 + 5, lx1 + 5, ly1 + 5), fill=INK)
    draw.rectangle((lx0, ly0, lx1, ly1), fill=MUSTARD, outline=INK, width=4)
    l1 = draw.textbbox((0, 0), "PRICE: CHEAP", font=f_ear_big)
    draw.text((lx0 + (lx1 - lx0 - (l1[2] - l1[0])) / 2, 74), "PRICE: CHEAP", font=f_ear_big, fill=INK)
    l2 = draw.textbbox((0, 0), "(100% FREE!)", font=f_ear)
    draw.text((lx0 + (lx1 - lx0 - (l2[2] - l2[0])) / 2, 106), "(100% FREE!)", font=f_ear, fill=CRIMSON)

    # Right ear box (centered, wider)
    rx0, ry0, rx1, ry1 = W - 344, 62, W - 66, 140
    draw.rectangle((rx0 + 5, ry0 + 5, rx1 + 5, ry1 + 5), fill=INK)
    draw.rectangle((rx0, ry0, rx1, ry1), fill=CREAM, outline=INK, width=4)
    r1 = draw.textbbox((0, 0), "ISSUE #2 · JAN '27", font=f_ear_big)
    draw.text((rx0 + (rx1 - rx0 - (r1[2] - r1[0])) / 2, 74), "ISSUE #2 · JAN '27", font=f_ear_big, fill=INK)
    r2 = draw.textbbox((0, 0), "CAPE FEAR EDITION", font=f_ear)
    draw.text((rx0 + (rx1 - rx0 - (r2[2] - r2[0])) / 2, 106), "CAPE FEAR EDITION", font=f_ear, fill=CYAN)

    # Starburst behind W.O.W.
    draw_starburst(draw, 220, 295, 115, 82, 14, MUSTARD, INK, width=4)

    # Big chunky 80s W.O.W. WEEKLY nameplate
    f_main = ImageFont.truetype(FONT_BOLD, 122)
    title = "W.O.W. WEEKLY"
    tb = draw.textbbox((0, 0), title, font=f_main)
    tw = tb[2] - tb[0]
    tx = (W - tw) / 2 - tb[0]
    ty = 178
    draw_3d_text(draw, (tx, ty), title, f_main, CRIMSON, INK, depth=12, stroke_width=6)

    # Subtitle ribbon
    draw.rectangle((86, 356, W - 78, 424), fill=INK)
    draw.rectangle((78, 348, W - 86, 416), fill=INK, outline=INK, width=3)
    f_sub = ImageFont.truetype(FONT_SERIF, 32)
    sub = "COASTAL NC'S FINEST WASTE OF GOOD WI-FI"
    sb = draw.textbbox((0, 0), sub, font=f_sub)
    sw = sb[2] - sb[0]
    draw.text(((W - sw) / 2 - sb[0], 366), sub, font=f_sub, fill=MUSTARD)

    # Three column badges at bottom
    pills = [
        ("THE WEIRD", CRIMSON, CREAM),
        ("THE WACKY", MUSTARD, INK),
        ("OUT OF THIS WORLD", CYAN, CREAM),
    ]
    f_pill = ImageFont.truetype(FONT_BOLD, 26)
    pill_w = 320
    gap = 34
    start_x = (W - (pill_w * 3 + gap * 2)) // 2
    py0, py1 = 468, 540
    for idx, (label, bg, fg) in enumerate(pills):
        px0 = start_x + idx * (pill_w + gap)
        px1 = px0 + pill_w
        draw.rectangle((px0 + 7, py0 + 7, px1 + 7, py1 + 7), fill=INK)
        draw.rectangle((px0, py0, px1, py1), fill=bg, outline=INK, width=4)
        pb = draw.textbbox((0, 0), label, font=f_pill)
        pw, ph = pb[2] - pb[0], pb[3] - pb[1]
        draw.text((px0 + (pill_w - pw) / 2 - pb[0], py0 + (py1 - py0 - ph) / 2 - pb[1]), label, font=f_pill, fill=fg)

    # Bottom fine print
    f_foot = ImageFont.truetype(FONT_MONO, 17)
    foot = "WILMINGTON · TOPSAIL · BURGAW · BRUNSWICK · OUTER BANKS"
    fb = draw.textbbox((0, 0), foot, font=f_foot)
    draw.text(((W - (fb[2] - fb[0])) / 2, 562), foot, font=f_foot, fill=INK)

    return img


def main():
    write_favicon_svg()
    make_icon(512, maskable=False).save(PUBLIC / "icon-512.png", "PNG")
    make_icon(192, maskable=False).save(PUBLIC / "icon-192.png", "PNG")
    make_icon(180, maskable=False).save(PUBLIC / "apple-touch-icon.png", "PNG")
    make_icon(512, maskable=True).save(PUBLIC / "icon-maskable-512.png", "PNG")
    make_og().save(PUBLIC / "og.jpg", "JPEG", quality=92, optimize=True)
    print("Generated all W.O.W. Weekly icons and OG image in", PUBLIC)


if __name__ == "__main__":
    main()
