// The three small paintings after the statement: the table, the dog and the side yard.
import { at, limb, shape, line, clip } from './brush.js';
import { parasol, jug, tumbler, crown, rosette, lawn, fence, oak } from './scenery.js';
import { cast, foot, sun, raised, tiles } from './scenes.js';
import { real, drawn, ft, fit } from './scale.js';

// Both pools seen from the lawn tip toward us like the hero's, and are the hero's 10 by 16, cropped by the frame.
const far = { shade: [-9e3, -9e3, 1, 1], steps: 2, tilt: 1.33 };
// The pool [x, y, w, h] for a painting of k units to the foot, its water's front edge at y1 and its right end at x1.
const riviera = (k, x1, y1) => { const w = 16 * k, h = (10 * k) / far.tilt; return [x1 - w, y1 - h, w, h]; };
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
// A sun shadow (day only) of a flat shape rx by ry whose foot is at x, y and which stands h tall.
const fall = (c, x, y, h, rx, ry, dark) => { const [dx, dy] = sun(h); return dark ? '' : ell(x + dx, y + dy, rx, ry, c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`); };

// Wire bistro chair, seat at 0,0, seen from a little above. Its feet stand about 98 below the seat.
const chair = (c) => [
  line('M-44 6L-52 92M44 6L52 92M-30 14L-36 104M30 14L36 104', c.steel, 3.2),
  line('M-42 0C-46-60-30-104 0-106 30-104 46-60 42 0', c.steel, 3.4) + line('M-30-8C-32-56-18-86 0-88 18-86 32-56 30-8', c.steel, 2),
  ell(0, 4, 50, 17, c.parasol), ell(0, 0, 50, 17, c.white), ell(0, 0, 50, 17, 'none', `stroke="${c.steel}" stroke-width="3"`),
].join('');
const hat = (c) => ell(0, 0, 74, 24, c.straw) + `<path d="M-74 0A74 24 0 0 0 74 0A74 20 0 0 1-74 0Z" fill="${c.strawShade}"/>` + shape('M-34-2C-34-30-18-40 0-40 18-40 34-30 34-2Q0 6-34-2Z', c.straw) + shape('M-34-2C-34-30-18-40-6-40-16-30-18-14-16 2Z', c.strawShade) + shape('M-34-6Q0 2 34-6V-14Q0-6-34-14Z', c.navy);
const plate = (c) => ell(0, 0, 27, 8, c.creamShade) + ell(0, -1.5, 27, 8, c.white) + ell(0, -1.5, 18, 5, c.aqua);

// Dachshund from straight above, walking, nose along +x. About 150 long at scale 1.
export const dachshund = (c) => [
  // paws mid-stride: near front forward, far front back, and the hind pair the other way round
  limb([[26, -10, 8], [38, -20, 7]], c.dogShade), limb([[22, 10, 8], [14, 21, 7]], c.dogShade),
  limb([[-28, -10, 8], [-36, -20, 7]], c.dogShade), limb([[-24, 10, 8], [-16, 21, 7]], c.dogShade),
  limb([[-44, 0, 7], [-60, -3, 4.5], [-74, -10, 2.5]], c.dog),
  limb([[-46, 0, 25], [0, 1, 28], [38, 0, 24]], c.dog),
  limb([[-40, -7, 9], [0, -8, 10], [32, -7, 8]], c.dogShade, 'opacity=".5"'),
  limb([[38, 0, 19], [56, 0, 15], [72, 0, 8]], c.dog), `<circle cx="74" cy="0" r="3.2" fill="${c.navy}"/>`,
  ell(44, -12, 11, 5.5, c.dogEar, 'transform="rotate(-18 44 -12)"'), ell(44, 12, 11, 5.5, c.dogEar, 'transform="rotate(18 44 12)"'),
  line('M36-11.5Q38 0 36 11.5', c.parasolShade, 4),
].join('');

export const pieces = {
  table: {
    w: 800, h: 960,
    // The pool is behind the table, its raised wall facing us; the parasol's shade falls on the lawn in front.
    // 56 units to the foot. Only the right half of the pool's 16 ft is in the frame; its 10 ft runs back from the wall.
    water: { pool: riviera(ft.table, 460, 668), ...far },
    draw: (c, dark) => {
      const k = ft.table, p = pieces.table.water.pool, cop = [real.coping * k, (real.coping * k) / far.tilt], H = real.wall * k;
      const g = fit(k, real.table, drawn.table), G = 906, R = (real.parasol * k) / 2, hub = G - real.canopy * k, top = G - real.table * k, [dx, dy] = sun(real.canopy * k);
      // The table and chairs are drawn together with the table at 560 (top 566, foot 692), then the group is scaled about
      // it to the table's real 29 in and set down with its foot at 580, G: on the lawn in front of the pool wall, both chairs pushed in behind it.
      const group = `translate(580 ${(G - 72 * g).toFixed(1)}) scale(${g.toFixed(4)}) translate(-560 -620)`;
      // The fence, 6 ft tall and 15 ft behind the pool, is drawn as the eye sees it from here, like the hero's.
      const fy = p[1] - cop[1] + 22, fh = (196 * k) / ft.wide;
      const back = [
        shape(`M-40-40H840V${fy}H-40Z`, c.sky),
        at(150, fy - fh + 60, 0.62, oak(c, 21, 440, 270)), at(690, fy - fh + 54, 0.5, oak(c, 3, 520, 262)),
        lawn(c, -40, fy - 10, 880, 960 - fy + 50, 11, 56),
        fence(c, -40, 840, fy, fh, 9, 12), cast(c, `M-40 ${fy}H840V${fy + sun(fh)[1]}H-40Z`, dark),
        raised(c, p, dark, cop, H, 2 * k),
        fall(c, 580, G, real.canopy * k, R * 0.98, R * 0.45, dark), dark ? '' : `<path d="M580 ${G}L${580 + dx} ${G + dy}" stroke="${c.shadow}" stroke-width="12" stroke-linecap="round" opacity="${c.shadowO}" filter="url(#soft)"/>`,
        `<g transform="${group}">${[fall(c, 560, 692, 126, 116, 34, dark), fall(c, 502, 646, 90, 46, 15, dark), fall(c, 620, 642, 90, 46, 15, dark), foot(c, 560, 694, 48, 10), foot(c, 502, 646, 48, 8), foot(c, 620, 642, 48, 8)].join('')}</g>`,
      ].join('');
      const front = [
        tiles(c, p),
        `<g transform="${group}">`,
        at(502, 550, 0.9, chair(c)), at(620, 546, 0.9, chair(c)),
        line('M560 590V690', c.steel, 6), ell(560, 692, 40, 9, c.steel),
        ell(560, 572, 116, 34, c.wallShade), ell(560, 566, 116, 34, c.white),
        at(478, 556, 0.6, hat(c), -8),
        at(522, 584, 1, plate(c)), at(628, 588, 1, plate(c)),
        at(600, 626, 1, jug(c)),
        at(490, 590, 1, tumbler(c)), at(664, 582, 1, tumbler(c)),
        at(584, 584, 0.8, shape('M-30-12Q-28 12 0 14 28 12 30-12Z', c.white) + `<circle cx="-13" cy="-12" r="10" fill="${c.lemon}"/><circle cx="5" cy="-15" r="10" fill="${c.lemon}"/><circle cx="18" cy="-8" r="8.5" fill="${c.lemon}"/>` + shape('M-30-12Q0-5 30-12Q0-17-30-12Z', c.creamShade)),
        '</g>',
        limb([[580, hub - 10, 8], [580, top - 12, 8]], c.steel),
        at(580, hub, 1, parasol(c, R, 0)),
      ].join('');
      return { back, front };
    },
  },
  dog: {
    w: 800, h: 800,
    // Close in: 100 units to the foot. The front of the pool fills the top, its wall 18 in above the lawn, and Biscuit,
    // 2 ft 6 in nose to tail, asleep on a beach towel about 5 ft by 2 ft 8 in.
    water: { pool: riviera(ft.dog, 1180, 318), ...far },
    draw: (c, dark) => {
      const k = ft.dog, p = pieces.dog.water.pool, cop = [real.coping * k, (real.coping * k) / far.tilt], H = real.wall * k, d = fit(k, real.dog, drawn.dog);
      const towel = 'M-262-168H262V168H-262Z';
      const stripes = [-210, -126, -42, 42, 126, 210].map((x) => shape(`M${x - 21}-180h42v360h-42Z`, c.parasol)).join('');
      const fringe = Array.from({ length: 22 }, (_, i) => line(`M-262 ${-160 + i * 15.2}h-14M262 ${-160 + i * 15.2}h14`, c.white, 2.6)).join('');
      const dog = [
        limb([[118, 30, 26], [150, 50, 20], [184, 56, 15]], c.dogShade), limb([[160, 2, 16], [204, -10, 11], [232, 4, 7], [238, 22, 3]], c.dog),
        limb([[-106, 40, 22], [-160, 54, 16], [-210, 60, 13]], c.dogShade), limb([[-96, 46, 22], [-150, 62, 16], [-196, 70, 13]], c.dog),
        limb([[-120, 6, 72], [-10, -4, 80], [104, 0, 76], [152, 8, 62]], c.dog),
        limb([[-108, 30, 26], [-10, 32, 32], [100, 30, 28]], c.dogShade, 'opacity=".55"'), limb([[-90, -26, 16], [20, -36, 18], [120, -30, 14]], '#fff', 'opacity=".12"'),
        limb([[94, 20, 30], [130, 44, 24], [166, 52, 18]], c.dog),
        limb([[-160, -6, 62], [-206, 8, 40], [-246, 22, 22]], c.dog), `<circle cx="-252" cy="23" r="8" fill="${c.navy}"/>`,
        line('M-206-2Q-198 4-190-2', c.navy, 2.6),
        limb([[-170, -24, 30], [-158, 8, 34], [-148, 36, 22]], c.dogEar),
        limb([[-128, -34, 9], [-130, 38, 9]], c.parasolShade),
      ].join('');
      const back = [lawn(c, -40, 500, 880, 360, 3, 90), raised(c, p, dark, cop, H, 2 * k)].join('');
      const front = [
        `<g transform="translate(400 690) scale(1 .6) rotate(-7)">${shape(towel, c.white)}${clip(towel, stripes)}${fringe}</g>`,
        // Just the dark under her, so it holds by day and by the pool's light at night.
        `<g transform="translate(400 690) scale(${(d / 0.86).toFixed(4)}) translate(-400 -682)">${shape('M190 754C240 734 420 730 520 744 540 768 430 782 330 782 230 782 170 772 190 754Z', c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`)}</g>`,
        at(400, 690, d, dog, -4),
        at(568, 626, 0.4, shape('M-40 0C-40-14-28-20-16-20-4-20 0-12 0-4H8C8-12 12-20 24-20 36-20 48-14 48 0 48 12 36 16 24 14 14 12 8 6 6 2H2C0 6-6 12-16 14-28 16-40 12-40 0Z', c.navy) + line('M-40-6L-56-12M48-6L64-12', c.navy, 4), -8),
      ].join('');
      return { back, front };
    },
  },
  yard: {
    w: 640, h: 960,
    // From straight above: The Trempette, eight by twelve feet of water at 36 units to the foot, with a foot of coping all round and lawn
    // beyond. The wall stands 18 in proud of the lawn, so it throws a band of shadow to its left. Biscuit is 2 ft 6 in long. The oak's shade reaches the near corner of the water.
    water: { pool: [150, 260, 288, 432], shade: [66, -31, 135, 135], steps: 1, tilt: 1 },
    draw: (c, dark) => {
      const [x, y, w, h] = [150, 260, 288, 432], k = real.coping * ft.yard, H = real.wall * ft.yard, [sx, sy] = sun(H), s = fit(ft.yard, real.dog, drawn.dachshund), dh = 0.75 * ft.yard;
      const joints = [...Array.from({ length: 4 }, (_, i) => `M${x - k + (i + 1) * ((w + 2 * k) / 5)} ${y - k}v${k}M${x - k + (i + 1) * ((w + 2 * k) / 5)} ${y + h}v${k}`), ...Array.from({ length: 5 }, (_, i) => `M${x - k} ${y - k + (i + 1) * ((h + 2 * k) / 6)}h${k}M${x + w} ${y - k + (i + 1) * ((h + 2 * k) / 6)}h${k}`)].join('');
      const back = [
        lawn(c, -40, -40, 720, 1040, 8, 72, true),
        // beyond the back fence, a corner of the neighbor's roof in shingle courses, its hip running up to the ridge
        shape('M-20-40H400L468 60H-20Z', c.roof), ...Array.from({ length: 8 }, (_, i) => line(`M-20 ${-30 + i * 11}H${`${(407 + i * 7.5).toFixed(1)}`}`, c.roofShade, 1.6)), line('M400-40L468 60', c.roofLight, 5),
        // the cedar fence along the back and down the left, seen from above: board tops between posts, and its shadow
        cast(c, 'M38 84H660V118C500 122 200 122 38 116Z', dark),
        shape('M-20 64H660V84H-20Z', c.woodShade), shape('M-20 66H660V80H-20Z', c.wood), ...Array.from({ length: 6 }, (_, i) => shape(`M${40 + i * 120} 60h20v28h-20Z`, c.woodB)),
        shape('M250 66H390V80H250Z', c.woodLight), line('M256 73H384', c.woodShade, 1.4),
        shape('M14 80H34V980H14Z', c.woodShade), shape('M16 80H30V980H16Z', c.wood), ...Array.from({ length: 8 }, (_, i) => shape(`M10 ${150 + i * 120}h28v20h-28Z`, c.woodB)),
        // the raised pool: its shadow on the lawn, then the coping, a seat wide all round
        cast(c, `M${x - k + sx} ${y - k + sy}h${w + 2 * k}v${h + 2 * k}h${-w - 2 * k}Z`, dark), foot(c, x - k, y + h / 2, 6, h / 2 + k),
        shape(`M${x - k} ${y - k}h${w + 2 * k}v${h + 2 * k}h${-w - 2 * k}Z`, c.coping), line(joints, c.copingShade, 1.6),
        // sun shadows: the oak, the dog, the pot
        dark ? '' : ell(216, 229, 135, 128, c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`) + `<path d="M540 175L330 210" stroke="${c.shadow}" stroke-width="18" stroke-linecap="round" opacity="${c.shadowO}" filter="url(#soft)"/>`,
        fall(c, 520, 600, dh, 22 * s, 73 * s, dark), foot(c, 520, 600, 18 * s, 64 * s),
        fall(c, 548, 852, 72, 44, 44, dark), foot(c, 548, 852, 44, 44),
      ].join('');
      const front = [
        at(520, 600, s, dachshund(c), -78),
        `<circle cx="548" cy="852" r="42" fill="${c.limeB}"/><circle cx="548" cy="852" r="35" fill="${c.lime}"/>`, at(548, 852, 1, rosette(c, 12, 11, 58)),
        at(540, 175, 1, crown(c, 31, 135)),
      ].join('');
      return { back, front };
    },
  },
};
