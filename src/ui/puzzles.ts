/**
 * Puzzle screens for the Phase 1 slice. Logic lives in src/logic/puzzles.ts;
 * these only draw, collect answers and report. Every puzzle has three hints,
 * written as Karam's own thoughts (design/PUZZLES.md).
 */
import { h, sleep } from '../core/dom';
import type { Store } from '../core/store';
import type { MapView } from './mapView';
import register from '../content/register.json';
import * as L from '../logic/puzzles';
import { sfxPlay } from '../audio/audio';

export const HINTS: Record<string, string[]> = {
  p03: [
    "He couldn't write English. Which letter did he need me for?",
    "'T.' and 'Ty.' are two different villages. Look at the key inside the cover.",
    'The 30th of June: Tanch, English. Then the letter goes address, greeting, reference, matter, request, closing.',
  ],
  p04: [
    'Abba said fire marks only where it touches. Where are the marks? Where aren\'t they?',
    'Collar, armpit, elbow, waistband: all places a shirt and shorts sit tight with sweat. The face is clean, as if covered.',
    'Something reached him through his clothes. The wound is round and rust-stained: iron.',
  ],
  p05: [
    "If he'd come from far upstream, what would the river have done to him on the way?",
    "'Ford' means knee-deep water over stones. And who was watching the garden steps, and the market wall?",
    'Not A (no grazes), not B (locked gate), not C (the chowkidar). The pagri is caught on the bridge bolt. He went in at the bridge.',
  ],
  p06: [
    'A print on top is newer than a print underneath.',
    "The bathers came at first light, and the police after them. What's under the bathers' feet?",
    "Jagat's boots, then the city shoe, then bare feet, then the police, then chappals.",
  ],
};

export function hintWidget(store: Store, id: string, host: HTMLElement) {
  const list = h('div.hint-list');
  const btn = h('button.btn.small', {}, 'Karam thinks…');
  const render = () => {
    const used = store.state.puzzles[id]?.hintsUsed ?? 0;
    list.innerHTML = '';
    HINTS[id].slice(0, used).forEach((t, i) => list.append(h('div.hint-note', {}, h('b', {}, ['nudge', 'stronger', 'answer'][i]), t)));
    btn.textContent = used >= 3 ? 'No more thoughts' : used === 0 ? 'Karam thinks…' : 'Think harder…';
    (btn as HTMLButtonElement).disabled = used >= 3;
  };
  btn.addEventListener('click', () => {
    store.dispatch({ type: 'hint', puzzle: id });
    sfxPlay('ink');
    render();
  });
  render();
  host.append(h('div.hints', {}, list, btn));
}

function panel(title: string, sub: string, onClose: () => void): { root: HTMLElement; content: HTMLElement } {
  const content = h('div.content');
  const root = h(
    'div.panel.puzzle',
    {},
    h('div.head', {}, h('h2', {}, title), h('span.sub', {}, sub)),
    h('button.close', { onclick: onClose, title: 'Put it aside for now' }, 'put aside ×'),
    content,
    h('div.solved-stamp', {}, 'SOLVED'),
  );
  return { root, content };
}

async function stampAndWait(root: HTMLElement) {
  sfxPlay('stamp');
  root.querySelector('.solved-stamp')?.classList.add('go');
  await sleep(1300);
}

/* =============================================================== P03 ===== */
export function registerPuzzle(store: Store, overlay: HTMLElement): Promise<boolean> {
  return new Promise((resolve) => {
    const close = (v: boolean) => {
      overlay.classList.remove('on');
      overlay.innerHTML = '';
      resolve(v);
    };
    const { root, content } = panel('My register of letters', 'Find the letter I wrote for Jagat, three weeks ago.', () => close(false));
    overlay.innerHTML = '';
    overlay.append(root);
    overlay.classList.add('on');
    const say = h('div.hand.say', {}, 'Which line is his?');
    let picked = '';
    const rows = register.entries.map((e) =>
      h(
        'tr',
        {
          tabindex: 0,
          dataset: { id: e.id },
          onclick: () => {
            picked = e.id;
            rows.forEach((r) => r.classList.toggle('on', r.dataset.id === e.id));
          },
        },
        h('td', {}, `${e.weekday} ${e.date.slice(8)}/${e.date.slice(5, 7)}`),
        h('td', {}, e.client),
        h('td', {}, e.language),
        h('td', {}, e.to),
        h('td', {}, e.fee),
        h('td.first', {}, e.first),
      ),
    );
    const step1 = h(
      'div.register',
      {},
      h(
        'div.ledger',
        {},
        h('table', {}, h('thead', {}, h('tr', {}, ['Date', 'Client', 'Lang.', 'To', 'Fee', 'First words'].map((t) => h('th', {}, t)))), h('tbody', {}, rows)),
      ),
      h(
        'div.cover',
        {},
        h('h4.print', {}, 'Inside the cover'),
        h('table.key', {}, register.key.map(([a, b]) => h('tr', {}, h('td.hand', {}, a), h('td', {}, b)))),
        h('p.hand.rule', {}, register.rule),
        say,
        h(
          'button.btn',
          {
            onclick: () => {
              if (!picked) return;
              store.dispatch({ type: 'attempt', puzzle: 'p03' });
              const r = L.checkRegisterEntry(picked);
              if (r === 'right') {
                sfxPlay('page');
                showStep2();
              } else {
                sfxPlay('wrong');
                say.textContent =
                  r === 'other-js'
                    ? "J.S., yes. But 'Ty.' is Tarlai, not Tanch, and that one is in Gurmukhi. Jagat could write Gurmukhi himself."
                    : 'Not his. Jagat needed me for something he could not write.';
              }
            },
          },
          'This is the one',
        ),
      ),
    );
    content.append(step1);
    hintWidget(store, 'p03', root);

    function showStep2() {
      content.innerHTML = '';
      const pool = h('div.frags');
      const sheet = h('div.letter-build');
      const order: string[] = [];
      const say2 = h('div.hand.say', {}, 'I kept no copy. But I remember the pieces. Put them back in order.');
      const draw = () => {
        pool.innerHTML = '';
        sheet.innerHTML = '';
        for (const f of register.fragments) {
          if (order.includes(f.id)) continue;
          pool.append(h('button.frag', { onclick: () => { order.push(f.id); sfxPlay('ink'); draw(); } }, f.text));
        }
        order.forEach((id, i) => {
          const f = register.fragments.find((x) => x.id === id)!;
          sheet.append(h('button.line', { title: 'Take this line back', onclick: () => { order.splice(i, 1); draw(); } }, f.text));
        });
        if (!order.length) sheet.append(h('div.empty.hand', {}, 'the sheet is blank'));
      };
      draw();
      content.append(
        h(
          'div.letter-step',
          {},
          h('div', {}, h('h4.print', {}, 'What I remember'), pool),
          h('div', {}, h('h4.print', {}, 'The letter'), sheet),
        ),
        h(
          'div.row.bottom',
          {},
          say2,
          h(
            'button.btn',
            {
              onclick: async () => {
                if (order.length < 6) {
                  say2.textContent = 'Every piece belongs somewhere.';
                  return;
                }
                store.dispatch({ type: 'attempt', puzzle: 'p03' });
                const res = L.checkLetterOrder(order);
                if (res.correct) {
                  store.dispatch({ type: 'solve', puzzle: 'p03' });
                  store.dispatch({ type: 'addLetter', id: 'jagat-to-rustom' });
                  await stampAndWait(root);
                  close(true);
                } else {
                  sfxPlay('wrong');
                  say2.textContent = `It doesn't read right yet. ${res.rightPlaces} of the six lines sit where they should.`;
                }
              },
            },
            'Read it back',
          ),
        ),
      );
    }
  });
}

/* =============================================================== P04 ===== */
const BODY_FINDINGS: Record<L.BodyRegion, { label: string; text: string; x: number; y: number; marked: boolean }> = {
  face: { label: 'Face', text: 'Clear. Not one blister.', x: 200, y: 92, marked: false },
  temple: { label: 'Temple', text: 'One round dent, the size of a big coin, with a rust-brown smear in it.', x: 236, y: 78, marked: true },
  neck: { label: 'Neck', text: 'Blisters in a ring, exactly where a shirt collar sits.', x: 200, y: 142, marked: true },
  armpits: { label: 'Armpits', text: 'Blisters, raw and weeping.', x: 150, y: 196, marked: true },
  elbows: { label: 'Inner elbows', text: 'Blisters in the folds of both elbows.', x: 116, y: 262, marked: true },
  palms: { label: 'Palms', text: 'Clear. No grazes either: the hands of a man who did not scrape along any stones.', x: 92, y: 352, marked: false },
  waist: { label: 'Waist', text: 'A band of blisters where a waistband sits tight.', x: 200, y: 302, marked: true },
  knees: { label: 'Backs of the knees', text: 'Blisters just below where army shorts end. Knees themselves unscraped.', x: 178, y: 452, marked: true },
};

export function bodyPuzzle(store: Store, overlay: HTMLElement): Promise<boolean> {
  return new Promise((resolve) => {
    const close = (v: boolean) => {
      overlay.classList.remove('on');
      overlay.innerHTML = '';
      resolve(v);
    };
    const { root, content } = panel('Jagat', 'Look properly. You will only get this one morning.', () => close(false));
    overlay.innerHTML = '';
    overlay.append(root);
    overlay.classList.add('on');
    const seen = new Set<string>((store.state.puzzles.p04?.data as string[]) ?? []);
    const list = h('ol.findings');
    const qs = h('div.questions');
    const svgNS = 'http://www.w3.org/2000/svg';
    const fig = document.createElementNS(svgNS, 'svg');
    fig.setAttribute('viewBox', '0 0 400 560');
    fig.classList.add('bodyfig');
    fig.innerHTML = `
      <g fill="none" stroke="#4a3424" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9">
        <ellipse cx="200" cy="86" rx="38" ry="46" fill="#efe6d2"/>
        <path d="M184 130 L184 150 M216 130 L216 150"/>
        <path d="M184 150 C150 154, 130 166, 126 190 L 104 300 L 92 360 M216 150 C250 154, 270 166, 274 190 L 296 300 L 308 360" />
        <path d="M150 190 L148 312 L170 312 M250 190 L252 312 L230 312 M148 312 C160 318, 240 318, 252 312"/>
        <path d="M156 314 L150 430 L146 520 M244 314 L250 430 L254 520 M190 330 L184 520 M210 330 L216 520"/>
        <path d="M138 410 L262 410" stroke-dasharray="4 4" opacity=".5"/>
      </g>
      <text x="270" y="415" font-family="Kalam" font-size="14" fill="#6b5238">shorts end</text>`;
    const marks = document.createElementNS(svgNS, 'g');
    fig.append(marks);
    const drawMarks = () => {
      marks.innerHTML = '';
      for (const [k, f] of Object.entries(BODY_FINDINGS)) {
        const done = seen.has(k);
        const g = document.createElementNS(svgNS, 'g');
        g.setAttribute('class', 'bodypt' + (done ? ' done' : ''));
        g.setAttribute('tabindex', '0');
        g.innerHTML = `<circle cx="${f.x}" cy="${f.y}" r="16" fill="${done ? (f.marked ? 'rgba(165,67,47,.25)' : 'rgba(111,127,82,.25)') : 'rgba(239,227,200,.6)'}" stroke="${done ? '#a5432f' : '#2c3a57'}" stroke-width="2" stroke-dasharray="${done ? '0' : '4 3'}"/>
          ${done && f.marked ? Array.from({ length: 6 }, (_, i) => `<circle cx="${f.x + Math.cos(i) * 9}" cy="${f.y + Math.sin(i * 1.7) * 7}" r="2.6" fill="#a5432f" opacity=".8"/>`).join('') : ''}
          ${done && !f.marked ? `<path d="M${f.x - 6} ${f.y} l4 5 l9 -10" stroke="#6f7f52" stroke-width="2.4" fill="none"/>` : ''}
          <title>${f.label}</title>`;
        g.addEventListener('click', () => examine(k as L.BodyRegion));
        g.addEventListener('keydown', (e: Event) => { if ((e as KeyboardEvent).key === 'Enter') examine(k as L.BodyRegion); });
        marks.append(g);
      }
    };
    const drawList = () => {
      list.innerHTML = '';
      for (const k of L.BODY_REGIONS) {
        if (!seen.has(k)) continue;
        const f = BODY_FINDINGS[k];
        list.append(h('li', {}, h('b.print', {}, f.label + ': '), h('span.hand', {}, f.text)));
      }
      if (!seen.size) list.append(h('li.hand.muted', {}, 'Click each circle on the drawing to look closely.'));
    };
    const examine = (k: L.BodyRegion) => {
      if (seen.has(k)) return;
      seen.add(k);
      store.dispatch({ type: 'attempt', puzzle: 'p04' });
      sfxPlay('ink');
      drawMarks();
      drawList();
      if (L.bodyFullyExamined([...seen])) showQuestions();
    };
    const showQuestions = () => {
      qs.innerHTML = '';
      const q1 = [
        ['disease', 'A sickness from inside him, as the doctor says'],
        ['contact', 'Something that touched him through his clothes, where the sweat sits; his face was covered'],
        ['water', 'The river water itself'],
      ];
      const q2 = [
        ['stone', 'A stone in the river'],
        ['stick', 'A stick or a lathi'],
        ['iron', 'Something iron and round, the size of a bolt-head'],
      ];
      let a1 = '', a2 = '';
      const say = h('div.hand.say', {}, 'Abba\'s saying. Where are the marks, and where are they not?');
      const group = (name: string, opts: string[][], set: (v: string) => void) =>
        h('div.q', {}, opts.map(([v, t]) => h('label.opt', {}, h('input', { type: 'radio', name, value: v, onchange: () => set(v) }), h('span', {}, t))));
      qs.append(
        h('h4.print', {}, 'What made the blisters?'),
        group('q1', q1, (v) => (a1 = v)),
        h('h4.print', {}, 'What made the wound at his temple?'),
        group('q2', q2, (v) => (a2 = v)),
        h('div.row', {}, h('button.btn', {
          onclick: async () => {
            if (!a1 || !a2) { say.textContent = 'Both, Karam.'; return; }
            store.dispatch({ type: 'attempt', puzzle: 'p04' });
            const r = L.checkBody(a1, a2);
            if (r.cause && r.wound) {
              store.dispatch({ type: 'solve', puzzle: 'p04', data: [...seen] });
              ['clue-blisters', 'clue-iron-wound', 'clue-no-grazes'].forEach((id) => store.dispatch({ type: 'addClue', id }));
              await stampAndWait(root);
              close(true);
            } else {
              sfxPlay('wrong');
              say.textContent = r.cause ? 'The blisters, yes. But that wound: think what is round and leaves rust.' : r.wound ? 'Iron, yes. But a sickness would mark him everywhere. Look where the marks are not.' : 'No. Look again at where the marks are, and where they are not.';
            }
          },
        }, 'That is what I saw'), say),
      );
    };
    content.append(h('div.body-puzzle', {}, fig, h('div.side', {}, h('h4.print', {}, 'What I see'), list, qs)));
    drawMarks();
    drawList();
    if (L.bodyFullyExamined([...seen])) showQuestions();
    hintWidget(store, 'p04', root);
  });
}

/* =============================================================== P05 ===== */
/** Why each wrong mark can't be it; every reason comes from a clue gained at the bridge. */
const NOT_HERE: Record<L.EntryPoint, string> = {
  A: "Not the Redoubt ford. That's knee-deep water over stones. Anything that came down through it would be scraped raw, and there isn't a graze on him.",
  B: "Not the garden steps. The Sardar's gate is locked at night and the mali sleeps across it. Baba Fazlu is sure nobody went down.",
  C: 'Not the Ganj Mandi wall. Chaudhri Rehmat sat on it all night and saw nothing go into the water but rain and flowers.',
  D: '',
};

/** P05 is played on the map itself: pick one of four pencil marks on the Lei. */
export async function currentPuzzle(store: Store, map: MapView, think: (text: string) => Promise<void>): Promise<boolean> {
  const host = h('div.map-hints');
  map.el.append(host);
  hintWidget(store, 'p05', host);
  let solved = false;
  await map.open({
    mode: 'entryPoint',
    onEntryPick: async (p) => {
      store.dispatch({ type: 'attempt', puzzle: 'p05' });
      if (L.checkEntryPoint(p)) {
        solved = true;
        store.dispatch({ type: 'solve', puzzle: 'p05', data: p });
        store.dispatch({ type: 'addClue', id: 'clue-entered-bridge' });
        sfxPlay('stamp');
        await sleep(1100);
        return true;
      }
      sfxPlay('wrong');
      await think(NOT_HERE[p]);
      return false;
    },
  });
  host.remove();
  return solved;
}

/* =============================================================== P06 ===== */
const PRINTS: Record<L.PrintSet, { label: string; desc: string; color: string }> = {
  boots: { label: 'Army boots', desc: 'Hobnailed ammunition boots, like the ones on Jagat\'s feet.', color: '#3c3a37' },
  brogue: { label: 'A city shoe', desc: 'An English brogue. The heel shows five nails and a gap where a sixth should be.', color: '#7a2a1e' },
  bare: { label: 'Bare feet', desc: 'The men who came down for wazu at first light.', color: '#8a6a4f' },
  police: { label: 'Police boots', desc: 'Two pairs. The constables.', color: '#5b6a3a' },
  chappal: { label: 'Chappals', desc: 'Peshawari chappals, the straps pressed clean into the mud.', color: '#2c3a57' },
};

export function footprintsPuzzle(store: Store, overlay: HTMLElement): Promise<boolean> {
  return new Promise((resolve) => {
    const close = (v: boolean) => {
      overlay.classList.remove('on');
      overlay.innerHTML = '';
      resolve(v);
    };
    const { root, content } = panel('The mud at the bridge end', 'Which prints came first?', () => close(false));
    overlay.innerHTML = '';
    overlay.append(root);
    overlay.classList.add('on');
    const order: L.PrintSet[] = [];
    const say = h('div.hand.say', {}, 'Pick them from oldest to newest. Hover over each to see what lies on top of what.');
    const mud = h('div.mud', { html: mudSvg() });
    const pool = h('div.printpool');
    const slots = h('ol.printslots');
    const draw = () => {
      pool.innerHTML = '';
      slots.innerHTML = '';
      for (const k of L.PRINT_SETS) {
        if (order.includes(k)) continue;
        pool.append(
          h('button.printcard', {
            onmouseenter: () => mud.dataset.hl = k,
            onmouseleave: () => delete mud.dataset.hl,
            onfocus: () => mud.dataset.hl = k,
            onclick: () => { order.push(k); sfxPlay('ink'); draw(); },
          }, h('b.print', { style: { color: PRINTS[k].color } }, PRINTS[k].label), h('span', {}, PRINTS[k].desc)),
        );
      }
      for (let i = 0; i < 5; i++) {
        const k = order[i];
        slots.append(h('li', {}, k ? h('button.slot', { onclick: () => { order.splice(i, 1); draw(); } }, PRINTS[k].label) : h('span.hand.muted', {}, i === 0 ? 'oldest' : i === 4 ? 'newest' : '…')));
      }
    };
    draw();
    content.append(
      h('div.prints-puzzle', {}, mud, h('div.side', {}, h('h4.print', {}, 'Prints'), pool, h('h4.print', {}, 'Oldest to newest'), slots)),
      h('div.row.bottom', {}, say, h('button.btn', {
        onclick: async () => {
          if (order.length < 5) { say.textContent = 'All five, in order.'; return; }
          store.dispatch({ type: 'attempt', puzzle: 'p06' });
          const r = L.checkPrintOrder(order);
          if (r.correct) {
            store.dispatch({ type: 'solve', puzzle: 'p06' });
            store.dispatch({ type: 'addClue', id: 'clue-brogue' });
            await stampAndWait(root);
            close(true);
          } else {
            sfxPlay('wrong');
            say.textContent = L.consistentWithOverlaps(order)
              ? `Close. ${r.rightPlaces} of five are right.`
              : 'One of these lies on top of a print you have called newer. Look again where they cross.';
          }
        },
      }, 'That is the order')),
    );
    hintWidget(store, 'p06', root);
  });
}

/** The mud, drawn as overlapping trails. Later prints are drawn over earlier ones. */
function mudSvg(): string {
  const boot = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-9 -20 C -11 -6, -10 10, -6 20 L 6 20 C 10 10, 11 -6, 9 -20 C 4 -26, -4 -26, -9 -20 Z" fill="#3c3a37" opacity=".55"/>${[-12, -6, 0, 6, 12].map((dy) => `<circle cx="-3" cy="${dy}" r="1.3" fill="#1d1712"/><circle cx="3" cy="${dy}" r="1.3" fill="#1d1712"/>`).join('')}</g>`;
  const brogue = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-8 -22 C -10 -6, -9 8, -6 18 L 6 18 C 9 8, 10 -6, 8 -22 C 4 -28, -4 -28, -8 -22 Z" fill="#7a2a1e" opacity=".5"/><path d="M-6 10 L6 10 M-6 10 L-6 18 L6 18 L6 10" stroke="#4a1a12" fill="none" stroke-width="1"/>${[[-4, 12], [0, 12], [4, 12], [-4, 16], [0, 16]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.2" fill="#2f110b"/>`).join('')}<circle cx="4" cy="16" r="1.6" fill="none" stroke="#2f110b" stroke-width=".7" stroke-dasharray="1 1"/></g>`;
  const bare = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy="4" rx="7" ry="14" fill="#8a6a4f" opacity=".5"/>${[-6, -2, 2, 6].map((cx, i) => `<circle cx="${cx}" cy="${-13 - (i === 0 ? 2 : 0)}" r="2.2" fill="#8a6a4f" opacity=".6"/>`).join('')}</g>`;
  const police = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-9 -21 C -11 -6, -10 10, -6 21 L 6 21 C 10 10, 11 -6, 9 -21 C 4 -27, -4 -27, -9 -21 Z" fill="#5b6a3a" opacity=".5"/><path d="M-7 -10 L7 -10 M-7 -2 L7 -2 M-7 6 L7 6" stroke="#2e3818" stroke-width="1.2"/></g>`;
  const chappal = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-9 -22 C -12 -4, -10 12, -6 22 L 6 22 C 10 12, 12 -4, 9 -22 C 4 -28, -4 -28, -9 -22 Z" fill="#2c3a57" opacity=".45"/><path d="M-9 -6 L9 -2 M-9 2 L9 6" stroke="#1a2440" stroke-width="2"/></g>`;
  const trail = (f: (x: number, y: number, a: number) => string, x0: number, y0: number, dx: number, dy: number, n: number, a: number, cls: string) =>
    `<g class="set ${cls}">${Array.from({ length: n }, (_, i) => f(x0 + dx * i + (i % 2 ? 14 : -14), y0 + dy * i, a)).join('')}</g>`;
  return `<svg viewBox="0 0 560 420" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="mudw"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></defs>
    <rect width="560" height="420" fill="#a08c6c"/>
    <rect width="560" height="420" fill="#8c7a5e" filter="url(#mudw)" opacity=".5"/>
    <path d="M0 0 L560 0 L560 40 L0 70 Z" fill="#6f6250" opacity=".6"/><text x="16" y="28" font-family="Kalam" font-size="16" fill="#efe3c8">to the bridge planks ↑</text>
    <text x="400" y="404" font-family="Kalam" font-size="15" fill="#3a2c20">Ratta Road (to Sadr) →</text>
    ${trail(boot, 120, 380, 22, -48, 8, -24, 'boots')}
    ${trail(brogue, 300, 80, 40, 42, 8, 136, 'brogue')}
    ${trail(bare, 60, 140, 60, 26, 8, 70, 'bare')}
    ${trail(police, 470, 380, -40, -40, 8, 228, 'police')}
    ${trail(chappal, 520, 120, -50, 30, 8, 250, 'chappal')}
  </svg>`;
}
