/**
 * Arts 2, 4 and 5: the same 3D lane, drawn three ways.
 *  2. 3D sets, paper people: watercolour on paper, sepia ink outlines, a real sun and shadows; people are flat paper cut-outs.
 *  4. Stylised 3D: flat cel-shaded colour, soft outlines, low-poly people.
 *  5. Ink etching: two or three tones of sepia, cross-hatched by the light, ink outlines.
 * One renderer is shared by all three. The scene is drawn into a buffer with its normals and depth,
 * and a single finishing shader turns that into each look.
 */
import * as THREE from 'three';
import { buildLane, PALETTE, type Lane, type MatFn, type Role, type TexMatFn } from './lane3d';
import { TIMES, type TimeId } from './time';
import type { ArtHandle } from './main';

let renderer: THREE.WebGLRenderer | null = null;
function getRenderer(): THREE.WebGLRenderer {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  }
  return renderer;
}

type Mode = 2 | 4 | 5;

const FINISH = /* glsl */ `
precision highp float;
uniform sampler2D tColor; uniform sampler2D tNormal; uniform sampler2D tDepth;
uniform vec2 res; uniform float near; uniform float far; uniform int mode;
uniform vec3 ink; uniform vec3 paper;
varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= .5; } return v; }
float lin(float z){ float n = z * 2. - 1.; return 2. * near * far / (far + near - n * (far - near)); }
vec3 srgb(vec3 c){ c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
// outlines where the surface turns or jumps in depth
float edge(vec2 uv, float px){
  vec2 o = px / res;
  vec3 n0 = texture2D(tNormal, uv).rgb; float d0 = lin(texture2D(tDepth, uv).x);
  float e = 0.;
  vec2 dirs[4]; dirs[0] = vec2(o.x, 0.); dirs[1] = vec2(-o.x, 0.); dirs[2] = vec2(0., o.y); dirs[3] = vec2(0., -o.y);
  for (int i = 0; i < 4; i++){
    vec3 n = texture2D(tNormal, uv + dirs[i]).rgb; float d = lin(texture2D(tDepth, uv + dirs[i]).x);
    e = max(e, max(length(n - n0) * 1.4, abs(d - d0) / d0 * 7.));
  }
  return smoothstep(.3, .75, e);
}
float hatch(float t, float w){ float tri = abs(fract(t) - .5) * 2.; return 1. - smoothstep(w, w + .16, tri); }
void main(){
  vec2 uv = vUv; vec2 px = uv * res;
  if (mode == 2) {
    // watercolour: wandering edges, a little bleed, uneven washes, granulation, paper; sepia ink on top
    vec2 w = vec2(fbm(px / 90.), fbm(px / 90. + 17.)) - .5;
    vec2 uvw = uv + w * 7. / res;
    vec3 c = srgb(texture2D(tColor, uvw).rgb);
    vec3 cb = srgb(texture2D(tColor, uvw + vec2(3., 1.5) / res).rgb);
    c = mix(c, cb, .35);
    c *= .84 + .26 * fbm(px / 170.);
    c *= .92 + .12 * fbm(px / 2.3);
    c = mix(c, paper, .1);
    float e = edge(uvw + (vec2(fbm(px / 23.), fbm(px / 23. + 5.)) - .5) * 3. / res, 1.3);
    c = mix(c, ink, e * .8);
    c *= .95 + .07 * fbm(px / 1.2);
    gl_FragColor = vec4(c, 1.);
  } else if (mode == 4) {
    // cel: the colours as they are, a soft warm outline
    vec3 c = srgb(texture2D(tColor, uv).rgb);
    float e = edge(uv, 1.1);
    c = mix(c, vec3(.26, .18, .14), e * .7);
    gl_FragColor = vec4(c, 1.);
  } else {
    // etching: the light becomes lines; two or three tones of sepia
    float L = dot(srgb(texture2D(tColor, uv).rgb), vec3(.299, .587, .114));
    float wob = (fbm(px / 50.) - .5) * 4.;
    float s = 4.4;
    float a = 0.;
    if (L < .66) a = max(a, hatch((px.x + px.y + wob) / s, .12 + (.66 - L) * .5));
    if (L < .44) a = max(a, hatch((px.x - px.y + wob) / s, .12 + (.44 - L) * .6));
    if (L < .24) a = max(a, hatch((px.y + wob * .5) / (s * .8), .28));
    if (L < .09) a = 1.;
    vec3 c = mix(paper, ink, a * .92);
    c = mix(c, ink, edge(uv, 1.1));
    c *= .95 + .07 * fbm(px / 1.4);
    gl_FragColor = vec4(c, 1.);
  }
}`;

interface Style {
  mode: Mode;
  mat: (role: Role) => THREE.Material;
  texMat: TexMatFn;
  people: 'paper' | 'lowpoly';
  paperMat?: (t: THREE.Texture) => THREE.Material;
  /** how strongly the time-of-day lights shine in this style */
  light: number;
}

async function mount3D(host: HTMLElement, t: TimeId, style: Style): Promise<ArtHandle> {
  const r = getRenderer();
  host.append(r.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.5, 120);
  const base = new THREE.Vector3(0.4, 3.2, 16.5);
  const look = new THREE.Vector3(0.4, 2.66, 0);
  camera.position.copy(base);
  camera.lookAt(look);
  camera.layers.enableAll();

  const cache = new Map<Role, THREE.Material>();
  const mat: MatFn = (role) => cache.get(role) ?? (cache.set(role, style.mat(role)), cache.get(role)!);
  const lane: Lane = await buildLane(mat, style.texMat, style.people, style.paperMat);
  scene.add(lane.root);

  const hemi = new THREE.HemisphereLight('#ffffff', '#444444', 1);
  const sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -14, near: 1, far: 100 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.camera.layers.enableAll(); // so the paper cut-outs (layer 1) cast shadows too
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);
  scene.fog = new THREE.Fog('#ffffff', 26, 62);

  // the finishing pass reads the colour, the normals and the depth
  const size = new THREE.Vector2();
  const rtColor = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const rtNormal = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) });
  const normalMat = new THREE.MeshNormalMaterial();
  const finish = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: FINISH,
    uniforms: {
      tColor: { value: rtColor.texture }, tNormal: { value: rtNormal.texture }, tDepth: { value: rtNormal.depthTexture },
      res: { value: new THREE.Vector2(1, 1) }, near: { value: camera.near }, far: { value: camera.far },
      mode: { value: style.mode }, ink: { value: new THREE.Color('#3a2618') }, paper: { value: new THREE.Color('#efe3c8') },
    },
    depthTest: false,
    depthWrite: false,
  });
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), finish));

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    r.setSize(w, h, false);
    r.getDrawingBufferSize(size);
    rtColor.setSize(size.x, size.y);
    rtNormal.setSize(size.x, size.y);
    finish.uniforms.res.value.set(size.x, size.y);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let skyTex: THREE.Texture | null = null;
  const setTime = (t: TimeId) => {
    const T = TIMES[t];
    hemi.color.set(T.hemi.sky);
    hemi.groundColor.set(T.hemi.ground);
    hemi.intensity = T.hemi.intensity * style.light;
    sun.color.set(T.sun.color);
    sun.intensity = T.sun.intensity * style.light;
    sun.position.set(...T.sun.dir).normalize().multiplyScalar(40);
    sun.castShadow = T.sun.intensity > 0.3;
    (scene.fog as THREE.Fog).color.set(T.fog);
    for (const l of lane.lamps) {
      l.light.intensity = l.power * T.lamps * style.light;
      (l.mesh.material as THREE.MeshBasicMaterial).color.copy(l.color).multiplyScalar(0.3 + 0.7 * T.lamps);
    }
    skyTex?.dispose();
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 256;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, T.skyTop);
    grad.addColorStop(1, T.skyHorizon);
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
    skyTex = new THREE.CanvasTexture(c);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.background = skyTex;
  };
  setTime(t);

  // a slow drift of the camera, and the mouse, so the depth reads
  const aim = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    const b = host.getBoundingClientRect();
    aim.x = ((e.clientX - b.left) / b.width - 0.5) * 2;
    aim.y = ((e.clientY - b.top) / b.height - 0.5) * 2;
  };
  host.addEventListener('pointermove', onMove);
  let raf = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const drift = Math.sin(now / 5200) * 0.35;
    camera.position.set(base.x + drift + aim.x * 0.6, base.y - aim.y * 0.25, base.z);
    camera.lookAt(look);
    lane.sparks.forEach((s) => (s.visible = Math.random() > 0.45));
    // colour, with every layer
    r.setRenderTarget(rtColor);
    r.render(scene, camera);
    // normals and depth, without the paper cut-outs (they carry their own ink)
    const bg = scene.background;
    scene.background = null;
    scene.overrideMaterial = normalMat;
    camera.layers.set(0);
    r.setRenderTarget(rtNormal);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(scene, camera);
    camera.layers.enableAll();
    scene.overrideMaterial = null;
    scene.background = bg;
    r.setRenderTarget(null);
    r.render(quadScene, quadCam);
  };
  raf = requestAnimationFrame(loop);

  return {
    setTime,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      lane.dispose();
      cache.forEach((m) => m.dispose());
      [rtColor, rtNormal].forEach((x) => x.dispose());
      rtNormal.depthTexture?.dispose();
      normalMat.dispose();
      finish.dispose();
      skyTex?.dispose();
      r.domElement.remove();
    },
  };
}

/* ---- the three looks ---- */
const tone = (n: number) => {
  const map = new THREE.DataTexture(new Uint8Array(Array.from({ length: n }, (_, i) => Math.round(70 + (185 * i) / (n - 1)))), n, 1, THREE.RedFormat);
  map.minFilter = map.magFilter = THREE.NearestFilter;
  map.needsUpdate = true;
  return map;
};
const grey = (hex: string) => {
  const c = new THREE.Color(hex);
  const l = 0.25 + 0.75 * (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) ** 0.6;
  return new THREE.Color(l, l, l);
};

export const mountInk = (host: HTMLElement, t: TimeId) =>
  mount3D(host, t, {
    mode: 2,
    light: 1,
    people: 'paper',
    mat: (role) => new THREE.MeshLambertMaterial({ color: PALETTE[role] }),
    texMat: (tex) => new THREE.MeshLambertMaterial({ map: tex }),
    paperMat: (tex) => new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }),
  });

const cel = tone(3);
export const mountCel = (host: HTMLElement, t: TimeId) =>
  mount3D(host, t, {
    mode: 4,
    light: 0.9,
    people: 'lowpoly',
    mat: (role) => new THREE.MeshToonMaterial({ color: new THREE.Color(PALETTE[role]).offsetHSL(0, 0.06, 0.04), gradientMap: cel }),
    texMat: (tex) => new THREE.MeshToonMaterial({ map: tex, gradientMap: cel }),
  });

export const mountEtch = (host: HTMLElement, t: TimeId) =>
  mount3D(host, t, {
    mode: 5,
    light: 1.45,
    people: 'lowpoly',
    mat: (role) => new THREE.MeshLambertMaterial({ color: grey(PALETTE[role]) }),
    texMat: (tex) => new THREE.MeshLambertMaterial({ map: tex }),
  });
