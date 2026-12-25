// Usage: node scripts/contrast.mjs <base url> <widths> <selector> <path> [path ...]
// Hides the text, photographs what is behind each line of it, and reports the worst contrast ratio.
import { chromium } from 'playwright';
import sharp from 'sharp';
const [base, widths, sel, ...paths] = process.argv.slice(2);
const lum = (r, g, b) => [r, g, b].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
const browser = await chromium.launch({ channel: 'msedge' });
await Promise.all(paths.flatMap((p) => widths.split(',').map(async (w) => {
  const page = await browser.newPage({ viewport: { width: +w, height: 1000 } });
  await page.goto(base + p, { waitUntil: 'load', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const { rects, color } = await page.evaluate((s) => {
    const el = document.querySelector(s), r = document.createRange(); r.selectNodeContents(el);
    const out = { rects: [...r.getClientRects()].filter((q) => q.width > 4).map((q) => ({ x: q.x, y: q.y + scrollY, width: q.width, height: q.height })), color: getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number) };
    el.style.visibility = 'hidden'; return out;
  }, sel);
  const T = lum(...color); let worst = 99;
  for (const clip of rects) {
    // Averaged to 4 px blocks so single grains do not decide the result.
    const buf = await page.screenshot({ clip, fullPage: true });
    const { data } = await sharp(buf).removeAlpha().resize({ width: Math.max(1, Math.round(clip.width / 4)) }).raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 3) { const L = lum(data[i], data[i + 1], data[i + 2]); worst = Math.min(worst, (Math.max(L, T) + 0.05) / (Math.min(L, T) + 0.05)); }
  }
  console.log(p, w, sel, worst.toFixed(2) + ':1');
})));
await browser.close();
