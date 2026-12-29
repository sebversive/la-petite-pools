// The woman from the hero, her striped air bed and her straw hat. No ink line: only Biscuit has one.
// She lies along +x in her own space (head at +x, face up), with her hips at the origin.
import * as THREE from 'three';
import { piece, merge, tag, type Look } from './geo';
import { taper, limb2, reach, P, type Limb } from './rig';

const skin: Look = { a: 'skinC', tint: 1 };
const sphere = (r: number, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h);
const capsule = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 6, 12);
export const BED = { w: 2.5, l: 6, top: 0.19 };   // about 6 ft by 2 ft 6 in
// She is modeled 4 ft 10.5 in crown to sole and drawn 1.11 times that: 5 ft 5 in. Her own space (NECK, HAT_ON,
// her shoulders and arm lengths in the story) is in model feet; the story multiplies by SIZE where it meets the world.
export const SIZE = 1.11;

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

// Her head turns on her neck; the hat, once it is back on, sits here in the head's own space.
export const NECK = P(1.42, 0.2);
export const HAT_ON = { pos: P(0.42, -0.05), tilt: -0.42 };   // pushed back, so her face shows under the brim

// Her head in its own space, face up (+y): face, navy hair and bun, two dark eyes.
const headParts = () => merge([
  piece(sphere(0.235, 20, 14), skin, 0.2, 0.04, 0, 0, 0, 0, 1.05, 1, 0.9),
  piece(sphere(0.25, 20, 14), { a: 'navy' }, 0.28, -0.05, 0, 0, 0, 0, 1, 0.92, 0.98),
  piece(sphere(0.14, 14, 10), { a: 'navy' }, 0.51, -0.12, 0),
  piece(sphere(1, 10, 6), { a: 'navy' }, 0.26, 0.272, 0.085, 0, 0, 0, 0.045, 0.012, 0.03),
  piece(sphere(1, 10, 6), { a: 'navy' }, 0.26, 0.272, -0.085, 0, 0, 0, 0.045, 0.012, 0.03),
]);
// Asleep on the bed, the hat lies over her face: tipped a little toward her right shoulder and her chin, its brim
// resting on the highest point of her face. The seat is worked out from the head's own geometry, so the brim touches
// it and never cuts in, whatever the tilt. Head space, in model feet; the hat itself is drawn in world feet (BRIM is
// half its brim's thickness). The story moves it with her head, so it rises and falls with her and the bed.
export const BRIM = 0.02;
export const HAT_FACE = (() => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, 0, -0.07));
  const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q), v = new THREE.Vector3();
  const pts = headParts().getAttribute('position');
  let top = -Infinity;
  for (let i = 0; i < pts.count; i++) top = Math.max(top, v.fromBufferAttribute(pts, i).dot(n));
  const over = P(0.2, 0, 0); // over the middle of her face
  return { pos: over.addScaledVector(n, top + BRIM / SIZE - over.dot(n)), q };
})();

export interface WomanPose {
  arms: [number, number][];                 // [z swing, y spread] for each arm, elbows straight
  legs: [number, number][];
  mouth: number;                            // 0 closed, 1 laughing
  look?: number;                            // head turned to her left (+) or right (-)
  reach?: ([THREE.Vector3, THREE.Vector3] | null)[]; // per arm: elbow and hand, in her own space
}

export function makeWoman(paint: THREE.Material) {
  const root = new THREE.Group();
  root.scale.setScalar(SIZE);
  // torso turned on a lathe along her length: hips, waist, chest, shoulders; the suit up to the neckline
  const prof = (pts: [number, number][]) => {
    const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), 24);
    g.rotateZ(-Math.PI / 2); // lathe axis y becomes her length, x
    g.scale(1, 0.64, 1);
    return g;
  };
  const suitLook: Look = { a: '#2B3D50' };
  const body = merge([
    // slim: narrower at the hips than at the shoulders, the long line of a 1960s fashion drawing
    tag(prof([[-0.3, 0.0], [-0.27, 0.17], [-0.1, 0.25], [0.15, 0.245], [0.45, 0.22], [0.75, 0.27], [0.98, 0.29], [1.0, 0.0]]), suitLook),
    tag(prof([[0.98, 0.3], [1.08, 0.31], [1.16, 0.22], [1.22, 0.1], [1.4, 0.085], [1.42, 0.0]]), skin),
  ]);
  body.translate(0, 0.2, 0);
  const core = new THREE.Mesh(body, paint);
  root.add(core);
  // the head on its neck: face, navy hair and bun, two dark eyes, the mouth
  const head = new THREE.Group();
  head.position.copy(NECK);
  core.add(head);
  head.add(new THREE.Mesh(headParts(), paint));
  const mouth = new THREE.Mesh(tag(sphere(1, 12, 8), { a: 'lip' }), paint);
  mouth.position.set(0.1, 0.252, 0);
  mouth.scale.set(0.04, 0.018, 0.07);
  head.add(mouth);
  const arms: Limb[] = [], legs: THREE.Group[] = [];
  for (const s of [1, -1]) {
    // a simple tapered hand, wrist to fingertips, never a ball
    const hand = taper(P(-0.7, 0.06), P(-0.87, 0.075), 0.034, 0.011, skin);
    const a = limb2(paint, taper(P(0, 0), P(-0.78, 0), 0.075, 0.055, skin), merge([taper(P(0, 0), P(-0.7, 0.06), 0.052, 0.036, skin), hand]), 0.78, 0.7);
    a.root.position.set(1.05, 0.22, s * 0.33);
    core.add(a.root);
    arms.push(a);
    const l = new THREE.Group();
    l.position.set(-0.12, 0.2, s * 0.12);
    core.add(l);
    // one knee up, one leg long, as she lies in the hero
    const knee = s > 0 ? P(-1.2, 0.42) : P(-1.3, 0);
    const ankle = s > 0 ? P(-2.15, 0.02) : P(-2.5, 0);
    l.add(new THREE.Mesh(merge([taper(P(0, 0), knee, 0.12, 0.075, skin), taper(knee, ankle, 0.08, 0.045, skin), piece(sphere(0.07, 10, 8), skin, ankle.x - 0.08, ankle.y + 0.03, 0, 0, 0, 0.4, 1.7, 0.7, 1)]), paint));
    legs.push(l);
  }
  const pose = (o: WomanPose) => {
    arms.forEach((a, i) => {
      const r = o.reach?.[i];
      if (r) reach(a, r[0], r[1]);
      else { a.root.rotation.set(0, o.arms[i][1], o.arms[i][0]); a.mid.quaternion.identity(); }
    });
    legs.forEach((g, i) => g.rotation.set(0, o.legs[i][1], o.legs[i][0]));
    head.rotation.set(o.look ?? 0, 0, 0);
    mouth.scale.set(0.04 + o.mouth * 0.02, 0.018 + o.mouth * 0.03, 0.07 - o.mouth * 0.012);
  };
  return { root, core, head, pose };
}
