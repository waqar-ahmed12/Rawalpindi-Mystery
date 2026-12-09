/**
 * Art 3: a pop-up book. The lane's painted layers become paper flats standing
 * at different depths on the 1929 map, each with a cut edge, thickness and a
 * soft shadow on the flat behind it. A slow camera drift makes them shift.
 * Built with CSS 3D (not WebGL), so the signboards keep their real fonts.
 */
import { lane } from '../src/art/lane';
import { TIMES, overlay2D, type TimeId } from './time';
import overviewUrl from '../research/overview.jpg';
import type { ArtHandle } from './main';

/** How far each painted layer stands from the page, by its parallax depth in the scene. */
const Z: Record<string, number> = { '0.02': -560, '0.08': -440, '0.2': -230, '0.36': -50, '0.42': 30, '0.48': 70, '0.55': 120, '0.62': 170, '0.92': 300 };
const PERSPECTIVE = 1700;

export function mount(host: HTMLElement, t: TimeId): ArtHandle {
  const stage = document.createElement('div');
  stage.className = 'popup';
  const world = document.createElement('div');
  world.className = 'popup-world';
  // the 1929 map is the page the theatre stands on: in front of the painted sky, behind every other flat
  const floor = document.createElement('div');
  floor.className = 'popup-floor';
  floor.style.backgroundImage = `url(${overviewUrl})`;

  const tmp = document.createElement('div');
  tmp.innerHTML = lane('pp', '1933');
  const art = tmp.firstElementChild as HTMLElement;
  world.append(art.querySelector('svg.art-defs')!); // the filters the flats paint with
  let signDone = false;
  for (const svg of [...art.querySelectorAll<SVGSVGElement>('svg.lyr')]) {
    const depth = svg.dataset.depth ?? '0.2';
    if ((svg.getAttribute('style') ?? '').includes('blend')) continue; // the baked light: time of day is handled below
    if (depth === '0.3') continue; // the painted paving: in a pop-up book the page is the ground
    if (svg.classList.contains('fx-drift')) continue; // steam and smoke don't survive being cut from paper
    let z = Z[depth] ?? 0;
    if (depth === '0.2' && signDone) z += 14; // the signboard stands a little proud of the wall
    if (depth === '0.2') signDone = true;
    const flat = document.createElement('div');
    flat.className = 'popup-flat';
    // pull the flat back and scale it up so it looks the same from the front, then let the camera drift
    flat.style.transform = `translateZ(${z}px) scale(${((PERSPECTIVE - z) / PERSPECTIVE).toFixed(4)})`;
    svg.style.removeProperty('will-change');
    flat.append(svg);
    if (depth === '0.02') stage.append(flat); // the sky, at the very back
    else world.append(flat);
  }
  stage.append(floor, world);
  host.append(stage);

  const light = overlay2D(host);
  const set = (t: TimeId) => {
    light.set(t);
    stage.style.setProperty('--sx', `${TIMES[t].shadowX}px`);
  };
  set(t);
  return {
    setTime: set,
    dispose: () => {
      stage.remove();
      light.remove();
    },
  };
}
