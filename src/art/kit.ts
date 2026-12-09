/**
 * Drawing kit: shared SVG filters (paper grain, watercolour wash, wobbly ink),
 * seeded jitter, and small builders used by every scene. Everything is drawn in
 * code; see design/ART_TODO.md for what a human artist could replace.
 */
import { rng } from '../core/dom';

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
};

/** Filters and patterns. id prefix keeps several SVGs on one page from clashing. */
export function defs(p = 'k'): string {
  return `<defs>
  <filter id="${p}-wash" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="7" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="22" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="1.2" result="b"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="13" result="t2"/>
    <feColorMatrix in="t2" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -0.9 1.25" result="g"/>
    <feComposite in="b" in2="g" operator="in" result="c"/>
    <feMerge><feMergeNode in="c"/><feMergeNode in="c"/></feMerge>
  </filter>
  <filter id="${p}-wet" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="3"/>
  </filter>
  <filter id="${p}-ink" x="-2%" y="-2%" width="104%" height="104%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="2" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="9" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.29  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 -1.6 1.05"/>
  </filter>
  <filter id="${p}-blur"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="${p}-blur2"><feGaussianBlur stdDeviation="14"/></filter>
  <pattern id="${p}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
    <line x1="0" y1="0" x2="0" y2="6" stroke="${C.ink}" stroke-width="0.9" opacity="0.42"/>
  </pattern>
  <pattern id="${p}-hatch2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
    <line x1="0" y1="0" x2="0" y2="9" stroke="${C.ink}" stroke-width="0.7" opacity="0.28"/>
  </pattern>
  <pattern id="${p}-brick" width="28" height="12" patternUnits="userSpaceOnUse">
    <path d="M0 0.5H28M0 6.5H28M7 0.5V6.5M21 6.5V12.5" stroke="${C.ink}" stroke-width="0.7" opacity="0.35" fill="none"/>
  </pattern>
  <pattern id="${p}-reed" width="40" height="30" patternUnits="userSpaceOnUse">
    <path d="M5 30 C 6 18, 9 10, 12 2 M18 30 C 18 20, 20 12, 26 4 M30 30 C 31 22, 33 15, 36 9" stroke="${C.green}" stroke-width="1.2" fill="none" opacity="0.6"/>
  </pattern>
  <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>
</defs>`;
}

/** Hand-drawn jitter for a polyline (deterministic). */
export function wobble(points: [number, number][], seed: number, amt = 1.6, close = false): string {
  const r = rng(seed);
  const pts = points.map(([x, y]) => [x + (r() - 0.5) * amt * 2, y + (r() - 0.5) * amt * 2]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) d += ` L${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  return close ? d + ' Z' : d;
}

/** A rectangle with slightly uneven, hand-inked edges. */
export function rough(x: number, y: number, w: number, h: number, seed: number, amt = 1.4): string {
  const r = rng(seed);
  const j = () => (r() - 0.5) * amt * 2;
  return `M${x + j()} ${y + j()} L${x + w / 2 + j()} ${y + j()} L${x + w + j()} ${y + j()} L${x + w + j()} ${y + h / 2 + j()} L${x + w + j()} ${y + h + j()} L${x + w / 2 + j()} ${y + h + j()} L${x + j()} ${y + h + j()} L${x + j()} ${y + h / 2 + j()} Z`;
}

/** Watercolour wash shape: colour, opacity and the wash filter. */
export function wash(d: string, color: string, p: string, op = 0.85, extra = ''): string {
  return `<path d="${d}" fill="${color}" opacity="${op}" filter="url(#${p}-wash)" style="mix-blend-mode:multiply" ${extra}/>`;
}

/** Ink outline. */
export function inkLine(d: string, p: string, w = 1.6, color = C.ink, extra = ''): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#${p}-ink)" ${extra}/>`;
}

/** Full-bleed paper and its grain, used as the first and last layers of a scene. */
export function paperBase(p: string, w = 1600, h = 900, tone = C.paper): string {
  return `<rect x="-40" y="-40" width="${w + 80}" height="${h + 80}" fill="${tone}"/>`;
}
export function paperGrain(p: string, w = 1600, h = 900): string {
  return `<rect x="-40" y="-40" width="${w + 80}" height="${h + 80}" filter="url(#${p}-grain)" opacity="0.5" style="mix-blend-mode:multiply" pointer-events="none"/>`;
}

/* ------------------------------------------------------------ figures --- */
export interface FigureOpts {
  x: number; // centre at the feet
  y: number; // ground line
  h: number; // standing height in px
  pose?: 'stand' | 'sit' | 'kneel' | 'stoop';
  head?: 'pagri' | 'turban' | 'dupatta' | 'police' | 'fez' | 'cap' | 'safa' | 'bare';
  top?: string; // kurta / shirt colour
  bottom?: string;
  face?: 1 | -1; // facing right (1) or left (-1)
  seed?: number;
  extra?: string; // anything drawn on top in figure space (0..1 coordinates scaled by h)
}

/** An ink-silhouette person with a thin colour wash; reads well at any size. */
export function figure(p: string, o: FigureOpts): string {
  const { x, y, h } = o;
  const s = h / 100; // units: figure is 100 tall when standing
  const f = o.face ?? 1;
  const top = o.top ?? C.white;
  const bottom = o.bottom ?? C.white;
  const pose = o.pose ?? 'stand';
  const ink = C.inkDeep;
  let body = '';
  // all coordinates in a 100-high figure with feet at (0,0), x to the right
  if (pose === 'stand' || pose === 'stoop') {
    const lean = pose === 'stoop' ? 7 : 0;
    body += `<path d="M-7 0 L-6 -44 L6 -44 L7 0 Z" fill="${bottom}"/>`; // legs/salwar
    body += `<path d="M-7 0 L-5 -2 M7 0 L5 -2" stroke="${ink}" stroke-width="2"/>`;
    body += `<path d="M${-12 + lean} -78 Q${-15 + lean} -60 -12 -36 L12 -36 Q${15 + lean} -60 ${12 + lean} -78 Q${lean} -82 ${-12 + lean} -78 Z" fill="${top}"/>`; // kurta
    body += `<path d="M${-12 + lean} -76 Q${-18 + lean} -60 -14 -44" stroke="${top}" stroke-width="5" fill="none" stroke-linecap="round"/>`; // back arm
    body += `<path d="M${10 + lean} -76 Q${17 + lean} -62 ${15 + lean} -48" stroke="${top}" stroke-width="5" fill="none" stroke-linecap="round"/>`; // front arm
    body += `<ellipse cx="${lean * 1.3 + 1.5 * f}" cy="-88" rx="7.5" ry="9" fill="#8a6a4f"/>`; // head
  } else if (pose === 'sit') {
    body += `<path d="M-14 0 Q-16 -10 -10 -14 L16 -14 Q20 -6 18 0 Z" fill="${bottom}"/>`;
    body += `<path d="M-12 -56 Q-15 -36 -12 -14 L12 -14 Q15 -36 12 -56 Q0 -60 -12 -56 Z" fill="${top}"/>`;
    body += `<path d="M10 -54 Q18 -40 14 -26" stroke="${top}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    body += `<ellipse cx="${1.5 * f}" cy="-66" rx="7.5" ry="9" fill="#8a6a4f"/>`;
  } else if (pose === 'kneel') {
    body += `<path d="M-16 0 L-10 -18 L10 -20 L14 0 Z" fill="${bottom}"/>`;
    body += `<path d="M-10 -62 Q-14 -40 -10 -20 L12 -20 Q18 -40 16 -60 Q2 -66 -10 -62 Z" fill="${top}"/>`;
    body += `<path d="M14 -58 Q26 -44 30 -30" stroke="${top}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    body += `<ellipse cx="${6 * f}" cy="-72" rx="7.5" ry="9" fill="#8a6a4f"/>`;
  }
  const hy = pose === 'stand' || pose === 'stoop' ? -88 : pose === 'sit' ? -66 : -72;
  const hx = pose === 'kneel' ? 6 * f : pose === 'stoop' ? 9 : 1.5 * f;
  let head = '';
  switch (o.head ?? 'pagri') {
    case 'pagri':
      head = `<path d="M${hx - 9} ${hy - 2} Q${hx - 10} ${hy - 15} ${hx} ${hy - 16} Q${hx + 10} ${hy - 15} ${hx + 9} ${hy - 2} Q${hx} ${hy - 6} ${hx - 9} ${hy - 2} Z" fill="${C.white}" stroke="${ink}" stroke-width="0.8"/>
              <path d="M${hx + 2} ${hy - 16} q4 -6 9 -7 q-2 5 -6 9" fill="${C.white}" stroke="${ink}" stroke-width="0.7"/>`;
      break;
    case 'turban':
      // a big wrapped turban with its tail (shamla) hanging behind, as the chowkidar wears it
      head = `<path d="M${hx - 11} ${hy - 1} Q${hx - 13} ${hy - 18} ${hx} ${hy - 19} Q${hx + 13} ${hy - 18} ${hx + 11} ${hy - 1} Q${hx} ${hy - 5} ${hx - 11} ${hy - 1} Z" fill="#c8a86a" stroke="${ink}" stroke-width="0.8"/>
              <path d="M${hx - 10} ${hy - 7} Q${hx} ${hy - 12} ${hx + 10} ${hy - 7} M${hx - 8} ${hy - 13} Q${hx} ${hy - 17} ${hx + 8} ${hy - 13}" stroke="${ink}" stroke-width="0.6" fill="none" opacity="0.55"/>
              <path d="M${hx - 10} ${hy - 2} q-5 9 -2 20" stroke="#c8a86a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      break;
    case 'police':
      head = `<path d="M${hx - 9} ${hy - 2} Q${hx - 10} ${hy - 15} ${hx} ${hy - 16} Q${hx + 10} ${hy - 15} ${hx + 9} ${hy - 2} Z" fill="${C.red}" stroke="${ink}" stroke-width="0.8"/>
              <path d="M${hx - 8} ${hy - 6} L${hx + 8} ${hy - 6}" stroke="${C.khaki}" stroke-width="2.4"/>
              <path d="M${hx + 3} ${hy - 16} q5 -9 10 -10 q-2 7 -7 11" fill="${C.khaki}" stroke="${ink}" stroke-width="0.7"/>`;
      break;
    case 'dupatta':
      head = `<path d="M${hx - 10} ${hy + 12} Q${hx - 13} ${hy - 6} ${hx - 3} ${hy - 12} Q${hx + 9} ${hy - 14} ${hx + 10} ${hy - 2} L${hx + 6} ${hy + 4} Q${hx - 2} ${hy - 6} ${hx - 6} ${hy + 6} Q${hx - 10} ${hy + 30} ${hx - 18} ${hy + 52} L${hx - 22} ${hy + 50} Z" fill="${C.white}" stroke="${ink}" stroke-width="0.7" opacity="0.97"/>`;
      break;
    case 'fez':
      head = `<path d="M${hx - 7} ${hy - 6} L${hx - 6} ${hy - 17} L${hx + 6} ${hy - 17} L${hx + 7} ${hy - 6} Z" fill="${C.red}" stroke="${ink}" stroke-width="0.7"/>
              <path d="M${hx} ${hy - 17} q3 4 1 10" stroke="${ink}" stroke-width="0.8" fill="none"/>`;
      break;
    case 'cap':
      head = `<path d="M${hx - 8} ${hy - 4} Q${hx} ${hy - 15} ${hx + 8} ${hy - 4} Z" fill="${C.white}" stroke="${ink}" stroke-width="0.7"/>`;
      break;
    case 'safa':
      head = `<path d="M${hx - 9} ${hy - 3} Q${hx - 6} ${hy - 13} ${hx + 2} ${hy - 12} Q${hx + 10} ${hy - 10} ${hx + 9} ${hy - 3} Q${hx} ${hy - 7} ${hx - 9} ${hy - 3} Z" fill="#d8ccb2" stroke="${ink}" stroke-width="0.7"/>`;
      break;
    case 'bare':
      head = `<path d="M${hx - 7} ${hy - 4} Q${hx} ${hy - 13} ${hx + 7} ${hy - 4}" fill="${ink}"/>`;
      break;
  }
  const flip = f === -1 ? ` scale(-1,1)` : '';
  return `<g transform="translate(${x},${y}) scale(${s})${flip}" filter="url(#${p}-ink)">
    <g stroke="${ink}" stroke-width="${1.1 / s > 1.6 ? 1.6 : 1.1}" stroke-linejoin="round">${body}</g>${head}${o.extra ?? ''}
  </g>`;
}
