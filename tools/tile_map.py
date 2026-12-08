#!/usr/bin/env python3
"""
Cut the 1929 Rawalpindi Guide Map scan into tiles.

Two outputs:
  1. research tiles  -> research/tiles/   (overlapping ~1500 px tiles + a low-res overview)
     Used for reading place names by eye. Each file name holds its pixel origin
     on the full map, e.g. tile_x2600_y1300.jpg, so any label found in a tile
     can be converted back to full-map coordinates: full = origin + local.
  2. game tiles      -> public/map/       (an image pyramid of 512 px WebP tiles)
     Used by the in-game map viewer so the big map stays smooth to pan and zoom.
     Level 0 is the full-size scan, level 1 is half size, level 2 a quarter, ...

Usage:
  python3 tools/tile_map.py                # both outputs
  python3 tools/tile_map.py --research     # only research tiles
  python3 tools/tile_map.py --game         # only game tiles

If you get a sharper scan of the same map, drop it in assets/map/ as scan-000.jpg
and run this again. Everything else (gazetteer, game) uses fractional coordinates
via research/map_meta.json, so a different resolution only needs a rescale.
"""
import argparse
import json
import math
import os
import sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None  # the scan is big; we trust our own file

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCAN = os.path.join(ROOT, "assets", "map", "scan-000.jpg")


def research_tiles(im: Image.Image, size=1500, overlap=200):
    out = os.path.join(ROOT, "research", "tiles")
    os.makedirs(out, exist_ok=True)
    w, h = im.size
    step = size - overlap

    def starts(total):
        s = list(range(0, max(total - size, 0) + 1, step))
        if s[-1] + size < total:
            s.append(total - size)  # last tile flush with the edge
        return s

    index = []
    for y in starts(h):
        for x in starts(w):
            name = f"tile_x{x:04d}_y{y:04d}.jpg"
            im.crop((x, y, x + size, y + size)).save(os.path.join(out, name), quality=92)
            index.append({"file": name, "x": x, "y": y, "w": size, "h": size})

    ov_w = 1600
    ov = im.resize((ov_w, round(h * ov_w / w)), Image.LANCZOS)
    ov.save(os.path.join(ROOT, "research", "overview.jpg"), quality=90)
    with open(os.path.join(out, "index.json"), "w") as f:
        json.dump({"source": "assets/map/scan-000.jpg", "full_size": [w, h], "tiles": index}, f, indent=1)
    print(f"research: {len(index)} tiles of {size}px (+overview) -> {out}")


def game_tiles(im: Image.Image, tile=512):
    out = os.path.join(ROOT, "public", "map")
    os.makedirs(out, exist_ok=True)
    w, h = im.size
    levels = []
    level = 0
    cur = im
    while True:
        cw, ch = cur.size
        cols, rows = math.ceil(cw / tile), math.ceil(ch / tile)
        ldir = os.path.join(out, str(level))
        os.makedirs(ldir, exist_ok=True)
        for r in range(rows):
            for c in range(cols):
                box = (c * tile, r * tile, min((c + 1) * tile, cw), min((r + 1) * tile, ch))
                cur.crop(box).save(os.path.join(ldir, f"{c}_{r}.webp"), quality=82, method=6)
        levels.append({"level": level, "width": cw, "height": ch, "cols": cols, "rows": rows})
        if cw <= 1024 and ch <= 1024:
            break
        level += 1
        cur = im.resize((max(1, w >> level), max(1, h >> level)), Image.LANCZOS)
    with open(os.path.join(out, "pyramid.json"), "w") as f:
        json.dump({"tileSize": tile, "width": w, "height": h, "levels": levels}, f, indent=1)
    n = sum(l["cols"] * l["rows"] for l in levels)
    print(f"game: {len(levels)} levels, {n} tiles -> {out}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--research", action="store_true")
    ap.add_argument("--game", action="store_true")
    a = ap.parse_args()
    both = not (a.research or a.game)
    if not os.path.exists(SCAN):
        sys.exit(f"missing {SCAN}: extract it from the PDF first (pdfimages -j -f 1 -l 1 map.pdf assets/map/scan)")
    im = Image.open(SCAN).convert("RGB")
    meta = {"source": "Survey of India, Rawalpindi Guide Map (1929), scale 3 inches = 1 mile",
            "holder": "John R. Borchert Map Library, University of Minnesota (Ames Library of South Asia)",
            "file": "assets/map/scan-000.jpg", "width": im.size[0], "height": im.size[1]}
    with open(os.path.join(ROOT, "research", "map_meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    if both or a.research:
        research_tiles(im)
    if both or a.game:
        game_tiles(im)


if __name__ == "__main__":
    main()
