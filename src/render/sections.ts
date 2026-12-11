import {
  about,
  band,
  company,
  contact,
  faq,
  footer,
  hero,
  innovations,
  marquee,
  navigation,
  partnership,
  photos,
  processStages,
  roadmap,
  story,
  sustainability,
  team,
  type Chapter,
  type Founder,
  type Photo,
  type Product,
} from '../content/site.ts';
import { CONTACT_COPY, contactMode } from '../shared/contact-mode.ts';
import { arrowIcon, checkIcon, externalIcon, founderPortrait, plusIcon } from './art.ts';
import { brandLockup, brandMark, brandWordmark } from './brand.ts';
import { escapeHtml, html, pad2, raw, type Markup } from './html.ts';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Escapes text and turns *words* into <em>words</em>. */
function emph(text: string): Markup {
  return raw(escapeHtml(text).replace(/\*([^*]+)\*/g, '<em>$1</em>'));
}

/** Splits a statement into word spans for the scroll-linked reveal (punctuation stays attached). */
function words(text: string): Markup {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const out: string[] = [];
  for (const part of parts) {
    const italic = part.startsWith('*') && part.endsWith('*');
    const clean = italic ? part.slice(1, -1) : part;
    const glued = !italic && out.length > 0 && !/^\s/.test(clean);
    clean
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word, i) => {
        const w = italic ? `<em>${escapeHtml(word)}</em>` : escapeHtml(word);
        if (i === 0 && glued) out[out.length - 1] = out[out.length - 1]!.replace(/<\/span>$/, `${w}</span>`);
        else out.push(`<span class="w">${w}</span>`);
      });
  }
  return raw(out.join(' '));
}

function eyebrow(label: string, id?: string, tag: 'p' | 'h2' = 'p'): Markup {
  return tag === 'h2'
    ? html`<h2 class="eyebrow" ${id ? html`id="${id}"` : ''}><span class="eyebrow-line" aria-hidden="true"></span>${label}</h2>`
    : html`<p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>${label}</p>`;
}

function sectionHead(opts: { label: string; title: string; id: string; intro?: string; aside?: Markup; wide?: boolean }): Markup {
  return html`<header class="section-head${opts.wide ? ' section-head--wide' : ''}" data-reveal>
    ${eyebrow(opts.label)}
    <h2 class="display" id="${opts.id}">${emph(opts.title)}</h2>
    ${opts.intro ? html`<p class="section-intro">${opts.intro}</p>` : ''}
    ${opts.aside ?? ''}
  </header>`;
}

function button(label: string, href: string, variant: string, extra: Markup | string = ''): Markup {
  return html`<a class="btn ${variant}" href="${href}" ${extra}><span>${label}</span>${arrowIcon()}</a>`;
}

const activeSocials = (): { label: string; url: string }[] => company.socials.filter((s) => s.url.trim());

/** Responsive photo: AVIF and WebP sources with a JPEG fallback. */
function picture(photo: Photo, opts: { className: string; sizes: string; decorative?: boolean; eager?: boolean }): Markup {
  const srcset = (ext: string): string => photo.widths.map((w) => `photos/${photo.name}-${w}.${ext} ${w}w`).join(', ');
  const largest = photo.widths[photo.widths.length - 1]!;
  const loading = opts.eager ? html`fetchpriority="high"` : html`loading="lazy"`;
  return html`<picture class="${opts.className}">
    <source type="image/avif" srcset="${srcset('avif')}" sizes="${opts.sizes}">
    <source type="image/webp" srcset="${srcset('webp')}" sizes="${opts.sizes}">
    <img src="photos/${photo.name}-${largest}.jpg" alt="${opts.decorative ? '' : photo.alt}" width="${photo.width}" height="${photo.height}" ${loading} decoding="async">
  </picture>`;
}

const photoCredit = (photo: Photo): string => `Photo: ${photo.author}, ${photo.license}`;

/* ------------------------------------------------------------------ */
/* Header & mobile menu                                                */
/* ------------------------------------------------------------------ */

export function siteHeader(base: string): Markup {
  return html`<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" data-header>
    <div class="header-bar">
      ${brandLockup(base ? base : '#top')}
      <nav class="site-nav" aria-label="Primary">
        <ul>
          ${navigation.map((item) => html`<li><a href="${base}#${item.id}" data-nav-link="${item.id}">${item.label}</a></li>`)}
        </ul>
      </nav>
      <a class="btn btn--small header-cta" href="${base}#partner"><span>Partner with us</span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
        <span class="sr-only" data-menu-label>Open menu</span>
        <span class="menu-icon" aria-hidden="true"><span></span><span></span></span>
      </button>
      <span class="header-progress" aria-hidden="true" data-scroll-progress></span>
    </div>
  </header>
  <div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
    <nav class="mobile-menu-inner container" aria-label="Mobile">
      <ol class="mobile-nav">
        ${navigation.map(
          (item, i) => html`<li style="--i:${i}"><a href="${base}#${item.id}" data-menu-link><span class="mono">${pad2(i + 1)}</span>${item.label}</a></li>`,
        )}
        <li style="--i:${navigation.length}"><a href="${base}#contact" data-menu-link><span class="mono">${pad2(navigation.length + 1)}</span>Contact</a></li>
      </ol>
      <div class="mobile-menu-foot">
        ${button('Partner with us', `${base}#partner`, 'btn--light', html`data-menu-link`)}
        <p class="mono">POSIDONIA · ${company.location} · <span data-cyprus-time>Local time</span></p>
      </div>
    </nav>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* Hero + story ("voyage")                                             */
/* ------------------------------------------------------------------ */

function heroBlock(): Markup {
  const [line1 = '', line2 = ''] = hero.title;
  const accent = hero.accent;
  const first = line1.includes(accent)
    ? html`${line1.slice(0, line1.indexOf(accent))}<em>${accent}</em>${line1.slice(line1.indexOf(accent) + accent.length)}`
    : html`${line1}`;
  return html`<div class="voyage-block voyage-hero" data-block="0">
    <div class="container hero-inner">
      <p class="hero-eyebrow">${brandMark('hero-eyebrow-mark')}<span>${hero.eyebrow}</span></p>
      <h1 class="hero-title" id="hero-title">
        <span class="line" style="--i:0"><span>${first}</span></span>
        <span class="line" style="--i:1"><span>${line2}</span></span>
      </h1>
      <p class="hero-lead">${hero.lead}</p>
      <div class="hero-actions">
        ${button(hero.primaryCta.label, hero.primaryCta.href, 'btn--light')}
        ${button(hero.secondaryCta.label, hero.secondaryCta.href, 'btn--outline-light')}
      </div>
    </div>
    <div class="container hero-meta">
      <p class="stage-pill"><span class="stage-dot" aria-hidden="true"></span>${hero.stage}</p>
      <p class="hero-coords mono">${hero.coordinates}</p>
      <a class="scroll-cue" href="#story"><span class="scroll-cue-line" aria-hidden="true"></span><span>${hero.scrollHint}</span></a>
    </div>
  </div>`;
}

function processStrip(): Markup {
  return html`<ol class="process-strip" aria-label="Proposed process">
    ${processStages.map(
      (s, i) => html`<li class="${s.shown ? 'is-shown' : 'is-next'}"><span class="mono">${pad2(i + 1)}</span>${s.title}</li>`,
    )}
  </ol>
  <p class="chapter-note">${story.processNote}</p>`;
}

function chapterBlock(ch: Chapter, i: number): Markup {
  const n = i + 1;
  return html`<article class="voyage-block chapter chapter--${ch.theme}" id="${ch.id}" data-block="${n}" aria-labelledby="ch-${n}-title">
    <div class="container">
      <div class="chapter-card">
        <p class="chapter-kicker"><span class="chapter-numeral">${ch.numeral}</span><span>${ch.kicker}</span></p>
        <h2 class="chapter-title" id="ch-${n}-title">${ch.title}</h2>
        ${ch.text.map((t) => html`<p>${t}</p>`)}
        ${ch.fact
          ? html`<p class="chapter-fact">${ch.fact.text} <a href="${ch.fact.source.url}" target="_blank" rel="noopener noreferrer">Source: ${ch.fact.source.label}${externalIcon()}<span class="sr-only"> (opens in a new tab)</span></a></p>`
          : ''}
        ${ch.commitment ? html`<p class="chapter-commitment">${checkIcon()}<span>${ch.commitment}</span></p>` : ''}
        ${ch.showProcess ? processStrip() : ''}
        ${ch.cta ? html`<p class="chapter-cta"><a class="link-arrow" href="${ch.cta.href}">${ch.cta.label}${arrowIcon()}</a></p>` : ''}
      </div>
    </div>
  </article>`;
}

export function voyageSection(): Markup {
  const chapters = story.chapters;
  return html`<section class="voyage" aria-labelledby="hero-title" data-voyage>
    <div class="voyage-stage" data-voyage-stage>
      <div class="voyage-bg voyage-bg--sea" aria-hidden="true"></div>
      <div class="voyage-bg voyage-bg--shore" aria-hidden="true"></div>
      <div class="voyage-bg voyage-bg--lab" aria-hidden="true"></div>
      <div class="voyage-photo voyage-photo--sea" aria-hidden="true" data-voyage-photo>
        ${picture(photos.meadow, { className: 'voyage-photo-pic', sizes: '100vw', decorative: true, eager: true })}
      </div>
      <div class="voyage-photo voyage-photo--shore" aria-hidden="true">
        ${picture(photos.neptuneBall, { className: 'voyage-photo-pic', sizes: '100vw', decorative: true })}
      </div>
      <canvas class="voyage-gl" aria-hidden="true" data-voyage-gl></canvas>
      <canvas class="voyage-canvas" aria-hidden="true" data-voyage-canvas></canvas>
      <div class="voyage-shade" aria-hidden="true"></div>
      <p class="voyage-credit voyage-credit--sea mono" aria-hidden="true">${photos.meadow.caption} · ${photoCredit(photos.meadow)}</p>
      <p class="voyage-credit voyage-credit--shore mono" aria-hidden="true">${photos.neptuneBall.caption} · ${photoCredit(photos.neptuneBall)}</p>
      <ul class="voyage-tags" aria-hidden="true" data-voyage-tags>
        ${innovations.products.map((p, i) => html`<li data-tag="${i}"><span class="mono">${pad2(i + 1)}</span>${p.name}</li>`)}
      </ul>
      <nav class="voyage-progress" aria-label="${story.label}">
        <ol>
          ${chapters.map(
            (ch, i) => html`<li><a href="#${ch.id}" data-chapter-link="${i + 1}"><span class="mono">${ch.numeral}</span><span class="voyage-progress-label">${ch.kicker.replace(/^Stage \d+ · /, '')}</span></a></li>`,
          )}
        </ol>
      </nav>
    </div>
    <div class="voyage-track" id="top">
      ${heroBlock()}
      ${chapters.map(chapterBlock)}
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export function aboutSection(): Markup {
  return html`<section class="section section--paper about" id="about" aria-labelledby="about-title">
    <div class="container">
      ${eyebrow(about.label, 'about-title', 'h2')}
      <p class="statement" data-words>${words(about.statement)}</p>
      <div class="about-grid">
        <figure class="philosophy" data-reveal>
          <blockquote><p>${about.philosophy}</p></blockquote>
          <figcaption class="mono">Our philosophy</figcaption>
        </figure>
        <div class="pillars">
          ${about.pillars.map(
            (p, i) => html`<article class="pillar" data-reveal style="--d:${i}">
              <h3 class="pillar-title"><span class="mono">${pad2(i + 1)}</span>${p.title}</h3>
              <p>${p.text}</p>
            </article>`,
          )}
        </div>
      </div>
      <dl class="facts" data-reveal>
        ${about.facts.map((f) => html`<div class="fact"><dt class="mono">${f.label}</dt><dd>${f.value}</dd></div>`)}
      </dl>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Photo band: the meadow opens up to full bleed                       */
/* ------------------------------------------------------------------ */

export function bandSection(): Markup {
  const photo = photos.meadowFish;
  return html`<section class="band" aria-labelledby="band-title" data-band>
    <div class="band-pin" data-band-pin>
      <div class="band-frame" data-band-frame>
        ${picture(photo, { className: 'band-pic', sizes: '100vw' })}
        <div class="band-copy container">
          <p class="band-label mono">${band.label}</p>
          <h2 class="band-title" id="band-title">${emph(band.title)}</h2>
          <p class="band-text">${band.text}</p>
        </div>
        <p class="band-credit mono">${photo.caption} · ${photoCredit(photo)}</p>
      </div>
    </div>
  </section>`;
}

export function marqueeBand(): Markup {
  const run = html`<span class="marquee-run">${marquee.map((word) => html`<span class="marquee-word">${word}</span><span class="marquee-star">✦</span>`)}</span>`;
  return html`<div class="marquee" aria-hidden="true" data-marquee>
    <div class="marquee-skew" data-marquee-skew><div class="marquee-track" data-marquee-track>${run}${run}</div></div>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* Innovations ("specimen cabinet")                                     */
/* ------------------------------------------------------------------ */

function specimen(p: Product, i: number): Markup {
  return html`<article class="specimen${i % 2 ? ' specimen--flip' : ''}" data-reveal aria-labelledby="specimen-${i + 1}">
    <div class="specimen-visual" data-lens data-cursor="Inspect">
      <img class="specimen-art" src="art/${p.art}.svg" alt="Illustration of ${p.name.toLowerCase()} (conceptual)" width="600" height="440" loading="lazy" decoding="async">
      <div class="lens" aria-hidden="true"><div class="lens-view" data-lens-view><img src="art/${p.art}-micro.svg" alt="" width="600" height="440" loading="lazy" decoding="async"></div></div>
      <p class="specimen-hint mono" aria-hidden="true"><span class="hint-pointer">Move to inspect the structure</span><span class="hint-touch">Micro-structure, illustrated</span></p>
    </div>
    <div class="specimen-card">
      <div class="specimen-top">
        <p class="specimen-code mono">Specimen ${pad2(i + 1)}</p>
        <p class="status"><span class="status-dot" aria-hidden="true"></span>${p.statusLabel}</p>
      </div>
      <h3 class="specimen-name" id="specimen-${i + 1}">${p.name}</h3>
      <p class="specimen-summary">${p.summary}</p>
      <dl class="specimen-data">
        <div><dt class="mono">Base material</dt><dd>${p.base}</dd></div>
        <div><dt class="mono">Applications</dt><dd>${p.applications}</dd></div>
        <div><dt class="mono">${p.focusLabel}</dt><dd><ul class="chips">${p.focus.map((f) => html`<li>${f}</li>`)}</ul></dd></div>
        <div><dt class="mono">Micro-structure</dt><dd>${p.micro} <span class="muted">(illustration)</span></dd></div>
      </dl>
      ${p.note ? html`<p class="specimen-note">${p.note}</p>` : ''}
    </div>
  </article>`;
}

export function innovationsSection(): Markup {
  const f = innovations.future;
  return html`<section class="section section--sand" id="innovations" aria-labelledby="innovations-title">
    <div class="container">
      ${sectionHead({ label: innovations.label, title: innovations.title, id: 'innovations-title', intro: innovations.intro })}
      <div class="specimens">${innovations.products.map(specimen)}</div>
      <aside class="future" data-reveal aria-labelledby="future-title">
        <div class="future-head">
          <p class="status status--research"><span class="status-dot" aria-hidden="true"></span>${f.label}</p>
          <h3 class="future-title" id="future-title">${f.title}</h3>
        </div>
        <ul class="chips chips--dashed">${f.items.map((item) => html`<li>${item}</li>`)}</ul>
        <p class="future-note">${f.note}</p>
      </aside>
      <p class="fine-print" data-reveal>${innovations.disclaimer}</p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Sustainability                                                      */
/* ------------------------------------------------------------------ */

export function sustainabilitySection(): Markup {
  return html`<section class="section section--dark grain" id="sustainability" aria-labelledby="sustainability-title">
    <div class="container">
      ${sectionHead({ label: sustainability.label, title: sustainability.title, id: 'sustainability-title', intro: sustainability.intro })}
      <div class="charter">
        <div class="commitments" data-reveal>
          <h3 class="commitments-title mono">${sustainability.commitmentsTitle}</h3>
          <ol>
            ${sustainability.commitments.map((c, i) => html`<li><span class="commitment-num mono">${pad2(i + 1)}</span><span class="commitment-text">${c}</span></li>`)}
          </ol>
        </div>
        <div class="principles">
          ${sustainability.principles.map(
            (p, i) => html`<article class="principle" data-reveal style="--d:${i % 2}">
              <h3 class="principle-title"><span class="mono">${pad2(i + 1)}</span>${p.title}</h3>
              <p>${p.text}</p>
            </article>`,
          )}
        </div>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

function founderCard(f: Founder, i: number): Markup {
  const portrait = f.photo
    ? html`<img class="founder-photo" src="${f.photo}" alt="${f.name ? `Portrait of ${f.name}` : f.role}" width="480" height="480" loading="lazy" decoding="async">`
    : founderPortrait(i, f.monogram);
  return html`<article class="founder" data-reveal style="--d:${i % 2}">
    <div class="founder-portrait">${portrait}</div>
    <div class="founder-body">
      <p class="mono founder-kicker">Co-founder · ${pad2(i + 1)}</p>
      ${f.name ? html`<p class="founder-name">${f.name}</p>` : ''}
      <h3 class="founder-role">${f.role}</h3>
      <p class="founder-summary">${f.summary}</p>
      <ul class="founder-list">${f.responsibilities.map((r) => html`<li>${r}</li>`)}</ul>
    </div>
  </article>`;
}

export function teamSection(): Markup {
  return html`<section class="section section--paper" id="team" aria-labelledby="team-title">
    <div class="container">
      ${sectionHead({ label: team.label, title: team.title, id: 'team-title', intro: team.intro })}
      <div class="founders">${team.founders.map(founderCard)}</div>
      <p class="fine-print" data-reveal>Portraits are generated artwork until founder photos are published.</p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Roadmap & future facility                                           */
/* ------------------------------------------------------------------ */

export function roadmapSection(): Markup {
  const f = roadmap.facility;
  return html`<section class="section section--teal grain" id="roadmap" aria-labelledby="roadmap-title">
    <div class="container">
      ${sectionHead({ label: roadmap.label, title: roadmap.title, id: 'roadmap-title', intro: roadmap.intro })}

      <div class="roadmap-wrap" data-reveal>
        <svg class="roadmap-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path class="roadmap-wave-done" d="M0 30 C100 6 200 54 300 30" />
          <path class="roadmap-wave-next" d="M300 30 C400 6 500 54 600 30 C700 6 800 54 900 30 C1000 6 1100 54 1200 30" />
        </svg>
        <ol class="roadmap">
          ${roadmap.stages.map(
            (s, i) => html`<li class="roadmap-stage${s.current ? ' is-current' : ''}" style="--d:${i}" ${s.current ? html`aria-current="step"` : ''}>
              <div class="roadmap-marker" aria-hidden="true"><span></span></div>
              ${s.current ? html`<p class="roadmap-here">${roadmap.currentLabel}</p>` : ''}
              <p class="mono roadmap-num">Stage ${pad2(i + 1)}</p>
              <h3 class="roadmap-title">${s.title}</h3>
              <p>${s.text}</p>
            </li>`,
          )}
        </ol>
      </div>

      <div class="focus-grid">
        <div class="focus" data-reveal>
          <h3 class="focus-title">${roadmap.focusTitle}</h3>
          <ul class="focus-list">${roadmap.focus.map((item) => html`<li>${item}</li>`)}</ul>
        </div>
        <div class="competition" data-reveal>
          <p class="competition-year">2027</p>
          <p>${roadmap.competition}</p>
        </div>
      </div>

      <section class="facility" aria-labelledby="facility-title">
        <div class="facility-copy" data-reveal>
          ${eyebrow(f.label)}
          <h3 class="facility-title" id="facility-title">${f.title}</h3>
          ${f.text.map((t) => html`<p>${t}</p>`)}
        </div>
        <figure class="blueprint" data-reveal>
          <ol class="blueprint-grid">
            ${f.zones.map((z, i) => html`<li class="zone zone-${i + 1}"><span class="mono">${pad2(i + 1)}</span>${z}</li>`)}
          </ol>
          <figcaption class="mono">${f.caption}</figcaption>
        </figure>
      </section>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Partnerships (audience switcher)                                    */
/* ------------------------------------------------------------------ */

export function partnershipSection(): Markup {
  const p = partnership;
  return html`<section class="section section--sand" id="partner" aria-labelledby="partner-title">
    <div class="container">
      <header class="section-head section-head--wide" data-reveal>
        ${eyebrow(p.label)}
        <h2 class="display display--xl" id="partner-title">${p.title}</h2>
        <p class="section-intro">${p.intro}</p>
      </header>
      <div class="audiences" data-tabs data-reveal>
        <div class="audience-tabs" role="tablist" aria-label="Who are you?" hidden data-tablist>
          ${p.audiences.map(
            (a, i) => html`<button class="audience-tab" type="button" role="tab" id="tab-${a.id}" aria-controls="panel-${a.id}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">${a.label}</button>`,
          )}
        </div>
        ${p.audiences.map(
          (a) => html`<div class="audience-panel" role="tabpanel" id="panel-${a.id}" aria-labelledby="tab-${a.id}" tabindex="0">
            <h3 class="audience-heading">${a.label}</h3>
            <div class="audience-cols">
              <div><p class="mono">${p.seekLabel}</p><p class="audience-text">${a.seek}</p></div>
              <div><p class="mono">${p.offerLabel}</p><p class="audience-text">${a.offer}</p></div>
            </div>
            ${button(p.cta, '#contact', 'btn--dark', html`data-topic="${a.topic}"`)}
          </div>`,
        )}
      </div>
      <p class="fine-print" data-reveal>${p.disclaimer}</p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export function faqSection(): Markup {
  return html`<section class="section section--paper" id="faq" aria-labelledby="faq-title">
    <div class="container faq-grid">
      ${sectionHead({ label: faq.label, title: faq.title, id: 'faq-title' })}
      <div class="faq-list" data-reveal>
        ${faq.items.map(
          (item) => html`<details class="faq-item">
            <summary><span>${item.q}</span>${plusIcon()}</summary>
            <div class="faq-answer"><p>${item.a}</p></div>
          </details>`,
        )}
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

function field(opts: {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  type?: string;
  autocomplete?: string;
  textarea?: boolean;
  maxlength?: number;
}): Markup {
  const describedBy = `${opts.id}-error`;
  const req = opts.required ? html` required aria-required="true"` : '';
  const max = opts.maxlength ? html` maxlength="${opts.maxlength}"` : '';
  const control = opts.textarea
    ? html`<textarea id="${opts.id}" name="${opts.name}" rows="5"${req}${max} aria-describedby="${describedBy}"></textarea>`
    : html`<input id="${opts.id}" name="${opts.name}" type="${opts.type ?? 'text'}" ${opts.autocomplete ? html`autocomplete="${opts.autocomplete}"` : ''}${req}${max} aria-describedby="${describedBy}">`;
  return html`<div class="field${opts.textarea ? ' field--wide' : ''}">
    <label for="${opts.id}">${opts.label}${opts.required ? html`<span class="req" aria-hidden="true"> *</span>` : html`<span class="optional"> (optional)</span>`}</label>
    ${control}
    <p class="field-error" id="${describedBy}" hidden></p>
  </div>`;
}

export function contactSection(): Markup {
  const mode = contactMode({
    supabaseUrl: company.supabase.url,
    supabaseKey: company.supabase.publishableKey,
    endpoint: company.formEndpoint,
    email: company.email,
  });
  const copy = CONTACT_COPY[mode];
  const socials = activeSocials();
  return html`<section class="section section--dark grain" id="contact" aria-labelledby="contact-title">
    <div class="container contact-grid">
      <div class="contact-info">
        ${sectionHead({ label: contact.label, title: contact.title, id: 'contact-title', intro: contact.intro, wide: true })}
        <dl class="contact-details" data-reveal>
          <div><dt class="mono">Company</dt><dd>${company.name}</dd></div>
          <div><dt class="mono">Location</dt><dd>${company.location}</dd></div>
          <div><dt class="mono">Local time</dt><dd><span data-cyprus-time>Eastern European Time</span></dd></div>
          <div><dt class="mono">Email</dt><dd>${company.email
            ? html`<a href="mailto:${company.email}">${company.email}</a>`
            : html`<span class="pending">${contact.emailPending}</span>`}</dd></div>
          ${socials.length
            ? html`<div><dt class="mono">Social</dt><dd class="socials">${socials.map(
                (s) => html`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}<span class="sr-only"> (opens in a new tab)</span></a>`,
              )}</dd></div>`
            : ''}
        </dl>
      </div>

      <form class="contact-form" data-contact-form data-reveal novalidate>
        <div class="form-grid">
          ${field({ id: 'cf-name', name: 'name', label: 'Name', required: true, autocomplete: 'name', maxlength: 120 })}
          ${field({ id: 'cf-email', name: 'email', label: 'Email', required: true, type: 'email', autocomplete: 'email', maxlength: 254 })}
          ${field({ id: 'cf-org', name: 'organization', label: 'Organization', autocomplete: 'organization', maxlength: 160 })}
          <div class="field">
            <label for="cf-topic">I’m interested in</label>
            <div class="select-wrap">
              <select id="cf-topic" name="topic">
                ${contact.topics.map((t) => html`<option value="${t.value}">${t.label}</option>`)}
              </select>
            </div>
          </div>
          ${field({ id: 'cf-message', name: 'message', label: 'Message', required: true, textarea: true, maxlength: 5000 })}
          <div class="field field--wide field--check">
            <input id="cf-consent" name="consent" type="checkbox" required aria-required="true" aria-describedby="cf-consent-error">
            <label for="cf-consent">I agree that POSIDONIA may use these details to respond to my enquiry, as described in the <a href="privacy.html">Privacy Policy</a>.<span class="req" aria-hidden="true"> *</span></label>
            <p class="field-error" id="cf-consent-error" hidden></p>
          </div>
          <div class="hp" aria-hidden="true">
            <label for="cf-website">Leave this field empty</label>
            <input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off">
          </div>
        </div>
        <div class="form-foot">
          <button class="btn btn--light" type="submit" data-submit ${mode === 'disabled' ? html`disabled` : ''}><span data-submit-label>${copy.button}</span>${arrowIcon()}</button>
          <p class="form-note" data-form-note>${copy.note}</p>
        </div>
        <div class="form-status" data-form-status role="status" aria-live="polite" tabindex="-1"></div>
      </form>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export function siteFooter(base: string): Markup {
  const socials = activeSocials();
  return html`<footer class="site-footer grain">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <p class="footer-tagline">From the Mediterranean.<br><em>For a Sustainable Future.</em></p>
          <p class="footer-desc">${footer.description}</p>
        </div>
        <nav class="footer-nav" aria-label="Footer">
          <p class="mono">Explore</p>
          <ul>
            ${navigation.map((item) => html`<li><a href="${base}#${item.id}">${item.label}</a></li>`)}
            <li><a href="${base}#partner">Partner with us</a></li>
          </ul>
        </nav>
        <div class="footer-contact">
          <p class="mono">Contact</p>
          <ul>
            <li>${company.name}, ${company.location}</li>
            <li>${company.email ? html`<a href="mailto:${company.email}">${company.email}</a>` : html`<a href="${base}#contact">Contact form</a>`}</li>
            ${socials.map((s) => html`<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a></li>`)}
            <li><a href="${base}#top">Back to top ↑</a></li>
          </ul>
        </div>
      </div>
      <a class="footer-wordmark" href="${base ? base : '#top'}" aria-label="POSIDONIA — back to top">${brandWordmark('footer-wordmark-svg')}</a>
      <p class="footer-stage">${footer.stageNote}</p>
      <p class="footer-credits">Photography via Wikimedia Commons, cropped, resized and colour-graded:
        ${Object.values(photos).map(
          (p, i, all) => html`<a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer">${p.caption}<span class="sr-only"> (opens in a new tab)</span></a> by ${p.author}, <a href="${p.licenseUrl}" target="_blank" rel="noopener noreferrer">${p.license}<span class="sr-only"> (opens in a new tab)</span></a>${i < all.length - 1 ? '; ' : '.'}`,
        )}
        Adapted images are shared under the same licences.
      </p>
      <div class="footer-bottom">
        <p>© ${company.copyrightYear} ${company.name}. All rights reserved.</p>
        <a href="privacy.html">Privacy Policy</a>
      </div>
    </div>
  </footer>`;
}
