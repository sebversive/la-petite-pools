// The three small paintings after the statement: the table, the dog and the oak.
import { at, limb, shape, line, clip } from './brush.js';
import { oak, agave, parasol, paving } from './scenery.js';
import { cast, coping, tiles } from './scenes.js';

const far = { shade: [-9e3, -9e3, 1, 1], steps: 2, tilt: 1.45 };
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;

// Wire bistro chair, seat at 0,0, seen from a little above.
const chair = (c, back = 1) => [
  line('M-44 6L-52 92M44 6L52 92M-30 14L-36 104M30 14L36 104', c.steel, 3.2),
  back ? line('M-42 0C-46-60-30-104 0-106 30-104 46-60 42 0', c.steel, 3.4) + line('M-30-8C-32-56-18-86 0-88 18-86 32-56 30-8', c.steel, 2) : '',
  ell(0, 4, 50, 17, c.parasol), ell(0, 0, 50, 17, c.white), ell(0, 0, 50, 17, 'none', `stroke="${c.steel}" stroke-width="3"`),
].join('');
const hat = (c) => ell(0, 0, 74, 24, c.straw) + `<path d="M-74 0A74 24 0 0 0 74 0A74 20 0 0 1-74 0Z" fill="${c.strawShade}"/>` + shape('M-34-2C-34-30-18-40 0-40 18-40 34-30 34-2Q0 6-34-2Z', c.straw) + shape('M-34-2C-34-30-18-40-6-40-16-30-18-14-16 2Z', c.strawShade) + shape('M-34-6Q0 2 34-6V-14Q0-6-34-14Z', c.navy);
const glass = (c, wine) => [ell(0, 52, 13, 4, c.aqua), line('M0 14V52', c.aqua, 2.4), shape('M-15-24Q-16 14 0 15 16 14 15-24Z', c.aqua, 'opacity=".75"'), wine ? shape('M-14.500-6Q-15 13 0 14 15 13 14.5-6Z', c.rose) : ''].join('');

export const pieces = {
  table: {
    w: 800, h: 960,
    water: { pool: [-100, 730, 590, 330], ...far, shade: [560, 30, 230, 110] },
    draw: (c) => {
      const back = [
        paving(c, -40, -40, 880, 1040, 11, 70),
        cast(c, 'M120 560C150 500 320 470 520 480 700 490 820 540 800 600 760 680 560 700 380 690 220 680 100 640 120 560Z'),
        coping(c, [-100, 730, 590, 330]),
        cast(c, 'M330 750C380 736 470 734 520 740 540 756 470 770 400 770 340 770 300 764 330 750Z'),
        cast(c, 'M190 748C230 738 330 736 380 742 390 760 300 770 250 768 200 766 170 760 190 748Z'),
      ].join('');
      const front = [
        tiles(c, [-100, 730, 590]),
        // chair behind, table, chair in front with the hat on it
        at(600, 520, 0.9, chair(c)),
        line('M540 580V702', c.steel, 6), ell(540, 704, 54, 12, c.steel),
        ell(540, 566, 172, 54, c.wallShade), ell(540, 558, 172, 54, c.white),
        limb([[540, 140, 9], [540, 560, 9]], c.steel),
        at(470, 548, 1, ell(0, 0, 44, 13, c.creamShade) + ell(0, -2, 44, 13, c.white) + ell(0, -2, 30, 8, c.aqua)),
        at(616, 578, 1, ell(0, 0, 44, 13, c.creamShade) + ell(0, -2, 44, 13, c.white) + ell(0, -2, 30, 8, c.aqua)),
        shape('M560 540Q596 520 640 532L620 552Q590 546 566 552Z', c.parasol),
        at(526, 584, 1.3, shape('M-36-14Q-34 14 0 16 34 14 36-14Z', c.white) + `<circle cx="-16" cy="-14" r="12" fill="${c.lemon}"/><circle cx="6" cy="-18" r="12" fill="${c.lemon}"/><circle cx="22" cy="-10" r="10" fill="${c.lemon}"/>` + shape('M-36-14Q0-6 36-14Q0-20-36-14Z', c.creamShade)),
        at(572, 548, 1, shape('M-16 0V-72Q-16-82-8-88V-118H8V-88Q16-82 16-72V0Q0 6-16 0Z', c.rose) + shape('M-16 0V-72Q-16-82-8-88V-118H-2V-86Q-8-78-8-70V2Q-12 2-16 0Z', c.roseShade) + shape('M-16-58H16V-30H-16Z', c.white) + shape('M-9-128H9V-114H-9Z', c.navy)),
        at(470, 506, 1, glass(c, 1)), at(660, 528, 1, glass(c, 0)),
        at(330, 660, 1, chair(c)), at(326, 650, 0.92, hat(c), -6),
        at(540, 150, 1, parasol(c, 440, 0)),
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
      const back = [
        paving(c, -40, 300, 880, 560, 3, 76),
        coping(c, [-100, -100, 1000, 520]),
        cast(c, 'M110 560C200 520 560 520 640 560 650 680 600 760 420 770 200 770 90 720 110 560Z'),
      ].join('');
      const front = [
        `<g transform="translate(400 636) scale(1 .6) rotate(-7)">${shape(towel, c.white)}${clip(towel, stripes)}${fringe}</g>`,
        cast(c, 'M190 700C240 680 420 676 520 690 540 714 430 728 330 728 230 728 170 718 190 700Z'),
        at(400, 628, 0.86, dog, -4),
        at(586, 560, 1, shape('M-40 0C-40-14-28-20-16-20-4-20 0-12 0-4H8C8-12 12-20 24-20 36-20 48-14 48 0 48 12 36 16 24 14 14 12 8 6 6 2H2C0 6-6 12-16 14-28 16-40 12-40 0Z', c.navy) + line('M-40-6L-56-12M48-6L64-12', c.navy, 3), -8),
      ].join('');
      return { back, front };
    },
  },
  yard: {
    w: 640, h: 960,
    water: { pool: [170, 300, 270, 560], ...far, steps: 1, shade: [230, 90, 210, 120] },
    draw: (c) => {
      const bin = (fill, dark) => [
        `<circle cx="-24" cy="0" r="9" fill="${c.navy}"/>`, shape('M-36-4L-42-118H42L36-4Z', fill), shape('M-36-4L-42-118H-20L-16-4Z', dark, 'opacity=".55"'),
        shape('M-46-118H46V-132Q0-140-46-132Z', dark), line('M-30-142H30', c.navy, 4),
      ].join('');
      const back = [
        paving(c, -40, 160, 720, 840, 8, 64),
        // far wall and gate
        shape('M-20-20H660V150H-20Z', c.wallShade), shape('M-20-20H660V20H-20Z', c.white), shape('M-20 20H660V28H-20Z', c.soffit, 'opacity=".6"'),
        shape('M244 36H406V150H244Z', c.navy), ...Array.from({ length: 7 }, (_, i) => shape(`M${252 + i * 21.4} 44h14v106h-14Z`, i % 2 ? c.parasol : c.white)), shape('M244 36H252V150H244ZM398 36H406V150H398Z', c.navyLight),
        cast(c, 'M-20 160H660V196H-20Z'),
        // the side wall on the left
        shape('M-20 140H96L118 980H-20Z', c.white), shape('M-20 140H64L80 980H-20Z', c.wallShade, 'opacity=".55"'), line('M96 150L118 980', c.copingShade, 4), cast(c, 'M118 180L140 980H116L96 180Z'),
        cast(c, 'M240 330C300 300 520 300 640 340V560C540 560 360 540 260 500 200 470 200 360 240 330Z'),
        coping(c, [170, 300, 270, 560]),
        cast(c, 'M156 280C190 270 300 268 330 274 330 290 220 296 170 294Z'),
      ].join('');
      const front = [
        tiles(c, [170, 300, 270]),
        at(214, 276, 0.9, bin(c.navyLight, c.navy)), at(298, 270, 0.9, bin(c.parasol, c.parasolShade)),
        cast(c, 'M500 430C540 418 620 418 650 428 640 446 560 452 520 448Z'), at(600, 432, 1, oak(c, 31, 480, 390)),
        cast(c, 'M470 930C500 916 580 916 610 926 600 944 520 950 480 946Z'),
        at(548, 930, 1, shape('M-40-50H40L32 0H-32Z', c.lime) + shape('M-40-50H-24L-20 0H-32Z', c.limeB) + ell(0, -50, 40, 9, c.limeC)),
        at(548, 878, 0.82, agave(c, 12)),
      ].join('');
      return { back, front };
    },
  },
};
