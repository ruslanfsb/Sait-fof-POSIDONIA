/**
 * Generated SVG artwork (build time). Everything here is conceptual
 * illustration — deterministic (seeded) so builds are reproducible, and
 * lightweight (no image files).
 */
import type { ProductArt } from '../content/site.ts';
import { html, raw, round as r, seeded, type Markup } from './html.ts';

type Pt = [number, number];
type Rand = () => number;

const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)] as T;
const poly = (pts: Pt[]): string => pts.map(([x, y]) => `${r(x)},${r(y)}`).join(' ');
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function isoProjector(cx: number, cy: number, s: number) {
  const cos = Math.cos(Math.PI / 6);
  return (x: number, y: number, z: number): Pt => [cx + (x - y) * cos * s, cy + (x + y) * 0.5 * s - z * s];
}

/** A Posidonia-like ribbon (leaf blade) as a closed path with a rounded tip. */
export function ribbonPath(x: number, baseY: number, len: number, width: number, lean: number, bend: number): string {
  const segs = 10;
  const left: Pt[] = [];
  const right: Pt[] = [];
  let px = x;
  let py = baseY;
  for (let i = 0; i <= segs; i++) {
    const s = i / segs;
    const cx = x + (lean * s * s + bend * Math.sin(s * Math.PI * 0.9) * s) * len;
    const cy = baseY - len * s;
    const dx = i === 0 ? 0 : cx - px;
    const dy = i === 0 ? -1 : cy - py;
    const m = Math.hypot(dx, dy) || 1;
    const nx = -dy / m;
    const ny = dx / m;
    const taper = s < 0.84 ? 1 - s * 0.2 : 0.83 * Math.sqrt(Math.max(0, (1 - s) / 0.16));
    const w = (width / 2) * taper;
    left.push([cx + nx * w, cy + ny * w]);
    right.push([cx - nx * w, cy - ny * w]);
    px = cx;
    py = cy;
  }
  return `M${poly(left).replace(/ /g, 'L')}L${poly(right.reverse()).replace(/ /g, 'L')}Z`;
}

/* ------------------------------------------------------------------ */
/* Product "renders"                                                   */
/* ------------------------------------------------------------------ */

const FIBER_TONES = ['#E6DcC2', '#D2C6A4', '#BFB08A', '#A69673', '#8A7B5B', '#6E6146'];

function shadow(id: string, cx: number, cy: number, rx: number, ry: number, strength = 0.28): string {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="#202724" stop-opacity="${strength}"/><stop offset="1" stop-color="#202724" stop-opacity="0"/></radialGradient>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
}

function looseFillRender(): string {
  const rand = seeded(11);
  const base = 360;
  const out: string[] = [shadow('lf-sh', 300, base + 6, 250, 30)];
  const layers: { count: number; width: [number, number]; alpha: [number, number]; spread: number }[] = [
    { count: 140, width: [0.8, 1.4], alpha: [0.35, 0.6], spread: 0.92 },
    { count: 170, width: [1.1, 2.1], alpha: [0.6, 0.9], spread: 0.98 },
    { count: 110, width: [1.6, 2.8], alpha: [0.85, 1], spread: 1 },
  ];
  for (const layer of layers) {
    const strokes: string[] = [];
    for (let i = 0; i < layer.count; i++) {
      const x = 300 + (rand() - 0.5) * 470 * layer.spread;
      const t = (x - 300) / 240;
      const h = 190 * Math.pow(Math.max(0, 1 - t * t), 0.75);
      const yRel = Math.pow(rand(), 0.8);
      const y = base - yRel * h;
      const len = 16 + rand() * 34;
      const a = rand() * Math.PI * 2;
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len * 0.55;
      const bend = (rand() - 0.5) * 26;
      const mx = (x + x2) / 2 + Math.sin(a) * bend;
      const my = (y + y2) / 2 - Math.cos(a) * bend;
      // Lit from above: higher fibers are lighter.
      const tone = Math.min(FIBER_TONES.length - 1, Math.max(0, Math.floor((1 - yRel) * 4 + rand() * 2.2)));
      const color = rand() < 0.07 ? '#5F7F5A' : FIBER_TONES[tone];
      strokes.push(
        `<path d="M${r(x)} ${r(y)}Q${r(mx)} ${r(my)} ${r(x2)} ${r(y2)}" stroke="${color}" stroke-width="${r(lerp(layer.width[0], layer.width[1], rand()))}" opacity="${r(lerp(layer.alpha[0], layer.alpha[1], rand()))}"/>`,
      );
    }
    out.push(`<g fill="none" stroke-linecap="round">${strokes.join('')}</g>`);
  }
  // A few loose fibers above the heap
  const loose: string[] = [];
  for (let i = 0; i < 16; i++) {
    const x = 170 + rand() * 260;
    const y = 120 + rand() * 50;
    const a = (rand() - 0.5) * 1.6;
    const len = 14 + rand() * 18;
    loose.push(
      `<path d="M${r(x)} ${r(y)}q${r(Math.cos(a) * len * 0.5)} ${r(-5 + rand() * 10)} ${r(Math.cos(a) * len)} ${r(Math.sin(a) * len * 0.4)}" stroke="${pick(rand, FIBER_TONES.slice(1, 4))}" stroke-width="1.3" opacity=".55"/>`,
    );
  }
  out.push(`<g class="float-fibers" fill="none" stroke-linecap="round">${loose.join('')}</g>`);
  return out.join('');
}

function boardsRender(): string {
  const rand = seeded(23);
  const P = isoProjector(296, 132, 36);
  const W = 6.4;
  const D = 4.2;
  const H = 0.56;
  const out: string[] = [
    `<defs>
      <linearGradient id="bd-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9E0C8"/><stop offset="1" stop-color="#CDBF9B"/></linearGradient>
      <linearGradient id="bd-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B9AB86"/><stop offset="1" stop-color="#A29370"/></linearGradient>
      <linearGradient id="bd-right" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8F8061"/><stop offset="1" stop-color="#7A6C50"/></linearGradient>
    </defs>`,
    shadow('bd-sh', 300, 366, 236, 40, 0.3),
  ];
  const layers = [
    { z: 0, dx: 0, dy: 0 },
    { z: 0.94, dx: 0.18, dy: -0.12 },
    { z: 1.88, dx: 0.5, dy: -0.32 },
  ];
  for (const { z, dx, dy } of layers) {
    const x0 = dx;
    const y0 = dy;
    const top: Pt[] = [P(x0, y0, z + H), P(x0 + W, y0, z + H), P(x0 + W, y0 + D, z + H), P(x0, y0 + D, z + H)];
    const left: Pt[] = [P(x0, y0 + D, z + H), P(x0 + W, y0 + D, z + H), P(x0 + W, y0 + D, z), P(x0, y0 + D, z)];
    const right: Pt[] = [P(x0 + W, y0, z + H), P(x0 + W, y0 + D, z + H), P(x0 + W, y0 + D, z), P(x0 + W, y0, z)];
    out.push(`<polygon points="${poly(left)}" fill="url(#bd-left)"/>`);
    out.push(`<polygon points="${poly(right)}" fill="url(#bd-right)"/>`);
    out.push(`<polygon points="${poly(top)}" fill="url(#bd-top)"/>`);
    // Pressed fibers on the top face, mostly along the board length.
    const tex: string[] = [];
    for (let i = 0; i < 150; i++) {
      const u = x0 + 0.15 + rand() * (W - 0.3);
      const v = y0 + 0.15 + rand() * (D - 0.3);
      const a = (rand() - 0.5) * 0.9;
      const l = 0.16 + rand() * 0.34;
      const [ax, ay] = P(u, v, z + H);
      const [bx, by] = P(u + Math.cos(a) * l, v + Math.sin(a) * l, z + H);
      tex.push(
        `<path d="M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}" stroke="${pick(rand, ['#7F7155', '#958566', '#6E6146', '#A89876'])}" stroke-width="${r(0.7 + rand() * 0.9)}" opacity="${r(0.35 + rand() * 0.45)}"/>`,
      );
    }
    // Layered edges on the front faces
    for (let i = 0; i < 34; i++) {
      const u = x0 + rand() * (W - 0.35);
      const h = z + 0.08 + rand() * (H - 0.16);
      const [ax, ay] = P(u, y0 + D, h);
      const [bx, by] = P(u + 0.2 + rand() * 0.45, y0 + D, h);
      tex.push(`<path d="M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}" stroke="#5E5640" stroke-width=".9" opacity=".42"/>`);
    }
    for (let i = 0; i < 20; i++) {
      const v = y0 + rand() * (D - 0.3);
      const h = z + 0.08 + rand() * (H - 0.16);
      const [ax, ay] = P(x0 + W, v, h);
      const [bx, by] = P(x0 + W, v + 0.2 + rand() * 0.35, h);
      tex.push(`<path d="M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}" stroke="#202724" stroke-width=".9" opacity=".3"/>`);
    }
    out.push(`<g stroke-linecap="round">${tex.join('')}</g>`);
    // Highlight on the leading top edges
    out.push(
      `<polyline points="${poly([top[3], top[0], top[1]])}" fill="none" stroke="#F7F3E8" stroke-width="1.2" opacity=".75"/>`,
      `<polyline points="${poly([top[3], top[2], top[1]])}" fill="none" stroke="#5E5640" stroke-width=".8" opacity=".35"/>`,
    );
  }
  return out.join('');
}

function ecoPlasticRender(): string {
  const rand = seeded(61);
  const out: string[] = [
    `<defs>
      <radialGradient id="ep-a" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FBF6EA"/><stop offset=".55" stop-color="#E0D5B8"/><stop offset="1" stop-color="#B9AB86"/></radialGradient>
      <radialGradient id="ep-b" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#F3EEDD"/><stop offset=".55" stop-color="#CFC3A0"/><stop offset="1" stop-color="#A69673"/></radialGradient>
      <radialGradient id="ep-c" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#EEF2E6"/><stop offset=".55" stop-color="#C9D3BE"/><stop offset="1" stop-color="#97A58E"/></radialGradient>
      <linearGradient id="ep-sheet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1EBDA"/><stop offset="1" stop-color="#D8CDB0"/></linearGradient>
      <linearGradient id="ep-edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C7BB98"/><stop offset="1" stop-color="#A89A77"/></linearGradient>
    </defs>`,
    shadow('ep-sh', 330, 368, 230, 30, 0.26),
  ];

  // Molded sheet sample, leaning slightly behind the pellets
  const P = isoProjector(214, 120, 40);
  const W = 5;
  const D = 3.3;
  const H = 0.18;
  const top: Pt[] = [P(0, 0, H), P(W, 0, H), P(W, D, H), P(0, D, H)];
  const left: Pt[] = [P(0, D, H), P(W, D, H), P(W, D, 0), P(0, D, 0)];
  const right: Pt[] = [P(W, 0, H), P(W, D, H), P(W, D, 0), P(W, 0, 0)];
  out.push(`<polygon points="${poly(left)}" fill="url(#ep-edge)"/>`);
  out.push(`<polygon points="${poly(right)}" fill="#9C8E6C"/>`);
  out.push(`<polygon points="${poly(top)}" fill="url(#ep-sheet)"/>`);
  const flecks: string[] = [];
  for (let i = 0; i < 110; i++) {
    const [x, y] = P(0.12 + rand() * (W - 0.24), 0.12 + rand() * (D - 0.24), H);
    const a = rand() * Math.PI;
    const l = 3 + rand() * 7;
    flecks.push(
      `<path d="M${r(x)} ${r(y)}l${r(Math.cos(a) * l)} ${r(Math.sin(a) * l * 0.5)}" stroke="${pick(rand, ['#6E6146', '#8A7B5B', '#5F7F5A'])}" stroke-width=".9" opacity="${r(0.35 + rand() * 0.4)}"/>`,
    );
  }
  out.push(`<g stroke-linecap="round">${flecks.join('')}</g>`);
  out.push(`<polyline points="${poly([top[3], top[0], top[1]])}" fill="none" stroke="#FFFDF6" stroke-width="1.3" opacity=".8"/>`);

  // Pellet heap
  const base = 362;
  const pellets: Pt[] = [];
  for (let i = 0; i < 78; i++) {
    const x = 340 + (rand() - 0.5) * 300;
    const t = (x - 340) / 150;
    const y = base - rand() * 104 * Math.sqrt(Math.max(0, 1 - t * t));
    pellets.push([x, y]);
  }
  pellets.sort((a, b) => a[1] - b[1]);
  const peb: string[] = [];
  for (const [x, y] of pellets) {
    const rx = 12 + rand() * 4;
    const ry = 8.5 + rand() * 2;
    const rot = r((rand() - 0.5) * 50);
    const g = pick(rand, ['ep-a', 'ep-a', 'ep-b', 'ep-c']);
    const specks = Array.from(
      { length: 3 },
      () =>
        `<circle cx="${r((rand() - 0.5) * rx * 1.1)}" cy="${r((rand() - 0.2) * ry * 0.9)}" r="${r(0.7 + rand() * 0.6)}" fill="#5E5640" opacity=".5"/>`,
    ).join('');
    peb.push(
      `<g transform="translate(${r(x)} ${r(y)}) rotate(${rot})"><ellipse rx="${r(rx)}" ry="${r(ry)}" fill="url(#${g})" stroke="#202724" stroke-opacity=".16" stroke-width=".8"/>${specks}</g>`,
    );
  }
  out.push(peb.join(''));
  return out.join('');
}

const RENDERS: Record<ProductArt, () => string> = {
  loosefill: looseFillRender,
  boards: boardsRender,
  ecoplastic: ecoPlasticRender,
};

export const ART_KINDS: readonly ProductArt[] = ['loosefill', 'boards', 'ecoplastic'];

/** Standalone SVG file (served as art/<kind>.svg). */
export function productSvg(kind: ProductArt): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 440" width="600" height="440">${RENDERS[kind]()}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Micro-structure illustrations (shown in the magnifying lens)        */
/* ------------------------------------------------------------------ */

function fiberStroke(rand: Rand, x: number, y: number, len: number, a: number, w: number, color: string): string {
  const x2 = x + Math.cos(a) * len;
  const y2 = y + Math.sin(a) * len;
  const bend = (rand() - 0.5) * len * 0.35;
  const mx = (x + x2) / 2 + Math.sin(a) * bend;
  const my = (y + y2) / 2 - Math.cos(a) * bend;
  const d = `M${r(x)} ${r(y)}Q${r(mx)} ${r(my)} ${r(x2)} ${r(y2)}`;
  return `<path d="${d}" stroke="#5E5640" stroke-opacity=".35" stroke-width="${r(w + 2)}"/><path d="${d}" stroke="${color}" stroke-width="${r(w)}"/><path d="${d}" stroke="#FFFBEF" stroke-opacity=".45" stroke-width="${r(Math.max(0.8, w * 0.18))}"/>`;
}

function microLooseFill(): string {
  const rand = seeded(101);
  const out: string[] = ['<rect width="600" height="440" fill="#EFE8D6"/>'];
  for (let i = 0; i < 70; i++) {
    out.push(
      fiberStroke(rand, rand() * 640 - 20, rand() * 480 - 20, 120 + rand() * 260, rand() * Math.PI * 2, 6 + rand() * 6, pick(rand, FIBER_TONES.slice(1, 5))),
    );
  }
  return `<g fill="none" stroke-linecap="round">${out.join('')}</g>`;
}

function microBoards(): string {
  const rand = seeded(103);
  const out: string[] = ['<rect width="600" height="440" fill="#D9CDAE"/>'];
  for (let i = 0; i < 95; i++) {
    out.push(fiberStroke(rand, rand() * 700 - 80, rand() * 460 - 10, 160 + rand() * 240, (rand() - 0.5) * 0.35, 6 + rand() * 4, pick(rand, FIBER_TONES.slice(1, 5))));
  }
  const drops: string[] = [];
  for (let i = 0; i < 90; i++) {
    drops.push(
      `<circle cx="${r(rand() * 600)}" cy="${r(rand() * 440)}" r="${r(2 + rand() * 4.5)}" fill="#E7B65C" fill-opacity=".55" stroke="#A97A2C" stroke-opacity=".4"/>`,
    );
  }
  return `<g fill="none" stroke-linecap="round">${out.join('')}</g>${drops.join('')}`;
}

function microEcoPlastic(): string {
  const rand = seeded(107);
  const out: string[] = [
    '<defs><linearGradient id="mx-mat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4EFE2"/><stop offset="1" stop-color="#E2D8BF"/></linearGradient></defs>',
    '<rect width="600" height="440" fill="url(#mx-mat)"/>',
  ];
  const fibers: string[] = [];
  for (let i = 0; i < 46; i++) {
    fibers.push(fiberStroke(rand, rand() * 600, rand() * 440, 50 + rand() * 90, rand() * Math.PI * 2, 4 + rand() * 4, pick(rand, FIBER_TONES.slice(2, 6))));
  }
  out.push(`<g fill="none" stroke-linecap="round" opacity=".9">${fibers.join('')}</g>`);
  for (let i = 0; i < 40; i++) {
    out.push(
      `<circle cx="${r(rand() * 600)}" cy="${r(rand() * 440)}" r="${r(2 + rand() * 7)}" fill="#FFFFFF" fill-opacity=".35" stroke="#B9AB86" stroke-opacity=".6"/>`,
    );
  }
  // Translucent sheen over the matrix
  out.push('<rect width="600" height="440" fill="#FFFFFF" opacity=".12"/>');
  return out.join('');
}

const MICRO: Record<ProductArt, () => string> = {
  loosefill: microLooseFill,
  boards: microBoards,
  ecoplastic: microEcoPlastic,
};

/** Standalone SVG file (served as art/<kind>-micro.svg). */
export function microSvg(kind: ProductArt): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 440" width="600" height="440" preserveAspectRatio="xMidYMid slice">${MICRO[kind]()}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Founder portraits (generative, until photos are supplied)           */
/* ------------------------------------------------------------------ */

const PORTRAIT_PALETTES = [
  { bg: ['#205B52', '#0E3530'], ribbons: ['#8CB8A4', '#BCD8CB', '#66AA30', '#5E9C88'], ink: '#F7F7F2' },
  { bg: ['#EFE8D6', '#D9CDAE'], ribbons: ['#205B52', '#3E7D6E', '#0A9396', '#2D6B5F'], ink: '#123F37' },
  { bg: ['#1A4C44', '#0B2A25'], ribbons: ['#D4C9A8', '#B3A684', '#8CB8A4', '#E8E0CF'], ink: '#F7F7F2' },
  { bg: ['#E3EDE6', '#BCD8CB'], ribbons: ['#123F37', '#2D6B5F', '#0A9396', '#66AA30'], ink: '#123F37' },
];

export function founderPortrait(index: number, monogram: string): Markup {
  const pal = PORTRAIT_PALETTES[index % PORTRAIT_PALETTES.length]!;
  const rand = seeded(500 + index * 17);
  const id = `pt-${index}`;
  const ribbons: string[] = [];
  const count = 11 + Math.floor(rand() * 4);
  for (let i = 0; i < count; i++) {
    const x = 20 + (i / (count - 1)) * 200 + (rand() - 0.5) * 18;
    const len = 90 + rand() * 120;
    const width = 9 + rand() * 9;
    const lean = (rand() - 0.5) * 0.5 + (index % 2 ? 0.12 : -0.12);
    const bend = (rand() - 0.5) * 0.25;
    ribbons.push(`<path d="${ribbonPath(x, 252, len, width, lean, bend)}" fill="${pick(rand, pal.ribbons)}" opacity="${r(0.55 + rand() * 0.45)}"/>`);
  }
  return html`<svg class="portrait" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><radialGradient id="${id}" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="${pal.bg[0]}"/><stop offset="1" stop-color="${pal.bg[1]}"/></radialGradient></defs>
    <rect width="240" height="240" fill="url(#${id})"/>
    <g class="portrait-ribbons">${raw(ribbons.join(''))}</g>
    <text x="18" y="32" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="500" fill="${pal.ink}" letter-spacing="1">${monogram}</text>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

export function arrowIcon(): Markup {
  return html`<svg class="icon-arrow" viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12"/><path d="m11 5 5 5-5 5"/></svg>`;
}

export function externalIcon(): Markup {
  return html`<svg class="icon-ext" viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3H3v10h10v-3"/><path d="M9 3h4v4"/><path d="M13 3 7.5 8.5"/></svg>`;
}

export function checkIcon(): Markup {
  return html`<svg class="icon-check" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m4.5 10.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function plusIcon(): Markup {
  return html`<svg class="icon-plus" viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 4v12"/><path d="M4 10h12"/></svg>`;
}
