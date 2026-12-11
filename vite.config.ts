import { resolve } from 'node:path';
import { defineConfig, type HtmlTagDescriptor, type Plugin, type ViteDevServer } from 'vite';
import * as buildArt from './src/render/art.ts';
import * as buildRenderer from './src/render/page.ts';

type Renderer = typeof buildRenderer;
type Art = typeof buildArt;
const RENDER_MODULE = '/src/render/page.ts';
const ART_MODULE = '/src/render/art.ts';
const ART_URL = /^\/art\/(loosefill|boards|ecoplastic)(-micro)?\.svg$/;

/** Fonts needed for the first screen; preloaded to avoid a late swap of the headline. */
const PRELOAD_FONTS = [
  /instrument-serif-latin-400-normal-[^/]+\.woff2$/,
  /instrument-serif-latin-400-italic-[^/]+\.woff2$/,
  /manrope-latin-wght-normal-[^/]+\.woff2$/,
];

/**
 * Pre-renders the pages from `src/content/site.ts` into the HTML templates
 * (fast first paint, full text for search engines, no client framework) and
 * generates the material illustrations as standalone SVG files.
 */
function staticRender(): Plugin {
  let server: ViteDevServer | undefined;
  const load = async (): Promise<Renderer> =>
    server ? ((await server.ssrLoadModule(RENDER_MODULE)) as Renderer) : buildRenderer;

  return {
    name: 'posidonia:static-render',
    configureServer(devServer) {
      server = devServer;
      devServer.middlewares.use(async (req, res, next) => {
        const match = req.url ? ART_URL.exec(req.url.split('?')[0] ?? '') : null;
        if (!match) return next();
        const art = (await devServer.ssrLoadModule(ART_MODULE)) as Art;
        const kind = match[1] as (typeof buildArt.ART_KINDS)[number];
        res.setHeader('Content-Type', 'image/svg+xml');
        res.end(match[2] ? art.microSvg(kind) : art.productSvg(kind));
      });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        return (await load()).renderDocument(html);
      },
    },
    handleHotUpdate({ file, server: devServer }) {
      if (/\/src\/(content|render|shared)\//.test(file)) {
        devServer.ws.send({ type: 'full-reload' });
        return [];
      }
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRenderer.robotsTxt() });
      const sitemap = buildRenderer.sitemapXml();
      if (sitemap) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      for (const kind of buildArt.ART_KINDS) {
        this.emitFile({ type: 'asset', fileName: `art/${kind}.svg`, source: buildArt.productSvg(kind) });
        this.emitFile({ type: 'asset', fileName: `art/${kind}-micro.svg`, source: buildArt.microSvg(kind) });
      }
    },
  };
}

/** Adds <link rel="preload"> for the first-screen fonts (build only: hashed file names are known then). */
function fontPreload(): Plugin {
  return {
    name: 'posidonia:font-preload',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return;
        const tags: HtmlTagDescriptor[] = [];
        for (const fileName of Object.keys(ctx.bundle)) {
          if (PRELOAD_FONTS.some((re) => re.test(fileName))) {
            tags.push({
              tag: 'link',
              attrs: { rel: 'preload', href: `./${fileName}`, as: 'font', type: 'font/woff2', crossorigin: true },
              injectTo: 'head',
            });
          }
        }
        return tags;
      },
    },
  };
}

export default defineConfig({
  // Relative base: the build works from a domain root, a sub-folder or GitHub Pages.
  base: './',
  plugins: [staticRender(), fontPreload()],
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacy: resolve(import.meta.dirname, 'privacy.html'),
      },
    },
  },
});
