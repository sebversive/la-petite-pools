// Shapes for the paint material: every vertex carries its two colors and how it is painted (see paint.ts).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pal } from './paint';

export interface Look {
  a: string;          // color, by palette name or hex
  b?: string;         // second color: stripes, speckle, pavers
  kind?: number;      // 0 plain, 1 stripes, 2 leaves, 3 pavers, 4 lawn, 5 pool tile
  tint?: number;      // shade family: 0 cool, 1 warm skin and fur, 2 leaves, 3 no shade
  occ?: number;       // painted-in darkness, 0 to 1
  stripe?: (p: THREE.Vector3, n: THREE.Vector3) => number;
}
const hex = (c: string) => new THREE.Color(c.startsWith('#') ? c : pal[c]);

// Gives a shape its paint, flattens it to plain triangles and drops what the paint does not read.
export function tag(g: THREE.BufferGeometry, look: Look): THREE.BufferGeometry {
  const geo = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const n = geo.attributes.position.count;
  const A = hex(look.a), B = hex(look.b ?? look.a);
  const ca = new Float32Array(n * 3), cb = new Float32Array(n * 3), lk = new Float32Array(n * 4);
  const p = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    ca.set([A.r, A.g, A.b], i * 3);
    cb.set([B.r, B.g, B.b], i * 3);
    let s = 0;
    if (look.stripe) { p.fromBufferAttribute(geo.attributes.position, i); nn.fromBufferAttribute(geo.attributes.normal, i); s = look.stripe(p, nn); }
    lk.set([s, look.kind ?? 0, look.tint ?? 0, look.occ ?? 0], i * 4);
  }
  geo.setAttribute('ca', new THREE.BufferAttribute(ca, 3));
  geo.setAttribute('cb', new THREE.BufferAttribute(cb, 3));
  geo.setAttribute('look', new THREE.BufferAttribute(lk, 4));
  return geo;
}

// Moves a shape into place: position, rotation in radians (x, y, z), scale.
export function at(g: THREE.BufferGeometry, ...v: number[]) {
  const [x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] = v;
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  return g.applyMatrix4(m);
}

export const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list, false)!;

// A painted shape, ready to merge: tag first, then place, so stripes follow the shape, not the world.
export const piece = (g: THREE.BufferGeometry, look: Look, ...place: number[]) => at(tag(g, look), ...place);

// The same faces seen from both sides, for thin things like the parasol canopy.
export function twoSided(g: THREE.BufferGeometry) {
  const back = g.clone();
  const pos = back.attributes.position as THREE.BufferAttribute, nor = back.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 3) {
    for (const a of [pos, nor]) {
      const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1);
      a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2));
      a.setXYZ(i + 2, x, y, z);
    }
    for (let j = 0; j < 3; j++) nor.setXYZ(i + j, -nor.getX(i + j), -nor.getY(i + j), -nor.getZ(i + j));
  }
  for (const k of ['ca', 'cb', 'look']) {
    const a = back.attributes[k] as THREE.BufferAttribute;
    if (!a) continue;
    for (let i = 0; i < a.count; i += 3) {
      const t = Array.from({ length: a.itemSize }, (_, c) => a.getComponent(i + 1, c));
      for (let c = 0; c < a.itemSize; c++) { a.setComponent(i + 1, c, a.getComponent(i + 2, c)); a.setComponent(i + 2, c, t[c]); }
    }
  }
  return merge([g, back]);
}

// A slightly rounded box, which reads softer than a sharp one in flat paint.
export { RoundedBoxGeometry as Rounded } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
