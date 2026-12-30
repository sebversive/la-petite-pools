import { limb, shape, line, clip } from './brush.js';

// Draw body s times its size about the point x, y, which stays where it is.
const about = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})">${body}</g>`;

// Tall woman in a striped caftan, perched on the pool's raised wall, facing us. Seen from the front her lap is foreshortened to almost
// nothing, so her knees sit just under her waist at the wall's edge and her shins hang the whole height of the wall.
// One hand flat on the coping, a lemonade on her knee. 0,0 is the wall's front edge under her, level with her hips;
// her sandals are about 98 below, on the lawn at the foot of an 18 inch wall when she is drawn 5 ft 5 in (scale.js).
// Slim, elegant and healthy, with natural anatomy: about 7.5 heads tall (her head is about 42 of her 319). The caftan
// hangs from the shoulders, gathers a little at the loose cord and falls over modest, natural hips. Her shins are full
// under the knee and curve to slim ankles; her forearms taper to the wrist. Hands are simple tapered shapes, never mittens.
export const sitter = (c) => {
  const gown = 'M-26-110C-28-84-28-58-27-46C-28-34-32-20-33-6C-33.5 4-33 12-32 17C-21 21-10 20-1 22C8 20 19 21 31 17C32 11 32.5 3 32-6C31-20 27-34 26-46C27-58 27-84 25-110C12-103-12-103-26-110Z';
  const stripes = [0, 1, 2, 3, 4, 5].map((i) => limb([[-20 + i * 8, -114, 3.4], [-22 + i * 8.8, -40, 3.8], [-29 + i * 11.4, 24, 4.8]], c.parasol)).join('');
  const sleeveL = 'M-26-108C-36-98-42-82-45-62C-47-50-47-42-45-35C-39-37-35-41-32-47C-31-66-28-86-18-104Z';
  const sleeveR = 'M26-108C36-98 42-82 45-62C47-50 47-42 45-35C39-37 35-41 32-47C31-66 28-86 18-104Z';
  return [
    // shins down the face of the wall, slanting together, sandals on the lawn
    limb([[-17, 24, 17], [-18.5, 40, 17.5], [-21, 60, 14], [-23.5, 78, 11], [-24.5, 85, 10.5]], c.skinAs),
    limb([[13, 24, 17], [11.5, 40, 17.5], [8, 60, 14], [4.5, 79, 11], [3.5, 86, 10.5]], c.skinA),
    // the soft shade under her knees, in a deeper tone of her own skin, never grey
    limb([[-15, 28, 13], [-18, 42, 8]], c.skinAs, 'opacity=".16" style="mix-blend-mode:multiply"'), limb([[14, 28, 13], [11, 42, 8]], c.skinAs, 'opacity=".4"'),
    shape('M-31 86C-29 81-21 81-19 86L-18 94C-23 97-30 97-32 93Z', c.skinAs), shape('M-5 88C-3 83 8 83 10 88L11 96C6 99-1 99-6 95Z', c.skinA),
    line('M-30 87L-20 86.500M-4 89L9 88.500', c.navy, 2.4),
    // knees, just showing under the hem
    shape('M-26 12C-27 22-23 29-17 29C-11 29-8 23-8 18V12ZM4 12V18C4 23 7 29 13 29C19 29 22 22 21 12Z', c.skinA), shape('M-26 12C-27 22-23 29-17 29C-22 26-24 20-23 12Z', c.skinAs),
    // the arm straight down to the coping beside her, and the hand flat on it: a simple tapered hand
    limb([[-25, -102, 16], [-37, -62, 13.5], [-42, -40, 12], [-45.5, -20, 9.5], [-46.5, -15, 9]], c.skinAs),
    shape('M-51.2-19C-52.4-12-53.6-6-53-2.5C-52.2-.6-50.2-.6-49-2.3C-47-5.8-45-10.5-42.2-19Z', c.skinAs),
    // the caftan
    shape(gown, c.white), clip(gown, stripes + shape('M-26-110C-28-84-28-58-27-46C-28-34-32-20-33-6C-33.5 4-33 12-32 17L-12 21C-13-4-12-40-10-70C-9-90-8-100-8-110Z', c.parasolShade, 'opacity=".32"') + shape('M-34-12C-12-4 12-4 34-12V2C12 10-12 10-34 2Z', '#fff', 'opacity=".25"')),
    // its cord, tied loose: it does not pull the caftan in
    line('M-27-44Q0-38 27-44', c.navy, 3.6), line('M-12-41C-15-30-16-22-15-14M-13-41C-21-32-23-26-24-16', c.navy, 2.2),
    shape(sleeveL, c.white),
    clip(sleeveL, limb([[-29, -108, 5], [-39, -72, 5.5], [-45, -40, 6]], c.parasol) + shape('M-45-62C-47-50-47-42-45-35C-41-36-38-38-36-41C-41-46-44-53-45-62Z', c.creamShade)),
    // the other arm, across to her knee, with the lemonade
    limb([[24, -102, 16], [39, -60, 13.5], [38, -42, 12], [31.5, -12, 9.5], [29, 4, 8.5]], c.skinA),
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
    // her hat, a real wide sun hat: the brim 1.5 times her shoulders, about 20 in across, drawn smaller about the middle of
    // its lower edge so it still meets the top of her sunglasses; the crown just over her head, set down into the brim so
    // its band stays hidden under it
    '<g transform="rotate(-5 0 -170)">',
    about(1.5, -142, 0.75,
      shape('M-23-172C-21-195-10-204 4-203C20-201 27-189 26-170Z', c.straw) + shape('M-23-172C-21-195-10-204 1-203C-8-194-10-183-8-170Z', c.strawShade) +
      shape('M-24-174Q2-165 26-170L26-179Q2-174-23-183Z', c.navy)),
    about(4, -159, 0.554,
      shape('M-86-162C-66-182-26-190 6-188C44-187 76-176 90-160C60-167 32-165 4-167C-24-169-58-168-86-162Z', c.straw) +
      shape('M-86-162C-58-168-24-169 4-167C32-165 60-167 90-160C62-159 32-157 4-159C-24-161-58-161-86-162Z', c.strawShade)),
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

// Reclining in the shade with a magazine she stopped reading at two. Drawn at the lounger's scale, 530 units to its
// 6 ft 6 in, so she is 441 units tall (5 ft 5 in) and about 7.5 heads (her head is about 58). Slim and healthy, with
// natural anatomy: hip to knee and knee to ankle are each 106, so her feet stop short of the end of the pad; her thighs
// are clearly fuller than her calves and taper to the knee, her calves curve, her upper arms are fuller than her
// forearms, and her hips and seat are modest and natural, sitting in the angle of the lounger, her back along it.
const dOf = (p) => p.match(/ d="([^"]+)"/)[1];
// Paint body only outside the region d: what the swimsuit covers, say.
let holes = 0;
const outside = (d, body) => { const id = `o${++holes}`; return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-2000-2000H2000V2000H-2000Z${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
export const recliner = (c, s = 'B') => {
  const k = c[`skin${s}`], d = c[`skin${s}s`];
  // her body's axis, from the hip joint H up to the shoulder S; T(t, o) is t along it and o toward her front
  const H = [59, -40], S = [146, -140], L = Math.hypot(S[0] - H[0], S[1] - H[1]);
  const u = [(S[0] - H[0]) / L, (S[1] - H[1]) / L], n = [u[1], -u[0]];
  const T = (t, o = 0) => [H[0] + u[0] * t + n[0] * o, H[1] + u[1] * t + n[1] * o];
  // the torso by its front and back at points along the axis: seat, hips, waist, bust, shoulder
  const rows = [[-14, 14, -24], [0, 22, -31], [24, 21, -29], [55, 17, -25], [84, 22, -24], [102, 29, -23], [119, 22, -22], [134, 13, -20]];
  const torso = limb(rows.map(([t, f, b]) => [...T(t, (f + b) / 2), f - b]), k), body = dOf(torso);
  // the swimsuit: the torso between the leg line and the neckline
  const suit = [T(6, 70), T(108, 70), T(126, -70), T(-26, -70)].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';
  const band = limb(rows.map(([t, f]) => [...T(t, f - 7), 9]), c.navyLight);
  // her head and hat, as drawn before, lifted onto a shorter neck and grown to a natural size
  const P0 = [160, -182], P1 = T(165, 3), g = 1.12;
  const head = `<g transform="matrix(${g} 0 0 ${g} ${(P1[0] - g * P0[0]).toFixed(1)} ${(P1[1] - g * P0[1]).toFixed(1)})">`;
  const at = (x, y) => [P1[0] + g * (x - P0[0]), P1[1] + g * (y - P0[1])];
  const brim = at(182, -217);
  // the near thigh, from the hip, where the swimsuit's leg line crosses it, to the knee
  const thighN = limb([[56, -36, 46], [32, -56, 41], [8, -77, 35], [-12, -95, 29], [-22, -107, 26]], k);
  return [
    // far arm, folded behind her head, the hand on the brim: fuller above the elbow, tapering to the fingers
    limb([[150, -142, 20], [184, -162, 18], [210, -177, 15.5], [215, -185, 14], [brim[0] + 15, brim[1] + 6, 11], [brim[0] + 5, brim[1] + 1.5, 7], [...brim, 3.5]], d),
    // far leg, straight along the pad: the thigh tapering to the knee, the calf resting on the pad, the foot relaxed
    limb([[64, -33, 42], [30, -31, 38], [-10, -28.5, 33], [-40, -26, 27], [-47, -25.5, 25], [-72, -25.5, 26], [-100, -23.5, 21], [-130, -21, 16], [-150, -20.5, 14]], d),
    limb([[-150, -20, 14], [-163, -26, 13.5], [-180, -31, 11], [-196, -34, 6]], d),
    // neck, under the line of the shoulders
    limb([[...T(126, 2), 26], [...T(150, 4), 24], [...at(162, -186), 22]], d),
    // torso and swimsuit
    torso,
    clip(suit, shape(body, c.navy) + clip(body, band)),
    line(`M${T(108, 19).join(' ')}L${T(147, 3).join(' ')}M${T(126, -20).join(' ')}L${T(145, -13).join(' ')}`, c.navy, 4),
    // near leg, knee up: a full thigh tapering to the knee, the calf curving behind the shin, the foot flat on the pad
    outside(suit, thighN), outside(body, thighN), outside(suit, limb([[46.4, -24.5, 16], [2, -69.7, 11], [-17, -88.5, 5]], d, 'opacity=".55"')),
    limb([[-22, -108, 25], [-38.9, -83.5, 27.5], [-58.3, -62.4, 22], [-79.8, -39.1, 15.5], [-90, -27, 14]], k),
    limb([[-32.2, -77.9, 8], [-53.7, -58.5, 6], [-77, -42, 3]], d, 'opacity=".4"'),
    limb([[-86, -20, 13], [-97, -17.5, 14], [-115, -15.5, 10.5], [-132, -14.5, 5]], k),
    head,
    shape('M146-216C140-206 140-196 146-184C154-176 170-176 178-186C184-198 184-212 178-220Z', k),
    shape('M184-222C194-206 192-184 178-176C182-190 180-204 176-216Z', c.navy),
    line('M145-187Q149-185 152-186', c.lip, 2.600),
    shape('M141-208Q148-212 154-207L176-210 176-205 158-202C156-194 144-193 141-208Z', c.navy),
    // hat
    shape('M150-228C156-250 172-258 188-250C202-242 204-230 200-216Z', c.straw), shape('M150-228C156-250 172-258 182-253C172-246 166-236 166-225Z', c.strawShade),
    shape('M150-229L201-215 200-224 153-237Z', c.white),
    // the brim about 20 in across, drawn smaller about the point her hand holds, so the hand stays on it
    about(182, -217, 0.76,
      shape('M96-206C120-226 152-234 180-226C212-218 240-198 252-176C222-196 196-206 166-212C140-216 118-212 96-206Z', c.straw) +
      shape('M96-206C118-212 140-216 166-212C196-206 222-196 252-176C220-190 192-199 164-205C140-209 118-208 96-206Z', c.strawShade)),
    '</g>',
    // near arm, resting, with the magazine open on her lap: a full upper arm, a slimmer forearm, a tapered hand
    shape('M-6-70L42-92 60-58 14-40Z', c.white), shape('M42-92L84-84 96-52 60-58Z', c.creamShade), shape('M4-68L36-82 46-64 16-50Z', c.aqua),
    limb([[146, -140, 23], [136, -109, 20], [124, -75, 17.5], [120, -62, 16.5], [108, -64, 17], [86, -68, 14.5], [58, -72, 11]], k),
    limb([[58, -72, 11], [46, -72, 10], [34, -71, 8], [22, -69, 4]], k),
    line('M64-78L66-65', c.white, 4),
  ].join('');
};

// Seen from above on an air bed, hat over her face. Head at the top. She is 350 from crown to heel; the bed under her
// is 388 by 160, so with her at 5 ft 5 in it comes out 6 ft by 2 ft 6 in (scale.js). Slim and healthy: her hips are
// about as wide as her shoulders, her thighs fuller than her calves, her upper arms fuller than her forearms.
export const floater = (c) => {
  const bed = 'M-80-171C-80-189-64-193-44-193H44C64-193 80-189 80-171V173C80 189 66 195 44 195H-44C-66 195-80 189-80 173Z';
  const bars = [-58, -19, 19, 58].map((x) => shape(`M${x - 9.7}-200H${x + 9.7}V200H${x - 9.7}Z`, c.parasol)).join('');
  return [
    shape(bed, c.white), clip(bed, bars + shape('M-80-200H-65V200H-80ZM-80-128H80V-122H-80Z', c.parasolShade, 'opacity=".4"')),
    // trailing arm, then the one behind her head
    limb([[-30, -84, 18], [-50, -70, 16], [-64, -58, 14], [-76, -44, 12.5], [-88, -26, 11.5], [-98, 0, 9], [-101, 14, 7], [-102, 24, 3.5]], c.skinCs),
    limb([[30, -86, 18], [48, -100, 16], [62, -114, 14], [64, -124, 13], [52, -140, 11.5], [40, -150, 9], [30, -155, 6.5], [24, -157, 3.5]], c.skinC),
    // legs
    limb([[-15, 28, 31], [-17, 60, 26], [-18, 100, 19], [-17.5, 122, 19.5], [-16, 150, 15], [-14, 178, 11.5], [-13.5, 188, 10.5], [-13, 197, 6]], c.skinC),
    limb([[15, 28, 31], [28, 60, 26], [35, 88, 19.5], [36, 96, 19], [28, 116, 19.5], [15, 136, 16], [2, 156, 12], [-5, 166, 10.5], [-9, 174, 6]], c.skinC),
    limb([[-22, 40, 9], [-24, 90, 6], [-22, 150, 4]], c.skinCs, 'opacity=".7"'),
    limb([[7, 46, 9], [27, 86, 6], [16, 128, 4.5]], c.skinCs, 'opacity=".7"'),
    // body
    shape('M-10-112H10L13-99C26-99 37-93 36-80C33-60 25-40 24-24C26-6 33 12 34 26C24 40-24 40-34 26C-33 12-26-6-24-24C-25-40-33-60-36-80C-37-93-26-99-13-99Z', c.skinC),
    shape('M-30-66C-14-54-7-52 0-60C7-52 14-54 30-66C27-48 24-36 23.5-24C25.5-6 31 10 31.5 24C22 36 10 42 0 45C-10 42-22 36-31.5 24C-31 10-25.5-6-23.5-24C-24-36-27-48-30-66Z', c.navy),
    line('M-28-66L-22-98M28-66L22-98', c.navy, 3.500),
    shape('M-23.5-24C-24-36-27-48-30-66C-21-59-16-57-12-55C-14-30-15 0-12 41C-20 38-27 32-31.5 24C-31 10-25.5-6-23.5-24Z', c.navyLight),
    // hat
    `<g transform="translate(-2 -132) rotate(-8)"><ellipse rx="56" ry="50" fill="${c.straw}"/><path d="M-54-14A56 50 0 0 0 30 42A60 54 0 0 1-54-14Z" fill="${c.strawShade}"/><ellipse rx="25" ry="22" fill="${c.navy}"/><ellipse cx="1" cy="-2" rx="21" ry="18" fill="${c.straw}"/><path d="M-19-6A21 18 0 0 0 10 14A26 22 0 0 1-19-6Z" fill="${c.strawShade}"/></g>`,
  ].join('');
};
