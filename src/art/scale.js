// True scale. Every painting picks how many of its units make a foot (ft below) and draws people, floats and
// furniture from these real sizes, so a woman is always 5 ft 5 in against a 10 by 16 pool. Read by the paintings
// and the page at build time only: the browser never loads this file.

// Real sizes, in feet.
export const real = {
  woman: 65 / 12,        // 5 ft 5 in
  wall: 1.5,             // the pool wall's top, above the lawn: a seat's height, so a seated woman's hips are level with it
  coping: 1,             // the coping's width
  bed: [6, 2.5],         // the air bed
  parasol: 8,            // across the canopy
  canopy: 7,             // the canopy's hub above the ground
  lounger: 6.5,          // flat length
  table: 29 / 12,        // the bistro table, to its top
  side: [1.75, 1.4],     // the side table: height, top across
  jug: 0.8,              // the lemonade jug
  dog: 2.5,              // Biscuit, nose to tail
  fence: 6,
};

// What each drawing measures at scale 1, in its own units, taken from its outline in figures.js, scenery.js and
// spread.js. A seated woman is measured by her sitting height (crown to seat, 166), which is 0.52 of standing height.
export const drawn = {
  sitter: 166 / 0.52,    // her standing height
  floater: 350,          // crown to heel, lying on the bed
  bed: [388, 160],       // the air bed under her
  lounger: 530,          // seat and raised back, end to end
  table: 126,            // the bistro table's top above its foot
  dachshund: 151,        // nose to tail, from above
  dog: 500,              // nose to tail, lying on his side
};

// Units of each drawing to the foot. Hero, wide: the pool's 16 ft is 1190 across. Phone: its 10 ft is 692 across.
// The table: 56. The dog, close in: 100. Side yard: from straight above, 36 to the foot. The plan in the menu: 60.
export const ft = { wide: 1190 / 16, tall: 692 / 10, table: 56, dog: 100, yard: 36, plan: 60 };

// The scale to draw a figure at so that it comes out its real size in a painting of ft units to the foot.
export const fit = (unitsPerFoot, realFeet, drawnUnits) => (unitsPerFoot * realFeet) / drawnUnits;
