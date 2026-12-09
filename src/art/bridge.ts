/** The plank bridge at the Ratta ford, Friday morning, the Lei in spate and the drizzle not stopping. */
import { C, Ig, Wet, Wg, fill, foliage, groundShadow, ink, paperBase, person, rough, sceneArt, tufts, wash, type Layer, type Pt } from './kit';
import { rng } from '../core/dom';

const f = (n: number) => (Math.round(n * 10) / 10).toString();
const poly = (pts: Pt[]) => 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L') + ' Z';

export function bridge(p = 'br'): string {
  const r = rng(21);
  const L: Layer[] = [];
  const fx: Layer[] = [];

  /* ---- monsoon sky ---- */
  L.push({
    depth: 0.02,
    body: `<defs><linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f747d"/><stop offset="0.6" stop-color="#a9a99f"/><stop offset="1" stop-color="#d2cbb8"/></linearGradient></defs>` +
      paperBase() + `<rect x="-60" y="-60" width="1720" height="480" fill="url(#${p}-sky)"/>` +
      Wet(p, fill('M-60 50 C 200 20, 420 70, 640 40 C 860 10, 1100 60, 1320 30 C 1460 12, 1560 30, 1660 20 L 1660 150 C 1400 170, 1150 130, 920 160 C 700 186, 460 140, 240 170 C 100 188, 20 170, -60 180 Z', '#575c68', 0.6) +
        fill('M200 200 C 420 178, 640 210, 880 188 C 1060 172, 1240 200, 1420 186 L 1420 214 C 1200 228, 980 214, 760 230 C 560 244, 380 226, 200 236 Z', '#7a7d86', 0.4)),
  });

  /* ---- far bank: Ratta's houses, a gurdwara dome, bamboo; the Ganj Mandi wall with the chowkidar ---- */
  let far = '', farInk = '';
  far += fill('M-60 330 C 300 318, 700 326, 1000 312 C 1250 302, 1450 300, 1660 292 L 1660 400 L -60 410 Z', '#8f927a', 0.95);
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * 110, w = 90 + (i % 3) * 16, hh = 46 + (i % 2) * 20, y = 324 - hh;
    far += wash(rough(x, y, w, hh, 300 + i, 1.4), i % 2 ? '#b98466' : '#c9a084', 0.9);
    farInk += ink(rough(x, y, w, hh, 300 + i, 1.4), 1, C.ink, 'opacity="0.7"') + ink(rough(x + w * 0.4, y + hh * 0.4, 12, hh * 0.6, 310 + i), 0.8, C.inkDeep, 'opacity="0.6"');
  }
  far += wash('M690 300 L690 262 C 690 232, 744 232, 744 262 L 744 300 Z', '#efe8d6', 0.95);
  farInk += ink('M690 300 L690 262 C 690 232, 744 232, 744 262 L 744 300 M717 232 L717 214', 1.1);
  far += foliage(81, 900, 270, 90, 46, 160, ['#5f6b4a', '#6f7a55', '#7f8a62'], 6);
  for (let k = 0; k < 12; k++) farInk += ink(`M${820 + k * 14} 318 C ${816 + k * 14} 280, ${826 + k * 14} 240, ${836 + k * 14} 206`, 1.2, '#5d6a3c');
  const wall = 'M1180 352 L1180 282 L1560 268 L1560 340 Z';
  far += wash(wall, '#a8714f', 0.95) + `<path d="${wall}" fill="url(#${p}-brick)" opacity="0.9"/>`;
  far += wash('M1220 282 L1300 236 L1380 280 Z M1400 276 L1470 234 L1540 272 Z', '#8c6b50', 0.92);
  farInk += ink(wall, 1.3) + ink('M1220 282 L1300 236 L1380 280 M1400 276 L1470 234 L1540 272', 1.1);
  farInk += person({ x: 1330, y: 284, h: 76, pose: 'sit', head: 'turban', top: '#6a5a46', bottom: '#6a5a46', beard: 'full', face: -1, extra: '<path d="M-14 -30 L-22 -78" stroke="#4a3828" stroke-width="2"/>' });
  L.push({ depth: 0.1, body: Wg(p, far) + Ig(p, farInk) });

  /* ---- the Lei in spate ---- */
  const river = 'M-60 392 C 300 384, 700 392, 1000 380 C 1250 372, 1450 370, 1660 364 L 1660 640 C 1300 628, 900 642, 500 632 C 260 626, 100 632, -60 640 Z';
  L.push({
    depth: 0.18,
    body: Wg(p, fill(river, '#8b846d') + fill('M-60 392 C 300 384, 700 392, 1000 380 C 1250 372, 1450 370, 1660 364 L 1660 420 C 1300 424, 800 432, -60 440 Z', '#9f9a86', 0.6)) +
      Ig(p, ink('M-60 392 C 300 384, 700 392, 1000 380 C 1250 372, 1450 370, 1660 364', 1.2, '#5b5545')),
  });
  let flow = '';
  for (let k = 0; k < 26; k++) {
    const y = 400 + k * 9 + r() * 6, x = r() * 1500 - 100, len = 80 + r() * 160;
    flow += `<path d="M${f(x)} ${f(y)} q${f(len / 2)} ${f(-4 + r() * 8)} ${f(len)} 0" stroke="#e7e1cf" stroke-width="${f(1 + r() * 1.4)}" fill="none" opacity="${f(0.3 + r() * 0.35)}" stroke-dasharray="${f(20 + r() * 40)} ${f(40 + r() * 60)}"/>`;
  }
  fx.push({ depth: 0.18, cls: 'fx-flow', body: flow });

  /* ---- the plank bridge: iron girders, deodar planks, railings with bolt-heads ---- */
  const deck = (t: number): Pt => [40 + 1140 * t, 600 - 282 * t];
  let br = '', brInk = '';
  for (let k = 0; k <= 6; k++) {
    const [x, y] = deck(0.05 + k * 0.155);
    br += wash(poly([[x - 9, y + 8], [x + 9, y + 8], [x + 11, y + 150 - k * 14], [x - 11, y + 150 - k * 14]]), '#4e3e30', 0.95);
    brInk += ink(`M${f(x - 26)} ${f(y + 130 - k * 14)} q26 -9 52 0`, 2.2, '#ece6d4', 'opacity="0.7"');
  }
  const [ax, ay] = deck(0), [bx, by] = deck(1);
  br += wash(poly([[ax, ay], [bx, by], [bx, by + 16], [ax, ay + 26]]), '#7e6045', 0.97) + `<path d="${poly([[ax, ay], [bx, by], [bx, by + 16], [ax, ay + 26]])}" fill="url(#${p}-plank)" opacity="0.7"/>`;
  brInk += ink(`M${ax} ${ay} L${bx} ${by} M${ax} ${ay + 26} L${bx} ${by + 16}`, 1.8);
  for (let k = 0; k <= 10; k++) {
    const t = k / 10, [x, y] = deck(t), h = 80 - 45 * t;
    brInk += ink(`M${f(x)} ${f(y)} L${f(x)} ${f(y - h)}`, 2.4 - t, '#3d3a37');
    brInk += `<circle cx="${f(x)}" cy="${f(y - h * 0.5)}" r="${f(3.4 - t * 1.2)}" fill="#5c4d40" stroke="${C.inkDeep}" stroke-width="0.8"/>`;
    if (k < 10) {
      const [x2, y2] = deck((k + 1) / 10), h2 = 80 - 45 * ((k + 1) / 10);
      brInk += `<path d="M${f(x)} ${f(y - h)} L${f(x2)} ${f(y2 - h2)} M${f(x)} ${f(y - h)} L${f(x2)} ${f(y2)} M${f(x)} ${f(y)} L${f(x2)} ${f(y2 - h2)}" stroke="#3d3a37" stroke-width="${f(1.1 - t * 0.4)}" fill="none" opacity="0.8"/>`;
    }
  }
  // the khaki pagri strip caught on a bolt above the water, hair and rust on the bolt-head
  const [px, py] = deck(0.8), ph = 80 - 45 * 0.8;
  brInk += `<path d="M${f(px + 3)} ${f(py - ph * 0.5)} C ${f(px + 14)} ${f(py - ph * 0.3)}, ${f(px + 4)} ${f(py - 6)}, ${f(px + 16)} ${f(py + 8)} C ${f(px + 22)} ${f(py + 22)}, ${f(px + 12)} ${f(py + 40)}, ${f(px + 20)} ${f(py + 58)}" stroke="${C.khaki}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  brInk += `<circle cx="${f(px)}" cy="${f(py - ph * 0.5)}" r="4.2" fill="#7a3b22" stroke="${C.inkDeep}" stroke-width="1"/>`;
  // debris caught at a pile: a marigold garland, branches
  const [gx, gy] = deck(0.2);
  brInk += `<path d="M${f(gx - 40)} ${f(gy + 112)} q20 -8 40 2 q18 8 36 -2" stroke="#e0902c" stroke-width="5" stroke-dasharray="4 3" fill="none"/>` + ink(`M${f(gx - 52)} ${f(gy + 118)} l40 -10 l30 6`, 1.6, '#5a4330');
  L.push({ depth: 0.3, body: Wg(p, br) + Ig(p, brInk) });

  /* ---- the near bank: mud, reeds, the footprints ---- */
  let bank = '', bankInk = '';
  bank += fill('M-60 618 C 200 608, 400 640, 600 632 C 900 622, 1200 640, 1660 612 L 1660 960 L -60 960 Z', '#9f8a6c');
  bank += fill('M-60 680 C 120 668, 300 690, 430 690 C 480 740, 470 860, 430 960 L -60 960 Z', '#86735a', 0.7);
  bank += fill('M1460 900 C 1480 820, 1520 740, 1600 660 L 1680 660 L 1680 960 L 1440 960 Z', '#b29a76', 0.8); // the path up to Ratta Road
  for (let k = 0; k < 9; k++) {
    const x = 120 + k * 30 + (k % 2) * 8, y = 770 + (k % 2 ? 0 : 16) - k * 6;
    bank += `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#5f4e3a" opacity="0.7"/>`;
    bankInk += `<path d="M${x - 5} ${y - 1} h2 M${x - 1} ${y - 2} h2 M${x + 3} ${y - 1} h2" stroke="#2a2018" stroke-width="1"/>`;
  }
  for (let k = 0; k < 6; k++) bank += `<path d="M${160 + k * 34} ${820 - k * 10} c -6 -4, -6 -14, 2 -16 c 6 -2, 10 6, 8 12 c -2 6, -6 6, -10 4 z" fill="#4d3f30" opacity="0.6"/>`;
  bankInk += tufts(91, -40, 240, 600, 720, 26, '#5d6a3c', 1.6) + tufts(92, 1380, 1640, 600, 700, 20, '#5d6a3c', 1.5);
  L.push({ depth: 0.45, body: Wg(p, bank) + Ig(p, bankInk) });

  /* ---- Jagat, under a white sheet on a charpai; his army boots ---- */
  let body = groundShadow(650, 800, 230, 18, 0.4), bodyInk = '';
  const cot = poly([[440, 700], [850, 680], [870, 760], [450, 790]]);
  body += wash(cot, '#7a6347', 0.95) + `<path d="${cot}" fill="url(#${p}-weave)" opacity="0.8"/>`;
  const sheet = 'M470 700 C 520 660, 640 650, 720 660 C 780 668, 820 664, 830 690 C 836 716, 824 740, 800 748 L 480 770 C 456 750, 456 720, 470 700 Z';
  body += wash(sheet, '#f1ebdd', 0.98);
  bodyInk += ink(cot + ' M446 700 L446 812 M452 790 L452 820 M850 680 L852 780 M868 760 L868 806', 2, '#4a3828') + ink(sheet, 1.2) + ink('M560 676 C 600 700, 640 704, 700 690 M520 720 C 600 726, 700 722, 780 712', 1, C.ink, 'opacity="0.6"');
  bodyInk += `<path d="M826 694 l26 -6 l6 18 l-26 8 z M826 720 l28 -4 l4 18 l-28 6 z" fill="#1d1712"/>`;
  L.push({ depth: 0.55, body: Wg(p, body) + Ig(p, bodyInk) });

  /* ---- the constables, Dr Nazir kneeling, the Inspector, Baba Fazlu with his bundles ---- */
  const people =
    person({ x: 300, y: 640, h: 196, head: 'police', dress: 'uniform', top: C.khaki, face: 1 }) +
    person({ x: 352, y: 646, h: 192, head: 'police', dress: 'uniform', top: '#9c8a62', face: 1, extra: '<path d="M16 -48 L26 2" stroke="#5a4330" stroke-width="2.4"/>' }) +
    person({ x: 924, y: 794, h: 236, pose: 'crouch', head: 'fez', dress: 'achkan', top: '#7c7f86', bottom: '#e8e1d0', beard: 'short', face: -1, feet: 'chappal' }) +
    person({ x: 1136, y: 792, h: 318, head: 'police', dress: 'uniform', top: C.khaki, face: -1, extra: '<path d="M14 -50 L26 2" stroke="#5a4330" stroke-width="2.6"/>' }) +
    person({ x: 1330, y: 800, h: 246, pose: 'stoop', head: 'safa', top: '#e6dfcd', bottom: '#d9d0bb', beard: 'white', face: -1, old: true });
  const bundles = wash('M1370 800 C 1360 770, 1420 760, 1440 790 C 1450 806, 1380 812, 1370 800 Z M1236 800 C 1230 784, 1280 776, 1296 796 C 1300 808, 1244 812, 1236 800 Z', '#d4cbb6', 0.95) +
    groundShadow(930, 796, 60, 8, 0.4) + groundShadow(1136, 796, 46, 7, 0.4) + groundShadow(1330, 804, 60, 8, 0.4) + groundShadow(326, 646, 60, 6, 0.35);
  L.push({ depth: 0.68, body: Wg(p, bundles) + Ig(p, people) });

  /* ---- light: grey, wet, darker at the edges ---- */
  L.push({
    depth: 0.3,
    style: 'mix-blend-mode: multiply',
    body: `<defs><radialGradient id="${p}-vig" cx="800" cy="520" r="980" gradientUnits="userSpaceOnUse"><stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#6d6e78" stop-opacity="0.8"/></radialGradient></defs>` +
      `<rect x="-60" y="-60" width="1720" height="1020" fill="#e4e2dc"/><rect x="-60" y="-60" width="1720" height="1020" fill="url(#${p}-vig)"/>`,
  });

  /* ---- drizzle ---- */
  fx.push({
    depth: 0.9,
    cls: 'fx-rain',
    body: `<defs><pattern id="${p}-rain" width="90" height="54" patternUnits="userSpaceOnUse"><path d="M12 0 l-3 14 M58 20 l-3 14 M36 38 l-3 14 M80 6 l-3 14" stroke="#4d5560" stroke-width="1" opacity="0.5"/></pattern></defs>` +
      `<rect x="-60" y="-120" width="1720" height="1140" fill="url(#${p}-rain)" opacity="0.55"/>`,
  });

  return sceneArt(p, [...L, ...fx]);
}
