// The back yard from the paintings, built once and merged into one shape: The Riviera standing partly above the
// lawn, its white coping a seat's height up, a cedar sun deck along the east side with the parasol and the empty
// lounger, a cedar privacy fence on three sides, her own house across the fourth, the south, with its back door open,
// live oaks, agave, and the neighbors' gable roofs over the fence.
import * as THREE from 'three';
import { piece, tag, at, merge, twoSided, Rounded, type Look } from './geo';
import { POOL, pal } from './paint';

const { x0, z0, w: PW, d: PD, deep: DEEP } = POOL;
const X1 = x0 + PW, Z1 = z0 + PD;
export const DECK = 0.45;      // the sun deck, level with the foot of the coping; the water sits just under half a foot below
export const LAWN = -1.05;     // the lawn: the coping stands a seat's height, about 18 inches, above it
const COP = 1;                 // coping width: 12 in
export const PARASOL = new THREE.Vector3(11.6, DECK, 1.2);
export const WALL_Z = -13;     // the fence, north
const YARD = { w: -17, e: 17.5, s: 20, top: 4.95 }; // inside of the fence, west and east; the back of her house, south; the fence top, 6 ft above the lawn
// Her back door, in the back wall of the house, near its west end, with a low step in front: where her children run out.
export const DOOR = { x: -13, z: YARD.s, w: 3, h: 6.8, step: 0.24 };
const NW_STEPS = [-11.9, -9.1];  // two steps up onto the deck at its north-west corner, where the children come up off the lawn
const EAST = X1 + COP, DECK_S = 14; // the deck runs from the coping to the east fence, and south to here

const flat = (w: number, d: number, sx = 1, sz = 1) => new THREE.PlaneGeometry(w, d, sx, sz).rotateX(-Math.PI / 2);

function deck(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const N = WALL_Z, S = YARD.s;
  const strip = (a: number, b: number, c: number, d: number, y: number, look: Look) => piece(flat(b - a, d - c), look, (a + b) / 2, y, (c + d) / 2);
  // The pool's own wall, standing out of the lawn under the coping. Its outer faces sit just inside the coping's edge.
  const rx0 = x0 - COP + 0.08, rx1 = EAST - 0.08, rz0 = z0 - COP + 0.08, rz1 = Z1 + COP - 0.08;
  // The lawn inside the fence, in strips round the pool so nothing lies across the water seen from below.
  const grass: Look = { a: '#B3CBA3', b: '#BDD3AC', kind: 4, tint: 2 };
  out.push(strip(YARD.w, EAST, N, rz0, LAWN, grass), strip(YARD.w, EAST, rz1, S, LAWN, grass), strip(YARD.w, rx0, rz0, rz1, LAWN, grass), strip(EAST, YARD.e, DECK_S, S, LAWN, grass));
  const face: Look = { a: 'face' }, top = 0.37, wh = top - LAWN, wy = (top + LAWN) / 2;
  const wall = (xa: number, xb: number, za: number, zb: number) => out.push(piece(new THREE.BoxGeometry(xb - xa, wh, zb - za), face, (xa + xb) / 2, wy, (za + zb) / 2));
  wall(rx0, rx1, rz0, z0 - 0.05); wall(rx0, rx1, Z1 + 0.05, rz1); wall(rx0, x0 - 0.05, z0 - 0.05, Z1 + 0.05);
  // The sun deck: cedar boards running north and south on top, boards laid flat round its open sides.
  const wood: Look = { a: 'wood', b: 'woodB', kind: 1, tint: 1, stripe: (p, n) => (Math.abs(n.y) > 0.5 ? p.x / 0.46 : p.y / 0.5) };
  const slab = (xa: number, xb: number, ya: number, yb: number, za: number, zb: number) =>
    out.push(tag(new THREE.BoxGeometry(xb - xa, yb - ya, zb - za).translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2), wood));
  slab(EAST, YARD.e, LAWN, DECK, N, DECK_S);
  // two steps down to the lawn on its west side, south of the pool
  slab(EAST - 0.6, EAST, LAWN, DECK - 0.5, 8.6, 11.4);
  slab(EAST - 1.2, EAST - 0.6, LAWN, DECK - 1, 8.6, 11.4);
  // and two more at its north-west corner, off the lawn north of the pool
  slab(EAST - 0.6, EAST, LAWN, DECK - 0.5, NW_STEPS[0], NW_STEPS[1]);
  slab(EAST - 1.2, EAST - 0.6, LAWN, DECK - 1, NW_STEPS[0], NW_STEPS[1]);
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

// The privacy fence: dog-eared cedar boards on the line of the yard, posts and two rails on our side, north, west and
// east. Her house closes the south side.
function fence(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const T = 0.07, BW = 0.5, H = YARD.top - LAWN, N = WALL_Z;
  const board = (h: number) => new THREE.ExtrudeGeometry(new THREE.Shape([0, 0, 0.24, 0, 0.24, h - 0.09, 0.15, h, -0.15, h, -0.24, h - 0.09, -0.24, 0].reduce<THREE.Vector2[]>((a, v, i, l) => (i % 2 ? a : [...a, new THREE.Vector2(v, l[i + 1])]), [])), { depth: T, bevelEnabled: false }).translate(0, 0, -T / 2);
  const tall = board(H);
  const tones = ['wood', 'wood', 'woodB', 'wood', 'woodLight', 'wood', 'woodB', 'wood'];
  const tone = (i: number) => ({ a: tones[(i * 5 + (i >> 2)) % tones.length], tint: 1 } as Look);
  let n = 0;
  // a run of boards from a to b along x (ry 0) or z (ry a quarter turn), their faces on the line c
  const run = (a: number, b: number, c: number, alongX: boolean, inward: number) => {
    for (let v = a + BW / 2; v < b; v += BW) out.push(piece(tall.clone(), tone(n++), alongX ? v : c - (inward * T) / 2, LAWN, alongX ? c - (inward * T) / 2 : v, 0, alongX ? 0 : Math.PI / 2, 0));
    const len = b - a, mid = (a + b) / 2, rail = { a: 'woodB', tint: 1 } as Look, post = { a: 'woodB', tint: 1 } as Look;
    for (const ry of [LAWN + 0.9, YARD.top - 0.9]) out.push(piece(new THREE.BoxGeometry(alongX ? len : 0.13, 0.3, alongX ? 0.13 : len), rail, alongX ? mid : c + inward * 0.065, ry, alongX ? c + inward * 0.065 : mid));
    for (let v = a; v <= b + 0.01; v += len / Math.max(1, Math.round(len / 8))) out.push(piece(new THREE.BoxGeometry(0.33, H + 0.12, 0.33), post, alongX ? v : c + inward * 0.17, LAWN + (H + 0.12) / 2, alongX ? c + inward * 0.17 : v));
  };
  run(YARD.w, YARD.e, N, true, 1);
  run(N, YARD.s, YARD.e, false, -1);
  run(N, YARD.s, YARD.w, false, 1);
  return out;
}

// The lawn: down at LAWN inside the fence (drawn in deck()), and beyond it the next yards, rising a little.
const rise = (z: number) => 1.6 * THREE.MathUtils.smoothstep(-z, 16, 60);
// Where the ground is inside the yard, for the children running from her back door: the step at the door, the lawn,
// and up the north-west steps onto the deck.
export const groundAt = (x: number, z: number) => {
  const { smoothstep: ss, lerp } = THREE.MathUtils;
  const deck = z < DECK_S ? ss(x, EAST - 1.35, EAST) : 0;
  const step = Math.abs(x - DOOR.x) < DOOR.w / 2 + 0.7 ? DOOR.step * ss(z, YARD.s - 1.25, YARD.s - 1.05) : 0;
  return Math.max(lerp(LAWN, DECK, deck), LAWN + step);
};
function lawn(): THREE.BufferGeometry[] {
  const g = flat(220, 200, 110, 100);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) - 60;
    p.setZ(i, z);
    // out of sight under the yard, the deck and the fence
    const inside = z > WALL_Z - 0.5 && z < 21 && Math.abs(x) < 19;
    p.setY(i, inside ? -6 : 0.2 + rise(z) + 0.35 * Math.sin(x * 0.05) * THREE.MathUtils.smoothstep(-z, 30, 60));
  }
  g.computeVertexNormals();
  return [tag(g, { a: '#B3CBA3', b: '#BDD3AC', kind: 4, tint: 2 })];
}

// A gable: the wall triangle, then the two roof slopes overhanging it, the ridge along x (along z when turned).
function gableRoof(out: THREE.BufferGeometry[], gx: number, gz: number, gy: number, len: number, span: number, rise: number, turned = false, back = 0) {
  const wall = { a: 'wall' } as Look, shingle = { a: 'roof', b: 'roofShade', kind: 1, stripe: (p: THREE.Vector3) => p.y / 0.42 } as Look;
  const tri = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-span / 2, 0), new THREE.Vector2(span / 2, 0), new THREE.Vector2(0, rise)]), { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2 - back / 2);
  out.push(piece(tri, wall, gx, gy, gz, 0, turned ? 0 : Math.PI / 2, 0));
  const a = Math.atan2(rise, span / 2), o = 0.7, run = (span / 2 + o) / Math.cos(a);
  for (const side of [1, -1]) {
    const slope = new THREE.BoxGeometry(len + 2 * o + back, 0.22, run).translate(0, 0.11, side * run / 2);
    at(slope, 0, 0, 0, side * a, 0, 0);
    if (turned) at(slope, 0, 0, 0, 0, Math.PI / 2, 0);
    out.push(tag(slope.translate(gx, gy + rise + 0.02, gz - (turned ? back / 2 : 0)), shingle));
  }
}

// A neighbor's house, the back of it: white walls, a gable roof of grey-blue shingle with its ridge along x,
// a chimney, and, where wing is given, a gable end turned toward us with a window in it.
function house(cx: number, cz: number, w: number, d: number, h: number, wing?: { x: number; w: number }): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const y = 0.2 + rise(cz), wall = { a: 'wall' } as Look, glass = { a: 'glassDeep' } as Look;
  const gable = (gx: number, gz: number, gy: number, len: number, span: number, rise: number, turned: boolean, back = 0) => gableRoof(out, gx, gz, gy, len, span, rise, turned, back);
  out.push(piece(new THREE.BoxGeometry(w, h, d), wall, cx, y + h / 2, cz));
  gable(cx, cz, y + h, w, d, d * 0.42, false);
  out.push(piece(new THREE.BoxGeometry(1.8, 5, 1.8), wall, cx + w * 0.28, y + h + d * 0.3, cz - d * 0.18), piece(new THREE.BoxGeometry(2.2, 0.35, 2.2), { a: 'copingShade' }, cx + w * 0.28, y + h + d * 0.3 + 2.6, cz - d * 0.18));
  [-0.36, -0.12, 0.3].forEach((u) => out.push(piece(new THREE.BoxGeometry(2.6, 3.2, 0.2), glass, cx + w * u, y + h * 0.5, cz + d / 2 + 0.02)));
  if (wing) {
    const wd = 4, wz = cz + d / 2 + wd / 2;
    out.push(piece(new THREE.BoxGeometry(wing.w, h, wd), wall, cx + wing.x, y + h / 2, wz));
    gable(cx + wing.x, wz, y + h, wd, wing.w, wing.w * 0.5, true, d * 0.5);
    out.push(piece(new THREE.BoxGeometry(2.4, 3.2, 0.2), glass, cx + wing.x, y + h * 0.48, wz + wd / 2 + 0.02));
    out.push(piece(new THREE.BoxGeometry(1.4, 1.6, 0.2), glass, cx + wing.x, y + h + wing.w * 0.2, wz + wd / 2 + 0.02));
  }
  return out;
}

// Her house, the back of it, across the south side of the yard: white walls, a gable roof of grey-blue shingle with its
// ridge along x, windows, and the back door standing open on a low step. Out of sight behind the lens until scene 6.
function home(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const w = 44, d = 24, h = 9.5, y = LAWN, z = YARD.s, cz = z + d / 2, wall = { a: 'wall' } as Look, glass = { a: 'glassDeep' } as Look;
  out.push(piece(new THREE.BoxGeometry(w, h, d), wall, 0, y + h / 2, cz));
  gableRoof(out, 0, cz, y + h, w, d, 8);
  [[-3.5, 4.2], [5, 4.2], [13.5, 2.8]].forEach(([x, ww]) => out.push(piece(new THREE.BoxGeometry(ww, 3.6, 0.2), glass, x, y + 5, z - 0.02)));
  // the doorway, dark inside, in a white frame, the door swung out on its east side, clear of the fence, and the step
  const { x: dx, w: dw, h: dh, step } = DOOR;
  out.push(piece(new THREE.BoxGeometry(dw + 0.5, dh + 0.25, 0.12), { a: 'coping' }, dx, y + (dh + 0.25) / 2, z - 0.03));
  out.push(piece(new THREE.BoxGeometry(dw, dh, 0.14), { a: 'navy' }, dx, y + dh / 2, z - 0.05));
  out.push(piece(new THREE.BoxGeometry(dw, dh - 0.1, 0.14), { a: 'parasol' }, dx + dw / 2 + 0.25 + dw / 2 * Math.cos(0.35), y + dh / 2, z - 0.1 - dw / 2 * Math.sin(0.35), 0, 0.35, 0));
  out.push(piece(new THREE.BoxGeometry(dw + 1.4, step, 1.2), { a: 'coping' }, dx, y + step / 2, z - 0.6));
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

function agave(x: number, z: number, s: number, pot: boolean, seed: number, y = DECK): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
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
  out.push(piece(new Rounded(4.4, 0.28, 2, 2, 0.1), cushion, x - 0.8, y + 1.05, z)); // with the back, 6 ft 6 in end to end
  out.push(piece(new Rounded(2.1, 0.28, 2, 2, 0.1), cushion, x + 2.05, y + 1.65, z, 0, 0, 0.75));
  for (const [lx, lz] of [[-2.8, -0.85], [-2.8, 0.85], [1.4, -0.85], [1.4, 0.85]]) out.push(piece(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 6), steel, x + lx, y + 0.47, z + lz));
  out.push(piece(new THREE.BoxGeometry(4.6, 0.08, 0.08), steel, x - 0.7, y + 0.9, z - 0.95));
  out.push(piece(new THREE.BoxGeometry(4.6, 0.08, 0.08), steel, x - 0.7, y + 0.9, z + 0.95));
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
  const parts = [...deck(), ...pool(), ...fence(), ...lawn(), ...parasol(), ...lounger(), ...home(),
    ...house(-8, -40, 28, 12, 9, { x: 7, w: 8 }), ...house(27, -57, 20, 11, 8.5), ...house(-50, -66, 22, 11, 8.5),
    ...oak(-44, -50, 1.35, 1), ...oak(-26, -80, 1.2, 2), ...oak(12, -74, 1.4, 3), ...oak(50, -42, 1.3, 4), ...oak(29, -8, 1, 5), ...oak(-30, -4, 0.95, 6), ...oak(-4, -92, 1.2, 7),
    ...oak(-6, 33, 1.15, 8), ...oak(22, 31, 1, 9),
    ...agave(-14.6, -10.6, 1, true, 0, LAWN), ...agave(-11.8, -11.6, 0.8, false, 1, LAWN), ...agave(15.6, 12.2, 1.1, true, 2)];
  return merge(parts);
}
export { pal };
