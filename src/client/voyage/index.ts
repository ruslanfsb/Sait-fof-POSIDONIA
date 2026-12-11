/**
 * "From sea to material": a pinned stage behind the hero and six story
 * chapters. Scroll position drives the scene; the meadow also reacts to the
 * mouse. Respects prefers-reduced-motion (discrete scenes, no ambient motion),
 * pauses when off-screen and starts only after the page is idle.
 */
import { createCaustics, type Caustics } from './caustics.ts';
import { VoyageRenderer, type Pointer } from './renderer.ts';
import { buildScenes, SCENE_COUNT, type SceneSet } from './scenes.ts';

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Holds each scene around its text block and eases between scenes. */
function holdEase(p: number): number {
  const k = Math.floor(p);
  const t = clamp01((p - k - 0.18) / 0.64);
  return Math.min(SCENE_COUNT - 1, k + t * t * (3 - 2 * t));
}

function whenIdle(fn: () => void): void {
  const run = () => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    if (ric) ric(fn, { timeout: 1500 });
    else window.setTimeout(fn, 300);
  };
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}

export function initVoyage(): void {
  const section = document.querySelector<HTMLElement>('[data-voyage]');
  const stage = section?.querySelector<HTMLElement>('[data-voyage-stage]');
  const canvas = section?.querySelector<HTMLCanvasElement>('[data-voyage-canvas]');
  const glCanvas = section?.querySelector<HTMLCanvasElement>('[data-voyage-gl]');
  if (!section || !stage || !canvas) return;

  const blocks = [...section.querySelectorAll<HTMLElement>('[data-block]')];
  const tags = [...section.querySelectorAll<HTMLElement>('[data-tag]')];
  const links = [...section.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let centers: number[] = [];
  const measure = (): void => {
    const sy = window.scrollY;
    centers = blocks.map((b) => {
      const r = b.getBoundingClientRect();
      return r.top + sy + r.height / 2;
    });
  };

  const rawProgress = (): number => {
    if (!centers.length) return 0;
    const vc = window.scrollY + window.innerHeight / 2;
    const first = centers[0]!;
    if (vc <= first) return 0;
    for (let i = 0; i < centers.length - 1; i++) {
      const a = centers[i]!;
      const b = centers[i + 1]!;
      if (vc < b) return i + (vc - a) / (b - a);
    }
    return centers.length - 1;
  };

  let activeChapter = -1;
  const applyState = (scene: number, progress: number): void => {
    const sea = clamp01(3 - scene);
    const shore = clamp01(1 - Math.abs(scene - 3));
    const lab = clamp01(scene - 3);
    stage.style.setProperty('--sea', sea.toFixed(3));
    stage.style.setProperty('--shore', shore.toFixed(3));
    stage.style.setProperty('--lab', lab.toFixed(3));
    stage.style.setProperty('--tags', clamp01(scene - 5).toFixed(3));
    stage.dataset.tone = sea > 0.5 ? 'dark' : 'light';
    const chapter = Math.round(progress);
    if (chapter !== activeChapter) {
      activeChapter = chapter;
      links.forEach((link) => {
        if (Number(link.dataset.chapterLink) === chapter) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      });
      stage.dataset.chapter = String(chapter);
    }
  };

  // Text-only state works even before the canvas starts.
  measure();
  applyState(holdEase(rawProgress()), rawProgress());
  const onScrollLight = (): void => {
    if (!started) applyState(holdEase(rawProgress()), rawProgress());
  };
  let started = false;
  window.addEventListener('scroll', onScrollLight, { passive: true });

  whenIdle(() => {
    let renderer: VoyageRenderer;
    try {
      renderer = new VoyageRenderer(canvas);
    } catch {
      return;
    }
    started = true;
    let caustics: Caustics | null = glCanvas ? createCaustics(glCanvas, window.innerWidth < 760 ? 0.4 : 0.5) : null;
    if (caustics) stage.classList.add('has-gl');

    let scenes: SceneSet | null = null;
    let width = 0;
    let height = 0;
    let current = rawProgress();
    let visible = true;
    let frame = 0;
    let last = performance.now();
    const startTime = last;
    const pointer: Pointer = { x: -9999, y: -9999, strength: 0 };
    let pointerTarget = 0;
    let pointerNX = 0.5;
    let pointerNY = 0.5;
    let slowFrames = 0;

    const placeTags = (): void => {
      if (!scenes) return;
      scenes.overlays.tags.forEach((t, i) => {
        const tag = tags[i];
        if (tag) tag.style.transform = `translate(${Math.round(t.x)}px, ${Math.round(t.y)}px) translateX(-50%)`;
      });
    };

    const resize = (): void => {
      const rect = stage.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (!w || !h) return;
      const significant = !scenes || w !== width || Math.abs(h - height) > height * 0.12;
      width = w;
      height = h;
      if (significant) {
        const dpr = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 2);
        scenes = buildScenes(w, h);
        renderer.setScenes(scenes, dpr);
        caustics?.resize(w, h);
        placeTags();
      }
      measure();
      requestFrame();
    };

    const draw = (now: number): void => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const target = rawProgress();
      const still = reduced.matches;
      current = still ? target : current + (target - current) * (1 - Math.exp(-dt * 7));
      pointer.strength += (pointerTarget - pointer.strength) * (1 - Math.exp(-dt * 5));
      const scene = still ? Math.round(current) : holdEase(current);
      const time = still ? 0 : (now - startTime) / 1000;
      applyState(scene, current);
      renderer.render(scene, time, pointer);
      if (caustics && scene < 3) caustics.render(time, pointerNX, pointerNY);

      // Give up the WebGL layer on devices that cannot keep up.
      if (!still && caustics && dt > 1 / 28) {
        slowFrames++;
        if (slowFrames > 45) {
          caustics = null;
          stage.classList.remove('has-gl');
        }
      } else if (slowFrames > 0) {
        slowFrames--;
      }
    };

    const loop = (now: number): void => {
      frame = 0;
      draw(now);
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(loop);
    };

    function requestFrame(): void {
      if (!frame) frame = requestAnimationFrame(loop);
    }

    new ResizeObserver(resize).observe(stage);
    new ResizeObserver(measure).observe(section);
    new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) {
        last = performance.now();
        requestFrame();
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }).observe(section);

    window.addEventListener('scroll', () => requestFrame(), { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        last = performance.now();
        requestFrame();
      }
    });
    reduced.addEventListener('change', () => requestFrame());

    section.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointerNX = pointer.x / Math.max(1, r.width);
      pointerNY = 1 - pointer.y / Math.max(1, r.height);
      pointerTarget = 1;
      requestFrame();
    });
    section.addEventListener('pointerleave', () => {
      pointerTarget = 0;
    });

    resize();
    stage.classList.add('is-ready');
  });
}
