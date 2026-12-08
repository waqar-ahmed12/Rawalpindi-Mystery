#!/usr/bin/env python3
"""Draw research/gazetteer.json over the map so readings can be checked by eye.
   python3 tools/plot_gazetteer.py [x y w h scale]   (default: whole map at 0.3)"""
import json, os, sys
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = json.load(open(os.path.join(ROOT, "research", "gazetteer.json"), encoding="utf-8"))
im = Image.open(os.path.join(ROOT, "assets", "map", "scan-000.jpg")).convert("RGB")
if len(sys.argv) > 5:
    X, Y, W, H, S = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
else:
    X, Y, W, H, S = 0, 0, im.width, im.height, 0.3
im = im.crop((X, Y, X + W, Y + H)).resize((int(W * S), int(H * S)))
d = ImageDraw.Draw(im)
col = {"lei_through_city": (0, 90, 255), "railway_main": (0, 0, 0), "tanch_road": (200, 0, 160),
       "mall": (255, 120, 0), "murree_road": (255, 0, 0), "city_cantonment_border": (0, 160, 0)}
for k, t in g["traces"].items():
    pts = [((x - X) * S, (y - Y) * S) for x, y in t["points"]]
    d.line(pts, fill=col.get(k, (0, 0, 0)), width=max(2, int(6 * S)))
cc = {"high": (0, 140, 0), "medium": (230, 140, 0), "uncertain": (220, 0, 0)}
for p in g["places"]:
    x, y = (p["x"] - X) * S, (p["y"] - Y) * S
    r = max(2, int(10 * S))
    d.ellipse((x - r, y - r, x + r, y + r), outline=cc[p["confidence"]], width=2)
out = os.path.join(ROOT, "research", "gazetteer_check.png" if len(sys.argv) <= 5 else f"gazetteer_check_{X}_{Y}.png")
im.save(out); print(out)
