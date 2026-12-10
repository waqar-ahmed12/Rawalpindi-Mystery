/**
 * Sound, synthesized in the browser with Tone.js. No samples, no synthetic
 * singing: the lullaby is played on bansuri over a harmonium drone and its
 * words appear on screen. The azaan and kirtan are shown as captions and are
 * listed in ART_TODO.md for real field recordings later.
 */
import type * as ToneNS from 'tone';
import { settings, onSettings, type Settings } from '../core/settings';

let ready = false;
/** Tone.js is loaded on the first click: browsers refuse sound before one anyway, and the first load stays light. */
let Tone: typeof ToneNS;
let starting: Promise<void> | null = null;
let music: ToneNS.Volume, musicDry: ToneNS.Volume, amb: ToneNS.Volume, sfx: ToneNS.Volume, reverb: ToneNS.Reverb;
let ambNodes: { stop: () => void } | null = null;
let ambName = '';
let musicPart: { stop: () => void } | null = null;
let musicName = '';

const db = (v: number) => (v <= 0.001 ? -Infinity : 20 * Math.log10(v));

export function unlockAudio(): Promise<void> {
  return (starting ??= start());
}

async function start() {
  try {
    Tone = await import('tone');
    await Tone.start();
    reverb = new Tone.Reverb({ decay: 3.2, wet: 0.28 }).toDestination();
    const mv = (s: Settings) => db(s.musicOn ? s.music : 0);
    music = new Tone.Volume(mv(settings()) - 6).connect(reverb);
    musicDry = new Tone.Volume(mv(settings()) - 4).toDestination(); // recorded tunes carry their own room
    amb = new Tone.Volume(db(settings().ambience) - 8).toDestination();
    sfx = new Tone.Volume(db(settings().effects) - 4).connect(reverb);
    onSettings((s) => {
      music.volume.rampTo(mv(s) - 6, 0.3);
      musicDry.volume.rampTo(mv(s) - 4, 0.3);
      amb.volume.rampTo(db(s.ambience) - 8, 0.3);
      sfx.volume.rampTo(db(s.effects) - 4, 0.3);
    });
    ready = true;
    if (ambName) setAmbience(ambName, true);
    if (musicName) setMusic(musicName, true);
  } catch {
    /* no sound on this browser; the game plays silently */
  }
}

/* ------------------------------------------------------------ ambience --- */
/**
 * Recorded loops in public/audio/, made by ../art-pipeline/export_game_audio.py.
 * A name without a file falls back to the synthesized version below.
 */
const AMB_FILES = new Set(['bazaar', 'river', 'village', 'lane-1948']);
const MUSIC_FILES = new Set(['title', 'lori', 'lane-1948', 'bazaar', 'tanch', 'bridge']);
const audioUrl = (kind: string, name: string) => `${import.meta.env.BASE_URL}audio/${kind}/${name}.ogg`;

/** Loop a file into `bus`, fading in once loaded; stop() fades it out. */
function filePlayer(url: string, bus: ToneNS.ToneAudioNode, loop: boolean, fade: number) {
  let dead = false;
  const p = new Tone.Player({ url, loop, fadeIn: fade, fadeOut: fade, onload: () => !dead && p.start(), onerror: () => {} }).connect(bus);
  return {
    stop: () => {
      dead = true;
      try {
        if (p.state === 'started') p.stop();
      } catch {
        /* ignore */
      }
      setTimeout(() => p.dispose(), fade * 1000 + 200);
    },
  };
}

export function setAmbience(name: string, force = false) {
  if (name === ambName && !force) return;
  ambName = name;
  if (!ready) return;
  try {
    ambNodes?.stop();
    ambNodes = null;
    if (AMB_FILES.has(name)) ambNodes = filePlayer(audioUrl('amb', name), amb, true, 2);
    else if (name === 'river') ambNodes = river();
    else if (name === 'bazaar') ambNodes = bazaar();
    else if (name === 'village') ambNodes = village();
  } catch {
    /* keep playing silently */
  }
}

function fadeOutAll(nodes: ToneNS.ToneAudioNode[], gain: ToneNS.Gain, extra: () => void = () => {}) {
  return {
    stop: () => {
      gain.gain.rampTo(0, 1.2);
      setTimeout(() => {
        extra();
        nodes.forEach((n) => {
          try {
            (n as any).stop?.();
            n.dispose();
          } catch {
            /* ignore */
          }
        });
        gain.dispose();
      }, 1400);
    },
  };
}

function river() {
  const g = new Tone.Gain(0).connect(amb);
  g.gain.rampTo(1, 2);
  const n = new Tone.Noise('brown').start();
  const lp = new Tone.Filter(900, 'lowpass');
  const hp = new Tone.Filter(120, 'highpass');
  const lfo = new Tone.LFO(0.13, 0.55, 1).start();
  const v = new Tone.Gain(0.8);
  lfo.connect(v.gain);
  n.chain(hp, lp, v, g);
  const n2 = new Tone.Noise('white').start();
  const bp = new Tone.Filter({ frequency: 2600, type: 'bandpass', Q: 0.8 });
  const v2 = new Tone.Gain(0.06);
  n2.chain(bp, v2, g);
  return fadeOutAll([n, lp, hp, lfo, v, n2, bp, v2], g);
}

function bazaar() {
  const g = new Tone.Gain(0).connect(amb);
  g.gain.rampTo(1, 2);
  const n = new Tone.Noise('pink').start();
  const bp = new Tone.Filter({ frequency: 700, type: 'bandpass', Q: 1.2 });
  const flutter = new Tone.LFO(2.7, 0.15, 0.45).start();
  const v = new Tone.Gain(0.3);
  flutter.connect(v.gain);
  n.chain(bp, v, g);
  // tonga bells and the knife-sharpener now and then
  const bell = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.35, release: 0.2 }, harmonicity: 5.1, modulationIndex: 16, resonance: 3200, octaves: 1.2 }).connect(g);
  bell.volume.value = -26;
  const wheel = new Tone.Noise('white');
  const wf = new Tone.Filter({ frequency: 4200, type: 'bandpass', Q: 6 });
  const wg = new Tone.Gain(0);
  wheel.chain(wf, wg, g);
  wheel.start();
  let alive = true;
  const tick = () => {
    if (!alive) return;
    const r = Math.random();
    const t = Tone.now();
    if (r < 0.4) {
      for (let k = 0; k < 4; k++) bell.triggerAttackRelease(k % 2 ? 'C6' : 'D6', 0.08, t + k * 0.22);
    } else if (r < 0.65) {
      wg.gain.cancelScheduledValues(t);
      wg.gain.setValueAtTime(0, t);
      wg.gain.linearRampToValueAtTime(0.05, t + 0.3);
      wg.gain.linearRampToValueAtTime(0.0, t + 1.6);
    }
    setTimeout(tick, 3000 + Math.random() * 5000);
  };
  setTimeout(tick, 1500);
  return fadeOutAll([n, bp, flutter, v, bell, wheel, wf, wg], g, () => (alive = false));
}

function village() {
  const g = new Tone.Gain(0).connect(amb);
  g.gain.rampTo(1, 3);
  const n = new Tone.Noise('brown').start();
  const lp = new Tone.Filter(360, 'lowpass');
  const lfo = new Tone.LFO(0.07, 0.15, 0.6).start();
  const v = new Tone.Gain(0.5);
  lfo.connect(v.gain);
  n.chain(lp, v, g);
  const bird = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.08, sustain: 0, release: 0.05 } }).connect(g);
  bird.volume.value = -28;
  let alive = true;
  const chirp = () => {
    if (!alive) return;
    const t = Tone.now();
    const base = 2400 + Math.random() * 1400;
    for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) {
      bird.triggerAttackRelease(base + k * 180, 0.06, t + k * 0.11);
    }
    setTimeout(chirp, 2500 + Math.random() * 6000);
  };
  setTimeout(chirp, 2000);
  return fadeOutAll([n, lp, lfo, v, bird], g, () => (alive = false));
}

/* ----------------------------------------------------------------- music --- */
// Bhairavi on Sa = E: komal re, ga, dha, ni.
const SA = 64; // E4 (MIDI)
const SW: Record<string, number> = { S: 0, r: 1, g: 3, m: 5, P: 7, d: 8, n: 10, "S'": 12, ".n": -2, ".d": -4, ".P": -5 };
const note = (sw: string) => Tone.Frequency(SA + SW[sw], 'midi').toFrequency();

/** "Chann Tanch Da": refrain and one verse line, slow and free, ~0.62 s per beat. */
const LORI: [string, number][] = [
  ['P', 1], ['P', 1], ['d', 1], ['P', 0.5], ['m', 0.5], ['g', 2],
  ['m', 1], ['P', 1], ['m', 0.5], ['g', 0.5], ['r', 1], ['S', 3],
  ['g', 1], ['m', 1], ['P', 1], ['d', 0.5], ['n', 0.5], ['d', 2],
  ['P', 1], ['m', 0.5], ['g', 0.5], ['r', 1], ['g', 1], ['m', 3],
  ['S', 1], ['r', 1], ['g', 1], ['m', 1], ['g', 1], ['r', 1], ['S', 1], ['.n', 1],
  ['S', 1], ['r', 0.5], ['g', 0.5], ['m', 2], ['r', 1], ['S', 4],
];

function playLori(loop = false) {
  try {
    const beat = 0.62;
    const flute = new Tone.MonoSynth({
      oscillator: { type: 'triangle' },
      filter: { Q: 1, type: 'lowpass', rolloff: -12 },
      filterEnvelope: { attack: 0.06, decay: 0.3, sustain: 0.8, release: 0.6, baseFrequency: 900, octaves: 1.6 },
      envelope: { attack: 0.09, decay: 0.2, sustain: 0.75, release: 0.5 },
    });
    const vib = new Tone.Vibrato(5.2, 0.06);
    flute.chain(vib, music);
    flute.volume.value = -10;
    const breath = new Tone.Noise('pink');
    const bf = new Tone.Filter({ frequency: 1800, type: 'bandpass', Q: 1.5 });
    const bg = new Tone.Gain(0);
    breath.chain(bf, bg, music);
    breath.start();
    // harmonium drone on Sa and Pa, with a slow bellows swell
    const harm = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 14 } as any, envelope: { attack: 1.4, decay: 0.4, sustain: 0.9, release: 2.5 } });
    const hf = new Tone.Filter(1100, 'lowpass');
    const trem = new Tone.Tremolo(3.6, 0.18).start();
    harm.chain(hf, trem, music);
    harm.volume.value = -30;
    const now = Tone.now() + 0.2;
    harm.triggerAttack([Tone.Frequency(SA - 12, 'midi').toFrequency(), Tone.Frequency(SA - 5, 'midi').toFrequency()], now);
    let t = now + 1.2;
    const schedule = () => {
      for (const [sw, b] of LORI) {
        const d = b * beat;
        flute.triggerAttackRelease(note(sw), d * 0.95, t);
        bg.gain.setValueAtTime(0.02, t);
        bg.gain.linearRampToValueAtTime(0.0, t + 0.12);
        t += d;
      }
      t += beat * 2;
    };
    schedule();
    if (loop) schedule();
    const total = (t - now) * 1000;
    const stopper = setTimeout(() => stop(), total + 500);
    const stop = () => {
      clearTimeout(stopper);
      const n = Tone.now();
      harm.releaseAll(n);
      setTimeout(() => {
        [flute, vib, breath, bf, bg, harm, hf, trem].forEach((x) => {
          try {
            (x as any).stop?.();
            x.dispose();
          } catch {
            /* ignore */
          }
        });
      }, 3000);
      musicPart = null;
    };
    musicPart = { stop };
  } catch {
    /* silent */
  }
}

/** Crossfade to a scene's tune; '' fades to silence. The lullaby plays once, the rest loop. */
export function setMusic(name: string, force = false) {
  if (name === musicName && !force) return;
  musicName = name;
  if (!ready) return;
  musicPart?.stop();
  musicPart = null;
  try {
    if (MUSIC_FILES.has(name)) musicPart = filePlayer(audioUrl('music', name), musicDry, name !== 'lori', 2.5);
    else if (name === 'lori') playLori();
  } catch {
    /* silent */
  }
}

export function stopMusic() {
  setMusic('');
}

/* ------------------------------------------------------------------- sfx --- */
export function sfxPlay(kind: 'page' | 'stamp' | 'clue' | 'step' | 'ink' | 'wrong') {
  if (!ready) return;
  try {
    const t = Tone.now();
    if (kind === 'page') {
      const n = new Tone.Noise('pink').start(t).stop(t + 0.35);
      const f = new Tone.Filter({ frequency: 2500, type: 'bandpass', Q: 0.7 });
      const g = new Tone.Gain(0.25);
      n.chain(f, g, sfx);
      f.frequency.setValueAtTime(1200, t);
      f.frequency.exponentialRampToValueAtTime(4200, t + 0.3);
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      setTimeout(() => [n, f, g].forEach((x) => x.dispose()), 800);
    } else if (kind === 'stamp') {
      const m = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 3, envelope: { attack: 0.001, decay: 0.2, sustain: 0 } }).connect(sfx);
      m.volume.value = -6;
      m.triggerAttackRelease('C2', 0.12, t);
      setTimeout(() => m.dispose(), 800);
    } else if (kind === 'clue') {
      const s = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.005, decay: 0.6, sustain: 0, release: 0.4 } }).connect(sfx);
      s.volume.value = -14;
      s.triggerAttackRelease(note('P') * 2, 0.4, t);
      s.triggerAttackRelease(note("S'") * 2, 0.6, t + 0.16);
      setTimeout(() => s.dispose(), 1500);
    } else if (kind === 'step') {
      const m = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 1.5, envelope: { attack: 0.001, decay: 0.08, sustain: 0 } }).connect(sfx);
      m.volume.value = -24;
      m.triggerAttackRelease('A1', 0.05, t);
      setTimeout(() => m.dispose(), 500);
    } else if (kind === 'ink') {
      const n = new Tone.Noise('white').start(t).stop(t + 0.05);
      const f = new Tone.Filter(5000, 'highpass');
      const g = new Tone.Gain(0.08);
      n.chain(f, g, sfx);
      setTimeout(() => [n, f, g].forEach((x) => x.dispose()), 400);
    } else if (kind === 'wrong') {
      const s = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.2 } }).connect(sfx);
      s.volume.value = -18;
      s.triggerAttackRelease(note('r'), 0.25, t);
      s.triggerAttackRelease(note('S'), 0.3, t + 0.18);
      setTimeout(() => s.dispose(), 1200);
    }
  } catch {
    /* silent */
  }
}
