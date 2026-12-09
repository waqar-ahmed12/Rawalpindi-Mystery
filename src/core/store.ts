/**
 * The whole game state lives here and only changes through dispatch(action).
 *
 * Why actions: every change is a small plain object, so the same stream can be
 * saved, replayed in tests, shown in the debug menu, and later sent over the
 * network for multiplayer (one host checks and broadcasts actions).
 */

export type Era = '1933' | '1948';

export interface PuzzleState {
  solved: boolean;
  hintsUsed: number;
  attempts: number;
  data?: unknown;
}

export interface GameState {
  version: 1;
  era: Era;
  chapter: string;
  /** Where the player is: a scene id, or 'map'. */
  location: string;
  /** The place on the map the player is standing at (for travel). */
  at: string;
  /** Minutes since midnight, railway time (IST) for 1933. */
  time: number;
  dayLabel: string;
  flags: Record<string, boolean | number | string>;
  clues: string[];
  places: string[];
  people: string[];
  lori: string[];
  letters: string[];
  walked: string[];
  puzzles: Record<string, PuzzleState>;
}

export type Action =
  | { type: 'reset'; state?: GameState }
  | { type: 'setFlag'; key: string; value: boolean | number | string }
  | { type: 'addClue'; id: string }
  | { type: 'learnPlace'; id: string }
  | { type: 'meet'; id: string }
  | { type: 'learnLori'; id: string }
  | { type: 'addLetter'; id: string }
  | { type: 'goto'; location: string }
  | { type: 'travel'; to: string; minutes: number; routeId?: string }
  | { type: 'setTime'; time: number }
  | { type: 'advance'; minutes: number }
  | { type: 'setChapter'; chapter: string; era?: Era; dayLabel?: string }
  | { type: 'attempt'; puzzle: string }
  | { type: 'hint'; puzzle: string }
  | { type: 'solve'; puzzle: string; data?: unknown };

export function newGame(): GameState {
  return {
    version: 1,
    era: '1948',
    chapter: 'prologue',
    location: 'title',
    at: 'lane',
    time: 8 * 60 + 30,
    dayLabel: 'Spring, 1948',
    flags: {},
    clues: [],
    places: [],
    people: [],
    lori: [],
    letters: [],
    walked: [],
    puzzles: {},
  };
}

const addUnique = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);

function puzzle(s: GameState, id: string): PuzzleState {
  return s.puzzles[id] ?? { solved: false, hintsUsed: 0, attempts: 0 };
}

/** Pure reducer: (state, action) -> new state. Never mutates. */
export function reduce(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'reset':
      return a.state ? structuredClone(a.state) : newGame();
    case 'setFlag':
      return { ...s, flags: { ...s.flags, [a.key]: a.value } };
    case 'addClue':
      return { ...s, clues: addUnique(s.clues, a.id) };
    case 'learnPlace':
      return { ...s, places: addUnique(s.places, a.id) };
    case 'meet':
      return { ...s, people: addUnique(s.people, a.id) };
    case 'learnLori':
      return { ...s, lori: addUnique(s.lori, a.id) };
    case 'addLetter':
      return { ...s, letters: addUnique(s.letters, a.id) };
    case 'goto':
      return { ...s, location: a.location };
    case 'travel':
      return {
        ...s,
        at: a.to,
        time: s.time + Math.round(a.minutes),
        walked: a.routeId ? addUnique(s.walked, a.routeId) : s.walked,
      };
    case 'setTime':
      return { ...s, time: a.time };
    case 'advance':
      return { ...s, time: s.time + a.minutes };
    case 'setChapter':
      return { ...s, chapter: a.chapter, era: a.era ?? s.era, dayLabel: a.dayLabel ?? s.dayLabel };
    case 'attempt': {
      const p = puzzle(s, a.puzzle);
      return { ...s, puzzles: { ...s.puzzles, [a.puzzle]: { ...p, attempts: p.attempts + 1 } } };
    }
    case 'hint': {
      const p = puzzle(s, a.puzzle);
      return { ...s, puzzles: { ...s.puzzles, [a.puzzle]: { ...p, hintsUsed: Math.min(3, p.hintsUsed + 1) } } };
    }
    case 'solve': {
      const p = puzzle(s, a.puzzle);
      return { ...s, puzzles: { ...s.puzzles, [a.puzzle]: { ...p, solved: true, data: a.data ?? p.data } } };
    }
  }
}

type Listener = (s: GameState, a: Action) => void;

export class Store {
  private s: GameState;
  private listeners = new Set<Listener>();
  /** Every action since the game was loaded: the replay/multiplayer log. */
  readonly log: Action[] = [];

  constructor(initial: GameState = newGame()) {
    this.s = initial;
  }
  get state(): GameState {
    return this.s;
  }
  dispatch = (a: Action) => {
    this.s = reduce(this.s, a);
    this.log.push(a);
    this.listeners.forEach((l) => l(this.s, a));
  };
  subscribe(l: Listener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
  /** Small helpers so content scripts read naturally. */
  flag(key: string) {
    return this.s.flags[key];
  }
  has(kind: 'clues' | 'places' | 'people' | 'lori' | 'letters', id: string) {
    return this.s[kind].includes(id);
  }
  solved(id: string) {
    return !!this.s.puzzles[id]?.solved;
  }
}

export function formatTime(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const part = h < 5 ? 'before dawn' : h < 12 ? 'morning' : h < 16 ? 'afternoon' : h < 19 ? 'evening' : 'night';
  return `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}, ${part}`;
}
