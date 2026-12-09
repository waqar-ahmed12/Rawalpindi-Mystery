import { h, waitForAdvance } from '../core/dom';
import { settings } from '../core/settings';
import { portrait } from '../art/portraits';
import people from '../content/people.json';
import clues from '../content/clues.json';
import { lineFor } from '../core/lang';
import { sfxPlay } from '../audio/audio';

const PEOPLE = people as Record<string, { name: string }>;

export class Dialogue {
  el: HTMLElement;
  private box: HTMLElement;
  private skipTyping = false;

  constructor() {
    this.box = h('div.dbox');
    this.el = h('div.layer#dialogue', {}, this.box);
  }

  /** Show one line and wait for the player to advance. */
  async say(who: string, raw: string | { text: string; ab?: string }) {
    const { text, sub } = typeof raw === 'string' ? { text: raw, sub: undefined } : lineFor(raw, settings().lang, settings().subtitles);
    const kind = who === 'narr' ? 'narr' : who === 'think' ? 'think' : 'person';
    this.box.className = `dbox ${kind}`;
    this.box.innerHTML = '';
    const showPortrait = kind !== 'narr';
    const pid = who === 'think' ? 'think' : who;
    const name = kind === 'narr' ? '' : kind === 'think' ? 'Karam (thinking)' : PEOPLE[who]?.name ?? who;
    const textEl = h('div.text');
    // DOM append() would print a null as the text "null", so the portrait is added only when there is one
    if (showPortrait) this.box.append(h('div.portrait', { html: portrait(pid, pid + Math.random().toString(36).slice(2, 6)) }));
    this.box.append(h('div.body', {}, name ? h('div.who', {}, name) : null, textEl, sub ? h('div.sub', {}, sub) : null), h('div.more', {}, 'click ▸'));
    this.el.classList.add('on');
    await this.type(textEl, text);
    this.box.classList.add('done');
    await waitForAdvance(this.el);
    this.box.classList.remove('done');
  }

  private async type(el: HTMLElement, text: string) {
    const cps = settings().textSpeed;
    if (!cps || settings().reduceMotion) {
      el.textContent = text;
      return;
    }
    this.skipTyping = false;
    const skip = () => (this.skipTyping = true);
    this.el.addEventListener('click', skip, { once: true });
    const keySkip = (e: KeyboardEvent) => {
      if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) this.skipTyping = true;
    };
    window.addEventListener('keydown', keySkip);
    const delay = 1000 / cps;
    for (let i = 1; i <= text.length; i++) {
      if (this.skipTyping) break;
      el.textContent = text.slice(0, i);
      const ch = text[i - 1];
      await new Promise((r) => setTimeout(r, ch === '.' || ch === '?' || ch === '!' ? delay * 6 : ch === ',' ? delay * 3 : delay));
    }
    el.textContent = text;
    window.removeEventListener('keydown', keySkip);
    this.el.removeEventListener('click', skip);
    await new Promise((r) => setTimeout(r, 80));
  }

  async choose(who: string, options: string[]): Promise<number> {
    this.box.className = 'dbox think';
    this.box.innerHTML = '';
    return new Promise((resolve) => {
      const list = h(
        'div.choices',
        {},
        options.map((o, i) =>
          h('button.choice', {
            onclick: (e: Event) => {
              e.stopPropagation();
              resolve(i);
            },
          }, o),
        ),
      );
      this.box.append(h('div.portrait', { html: portrait('think', 'ch' + Date.now()) }), h('div.body', {}, h('div.who', {}, 'Karam'), list));
      this.el.classList.add('on');
      (list.querySelector('button') as HTMLButtonElement)?.focus();
    });
  }

  hide() {
    this.el.classList.remove('on');
  }
}

export class Toast {
  el = h('div.layer#toast');
  clue(id: string) {
    const c = (clues as Record<string, { title: string }>)[id];
    if (!c) return;
    sfxPlay('clue');
    const t = h('div.toast', { html: STAMP }, h('small', {}, 'Into the notebook'), c.title);
    this.el.append(t);
    setTimeout(() => t.remove(), 3600);
  }
  note(text: string, small = 'Noted') {
    const t = h('div.toast', { html: STAMP }, h('small', {}, small), text);
    this.el.append(t);
    setTimeout(() => t.remove(), 3600);
  }
}

/** A small round ink stamp: a pen nib inside a ring. */
export const STAMP = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="#a5432f" stroke-width="2.2" stroke-dasharray="3 1.5"/><path d="M20 8 L26 20 L20 31 L14 20 Z" fill="#a5432f" opacity=".85"/><circle cx="20" cy="21" r="2" fill="#efe3c8"/><path d="M20 23 L20 31" stroke="#efe3c8" stroke-width="1"/></svg>`;
