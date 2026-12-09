/**
 * The style lab: Urdu Bazaar, 1933, in five art styles and five arrangements
 * of the lullaby, switched instantly so they can be compared side by side.
 * Keys: 1-5 art, A-E music, 0 music off, left/right time of day, H hide menu.
 */
import '@fontsource/spectral/400.css';
import '@fontsource/spectral/400-italic.css';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/kalam/400.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/noto-nastaliq-urdu/400.css';
import '@fontsource/noto-sans-gurmukhi/400.css';
import '../src/styles/main.css';
import './lab.css';
import { h } from '../src/core/dom';
import { TIMES, TIME_ORDER, type TimeId } from './time';
import * as music from './music';

export interface ArtHandle {
  setTime(t: TimeId): void;
  dispose(): void;
}
type Mount = (host: HTMLElement, t: TimeId) => ArtHandle | Promise<ArtHandle>;
type ArtId = '1' | '2' | '3' | '4' | '5';

const ARTS: Record<ArtId, { name: string; load: () => Promise<Mount> }> = {
  '1': { name: 'Current (SVG)', load: () => import('./art-svg').then((m) => m.mount) },
  '2': { name: '3D sets, paper people', load: () => import('./art-3d').then((m) => m.mountInk) },
  '3': { name: 'Pop-up book', load: () => import('./art-popup').then((m) => m.mount) },
  '4': { name: 'Stylised 3D', load: () => import('./art-3d').then((m) => m.mountCel) },
  '5': { name: 'Ink etching', load: () => import('./art-3d').then((m) => m.mountEtch) },
};

const frame = document.getElementById('lab-frame')!;
const menu = document.getElementById('lab-menu')!;
let art: ArtId = '1';
let time: TimeId = 'morning';
let tune: music.TuneId | null = 'A';
let handle: ArtHandle | null = null;
let token = 0;
let mounting: Promise<void> = Promise.resolve();

async function setArt(id: ArtId) {
  art = id;
  const my = ++token;
  handle?.dispose();
  handle = null;
  frame.innerHTML = '';
  frame.append(h('div.lab-loading', {}, 'drawing…'));
  draw();
  mounting = (async () => {
    const mount = await ARTS[id].load();
    if (my !== token) return;
    frame.innerHTML = '';
    const hd = await mount(frame, time);
    if (my !== token) return hd.dispose();
    handle = hd;
  })().catch((err) => {
    console.error(err);
    frame.innerHTML = '';
    frame.append(h('div.lab-loading', {}, `This style failed to draw: ${err?.message ?? err}`));
  });
  await mounting;
}

function setTime(t: TimeId) {
  time = t;
  handle?.setTime(t);
  draw();
}

function setTune(id: music.TuneId | null) {
  tune = id;
  music.play(id);
  draw();
}

/* ---- the menu ---- */
const range = (value: number, oninput: (v: number) => void) => h('input', { type: 'range', min: 0, max: 1, step: 0.05, value, oninput: (e: Event) => oninput(Number((e.target as HTMLInputElement).value)) });
const fpsEl = h('span.fps');
function draw() {
  menu.innerHTML = '';
  menu.append(
    h('h1', {}, 'Style lab'),
    h('div.sub', {}, 'Urdu Bazaar, 1933. Try any art with any music.'),
    h('h2', {}, 'Art'),
    h('div.opts', {}, (Object.keys(ARTS) as ArtId[]).map((id) => h(`button.opt${id === art ? '.on' : ''}` as 'button', { onclick: () => setArt(id) }, h('kbd', {}, id), ARTS[id].name))),
    h('h2', {}, 'Music'),
    h('div.opts', {}, [
      ...music.TUNES.map(([id, name]) => h(`button.opt${id === tune ? '.on' : ''}` as 'button', { onclick: () => setTune(id) }, h('kbd', {}, id), name)),
      h(`button.opt${tune === null ? '.on' : ''}` as 'button', { onclick: () => setTune(null) }, h('kbd', {}, '0'), 'Off (bazaar sounds only)'),
    ]),
    h('h2', {}, 'Time of day'),
    h('div.row', {}, h('span', {}, TIMES[time].label), h('input', { type: 'range', min: 0, max: 3, step: 1, value: TIME_ORDER.indexOf(time), oninput: (e: Event) => setTime(TIME_ORDER[Number((e.target as HTMLInputElement).value)]) })),
    h('div.ticks', {}, TIME_ORDER.map((t) => h('span', {}, TIMES[t].label))),
    h('h2', {}, 'Volume'),
    h('div.row', {}, h('span', {}, 'Music'), range(music.volumes.music, (v) => music.setVolume('music', v))),
    h('div.row', {}, h('span', {}, 'Bazaar'), range(music.volumes.ambience, (v) => music.setVolume('ambience', v))),
    h('div.foot', {}, music.started() ? '' : 'Sound starts with your first click or key. ', 'Keys: 1-5 art · A-E music · 0 off · ←/→ time · H hide. ', fpsEl),
  );
}

/* ---- keys, first gesture, frame rate ---- */
let soundAsked = false;
const startSound = () => {
  if (soundAsked) return;
  soundAsked = true;
  music.start().then(() => {
    music.play(tune);
    draw();
  });
};
window.addEventListener('pointerdown', startSound, { once: true });
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  startSound();
  const k = e.key.toUpperCase();
  if (k in ARTS) setArt(k as ArtId);
  else if ('ABCDE'.includes(k) && k.length === 1) setTune(k as music.TuneId);
  else if (k === '0') setTune(null);
  else if (k === 'H') menu.classList.toggle('hidden');
  else if (e.key === 'ArrowRight') setTime(TIME_ORDER[Math.min(3, TIME_ORDER.indexOf(time) + 1)]);
  else if (e.key === 'ArrowLeft') setTime(TIME_ORDER[Math.max(0, TIME_ORDER.indexOf(time) - 1)]);
});

const frames: number[] = [];
let last = performance.now();
(function tick(now: number) {
  frames.push(now - last);
  last = now;
  if (frames.length > 90) frames.shift();
  requestAnimationFrame(tick);
})(last);
setInterval(() => {
  const avg = frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length);
  fpsEl.textContent = `~${Math.round(1000 / avg)} fps`;
}, 500);

// for screenshots and measurements from a script
(window as any).lab = {
  setArt: (id: ArtId) => setArt(id),
  setTime,
  ready: () => mounting,
  frameMs: () => frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length),
  hideMenu: () => menu.classList.add('hidden'),
  music,
  startSound,
};

draw();
setArt('1');
