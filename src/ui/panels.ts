import { h } from '../core/dom';
import type { Store, GameState } from '../core/store';
import { formatTime } from '../core/store';
import { listSaves, save, load, remove, isPersistent, type Slot } from '../core/save';
import { settings, updateSettings } from '../core/settings';
import { sfxPlay } from '../audio/audio';

export function openMenu(store: Store, overlay: HTMLElement, onLoad: (s: GameState) => void, onTitle: () => void): Promise<void> {
  sfxPlay('page');
  return new Promise((resolve) => {
    const content = h('div.content');
    const close = () => {
      overlay.classList.remove('on');
      overlay.innerHTML = '';
      resolve();
    };
    const tabs: [string, string][] = [['save', 'Save & load'], ['settings', 'Settings'], ['about', 'About']];
    const tabEls = tabs.map(([id, l]) => h('button.tab', { onclick: () => show(id) }, l));
    overlay.innerHTML = '';
    overlay.append(h('div.panel.notebook', {}, h('div.head', {}, h('h2', {}, 'The munshi\'s box')), h('button.close', { onclick: close }, 'close ×'), h('div.tabs', {}, tabEls), content));
    overlay.classList.add('on');

    function show(t: string) {
      tabEls.forEach((el, i) => el.classList.toggle('on', tabs[i][0] === t));
      content.innerHTML = '';
      if (t === 'save') {
        const metas = listSaves();
        const names: Record<Slot, string> = { auto: 'Autosave', 1: 'Slot 1', 2: 'Slot 2', 3: 'Slot 3' } as any;
        if (!isPersistent()) content.append(h('p.hand', {}, 'This browser is not letting the game store saves, so saves last only until you close the page.'));
        content.append(
          h('div.slots', {}, (['auto', '1', '2', '3'] as Slot[]).map((slot, i) => {
            const m = metas[i];
            return h('div.slotrow', {},
              h('div.meta', {}, h('b', {}, names[slot]), ' · ', m ? `${m.dayLabel}, ${formatTime(m.time)} · ${new Date(m.savedAt).toLocaleString()}` : 'empty'),
              slot !== 'auto' ? h('button.btn.small', { onclick: () => { save(slot, store.state); sfxPlay('stamp'); show('save'); } }, 'Save here') : null,
              m ? h('button.btn.small', { onclick: () => { const f = load(slot); if (f) { close(); onLoad(f.state); } } }, 'Load') : null,
              m && slot !== 'auto' ? h('button.btn.small.ghost', { onclick: () => { remove(slot); show('save'); } }, 'Erase') : null,
            );
          })),
          h('div.row', { style: { marginTop: '24px' } }, h('button.btn.small.ghost', { onclick: () => { close(); onTitle(); } }, 'Back to the title page')),
        );
      } else if (t === 'settings') {
        const st = settings();
        const seg = (key: keyof typeof st, opts: [any, string][]) => h('div.seg', {}, opts.map(([v, l]) => h((st[key] === v ? 'button.on' : 'button') as 'button', { onclick: () => { updateSettings({ [key]: v } as any); show('settings'); } }, l)));
        const range = (key: 'music' | 'ambience' | 'effects') => h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: st[key], oninput: (e: any) => updateSettings({ [key]: Number(e.target.value) } as any) });
        content.append(h('div.set', {},
          h('label', {}, 'Language'), seg('lang', [['en', 'English'], ['ab', 'Apni Boli']]),
          st.lang === 'ab' ? h('label', {}, 'English subtitles') : null,
          st.lang === 'ab' ? seg('subtitles', [[true, 'On'], [false, 'Off']]) : null,
          h('label', {}, 'Text size'), seg('textSize', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['xlarge', 'Very large']]),
          h('label', {}, 'Text speed'), seg('textSpeed', [[30, 'Slow'], [60, 'Normal'], [120, 'Fast'], [0, 'Instant']]),
          h('label', {}, 'Music'), seg('musicOn', [[true, 'On'], [false, 'Off']]),
          h('label', {}, 'Music volume'), range('music'),
          h('label', {}, 'Ambience'), range('ambience'),
          h('label', {}, 'Effects'), range('effects'),
          h('label', {}, 'Reduce motion'), seg('reduceMotion', [[false, 'Off'], [true, 'On']]),
          h('label', {}, 'Colour-safe highlights'), seg('colourSafe', [[false, 'Off'], [true, 'On']]),
        ));
      } else {
        content.append(h('div.lori', {},
          h('h3.print', {}, 'The Rawalpindi Experiments · Phase 1 slice'),
          h('p', {}, 'A murder-mystery puzzle game set in Rawalpindi in the monsoon of 1933, played on the real 1929 Survey of India map.'),
          h('p', {}, 'Map: Survey of India, Rāwalpindi Guide Map, 1929 (survey season 1926–27), scale 3 inches to a mile. Scan: John R. Borchert Map Library, University of Minnesota (Ames Library of South Asia).'),
          h('p', {}, 'History drawn from reporting in Dawn, The Express Tribune, The News, Arab News and Daily Times (notably Shiraz Hassan and Ammad Ali), The Guardian (Rob Evans, 2007), the Commonwealth War Graves Commission, and Rawalpindi memoirs. All characters except Budhan Bai are fictional; see the Archive notes in research/world_notes.md.'),
          h('p', {}, 'Fonts (open licences): Spectral, IM Fell English, Kalam, Courier Prime, Noto Nastaliq Urdu, Noto Sans Gurmukhi, Noto Sans Gujarati.'),
          h('p.hand', {}, 'For Tanch, and for everyone whose village is on a map they have never seen.'),
          h('p.hand.muted', {}, 'Keys: Space/Enter to advance · N notebook · M map · Esc menu · ` debug'),
        ));
      }
    }
    show('save');
  });
}

/** Hidden debug menu (backtick key): jump anywhere, unlock clues, set time. */
export function toggleDebug(store: Store, actions: { goto: (scene: string) => void; puzzle: (id: string) => void; map: () => void }) {
  const existing = document.querySelector('.debug');
  if (existing) {
    existing.remove();
    return;
  }
  const s = store.state;
  const btn = (label: string, fn: () => void) => h('button', { onclick: fn }, label);
  const box = h('div.debug', {},
    h('b', {}, 'DEBUG · ' + s.chapter + ' · ' + s.location + ' · at ' + s.at + ' · ' + formatTime(s.time)),
    h('h5', {}, 'Scenes'),
    ['prologue', 'prologueAfter', 'tanch', 'lane', 'bridge'].map((id) => btn(id, () => actions.goto(id))),
    btn('map', actions.map),
    h('h5', {}, 'Puzzles'),
    ['p03', 'p04', 'p05', 'p06'].map((id) => btn(id, () => actions.puzzle(id))),
    h('h5', {}, 'State'),
    btn('all slice clues', () => {
      ['clue-thursday', 'clue-no-english', 'clue-father-saying', 'clue-pemphigus', 'clue-cremation-noon', 'clue-blisters', 'clue-iron-wound', 'clue-no-grazes', 'clue-pagri-bolt', 'clue-garden-locked', 'clue-chowkidar'].forEach((id) => store.dispatch({ type: 'addClue', id }));
      ['tanch', 'lane', 'bridge'].forEach((id) => store.dispatch({ type: 'learnPlace', id }));
      store.dispatch({ type: 'setFlag', key: 'talkedMasi', value: true });
      store.dispatch({ type: 'setFlag', key: 'newsHeard', value: true });
    }),
    btn('solve p04+p05', () => { store.dispatch({ type: 'solve', puzzle: 'p04' }); store.dispatch({ type: 'solve', puzzle: 'p05' }); }),
    btn('dawn', () => store.dispatch({ type: 'setTime', time: 300 })),
    btn('noon', () => store.dispatch({ type: 'setTime', time: 720 })),
    btn('night', () => store.dispatch({ type: 'setTime', time: 1290 })),
    h('h5', {}, `Action log (${store.log.length})`),
    h('pre', { style: { whiteSpace: 'pre-wrap', maxHeight: '120px', overflow: 'auto' } }, store.log.slice(-12).map((a) => JSON.stringify(a)).join('\n')),
  );
  document.body.append(box);
}
