/**
 * Urdu Bazaar, the lane by the old post office, where Karam keeps his mat.
 * 1933: Friday morning, early, shutters still down. 1948: spring, the city full
 * of people who came from the other side; the Gurmukhi on his sign whitewashed.
 */
import { C, Ig, Wet, Wg, fill, groundShadow, ink, inked, paperBase, person, rough, sceneArt, shade, smooth, tufts, wash, type Layer, type Pt } from './kit';
import { rng } from '../core/dom';

const f = (n: number) => (Math.round(n * 10) / 10).toString();
const poly = (pts: Pt[]) => 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L') + ' Z';

export function lane(p = 'ln', era: '1933' | '1948' = '1933'): string {
  const r = rng(era === '1933' ? 5 : 6);
  const y48 = era === '1948';
  const L: Layer[] = [];
  const fx: Layer[] = [];
  const BASE = 640; // where the facades meet the lane

  /* ---- sky over the rooftops, and down the side lane ---- */
  L.push({
    depth: 0.02,
    body: `<defs><linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${y48 ? '#b9cbd3' : '#c3c9cf'}"/><stop offset="0.5" stop-color="${y48 ? '#dfe5df' : '#ecdcc0'}"/><stop offset="1" stop-color="${y48 ? '#f3ecd8' : '#f6dfae'}"/>
      </linearGradient></defs>` +
      paperBase() + `<rect x="-60" y="-60" width="1720" height="700" fill="url(#${p}-sky)"/>` +
      Wet(p, fill('M-60 40 C 200 26, 500 44, 760 30 C 980 18, 1200 36, 1660 20 L 1660 46 C 1300 60, 900 52, 600 62 C 300 70, 100 60, -60 70 Z', y48 ? '#eef1ea' : '#f4e3c6', 0.8)),
  });

  /* ---- the side lane towards Ratta, going away into the morning ---- */
  const VP: Pt = [1500, 362];
  let gali = '', galiInk = '';
  const gl: Pt[] = [[1398, 150], [1482, 334], [1482, 404], [1398, BASE]];
  const gr: Pt[] = [[1640, 96], [1518, 330], [1518, 410], [1640, 700]];
  gali += fill(poly([[1482, 330], [1518, 330], [1518, 406], [1482, 406]]), y48 ? '#f6efd9' : '#fbe7b8');
  gali += wash(poly([[1488, 352], [1500, 344], [1512, 352], [1512, 404], [1488, 404]]), '#d9b48a', 0.9); // a sunlit house at the far end
  gali += wash(poly(gl), '#c3a07c', 0.96) + wash(poly(gr), '#b88f6d', 0.96);
  gali += wash(poly([[1398, BASE], [1482, 404], [1518, 410], [1640, 700]]), '#cdb48c', 0.95);
  // little jharokas and doors down the gali, laundry across it
  for (let k = 0; k < 4; k++) {
    const t = 0.15 + k * 0.2;
    const xl = 1398 + (1482 - 1398) * t, xr = 1640 + (1518 - 1640) * t;
    const s = 1 - t * 0.8;
    gali += wash(rough(xl + 2, 300 + (334 - 300) * t - 40 * s, 10 * s, 50 * s, 300 + k), '#4d3523', 0.9);
    gali += wash(rough(xr - 12 * s, 330 - 60 * s, 10 * s, 60 * s, 310 + k), '#4d3523', 0.9);
  }
  galiInk += ink(poly(gl), 1.2) + ink(poly(gr), 1.2);
  galiInk += ink('M1408 250 Q 1470 276 1560 236', 1, '#4a3b30') + inked('M1436 258 l12 4 l-2 20 l-12 -3 Z', '#c9705a', 0.8) + inked('M1470 268 l10 1 l-1 16 l-10 -1 Z', '#e8dfc9', 0.8) + inked('M1500 262 l14 -2 l2 22 l-14 2 Z', '#5d7a9a', 0.8);
  galiInk += person({ x: 1500, y: 404, h: 34, pose: 'walk', head: y48 ? 'topi' : 'pagri', top: '#d8d0c0', bottom: '#cfc6b3' });
  L.push({ depth: 0.08, body: Wg(p, gali) + Ig(p, galiInk) });

  /* ---- the facades: the post office, the haveli behind my mat, the binder's ---- */
  let fac = '', facInk = '';
  // the post office: lime-washed, a brick arch, green doors, a clock and 1875 on the pediment
  const po = poly([[34, 150], [472, 150], [472, BASE], [34, BASE]]);
  fac += wash(po, y48 ? '#e2d3b2' : '#e6d5b0', 0.97);
  fac += wash(poly([[34, 150], [58, 150], [58, BASE], [34, BASE]]), '#cdb995', 0.95) + wash(poly([[448, 150], [472, 150], [472, BASE], [448, BASE]]), '#cdb995', 0.95);
  fac += wash(poly([[22, 128], [484, 128], [484, 152], [22, 152]]), '#d6c39d', 0.97) + wash(poly([[194, 128], [255, 90], [316, 128]]), '#dcc9a4', 0.97);
  fac += wash(`M150 ${BASE} L150 362 A105 105 0 0 1 360 362 L360 ${BASE} Z`, '#a25c3d', 0.97) + `<path d="M150 ${BASE} L150 362 A105 105 0 0 1 360 362 L360 ${BASE} Z" fill="url(#${p}-brick)" opacity="0.9"/>`;
  fac += wash(`M170 ${BASE} L170 366 A85 85 0 0 1 340 366 L340 ${BASE} Z`, '#2f2a22', 0.95);
  fac += wash(`M176 ${BASE} L176 384 L253 384 L253 ${BASE} Z M257 ${BASE} L257 384 L334 384 L334 ${BASE} Z`, '#3d5a48', 0.97);
  fac += wash('M176 384 A79 79 0 0 1 334 384 Z', '#c9b88f', 0.6);
  facInk += ink(po, 1.4) + ink('M22 128 L484 128 L484 152 L22 152 Z M194 128 L255 90 L316 128', 1.3);
  facInk += ink(`M150 ${BASE} L150 362 A105 105 0 0 1 360 362 L360 ${BASE} M170 ${BASE} L170 366 A85 85 0 0 1 340 366 L340 ${BASE}`, 1.4);
  facInk += ink(`M176 384 L334 384 M255 384 L255 ${BASE} M255 384 L255 306 M255 384 L198 330 M255 384 L312 330 M255 384 L180 360 M255 384 L330 360`, 1.1); // fanlight bars
  for (const x0 of [186, 268]) facInk += ink(`M${x0} 410 L${x0 + 56} 410 L${x0 + 56} 500 L${x0} 500 Z M${x0} 526 L${x0 + 56} 526 L${x0 + 56} 620 L${x0} 620 Z`, 1, C.inkDeep, 'opacity="0.7"');
  facInk += `<circle cx="244" cy="520" r="2.2" fill="#c9a64a"/><circle cx="266" cy="520" r="2.2" fill="#c9a64a"/>`;
  facInk += `<circle cx="255" cy="112" r="15" fill="#f4ecdb" stroke="${C.inkDeep}" stroke-width="1.6"/><path d="M255 112 L255 101 M255 112 L262 114" stroke="${C.inkDeep}" stroke-width="1.6" stroke-linecap="round"/>`;
  facInk += `<text x="255" y="140" text-anchor="middle" font-family="IM Fell English, serif" font-size="11" fill="${C.inkDeep}" letter-spacing="2">1875</text>`;
  // windows with green shutters, the notice board
  for (const x0 of [74, 390]) {
    fac += wash(rough(x0, 300, 46, 150, 40 + x0), '#2d2a24', 0.95) + wash(rough(x0 - 14, 300, 14, 150, 41 + x0), '#47664f', 0.95) + wash(rough(x0 + 46, 300, 14, 150, 42 + x0), '#47664f', 0.95);
    facInk += ink(rough(x0, 300, 46, 150, 40 + x0), 1.1) + ink(`M${x0 + 9} 300 L${x0 + 9} 450 M${x0 + 18} 300 L${x0 + 18} 450 M${x0 + 27} 300 L${x0 + 27} 450 M${x0 + 36} 300 L${x0 + 36} 450`, 1, '#1d1712');
  }
  fac += wash(rough(70, 500, 58, 78, 45), '#8a6a45', 0.95);
  for (let k = 0; k < 5; k++) fac += wash(rough(76 + (k % 2) * 24, 506 + Math.floor(k / 2) * 22, 20, 18, 46 + k, 0.8), '#f1e8d2', 0.95);
  facInk += ink(rough(70, 500, 58, 78, 45), 1);
  // the board: POST OFFICE, and in Urdu
  fac += wash(poly([[78, 166], [430, 166], [430, 208], [78, 208]]), '#2c3a57', 0.97);
  facInk += `<text x="170" y="198" font-family="IM Fell English, serif" font-size="28" fill="#f1e6cc" letter-spacing="3">POST OFFICE</text>`;
  facInk += `<text x="122" y="198" text-anchor="middle" font-family="Noto Nastaliq Urdu, serif" font-size="15" fill="#f1e6cc">ڈاک خانہ</text>`;
  fac += wash(poly([[140, BASE], [370, BASE], [376, BASE + 12], [134, BASE + 12]]), '#c8b896', 0.97) + wash(poly([[128, BASE + 12], [382, BASE + 12], [388, BASE + 24], [122, BASE + 24]]), '#bfae8c', 0.97);
  facInk += ink(`M140 ${BASE} L370 ${BASE} L376 ${BASE + 12} L134 ${BASE + 12} Z M128 ${BASE + 12} L382 ${BASE + 12} L388 ${BASE + 24} L122 ${BASE + 24} Z`, 1.1);

  // the haveli: brick, a carved jharoka upstairs, shutters down below, my sign between
  const hv = poly([[472, 64], [1092, 64], [1092, BASE], [472, BASE]]);
  fac += wash(hv, '#b3704d', 0.97) + `<path d="${hv}" fill="url(#${p}-brick)" opacity="0.85"/>`;
  fac += wash('M480 300 C 520 290, 560 296, 600 288 L 604 420 C 560 430, 520 424, 480 432 Z', '#d8c29c', 0.85); // old plaster still clinging
  fac += wash('M1000 96 C 1030 90, 1060 96, 1088 92 L 1088 200 C 1060 206, 1030 198, 1004 206 Z', '#d8c29c', 0.8);
  fac += wash(poly([[462, 52], [1102, 52], [1102, 68], [462, 68]]), '#9c5b3d', 0.97);
  fac += wash(poly([[472, 292], [1092, 292], [1092, 304], [472, 304]]), '#8e4f34', 0.95);
  for (let x = 476; x < 1090; x += 12) fac += `<rect x="${x}" y="295" width="6" height="6" fill="#6a3826" opacity="0.8"/>`;
  // the jharoka: a carved wooden balcony with three latticed arches
  const jh = poly([[636, 122], [944, 122], [952, 274], [628, 274]]);
  fac += wash(jh, '#6b4529', 0.97);
  fac += wash('M612 122 C 700 92, 880 92, 968 122 L 958 132 C 880 108, 700 108, 622 132 Z', '#5b3a22', 0.97);
  for (let k = 0; k < 3; k++) {
    const x0 = 652 + k * 98;
    fac += wash(`M${x0} 262 L${x0} 172 C ${x0} 146, ${x0 + 78} 146, ${x0 + 78} 172 L${x0 + 78} 262 Z`, '#3f2a19', 0.97) + `<path d="M${x0} 262 L${x0} 172 C ${x0} 146, ${x0 + 78} 146, ${x0 + 78} 172 L${x0 + 78} 262 Z" fill="url(#${p}-weave)" opacity="0.9"/>`;
    facInk += ink(`M${x0} 262 L${x0} 172 C ${x0} 146, ${x0 + 78} 146, ${x0 + 78} 172 L${x0 + 78} 262`, 1.2);
  }
  for (const x of [646, 790, 934]) facInk += ink(`M${x} 274 C ${x - 2} 290, ${x + 8} 298, ${x + 6} 312 M${x - 6} 274 L${x + 6} 274`, 2, '#3f2a19');
  facInk += ink(jh, 1.4) + ink('M612 122 C 700 92, 880 92, 968 122 L 958 132 C 880 108, 700 108, 622 132 Z', 1.2) + ink('M628 274 L952 274 M632 260 L948 260', 1.2);
  for (const x0 of [514, 996]) {
    fac += wash(rough(x0, 150, 56, 80, 50 + x0), '#2d241d', 0.95) + wash(rough(x0 + 4, 152, 22, 76, 51 + x0), '#5e4026', 0.95);
    facInk += ink(rough(x0, 150, 56, 80, 50 + x0), 1.1);
  }
  // the shutters, down at this hour, and their padlock
  const sh = poly([[540, 438], [1040, 438], [1040, BASE], [540, BASE]]);
  fac += wash(sh, '#5d3f29', 0.97);
  let shInk = ink(sh, 1.4);
  for (let x = 560; x < 1040; x += 26) shInk += ink(`M${x} 440 L${x + (r() - 0.5) * 2} ${BASE}`, 0.9, '#2a1d14', 'opacity="0.8"');
  shInk += ink('M540 452 L1040 452 M540 626 L1040 626', 1.2, '#2a1d14') + ink('M782 520 l16 0 l0 14 l-16 0 Z M786 520 q4 -10 8 0', 1.4, '#2a2520');
  facInk += shInk;
  facInk += inked('M1060 312 L1080 312 L1080 318 L1066 318 L1066 330', 'none', 1.4) + inked('M1058 332 L1072 332 L1070 356 L1060 356 Z', '#c9b48a', 1); // a hurricane lantern on its bracket

  // the binder's (1933) / the book depot (1948)
  const bd = poly([[1092, 152], [1400, 152], [1400, BASE], [1092, BASE]]);
  fac += wash(bd, '#b6bdae', 0.96) + wash(poly([[1084, 132], [1408, 132], [1408, 154], [1084, 154]]), '#a6ad9c', 0.97);
  fac += wash(rough(1146, 214, 152, 108, 60), '#3a3026', 0.95) + wash(rough(1150, 218, 70, 100, 61), '#6d8a8a', 0.6);
  fac += wash(rough(1176, 486, 74, 154, 62), '#2b231c', 0.96);
  facInk += ink(bd, 1.3) + ink(poly([[1084, 132], [1408, 132], [1408, 154], [1084, 154]]), 1.1) + ink(rough(1146, 214, 152, 108, 60), 1.1) + ink(rough(1176, 486, 74, 154, 62), 1.1);
  facInk += ink('M1140 324 L1304 324 M1140 300 L1304 300 M1150 300 L1150 324 M1170 300 L1170 324 M1190 300 L1190 324 M1210 300 L1210 324 M1230 300 L1230 324 M1250 300 L1250 324 M1270 300 L1270 324 M1290 300 L1290 324', 1.2, '#2a2520');
  fac += wash(poly([[1110, 370], [1384, 370], [1384, 434], [1110, 434]]), y48 ? '#2f5a3e' : '#7a3f2c', 0.95);
  facInk += ink(poly([[1110, 370], [1384, 370], [1384, 434], [1110, 434]]), 1.2);
  facInk += `<text x="1247" y="395" text-anchor="middle" font-family="IM Fell English, serif" font-size="${y48 ? 18 : 20}" fill="#f1e6cc" letter-spacing="${y48 ? 1 : 2}">${y48 ? 'PAKISTAN BOOK DEPOT' : 'BOOK BINDING'}</text>`;
  facInk += `<text x="1247" y="424" text-anchor="middle" font-family="Noto Nastaliq Urdu, serif" font-size="13" fill="#f1e6cc">${y48 ? 'پاکستان بک ڈپو' : 'جلد سازی'}</text>`;
  for (let k = 0; k < 4; k++) fac += wash(rough(1260 + k * 30, 600 - (k % 2) * 8, 26, 40 + (k % 2) * 8, 63 + k, 0.8), k % 2 ? '#e2d6bc' : '#d3c3a2', 0.97);
  facInk += ink('M1256 640 L1380 640', 1.2);
  // edges of light and shade
  fac += wash(poly([[34, 152], [472, 152], [472, 166], [34, 166]]), C.shadow, 0.3) + wash(poly([[628, 276], [952, 276], [930, 330], [650, 330]]), C.shadow, 0.35) + wash(poly([[1092, 154], [1400, 154], [1400, 166], [1092, 166]]), C.shadow, 0.3);
  L.push({ depth: 0.2, body: Wg(p, fac) + Ig(p, facInk) });

  /* ---- my signboard, in three scripts ---- */
  let sign = wash(poly([[556, 300], [1032, 300], [1032, 428], [556, 428]]), '#efe6cf', 0.98);
  let signInk = ink(poly([[556, 300], [1032, 300], [1032, 428], [556, 428]]), 1.8) + ink(poly([[564, 308], [1024, 308], [1024, 420], [564, 420]]), 0.8, C.inkDeep, 'opacity="0.6"');
  signInk += `<text x="794" y="340" text-anchor="middle" font-family="IM Fell English, serif" font-size="29" fill="${C.inkDeep}" letter-spacing="2">MUNSHI KARAM ILAHI</text>`;
  signInk += `<text x="794" y="358" text-anchor="middle" font-family="IM Fell English, serif" font-style="italic" font-size="13" fill="${C.ink}" letter-spacing="1">Letters written &amp; read · Urdu · Gurmukhi · English</text>`;
  signInk += `<text x="794" y="386" text-anchor="middle" font-family="Noto Nastaliq Urdu, serif" font-size="17" fill="${C.red}">منشی کرم الٰہی · خط لکھے اور پڑھے جاتے ہیں</text>`;
  signInk += `<text x="794" y="412" text-anchor="middle" font-family="Noto Sans Gurmukhi, sans-serif" font-size="15" fill="${C.indigo}" opacity="${y48 ? 0.16 : 1}">ਮੁਨਸ਼ੀ ਕਰਮ ਇਲਾਹੀ · ਚਿੱਠੀਆਂ ਲਿਖੀਆਂ ਤੇ ਪੜ੍ਹੀਆਂ ਜਾਂਦੀਆਂ</text>`;
  if (y48) sign += fill('M600 396 C 700 392, 880 396, 990 393 L 992 418 C 880 421, 700 418, 598 420 Z', '#f8f4ea', 0.8);
  L.push({ depth: 0.2, body: Wg(p, sign) + Ig(p, signInk) });

  /* ---- the lane: brick paving, the drain along the walls, puddles ---- */
  let floor = '', floorInk = '';
  floor += fill(`M-60 ${BASE} L1660 ${BASE} L1660 960 L-60 960 Z`, '#c7aa82');
  floor += fill(`M-60 ${BASE} L1660 ${BASE} L1660 ${BASE + 14} L-60 ${BASE + 14} Z`, '#6f5a46', 0.8); // the naali
  floor += fill('M-60 820 C 400 810, 1100 824, 1660 806 L 1660 960 L -60 960 Z', '#b89a72', 0.7);
  for (let k = 1; k < 13; k++) {
    const t = k / 13, y = BASE + 16 + 244 * Math.pow(t, 1.5);
    floorInk += ink(`M-60 ${f(y)} L1660 ${f(y + (r() - 0.5) * 3)}`, 0.8, '#6b5238', `opacity="${f(0.25 + 0.25 * t)}"`);
    const step = 34 + 60 * t;
    for (let x = (k % 2) * step * 0.5 - 40; x < 1660; x += step) {
      const yb = BASE + 16 + 244 * Math.pow((k - 1) / 13, 1.5);
      floorInk += `<path d="M${f(x)} ${f(yb)} L${f(x + (x - 800) * 0.04)} ${f(y)}" stroke="#6b5238" stroke-width="0.7" opacity="${f(0.2 + 0.2 * t)}"/>`;
    }
  }
  const pud = (x: number, y: number, rx: number, ry: number) => fill(smooth([[x - rx, y], [x - rx * 0.3, y - ry], [x + rx * 0.6, y - ry * 0.7], [x + rx, y + ry * 0.2], [x + rx * 0.2, y + ry], [x - rx * 0.7, y + ry * 0.6]]), y48 ? '#c9d1cf' : '#d8c8b6', 0.9);
  floor += pud(300, 760, 90, 12) + pud(1180, 820, 120, 14) + pud(1450, 740, 60, 8);
  floorInk += ink(`M-60 ${BASE + 14} L1660 ${BASE + 14}`, 1, '#3a2c20', 'opacity="0.6"');
  floorInk += tufts(71, 0, 1600, BASE + 4, BASE + 12, 14, '#6d7444', 0.6);
  // marigold petals from yesterday's garlands, a scrap of paper
  for (let i = 0; i < 18; i++) floor += `<ellipse cx="${f(560 + r() * 500)}" cy="${f(800 + r() * 80)}" rx="3" ry="1.8" fill="${r() > 0.5 ? '#e08a2c' : '#e6a43a'}" opacity="0.9"/>`;
  floor += `<path d="M1300 860 l26 -4 l4 14 l-28 4 Z" fill="#f1ead8" opacity="0.95"/>`;
  L.push({ depth: 0.3, body: Wg(p, floor) + Ig(p, floorInk) });

  /* ---- the pillar box ---- */
  const pb = 'M464 500 C 464 470, 540 470, 540 500 L 540 712 L 464 712 Z';
  let box = groundShadow(510, 718, 60, 8, 0.4) + wash(pb, '#b33a2b', 0.98) + wash('M464 500 C 464 480, 480 474, 492 474 L 490 712 L 464 712 Z', '#7e2219', 0.5) + wash('M520 486 C 530 490, 536 496, 536 506 L 534 712 L 526 712 Z', '#e07a60', 0.45);
  box += wash('M456 712 L548 712 L550 726 L454 726 Z', '#5c1a12', 0.97);
  let boxInk = ink(pb, 1.4) + ink('M456 712 L548 712 L550 726 L454 726 Z', 1.2) + `<ellipse cx="502" cy="494" rx="44" ry="10" fill="#8e2a20" stroke="${C.inkDeep}" stroke-width="1.2"/>`;
  boxInk += `<path d="M482 540 L522 540 L522 548 L482 548 Z" fill="#1d1410"/>` + ink('M480 578 L524 578 L524 626 L480 626 Z', 1, '#f0d9b0', 'opacity="0.8"');
  boxInk += `<text x="502" y="602" text-anchor="middle" font-family="IM Fell English, serif" font-size="17" fill="#f1d9b0">G R</text><path d="M494 588 l3 -6 l5 4 l5 -4 l3 6 Z" fill="#f1d9b0"/>`;
  L.push({ depth: 0.42, body: Wg(p, box) + Ig(p, boxInk) });

  /* ---- my mat: a dhurrie, the writing desk, the register, ink and reed pen, the lota ---- */
  let mat = '', matInk = '';
  const m0: Pt = [610, BASE + 8], m1: Pt = [972, BASE + 8], m2: Pt = [1010, 794], m3: Pt = [574, 794];
  mat += groundShadow(792, 798, 230, 10, 0.3);
  mat += wash(poly([m0, m1, m2, m3]), '#b4503d', 0.97);
  for (let k = 0; k < 7; k++) {
    const t0 = (k + 0.3) / 7, t1 = (k + 0.62) / 7;
    const a0: Pt = [m0[0] + (m3[0] - m0[0]) * t0, m0[1] + (m3[1] - m0[1]) * t0], b0: Pt = [m1[0] + (m2[0] - m1[0]) * t0, m1[1] + (m2[1] - m1[1]) * t0];
    const a1: Pt = [m0[0] + (m3[0] - m0[0]) * t1, m0[1] + (m3[1] - m0[1]) * t1], b1: Pt = [m1[0] + (m2[0] - m1[0]) * t1, m1[1] + (m2[1] - m1[1]) * t1];
    mat += fill(poly([a0, b0, b1, a1]), k % 2 ? '#2e3d63' : '#e9dcbc', 0.85);
  }
  matInk += ink(poly([m0, m1, m2, m3]), 1.4) + ink(`M${m3[0] - 8} 798 l6 6 M${m3[0] + 8} 799 l4 7 M${m2[0] - 20} 798 l4 7 M${m2[0] - 4} 797 l6 6`, 1, '#e9dcbc');
  // the sitting cushion
  mat += wash('M624 652 C 618 640, 640 634, 690 636 C 720 638, 730 650, 722 664 C 700 672, 640 672, 624 664 Z', '#8a3b30', 0.97);
  matInk += ink('M624 652 C 618 640, 640 634, 690 636 C 720 638, 730 650, 722 664 C 700 672, 640 672, 624 664 Z', 1.1);
  // the low writing desk with its sloped top, the green register on it
  mat += wash(poly([[742, 650], [880, 644], [886, 690], [748, 698]]), '#6a4a30', 0.97) + wash(poly([[742, 650], [880, 644], [878, 630], [746, 636]]), '#85603c', 0.97);
  mat += wash(poly([[770, 634], [850, 630], [852, 648], [772, 652]]), '#3f5a44', 0.98) + wash(poly([[772, 652], [852, 648], [852, 652], [772, 656]]), '#efe6cf', 0.95);
  matInk += ink(poly([[742, 650], [880, 644], [886, 690], [748, 698]]), 1.3) + ink('M746 636 L878 630 L880 644 M742 650 L746 636', 1.2) + ink(poly([[770, 634], [850, 630], [852, 648], [772, 652]]), 1.1) + ink('M790 676 L836 674', 1.4, '#2a1d14');
  // the inkpot and a reed pen, paper under a stone, the brass lota
  mat += `<ellipse cx="910" cy="686" rx="12" ry="5" fill="#2a2520"/>` + wash('M898 686 L898 672 C 898 664, 922 664, 922 672 L922 686 Z', '#3a3430', 0.97);
  matInk += ink('M898 686 L898 672 C 898 664, 922 664, 922 672 L922 686', 1) + ink('M906 668 L928 630', 2, '#c9a46d') + ink('M928 630 l3 -5', 1.2, C.inkDeep);
  mat += wash(poly([[934, 700], [990, 696], [994, 722], [938, 726]]), '#f3ecda', 0.97) + wash('M950 700 C 950 690, 974 690, 974 700 Z', '#8a8378', 0.97);
  matInk += ink(poly([[934, 700], [990, 696], [994, 722], [938, 726]]), 0.9) + ink('M942 708 L984 705 M942 714 L978 712', 0.7, C.indigo);
  mat += wash('M690 744 C 676 744, 672 768, 684 778 L 722 778 C 734 768, 730 744, 716 744 C 718 734, 688 734, 690 744 Z', '#c49a45', 0.98);
  matInk += ink('M690 744 C 676 744, 672 768, 684 778 L 722 778 C 734 768, 730 744, 716 744 C 718 734, 688 734, 690 744 Z', 1.1) + ink('M716 750 q14 -4 16 -14', 1.2, '#8a6a2a');
  L.push({ depth: 0.48, body: Wg(p, mat) + Ig(p, matInk) });

  /* ---- 1933: the knife-sharpener at his wheel; Ram Lal at his kadhai ---- */
  if (!y48) {
    let grind = '', grindInk = '';
    grind += groundShadow(1100, 644, 80, 7, 0.4);
    grindInk += ink('M1088 640 L1112 522 L1136 640 M1096 600 L1128 600', 2.4, '#5a4330');
    grindInk += `<circle cx="1112" cy="524" r="25" fill="#8c8a84" stroke="${C.inkDeep}" stroke-width="1.6"/><circle cx="1112" cy="524" r="4" fill="${C.inkDeep}"/>`;
    grindInk += ink('M1112 549 L1100 618 L1124 630 M1086 630 L1124 630', 1.6, '#3a2c20');
    grindInk += person({ x: 1050, y: 640, h: 200, pose: 'stoop', head: 'safa', top: '#d7cdb6', bottom: '#cdc1a7', skin: '#946748', beard: 'short', feet: 'chappal', extra: '<path d="M26 -63 L39 -59" stroke="#c9ccd0" stroke-width="1.6"/>' });
    L.push({ depth: 0.36, body: Wg(p, grind) + Ig(p, grindInk) });
    fx.push({ depth: 0.36, cls: 'fx-spark', body: [0, 1, 2, 3, 4].map((k) => `<path d="M${1132 + k * 3} ${508 - k * 2} l${14 + k * 4} ${-10 + k * 3}" stroke="${k % 2 ? '#ffd27a' : '#ff9d3a'}" stroke-width="2" stroke-linecap="round"/>`).join('') });
  }

  /* ---- the sweet stall at the corner ---- */
  let st = '', stInk = '';
  // the platform
  st += groundShadow(1378, 734, 180, 12, 0.4);
  st += wash(poly([[1228, 612], [1528, 602], [1548, 648], [1214, 662]]), '#8a6444', 0.98) + wash(poly([[1214, 662], [1548, 648], [1546, 730], [1216, 738]]), '#5b412a', 0.98);
  st += `<path d="${poly([[1214, 662], [1548, 648], [1546, 730], [1216, 738]])}" fill="url(#${p}-plank)" opacity="0.8"/>`;
  stInk += ink(poly([[1228, 612], [1528, 602], [1548, 648], [1214, 662]]), 1.3) + ink(poly([[1214, 662], [1548, 648], [1546, 730], [1216, 738]]), 1.3);
  // the halwai, sitting behind his kadhai
  stInk += person({ x: 1348, y: 626, h: 214, pose: 'sit', head: y48 ? 'safa' : 'cap', dress: 'vest', top: y48 ? '#ddd4bf' : '#e6dcc6', bottom: '#d8ccb0', skin: '#a0704c', beard: y48 ? 'full' : 'none', face: -1, extra: '<path d="M-14 -28 L-30 -44" stroke="#4a4038" stroke-width="1.8"/><circle cx="-31" cy="-45" r="3" fill="none" stroke="#4a4038" stroke-width="1.2"/>' });
  // the clay stove, the wide kadhai, jalebis frying
  st += wash('M1250 612 L1254 572 L1370 568 L1376 610 Z', '#9b5a3c', 0.98) + wash('M1290 610 C 1294 596, 1330 594, 1336 610 Z', '#2a1a12', 0.97);
  stInk += ink('M1250 612 L1254 572 L1370 568 L1376 610', 1.3) + ink('M1290 610 C 1294 596, 1330 594, 1336 610', 1);
  st += `<ellipse cx="1312" cy="566" rx="70" ry="15" fill="#2b2520"/><ellipse cx="1312" cy="563" rx="60" ry="10" fill="#8c6a2e" opacity="0.9"/>`;
  for (let k = 0; k < 6; k++) st += `<path d="M${1270 + k * 15} 563 m-6 0 a6 3.6 0 1 0 12 0 a4 2.4 0 1 0 -8 0" stroke="#e8902c" stroke-width="2.6" fill="none"/>`;
  stInk += `<ellipse cx="1312" cy="566" rx="70" ry="15" fill="none" stroke="${C.inkDeep}" stroke-width="1.4"/>`;
  // a tray of finished jalebis, brass pots behind
  st += `<ellipse cx="1452" cy="592" rx="52" ry="12" fill="#c49a45"/>`;
  for (let k = 0; k < 11; k++) st += `<path d="M${1416 + (k % 4) * 22 + (k > 7 ? 10 : 0)} ${586 - Math.floor(k / 4) * 8} m-8 0 a8 4.6 0 1 0 16 0 a5.4 3 0 1 0 -11 0" stroke="#e48a24" stroke-width="3.2" fill="none"/>`;
  stInk += `<ellipse cx="1452" cy="592" rx="52" ry="12" fill="none" stroke="${C.inkDeep}" stroke-width="1.2"/>`;
  st += wash('M1480 548 C 1472 548, 1470 566, 1478 574 L 1500 574 C 1508 566, 1506 548, 1498 548 Z', '#c49a45', 0.97) + wash('M1504 552 C 1498 552, 1496 566, 1502 572 L 1518 572 C 1524 566, 1522 552, 1516 552 Z', '#b0603e', 0.97);
  stInk += ink('M1480 548 C 1472 548, 1470 566, 1478 574 L 1500 574 C 1508 566, 1506 548, 1498 548 Z M1504 552 C 1498 552, 1496 566, 1502 572 L 1518 572 C 1524 566, 1522 552, 1516 552 Z', 1);
  // the awning on its two poles, striped, and the hanging board
  stInk += ink('M1224 470 L1228 612 M1534 452 L1530 604', 2.6, '#5a4330');
  const aw = 'M1204 474 L1548 450 L1556 482 C 1530 494, 1510 478, 1486 490 C 1462 500, 1440 484, 1416 496 C 1392 506, 1370 490, 1346 502 C 1322 512, 1300 496, 1276 508 C 1252 518, 1230 502, 1208 512 Z';
  st += wash(aw, '#e6dcc4', 0.97);
  for (let k = 0; k < 7; k++) st += fill(poly([[1214 + k * 50, 474 - k * 3.4], [1238 + k * 50, 472 - k * 3.4], [1240 + k * 50, 504 - k * 3.4], [1216 + k * 50, 508 - k * 3.4]]), '#b5483a', 0.75);
  stInk += ink(aw, 1.4);
  st += wash(poly([[1268, 516], [1470, 504], [1472, 540], [1270, 552]]), '#f0e4c4', 0.98);
  stInk += ink(poly([[1268, 516], [1470, 504], [1472, 540], [1270, 552]]), 1.3) + ink('M1300 514 L1304 504 M1440 506 L1444 496', 1, '#5a4330');
  stInk += y48
    ? `<text x="1370" y="538" text-anchor="middle" font-family="Noto Nastaliq Urdu, serif" font-size="15" fill="${C.red}" transform="rotate(-3.4 1370 528)">جالندھر سویٹ ہاؤس</text>`
    : `<text x="1370" y="536" text-anchor="middle" font-family="Noto Sans Gurmukhi, sans-serif" font-size="19" fill="${C.red}" transform="rotate(-3.4 1370 528)">ਰਾਮ ਲਾਲ ਹਲਵਾਈ</text>`;
  L.push({ depth: 0.55, body: Wg(p, st) + Ig(p, stInk) });
  fx.push({ depth: 0.55, cls: 'fx-drift fx-slow', body: Wet(p, fill('M1300 560 C 1290 530, 1316 510, 1306 480 C 1298 456, 1320 436, 1316 410 L 1330 412 C 1336 438, 1316 458, 1324 482 C 1334 512, 1310 530, 1318 560 Z', '#d9d3cc', 0.55)) });

  /* ---- wires overhead, a kite caught on them, pigeons ---- */
  let wires = ink('M-60 96 Q 800 156 1660 74', 1.3, '#2f2721') + ink('M-60 128 Q 800 186 1660 104', 1.1, '#2f2721', 'opacity="0.85"');
  for (const [x, y] of [[288, 116], [312, 119], [336, 122], [1180, 128], [1206, 126]] as Pt[]) wires += inked(`M${x - 8} ${y} q2 -12 10 -10 q5 -6 8 1 q2 5 -2 9 Z`, '#7a7778', 0.8) + `<circle cx="${x + 6}" cy="${y - 9}" r="0.9" fill="#1d1712"/>`;
  L.push({ depth: 0.62, body: Ig(p, wires) });
  fx.push({ depth: 0.62, cls: 'fx-sway', style: 'transform-origin: 63% 15%', body: Wg(p, wash('M992 136 L1018 112 L1044 138 L1018 164 Z', '#b3473a', 0.97) + wash('M1018 112 L1030 126 L1018 138 Z', '#efe3c8', 0.9)) + Ig(p, ink('M992 136 L1018 112 L1044 138 L1018 164 Z M1018 112 L1018 164 M992 136 Q 1018 128 1044 138', 1.1) + ink('M1018 164 C 1010 190, 1030 206, 1020 232 C 1012 252, 1028 266, 1022 286', 1, '#c0392b')) });

  /* ---- 1948: the city's new people; old Karam on his mat; Noor with the map; flags ---- */
  if (y48) {
    let ref = '', refInk = '';
    // tin trunks and bedding rolls stacked against the post office
    const trunk = (x: number, y: number, w: number, h: number, c: string, name: string) => {
      ref += wash(rough(x, y, w, h, Math.round(x)), c, 0.97) + wash(rough(x, y, w, 8, Math.round(x) + 1), shade(c, 1.18), 0.97);
      refInk += ink(rough(x, y, w, h, Math.round(x)), 1.2) + ink(`M${x + w / 2 - 6} ${y + 12} l12 0 l0 8 l-12 0 Z`, 1, '#c9a64a');
      refInk += `<text x="${x + w / 2}" y="${y + h - 8}" text-anchor="middle" font-family="Noto Nastaliq Urdu, serif" font-size="11" fill="#f1e6cc">${name}</text>`;
    };
    trunk(70, 600, 120, 60, '#4f6b7a', 'جالندھر');
    trunk(190, 612, 100, 50, '#7a3f2c', 'امرتسر');
    trunk(96, 558, 88, 42, '#6a6f45', 'ف۔ بی بی');
    for (const [x, y] of [[300, 628], [360, 632]] as Pt[]) {
      ref += wash(`M${x} ${y} C ${x} ${y - 24}, ${x + 52} ${y - 26}, ${x + 54} ${y} C ${x + 54} ${y + 24}, ${x} ${y + 24}, ${x} ${y} Z`, '#a7865c', 0.97);
      refInk += ink(`M${x} ${y} C ${x} ${y - 24}, ${x + 52} ${y - 26}, ${x + 54} ${y} C ${x + 54} ${y + 24}, ${x} ${y + 24}, ${x} ${y} Z M${x + 16} ${y - 18} L${x + 14} ${y + 18} M${x + 38} ${y - 18} L${x + 36} ${y + 18}`, 1.1);
    }
    L.push({ depth: 0.44, body: Wg(p, ref) + Ig(p, refInk) });
    // old Karam, grey at forty, on his cushion; Noor in front of the mat with the map
    const specs = '<circle cx="4.6" cy="-60" r="1.45" fill="#e8eef0" fill-opacity="0.25" stroke="#2a2018" stroke-width="0.45"/><circle cx="7.8" cy="-60.1" r="1.2" fill="#e8eef0" fill-opacity="0.25" stroke="#2a2018" stroke-width="0.45"/><path d="M6.05 -60.1 L6.6 -60.1 M3.15 -60 L-2.6 -60.4" stroke="#2a2018" stroke-width="0.4"/>';
    const karam = person({ x: 672, y: 712, h: 232, pose: 'sit', head: 'pagri', top: '#d9d2c2', bottom: '#cfc7b5', skin: '#9b6c4a', beard: 'white', old: true, extra: specs });
    const noor = person({ x: 990, y: 792, h: 196, pose: 'stand', dress: 'kameez', head: 'dupatta', top: '#a85843', bottom: '#e0d4bb', shawl: '#d98f6e', skin: '#a8754f', face: -1, feet: 'chappal', extra: '<path d="M-14 -46 L-24 -50 L-22 -60 L-12 -56 Z" fill="#e8dcc0" stroke="#2f2117" stroke-width="0.6"/><path d="M-22 -55 l6 2 M-21 -52 l6 2" stroke="#2c3a57" stroke-width="0.5"/>' });
    L.push({ depth: 0.5, body: Wg(p, groundShadow(990, 796, 40, 7, 0.4)) + Ig(p, karam + noor) });
    // a string of new flags across the lane
    let flags = ink('M-60 176 Q 800 236 1660 160', 1, '#2f2721');
    for (let k = 0; k < 17; k++) {
      const t = k / 16, x = -20 + 1640 * t, y = 176 + 60 * 4 * t * (1 - t) * 0.98 - 16 * t + 2;
      flags += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f((t - 0.5) * 6)})"><path d="M0 0 L22 1 L21 16 L0 15 Z" fill="#1f5e3a" stroke="#2f2117" stroke-width="0.6"/><path d="M0 0 L6 0.3 L6 15.2 L0 15 Z" fill="#f4efe2"/><path d="M15 5 a4 4 0 1 0 1 7 a3 3 0 1 1 -1 -7 Z" fill="#f4efe2"/></g>`;
    }
    L.push({ depth: 0.66, body: Ig(p, flags) });
  }

  /* ---- foreground: a bundle of old periodicals tied with string; a broken kulhar ---- */
  let fg = '', fgInk = '';
  for (let k = 0; k < 4; k++) {
    const y = 868 - k * 18;
    fg += wash(poly([[38 + k * 4, y], [188 - k * 3, y - 4], [190 - k * 3, y + 16], [40 + k * 4, y + 20]]), ['#d8cdb2', '#c9b994', '#e2d8c0', '#bfae8a'][k], 0.97);
    fgInk += ink(poly([[38 + k * 4, y], [188 - k * 3, y - 4], [190 - k * 3, y + 16], [40 + k * 4, y + 20]]), 1);
  }
  fgInk += ink('M110 806 L114 900 M60 830 L170 818', 1.6, '#8a6a3a');
  fg += wash('M1440 872 C 1440 856, 1474 854, 1476 870 L 1470 884 L 1446 886 Z', '#b0603e', 0.95) + wash('M1488 880 l14 -6 l6 10 l-12 6 Z', '#9a5236', 0.95);
  fgInk += ink('M1440 872 C 1440 856, 1474 854, 1476 870 L 1470 884 L 1446 886 Z M1488 880 l14 -6 l6 10 l-12 6 Z', 1);
  L.push({ depth: 0.92, body: Wg(p, fg) + Ig(p, fgInk) });

  /* ---- light: low sun down the side lane from the east; the west end still in shade ---- */
  L.push({
    depth: 0.25,
    style: 'mix-blend-mode: multiply',
    body: `<defs>
      <linearGradient id="${p}-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${y48 ? '#c8c4cf' : '#a9a0bb'}"/><stop offset="0.55" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${p}-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.68" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${y48 ? '#cfc6c8' : '#b3a7bc'}"/></linearGradient>
    </defs>
    <rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-shade)"/>
    <rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-floor)"/>`,
  });
  // the shaft of morning light from the gali, and its dust
  fx.push({
    depth: 0.25,
    style: 'mix-blend-mode: screen',
    body: `<defs><linearGradient id="${p}-beam" x1="1" y1="0" x2="0" y2="0.6"><stop offset="0" stop-color="#ffdf9a" stop-opacity="0.3"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></linearGradient></defs>` +
      `<path d="M1482 330 L1518 330 L1640 720 L1200 900 L860 900 L1398 560 Z" fill="url(#${p}-beam)" filter="url(#${p}-soft)"/>`,
  });

  return sceneArt(p, [...L, ...fx]);
}
