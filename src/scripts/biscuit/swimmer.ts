// The woman from the hero, her striped air bed and her straw hat. No ink line: only Biscuit has one.
// She lies along +x in her own space (head at +x, face up), with her hips at the origin.
import * as THREE from 'three';
import { piece, merge, tag, type Look } from './geo';

const skin: Look = { a: 'skinC', tint: 1 };
const suit: Look = { a: 'navy' };
const sphere = (r: number, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h);
const capsule = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 6, 12);
export const BED = { w: 2.1, l: 6, top: 0.19 };

export function makeBed(paint: THREE.Material) {
  const s = new THREE.Shape();
  const L = BED.l / 2, W = BED.w / 2 - 0.09, r = 0.5;
  s.moveTo(-L + r, -W); s.lineTo(L - r, -W); s.quadraticCurveTo(L, -W, L, -W + r); s.lineTo(L, W - r); s.quadraticCurveTo(L, W, L - r, W);
  s.lineTo(-L + r, W); s.quadraticCurveTo(-L, W, -L, W - r); s.lineTo(-L, -W + r); s.quadraticCurveTo(-L, -W, -L + r, -W);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.09, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2).translate(0, -0.1, 0);
  const stripes: Look = { a: 'white', b: 'parasol', kind: 1, stripe: (p) => p.z / 0.52 + 0.25 };
  const bed = new THREE.Mesh(merge([tag(g, stripes), piece(capsule(0.16, 1.55), { ...stripes, stripe: () => 0.6 }, 2.28, BED.top + 0.06, 0, Math.PI / 2, 0, 0)]), paint);
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  group.add(bed);
  return group;
}

export function makeHat(paint: THREE.Material) {
  const straw: Look = { a: 'straw', tint: 1 };
  const g = merge([
    piece(new THREE.CylinderGeometry(0.85, 0.85, 0.04, 40), straw, 0, 0, 0),
    piece(new THREE.CylinderGeometry(0.3, 0.33, 0.28, 24), straw, 0, 0.16, 0),
    piece(new THREE.CylinderGeometry(0.338, 0.338, 0.08, 24), { a: 'navy' }, 0, 0.06, 0),
  ]);
  const hat = new THREE.Mesh(g, paint);
  hat.rotation.order = 'YXZ';
  return hat;
}

// A limb that narrows: from a (radius ra) to b (radius rb), rounded at both ends.
function taper(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, look: Look) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(rb, ra, d.length(), 14, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return merge([tag(g, look), piece(sphere(ra, 14, 10), look, a.x, a.y, a.z), piece(sphere(rb, 14, 10), look, b.x, b.y, b.z)]);
}
const P = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export function makeWoman(paint: THREE.Material) {
  const root = new THREE.Group();
  // torso turned on a lathe along her length: hips, waist, chest, shoulders; the suit up to the neckline
  const prof = (pts: [number, number][]) => {
    const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), 24);
    g.rotateZ(-Math.PI / 2); // lathe axis y becomes her length, x
    g.scale(1, 0.64, 1);
    return g;
  };
  const suitLook: Look = { a: '#2B3D50' };
  const body = merge([
    tag(prof([[-0.32, 0.0], [-0.28, 0.2], [-0.1, 0.33], [0.15, 0.3], [0.45, 0.235], [0.75, 0.29], [0.98, 0.3], [1.0, 0.0]]), suitLook),
    tag(prof([[0.98, 0.3], [1.08, 0.31], [1.16, 0.22], [1.22, 0.1], [1.4, 0.085], [1.42, 0.0]]), skin),
    piece(sphere(0.235, 20, 14), skin, 1.62, 0.04, 0, 0, 0, 0, 1.05, 1, 0.9),
    piece(sphere(0.25, 20, 14), { a: 'navy' }, 1.7, -0.05, 0, 0, 0, 0, 1, 0.92, 0.98),
    piece(sphere(0.14, 14, 10), { a: 'navy' }, 1.93, -0.12, 0),
    piece(sphere(1, 10, 6), { a: 'navy' }, 1.68, 0.272, 0.085, 0, 0, 0, 0.045, 0.012, 0.03),
    piece(sphere(1, 10, 6), { a: 'navy' }, 1.68, 0.272, -0.085, 0, 0, 0, 0.045, 0.012, 0.03),
  ]);
  body.translate(0, 0.2, 0);
  const core = new THREE.Mesh(body, paint);
  root.add(core);
  const mouth = new THREE.Mesh(tag(sphere(1, 12, 8), { a: 'lip' }), paint);
  mouth.position.set(1.52, 0.452, 0);
  mouth.scale.set(0.04, 0.018, 0.07);
  core.add(mouth);
  const arms: THREE.Group[] = [], legs: THREE.Group[] = [];
  for (const s of [1, -1]) {
    const a = new THREE.Group();
    a.position.set(1.05, 0.22, s * 0.33);
    core.add(a);
    a.add(new THREE.Mesh(merge([taper(P(0, 0), P(-0.78, 0), 0.075, 0.055, skin), taper(P(-0.78, 0), P(-1.48, 0.06), 0.052, 0.038, skin), piece(sphere(0.06, 10, 8), skin, -1.56, 0.07, 0, 0, 0, 0, 1.4, 0.6, 1)]), paint));
    arms.push(a);
    const l = new THREE.Group();
    l.position.set(-0.12, 0.2, s * 0.15);
    core.add(l);
    // one knee up, one leg long, as she lies in the hero
    const knee = s > 0 ? P(-1.2, 0.42) : P(-1.3, 0);
    const ankle = s > 0 ? P(-2.15, 0.02) : P(-2.5, 0);
    l.add(new THREE.Mesh(merge([taper(P(0, 0), knee, 0.15, 0.085, skin), taper(knee, ankle, 0.08, 0.045, skin), piece(sphere(0.07, 10, 8), skin, ankle.x - 0.08, ankle.y + 0.03, 0, 0, 0, 0.4, 1.7, 0.7, 1)]), paint));
    legs.push(l);
  }
  // arms and legs: [z swing, y spread] for each; mouth open 0 to 1
  const pose = (o: { arms: [number, number][]; legs: [number, number][]; mouth: number }) => {
    arms.forEach((g, i) => g.rotation.set(0, o.arms[i][1], o.arms[i][0]));
    legs.forEach((g, i) => g.rotation.set(0, o.legs[i][1], o.legs[i][0]));
    mouth.scale.set(0.04 + o.mouth * 0.02, 0.018 + o.mouth * 0.03, 0.07 - o.mouth * 0.012);
  };
  return { root, core, pose };
}
