/**
 * Magnifying lens over the material illustrations: with a mouse, a circle
 * follows the pointer and shows the (illustrated) micro-structure at ×2.6.
 * On touch screens the lens is a static inset styled by CSS.
 */
const ZOOM = 2.6;

export function initLens(): void {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll<HTMLElement>('[data-lens]').forEach((visual) => {
    const lens = visual.querySelector<HTMLElement>('.lens');
    const view = visual.querySelector<HTMLElement>('[data-lens-view]');
    if (!lens || !view) return;
    let raf = 0;
    let x = 0;
    let y = 0;

    const update = (): void => {
      raf = 0;
      const rect = visual.getBoundingClientRect();
      const size = lens.offsetWidth;
      lens.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
      view.style.width = `${rect.width * ZOOM}px`;
      view.style.height = `${rect.height * ZOOM}px`;
      view.style.transform = `translate(${size / 2 - x * ZOOM}px, ${size / 2 - y * ZOOM}px)`;
    };

    visual.addEventListener('pointermove', (e) => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      const rect = visual.getBoundingClientRect();
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
      visual.classList.add('is-inspecting');
      if (!raf) raf = requestAnimationFrame(update);
    });
    visual.addEventListener('pointerleave', () => visual.classList.remove('is-inspecting'));
  });
}
