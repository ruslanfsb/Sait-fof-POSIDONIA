import { company, faq, footer, seo } from '../content/site.ts';
import type { SiteConfig } from '../shared/contact-mode.ts';
import { brandMark, brandWordmark, logoSprite } from './brand.ts';
import { html, raw, type Markup } from './html.ts';
import {
  aboutSection,
  bandSection,
  contactSection,
  faqSection,
  innovationsSection,
  marqueeBand,
  partnershipSection,
  roadmapSection,
  siteFooter,
  siteHeader,
  sustainabilitySection,
  teamSection,
  voyageSection,
} from './sections.ts';

export type PageId = 'home' | 'privacy';

const abs = (path: string): string => (company.siteUrl ? new URL(path, company.siteUrl).href : path);

/** JSON safe to place inside a <script> element. */
const scriptJson = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

function structuredData(): Markup {
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    description: footer.description,
    slogan: 'From the Mediterranean. For a Sustainable Future.',
    address: { '@type': 'PostalAddress', addressCountry: 'CY' },
    knowsAbout: [
      'Posidonia oceanica',
      'Sustainable materials',
      'Natural insulation materials',
      'Bio-based plastics',
      'Marine plant fibers',
      'Circular economy',
    ],
  };
  if (company.siteUrl) {
    org.url = company.siteUrl;
    org.logo = abs('icon-512.png');
  }
  if (company.email) org.email = company.email;
  const sameAs = company.socials.filter((s) => s.url.trim()).map((s) => s.url);
  if (sameAs.length) org.sameAs = sameAs;

  // Mirrors the visible FAQ section word for word.
  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
  return raw(
    `<script type="application/ld+json">${scriptJson(org)}</script>\n    <script type="application/ld+json">${scriptJson(faqPage)}</script>`,
  );
}

/** Public runtime configuration read by the browser scripts. */
function siteConfig(): Markup {
  const config: SiteConfig = {
    supabaseUrl: company.supabase.publishableKey ? company.supabase.url : '',
    supabaseKey: company.supabase.publishableKey,
    analytics: company.supabase.analytics && Boolean(company.supabase.publishableKey),
    endpoint: company.formEndpoint,
    email: company.email,
    timeZone: company.timeZone,
  };
  return raw(`<script type="application/json" id="site-config">${scriptJson(config)}</script>`);
}

export function renderHead(page: PageId): Markup {
  const title = page === 'home' ? seo.title : `Privacy Policy — ${company.name}`;
  const description =
    page === 'home' ? seo.description : `How ${company.name} handles personal data submitted through this website.`;
  const path = page === 'home' ? '' : 'privacy.html';
  return html`<title>${title}</title>
    <meta name="description" content="${description}">
    ${company.siteUrl ? html`<link rel="canonical" href="${abs(path)}">` : ''}
    ${page === 'privacy' ? html`<meta name="robots" content="noindex, follow">` : ''}
    <meta name="theme-color" content="${seo.themeColor}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${company.name}">
    <meta property="og:locale" content="en_GB">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    ${company.siteUrl ? html`<meta property="og:url" content="${abs(path)}">` : ''}
    <meta property="og:image" content="${abs('og-image.png')}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${seo.ogImageAlt}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${abs('og-image.png')}">
    ${siteConfig()}
    ${page === 'home' ? structuredData() : ''}`;
}

/** First-visit curtain; shown only when the inline head script adds `.intro` to <html>. */
function introCurtain(): Markup {
  return html`<div class="intro" aria-hidden="true">
    <div class="intro-center">
      ${brandMark('intro-mark')}
      <span class="intro-word">${brandWordmark('intro-wordmark')}</span>
    </div>
    <p class="intro-foot mono"><span>Sustainable materials</span><span>Cyprus · 35° N</span></p>
    <span class="intro-line"></span>
  </div>`;
}

function homeBody(): Markup {
  return html`${logoSprite()}
  ${introCurtain()}
  ${siteHeader('')}
  <main id="main">
    ${voyageSection()}
    ${aboutSection()}
    ${bandSection()}
    ${marqueeBand()}
    ${innovationsSection()}
    ${sustainabilitySection()}
    ${teamSection()}
    ${roadmapSection()}
    ${partnershipSection()}
    ${faqSection()}
    ${contactSection()}
  </main>
  ${siteFooter('')}`;
}

function privacyBody(): Markup {
  const contactLine = company.email
    ? html`by email at <a href="mailto:${company.email}">${company.email}</a>`
    : html`through the <a href="./#contact">contact form</a> of this website`;
  return html`${logoSprite()}
  ${siteHeader('./')}
  <main id="main" class="legal">
    <div class="container legal-inner">
      <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>Legal</p>
      <h1 class="display">Privacy Policy</h1>
      <p class="lead">This policy explains what information this website handles and why. We keep it short because we collect as little as possible.</p>

      <h2>Who we are</h2>
      <p>${company.name} is an early-stage startup based in ${company.location}, researching sustainable materials made from Mediterranean seagrass (<em>Posidonia oceanica</em>). You can contact us ${contactLine}.</p>

      <h2>What this website collects</h2>
      <p>This website does not use cookies or advertising trackers. Fonts and all other assets are served from the same address as the website. Like any website, the hosting provider may process technical data such as your IP address in server logs in order to deliver and secure the site.</p>

      <h2>Anonymous visit statistics</h2>
      <p>To understand whether the website is useful, we record anonymous page views: the page address, the website you came from (domain only), a device category (mobile, tablet or desktop) and your browser language. We do not use cookies, do not store IP addresses and cannot identify you. If your browser sends a “Do Not Track” or “Global Privacy Control” signal, nothing is recorded.</p>

      <h2>Contact form</h2>
      <p>If you contact us, we receive the details you choose to provide: your name, email address, organization (optional), topic and message.</p>
      <ul>
        <li>Messages and visit statistics are stored in a database hosted by Supabase in the European Union (Frankfurt, Germany), which processes them on our behalf. Only the POSIDONIA team can read them.</li>
        <li>If the form instead opens your email app, your message is sent by your own email provider only when you press send.</li>
      </ul>
      <p>We use these details only to respond to your enquiry and to continue a conversation you started. We do not sell or share them for marketing purposes, and we delete them when they are no longer needed for that purpose.</p>

      <h2>Your choices</h2>
      <p>You can ask us at any time what information we hold about you, and ask us to correct or delete it. Contact us ${contactLine}.</p>

      <h2>Changes</h2>
      <p>We will update this policy as the company and this website develop. The current version is always published on this page.</p>

      <p class="fine-print">Last updated: December ${company.copyrightYear}.</p>
      <p><a class="btn btn--dark" href="./"><span>Back to the homepage</span></a></p>
    </div>
  </main>
  ${siteFooter('./')}`;
}

export function renderBody(page: PageId): Markup {
  return page === 'home' ? homeBody() : privacyBody();
}

/** Replaces `<!--render:head:PAGE-->` and `<!--render:body:PAGE-->` markers in an HTML template. */
export function renderDocument(template: string): string {
  return template.replace(/<!--render:(head|body):(home|privacy)-->/g, (_m, part: string, page: PageId) =>
    part === 'head' ? renderHead(page).value : renderBody(page).value,
  );
}

export function robotsTxt(): string {
  const lines = ['User-agent: *', 'Allow: /'];
  if (company.siteUrl) lines.push('', `Sitemap: ${abs('sitemap.xml')}`);
  return lines.join('\n') + '\n';
}

export function sitemapXml(): string | null {
  if (!company.siteUrl) return null;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${abs('')}</loc></url>
</urlset>
`;
}
