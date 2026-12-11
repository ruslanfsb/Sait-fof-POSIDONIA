/**
 * 2D renderer for the story stage: meadow ribbons, scene overlays and
 * particles. Particles are batched by color / width / opacity level so a frame
 * needs only a few dozen stroke calls.
 */
import { PALETTE, SCENE_COUNT, WIDTHS, type SceneSet } from './scenes.ts';

const ALPHA_LEVELS = 5;
const KEYS = PALETTE.length * WIDTHS.length * ALPHA_LEVELS;
const STAGGER = 0.35;
const SEGMENTS = 16;

/** Per-scene meadow settings. */
const BLADE_ALPHA = [1, 1, 0.85, 0, 0, 0, 0];
const BLADE_KEEP = [1, 1, 0.68, 0.68, 0.68, 0.68, 0.68];

export interface Pointer {
  x: number;
  y: number;
  /** 0..1, eased presence of the pointer over the stage. */
  strength: number;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class VoyageRenderer {
  private readonly ctx: CanvasRenderingContext2D;
  private set: SceneSet | null = null;
  private dpr = 1;
  private keys = new Uint16Array(0);
  private order = new Uint32Array(0);
  private readonly counts = new Uint32Array(KEYS + 1);
  private px = new Float32Array(0);
  private py = new Float32Array(0);
  private pa = new Float32Array(0);
  private pl = new Float32Array(0);
  private readonly left: [number, number][] = Array.from({ length: SEGMENTS + 1 }, () => [0, 0]);
  private readonly right: [number, number][] = Array.from({ length: SEGMENTS + 1 }, () => [0, 0]);

  constructor(private readonly canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
  }

  setScenes(set: SceneSet, dpr: number): void {
    this.set = set;
    this.dpr = dpr;
    const { W, H } = set.layout;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    const n = set.particles.n;
    this.keys = new Uint16Array(n);
    this.order = new Uint32Array(n);
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pa = new Float32Array(n);
    this.pl = new Float32Array(n);
  }

  /**
   * @param scene continuous scene position 0..SCENE_COUNT-1 (already eased by the caller)
   * @param time seconds, for ambient motion (constant when motion is reduced)
   */
  render(scene: number, time: number, pointer: Pointer): void {
    const set = this.set;
    if (!set) return;
    const ctx = this.ctx;
    const { W, H } = set.layout;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const s = Math.min(Math.max(scene, 0), SCENE_COUNT - 1);
    const k = Math.min(Math.floor(s), SCENE_COUNT - 2);
    const f = s - k;
    const weight = (target: number): number => Math.max(0, 1 - Math.abs(s - target));

    // Meadow
    const bladeAlpha = BLADE_ALPHA[k]! + (BLADE_ALPHA[k + 1]! - BLADE_ALPHA[k]!) * f;
    const bladeKeep = BLADE_KEEP[k]! + (BLADE_KEEP[k + 1]! - BLADE_KEEP[k]!) * f;
    const pointerOnMeadow = pointer.strength * clamp01(1.6 - s);
    if (bladeAlpha > 0.01) this.drawBlades(time, bladeAlpha, bladeKeep, pointer, pointerOnMeadow);

    this.drawOverlays(time, weight);
    this.drawParticles(k, f, time, pointer, pointerOnMeadow);
  }

  private drawBlades(time: number, alpha: number, keep: number, pointer: Pointer, push: number): void {
    const set = this.set!;
    const b = set.blades;
    const { H } = set.layout;
    const ctx = this.ctx;
    const left = this.left;
    const right = this.right;
    const sigma2 = 2 * 150 * 150;
    ctx.globalAlpha = alpha;
    for (let i = 0; i < b.count; i++) {
      const len = b.len[i]!;
      const lean = b.lean[i]!;
      const width = b.width[i]!;
      let px = b.x[i]!;
      let py = H + 6;
      for (let j = 0; j <= SEGMENTS; j++) {
        const sj = (j / SEGMENTS) * keep;
        const sway = Math.sin(time * b.speed[i]! + b.phase[i]! - sj * 1.8) * b.amp[i]! * Math.pow(sj, 1.4);
        let x = b.x[i]! + (lean * sj * sj + sway) * len;
        const y = H + 6 - len * sj;
        if (push > 0.001) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const f = Math.exp(-(dx * dx + dy * dy) / sigma2);
          x += Math.sign(dx || 1) * f * 46 * push * sj;
        }
        const ddx = j === 0 ? 0 : x - px;
        const ddy = j === 0 ? -1 : y - py;
        const m = Math.hypot(ddx, ddy) || 1;
        const nx = -ddy / m;
        const ny = ddx / m;
        const u = j / SEGMENTS;
        const taper = u < 0.86 ? 1 - u * 0.25 : 0.785 * Math.sqrt(Math.max(0, (1 - u) / 0.14));
        const w = (width / 2) * taper;
        left[j]![0] = x + nx * w;
        left[j]![1] = y + ny * w;
        right[j]![0] = x - nx * w;
        right[j]![1] = y - ny * w;
        px = x;
        py = y;
      }
      ctx.beginPath();
      ctx.moveTo(left[0]![0], left[0]![1]);
      for (let j = 1; j <= SEGMENTS; j++) ctx.lineTo(left[j]![0], left[j]![1]);
      for (let j = SEGMENTS; j >= 0; j--) ctx.lineTo(right[j]![0], right[j]![1]);
      ctx.closePath();
      ctx.fillStyle = b.color[i]!;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawOverlays(time: number, weight: (t: number) => number): void {
    const set = this.set!;
    const o = set.overlays;
    const { H } = set.layout;
    const ctx = this.ctx;

    // Beach (scene 3)
    const shore = weight(3);
    if (shore > 0.01) {
      const { x0, y0, x1, y1 } = o.beach;
      ctx.globalAlpha = shore;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1, H + 2);
      ctx.lineTo(x0, H + 2);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, Math.min(y0, y1), 0, H);
      grad.addColorStop(0, '#D8C9A4');
      grad.addColorStop(1, '#C9B68E');
      ctx.fillStyle = grad;
      ctx.fill();
      // Foam line where the water meets the sand
      ctx.beginPath();
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t - 3 + Math.sin(t * 22 + time * 1.4) * 1.6;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,250,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Sieve (scene 4)
    const sieve = weight(4);
    if (sieve > 0.01) {
      ctx.globalAlpha = sieve * 0.55;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.moveTo(o.sieveX0, o.sieveY);
      ctx.lineTo(o.sieveX1, o.sieveY);
      ctx.strokeStyle = '#5E5640';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // Ruler (scene 5)
    const ruler = weight(5);
    if (ruler > 0.01) {
      const { x0, x1, y } = o.ruler;
      ctx.globalAlpha = ruler * 0.45;
      ctx.strokeStyle = '#202724';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      const step = Math.max(10, (x1 - x0) / 40);
      for (let i = 0, x = x0; x <= x1 + 0.5; i++, x += step) {
        const h = i % 5 === 0 ? 9 : 4;
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - h);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Ground line (scene 6)
    const ground = weight(6);
    if (ground > 0.01) {
      ctx.globalAlpha = ground * 0.3;
      ctx.beginPath();
      ctx.moveTo(o.groundX0, o.groundY);
      ctx.lineTo(o.groundX1, o.groundY);
      ctx.strokeStyle = '#202724';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  private drawParticles(k: number, f: number, time: number, pointer: Pointer, push: number): void {
    const set = this.set!;
    const p = set.particles;
    const n = p.n;
    const A = k * n;
    const B = (k + 1) * n;
    const span = 1 - STAGGER;
    const keys = this.keys;
    const counts = this.counts;
    counts.fill(0);
    const wa = 1 - f;
    const wb = f;
    const pushR2 = 140 * 140;

    for (let i = 0; i < n; i++) {
      const ia = A + i;
      const ib = B + i;
      const t = ease(clamp01((f - p.delay[i]!) / span));
      const xa = p.x[ia]!;
      const ya = p.y[ia]!;
      const xb = p.x[ib]!;
      const yb = p.y[ib]!;
      let x = xa + (xb - xa) * t;
      let y = ya + (yb - ya) * t;
      if (t > 0 && t < 1) {
        const dx = xb - xa;
        const dy = yb - ya;
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          const off = Math.sin(Math.PI * t) * p.arc[i]!;
          x += (-dy / len) * off;
          y += (dx / len) * off;
        }
      }
      // Segments are symmetric: interpolate angles modulo π.
      const aa = p.a[ia]!;
      let da = p.a[ib]! - aa;
      da = ((((da + Math.PI / 2) % Math.PI) + Math.PI) % Math.PI) - Math.PI / 2;
      let a = aa + da * t;
      const l = p.l[ia]! + (p.l[ib]! - p.l[ia]!) * t;
      let o = p.o[ia]! + (p.o[ib]! - p.o[ia]!) * t;
      const w = t < 0.5 ? p.w[ia]! : p.w[ib]!;
      const c = t < 0.5 ? p.c[ia]! : p.c[ib]!;

      // Ambient motion, blended between the two neighbouring scenes
      const ph = p.phase[i]!;
      const leaf = p.leaf[i] === 1;
      for (let side = 0; side < 2; side++) {
        const sc = side === 0 ? k : k + 1;
        const wgt = side === 0 ? wa : wb;
        if (wgt < 0.001) continue;
        switch (sc) {
          case 0:
          case 1:
          case 2:
            if (leaf && sc === 2) {
              x += Math.sin(time * 0.27 + ph) * 16 * wgt;
              y += Math.cos(time * 0.19 + ph * 1.3) * 12 * wgt;
              a += Math.sin(time * 0.33 + ph) * 0.5 * wgt;
            } else if (!leaf) {
              x += Math.sin(time * 0.21 + ph) * 10 * wgt;
              y += Math.sin(time * 0.13 + ph * 1.7) * 16 * wgt;
            }
            break;
          case 3:
            y += Math.sin(time * 0.6 + ph) * 0.6 * wgt;
            break;
          case 4:
            if (leaf) {
              y += Math.sin(time * 1.1 + ph) * 2.2 * wgt;
              a += Math.sin(time * 0.9 + ph) * 0.08 * wgt;
            } else if (ph > Math.PI) {
              // Falling grains: short looping fall with fade at both ends.
              const cyc = (time * 0.55 + ph) % 1;
              y += (cyc - 0.5) * 28 * wgt;
              o *= 1 - wgt + wgt * Math.sin(Math.PI * cyc);
            }
            break;
          case 5:
            y += Math.sin(x * 0.012 + time * 0.9 + ph * 0.2) * 2.4 * wgt;
            a += Math.cos(x * 0.012 + time * 0.9) * 0.04 * wgt;
            break;
          default:
            y += Math.sin(time * 0.7 + ph) * 0.4 * wgt;
        }
      }

      if (push > 0.001) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < pushR2) {
          const d = Math.sqrt(d2) || 1;
          const force = Math.pow(1 - d / 140, 2) * 26 * push;
          x += (dx / d) * force;
          y += (dy / d) * force;
        }
      }

      this.px[i] = x;
      this.py[i] = y;
      this.pa[i] = a;
      this.pl[i] = l;
      if (o < 0.03) {
        keys[i] = KEYS;
      } else {
        const lvl = Math.min(ALPHA_LEVELS - 1, Math.floor(o * ALPHA_LEVELS));
        keys[i] = (c * WIDTHS.length + w) * ALPHA_LEVELS + lvl;
      }
      counts[keys[i]!]!++;
    }

    // Counting sort by draw key
    let sum = 0;
    for (let key = 0; key <= KEYS; key++) {
      const cnt = counts[key]!;
      counts[key] = sum;
      sum += cnt;
    }
    const order = this.order;
    for (let i = 0; i < n; i++) order[counts[keys[i]!]!++] = i;

    const ctx = this.ctx;
    ctx.lineCap = 'round';
    let idx = 0;
    while (idx < n) {
      const key = keys[order[idx]!]!;
      if (key === KEYS) break;
      const lvl = key % ALPHA_LEVELS;
      const cw = (key - lvl) / ALPHA_LEVELS;
      const w = cw % WIDTHS.length;
      const c = (cw - w) / WIDTHS.length;
      ctx.globalAlpha = (lvl + 1) / ALPHA_LEVELS;
      ctx.strokeStyle = PALETTE[c]!;
      ctx.lineWidth = WIDTHS[w]!;
      ctx.beginPath();
      while (idx < n && keys[order[idx]!] === key) {
        const i = order[idx]!;
        const hx = Math.cos(this.pa[i]!) * this.pl[i]! * 0.5;
        const hy = Math.sin(this.pa[i]!) * this.pl[i]! * 0.5;
        ctx.moveTo(this.px[i]! - hx, this.py[i]! - hy);
        ctx.lineTo(this.px[i]! + hx, this.py[i]! + hy);
        idx++;
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
