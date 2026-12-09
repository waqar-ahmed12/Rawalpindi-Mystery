/**
 * Scene illustrations, 1600 x 900, ink and watercolour on survey paper, one
 * file per place. Each scene is a stack of layers (see kit.ts): data-depth
 * drives the parallax, and .fx-* classes animate a layer (main.css).
 * Hotspot boxes in src/content/script.json are drawn to match this art.
 */
import { tanch } from './tanch';
import { lane } from './lane';
import { bridge } from './bridge';

export { tanch, lane, bridge };

export const SCENE_ART: Record<string, () => string> = {
  tanch: () => tanch(),
  lane: () => lane('ln', '1933'),
  lane1948: () => lane('lo', '1948'),
  bridge: () => bridge(),
};
