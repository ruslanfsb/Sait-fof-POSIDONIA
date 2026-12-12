import '@fontsource-variable/manrope/wght.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/voyage.css';
import './styles/sections.css';

import { initAnalytics } from './client/analytics.ts';
import { initClock } from './client/clock.ts';
import { initContactForm } from './client/contact-form.ts';
import { whenIdle } from './client/idle.ts';
import { initLens } from './client/lens.ts';
import { initReveal, initWordReveal } from './client/motion.ts';
import { initActiveSection, initHeader, initMobileMenu } from './client/navigation.ts';
import { initTabs } from './client/tabs.ts';
import { initVoyage } from './client/voyage/index.ts';

initHeader();
initMobileMenu();
initActiveSection();
initReveal();
initWordReveal();
initTabs();
initLens();
initClock();
initContactForm();
initVoyage();
initAnalytics();

// The cinematic layer (smooth scroll, headline and image reveals, cursor) is optional decoration.
// It loads on the visitor's first interaction, so it never competes with the first screen.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const events = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'] as const;
  const load = (): void => {
    events.forEach((type) => window.removeEventListener(type, load));
    whenIdle(() => void import('./client/cinema.ts').then((m) => m.initCinema()), 800);
  };
  events.forEach((type) => window.addEventListener(type, load, { passive: true }));
}
