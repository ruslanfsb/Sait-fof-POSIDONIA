/** Scroll reveal and the word-by-word statement highlight. Both respect prefers-reduced-motion. */

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
  );
  items.forEach((el) => observer.observe(el));
}

/** Lights up the words of a statement as it moves through the viewport. */
export function initWordReveal(): void {
  const statements = [...document.querySelectorAll<HTMLElement>('[data-words]')];
  if (!statements.length) return;
  if (reducedMotion()) {
    statements.forEach((s) => s.classList.add('is-lit'));
    return;
  }
  const entries = statements.map((el) => ({ el, words: [...el.querySelectorAll<HTMLElement>('.w')], lit: -1 }));
  document.documentElement.classList.add('has-word-reveal');
  let ticking = false;

  const update = (): void => {
    ticking = false;
    const vh = window.innerHeight;
    for (const entry of entries) {
      const rect = entry.el.getBoundingClientRect();
      // 0 when the block's top reaches 85% of the viewport, 1 when its bottom reaches 55%.
      const start = vh * 0.85;
      const end = vh * 0.55;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height)));
      const count = Math.round(progress * entry.words.length);
      if (count === entry.lit) continue;
      entry.words.forEach((w, i) => w.classList.toggle('is-lit', i < count));
      entry.lit = count;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', update);
  update();
}
