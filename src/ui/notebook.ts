import { h } from '../core/dom';
import type { Store } from '../core/store';
import clues from '../content/clues.json';
import people from '../content/people.json';
import places from '../content/places.json';
import glossary from '../content/glossary.json';
import lori from '../content/lori.json';
import register from '../content/register.json';
import { portrait } from '../art/portraits';
import { STAMP } from './dialogue';
import { sfxPlay } from '../audio/audio';

type Tab = 'clues' | 'people' | 'places' | 'letters' | 'lori' | 'glossary';

export function openNotebook(store: Store, overlay: HTMLElement, start: Tab = 'clues'): Promise<void> {
  sfxPlay('page');
  return new Promise((resolve) => {
    const s = store.state;
    const content = h('div.content');
    const tabs: [Tab, string][] = [
      ['clues', `Clues (${s.clues.length})`],
      ['people', 'People'],
      ['places', 'Places · Then & Now'],
      ['letters', 'Letters'],
      ['lori', 'Lori'],
      ['glossary', 'Glossary'],
    ];
    const tabEls = tabs.map(([id, label]) => h('button.tab', { onclick: () => show(id) }, label));
    const close = () => {
      overlay.classList.remove('on');
      overlay.innerHTML = '';
      window.removeEventListener('keydown', esc);
      resolve();
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', esc);
    const root = h(
      'div.panel.notebook',
      {},
      h('div.head', {}, h('h2', {}, "Karam's notebook"), h('span.sub', {}, `${s.dayLabel}`)),
      h('button.close', { onclick: close }, 'close ×'),
      h('div.tabs', {}, tabEls),
      content,
    );
    overlay.innerHTML = '';
    overlay.append(root);
    overlay.classList.add('on');

    function show(t: Tab) {
      sfxPlay('page');
      tabEls.forEach((el, i) => el.classList.toggle('on', tabs[i][0] === t));
      content.innerHTML = '';
      const C = clues as Record<string, any>;
      const P = people as Record<string, any>;
      const PL = places as Record<string, any>;
      if (t === 'clues') {
        if (!s.clues.length) content.append(h('p.hand', {}, 'Nothing yet. Look closely; listen to people.'));
        content.append(h('div.cards', {}, s.clues.map((id) => C[id] && h('div.cardc', { html: STAMP.replace('<svg', '<svg class="stamp"') }, h('h4', {}, C[id].title), h('p', {}, C[id].text), h('div.from', {}, C[id].from)))));
      } else if (t === 'people') {
        content.append(h('div.people', {}, s.people.map((id) => P[id] && h('div.person', {}, h('div.pp', { html: portrait(id, 'nb' + id) }), h('div', {}, h('h4', {}, P[id].name), h('p.role', {}, P[id].role), h('p.note', {}, P[id].note))))));
      } else if (t === 'places') {
        for (const id of s.places) {
          const p = PL[id];
          if (!p) continue;
          content.append(h('div.place', {}, h('h4', {}, p.name), h('div.printed', {}, `On the 1929 map: ${p.printed}`), h('div.tn', {}, h('div', {}, h('h5', {}, 'Then'), h('p', {}, p.then)), h('div', {}, h('h5', {}, 'Now'), h('p', {}, p.now)))));
        }
      } else if (t === 'letters') {
        if (s.letters.includes('jagat-to-rustom')) {
          const order = ['address', 'greeting', 'reference', 'matter', 'request', 'closing'];
          const text = order.map((id) => register.fragments.find((f) => f.id === id)!.text).join('\n\n');
          content.append(h('p.hand', {}, 'Written by me for Jagat Singh, Friday 30 June 1933. Two annas. Reconstructed from memory.'), h('div.letter-sheet', {}, text));
        } else content.append(h('p.hand', {}, 'No letters yet.'));
      } else if (t === 'lori') {
        const L = lori as any;
        content.append(
          h('div.lori', {},
            h('h3.print', {}, L.title),
            h('p.hand.muted', {}, 'Masi Harnam\'s lullaby, as she sings it.'),
            h('div.verse', {}, h('div.pa', {}, L.refrain.pa), h('div.en', {}, L.refrain.en)),
            L.verses.map((v: any) => (s.lori.includes(v.id) ? h('div.verse', {}, h('div.pa', {}, v.pa), h('div.en', {}, v.en)) : h('div.verse.locked', {}, '· · · not heard yet · · ·'))),
            h('p.hand.muted', {}, L.note),
          ),
        );
      } else if (t === 'glossary') {
        content.append(h('dl.gloss', {}, Object.entries(glossary as Record<string, string>).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])));
      }
    }
    show(start);
  });
}
