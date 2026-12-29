// Paints the hero: day and night, wide and tall, the floating figure, and the water masks.
// Run with "npm run paint" after changing anything in src/art or src/scripts/pool.js.
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { day, night } from '../src/art/palette.js';
import { scenes } from '../src/art/spec.js';
import { pieces } from '../src/art/spread.js';
import { renders, past } from '../src/art/placeholders.js';
import { scene, floatArt, tiles, defs } from '../src/art/scenes.js';

const out = new URL('../src/assets/art/', import.meta.url), file = (n) => new URL(n, out).pathname.replace(/^\/(\w:)/, '$1');
await mkdir(out, { recursive: true });
const pool = 'data:text/javascript;base64,' + Buffer.from(await readFile(new URL('../src/scripts/pool.js', import.meta.url))).toString('base64');
const only = process.argv[2];
const b = await chromium.launch({ channel: 'msedge' });
const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;${extra}">${body}</svg>`;

const paint = async (kind, scale) => {
  const s = scenes[kind], { w, h, pool: [px, py, pw, ph] } = s;
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const show = (html) => p.setContent(`<body style="margin:0;background:#fff;overflow:hidden;width:${w}px;height:${h}px;position:relative">${html}`);
  // Mask first: water white, whatever stands in front of it black.
  const d = scene(kind, day, false);
  await show(svg(w, h, `<defs>${defs}</defs><g filter="url(#hand)"><g style="filter:brightness(0)">${tiles(day, s.pool)}<path d="M${px} ${py}h${pw}v26h${-pw}Z"/>${d.front}</g></g>`));
  const mask = await sharp(await p.screenshot({ clip: { x: px, y: py, width: pw, height: ph } })).resize(Math.round(pw / 1.2)).grayscale().png({ palette: true, colors: 16 }).toBuffer();
  await sharp(mask).toFile(file(`${kind}-mask.png`));
  for (const [name, c] of [['day', day], ['night', night]]) {
    const dark = name === 'night', { back, front } = scene(kind, c, dark);
    const paper = (k) => `<rect width="${w}" height="${h}" filter="url(#brush)" opacity="${dark ? 0.04 : 0.13}" style="mix-blend-mode:soft-light"/><rect width="${w}" height="${h}" filter="url(#grain)" opacity="${k}" style="mix-blend-mode:${dark ? 'soft-light' : 'multiply'}"/>`;
    const lit = dark ? `<radialGradient id="lit"><stop offset="0" stop-color="#6FD3D3" stop-opacity=".55"/><stop offset="1" stop-color="#6FD3D3" stop-opacity="0"/></radialGradient>` : '';
    const halo = dark ? `<ellipse cx="${px + pw * 0.8}" cy="${py + ph * 0.5}" rx="${pw * 0.62}" ry="${ph * 0.82}" fill="url(#lit)" style="mix-blend-mode:screen"/>` : '';
    await show(
      svg(w, h, `<defs>${defs}${lit}</defs><g filter="url(#hand)">${back}</g>${halo}`) +
      `<canvas width="${pw * scale}" height="${ph * scale}" style="position:absolute;left:${px}px;top:${py}px;width:${pw}px;height:${ph}px"></canvas>` +
      svg(w, h, `<g filter="url(#hand)">${tiles(c, s.pool)}${front}</g>`) +
      // Paper tooth fades out toward the top so the sky meets the page without a seam.
      svg(w, h, `<defs>${defs}<linearGradient id="fade" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".22" stop-color="#fff"/></linearGradient><mask id="f"><rect width="${w}" height="${h}" fill="url(#fade)"/><rect x="${px}" y="${py + 26}" width="${pw}" height="${ph - 26}" fill="#000"/></mask></defs><g mask="url(#f)">${paper(dark ? 0.3 : 0.16)}</g>`, 'mix-blend-mode:normal'),
    );
    await p.evaluate(async ([src, sc, k]) => {
      const { setup, T0 } = await import(src), cv = document.querySelector('canvas');
      const gl = cv.getContext('webgl', { preserveDrawingBuffer: true }), wtr = setup(gl, sc);
      const one = new OffscreenCanvas(1, 1), x = one.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1);
      wtr.mask(one); wtr.draw(T0, k); gl.finish();
    }, [pool, s, dark ? 1 : 0]);
    await sharp(await p.screenshot()).webp({ quality: 94, effort: 5 }).toFile(file(`${kind}-${name}.webp`));
  }
  await p.close();
};
const figure = async () => {
  const p = await b.newPage({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 2 });
  for (const [name, c] of [['day', day], ['night', night]]) {
    await p.setContent(`<body style="margin:0;background:transparent">${svg(420, 420, `<defs>${defs}</defs><g filter="url(#hand)"><g transform="translate(210 210)">${floatArt(c)}</g></g>`)}`);
    await sharp(await p.screenshot({ omitBackground: true })).webp({ quality: 92, alphaQuality: 95 }).toFile(file(`float-${name}.webp`));
  }
};
// Water alone, for pieces that are drawn in line on the page.
const water = async (name, scale = 1) => {
  const s = scenes[name], [, , pw, ph] = s.pool, p = await b.newPage({ viewport: { width: pw, height: ph }, deviceScaleFactor: scale });
  await p.setContent(`<body style="margin:0"><canvas width="${pw * scale}" height="${ph * scale}" style="width:${pw}px;height:${ph}px;display:block"></canvas>`);
  for (const [k, dark] of [['day', 0], ['night', 1]]) {
    await p.evaluate(async ([src, sc, k]) => {
      const { setup, T0 } = await import(src), cv = document.querySelector('canvas');
      const gl = cv.getContext('webgl', { preserveDrawingBuffer: true }), wtr = setup(gl, sc);
      const one = new OffscreenCanvas(1, 1), x = one.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1);
      wtr.mask(one); wtr.draw(T0, k); gl.finish();
    }, [pool, s, dark]);
    await sharp(await p.screenshot()).webp({ quality: 88 }).toFile(file(`${name}-water-${k}.webp`));
  }
  await p.close();
};
// Small paintings: paper, water, then whatever stands in front of it. By default from spread.js, day and night, into
// src/assets/art/; the placeholders come from placeholders.js, day only, into src/assets/placeholders/.
const piece = async (name, scale = 1.5, set = pieces, to = (k) => file(`${name}-${k}.webp`), modes = [['day', day], ['night', night]]) => {
  const pc = set[name], { w, h } = pc, [px, py, pw, ph] = pc.water.pool;
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  for (const [k, c] of modes) {
    const dark = k === 'night', { back, front } = pc.draw(c, dark);
    const tooth = `<rect width="${w}" height="${h}" filter="url(#brush)" opacity="${dark ? 0.04 : 0.13}" style="mix-blend-mode:soft-light"/><rect width="${w}" height="${h}" filter="url(#grain)" opacity="${dark ? 0.3 : 0.16}" style="mix-blend-mode:${dark ? 'soft-light' : 'multiply'}"/>`;
    await p.setContent(`<body style="margin:0;background:#fff;overflow:hidden;width:${w}px;height:${h}px;position:relative">` +
      svg(w, h, `<defs>${defs}</defs><g filter="url(#hand)">${back}</g>`) +
      `<canvas width="${pw * scale}" height="${ph * scale}" style="position:absolute;left:${px}px;top:${py}px;width:${pw}px;height:${ph}px"></canvas>` +
      svg(w, h, `<defs>${defs}</defs><g filter="url(#hand)">${front}</g>`) + svg(w, h, `<defs>${defs}</defs>${tooth}`));
    await p.evaluate(async ([src, sc, k]) => {
      const { setup, T0 } = await import(src), cv = document.querySelector('canvas');
      const gl = cv.getContext('webgl', { preserveDrawingBuffer: true }), wtr = setup(gl, sc);
      const one = new OffscreenCanvas(1, 1), x = one.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1);
      wtr.mask(one); wtr.draw(T0, k); gl.finish();
    }, [pool, pc.water, dark ? 1 : 0]);
    await sharp(await p.screenshot()).webp({ quality: 92, effort: 5 }).toFile(to(k));
  }
  await p.close();
};
// PLACEHOLDER pictures, until the renders and past-work photographs arrive (see src/gallery.ts).
const held = new URL('../src/assets/placeholders/', import.meta.url), heldFile = (n) => new URL(n, held).pathname.replace(/^\/(\w:)/, '$1');
const stand = async () => {
  for (const d of ['renders', 'past-work']) await mkdir(new URL(`${d}/`, held), { recursive: true });
  await Promise.all([
    ...Object.keys(renders).map((n) => piece(n, 1.5, renders, () => heldFile(`renders/${n}.webp`), [['day', day]])),
    ...Object.keys(past).map((n) => piece(n, 1.5, past, () => heldFile(`past-work/${n}.webp`), [['day', day]])),
  ]);
};
const jobs = { stand, table: () => piece('table'), dog: () => piece('dog'), yard: () => piece('yard'), wide: () => paint('wide', 1.5), tall: () => paint('tall', 2), float: figure, plan: () => water('plan') };
await Promise.all(Object.entries(jobs).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => f()));
await b.close();
