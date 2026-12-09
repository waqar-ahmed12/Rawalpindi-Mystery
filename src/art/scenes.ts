/**
 * Scene illustrations, drawn as layered SVG (1600 x 900).
 * Groups with data-depth move a little with the mouse (parallax).
 * Animated parts (smoke, water, sparks, birds) carry the class "anim".
 */
import { C, defs, figure, inkLine, paperBase, paperGrain, rough, wash, wobble } from './kit';
import { rng } from '../core/dom';

const W = 1600;
const H = 900;

function svg(p: string, body: string, extraStyle = ''): string {
  return `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
${defs(p)}
<style>
  .anim-smoke{animation:smoke 14s ease-in-out infinite alternate;transform-origin:210px 120px}
  @keyframes smoke{to{transform:translate(28px,-10px) scale(1.06)}}
  .anim-flow{animation:flow 2.8s linear infinite}
  @keyframes flow{to{stroke-dashoffset:-120}}
  .anim-flow2{animation:flow 4.6s linear infinite}
  .anim-bird{animation:bird 26s linear infinite}
  @keyframes bird{from{transform:translate(-120px,0)}to{transform:translate(1800px,-60px)}}
  .anim-spark{animation:spark .9s steps(2) infinite}
  @keyframes spark{50%{opacity:0}}
  .anim-flicker{animation:flick 3.2s ease-in-out infinite}
  @keyframes flick{40%{opacity:.75}55%{opacity:1}70%{opacity:.85}}
  .anim-sway{animation:sway 7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
  @keyframes sway{to{transform:rotate(1.4deg)}}
  .anim-rain line{animation:rain .7s linear infinite}
  @keyframes rain{to{transform:translate(-30px,120px)}}
  ${extraStyle}
</style>
${body}
</svg>`;
}

/* ================================================================ TANCH === */
export function tanch(p = 'tn'): string {
  const r = rng(11);
  let s = paperBase(p);
  // sky: pre-dawn indigo-grey down to gold at the eastern horizon
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#58627a"/><stop offset="0.45" stop-color="#9c98a0"/>
      <stop offset="0.72" stop-color="#d9b896"/><stop offset="1" stop-color="#efcf96"/>
    </linearGradient>
    <radialGradient id="${p}-sun" cx="0.88" cy="0.64" r="0.5">
      <stop offset="0" stop-color="#ffd99a" stop-opacity="0.9"/><stop offset="0.5" stop-color="#f3c98a" stop-opacity="0.25"/><stop offset="1" stop-color="#f3c98a" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
  s += `<g data-depth="0.05">
    <rect x="-40" y="-40" width="1680" height="660" fill="url(#${p}-sky)" filter="url(#${p}-wash)" opacity="0.92"/>
    <rect x="-40" y="-40" width="1680" height="660" fill="url(#${p}-sun)"/>
    ${wash('M-40 160 C 200 120, 420 150, 640 130 C 800 116, 960 150, 1120 136 L 1120 176 C 900 190, 700 170, 480 186 C 300 196, 120 190, -40 200 Z', '#8f8aa0', p, 0.35)}
    ${wash('M600 250 C 780 226, 980 240, 1180 228 C 1300 222, 1460 236, 1640 230 L 1640 262 C 1400 272, 1200 262, 1000 270 C 860 276, 720 270, 600 280 Z', '#c39a93', p, 0.3)}
    <g class="anim-flicker"><circle cx="1352" cy="140" r="3.4" fill="#fff6dc"/><circle cx="1352" cy="140" r="12" fill="#fff6dc" opacity="0.18"/></g>
  </g>`;
  // far horizon: cantonment to the east (right), low ridge to the west
  s += `<g data-depth="0.15" opacity="0.5">
    <path d="M-40 560 C 120 548, 260 552, 420 546 C 600 540, 760 556, 900 552 L 900 600 L -40 600 Z" fill="#6d6f80" filter="url(#${p}-wash)"/>
    <path d="M940 560 L940 532 L990 532 L990 520 L1004 508 L1018 520 L1018 532 L1110 532 L1110 540 L1180 540 L1180 528 L1290 528 L1290 540 L1360 540 L1360 516 L1366 470 L1372 516 L1372 540 L1480 540 L1480 530 L1640 530 L1640 600 L940 600 Z" fill="#5d6276" filter="url(#${p}-ink)"/>
    <path d="M1010 508 L1010 496" stroke="#5d6276" stroke-width="2"/>
  </g>`;
  // kiln (west) with chimney and smoke
  s += `<g data-depth="0.3">
    ${wash('M40 600 C 60 540, 120 520, 230 516 C 330 514, 410 532, 440 600 Z', C.ochreWash, p, 0.9)}
    ${wash('M188 530 L204 104 L232 104 L254 530 Z', '#b9774d', p, 0.95)}
    <path d="M188 530 L204 104 L232 104 L254 530 Z" fill="url(#${p}-brick)" opacity="0.8"/>
    <path d="M232 104 L254 530 L240 530 L222 110 Z" fill="url(#${p}-hatch)"/>
    ${inkLine('M188 530 L204 104 L232 104 L254 530', p, 1.6)}
    ${inkLine('M200 104 L236 104 M201 116 L235 116', p, 1.2)}
    ${[90, 170, 250, 330].map((x) => `<path d="M${x} 600 L${x} 566 Q${x + 18} 544 ${x + 36} 566 L${x + 36} 600 Z" fill="${C.inkDeep}" opacity="0.82"/><path d="M${x + 8} 600 L${x + 8} 576 Q${x + 18} 562 ${x + 28} 576 L${x + 28} 600 Z" fill="#e7894d" opacity="0.55" class="anim-flicker"/>`).join('')}
    ${inkLine('M40 600 C 60 540, 120 520, 230 516 C 330 514, 410 532, 440 600', p, 1.4)}
    <g class="anim-smoke" opacity="0.62">
      ${wash('M210 100 C 190 70, 230 50, 250 30 C 270 10, 330 20, 360 -6 C 400 -30, 470 -10, 520 -30 L 540 -10 C 480 10, 420 0, 380 26 C 340 50, 280 46, 260 70 C 246 86, 236 96, 228 104 Z', '#7a7584', p, 0.7)}
    </g>
  </g>`;
  // Tanch houses: flat roofs, parapets, red-washed walls
  const houses = [
    { x: 430, w: 200, h: 150, c: '#c07a62' },
    { x: 610, w: 170, h: 120, c: '#cf9a7c' },
    { x: 760, w: 210, h: 160, c: '#b86a52' },
    { x: 560, w: 140, h: 96, c: '#d8a988', front: true },
  ];
  s += `<g data-depth="0.45">`;
  for (const [i, hs] of houses.entries()) {
    const y = hs.front ? 640 : 600;
    s += wash(rough(hs.x, y - hs.h, hs.w, hs.h, 20 + i, 2), hs.c, p, 0.92);
    s += `<path d="${rough(hs.x, y - hs.h, hs.w, hs.h, 20 + i, 2)}" fill="url(#${p}-hatch2)" opacity="0.5"/>`;
    s += inkLine(rough(hs.x, y - hs.h, hs.w, hs.h, 20 + i, 2), p, 1.5);
    // parapet and spouts
    s += inkLine(`M${hs.x - 4} ${y - hs.h - 10} L${hs.x + hs.w + 4} ${y - hs.h - 10} L${hs.x + hs.w + 4} ${y - hs.h} L${hs.x - 4} ${y - hs.h} Z`, p, 1.2);
    s += `<path d="M${hs.x + hs.w * 0.3} ${y - hs.h + 2} l-10 4" stroke="${C.ink}" stroke-width="2.4"/>`;
    // door
    const dx = hs.x + hs.w * 0.45;
    s += `<path d="${rough(dx, y - 70, 36, 70, 40 + i)}" fill="${C.inkDeep}" opacity="0.88"/>`;
    if (i === 2) s += `<path d="${rough(dx + 4, y - 64, 28, 64, 50)}" fill="#f0a45c" opacity="0.65" class="anim-flicker"/>`;
    // small window
    s += `<path d="${rough(hs.x + hs.w * 0.15, y - hs.h * 0.7, 22, 20, 60 + i)}" fill="${C.inkDeep}" opacity="0.75"/>`;
    // dung cakes drying on the wall
    if (i === 0) for (let k = 0; k < 7; k++) s += `<circle cx="${hs.x + 120 + (k % 4) * 18}" cy="${y - 104 + Math.floor(k / 4) * 18}" r="7" fill="#7b6249" opacity="0.8"/>`;
  }
  // ladder and roof charpai
  s += inkLine('M972 600 L 948 440 M992 600 L 968 440 M970 588 L 990 588 M967 566 L 987 566 M964 544 L 984 544 M961 522 L 981 522 M958 500 L 978 500 M955 478 L 975 478 M952 456 L 972 456', p, 1.3);
  s += inkLine('M640 470 L700 478 L700 486 M640 470 L640 480 M650 472 L 696 478', p, 1.1);
  s += `</g>`;
  // tahli (sheesham) tree over the well
  s += `<g data-depth="0.55">
    ${wash('M1330 640 C 1322 560, 1336 470, 1318 400 C 1306 360, 1290 330, 1300 300 L 1318 300 C 1316 330, 1336 380, 1346 420 C 1356 470, 1352 560, 1362 640 Z', '#6b5442', p, 0.95)}
    ${inkLine('M1330 640 C 1322 560, 1336 470, 1318 400 C 1306 360, 1290 330, 1300 300 M1362 640 C 1352 560, 1356 470, 1346 420 C 1336 380, 1316 330, 1318 300 M1322 420 C 1280 380, 1230 360, 1190 350 M1340 380 C 1380 330, 1430 320, 1480 300', p, 1.5)}
    <g class="anim-sway">
      ${wash('M1080 360 C 1060 300, 1120 240, 1200 250 C 1240 200, 1340 190, 1390 230 C 1460 210, 1540 250, 1540 310 C 1590 340, 1570 410, 1500 410 C 1470 440, 1390 430, 1360 410 C 1320 440, 1230 430, 1200 400 C 1140 420, 1080 400, 1080 360 Z', '#7d8c5c', p, 0.85)}
      ${wash('M1150 330 C 1170 290, 1230 280, 1260 300 C 1300 270, 1370 270, 1400 300 C 1440 290, 1490 310, 1480 350 C 1440 370, 1380 360, 1350 350 C 1300 370, 1220 360, 1190 350 Z', '#5f6e45', p, 0.55)}
      ${Array.from({ length: 60 }, () => { const x = 1090 + r() * 450; const y = 250 + r() * 150; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q5 -4 10 0 q-5 4 -10 0" fill="#4e5d39" opacity="0.6"/>`; }).join('')}
    </g>
    <g class="anim-flicker" opacity="0.8"><path d="M1240 262 q6 -6 12 0 M1262 268 q5 -5 10 0" stroke="${C.inkDeep}" stroke-width="2" fill="none"/></g>
  </g>`;
  // ground
  s += `<g data-depth="0.6">
    ${wash('M-40 600 C 300 590, 700 602, 1000 596 C 1250 592, 1450 600, 1640 596 L 1640 940 L -40 940 Z', '#cfb489', p, 0.95)}
    ${wash('M1330 620 C 1420 640, 1520 700, 1640 760 L 1640 900 L 1340 900 C 1380 820, 1370 700, 1330 620 Z', '#e2cfa6', p, 0.8)}
    ${inkLine('M1330 620 C 1380 700, 1384 800, 1340 900 M1420 640 C 1520 700, 1580 740, 1640 760', p, 1.1, C.ink, 'opacity="0.6"')}
    ${Array.from({ length: 26 }, () => { const x = r() * 1600; const y = 620 + r() * 260; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-4 -10 M${(x + 4).toFixed(0)} ${y.toFixed(0)} l2 -12 M${(x + 8).toFixed(0)} ${y.toFixed(0)} l6 -9" stroke="${C.green}" stroke-width="1.3" opacity="0.6"/>`; }).join('')}
  </g>`;
  // the well: brick parapet, pulley frame, rope, pitcher
  s += `<g data-depth="0.75">
    ${wash('M1086 640 L1086 720 C 1086 750, 1310 750, 1310 720 L1310 640 Z', '#b9774d', p, 0.95)}
    <path d="M1086 640 L1086 720 C 1086 750, 1310 750, 1310 720 L1310 640 Z" fill="url(#${p}-brick)" opacity="0.9"/>
    <ellipse cx="1198" cy="640" rx="112" ry="24" fill="#a3653f" opacity="0.95" filter="url(#${p}-wash)"/>
    <ellipse cx="1198" cy="642" rx="88" ry="15" fill="#2b2119"/>
    ${inkLine('M1086 640 L1086 720 C 1086 750, 1310 750, 1310 720 L1310 640', p, 1.6)}
    <ellipse cx="1198" cy="640" rx="112" ry="24" fill="none" stroke="${C.ink}" stroke-width="1.5" filter="url(#${p}-ink)"/>
    ${inkLine('M1110 640 L1118 500 M1288 640 L1280 500 M1108 506 L1292 506', p, 3, '#5a4330')}
    <circle cx="1198" cy="520" r="17" fill="none" stroke="#5a4330" stroke-width="3" filter="url(#${p}-ink)"/>
    <path d="M1198 503 L1198 537 M1181 520 L1215 520" stroke="#5a4330" stroke-width="1.5"/>
    ${inkLine('M1214 522 L1216 640', p, 1.3, '#7a6348')}
    ${wash('M1252 612 C 1240 612, 1236 630, 1244 640 L 1276 640 C 1284 630, 1280 612, 1268 612 C 1270 604, 1250 604, 1252 612 Z', '#b0603e', p, 0.95)}
    ${inkLine('M1252 612 C 1240 612, 1236 630, 1244 640 L 1276 640 C 1284 630, 1280 612, 1268 612', p, 1.2)}
    ${wash('M1310 700 L1420 704 L1416 732 L1312 730 Z', '#9a9384', p, 0.9)}
  </g>`;
  // Masi Harnam by the well, in a white dupatta
  s += `<g data-depth="0.8">${figure(p, { x: 980, y: 722, h: 250, pose: 'stoop', head: 'dupatta', top: '#eee6d4', bottom: '#dcd3c0', face: 1 })}</g>`;
  // Jagat's charpai and kite
  s += `<g data-depth="0.9">
    ${wash('M400 700 L700 680 L720 760 L410 786 Z', '#a88a5e', p, 0.95)}
    <path d="M400 700 L700 680 L720 760 L410 786 Z" fill="url(#${p}-hatch)" opacity="0.9"/>
    <path d="M400 700 L700 680 L720 760 L410 786 Z" fill="url(#${p}-hatch2)" opacity="0.9"/>
    ${inkLine('M400 700 L700 680 L720 760 L410 786 Z M404 700 L404 818 M410 786 L412 834 M700 680 L700 790 M720 760 L720 818', p, 2.2, '#5a4330')}
    ${wash('M520 690 L590 650 L640 700 L570 740 Z', '#5f8a4e', p, 0.95)}
    ${inkLine('M520 690 L590 650 L640 700 L570 740 Z M520 690 L640 700 M590 650 L570 740', p, 1.2)}
    <path d="M600 666 L618 672 L612 688 Z" fill="${C.paper}" opacity="0.9"/>
    ${inkLine('M570 740 C 560 760, 600 770, 590 790 C 580 806, 610 812, 604 830', p, 1, C.red)}
    <ellipse cx="460" cy="742" rx="22" ry="13" fill="#c9a46d" stroke="${C.ink}" stroke-width="1.2"/>
    ${inkLine('M482 742 C 520 730, 540 720, 572 738', p, 0.8, '#7a6348')}
  </g>`;
  // foreground framing grass and a dark branch
  s += `<g data-depth="1.1">
    ${wash('M-40 860 C 100 830, 200 850, 300 840 C 340 870, 360 900, 340 940 L -40 940 Z', '#5f6e45', p, 0.6)}
    ${wash('M1640 -40 L1640 140 C 1580 120, 1520 100, 1470 60 C 1430 30, 1400 0, 1380 -40 Z', '#3d3a33', p, 0.55)}
  </g>`;
  s += `<g class="anim-bird" opacity="0.7"><path d="M0 210 q8 -7 16 0 q8 -7 16 0" stroke="${C.inkDeep}" stroke-width="2" fill="none"/></g>`;
  s += paperGrain(p);
  return svg(p, s);
}

/* ================================================================= LANE === */
interface Slice { x0: number; x1: number; color: string; storeys: number; jharoka?: boolean; shop?: boolean }

/** A building face on the left/right side of a lane in one-point perspective. */
function sideFace(p: string, side: 'L' | 'R', sl: Slice, seed: number): string {
  // perspective: the lane wall runs from the near edge (x=0 or 1600) to the far plane at x = 640 / 960
  const vpx = 800, vpy = 430;
  const near = side === 'L' ? 0 : 1600;
  const far = side === 'L' ? 640 : 960;
  const t0 = (sl.x0 - near) / (far - near); // 0 near .. 1 far
  const t1 = (sl.x1 - near) / (far - near);
  const topNear = 40, botNear = 880;
  const yTop = (t: number) => topNear + (vpy - 210 - topNear) * t * 1.0 + (side === 'L' ? 0 : 0);
  const yBot = (t: number) => botNear + (vpy + 120 - botNear) * t;
  const xs = [sl.x0, sl.x1];
  const ts = [t0, t1];
  const quad = `M${xs[0]} ${yTop(ts[0])} L${xs[1]} ${yTop(ts[1])} L${xs[1]} ${yBot(ts[1])} L${xs[0]} ${yBot(ts[0])} Z`;
  let s = wash(quad, sl.color, p, 0.95);
  s += `<path d="${quad}" fill="url(#${p}-${side === 'L' ? 'hatch2' : 'hatch'})" opacity="${side === 'L' ? 0.35 : 0.6}"/>`;
  s += inkLine(quad, p, 1.3);
  // storey lines
  for (let k = 1; k < sl.storeys; k++) {
    const f = k / sl.storeys;
    const ya = yTop(ts[0]) + (yBot(ts[0]) - yTop(ts[0])) * f;
    const yb = yTop(ts[1]) + (yBot(ts[1]) - yTop(ts[1])) * f;
    s += inkLine(`M${xs[0]} ${ya} L${xs[1]} ${yb}`, p, 1);
    // windows / jharokas per storey
    const mid = 0.5;
    const wx = xs[0] + (xs[1] - xs[0]) * mid;
    const wt = ts[0] + (ts[1] - ts[0]) * mid;
    const yy = yTop(wt) + (yBot(wt) - yTop(wt)) * (f - 0.5 / sl.storeys);
    const sc = 1 - wt * 0.7;
    const ww = Math.abs(xs[1] - xs[0]) * 0.45;
    if (sl.jharoka && k === 1) {
      const d = side === 'L' ? 1 : -1;
      const jx = wx - (ww / 2) * d;
      s += wash(`M${jx} ${yy - 40 * sc} L${jx + ww * d} ${yy - 46 * sc} L${jx + ww * d + 14 * sc * d} ${yy + 30 * sc} L${jx + 14 * sc * d} ${yy + 36 * sc} Z`, '#7b5436', p, 0.95);
      s += inkLine(`M${jx} ${yy - 40 * sc} L${jx + ww * d} ${yy - 46 * sc} L${jx + ww * d + 14 * sc * d} ${yy + 30 * sc} L${jx + 14 * sc * d} ${yy + 36 * sc} Z`, p, 1.2);
      // lattice
      for (let q = 1; q < 5; q++) {
        const qx = jx + (ww * d * q) / 5;
        s += `<path d="M${qx} ${yy - 40 * sc - q} L${qx + 14 * sc * d} ${yy + 34 * sc - q}" stroke="${C.ink}" stroke-width="0.8" opacity="0.7"/>`;
      }
      s += `<path d="M${jx + 4 * d} ${yy + 38 * sc} l${-8 * d} ${14 * sc} M${jx + ww * d} ${yy + 32 * sc} l${-8 * d} ${14 * sc}" stroke="${C.ink}" stroke-width="2"/>`;
    } else {
      s += `<path d="${rough(wx - ww / 4, yy - 26 * sc, ww / 2, 46 * sc, seed + k)}" fill="${C.inkDeep}" opacity="0.8"/>`;
    }
  }
  if (sl.shop) {
    const ya = yTop(ts[0]) + (yBot(ts[0]) - yTop(ts[0])) * ((sl.storeys - 1) / sl.storeys);
    const yb = yTop(ts[1]) + (yBot(ts[1]) - yTop(ts[1])) * ((sl.storeys - 1) / sl.storeys);
    s += `<path d="M${xs[0]} ${ya + 10} L${xs[1]} ${yb + 6} L${xs[1]} ${yBot(ts[1]) - 6} L${xs[0]} ${yBot(ts[0]) - 10} Z" fill="${C.inkDeep}" opacity="0.62"/>`;
    // awning
    s += wash(`M${xs[0]} ${ya + 4} L${xs[1]} ${yb + 2} L${xs[1] + (side === 'L' ? -6 : 6)} ${yb + 26} L${xs[0] + (side === 'L' ? 30 : -30)} ${ya + 40} Z`, '#c9a46d', p, 0.9);
  }
  return s;
}

export function lane(p = 'ln', era: '1933' | '1948' = '1933'): string {
  const r = rng(era === '1933' ? 5 : 6);
  let s = paperBase(p);
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${era === '1933' ? '#e9d2a6' : '#dfe0cf'}"/><stop offset="1" stop-color="#f6e7c4"/></linearGradient>
    <radialGradient id="${p}-glow" cx="0.5" cy="0.48" r="0.42"><stop offset="0" stop-color="#fff3d2" stop-opacity="0.95"/><stop offset="1" stop-color="#fff3d2" stop-opacity="0"/></radialGradient>
  </defs>`;
  // sky strip and far end of the lane (glowing with morning)
  s += `<g data-depth="0.05">
    <rect x="-40" y="-40" width="1680" height="980" fill="url(#${p}-sky)" filter="url(#${p}-wash)"/>
    <rect x="-40" y="-40" width="1680" height="980" fill="url(#${p}-glow)"/>
  </g>`;
  // far buildings near the vanishing point
  s += `<g data-depth="0.15" opacity="0.65">`;
  for (let i = 0; i < 4; i++) {
    const x = 640 + i * 80;
    const hgt = 120 + r() * 70;
    s += wash(rough(x, 520 - hgt, 80, hgt, 80 + i, 1.5), i % 2 ? '#c9a17c' : '#d6b896', p, 0.85);
    s += inkLine(rough(x, 520 - hgt, 80, hgt, 80 + i, 1.5), p, 1, C.ink, 'opacity="0.7"');
    s += `<path d="${rough(x + 26, 520 - hgt * 0.7, 26, 30, 90 + i)}" fill="${C.ink}" opacity="0.45"/>`;
  }
  s += `<path d="M640 520 L960 520 L1000 560 L600 560 Z" fill="#d7c39e" opacity="0.8"/></g>`;
  // ground: brick-paved lane receding
  s += `<g data-depth="0.3">
    ${wash('M0 880 L640 550 L960 550 L1600 880 L1600 940 L0 940 Z', '#cdb58c', p, 0.95)}
    ${Array.from({ length: 16 }, (_, k) => { const t = k / 16; const y = 550 + (880 - 550) * t * t; return `<path d="M${640 - 640 * t * t} ${y} L${960 + 640 * t * t} ${y}" stroke="${C.ink}" stroke-width="0.7" opacity="${0.15 + 0.2 * t}"/>`; }).join('')}
    ${[-3, -2, -1, 0, 1, 2, 3].map((k) => `<path d="M${800 + k * 40} 550 L${800 + k * 280} 900" stroke="${C.ink}" stroke-width="0.7" opacity="0.15"/>`).join('')}
    ${inkLine('M520 900 C 620 760, 700 640, 760 560', p, 1, '#8a6d4c', 'opacity="0.5"')}
  </g>`;
  // side buildings
  const left: Slice[] = [
    { x0: 440, x1: 640, color: '#d2a483', storeys: 3, jharoka: true },
    { x0: 280, x1: 440, color: '#c58e6b', storeys: 3, shop: true },
  ];
  const right: Slice[] = [
    { x0: 960, x1: 1130, color: '#9fb0b0', storeys: 3, jharoka: true },
    { x0: 1130, x1: 1330, color: '#d9b48c', storeys: 3, shop: true },
    { x0: 1330, x1: 1600, color: '#bd8463', storeys: 3, jharoka: true },
  ];
  s += `<g data-depth="0.4">${left.map((sl, i) => sideFace(p, 'L', sl, 100 + i)).join('')}${right.map((sl, i) => sideFace(p, 'R', sl, 200 + i)).join('')}</g>`;
  // telegraph wires and hanging kites, pigeons
  s += `<g data-depth="0.5">
    ${inkLine('M-20 120 C 400 210, 1200 200, 1620 110', p, 1.2, C.inkDeep)}
    ${inkLine('M-20 160 C 420 246, 1180 236, 1620 150', p, 1, C.inkDeep, 'opacity="0.8"')}
    <g class="anim-sway">${wash('M1040 196 L1068 172 L1092 198 L1064 222 Z', '#b3473a', p, 0.95)}${inkLine('M1040 196 L1068 172 L1092 198 L1064 222 Z M1064 222 C 1060 250, 1076 266, 1068 296', p, 1)}</g>
    ${[300, 326, 352, 1250, 1276].map((x, i) => `<path d="M${x} ${i < 3 ? 176 + i * 6 : 196 - (i - 3) * 6} q6 -12 14 -4 q6 -2 8 4 z" fill="#6c6a6a" stroke="${C.inkDeep}" stroke-width="0.8"/>`).join('')}
  </g>`;
  // post office (near left)
  s += `<g data-depth="0.7">
    ${wash('M-20 170 L 470 230 L 470 760 L -20 800 Z', '#e2d3b3', p, 0.97)}
    <path d="M-20 170 L 470 230 L 470 760 L -20 800 Z" fill="url(#${p}-hatch2)" opacity="0.25"/>
    ${inkLine('M-20 170 L 470 230 L 470 760 L -20 800', p, 1.6)}
    ${wash('M120 650 L120 380 C 120 300, 400 300, 400 384 L 400 640 Z', '#3a2c20', p, 0.95)}
    ${inkLine('M108 656 L108 376 C 108 284, 412 284, 412 380 L 412 646', p, 2.2)}
    ${inkLine('M120 650 L120 380 C 120 300, 400 300, 400 384 L 400 640', p, 1.2)}
    ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${130 + k * 40} 330 L ${136 + k * 39} 300" stroke="${C.ink}" stroke-width="1.2" opacity="0.6"/>`).join('')}
    <path d="M20 214 L 440 262 L 440 296 L 20 252 Z" fill="#2c3a57" opacity="0.9" filter="url(#${p}-ink)"/>
    <text x="70" y="262" transform="rotate(6.5 230 270)" font-family="IM Fell English, serif" font-size="30" fill="${C.paper}" letter-spacing="3">POST OFFICE</text>
    <text x="330" y="268" transform="rotate(6.5 360 270)" font-family="Noto Nastaliq Urdu, serif" font-size="20" fill="${C.paper}" direction="rtl">ڈاک خانہ</text>
  </g>`;
  // pillar box
  s += `<g data-depth="0.8">
    ${wash('M462 500 C 462 470, 540 470, 540 500 L 540 716 L 462 716 Z', '#b13a2c', p, 0.97)}
    <ellipse cx="501" cy="494" rx="46" ry="15" fill="#8e2a20" filter="url(#${p}-ink)"/>
    <path d="M478 540 L 524 540 L 524 548 L 478 548 Z" fill="${C.inkDeep}"/>
    ${inkLine('M462 500 C 462 470, 540 470, 540 500 L 540 716 L 462 716 Z M456 716 L 546 716', p, 1.4)}
    <text x="489" y="600" font-family="IM Fell English, serif" font-size="16" fill="#f1d9b0">G R</text>
  </g>`;
  // knife-sharpener with wheel and sparks
  s += `<g data-depth="0.6">
    ${figure(p, { x: 1060, y: 630, h: 190, pose: 'stand', head: 'safa', top: '#d8cfb9', bottom: '#cfc4ad', face: -1 })}
    <circle cx="1120" cy="580" r="34" fill="none" stroke="${C.inkDeep}" stroke-width="3" filter="url(#${p}-ink)"/>
    <path d="M1120 546 L1120 614 M1086 580 L1154 580 M1096 556 L1144 604 M1144 556 L1096 604" stroke="${C.inkDeep}" stroke-width="1"/>
    <path d="M1090 630 L1120 580 L1150 630" stroke="${C.inkDeep}" stroke-width="3" fill="none"/>
    <g class="anim-spark">${[0, 1, 2, 3].map((k) => `<path d="M${1088 - k * 4} ${552 - k * 3} l${-10 - k * 3} ${-6 + k}" stroke="#f0a04b" stroke-width="2"/>`).join('')}</g>
  </g>`;
  // jalebi stall (1933: Ram Lal) / sweet house (1948: Jalandhar Sweet House)
  s += `<g data-depth="0.75">
    ${wash('M1200 560 L 1560 520 L 1560 740 L 1200 760 Z', '#8a6440', p, 0.95)}
    ${inkLine('M1200 560 L 1560 520 L 1560 740 L 1200 760 Z', p, 1.5)}
    ${wash('M1230 560 C 1260 530, 1330 530, 1360 556 L 1350 590 L 1240 590 Z', '#2b2119', p, 0.95)}
    ${wash('M1250 590 L 1340 590 L 1330 640 L 1260 640 Z', '#9c5a3a', p, 0.95)}
    <g class="anim-smoke" style="transform-origin:1290px 540px" opacity="0.5">${wash('M1290 540 C 1270 500, 1310 470, 1300 430 C 1294 400, 1320 380, 1330 350 L 1346 356 C 1330 390, 1320 410, 1326 440 C 1334 480, 1310 510, 1306 540 Z', '#8d8a8c', p, 0.6)}</g>
    ${Array.from({ length: 9 }, (_, k) => `<path d="M${1400 + (k % 3) * 34} ${560 - Math.floor(k / 3) * 14} m-10 0 a10 6 0 1 0 20 0 a7 4 0 1 0 -14 0 a4 2.5 0 1 0 8 0" stroke="#d9822b" stroke-width="3" fill="none"/>`).join('')}
    ${era === '1933'
      ? `<text x="1230" y="512" font-family="Noto Sans Gurmukhi, sans-serif" font-size="22" fill="${C.inkDeep}" transform="rotate(-4 1300 500)">ਰਾਮ ਲਾਲ ਹਲਵਾਈ</text>`
      : `<text x="1520" y="512" font-family="Noto Nastaliq Urdu, serif" font-size="20" fill="${C.inkDeep}" direction="rtl" transform="rotate(-4 1400 500)">جالندھر سویٹ ہاؤس</text>`}
    ${figure(p, { x: 1460, y: 760, h: 230, pose: 'stand', head: era === '1933' ? 'cap' : 'safa', top: '#e8dcc0', bottom: '#d8ccb0', face: -1 })}
  </g>`;
  // Karam's sign on the wall above the mat (three scripts; in 1948 the Gurmukhi is whitewashed)
  s += `<g data-depth="0.8">
    ${wash('M566 306 L 1024 318 L 1020 414 L 570 404 Z', '#efe6cf', p, 0.98)}
    ${inkLine('M566 306 L 1024 318 L 1020 414 L 570 404 Z', p, 1.6)}
    <text x="590" y="340" font-family="IM Fell English, serif" font-size="25" fill="${C.inkDeep}" letter-spacing="1.5" transform="rotate(1.3 800 340)">MUNSHI KARAM ILAHI</text>
    <text x="1002" y="372" font-family="Noto Nastaliq Urdu, serif" font-size="18" fill="${C.red}" direction="rtl" transform="rotate(1.3 800 372)">منشی کرم الٰہی · خط لکھے اور پڑھے جاتے ہیں</text>
    <text x="590" y="398" font-family="Noto Sans Gurmukhi, sans-serif" font-size="17" fill="${C.indigo}" transform="rotate(1.3 800 398)" opacity="${era === '1933' ? 1 : 0.14}">ਮੁਨਸ਼ੀ ਕਰਮ ਇਲਾਹੀ · ਚਿੱਠੀਆਂ ਲਿਖੀਆਂ ਤੇ ਪੜ੍ਹੀਆਂ ਜਾਂਦੀਆਂ</text>
    ${era === '1948' ? wash('M584 380 L 1010 388 L 1008 408 L 586 400 Z', '#f6f1e4', p, 0.78) : ''}
  </g>`;
  // the mat: dhurrie, writing desk, inkpot, register, lota
  s += `<g data-depth="0.95">
    ${wash('M560 690 L 1010 668 L 1080 800 L 520 830 Z', '#b0503e', p, 0.95)}
    ${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${560 - k * 7} ${704 + k * 22} L${1018 + k * 12} ${684 + k * 22}" stroke="${k % 2 ? '#2c3a57' : '#e7d6b0'}" stroke-width="6" opacity="0.75"/>`).join('')}
    ${inkLine('M560 690 L 1010 668 L 1080 800 L 520 830 Z', p, 1.3)}
    ${wash('M690 612 L 900 600 L 930 680 L 700 694 Z', '#6a4a30', p, 0.97)}
    ${wash('M690 612 L 900 600 L 904 590 L 694 600 Z', '#8a6440', p, 0.97)}
    ${inkLine('M690 612 L 900 600 L 930 680 L 700 694 Z M694 600 L 904 590 L 900 600', p, 1.4)}
    ${wash('M730 630 L 830 624 L 846 664 L 740 670 Z', '#3f5a44', p, 0.98)}
    ${inkLine('M730 630 L 830 624 L 846 664 L 740 670 Z M736 650 L 838 644', p, 1.1)}
    <ellipse cx="872" cy="640" rx="12" ry="6" fill="${C.inkDeep}"/><path d="M866 640 L 880 604" stroke="#c9a46d" stroke-width="2.4"/>
    ${wash('M960 720 C 940 720, 936 760, 952 770 L 990 770 C 1006 760, 1002 720, 982 720 C 986 708, 956 708, 960 720 Z', '#c09a4a', p, 0.98)}
    ${inkLine('M960 720 C 940 720, 936 760, 952 770 L 990 770 C 1006 760, 1002 720, 982 720', p, 1.2)}
    ${era === '1948'
      ? figure(p, { x: 640, y: 760, h: 230, pose: 'sit', head: 'pagri', top: '#d9d2c2', bottom: '#cfc7b5', face: 1 }) + figure(p, { x: 1120, y: 790, h: 250, pose: 'stand', head: 'dupatta', top: '#c9705a', bottom: '#e0d4bb', face: -1 })
      : ''}
  </g>`;
  if (era === '1948') {
    // refugees' trunks and bedding rolls along the right wall, and a string of flags
    s += `<g data-depth="0.85">
      ${wash('M1150 760 L 1260 752 L 1262 810 L 1152 818 Z', '#5d6a72', p, 0.95)}${inkLine('M1150 760 L 1260 752 L 1262 810 L 1152 818 Z M1150 776 L 1260 768', p, 1.2)}
      ${wash('M1270 770 C 1270 744, 1360 742, 1362 768 C 1362 794, 1272 796, 1270 770 Z', '#a7865c', p, 0.95)}${inkLine('M1270 770 C 1270 744, 1360 742, 1362 768 C 1362 794, 1272 796, 1270 770 Z M1300 748 L 1298 792 M1332 746 L 1330 790', p, 1.1)}
    </g>
    <g data-depth="0.5">${inkLine('M200 90 C 600 160, 1000 160, 1400 90', p, 1, C.inkDeep)}
      ${Array.from({ length: 11 }, (_, k) => { const t = k / 10; const x = 200 + 1200 * t; const y = 90 + 70 * Math.sin(Math.PI * t) - 4; return `<path d="M${x} ${y} l14 1 l-2 22 l-14 -4 z" fill="${k % 2 ? '#1f5e3a' : '#f1ead8'}" stroke="${C.inkDeep}" stroke-width="0.6"/>`; }).join('')}
    </g>`;
  }
  s += paperGrain(p);
  return svg(p, s);
}

/* =============================================================== BRIDGE === */
export function bridge(p = 'br'): string {
  const r = rng(21);
  let s = paperBase(p, W, H, '#e8dfca');
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8288"/><stop offset="0.7" stop-color="#b7b6ad"/><stop offset="1" stop-color="#d7d0bd"/></linearGradient>
    <linearGradient id="${p}-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f8a76"/><stop offset="1" stop-color="#6f7064"/></linearGradient>
  </defs>`;
  // monsoon sky
  s += `<g data-depth="0.05">
    <rect x="-40" y="-40" width="1680" height="520" fill="url(#${p}-sky)" filter="url(#${p}-wash)"/>
    ${wash('M-40 60 C 160 20, 360 70, 520 40 C 700 10, 860 60, 1040 30 C 1220 0, 1420 50, 1640 20 L 1640 150 C 1400 170, 1200 130, 1000 160 C 820 186, 600 140, 400 170 C 220 196, 80 160, -40 180 Z', '#5f6470', p, 0.55)}
    ${wash('M300 190 C 420 170, 560 200, 700 182 C 840 166, 980 196, 1120 180 L 1120 214 C 960 226, 820 210, 680 224 C 540 236, 420 222, 300 230 Z', '#6f7380', p, 0.35)}
  </g>`;
  // far bank: Ratta houses, a gurdwara dome, bamboo; Ganj Mandi wall to the right with the chowkidar
  s += `<g data-depth="0.18">
    ${wash('M-40 360 C 200 344, 500 352, 800 340 C 1100 330, 1400 330, 1640 320 L 1640 410 L -40 420 Z', '#9a9a7c', p, 0.9)}
    ${[60, 180, 300, 420, 560].map((x, i) => wash(rough(x, 300 - (i % 2) * 18, 100 + (i % 3) * 20, 60 + (i % 2) * 18, 300 + i, 1.5), i % 2 ? '#bf8466' : '#cfa184', p, 0.85) + inkLine(rough(x, 300 - (i % 2) * 18, 100 + (i % 3) * 20, 60 + (i % 2) * 18, 300 + i, 1.5), p, 1, C.ink, 'opacity="0.7"')).join('')}
    ${wash('M690 300 L690 262 C 690 236, 740 236, 740 262 L 740 300 Z', '#efe8d6', p, 0.95)}${inkLine('M690 300 L690 262 C 690 236, 740 236, 740 262 L 740 300 M715 236 L715 222', p, 1.1)}
    ${Array.from({ length: 14 }, (_, k) => { const x = 820 + k * 22 + r() * 10; return inkLine(`M${x} 352 C ${x - 4} 300, ${x + 6} 250, ${x + 14} 210`, p, 1.3, C.green); }).join('')}
    ${wash('M800 330 C 820 250, 900 200, 1000 220 C 1060 230, 1100 270, 1120 330 Z', '#7d8c5c', p, 0.6)}
    ${wash('M1180 360 L1180 300 L1560 286 L1560 350 Z', '#a8714f', p, 0.92)}
    <path d="M1180 360 L1180 300 L1560 286 L1560 350 Z" fill="url(#${p}-brick)" opacity="0.9"/>
    ${inkLine('M1180 360 L1180 300 L1560 286 L1560 350', p, 1.3)}
    ${wash('M1220 300 L1300 252 L1380 296 Z M1400 292 L1470 250 L1540 288 Z', '#8c6b50', p, 0.9)}
    ${figure(p, { x: 1330, y: 300, h: 70, pose: 'sit', head: 'turban', top: '#6a5a46', bottom: '#6a5a46', face: -1 })}
    <path d="M1342 300 L1352 240" stroke="${C.inkDeep}" stroke-width="2"/>
  </g>`;
  // the Lei in spate
  s += `<g data-depth="0.35">
    ${wash('M-40 400 C 300 392, 700 398, 1000 388 C 1250 382, 1450 380, 1640 376 L 1640 640 C 1300 628, 900 640, 500 630 C 260 624, 100 630, -40 640 Z', '#8d8873', p, 0.97)}
    <path d="M-40 400 C 300 392, 700 398, 1000 388 C 1250 382, 1450 380, 1640 376 L 1640 640 C 1300 628, 900 640, 500 630 C 260 624, 100 630, -40 640 Z" fill="url(#${p}-water)" opacity="0.55"/>
    ${Array.from({ length: 22 }, (_, k) => { const y = 410 + k * 10 + r() * 6; const x = r() * 1500 - 100; const len = 80 + r() * 160; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${len / 2} ${-4 + r() * 8} ${len} 0" stroke="#e9e4d4" stroke-width="${(1 + r() * 1.4).toFixed(1)}" fill="none" opacity="${(0.35 + r() * 0.35).toFixed(2)}" stroke-dasharray="${(20 + r() * 40).toFixed(0)} ${(40 + r() * 60).toFixed(0)}" class="${k % 2 ? 'anim-flow' : 'anim-flow2'}"/>`; }).join('')}
  </g>`;
  // the plank bridge: deck, railings with bolts, piles in the water
  const deck = (t: number) => [80 + 1460 * t, 520 - 230 * t] as [number, number];
  let bridgeSvg = '';
  // piles
  for (let k = 0; k <= 6; k++) {
    const [x, y] = deck(0.06 + k * 0.155);
    bridgeSvg += wash(`M${x - 10} ${y + 6} L${x + 10} ${y + 6} L${x + 12} ${y + 150 - k * 12} L${x - 12} ${y + 150 - k * 12} Z`, '#5e4a37', p, 0.95);
    bridgeSvg += inkLine(`M${x - 10} ${y + 6} L${x - 12} ${y + 150 - k * 12} M${x + 10} ${y + 6} L${x + 12} ${y + 150 - k * 12}`, p, 1.2);
    bridgeSvg += `<path d="M${x - 26} ${y + 128 - k * 12} q26 -10 52 0" stroke="#f1ecdd" stroke-width="2.4" fill="none" opacity="0.7" class="anim-flicker"/>`;
  }
  // debris caught at the second pile: a marigold garland and branches
  { const [x, y] = deck(0.215); bridgeSvg += `<path d="M${x - 40} ${y + 110} q20 -8 40 2 q18 8 36 -2" stroke="#e0902c" stroke-width="5" stroke-dasharray="4 3" fill="none"/>${inkLine(`M${x - 50} ${y + 114} l40 -10 l30 6`, p, 1.6, '#5a4330')}`; }
  // deck
  const [ax, ay] = deck(0), [bx, by] = deck(1);
  bridgeSvg += wash(`M${ax} ${ay} L${bx} ${by} L${bx} ${by + 20} L${ax} ${ay + 26} Z`, '#8b6a48', p, 0.97);
  bridgeSvg += `<path d="M${ax} ${ay} L${bx} ${by} L${bx} ${by + 20} L${ax} ${ay + 26} Z" fill="url(#${p}-hatch)" opacity="0.8"/>`;
  for (let k = 0; k < 40; k++) { const [x, y] = deck(k / 40); bridgeSvg += `<path d="M${x} ${y} l2 ${22 - k * 0.15}" stroke="${C.ink}" stroke-width="0.8" opacity="0.6"/>`; }
  bridgeSvg += inkLine(`M${ax} ${ay} L${bx} ${by} M${ax} ${ay + 26} L${bx} ${by + 20}`, p, 1.6);
  // railing: posts with bolt heads and iron X-bracing
  for (let k = 0; k <= 10; k++) {
    const [x, y] = deck(k / 10);
    const h = 74 - k * 3;
    bridgeSvg += inkLine(`M${x} ${y} L${x} ${y - h}`, p, 2.4, '#3d3a37');
    bridgeSvg += `<circle cx="${x}" cy="${y - h * 0.55}" r="${k === 5 ? 5.5 : 3.2}" fill="#5c4d40" stroke="${C.inkDeep}" stroke-width="1"/>`;
    if (k < 10) {
      const [x2, y2] = deck((k + 1) / 10);
      const h2 = 74 - (k + 1) * 3;
      bridgeSvg += `<path d="M${x} ${y - h} L${x2} ${y2 - h2} M${x} ${y - h} L${x2} ${y2} M${x} ${y} L${x2} ${y2 - h2}" stroke="#3d3a37" stroke-width="1.1" opacity="0.8"/>`;
    }
  }
  // the khaki pagri strip caught on the 5th post's bolt (the "third railing post" from the Ratta end visible on screen)
  { const [x, y] = deck(0.5); const h = 74 - 15; bridgeSvg += `<path d="M${x + 4} ${y - h * 0.55} C ${x + 14} ${y - h * 0.4}, ${x + 6} ${y - h * 0.2}, ${x + 18} ${y - 4} C ${x + 22} ${y + 10}, ${x + 14} ${y + 26}, ${x + 22} ${y + 40}" stroke="${C.khaki}" stroke-width="6" fill="none" class="anim-sway"/><circle cx="${x}" cy="${y - h * 0.55}" r="9" fill="none" stroke="${C.red}" stroke-width="1.2" opacity="0.5"/>`; }
  s += `<g data-depth="0.45">${bridgeSvg}</g>`;
  // near bank: mud, reeds, the footprints
  s += `<g data-depth="0.6">
    ${wash('M-40 620 C 200 610, 400 640, 600 632 C 900 622, 1200 640, 1640 610 L 1640 940 L -40 940 Z', '#a39072', p, 0.97)}
    ${wash('M-40 660 C 120 650, 260 670, 420 664 L 420 940 L -40 940 Z', '#8c7a5e', p, 0.6)}
    <rect x="-40" y="600" width="260" height="140" fill="url(#${p}-reed)" opacity="0.9"/>
    <rect x="1420" y="590" width="240" height="120" fill="url(#${p}-reed)" opacity="0.9"/>
    ${Array.from({ length: 9 }, (_, k) => { const x = 120 + k * 30 + (k % 2) * 8; const y = 760 + (k % 2 ? 0 : 16) - k * 6; return `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#6d5b44" opacity="0.65"/><path d="M${x - 5} ${y - 1} h2 M${x - 1} ${y - 2} h2 M${x + 3} ${y - 1} h2" stroke="#3a2c20" stroke-width="1"/>`; }).join('')}
    ${Array.from({ length: 6 }, (_, k) => { const x = 160 + k * 34; const y = 820 - k * 10; return `<path d="M${x} ${y} c -6 -4, -6 -14, 2 -16 c 6 -2, 10 6, 8 12 c -2 6, -6 6, -10 4 z" fill="#5f4e3a" opacity="0.55"/>`; }).join('')}
  </g>`;
  // the body under a white sheet on a charpai, army boots at the foot
  s += `<g data-depth="0.75">
    ${wash('M440 700 L 850 680 L 870 760 L 450 790 Z', '#7a6347', p, 0.95)}
    ${inkLine('M440 700 L 850 680 L 870 760 L 450 790 Z M446 700 L446 812 M452 790 L452 820 M850 680 L 852 780 M868 760 L 868 806', p, 2, '#4a3828')}
    ${wash('M470 700 C 520 660, 640 650, 720 660 C 780 668, 820 664, 830 690 C 836 716, 824 740, 800 748 L 480 770 C 456 750, 456 720, 470 700 Z', '#f1ebdd', p, 0.98)}
    ${inkLine('M470 700 C 520 660, 640 650, 720 660 C 780 668, 820 664, 830 690 C 836 716, 824 740, 800 748 L 480 770 C 456 750, 456 720, 470 700 Z M560 676 C 600 700, 640 704, 700 690 M520 720 C 600 726, 700 722, 780 712', p, 1.2, C.ink, 'opacity="0.85"')}
    <path d="M826 694 l26 -6 l6 18 l-26 8 z M826 720 l28 -4 l4 18 l-28 6 z" fill="#1d1712"/>
  </g>`;
  // people: constables at the bridge end, Dr Nazir kneeling, the Inspector, Baba Fazlu with bundles
  s += `<g data-depth="0.85">
    ${figure(p, { x: 330, y: 640, h: 200, head: 'police', top: C.khaki, bottom: C.khaki, face: 1 })}
    ${figure(p, { x: 378, y: 646, h: 196, head: 'police', top: C.khaki, bottom: C.khaki, face: 1 })}
    ${figure(p, { x: 930, y: 792, h: 236, pose: 'kneel', head: 'fez', top: '#7c7f86', bottom: '#e8e1d0', face: -1 })}
    ${figure(p, { x: 1136, y: 792, h: 320, head: 'police', top: C.khaki, bottom: C.khaki, face: -1, extra: '<path d="M14 -50 L 26 2" stroke="#5a4330" stroke-width="2.6"/>' })}
    ${figure(p, { x: 1330, y: 800, h: 250, pose: 'stoop', head: 'safa', top: '#e6dfcd', bottom: '#d9d0bb', face: -1 })}
    ${wash('M1370 800 C 1360 770, 1420 760, 1440 790 C 1450 806, 1380 812, 1370 800 Z M1236 800 C 1230 784, 1280 776, 1296 796 C 1300 808, 1244 812, 1236 800 Z', '#d4cbb6', p, 0.95)}
  </g>`;
  // drizzle
  s += `<g class="anim-rain" opacity="0.28" data-depth="1">${Array.from({ length: 70 }, () => { const x = r() * 1700; const y = r() * 900 - 120; return `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 6).toFixed(0)}" y2="${(y + 24).toFixed(0)}" stroke="#4d5560" stroke-width="1"/>`; }).join('')}</g>`;
  s += paperGrain(p);
  return svg(p, s);
}

export const SCENE_ART: Record<string, () => string> = {
  tanch: () => tanch(),
  lane: () => lane('ln', '1933'),
  lane1948: () => lane('lo', '1948'),
  bridge: () => bridge(),
};
