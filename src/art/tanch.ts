/** Tanch before dawn, Friday 21 July 1933: Masi at the well, the kiln still smoking, Jagat's empty cot. */
import { C, Ig, Wet, Wg, fill, foliage, glow, groundShadow, ink, inked, paperBase, person, rough, sceneArt, smooth, tufts, wash, type Layer, type Pt } from './kit';
import { rng } from '../core/dom';

const f = (n: number) => (Math.round(n * 10) / 10).toString();
const P = (q: Pt) => `${q[0]} ${q[1]}`;

export function tanch(p = 'tn'): string {
  const r = rng(11);
  const L: Layer[] = [];
  const fx: Layer[] = [];

  /* ---- sky: still night in the west, the first gold in the east ---- */
  const sky = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#323b57"/><stop offset="0.28" stop-color="#4c5574"/><stop offset="0.5" stop-color="#857f9c"/>
      <stop offset="0.66" stop-color="#bf9fa5"/><stop offset="0.76" stop-color="#e0b49e"/><stop offset="0.86" stop-color="#efcd9c"/>
    </linearGradient>
    <radialGradient id="${p}-dawn" cx="0.84" cy="0.86" r="0.62">
      <stop offset="0" stop-color="#fff1c9" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f7d39a" stop-opacity="0.5"/><stop offset="1" stop-color="#f7d39a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${p}-night" cx="0.05" cy="0" r="0.75">
      <stop offset="0" stop-color="#1f2640" stop-opacity="0.75"/><stop offset="1" stop-color="#1f2640" stop-opacity="0"/>
    </radialGradient>
    <mask id="${p}-moon"><circle cx="1452" cy="452" r="13" fill="#fff"/><circle cx="1445" cy="445" r="12.5" fill="#000"/></mask>
  </defs>`;
  let stars = '';
  for (let i = 0; i < 46; i++) {
    const x = r() * 1150, y = r() * 330;
    const op = Math.max(0, 0.85 - x / 1400 - y / 700) * (0.5 + r() * 0.5);
    stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.7 + r() * 1.1)}" fill="#f6efdc" opacity="${f(op)}"/>`;
  }
  L.push({
    depth: 0.02,
    body: sky + paperBase() +
      `<rect x="-60" y="-60" width="1720" height="760" fill="url(#${p}-sky)"/>` +
      `<rect x="-60" y="-60" width="1720" height="760" fill="url(#${p}-night)"/>` +
      `<rect x="-60" y="-60" width="1720" height="760" fill="url(#${p}-dawn)"/>` +
      stars +
      // a thin old moon low in the east: the dark night before the new moon is almost here
      `<circle cx="1452" cy="452" r="13" fill="#f6e4b4" mask="url(#${p}-moon)" opacity="0.95"/>` +
      glow(p, 1452, 452, 18, '#ffe8b0', 0.35) +
      Wet(p,
        fill('M-60 132 C 120 118, 330 136, 520 126 C 700 116, 880 132, 1060 124 C 1120 122, 1150 130, 1120 140 C 920 156, 700 150, 500 158 C 300 166, 120 160, -60 170 Z', '#3f4662', 0.55) +
        fill('M180 240 C 360 226, 560 236, 760 226 C 860 222, 930 230, 900 240 C 720 252, 520 250, 330 258 C 250 261, 190 256, 180 240 Z', '#5e5f7c', 0.45) +
        fill('M640 352 C 820 336, 1040 344, 1240 330 C 1400 320, 1560 326, 1660 318 L 1660 348 C 1500 358, 1320 362, 1140 370 C 960 378, 780 372, 640 352 Z', '#9a7f93', 0.5) +
        fill('M700 366 C 900 376, 1100 370, 1300 362 C 1460 356, 1580 352, 1660 352 L 1660 362 C 1500 372, 1300 380, 1100 386 C 940 390, 800 384, 700 366 Z', '#f0b48f', 0.55) +
        fill('M1040 470 C 1160 462, 1300 468, 1420 462 C 1500 458, 1580 462, 1660 458 L 1660 470 C 1540 476, 1400 480, 1260 480 C 1160 481, 1080 478, 1040 470 Z', '#f8d9a4', 0.7),
      ),
  });
  // Venus, the morning star
  fx.push({ depth: 0.02, cls: 'fx-twinkle', body: `<circle cx="1236" cy="236" r="2.6" fill="#fffbe9"/>` + glow(p, 1236, 236, 7, '#fff6d8', 0.55) });

  /* ---- the far horizon: Westridge low in the west, the cantonment in the east ---- */
  let cant = '';
  cant += fill('M980 596 L980 568 L1012 556 L1150 556 L1182 568 L1182 596 Z', '#5d5f7a', 0.85);
  cant += fill('M1196 596 L1196 562 L1300 562 L1300 596 Z', '#626580', 0.8) + fill('M1190 564 L1248 548 L1306 564 Z', '#585a74', 0.85);
  cant += fill('M1338 596 L1338 548 L1350 548 L1356 470 L1362 548 L1374 548 L1374 596 Z', '#585a74', 0.85);
  cant += fill('M1470 596 L1474 548 L1478 548 L1478 532 L1510 532 L1510 548 L1514 548 L1518 596 Z', '#60627c', 0.8);
  cant += foliage(31, 1420, 572, 44, 20, 40, ['#555a6e', '#5e6276'], 6) + foliage(32, 1560, 574, 60, 18, 50, ['#53586b', '#5c6074'], 6) + foliage(33, 930, 580, 40, 14, 30, ['#5a5e72'], 5);
  let lights = '';
  for (let i = 0; i < 9; i++) lights += `<rect x="${1000 + i * 18}" y="575" width="3.4" height="4" fill="#ffd98e" opacity="${f(0.55 + r() * 0.4)}"/>`;
  lights += `<rect x="1210" y="574" width="3" height="4" fill="#ffd98e" opacity="0.7"/><rect x="1260" y="576" width="3" height="4" fill="#ffd98e" opacity="0.5"/>`;
  let poles = '';
  [1010, 1120, 1218, 1306, 1384, 1452].forEach((x, i) => {
    const hgt = 46 - i * 5;
    poles += `<path d="M${x} 612 L${x} ${612 - hgt} M${f(x - 6 + i * 0.6)} ${616 - hgt} L${f(x + 6 - i * 0.6)} ${616 - hgt}" stroke="#4a4660" stroke-width="${f(1.8 - i * 0.18)}"/>`;
  });
  poles += `<path d="M1010 572 Q1065 580 1120 577 Q1170 583 1218 582 Q1262 588 1306 586 Q1346 590 1384 588 Q1418 592 1452 590" stroke="#4a4660" stroke-width="0.8" fill="none" opacity="0.8"/>`;
  L.push({
    depth: 0.06,
    body:
      Wg(p,
        fill('M-60 600 C 80 590, 200 560, 330 556 C 460 552, 560 572, 700 584 C 760 589, 820 594, 880 600 L 880 640 L -60 640 Z', '#6c6886', 0.62) +
        fill('M-60 606 C 120 596, 250 582, 420 586 C 560 590, 680 598, 820 606 L 820 640 L -60 640 Z', '#827b98', 0.55) +
        cant,
      ) + lights + poles +
      Wet(p, fill('M-60 596 C 300 588, 700 600, 1000 594 C 1250 590, 1450 596, 1660 590 L 1660 616 C 1400 622, 1100 614, 800 620 C 500 626, 200 618, -60 622 Z', '#ead5c1', 0.5)),
  });

  /* ---- the ground, wet from the night's rain; Tanch Road leaving east ---- */
  let ground = '', groundInk = '';
  ground += fill('M-60 606 C 300 600, 700 608, 1000 602 C 1250 598, 1450 606, 1660 600 L 1660 960 L -60 960 Z', '#c4a57b');
  ground += fill('M-60 720 C 400 708, 900 722, 1660 706 L 1660 960 L -60 960 Z', '#b99a70', 0.75);
  ground += fill('M-60 830 C 400 818, 1000 830, 1660 812 L 1660 960 L -60 960 Z', '#a98a62', 0.7);
  // trodden paths: from the doors to the well, and down towards us
  ground += fill(smooth([[860, 632], [930, 640], [1060, 690], [1120, 720], [1080, 734], [990, 712], [900, 668], [840, 648]]), '#d1b78f', 0.75);
  const road = smooth([[930, 630], [1090, 638], [1260, 658], [1420, 698], [1560, 758], [1680, 828], [1680, 940], [1540, 850], [1400, 780], [1250, 716], [1090, 678], [950, 648]]);
  ground += fill(road, '#d8c19a', 0.9);
  // puddles holding the dawn sky
  const puddle = (x: number, y: number, rx: number, ry: number) =>
    fill(smooth([[x - rx, y], [x - rx * 0.4, y - ry], [x + rx * 0.5, y - ry * 0.8], [x + rx, y], [x + rx * 0.3, y + ry], [x - rx * 0.6, y + ry * 0.8]]), '#cfb0a6', 0.95) +
    fill(`M${x - rx * 0.6} ${y - 1} L${x + rx * 0.5} ${y - 3} L${x + rx * 0.45} ${y} L${x - rx * 0.5} ${y + 1.5} Z`, '#f2d6b0', 0.9);
  ground += puddle(1340, 742, 52, 9) + puddle(1528, 816, 56, 10) + puddle(574, 664, 58, 8) + puddle(1140, 700, 30, 5);
  ground += fill('M1060 704 C 1120 694, 1290 694, 1350 712 C 1360 734, 1250 756, 1150 754 C 1080 752, 1040 728, 1060 704 Z', '#a98760', 0.6);
  groundInk += ink('M960 640 C 1100 650, 1260 678, 1420 724 C 1520 754, 1600 798, 1660 838', 1, '#7d6447', 'opacity="0.55"') + ink('M980 650 C 1110 664, 1250 694, 1390 742 C 1490 776, 1570 818, 1640 868', 1, '#7d6447', 'opacity="0.5"');
  groundInk += tufts(41, 0, 1600, 616, 680, 30, '#6d7444', 0.7) + tufts(42, 0, 1600, 690, 890, 44, '#5d6a3c', 1.2);
  for (let i = 0; i < 60; i++) groundInk += `<ellipse cx="${f(r() * 1600)}" cy="${f(630 + r() * 260)}" rx="${f(1.5 + r() * 2.5)}" ry="${f(1 + r() * 1.2)}" fill="#8c7356" opacity="0.6"/>`;
  L.push({ depth: 0.2, body: Wg(p, ground) + Ig(p, groundInk) });

  /* ---- the Tanch kiln: a long low bed, its chimney still breathing ---- */
  const hack = `<pattern id="${p}-hack" width="13" height="9" patternUnits="userSpaceOnUse"><rect width="13" height="9" fill="#5b4232"/><rect x="0.5" y="0.5" width="5.6" height="3.4" fill="#d2a679"/><rect x="7" y="0.5" width="5.6" height="3.4" fill="#c99d70"/><rect x="3.6" y="4.8" width="5.6" height="3.4" fill="#cda274"/></pattern>`;
  let kiln = `<defs>${hack}</defs>`, kilnInk = '';
  const side = 'M18 622 C 30 600, 56 586, 96 579 C 180 568, 330 568, 412 578 C 452 584, 480 602, 496 622 Z';
  kiln += wash(side, '#9a6146', 0.97) + `<path d="${side}" fill="url(#${p}-brickS)" opacity="0.75"/>`;
  kiln += wash('M62 590 C 120 576, 360 574, 440 590 C 380 584, 150 584, 62 590 Z', '#a5978b', 0.95); // ash along the top
  kiln += wash('M18 622 C 30 606, 40 600, 60 598 C 160 606, 340 606, 470 600 C 482 606, 490 614, 496 622 Z', '#6e3f2c', 0.45); // the lower bank in shadow
  const chim = 'M200 586 L211 98 L245 98 L258 586 Z';
  kiln += wash(chim, '#a65b3a', 0.97);
  kiln += wash('M200 586 L211 98 L223 98 L216 586 Z', '#74391f', 0.55);
  kiln += `<path d="${chim}" fill="url(#${p}-brickS)" opacity="0.9"/>`;
  kiln += wash('M205 112 L210 92 L246 92 L251 112 Z', '#6d3a26', 0.95);
  kiln += fill('M211 98 L245 98 L244 150 L212 150 Z', '#2e221c', 0.35);
  // fired bricks stacked by the kiln, and the long hacks of green bricks drying in front
  kiln += wash('M470 612 L470 576 L540 572 L540 610 Z', '#8a3f28', 0.97) + `<path d="M470 612 L470 576 L540 572 L540 610 Z" fill="url(#${p}-brickS)" opacity="0.9"/>` + wash('M470 576 L486 568 L552 565 L540 572 Z', '#a5543a', 0.97);
  const hacks: [number, number, number, number][] = [[46, 642, 92, 14], [152, 640, 100, 14], [266, 638, 96, 14], [376, 637, 70, 13], [20, 682, 120, 20], [158, 680, 128, 20], [304, 677, 118, 19]];
  hacks.forEach(([x, y, w, hh], i) => {
    const front = `M${x} ${y} L${x + w} ${y - 4} L${x + w} ${y - 4 + hh} L${x} ${y + hh} Z`;
    kiln += wash(front, '#6a4a36', 0.97) + `<path d="${front}" fill="url(#${p}-hack)"/>`;
    const t = i < 4 ? 6 : 8; // straw laid over the top
    kiln += wash(`M${x} ${y} L${x + 7} ${y - t} L${x + w + 7} ${y - t - 4} L${x + w} ${y - 4} Z`, '#d9b878', 0.95);
    kiln += groundShadow(x + w / 2 + 6, y + hh + 1, w * 0.62, 4, 0.35);
    kilnInk += ink(`${front} M${x} ${y} L${x + 7} ${y - t} L${x + w + 7} ${y - t - 4} L${x + w} ${y - 4}`, 1, C.inkDeep, 'opacity="0.75"');
  });
  kilnInk += ink(chim, 1.5) + ink('M205 112 L210 92 L246 92 L251 112', 1.3) + ink('M207 170 L249 170 M204 290 L253 290 M202 420 L256 420', 1.6, '#3b2a20', 'opacity="0.7"');
  kilnInk += ink('M247 150 L252 560', 0.9, C.inkDeep, 'stroke-dasharray="1 9" opacity="0.6"');
  kilnInk += ink(side, 1.3) + ink('M70 588 C 150 578, 350 578, 436 588', 0.8, C.inkDeep, 'opacity="0.5"');
  const holes = [96, 146, 180, 300, 340, 392];
  holes.forEach((x) => (kilnInk += `<ellipse cx="${x}" cy="582" rx="6.5" ry="2.2" fill="#2c221d" stroke="${C.inkDeep}" stroke-width="0.8"/>`));
  kilnInk += ink('M470 612 L470 576 L540 572 L540 610 Z M470 576 L486 568 L552 565 L540 572', 1);
  L.push({ depth: 0.14, body: Wg(p, kiln) + Ig(p, kilnInk) });
  fx.push({ depth: 0.14, cls: 'fx-flicker', body: holes.map((x, i) => glow(p, x, 580, 9 + (i % 2) * 4, '#ff8f3d', 0.5) + `<ellipse cx="${x}" cy="582" rx="4" ry="1.3" fill="#ffb15e" opacity="0.95"/>`).join('') });
  fx.push({
    depth: 0.14,
    cls: 'fx-drift',
    body: Wet(p,
      fill('M214 100 C 200 74, 222 50, 250 44 C 290 36, 320 52, 356 40 C 400 26, 452 34, 500 20 C 540 10, 590 16, 640 6 L 650 26 C 600 36, 556 34, 512 48 C 470 60, 420 60, 380 72 C 340 84, 300 80, 270 92 C 254 98, 244 104, 240 110 Z', '#6c6a7e', 0.55) +
      fill('M520 22 C 600 4, 700 12, 800 -4 L 806 14 C 720 26, 640 26, 560 40 Z', '#7d7a8c', 0.32),
    ),
  });

  /* ---- the village: flat roofs, mud plaster, brick, Masi's blue door ---- */
  let vil = '', vilInk = '';
  // house B, set back, brick
  const hb = rough(612, 486, 192, 128, 21, 1.6);
  vil += wash(hb, '#b26b49', 0.95) + `<path d="${hb}" fill="url(#${p}-brick)" opacity="0.85"/>`;
  vil += wash(rough(606, 474, 204, 14, 22), '#9c5a3c', 0.95);
  vil += wash(rough(690, 554, 32, 60, 23), '#46526e', 0.95);
  vil += wash(rough(752, 512, 18, 16, 24), '#2e2520', 0.9);
  vil += wash('M716 420 L770 416 L772 474 L718 476 Z', '#a88a5e', 0.9) + `<path d="M716 420 L770 416 L772 474 L718 476 Z" fill="url(#${p}-weave)" opacity="0.9"/>`;
  vilInk += ink(hb, 1.3) + ink(rough(606, 474, 204, 14, 22), 1.1) + ink(rough(690, 554, 32, 60, 23), 1) + ink('M716 420 L770 416 L772 474 L718 476 Z M712 418 L712 478 M774 414 L776 476', 1.2, '#4e3a28');
  // house A, mud plaster over brick, dung cakes drying on the wall, a broom
  const ha = rough(452, 470, 196, 144, 25, 1.8);
  vil += wash(ha, '#c99a70', 0.96);
  const patch = 'M456 560 C 470 548, 500 552, 520 566 C 530 580, 512 604, 470 610 L 456 610 Z';
  vil += wash(patch, '#a8653f', 0.85) + `<path d="${patch}" fill="url(#${p}-brick)" opacity="0.9"/>`;
  vil += wash(rough(446, 458, 208, 14, 26), '#b78a62', 0.96);
  vil += wash(rough(560, 548, 36, 66, 27), '#3b2d24', 0.95);
  vil += wash(rough(612, 500, 22, 22, 28), '#3b2d24', 0.85);
  for (let k = 0; k < 9; k++) {
    const cx = 470 + (k % 5) * 17 + (k > 4 ? 8 : 0), cy = 490 + Math.floor(k / 5) * 19;
    vil += `<circle cx="${cx}" cy="${cy}" r="7.2" fill="#6f5741" opacity="0.92"/>`;
    vilInk += `<circle cx="${cx}" cy="${cy}" r="7.2" fill="none" stroke="${C.inkDeep}" stroke-width="0.7" opacity="0.6"/><path d="M${cx - 2} ${cy - 2} l3 3" stroke="${C.inkDeep}" stroke-width="0.7" opacity="0.5"/>`;
  }
  vilInk += ink(ha, 1.4) + ink(rough(446, 458, 208, 14, 26), 1.1) + ink(rough(560, 548, 36, 66, 27), 1) + ink(rough(612, 500, 22, 22, 28), 0.9);
  vilInk += ink('M648 480 l16 3 l0 4 l-16 -2', 1.1);
  vilInk += ink('M606 614 L622 556 M609 614 L627 557 M612 614 L630 558', 0.9, '#7a5d36') + ink('M618 574 l12 3', 1.6, '#5a4330');
  // house C: Masi's, lime-washed, a room on the roof, the blue door ajar with the lamp lit inside
  vil += wash(rough(902, 372, 92, 62, 35, 1.4), '#d3b48a', 0.97) + wash(rough(896, 362, 104, 12, 36), '#c39f76', 0.97) + wash(rough(946, 392, 22, 40, 37), '#3e5679', 0.95);
  vilInk += ink(rough(902, 372, 92, 62, 35, 1.4), 1.2) + ink(rough(896, 362, 104, 12, 36), 1) + ink(rough(946, 392, 22, 40, 37), 1);
  const hc = rough(768, 430, 238, 198, 29, 1.8);
  vil += wash(hc, '#dbbf96', 0.97);
  vil += wash('M768 430 L812 430 L806 628 L768 628 Z', '#b99a76', 0.55);
  vil += wash(rough(760, 416, 254, 16, 30), '#c9a87e', 0.97);
  vil += wash(rough(860, 530, 70, 98, 31, 1), '#3e5679', 0.97);
  vil += wash(rough(868, 540, 54, 88, 32, 0.8), '#2a1f19', 0.97);
  vil += wash('M871 542 L896 542 L896 626 L871 626 Z', '#ffcf7a', 0.9);
  vil += wash('M896 542 L920 540 L924 628 L898 628 Z', '#4b6385', 0.97);
  vil += wash(rough(798, 468, 34, 30, 33), '#3a2c22', 0.92);
  vil += wash(rough(952, 552, 22, 26, 34, 0.8), '#2e231d', 0.9);
  const pot = 'M820 404 C 818 390, 836 384, 842 396 C 850 394, 854 404, 848 410 L 822 412 Z';
  vil += wash(pot, '#b0603e', 0.95);
  vilInk += ink(hc, 1.5) + ink(rough(760, 416, 254, 16, 30), 1.2) + ink(rough(860, 530, 70, 98, 31, 1), 1.3) + ink('M896 542 L920 540 L924 628 L898 628 Z', 1.1);
  vilInk += ink('M904 560 l0 3 M904 580 l0 3 M904 600 l0 3 M912 560 l0 3 M912 580 l0 3 M912 600 l0 3', 1.6, '#c9b48a');
  vilInk += ink(rough(798, 468, 34, 30, 33), 1) + ink('M807 468 L807 498 M815 468 L815 498 M823 468 L823 498', 1.2, '#5a4330') + ink(pot, 1);
  vilInk += `<text x="895" y="522" text-anchor="middle" font-family="Noto Sans Gurmukhi, sans-serif" font-size="22" fill="${C.red}" opacity="0.8">ੴ</text>`;
  vilInk += ink('M790 560 l8 14 l-3 10 M982 470 l-6 12 l4 9', 0.8, C.inkDeep, 'opacity="0.5"');
  // the east edges catch the first light
  vilInk += ink('M1006 432 L1006 626 M804 488 L804 612 M650 472 L650 612 M994 374 L994 432', 2.2, '#f6cf92', 'opacity="0.55"');
  vil += wash('M452 472 L648 472 L648 482 L452 484 Z', C.shadow, 0.35) + wash('M768 432 L1006 432 L1006 444 L768 446 Z', C.shadow, 0.3);
  vil += groundShadow(560, 616, 110, 7, 0.3) + groundShadow(886, 630, 130, 8, 0.32) + groundShadow(708, 616, 100, 6, 0.25);
  // Masi's charkha by her wall, and a low stool by the door
  vil += wash('M800 626 L860 626 L856 618 L804 618 Z', '#7b5a3b', 0.95);
  vilInk += `<circle cx="818" cy="598" r="17" fill="none" stroke="#5a4330" stroke-width="1.8"/>` + ink('M818 581 L818 615 M801 598 L835 598 M806 586 L830 610 M830 586 L806 610 M818 598 L818 620 M800 626 L860 626 M846 610 L858 604 L858 620', 1.1, '#5a4330') + `<circle cx="818" cy="598" r="2.4" fill="#5a4330"/>`;
  vil += wash('M930 612 L962 610 L964 622 L932 624 Z', '#a88a5e', 0.95);
  vilInk += ink('M930 612 L962 610 L964 622 L932 624 Z M932 624 L932 630 M962 622 L962 628', 1);
  L.push({ depth: 0.26, body: Wg(p, vil) + Ig(p, vilInk) });
  fx.push({ depth: 0.26, cls: 'fx-drift fx-slow', body: Wet(p, fill('M664 474 C 650 450, 672 428, 668 404 C 664 380, 690 360, 700 334 C 712 304, 744 296, 760 270 L 774 276 C 756 306, 730 316, 722 342 C 712 370, 690 384, 694 408 C 698 436, 682 452, 684 476 Z', '#8d889a', 0.4)) });
  fx.push({ depth: 0.26, cls: 'fx-flicker', body: glow(p, 884, 600, 40, '#ffb85c', 0.5) + glow(p, 963, 566, 16, '#ffc46e', 0.6) + `<path d="M963 572 q-3 -6 0 -11 q3 5 0 11 z" fill="#ffd27a"/>` + `<ellipse cx="900" cy="650" rx="80" ry="15" fill="#ffc06a" opacity="0.3" filter="url(#${p}-soft)"/>` });

  /* ---- the sheesham by the well: trunk here, leaves in their own swaying layer ---- */
  const trunk = 'M1372 672 C 1376 600, 1370 520, 1382 450 C 1388 410, 1384 370, 1392 330 L 1404 330 C 1408 372, 1414 412, 1410 452 C 1404 520, 1414 600, 1424 672 Z';
  let tree = wash(trunk, '#4a3a2c', 0.97);
  tree += wash('M1392 340 C 1360 300, 1300 274, 1236 262 L 1238 252 C 1306 262, 1368 286, 1400 326 Z', '#4a3a2c', 0.95);
  tree += wash('M1400 336 C 1440 290, 1500 250, 1566 226 L 1570 236 C 1508 262, 1450 300, 1410 344 Z', '#4a3a2c', 0.95);
  tree += wash('M1396 332 C 1404 280, 1410 220, 1424 160 L 1434 162 C 1422 222, 1414 282, 1406 334 Z', '#4a3a2c', 0.95);
  tree += groundShadow(1398, 676, 70, 9, 0.3);
  const treeInk = ink(trunk, 1.3) + ink('M1384 640 C 1386 580, 1380 520, 1392 470 M1404 600 C 1408 560, 1400 520, 1406 480 M1394 430 C 1398 400, 1394 380, 1398 350', 0.8, '#2a1f17', 'opacity="0.7"') +
    ink('M1250 262 C 1220 250, 1200 236, 1186 214 M1300 276 C 1290 250, 1296 226, 1280 204 M1520 246 C 1540 222, 1566 210, 1600 206 M1470 270 C 1480 246, 1470 222, 1486 196 M1428 170 C 1440 140, 1436 120, 1452 96', 1.4, '#3d2f24');
  L.push({ depth: 0.36, body: Wg(p, tree) + Ig(p, treeInk) });
  const leaves = ['#2f3a2c', '#3b4734', '#4a5640', '#5f6a4c'];
  fx.push({
    depth: 0.36,
    cls: 'fx-sway',
    style: 'transform-origin: 87.4% 36.7%',
    body: foliage(51, 1240, 262, 120, 50, 260, leaves, 6.5) + foliage(52, 1480, 226, 140, 58, 320, leaves, 6.5) + foliage(53, 1430, 140, 92, 52, 200, ['#38442f', '#4a5640', '#66704f', '#7f8460'], 6) + foliage(54, 1572, 296, 86, 40, 140, leaves, 6) + foliage(55, 1180, 222, 60, 30, 90, leaves, 6),
  });

  /* ---- the well, brick-lined, the only lined well this side of the hospital ---- */
  let well = '', wellInk = '';
  const wx = 1196, wy = 652;
  well += groundShadow(wx, 742, 150, 16, 0.35);
  const wall = `M${wx - 110} ${wy} L${wx - 110} ${wy + 78} C ${wx - 110} ${wy + 104}, ${wx + 110} ${wy + 104}, ${wx + 110} ${wy + 78} L${wx + 110} ${wy} Z`;
  well += wash(wall, '#b46e48', 0.97) + `<path d="${wall}" fill="url(#${p}-brick)" opacity="0.9"/>`;
  well += wash(`M${wx - 110} ${wy} L${wx - 110} ${wy + 78} C ${wx - 110} ${wy + 98}, ${wx - 60} ${wy + 102}, ${wx - 40} ${wy + 103} L${wx - 52} ${wy + 20} Z`, '#7c4630', 0.45);
  well += `<ellipse cx="${wx}" cy="${wy}" rx="114" ry="25" fill="#cdb48e" opacity="0.98"/><ellipse cx="${wx}" cy="${wy + 1}" rx="90" ry="16" fill="#1f1914"/>`;
  well += `<ellipse cx="${wx + 6}" cy="${wy + 6}" rx="44" ry="5" fill="#8d9fb1" opacity="0.35"/>`;
  wellInk += ink(wall, 1.6) + `<ellipse cx="${wx}" cy="${wy}" rx="114" ry="25" fill="none" stroke="${C.inkDeep}" stroke-width="1.5"/><ellipse cx="${wx}" cy="${wy + 1}" rx="90" ry="16" fill="none" stroke="${C.inkDeep}" stroke-width="1"/>`;
  well += wash(`M${wx - 96} ${wy + 6} L${wx - 92} ${wy - 140} L${wx - 82} ${wy - 140} L${wx - 84} ${wy + 8} Z M${wx + 84} ${wy + 8} L${wx + 82} ${wy - 140} L${wx + 92} ${wy - 140} L${wx + 96} ${wy + 6} Z`, '#6e5236', 0.97);
  well += wash(`M${wx - 98} ${wy - 150} L${wx + 98} ${wy - 152} L${wx + 98} ${wy - 142} L${wx - 98} ${wy - 140} Z`, '#5e452e', 0.97);
  wellInk += ink(`M${wx - 96} ${wy + 6} L${wx - 92} ${wy - 140} M${wx - 84} ${wy + 8} L${wx - 82} ${wy - 140} M${wx + 84} ${wy + 8} L${wx + 82} ${wy - 140} M${wx + 96} ${wy + 6} L${wx + 92} ${wy - 140}`, 1.2);
  wellInk += ink(`M${wx - 98} ${wy - 150} L${wx + 98} ${wy - 152} L${wx + 98} ${wy - 142} L${wx - 98} ${wy - 140} Z`, 1.2);
  wellInk += `<circle cx="${wx}" cy="${wy - 128}" r="17" fill="#7b5a3b" stroke="${C.inkDeep}" stroke-width="1.6"/><circle cx="${wx}" cy="${wy - 128}" r="4" fill="${C.inkDeep}"/>`;
  wellInk += ink(`M${wx} ${wy - 145} L${wx} ${wy - 111} M${wx - 17} ${wy - 128} L${wx + 17} ${wy - 128} M${wx - 12} ${wy - 140} L${wx + 12} ${wy - 116} M${wx + 12} ${wy - 140} L${wx - 12} ${wy - 116}`, 1, C.inkDeep);
  wellInk += ink(`M${wx} ${wy - 146} L${wx} ${wy - 150}`, 2, C.inkDeep);
  // the rope: up out of the well, over the wheel, down to Masi's hands
  wellInk += ink(`M${wx + 16} ${wy + 4} L${wx + 17} ${wy - 126}`, 1.4, '#9c8460');
  wellInk += ink(`M${wx - 15} ${wy - 136} Q ${wx - 70} ${wy - 140}, ${wx - 128} ${wy - 152}`, 1.4, '#9c8460');
  // a clay ghara on the rim, a brass lota, the stone trough
  const ghara = `M${wx + 62} ${wy - 32} C ${wx + 50} ${wy - 32}, ${wx + 46} ${wy - 8}, ${wx + 56} ${wy + 2} L ${wx + 92} ${wy + 2} C ${wx + 102} ${wy - 8}, ${wx + 98} ${wy - 32}, ${wx + 86} ${wy - 32} C ${wx + 88} ${wy - 44}, ${wx + 60} ${wy - 44}, ${wx + 62} ${wy - 32} Z`;
  well += wash(ghara, '#b0603e', 0.97);
  wellInk += ink(ghara, 1.2) + ink(`M${wx + 54} ${wy - 20} Q ${wx + 74} ${wy - 15} ${wx + 94} ${wy - 20}`, 2, '#f0e2c8', 'opacity="0.8"');
  const lota = `M${wx - 84} ${wy - 18} C ${wx - 92} ${wy - 18}, ${wx - 94} ${wy - 4}, ${wx - 88} ${wy + 1} L ${wx - 66} ${wy + 1} C ${wx - 60} ${wy - 4}, ${wx - 62} ${wy - 18}, ${wx - 70} ${wy - 18} Z`;
  well += wash(lota, '#c49a45', 0.97);
  wellInk += ink(lota, 1);
  well += wash('M1318 706 L1438 712 L1434 744 L1320 740 Z', '#8e8a80', 0.95) + wash('M1326 708 L1430 713 L1428 722 L1326 718 Z', '#6d7f88', 0.7);
  wellInk += ink('M1318 706 L1438 712 L1434 744 L1320 740 Z', 1.2);
  L.push({ depth: 0.5, body: Wg(p, well) + Ig(p, wellInk) });

  /* ---- Masi Harnam, drawing water before the azaan ---- */
  L.push({
    depth: 0.56,
    body: Wg(p, groundShadow(990, 730, 46, 8, 0.4)) +
      Ig(p, person({ x: 992, y: 730, h: 250, pose: 'pull', head: 'dupatta', top: '#ebe4d3', bottom: '#dcd4c2', shawl: '#f4efe5', skin: '#9c6d4b', feet: 'bare', old: true })),
  });

  /* ---- Jagat's empty charpai, his green kite on it ---- */
  let cot = '', cotInk = '';
  const c0: Pt = [398, 688], c1: Pt = [690, 672], c2: Pt = [716, 750], c3: Pt = [410, 778];
  cot += groundShadow(560, 812, 190, 20, 0.38);
  const topD = `M${P(c0)} L${P(c1)} L${P(c2)} L${P(c3)} Z`;
  cot += wash(topD, '#b49466', 0.95) + `<path d="${topD}" fill="url(#${p}-weave)" opacity="0.95"/>`;
  for (const [[x, y], len] of [[c0, 40], [c1, 40], [c2, 56], [c3, 56]] as [Pt, number][]) {
    cot += wash(`M${x - 5} ${y} L${x + 5} ${y} L${x + 4} ${y + len} L${x - 4} ${y + len} Z`, '#8a5a32', 0.97);
    cot += `<path d="M${x - 5} ${y + len * 0.3} L${x + 5} ${y + len * 0.3} L${x + 5} ${y + len * 0.42} L${x - 5} ${y + len * 0.42} Z" fill="#a5432f" opacity="0.85"/><path d="M${x - 5} ${y + len * 0.55} L${x + 5} ${y + len * 0.55} L${x + 5} ${y + len * 0.65} L${x - 5} ${y + len * 0.65} Z" fill="#4f6b45" opacity="0.85"/>`;
    cotInk += ink(`M${x - 5} ${y} L${x - 4} ${y + len} M${x + 5} ${y} L${x + 4} ${y + len}`, 1.1);
  }
  cotInk += ink(topD, 2.2, '#4e3823') + ink(`M${c0[0] + 4} ${c0[1] + 5} L${c1[0] - 4} ${c1[1] + 5} M${c3[0] + 4} ${c3[1] - 5} L${c2[0] - 4} ${c2[1] - 5}`, 0.9, '#4e3823', 'opacity="0.6"');
  cot += wash('M414 694 L470 690 L478 770 L420 774 Z', '#4b5a86', 0.95);
  cot += `<path d="M418 712 L474 708 M420 734 L476 730 M422 756 L478 752 M432 692 L436 772 M452 691 L458 771" stroke="#b5483a" stroke-width="3" fill="none" opacity="0.7"/>`;
  cotInk += ink('M414 694 L470 690 L478 770 L420 774 Z', 1.2);
  const k0: Pt = [512, 712], k1: Pt = [584, 668], k2: Pt = [646, 714], k3: Pt = [576, 758];
  const kite = `M${P(k0)} L${P(k1)} L${P(k2)} L${P(k3)} Z`;
  cot += wash(kite, '#4f8a4e', 0.97) + wash('M584 668 L606 682 L594 694 Z', '#efe7d4', 0.97);
  cotInk += ink(kite, 1.3) + ink(`M${P(k1)} L${P(k3)}`, 1.4, '#8a6d45') + ink(`M${P(k0)} Q 580 686, ${P(k2)}`, 1.4, '#8a6d45') + ink('M576 758 q-6 10 2 18 q8 6 0 16', 1, '#c0392b');
  cot += wash('M450 740 L486 736 L490 768 L454 772 Z', '#d27a8e', 0.9);
  cotInk += ink('M446 736 L494 732 M450 774 L496 770 M450 740 L454 772 M486 736 L490 768 M468 738 L472 770', 1.2, '#6b4b2c');
  L.push({ depth: 0.68, body: Wg(p, cot) + Ig(p, cotInk) });

  /* ---- a village dog asleep in the dust, nose on its paws ---- */
  const dogBody = 'M196 808 C 192 790, 206 776, 236 772 C 266 768, 292 776, 304 790 L 306 810 C 280 816, 218 818, 196 808 Z';
  const haunch = 'M200 804 C 198 788, 214 780, 232 786 C 244 792, 242 808, 230 812';
  const paws = 'M290 806 L 348 806 C 352 806, 352 813, 348 813 L 290 814 Z';
  const dogHead = 'M300 800 C 300 786, 314 778, 330 782 C 338 784, 344 790, 352 794 L 362 798 C 366 801, 364 806, 358 807 L 326 809 C 312 809, 300 808, 300 800 Z';
  L.push({
    depth: 0.72,
    body: Wg(p, groundShadow(280, 814, 92, 9, 0.42) + wash(dogBody, '#b8905f', 0.97) + wash('M206 786 C 230 772, 270 770, 300 786 C 270 780, 236 782, 206 796 Z', '#8a6440', 0.65) + wash(paws, '#b8905f', 0.97) + wash(dogHead, '#b48b5c', 0.97)) +
      Ig(p, ink(dogBody, 1.2) + ink(haunch, 1.1) + ink(paws + ' M320 810 L320 813 M336 809 L336 813', 1) + ink(dogHead, 1.2) +
        inked('M312 786 C 314 774, 326 774, 328 786 C 322 790, 316 790, 312 786 Z', '#7c5a38', 1) + ink('M336 792 q3 1.6 6 0', 1.1) + `<circle cx="361" cy="801" r="2.4" fill="${C.inkDeep}"/>` +
        ink('M198 806 C 182 802, 180 788, 192 782', 1.4)),
  });

  /* ---- foreground: an aak bush, grass, the milestone, an overhanging branch ---- */
  let fg = '', fgInk = '';
  fg += fill('M-60 840 C 80 820, 220 836, 340 830 C 380 850, 390 900, 380 960 L -60 960 Z', '#596440', 0.75);
  // aak (milkweed): big pale leaves in pairs on thick stems, a few lilac flowers
  for (const [sx, sy, hgt, a] of [[40, 900, 150, -8], [96, 900, 120, 10], [150, 900, 90, 22], [10, 900, 100, -24]]) {
    const tx = sx + Math.sin((a * Math.PI) / 180) * hgt, ty = sy - hgt;
    fgInk += ink(`M${sx} ${sy} Q ${f(sx + (tx - sx) * 0.4)} ${f(sy - hgt * 0.6)} ${f(tx)} ${f(ty)}`, 2.2, '#6f7a60');
    for (let j = 1; j <= 4; j++) {
      const t = j / 5, lx = sx + (tx - sx) * t, ly = sy - hgt * t;
      for (const sd of [-1, 1]) fg += `<ellipse cx="${f(lx + sd * 16)}" cy="${f(ly + 2)}" rx="17" ry="9" transform="rotate(${sd * 24 + a} ${f(lx + sd * 16)} ${f(ly + 2)})" fill="${sd < 0 ? '#9aa58c' : '#87937a'}" opacity="0.95"/>`;
    }
    fg += `<circle cx="${f(tx)}" cy="${f(ty - 4)}" r="6" fill="#c8b6d6" opacity="0.9"/><circle cx="${f(tx + 7)}" cy="${f(ty + 2)}" r="5" fill="#d6c7e0" opacity="0.9"/>`;
  }
  fg += fill('M1640 -60 L1640 120 C 1600 110, 1560 90, 1520 60 C 1490 36, 1470 0, 1460 -60 Z', '#2f3029', 0.55);
  fg += foliage(62, 1560, 30, 110, 60, 150, ['#232a20', '#2e3628', '#3b4533'], 7);
  fg += wash('M1494 820 L1494 786 C 1494 770, 1530 770, 1530 786 L1530 820 Z', '#eee7d8', 0.97) + wash('M1494 790 C 1494 772, 1530 772, 1530 790 Z', '#b5483a', 0.9);
  fgInk += ink('M1494 820 L1494 786 C 1494 770, 1530 770, 1530 786 L1530 820', 1.3) + `<text x="1512" y="806" text-anchor="middle" font-family="IM Fell English, serif" font-size="9" fill="${C.inkDeep}">SADDAR</text><text x="1512" y="817" text-anchor="middle" font-family="IM Fell English, serif" font-size="10" fill="${C.inkDeep}">3</text>`;
  fgInk += tufts(63, 1360, 1600, 820, 900, 22, '#55623a', 1.4) + tufts(64, 340, 1000, 850, 900, 16, '#55623a', 1.5);
  L.push({ depth: 0.95, body: Wg(p, fg) + Ig(p, fgInk) });

  /* ---- light: near the ground it is still the blue of the night, except by the lamp ---- */
  L.push({
    depth: 0.3,
    style: 'mix-blend-mode: multiply',
    body: `<defs>
      <linearGradient id="${p}-dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0.6" stop-color="#fff"/><stop offset="0.7" stop-color="#d6cddf"/><stop offset="1" stop-color="#8b81a8"/></linearGradient>
      <linearGradient id="${p}-west" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f88ad"/><stop offset="0.55" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="${p}-corner" cx="800" cy="560" r="980" gradientUnits="userSpaceOnUse"><stop offset="0.62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7d7598" stop-opacity="0.75"/></radialGradient>
      <radialGradient id="${p}-lamp" cx="900" cy="620" r="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${p}-east" cx="1500" cy="640" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-dim)"/>
    <rect x="-60" y="600" width="1720" height="360" fill="url(#${p}-west)" opacity="0.6"/>
    <rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-corner)"/>
    <rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-lamp)"/>
    <rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-east)"/>`,
  });

  /* ---- two birds crossing the dawn ---- */
  fx.push({ depth: 0.05, cls: 'fx-birds', body: Ig(p, ink('M60 300 q8 -7 16 0 q8 -7 16 0', 1.8, '#2b2a3a') + ink('M104 284 q6 -5 12 0 q6 -5 12 0', 1.5, '#2b2a3a')) });

  return sceneArt(p, [...L, ...fx]);
}
