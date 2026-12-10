/**
 * The app shell. It builds the screen layers, runs the content scripts in
 * src/content/script.json, and connects the store, scenes, map, dialogue,
 * notebook, puzzles, audio and saves. Game rules stay in src/logic; this file
 * only decides what happens next on screen.
 */
import { h, rng, sleep } from '../core/dom';
import { Store, formatTime, type Action, type Era, type GameState } from '../core/store';
import { save, load } from '../core/save';
import { settings, updateSettings, onSettings } from '../core/settings';
import { cardFor } from '../core/lang';
import { SCENE_ART, artUrl } from '../art/scenes';
import { Dialogue, Toast } from './dialogue';
import { MapView } from './mapView';
import { openNotebook } from './notebook';
import { openMenu, toggleDebug } from './panels';
import { registerPuzzle, bodyPuzzle, footprintsPuzzle, currentPuzzle } from './puzzles';
import script from '../content/script.json';
import places from '../content/places.json';
import lori from '../content/lori.json';
import { unlockAudio, setAmbience, setMusic, stopMusic, sfxPlay } from '../audio/audio';

/* ------------------------------------------------------------ content --- */
type Cond = string | string[];
/** One script step. Which key it has decides what it does (see script.json "_help"). */
type Cmd = Record<string, any>;
interface Hotspot { id: string; label: string; x: number; y: number; w: number; h: number; cursor?: string; when?: Cond; do: Cmd[] }
interface Scene { title: string; art: string; era: Era; ambience?: string; music?: string; onEnter?: Cmd[]; onEnterFirst?: Cmd[]; hotspots: Hotspot[] }

const SCRIPT = script as unknown as { start: string; scenes: Record<string, Scene>; after: Record<string, Cmd[]> };
const PLACES = places as Record<string, { name: string; scene: string | null }>;
const LORI = lori as { title: string; refrain: { pa: string; en: string }; verses: { id: string; pa: string; en: string }[] };

/** A script step that moved the player elsewhere returns 'halt': the rest of the old script must not run. */
type Halt = 'halt' | void;

/** Hotspot boxes are in 1600 x 900 art pixels; the art is drawn 4% larger than the stage for parallax. */
const pct = (v: number, of: number) => `${((v / of) * 104 - 2).toFixed(3)}%`;
const size = (v: number, of: number) => `${((v / of) * 104).toFixed(3)}%`;

/* -------------------------------------------------------------- icons --- */
const ICON = {
  look: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="#cfd8d3" fill-opacity=".5" stroke="#b07a43" stroke-width="3.2"/><circle cx="16" cy="16" r="12.2" fill="none" stroke="#4a3424" stroke-width=".9"/><circle cx="16" cy="16" r="8.8" fill="none" stroke="#4a3424" stroke-width=".7" opacity=".6"/><path d="M11.5 12 q3 -3 7.5 -1.6" stroke="#fffaf0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/><path d="M24.6 24.6 L34 34" stroke="#4a3424" stroke-width="5" stroke-linecap="round"/><path d="M25 25 L27.6 27.6" stroke="#b07a43" stroke-width="5.6" stroke-linecap="round"/></svg>`,
  map: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 9 L14 5.5 L26 9 L36 5.5 L36 31 L26 34.5 L14 31 L4 34.5 Z" fill="#efe3c8" stroke="#4a3424" stroke-width="1.4" stroke-linejoin="round"/><path d="M4 9 L14 5.5 L14 31 L4 34.5 Z M26 9 L36 5.5 L36 31 L26 34.5 Z" fill="#4a3424" opacity=".1"/><path d="M14 5.5 L14 31 M26 9 L26 34.5" stroke="#4a3424" stroke-width=".9" opacity=".6"/><path d="M7 24 C 11 22, 12 14, 18 15 S 24 22, 28 20 S 32 16, 33 13" stroke="#8ea7a6" stroke-width="2.2" fill="none" opacity=".9"/><path d="M8 29 C 13 26, 17 27, 20 22 S 26 15, 30.5 12.5" stroke="#2c3a57" stroke-width="1.6" stroke-dasharray="1 2.6" stroke-linecap="round" fill="none"/><path d="M27.6 12.6 C 27.6 9.4, 33.4 9.2, 33.6 12.4 C 33.8 15.4, 27.8 15.8, 27.6 12.6 Z" fill="none" stroke="#a5432f" stroke-width="1.4"/></svg>`,
  notebook: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 5 H32 a2 2 0 0 1 2 2 V33 a2 2 0 0 1 -2 2 H11 Z" fill="#e8dcc0" stroke="#4a3424" stroke-width="1.1"/><path d="M12 8 H33 M12 11 H33" stroke="#4a3424" stroke-width=".5" opacity=".5"/><path d="M7 3.5 H29 a2 2 0 0 1 2 2 V31.5 a2 2 0 0 1 -2 2 H7 Z" fill="#3f5a44" stroke="#2a2119" stroke-width="1.3"/><path d="M7 3.5 V33.5" stroke="#263828" stroke-width="4.5"/><path d="M13.5 10 H25 V17 H13.5 Z" fill="#e8dcc0" opacity=".9"/><path d="M15 12.4 H23.5 M15 14.8 H21" stroke="#4a3424" stroke-width=".8"/><path d="M22 33.5 L22 39 L24.2 37.2 L26.4 39 L26.4 33.5" fill="#a5432f"/></svg>`,
  menu: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 23 L29 15.5 L36 19 L12 26.5 Z" fill="#c08a52" stroke="#4a3424" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 23 L5 28 L12 31.5 L12 26.5 Z" fill="#8a5a30" stroke="#4a3424" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 26.5 L36 19 L36 24 L12 31.5 Z" fill="#a06c3b" stroke="#4a3424" stroke-width="1.2" stroke-linejoin="round"/><path d="M11 22.6 L27 17.6" stroke="#4a3424" stroke-width=".8" opacity=".55"/><circle cx="20" cy="23.6" r="1" fill="#efe3c8" opacity=".8"/><path d="M8 15.5 L28.5 4.5" stroke="#5a4330" stroke-width="2" stroke-linecap="round"/><path d="M28.5 4.5 L32 2.8" stroke="#2c3a57" stroke-width="1.6" stroke-linecap="round"/><path d="M8 15.5 L6.6 16.3" stroke="#2c3a57" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  music: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 28 V9 L32 5 V24" fill="none" stroke="#4a3424" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="11.5" cy="28.5" rx="4.6" ry="3.6" fill="#4a3424"/><ellipse cx="28.5" cy="24.5" rx="4.6" ry="3.6" fill="#4a3424"/><path class="strike" d="M6 35 L35 6" stroke="#a5432f" stroke-width="3" stroke-linecap="round"/></svg>`,
};

/** A small tile of warm paper grain, laid over everything with multiply. */
function grainTexture(): string {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(n, n);
  const r = rng(1929);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 255 - Math.pow(r(), 3.6) * 90;
    img.data[i] = v;
    img.data[i + 1] = v * 0.965;
    img.data[i + 2] = v * 0.9;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // a few long fibres, the way rag paper has them
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#4a3424';
  for (let k = 0; k < 18; k++) {
    const x = r() * n, y = r() * n, a = r() * Math.PI;
    ctx.lineWidth = 0.6 + r() * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14 + 4, x + Math.cos(a) * 30, y + Math.sin(a) * 30);
    ctx.stroke();
  }
  return c.toDataURL('image/png');
}

/** Resolve on a click/advance key, or by itself after ms. Cleans up either way. */
function advanceOrTimeout(el: HTMLElement, ms: number): Promise<void> {
  return new Promise((resolve) => {
    let armed = false;
    const done = (e?: Event) => {
      if (e instanceof KeyboardEvent && ![' ', 'Enter', 'ArrowRight'].includes(e.key)) return;
      e?.preventDefault();
      clearTimeout(timer);
      clearTimeout(arm);
      if (armed) {
        el.removeEventListener('click', done);
        window.removeEventListener('keydown', done);
      }
      resolve();
    };
    const timer = setTimeout(done, ms);
    const arm = setTimeout(() => {
      armed = true;
      el.addEventListener('click', done);
      window.addEventListener('keydown', done);
    }, 120);
  });
}

/* ---------------------------------------------------------------- app --- */
export class App {
  private store = new Store();
  private dialogue = new Dialogue();
  private toast = new Toast();
  private map = new MapView(this.store);
  private sceneEl: HTMLElement = h('div.layer#scene');
  private stage: HTMLElement = h('div.stage');
  private hotspotsEl: HTMLElement = h('div.hotspots');
  private hud: HTMLElement = h('div.layer#hud.hidden');
  private slip: HTMLElement = h('div.slip');
  private overlay: HTMLElement = h('div.layer#overlay');
  private card: HTMLElement = h('div.layer#card');
  private loriEl: HTMLElement = h('div.layer#lori');
  private title: HTMLElement = h('div.layer#title');
  private tools = {
    look: this.tool('Look closely (L)', ICON.look, () => this.look()),
    map: this.tool('The map (M)', ICON.map, () => this.browseMap()),
    notebook: this.tool('Notebook (N)', ICON.notebook, () => this.notebook()),
    music: this.tool('Music on/off (U)', ICON.music, () => updateSettings({ musicOn: !settings().musicOn })),
    menu: this.tool("The munshi's box (Esc)", ICON.menu, () => this.menu()),
  };
  private scene: Scene | null = null;
  private sceneId = '';
  /** How many scripts/panels are running; while > 0 the player can't click hotspots or tools. */
  private busy = 0;
  /** Bumped on load, title and debug jumps so that an older script stops at its next step. */
  private epoch = 0;
  private knownClues = new Set<string>();
  private knownPlaces = new Set<string>();
  private depthEls: HTMLElement[] = [];
  private par = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };

  constructor(private root: HTMLElement) {}

  start() {
    this.stage.append(this.hotspotsEl);
    this.sceneEl.append(this.stage);
    this.sceneEl.addEventListener('pointermove', (e) => this.aim(e));
    this.hud.append(this.slip, h('div.tools', {}, Object.values(this.tools)));
    const showMusic = () => this.tools.music.classList.toggle('off', !settings().musicOn);
    showMusic();
    onSettings(showMusic);
    const grain = h('div.layer#paper-grain', { 'aria-hidden': 'true' });
    grain.style.backgroundImage = `url(${grainTexture()})`;
    this.root.append(this.sceneEl, this.hud, this.map.el, this.loriEl, this.dialogue.el, this.overlay, this.card, this.title, this.toast.el, grain);
    this.store.subscribe((s, a) => this.onAction(s, a));
    window.addEventListener('keydown', (e) => this.onKey(e));
    // browsers only allow sound after the first click or key press
    window.addEventListener('pointerdown', () => unlockAudio(), { once: true });
    window.addEventListener('keydown', () => unlockAudio(), { once: true });
    if (import.meta.env.DEV) (window as any).game = this; // for poking at state from the console
    this.showTitle();
  }

  private tool(label: string, icon: string, fn: () => void) {
    return h('button.tool', { title: label, 'aria-label': label, html: icon, onclick: fn }, h('span.lbl', {}, label.replace(/ \(.*\)$/, '')), h('span.dot'));
  }

  /* ------------------------------------------------------- title & end --- */
  private showTitle() {
    this.newEpoch();
    setMusic('title');
    setAmbience('');
    this.overlay.classList.remove('on');
    this.overlay.innerHTML = '';
    this.card.classList.remove('on');
    this.loriEl.classList.remove('on');
    this.dialogue.hide();
    this.map.close();
    this.hud.classList.add('hidden');
    const auto = load('auto');
    let armed = false;
    const begin = h('button.btn', {
      onclick: () => {
        // starting over replaces the autosave, so ask once when there is one
        if (auto && !armed) {
          armed = true;
          begin.textContent = 'Click again to start over';
          setTimeout(() => ((armed = false), (begin.textContent = 'Begin again')), 3500);
          return;
        }
        this.newGame();
      },
    }, auto ? 'Begin again' : 'Begin');
    this.title.innerHTML = '';
    this.title.append(
      h('div.bg', { style: { backgroundImage: `url(${artUrl('title')})` } }),
      h('div.veil'),
      h('div.t', {},
        h('div.kicker.print', {}, 'Rawalpindi · 1933'),
        h('h1', {}, 'The Rawalpindi Experiments'),
        h('div.urdu.alt', { lang: 'ur' }, 'دی راولپنڈی ایکسپیریمنٹس'),
        h('div.rule'),
        h('div.tag', {}, 'A murder in the monsoon, on the real 1929 map of the city'),
        h('div.menu', {},
          auto ? h('button.btn', { onclick: () => this.resume(auto.state) }, `Continue · ${auto.meta.dayLabel}, ${formatTime(auto.meta.time).split(',')[0]}`) : null,
          begin,
          h('button.btn.ghost', { onclick: () => this.menu() }, 'Saves & settings'),
        ),
      ),
      h('div.foot', {}, 'Survey of India, Rāwalpindi Guide Map, 1929 · Phase 1 slice · Space or click to read on'),
    );
    this.title.classList.add('on');
  }

  private hideTitle() {
    this.title.classList.remove('on');
  }

  private newGame() {
    unlockAudio();
    this.newEpoch();
    this.store.dispatch({ type: 'reset' });
    this.sceneId = '';
    this.hideTitle();
    this.play(() => this.enter(SCRIPT.start));
  }

  private resume(state: GameState) {
    unlockAudio();
    this.newEpoch();
    this.store.dispatch({ type: 'reset', state });
    this.hideTitle();
    const at = SCRIPT.scenes[state.location] ? state.location : SCRIPT.start;
    this.play(() => this.enter(at));
  }

  private async endCard() {
    stopMusic();
    save('auto', this.store.state);
    const P = this.store.state.puzzles;
    const row = (id: string, name: string) => {
      const p = P[id];
      const how = !p?.solved ? 'not solved' : p.hintsUsed ? `solved with ${p.hintsUsed} of Karam's thoughts` : 'solved without help';
      return h('tr', {}, h('td.print', {}, name), h('td.hand', {}, how));
    };
    await new Promise<void>((resolve) => {
      const close = (toTitle: boolean) => {
        this.card.classList.remove('on');
        resolve();
        if (toTitle) this.showTitle();
      };
      this.card.innerHTML = '';
      this.card.append(
        h('div.inner.end', {},
          h('div.kicker.print', {}, 'End of the Phase 1 slice'),
          h('h1', {}, 'II. Twelve Volumes'),
          h('div.rule'),
          h('div.sub', {}, 'continues at the reading room by Massey Gate'),
          h('h4.print', {}, 'How you solved it'),
          h('table.howsolved', {}, row('p01', 'Find Tanch'), row('p04', 'The body'), row('p05', 'The current'), row('p06', 'The footprints'), row('p03', 'The register')),
          h('div.menu', {},
            h('button.btn', { onclick: () => close(false) }, 'Keep looking around'),
            h('button.btn.ghost', { onclick: () => close(true) }, 'Back to the title page'),
          ),
        ),
      );
      this.card.classList.add('on');
    });
  }

  /* ------------------------------------------------------------ scenes --- */
  private async enter(id: string): Promise<Halt> {
    const sc = SCRIPT.scenes[id];
    if (!sc) return console.warn('No scene', id);
    const ep = this.epoch;
    this.dialogue.hide();
    await this.draw(id, sc);
    if (ep !== this.epoch) return 'halt';
    this.store.dispatch({ type: 'goto', location: id });
    // standing in a place's scene means standing at that place on the map
    const place = Object.keys(PLACES).find((k) => PLACES[k].scene === id);
    if (place && this.store.state.at !== place) this.store.dispatch({ type: 'travel', to: place, minutes: 0 });
    setAmbience(sc.ambience ?? '');
    setMusic(sc.music ?? '');
    this.hud.classList.remove('hidden');
    if (sc.onEnterFirst && !this.store.flag('visited:' + id)) {
      this.store.dispatch({ type: 'setFlag', key: 'visited:' + id, value: true });
      if ((await this.run(sc.onEnterFirst, ep)) === 'halt') return 'halt';
    }
    if (sc.onEnter) return this.run(sc.onEnter, ep);
  }

  private async draw(id: string, sc: Scene) {
    if (this.scene?.art !== sc.art || !this.stage.querySelector('.art')) {
      const fade = !!this.stage.querySelector('.art') && !settings().reduceMotion;
      if (fade) {
        this.stage.classList.add('out');
        await sleep(450);
      }
      this.stage.querySelector('.art')?.remove();
      this.stage.insertAdjacentHTML('afterbegin', SCENE_ART[sc.art]?.() ?? '');
      this.depthEls = [...this.stage.querySelectorAll<HTMLElement>('.art > .lyr')];
      this.par.x = this.par.y = 0;
      this.applyParallax();
    }
    this.scene = sc;
    this.sceneId = id;
    this.stage.dataset.scene = id;
    this.stage.dataset.era = sc.era;
    this.renderHotspots();
    this.updateSlip();
    // let the new art be painted before it fades in
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    this.stage.classList.remove('out');
  }

  private renderHotspots() {
    this.hotspotsEl.innerHTML = '';
    const sc = this.scene;
    if (!sc) return;
    for (const hs of sc.hotspots) {
      if (!this.test(hs.when)) continue;
      const seen = !!this.store.flag(`saw:${this.sceneId}.${hs.id}`);
      const cls = 'button.hotspot' + (hs.cursor === 'exit' ? '.exit' : '') + (seen ? '.seen' : '');
      this.hotspotsEl.append(
        h(cls as 'button', {
          type: 'button',
          'aria-label': hs.label,
          style: { left: pct(hs.x, 1600), top: pct(hs.y, 900), width: size(hs.w, 1600), height: size(hs.h, 900) },
          onclick: () => this.clickHotspot(hs),
        }, h('span.tag', {}, hs.label)),
      );
    }
  }

  private clickHotspot(hs: Hotspot) {
    if (this.busy) return;
    const key = `saw:${this.sceneId}.${hs.id}`;
    if (!this.store.flag(key)) this.store.dispatch({ type: 'setFlag', key, value: true });
    this.play(() => this.run(hs.do));
  }

  private updateSlip() {
    const s = this.store.state;
    this.slip.innerHTML = '';
    this.slip.append(h('b', {}, this.scene?.title ?? ''), h('span', {}, `${s.dayLabel} · ${formatTime(s.time)}`));
  }

  /** Reveal every hotspot for a moment, for players who can't find what to click. */
  private look() {
    if (this.busy || this.title.classList.contains('on')) return;
    sfxPlay('page');
    this.sceneEl.classList.add('reveal');
    setTimeout(() => this.sceneEl.classList.remove('reveal'), 2600);
  }

  /* ---------------------------------------------------------- parallax --- */
  private aim(e: PointerEvent) {
    if (settings().reduceMotion || !this.depthEls.length) return;
    const r = this.stage.getBoundingClientRect();
    this.par.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    this.par.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    if (!this.par.raf) this.par.raf = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    const p = this.par;
    p.x += (p.tx - p.x) * 0.07;
    p.y += (p.ty - p.y) * 0.07;
    this.applyParallax();
    p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.003 ? requestAnimationFrame(this.tick) : 0;
  };

  /** Each layer is its own composited element; moving it with `translate` needs no repaint. */
  private applyParallax() {
    const k = this.stage.clientWidth / 1600; // art pixels to screen pixels
    for (const el of this.depthEls) {
      const d = Number(el.dataset.depth) || 0;
      el.style.translate = `${(-this.par.x * d * 15 * k).toFixed(2)}px ${(-this.par.y * d * 8 * k).toFixed(2)}px`;
    }
  }

  /* ----------------------------------------------------------- scripts --- */
  /** Run something that must not be interrupted by hotspot or tool clicks. */
  private async play(fn: () => Promise<unknown>) {
    const ep = this.epoch;
    this.busy++;
    this.root.classList.add('busy');
    try {
      await fn();
    } catch (err) {
      console.error(err);
    } finally {
      if (ep === this.epoch) {
        this.busy--;
        if (!this.busy) {
          this.root.classList.remove('busy');
          this.dialogue.hide();
          this.renderHotspots();
          if (SCRIPT.scenes[this.store.state.location]) save('auto', this.store.state);
        }
      }
    }
  }

  private newEpoch() {
    this.epoch++;
    this.busy = 0;
    this.root.classList.remove('busy');
  }

  private async run(cmds: Cmd[], ep = this.epoch): Promise<Halt> {
    for (const c of cmds) {
      if (ep !== this.epoch) return 'halt';
      if ((await this.exec(c, ep)) === 'halt') return 'halt';
    }
  }

  private async exec(c: Cmd, ep: number): Promise<Halt> {
    const d = this.store.dispatch;
    if ('say' in c) return void (await this.dialogue.say(c.say, c as { text: string; ab?: string }));
    if ('if' in c) return this.run(this.test(c.if) ? c.then ?? [] : c.else ?? [], ep);
    if ('clue' in c) return void d({ type: 'addClue', id: c.clue });
    if ('place' in c) return void d({ type: 'learnPlace', id: c.place });
    if ('meet' in c) return void d({ type: 'meet', id: c.meet });
    if ('set' in c) return void d({ type: 'setFlag', key: c.set, value: c.value ?? true });
    if ('music' in c) return void setMusic(c.music === 'stop' ? '' : c.music);
    if ('chapter' in c) {
      const k = c.chapter;
      d({ type: 'setChapter', chapter: k.id, era: k.era, dayLabel: k.day });
      if (k.time != null) d({ type: 'setTime', time: k.time });
      return;
    }
    // everything below takes the whole screen, so the last line of dialogue goes away first
    this.dialogue.hide();
    if ('lori' in c) return this.sing(c.lori);
    if ('card' in c) return this.showCard(cardFor(c.card, settings().lang));
    if ('map' in c) return this.openMap(c.map);
    if ('puzzle' in c) return this.puzzle(c.puzzle, ep);
    if ('goto' in c) {
      await this.enter(c.goto);
      return 'halt';
    }
    if ('end' in c) {
      await this.endCard();
      return 'halt';
    }
    console.warn('Unknown script step', c);
  }

  /** 'flag:x', 'clue:x', 'place:x', 'person:x', 'solved:p04'; '!' negates; a list must all hold. */
  private test(c: Cond | undefined): boolean {
    if (c == null) return true;
    if (Array.isArray(c)) return c.every((x) => this.test(x));
    const neg = c.startsWith('!');
    const [kind, id] = (neg ? c.slice(1) : c).split(':');
    const s = this.store;
    const v =
      kind === 'flag' ? !!s.flag(id)
      : kind === 'clue' ? s.has('clues', id)
      : kind === 'place' ? s.has('places', id)
      : kind === 'person' ? s.has('people', id)
      : kind === 'solved' ? s.solved(id)
      : false;
    return neg ? !v : v;
  }

  private async showCard({ title, sub }: { title: string; sub?: string }) {
    this.card.innerHTML = '';
    this.card.append(h('div.inner', {}, h('h1', {}, title), h('div.rule'), sub ? h('div.sub', {}, sub) : null));
    this.card.classList.add('on');
    sfxPlay('page');
    await advanceOrTimeout(this.card, 4600);
    this.card.classList.remove('on');
    await sleep(settings().reduceMotion ? 0 : 800);
  }

  /** Masi's lullaby: the tune plays, and the words appear on screen. Nobody fakes her voice. */
  private async sing(id: string) {
    const v = LORI.verses.find((x) => x.id === id);
    if (!v) return;
    this.store.dispatch({ type: 'learnLori', id });
    const first = id === LORI.verses[0].id;
    const lines = (t: string) => t.split(' / ').map((l) => h('div', {}, l));
    const block = (pa: string, en: string, cls = '') => h(`div.verse${cls}` as 'div', {}, h('div.pa', {}, lines(pa)), h('div.en', {}, lines(en)));
    this.loriEl.innerHTML = '';
    this.loriEl.append(
      h('div.lori-card', {},
        h('div.lori-title.print', {}, LORI.title),
        first ? block(LORI.refrain.pa, LORI.refrain.en, '.refrain') : null,
        block(v.pa, v.en),
        h('div.more.hand', {}, 'click ▸'),
      ),
    );
    this.loriEl.classList.add('on');
    await advanceOrTimeout(this.loriEl, first ? 12000 : 8500);
    this.loriEl.classList.remove('on');
    await sleep(settings().reduceMotion ? 0 : 500);
  }

  /* --------------------------------------------------------------- map --- */
  private async openMap(o: { mode: 'findTanch' | 'travel' | 'browse'; hint?: string }): Promise<Halt> {
    const r = await this.map.open({ mode: o.mode, hint: o.hint });
    if (r.kind === 'travel') return this.travelTo(r.to);
  }

  private async travelTo(placeId: string): Promise<Halt> {
    const sc = PLACES[placeId]?.scene;
    if (!sc || sc === this.sceneId) return;
    await this.enter(sc);
    return 'halt';
  }

  private browseMap() {
    if (this.busy || !this.store.state.places.length || this.store.state.era !== '1933') return;
    this.play(async () => {
      const r = await this.map.open({ mode: 'browse' });
      if (r.kind === 'travel') await this.travelTo(r.to);
    });
  }

  /* ----------------------------------------------------------- puzzles --- */
  private async puzzle(id: string, ep: number): Promise<Halt> {
    const o = this.overlay;
    const solved =
      id === 'p03' ? await registerPuzzle(this.store, o)
      : id === 'p04' ? await bodyPuzzle(this.store, o)
      : id === 'p05' ? await currentPuzzle(this.store, this.map, (t) => this.thought(t))
      : id === 'p06' ? await footprintsPuzzle(this.store, o)
      : false;
    this.renderHotspots();
    if (solved && SCRIPT.after[id]) return this.run(SCRIPT.after[id], ep);
  }

  private async thought(text: string) {
    await this.dialogue.say('think', text);
    this.dialogue.hide();
  }

  /* ------------------------------------------------------------ panels --- */
  private notebook() {
    if (this.busy) return;
    this.tools.notebook.classList.remove('new');
    this.play(() => openNotebook(this.store, this.overlay));
  }

  private menu() {
    if (this.busy) return;
    this.play(() => openMenu(this.store, this.overlay, (s) => this.resume(s), () => this.showTitle()));
  }

  /* ------------------------------------------------------ store & keys --- */
  private onAction(s: GameState, a: Action) {
    if (a.type === 'reset') {
      this.knownClues = new Set(s.clues);
      this.knownPlaces = new Set(s.places);
      this.tools.notebook.classList.remove('new');
    } else if (a.type === 'addClue' && !this.knownClues.has(a.id)) {
      this.knownClues.add(a.id);
      this.toast.clue(a.id);
      this.tools.notebook.classList.add('new');
    } else if (a.type === 'learnPlace' && !this.knownPlaces.has(a.id)) {
      this.knownPlaces.add(a.id);
      if (PLACES[a.id]) this.toast.note(PLACES[a.id].name, 'Inked on my map');
    }
    this.updateSlip();
  }

  private onKey(e: KeyboardEvent) {
    if (e.key === '`') {
      toggleDebug(this.store, {
        goto: (id) => this.debugJump(() => this.enter(id)),
        puzzle: (id) => this.debugJump(() => this.puzzle(id, this.epoch)),
        map: () => this.debugJump(async () => {
          const r = await this.map.open({ mode: 'browse' });
          if (r.kind === 'travel') await this.travelTo(r.to);
        }),
      });
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === 'Escape' && this.overlay.classList.contains('on')) {
      this.overlay.querySelector<HTMLButtonElement>('.panel > .close')?.click();
      return;
    }
    // the music switch works everywhere, even mid-dialogue or on the title page
    if (e.key.toLowerCase() === 'u' && !(e.target instanceof HTMLInputElement)) return void updateSettings({ musicOn: !settings().musicOn });
    if (this.busy || this.title.classList.contains('on') || this.map.isOpen) return;
    const k = e.key.toLowerCase();
    if (k === 'n') this.notebook();
    else if (k === 'm') this.browseMap();
    else if (k === 'l') this.look();
    else if (e.key === 'Escape') this.menu();
  }

  /** Debug menu jumps cancel whatever was running. */
  private debugJump(fn: () => Promise<unknown>) {
    this.newEpoch();
    this.overlay.classList.remove('on');
    this.overlay.innerHTML = '';
    this.card.classList.remove('on');
    this.loriEl.classList.remove('on');
    this.map.close();
    this.dialogue.hide();
    this.hideTitle();
    this.hud.classList.remove('hidden');
    document.querySelector('.debug')?.remove();
    this.play(fn);
  }
}
