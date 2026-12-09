/** Art 1: the game's current SVG scene, as the baseline, with a time-of-day wash over it. */
import { lane } from '../src/art/lane';
import { overlay2D, type TimeId } from './time';
import type { ArtHandle } from './main';

export function mount(host: HTMLElement, t: TimeId): ArtHandle {
  const wrap = document.createElement('div');
  wrap.className = 'lab-svg';
  wrap.innerHTML = lane('ln', '1933');
  host.append(wrap);
  const light = overlay2D(host);
  light.set(t);
  return {
    setTime: (t) => light.set(t),
    dispose: () => {
      wrap.remove();
      light.remove();
    },
  };
}
