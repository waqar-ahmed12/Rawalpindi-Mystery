import { kv } from './save';
import type { Lang } from './lang';

export interface Settings {
  textSize: 'small' | 'medium' | 'large' | 'xlarge';
  textSpeed: number; // characters per second; 0 = instant
  music: number; // 0..1
  musicOn: boolean; // the music switch; off keeps the slider's level for later
  ambience: number;
  effects: number;
  reduceMotion: boolean;
  colourSafe: boolean;
  lang: Lang;
  subtitles: boolean; // English subtitle under each Apni Boli line
}

const KEY = 'silent-city.settings';

export const defaults: Settings = {
  textSize: 'medium',
  textSpeed: 60,
  music: 0.7,
  musicOn: true,
  ambience: 0.6,
  effects: 0.8,
  reduceMotion: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  colourSafe: false,
  lang: 'en',
  subtitles: true,
};

let current: Settings = { ...defaults };
const listeners = new Set<(s: Settings) => void>();

export function loadSettings(): Settings {
  try {
    const raw = kv().getItem(KEY);
    if (raw) current = { ...defaults, ...JSON.parse(raw) };
  } catch {
    current = { ...defaults };
  }
  apply();
  return current;
}

export function settings(): Settings {
  return current;
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch };
  try {
    kv().setItem(KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  apply();
  listeners.forEach((l) => l(current));
}

export function onSettings(l: (s: Settings) => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function apply() {
  if (typeof document === 'undefined') return;
  const r = document.documentElement;
  r.dataset.textSize = current.textSize;
  r.classList.toggle('reduce-motion', current.reduceMotion);
  r.classList.toggle('colour-safe', current.colourSafe);
}
