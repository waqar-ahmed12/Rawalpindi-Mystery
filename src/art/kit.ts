/**
 * Drawing kit: watercolour and ink filters, paper, hand-drawn shapes, and the
 * figure rig used by every scene. Everything is drawn in code; see
 * design/ART_TODO.md for what a human artist could replace.
 *
 * A scene is a stack of layers. Each layer is its own <svg>, so the browser
 * paints its filters once and parallax only slides the finished pictures
 * (no repaint). Animated bits (smoke, water, rain) live in small layers of
 * their own without heavy filters, so animating them stays cheap.
 */
import { rng } from '../core/dom';

export type Pt = [number, number];

export const C = {
  paper: '#efe3c8',
  paper2: '#e6d6b4',
  ink: '#4a3424',
  inkDeep: '#2f2117',
  indigo: '#2c3a57',
  red: '#a5432f',
  redWash: '#c77a5e',
  green: '#6f7f52',
  greenWash: '#93a26f',
  ochre: '#b07a43',
  ochreWash: '#d3a873',
  lei: '#8ea7a6',
  sky: '#c9cfd0',
  white: '#f4ecdb',
  khaki: '#a8946a',
  shadow: '#6b6684',
  skin: '#a87650',
};

export const W = 1600;
export const H = 900;

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** Lighten (k > 1) or darken (k < 1) a #rrggbb colour. */
export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------ filters --- */
/** Filters and patterns for one scene. The prefix keeps ids unique per scene. */
export function defs(p: string): string {
  return `<defs>
  <filter id="${p}-wc" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="3" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.0045 0.009" numOctaves="3" seed="17" result="m"/>
    <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.15 0 0 0 0.32" result="ma"/>
    <feComposite in="d" in2="ma" operator="in" result="u"/>
    <feGaussianBlur in="u" stdDeviation="0.45"/>
  </filter>
  <filter id="${p}-wet" x="-8%" y="-15%" width="116%" height="130%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="3" seed="8" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="2.4"/>
  </filter>
  <filter id="${p}-ink" x="-2%" y="-2%" width="104%" height="104%">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="2" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="${p}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
  <pattern id="${p}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
    <line x1="0" y1="0" x2="0" y2="6" stroke="${C.inkDeep}" stroke-width="0.9" opacity="0.5"/>
  </pattern>
  <pattern id="${p}-hatchF" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
    <line x1="0" y1="0" x2="0" y2="4" stroke="${C.inkDeep}" stroke-width="0.7" opacity="0.45"/>
  </pattern>
  <pattern id="${p}-brick" width="26" height="11" patternUnits="userSpaceOnUse">
    <path d="M0 0.5H26M0 6H26M6 0.5V6M19 6V11.5" stroke="${C.inkDeep}" stroke-width="0.8" opacity="0.32" fill="none"/>
  </pattern>
  <pattern id="${p}-brickS" width="14" height="6" patternUnits="userSpaceOnUse">
    <path d="M0 0.4H14M0 3.2H14M3 0.4V3.2M10 3.2V6.4" stroke="${C.inkDeep}" stroke-width="0.6" opacity="0.3" fill="none"/>
  </pattern>
  <pattern id="${p}-weave" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 4.5H9M4.5 0V9" stroke="#5e4630" stroke-width="1.3" opacity="0.75"/>
  </pattern>
  <pattern id="${p}-plank" width="40" height="7" patternUnits="userSpaceOnUse">
    <path d="M0 6.5H40M13 0V6.5" stroke="${C.inkDeep}" stroke-width="0.8" opacity="0.45"/>
  </pattern>
  <pattern id="${p}-grass" width="34" height="18" patternUnits="userSpaceOnUse">
    <path d="M3 18 l-2 -7 M5 18 l1 -9 M8 18 l4 -6 M20 18 l-3 -5 M22 18 l1 -8 M25 18 l3 -6" stroke="#5d6a3c" stroke-width="1.1" opacity="0.55" fill="none"/>
  </pattern>
</defs>`;
}

/* ------------------------------------------------------------- layers --- */
/** A group whose shapes get the watercolour filter (soft wobbly edges, uneven pigment). */
export const Wg = (p: string, body: string, extra = '') => `<g filter="url(#${p}-wc)" ${extra}>${body}</g>`;
/** A group for clouds, foliage masses and mist: wetter, softer edges. */
export const Wet = (p: string, body: string, extra = '') => `<g filter="url(#${p}-wet)" ${extra}>${body}</g>`;
/** A group for ink lines and figures: a slight hand wobble. */
export const Ig = (p: string, body: string, extra = '') => `<g filter="url(#${p}-ink)" ${extra}>${body}</g>`;

export interface Layer {
  depth: number;
  body: string;
  /** extra classes on the layer, e.g. an animation (see main.css: .fx-*) */
  cls?: string;
  /** inline style on the layer, e.g. a transform-origin for .fx-sway */
  style?: string;
}

/** One composited layer. data-depth drives the parallax (app.ts). */
export function layer(l: Layer): string {
  return `<svg class="lyr ${l.cls ?? ''}" data-depth="${l.depth}"${l.style ? ` style="${l.style}"` : ''} viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${l.body}</svg>`;
}

/** The whole scene: one defs holder (sized 0, not display:none, or the filters stop working) and the layers. */
export function sceneArt(p: string, layers: Layer[], extraDefs = ''): string {
  return `<div class="art" data-art="${p}"><svg class="art-defs" width="0" height="0" aria-hidden="true">${defs(p)}${extraDefs ? `<defs>${extraDefs}</defs>` : ''}</svg>${layers.map(layer).join('')}</div>`;
}

/* -------------------------------------------------------------- shapes --- */
/** Hand-drawn jitter for a polyline (deterministic). */
export function wobble(points: Pt[], seed: number, amt = 1.6, close = false): string {
  const r = rng(seed);
  const pts = points.map(([x, y]) => [x + (r() - 0.5) * amt * 2, y + (r() - 0.5) * amt * 2]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += ` L${f(pts[i][0])} ${f(pts[i][1])}`;
  return close ? d + ' Z' : d;
}

/** A smooth curve through points (Catmull-Rom as cubic Béziers). */
export function smooth(pts: Pt[], closed = true): string {
  const n = pts.length;
  if (n < 2) return '';
  const P = (i: number) => pts[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(P(0)[0])} ${f(P(0)[1])}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${f(c1x)} ${f(c1y)}, ${f(c2x)} ${f(c2y)}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + ' Z' : d;
}

/** Outline of a variable-width band along a spine (for limbs, cloth, roads, rivers). */
export function ribbon(spine: Pt[], widths: number[]): Pt[] {
  const L: Pt[] = [], R: Pt[] = [];
  spine.forEach((p, i) => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const w = widths[Math.min(i, widths.length - 1)] / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]);
    R.push([p[0] + dy * w, p[1] - dx * w]);
  });
  return [...L, ...R.reverse()];
}

/** A rectangle with slightly uneven, hand-inked edges. */
export function rough(x: number, y: number, w: number, h: number, seed: number, amt = 1.4): string {
  const r = rng(seed);
  const j = () => (r() - 0.5) * amt * 2;
  return `M${f(x + j())} ${f(y + j())} L${f(x + w / 2 + j())} ${f(y + j())} L${f(x + w + j())} ${f(y + j())} L${f(x + w + j())} ${f(y + h / 2 + j())} L${f(x + w + j())} ${f(y + h + j())} L${f(x + w / 2 + j())} ${f(y + h + j())} L${f(x + j())} ${f(y + h + j())} L${f(x + j())} ${f(y + h / 2 + j())} Z`;
}

/** A quad from four corners, jittered a little. */
export function quad(a: Pt, b: Pt, c: Pt, d: Pt, seed = 1, amt = 1): string {
  return wobble([a, b, c, d], seed, amt, true);
}

/** A watercolour wash: the colour, plus pigment pooled darker along its edge. Use inside Wg(). */
export function wash(d: string, color: string, op = 0.9, extra = ''): string {
  return `<path d="${d}" fill="${color}" opacity="${op}" ${extra}/><path d="${d}" fill="none" stroke="${shade(color, 0.68)}" stroke-width="2" stroke-linejoin="round" opacity="${(0.45 * op).toFixed(2)}"/>`;
}

/** A flat fill with no pooled edge (skies, big grounds, inside Wg()). */
export const fill = (d: string, color: string, op = 1, extra = '') => `<path d="${d}" fill="${color}" opacity="${op}" ${extra}/>`;

/** An ink line. Use inside Ig(). */
export function ink(d: string, w = 1.6, color = C.ink, extra = ''): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
}

/** A filled, ink-outlined shape. Use inside Ig(). */
export function inked(d: string, color: string, w = 1.4, extra = ''): string {
  return `<path d="${d}" fill="${color}" stroke="${C.inkDeep}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
}

/** Parallel hatching inside a shape (shadow sides). Pass a unique clip id. */
export function hatchIn(p: string, id: string, d: string, pattern = 'hatch', op = 1): string {
  return `<clipPath id="${p}-${id}"><path d="${d}"/></clipPath><rect x="0" y="0" width="${W}" height="${H}" fill="url(#${p}-${pattern})" clip-path="url(#${p}-${id})" opacity="${op}"/>`;
}

/** A soft round glow (lamps, embers, the dawn). */
export function glow(p: string, x: number, y: number, r: number, color: string, op = 0.6): string {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}" opacity="${op}" filter="url(#${p}-glow)"/>`;
}

/** Scatter of grass tufts along a band. */
export function tufts(seed: number, x0: number, x1: number, y0: number, y1: number, n: number, color = '#5d6a3c', size = 1): string {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const k = size * (0.6 + 0.8 * ((y - y0) / Math.max(1, y1 - y0)));
    s += `<path d="M${f(x)} ${f(y)} q${f(-3 * k)} ${f(-6 * k)} ${f(-5 * k)} ${f(-12 * k)} M${f(x + 2 * k)} ${f(y)} q${f(0.5 * k)} ${f(-8 * k)} ${f(1 * k)} ${f(-15 * k)} M${f(x + 4 * k)} ${f(y)} q${f(3 * k)} ${f(-5 * k)} ${f(7 * k)} ${f(-10 * k)}" stroke="${color}" stroke-width="${f(1.1 * Math.max(0.7, k))}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  }
  return s;
}

/** Foliage: overlapping leaf clusters in two or three tones, for trees and bushes. */
export function foliage(seed: number, cx: number, cy: number, rx: number, ry: number, n: number, tones: string[], leaf = 9): string {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const t = tones[Math.min(tones.length - 1, Math.floor(((y - (cy - ry)) / (2 * ry)) * tones.length + r() * 0.8))];
    const k = leaf * (0.7 + r() * 0.6);
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(k * 1.6)}" ry="${f(k)}" transform="rotate(${f(-30 + r() * 60)} ${f(x)} ${f(y)})" fill="${t}" opacity="${f(0.55 + r() * 0.4)}"/>`;
  }
  return s;
}

/** Full-bleed paper, the bottom of every scene. */
export function paperBase(tone = C.paper): string {
  return `<rect x="-60" y="-60" width="${W + 120}" height="${H + 120}" fill="${tone}"/>`;
}

/* ------------------------------------------------------------ figures --- */
export type Pose = 'stand' | 'walk' | 'stoop' | 'pull' | 'kneel' | 'crouch' | 'sit' | 'lean';
export type Dress = 'kurta' | 'kameez' | 'achkan' | 'uniform' | 'dhoti' | 'vest';
export type Head = 'pagri' | 'turban' | 'police' | 'fez' | 'cap' | 'topi' | 'safa' | 'dupatta' | 'bare';

export interface PersonOpts {
  x: number; // feet (or seat) position
  y: number;
  h: number; // standing height in px; poses keep the same scale
  pose?: Pose;
  face?: 1 | -1; // 1 = facing right
  dress?: Dress;
  head?: Head;
  top?: string;
  bottom?: string;
  headColor?: string;
  shawl?: string; // dupatta / chaddar colour
  skin?: string;
  beard?: 'none' | 'stubble' | 'short' | 'full' | 'white';
  feet?: 'bare' | 'chappal' | 'boots';
  old?: boolean;
  /** extra markup in figure units (feet at 0,0, height 100, facing right), drawn last */
  extra?: string;
  /** markup drawn behind the body, same units */
  behind?: string;
}

interface Skel {
  head: Pt; neck: Pt; sh: [Pt, Pt]; chest: Pt; waist: Pt; hip: [Pt, Pt];
  kn: [Pt, Pt]; an: [Pt, Pt]; toe: [Pt, Pt]; el: [Pt, Pt]; ha: [Pt, Pt];
  hem: [Pt, Pt]; // kurta hem corners (back, front)
}

/** Joint positions per pose, in a figure 100 units tall with the feet at (0,0), facing right. */
const SKEL: Record<Pose, Skel> = {
  stand: {
    head: [1.5, -91], neck: [0.8, -84], sh: [[-8.5, -80], [10, -79.5]], chest: [1, -71], waist: [1, -56],
    hip: [[-6, -48], [7, -48]], kn: [[-4.5, -25], [5.5, -25]], an: [[-4, -3], [6, -3]], toe: [[1, -0.6], [11, -0.6]],
    el: [[-11.5, -61], [14, -61]], ha: [[-12, -45], [15, -44.5]], hem: [[-11, -29], [12, -29]],
  },
  walk: {
    head: [2.5, -91], neck: [1.6, -84], sh: [[-7.5, -80], [11, -79.5]], chest: [2, -71], waist: [1.5, -56],
    hip: [[-5.5, -48], [7, -48]], kn: [[-8, -25], [9, -26]], an: [[-13, -3], [12, -3]], toe: [[-8, -0.6], [18, -0.6]],
    el: [[-14, -62], [16, -60]], ha: [[-18, -47], [20, -46]], hem: [[-13, -29], [14, -29]],
  },
  stoop: {
    head: [20, -82], neck: [15, -78], sh: [[5, -76], [17, -73]], chest: [10, -69], waist: [4, -57],
    hip: [[-5, -48], [6, -48]], kn: [[-4, -25], [6, -25]], an: [[-4, -3], [6.5, -3]], toe: [[1, -0.6], [11.5, -0.6]],
    el: [[13, -62], [24, -61]], ha: [[24, -62], [31, -64]], hem: [[-9, -29], [13, -30]],
  },
  pull: {
    head: [6, -90], neck: [4.5, -83.5], sh: [[-5, -79.5], [13, -78.5]], chest: [3.5, -70.5], waist: [1.5, -56],
    hip: [[-6, -48], [7, -48]], kn: [[-5, -25], [6, -25]], an: [[-6, -3], [7, -3]], toe: [[-1, -0.6], [12, -0.6]],
    el: [[8, -70], [21, -76]], ha: [[19, -83], [27, -88]], hem: [[-11, -29], [12, -29]],
  },
  kneel: {
    head: [11, -73], neck: [8, -67], sh: [[-1, -63], [14, -62]], chest: [5, -55], waist: [2, -43],
    hip: [[-4, -35], [7, -35]], kn: [[-10, -3], [18, -21]], an: [[-26, -2.5], [17, -2.5]], toe: [[-31, -0.6], [24, -0.6]],
    el: [[12, -47], [22, -47]], ha: [[24, -37], [31, -36]], hem: [[-12, -17], [16, -22]],
  },
  crouch: {
    head: [15, -66], neck: [11, -60], sh: [[1, -57], [15, -55]], chest: [7, -49], waist: [1, -38],
    hip: [[-6, -27], [5, -27]], kn: [[4, -37], [13, -32]], an: [[-6, -3], [3, -3]], toe: [[0, -0.6], [9, -0.6]],
    el: [[15, -42], [22, -40]], ha: [[23, -33], [30, -31]], hem: [[-12, -15], [12, -17]],
  },
  sit: {
    head: [2, -59], neck: [1.5, -52], sh: [[-8, -48], [10, -47.5]], chest: [1.5, -40], waist: [1, -26],
    hip: [[-7, -12], [8, -12]], kn: [[-18, -6], [19, -7]], an: [[4, -3.5], [-2, -3]], toe: [[10, -2], [-8, -1.5]],
    el: [[-12, -30], [14, -30]], ha: [[-3, -21], [11, -20]], hem: [[-19, -5], [20, -6]],
  },
  lean: {
    head: [-1, -91], neck: [-1, -84], sh: [[-10, -80], [8.5, -79.5]], chest: [-1, -71], waist: [0, -56],
    hip: [[-6, -48], [7, -48]], kn: [[-4.5, -25], [6, -25]], an: [[-5, -3], [7, -3]], toe: [[0, -0.6], [12, -0.6]],
    el: [[-12, -62], [15, -62]], ha: [[-9, -48], [21, -50]], hem: [[-11, -29], [12, -29]],
  },
};

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** A person: ink outlines, flat watercolour clothes, a simple face. Returns markup for an Ig() group. */
export function person(o: PersonOpts): string {
  const k = SKEL[o.pose ?? 'stand'];
  const s = o.h / 100;
  const sw = (px: number) => f(px / s); // stroke width that stays ~px on screen
  const ink = C.inkDeep;
  const top = o.top ?? '#ece3cf';
  const bottom = o.bottom ?? top;
  const skin = o.skin ?? C.skin;
  const dress = o.dress ?? 'kurta';
  const pose = o.pose ?? 'stand';
  const line = (pts: Pt[], w: number, col: string) =>
    `<path d="${smooth(pts, false)}" fill="none" stroke="${ink}" stroke-width="${f(w + 2.2 / s)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${smooth(pts, false)}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shape = (pts: Pt[], col: string, extra = '') => `<path d="${smooth(pts)}" fill="${col}" stroke="${ink}" stroke-width="${sw(1.15)}" stroke-linejoin="round" ${extra}/>`;
  const fold = (d: string, op = 0.45) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw(0.9)}" stroke-linecap="round" opacity="${op}"/>`;
  const hipM = mid(k.hip[0], k.hip[1]);
  let back = '', legs = '', torso = '', front = '', headS = '';

  // ---- legs and feet
  const legW = dress === 'uniform' ? 6.2 : dress === 'dhoti' ? 6 : 8.5;
  const legCol = dress === 'uniform' ? (o.bottom ?? C.khaki) : bottom;
  for (const i of [0, 1]) {
    const shade2 = i === 0 ? shade(legCol, 0.86) : legCol;
    if (dress === 'uniform') {
      // shorts to the knee, puttees below, boots
      legs += line([k.hip[i], mid(k.hip[i], k.kn[i]), [k.kn[i][0], k.kn[i][1] - 2]], 8, shade2);
      legs += line([[k.kn[i][0], k.kn[i][1] + 2], k.an[i]], 5, i === 0 ? '#6f6247' : '#857552');
      legs += fold(`M${f(k.kn[i][0] - 2.5)} ${f(k.kn[i][1] + 6)} l5 -1.5 M${f(k.kn[i][0] - 2.5)} ${f(k.kn[i][1] + 12)} l5 -1.5 M${f(k.an[i][0] - 2.5)} ${f(k.an[i][1] - 6)} l5 -1.5`, 0.5);
    } else {
      legs += line([k.hip[i], k.kn[i], k.an[i]], legW, shade2);
      legs += fold(`M${f(k.kn[i][0] - 1)} ${f(k.kn[i][1] + 4)} q2 6 0 12`, 0.35);
    }
    const feet = o.feet ?? (dress === 'uniform' ? 'boots' : 'chappal');
    const [ax, ay] = k.an[i];
    const [tx, ty] = k.toe[i];
    const footCol = feet === 'boots' ? '#211812' : feet === 'bare' ? skin : '#4a3020';
    legs += `<path d="M${f(ax - 2.5)} ${f(ay - (feet === 'boots' ? 4 : 1))} L${f(tx)} ${f(ty - 1.2)} Q${f(tx + 1.5)} ${f(ty + 0.6)} ${f(tx - 1)} ${f(ty + 0.6)} L${f(ax - 3.2)} ${f(ay + 3.4)} Z" fill="${footCol}" stroke="${ink}" stroke-width="${sw(1)}" stroke-linejoin="round"/>`;
  }

  // ---- torso and garment
  const shM = mid(k.sh[0], k.sh[1]);
  const hemM = mid(k.hem[0], k.hem[1]);
  if (dress === 'uniform') {
    torso += shape(ribbon([k.neck, shM, k.chest, k.waist, hipM, [hipM[0] + 0.5, hipM[1] + 6]], [8, 20, 19, 16.5, 18, 18.5]), top);
    torso += `<path d="M${f(k.waist[0] - 8.5)} ${f(k.waist[1] + 1)} L${f(k.waist[0] + 8.5)} ${f(k.waist[1] + 1)}" stroke="#4d3a22" stroke-width="2.4"/>`;
    torso += fold(`M${f(k.chest[0] + 2)} ${f(k.chest[1] - 6)} L${f(k.waist[0] + 2)} ${f(k.waist[1])} M${f(k.chest[0] - 5)} ${f(k.chest[1] - 3)} h6 M${f(k.chest[0] + 4)} ${f(k.chest[1] - 3)} h5`, 0.55);
  } else if (dress === 'achkan') {
    // a long buttoned coat to the knee, high collar
    torso += shape(ribbon([k.neck, shM, k.chest, k.waist, hipM, hemM], [8, 20.5, 19, 16.5, 19, 22]), top);
    const bx = (k.chest[0] + 3.5), by0 = k.neck[1] + 4;
    for (let b = 0; b < 6; b++) torso += `<circle cx="${f(bx + b * 0.2)}" cy="${f(by0 + b * 6.2)}" r="0.75" fill="${shade(top, 0.5)}"/>`;
    torso += fold(`M${f(bx + 0.8)} ${f(by0 - 2)} L${f(hemM[0] + 3)} ${f(hemM[1])}`, 0.5);
  } else if (dress === 'dhoti' || dress === 'vest') {
    torso += shape(ribbon([k.neck, shM, k.chest, k.waist, hipM], [8, 20, 18.5, 16, 17.5]), top);
    torso += shape(ribbon([k.waist, hipM, mid(hipM, k.kn[1]), [k.kn[1][0] + 1, k.kn[1][1] + 8]], [16, 19, 18, 16]), bottom);
    torso += fold(`M${f(hipM[0])} ${f(hipM[1])} q1 10 -1 22 M${f(hipM[0] + 4)} ${f(hipM[1] + 2)} q1 9 0 18`, 0.4);
  } else {
    // kurta / kameez: long shirt with side slits
    torso += shape(ribbon([k.neck, shM, k.chest, k.waist, hipM, hemM], [8, 20, 18.5, 16, 18.5, dress === 'kameez' ? 20 : 22]), top);
    torso += fold(`M${f(k.neck[0] + 1.5)} ${f(k.neck[1] + 2)} l0.5 8 M${f(hipM[0] - 3)} ${f(hipM[1] + 2)} q-1 8 -3 15 M${f(hipM[0] + 4)} ${f(hipM[1] + 3)} q1 7 0.5 14`, 0.4);
  }
  // a thin shadow along the back of the torso
  torso += `<path d="${smooth(ribbon([shM, k.chest, k.waist, hipM], [20, 18.5, 16, 18.5]).slice(0, 4), false)}" fill="none" stroke="${C.shadow}" stroke-width="${f(3.5)}" opacity="0.18"/>`;

  // ---- arms
  const sleeve = dress === 'uniform' ? top : dress === 'vest' ? skin : top;
  const armW = dress === 'uniform' ? 5.6 : 6.2;
  back += line([k.sh[0], k.el[0], k.ha[0]], armW, shade(sleeve, 0.86));
  back += `<circle cx="${f(k.ha[0][0])}" cy="${f(k.ha[0][1])}" r="2.6" fill="${shade(skin, 0.9)}" stroke="${ink}" stroke-width="${sw(1)}"/>`;
  front += line([k.sh[1], k.el[1], k.ha[1]], armW, sleeve);
  front += `<circle cx="${f(k.ha[1][0])}" cy="${f(k.ha[1][1])}" r="2.7" fill="${skin}" stroke="${ink}" stroke-width="${sw(1)}"/>`;

  // ---- head
  const [hx, hy] = k.head;
  const fw = 1; // the face is drawn facing right; the whole figure flips for -1
  headS += `<path d="M${f(k.neck[0] - 2.6)} ${f(k.neck[1] + 2)} L${f(k.neck[0] - 2.4)} ${f(hy + 4)} L${f(k.neck[0] + 3)} ${f(hy + 4)} L${f(k.neck[0] + 3.2)} ${f(k.neck[1] + 2)} Z" fill="${shade(skin, 0.88)}"/>`;
  headS += `<ellipse cx="${f(hx)}" cy="${f(hy)}" rx="6" ry="7" fill="${skin}" stroke="${ink}" stroke-width="${sw(1.1)}"/>`;
  // nose and brow in three-quarter view
  headS += `<path d="M${f(hx + 5.6 * fw)} ${f(hy - 1.5)} l${f(1.4 * fw)} 2.6 l${f(-1.3 * fw)} 0.6" fill="${skin}" stroke="${ink}" stroke-width="${sw(0.9)}" stroke-linejoin="round"/>`;
  headS += `<path d="M${f(hx + 1.2)} ${f(hy - 2.6)} q1.6 -0.9 3.2 0" stroke="${ink}" stroke-width="${sw(1)}" fill="none"/>`;
  headS += `<circle cx="${f(hx + 2.8)}" cy="${f(hy - 1)}" r="0.65" fill="${ink}"/>`;
  headS += `<path d="M${f(hx - 3.2)} ${f(hy - 1.2)} q-1.2 1 -0.2 2.6" stroke="${ink}" stroke-width="${sw(0.8)}" fill="none" opacity="0.7"/>`; // ear
  if (o.beard && o.beard !== 'none') {
    const bc = o.beard === 'white' ? '#e9e2d2' : o.beard === 'stubble' ? shade(skin, 0.7) : '#2b211a';
    const by = o.beard === 'full' ? 6.5 : o.beard === 'white' ? 5.5 : 3.6;
    // along the jaw to the chin and back under the mouth: the top edge sags, so it never reads as a grin
    headS += `<path d="M${f(hx - 4.2)} ${f(hy + 0.2)} Q${f(hx - 3)} ${f(hy + by + 2)} ${f(hx + 1.5)} ${f(hy + by + 1.6)} Q${f(hx + 5.6)} ${f(hy + by)} ${f(hx + 6.2)} ${f(hy + 3)} L${f(hx + 3.8)} ${f(hy + 4.4)} Q${f(hx + 1)} ${f(hy + 4.8)} ${f(hx - 1)} ${f(hy + 3.2)} Q${f(hx - 2.8)} ${f(hy + 2)} ${f(hx - 4.2)} ${f(hy + 0.2)} Z" fill="${bc}" stroke="${ink}" stroke-width="${sw(0.8)}" opacity="${o.beard === 'stubble' ? 0.5 : 0.96}"/>`;
    if (o.beard !== 'stubble') headS += `<path d="M${f(hx + 3)} ${f(hy + 2.7)} q1.7 -0.9 3.4 0" stroke="${bc}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  } else {
    headS += `<path d="M${f(hx + 3)} ${f(hy + 3.4)} q1.4 0.5 2.4 -0.2" stroke="${ink}" stroke-width="${sw(0.8)}" fill="none" opacity="0.7"/>`;
  }
  const hc = o.headColor;
  switch (o.head ?? 'pagri') {
    case 'pagri':
      headS += `<path d="M${f(hx - 6.8)} ${f(hy - 0.5)} C${f(hx - 8.5)} ${f(hy - 9)} ${f(hx - 3)} ${f(hy - 13.5)} ${f(hx + 2)} ${f(hy - 13)} C${f(hx + 7.5)} ${f(hy - 12.5)} ${f(hx + 8.5)} ${f(hy - 7)} ${f(hx + 6.6)} ${f(hy - 3.2)} C${f(hx + 2)} ${f(hy - 5.5)} ${f(hx - 3)} ${f(hy - 4)} ${f(hx - 6.8)} ${f(hy - 0.5)} Z" fill="${hc ?? '#f2ece0'}" stroke="${ink}" stroke-width="${sw(1)}"/>` +
        fold(`M${f(hx - 6)} ${f(hy - 4)} Q${f(hx)} ${f(hy - 10)} ${f(hx + 7)} ${f(hy - 6)} M${f(hx - 5)} ${f(hy - 8)} Q${f(hx + 1)} ${f(hy - 13)} ${f(hx + 6)} ${f(hy - 10)}`, 0.5) +
        `<path d="M${f(hx - 6.5)} ${f(hy - 1)} q-3.5 5 -2.6 11" stroke="${hc ?? '#f2ece0'}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      break;
    case 'turban':
      headS += `<path d="M${f(hx - 7.5)} ${f(hy)} C${f(hx - 10)} ${f(hy - 11)} ${f(hx - 3)} ${f(hy - 15.5)} ${f(hx + 2)} ${f(hy - 15)} C${f(hx + 9)} ${f(hy - 14.5)} ${f(hx + 10)} ${f(hy - 7)} ${f(hx + 7.4)} ${f(hy - 2.5)} C${f(hx + 2)} ${f(hy - 5.5)} ${f(hx - 3)} ${f(hy - 4)} ${f(hx - 7.5)} ${f(hy)} Z" fill="${hc ?? '#c8a86a'}" stroke="${ink}" stroke-width="${sw(1)}"/>` +
        fold(`M${f(hx - 7)} ${f(hy - 5)} Q${f(hx)} ${f(hy - 11)} ${f(hx + 8)} ${f(hy - 6)} M${f(hx - 6)} ${f(hy - 10)} Q${f(hx + 1)} ${f(hy - 15)} ${f(hx + 7)} ${f(hy - 11)}`, 0.5) +
        `<path d="M${f(hx - 7)} ${f(hy - 1)} q-4.5 7 -3 17" stroke="${hc ?? '#c8a86a'}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      break;
    case 'police':
      headS += `<path d="M${f(hx - 7)} ${f(hy - 0.5)} C${f(hx - 8.5)} ${f(hy - 10)} ${f(hx - 3)} ${f(hy - 14)} ${f(hx + 2)} ${f(hy - 13.5)} C${f(hx + 8)} ${f(hy - 13)} ${f(hx + 9)} ${f(hy - 7)} ${f(hx + 6.8)} ${f(hy - 3)} C${f(hx + 2)} ${f(hy - 5.5)} ${f(hx - 3)} ${f(hy - 4)} ${f(hx - 7)} ${f(hy - 0.5)} Z" fill="${hc ?? '#a5432f'}" stroke="${ink}" stroke-width="${sw(1)}"/>` +
        `<path d="M${f(hx - 6.5)} ${f(hy - 4.5)} Q${f(hx)} ${f(hy - 9)} ${f(hx + 7)} ${f(hy - 5.6)}" stroke="#d9c79c" stroke-width="2" fill="none"/>` +
        `<path d="M${f(hx + 1)} ${f(hy - 13.5)} q3 -7 8 -8 q-1 5 -5.5 9 z" fill="#d9c79c" stroke="${ink}" stroke-width="${sw(0.8)}"/>`;
      break;
    case 'fez':
      headS += `<path d="M${f(hx - 5.6)} ${f(hy - 4)} L${f(hx - 4.8)} ${f(hy - 13)} L${f(hx + 5.2)} ${f(hy - 13.2)} L${f(hx + 6)} ${f(hy - 4.4)} Q${f(hx)} ${f(hy - 6)} ${f(hx - 5.6)} ${f(hy - 4)} Z" fill="${hc ?? '#8e2a22'}" stroke="${ink}" stroke-width="${sw(1)}"/>` +
        `<path d="M${f(hx)} ${f(hy - 13.2)} q-3 3 -3.6 8" stroke="#1d1410" stroke-width="${sw(1.4)}" fill="none"/>` +
        `<path d="M${f(hx - 5.8)} ${f(hy - 3)} q-0.8 -3 0 -4 M${f(hx + 5.8)} ${f(hy - 3.4)} q0.5 -1.2 0.3 -2.2" stroke="#2b211a" stroke-width="1.4" fill="none"/>`;
      break;
    case 'cap':
    case 'topi':
      headS += `<path d="M${f(hx - 6.2)} ${f(hy - 3)} Q${f(hx - 5)} ${f(hy - 10.5)} ${f(hx + 1)} ${f(hy - 10.5)} Q${f(hx + 6.5)} ${f(hy - 10)} ${f(hx + 6.4)} ${f(hy - 3.6)} Q${f(hx)} ${f(hy - 5.4)} ${f(hx - 6.2)} ${f(hy - 3)} Z" fill="${hc ?? '#f2ece0'}" stroke="${ink}" stroke-width="${sw(1)}"/>` +
        `<path d="M${f(hx - 5.8)} ${f(hy - 1.5)} q-0.8 -2.4 -0.2 -3.4" stroke="#2b211a" stroke-width="1.6" fill="none"/>`;
      break;
    case 'safa':
      headS += `<path d="M${f(hx - 6.8)} ${f(hy - 1)} C${f(hx - 7.5)} ${f(hy - 8)} ${f(hx - 2)} ${f(hy - 11.5)} ${f(hx + 2)} ${f(hy - 11)} C${f(hx + 7)} ${f(hy - 10.5)} ${f(hx + 8)} ${f(hy - 6)} ${f(hx + 6.4)} ${f(hy - 3)} C${f(hx + 2)} ${f(hy - 5)} ${f(hx - 3)} ${f(hy - 4)} ${f(hx - 6.8)} ${f(hy - 1)} Z" fill="${hc ?? '#ddd2ba'}" stroke="${ink}" stroke-width="${sw(1)}"/>` +
        fold(`M${f(hx - 6)} ${f(hy - 4.5)} Q${f(hx)} ${f(hy - 9)} ${f(hx + 6.5)} ${f(hy - 5.5)}`, 0.45);
      break;
    case 'dupatta': {
      const dc = o.shawl ?? hc ?? '#f1ebdf';
      // over the head, round the face, falling behind to the hips
      back += `<path d="M${f(hx - 6)} ${f(hy - 7)} C${f(hx - 13)} ${f(hy + 6)} ${f(k.sh[0][0] - 6)} ${f(k.sh[0][1] + 6)} ${f(k.sh[0][0] - 7)} ${f(k.waist[1] + 12)} L${f(k.sh[0][0] + 3)} ${f(k.waist[1] + 14)} C${f(k.sh[0][0] + 2)} ${f(k.chest[1])} ${f(hx - 2)} ${f(hy + 8)} ${f(hx - 1)} ${f(hy - 6)} Z" fill="${shade(dc, 0.9)}" stroke="${ink}" stroke-width="${sw(1)}"/>`;
      headS += `<path d="M${f(hx - 7.5)} ${f(hy + 3)} C${f(hx - 9)} ${f(hy - 8)} ${f(hx - 3)} ${f(hy - 12.5)} ${f(hx + 2.5)} ${f(hy - 11.5)} C${f(hx + 7.5)} ${f(hy - 10.5)} ${f(hx + 8.5)} ${f(hy - 5)} ${f(hx + 7.2)} ${f(hy - 2.5)} L${f(hx + 4.5)} ${f(hy - 4.5)} C${f(hx + 3)} ${f(hy - 7.5)} ${f(hx - 3)} ${f(hy - 8)} ${f(hx - 4)} ${f(hy - 2)} C${f(hx - 4.5)} ${f(hy + 2)} ${f(hx - 4)} ${f(hy + 5)} ${f(hx - 2)} ${f(hy + 8)} Z" fill="${dc}" stroke="${ink}" stroke-width="${sw(1)}"/>`;
      // the front end across the shoulder
      front += `<path d="M${f(hx - 2.5)} ${f(hy + 7)} C${f(k.chest[0] + 6)} ${f(k.neck[1] + 6)} ${f(k.sh[1][0] + 2)} ${f(k.sh[1][1] + 2)} ${f(k.sh[1][0] + 1)} ${f(k.chest[1] + 6)} L${f(k.sh[1][0] - 5)} ${f(k.chest[1] + 5)} C${f(k.chest[0] + 1)} ${f(k.neck[1] + 8)} ${f(hx - 4)} ${f(hy + 9)} ${f(hx - 2.5)} ${f(hy + 7)} Z" fill="${dc}" stroke="${ink}" stroke-width="${sw(0.9)}" opacity="0.96"/>`;
      break;
    }
    case 'bare':
      headS += `<path d="M${f(hx - 6)} ${f(hy - 1)} Q${f(hx - 6)} ${f(hy - 8.5)} ${f(hx + 1)} ${f(hy - 7.8)} Q${f(hx + 6)} ${f(hy - 7)} ${f(hx + 5.5)} ${f(hy - 3.5)} Q${f(hx)} ${f(hy - 5)} ${f(hx - 6)} ${f(hy - 1)} Z" fill="#2b211a"/>`;
      break;
  }
  if (o.old) headS += fold(`M${f(hx + 1)} ${f(hy - 4.4)} q2 -0.6 4 0 M${f(hx + 3.2)} ${f(hy + 1.2)} q1 1 2.4 0.4`, 0.55);

  const flip = (o.face ?? 1) === -1 ? ' scale(-1,1)' : '';
  return `<g transform="translate(${f(o.x)},${f(o.y)}) scale(${f(s)})${flip}">${o.behind ?? ''}${back}${legs}${torso}${front}${headS}${o.extra ?? ''}</g>`;
}

/** A soft ground shadow under a figure or object (inside a Wg() group or alone). */
export function groundShadow(x: number, y: number, rx: number, ry = rx * 0.18, op = 0.28): string {
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${C.shadow}" opacity="${op}" style="mix-blend-mode:multiply"/>`;
}
