// npm run fonts: cuts Yellowtail down to the letters of the hero headline, so the first screen needs only a few kilobytes of font.
// Run it again whenever the h1 in src/components/Hero.astro changes.
import { readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

const hero = readFileSync('src/components/Hero.astro', 'utf8');
const text = hero.match(/<h1>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const chars = [...new Set(text)].sort();
const font = readFileSync('node_modules/@fontsource/yellowtail/files/yellowtail-latin-400-normal.woff2');
const cut = await subsetFont(font, chars.join(''), { targetFormat: 'woff2' });
writeFileSync('src/assets/fonts/yellowtail-hero.woff2', cut);
// The face claims only these letters, so anything else goes straight to the full Yellowtail.
// block, not swap: the file rides inside the page's CSS, so there is no wait, and the headline never flashes in a fallback and moves.
const range = chars.map((c) => 'U+' + c.codePointAt(0).toString(16).toUpperCase()).join(', ');
writeFileSync('src/assets/fonts/yellowtail-hero.css', `/* Made by npm run fonts from the hero headline: "${text}". Do not edit by hand. */
@font-face {
  font-family: 'Yellowtail Hero'; font-style: normal; font-weight: 400; font-display: block;
  src: url('./yellowtail-hero.woff2') format('woff2');
  unicode-range: ${range};
}
`);
console.log(`"${text}": ${chars.length} characters, ${cut.length} bytes (full latin file ${font.length})`);
