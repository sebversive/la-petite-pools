// Usage: node scripts/stills.mjs <base url> [scene ids ...]
// Renders the Biscuit story's fallback pictures from the real 3D scene, so the stills and the moving version
// can never drift apart. Run it against `npm run dev` or `npm run preview` after any change to the story.
//   src/assets/story/<id>.webp     each scene at its still moment, 1600 by 1000, for the fallback grid
//   src/assets/story/<id>-tall.webp   the same moment as a phone held upright frames it, 1080 by 1350,
//                                  for small screens, for each scene marked tall in plan.ts
//   src/assets/story/poster.webp   the opening frame, shown in the stage while three.js loads
//   src/assets/story/poster-tall.webp   the same frame as a phone held upright sees it
// With ids, only those scenes are rendered (and the posters only if the first scene is among them).
// Nothing is written until every picture is taken: a new file in src/assets makes the dev server reload the page.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync } from 'fs';
import { scenes } from '../src/scripts/biscuit/plan.ts';

const [base = 'http://localhost:4321/', ...only] = process.argv.slice(2);
const want = only.length ? scenes.filter((s) => only.includes(s.id)) : scenes;
const out = new URL('../src/assets/story/', import.meta.url);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const taken = [];

async function shoot(w, h, jobs) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const open = async () => {
    await page.goto(base, { waitUntil: 'networkidle' });
    // the canvas fills the window, with no captions, chip, fade or dev toolbar over it
    await page.addStyleTag({ content: '.story .stage{padding:0!important}.story .caps,.story .leave{visibility:hidden!important}.story canvas{transition:none!important}astro-dev-toolbar{display:none!important}' });
    await page.evaluate(() => { const t = document.querySelector('.story .track'); scrollTo(0, scrollY + t.getBoundingClientRect().top + 2); });
    return page.waitForFunction(() => document.querySelector('.story.ready') && window.__story, null, { timeout: 60000 }).then(() => true, () => false);
  };
  // the dev server sometimes reloads once while it optimizes its dependencies
  if (!(await open()) && !(await open())) throw new Error('the story never started at ' + base);
  for (const [p, name] of jobs) {
    await page.evaluate((p) => window.__story.hold(p), p);
    await page.waitForTimeout(300);
    taken.push([name, await page.locator('.story canvas').screenshot()]);
    console.log(name, p);
  }
  await page.close();
}

const wide = want.map((s) => [s.still, `${s.id}.webp`]);
const first = want.some((s) => s.id === scenes[0].id);
if (first) wide.push([0, 'poster.webp']);
await shoot(1600, 1000, wide);
const tall = want.filter((s) => s.tall).map((s) => [s.still, `${s.id}-tall.webp`]);
if (tall.length) await shoot(1080, 1350, tall);
if (first) await shoot(720, 1560, [[0, 'poster-tall.webp']]);
await browser.close();
for (const [name, png] of taken) await sharp(png).webp({ quality: 90 }).toFile(new URL(name, out).pathname.replace(/^\/(\w:)/, '$1'));
