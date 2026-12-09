import { describe, it, expect } from 'vitest';
import { toZoroastrian, formatZ, navrozOf } from '../src/logic/zoroastrian';
import * as P from '../src/logic/puzzles';
import { minutes, km, pointAt } from '../src/logic/travel';
import { reduce, newGame, Store } from '../src/core/store';
import { save, load, listSaves, remove, type KV } from '../src/core/save';
import routes from '../src/content/routes.json';
import script from '../src/content/script.json';
import { lineFor } from '../src/core/lang';

describe('Zoroastrian (Shahenshahi) calendar', () => {
  it('matches the 1898 Parsi cemetery plaque: Tir, January 1898', () => {
    const z = toZoroastrian(1898, 1, 1);
    expect(z.month).toBe('Tir');
    expect(z.yz).toBe(1267);
    expect(toZoroastrian(1898, 1, 12).month).toBe('Tir');
    expect(toZoroastrian(1898, 1, 13).month).toBe('Amardad');
  });
  it('puts Navroz 1933 on 7 September', () => {
    expect(navrozOf(1303).toISOString().slice(0, 10)).toBe('1933-09-07');
  });
  it('converts the murder date and the puzzle P24 birthday', () => {
    expect(formatZ(toZoroastrian(1933, 7, 21))).toBe('Roz 18 (Rashne), Mah Bahman, YZ 1302');
    expect(formatZ(toZoroastrian(1911, 1, 16))).toBe('Roz 6 (Khordad), Mah Amardad, YZ 1280');
  });
  it('finds the 4th Gatha day of 1933 (P27) on 5 September', () => {
    const z = toZoroastrian(1933, 9, 5);
    expect(z.gatha).toBe('Vohukhshathra');
  });
});

describe('P01 find Tanch', () => {
  it('accepts the printed label and houses, rejects Adra and the hospital', () => {
    expect(P.isTanch(2755, 2858)).toBe(true);
    expect(P.isTanch(2820, 2850)).toBe(true);
    expect(P.isTanch(2813, 2728)).toBe(false); // Adra
    expect(P.isTanch(3027, 2820)).toBe(false); // British Military Hospital
  });
});

describe('P03 the register', () => {
  it('only the 30 June Tanch English entry is right', () => {
    expect(P.checkRegisterEntry('r-0630-js')).toBe('right');
    expect(P.checkRegisterEntry('r-0704-js')).toBe('other-js');
    expect(P.checkRegisterEntry('r-0701-gk')).toBe('wrong');
  });
  it('letter order follows address, greeting, reference, matter, request, closing', () => {
    expect(P.checkLetterOrder([...P.LETTER_ORDER]).correct).toBe(true);
    const swapped = ['address', 'greeting', 'matter', 'reference', 'request', 'closing'];
    const r = P.checkLetterOrder(swapped);
    expect(r.correct).toBe(false);
    expect(r.rightPlaces).toBe(4);
  });
});

describe('P04 the body', () => {
  it('requires every region examined', () => {
    expect(P.bodyFullyExamined(['face', 'neck'])).toBe(false);
    expect(P.bodyFullyExamined([...P.BODY_REGIONS])).toBe(true);
  });
  it('answers: contact through clothes, round iron', () => {
    expect(P.checkBody('contact', 'iron')).toEqual({ cause: true, wound: true });
    expect(P.checkBody('disease', 'stone')).toEqual({ cause: false, wound: false });
  });
});

describe('P05 the current', () => {
  it('only the bridge itself fits all evidence', () => {
    expect(P.checkEntryPoint('D')).toBe(true);
    for (const p of ['A', 'B', 'C'] as const) {
      expect(P.checkEntryPoint(p)).toBe(false);
      expect(P.ELIMINATED_BY[p]).toBeTruthy();
    }
  });
  it('entry points lie upstream of the bridge on the auto-traced Lei', () => {
    const ys = (['A', 'B', 'C', 'D'] as const).map((k) => P.ENTRY_POINTS[k].y);
    expect([...ys].sort((a, b) => a - b)).toEqual(ys);
  });
});

describe('P06 footprints', () => {
  it('the documented order is consistent with every overlap', () => {
    expect(P.consistentWithOverlaps(P.PRINT_ORDER)).toBe(true);
    expect(P.checkPrintOrder(P.PRINT_ORDER).correct).toBe(true);
  });
  it('a wrong order breaks an overlap', () => {
    expect(P.consistentWithOverlaps(['brogue', 'boots', 'bare', 'police', 'chappal'])).toBe(false);
  });
  it('the mud drawing really shows every overlap the solution needs', () => {
    const drawn = P.drawnOverlaps().map((o) => o.join('>'));
    for (const [top, under] of P.OVERLAPS) expect(drawn).toContain(`${top}>${under}`);
  });
  it('the solution is the only order consistent with the overlaps', () => {
    const perms = (a: string[]): string[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
    const ok = perms([...P.PRINT_SETS]).filter(P.consistentWithOverlaps);
    expect(ok).toEqual([P.PRINT_ORDER]);
  });
});

describe('travel on the 1929 map', () => {
  it('Tanch to Urdu Bazaar is about 75 minutes on foot', () => {
    const r = (routes as any)['tanch>lane'].points;
    expect(km(r)).toBeGreaterThan(5);
    expect(km(r)).toBeLessThan(6.5);
    expect(minutes(r)).toBeGreaterThan(65);
    expect(minutes(r)).toBeLessThan(90);
  });
  it('pointAt walks along the path', () => {
    expect(pointAt([[0, 0], [10, 0]], 0.5)).toEqual([5, 0]);
  });
});

describe('store and saves', () => {
  it('reducer records clues once and advances time on travel', () => {
    let s = newGame();
    s = reduce(s, { type: 'addClue', id: 'x' });
    s = reduce(s, { type: 'addClue', id: 'x' });
    expect(s.clues).toEqual(['x']);
    const t = s.time;
    s = reduce(s, { type: 'travel', to: 'lane', minutes: 60, routeId: 'tanch>lane' });
    expect(s.time).toBe(t + 60);
    expect(s.walked).toEqual(['tanch>lane']);
  });
  it('the store keeps an action log (multiplayer hook)', () => {
    const st = new Store();
    st.dispatch({ type: 'setFlag', key: 'a', value: true });
    expect(st.log).toHaveLength(1);
    expect(st.flag('a')).toBe(true);
  });
  it('saves and loads slots, survives broken storage', () => {
    const mem = new Map<string, string>();
    const kv: KV = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
    const s = reduce(newGame(), { type: 'addClue', id: 'letter' });
    expect(save('1', s, kv)).not.toBeNull();
    expect(load('1', kv)?.state.clues).toEqual(['letter']);
    expect(listSaves(kv)[1]?.slot).toBe('1');
    remove('1', kv);
    expect(load('1', kv)).toBeNull();
    const broken: KV = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); }, removeItem: () => {} };
    expect(save('2', s, broken)).toBeNull();
    expect(load('2', broken)).toBeNull();
    mem.set('silent-city.save.3', '{not json');
    expect(load('3', kv)).toBeNull();
  });
});

describe('language switch', () => {
  const line = { text: 'Go on.', ab: 'Ja hun.' };
  it('English shows the English text and no subtitle', () => {
    expect(lineFor(line, 'en', true)).toEqual({ text: 'Go on.' });
  });
  it('Apni Boli shows its own text, with the English as subtitle only if wanted', () => {
    expect(lineFor(line, 'ab', true)).toEqual({ text: 'Ja hun.', sub: 'Go on.' });
    expect(lineFor(line, 'ab', false).sub).toBeUndefined();
  });
  it('a line without Apni Boli falls back to English', () => {
    expect(lineFor({ text: 'Hi' }, 'ab', true)).toEqual({ text: 'Hi' });
  });
  it('every say in the script has an Apni Boli text', () => {
    const missing: string[] = [];
    const walk = (x: any) => {
      if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === 'object') {
        if ('say' in x && !x.ab) missing.push(x.text);
        Object.values(x).forEach(walk);
      }
    };
    walk(script);
    expect(missing).toEqual([]);
  });
});
