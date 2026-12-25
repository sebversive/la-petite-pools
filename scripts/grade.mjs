// Crops and grades the stand-in photographs so they read as one roll of film.
// Usage: node scripts/grade.mjs <folder of originals named <pexels id>.jpg> [name ...]
import sharp from 'sharp';
import path from 'node:path';

const OUT = 'src/assets/photos';
// yellow: how far to quiet acid yellow-green foliage.
// crop is [left, top, width, height] as fractions of the original.
// ev: exposure in stops. warm: white balance, positive is warmer. sat: per-photo trim.
const shots = {
  'hero-day': { id: 19889109, crop: [0.225, 0.225, 0.775, 0.775], width: 3000, ev: 0.04, warm: 0.0, yellow: 0.42,
    // Two wall lights, painted out with the plaster just below them: [left, top, width, height, shift down].
    heal: [[0.362, 0.268, 0.047, 0.045, 0.048], [0.8, 0.257, 0.046, 0.041, 0.045]] },
  'hero-portrait': { id: 19889109, crop: [0.558, 0.219, 0.4166, 0.781], width: 2000, ev: 0.04, warm: 0.0, yellow: 0.42 },
  lunch: { id: 17899338, crop: [0, 0.42, 1, 0.5], width: 2400, ev: 0.05, warm: 0.075 },
  dog: { id: 3788365, crop: [0.04, 0.1, 0.92, 0.8625], width: 1800, ev: 0.22, warm: 0.05 },
  overhead: { id: 8839767, crop: [0.1, 0.24, 0.88, 0.66], width: 1800, ev: 0.12, warm: 0.0 },
  tile: { id: 20329466, crop: [0.22, 0, 0.533, 1], width: 1600, ev: 0.12, warm: 0.02 },
  'side-yard': { id: 4906506, crop: [0, 0.13, 1, 0.833], width: 1800, ev: 0.05, warm: 0.03 },
  still: { id: 2736543, crop: [0, 0, 1, 1], width: 2400, ev: 0.12, warm: 0.02 },
};

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const hueNear = (h, c, w) => { let d = Math.abs(h - c); if (d > 180) d = 360 - d; return d >= w ? 0 : 1 - d / w; };
// Film curve: lifted blacks, a little mid contrast, soft shoulder.
const curve = Array.from({ length: 1025 }, (_, i) => {
  const x = i / 1024;
  const s = x * x * (3 - 2 * x);
  return 0.035 + 0.935 * (x * 0.62 + s * 0.38);
});
const tone = (v) => curve[Math.round(clamp(v) * 1024)];

let seed = 1970;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

async function grade(name, s, src) {
  const input = sharp(await sharp(path.join(src, `${s.id}.jpg`)).rotate().toBuffer());
  const { width: W, height: H } = await input.metadata();
  const [l, t, w, h] = s.crop;
  const { data, info } = await input
    .extract({ left: Math.round(l * W), top: Math.round(t * H), width: Math.min(Math.floor(w * W), W - Math.round(l * W)), height: Math.min(Math.floor(h * H), H - Math.round(t * H)) })
    .resize({ width: s.width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const [x, y, w2, h2, d] of s.heal ?? []) {
    const X = Math.round(x * info.width), Y = Math.round(y * info.height), w3 = Math.round(w2 * info.width), h3 = Math.round(h2 * info.height), D = Math.round(d * info.height), f = 14;
    for (let j = 0; j < h3; j++) for (let k = 0; k < w3; k++) {
      const a = Math.min(1, j / f, k / f, (h3 - 1 - j) / f, (w3 - 1 - k) / f);
      const to = ((Y + j) * info.width + X + k) * 3, from = ((Y + j + D) * info.width + X + k) * 3;
      for (let c = 0; c < 3; c++) data[to + c] = data[to + c] * (1 - a) + data[from + c] * a;
    }
  }
  const gain = 2 ** s.ev;
  let g = 0;
  for (let i = 0; i < data.length; i += 3) {
    let r = tone((data[i] / 255) * gain * (1 + s.warm));
    let gr = tone((data[i + 1] / 255) * gain);
    let b = tone((data[i + 2] / 255) * gain * (1 - s.warm));
    const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), c = mx - mn;
    const y = 0.299 * r + 0.587 * gr + 0.114 * b;
    if (c > 0.004) {
      let hue = mx === r ? ((gr - b) / c) % 6 : mx === gr ? (b - r) / c + 2 : (r - gr) / c + 4;
      hue = (hue * 60 + 360) % 360;
      const green = hueNear(hue, 110, 55), blue = hueNear(hue, 222, 45), violet = hueNear(hue, 270, 45);
      // Greens go olive and quiet. Blues lean to turquoise. Violet casts go to parasol blue.
      const sat = (s.sat ?? 1) * (0.98 - 0.36 * green - 0.1 * blue - 0.35 * violet - (s.yellow ?? 0) * hueNear(hue, 62, 32));
      r = y + (r - y) * sat + 0.05 * green * c - 0.10 * violet * c - 0.06 * blue * c;
      gr = y + (gr - y) * sat + 0.13 * blue * c + 0.14 * violet * c;
      b = y + (b - y) * sat - 0.08 * green * c - 0.05 * blue * c;
    }
    // Split tone: navy in the shadows, cream in the highlights.
    const lo = (1 - y) * (1 - y) * 0.035, hi = y * y * 0.03;
    r += hi * 0.7 - lo * 0.8; gr += hi * 0.35 + lo * 0.15; b += lo * 0.9 - hi * 1.5;
    // Fine grain, strongest in the mids.
    g = g * 0.35 + (rnd() - 0.5) * 0.65;
    const n = g * 0.055 * (0.35 + 2.6 * y * (1 - y));
    data[i] = clamp(r + n) * 255; data[i + 1] = clamp(gr + n) * 255; data[i + 2] = clamp(b + n) * 255;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toFile(path.join(OUT, `${name}.jpg`));
  console.log(name, info.width, info.height, (info.width / info.height).toFixed(3));
}

const [src, ...only] = process.argv.slice(2);
await Promise.all(Object.entries(shots).filter(([n]) => !only.length || only.includes(n)).map(([n, s]) => grade(n, s, src)));
