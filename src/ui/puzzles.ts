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
import { smooth } from '../art/kit';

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
    // a plain outline, the way a doctor's casebook draws a body: no wounds pictured, only where to look
    const outline = smooth([
      [184, 150], [146, 164], [128, 180], [118, 214], [108, 262], [98, 320], [92, 338], [84, 350], [86, 366], [96, 376], [104, 368], [106, 352], [104, 340],
      [110, 318], [118, 282], [128, 248], [138, 222], [150, 200], [152, 240], [156, 280], [158, 300], [152, 318], [150, 360], [151, 412], [154, 450], [157, 490], [158, 522],
      [156, 532], [162, 540], [184, 541], [186, 532], [182, 522], [186, 490], [190, 450], [194, 412], [198, 372], [200, 346],
      [202, 372], [206, 412], [210, 450], [214, 490], [218, 522], [214, 532], [216, 541], [238, 540], [244, 532], [242, 522], [243, 490], [246, 450], [249, 412], [250, 360], [248, 318],
      [242, 300], [244, 280], [248, 240], [250, 200], [262, 222], [272, 248], [282, 282], [290, 318], [296, 340], [294, 352], [296, 368], [304, 376], [314, 366], [316, 350], [308, 338],
      [302, 320], [292, 262], [282, 214], [272, 180], [254, 164], [216, 150],
    ]);
    fig.innerHTML = `
      <rect x="0" y="0" width="400" height="560" fill="#f4ecda"/>
      <path d="M20 40 L380 40 M20 520 L380 520" stroke="#a5432f" stroke-width="0.8" opacity=".35"/>
      <g stroke="#4a3424" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="${outline}" fill="#efe4cc"/>
        <ellipse cx="200" cy="88" rx="36" ry="44" fill="#efe4cc"/>
        <path d="M187 130 L185 150 M213 130 L215 150" fill="none"/>
        <path d="M164 92 C 158 88, 158 100, 164 104 M236 92 C 242 88, 242 100, 236 104" fill="none" stroke-width="1.5"/>
      </g>
      <g fill="none" stroke="#4a3424" stroke-width="1.2" stroke-linecap="round" opacity=".7">
        <path d="M176 162 C 184 166, 192 166, 198 163 M224 162 C 216 166, 208 166, 202 163"/>
        <path d="M178 148 C 188 158, 212 158, 222 148" stroke-dasharray="3 3"/>
        <path d="M156 304 C 180 312, 220 312, 246 304"/>
        <path d="M200 312 L 200 346 M172 450 q6 4 12 0 M216 450 q6 4 12 0"/>
        <path d="M88 360 l-2 8 M92 363 l-1 9 M97 364 l0 9 M300 364 l0 9 M305 363 l1 9 M310 360 l2 8"/>
      </g>
      <path d="M138 410 L262 410" stroke="#4a3424" stroke-dasharray="4 4" opacity=".5"/>
      <text x="270" y="415" font-family="Kalam" font-size="14" fill="#6b5238">shorts end</text>
      <text x="320" y="308" font-family="Kalam" font-size="13" fill="#6b5238" opacity=".8">waistband</text><path d="M252 306 L316 304" stroke="#6b5238" stroke-width="0.7" stroke-dasharray="2 3" opacity=".6"/>
      <text x="262" y="140" font-family="Kalam" font-size="13" fill="#6b5238" opacity=".8">collar</text>`;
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

/**
 * The mud at the Ratta end of the bridge. The prints are opaque impressions,
 * drawn oldest set first, so where two cross the newer one visibly covers the
 * older. The crossings are placed to show the overlaps in L.OVERLAPS (brogue
 * over boots, bare feet over brogue, police over both, chappals over police);
 * see design/PUZZLES.md, P06.
 */
function mudSvg(): string {
  const toe = (x: number, y: number, r: number) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const SOLE: Record<L.PrintSet, string> = {
    boots: 'M-9.5 -21 C -11.5 -6, -10.5 10, -6.5 21 L 6.5 21 C 10.5 10, 11.5 -6, 9.5 -21 C 4.5 -27, -4.5 -27, -9.5 -21 Z',
    brogue: 'M-7.5 -25 C -9.5 -11, -8.5 1, -6 6 L 6 6 C 8.5 1, 9.5 -11, 7.5 -25 C 4 -31, -4 -31, -7.5 -25 Z M-6.5 10 L 6.5 10 L 6.5 21 L -6.5 21 Z',
    bare: 'M-5.5 -9 C -8.5 0, -7.5 11, -4.5 18 C -2 22.5, 4 22.5, 5.5 16 C 7.5 8, 7.5 -3, 5.5 -9 C 3 -14, -3 -14, -5.5 -9 Z ' + toe(-5, -14.5, 2.6) + toe(-1, -17.4, 2.1) + toe(2.6, -17, 1.9) + toe(5.6, -14.6, 1.6),
    police: 'M-9.5 -22 C -11.5 -6, -10.5 10, -6.5 22 L 6.5 22 C 10.5 10, 11.5 -6, 9.5 -22 C 4.5 -28, -4.5 -28, -9.5 -22 Z',
    chappal: 'M-9.5 -23 C -12.5 -4, -10.5 12, -6.5 23 L 6.5 23 C 10.5 12, 12.5 -4, 9.5 -23 C 4.5 -29, -4.5 -29, -9.5 -23 Z',
  };
  const TONE: Record<L.PrintSet, string> = { boots: '#4b4338', brogue: '#5c382c', bare: '#6e5541', police: '#4b5034', chappal: '#3e4556' };
  const dots = (pts: number[][], r: number, c: string) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const DETAIL: Record<L.PrintSet, string> = {
    // hobnails in rows, an iron heel plate
    boots: dots([-14, -8, -2, 4].flatMap((y) => [[-4, y], [0, y], [4, y]]), 1.25, '#1b1611') + '<path d="M-6 14 C -3 19, 3 19, 6 14" stroke="#1b1611" stroke-width="1.6" fill="none"/>',
    // a brogue's punched toe-cap, and five heel nails with a gap where the sixth should be
    brogue: dots([[-4, -20], [-1.3, -21.5], [1.3, -21.5], [4, -20]], 0.8, '#2a130d') + dots([[-4, 13], [0, 13], [4, 13], [-4, 18], [0, 18]], 1.3, '#1e0b07') + '<circle cx="4" cy="18" r="1.7" fill="none" stroke="#e8d6b4" stroke-width="0.7" stroke-dasharray="1 1"/>',
    bare: '<path d="M-3 6 C -1 9, 2 9, 4 6" stroke="#4a3828" stroke-width="0.8" fill="none" opacity="0.7"/>',
    // a police boot: a barred sole
    police: '<path d="M-8 -14 L8 -14 M-8.5 -6 L8.5 -6 M-8.5 2 L8.5 2 M-7.5 10 L7.5 10 M-6.5 17 L6.5 17" stroke="#262a17" stroke-width="1.5"/>',
    // a Peshawari chappal: the straps pressed in, the toe loop
    chappal: '<path d="M-9 -7 L9 -3 M-9 1 L9 5" stroke="#262c3a" stroke-width="2.4"/><circle cx="0" cy="-15" r="3" fill="none" stroke="#262c3a" stroke-width="1.4"/>',
  };
  const print = (k: L.PrintSet, [x, y, a]: L.Print) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(0.76)"><path d="${SOLE[k]}" fill="none" stroke="#c9b493" stroke-width="3.4" stroke-linejoin="round"/><path d="${SOLE[k]}" fill="${TONE[k]}" stroke="#2b2118" stroke-width="0.9"/>${DETAIL[k]}</g>`;
  let pebbles = '';
  for (let k = 0; k < 60; k++) {
    const x = (k * 97) % 560, y = 70 + ((k * 53) % 350);
    pebbles += `<ellipse cx="${x}" cy="${y}" rx="${1.5 + (k % 3)}" ry="${1 + (k % 2)}" fill="#7d6a52" opacity="0.7"/>`;
  }
  return `<svg viewBox="0 0 560 420" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="mudw"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter>
      <filter id="mudg"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0 0.17  0 0 0 -1.4 1.1"/></filter>
    </defs>
    <rect width="560" height="420" fill="#a38f6f"/>
    <rect width="560" height="420" fill="#8a775b" filter="url(#mudw)" opacity=".55"/>
    <path d="M0 330 C 120 316, 200 350, 330 340 C 420 334, 500 356, 560 350 L 560 420 L 0 420 Z" fill="#7f6d55" opacity="0.4"/>
    <path d="M60 120 C 90 110, 140 118, 150 130 C 130 140, 80 138, 60 120 Z M430 240 C 460 232, 520 236, 530 248 C 500 258, 450 256, 430 240 Z" fill="#9aa3a3" opacity="0.55"/>
    ${pebbles}
    <path d="M0 0 L560 0 L560 46 L0 70 Z" fill="#6d5438"/>
    <path d="M0 12 L560 6 M0 26 L560 18 M0 40 L560 30 M0 54 L560 42 M90 2 L90 64 M230 2 L232 56 M380 2 L380 50" stroke="#3b2a1c" stroke-width="1.2" opacity="0.7"/>
    <text x="16" y="32" font-family="Kalam" font-size="16" fill="#efe3c8">to the bridge planks ↑</text>
    ${L.PRINT_ORDER.map((k) => `<g class="set ${k}">${L.PRINT_TRAILS[k].map((t) => print(k, t)).join('')}</g>`).join('')}
    <rect x="386" y="394" width="170" height="22" fill="#a38f6f" opacity="0.9"/><text x="394" y="410" font-family="Kalam" font-size="15" fill="#3a2c20">Ratta Road (to Sadr) →</text>
    <rect width="560" height="420" filter="url(#mudg)" opacity="0.35" pointer-events="none"/>
  </svg>`;
}
