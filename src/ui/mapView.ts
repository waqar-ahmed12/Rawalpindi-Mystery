/**
 * The 1929 Survey of India map as Karam's own copy: a canvas tile viewer over
 * the 4-level WebP pyramid in public/map, with Karam's ink on top (circles for
 * places he knows, dotted lines for roads he has walked), a time-of-day wash,
 * and hover readings of the printed labels from research/gazetteer.json.
 */
import { h } from '../core/dom';
import type { Store } from '../core/store';
import { formatTime } from '../core/store';
import places from '../content/places.json';
import routes from '../content/routes.json';
import gazetteer from '../../research/gazetteer.json';
import { aboutMinutes, minutes, pointAt, type Pt } from '../logic/travel';
import { isTanch, ENTRY_POINTS, type EntryPoint } from '../logic/puzzles';
import { sfxPlay } from '../audio/audio';
import { settings } from '../core/settings';

type PlaceId = keyof typeof places;
const PLACES = places as Record<string, any>;
const ROUTES = routes as unknown as Record<string, { points: Pt[] }>;

interface Pyramid {
  tileSize: number;
  width: number;
  height: number;
  levels: { level: number; width: number; height: number; cols: number; rows: number }[];
}

export type MapResult =
  | { kind: 'travel'; to: string }
  | { kind: 'found' }
  | { kind: 'entry'; point: EntryPoint }
  | { kind: 'closed' };

export interface MapOpenOpts {
  mode: 'browse' | 'travel' | 'findTanch' | 'entryPoint';
  hint?: string;
  focus?: [number, number, number];
  onEntryPick?: (p: EntryPoint) => Promise<boolean>; // return true to close
}

const LABELS = (gazetteer as any).places.filter((p: any) => p.confidence !== 'uncertain' || p.source === 'derived');

export class MapView {
  el: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private banner: HTMLElement;
  private tip: HTMLElement;
  private card: HTMLElement;
  private pyr: Pyramid | null = null;
  private tiles = new Map<string, HTMLImageElement>();
  private cam = { x: 3100, y: 2300, z: 0.25 };
  private target: { x: number; y: number; z: number } | null = null;
  private vel = { x: 0, y: 0 };
  private dirty = true;
  private raf = 0;
  private mode: MapOpenOpts = { mode: 'browse' };
  private resolve: ((r: MapResult) => void) | null = null;
  private drag: { x: number; y: number; cx: number; cy: number; moved: boolean; t: number } | null = null;
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch: { d: number; z: number } | null = null;
  private hover: { kind: 'place' | 'entry' | 'label'; id: string } | null = null;
  private walking: { pts: Pt[]; t0: number; dur: number; done: () => void } | null = null;
  private flash: { x: number; y: number; t0: number } | null = null;
  private wrongMsg = 0;

  constructor(private store: Store, private base = './map/') {
    this.canvas = h('canvas', { 'aria-label': 'Rawalpindi Guide Map, 1929' });
    this.ctx = this.canvas.getContext('2d')!;
    this.banner = h('div.map-banner.hand');
    this.tip = h('div.map-tip');
    this.card = h('div.map-card');
    const zoomIn = h('button.tool.zoom', { title: 'Zoom in (+)', onclick: () => this.zoomBy(1.6) }, '+');
    const zoomOut = h('button.tool.zoom', { title: 'Zoom out (−)', onclick: () => this.zoomBy(1 / 1.6) }, '−');
    const close = h('button.btn.small.map-close', { onclick: () => this.finish({ kind: 'closed' }) }, 'Fold the map');
    this.el = h(
      'div.layer#map',
      { style: { display: 'none' } },
      this.canvas,
      h('div.map-folds'),
      this.banner,
      h('div.map-zoom', {}, zoomIn, zoomOut),
      close,
      this.tip,
      this.card,
      h('div.map-credit.print', {}, 'Survey of India · Rāwalpindi Guide Map · 1929 · 3 inches to a mile · John R. Borchert Map Library, University of Minnesota'),
    );
    this.bind();
    // the ink shows the store (places, roads walked, clues, time), so redraw when it changes
    store.subscribe(() => (this.dirty = true));
    fetch(this.base + 'pyramid.json')
      .then((r) => r.json())
      .then((p: Pyramid) => {
        this.pyr = p;
        // preload the lowest level so there is always something under the detail
        const top = p.levels[p.levels.length - 1];
        for (let r = 0; r < top.rows; r++) for (let c = 0; c < top.cols; c++) this.tile(top.level, c, r);
        this.dirty = true;
      })
      .catch(() => {
        this.banner.textContent = 'The map could not be loaded.';
      });
    window.addEventListener('resize', () => {
      this.resize();
    });
  }

  get isOpen() {
    return this.el.style.display !== 'none';
  }

  open(opts: MapOpenOpts): Promise<MapResult> {
    this.mode = opts;
    this.el.style.display = 'block';
    // only the tutorial must be finished; a walk or a puzzle can be put aside
    this.el.classList.toggle('closable', opts.mode !== 'findTanch');
    this.card.style.display = 'none';
    this.resize();
    const s = this.store.state;
    const here = PLACES[s.at];
    const W = this.canvas.clientWidth || 1600;
    const fit = Math.min(W / 5853, (this.canvas.clientHeight || 900) / 4048);
    if (opts.focus) this.cam = { x: opts.focus[0], y: opts.focus[1], z: opts.focus[2] };
    else if (opts.mode === 'findTanch') this.cam = { x: 3000, y: 2200, z: fit * 1.35 };
    else if (opts.mode === 'entryPoint') this.cam = { x: 3090, y: 1700, z: 0.62 };
    else if (this.knownPlaces().length) {
      // frame every place Karam knows, with room for the banner and the place cards
      const ps = this.knownPlaces().map((id) => PLACES[id]);
      const xs = ps.map((p) => p.x);
      const ys = ps.map((p) => p.y);
      const H = this.canvas.clientHeight || 900;
      const w = Math.max(...xs) - Math.min(...xs) + 900;
      const hh = Math.max(...ys) - Math.min(...ys) + 700;
      const z = Math.max(this.minZ(), Math.min(0.9, W / w, (H - 120) / hh));
      this.cam = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 - 50 / z, z };
    } else if (here) this.cam = { x: (here.x + 3100) / 2, y: (here.y + 2300) / 2, z: Math.max(fit * 2.2, 0.32) };
    this.target = null;
    const tips: Record<string, string> = {
      findTanch: 'Find where you were born. Drag to move the map, scroll to zoom, then click the printed word.',
      travel: opts.hint ?? 'Click a place you know to go there.',
      browse: 'Drag to move, scroll to zoom. Hover over printed names to read them.',
      entryPoint: 'Where did Jagat go into the Lei? Choose one of the four pencil marks.',
    };
    this.banner.innerHTML = '';
    this.banner.append(h('span', {}, tips[opts.mode]), h('span.time', {}, `${s.dayLabel} · ${formatTime(s.time)}`));
    this.dirty = true;
    cancelAnimationFrame(this.raf);
    this.loop();
    return new Promise((res) => (this.resolve = res));
  }

  /** Hide without a result (title screen, debug jumps). */
  close() {
    this.el.style.display = 'none';
    cancelAnimationFrame(this.raf);
    this.resolve = null;
    this.walking = null;
  }

  private finish(r: MapResult) {
    if (r.kind === 'closed' && this.mode.mode === 'findTanch') return;
    this.el.style.display = 'none';
    cancelAnimationFrame(this.raf);
    const res = this.resolve;
    this.resolve = null;
    res?.(r);
  }

  /* -------------------------------------------------------------- input --- */
  private bind() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: this.cam.z };
        this.drag = null;
      } else {
        this.drag = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y, moved: false, t: performance.now() };
        this.vel = { x: 0, y: 0 };
        this.target = null;
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pinch && this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        this.setZoom(this.pinch.z * (d / this.pinch.d), (a.x + b.x) / 2, (a.y + b.y) / 2);
        return;
      }
      if (this.drag) {
        const dx = e.clientX - this.drag.x;
        const dy = e.clientY - this.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) this.drag.moved = true;
        const nx = this.drag.cx - dx / this.cam.z;
        const ny = this.drag.cy - dy / this.cam.z;
        this.vel = { x: (nx - this.cam.x) * 0.6 + this.vel.x * 0.4, y: (ny - this.cam.y) * 0.6 + this.vel.y * 0.4 };
        this.cam.x = nx;
        this.cam.y = ny;
        this.clamp();
        this.dirty = true;
      } else this.updateHover(e.clientX, e.clientY);
    });
    const up = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      if (this.pinch && this.pointers.size < 2) {
        this.pinch = null;
        return;
      }
      if (this.drag && !this.drag.moved) this.click(e.clientX, e.clientY);
      this.drag = null;
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.setZoom(this.cam.z * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
      },
      { passive: false },
    );
    c.addEventListener('dblclick', (e) => this.setZoom(this.cam.z * 2, e.clientX, e.clientY, true));
    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      const step = 140 / this.cam.z;
      if (e.key === 'ArrowLeft') this.cam.x -= step;
      else if (e.key === 'ArrowRight') this.cam.x += step;
      else if (e.key === 'ArrowUp') this.cam.y -= step;
      else if (e.key === 'ArrowDown') this.cam.y += step;
      else if (e.key === '+' || e.key === '=') this.zoomBy(1.4);
      else if (e.key === '-') this.zoomBy(1 / 1.4);
      else if (e.key === 'Escape') {
        this.card.style.display = 'none';
        this.finish({ kind: 'closed' });
      } else return;
      this.clamp();
      this.dirty = true;
    });
  }

  private zoomBy(f: number) {
    const r = this.canvas.getBoundingClientRect();
    this.setZoom(this.cam.z * f, r.left + r.width / 2, r.top + r.height / 2, true);
  }

  private minZ() {
    const W = this.canvas.clientWidth || 1600;
    const H = this.canvas.clientHeight || 900;
    return Math.min(W / 5853, H / 4048) * 0.9;
  }

  private setZoom(z: number, sx: number, sy: number, smooth = false) {
    const nz = Math.max(this.minZ(), Math.min(2.4, z));
    const r = this.canvas.getBoundingClientRect();
    const mx = this.cam.x + (sx - r.left - r.width / 2) / this.cam.z;
    const my = this.cam.y + (sy - r.top - r.height / 2) / this.cam.z;
    const nx = mx - (sx - r.left - r.width / 2) / nz;
    const ny = my - (sy - r.top - r.height / 2) / nz;
    if (smooth && !settings().reduceMotion) this.target = { x: nx, y: ny, z: nz };
    else {
      this.cam = { x: nx, y: ny, z: nz };
      this.clamp();
    }
    this.dirty = true;
  }

  private clamp() {
    this.cam.x = Math.max(0, Math.min(5853, this.cam.x));
    this.cam.y = Math.max(0, Math.min(4048, this.cam.y));
  }

  private toMap(sx: number, sy: number) {
    const r = this.canvas.getBoundingClientRect();
    return { x: this.cam.x + (sx - r.left - r.width / 2) / this.cam.z, y: this.cam.y + (sy - r.top - r.height / 2) / this.cam.z };
  }
  private toScreen(x: number, y: number) {
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    return { x: (x - this.cam.x) * this.cam.z + W / 2, y: (y - this.cam.y) * this.cam.z + H / 2 };
  }

  private knownPlaces(): string[] {
    return this.store.state.places.filter((id) => PLACES[id]);
  }

  private updateHover(sx: number, sy: number) {
    const m = this.toMap(sx, sy);
    const r = this.canvas.getBoundingClientRect();
    let best: typeof this.hover = null;
    let bd = 26 / this.cam.z;
    if (this.mode.mode === 'entryPoint') {
      for (const [k, p] of Object.entries(ENTRY_POINTS)) {
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < bd) {
          bd = d;
          best = { kind: 'entry', id: k };
        }
      }
    } else if (this.mode.mode !== 'findTanch') {
      for (const id of this.knownPlaces()) {
        const p = PLACES[id];
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < bd) {
          bd = d;
          best = { kind: 'place', id };
        }
      }
    }
    if (!best && this.cam.z > 0.45 && this.mode.mode !== 'findTanch') {
      let ld = 16 / this.cam.z;
      for (const p of LABELS) {
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < ld) {
          ld = d;
          best = { kind: 'label', id: p.id };
        }
      }
    }
    this.hover = best;
    this.canvas.style.cursor = best && best.kind !== 'label' ? 'pointer' : this.drag ? 'grabbing' : 'grab';
    if (!best) {
      this.tip.style.display = 'none';
    } else {
      this.tip.style.display = 'block';
      this.tip.style.left = `${sx - r.left + 16}px`;
      this.tip.style.top = `${sy - r.top + 14}px`;
      if (best.kind === 'place') {
        const p = PLACES[best.id];
        this.tip.className = 'map-tip hand';
        this.tip.textContent = p.name;
      } else if (best.kind === 'entry') {
        const p = ENTRY_POINTS[best.id as EntryPoint];
        this.tip.className = 'map-tip hand';
        this.tip.textContent = `${best.id}: ${p.label}`;
      } else {
        const p = LABELS.find((q: any) => q.id === best!.id);
        this.tip.className = 'map-tip type';
        this.tip.innerHTML = '';
        this.tip.append(
          h('b', {}, p.source === 'derived' ? `${p.name} (not printed; placed from sources)` : `Printed: “${p.name}”`),
          h('br'),
          h('span', {}, `${p.category.replace(/_/g, ' ')} · ${p.confidence}${p.ref_no ? ` · ref. no. ${p.ref_no}` : ''}`),
        );
      }
    }
    this.dirty = true;
  }

  private async click(sx: number, sy: number) {
    const m = this.toMap(sx, sy);
    if (this.walking) return;
    if (this.mode.mode === 'findTanch') {
      if (isTanch(m.x, m.y)) {
        this.flash = { x: 2790, y: 2856, t0: performance.now() };
        sfxPlay('ink');
        this.store.dispatch({ type: 'learnPlace', id: 'tanch' });
        this.store.dispatch({ type: 'solve', puzzle: 'p01' });
        this.dirty = true;
        setTimeout(() => this.finish({ kind: 'found' }), 1600);
      } else {
        this.store.dispatch({ type: 'attempt', puzzle: 'p01' });
        sfxPlay('wrong');
        const near = Math.hypot(m.x - 2790, m.y - 2856) < 400;
        const msgs = near
          ? ['Close. Look for the word itself, beside a little blue dot.', 'Nearly. A few houses west of the hospital, on a road with the same name.']
          : ['Not there. It sits on a road that carries its name.', 'Further south and west. Find the British Military Hospital and follow Tanch Road west.', 'Bottom-left of the cantonment, below Margalla Barracks and Adra.'];
        this.say(msgs[Math.min(this.wrongMsg++, msgs.length - 1) % msgs.length]);
      }
      return;
    }
    if (this.mode.mode === 'entryPoint') {
      if (this.hover?.kind === 'entry') {
        const done = await this.mode.onEntryPick?.(this.hover.id as EntryPoint);
        if (done) this.finish({ kind: 'entry', point: this.hover.id as EntryPoint });
      }
      return;
    }
    if (this.hover?.kind === 'place') this.showCard(this.hover.id, sx, sy);
    else this.card.style.display = 'none';
  }

  private say(t: string) {
    const s = this.banner.querySelector('span');
    if (s) s.textContent = t;
    this.banner.classList.remove('shake');
    void this.banner.offsetWidth;
    this.banner.classList.add('shake');
  }

  private routeTo(to: string): { id: string; pts: Pt[] } | null {
    const from = this.store.state.at;
    const direct = ROUTES[`${from}>${to}`];
    if (direct) return { id: `${from}>${to}`, pts: direct.points };
    // compose through the lane (the hub) when there is no direct road written down
    const a = ROUTES[`${from}>lane`];
    const b = ROUTES[`lane>${to}`];
    if (a && b) return { id: `${from}>lane>${to}`, pts: [...a.points, ...b.points.slice(1)] };
    const p0 = PLACES[from];
    const p1 = PLACES[to];
    if (!p0 || !p1) return null;
    return { id: `${from}>${to}`, pts: [[p0.x, p0.y], [p1.x, p1.y]] };
  }

  private showCard(id: string, sx: number, sy: number) {
    const p = PLACES[id];
    const r = this.canvas.getBoundingClientRect();
    const s = this.store.state;
    this.card.innerHTML = '';
    const here = s.at === id;
    const route = this.routeTo(id);
    const mins = route ? aboutMinutes(minutes(route.pts)) : 0;
    const canGo = !here && !!p.scene && !p.locked;
    this.card.append(
      h('h4.print', {}, p.name),
      h('div.type.printed', {}, `On the map: ${p.printed}`),
      h('p.hand', {}, p.note),
      here ? h('p.hand.muted', {}, 'You are here.') : p.locked ? h('p.hand.muted', {}, `Not yet. (${p.locked})`) : h('p', {}, `On foot, about ${mins} minutes.`),
      h(
        'div.row',
        {},
        canGo ? h('button.btn.small', { onclick: () => this.walk(id) }, 'Walk there') : null,
        here && this.mode.mode === 'browse' && p.scene ? h('button.btn.small', { onclick: () => this.finish({ kind: 'travel', to: id }) }, 'Look around') : null,
        h('button.btn.small.ghost', { onclick: () => this.thenNow(id) }, 'Then & Now'),
        h('button.btn.small.ghost', { onclick: () => (this.card.style.display = 'none') }, '×'),
      ),
    );
    this.card.style.display = 'block';
    const x = Math.min(sx - r.left + 18, r.width - 380);
    const y = Math.min(sy - r.top - 20, r.height - 260);
    this.card.style.left = `${Math.max(12, x)}px`;
    this.card.style.top = `${Math.max(70, y)}px`;
  }

  private thenNow(id: string) {
    const p = PLACES[id];
    this.card.innerHTML = '';
    this.card.append(
      h('h4.print', {}, p.name),
      h('h5.hand', {}, 'Then (1933)'),
      h('p', {}, p.then),
      h('h5.hand', {}, 'Now'),
      h('p', {}, p.now),
      h('button.btn.small.ghost', { onclick: () => (this.card.style.display = 'none') }, 'Close'),
    );
    this.card.classList.add('wide');
  }

  private walk(id: string) {
    const route = this.routeTo(id);
    this.card.style.display = 'none';
    this.card.classList.remove('wide');
    if (!route) return;
    const mins = minutes(route.pts);
    const dur = settings().reduceMotion ? 200 : Math.min(3600, 900 + mins * 30);
    // fit the route in view
    const xs = route.pts.map((p) => p[0]);
    const ys = route.pts.map((p) => p[1]);
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    const z = Math.min(1.2, Math.min(W / (Math.max(...xs) - Math.min(...xs) + 600), H / (Math.max(...ys) - Math.min(...ys) + 500)));
    this.target = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2, z };
    let stepTimer = 0 as any;
    if (!settings().reduceMotion) stepTimer = setInterval(() => sfxPlay('step'), 330);
    this.walking = {
      pts: route.pts,
      t0: performance.now(),
      dur,
      done: () => {
        clearInterval(stepTimer);
        this.store.dispatch({ type: 'travel', to: id, minutes: mins, routeId: route.id });
        this.walking = null;
        this.dirty = true;
        setTimeout(() => this.finish({ kind: 'travel', to: id }), 450);
      },
    };
    this.dirty = true;
  }

  /* ------------------------------------------------------------- render --- */
  private resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = this.el.clientWidth || window.innerWidth;
    const H = this.el.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.canvas.style.width = W + 'px';
    this.canvas.style.height = H + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dirty = true;
  }

  private tile(level: number, c: number, r: number): HTMLImageElement | null {
    const key = `${level}/${c}_${r}`;
    let img = this.tiles.get(key);
    if (!img) {
      img = new Image();
      img.decoding = 'async';
      img.onload = () => (this.dirty = true);
      img.src = `${this.base}${level}/${c}_${r}.webp`;
      this.tiles.set(key, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.target) {
      const k = 0.16;
      this.cam.x += (this.target.x - this.cam.x) * k;
      this.cam.y += (this.target.y - this.cam.y) * k;
      this.cam.z += (this.target.z - this.cam.z) * k;
      if (Math.abs(this.target.z - this.cam.z) < 0.0008 && Math.abs(this.target.x - this.cam.x) < 0.5) this.target = null;
      this.dirty = true;
    } else if (!this.drag && (Math.abs(this.vel.x) > 0.05 || Math.abs(this.vel.y) > 0.05)) {
      this.cam.x += this.vel.x;
      this.cam.y += this.vel.y;
      this.vel.x *= 0.9;
      this.vel.y *= 0.9;
      this.clamp();
      this.dirty = true;
    }
    if (this.walking || this.flash) this.dirty = true;
    if (!this.dirty) return;
    this.dirty = false;
    this.draw();
  };

  private draw() {
    const ctx = this.ctx;
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    ctx.fillStyle = '#d9c9a3';
    ctx.fillRect(0, 0, W, H);
    if (this.pyr) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const want = Math.max(0, Math.min(this.pyr.levels.length - 1, Math.floor(Math.log2(1 / (this.cam.z * dpr)) + 0.25)));
      const lvls = [this.pyr.levels.length - 1];
      if (want !== lvls[0]) lvls.push(want);
      for (const L of lvls) {
        const info = this.pyr.levels[L];
        const scale = 2 ** L; // map px per tile-image px
        const ts = this.pyr.tileSize * scale;
        const x0 = this.cam.x - W / 2 / this.cam.z;
        const y0 = this.cam.y - H / 2 / this.cam.z;
        const c0 = Math.max(0, Math.floor(x0 / ts));
        const r0 = Math.max(0, Math.floor(y0 / ts));
        const c1 = Math.min(info.cols - 1, Math.floor((x0 + W / this.cam.z) / ts));
        const r1 = Math.min(info.rows - 1, Math.floor((y0 + H / this.cam.z) / ts));
        for (let r = r0; r <= r1; r++)
          for (let c = c0; c <= c1; c++) {
            const img = this.tile(L, c, r);
            if (!img) continue;
            const p = this.toScreen(c * ts, r * ts);
            ctx.drawImage(img, p.x, p.y, img.naturalWidth * scale * this.cam.z + 0.6, img.naturalHeight * scale * this.cam.z + 0.6);
          }
      }
    }
    this.drawInk(ctx);
    // time-of-day wash
    const t = this.store.state.time % 1440;
    const tint = t < 300 ? 'rgba(70,82,120,0.38)' : t < 390 ? 'rgba(240,190,130,0.22)' : t < 1020 ? null : t < 1140 ? 'rgba(225,150,90,0.22)' : 'rgba(40,50,80,0.45)';
    if (tint) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  private handCircle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number) {
    ctx.beginPath();
    for (let k = 0; k <= 38; k++) {
      const a = (k / 34) * Math.PI * 2 + seed;
      const rr = r * (1 + 0.07 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 7));
      const px = x + Math.cos(a) * rr * 1.18;
      const py = y + Math.sin(a) * rr * 0.86;
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  private drawInk(ctx: CanvasRenderingContext2D) {
    const s = this.store.state;
    const ink = '#22305a';
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // walked roads
    for (const id of s.walked) {
      const parts = id.split('>');
      const pts: Pt[] = [];
      for (let i = 0; i < parts.length - 1; i++) pts.push(...(ROUTES[`${parts[i]}>${parts[i + 1]}`]?.points ?? []));
      this.drawDotted(ctx, pts, ink, 1);
    }
    if (this.walking) {
      const w = this.walking;
      const f = Math.min(1, (performance.now() - w.t0) / w.dur);
      const pts: Pt[] = [];
      const steps = 120;
      for (let k = 0; k <= steps * f; k++) pts.push(pointAt(w.pts, k / steps));
      this.drawDotted(ctx, pts, ink, 1.4);
      const head = pointAt(w.pts, f);
      const hp = this.toScreen(head[0], head[1]);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 5, 0, Math.PI * 2);
      ctx.fill();
      if (f >= 1) w.done();
    }
    // known places
    const fontPx = Math.max(15, Math.min(24, 15 + this.cam.z * 10));
    ctx.font = `${fontPx}px Kalam, cursive`;
    for (const id of this.knownPlaces()) {
      const p = PLACES[id];
      const sp = this.toScreen(p.x, p.y);
      const r = Math.max(14, Math.min(40, 30 * this.cam.z + 10));
      ctx.strokeStyle = ink;
      ctx.globalAlpha = this.hover?.kind === 'place' && this.hover.id === id ? 1 : 0.85;
      ctx.lineWidth = 2.2;
      this.handCircle(ctx, sp.x, sp.y, r, id.length);
      ctx.lineWidth = 1;
      this.handCircle(ctx, sp.x + 1.5, sp.y - 1, r * 1.03, id.length + 2);
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.95;
      const label = id === 'tanch' ? 'Ghar · Tanch' : p.note;
      ctx.fillText(label, sp.x + r * 1.25, sp.y - r * 0.4);
      if (s.at === id) {
        ctx.beginPath();
        ctx.moveTo(sp.x - 7, sp.y - 7);
        ctx.lineTo(sp.x + 7, sp.y + 7);
        ctx.moveTo(sp.x + 7, sp.y - 7);
        ctx.lineTo(sp.x - 7, sp.y + 7);
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // the place Jagat went in (after puzzle P05)
    if (s.clues.includes('clue-entered-bridge')) {
      const sp = this.toScreen(3062, 1985);
      ctx.fillStyle = '#7a2a1e';
      ctx.font = `${fontPx * 0.9}px Kalam, cursive`;
      ctx.fillText('He went in here.', sp.x - 20, sp.y + 46); // the time (~3:25) is only worked out in P13
    }
    // entry-point marks (pencil)
    if (this.mode.mode === 'entryPoint') {
      for (const [k, p] of Object.entries(ENTRY_POINTS)) {
        const sp = this.toScreen(p.x, p.y);
        const on = this.hover?.kind === 'entry' && this.hover.id === k;
        ctx.strokeStyle = on ? '#7a2a1e' : '#55524c';
        ctx.lineWidth = on ? 2.4 : 1.6;
        this.handCircle(ctx, sp.x, sp.y, 16, k.charCodeAt(0));
        ctx.fillStyle = on ? '#7a2a1e' : '#3c3a36';
        ctx.font = `bold ${fontPx * 1.1}px Kalam, cursive`;
        ctx.fillText(k, sp.x - 30, sp.y - 16);
      }
    }
    // Tanch found: an ink blot spreading
    if (this.flash) {
      const f = Math.min(1, (performance.now() - this.flash.t0) / 900);
      const sp = this.toScreen(this.flash.x, this.flash.y);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = f;
      this.handCircle(ctx, sp.x, sp.y, 20 + 18 * f, 3);
      ctx.font = `${fontPx * 1.2}px Kalam, cursive`;
      ctx.fillStyle = ink;
      ctx.fillText('Ghar', sp.x + 48, sp.y - 20);
      ctx.globalAlpha = 1;
      if (f >= 1) this.flash = null;
    }
    ctx.restore();
  }

  private drawDotted(ctx: CanvasRenderingContext2D, pts: Pt[], color: string, w: number) {
    if (pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * w;
    ctx.setLineDash([2, 7]);
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    pts.forEach((p, i) => {
      const sp = this.toScreen(p[0], p[1]);
      i === 0 ? ctx.moveTo(sp.x, sp.y) : ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();
    ctx.restore();
  }
}
