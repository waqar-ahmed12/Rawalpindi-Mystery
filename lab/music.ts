/**
 * The lab's music: the same lullaby, "Chann Tanch Da" (close to Bhairavi, Sa on E),
 * arranged five ways, all synthesized with Tone.js. No synthetic voices.
 * The bazaar ambience plays under every option with its own volume.
 */
import type * as ToneNS from 'tone';

export type TuneId = 'A' | 'B' | 'C' | 'D' | 'E';
export const TUNES: [TuneId, string][] = [
  ['A', 'Current: flute and harmonium'],
  ['B', 'Classical: sarangi and tanpura'],
  ['C', '1933 gramophone record'],
  ['D', 'Punjabi folk: algoza and dholak'],
  ['E', 'Film score: piano and strings'],
];

let Tone: typeof ToneNS;
let starting: Promise<void> | null = null;
let musicBus: ToneNS.Volume, ambBus: ToneNS.Volume;
let current: { stop: () => void } | null = null;
export const volumes = { music: 0.75, ambience: 0.45 };
const db = (v: number) => (v <= 0.001 ? -Infinity : 20 * Math.log10(v));

export const started = () => !!musicBus;

export function start(): Promise<void> {
  return (starting ??= (async () => {
    Tone = await import('tone');
    await Tone.start();
    musicBus = new Tone.Volume(db(volumes.music)).toDestination();
    ambBus = new Tone.Volume(db(volumes.ambience)).toDestination();
    bazaar(ambBus);
  })());
}

export function setVolume(which: 'music' | 'ambience', v: number) {
  volumes[which] = v;
  if (!musicBus) return;
  (which === 'music' ? musicBus : ambBus).volume.rampTo(db(v), 0.2);
}

/* ---- the melody ---- */
const SA = 64; // E4
const SW: Record<string, number> = { S: 0, r: 1, g: 3, m: 5, P: 7, d: 8, n: 10, "S'": 12, '.n': -2 };
const LORI: [string, number][] = [
  ['P', 1], ['P', 1], ['d', 1], ['P', 0.5], ['m', 0.5], ['g', 2],
  ['m', 1], ['P', 1], ['m', 0.5], ['g', 0.5], ['r', 1], ['S', 3],
  ['g', 1], ['m', 1], ['P', 1], ['d', 0.5], ['n', 0.5], ['d', 2],
  ['P', 1], ['m', 0.5], ['g', 0.5], ['r', 1], ['g', 1], ['m', 3],
  ['S', 1], ['r', 1], ['g', 1], ['m', 1], ['g', 1], ['r', 1], ['S', 1], ['.n', 1],
  ['S', 1], ['r', 0.5], ['g', 0.5], ['m', 2], ['r', 1], ['S', 4],
];
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
interface Note { time: number; beats: number; dur: number; midi: number }
/** The tune as timed notes (seconds), plus a rest at the end, and its total length. */
function melody(beat: number, octave = 0, restBeats = 2): { notes: Note[]; length: number } {
  let t = 0;
  const notes = LORI.map(([sw, b]) => {
    const n = { time: t, beats: b, dur: b * beat, midi: SA + SW[sw] + 12 * octave };
    t += b * beat;
    return n;
  });
  return { notes, length: t + restBeats * beat };
}

/* ---- switching ---- */
/** Levelling, measured: each arrangement comes out about as loud as A, so none wins just by being louder. */
const TRIM: Record<TuneId, number> = { A: 1, B: 1.45, C: 1.95, D: 1.9, E: 6.2 };

export function play(id: TuneId | null) {
  if (!musicBus) return;
  current?.stop();
  current = null;
  const tr = Tone.getTransport();
  tr.stop();
  tr.cancel();
  tr.position = 0;
  if (!id) return;
  const out = new Tone.Gain(0).connect(musicBus);
  out.gain.rampTo(TRIM[id], 0.4);
  const nodes: ToneNS.ToneAudioNode[] = [out];
  const keep = <T extends ToneNS.ToneAudioNode>(n: T) => (nodes.push(n), n);
  const parts: (ToneNS.Part | ToneNS.Loop)[] = [];
  ({ A: tuneA, B: tuneB, C: tuneC, D: tuneD, E: tuneE })[id](out, keep, parts);
  tr.start('+0.05');
  current = {
    stop() {
      out.gain.rampTo(0, 0.25);
      const ps = parts.splice(0);
      ps.forEach((p) => (p.mute = true));
      setTimeout(() => {
        ps.forEach((p) => p.dispose());
        nodes.forEach((n) => {
          try {
            (n as any).stop?.();
            n.dispose();
          } catch {
            /* already gone */
          }
        });
      }, 600);
    },
  };
}

type Keep = <T extends ToneNS.ToneAudioNode>(n: T) => T;
type Parts = (ToneNS.Part | ToneNS.Loop)[];

/** Play the melody on a voice, looping. */
function loopMelody(parts: Parts, m: { notes: Note[]; length: number }, each: (time: number, n: Note) => void) {
  const p = new Tone.Part<Note>((time, n) => each(time, n), m.notes.map((n) => ({ ...n })));
  p.loop = true;
  p.loopEnd = m.length;
  p.start(0);
  parts.push(p);
}

/** A tanpura: Pa, Sa, Sa, low Sa, round and round, each string ringing and buzzing. */
function tanpura(out: ToneNS.InputNode, keep: Keep, parts: Parts, level: number, step = 0.95) {
  const verb = keep(new Tone.Reverb({ decay: 5, wet: 0.4 })).connect(out);
  const shimmer = keep(new Tone.AutoFilter({ frequency: 0.18, baseFrequency: 500, octaves: 2.6, type: 'sine' }).start()).connect(verb);
  const str = keep(new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1.001, modulationIndex: 3.5,
    envelope: { attack: 0.004, decay: 3.2, sustain: 0.18, release: 3 },
    modulationEnvelope: { attack: 0.3, decay: 2.4, sustain: 0.5, release: 2 },
  } as any)).connect(shimmer);
  str.volume.value = db(level);
  const cycle = [SA - 17, SA - 12, SA - 12, SA - 24];
  let k = 0;
  const loop = new Tone.Loop((time) => str.triggerAttackRelease(hz(cycle[k++ % 4]), step * 3.6, time, 0.7), step).start(0);
  parts.push(loop);
}

/* ---- A. the current one: bansuri-like flute over a harmonium drone ---- */
function tuneA(out: ToneNS.InputNode, keep: Keep, parts: Parts) {
  const verb = keep(new Tone.Reverb({ decay: 3.2, wet: 0.28 })).connect(out);
  const vib = keep(new Tone.Vibrato(5.2, 0.06)).connect(verb);
  const flute = keep(new Tone.MonoSynth({
    oscillator: { type: 'triangle' }, filter: { Q: 1, type: 'lowpass', rolloff: -12 },
    filterEnvelope: { attack: 0.06, decay: 0.3, sustain: 0.8, release: 0.6, baseFrequency: 900, octaves: 1.6 },
    envelope: { attack: 0.09, decay: 0.2, sustain: 0.75, release: 0.5 },
  })).connect(vib);
  flute.volume.value = -10;
  const breathGain = keep(new Tone.Gain(0)).connect(verb);
  keep(new Tone.Noise('pink').start()).chain(keep(new Tone.Filter({ frequency: 1800, type: 'bandpass', Q: 1.5 })), breathGain);
  const trem = keep(new Tone.Tremolo(3.6, 0.18).start()).connect(verb);
  const harm = keep(new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 14 } as any, envelope: { attack: 1.4, decay: 0.4, sustain: 0.9, release: 2.5 } }));
  harm.chain(keep(new Tone.Filter(1100, 'lowpass')), trem);
  harm.volume.value = -30;
  harm.triggerAttack([hz(SA - 12), hz(SA - 5)], Tone.now() + 0.1);
  loopMelody(parts, melody(0.62), (time, n) => {
    flute.triggerAttackRelease(hz(n.midi), n.dur * 0.95, time);
    breathGain.gain.setValueAtTime(0.02, time);
    breathGain.gain.linearRampToValueAtTime(0, time + 0.12);
  });
}

/* ---- B. classical and sombre: a bowed, sarangi-like tone over a tanpura, slow, notes held and sliding ---- */
function tuneB(out: ToneNS.InputNode, keep: Keep, parts: Parts) {
  const verb = keep(new Tone.Reverb({ decay: 4.5, wet: 0.34 })).connect(out);
  const vib = keep(new Tone.Vibrato(4.4, 0.1)).connect(verb);
  const body2 = keep(new Tone.Filter({ type: 'peaking', frequency: 1650, Q: 2.5, gain: 5 })).connect(vib);
  const body1 = keep(new Tone.Filter({ type: 'peaking', frequency: 820, Q: 2, gain: 7 })).connect(body2);
  const sarangi = keep(new Tone.MonoSynth({
    portamento: 0.16,
    oscillator: { type: 'fatsawtooth', count: 3, spread: 12 } as any,
    envelope: { attack: 0.3, decay: 0.3, sustain: 0.85, release: 0.9 },
    filter: { type: 'lowpass', Q: 1.5, rolloff: -24 },
    filterEnvelope: { attack: 0.45, decay: 0.6, sustain: 0.7, release: 1, baseFrequency: 520, octaves: 2.4 },
  })).connect(body1);
  sarangi.volume.value = -15;
  // the bow's rosin: a little breath of noise under the tone
  keep(new Tone.Noise('pink').start()).chain(keep(new Tone.Filter({ frequency: 2800, type: 'bandpass', Q: 1 })), keep(new Tone.Gain(0.012)), verb);
  tanpura(out, keep, parts, 0.32, 1.05);
  const m = melody(0.98, 0, 3);
  loopMelody(parts, m, (time, n) => sarangi.triggerAttackRelease(hz(n.midi), n.dur * 1.02, time));
}

/* ---- C. a 1933 gramophone record: harmonium, flute, soft tabla; thin, crackling, wobbling ---- */
function tuneC(out: ToneNS.InputNode, keep: Keep, parts: Parts) {
  // the record: a narrow band, a little grit, the turntable's wow and flutter
  const wow = keep(new Tone.Vibrato(0.55, 0.14)).connect(out);
  const flutter = keep(new Tone.Vibrato(8.5, 0.025)).connect(wow);
  const grit = keep(new Tone.Distortion(0.08)).connect(flutter);
  const low = keep(new Tone.Filter(3300, 'lowpass', -24)).connect(grit);
  const band = keep(new Tone.Filter(330, 'highpass', -24)).connect(low);
  const room = keep(new Tone.Reverb({ decay: 1.2, wet: 0.12 })).connect(band);
  // surface noise and crackle, inside the same narrow band
  keep(new Tone.Noise('white').start()).chain(keep(new Tone.Filter(2400, 'highpass')), keep(new Tone.Gain(0.008)), band);
  const click = keep(new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.0005, decay: 0.006, sustain: 0 } })).connect(band);
  click.volume.value = -12;
  parts.push(new Tone.Loop((time) => Math.random() < 0.22 && click.triggerAttackRelease(0.004, time, 0.3 + Math.random() * 0.7), 0.045).start(0));
  // harmonium on the tune, a flute an octave above, a drone
  const trem = keep(new Tone.Tremolo(4.2, 0.22).start()).connect(room);
  const reed = keep(new Tone.MonoSynth({ oscillator: { type: 'fatsawtooth', count: 2, spread: 9 } as any, filter: { type: 'lowpass', Q: 1 }, filterEnvelope: { attack: 0.05, decay: 0.2, sustain: 0.9, release: 0.4, baseFrequency: 1300, octaves: 1 }, envelope: { attack: 0.05, decay: 0.2, sustain: 0.85, release: 0.3 } })).connect(trem);
  reed.volume.value = -14;
  const flute = keep(new Tone.MonoSynth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.06, decay: 0.2, sustain: 0.7, release: 0.4 }, filterEnvelope: { baseFrequency: 1600, octaves: 1 } })).connect(keep(new Tone.Vibrato(5.5, 0.05)).connect(room));
  flute.volume.value = -21;
  const drone = keep(new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 2, spread: 10 } as any, envelope: { attack: 1, release: 2, sustain: 1, decay: 0.1 } })).connect(trem);
  drone.volume.value = -30;
  drone.triggerAttack([hz(SA - 12), hz(SA - 5)], Tone.now() + 0.1);
  const beat = 0.5;
  loopMelody(parts, melody(beat), (time, n) => {
    reed.triggerAttackRelease(hz(n.midi), n.dur * 0.92, time);
    flute.triggerAttackRelease(hz(n.midi + 12), n.dur * 0.85, time);
  });
  // tabla in rupak, seven beats: tin tin na | dhi na | dhi na
  const dayan = keep(new Tone.MembraneSynth({ pitchDecay: 0.008, octaves: 1.1, envelope: { attack: 0.001, decay: 0.22, sustain: 0 } })).connect(room);
  dayan.volume.value = -16;
  const bayan = keep(new Tone.MembraneSynth({ pitchDecay: 0.09, octaves: 2.5, envelope: { attack: 0.001, decay: 0.45, sustain: 0 } })).connect(room);
  bayan.volume.value = -14;
  const bols = ['tin', 'tin', 'na', 'dhi', 'na', 'dhi', 'na'];
  let k = 0;
  parts.push(new Tone.Loop((time) => {
    const b = bols[k++ % 7];
    dayan.triggerAttackRelease(hz(b === 'tin' ? SA + 12 : SA + 7), 0.1, time, b === 'na' ? 0.9 : 0.6);
    if (b === 'dhi') bayan.triggerAttackRelease(hz(SA - 22), 0.3, time, 0.8);
  }, beat).start(0));
}

/* ---- D. Punjabi folk: an algoza (two flutes, one on the tune, one holding Sa) with a soft dholak ---- */
function tuneD(out: ToneNS.InputNode, keep: Keep, parts: Parts) {
  const verb = keep(new Tone.Reverb({ decay: 1.6, wet: 0.16 })).connect(out);
  const pipe = () => keep(new Tone.MonoSynth({
    oscillator: { type: 'fattriangle', count: 2, spread: 7 } as any,
    filter: { type: 'lowpass', Q: 2 }, filterEnvelope: { attack: 0.02, decay: 0.2, sustain: 0.8, release: 0.2, baseFrequency: 2200, octaves: 1.2 },
    envelope: { attack: 0.025, decay: 0.12, sustain: 0.8, release: 0.12 },
  }));
  const vib = keep(new Tone.Vibrato(6.3, 0.05)).connect(verb);
  const tune = pipe().connect(vib);
  tune.volume.value = -12;
  const hold = pipe().connect(keep(new Tone.Vibrato(5.8, 0.03)).connect(verb));
  hold.volume.value = -19;
  hold.detune.value = 8; // two pipes never quite agree: that is the algoza's shimmer
  const breath = keep(new Tone.Gain(0)).connect(verb);
  keep(new Tone.Noise('pink').start()).chain(keep(new Tone.Filter({ frequency: 3200, type: 'bandpass', Q: 1.2 })), breath);
  const beat = 0.42;
  const m = melody(beat, 1, 2);
  loopMelody(parts, m, (time, n) => {
    // a quick turn from the note above before the long notes
    if (n.beats >= 2) tune.triggerAttackRelease(hz(n.midi + 2), 0.06, time);
    tune.triggerAttackRelease(hz(n.midi), n.dur * 0.9, time + (n.beats >= 2 ? 0.06 : 0));
    breath.gain.setValueAtTime(0.035, time);
    breath.gain.linearRampToValueAtTime(0, time + 0.08);
  });
  parts.push(new Tone.Loop((time) => hold.triggerAttackRelease(hz(SA + 12), beat * 3.9, time), beat * 4).start(0));
  // dholak: the low dagga and the bright slap, a bouncing chaal
  const dagga = keep(new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 4, envelope: { attack: 0.001, decay: 0.42, sustain: 0 } })).connect(verb);
  dagga.volume.value = -13;
  const thapi = keep(new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 1.4, envelope: { attack: 0.001, decay: 0.1, sustain: 0 } })).connect(verb);
  thapi.volume.value = -17;
  const pattern = ['D', '', '', 't', 'D', '', 't', ''];
  let k = 0;
  parts.push(new Tone.Loop((time) => {
    const s = pattern[k++ % 8];
    if (s === 'D') dagga.triggerAttackRelease(hz(SA - 31), 0.3, time);
    if (s === 't') thapi.triggerAttackRelease(hz(SA - 2), 0.08, time, 0.8);
  }, beat / 2).start(0));
}

/* ---- E. a film score: soft piano on the tune, a string pad, a tanpura underneath ---- */
function tuneE(out: ToneNS.InputNode, keep: Keep, parts: Parts) {
  const verb = keep(new Tone.Reverb({ decay: 6, wet: 0.42 })).connect(out);
  const piano = keep(new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2, modulationIndex: 1.4,
    oscillator: { type: 'sine' }, modulation: { type: 'sine' },
    envelope: { attack: 0.004, decay: 2.4, sustain: 0.02, release: 1.6 },
    modulationEnvelope: { attack: 0.002, decay: 0.5, sustain: 0, release: 0.4 },
  } as any)).connect(keep(new Tone.Filter(2600, 'lowpass')).connect(verb));
  piano.volume.value = -11;
  const pad = keep(new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 22 } as any, envelope: { attack: 2.2, decay: 1, sustain: 0.8, release: 4 } }));
  pad.chain(keep(new Tone.Filter(1250, 'lowpass')), keep(new Tone.Chorus(1.2, 3.5, 0.5).start()), verb);
  pad.volume.value = -27;
  tanpura(out, keep, parts, 0.18, 1.1);
  const beat = 0.8;
  const m = melody(beat, 1, 3);
  loopMelody(parts, m, (time, n) => piano.triggerAttackRelease(hz(n.midi), Math.max(0.5, n.dur), time, 0.6));
  // one chord for each line of the song: E minor, C, A minor, F (the komal re), E minor, E minor
  const N = (name: string) => Tone.Frequency(name).toFrequency();
  const chords: [number, string[]][] = [[0, ['E2', 'B2', 'G3', 'B3']], [6, ['C2', 'G2', 'E3', 'G3']], [13, ['A1', 'E2', 'C3', 'E3']], [19, ['F2', 'C3', 'A3', 'C4']], [26, ['E2', 'B2', 'G3', 'B3']], [34, ['E2', 'B2', 'E3', 'G3']]];
  const ends = [6, 13, 19, 26, 34, 46];
  const p = new Tone.Part<{ time: number; notes: string[]; dur: number }>((time, c) => {
    pad.triggerAttackRelease(c.notes.map(N), c.dur, time, 0.5);
    piano.triggerAttackRelease(N(c.notes[0]), 3, time, 0.35);
  }, chords.map(([b, notes], i) => ({ time: b * beat, notes, dur: (ends[i] - b) * beat })));
  p.loop = true;
  p.loopEnd = m.length;
  p.start(0);
  parts.push(p);
}

/* ---- the bazaar, under everything: the street's murmur, tonga bells, the sharpener's wheel ---- */
function bazaar(out: ToneNS.InputNode) {
  const g = new Tone.Gain(0).connect(out);
  g.gain.rampTo(1, 2);
  const murmur = new Tone.Gain(0.3);
  new Tone.Noise('pink').start().chain(new Tone.Filter({ frequency: 700, type: 'bandpass', Q: 1.2 }), murmur, g);
  new Tone.LFO(2.7, 0.15, 0.45).start().connect(murmur.gain);
  const bell = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.35, release: 0.2 }, harmonicity: 5.1, modulationIndex: 16, resonance: 3200, octaves: 1.2 }).connect(g);
  bell.volume.value = -26;
  const wheel = new Tone.Gain(0);
  new Tone.Noise('white').start().chain(new Tone.Filter({ frequency: 4200, type: 'bandpass', Q: 6 }), wheel, g);
  const tick = () => {
    const r = Math.random();
    const t = Tone.now();
    if (r < 0.4) for (let k = 0; k < 4; k++) bell.triggerAttackRelease(k % 2 ? 'C6' : 'D6', 0.08, t + k * 0.22);
    else if (r < 0.65) {
      wheel.gain.cancelScheduledValues(t);
      wheel.gain.setValueAtTime(0, t);
      wheel.gain.linearRampToValueAtTime(0.05, t + 0.3);
      wheel.gain.linearRampToValueAtTime(0, t + 1.6);
    }
    setTimeout(tick, 3000 + Math.random() * 5000);
  };
  setTimeout(tick, 1200);
}

/** For checking from a script: the loudest and the average level (dB) reaching the speakers over ms. */
export async function measure(ms: number): Promise<{ peak: number; avg: number }> {
  const meter = new Tone.Meter({ smoothing: 0 });
  Tone.getDestination().connect(meter);
  let peak = -Infinity, sum = 0, n = 0;
  await new Promise<void>((done) => {
    const id = setInterval(() => {
      const v = meter.getValue() as number;
      if (Number.isFinite(v)) { peak = Math.max(peak, v); sum += v; n++; }
    }, 50);
    setTimeout(() => (clearInterval(id), done()), ms);
  });
  meter.dispose();
  return { peak, avg: n ? sum / n : -Infinity };
}
