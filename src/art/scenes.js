// The paintings themselves, back to front.
import { scenes } from './spec.js';
import { at, shape, line } from './brush.js';
import { sitter, lounger, recliner, floater } from './figures.js';
import { oak, agave, parasol, paving, table, lawn, fence, neighbor } from './scenery.js';

// One sun, upper right and a little behind us. Something h units tall throws its shadow sun(h) away: left, and a little toward us.
// cast() is a sun shadow, painted by day only. At night the light comes from the pool and the windows, so only foot() stays: the dark right under a thing.
export const sun = (h) => [-0.9 * h, 0.15 * h];
export const cast = (c, d, dark) => (dark ? '' : shape(d, c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`));
export const foot = (c, x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c.shadow}" opacity="${c.shadowO}" filter="url(#soft)"/>`;
const disc = (c, x, y, rx, ry, dark) => (dark ? '' : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c.shadow}" opacity="${c.shadowO}" filter="url(#soft)"/>`);
// The parasol's shadow: canopy and pole, thrown by the sun from its base at x, y. h is the height of the canopy.
const shade = (c, x, y, h, rx, ry, dark) => { const [dx, dy] = sun(h); return disc(c, x + dx, y + dy, rx, ry, dark) + (dark ? '' : `<path d="M${x} ${y}L${x + dx} ${y + dy}" stroke="${c.shadow}" stroke-width="12" stroke-linecap="round" opacity="${c.shadowO}" filter="url(#soft)"/>`) + foot(c, x, y + 4, 44, 12); };
// The fence's own shadow, thrown a little toward us across the lawn at its foot.
const fenceShade = (c, w, y, h, dark) => cast(c, `M-40 ${y}H${w + 40}V${y + sun(h)[1]}H-40Z`, dark);
// The pool stands partly above the ground: a wide coping all round, broad enough to sit on, and the near face of
// its wall, a seat's height of white render in its own shade (the sun is behind it), standing on the lawn. Its sun
// shadow falls on the ground to the left and a little toward us. Water [x, y, w, h]; k: coping width; H: wall height.
export const raised = (c, [x, y, w, h], dark, k = 30, H = 84) => {
  const X0 = x - k, X1 = x + w + k, Y0 = y - k + 6, Y1 = y + h + k, [dx, dy] = sun(H);
  const joints = Array.from({ length: Math.floor((X1 - X0) / 124) }, (_, i) => `M${X0 + (i + 1) * 124} ${Y0}v${k - 6}M${X0 + (i + 1) * 124 - 46} ${y + h}v${k}`).join('')
    + Array.from({ length: Math.floor(h / 124) }, (_, i) => `M${X0} ${y + (i + 1) * 124}h${k}M${x + w} ${y + (i + 1) * 124 - 40}h${k}`).join('');
  return [
    dark ? '' : shape(`M${X0 + dx} ${Y0 + H + dy}H${X1 + dx}V${Y1 + H + dy}H${X0 + dx}Z`, c.shadow, `opacity="${c.shadowO * 0.6}" filter="url(#soft)"`),
    foot(c, (X0 + X1) / 2, Y1 + H, (X1 - X0) / 2 + 10, 7),
    shape(`M${X0} ${Y1}H${X1}V${Y1 + H}H${X0}Z`, c.face),
    shape(`M${X0} ${Y1 + H - 10}H${X1}V${Y1 + H}H${X0}Z`, c.shadow, `opacity="${c.shadowO * 0.5}"`),
    shape(`M${X0} ${Y0}H${X1}V${Y1}H${X0}Z`, c.coping), shape(`M${X0} ${Y1}H${X1}v9H${X0}Z`, c.copingShade),
    line(joints, c.copingShade, 1.6),
  ].join('');
};
// Waterline tile on the far wall, the one bit of the pool's depth you can see.
export const tiles = (c, [x, y, w]) => { const s = w / Math.round(w / 15); return Array.from({ length: Math.round(w / s) * 2 }, (_, i) => { const k = Math.floor(i / 2), j = i % 2; return shape(`M${(x + k * s).toFixed(1)} ${y + j * 13}h${(s - 1.4).toFixed(1)}v11.800h${(-s + 1.4).toFixed(1)}Z`, (k * 7 + j * 3) % 5 === 0 ? c.white : (k + j) % 2 ? c.parasol : c.parasolShade); }).join(''); };

// back is painted under the water, front over it.
export const scene = (kind, c, dark) => {
  const { w, h, pool: p } = scenes[kind];
  const moon = (x, y, r) => (dark ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6EFE0"/>` : '');
  if (kind === 'wide') return {
    back: [
      shape(`M-40-40H${w + 40}V440H-40Z`, c.sky), moon(742, 120, 26),
      // over the back fence: the oaks, and the neighbor's roof
      at(96, 300, 0.86, oak(c, 21, 440, 270)), at(560, 306, 0.66, oak(c, 8, 420, 270)),
      at(800, 322, 1, neighbor(c, 620, 184, dark)),
      at(1740, 418, 0.98, oak(c, 3, 640, 262)), at(1990, 400, 0.74, oak(c, 15, 460, 260)),
      fence(c, -40, w + 40, 420, 150, 4),
      lawn(c, -40, 420, w + 80, h - 380, 3), fenceShade(c, w, 420, 150, dark),
      paving(c, 1372, 770, 700, 520, 5, 70),
      at(104, 440, 0.6, agave(c, 4)), at(186, 436, 0.4, agave(c, 7)),
      raised(c, p, dark),
      shade(c, 1725, 880, 360, 260, 120, dark),
      cast(c, 'M1320 958H1640C1660 966 1650 984 1630 988H1320C1300 984 1300 966 1320 958Z', dark), foot(c, 1514, 973, 170, 9),
      cast(c, 'M1494 1124C1400 1114 1330 1126 1300 1138 1380 1156 1480 1150 1504 1136Z', dark), foot(c, 1486, 1128, 30, 6),
      foot(c, 1218, 1197, 34, 5),
    ].join(''),
    front: [
      at(1218, 1072, 0.72, sitter(c)),
      at(1725, 520, 1, parasol(c, 265, 360)), at(1535, 930, 0.7, lounger(c) + recliner(c)), at(1486, 1128, 1.2, table(c)),
      at(1916, 1236, 1.35, agave(c, 2, 17)), at(1812, 1250, 0.8, agave(c, 6)),
    ].join(''),
  };
  return {
    back: [
      shape(`M-40-40H${w + 40}V460H-40Z`, c.sky), moon(470, 150, 22),
      at(30, 318, 0.74, oak(c, 21, 420, 270)), at(150, 318, 0.86, neighbor(c, 560, 180, dark)), at(744, 404, 0.96, oak(c, 3, 520, 268)),
      fence(c, -40, w + 40, 440, 140, 6),
      lawn(c, -40, 440, w + 80, h - 400, 7), fenceShade(c, w, 440, 140, dark),
      at(64, 462, 0.58, agave(c, 4)),
      raised(c, p, dark),
      shade(c, 600, 1792, 262, 240, 110, dark),
      cast(c, 'M190 1860H500C520 1868 510 1884 490 1888H190C170 1884 170 1868 190 1860Z', dark), foot(c, 380, 1872, 165, 9),
      foot(c, 180, 1708, 30, 5),
    ].join(''),
    front: [
      at(180, 1586, 0.7, sitter(c)),
      at(600, 1530, 1, parasol(c, 240, 262)), at(400, 1830, 0.68, lounger(c) + recliner(c, 'B')), at(730, 2026, 1.05, agave(c, 2)),
    ].join(''),
  };
};
export const floatArt = (c) => floater(c);
export const defs = `<filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="hand" filterUnits="userSpaceOnUse" x="-30" y="-30" width="2060" height="2100"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="5" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="1" seed="9" result="d"/><feDisplacementMap in="b" in2="d" scale="2.200" xChannelSelector="G" yChannelSelector="R"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.6 0 0 0 -.62"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .085" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 2.6 0 0 -1.150"/></filter>`;
