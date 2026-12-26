// Small drawing kit. Everything is a flat shape: no outlines, form comes from a light and a shade tone.
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const f = (n) => n.toFixed(1);

const spline = (pts, i, t) => {
  const p = (k) => pts[Math.max(0, Math.min(pts.length - 1, k))];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
};

// A tapering stroke of paint through [x, y, width] points: limbs, trunks, fronds.
export const limb = (pts, fill, extra = '') => {
  const s = [];
  for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 1; t += 0.08) s.push(spline(pts, i, t));
  s.push(pts.at(-1));
  const L = [], R = [];
  s.forEach(([x, y, w], i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * w / 2, ny = ((b[0] - a[0]) / l) * w / 2;
    L.push(`${f(x + nx)} ${f(y + ny)}`); R.push(`${f(x - nx)} ${f(y - ny)}`);
  });
  const e = f(s.at(-1)[2] / 2), b = f(s[0][2] / 2);
  return `<path d="M${L.join('L')}A${e} ${e} 0 0 0 ${R.at(-1)}L${R.reverse().slice(1).join('L')}A${b} ${b} 0 0 0 ${L[0]}Z" fill="${fill}" ${extra}/>`;
};
export const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, stroke, w = 1.5, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const at = (x, y, s, body, r = 0, flip = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * flip} ${s})">${body}</g>`;
let n = 0;
export const clip = (d, body) => { const id = `c${++n}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
