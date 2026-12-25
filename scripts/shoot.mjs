// Usage: node scripts/shoot.mjs <outDir> <base url> <widths, comma separated> <path> [path ...]
// Shoots every page and width at the same time in one browser.
import { chromium } from 'playwright';
const [out, base, widths, ...paths] = process.argv.slice(2);
const heights = { 390: 844, 768: 1024, 1440: 900, 1920: 1080 };
const browser = await chromium.launch({ channel: 'msedge' });
await Promise.all(paths.flatMap((p) => widths.split(',').map(async (w) => {
  const page = await browser.newPage({ viewport: { width: +w, height: heights[w] ?? 900 } });
  await page.goto(base + p, { waitUntil: 'load', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const name = (p.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home') + `-${w}.png`;
  await page.screenshot({ path: `${out}/${name}`, fullPage: true });
  console.log(name, over > 0 ? `OVERFLOWS by ${over}px` : 'ok');
})));
await browser.close();
