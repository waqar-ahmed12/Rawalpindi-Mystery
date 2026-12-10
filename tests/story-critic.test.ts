// The story critic: judges every spoken line of script.json the way Waqar would, from tests/story-taste.json
// (his verdicts) and design/LANGUAGE.md (the rules). The image side is art-pipeline/image_critic.py; its --props
// check makes sure the pictures show what these lines name.
import { describe, it, expect } from 'vitest';
import script from '../src/content/script.json';
import people from '../src/content/people.json';
import taste from './story-taste.json';

type Line = { say: string; text?: string; ab?: string; id?: string; where: string };

function lines(node: unknown, where: string, out: Line[] = []): Line[] {
  if (Array.isArray(node)) node.forEach((n, i) => lines(n, `${where}[${i}]`, out));
  else if (node && typeof node === 'object') {
    const o = node as Record<string, unknown>;
    if (typeof o.say === 'string') out.push({ ...(o as object), where } as Line);
    for (const [k, v] of Object.entries(o)) if (typeof v === 'object') lines(v, `${where}.${k}`, out);
  }
  return out;
}

const all = lines(script.scenes, 'scenes').concat(lines(script.after, 'after'));
const speakers = new Set(['narr', 'think', ...Object.keys(people)]);
const label = (l: Line) => l.id ?? l.where;

// One test per rule, each listing every line that breaks it, so one run shows the actor all its work.
describe('story critic', () => {
  it('finds lines to judge', () => expect(all.length).toBeGreaterThan(50));

  it('every line has English and Apni Boli, and a known speaker', () => {
    const bad = all.filter((l) => !l.text?.trim() || !l.ab?.trim() || !speakers.has(l.say)).map(label);
    expect(bad).toEqual([]);
  });

  it('keeps the facts Waqar settled', () => {
    const bad = taste.facts.flatMap((f) =>
      all.filter((l) => new RegExp(f.bad, 'i').test(`${l.text} ${l.ab}`)).map((l) => `${label(l)}: ${f.why}`));
    expect(bad).toEqual([]);
  });

  it('gives each dialect word only to its speakers', () => {
    const bad = taste.onlyFor.flatMap((r) =>
      all.filter((l) => new RegExp(r.word, 'i').test(l.ab ?? '') && !r.speakers.includes(l.say))
        .map((l) => `${label(l)} (${l.say}): ${r.why}`));
    expect(bad).toEqual([]);
  });

  it('marks every Punjabi line with an id, so Waqar can check it', () => {
    const bad = all.filter((l) => taste.needsId.includes(l.say) && !l.id && l.ab !== l.text).map((l) => `${l.where} (${l.say})`);
    expect(bad).toEqual([]);
  });

  it('keeps lines short enough for the dialogue box', () => {
    const bad = all.filter((l) => Math.max(l.text?.length ?? 0, l.ab?.length ?? 0) > taste.maxChars).map(label);
    expect(bad).toEqual([]);
  });

  it('spoils nothing past Chapter 1', () => {
    const bad = taste.chapter1Spoilers.flatMap((w) =>
      all.filter((l) => new RegExp(w, 'i').test(`${l.text} ${l.ab}`)).map((l) => `${label(l)}: '${w}'`));
    expect(bad).toEqual([]);
  });
});
