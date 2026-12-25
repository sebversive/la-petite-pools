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
    // Two wall lights, painted out with calm plaster nearby: [left, top, width, height, shift right, shift down].
    heal: [[0.362, 0.268, 0.047, 0.045, -0.0888, -0.0064], [0.8, 0.257, 0.046, 0.041, 0.0561, 0.0038]],
    // Extra bare wall for the headline. All x and y values are in units of a frame 2353 wide.
    // Below the top of the wall the extra width goes into plain plaster and water. Above it,
    // the same width is spread across the planting so no single frond looks stretched.
    widen: { units: 2353, by: 460, low: [640, 1112], high: [500, 1490], edge: (x) => 345 - (x - 480) * 0.0209, keep: [40, 2540],
      shadow: { foot: [560, 921], corner: [1040, 628], right: 1120 }, deck: [921, 952] } },
  'hero-portrait': { id: 19889109, crop: [0.429, 0.382, 0.2835, 0.5316], width: 1700, ev: -0.09, warm: 0.0, yellow: 0.42,
    heal: [[0.27, 0.085, 0.14, 0.085, -0.243, -0.0093]] },
  lunch: { id: 17899338, crop: [0, 0.42, 1, 0.5], width: 2400, ev: 0.05, warm: 0.11 },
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

// Returns source x for each output x when a frame is widened between a and b.
function stretch(n, a, b, by) {
  const ease = 0.18, S = (t) => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    const m = 1 / (1 - ease);
    if (t < ease) return (m * t * t) / (2 * ease);
    if (t > 1 - ease) return 1 - (m * (1 - t) ** 2) / (2 * ease);
    return m * (t - ease / 2);
  };
  const out = new Float64Array(n + by + 1);
  for (let X = 0, x = 0; X <= n + by; X++) {
    while (x < n && x + by * S((x - a) / (b - a)) < X) x += 0.05;
    out[X] = x;
  }
  return (X) => { const i = Math.max(0, Math.min(n + by - 1, Math.floor(X))); return out[i] + (out[i + 1] - out[i]) * (X - i); };
}

// Where the wall is widened, the big shadow's edge has to stay one straight line from the deck
// to its corner. So each row is stretched in two parts, one either side of that edge.
function wallRow(o) {
  const { foot, corner, right } = o.shadow, by = o.by;
  return (X, y) => {
    const t = Math.max(0, Math.min(1, (y - corner[1]) / (foot[1] - corner[1])));
    const e = corner[0] + (foot[0] - corner[0]) * t, E = corner[0] + by + (foot[0] - corner[0] - by) * t;
    // Start clear of the agave, then move in under it.
    const s = Math.max(0, Math.min(1, (y - 670) / 130)), a = o.low[0] - 20 - 120 * s * s * (3 - 2 * s);
    if (X <= a) return X;
    if (X <= E) return a + ((X - a) * (e - a)) / (E - a);
    if (X <= right + by) return e + ((X - E) * (right - e)) / (right + by - E);
    return X - by;
  };
}

function widen({ data, info }, o) {
  const k = info.width / o.units, W = Math.round((o.keep[1] - o.keep[0]) * k), H = info.height;
  const low = stretch(o.units, ...o.low, o.by), high = stretch(o.units, ...o.high, o.by), wall = wallRow(o);
  const out = Buffer.alloc(W * H * 3);
  const px = (x, y, c) => {
    x = Math.max(0, Math.min(info.width - 1.001, x)); y = Math.max(0, Math.min(H - 1.001, y));
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = (j * info.width + i) * 3 + c, q = p + info.width * 3;
    return (data[p] * (1 - u) + data[p + 3] * u) * (1 - v) + (data[q] * (1 - u) + data[q + 3] * u) * v;
  };
  const [d0, d1] = o.deck;
  for (let X = 0; X < W; X++) {
    const U = X / k + o.keep[0], lw = low(U), xh = high(U);
    for (let Y = 0; Y < H; Y++) {
      const y = Y / k, t = Math.max(0, Math.min(1, (y - d0) / (d1 - d0))), m = t * t * (3 - 2 * t);
      const xl = m === 1 ? lw : wall(U, y) * (1 - m) + lw * m, edge = o.edge(xl), shift = o.edge(xh) - edge;
      const a = Math.max(0, Math.min(1, (y - edge) / 3 + 0.5)), d = (Y * W + X) * 3;
      for (let c = 0; c < 3; c++) out[d + c] = (a > 0 ? a * px(xl * k, Y, c) : 0) + (a < 1 ? (1 - a) * px(xh * k, Y + shift * k, c) : 0);
    }
  }
  return { data: out, info: { width: W, height: H } };
}

// Lays a clean piece of plaster over something, then bends its tone to meet the wall on all four sides.
function heal({ data, info }, X, Y, w, h, dx, dy) {
  for (let c = 0; c < 3; c++) {
    const at = (j, k) => ((Y + j) * info.width + X + k) * 3 + c, from = (j, k) => ((Y + j + dy) * info.width + X + k + dx) * 3 + c;
    // Average the rim over a few pixels so grain on the edge does not streak inward.
    const f = new Float32Array(w * h);
    const rim = (j, k) => {
      let s = 0, n = 0;
      for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { s += data[at(j + v, k + u)] - data[from(j + v, k + u)]; n++; }
      return s / n;
    };
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) if (!j || !k || j === h - 1 || k === w - 1) f[j * w + k] = rim(j, k);
    for (let n = 0; n < 900; n++) for (let j = 1; j < h - 1; j++) for (let k = 1; k < w - 1; k++) {
      const p = j * w + k;
      f[p] += 1.94 * ((f[p - 1] + f[p + 1] + f[p - w] + f[p + w]) / 4 - f[p]);
    }
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const a = Math.min(1, j / 8, k / 8, (h - 1 - j) / 8, (w - 1 - k) / 8), t = at(j, k);
      data[t] = Math.max(0, Math.min(255, data[t] * (1 - a) + (data[from(j, k)] + f[j * w + k]) * a));
    }
  }
}

async function grade(name, s, src) {
  const input = sharp(await sharp(path.join(src, `${s.id}.jpg`)).rotate().toBuffer());
  const { width: W, height: H } = await input.metadata();
  const [l, t, w, h] = s.crop;
  let { data, info } = await input
    .extract({ left: Math.round(l * W), top: Math.round(t * H), width: Math.min(Math.floor(w * W), W - Math.round(l * W)), height: Math.min(Math.floor(h * H), H - Math.round(t * H)) })
    .resize({ width: s.widen ? undefined : s.width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const [x, y, w2, h2, dx, dy] of s.heal ?? []) {
    const w3 = info.width, h3 = info.height;
    heal({ data, info }, Math.round(x * w3), Math.round(y * h3), Math.round(w2 * w3), Math.round(h2 * h3), Math.round(dx * w3), Math.round(dy * h3));
  }
  if (s.widen) {
    const w3 = widen({ data, info }, s.widen);
    ({ data, info } = await sharp(w3.data, { raw: { ...w3.info, channels: 3 } }).resize({ width: s.width }).raw().toBuffer({ resolveWithObject: true }));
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
