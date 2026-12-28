// Two compositions: tall for phones up to 700 px, wide for everything else. Numbers are units of the drawing.
// words: right and bottom edge of the lettering in pool units. The water stays dark behind it at night.
// hush: the box behind the small sentence, where light lines stay quiet by day.
// tilt: how far the pool tips toward us; the air bed lying on it is foreshortened by the same amount.
// pool: x, y, w, h of the water. shade: parasol shadow x, y, rx, ry in pool units, where the sun throws it (sun() in scenes.js); far away when it misses the pool. float: x, y, scale, turn.
export const scenes = {
  wide: { w: 2000, h: 1220, pool: [110, 486, 1190, 560], shade: [1291, 448, 260, 120], tilt: 1.45, steps: 0, words: [900, 420], hush: [40, 340, 820, 452], float: [1010, 300, 0.78, -62] },
  tall: { w: 780, h: 2020, pool: [44, 520, 692, 1040], shade: [-9e3, -9e3, 1, 1], tilt: 1.45, steps: 1, words: [692, 630], hush: [30, 455, 690, 625], float: [470, 830, 0.68, 60] },
  // The size plan, seen from straight above. 60 units to the foot, drawn at the largest size and cropped.
  plan: { w: 1200, h: 720, pool: [0, 0, 1200, 720], shade: [-9e3, -9e3, 1, 1], steps: 2, tilt: 1 },
};
