// The garden from the hero, built once and merged into one shape: limestone deck and white coping round
// The Riviera, the east steps, the parapet with a gap at the north-east corner, the lawn rising to the low
// white house, live oaks, agave, and the blue and white parasol over an empty lounger.
import * as THREE from 'three';
import { piece, tag, at, merge, twoSided, Rounded, type Look } from './geo';
import { POOL, pal } from './paint';

const { x0, z0, w: PW, d: PD, deep: DEEP } = POOL;
const X1 = x0 + PW, Z1 = z0 + PD;
export const DECK = 0.45;      // deck level; the water sits just under half a foot below
const COP = 1.1;               // coping width
export const PARASOL = new THREE.Vector3(11.6, DECK, 1.2);
export const WALL_Z = -13;     // parapet, north
export const GAP = [10.5, 13]; // the opening the children come through

const flat = (w: number, d: number, sx = 1, sz = 1) => new THREE.PlaneGeometry(w, d, sx, sz).rotateX(-Math.PI / 2);

function deck(): THREE.BufferGeometry[] {
  const L: Look = { a: 'stone', b: 'stoneB', kind: 3 };
  const W0 = -17, W1 = 17.5, S = 20, N = WALL_Z;
  const strip = (a: number, b: number, c: number, d: number) => piece(flat(b - a, d - c), L, (a + b) / 2, DECK, (c + d) / 2);
  const cx0 = x0 - COP, cx1 = X1 + COP, cz0 = z0 - COP, cz1 = Z1 + COP;
  const out = [strip(W0, W1, N, cz0), strip(W0, W1, cz1, S), strip(W0, cx0, cz0, cz1), strip(cx1, W1, cz0, cz1)];
  // the threshold through the gap in the parapet, where the children come in from the lawn
  out.push(strip(GAP[0], GAP[1], N - 1.25, N));
  // coping: a white slab all round, standing proud of the deck, its lip just over the water
  const C: Look = { a: 'coping', occ: 0 };
  const t = 0.13, y = 0.5 - t / 2;
  out.push(piece(new Rounded(PW + COP * 2, t, COP + 0.08, 2, 0.03), C, 0, y, z0 - COP / 2 + 0.04));
  out.push(piece(new Rounded(PW + COP * 2, t, COP + 0.08, 2, 0.03), C, 0, y, Z1 + COP / 2 - 0.04));
  out.push(piece(new Rounded(COP + 0.08, t, PD, 2, 0.03), C, x0 - COP / 2 + 0.04, y, 0));
  out.push(piece(new Rounded(COP + 0.08, t, PD, 2, 0.03), C, X1 + COP / 2 - 0.04, y, 0));
  return out;
}

function pool(): THREE.BufferGeometry[] {
  const top = 0.42, h = top + DEEP;
  const wall = (along: 'x' | 'z') => ({ a: '#93D4DA', kind: 5, tint: 3, stripe: (p: THREE.Vector3) => (along === 'x' ? p.x : p.z) } as Look);
  const out: THREE.BufferGeometry[] = [];
  // walls face inward; the along-wall coordinate places the waterline tiles
  out.push(at(tag(new THREE.PlaneGeometry(PW, h).translate(0, 0, 0), { ...wall('x'), stripe: (p) => p.x }), 0, top - h / 2, z0));
  out.push(at(tag(new THREE.PlaneGeometry(PW, h), { ...wall('x'), stripe: (p) => -p.x }), 0, top - h / 2, Z1, 0, Math.PI, 0));
  out.push(at(tag(new THREE.PlaneGeometry(PD, h), { ...wall('z'), stripe: (p) => -p.x }), x0, top - h / 2, 0, 0, Math.PI / 2, 0));
  out.push(at(tag(new THREE.PlaneGeometry(PD, h), { ...wall('z'), stripe: (p) => p.x }), X1, top - h / 2, 0, 0, -Math.PI / 2, 0));
  out.push(piece(flat(PW, PD), { a: '#84CDD5', kind: 5, tint: 3 }, 0, -DEEP, 0));
  // three steps across the east end, each tread a foot deep
  [0.75, 1.75, 2.75].forEach((d, i) => {
    const hh = DEEP - d;
    out.push(piece(new THREE.BoxGeometry(1, hh, PD), { a: '#A8E0E2', kind: 5, tint: 0 }, X1 - 0.5 - i, -DEEP + hh / 2, 0));
    out.push(piece(new THREE.BoxGeometry(0.12, 0.05, PD), { a: '#E8F6F2', tint: 3 }, X1 - i - 0.94, -d + 0.02, 0));
  });
  return out;
}

function walls(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const H = 1.75, T = 1, cap = { a: 'coping' } as Look, face = { a: '#F3EBDC' } as Look;
  const run = (xa: number, xb: number, za: number, zb: number) => {
    const w = xb - xa, d = zb - za;
    out.push(piece(new THREE.BoxGeometry(w, H, d), face, (xa + xb) / 2, DECK + H / 2, (za + zb) / 2));
    out.push(piece(new Rounded(w + 0.3, 0.18, d + 0.3, 2, 0.04), cap, (xa + xb) / 2, DECK + H + 0.09, (za + zb) / 2));
  };
  run(-18, GAP[0], WALL_Z - T, WALL_Z);
  run(GAP[1], 18.5, WALL_Z - T, WALL_Z);
  run(17.5, 18.5, WALL_Z, 20);
  run(-18, -17, WALL_Z, 20);
  run(-18, 18.5, 20, 21); // south: the garden is walled all round
  return out;
}

// The lawn: level with the deck's foot inside the walls, rising beyond the parapet to the house.
const rise = (z: number) => 3.8 * THREE.MathUtils.smoothstep(-z, 14, 52);
// Where the ground is for someone walking in from the lawn (north of z -30): the lawn, then a small step up
// onto the threshold through the gap and the deck.
export const groundAt = (z: number) => THREE.MathUtils.lerp(0.2 + rise(z), DECK, THREE.MathUtils.smoothstep(z, WALL_Z - 1.6, WALL_Z - 1.1));
function lawn(): THREE.BufferGeometry[] {
  const g = flat(220, 200, 110, 100);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) - 60;
    p.setZ(i, z);
    const inside = z > WALL_Z - 0.5 && z < 19 && Math.abs(x) < 18;
    p.setY(i, inside ? -6 : 0.2 + rise(z) + 0.35 * Math.sin(x * 0.05) * THREE.MathUtils.smoothstep(-z, 30, 60));
  }
  g.computeVertexNormals();
  const out = [tag(g, { a: '#B3CBA3', b: '#BDD3AC', kind: 4, tint: 2 })];
  // far hills, flat as paper
  [[-70, -150, 60, 9, 'hillFar'], [20, -170, 80, 12, 'hillFar'], [95, -140, 50, 8, 'hillFar'], [-20, -120, 46, 6, 'hill'], [60, -115, 40, 5, 'hill']].forEach(([x, z, r, h, c]) =>
    out.push(piece(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), { a: c as string, tint: 3 }, x as number, 1, z as number, 0, 0, 0, r as number, h as number, (r as number) * 0.35)));
  return out;
}

function house(): THREE.BufferGeometry[] {
  // low and white, set back on the rise and a little to the west
  const out: THREE.BufferGeometry[] = [];
  const y = 0.2 + rise(-66), cz = -66, cx = -14;
  out.push(piece(new THREE.BoxGeometry(24, 7.6, 10), { a: 'wall' }, cx, y + 3.8, cz));
  out.push(piece(new THREE.BoxGeometry(19, 5.6, 0.3), { a: 'glass', b: 'drape', kind: 1, stripe: (p) => p.x / 2.4 + 0.25 }, cx - 1, y + 3.2, cz + 5.05));
  out.push(piece(new THREE.BoxGeometry(3, 5.8, 0.6), { a: 'lime' }, cx + 7.4, y + 3.2, cz + 5.1));
  out.push(piece(new Rounded(27, 0.8, 13, 2, 0.1), { a: 'wall' }, cx, y + 8, cz + 0.6));
  out.push(piece(new THREE.BoxGeometry(3, 3.4, 3), { a: 'lime', b: 'limeB', kind: 1, stripe: (p) => p.y / 0.55 }, cx + 7.4, y + 9.3, cz - 1));
  out.push(piece(new THREE.BoxGeometry(9, 5.4, 8), { a: 'wall' }, cx + 17, y + 2.7, cz - 1));
  out.push(piece(new THREE.BoxGeometry(5.4, 3.8, 0.3), { a: 'glass', b: 'drape', kind: 1, stripe: (p) => p.x / 2.4 }, cx + 17, y + 2.4, cz + 3.05));
  out.push(piece(new Rounded(11, 0.6, 10, 2, 0.1), { a: 'wall' }, cx + 17, y + 5.7, cz - 0.6));
  return out;
}

// A live oak: a broad, drooping dome of leaf on a short leaning trunk.
function oak(x: number, z: number, s: number, seed: number): THREE.BufferGeometry[] {
  const y = 0.2 + rise(z);
  const out: THREE.BufferGeometry[] = [];
  const bark = { a: 'trunk', tint: 2 } as Look;
  out.push(piece(new THREE.CylinderGeometry(0.45, 0.75, 7, 8), bark, x, y + 3.2 * s, z, 0, 0, 0.12 * Math.sin(seed), s));
  out.push(piece(new THREE.CylinderGeometry(0.25, 0.4, 6, 6), bark, x - 2 * s, y + 5.5 * s, z, 0, 0, 0.9, s));
  out.push(piece(new THREE.CylinderGeometry(0.25, 0.4, 6, 6), bark, x + 2.2 * s, y + 5.6 * s, z, 0, 0, -0.9, s));
  const leaf = { a: 'oak', b: 'oakLight', kind: 2, tint: 2 } as Look;
  const blobs = [[0, 9.2, 0, 7.2, 3.6], [-5.5, 8, 1, 4.6, 2.8], [5.6, 8.1, -0.5, 4.8, 2.9], [-2, 8.4, 3.2, 4.6, 2.6], [2.4, 8.6, -3, 4.8, 2.8], [1.5, 10.6, 1, 4.2, 2.3]];
  blobs.forEach(([bx, by, bz, r, h], i) => {
    const g = new THREE.SphereGeometry(1, 20, 12);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setXYZ(k, p.getX(k) * (1 + p.getY(k) * 0.25), p.getY(k) * 0.55, p.getZ(k) * (1 + p.getY(k) * 0.25)); // droop and tuck under
    g.computeVertexNormals();
    out.push(piece(g, leaf, x + bx * s, y + by * s, z + bz * s, 0, seed + i, 0, r * s, h * s, r * s * 0.92));
  });
  return out;
}

function agave(x: number, z: number, s: number, pot: boolean, seed: number): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  let y = DECK;
  if (pot) {
    out.push(piece(new THREE.CylinderGeometry(0.95, 0.75, 1.5, 20), { a: 'wall' }, x, y + 0.75, z, 0, 0, 0, s));
    y += 1.4 * s;
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + seed, tilt = 0.35 + (i % 3) * 0.28;
    const g = new THREE.CylinderGeometry(0, 0.2, 2.3, 4).translate(0, 1.15, 0).scale(1, 1, 0.45);
    at(g, 0, 0, 0, 0, 0, -tilt);
    at(g, 0, 0, 0, 0, a, 0);
    out.push(piece(g, { a: i % 4 ? 'agave' : 'agaveLight', tint: 2 }, x, y, z, 0, 0, 0, s * (0.8 + (i % 4) * 0.08)));
  }
  return out;
}

function parasol(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const { x, y, z } = PARASOL;
  const steel = { a: 'navy' } as Look;
  out.push(piece(new THREE.CylinderGeometry(0.9, 1.05, 0.22, 24), steel, x, y + 0.11, z));
  out.push(piece(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 24), { a: 'navyLight' }, x, y + 0.26, z));
  out.push(piece(new THREE.CylinderGeometry(0.06, 0.06, 7.7, 8), steel, x, y + 3.85, z));
  // the canopy: sixteen panels sagging between their ribs, then a scalloped valance
  const R = 3.9, top = y + 7.75, seg = 128, rings = 8;
  const pts: number[] = [], idx: number[] = [];
  const hgt = (r: number, th: number) => top - 1.05 * (r / R) ** 1.45 - 0.09 * (r / R) * (1 - Math.abs(Math.cos(th * 8)));
  for (let j = 0; j <= rings + 2; j++) {
    for (let i = 0; i <= seg; i++) {
      const th = (i / seg) * Math.PI * 2;
      let r: number, yy: number;
      if (j <= rings) { r = (R * j) / rings; yy = hgt(r, th); }
      else {
        r = R + 0.02 * (j - rings);
        const drop = j === rings + 1 ? 0.18 : 0.34 + 0.0 - 0.22 * Math.sin(Math.PI * (((th * 16) / (Math.PI * 2)) % 1));
        yy = hgt(R, th) - drop;
      }
      pts.push(x + Math.cos(th) * r, yy, z + Math.sin(th) * r);
    }
  }
  for (let j = 0; j < rings + 2; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const canopy = tag(g, { a: 'parasol', b: 'white', kind: 1, stripe: (p) => ((Math.atan2(p.z - z, p.x - x) / (Math.PI * 2)) * 8 + 8.25) });
  out.push(twoSided(canopy));
  out.push(piece(new THREE.SphereGeometry(0.16, 12, 8), { a: 'white' }, x, top + 0.08, z));
  return out;
}

function lounger(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const x = 13.4, z = 4.4, y = DECK;
  const cushion = { a: 'white', b: 'parasol', kind: 1, stripe: (p: THREE.Vector3) => p.z / 0.42 } as Look;
  const steel = { a: 'navy' } as Look;
  out.push(piece(new Rounded(4.2, 0.28, 2, 2, 0.1), cushion, x - 0.7, y + 1.05, z));
  out.push(piece(new Rounded(2.1, 0.28, 2, 2, 0.1), cushion, x + 2.05, y + 1.65, z, 0, 0, 0.75));
  for (const [lx, lz] of [[-2.6, -0.85], [-2.6, 0.85], [1.4, -0.85], [1.4, 0.85]]) out.push(piece(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 6), steel, x + lx, y + 0.47, z + lz));
  out.push(piece(new THREE.BoxGeometry(4.4, 0.08, 0.08), steel, x - 0.6, y + 0.9, z - 0.95));
  out.push(piece(new THREE.BoxGeometry(4.4, 0.08, 0.08), steel, x - 0.6, y + 0.9, z + 0.95));
  // a small table with the lemonade
  const tx = 15.6, tz = 6.6;
  out.push(piece(new THREE.CylinderGeometry(0.6, 0.7, 0.1, 18), steel, tx, y + 0.05, tz));
  out.push(piece(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), steel, tx, y + 1.1, tz));
  out.push(piece(new THREE.CylinderGeometry(1.0, 1.0, 0.09, 24), { a: 'white' }, tx, y + 2.25, tz));
  out.push(piece(new THREE.CylinderGeometry(0.26, 0.3, 0.5, 14), { a: '#F3DE84' }, tx - 0.25, y + 2.55, tz));
  out.push(piece(new THREE.CylinderGeometry(0.27, 0.27, 0.22, 14), { a: 'aqua' }, tx - 0.25, y + 2.9, tz));
  out.push(piece(new THREE.CylinderGeometry(0.13, 0.12, 0.34, 10), { a: '#F3DE84' }, tx + 0.4, y + 2.47, tz + 0.2));
  return out;
}

// Everything that never moves, as one shape. Also returned: the parts that cast the static shadows.
export function buildWorld() {
  const parts = [...deck(), ...pool(), ...walls(), ...lawn(), ...house(), ...parasol(), ...lounger(),
    ...oak(-44, -56, 1.35, 1), ...oak(-24, -76, 1.2, 2), ...oak(24, -70, 1.4, 3), ...oak(46, -50, 1.3, 4), ...oak(28, -6, 1, 5), ...oak(-30, -2, 0.95, 6), ...oak(6, -84, 1.2, 7),
    ...oak(-6, 33, 1.15, 8), ...oak(22, 31, 1, 9),
    ...agave(-14.6, -10.6, 1, true, 0), ...agave(-11.8, -11.6, 0.8, false, 1), ...agave(15.6, 12.2, 1.1, true, 2)];
  return merge(parts);
}
export { pal };
