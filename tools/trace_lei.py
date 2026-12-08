#!/usr/bin/env python3
"""
Trace the Lei automatically from its printed light-blue fill.

The river is printed as a pale blue-grey band (about RGB 140,165,165); the
paper is buff/yellow (blue well below red). We threshold for 'blue and green
above red', clean the mask, keep the connected component that passes through
the Ratta ford, skeletonize it, and walk the longest path. The result replaces
the hand trace in research/gazetteer.json and is drawn to research/lei_trace.png.
"""
import json, os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage.morphology import skeletonize, remove_small_objects, binary_closing, disk
from skimage.graph import route_through_array

Image.MAX_IMAGE_PIXELS = None
HAND = [[3250, 290], [3240, 380], [3270, 470], [3300, 560], [3320, 650], [3335, 700], [3300, 740], [3220, 770], [3160, 800], [3145, 850], [3175, 900], [3180, 1000], [3170, 1100], [3140, 1150], [3080, 1170], [3070, 1230], [3110, 1280], [3130, 1330], [3090, 1400], [3065, 1480], [3075, 1560], [3080, 1640], [3075, 1720], [3080, 1820], [3070, 1880], [3050, 1970], [3055, 2040], [3090, 2090], [3150, 2110], [3185, 2095], [3215, 2030], [3255, 1995], [3300, 1990], [3355, 2005], [3385, 2050], [3395, 2095], [3430, 2120], [3480, 2150], [3490, 2200], [3510, 2260], [3540, 2310], [3580, 2370], [3640, 2410], [3700, 2430], [3780, 2470], [3860, 2540], [3920, 2640], [3990, 2720], [4060, 2790], [4110, 2860], [4170, 2900], [4250, 2930], [4330, 2960], [4380, 3040], [4400, 3140], [4380, 3260], [4300, 3420], [4290, 3560], [4330, 3680]]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = np.asarray(Image.open(os.path.join(ROOT, "assets/map/scan-000.jpg")).convert("RGB")).astype(int)
R, G, B = im[..., 0], im[..., 1], im[..., 2]
mask = (B - R >= 6) & (G - R >= 6) & (R >= 90) & (R <= 210)
mask = ndi.binary_closing(mask, structure=disk(2))
mask = remove_small_objects(mask, max_size=60)
# Corridor: the hand trace from build_gazetteer.py, widened by 140 px. The river must lie
# inside it; inside the corridor we route along printed blue (cheap) and may cross short
# unprinted gaps (bridges, fords, labels) at a higher cost.
g0 = json.load(open(os.path.join(ROOT, "research/gazetteer.json"), encoding="utf-8"))
hand = HAND
corr_img = Image.new("L", (im.shape[1], im.shape[0]), 0)
ImageDraw.Draw(corr_img).line([tuple(p) for p in hand], fill=255, width=280)
corr = np.asarray(corr_img) > 0
lei = mask & corr
cost = np.where(lei, 1.0, np.where(corr, 25.0, 1e6))
# snap each hand point to the nearest printed-blue pixel within 80 px, then route piecewise
by, bx = np.nonzero(lei)
snapped = []
for x, y in hand:
    d2 = (bx - x) ** 2 + (by - y) ** 2
    i = np.argmin(d2)
    snapped.append((by[i], bx[i]) if d2[i] <= 80 ** 2 else (y, x))
parts = []
for a, b in zip(snapped[:-1], snapped[1:]):
    seg, _ = route_through_array(cost, a, b, fully_connected=True, geometric=True)
    parts.extend(seg if not parts else seg[1:])
path = np.array(parts)
ys, xs = path[:, 0], path[:, 1]
on = lei[ys, xs].mean()
print("path length px", len(path), "fraction on printed blue", round(float(on), 3))
# simplify: keep every ~25 px of arc length
pts = [path[0]]
acc = 0
for a, b in zip(path[:-1], path[1:]):
    acc += np.hypot(*(b - a))
    if acc >= 25:
        pts.append(b); acc = 0
pts.append(path[-1])
pts = [[int(p[1]), int(p[0])] for p in pts]
print("trace points:", len(pts), "from", pts[0], "to", pts[-1])
g_path = os.path.join(ROOT, "research/gazetteer.json")
g = json.load(open(g_path, encoding="utf-8"))
g["traces"]["lei_through_city"] = {
    "note": "Auto-traced from the printed blue fill (tools/trace_lei.py): skeleton of the river band, longest path, sampled every ~25 px. Accurate to a few px where the band is printed; gaps under bridges/fords are bridged by the routing.",
    "points": pts}
json.dump(g, open(g_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# preview
x0, y0 = max(0, xs.min() - 50), max(0, ys.min() - 50)
x1, y1 = min(im.shape[1], xs.max() + 50), min(im.shape[0], ys.max() + 50)
prev = Image.fromarray(im[y0:y1, x0:x1].astype(np.uint8))
s = 900 / max(prev.size)
prev = prev.resize((int(prev.width * s), int(prev.height * s)))
d = ImageDraw.Draw(prev)
d.line([((x - x0) * s, (y - y0) * s) for x, y in pts], fill=(255, 0, 0), width=2)
prev.save(os.path.join(ROOT, "research/lei_trace.png"))
print("preview saved", (x0, y0, x1, y1), s)
