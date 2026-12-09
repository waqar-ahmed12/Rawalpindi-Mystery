/**
 * Pure puzzle logic for the Phase 1 slice. No DOM here: the UI calls these,
 * the tests call these, and later a multiplayer host can call these to check
 * answers for everyone. Solutions are documented in design/PUZZLES.md.
 */
import { inBox } from './travel';

/* ---------------------------------------------------------------- P01 ---- */
/** The printed word "Tanch" and its houses on the 1929 map (scan pixels). */
export const TANCH_BOX: [number, number, number, number] = [2722, 2830, 2848, 2884];

export function isTanch(x: number, y: number): boolean {
  return inBox(x, y, TANCH_BOX);
}

/* ---------------------------------------------------------------- P03 ---- */
export interface RegisterEntry {
  id: string;
  date: string; // ISO
  weekday: string;
  client: string; // shorthand initials + village code
  language: string;
  to: string;
  fee: string;
  firstWords: string;
}

/** Step 1: which register line is the letter Jagat dictated? */
export const JAGAT_ENTRY = 'r-0630-js';

export function checkRegisterEntry(id: string): 'right' | 'other-js' | 'wrong' {
  if (id === JAGAT_ENTRY) return 'right';
  if (id === 'r-0704-js') return 'other-js';
  return 'wrong';
}

/** Step 2: order the remembered fragments. Karam's rule: address, greeting, reference, matter, request, closing. */
export const LETTER_ORDER = ['address', 'greeting', 'reference', 'matter', 'request', 'closing'] as const;

export function checkLetterOrder(order: string[]): { correct: boolean; rightPlaces: number } {
  let rightPlaces = 0;
  order.forEach((id, i) => {
    if (LETTER_ORDER[i] === id) rightPlaces++;
  });
  return { correct: rightPlaces === LETTER_ORDER.length && order.length === LETTER_ORDER.length, rightPlaces };
}

/* ---------------------------------------------------------------- P04 ---- */
export const BODY_REGIONS = ['face', 'neck', 'armpits', 'elbows', 'palms', 'waist', 'knees', 'temple'] as const;
export type BodyRegion = (typeof BODY_REGIONS)[number];

/** All regions must be looked at before Karam will answer. */
export function bodyFullyExamined(seen: string[]): boolean {
  return BODY_REGIONS.every((r) => seen.includes(r));
}

export const BODY_ANSWERS = { cause: 'contact', wound: 'iron' } as const;

export function checkBody(cause: string, wound: string): { cause: boolean; wound: boolean } {
  return { cause: cause === BODY_ANSWERS.cause, wound: wound === BODY_ANSWERS.wound };
}

/* ---------------------------------------------------------------- P05 ---- */
export type EntryPoint = 'A' | 'B' | 'C' | 'D';

export const ENTRY_POINTS: Record<EntryPoint, { x: number; y: number; label: string }> = {
  A: { x: 3080, y: 1412, label: 'Ford below Left City Redoubt' },
  B: { x: 3075, y: 1640, label: "Steps below Sujan Singh's Garden" },
  C: { x: 3100, y: 1820, label: 'The Ganj Mandi wall' },
  D: { x: 3062, y: 1985, label: 'The plank bridge itself' },
};

/** Which evidence rules out each upstream point (shown back to the player). */
export const ELIMINATED_BY: Record<EntryPoint, string | null> = {
  A: 'clue-no-grazes',
  B: 'clue-garden-locked',
  C: 'clue-chowkidar',
  D: null,
};

export function checkEntryPoint(p: EntryPoint): boolean {
  return p === 'D';
}

/* ---------------------------------------------------------------- P06 ---- */
export const PRINT_SETS = ['boots', 'brogue', 'bare', 'police', 'chappal'] as const;
export type PrintSet = (typeof PRINT_SETS)[number];
export const PRINT_ORDER: PrintSet[] = ['boots', 'brogue', 'bare', 'police', 'chappal'];

/** Which print lies on top of which (shown on the tracing card). */
export const OVERLAPS: [top: PrintSet, under: PrintSet][] = [
  ['brogue', 'boots'],
  ['bare', 'brogue'],
  ['police', 'bare'],
  ['police', 'brogue'],
  ['chappal', 'police'],
];

export function checkPrintOrder(order: string[]): { correct: boolean; rightPlaces: number } {
  let rightPlaces = 0;
  order.forEach((id, i) => {
    if (PRINT_ORDER[i] === id) rightPlaces++;
  });
  return { correct: rightPlaces === PRINT_ORDER.length && order.length === PRINT_ORDER.length, rightPlaces };
}

/** Is a proposed order consistent with every overlap the player can see? */
export function consistentWithOverlaps(order: string[]): boolean {
  return OVERLAPS.every(([top, under]) => order.indexOf(top) > order.indexOf(under));
}
