/**
 * Scene geometry for the "From sea to material" story.
 *
 * Every particle (a short line segment: a leaf fragment, a fiber, a grain of
 * sand) has a target state in each of the seven scenes. The renderer
 * interpolates between neighbouring scenes as the visitor scrolls.
 *
 *  0 hero      — meadow, suspended particles
 *  1 plant     — meadow
 *  2 renewal   — leaves detach and drift
 *  3 shore     — leaves form a banquette on the beach, sand, Neptune balls
 *  4 prepare   — leaves lifted and dried, sand falls away through a sieve
 *  5 fiber     — aligned fibers in a long hank
 *  6 material  — loose-fill heap, board, pellets
 */

export const SCENE_COUNT = 7;

/** Colors indexed by particle color id. */
export const PALETTE = [
  '#8CB8A4', // 0 sea light
  '#5E9C88', // 1 sea mid
  '#2D6B5F', // 2 deep green
  '#8E8A5A', // 3 olive (ageing leaf)
  '#7A6B4C', // 4 brown (beach-cast)
  '#B3A684', // 5 tan (dried)
  '#D4C9A8', // 6 light tan
  '#5E5640', // 7 dark fiber
  '#E8E0CF', // 8 marine snow
  '#C9B99A', // 9 sand
  '#205B52', // 10 teal
  '#9C8E6C', // 11 mid fiber
  '#66AA30', // 12 logo leaf green
] as const;

/** Stroke widths (CSS px) indexed by width id. */
export const WIDTHS = [1.2, 2.2, 3.4, 4.6] as const;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  W: number;
  H: number;
  mobile: boolean;
  /** Area where scenes 2–6 are composed (the rest is covered by text). */
  view: Box;
}

export interface Blades {
  count: number;
  x: Float32Array;
  len: Float32Array;
  width: Float32Array;
  phase: Float32Array;
  speed: Float32Array;
  amp: Float32Array;
  lean: Float32Array;
  color: string[];
}

export interface Particles {
  n: number;
  /** Per scene, index `s * n + i`. */
  x: Float32Array;
  y: Float32Array;
  a: Float32Array;
  l: Float32Array;
  o: Float32Array;
  w: Uint8Array;
  c: Uint8Array;
  /** Per particle. */
  phase: Float32Array;
  delay: Float32Array;
  arc: Float32Array;
  leaf: Uint8Array;
}

export interface Overlays {
  /** Beach line from (x0, y0) to (x1, y1). */
  beach: { x0: number; y0: number; x1: number; y1: number };
  sieveY: number;
  sieveX0: number;
  sieveX1: number;
  groundY: number;
  groundX0: number;
  groundX1: number;
  /** Measuring ruler under the fiber hank (scene 5). */
  ruler: { x0: number; x1: number; y: number };
  /** Product label anchor points for scene 6. */
  tags: { x: number; y: number }[];
}

export interface SceneSet {
  layout: Layout;
  blades: Blades;
  particles: Particles;
  overlays: Overlays;
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeLayout(W: number, H: number): Layout {
  const mobile = W < 760 || W / H < 0.85;
  const view: Box = mobile
    ? { x: W * 0.06, y: H * 0.1, w: W * 0.88, h: H * 0.32 }
    : { x: W * 0.44, y: H * 0.17, w: W * (W >= 1080 ? 0.42 : 0.5), h: H * 0.68 };
  return { W, H, mobile, view };
}

/** Center line of a blade at fraction s (0 = base, 1 = tip) — shared with the renderer. */
export function bladePoint(b: Blades, i: number, s: number, H: number, sway: number): [number, number] {
  const len = b.len[i]!;
  const x = b.x[i]! + (b.lean[i]! * s * s + sway) * len;
  const y = H + 6 - len * s;
  return [x, y];
}

function buildBlades(layout: Layout, rand: () => number): Blades {
  const { W, H, mobile } = layout;
  const tufts = Math.round(Math.min(30, Math.max(9, W / 48)));
  const xs: number[] = [];
  const lens: number[] = [];
  const widths: number[] = [];
  const phases: number[] = [];
  const speeds: number[] = [];
  const amps: number[] = [];
  const leans: number[] = [];
  const colors: string[] = [];
  const back = [32, 91, 82];
  const front = [140, 184, 164];
  for (let t = 0; t < tufts; t++) {
    const bias = mobile ? rand() : Math.pow(rand(), 0.62);
    const cx = bias * W * 1.06 - W * 0.03;
    const n = 3 + Math.floor(rand() * 5);
    for (let k = 0; k < n; k++) {
      const depth = rand();
      const rightBoost = mobile ? 0.62 : 0.5 + (cx / W) * 0.62;
      xs.push(cx + (rand() - 0.5) * 36);
      lens.push(H * (0.22 + rand() * 0.42) * rightBoost * (0.75 + depth * 0.4));
      widths.push((mobile ? 4 : 5) + depth * (mobile ? 5 : 8));
      phases.push(rand() * Math.PI * 2);
      speeds.push(0.25 + rand() * 0.3);
      amps.push(0.05 + rand() * 0.08);
      leans.push(0.06 + rand() * 0.16);
      const mix = depth * 0.85;
      const c = back.map((v, j) => Math.round(v + ((front[j] ?? v) - v) * mix));
      colors.push(`rgba(${c[0]},${c[1]},${c[2]},${(0.16 + depth * 0.42).toFixed(3)})`);
    }
  }
  // Draw thin/far blades first.
  const order = widths.map((_, i) => i).sort((a, b) => (widths[a] ?? 0) - (widths[b] ?? 0));
  const take = (arr: number[]) => Float32Array.from(order.map((i) => arr[i] ?? 0));
  return {
    count: order.length,
    x: take(xs),
    len: take(lens),
    width: take(widths),
    phase: take(phases),
    speed: take(speeds),
    amp: take(amps),
    lean: take(leans),
    color: order.map((i) => colors[i] ?? 'rgba(140,184,164,0.3)'),
  };
}

export function buildScenes(W: number, H: number): SceneSet {
  const layout = computeLayout(W, H);
  const { view: V, mobile } = layout;
  const rand = mulberry(42);
  const blades = buildBlades(layout, rand);

  const n = Math.round(Math.min(1600, Math.max(700, (W * H) / 780)));
  const leafCount = Math.round(n * 0.62);
  const S = SCENE_COUNT;
  const p: Particles = {
    n,
    x: new Float32Array(S * n),
    y: new Float32Array(S * n),
    a: new Float32Array(S * n),
    l: new Float32Array(S * n),
    o: new Float32Array(S * n),
    w: new Uint8Array(S * n),
    c: new Uint8Array(S * n),
    phase: new Float32Array(n),
    delay: new Float32Array(n),
    arc: new Float32Array(n),
    leaf: new Uint8Array(n),
  };
  const set = (s: number, i: number, x: number, y: number, a: number, l: number, o: number, w: number, c: number) => {
    const k = s * n + i;
    p.x[k] = x;
    p.y[k] = y;
    p.a[k] = a;
    p.l[k] = l;
    p.o[k] = o;
    p.w[k] = w;
    p.c[k] = c;
  };
  const unit = Math.min(W, H) / 900; // scale lengths with the screen
  const L = (min: number, max: number) => (min + rand() * (max - min)) * Math.max(0.65, unit * 1.1);

  /* --- Geometry shared by several scenes --------------------------- */
  const beachY = (x: number) => {
    const t = (x - V.x) / V.w;
    return V.y + V.h * (0.8 - 0.3 * t);
  };
  const beach = { x0: -20, y0: beachY(-20), x1: layout.W + 20, y1: beachY(layout.W + 20) };
  const moundCx = V.x + V.w * (mobile ? 0.44 : 0.56);
  const moundHalf = V.w * (mobile ? 0.26 : 0.3);
  const moundH = V.h * (mobile ? 0.2 : 0.17);

  const bandY = V.y + V.h * 0.34;
  const bandH = V.h * 0.2;
  const sieveY = bandY + bandH * 0.62 + V.h * 0.05;
  const pileY = V.y + V.h * 0.96;

  const hankCx = V.x + V.w * 0.5;
  const hankCy = V.y + V.h * 0.46;
  const hankHalf = V.w * 0.46;
  const hankThick = V.h * 0.17;

  const groundY = V.y + V.h * (mobile ? 0.86 : 0.8);
  const formW = V.w * 0.29;
  const centers = [V.x + V.w * 0.17, V.x + V.w * 0.5, V.x + V.w * 0.83];

  // Neptune balls next to the banquette
  const balls = Array.from({ length: 4 }, (_, k) => {
    const x = moundCx + moundHalf + V.w * (0.03 + k * 0.045);
    const r = Math.max(5, 7.5 * unit) * (0.8 + rand() * 0.4);
    return { x, y: beachY(x) - r - 1, r };
  });

  // Isometric board helper for scene 6
  const cos30 = Math.cos(Math.PI / 6);
  const boardScale = formW / ((6 + 4) * cos30);
  // Bottom front corner (u=6, v=4, z=0) rests on the ground line.
  const boardTop = groundY - (6 + 4) * 0.5 * boardScale - 2;
  const iso = (u: number, v: number, z: number): [number, number] => [
    centers[1]! + (u - v - 1) * cos30 * boardScale,
    boardTop + (u + v) * 0.5 * boardScale - z * boardScale,
  ];
  const isoAngle = Math.atan2(0.5, cos30); // direction of the u-axis on screen

  // Pellets for scene 6
  const pelletCount = mobile ? 11 : 16;
  const pellets = Array.from({ length: pelletCount }, () => {
    const u = (rand() - 0.5) * 2;
    const x = centers[2]! + u * formW * 0.46;
    const h = formW * 0.42 * Math.sqrt(Math.max(0, 1 - u * u));
    return { x, y: groundY - 6 - rand() * h, rx: Math.max(6, formW * 0.075), ry: Math.max(4, formW * 0.05), rot: (rand() - 0.5) * 0.8 };
  });

  for (let i = 0; i < n; i++) {
    const isLeaf = i < leafCount;
    p.leaf[i] = isLeaf ? 1 : 0;
    p.phase[i] = rand() * Math.PI * 2;
    p.delay[i] = rand() * 0.35;
    p.arc[i] = (rand() - 0.5) * Math.min(W, H) * 0.22;

    if (isLeaf) {
      /* Scenes 0–1: hidden at a blade tip */
      const b = Math.floor(rand() * blades.count);
      const s = 0.78 + rand() * 0.2;
      const [tx, ty] = bladePoint(blades, b, s, H, 0);
      const tipAngle = -Math.PI / 2 + (blades.lean[b] ?? 0.1) * 1.4;
      const leafLen = L(12, 24);
      const green = rand() < 0.5 ? 1 : 2;
      set(0, i, tx, ty, tipAngle, leafLen, 0, 2, green);
      set(1, i, tx, ty, tipAngle, leafLen, 0, 2, green);

      /* Scene 2: a stream of shed leaves rising from the meadow towards the shore */
      if (rand() < 0.5) {
        const t = Math.pow(rand(), 0.85);
        const P0x = V.x - V.w * 0.25;
        const P0y = V.y + V.h * (mobile ? 1.25 : 1.0);
        const P1x = V.x + V.w * 0.3;
        const P1y = V.y + V.h * 0.78;
        const P2x = V.x + V.w * 1.02;
        const P2y = V.y + V.h * 0.12;
        const bx = (1 - t) * (1 - t) * P0x + 2 * (1 - t) * t * P1x + t * t * P2x;
        const by = (1 - t) * (1 - t) * P0y + 2 * (1 - t) * t * P1y + t * t * P2y;
        const gx = 2 * (1 - t) * (P1x - P0x) + 2 * t * (P2x - P1x);
        const gy = 2 * (1 - t) * (P1y - P0y) + 2 * t * (P2y - P1y);
        const gl = Math.hypot(gx, gy) || 1;
        const spread = V.h * (0.06 + 0.2 * t) * (rand() - 0.5) * 2;
        const dir = Math.atan2(gy, gx);
        set(2, i, bx - (gy / gl) * spread, by + (gx / gl) * spread, dir + (rand() - 0.5) * 1.6, L(14, 30), 0.5 + rand() * 0.45, rand() < 0.55 ? 2 : 1, [3, 3, 4, 1, 2][Math.floor(rand() * 5)]!);
      } else {
        set(2, i, tx, ty, tipAngle, leafLen, 0, 2, green);
      }

      /* Scene 3: banquette — layered leaves on the beach */
      const u = Math.max(-1, Math.min(1, (rand() + rand() + rand()) / 1.5 - 1));
      const bx = moundCx + u * moundHalf;
      const mh = moundH * Math.pow(Math.max(0, 1 - u * u), 0.8);
      const by = beachY(bx) - Math.pow(rand(), 0.7) * mh - 1;
      const slope = Math.atan2(-0.3 * V.h, V.w);
      set(3, i, bx, by, slope + (rand() - 0.5) * 0.55, L(12, 24), 0.7 + rand() * 0.3, 2, [4, 4, 3, 7, 5][Math.floor(rand() * 5)]!);

      /* Scene 4: lifted, separated and dried */
      const px = V.x + V.w * (0.06 + rand() * 0.88);
      const py = bandY + (rand() - 0.5) * bandH;
      set(4, i, px, py, (rand() - 0.5) * 0.7, L(12, 24), 0.65 + rand() * 0.35, rand() < 0.7 ? 1 : 2, [5, 5, 6, 11][Math.floor(rand() * 4)]!);

      /* Scene 5: aligned fibers in a hank */
      const hu = (rand() - 0.5) * 2;
      const taper = Math.pow(Math.max(0, 1 - hu * hu), 0.55);
      const hx = hankCx + hu * hankHalf;
      const hy = hankCy + (rand() - 0.5) * 2 * hankThick * taper;
      set(5, i, hx, hy, (rand() - 0.5) * 0.16 + hu * 0.05, L(20, 44), 0.55 + rand() * 0.45, rand() < 0.8 ? 0 : 1, [5, 6, 11, 7][Math.floor(rand() * 4)]!);

      /* Scene 6: three materials */
      const g = i % 3;
      if (g === 0) {
        const lu = (rand() - 0.5) * 2;
        const lh = formW * 0.62 * Math.pow(Math.max(0, 1 - lu * lu), 0.75);
        const lx = centers[0]! + lu * formW * 0.5;
        const ly = groundY - 2 - Math.pow(rand(), 0.8) * lh;
        set(6, i, lx, ly, rand() * Math.PI * 2, L(9, 20), 0.6 + rand() * 0.4, rand() < 0.6 ? 0 : 1, [5, 6, 11, 4, 7][Math.floor(rand() * 5)]!);
      } else if (g === 1) {
        const face = rand();
        if (face < 0.62) {
          const [x, y] = iso(rand() * 6, rand() * 4, 0.9);
          set(6, i, x, y, isoAngle + (rand() - 0.5) * 0.35, L(8, 16), 0.6 + rand() * 0.4, 0, [6, 5, 11][Math.floor(rand() * 3)]!);
        } else if (face < 0.85) {
          const [x, y] = iso(rand() * 6, 4, rand() * 0.9);
          set(6, i, x, y, isoAngle + (rand() - 0.5) * 0.15, L(8, 14), 0.7 + rand() * 0.3, 0, [11, 7, 4][Math.floor(rand() * 3)]!);
        } else {
          const [x, y] = iso(6, rand() * 4, rand() * 0.9);
          set(6, i, x, y, Math.PI - isoAngle + (rand() - 0.5) * 0.15, L(8, 14), 0.7 + rand() * 0.3, 0, [7, 4][Math.floor(rand() * 2)]!);
        }
      } else {
        const pel = pellets[Math.floor(rand() * pellets.length)]!;
        const th = rand() * Math.PI * 2;
        const ex = Math.cos(th) * pel.rx;
        const ey = Math.sin(th) * pel.ry;
        const x = pel.x + ex * Math.cos(pel.rot) - ey * Math.sin(pel.rot);
        const y = pel.y + ex * Math.sin(pel.rot) + ey * Math.cos(pel.rot);
        set(6, i, x, y, th + Math.PI / 2 + pel.rot, L(5, 9), 0.7 + rand() * 0.3, 1, [6, 5, 11, 10][Math.floor(rand() * 4)]!);
      }
    } else {
      /* Snow / sand particles */
      const sx = rand() * W;
      const sy = rand() * H;
      const so = 0.12 + rand() * 0.3;
      set(0, i, sx, sy, 0, 0.6, so, 1, 8);
      set(1, i, sx, sy, 0, 0.6, so, 1, 8);
      set(2, i, sx, sy, 0, 0.6, so * 0.8, 1, 8);

      /* Scene 3: sand on the beach, or part of a Neptune ball */
      const k = i - leafCount;
      if (k < balls.length * 14) {
        const ball = balls[k % balls.length]!;
        const th = rand() * Math.PI * 2;
        const rr = ball.r * Math.sqrt(rand());
        set(3, i, ball.x + Math.cos(th) * rr, ball.y + Math.sin(th) * rr, th + Math.PI / 2, L(4, 8), 0.9, 1, rand() < 0.5 ? 4 : 7);
      } else {
        const gx = beach.x0 + rand() * (beach.x1 - beach.x0);
        set(3, i, gx, beachY(gx) + 2 + rand() * V.h * 0.12, 0, 0.6, 0.35 + rand() * 0.4, 0, 9);
      }

      /* Scene 4: sand falling through the sieve into a pile */
      const fx = V.x + V.w * (0.12 + rand() * 0.76);
      const falling = rand() < 0.55;
      const fy = falling ? sieveY + 6 + rand() * (pileY - sieveY - 20) : pileY - Math.pow(rand(), 1.6) * V.h * 0.08;
      const pileX = falling ? fx : V.x + V.w * 0.5 + (rand() - 0.5) * V.w * 0.6 * (1 - (pileY - fy) / (V.h * 0.08 + 1));
      set(4, i, pileX, fy, 0, 0.6, 0.6 + rand() * 0.4, 1, 11);

      /* Scene 5: sand gone */
      set(5, i, pileX, pileY, 0, 0.6, 0, 0, 9);

      /* Scene 6: fine specks on the materials */
      const g = i % 3;
      let x: number;
      let y: number;
      if (g === 0) {
        const lu = (rand() - 0.5) * 2;
        x = centers[0]! + lu * formW * 0.45;
        y = groundY - 4 - rand() * formW * 0.5 * Math.pow(Math.max(0, 1 - lu * lu), 0.75);
      } else if (g === 1) {
        [x, y] = iso(rand() * 6, rand() * 4, 0.9);
      } else {
        const pel = pellets[Math.floor(rand() * pellets.length)]!;
        x = pel.x + (rand() - 0.5) * pel.rx;
        y = pel.y + (rand() - 0.5) * pel.ry;
      }
      set(6, i, x, y, 0, 0.6, 0.5, 0, 7);
    }
  }

  const overlays: Overlays = {
    beach,
    sieveY,
    sieveX0: V.x + V.w * 0.04,
    sieveX1: V.x + V.w * 0.96,
    groundY,
    groundX0: V.x - V.w * 0.02,
    groundX1: V.x + V.w * 1.02,
    ruler: { x0: hankCx - hankHalf, x1: hankCx + hankHalf, y: hankCy + hankThick + Math.max(18, V.h * 0.07) },
    tags: centers.map((x) => ({ x, y: groundY + 14 })),
  };

  return { layout, blades, particles: p, overlays };
}
