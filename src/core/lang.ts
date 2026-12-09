/** English or Apni Boli: which text a script line shows, and its English subtitle. */
export type Lang = 'en' | 'ab';

/** A line has `text` (English) and `ab` (Apni Boli). In Apni Boli the English becomes the subtitle, if wanted. */
export function lineFor(step: { text: string; ab?: string }, lang: Lang, subtitles: boolean): { text: string; sub?: string } {
  if (lang === 'ab' && step.ab) return { text: step.ab, sub: subtitles ? step.text : undefined };
  return { text: step.text };
}

/** A card has `title` and `sub` in English; `ab` holds the same two in Apni Boli. */
export function cardFor(card: { title: string; sub?: string; ab?: { title: string; sub?: string } }, lang: Lang) {
  return lang === 'ab' && card.ab ? card.ab : { title: card.title, sub: card.sub };
}
