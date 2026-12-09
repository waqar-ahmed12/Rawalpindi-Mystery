/**
 * Save slots in localStorage. Storage can be missing, full or blocked
 * (private windows, some embeds), so every call is wrapped and never throws.
 */
import type { GameState } from './store';

export const SLOT_KEYS = ['auto', '1', '2', '3'] as const;
export type Slot = (typeof SLOT_KEYS)[number];

const PREFIX = 'silent-city.save.';

export interface SaveMeta {
  slot: Slot;
  savedAt: string;
  chapter: string;
  dayLabel: string;
  time: number;
  location: string;
}

export interface SaveFile {
  meta: SaveMeta;
  state: GameState;
}

export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

function storage(): KV | null {
  try {
    const ls = (globalThis as any).localStorage as KV | undefined;
    if (!ls) return null;
    const probe = PREFIX + '__probe';
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return ls;
  } catch {
    return null;
  }
}

/** In-memory fallback so the game still works when storage is blocked. */
const memory = new Map<string, string>();
const memKV: KV = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => void memory.set(k, v),
  removeItem: (k) => void memory.delete(k),
};

export function kv(): KV {
  return storage() ?? memKV;
}

export function isPersistent(): boolean {
  return storage() !== null;
}

export function save(slot: Slot, state: GameState, store: KV = kv()): SaveFile | null {
  const file: SaveFile = {
    meta: {
      slot,
      savedAt: new Date().toISOString(),
      chapter: state.chapter,
      dayLabel: state.dayLabel,
      time: state.time,
      location: state.location,
    },
    state,
  };
  try {
    store.setItem(PREFIX + slot, JSON.stringify(file));
    return file;
  } catch {
    return null;
  }
}

export function load(slot: Slot, store: KV = kv()): SaveFile | null {
  try {
    const raw = store.getItem(PREFIX + slot);
    if (!raw) return null;
    const file = JSON.parse(raw) as SaveFile;
    if (!file?.state || file.state.version !== 1) return null;
    return file;
  } catch {
    return null;
  }
}

export function remove(slot: Slot, store: KV = kv()) {
  try {
    store.removeItem(PREFIX + slot);
  } catch {
    /* ignore */
  }
}

export function listSaves(store: KV = kv()): (SaveMeta | null)[] {
  return SLOT_KEYS.map((s) => load(s, store)?.meta ?? null);
}
