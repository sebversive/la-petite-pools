import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import search from './src/integrations/search.ts';
import { site } from './src/site.ts';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  // Lighter AVIF effort: files a few percent larger, builds much faster.
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 2 } } } },
  // search writes robots.txt and _headers from site.live (see src/integrations/search.ts).
  integrations: [sitemap({ filter: (page) => !page.includes('/thanks/') }), search({ live: site.live })],
  // Workers and the Biscuit story are built as ES modules: the story is loaded by address (see Biscuit.astro).
  vite: { worker: { format: 'es' } },
});
