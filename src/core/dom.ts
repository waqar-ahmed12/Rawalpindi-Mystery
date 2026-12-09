/** Tiny DOM helpers: h('div.class#id', {attrs}, children). */
type Child = Node | string | number | null | undefined | false | Child[];

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K | `${K}.${string}` | `${K}#${string}`,
  attrs: Record<string, any> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const [base, ...rest] = String(tag).split(/(?=[.#])/);
  const el = document.createElement(base as K);
  for (const r of rest) {
    if (r.startsWith('.')) el.classList.add(r.slice(1));
    else if (r.startsWith('#')) el.id = r.slice(1);
  }
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

function append(el: Node, children: Child[]) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector(sel) as T | null;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Wait for the next click/key (used to advance dialogue). */
export function waitForAdvance(target: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const done = (e: Event) => {
      if (e instanceof KeyboardEvent && ![' ', 'Enter', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      target.removeEventListener('click', done);
      window.removeEventListener('keydown', done);
      resolve();
    };
    setTimeout(() => {
      target.addEventListener('click', done);
      window.addEventListener('keydown', done);
    }, 60);
  });
}

/** Seeded random for hand-drawn jitter that is the same every frame. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
