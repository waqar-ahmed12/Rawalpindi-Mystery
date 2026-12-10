/**
 * Scene art: painted backgrounds (public/art/<id>.webp, made by
 * ../art-pipeline/export_game_art.py), shown on the 1600 x 900 stage with
 * object-fit: cover and a slow pan. Hotspot boxes in src/content/script.json
 * are placed on these paintings.
 *
 * The older hand-coded ink-and-watercolour scenes (tanch.ts, lane.ts,
 * bridge.ts) stay for the style lab.
 */
export { tanch } from './tanch';
export { lane } from './lane';
export { bridge } from './bridge';

export const artUrl = (name: string) => `${import.meta.env.BASE_URL}art/${name}.webp`;

/** One painted layer; data-depth drives the parallax (app.ts). */
const painted = (name: string) =>
  `<div class="art painted" data-art="${name}"><img class="lyr fx-pan" data-depth="0.6" src="${artUrl(name)}" alt="" draggable="false"></div>`;

export const SCENE_ART: Record<string, () => string> = {
  tanch: () => painted('tanch'),
  lane: () => painted('lane'),
  lane1948: () => painted('lane1948'),
  bridge: () => painted('bridge'),
};
