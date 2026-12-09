/**
 * Dialogue portraits: profile silhouettes in sepia ink with a watercolour
 * ground, like cut-paper portraits in a 1930s sketchbook. Each character is
 * told apart by profile, headwear and clothing rather than a drawn face.
 */
import { C } from './kit';

interface PortraitSpec {
  bg: string;
  head: 'pagri' | 'pagriOld' | 'dupatta' | 'dupattaGirl' | 'fez' | 'police' | 'safa' | 'turban' | 'topi';
  beard?: 'none' | 'stubble' | 'short' | 'full' | 'white';
  moustache?: boolean;
  specs?: boolean;
  nose?: number; // 0..1 length
  chin?: number; // 0..1 forwardness
  young?: boolean;
  coat: string;
  collar?: 'kurta' | 'achkan' | 'uniform' | 'waistcoat' | 'shawl';
  mood?: string;
}

const SPECS: Record<string, PortraitSpec> = {
  karam: { bg: '#c9b48a', head: 'pagri', moustache: true, beard: 'none', nose: 0.5, chin: 0.45, coat: '#5b6a74', collar: 'waistcoat' },
  karamOld: { bg: '#b8a98c', head: 'pagriOld', moustache: true, beard: 'short', specs: true, nose: 0.5, chin: 0.45, coat: '#6c6a60', collar: 'waistcoat' },
  think: { bg: '#cdd2d6', head: 'pagri', moustache: true, beard: 'none', nose: 0.5, chin: 0.45, coat: '#5b6a74', collar: 'waistcoat' },
  noor: { bg: '#d6b8a2', head: 'dupattaGirl', young: true, nose: 0.25, chin: 0.25, coat: '#8a4b3b', collar: 'kurta' },
  masi: { bg: '#d9cdb4', head: 'dupatta', nose: 0.35, chin: 0.2, coat: '#efe6d2', collar: 'shawl' },
  nazir: { bg: '#b9c0b4', head: 'fez', beard: 'short', moustache: true, specs: true, nose: 0.55, chin: 0.4, coat: '#7c7f86', collar: 'achkan' },
  inspector: { bg: '#d2bf96', head: 'police', moustache: true, beard: 'none', nose: 0.65, chin: 0.55, coat: C.khaki, collar: 'uniform' },
  fazlu: { bg: '#c3cbc6', head: 'safa', beard: 'white', moustache: true, nose: 0.45, chin: 0.3, coat: '#e8e1d0', collar: 'kurta' },
  rehmat: { bg: '#c7b9a0', head: 'turban', beard: 'full', moustache: true, nose: 0.6, chin: 0.5, coat: '#6a5a46', collar: 'shawl' },
  bilal: { bg: '#e0c79e', head: 'topi', young: true, nose: 0.2, chin: 0.2, coat: '#c9a46d', collar: 'kurta' },
  rustom: { bg: '#c8c2ae', head: 'fez', moustache: true, specs: true, nose: 0.6, chin: 0.5, coat: '#2f3a3f', collar: 'achkan' },
};

export function portrait(id: string, uid = id): string {
  const sp = SPECS[id] ?? SPECS.karam;
  const p = 'pt' + uid;
  const ink = '#3a291c';
  const nose = sp.nose ?? 0.5;
  const chin = sp.chin ?? 0.4;
  const y0 = sp.young ? 6 : 0; // children sit a little lower in the frame
  // profile, facing right; coordinates in a 132 x 150 box
  const nx = 92 + nose * 9;
  const cx = 80 + chin * 6;
  const face = `M50 ${152} L52 ${118 + y0} C44 ${108 + y0}, 36 ${92 + y0}, 38 ${74 + y0} C40 ${52 + y0}, 56 ${40 + y0}, 74 ${41 + y0}
    C82 ${42 + y0}, 86 ${50 + y0}, 86 ${58 + y0} L88 ${64 + y0} C${nx - 2} ${72 + y0}, ${nx} ${77 + y0}, ${nx - 1} ${80 + y0}
    L88 ${83 + y0} L${89 + chin * 2} ${88 + y0} L87 ${91 + y0} L${89 + chin * 2} ${95 + y0} C${cx + 4} ${100 + y0}, ${cx + 2} ${106 + y0}, ${cx - 4} ${109 + y0}
    C72 ${112 + y0}, 72 ${118 + y0}, 74 ${126 + y0} L78 ${152} Z`;
  let beard = '';
  if (sp.beard === 'short' || sp.beard === 'white' || sp.beard === 'full') {
    const col = sp.beard === 'white' ? '#e9e3d6' : sp.beard === 'short' && id === 'karamOld' ? '#9b9488' : ink;
    const ext = sp.beard === 'full' ? 12 : sp.beard === 'white' ? 9 : 5;
    beard = `<path d="M60 ${96 + y0} C66 ${104 + y0}, 76 ${100 + y0}, 86 ${96 + y0} C${88 + ext / 3} ${104 + y0}, ${cx + ext / 2} ${110 + y0 + ext / 2}, ${cx - 6} ${114 + y0 + ext}
      C70 ${118 + y0 + ext}, 60 ${110 + y0}, 60 ${96 + y0} Z" fill="${col}" opacity="0.95"/>`;
  }
  const moustache = sp.moustache ? `<path d="M80 ${86 + y0} Q88 ${84 + y0} 92 ${89 + y0} Q86 ${89 + y0} 80 ${89 + y0} Z" fill="${sp.beard === 'white' ? '#e9e3d6' : ink}"/>` : '';
  const specs = sp.specs ? `<ellipse cx="80" cy="${66 + y0}" rx="6" ry="4.5" fill="none" stroke="#d8cdb6" stroke-width="1.2"/><path d="M74 ${66 + y0} L58 ${64 + y0}" stroke="#d8cdb6" stroke-width="1"/>` : '';
  let head = '';
  switch (sp.head) {
    case 'pagri':
    case 'pagriOld':
      head = `<path d="M34 ${70 + y0} C30 ${46 + y0}, 48 ${28 + y0}, 70 ${30 + y0} C84 ${31 + y0}, 92 ${40 + y0}, 88 ${56 + y0} C76 ${50 + y0}, 54 ${52 + y0}, 34 ${70 + y0} Z" fill="${C.white}" stroke="${ink}" stroke-width="1.1"/>
        <path d="M40 ${60 + y0} C52 ${44 + y0}, 70 ${40 + y0}, 86 ${48 + y0} M38 ${52 + y0} C52 ${38 + y0}, 72 ${34 + y0}, 84 ${40 + y0}" stroke="${ink}" stroke-width="0.7" fill="none" opacity="0.55"/>
        <path d="M58 ${31 + y0} C56 ${18 + y0}, 62 ${10 + y0}, 70 ${6 + y0} C68 ${16 + y0}, 68 ${24 + y0}, 66 ${31 + y0} Z" fill="${C.white}" stroke="${ink}" stroke-width="0.9"/>
        <path d="M38 ${66 + y0} C30 ${80 + y0}, 28 ${100 + y0}, 34 ${118 + y0} L40 ${116 + y0} C36 ${100 + y0}, 38 ${82 + y0}, 42 ${70 + y0} Z" fill="${C.white}" stroke="${ink}" stroke-width="0.8"/>`;
      break;
    case 'dupatta':
      head = `<path d="M30 ${152} C22 ${120}, 24 ${70 + y0}, 44 ${46 + y0} C58 ${30 + y0}, 82 ${32 + y0}, 88 ${50 + y0} L84 ${58 + y0} C78 ${46 + y0}, 58 ${46 + y0}, 52 ${62 + y0} C46 ${80 + y0}, 50 ${120}, 60 ${152} Z" fill="${C.white}" stroke="${ink}" stroke-width="1"/>
        <path d="M40 ${80 + y0} C38 ${100 + y0}, 42 ${124}, 48 ${148}" stroke="${ink}" stroke-width="0.6" fill="none" opacity="0.5"/>`;
      break;
    case 'dupattaGirl':
      head = `<path d="M40 ${60 + y0} C44 ${42 + y0}, 62 ${34 + y0}, 78 ${40 + y0} L80 ${46 + y0} C66 ${42 + y0}, 52 ${48 + y0}, 48 ${62 + y0} Z" fill="${ink}"/>
        <path d="M44 ${84 + y0} C40 ${100 + y0}, 42 ${120 + y0}, 46 ${140}" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M26 ${152} C26 ${130}, 30 ${108 + y0}, 42 ${92 + y0} C36 ${74 + y0}, 44 ${48 + y0}, 64 ${40 + y0} C74 ${36 + y0}, 82 ${40 + y0}, 84 ${44 + y0} C66 ${42 + y0}, 52 ${52 + y0}, 50 ${70 + y0} C48 ${96 + y0}, 46 ${126}, 52 ${152} Z" fill="#c9705a" opacity="0.92" stroke="${ink}" stroke-width="0.8"/>`;
      break;
    case 'fez':
      head = `<path d="M44 ${50 + y0} L48 ${24 + y0} L78 ${24 + y0} L84 ${48 + y0} C70 ${44 + y0}, 56 ${44 + y0}, 44 ${50 + y0} Z" fill="${C.red}" stroke="${ink}" stroke-width="1"/>
        <path d="M62 ${24 + y0} C58 ${32 + y0}, 52 ${36 + y0}, 48 ${46 + y0}" stroke="${ink}" stroke-width="1.4" fill="none"/>`;
      break;
    case 'police':
      head = `<path d="M34 ${70 + y0} C30 ${44 + y0}, 48 ${26 + y0}, 70 ${28 + y0} C84 ${29 + y0}, 92 ${40 + y0}, 88 ${56 + y0} C76 ${50 + y0}, 54 ${52 + y0}, 34 ${70 + y0} Z" fill="${C.red}" stroke="${ink}" stroke-width="1.1"/>
        <path d="M38 ${60 + y0} C54 ${46 + y0}, 72 ${44 + y0}, 87 ${50 + y0}" stroke="${C.khaki}" stroke-width="5" fill="none"/>
        <path d="M56 ${30 + y0} C50 ${12 + y0}, 58 ${2 + y0}, 72 ${0 + y0} C66 ${12 + y0}, 66 ${22 + y0}, 64 ${30 + y0} Z" fill="${C.khaki}" stroke="${ink}" stroke-width="0.9"/>`;
      break;
    case 'safa':
      head = `<path d="M36 ${68 + y0} C34 ${50 + y0}, 50 ${38 + y0}, 68 ${38 + y0} C80 ${38 + y0}, 88 ${46 + y0}, 86 ${56 + y0} C72 ${52 + y0}, 52 ${54 + y0}, 36 ${68 + y0} Z" fill="#dcd2bd" stroke="${ink}" stroke-width="1"/>
        <path d="M40 ${66 + y0} C34 ${80 + y0}, 34 ${92 + y0}, 38 ${102 + y0}" stroke="#dcd2bd" stroke-width="5" fill="none"/>`;
      break;
    case 'turban':
      head = `<path d="M30 ${72 + y0} C24 ${40 + y0}, 48 ${22 + y0}, 72 ${24 + y0} C88 ${26 + y0}, 96 ${38 + y0}, 90 ${58 + y0} C76 ${50 + y0}, 52 ${54 + y0}, 30 ${72 + y0} Z" fill="#c8a86a" stroke="${ink}" stroke-width="1.1"/>
        <path d="M34 ${60 + y0} C50 ${40 + y0}, 72 ${34 + y0}, 90 ${46 + y0} M32 ${50 + y0} C50 ${32 + y0}, 74 ${28 + y0}, 86 ${36 + y0}" stroke="${ink}" stroke-width="0.7" fill="none" opacity="0.55"/>`;
      break;
    case 'topi':
      head = `<path d="M44 ${54 + y0} C46 ${40 + y0}, 76 ${38 + y0}, 82 ${50 + y0} C70 ${46 + y0}, 56 ${48 + y0}, 44 ${54 + y0} Z" fill="${C.white}" stroke="${ink}" stroke-width="1"/>`;
      break;
  }
  let clothes = `<path d="M6 152 C10 130, 26 122, 48 119 L80 122 C104 126, 120 134, 128 152 Z" fill="${sp.coat}" stroke="${ink}" stroke-width="1"/>`;
  if (sp.collar === 'achkan') clothes += `<path d="M58 121 L60 152 M66 124 l0 4 M66 132 l0 4 M66 140 l0 4" stroke="${ink}" stroke-width="1.2"/><path d="M50 119 L76 121 L76 127 L52 126 Z" fill="${sp.coat}" stroke="${ink}" stroke-width="1"/>`;
  if (sp.collar === 'uniform') clothes += `<path d="M48 119 L60 134 L80 122" stroke="${ink}" stroke-width="1.2" fill="none"/><circle cx="62" cy="142" r="1.8" fill="#c9a64a"/>`;
  if (sp.collar === 'waistcoat') clothes += `<path d="M44 121 C50 132, 56 142, 58 152 L84 152 C80 140, 82 130, 86 123 Z" fill="${C.white}" stroke="${ink}" stroke-width="0.9"/>`;
  if (sp.collar === 'shawl') clothes += `<path d="M10 152 C20 128, 40 120, 60 122 C86 124, 108 132, 124 152" stroke="${ink}" stroke-width="0.8" fill="none" opacity="0.5"/>`;
  return `<svg viewBox="0 0 132 152" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <filter id="${p}-w" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="9"/><feGaussianBlur stdDeviation="1"/></filter>
    <filter id="${p}-i"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.6"/></filter>
    <clipPath id="${p}-c"><path d="M4 20 C10 4, 50 -2, 70 2 C110 6, 128 20, 128 60 L128 152 L4 152 Z"/></clipPath>
  </defs>
  <g clip-path="url(#${p}-c)">
    <path d="M10 26 C20 6, 60 2, 80 6 C116 12, 126 40, 124 76 C122 120, 120 140, 124 152 L8 152 C6 110, 2 60, 10 26 Z" fill="${sp.bg}" opacity="0.85" filter="url(#${p}-w)"/>
    <g filter="url(#${p}-i)">
      ${clothes}
      <path d="${face}" fill="${ink}"/>
      ${beard}${moustache}${specs}${head}
    </g>
  </g>
</svg>`;
}
