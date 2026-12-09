/**
 * Urdu Bazaar, 1933, built in 3D for the lab (metres; the facades face +z,
 * east is +x). Every 3D art style builds this same lane and only chooses its
 * materials, its people and its final look.
 */
import * as THREE from 'three';
import { person, type PersonOpts } from '../src/art/kit';

export type Role =
  | 'ground' | 'plaster' | 'plasterDark' | 'plasterBlue' | 'plasterWarm' | 'brick' | 'brickDark' | 'wood' | 'darkWood'
  | 'dark' | 'green' | 'red' | 'redDark' | 'metal' | 'brass' | 'stone' | 'paper' | 'white' | 'clothRed' | 'clothIndigo'
  | 'orange' | 'glass' | 'puddle' | 'skin' | 'khaki' | 'kurta' | 'kurtaBlue' | 'cap' | 'hair';

export const PALETTE: Record<Role, string> = {
  ground: '#c4a67e', plaster: '#e3d1ab', plasterDark: '#cdb995', plasterBlue: '#b5bead', plasterWarm: '#d9b892',
  brick: '#b06a48', brickDark: '#8c4f34', wood: '#8a6444', darkWood: '#5b3d27', dark: '#2c2420', green: '#46644f',
  red: '#b13a2b', redDark: '#7e2219', metal: '#3a3633', brass: '#c49a45', stone: '#9a958c', paper: '#e6dcc4',
  white: '#f2ece0', clothRed: '#b5483a', clothIndigo: '#3e4d78', orange: '#e48a24', glass: '#d6cfb0', puddle: '#b9c2c4',
  skin: '#a3724e', khaki: '#a8946a', kurta: '#e4dac4', kurtaBlue: '#6f7a86', cap: '#f0ebe0', hair: '#231a14',
};

export type MatFn = (role: Role) => THREE.Material;
/** A material carrying a painted texture (signboards, the dhurrie); the style decides how it is lit. */
export type TexMatFn = (tex: THREE.Texture) => THREE.Material;
export type People = 'paper' | 'lowpoly';

export interface Lane {
  root: THREE.Group;
  /** lamp bodies: their brightness follows the time of day */
  lamps: { mesh: THREE.Mesh; color: THREE.Color; light: THREE.PointLight; power: number }[];
  sparks: THREE.Object3D[];
  dispose(): void;
}

/* ---------------------------------------------------------- textures --- */
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

async function fonts() {
  await Promise.all([
    document.fonts.load('40px "IM Fell English"', 'POST OFFICE'),
    document.fonts.load('30px "Noto Nastaliq Urdu"', 'ڈاک خانہ منشی'),
    document.fonts.load('30px "Noto Sans Gurmukhi"', 'ਰਾਮ ਲਾਲ'),
    document.fonts.load('italic 20px "Spectral"', 'Letters'),
  ]).catch(() => undefined);
}

function signs() {
  const po = canvasTex(1024, 140, (g) => {
    g.fillStyle = '#2c3a57'; g.fillRect(0, 0, 1024, 140);
    g.fillStyle = '#f1e6cc'; g.font = '78px "IM Fell English"'; g.textBaseline = 'middle'; g.fillText('POST OFFICE', 300, 76);
    g.font = '42px "Noto Nastaliq Urdu"'; g.direction = 'rtl'; g.fillText('ڈاک خانہ', 250, 70);
  });
  const karam = canvasTex(1024, 270, (g) => {
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, 1024, 270);
    g.strokeStyle = '#2f2117'; g.lineWidth = 6; g.strokeRect(6, 6, 1012, 258); g.lineWidth = 2; g.strokeRect(20, 20, 984, 230);
    g.textAlign = 'center'; g.fillStyle = '#2f2117'; g.font = '66px "IM Fell English"'; g.fillText('MUNSHI KARAM ILAHI', 512, 90);
    g.font = 'italic 27px "Spectral"'; g.fillStyle = '#4a3424'; g.fillText('Letters written & read · Urdu · Gurmukhi · English', 512, 128);
    g.direction = 'rtl'; g.font = '38px "Noto Nastaliq Urdu"'; g.fillStyle = '#a5432f'; g.fillText('منشی کرم الٰہی · خط لکھے اور پڑھے جاتے ہیں', 512, 190);
    g.direction = 'ltr'; g.font = '32px "Noto Sans Gurmukhi"'; g.fillStyle = '#2c3a57'; g.fillText('ਮੁਨਸ਼ੀ ਕਰਮ ਇਲਾਹੀ · ਚਿੱਠੀਆਂ ਲਿਖੀਆਂ ਤੇ ਪੜ੍ਹੀਆਂ ਜਾਂਦੀਆਂ', 512, 240);
  });
  const binder = canvasTex(1024, 200, (g) => {
    g.fillStyle = '#7a3f2c'; g.fillRect(0, 0, 1024, 200);
    g.textAlign = 'center'; g.fillStyle = '#f1e6cc'; g.font = '80px "IM Fell English"'; g.fillText('BOOK BINDING', 512, 96);
    g.direction = 'rtl'; g.font = '44px "Noto Nastaliq Urdu"'; g.fillText('جلد سازی', 512, 172);
  });
  const halwai = canvasTex(768, 150, (g) => {
    g.fillStyle = '#f0e4c4'; g.fillRect(0, 0, 768, 150);
    g.textAlign = 'center'; g.fillStyle = '#a5432f'; g.font = '70px "Noto Sans Gurmukhi"'; g.textBaseline = 'middle'; g.fillText('ਰਾਮ ਲਾਲ ਹਲਵਾਈ', 384, 80);
  });
  const dhurrie = canvasTex(512, 320, (g) => {
    g.fillStyle = '#b4503d'; g.fillRect(0, 0, 512, 320);
    for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#2e3d63' : '#e9dcbc'; g.fillRect(0, 22 + k * 42, 512, 16); }
  });
  const awning = canvasTex(512, 256, (g) => {
    g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#b5483a'; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 30, 256);
  });
  const paving = canvasTex(512, 512, (g) => {
    g.fillStyle = '#c4a67e'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(90, 64, 40, 0.35)'; g.lineWidth = 3;
    for (let y = 0; y <= 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
      for (let x = (y / 32) % 2 ? 32 : 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
  });
  paving.wrapS = paving.wrapT = THREE.RepeatWrapping;
  paving.repeat.set(36, 36);
  const planks = canvasTex(512, 256, (g) => {
    g.fillStyle = '#5d3f29'; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#2a1d14'; g.lineWidth = 3; for (let x = 18; x < 512; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(0, 16); g.lineTo(512, 16); g.moveTo(0, 240); g.lineTo(512, 240); g.stroke();
  });
  return { po, karam, binder, halwai, dhurrie, awning, planks, paving };
}

/* ---------------------------------------------------------- people --- */
/** A paper cut-out: the game's own ink figure, with a cream cut margin, as a texture. */
async function paperTexture(o: PersonOpts, vbH: number): Promise<THREE.Texture> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${vbH}" width="400" height="${vbH * 4}">
    <defs><filter id="cut" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="d"/><feFlood flood-color="#f6eedc"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g filter="url(#cut)">${person(o)}</g></svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  return canvasTex(400, vbH * 4, (g) => g.drawImage(img, 0, 0, 400, vbH * 4));
}

async function paperPerson(o: PersonOpts, vbH: number, heightM: number, mat: (t: THREE.Texture) => THREE.Material): Promise<THREE.Mesh> {
  const tex = await paperTexture(o, vbH);
  const m = new THREE.Mesh(new THREE.PlaneGeometry((heightM * 100) / vbH, heightM), mat(tex));
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.layers.set(1); // kept out of the outline pass: the drawing has its own ink
  return m;
}

/** A rough low-poly person built from primitives. Faces +z; poses: standing, stooping at work, sitting cross-legged. */
function lowPolyPerson(o: { pose: 'stand' | 'stoop' | 'sit'; top: Role; bottom: Role; head: 'pagri' | 'cap' | 'safa'; beard?: boolean }, mat: MatFn): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, role: Role, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, parent: THREE.Object3D = g) => {
    const m = new THREE.Mesh(geo, mat(role));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const upper = new THREE.Group(); // everything above the hips, so it can bend
  if (o.pose === 'sit') {
    add(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 6), o.bottom, -0.12, 0.1, 0.18, Math.PI / 2, 0, 0.5);
    add(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 6), o.bottom, 0.12, 0.12, 0.18, Math.PI / 2, 0, -0.5);
    upper.position.set(0, 0.08, 0);
  } else {
    add(new THREE.CylinderGeometry(0.085, 0.07, 0.82, 6), o.bottom, -0.1, 0.41, 0);
    add(new THREE.CylinderGeometry(0.085, 0.07, 0.82, 6), o.bottom, 0.1, 0.41, 0);
    add(new THREE.BoxGeometry(0.12, 0.06, 0.24), 'dark', -0.1, 0.03, 0.05);
    add(new THREE.BoxGeometry(0.12, 0.06, 0.24), 'dark', 0.1, 0.03, 0.05);
    upper.position.set(0, 0.8, 0);
  }
  add(new THREE.CylinderGeometry(0.2, 0.28, 0.82, 7), o.top, 0, 0.3, 0, 0, 0, 0, upper); // the kurta
  add(new THREE.SphereGeometry(0.21, 7, 4), o.top, 0, 0.68, 0, 0, 0, 0, upper).scale.set(1.15, 0.6, 0.8); // shoulders
  const armAngle = o.pose === 'stoop' ? -0.9 : o.pose === 'sit' ? -0.5 : -0.12;
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.26, 0.7, 0);
    arm.rotation.set(armAngle, 0, side * 0.12);
    add(new THREE.CylinderGeometry(0.055, 0.05, 0.62, 6), o.top, 0, -0.3, 0, 0, 0, 0, arm);
    add(new THREE.SphereGeometry(0.055, 6, 4), 'skin', 0, -0.62, 0, 0, 0, 0, arm);
    upper.add(arm);
  }
  add(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 6), 'skin', 0, 0.8, 0, 0, 0, 0, upper);
  const head = add(new THREE.IcosahedronGeometry(0.125, 1), 'skin', 0, 0.94, 0.01, 0, 0, 0, upper);
  head.scale.set(0.95, 1.1, 1);
  add(new THREE.ConeGeometry(0.03, 0.07, 4), 'skin', 0, 0.93, 0.13, Math.PI / 2, 0, 0, upper);
  if (o.beard) add(new THREE.SphereGeometry(0.11, 6, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 'hair', 0, 0.9, 0.03, 0, 0, 0, upper).scale.set(1, 0.9, 1.05);
  if (o.head === 'pagri' || o.head === 'safa') {
    add(new THREE.TorusGeometry(0.11, 0.055, 5, 9), o.head === 'safa' ? 'paper' : 'cap', 0, 1.03, 0, Math.PI / 2 - 0.15, 0, 0, upper);
    add(new THREE.SphereGeometry(0.12, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), o.head === 'safa' ? 'paper' : 'cap', 0, 1.04, -0.01, 0, 0, 0, upper);
  } else {
    add(new THREE.SphereGeometry(0.13, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), 'cap', 0, 0.99, 0, 0, 0, 0, upper);
  }
  if (o.pose === 'stoop') upper.rotation.x = 0.42;
  g.add(upper);
  return g;
}

/* ---------------------------------------------------------- the lane --- */
export async function buildLane(mat: MatFn, texMat: TexMatFn, people: People, paperMat?: (t: THREE.Texture) => THREE.Material): Promise<Lane> {
  await fonts();
  const root = new THREE.Group();
  const T = signs();
  const geos: THREE.BufferGeometry[] = [];
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    geos.push(geo);
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.castShadow = o.receiveShadow = true;
    root.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number, role: Role, x: number, y: number, z: number, rx = 0, ry = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat(role), x, y, z, rx, ry);
  /** a box whose front face carries a painted texture */
  const board = (w: number, h: number, d: number, tex: THREE.Texture, role: Role, x: number, y: number, z: number, rx = 0) => {
    const side = mat(role);
    return mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, texMat(tex), side], x, y, z, rx);
  };
  const cyl = (rt: number, rb: number, h: number, seg: number, role: Role, x: number, y: number, z: number, rx = 0, rz = 0) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(role), x, y, z, rx, 0, rz);
  const archShape = (w: number, h: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0);
    return s;
  };
  const extrude = (shape: THREE.Shape, depth: number, role: Role, x: number, y: number, z: number) => mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 }), mat(role), x, y, z);

  // the lane: brick paving, the drain along the walls, puddles from the rain
  const ground = mesh(new THREE.PlaneGeometry(70, 70), texMat(T.paving), 0, 0, -12, -Math.PI / 2);
  ground.castShadow = false;
  box(30, 0.02, 0.3, 'dark', 0, 0.01, 0.2);
  for (const [x, z, sx, sz] of [[-6, 4.2, 1.6, 0.5], [5.6, 5.2, 2.2, 0.6]]) mesh(new THREE.CircleGeometry(1, 20), mat('puddle'), x, 0.012, z, -Math.PI / 2).scale.set(sx, sz, 1);

  // the post office: lime-washed, a brick arch, green doors, a clock and its pediment
  box(5.0, 6.2, 6, 'plaster', -7.7, 3.1, -3);
  for (const x of [-10.05, -5.35]) box(0.36, 6.2, 0.16, 'plasterDark', x, 3.1, 0.08);
  box(5.4, 0.3, 0.5, 'plasterDark', -7.7, 6.25, 0.05);
  box(5.2, 0.4, 0.3, 'plaster', -7.7, 6.6, -0.1);
  const ped = new THREE.Shape(); ped.moveTo(-1.3, 0); ped.lineTo(0, 0.85); ped.lineTo(1.3, 0); ped.lineTo(-1.3, 0);
  extrude(ped, 0.3, 'plaster', -7.7, 6.4, -0.2);
  cyl(0.28, 0.28, 0.06, 24, 'white', -7.7, 6.72, 0.14, Math.PI / 2);
  box(0.03, 0.2, 0.02, 'dark', -7.7, 6.8, 0.18);
  const ring = archShape(2.4, 3.6); ring.holes.push(new THREE.Path(archShape(1.86, 3.3).getPoints(32)));
  extrude(ring, 0.14, 'brick', -7.7, 0, -0.02);
  extrude(archShape(1.86, 3.3), 0.02, 'dark', -7.7, 0, -0.03);
  for (const x of [-8.14, -7.26]) box(0.84, 2.45, 0.06, 'green', x, 1.23, 0.02);
  box(1.8, 0.04, 0.03, 'dark', -7.7, 2.45, 0.05);
  for (const x of [-9.45, -5.95]) {
    box(0.55, 1.6, 0.04, 'dark', x, 3.2, 0.02);
    box(0.17, 1.6, 0.05, 'green', x - 0.38, 3.2, 0.05);
    box(0.17, 1.6, 0.05, 'green', x + 0.38, 3.2, 0.05);
  }
  board(3.7, 0.5, 0.08, T.po, 'clothIndigo', -7.7, 5.5, 0.08);
  box(0.72, 0.9, 0.05, 'wood', -9.55, 1.55, 0.03);
  box(2.9, 0.15, 0.55, 'stone', -7.7, 0.075, 0.3);
  box(3.3, 0.15, 0.4, 'stone', -7.7, 0.075, 0.75);

  // the haveli: brick, a carved jharoka upstairs, the shutters down, my signboard
  box(7.6, 8.6, 6, 'brick', -1.4, 4.3, -3);
  box(7.8, 0.4, 0.4, 'brickDark', -1.4, 8.7, 0);
  box(7.6, 0.18, 0.12, 'brickDark', -1.4, 4.25, 0.06);
  box(3.4, 2.0, 0.9, 'darkWood', -1.4, 6.1, 0.45);
  box(3.9, 0.12, 1.4, 'darkWood', -1.4, 7.2, 0.55, -0.18);
  for (const x of [-2.5, -1.4, -0.3]) extrude(archShape(0.8, 1.3), 0.02, 'dark', x, 5.35, 0.9);
  for (const x of [-2.9, -1.4, 0.1]) box(0.14, 0.4, 0.62, 'darkWood', x, 4.92, 0.31);
  for (const x of [-4.5, 1.7]) box(0.62, 0.9, 0.04, 'dark', x, 6.3, 0.02);
  board(5.4, 2.3, 0.1, T.planks, 'darkWood', -1.4, 1.15, 0.05);
  box(0.14, 0.16, 0.06, 'metal', -1.4, 1.2, 0.12);
  board(5.0, 1.32, 0.08, T.karam, 'paper', -1.4, 3.62, 0.1);
  box(0.4, 0.04, 0.04, 'metal', 2.05, 3.65, 0.2);

  // the binder's
  box(4.0, 6.4, 6, 'plasterBlue', 4.4, 3.2, -3);
  box(4.2, 0.25, 0.4, 'plasterDark', 4.4, 6.45, 0.05);
  box(2.0, 1.3, 0.04, 'dark', 4.4, 4.8, 0.02);
  box(2.2, 0.05, 0.3, 'dark', 4.4, 4.12, 0.15);
  for (let k = 0; k < 9; k++) box(0.03, 0.4, 0.03, 'dark', 3.4 + k * 0.25, 4.32, 0.28);
  box(1.0, 2.2, 0.04, 'dark', 3.6, 1.1, 0.02);
  board(3.4, 0.78, 0.08, T.binder, 'brickDark', 4.4, 3.2, 0.08);
  for (let k = 0; k < 4; k++) box(0.34, 0.32 + (k % 2) * 0.1, 0.3, 'paper', 5.0 + k * 0.38, 0.17, 0.45);

  // the side lane towards Ratta, going away into the light
  box(0.3, 6.4, 24, 'plasterBlue', 6.45, 3.2, -12);
  box(0.3, 7.0, 24, 'plasterWarm', 7.95, 3.5, -12);
  box(1.6, 5.0, 0.3, 'plasterWarm', 7.2, 2.5, -24);
  for (let k = 0; k < 5; k++) {
    box(0.04, 1.8, 0.7, 'dark', 6.62, 0.9, -3 - k * 4);
    box(0.04, 0.8, 0.5, 'dark', 7.78, 3.6, -2 - k * 4.4);
  }
  box(1.4, 0.02, 0.02, 'dark', 7.2, 4.6, -6);
  for (const [x, role] of [[6.8, 'clothRed'], [7.2, 'white'], [7.55, 'clothIndigo']] as [number, Role][]) box(0.26, 0.5, 0.02, role, x, 4.32, -6);

  // the corner building behind the sweet stall
  box(5.4, 7.2, 6, 'plasterWarm', 10.8, 3.6, -3);
  box(1.0, 2.2, 0.04, 'dark', 9.0, 1.1, 0.02);
  box(1.6, 1.1, 0.04, 'dark', 10.6, 5.0, 0.02);

  // the pillar box
  box(0.78, 0.12, 0.78, 'redDark', -4.8, 0.06, 1.5);
  cyl(0.32, 0.32, 1.45, 20, 'red', -4.8, 0.84, 1.5);
  mesh(new THREE.SphereGeometry(0.35, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('redDark'), -4.8, 1.56, 1.5).scale.set(1, 0.42, 1);
  box(0.3, 0.05, 0.05, 'dark', -4.8, 1.26, 1.8);
  box(0.3, 0.36, 0.02, 'white', -4.8, 0.95, 1.82);

  // my mat: a dhurrie, the cushion, the writing desk with the register, the inkpot, paper, the lota
  const rug = mesh(new THREE.BoxGeometry(3.4, 0.025, 2.0), [mat('clothRed'), mat('clothRed'), texMat(T.dhurrie), mat('clothRed'), mat('clothRed'), mat('clothRed')], -1.4, 0.013, 1.6);
  rug.castShadow = false;
  cyl(0.38, 0.4, 0.14, 12, 'clothRed', -2.6, 0.09, 1.15).scale.set(1.3, 1, 0.8);
  box(1.2, 0.3, 0.55, 'wood', -1.4, 0.16, 1.0);
  box(1.24, 0.05, 0.62, 'wood', -1.4, 0.36, 1.0, -0.2);
  box(0.62, 0.05, 0.42, 'green', -1.4, 0.41, 1.0, -0.2);
  cyl(0.07, 0.08, 0.1, 10, 'dark', -0.55, 0.08, 1.2);
  cyl(0.008, 0.008, 0.45, 6, 'wood', -0.48, 0.3, 1.18, 0, -0.5);
  box(0.42, 0.012, 0.3, 'paper', -0.3, 0.03, 1.75);
  mesh(new THREE.SphereGeometry(0.15, 12, 8), mat('brass'), -2.25, 0.16, 2.2);
  cyl(0.05, 0.07, 0.1, 10, 'brass', -2.25, 0.32, 2.2);

  // the knife-sharpener's wheel on its frame
  cyl(0.33, 0.33, 0.07, 24, 'stone', 3.55, 1.2, 1.35, Math.PI / 2);
  for (const dx of [-0.25, 0.25]) box(0.06, 1.3, 0.06, 'wood', 3.55 + dx, 0.65, 1.35, 0, 0).rotation.z = dx * 0.9;
  box(0.7, 0.05, 0.25, 'wood', 3.55, 0.12, 1.55);

  // the sweet stall: platform, clay stove, the wide kadhai, a tray of jalebis, the striped awning
  box(3.4, 0.8, 1.8, 'wood', 8.9, 0.4, 1.7);
  box(1.3, 0.45, 0.8, 'brick', 8.5, 1.02, 1.6);
  mesh(new THREE.SphereGeometry(0.62, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('metal'), 8.5, 1.4, 1.6).scale.set(1, 0.38, 1);
  cyl(0.56, 0.56, 0.01, 24, 'brass', 8.5, 1.39, 1.6);
  for (let k = 0; k < 6; k++) mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12), mat('orange'), 8.25 + (k % 3) * 0.22, 1.41, 1.45 + Math.floor(k / 3) * 0.28, -Math.PI / 2);
  cyl(0.5, 0.5, 0.04, 20, 'brass', 9.95, 0.85, 1.6);
  for (let k = 0; k < 9; k++) mesh(new THREE.TorusGeometry(0.075, 0.025, 6, 12), mat('orange'), 9.7 + (k % 3) * 0.22, 0.9 + Math.floor(k / 3) * 0.04, 1.4 + Math.floor(k / 3) * 0.18, -Math.PI / 2);
  for (const [x, role] of [[10.4, 'brass'], [10.7, 'brick']] as [number, Role][]) mesh(new THREE.SphereGeometry(0.15, 10, 8), mat(role), x, 0.98, 1.0);
  for (const x of [7.3, 10.5]) cyl(0.04, 0.04, 2.7, 8, 'darkWood', x, 2.15, 2.55);
  mesh(new THREE.BoxGeometry(3.8, 0.03, 2.3), [mat('clothRed'), mat('clothRed'), texMat(T.awning), mat('clothRed'), mat('clothRed'), mat('clothRed')], 8.9, 3.45, 1.6, 0.2);
  board(2.3, 0.45, 0.05, T.halwai, 'paper', 8.9, 2.95, 2.62);

  // wires overhead with pigeons, a kite caught on them
  for (const [y0, sag] of [[8.3, 0.7], [7.7, 0.6]]) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-14, y0, 2.2), new THREE.Vector3(0, y0 - sag, 2.2), new THREE.Vector3(14, y0 + 0.2, 2.2)]);
    mesh(new THREE.TubeGeometry(curve, 40, 0.012, 4), mat('dark'), 0, 0, 0).castShadow = false;
  }
  for (const x of [-7.4, -7.0, -6.6, 5.2, 5.6]) mesh(new THREE.SphereGeometry(0.1, 7, 5), mat('stone'), x, 7.68 + Math.abs(x) * 0.006, 2.2).scale.set(1.4, 0.9, 0.8);
  mesh(new THREE.PlaneGeometry(0.6, 0.6), mat('clothRed'), 2.2, 7.25, 2.25, 0, 0, Math.PI / 4);

  // a bundle of old periodicals in the foreground
  for (let k = 0; k < 4; k++) box(1.3 - k * 0.06, 0.12, 0.9, k % 2 ? 'paper' : 'plasterDark', -8.6, 0.06 + k * 0.12, 6.2);

  // lamps: the hurricane lantern, the stall's fire, a lit window in the jharoka
  const lamps: Lane['lamps'] = [];
  const lamp = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, power: number, lx = x, ly = y, lz = z + 0.5) => {
    const c = new THREE.Color(color);
    const m = mesh(geo, new THREE.MeshBasicMaterial({ color: c.clone() }), x, y, z);
    m.castShadow = false;
    const light = new THREE.PointLight(c, 0, 9, 2);
    light.position.set(lx, ly, lz);
    root.add(light);
    lamps.push({ mesh: m, color: c, light, power });
  };
  lamp(new THREE.BoxGeometry(0.16, 0.24, 0.16), '#ffc66e', 2.25, 3.42, 0.22, 14);
  lamp(new THREE.BoxGeometry(0.6, 0.18, 0.04), '#ff8a3a', 8.5, 0.92, 2.02, 22, 8.5, 1.1, 2.6);
  lamp(new THREE.BoxGeometry(0.5, 0.7, 0.02), '#ffcf80', -1.4, 5.8, 0.92, 10, -1.4, 5.8, 1.8);

  // sparks from the wheel
  const sparks: THREE.Object3D[] = [];
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffb54a' });
  for (let k = 0; k < 7; k++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.015), sparkMat);
    s.position.set(3.9 + k * 0.05, 1.32 + k * 0.03, 1.42);
    s.rotation.z = 0.3 + k * 0.12;
    root.add(s);
    sparks.push(s);
  }

  // the people: the knife-sharpener at his wheel, Ram Lal at his kadhai, someone far down the gali
  if (people === 'paper' && paperMat) {
    const sharpener = await paperPerson({ x: 42, y: 108, h: 100, pose: 'stoop', head: 'safa', top: '#d7cdb6', bottom: '#cdc1a7', skin: '#946748', beard: 'short' }, 112, 2.15, paperMat);
    sharpener.position.set(3.0, 1.07, 1.45);
    root.add(sharpener);
    const halwai = await paperPerson({ x: 50, y: 78, h: 100, pose: 'sit', head: 'cap', dress: 'vest', top: '#e6dcc6', bottom: '#d8ccb0', skin: '#a0704c', face: -1 }, 80, 1.5, paperMat);
    halwai.position.set(8.75, 0.8 + 0.75, 1.05);
    root.add(halwai);
    const walker = await paperPerson({ x: 50, y: 108, h: 100, pose: 'walk', head: 'pagri', top: '#d8d0c0', bottom: '#cfc6b3' }, 112, 1.9, paperMat);
    walker.position.set(7.2, 0.95, -15);
    root.add(walker);
  } else {
    const sharpener = lowPolyPerson({ pose: 'stoop', top: 'kurta', bottom: 'paper', head: 'safa', beard: true }, mat);
    sharpener.position.set(3.0, 0, 1.4);
    sharpener.rotation.y = Math.PI / 2;
    const halwai = lowPolyPerson({ pose: 'sit', top: 'kurta', bottom: 'paper', head: 'cap' }, mat);
    halwai.position.set(8.6, 0.8, 0.95);
    const walker = lowPolyPerson({ pose: 'stand', top: 'kurtaBlue', bottom: 'paper', head: 'pagri' }, mat);
    walker.position.set(7.2, 0, -15);
    root.add(sharpener, halwai, walker);
  }

  return {
    root,
    lamps,
    sparks,
    dispose() {
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((x) => {
          (x as THREE.MeshBasicMaterial).map?.dispose();
          x.dispose();
        });
      });
      Object.values(T).forEach((t) => t.dispose());
      geos.forEach((g) => g.dispose());
    },
  };
}
