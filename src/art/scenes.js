// The paintings themselves, back to front.
import { scenes } from './spec.js';
import { at, shape, line } from './brush.js';
import { sitter, lounger, recliner, floater } from './figures.js';
import { oak, agave, parasol, paving, sideTable, lawn, fence, neighbor } from './scenery.js';
import { real, drawn, ft, fit } from './scale.js';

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
// shadow falls on the ground to the left and a little toward us. Water [x, y, w, h]; k: coping width, or [across,
// front to back] when the pool tips toward us and the front and back strips are foreshortened; H: wall height;
// J: how far apart the coping's joints are, across.
export const raised = (c, [x, y, w, h], dark, k = 30, H = 84, J = 124) => {
  const [kx, ky] = Array.isArray(k) ? k : [k, k], Jy = (J * ky) / kx;
  const X0 = x - kx, X1 = x + w + kx, Y0 = y - ky + 6, Y1 = y + h + ky, [dx, dy] = sun(H);
  const joints = Array.from({ length: Math.floor((X1 - X0) / J) }, (_, i) => `M${X0 + (i + 1) * J} ${Y0}v${ky - 6}M${X0 + (i + 1) * J - J * 0.37} ${y + h}v${ky}`).join('')
    + Array.from({ length: Math.floor(h / Jy) }, (_, i) => `M${X0} ${y + (i + 1) * Jy}h${kx}M${x + w} ${y + (i + 1) * Jy - Jy * 0.32}h${kx}`).join('');
  return [
    dark ? '' : shape(`M${X0 + dx} ${Y0 + H + dy}H${X1 + dx}V${Y1 + H + dy}H${X0 + dx}Z`, c.shadow, `opacity="${c.shadowO * 0.6}" filter="url(#soft)"`),
    foot(c, (X0 + X1) / 2, Y1 + H, (X1 - X0) / 2 + 10, 7),
    shape(`M${X0} ${Y1}H${X1}V${Y1 + H}H${X0}Z`, c.face),
    shape(`M${X0} ${Y1 + H - 10}H${X1}V${Y1 + H}H${X0}Z`, c.shadow, `opacity="${c.shadowO * 0.5}"`),
    shape(`M${X0} ${Y0}H${X1}V${Y1}H${X0}Z`, c.coping), shape(`M${X0} ${Y1}H${X1}v${Math.max(9, ky * 0.16).toFixed(1)}H${X0}Z`, c.copingShade),
    line(joints, c.copingShade, 1.6),
  ].join('');
};
// Waterline tile on the far wall, the one bit of the pool's depth you can see.
export const tiles = (c, [x, y, w]) => { const s = w / Math.round(w / 15); return Array.from({ length: Math.round(w / s) * 2 }, (_, i) => { const k = Math.floor(i / 2), j = i % 2; return shape(`M${(x + k * s).toFixed(1)} ${y + j * 13}h${(s - 1.4).toFixed(1)}v11.800h${(-s + 1.4).toFixed(1)}Z`, (k * 7 + j * 3) % 5 === 0 ? c.white : (k + j) % 2 ? c.parasol : c.parasolShade); }).join(''); };

// back is painted under the water, front over it. Everything is drawn to true scale from scale.js: k units to the
// foot, the people, the air bed, the parasol, the lounger and the table at their real sizes. The back fence and the house
// over it are the one exception: they stand about 15 ft further off and are drawn as the eye sees them there, smaller.
export const scene = (kind, c, dark) => {
  const { w, h, pool: p, tilt } = scenes[kind], k = ft[kind];
  const cop = [real.coping * k, (real.coping * k) / tilt], H = real.wall * k, edge = p[1] + p[3] + cop[1]; // edge: the coping's front, where she sits
  const sit = fit(k, real.woman, drawn.sitter), lie = fit(k, real.lounger, drawn.lounger), R = (real.parasol * k) / 2, hub = real.canopy * k;
  const moon = (x, y, r) => (dark ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6EFE0"/>` : '');
  // The lounger's shadow on the ground at g, from its foot at x0 to its raised back at x1, and the dark under it.
  const bed = (x0, x1, g) => cast(c, `M${x0} ${g - 14}H${x1}C${x1 + 20} ${g - 6} ${x1 + 10} ${g + 12} ${x1 - 10} ${g + 16}H${x0}C${x0 - 20} ${g + 12} ${x0 - 20} ${g - 6} ${x0} ${g - 14}Z`, dark) + foot(c, (x0 + x1) / 2 + 30, g + 1, (x1 - x0) / 2, 9);
  if (kind === 'wide') {
    const SX = 1236, PX = 1722, PY = 900, LX = 1652, LG = 1030, TX = 1466, TY = 1262;
    return {
      back: [
        shape(`M-40-40H${w + 40}V470H-40Z`, c.sky), moon(742, 120, 26),
        // over the back fence: the oaks, and the neighbor's roof
        at(96, 300, 0.86, oak(c, 21, 440, 270)), at(560, 306, 0.66, oak(c, 8, 420, 270)),
        at(800, 322, 1, neighbor(c, 620, 184, dark)),
        at(1740, 418, 0.98, oak(c, 3, 640, 262)), at(1990, 400, 0.74, oak(c, 15, 460, 260)),
        // 6 ft of fence, 15 ft back: its foot is hidden behind the pool
        fence(c, -40, w + 40, 452, 196, 4, 15),
        lawn(c, -40, 440, w + 80, h - 400, 3), fenceShade(c, w, 452, 196, dark),
        paving(c, cop[0] + p[0] + p[2], 770, 700, h - 760, 5, 70),
        at(1446, 530, 0.62, agave(c, 4)), at(1530, 520, 0.42, agave(c, 7)),
        raised(c, p, dark, cop, H, 2 * k),
        shade(c, PX, PY, hub, R * 0.98, R * 0.45, dark),
        bed(LX - 278 * lie - 40, LX + 150 * lie, LG),
        cast(c, `M${TX + 10} ${TY - 6}C${TX - 130} ${TY - 20} ${TX - 230} ${TY - 4} ${TX - 270} ${TY + 14} ${TX - 150} ${TY + 40} ${TX - 6} ${TY + 32} ${TX + 26} ${TY + 12}Z`, dark), foot(c, TX, TY, 40, 7),
        foot(c, SX - 12, edge + 96 * sit, 40, 6),
      ].join(''),
      front: [
        at(SX, edge, sit, sitter(c)),
        at(PX, PY - hub, 1, parasol(c, R, hub)), at(LX, LG - 62 * lie, lie, lounger(c) + recliner(c)), at(TX, TY, 1, sideTable(c, k)),
        at(1930, h + 6, 1.35, agave(c, 2, 17)), at(1826, h + 14, 0.8, agave(c, 6)),
      ].join(''),
    };
  }
  const SX = 118, PX = 700, PY = 2112, LX = 290, LG = 2112;
  return {
    back: [
      shape(`M-40-40H${w + 40}V480H-40Z`, c.sky), moon(470, 150, 22),
      at(30, 318, 0.74, oak(c, 21, 420, 270)), at(150, 318, 0.86, neighbor(c, 560, 180, dark)), at(744, 404, 0.96, oak(c, 3, 520, 268)),
      fence(c, -40, w + 40, 474, 174, 6, 14),
      lawn(c, -40, 460, w + 80, h - 420, 7), fenceShade(c, w, 474, 174, dark),
      raised(c, p, dark, cop, H, 2 * k),
      shade(c, PX, PY, hub, R * 0.98, R * 0.45, dark),
      bed(LX - 278 * lie - 40, LX + 150 * lie, LG),
      foot(c, SX - 12, edge + 96 * sit, 38, 6),
    ].join(''),
    front: [
      at(SX, edge, sit, sitter(c)),
      at(PX, PY - hub, 1, parasol(c, R, hub)), at(LX, LG - 62 * lie, lie, lounger(c) + recliner(c, 'B')), at(742, h + 8, 1.05, agave(c, 2)),
    ].join(''),
  };
};
export const floatArt = (c) => floater(c);
export const defs = `<filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="hand" filterUnits="userSpaceOnUse" x="-30" y="-30" width="2060" height="2460"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="5" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="1" seed="9" result="d"/><feDisplacementMap in="b" in2="d" scale="2.200" xChannelSelector="G" yChannelSelector="R"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.6 0 0 0 -.62"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .085" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 2.6 0 0 -1.150"/></filter>`;
