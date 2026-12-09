/**
 * Distances and travel times on the 1929 map.
 * The printed scale bar measures about 267 scan pixels per kilometre
 * (430 px per mile at 3 inches to the mile). See research/world_notes.md.
 */
export const PX_PER_KM = 267;
export const WALK_KMH = 4.5;
export const TONGA_KMH = 9;

export type Pt = [number, number];

export function pathLength(points: Pt[]): number {
  let d = 0;
  for (let i = 1; i < points.length; i++) {
    d += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return d;
}

export function km(points: Pt[]): number {
  return pathLength(points) / PX_PER_KM;
}

export function minutes(points: Pt[], mode: 'walk' | 'tonga' = 'walk'): number {
  const speed = mode === 'walk' ? WALK_KMH : TONGA_KMH;
  return (km(points) / speed) * 60;
}

/** Round to the way people talk about time: "about 25 minutes". */
export function aboutMinutes(m: number): number {
  if (m < 10) return Math.max(5, Math.round(m));
  return Math.round(m / 5) * 5;
}

/** Point at fraction t (0..1) along a path, for drawing the walk. */
export function pointAt(points: Pt[], t: number): Pt {
  const total = pathLength(points);
  let target = Math.max(0, Math.min(1, t)) * total;
  for (let i = 1; i < points.length; i++) {
    const seg = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    if (target <= seg) {
      const f = seg === 0 ? 0 : target / seg;
      return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f];
    }
    target -= seg;
  }
  return points[points.length - 1];
}

/** Is (x,y) inside an axis-aligned box [x0,y0,x1,y1]? */
export function inBox(x: number, y: number, box: [number, number, number, number]): boolean {
  return x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
}
