// Draws the water masks: white where there is water, black everywhere else, soft 4 px edge.
// Usage: node scripts/mask.mjs
// The points are traced by eye from the final photographs, in their own pixels. The far edge is
// the waterline, where marks on the pool wall meet their reflections. The band above it is dry wall.
import sharp from 'sharp';

const masks = {
  'hero-day': {
    size: [3000, 1883],
    far: [[-20, 1398], [0, 1395], [70, 1387], [130, 1374], [200, 1365], [300, 1350], [400, 1332], [500, 1315], [600, 1300], [680, 1286], [760, 1275], [850, 1264], [950, 1259], [1100, 1259], [1500, 1260], [1800, 1262], [2000, 1263], [2400, 1267], [2700, 1270], [3020, 1273]],
    // The near coping is out of focus, so this sits just inside the blur.
    near: [[3020, 1762], [2900, 1769], [2700, 1774], [2400, 1777], [2100, 1774], [1800, 1773], [1600, 1771], [1200, 1767], [800, 1764], [400, 1759], [100, 1757], [-20, 1757]],
  },
  'hero-portrait': {
    size: [1700, 2126],
    far: [[-20, 1492], [0, 1488], [50, 1478], [100, 1467], [150, 1456], [200, 1449], [250, 1445], [400, 1444], [850, 1444], [1100, 1446], [1300, 1449], [1500, 1452], [1720, 1454]],
    near: [[1720, 2160], [-20, 2160]],
  },
};

await Promise.all(Object.entries(masks).map(async ([name, { size: [w, h], far, near }]) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}"/><polygon fill="#fff" points="${[...far, ...near].join(' ')}"/></svg>`;
  await sharp(Buffer.from(svg)).blur(1.2).toColourspace('b-w').png({ compressionLevel: 9 }).toFile(`src/assets/photos/${name}-mask.png`);
  console.log(name, w, h);
}));
