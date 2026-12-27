import { limb, shape, line, clip, rng } from './brush.js';

const blob = (x, y, rx, ry, r, k = 9) => {
  const p = Array.from({ length: k }, (_, i) => { const a = (i / k) * 6.283, s = 0.8 + r() * 0.36; return [x + Math.cos(a) * rx * s, y + Math.sin(a) * ry * s]; });
  const m = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${m(p[k - 1], p[0])}` + p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m(q, p[(i + 1) % k])}`).join('') + 'Z';
};

// Live oak: a broad dome that droops nearly to the ground, on a short thick trunk that divides low.
export const oak = (c, seed = 3, w = 420, h = 250) => {
  const r = rng(seed), tuft = (x, y, s) => [x * w * 0.5 + (r() - 0.5) * 14, -h * y + (r() - 0.5) * 8, s * w * 0.22 * (0.9 + r() * 0.25), s * h * 0.24 * (0.9 + r() * 0.25)];
  const behind = [[-0.8, 0.42, 0.9], [-0.5, 0.5, 1], [-0.14, 0.52, 1.1], [0.2, 0.52, 1.1], [0.54, 0.5, 1], [0.82, 0.4, 0.9], [0.02, 0.7, 1.4]].map((t) => tuft(...t));
  const crown = [[-0.9, 0.38, 0.62], [0.92, 0.36, 0.62], [-0.72, 0.54, 0.9], [0.74, 0.53, 0.92], [-0.44, 0.66, 1], [0.46, 0.66, 1.02], [-0.16, 0.76, 1.05], [0.16, 0.79, 1.08], [-0.32, 0.52, 0.72], [0.28, 0.54, 0.76]].map((t) => tuft(...t));
  // Leaves break up the edge of each mass. Sun is on the right.
  const leaves = (list, n, fill, on) => list.map(([x, y, rx, ry]) => Array.from({ length: n }, () => {
    const a = on ? -2.3 + r() * 2.6 : r() * 6.283, q = on ? 0.35 + 0.62 * Math.sqrt(r()) : 0.86 + r() * 0.2, px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q;
    return `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(2.6 + r() * 4).toFixed(1)}" ry="${(1.6 + r() * 1.8).toFixed(1)}" transform="rotate(${(-50 + r() * 70).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${fill}"/>`;
  }).join('')).join('');
  const mass = (list, fill, dx, dy, k) => list.map(([x, y, rx, ry]) => shape(blob(x + dx, y + dy, rx * k, ry * k, r, 11), fill)).join('');
  const W = w * 0.5;
  return [
    mass(behind, c.oakDark, 0, 0, 1), leaves(behind, 34, c.oakDark),
    limb([[-3, 3, 46], [-4, -22, 34], [-30, -58, 24], [-W * 0.4, -84, 17], [-W * 0.62, -92, 11], [-W * 0.84, -80, 5]], c.trunk),
    limb([[5, 3, 40], [6, -26, 30], [34, -66, 21], [W * 0.38, -80, 16], [W * 0.6, -100, 10], [W * 0.82, -92, 5]], c.trunk),
    limb([[-2, -30, 26], [-10, -84, 17], [-34, -128, 11], [-46, -160, 6]], c.trunk), limb([[6, -36, 22], [22, -96, 14], [16, -140, 9]], c.trunk),
    limb([[15, 0, 8], [16, -28, 7], [42, -66, 5], [W * 0.38, -80, 4], [W * 0.56, -98, 2]], c.trunkLight), limb([[0, -50, 5], [-5, -84, 4], [-26, -124, 2]], c.trunkLight),
    crown.map((t) => mass([t], c.oakDark, -6, 7, 1) + mass([t], c.oak, 1, -1, 0.94) + leaves([t], 26, c.oak) + leaves([t], 34, c.oakLight, 1)).join(''),
  ].join('');
};

// Live oak from straight above: lumpy masses, the shade side to the lower left, sunlit leaves to the upper right. Centre at 0,0.
export const crown = (c, seed = 5, R = 140) => {
  const r = rng(seed), tufts = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283 + r() * 0.4, d = R * (0.5 + r() * 0.12); return [Math.cos(a) * d, Math.sin(a) * d, R * (0.42 + r() * 0.1)]; }).concat([[0, 0, R * 0.55]]);
  const leaf = (x, y, fill) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(2.6 + r() * 4).toFixed(1)}" ry="${(1.6 + r() * 1.8).toFixed(1)}" transform="rotate(${(-50 + r() * 70).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${fill}"/>`;
  return [
    tufts.map(([x, y, t]) => shape(blob(x - 8, y + 8, t, t, r, 11), c.oakDark)).join(''),
    tufts.map(([x, y, t]) => shape(blob(x + 2, y - 2, t * 0.9, t * 0.9, r, 11), c.oak)).join(''),
    tufts.map(([x, y, t]) => Array.from({ length: 22 }, () => { const a = -2.4 + r() * 2.4, q = 0.35 + 0.55 * Math.sqrt(r()); return leaf(x + 2 + Math.cos(a) * t * q, y - 2 + Math.sin(a) * t * q, c.oakLight); }).join('')).join(''),
    tufts.map(([x, y, t]) => Array.from({ length: 10 }, () => { const a = r() * 6.283; return leaf(x + Math.cos(a) * t * 0.95, y + Math.sin(a) * t * 0.95, c.oakDark); }).join('')).join(''),
  ].join('');
};

// Agave from straight above: blades all the way round. Centre at 0,0.
export const rosette = (c, seed = 1, n = 11, R = 60) => {
  const r = rng(seed), blade = (a, L) => `<g transform="rotate(${a.toFixed(1)})">${shape(`M-7 0C-15-${L * 0.4} -10-${L * 0.75} 0-${L}C1-${L * 0.6} 0-${L * 0.3} 0 0Z`, c.agaveDark)}${shape(`M7 0C15-${L * 0.4} 10-${L * 0.75} 0-${L}C-1-${L * 0.6} 0-${L * 0.3} 0 0Z`, c.agave)}</g>`;
  return [...Array.from({ length: n }, (_, i) => blade((i / n) * 360 + r() * 12, R * (0.9 + r() * 0.15))), ...Array.from({ length: n - 4 }, (_, i) => blade(((i + 0.5) / (n - 4)) * 360 + r() * 12, R * (0.55 + r() * 0.1)))].join('');
};

// Agave: blades with one light face and one dark. Base at 0,0.
export const agave = (c, seed = 1, n = 15) => {
  const r = rng(seed), blades = Array.from({ length: n }, (_, i) => ({ a: -84 + (168 * i) / (n - 1) + (r() - 0.5) * 7, l: 96 + r() * 26 })).sort((p, q) => Math.abs(q.a) - Math.abs(p.a));
  const order = [...blades.filter((_, i) => i % 2 === 0), ...blades.filter((_, i) => i % 2)];
  return order.map(({ a, l }, i) => {
    const k = i < n / 2 ? 1.08 : 0.84, L = l * k, b = a * 0.12;
    return `<g transform="rotate(${a.toFixed(1)})">${shape(`M-8 0C-19-${L * 0.36} -14-${L * 0.68} ${b} -${L}C1-${L * 0.6} 0-${L * 0.3} 0 0Z`, c.agaveDark)}${shape(`M8 0C19-${L * 0.36} 14-${L * 0.68} ${b} -${L}C1-${L * 0.6} 0-${L * 0.3} 0 0Z`, c.agave)}${line(`M12-${L * 0.3}C13-${L * 0.55} 9-${L * 0.76} ${b} -${L}`, c.agaveLight, 1.8)}</g>`;
  }).join('');
};

// The brand's parasol, from a little above. Hub at 0,0, about 2 R wide. With a pole, it stands on a round iron base.
export const parasol = (c, R = 300, pole = 420) => {
  const n = 18, ry = 0.3, tilt = -9, rad = Math.PI / 180, apex = [R * 0.04, -R * 0.5];
  // Rim points front to back; the top sheet is drawn panel by panel from the apex.
  const rim = (t) => [Math.cos(t) * R, Math.sin(t) * R * ry];
  const panels = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI, m = (a + b) / 2;
    return { a, b, m, z: Math.sin(m), i };
  }).sort((p, q) => p.z - q.z);
  const sheet = ({ a, b, m, z, i }) => {
    const A = rim(a), B = rim(b), bow = (p) => `${(apex[0] + (p[0] - apex[0]) * 0.62).toFixed(1)} ${(apex[1] + (p[1] - apex[1]) * 0.36 - R * 0.035).toFixed(1)}`;
    const dip = R * 0.075 * Math.min(1, Math.max(0, z * 2.5)), scal = Array.from({ length: 2 }, (_, k) => { const t0 = a + ((b - a) * k) / 2, t1 = a + ((b - a) * (k + 1)) / 2, q = rim((t0 + t1) / 2), e = rim(t1); return `Q${q[0].toFixed(1)} ${(q[1] + dip).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`; }).join('');
    const d = `M${apex}Q${bow(A)} ${A.map((v) => v.toFixed(1))}${scal}Q${bow(B)} ${apex}Z`;
    const blue = i % 2, left = Math.cos(m) < -0.25;
    return shape(d, blue ? (left ? c.parasolShade : c.parasol) : left ? c.creamShade : c.white);
  };
  const U = R * 0.95, under = `M${-U} 4A${U} ${U * ry} 0 0 1 ${U} 4A${U} ${U * ry} 0 0 1 ${-U} 4Z`;
  // The scalloped edging from the brand's own parasol, hung just below the stripes.
  // Scallops flatten toward the sides, where the edge turns away from us.
  const trim = Array.from({ length: n * 2 }, (_, i) => { const p = rim((i / (n * 2)) * 2 * Math.PI), q = rim(((i + 0.5) / (n * 2)) * 2 * Math.PI), e = rim(((i + 1) / (n * 2)) * 2 * Math.PI), k = Math.min(1, Math.sin(((i + 0.5) / n) * Math.PI) * 2.5), y = R * 0.04 * k; return k < 0.12 ? '' : shape(`M${p[0]} ${p[1] - 8}V${p[1] + y}Q${q[0]} ${q[1] + R * 0.075 * k + y} ${e[0]} ${e[1] + y}V${e[1] - 8}Z`, c.aqua); }).join('');
  return [
    limb([[0, -R * 0.2, 9], [0, pole, 9]], c.navy),
    pole ? `<ellipse cx="0" cy="${pole}" rx="38" ry="10" fill="${c.navy}"/><ellipse cx="0" cy="${pole - 3}" rx="30" ry="7" fill="${c.navyLight}"/>` + limb([[0, pole - 22, 13], [0, pole - 4, 13]], c.navy) : '',
    `<g transform="rotate(${tilt})">`, shape(under, c.navyLight), panels.filter((p) => p.z < 0).map(sheet).join(''), trim, panels.filter((p) => p.z >= 0).map(sheet).join(''),
    limb([[apex[0], apex[1] + 6, 9], [apex[0], apex[1] - 14, 5]], c.navy), '</g>',
  ].join('');
};

// Low white house: one long roof, glass, and a wall of coursed stone. Ground at y = 0.
export const house = (c, w = 860, h = 118) => {
  const r = rng(9), ch = w * 0.24, cw = w * 0.13, out = [];
  out.push(shape(`M${w * 0.05} ${-h * 0.8}H${w * 0.97}V0H${w * 0.05}Z`, c.room));
  const bays = 9, x0 = w * 0.05, bw = (w * 0.92) / bays;
  for (let i = 0; i < bays; i++) {
    const x = x0 + i * bw;
    out.push(shape(`M${x} ${-h * 0.72}h${bw}V-6h${-bw}Z`, i % 3 === 1 ? c.glassDeep : c.glass));
    if (i % 3 !== 1) out.push([0, 1, 2, 3].map((k) => shape(`M${x + 3 + k * 8} ${-h * 0.72}h5l2 ${h * 0.72 - 6}h-7Z`, c.drape)).join(''));
    else out.push(shape(`M${x} ${-h * 0.2}l${bw * 0.7} ${-h * 0.52}h${bw * 0.3}L${x + bw * 0.3} -6h${-bw * 0.3}Z`, c.glass, 'opacity=".6"'));
    out.push(line(`M${x} ${-h * 0.74}V-4`, c.wall, 3));
  }
  // white wall at one end, stone at the other
  out.push(shape(`M${w * 0.74} ${-h * 0.76}H${w * 0.97}V0H${w * 0.74}Z`, c.wall), shape(`M${w * 0.74} ${-h * 0.76}H${w * 0.97}V${-h * 0.58}L${w * 0.74} ${-h * 0.5}Z`, c.wallShade));
  out.push(shape(`M${w * 0.83} ${-h * 0.46}h${w * 0.05}V0h${-w * 0.05}Z`, c.parasol));
  const stone = [shape(`M${ch - 4} ${-h * 1.32}h${cw + 8}V0H${ch - 4}Z`, c.lime)];
  for (let y = 0, k = 0; y < h * 1.36; y += 11, k++) for (let x = ch - 30 + (k % 2) * 14; x < ch + cw + 20;) { const s = 18 + r() * 26; stone.push(shape(`M${x} ${-y - 10}h${s - 2}v9h${-s + 2}Z`, [c.lime, c.limeB, c.limeC, c.limeC][Math.floor(r() * 4)])); x += s; }
  // roof slab, lit edge, dark soffit
  out.push(shape(`M0 ${-h * 0.86}H${w}V${-h * 0.75}H${w * 0.03}Z`, c.soffit), shape(`M${-w * 0.02} ${-h}H${w * 1.02}V${-h * 0.85}H${-w * 0.02}Z`, c.wall), shape(`M${-w * 0.02} ${-h * 0.88}H${w * 1.02}V${-h * 0.85}H${-w * 0.02}Z`, c.wallShade));
  out.push(clip(`M${ch} ${-h * 1.3}h${cw}V0h${-cw}Z`, stone.join('') + shape(`M${ch} ${-h * 1.4}h${cw * 0.16}V0h${-cw * 0.16}Z`, c.shadow, `opacity="${c.shadowO * 0.6}"`)));
  out.push(shape(`M${-w * 0.03} -6H${w * 1.03}V2H${-w * 0.03}Z`, c.copingShade));
  return out.join('');
};

// Big stone slabs, laid in courses. No two quite the same color.
// flat: seen from straight above, so every course is the same depth.
export const paving = (c, x, y, w, h, seed = 5, sh = 74, flat = false) => {
  const r = rng(seed), out = [shape(`M${x} ${y}h${w}v${h}h${-w}Z`, c.joint)];
  for (let j = 0, yy = y; yy < y + h; j++) {
    const rowH = flat ? sh : sh * (0.45 + 0.55 * Math.min(1, (yy - y + 40) / 260));
    for (let xx = x - r() * 160; xx < x + w;) { const s = 130 + r() * 170; out.push(shape(`M${xx.toFixed(1)} ${yy.toFixed(1)}h${(s - 2.6).toFixed(1)}v${(rowH - 2.4).toFixed(1)}h${(-s + 2.6).toFixed(1)}Z`, [c.stone, c.stone, c.stoneB, c.stoneC][Math.floor(r() * 4)])); xx += s; }
    yy += rowH;
  }
  return out.join('');
};

// Lemonade, in a jug and a tumbler. Used on both tables.
export const jug = (c) => [
  shape('M-24-116H-2L2-74C2-66-28-66-28-74Z', c.aqua, 'opacity=".9"'), shape('M-26-100H0L2-74C2-66-28-66-28-74Z', c.lemon, 'opacity=".7"'), line('M0-108C16-108 16-84 2-84', c.aqua, 4),
  `<circle cx="-15" cy="-86" r="7.5" fill="${c.white}"/><circle cx="-15" cy="-86" r="5.5" fill="${c.lemon}"/><circle cx="-7" cy="-77" r="5.5" fill="${c.white}"/><circle cx="-7" cy="-77" r="4" fill="${c.lemon}"/>`,
].join('');
export const tumbler = (c) => shape('M-8-28H8L6 0H-6Z', c.aqua) + shape('M-7.3-18H7.3L6 0H-6Z', c.lemon, 'opacity=".7"') + `<circle cx="6" cy="-27" r="4" fill="${c.lemon}"/>`;
// Side table: a jug of lemonade, and one glass too few.
export const table = (c) => [
  line('M0-62V0M-20 0H20', c.navy, 4), `<ellipse cy="-64" rx="46" ry="10" fill="${c.wallShade}"/><ellipse cy="-67" rx="46" ry="10" fill="${c.white}"/>`,
  jug(c), `<g transform="translate(24 -68)">${tumbler(c)}</g>`,
].join('');
