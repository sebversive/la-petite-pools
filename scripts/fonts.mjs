// npm run fonts: cuts Yellowtail down to the letters of the hero headlines, so the first screen needs only a few kilobytes of font.
// Both headlines in src/site.ts are cut, so switching between them needs no new font. Run it again whenever either changes.
import { readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

const site = readFileSync('src/site.ts', 'utf8');
const block = site.match(/export const headlines = \{([^}]*)\}/)[1];
const lines = [...block.matchAll(/'([^']*)'/g)].map((m) => m[1]);
if (!lines.length) throw new Error('No headlines found in src/site.ts');
const chars = [...new Set(lines.join('').replace(/\s+/g, ''))].concat(' ').sort();
const font = readFileSync('node_modules/@fontsource/yellowtail/files/yellowtail-latin-400-normal.woff2');
const cut = await subsetFont(font, chars.join(''), { targetFormat: 'woff2' });
writeFileSync('src/assets/fonts/yellowtail-hero.woff2', cut);
// The face claims only these letters, so anything else goes straight to the full Yellowtail.
// block, not swap: the file rides inside the page's CSS, so there is no wait, and the headline never flashes in a fallback and moves.
const range = chars.map((c) => 'U+' + c.codePointAt(0).toString(16).toUpperCase()).join(', ');
writeFileSync('src/assets/fonts/yellowtail-hero.css', `/* Made by npm run fonts from the hero headlines: ${lines.map((l) => `"${l}"`).join(' and ')}. Do not edit by hand. */
@font-face {
  font-family: 'Yellowtail Hero'; font-style: normal; font-weight: 400; font-display: block;
  src: url('./yellowtail-hero.woff2') format('woff2');
  unicode-range: ${range};
}
`);
console.log(`${lines.map((l) => `"${l}"`).join(', ')}: ${chars.length} characters, ${cut.length} bytes (full latin file ${font.length})`);
