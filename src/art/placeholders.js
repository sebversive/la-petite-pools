// PLACEHOLDER art. It stands in for the concept renders and the past-work photographs until the real files are
// dropped into src/assets/renders/ and src/assets/past-work/ (see src/gallery.ts). "npm run paint" paints these into
// src/assets/placeholders/, day only. The build refuses site.live while any of them is still on the page.
//
// All seen from straight above, like the side yard and the plan. The five La Petite pictures share one scale, 40 units
// to the foot, so the three sizes and the add-ons compare honestly. The past-work stand-ins are drawn at 20 to the
// foot, because those pools were big.
import { at, shape, line } from './brush.js';
import { crown, rosette, lawn, paving } from './scenery.js';
import { cast, foot, sun } from './scenes.js';
import { dachshund } from './spread.js';
import { real, drawn } from './scale.js';

const W = 1200, H = 800;
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const soft = (c) => `opacity="${c.shadowO}" filter="url(#soft)"`;

// The parasol from above: sixteen panels from the finial, the aqua scallops round the rim. R across half, k units to the foot.
const parasol = (c, R) => {
  const n = 16, pt = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  const panels = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, lit = Math.cos((a + b) / 2 + 0.8) > -0.2; return shape(`M0 0L${pt(a, R)}Q${pt((a + b) / 2, R * 1.04)} ${pt(b, R)}Z`, i % 2 ? (lit ? c.parasol : c.parasolShade) : lit ? c.white : c.creamShade); }).join('');
  const trim = Array.from({ length: n * 2 }, (_, i) => { const a = ((i + 0.5) / (n * 2)) * 6.2832; return ell(+(Math.cos(a) * R).toFixed(1), +(Math.sin(a) * R).toFixed(1), R * 0.07, R * 0.07, c.aqua); }).join('');
  return trim + panels + ell(0, 0, R * 0.07, R * 0.07, c.navy);
};
// A lounger from above, long side along y: a striped cushion, the raised back at the top in its own light. len and wid in units.
const lounger = (c, len, wid) => {
  const stripes = Array.from({ length: Math.floor(len / (wid * 0.36)) }, (_, i) => (i % 2 ? shape(rect(-wid / 2, -len / 2 + i * wid * 0.36, wid, wid * 0.36), c.parasol) : '')).join('');
  return shape(rect(-wid / 2, -len / 2, wid, len), c.white) + stripes + shape(rect(-wid / 2, -len / 2, wid * 0.16, len), c.creamShade, 'opacity=".7"') + shape(rect(-wid / 2, -len / 2, wid, len * 0.3), c.white, 'opacity=".5"');
};
// A potted agave from above, r units across half.
const pot = (c, r) => ell(0, 0, r, r, c.limeB) + ell(0, 0, r * 0.84, r * 0.84, c.lime) + rosette(c, 12, 11, r * 1.38);
// A wide straw hat from above.
const hat = (c, r) => ell(0, 0, r, r * 0.94, c.straw) + ell(-r * 0.1, r * 0.1, r * 0.46, r * 0.44, c.strawShade) + ell(0, 0, r * 0.44, r * 0.42, c.straw) + `<path d="M${-r * 0.44} 0A${r * 0.44} ${r * 0.42} 0 0 0 ${r * 0.44} 0" fill="none" stroke="${c.navy}" stroke-width="${r * 0.09}"/>`;

// One yard from above. k: units to the foot. pool: the water [x, y, w, h]. raised: the La Petite wall, 18 in proud of
// the lawn, so it throws a band of shadow; otherwise the pool sits in the ground with a stone terrace round it.
// extras: [kind, x, y, opts] drawn in front, each with its sun shadow behind.
const yard = ({ k, pool: [x, y, w, h], raised = true, terrace = 0, deck = null, bench = 0, shelf = 0, spa = null, extras = [], oak = [1100, 70, 140] }) => (c, dark) => {
  const cop = real.coping * k * (raised ? 1 : 1.5), wall = real.wall * k, [sx, sy] = sun(wall);
  const X0 = x - cop, Y0 = y - cop, X1 = x + w + cop, Y1 = y + h + cop;
  const joints = Array.from({ length: Math.floor((X1 - X0) / (2 * k)) - 1 }, (_, i) => `M${X0 + (i + 1) * 2 * k} ${Y0}v${cop}M${X0 + (i + 1) * 2 * k} ${y + h}v${cop}`).join('')
    + Array.from({ length: Math.floor((Y1 - Y0) / (2 * k)) - 1 }, (_, i) => `M${X0} ${Y0 + (i + 1) * 2 * k}h${cop}M${x + w} ${Y0 + (i + 1) * 2 * k}h${cop}`).join('');
  const [ox, oy, oR] = oak, [tx, ty] = sun(oR * 2.3);
  const back = [
    lawn(c, -40, -40, W + 80, H + 80, 8, 2 * k, true),
    // beyond the back fence, a corner of the neighbor's roof in shingle courses
    shape('M-20-40H360L420 34H-20Z', c.roof), ...Array.from({ length: 6 }, (_, i) => line(`M-20 ${-30 + i * 11}H${(366 + i * 7.5).toFixed(1)}`, c.roofShade, 1.6)), line('M360-40L420 34', c.roofLight, 5),
    // the cedar fence along the back, from above: board tops between posts, and its shadow on the lawn
    cast(c, `M-20 62H${W + 20}V${62 + sun(real.fence * k)[1] * 0.5}H-20Z`, dark),
    shape(`M-20 40H${W + 20}V62H-20Z`, c.woodShade), shape(`M-20 42H${W + 20}V58H-20Z`, c.wood), ...Array.from({ length: 10 }, (_, i) => shape(rect(30 + i * 130, 36, 20, 30), c.woodB)),
    terrace ? paving(c, X0 - terrace, Y0 - terrace, X1 - X0 + 2 * terrace, Y1 - Y0 + 2 * terrace, 6, k * 2.2, true) : '',
    dark ? '' : ell(ox + tx, oy + ty, oR * 0.95, oR * 0.9, c.shadow, soft(c)),
    deck ? cast(c, rect(deck[0] + sx, deck[1] + sy, deck[2], deck[3]), dark) : '',
    raised ? cast(c, rect(X0 + sx, Y0 + sy, X1 - X0, Y1 - Y0), dark) + foot(c, X0, (Y0 + Y1) / 2, 6, (Y1 - Y0) / 2) : '',
    // the deck, level with the coping: cedar boards running along it
    deck ? shape(rect(...deck), c.woodShade) + Array.from({ length: Math.floor(deck[3] / (0.5 * k)) }, (_, i) => shape(rect(deck[0], deck[1] + i * 0.5 * k + 1, deck[2], 0.5 * k - 2.5), [c.wood, c.woodB, c.wood, c.woodLight][i % 4])).join('') : '',
    spa ? shape(rect(spa[0] - cop, spa[1] - cop, spa[2] + 2 * cop, spa[2] + 2 * cop), c.coping) : '',
    shape(`M${X0} ${Y0}H${X1}V${Y1}H${X0}Z`, c.coping), line(joints, c.copingShade, 1.6),
    ...extras.map(([kind, ex, ey, o = {}]) => {
      const tall = { parasol: real.canopy, lounger: 1.2, dog: 0.75, pot: 2 }[kind] * k, [dx, dy] = sun(tall);
      if (dark) return '';
      if (kind === 'parasol') return ell(ex + dx, ey + dy, o.R * 0.98, o.R * 0.98, c.shadow, soft(c)) + `<path d="M${ex} ${ey}L${ex + dx} ${ey + dy}" stroke="${c.shadow}" stroke-width="${k * 0.25}" ${soft(c)}/>`;
      if (kind === 'lounger') return shape(rect(ex - o.wid / 2 + dx, ey - o.len / 2 + dy, o.wid, o.len), c.shadow, soft(c));
      if (kind === 'pot') return ell(ex + dx, ey + dy, o.r, o.r, c.shadow, soft(c));
      return '';
    }),
  ].join('');
  const front = [
    // a bench along the inside of the wall, a foot and a half wide, under the water: a pale ledge with a lit lip
    bench ? shape(rect(x, y, w, bench), c.aqua, 'opacity=".55"') + line(`M${x} ${y + bench}H${x + w}`, c.white, 3.5, 'opacity=".8"') + line(`M${x} ${y + bench + 5}H${x + w}`, c.parasolShade, 3, 'opacity=".3"') : '',
    // a shallow sun shelf at one end
    shelf ? shape(rect(x + w - shelf, y, shelf, h), c.aqua, 'opacity=".5"') + line(`M${x + w - shelf} ${y}V${y + h}`, c.white, 3, 'opacity=".75"') : '',
    // a spa, its water still
    spa ? shape(rect(spa[0], spa[1], spa[2], spa[2]), '#7FC8D2') + line(`M${spa[0] + spa[2] * 0.2} ${spa[1] + spa[2] * 0.35}q${spa[2] * 0.15} -${spa[2] * 0.08} ${spa[2] * 0.3} 0M${spa[0] + spa[2] * 0.45} ${spa[1] + spa[2] * 0.66}q${spa[2] * 0.15} -${spa[2] * 0.08} ${spa[2] * 0.3} 0`, c.white, 3, 'opacity=".7"') : '',
    ...extras.map(([kind, ex, ey, o = {}]) => {
      if (kind === 'parasol') return at(ex, ey, 1, parasol(c, o.R));
      if (kind === 'lounger') return at(ex, ey, 1, lounger(c, o.len, o.wid), o.turn || 0);
      if (kind === 'dog') return at(ex, ey, (real.dog * k) / drawn.dachshund, dachshund(c), o.turn || 0);
      if (kind === 'pot') return at(ex, ey, 1, pot(c, o.r));
      if (kind === 'hat') return at(ex, ey, 1, hat(c, o.r), o.turn || 0);
      return '';
    }),
    at(ox, oy, 1, crown(c, 31, oR)),
  ].join('');
  return { back, front };
};

// The parasol, lounger and pot at their real sizes for k units to the foot.
const P = (k) => ({ R: (real.parasol * k) / 2 }), L = (k, turn = 0) => ({ len: real.lounger * k, wid: 2.2 * k, turn }), R = (k) => ({ r: 1.1 * k });
// Where the water starts, the same in all five, and the oak's shade in it.
const k = 40, X = 160, Y = 190;
const piece = (w, h, opts) => ({ w: W, h: H, water: { pool: [X, Y, w, h], shade: [800 - X, 120 - Y, 130, 125], steps: 2, tilt: 1 }, draw: yard({ k, pool: [X, Y, w, h], ...opts }) });
const riviera = [['parasol', 1050, 330, P(k)], ['lounger', 990, 430, L(k)], ['pot', 1110, 690, R(k)]];

export const renders = {
  // PLACEHOLDER for src/assets/renders/trempette: 8 by 12 ft of water
  trempette: piece(12 * k, 8 * k, { extras: [['dog', 860, 400, { turn: -70 }], ['pot', 1000, 640, R(k)], ['lounger', 1040, 330, L(k, 90)]] }),
  // PLACEHOLDER for src/assets/renders/riviera: 10 by 16
  riviera: piece(16 * k, 10 * k, { extras: riviera }),
  // PLACEHOLDER for src/assets/renders/grande-petite: 12 by 20
  'grande-petite': piece(20 * k, 12 * k, { extras: [['lounger', 1100, 420, L(k)], ['pot', 80, 740, R(k)]] }),
  // PLACEHOLDER for src/assets/renders/sun-deck: The Riviera with a cedar deck along one side, level with the coping
  'sun-deck': piece(16 * k, 10 * k, { deck: [840, Y - k, 8 * k, 10 * k + 2 * k], extras: [['lounger', 930, 340, L(k)], ['lounger', 1060, 340, L(k)], ['parasol', 1000, 560, P(k)]] }),
  // PLACEHOLDER for src/assets/renders/bench: The Riviera with a bench along the inside of the back wall
  bench: piece(16 * k, 10 * k, { bench: 1.5 * k, extras: [...riviera, ['hat', 300, Y - k / 2, { r: 0.8 * k, turn: 12 }]] }),
};

// Stand-ins for photographs of the builders' past larger pools: drawn, in the ground, at 20 units to the foot.
const k2 = 20;
const big = (x, y, w, h, opts) => ({ w: W, h: H, water: { pool: [x, y, w * k2, h * k2], shade: [-9e3, -9e3, 1, 1], steps: opts.steps ?? 2, tilt: 1 }, draw: yard({ k: k2, pool: [x, y, w * k2, h * k2], raised: false, oak: [1120, 60, 110], ...opts }) });
export const past = {
  // PLACEHOLDER for a past-work photo: 18 by 36 ft with steps at one end, a stone terrace and loungers
  'past-1': big(200, 250, 36, 18, { steps: 0, terrace: 6 * k2, extras: [['lounger', 280, 720, L(k2, 90)], ['lounger', 440, 720, L(k2, 90)], ['lounger', 600, 720, L(k2, 90)], ['parasol', 360, 700, P(k2)], ['pot', 1040, 300, R(k2)]] }),
  // PLACEHOLDER: 20 by 40 with a spa at one end
  'past-2': big(300, 230, 40, 20, { terrace: 5 * k2, spa: [120, 310, 8 * k2], extras: [['lounger', 1160, 360, L(k2)], ['parasol', 1120, 520, P(k2)]] }),
  // PLACEHOLDER: 16 by 40 in a lawn, with a sun shelf at one end
  'past-3': big(170, 280, 40, 16, { shelf: 6 * k2, extras: [['lounger', 400, 660, L(k2, 90)], ['lounger', 560, 660, L(k2, 90)], ['pot', 1080, 640, R(k2)]] }),
  // PLACEHOLDER: 24 by 44 with a wide stone terrace and two parasols
  'past-4': big(160, 200, 44, 24, { terrace: 4 * k2, extras: [['parasol', 300, 740, P(k2)], ['parasol', 760, 740, P(k2)], ['lounger', 420, 760, L(k2, 90)], ['lounger', 880, 760, L(k2, 90)], ['dog', 1110, 400, { turn: 80 }]] }),
};
