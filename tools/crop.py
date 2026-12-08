#!/usr/bin/env python3
"""
Crop a region of the full map scan and enlarge it, for reading small labels.

  python3 tools/crop.py X Y W H [SCALE] [OUT]

X, Y, W, H are full-map pixel coordinates. SCALE defaults to 3.
Output defaults to research/zoom/zoom_X_Y_W_H.png. A light sharpen is applied
because the scan is only ~96 ppi; enlarging does not add detail, it just makes
the existing pixels easier to read.
"""
import os
import sys

from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    x, y, w, h = (int(v) for v in sys.argv[1:5])
    scale = float(sys.argv[5]) if len(sys.argv) > 5 else 3.0
    out = sys.argv[6] if len(sys.argv) > 6 else os.path.join(ROOT, "research", "zoom", f"zoom_{x}_{y}_{w}_{h}.png")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im = Image.open(os.path.join(ROOT, "assets", "map", "scan-000.jpg"))
    c = im.crop((x, y, x + w, y + h)).resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    c = c.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
    c.save(out)
    print(out)


if __name__ == "__main__":
    main()
