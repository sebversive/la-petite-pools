// The paintings themselves, back to front.
import { scenes } from './spec.js';
import { at, shape, line } from './brush.js';
import { stroller, lounger, recliner, floater } from './figures.js';
import { oak, agave, parasol, house, paving, table } from './scenery.js';

// One sun, upper right and a little behind us. Something h units tall throws its shadow sun(h) away: left, and a little toward us.
// cast() is a sun shadow, painted by day only. At night the light comes from the pool and the house, so only foot() stays: the dark right under a thing.
export const sun = (h) => [-0.9 * h, 0.15 * h];
export const cast = (c, d, dark) => (dark ? '' : shape(d, c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`));
export const foot = (c, x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c.shadow}" opacity="${c.shadowO}" filter="url(#soft)"/>`;
const disc = (c, x, y, rx, ry, dark) => (dark ? '' : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c.shadow}" opacity="${c.shadowO}" filter="url(#soft)"/>`);
// The parasol's shadow: canopy and pole, thrown by the sun from its base at x, y. h is the height of the canopy.
const shade = (c, x, y, h, rx, ry, dark) => { const [dx, dy] = sun(h); return disc(c, x + dx, y + dy, rx, ry, dark) + (dark ? '' : `<path d="M${x} ${y}L${x + dx} ${y + dy}" stroke="${c.shadow}" stroke-width="12" stroke-linecap="round" opacity="${c.shadowO}" filter="url(#soft)"/>`) + foot(c, x, y + 4, 44, 12); };
// A low parapet along the back of the terrace. The house and the oaks stand on the rise beyond it.
const parapet = (c, w, y) => shape(`M-40 ${y - 20}H${w + 40}V${y + 8}H-40Z`, c.copingShade) + shape(`M-40 ${y - 28}H${w + 40}V${y - 18}H-40Z`, c.coping);
export const coping = (c, [x, y, w, h]) => [
  shape(`M${x - 26} ${y - 22}h${w + 52}v${h + 52}h${-w - 52}Z`, c.shadow, `opacity="${c.shadowO * 0.9}" filter="url(#soft)" transform="translate(-14 14)"`),
  shape(`M${x - 24} ${y - 20}h${w + 48}v${h + 40}h${-w - 48}Z`, c.coping), shape(`M${x - 24} ${y + h + 20}h${w + 48}v9h${-w - 48}Z`, c.copingShade),
  Array.from({ length: Math.floor((w + 48) / 118) }, (_, i) => line(`M${x - 24 + (i + 1) * 118} ${y - 20}v18M${x - 24 + (i + 1) * 118 - 40} ${y + h + 2}v18`, c.copingShade, 1.6)).join(''),
].join('');
// Waterline tile on the far wall, the one bit of the pool's depth you can see.
export const tiles = (c, [x, y, w]) => { const s = w / Math.round(w / 15); return Array.from({ length: Math.round(w / s) * 2 }, (_, i) => { const k = Math.floor(i / 2), j = i % 2; return shape(`M${(x + k * s).toFixed(1)} ${y + j * 13}h${(s - 1.4).toFixed(1)}v11.800h${(-s + 1.4).toFixed(1)}Z`, (k * 7 + j * 3) % 5 === 0 ? c.white : (k + j) % 2 ? c.parasol : c.parasolShade); }).join(''); };
const hills = (c, w, y) => shape(`M0 ${y - 44}C${w * 0.14} ${y - 72} ${w * 0.26} ${y - 58} ${w * 0.4} ${y - 46}S${w * 0.7} ${y - 84} ${w} ${y - 58}V${y}H0Z`, c.hillFar) + shape(`M0 ${y - 20}C${w * 0.2} ${y - 46} ${w * 0.36} ${y - 14} ${w * 0.56} ${y - 30}S${w * 0.84} ${y - 42} ${w} ${y - 24}V${y}H0Z`, c.hill);

// back is painted under the water, front over it.
export const scene = (kind, c, dark) => {
  const { w, h, pool: p } = scenes[kind];
  const moon = (x, y, r) => (dark ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6EFE0"/>` : '');
  if (kind === 'wide') return {
    back: [
      shape(`M-40-40H${w + 40}V420H-40Z`, c.sky), moon(1010, 206, 26), hills(c, w, 404),
      at(640, 380, 0.66, oak(c, 8, 420, 270)), at(96, 382, 0.86, oak(c, 21, 440, 270)),
      at(250, 378, 1, house(c, 800, 116)), at(1880, 382, 0.78, oak(c, 15, 460, 260)), at(1290, 388, 0.98, oak(c, 3, 640, 262)),
      paving(c, -40, 404, w + 80, h - 364), parapet(c, w, 404),
      cast(c, 'M1240 412C1120 418 960 438 900 454C1000 468 1200 444 1262 416Z', dark), cast(c, 'M1900 412C1800 418 1690 430 1640 442C1740 456 1880 436 1918 416Z', dark),
      coping(c, p), cast(c, 'M838 470L760 474C640 484 560 492 470 486 560 474 700 462 838 462Z', dark), foot(c, 838, 474, 40, 6),
      at(96, 470, 0.62, agave(c, 4)), at(180, 462, 0.4, agave(c, 7)),
      shade(c, 1725, 880, 360, 260, 120, dark),
      cast(c, 'M1320 958H1640C1660 966 1650 984 1630 988H1320C1300 984 1300 966 1320 958Z', dark), foot(c, 1514, 973, 170, 9),
      cast(c, 'M1494 1110C1400 1100 1330 1112 1300 1124 1380 1142 1480 1136 1504 1122Z', dark), foot(c, 1486, 1114, 30, 6),
    ].join(''),
    front: [
      at(838, 474, 0.72, stroller(c)),
      at(1725, 520, 1, parasol(c, 265, 360)), at(1535, 930, 0.7, lounger(c) + recliner(c)), at(1486, 1114, 1.2, table(c)),
      at(1916, 1206, 1.35, agave(c, 2, 17)), at(1812, 1220, 0.8, agave(c, 6)),
    ].join(''),
  };
  return {
    back: [
      shape(`M-40-40H${w + 40}V440H-40Z`, c.sky), moon(440, 196, 22), hills(c, w, 420),
      at(24, 398, 0.74, oak(c, 21, 420, 270)), at(150, 396, 0.94, house(c, 600, 112)), at(730, 402, 0.96, oak(c, 3, 520, 268)),
      paving(c, -40, 420, w + 80, h - 380, 6, 66), parapet(c, w, 420),
      coping(c, p), cast(c, 'M560 496L480 500C400 508 320 514 250 510 320 500 440 490 560 488Z', dark), foot(c, 560, 500, 38, 6),
      at(58, 500, 0.62, agave(c, 4)),
      shade(c, 600, 1792, 262, 240, 110, dark),
      cast(c, 'M190 1860H500C520 1868 510 1884 490 1888H190C170 1884 170 1868 190 1860Z', dark), foot(c, 380, 1872, 165, 9),
    ].join(''),
    front: [
      at(560, 500, 0.7, stroller(c)),
      at(600, 1530, 1, parasol(c, 240, 262)), at(400, 1830, 0.68, lounger(c) + recliner(c, 'B')), at(730, 2026, 1.05, agave(c, 2)),
    ].join(''),
  };
};
export const floatArt = (c) => floater(c);
export const defs = `<filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="hand" filterUnits="userSpaceOnUse" x="-30" y="-30" width="2060" height="2100"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="5" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="1" seed="9" result="d"/><feDisplacementMap in="b" in2="d" scale="2.200" xChannelSelector="G" yChannelSelector="R"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.6 0 0 0 -.62"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .085" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 2.6 0 0 -1.150"/></filter>`;
