import { limb, shape, line, clip } from './brush.js';

// Tall woman in a striped caftan, perched on the pool's raised wall, facing us. Seen from the front her lap is foreshortened to almost
// nothing, so her knees sit just under her waist at the wall's edge and her shins hang the whole height of the wall.
// One hand flat on the coping, a lemonade on her knee. 0,0 is the wall's front edge under her, level with her hips;
// her sandals are about 98 below, on the lawn at the foot of an 18 inch wall when she is drawn 5 ft 5 in (scale.js).
export const sitter = (c) => {
  const gown = 'M-25-110C-30-88-27-62-21-40C-33-34-42-22-44-6C-46 6-43 14-36 19C-26 23-12 21-1 26C7 21 19 23 29 19C36 12 38 2 36-8C34-22 28-32 21-40C27-62 30-88 25-110C12-103-12-103-25-110Z';
  const stripes = [-34, -22, -10, 2, 14, 26].map((x, i) => limb([[-19 + i * 7.6, -114, 3.4], [-15 + i * 6, -40, 3.4], [x * 1.06, -4, 5.5], [x * 1.1, 24, 6]], c.parasol)).join('');
  return [
    // shins down the face of the wall, slanting together, sandals on the lawn
    limb([[-18, 22, 15.5], [-21, 48, 12], [-25, 82, 8.5], [-26, 86, 8]], c.skinAs),
    limb([[14, 22, 15.5], [10, 49, 12], [3, 83, 8.5], [2, 87, 8]], c.skinA),
    limb([[-12, 30, 10], [-15, 44, 7]], c.shadow, `opacity="${c.shadowO * 0.8}"`), limb([[18, 30, 10], [15, 44, 7]], c.shadow, `opacity="${c.shadowO * 0.6}"`),
    shape('M-34 86C-32 80-20 80-18 86L-17 94C-23 98-32 98-35 93Z', c.skinAs), shape('M-7 88C-5 82 9 82 11 88L12 96C6 100-4 100-8 95Z', c.skinA),
    line('M-33 87L-19 86.500M-6 89L10 88.500', c.navy, 2.6),
    // knees, just showing under the hem
    shape('M-35 12C-35 25-27 31-17 31C-8 31-2 25-2 18V12ZM0 12V18C0 25 6 31 15 31C25 31 31 25 31 12Z', c.skinA), shape('M-35 12C-35 25-27 31-17 31C-25 27-29 20-29 12Z', c.skinAs),
    // the arm straight down to the coping beside her, hand flat on it
    limb([[-25, -102, 15], [-42, -64, 11.5], [-50, -40, 10], [-57, -16, 8.5], [-58, -10, 8]], c.skinAs),
    shape('M-69-14C-67-20-52-20-48-14L-48-6C-54-2-64-2-69-6Z', c.skinAs),
    // the caftan
    shape(gown, c.white), clip(gown, stripes + shape('M-25-110C-30-88-27-62-21-40C-33-34-42-22-44-6C-46 6-43 14-36 19L-12 22C-14-4-14-24-8-40C-8-72-8-96-8-110Z', c.parasolShade, 'opacity=".32"') + shape('M-46-12C-20-2 16-2 38-12V2C16 12-20 12-46 2Z', '#fff', 'opacity=".25"')),
    line('M-20-41Q0-34 20-41', c.navy, 4.5), line('M-12-38C-15-28-16-20-15-12M-13-38C-22-30-25-24-26-14', c.navy, 2.4),
    shape('M-24-108C-40-100-52-82-58-58C-62-40-60-26-54-18C-44-24-38-32-34-44C-32-64-28-86-18-104Z', c.white),
    clip('M-24-108C-40-100-52-82-58-58C-62-40-60-26-54-18C-44-24-38-32-34-44C-32-64-28-86-18-104Z', limb([[-30, -108, 5], [-46, -70, 6], [-56, -30, 7]], c.parasol) + shape('M-58-58C-62-40-60-26-54-18C-48-22-44-28-42-34C-50-38-56-46-58-58Z', c.creamShade)),
    // the other arm, across to her knee, with the lemonade
    limb([[24, -102, 15], [42, -58, 11], [40, -42, 10], [26, 0, 8], [20, 12, 6.500]], c.skinA),
    shape('M24-108C40-100 50-84 55-62C58-44 56-30 50-22C40-28 34-36 30-48C28-66 24-88 18-104Z', c.white),
    clip('M24-108C40-100 50-84 55-62C58-44 56-30 50-22C40-28 34-36 30-48C28-66 24-88 18-104Z', limb([[30, -108, 5], [44, -72, 6], [52, -32, 7]], c.parasol) + limb([[20, -102, 4], [32, -68, 5], [38, -36, 6]], c.parasol)),
    shape('M10-12H30L28.500 22H11.500Z', c.aqua), shape('M10.600-2H29.400L28.500 22H11.500Z', c.lemon, 'opacity=".8"'), `<circle cx="28" cy="-11" r="4.500" fill="${c.lemon}"/>`,
    shape('M9 6C13 2 23 2 29 5L29 13C23 16 13 16 9 13Z', c.skinA),
    // neck and face
    shape('M-8-144C-7-128-9-118-22-110C-10-98 4-92 8-88C14-98 19-106 21-111C10-118 9-130 9-144Z', c.skinA),
    shape('M-8-138C-7-128-9-118-22-110C-13-103-4-98 0-93C-4-112 0-124 7-130Z', c.skinAs),
    shape('M-15-166C-17-149-13-134-1-128C11-131 18-149 17-166Z', c.skinA),
    shape('M-15-166C-17-149-13-134-1-128C-5-138-7-151-5-166Z', c.skinAs, 'opacity=".55"'),
    line('M-4-135.500Q0-133.500 4-135.500', c.lip, 2.6),
    shape('M11-166C24-159 24-141 16-132C15-143 14-154 9-164Z', c.navy),
    shape('M-16-157Q-8-161-1-156 6-161 15-157C15-147 6-144 1-151Q0-153-2-151C-8-144-16-147-16-157Z', c.navy),
    '<g transform="rotate(-5 0 -170)">',
    shape('M-23-172C-21-195-10-204 4-203C20-201 27-189 26-170Z', c.straw), shape('M-23-172C-21-195-10-204 1-203C-8-194-10-183-8-170Z', c.strawShade),
    shape('M-24-174Q2-165 26-170L26-179Q2-174-23-183Z', c.navy),
    shape('M-86-162C-66-182-26-190 6-188C44-187 76-176 90-160C60-167 32-165 4-167C-24-169-58-168-86-162Z', c.straw),
    shape('M-86-162C-58-168-24-169 4-167C32-165 60-167 90-160C62-159 32-157 4-159C-24-161-58-161-86-162Z', c.strawShade),
    '</g>',
  ].join('');
};

// A slim steel lounger with a striped pad, in profile. The seat is y = 0, the ground y = 62.
export const lounger = (c) => {
  const pad = 'M-268-12H52C70-12 80-22 92-36L190-160C198-168 212-158 206-148L106-14C94 0 80 6 60 6H-268C-278 6-278-12-268-12Z';
  const bars = Array.from({ length: 9 }, (_, i) => shape(`M${-262 + i * 38}-16h19v26h-19Z`, c.parasol)).join('') +
    [[104, -46], [134, -84], [164, -122]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-52)">${shape('M-9-18H9V22H-9Z', c.parasol)}</g>`).join('');
  return [
    line('M-256 10H70L208-150', c.navy, 4), line('M-226 10L-238 62M30 10L46 62M150-80L118 62', c.navy, 4),
    shape(pad, c.white), clip(pad, bars + shape('M-280-1H66L112-22 104 12-280 12Z', c.parasolShade, 'opacity=".35"')),
  ].join('');
};

// Reclining in the shade with a magazine she stopped reading at two.
export const recliner = (c, s = 'B') => {
  const k = c[`skin${s}`], d = c[`skin${s}s`];
  return [
    // far arm, folded behind her head
    limb([[150, -142, 16], [205, -186, 12], [212, -196, 11], [186, -214, 9]], d),
    // far leg, straight
    limb([[44, -28, 40], [-20, -34, 32], [-88, -30, 21], [-110, -27, 20], [-150, -26, 21], [-214, -22, 11], [-226, -23, 10]], d),
    limb([[-222, -25, 11], [-240, -34, 9], [-262, -36, 4]], d),
    // torso
    shape('M18-14C22-44 48-58 72-66C88-88 104-118 122-148C136-164 160-158 164-140C160-104 132-62 104-30C88-12 50-6 18-14Z', k),
    // swimsuit
    shape('M20-14C24-44 48-58 72-66C86-86 98-108 110-130C122-126 138-116 152-108C140-76 122-50 104-30C88-12 50-6 20-14Z', c.navy),
    shape('M72-66C86-86 98-108 110-130L117-128C106-100 96-70 72-50C54-40 38-30 30-13L20-14C24-44 48-58 72-66Z', c.navyLight),
    line('M112-131L132-156M150-109L160-138', c.navy, 4),
    // near leg, knee up
    limb([[46, -30, 46], [-10, -76, 33], [-52, -112, 22], [-66, -116, 20], [-82, -100, 21], [-116, -52, 18], [-142, -22, 10]], k),
    limb([[46, -16, 20], [-4, -58, 12], [-46, -98, 6]], d, 'opacity=".55"'),
    limb([[-140, -24, 11], [-156, -17, 10], [-184, -15, 4.500]], k),
    // neck and head, tipped back
    limb([[146, -148, 17], [158, -172, 14], [162, -186, 15]], d),
    shape('M146-216C140-206 140-196 146-184C154-176 170-176 178-186C184-198 184-212 178-220Z', k),
    shape('M184-222C194-206 192-184 178-176C182-190 180-204 176-216Z', c.navy),
    line('M145-187Q149-185 152-186', c.lip, 2.600),
    shape('M141-208Q148-212 154-207L176-210 176-205 158-202C156-194 144-193 141-208Z', c.navy),
    // hat
    shape('M150-228C156-250 172-258 188-250C202-242 204-230 200-216Z', c.straw), shape('M150-228C156-250 172-258 182-253C172-246 166-236 166-225Z', c.strawShade),
    shape('M150-229L201-215 200-224 153-237Z', c.white),
    shape('M96-206C120-226 152-234 180-226C212-218 240-198 252-176C222-196 196-206 166-212C140-216 118-212 96-206Z', c.straw),
    shape('M96-206C118-212 140-216 166-212C196-206 222-196 252-176C220-190 192-199 164-205C140-209 118-208 96-206Z', c.strawShade),
    // near arm, resting, with the magazine open on her lap
    shape('M-6-70L42-92 60-58 14-40Z', c.white), shape('M42-92L84-84 96-52 60-58Z', c.creamShade), shape('M4-68L36-82 46-64 16-50Z', c.aqua), 
    limb([[146, -138, 20], [132, -92, 14], [122, -74, 13], [92, -66, 10], [66, -70, 8]], k), limb([[68, -70, 8], [54, -72, 5], [44, -69, 3]], k),
    line('M100-71L103-60', c.white, 4),
  ].join('');
};

// Seen from above on an air bed, hat over her face. Head at the top. She is 350 from crown to heel; the bed under her
// is 388 by 160, so with her at 5 ft 5 in it comes out 6 ft by 2 ft 6 in (scale.js).
export const floater = (c) => {
  const bed = 'M-80-171C-80-189-64-193-44-193H44C64-193 80-189 80-171V173C80 189 66 195 44 195H-44C-66 195-80 189-80 173Z';
  const bars = [-58, -19, 19, 58].map((x) => shape(`M${x - 9.7}-200H${x + 9.7}V200H${x - 9.7}Z`, c.parasol)).join('');
  return [
    shape(bed, c.white), clip(bed, bars + shape('M-80-200H-65V200H-80ZM-80-128H80V-122H-80Z', c.parasolShade, 'opacity=".4"')),
    // trailing arm, then the one behind her head
    limb([[-26, -84, 16], [-62, -58, 12], [-88, -26, 10], [-100, 6, 7], [-102, 22, 4]], c.skinCs),
    limb([[26, -86, 16], [60, -112, 12], [64, -122, 11], [40, -150, 9], [26, -156, 6]], c.skinC),
    // legs
    limb([[-14, 26, 30], [-19, 84, 21], [-20, 100, 19], [-17, 150, 13], [-13, 178, 8], [-12, 196, 4]], c.skinC),
    limb([[14, 26, 31], [38, 76, 22], [42, 92, 20], [18, 132, 15], [-2, 160, 9], [-10, 172, 5]], c.skinC),
    limb([[-22, 40, 9], [-27, 90, 6], [-23, 150, 4]], c.skinCs, 'opacity=".7"'),
    limb([[6, 44, 9], [30, 86, 6], [10, 128, 5]], c.skinCs, 'opacity=".7"'),
    // body
    shape('M-9-112H9L12-98C24-98 34-92 32-80C28-60 21-38 20-22C24-4 32 14 30 30C14 40-14 40-30 30C-32 14-24-4-20-22C-21-38-28-60-32-80C-34-92-24-98-12-98Z', c.skinC),
    shape('M-25-66C-12-54-6-52 0-60C6-52 12-54 25-66C23-48 21-34 20-22C24-4 32 14 30 30C20 38 8 42 0 46C-8 42-20 38-30 30C-32 14-24-4-20-22C-21-34-23-48-25-66Z', c.navy),
    line('M-24-66L-19-97M24-66L19-97', c.navy, 3.500),
    shape('M-20-22C-21-34-23-48-25-66C-18-60-14-58-10-55C-12-30-14 0-10 41C-20 37-26 34-30 30C-32 14-24-4-20-22Z', c.navyLight),
    // hat
    `<g transform="translate(-2 -132) rotate(-8)"><ellipse rx="56" ry="50" fill="${c.straw}"/><path d="M-54-14A56 50 0 0 0 30 42A60 54 0 0 1-54-14Z" fill="${c.strawShade}"/><ellipse rx="25" ry="22" fill="${c.navy}"/><ellipse cx="1" cy="-2" rx="21" ry="18" fill="${c.straw}"/><path d="M-19-6A21 18 0 0 0 10 14A26 22 0 0 1-19-6Z" fill="${c.strawShade}"/></g>`,
  ].join('');
};
