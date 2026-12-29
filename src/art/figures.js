import { limb, shape, line, clip } from './brush.js';

// Tall woman in a striped caftan, perched on the pool's raised wall, facing us. Seen from the front her lap is foreshortened to almost
// nothing, so her knees sit just under her waist at the wall's edge and her shins hang the whole height of the wall.
// One hand flat on the coping, a lemonade on her knee. 0,0 is the wall's front edge under her, level with her hips;
// her sandals are about 98 below, on the lawn at the foot of an 18 inch wall when she is drawn 5 ft 5 in (scale.js).
// Drawn as a 1960s fashion figure: about 8 heads tall and slim, narrow at the hips; the caftan falls in one long straight
// line from the shoulders, with no swell at the hips or seat. Hands are simple tapered shapes, never mittens.
export const sitter = (c) => {
  const gown = 'M-25-110C-27-80-28-40-29-6C-29 4-29 12-28 17C-19 21-10 20-1 22C8 20 18 21 27 17C28 11 28 3 28-6C27-40 27-80 25-110C12-103-12-103-25-110Z';
  const stripes = [0, 1, 2, 3, 4, 5].map((i) => limb([[-20 + i * 8, -114, 3.4], [-22 + i * 8.8, -40, 3.8], [-24.5 + i * 9.6, 24, 4.4]], c.parasol)).join('');
  const sleeveL = 'M-26-108C-36-98-42-82-45-62C-47-50-47-42-45-35C-39-37-35-41-32-47C-31-66-28-86-18-104Z';
  const sleeveR = 'M26-108C36-98 42-82 45-62C47-50 47-42 45-35C39-37 35-41 32-47C31-66 28-86 18-104Z';
  return [
    // shins down the face of the wall, slanting together, sandals on the lawn
    limb([[-17, 22, 12.5], [-20, 48, 9.5], [-24, 82, 6.5], [-25, 86, 6]], c.skinAs),
    limb([[13, 22, 12.5], [10, 49, 9.5], [4, 83, 6.5], [3, 87, 6]], c.skinA),
    limb([[-15, 28, 9], [-18, 42, 6]], c.shadow, `opacity="${c.shadowO * 0.8}"`), limb([[14, 28, 9], [11, 42, 6]], c.shadow, `opacity="${c.shadowO * 0.6}"`),
    shape('M-31 86C-29 81-21 81-19 86L-18 94C-23 97-30 97-32 93Z', c.skinAs), shape('M-5 88C-3 83 8 83 10 88L11 96C6 99-1 99-6 95Z', c.skinA),
    line('M-30 87L-20 86.500M-4 89L9 88.500', c.navy, 2.4),
    // knees, just showing under the hem
    shape('M-26 12C-27 22-23 29-17 29C-11 29-8 23-8 18V12ZM4 12V18C4 23 7 29 13 29C19 29 22 22 21 12Z', c.skinA), shape('M-26 12C-27 22-23 29-17 29C-22 26-24 20-23 12Z', c.skinAs),
    // the arm straight down to the coping beside her, and the hand flat on it: a simple tapered hand
    limb([[-25, -102, 13], [-37, -62, 9.5], [-42, -40, 8.5], [-46, -18, 7], [-46.5, -15, 6.8]], c.skinAs),
    shape('M-50.3-19C-51.6-12-53-6-52.5-2.5C-51.8-.8-50-.8-49-2.3C-47.3-5.5-45.3-10-42.8-19Z', c.skinAs),
    // the caftan
    shape(gown, c.white), clip(gown, stripes + shape('M-25-110C-27-80-28-40-29-6C-29 4-29 12-28 17L-12 21C-13-4-12-40-10-70C-9-90-8-100-8-110Z', c.parasolShade, 'opacity=".32"') + shape('M-30-12C-12-4 12-4 30-12V2C12 10-12 10-30 2Z', '#fff', 'opacity=".25"')),
    // its cord, tied loose: it does not pull the caftan in
    line('M-27-44Q0-38 27-44', c.navy, 3.6), line('M-12-41C-15-30-16-22-15-14M-13-41C-21-32-23-26-24-16', c.navy, 2.2),
    shape(sleeveL, c.white),
    clip(sleeveL, limb([[-29, -108, 5], [-39, -72, 5.5], [-45, -40, 6]], c.parasol) + shape('M-45-62C-47-50-47-42-45-35C-41-36-38-38-36-41C-41-46-44-53-45-62Z', c.creamShade)),
    // the other arm, across to her knee, with the lemonade
    limb([[24, -102, 13], [39, -60, 9.5], [38, -42, 8.5], [31, -10, 7], [28.5, 4, 6.5]], c.skinA),
    shape(sleeveR, c.white),
    clip(sleeveR, limb([[29, -108, 5], [39, -72, 5.5], [45, -40, 6]], c.parasol) + limb([[20, -102, 4], [30, -68, 4.5], [36, -40, 5]], c.parasol)),
    shape('M10-12H30L28.500 22H11.500Z', c.aqua), shape('M10.600-2H29.400L28.500 22H11.500Z', c.lemon, 'opacity=".8"'), `<circle cx="28" cy="-11" r="4.500" fill="${c.lemon}"/>`,
    // her hand round the tumbler: tapering from the wrist to the fingertips across its front
    shape('M30 2C25 2.2 19.5 3.3 16 4.8C14.4 5.6 14.4 7.6 16 8C19.5 9 25 10.2 30 10.6Z', c.skinA),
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
    limb([[150, -142, 16], [205, -186, 12], [212, -196, 10], [196, -210, 7], [182, -217, 3.5]], d),
    // far leg, straight
    limb([[44, -23, 30], [-20, -30, 25], [-88, -28, 19], [-110, -26, 18], [-150, -25, 18], [-214, -22, 11], [-226, -23, 10]], d),
    limb([[-222, -25, 11], [-240, -34, 9], [-262, -36, 4]], d),
    // torso
    shape('M18-14C22-44 48-58 72-66C88-88 104-118 122-148C136-164 160-158 164-140C160-104 132-62 104-30C88-12 50-6 18-14Z', k),
    // swimsuit
    shape('M20-14C24-44 48-58 72-66C86-86 98-108 110-130C122-126 138-116 152-108C140-76 122-50 104-30C88-12 50-6 20-14Z', c.navy),
    shape('M72-66C86-86 98-108 110-130L117-128C106-100 96-70 72-50C54-40 38-30 30-13L20-14C24-44 48-58 72-66Z', c.navyLight),
    line('M112-131L132-156M150-109L160-138', c.navy, 4),
    // near leg, knee up
    limb([[46, -24, 34], [-10, -74, 26], [-52, -112, 20], [-66, -116, 18.5], [-82, -100, 19], [-116, -52, 16], [-142, -22, 10]], k),
    limb([[46, -14, 15], [-4, -56, 10], [-46, -98, 5]], d, 'opacity=".55"'),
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
    limb([[-11, 26, 23], [-16, 84, 18], [-18, 100, 16], [-16, 150, 12], [-13, 178, 8], [-12, 196, 4]], c.skinC),
    limb([[11, 26, 23], [33, 76, 18], [37, 92, 16.5], [17, 132, 13], [-1, 160, 9], [-9, 172, 5]], c.skinC),
    limb([[-17, 40, 7], [-22, 90, 5], [-21, 150, 3.5]], c.skinCs, 'opacity=".7"'),
    limb([[5, 44, 7], [26, 86, 5], [9, 128, 4]], c.skinCs, 'opacity=".7"'),
    // body
    shape('M-9-112H9L12-98C24-98 34-92 32-80C28-60 21-38 20-22C22-4 25 14 23 30C12 37-12 37-23 30C-25 14-22-4-20-22C-21-38-28-60-32-80C-34-92-24-98-12-98Z', c.skinC),
    shape('M-25-66C-12-54-6-52 0-60C6-52 12-54 25-66C23-48 21-34 20-22C22-4 25 14 23 30C16 36 8 40 0 43C-8 40-16 36-23 30C-25 14-22-4-20-22C-21-34-23-48-25-66Z', c.navy),
    line('M-24-66L-19-97M24-66L19-97', c.navy, 3.500),
    shape('M-20-22C-21-34-23-48-25-66C-18-60-14-58-10-55C-12-30-13 0-10 39C-17 36-21 33-23 30C-25 14-22-4-20-22Z', c.navyLight),
    // hat
    `<g transform="translate(-2 -132) rotate(-8)"><ellipse rx="56" ry="50" fill="${c.straw}"/><path d="M-54-14A56 50 0 0 0 30 42A60 54 0 0 1-54-14Z" fill="${c.strawShade}"/><ellipse rx="25" ry="22" fill="${c.navy}"/><ellipse cx="1" cy="-2" rx="21" ry="18" fill="${c.straw}"/><path d="M-19-6A21 18 0 0 0 10 14A26 22 0 0 1-19-6Z" fill="${c.strawShade}"/></g>`,
  ].join('');
};
