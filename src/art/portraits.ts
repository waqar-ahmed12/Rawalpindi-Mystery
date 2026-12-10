/**
 * Dialogue portraits: three-quarter heads in sepia ink with watercolour washes,
 * like studies in a munshi's sketchbook. Every face is built from the same
 * drawing with a few settings (age, jaw, hair, headwear, clothes), so the cast
 * stays consistent. A human artist can replace these without code changes:
 * see design/ART_TODO.md.
 */
import { C, shade } from './kit';

type Headwear = 'pagri' | 'police' | 'fez' | 'pheta' | 'safa' | 'turban' | 'topi' | 'dupatta' | 'dupattaGirl';
type Hair = 'none' | 'short' | 'grey' | 'parted';
type Beard = 'none' | 'stubble' | 'short' | 'full' | 'white' | 'grey';
type Moustache = 'none' | 'thin' | 'full' | 'handlebar' | 'grey' | 'white';

interface Spec {
  bg: string;
  skin: string;
  head: Headwear;
  headColor?: string;
  hair?: Hair;
  beard?: Beard;
  moustache?: Moustache;
  specs?: boolean;
  age?: 'child' | 'young' | 'adult' | 'old';
  female?: boolean;
  coat: string;
  collar: 'kurta' | 'achkan' | 'uniform' | 'waistcoat' | 'shawl';
  /** brows lowered a little: a sterner face */
  stern?: boolean;
}

const SPECS: Record<string, Spec> = {
  karam: { bg: '#c9b48a', skin: '#a3724e', head: 'pagri', hair: 'short', moustache: 'thin', age: 'young', coat: '#4f5d66', collar: 'waistcoat' },
  think: { bg: '#c4cbd3', skin: '#a3724e', head: 'pagri', hair: 'short', moustache: 'thin', age: 'young', coat: '#4f5d66', collar: 'waistcoat' },
  karamOld: { bg: '#b9aa8b', skin: '#9b6c4a', head: 'pagri', headColor: '#ece6d8', hair: 'grey', beard: 'grey', moustache: 'grey', specs: true, age: 'old', coat: '#5f5d55', collar: 'waistcoat' },
  noor: { bg: '#d8b9a0', skin: '#b07d58', head: 'dupattaGirl', headColor: '#c46a52', hair: 'parted', age: 'child', female: true, coat: '#8a4b3b', collar: 'kurta' },
  masi: { bg: '#d6cab0', skin: '#986a48', head: 'dupatta', headColor: '#f2eee5', hair: 'grey', age: 'old', female: true, coat: '#ebe5d6', collar: 'shawl' },
  nazir: { bg: '#b6beb2', skin: '#a27453', head: 'fez', hair: 'short', beard: 'short', moustache: 'full', specs: true, age: 'adult', coat: '#6f737c', collar: 'achkan' },
  inspector: { bg: '#d3c098', skin: '#8c5e3e', head: 'police', hair: 'short', moustache: 'handlebar', age: 'adult', coat: C.khaki, collar: 'uniform', stern: true },
  fazlu: { bg: '#c2cac4', skin: '#8f6446', head: 'safa', hair: 'grey', beard: 'white', moustache: 'white', age: 'old', coat: '#e8e1d0', collar: 'kurta' },
  rehmat: { bg: '#c8b99e', skin: '#865a3c', head: 'turban', hair: 'short', beard: 'full', moustache: 'full', age: 'adult', coat: '#6a5a46', collar: 'shawl', stern: true },
  bilal: { bg: '#e1c89f', skin: '#a8774f', head: 'topi', hair: 'short', age: 'child', coat: '#c9a46d', collar: 'kurta' },
  rustom: { bg: '#c9c3ae', skin: '#c49a7a', head: 'pheta', hair: 'grey', moustache: 'full', specs: true, age: 'adult', coat: '#2f3a3f', collar: 'achkan' },
};

/** Painted faces in public/art/faces/ (../art-pipeline/export_game_art.py); 'think' is Karam's face, dimmed in CSS. */
const PAINTED = new Set(['noor', 'karam', 'karamOld', 'masi', 'bilal', 'inspector', 'nazir', 'fazlu', 'rehmat']);

export function portrait(id: string, uid = id): string {
  const face = id === 'think' ? 'karam' : id;
  if (PAINTED.has(face)) return `<img class="face${id === 'think' ? ' think' : ''}" src="${import.meta.env.BASE_URL}art/faces/${face}.webp" alt="" draggable="false">`;
  return inkPortrait(id, uid);
}

/** The older ink-and-watercolour portrait, kept for anyone without a painted face. */
function inkPortrait(id: string, uid = id): string {
  const sp = SPECS[id] ?? SPECS.karam;
  const p = 'pt' + uid.replace(/[^a-zA-Z0-9]/g, '');
  const ink = '#33241a';
  const skin = sp.skin;
  const dark = shade(skin, 0.72);
  const child = sp.age === 'child';
  const old = sp.age === 'old';
  const fem = !!sp.female;
  const hairCol = sp.hair === 'grey' ? '#8f8a82' : '#231a14';
  const L = (d: string, w = 1.1, col = ink, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const F = (d: string, col: string, op = 1, extra = '') => `<path d="${d}" fill="${col}" opacity="${op}" ${extra}/>`;

  /* ---- clothes ---- */
  let clothes = F('M6 152 C 10 132, 26 122, 50 119 L 84 120 C 104 124, 120 134, 127 152 Z', sp.coat) + L('M6 152 C 10 132, 26 122, 50 119 L 84 120 C 104 124, 120 134, 127 152', 1.1);
  clothes += F('M10 152 C 14 136, 26 128, 40 124 C 30 132, 24 142, 22 152 Z', shade(sp.coat, 0.82), 0.7);
  if (sp.collar === 'waistcoat') {
    clothes += F('M50 120 L 62 152 L 80 152 L 86 121 C 76 126, 60 126, 50 120 Z', '#efe8d8') + L('M50 120 L 62 152 M86 121 L 80 152 M58 123 C 64 128, 74 128, 80 123', 1);
    clothes += `<circle cx="70" cy="140" r="1.4" fill="${shade(sp.coat, 0.5)}"/>`;
  } else if (sp.collar === 'achkan') {
    clothes += F('M52 118 L 84 119 L 84 127 C 74 129, 62 129, 52 126 Z', shade(sp.coat, 1.12)) + L('M52 118 L 84 119 L 84 127 C 74 129, 62 129, 52 126 Z M70 128 L 72 152', 1);
    for (let k = 0; k < 4; k++) clothes += `<circle cx="${71 + k * 0.4}" cy="${133 + k * 6}" r="1.3" fill="${shade(sp.coat, 0.55)}"/>`;
  } else if (sp.collar === 'uniform') {
    clothes += L('M50 119 L 66 136 L 86 120', 1.2) + `<circle cx="66" cy="142" r="1.8" fill="#c9a64a"/><circle cx="67" cy="150" r="1.8" fill="#c9a64a"/>` + F('M94 128 l10 2 l-1 7 l-10 -2 Z', '#a5432f', 0.9);
  } else if (sp.collar === 'kurta') {
    clothes += L('M58 120 C 62 128, 66 132, 68 140 M70 126 L 70 140', 1, ink, 'opacity="0.7"');
  } else if (sp.collar === 'shawl') {
    clothes += L('M8 152 C 18 128, 40 122, 60 124 C 86 126, 108 134, 122 152', 0.9, ink, 'opacity="0.45"') + L('M30 152 C 36 138, 50 132, 64 132', 0.8, ink, 'opacity="0.4"');
  }

  /* ---- the head: neck, face, ear, features ---- */
  const neck = F('M54 100 C 54 110, 53 118, 50 126 L 84 126 C 82 120, 81 114, 80 108 Z', shade(skin, 0.9)) + F('M54 102 C 60 110, 70 114, 80 111 L 80 119 C 70 121, 60 115, 54 109 Z', dark, 0.55);
  const jawChin = fem || child ? 'C 86 104, 83 108, 78 110 C 74 112, 68 111, 63 108 C 58 105, 53 101, 50 97' : 'C 86 104, 84 108, 80 111 C 76 113, 70 113, 64 110 C 58 107, 53 103, 50 98';
  const face = `M47 88 C 44 76, 40 66, 44 54 C 48 40, 62 34, 76 36 C 86 38, 90 46, 89 56 C 89 61, 91 64, 90 67 C 89 70, 90 72, 92 76 C 93 80, 91 84, 90 88 C 89 93, 89 96, 87 100 ${jawChin} C 48 95, 47 92, 47 88 Z`;
  let head = neck + F(face, skin) + L(face, 1.2);
  // shading: the near side of the face, under the brow, along the nose
  head += F('M60 58 C 52 66, 51 88, 59 102 C 54 103, 49 98, 47 90 C 45 78, 47 64, 60 58 Z', dark, 0.42);
  head += F('M62 69 C 66 66.5, 73 66.5, 77 69.5 C 72 68.5, 66 68.6, 62 70 Z', dark, 0.6);
  head += F('M84 70 C 84 76, 85 82, 87 87 C 85 84, 83 78, 82 72 Z', dark, 0.5);
  // the ear
  head += F('M51 75 C 45 72, 41 80, 44 87 C 46 92, 50 92, 52 89 Z', shade(skin, 0.92)) + L('M51 75 C 45 72, 41 80, 44 87 C 46 92, 50 92, 52 89', 1.1) + L('M49 78 C 46 80, 46 85, 49 87', 0.8);
  // the nose: bridge, tip, the wing of the nostril
  const tipX = child ? 92 : fem ? 93 : 95.5;
  head += F(`M84 67 C 86 73, ${tipX - 5} 79, ${tipX} 85 C ${tipX + 2} 87, ${tipX + 1} 90, ${tipX - 3} 90 C ${tipX - 5} 90, 88 89, 86 88 L 85 70 Z`, skin) + L(`M84 67 C 86 73, ${tipX - 5} 79, ${tipX} 85 C ${tipX + 2} 87, ${tipX + 1} 90, ${tipX - 3} 90 C ${tipX - 5} 90, 88 89, 87 88`, 1.15);
  head += L('M86.5 85.5 C 84.5 84, 83.5 88, 86.5 89', 0.9) + F(`M86 90.5 C 88 91.6, ${tipX - 4} 91.6, ${tipX - 3} 90.6 Z`, dark, 0.7);
  // eyes: the near eye full, the far one foreshortened beside the nose
  const ey = 72.5, es = child ? 1.22 : 1;
  const eye = (cx: number, w: number) => {
    const h = 2.6 * es;
    const iris = `<circle cx="${cx + w * 0.08}" cy="${ey + 0.2}" r="${2.3 * es}" fill="#2a1d15"/><circle cx="${cx + w * 0.08 + 0.7}" cy="${ey - 0.6}" r="${0.55 * es}" fill="#f6efe2"/>`;
    return F(`M${cx - w / 2} ${ey} Q ${cx} ${ey - h * 1.2} ${cx + w / 2} ${ey} Q ${cx} ${ey + h} ${cx - w / 2} ${ey} Z`, '#f2ece0') + iris +
      L(`M${cx - w / 2} ${ey + 0.3} Q ${cx} ${ey - h * 1.3} ${cx + w / 2} ${ey}`, 1.5) + L(`M${cx - w / 2 + 1} ${ey + 0.6} Q ${cx} ${ey + h * 1.05} ${cx + w / 2 - 0.5} ${ey + 0.3}`, 0.7, ink, 'opacity="0.7"') +
      (fem ? L(`M${cx + w / 2 - 1} ${ey - 1} l2 -1.6 M${cx + w / 2 - 3} ${ey - 1.8} l1.4 -2`, 0.8) : '');
  };
  head += eye(69, 12.5 * es) + eye(86.6, 7 * es);
  // brows
  const by = sp.stern ? 1.2 : 0;
  const browW = fem || child ? 1.6 : 2.3;
  const browCol = sp.hair === 'grey' || sp.beard === 'white' ? '#6e675f' : '#241a13';
  head += L(`M61 ${66 + by} Q 67 ${62.4 + by * 1.5} 75 ${64.8 + by * 0.4}`, browW, browCol) + L(`M82 ${64.6 + by * 0.6} Q 86 ${62.8 + by} 90 ${64.8}`, browW * 0.85, browCol);
  // the mouth
  const lip = fem ? '#a65d50' : child ? '#a5634f' : '#7c4a38';
  head += F('M76 96.5 C 80 94.8, 84 94.8, 88 96.6 C 84 97.8, 80 97.8, 76 96.5 Z', lip, 0.7) + L('M75 97 C 79 96.4, 84 96.4, 88.5 97.2', 1.1) + L('M79 100.6 C 81 101.6, 84 101.6, 86 100.6', 0.8, ink, 'opacity="0.6"');
  if (!fem && !child && sp.beard === 'none') head += L('M78 106 C 80 107, 82 107, 84 106', 0.7, ink, 'opacity="0.5"');
  // age
  if (old) {
    head += L('M71 51 q6 -1.5 12 0 M72 55 q5 -1.2 10 0 M74 59 q4 -1 7 0', 0.8, ink, 'opacity="0.55"');
    head += L('M76 71 l4 -2 M76 73.5 l4 1 M64 77.5 q5 2 10 0 M87 89 C 84 92, 81 95, 79 100', 0.8, ink, 'opacity="0.6"');
  } else if (!child) {
    head += L('M86.5 89 C 85 91, 83 93, 81 95', 0.7, ink, 'opacity="0.35"');
  } else {
    head += F('M58 86 C 62 82, 70 84, 72 90 C 66 92, 60 91, 58 86 Z', '#d98b74', 0.25) + F('M86 86 C 88 84, 91 86, 91 89 C 89 91, 86 90, 86 86 Z', '#d98b74', 0.22);
  }

  /* ---- hair, beard, moustache ---- */
  let hair = '';
  if (sp.hair === 'short' || sp.hair === 'grey') hair += F('M44 56 C 46 44, 58 38, 72 38 C 80 39, 85 43, 86 48 C 78 46, 66 47, 58 52 C 52 56, 49 64, 48 74 C 46 70, 44 62, 44 56 Z', hairCol) + F('M48 74 C 49 78, 50 82, 52 84 L 53 74 Z', hairCol, 0.85);
  if (sp.hair === 'parted') hair += F('M46 62 C 46 48, 58 40, 70 40 C 80 40, 86 44, 88 52 C 82 47, 76 46, 70 47 C 64 48, 56 52, 52 60 C 50 66, 50 72, 51 80 C 47 76, 46 70, 46 62 Z', '#1d1511') + L('M70 41 C 69 44, 69 46, 70 47', 0.8, '#5a4a40');
  if (sp.beard && sp.beard !== 'none') {
    const bc = sp.beard === 'white' ? '#ece6da' : sp.beard === 'grey' ? '#9b968e' : sp.beard === 'stubble' ? dark : '#211813';
    const ext = sp.beard === 'full' ? 12 : sp.beard === 'white' ? 9 : 2;
    const beard = `M50 80 C 50 96, 56 ${108 + ext * 0.6}, 70 ${114 + ext} C 82 ${116 + ext}, 89 ${108 + ext * 0.4}, 91 94 C 88 99, 85 103, 81 103.5 C 77 104, 74 101, 72 99.5 C 66 99, 60 94, 57 84 C 56 80, 54 78, 50 80 Z`;
    hair += F(beard, bc, sp.beard === 'stubble' ? 0.4 : 0.97) + L(beard, 0.9, ink, `opacity="${sp.beard === 'stubble' ? 0.2 : 0.7}"`);
    if (sp.beard !== 'stubble') hair += L(`M58 96 q2 6 6 10 M64 102 q2 5 5 8 M74 ${108 + ext * 0.6} q1 3 2 5`, 0.7, sp.beard === 'white' ? '#9a948a' : '#4a3a2e', 'opacity="0.8"');
  }
  if (sp.moustache && sp.moustache !== 'none') {
    const mc = sp.moustache === 'white' ? '#ece6da' : sp.moustache === 'grey' ? '#9b968e' : '#211813';
    const m =
      sp.moustache === 'thin' ? 'M76 95 C 79 92.6, 85 92.2, 90 94.6 C 86 94.6, 81 94.4, 76 95.6 Z'
      : sp.moustache === 'handlebar' ? 'M70 93 C 72 96, 76 94, 78 92.6 C 82 90.6, 88 90.4, 92 93 C 95 94.6, 98 93, 99 90 C 99 94, 96 97.6, 92 96.6 C 87 95.4, 82 95.4, 77 96 C 74 96.6, 71 96, 70 93 Z'
      : 'M73 95.6 C 77 91.6, 85 90.6, 91 93.4 C 92 95, 90 96.4, 87 95.8 C 83 95, 79 95.4, 76 96.6 C 74.6 97, 73.4 96.6, 73 95.6 Z';
    hair += F(m, mc) + L(m, 0.8, ink, 'opacity="0.6"');
  }

  /* ---- spectacles ---- */
  const specs = sp.specs
    ? `<circle cx="69.5" cy="72.8" r="6.2" fill="#e9eff0" fill-opacity="0.18" stroke="#2a2018" stroke-width="1"/><ellipse cx="87" cy="72.4" rx="3.6" ry="5.6" fill="#e9eff0" fill-opacity="0.18" stroke="#2a2018" stroke-width="1"/>` +
      L('M75.7 72.4 C 78 71, 81 71, 83.4 72 M63.3 72.6 L 50 76', 0.9, '#2a2018') + L('M66 69.6 l2.6 -1.2', 1, '#ffffff', 'opacity="0.6"')
    : '';

  /* ---- headwear ---- */
  const hc = sp.headColor;
  let hat = '', behind = '';
  switch (sp.head) {
    case 'pagri': {
      const c = hc ?? '#f3eee2';
      behind += F('M44 62 C 38 84, 36 108, 40 134 L 48 134 C 46 112, 48 86, 52 64 Z', shade(c, 0.9)) + L('M44 62 C 38 84, 36 108, 40 134 L 48 134', 1);
      const t = 'M40 66 C 33 48, 44 27, 66 25 C 84 24, 96 34, 93 54 C 88 51, 76 48.5, 64 51.5 C 54 54, 46 59, 40 66 Z';
      hat += F(t, c) + L(t, 1.2);
      hat += L('M42 60 C 54 46, 74 40, 92 46 M41 52 C 54 38, 72 32, 90 38 M47 39 C 58 30, 74 28, 86 31', 0.9, ink, 'opacity="0.55"');
      // the turra: the starched end of the pagri, fanned out at the crown
      hat += F('M55 29 L 45 12 C 51 8, 60 6, 67 8 L 63 29 Z', c) + L('M55 29 L 45 12 C 51 8, 60 6, 67 8 L 63 29', 1) + L('M59 29 L 49 10 M59 29 L 54 7.5 M59 29 L 60 6.6 M59 29 L 65 7.6', 0.6, ink, 'opacity="0.5"');
      hat += F('M64 51 C 72 48.6, 82 48.8, 92 52.6 L 92 54.6 C 82 51.6, 72 51.4, 64 53.4 Z', shade(c, 0.86), 0.9);
      break;
    }
    case 'police': {
      const t = 'M40 66 C 33 48, 44 27, 66 25 C 84 24, 96 34, 93 54 C 88 51, 76 48.5, 64 51.5 C 54 54, 46 59, 40 66 Z';
      hat += F(t, hc ?? '#a33b2d') + L(t, 1.2) + F('M41 56 C 54 44, 74 38, 92 44 L 92 49 C 74 43, 56 48, 42 61 Z', '#d6c49a') + L('M42 46 C 54 35, 72 30, 88 34', 0.9, ink, 'opacity="0.5"');
      hat += F('M56 27 C 50 13, 56 2, 68 -2 C 66 8, 68 17, 65 27 Z', '#d6c49a') + L('M56 27 C 50 13, 56 2, 68 -2 C 66 8, 68 17, 65 27', 1) + L('M59 23 L 63 6 M62 24 L 66 8', 0.7, ink, 'opacity="0.6"');
      break;
    }
    case 'fez': {
      const t = 'M50 48 L 54 22 L 86 21 L 91 46 C 80 42, 62 42, 50 48 Z';
      hat += F(t, hc ?? '#8e2a22') + L(t, 1.2) + F('M80 22 L 86 21 L 91 46 L 86 45 Z', '#6a1c16', 0.6) + L('M70 21.5 C 64 26, 56 32, 52 44', 1.6, '#160f0c') + F('M50 44 C 49 48, 51 52, 53 50 Z', '#160f0c');
      break;
    }
    case 'pheta': {
      // the Parsi pheta: stiff, glossy, its crown sloping down towards the front
      const t = 'M47 50 L 48 15 C 58 11, 78 14, 93 23 L 92 46 C 80 42, 62 42, 47 50 Z';
      hat += F(t, hc ?? '#2b1e1f') + L(t, 1.2) + F('M48 15 C 58 11, 78 14, 93 23 C 80 20, 60 18, 48 21 Z', '#4b3a3a', 0.9) + L('M52 24 C 54 32, 54 40, 52 47', 2, '#8b7a76', 'opacity="0.55"') + L('M47 44 C 62 38, 80 38, 92 42', 1.2, '#140d0d');
      break;
    }
    case 'safa': {
      const c = hc ?? '#ddd2ba';
      const t = 'M40 66 C 36 52, 46 36, 66 34 C 84 33, 95 42, 92 56 C 86 53, 76 51, 64 53 C 54 55, 46 60, 40 66 Z';
      hat += F(t, c) + L(t, 1.2) + L('M42 58 C 54 48, 74 44, 90 48 M48 44 C 60 38, 76 36, 88 40', 0.9, ink, 'opacity="0.5"');
      behind += F('M42 64 C 36 80, 34 96, 38 108 L 44 106 C 42 94, 44 80, 48 66 Z', shade(c, 0.9)) + L('M42 64 C 36 80, 34 96, 38 108', 0.9);
      break;
    }
    case 'turban': {
      const c = hc ?? '#c9a866';
      const t = 'M36 68 C 26 46, 40 20, 66 18 C 90 17, 102 32, 96 56 C 88 52, 76 49, 64 51.5 C 52 54, 42 60, 36 68 Z';
      hat += F(t, c) + L(t, 1.2) + L('M38 60 C 52 42, 76 36, 96 44 M40 48 C 54 32, 76 26, 94 34 M48 30 C 62 22, 80 22, 90 26', 0.9, ink, 'opacity="0.55"');
      behind += F('M38 66 C 30 90, 30 116, 36 140 L 44 140 C 40 116, 42 90, 46 68 Z', shade(c, 0.9)) + L('M38 66 C 30 90, 30 116, 36 140', 1);
      break;
    }
    case 'topi': {
      // a crocheted cap over the crown
      const t = 'M43 53 C 42 37, 57 28, 72 28.5 C 86 29, 93 38, 92 50 C 80 45, 58 45, 43 53 Z';
      hat += F(t, hc ?? '#f3eee2') + L(t, 1.2) + L('M47 48 C 58 43, 78 42, 90 45 M50 40 C 60 35, 76 34, 87 37', 0.8, ink, 'opacity="0.45"');
      for (let k = 0; k < 9; k++) hat += `<circle cx="${52 + k * 4.4}" cy="${41.5 - Math.sin((k / 8) * Math.PI) * 4}" r="0.8" fill="${ink}" opacity="0.35"/>`;
      break;
    }
    case 'dupatta':
    case 'dupattaGirl': {
      const c = hc ?? '#f2eee5';
      // the cloth over the head, framing the face, falling over the shoulders
      behind += F('M24 152 C 18 120, 20 72, 38 48 C 52 30, 80 28, 92 40 C 98 46, 98 54, 96 58 L 30 152 Z', shade(c, 0.9)) + L('M24 152 C 18 120, 20 72, 38 48 C 52 30, 80 28, 92 40 C 98 46, 98 54, 96 58', 1.1);
      hat += F('M42 66 C 38 50, 50 36, 66 35 C 80 34, 92 40, 94 52 C 88 46, 78 44, 70 45 C 60 46, 52 52, 49 62 C 47 72, 49 88, 56 104 C 52 118, 40 132, 30 152 L 22 152 C 30 128, 38 104, 42 66 Z', c) + L('M94 52 C 88 46, 78 44, 70 45 C 60 46, 52 52, 49 62 C 47 72, 49 88, 56 104 C 52 118, 40 132, 30 152', 1.1);
      hat += L('M40 80 C 38 96, 34 116, 28 136 M46 46 C 56 40, 72 38, 86 42', 0.8, ink, 'opacity="0.45"');
      if (sp.head === 'dupattaGirl') {
        // her plait over the shoulder, tied off with a red paranda
        hat += F('M49 100 C 52 112, 50 126, 46 141 L 41 140 C 45 126, 46 112, 45 101 Z', '#1d1511') + L('M45 106 l5 3 M45 113 l5 3 M44 120 l5 3 M43 127 l5 3 M42 134 l4 3', 0.7, '#5a4a40');
        hat += F('M41 140 L 46 141 L 47 147 L 40 146 Z', '#b5372b') + L('M41 146 l-1 6 M43.5 147 l0 6 M46 147 l1 5', 1, '#b5372b');
      }
      break;
    }
  }

  // children are drawn a little smaller and lower in the frame
  const headT = child ? 'translate(5 9) scale(0.93)' : '';
  return `<svg viewBox="0 0 132 152" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <filter id="${p}-w" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="7"/><feGaussianBlur stdDeviation="0.8"/></filter>
    <filter id="${p}-i" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.3"/></filter>
    <clipPath id="${p}-c"><path d="M4 20 C 10 4, 50 -2, 70 2 C 110 6, 128 20, 128 60 L 128 152 L 4 152 Z"/></clipPath>
  </defs>
  <g clip-path="url(#${p}-c)">
    <path d="M10 26 C 20 6, 60 2, 80 6 C 116 12, 126 40, 124 76 C 122 120, 120 140, 124 152 L 8 152 C 6 110, 2 60, 10 26 Z" fill="${sp.bg}" opacity="0.9" filter="url(#${p}-w)"/>
    <path d="M18 40 C 30 22, 70 18, 96 28 C 80 26, 40 30, 22 52 Z" fill="#fff8e8" opacity="0.35" filter="url(#${p}-w)"/>
    <g filter="url(#${p}-i)">
      ${clothes}
      <g transform="${headT}">${behind}${head}${hair}${specs}${hat}</g>
    </g>
  </g>
</svg>`;
}
