import { readFile, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';

// What search engines are told, from the one switch, site.live. Runs once the build is done.
// - robots.txt lets every crawler in either way: a page has to be crawled for its noindex to be read. It names the
//   sitemap only once the site is live.
// - _headers is public/_headers (the hand-written rules) plus, while the site is not live, an X-Robots-Tag on every
//   path, a second lock behind the robots meta tag in Base.astro. Going live drops it with no other change.
export default function search({ live }: { live: boolean }): AstroIntegration {
  let site: string | undefined, publicDir: URL;
  return {
    name: 'la-petite:search',
    hooks: {
      'astro:config:done': ({ config }) => { site = config.site; publicDir = config.publicDir; },
      'astro:build:done': async ({ dir, logger }) => {
        const sitemap = live && site ? `\nSitemap: ${new URL('sitemap-index.xml', site).href}\n` : '';
        await writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\n${sitemap}`);

        const rules = await readFile(new URL('_headers', publicDir), 'utf8').catch(() => '');
        const hold = live ? '' : '\n# Not live yet (site.live is false in src/site.ts): keep every path out of search.\n/*\n  X-Robots-Tag: noindex, nofollow\n';
        await writeFile(new URL('_headers', dir), rules.trimEnd() + '\n' + hold);

        logger.info(live ? 'live: robots.txt names the sitemap, no noindex header'
          : 'not live: noindex header on every path, robots.txt without the sitemap');
      },
    },
  };
}
