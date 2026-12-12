/**
 * Cinematic layer, loaded after the page is idle and only when the visitor
 * has not asked for reduced motion:
 *  - smooth scrolling (Lenis) for mouse and trackpad users,
 *  - headlines that rise line by line (GSAP SplitText),
 *  - scroll-scrubbed reveals for the photo band, specimens and portraits,
 *  - a marquee that follows scroll speed and direction,
 *  - a cursor follower and magnetic buttons on devices with a fine pointer.
 * Everything here is decoration: the page is complete without it.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const finePointer = (): boolean => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function initSmoothScroll(): void {
  if (!finePointer()) return;
  const lenis = new Lenis({ anchors: true, lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Hold the page still while the menu is open.
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  if (menu) {
    new MutationObserver(() => (menu.hidden ? lenis.start() : lenis.stop())).observe(menu, {
      attributes: true,
      attributeFilter: ['hidden'],
    });
  }
}

/** Headlines rise from a mask, one line after another, the first time they enter the viewport. */
function initHeadlines(): void {
  const targets = gsap.utils.toArray<HTMLElement>(
    '.section-head .display, .facility-title, .future-title, .footer-tagline, .specimen-name',
  );
  for (const el of targets) {
    // Leave alone what the visitor has already seen.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) continue;
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      // Lines keep whole words, so assistive technology can read the text as it is.
      aria: 'none',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 112,
          duration: 1.25,
          ease: 'expo.out',
          stagger: 0.085,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        }),
    });
  }
}

/** The meadow photograph opens from a framed window to full bleed while the section is pinned. */
function initBand(): void {
  const band = document.querySelector<HTMLElement>('[data-band]');
  if (!band) return;
  gsap.fromTo(
    band,
    { '--p': 0 },
    {
      '--p': 1,
      ease: 'none',
      scrollTrigger: { trigger: band, start: 'top 75%', end: 'bottom bottom', scrub: 0.6 },
    },
  );
}

/** Images open from a smaller rounded frame and settle in scale as they scroll in. */
function initImageReveals(): void {
  const frames = gsap.utils.toArray<HTMLElement>('.specimen-visual, .founder-portrait, .blueprint');
  for (const frame of frames) {
    const trigger = { trigger: frame, start: 'top 96%', end: 'top 40%', scrub: 0.7 };
    gsap.fromTo(
      frame,
      { clipPath: 'inset(9% 7% 9% 7% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: trigger },
    );
    const inner = frame.querySelector<HTMLElement>('.specimen-art, .founder-portrait > svg, .founder-photo, .blueprint-grid');
    if (inner) gsap.fromTo(inner, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: trigger });
  }
}

/** The hero copy drifts up and fades as the first chapter takes over. */
function initHeroExit(): void {
  const hero = document.querySelector<HTMLElement>('.voyage-hero');
  const inner = hero?.querySelector<HTMLElement>('.hero-inner');
  if (!hero || !inner) return;
  gsap.to(inner, {
    yPercent: -18,
    opacity: 0.15,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
}

/** Chapter cards glide in as each chapter arrives. */
function initChapters(): void {
  for (const card of gsap.utils.toArray<HTMLElement>('.chapter-card')) {
    if (card.getBoundingClientRect().top < window.innerHeight) continue;
    gsap.from(card, {
      y: 90,
      rotate: 1.2,
      opacity: 0,
      duration: 1.2,
      ease: 'expo.out',
      scrollTrigger: { trigger: card, start: 'top 92%', toggleActions: 'play none none reverse' },
    });
  }
}

/** The marquee speeds up with the scroll and runs backwards when scrolling up. */
function initMarquee(): void {
  const marquee = document.querySelector<HTMLElement>('[data-marquee]');
  const track = marquee?.querySelector<HTMLElement>('[data-marquee-track]');
  const skew = marquee?.querySelector<HTMLElement>('[data-marquee-skew]');
  const animation = track?.getAnimations()[0];
  if (!marquee || !skew || !animation) return;
  const state = { rate: 1 };
  let direction = 1;
  const skewTo = gsap.quickTo(skew, 'skewX', { duration: 0.6, ease: 'power3' });
  ScrollTrigger.create({
    trigger: marquee,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate(self) {
      const velocity = self.getVelocity();
      direction = self.direction;
      skewTo(gsap.utils.clamp(-9, 9, velocity / -320));
      gsap.to(state, {
        rate: direction * (1 + Math.min(4, Math.abs(velocity) / 450)),
        duration: 0.35,
        overwrite: true,
        onUpdate: () => animation.updatePlaybackRate(state.rate),
        onComplete: () => {
          skewTo(0);
          gsap.to(state, { rate: direction, duration: 1.2, onUpdate: () => animation.updatePlaybackRate(state.rate) });
        },
      });
    },
  });
}

/** A soft ring follows the mouse; it fills on links and shows a word on [data-cursor] areas. */
function initCursor(): void {
  if (!finePointer()) return;
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.className = 'cursor-label';
  cursor.append(label);
  document.body.append(cursor);

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.5, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.5, ease: 'power3' });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      cursor.classList.add('is-visible');
      xTo(e.clientX);
      yTo(e.clientY);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('pointerover', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    const labelled = target?.closest<HTMLElement>('[data-cursor]');
    const interactive = target?.closest('a, button, summary, select, [role="tab"], label');
    const typing = target?.closest('input, textarea');
    label.textContent = labelled?.dataset.cursor ?? '';
    cursor.classList.toggle('has-label', !!labelled);
    cursor.classList.toggle('is-link', !!interactive && !labelled);
    cursor.classList.toggle('is-hidden', !!typing);
  });
}

/** Buttons lean towards the pointer and spring back. */
function initMagnetic(): void {
  if (!finePointer()) return;
  document.documentElement.classList.add('has-magnetic');
  for (const btn of gsap.utils.toArray<HTMLElement>('.btn, .footer-wordmark')) {
    const strength = btn.classList.contains('btn') ? 0.3 : 0.06;
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    btn.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength * 1.3);
    });
    btn.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  }
}

export function initCinema(): void {
  document.documentElement.classList.add('has-cinema');
  initSmoothScroll();
  initHeadlines();
  initBand();
  initImageReveals();
  initHeroExit();
  initChapters();
  initMarquee();
  initCursor();
  initMagnetic();
  // Fonts or late images can move things: measure again once everything has settled.
  void document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
