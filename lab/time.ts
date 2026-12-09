/** Time of day for the lab: one set of numbers that every art style reads. */
export type TimeId = 'predawn' | 'morning' | 'evening' | 'night';
export const TIME_ORDER: TimeId[] = ['predawn', 'morning', 'evening', 'night'];

export interface TimeLook {
  label: string;
  skyTop: string;
  skyHorizon: string;
  /** direction towards the sun (or the moon at night), and its light */
  sun: { dir: [number, number, number]; color: string; intensity: number };
  hemi: { sky: string; ground: string; intensity: number };
  /** lanterns, the stall's fire, lit windows: 0 off, 1 full */
  lamps: number;
  fog: string;
  /** for the 2D styles: a multiply wash over the picture */
  tint: { color: string; opacity: number };
  /** for the pop-up: which way shadows fall, in px */
  shadowX: number;
}

export const TIMES: Record<TimeId, TimeLook> = {
  predawn: {
    label: 'Pre-dawn', skyTop: '#2f3754', skyHorizon: '#d4a294',
    sun: { dir: [0.9, 0.06, 0.4], color: '#c9a8c8', intensity: 0.25 },
    hemi: { sky: '#7f86b8', ground: '#4a3f45', intensity: 0.85 },
    lamps: 1, fog: '#6f6b8e', tint: { color: '#6c69a0', opacity: 0.6 }, shadowX: 4,
  },
  morning: {
    label: 'Morning', skyTop: '#9fb9cc', skyHorizon: '#f5dfae',
    sun: { dir: [0.75, 0.42, 0.52], color: '#ffe3b3', intensity: 2.6 },
    hemi: { sky: '#d5dde6', ground: '#a3825d', intensity: 1.1 },
    lamps: 0, fog: '#eadcc0', tint: { color: '#ffffff', opacity: 0 }, shadowX: -10,
  },
  evening: {
    label: 'Evening', skyTop: '#55618e', skyHorizon: '#f0a068',
    sun: { dir: [-0.78, 0.26, 0.56], color: '#ffad6e', intensity: 2.2 },
    hemi: { sky: '#a7a3cc', ground: '#6b4b38', intensity: 0.8 },
    lamps: 0.55, fog: '#c99887', tint: { color: '#e8a273', opacity: 0.38 }, shadowX: 12,
  },
  night: {
    label: 'Night', skyTop: '#0c1122', skyHorizon: '#27304f',
    sun: { dir: [-0.3, 0.85, 0.42], color: '#8ea6dc', intensity: 0.35 },
    hemi: { sky: '#3c4770', ground: '#191411', intensity: 0.5 },
    lamps: 1, fog: '#1c2236', tint: { color: '#26305a', opacity: 0.8 }, shadowX: 0,
  },
};

/** Where the lamps are in the 1600 x 900 painting: the lantern, the stall's fire, the jharoka. */
const LAMPS_2D: [number, number, number, string][] = [
  [1069, 344, 170, '#ffc36a'],
  [1312, 600, 210, '#ff9a48'],
  [790, 200, 150, '#ffcf80'],
];

/** A time-of-day wash for the flat (2D) styles: a multiply tint plus glowing lamps. */
export function overlay2D(host: HTMLElement) {
  const tint = document.createElement('div');
  tint.className = 'lab-tint';
  const glow = document.createElement('div');
  glow.className = 'lab-glow';
  const pct = (v: number, of: number) => `${((v / of) * 104 - 2).toFixed(2)}%`;
  glow.style.background = LAMPS_2D.map(([x, y, r, c]) => `radial-gradient(circle ${r}px at ${pct(x, 1600)} ${pct(y, 900)}, ${c}cc, ${c}00)`).join(',');
  host.append(tint, glow);
  return {
    set(t: TimeId) {
      const T = TIMES[t];
      tint.style.background = T.tint.color;
      tint.style.opacity = String(T.tint.opacity);
      glow.style.opacity = String(T.lamps);
      // the baked-in morning sunbeam only makes sense in the morning
      host.querySelectorAll<SVGElement>('svg.lyr[style*="screen"]').forEach((s) => (s.style.display = t === 'morning' ? '' : 'none'));
    },
    remove() {
      tint.remove();
      glow.remove();
    },
  };
}
