// The paintings themselves, back to front.
import { scenes } from './spec.js';
import { at, shape, line } from './brush.js';
import { stroller, lounger, recliner, floater } from './figures.js';
import { oak, agave, parasol, house, paving, table } from './scenery.js';

export const cast = (c, d) => shape(d, c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`);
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
      at(640, 404, 0.66, oak(c, 8, 420, 270)), at(96, 406, 0.86, oak(c, 21, 440, 270)),
      at(250, 404, 1, house(c, 800, 116)), at(1880, 408, 0.78, oak(c, 15, 460, 260)), at(1290, 414, 0.98, oak(c, 3, 640, 262)),
      paving(c, -40, 404, w + 80, h - 364), shape(`M0 404H${w}V412H0Z`, c.joint),
      cast(c, 'M1240 414C1120 420 960 440 900 456C1000 470 1200 446 1262 418Z'), cast(c, 'M1900 412C1800 418 1690 430 1640 442C1740 456 1880 436 1918 416Z'),
      coping(c, p), cast(c, 'M838 470L760 474C640 484 560 492 470 486 560 474 700 462 838 462Z'),
      at(96, 470, 0.62, agave(c, 4)), at(180, 462, 0.4, agave(c, 7)),
      cast(c, 'M1650 868C1560 742 1330 660 1180 690 1040 720 1150 850 1300 870 1450 892 1590 890 1650 868Z'),
      cast(c, 'M1424 966C1500 952 1760 950 1880 960 1900 990 1700 1014 1500 1012 1400 1010 1330 1000 1424 966Z'),
      cast(c, 'M1494 1110C1400 1100 1330 1112 1300 1124 1380 1142 1480 1136 1504 1122Z'),
    ].join(''),
    front: [
      at(838, 474, 0.72, stroller(c)),
      at(1660, 496, 1, parasol(c, 330, 402)), at(1672, 912, 0.92, lounger(c) + recliner(c)), at(1486, 1114, 1.2, table(c)),
      at(1916, 1206, 1.35, agave(c, 2, 17)), at(1812, 1220, 0.8, agave(c, 6)),
    ].join(''),
  };
  return {
    back: [
      shape(`M-40-40H${w + 40}V440H-40Z`, c.sky), moon(440, 196, 22), hills(c, w, 420),
      at(24, 422, 0.74, oak(c, 21, 420, 270)), at(150, 420, 0.94, house(c, 600, 112)), at(730, 426, 0.96, oak(c, 3, 520, 268)),
      paving(c, -40, 420, w + 80, h - 380, 6, 66), shape(`M0 420H${w}V427H0Z`, c.joint),
      coping(c, p), cast(c, 'M560 496L480 500C400 508 320 514 250 510 320 500 440 490 560 488Z'),
      at(58, 500, 0.62, agave(c, 4)),
      `<g transform="translate(0 210)">${cast(c, 'M610 1636C520 1500 330 1384 200 1390 90 1400 150 1540 270 1590 400 1640 540 1656 610 1636Z')}</g>`,
      `<g transform="translate(0 210)">${cast(c, 'M170 1650C260 1636 520 1636 640 1644 660 1676 470 1690 280 1690 170 1690 90 1680 170 1650Z')}</g>`,
    ].join(''),
    front: [
      at(560, 500, 0.7, stroller(c)),
      at(590, 1540, 1, parasol(c, 268, 312)), at(424, 1814, 0.88, lounger(c) + recliner(c, 'B')), at(730, 2026, 1.05, agave(c, 2)),
    ].join(''),
  };
};
export const floatArt = (c) => floater(c);
export const defs = `<filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="hand" filterUnits="userSpaceOnUse" x="-30" y="-30" width="2060" height="2100"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="5" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="1" seed="9" result="d"/><feDisplacementMap in="b" in2="d" scale="2.200" xChannelSelector="G" yChannelSelector="R"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.6 0 0 0 -.62"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .085" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 2.6 0 0 -1.150"/></filter>`;
