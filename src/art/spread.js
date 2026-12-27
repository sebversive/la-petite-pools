// The three small paintings after the statement: the table, the dog and the side yard.
import { at, limb, shape, line, clip } from './brush.js';
import { parasol, paving, jug, tumbler, crown, rosette } from './scenery.js';
import { cast, foot, sun, coping, tiles } from './scenes.js';

const far = { shade: [-9e3, -9e3, 1, 1], steps: 2, tilt: 1.45 };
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
const dachshund = (c) => [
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
    // The parasol's shade, thrown down and to the left by the sun, falls across the top of the pool.
    water: { pool: [-100, 730, 590, 330], ...far, shade: [188, 49, 400, 150] },
    draw: (c, dark) => {
      // Drawn with the table at 560 (top 566, foot 692), then the group is enlarged about it and set down at 580: foot at 697, well back from the pool. Both chairs are pushed in behind it.
      const back = [
        paving(c, -40, -40, 880, 1040, 11, 70),
        coping(c, [-100, 730, 590, 330]),
        fall(c, 580, 697, 547, 400, 150, dark), dark ? '' : `<path d="M580 697L88 779" stroke="${c.shadow}" stroke-width="14" stroke-linecap="round" opacity="${c.shadowO}" filter="url(#soft)"/>`,
        // The table and chairs are drawn at one scale with each other, then enlarged together.
        `<g transform="translate(580 600) scale(1.35) translate(-560 -620)">${[fall(c, 560, 692, 126, 116, 34, dark), fall(c, 502, 646, 90, 46, 15, dark), fall(c, 620, 642, 90, 46, 15, dark), foot(c, 560, 694, 48, 10), foot(c, 502, 646, 48, 8), foot(c, 620, 642, 48, 8)].join('')}</g>`,
      ].join('');
      const front = [
        tiles(c, [-100, 730, 590]),
        '<g transform="translate(580 600) scale(1.35) translate(-560 -620)">',
        at(502, 550, 0.9, chair(c)), at(620, 546, 0.9, chair(c)),
        line('M560 590V690', c.steel, 6), ell(560, 692, 40, 9, c.steel),
        ell(560, 572, 116, 34, c.wallShade), ell(560, 566, 116, 34, c.white),
        at(478, 556, 0.6, hat(c), -8),
        at(522, 584, 1, plate(c)), at(628, 588, 1, plate(c)),
        at(600, 626, 1, jug(c)),
        at(490, 590, 1, tumbler(c)), at(664, 582, 1, tumbler(c)),
        at(584, 584, 0.8, shape('M-30-12Q-28 12 0 14 28 12 30-12Z', c.white) + `<circle cx="-13" cy="-12" r="10" fill="${c.lemon}"/><circle cx="5" cy="-15" r="10" fill="${c.lemon}"/><circle cx="18" cy="-8" r="8.5" fill="${c.lemon}"/>` + shape('M-30-12Q0-5 30-12Q0-17-30-12Z', c.creamShade)),
        '</g>',
        limb([[580, 140, 9], [580, 512, 9]], c.steel),
        at(580, 150, 1, parasol(c, 440, 0)),
      ].join('');
      return { back, front };
    },
  },
  dog: {
    w: 800, h: 800,
    water: { pool: [-100, -100, 1000, 520], ...far },
    draw: (c) => {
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
      const back = [paving(c, -40, 300, 880, 560, 3, 76), coping(c, [-100, -100, 1000, 520])].join('');
      const front = [
        `<g transform="translate(400 636) scale(1 .6) rotate(-7)">${shape(towel, c.white)}${clip(towel, stripes)}${fringe}</g>`,
        // Just the dark under her, so it holds by day and by the pool's light at night.
        shape('M190 700C240 680 420 676 520 690 540 714 430 728 330 728 230 728 170 718 190 700Z', c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`),
        at(400, 628, 0.86, dog, -4),
        at(586, 562, 0.5, shape('M-40 0C-40-14-28-20-16-20-4-20 0-12 0-4H8C8-12 12-20 24-20 36-20 48-14 48 0 48 12 36 16 24 14 14 12 8 6 6 2H2C0 6-6 12-16 14-28 16-40 12-40 0Z', c.navy) + line('M-40-6L-56-12M48-6L64-12', c.navy, 4), -8),
      ].join('');
      return { back, front };
    },
  },
  yard: {
    w: 640, h: 960,
    // From straight above: an eight by twelve foot pool, 36 units to the foot, with room all round. The oak's shade reaches the near corner of the water.
    water: { pool: [150, 260, 288, 432], shade: [66, -31, 135, 135], steps: 1, tilt: 1 },
    draw: (c, dark) => {
      const [x, y, w, h] = [150, 260, 288, 432], k = 24;
      const joints = [...Array.from({ length: 4 }, (_, i) => `M${x - k + (i + 1) * ((w + 2 * k) / 5)} ${y - k}v${k}M${x - k + (i + 1) * ((w + 2 * k) / 5)} ${y + h}v${k}`), ...Array.from({ length: 5 }, (_, i) => `M${x - k} ${y - k + (i + 1) * ((h + 2 * k) / 6)}h${k}M${x + w} ${y - k + (i + 1) * ((h + 2 * k) / 6)}h${k}`)].join('');
      const back = [
        paving(c, -40, -40, 720, 1040, 8, 72, true),
        // the far wall with its striped gate, and the side wall down the left
        shape('M-20-20H660V40H-20Z', c.white), shape('M-20 34H660V40H-20Z', c.copingShade),
        shape('M250 8H390V40H250Z', c.navy), ...Array.from({ length: 7 }, (_, i) => shape(`M${256 + i * 19.4} 14h12v20h-12Z`, i % 2 ? c.parasol : c.white)),
        shape('M-20 40H38V980H-20Z', c.white), shape('M32 40H38V980H32Z', c.copingShade),
        cast(c, 'M38 40H660V92C500 96 200 96 38 90Z', dark),
        // the coping, a foot wide all round, then the pool's shadow on the water's edge
        shape(`M${x - k} ${y - k}h${w + 2 * k}v${h + 2 * k}h${-w - 2 * k}Z`, c.coping), line(joints, c.copingShade, 1.6),
        // sun shadows: the oak, the dog, the pot
        dark ? '' : ell(216, 229, 135, 128, c.shadow, `opacity="${c.shadowO}" filter="url(#soft)"`) + `<path d="M540 175L330 210" stroke="${c.shadow}" stroke-width="18" stroke-linecap="round" opacity="${c.shadowO}" filter="url(#soft)"/>`,
        fall(c, 520, 600, 29, 20, 66, dark), foot(c, 520, 600, 16, 58),
        fall(c, 548, 852, 72, 44, 44, dark), foot(c, 548, 852, 44, 44),
      ].join('');
      const front = [
        at(520, 600, 0.9, dachshund(c), -78),
        `<circle cx="548" cy="852" r="42" fill="${c.limeB}"/><circle cx="548" cy="852" r="35" fill="${c.lime}"/>`, at(548, 852, 1, rosette(c, 12, 11, 58)),
        at(540, 175, 1, crown(c, 31, 135)),
      ].join('');
      return { back, front };
    },
  },
};
