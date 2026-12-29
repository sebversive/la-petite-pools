// Two compositions: tall for phones up to 700 px, wide for everything else. Numbers are units of the drawing, drawn to
// true scale (scale.js): the wide pool is 16 by 10 ft across the page, the tall one 10 by 16 running away from us.
// words: right and bottom edge of the lettering in pool units. The water stays dark behind it at night.
// hush: the box behind the small sentence, where light lines stay quiet by day.
// tilt: how far the pool tips toward us; the air bed lying on it is foreshortened by the same amount. Its depth on the
// page times tilt is its real depth.
// pool: x, y, w, h of the water. shade: parasol shadow x, y, rx, ry in pool units, where the sun throws it (sun() in scenes.js); far away when it misses the pool. float: x, y, scale, turn.
export const scenes = {
  wide: { w: 2000, h: 1280, pool: [110, 486, 1190, 560], shade: [1141, 492, 292, 134], tilt: 1.33, steps: 0, words: [900, 420], hush: [40, 340, 820, 452], float: [1024, 176, 1.151, 12] },
  tall: { w: 780, h: 2290, pool: [44, 520, 692, 1054], shade: [-9e3, -9e3, 1, 1], tilt: 1.05, steps: 1, words: [692, 630], hush: [30, 455, 690, 625], float: [416, 872, 1.071, 78] },
  // The size plan, seen from straight above. 60 units to the foot, drawn at the largest size and cropped.
  plan: { w: 1200, h: 720, pool: [0, 0, 1200, 720], shade: [-9e3, -9e3, 1, 1], steps: 2, tilt: 1 },
};
