// Usage: node scripts/shoot.mjs <outDir> <base url> <sizes> <path> [selector ...]
// sizes: comma separated widths, or WIDTHxHEIGHT for an exact window shown above the fold.
// With no selector: one full page picture per width (or just the window for WIDTHxHEIGHT).
// With selectors: one picture of each element per width.
import { chromium } from 'playwright';
const [out, base, sizes, p, ...els] = process.argv.slice(2);
const heights = { 390: 844, 768: 1024, 1440: 900, 1920: 1080 };
const browser = await chromium.launch({ channel: 'msedge' });
await Promise.all(sizes.split(',').map(async (s) => {
  const [w, fixed] = s.split('x').map(Number);
  const page = await browser.newPage({ viewport: { width: w, height: fixed || heights[w] || 900 } });
  await page.goto(base + p, { waitUntil: 'load', timeout: 30000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const stem = p.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home';
  if (!els.length) await page.screenshot({ path: `${out}/${stem}-${s}.png`, fullPage: !fixed });
  for (const e of els) await page.locator(e).first().screenshot({ path: `${out}/${e.replace(/\W+/g, '')}-${s}.png` });
  console.log(s, over > 0 ? `OVERFLOWS by ${over}px` : 'ok');
}));
await browser.close();
