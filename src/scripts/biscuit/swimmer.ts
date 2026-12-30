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

// Slim, elegant and healthy, with natural anatomy: about 7.5 heads tall, hips about as wide as her shoulders, thighs
// clearly fuller than her calves and tapering to the knee, calves with a gentle curve, upper arms fuller than forearms.
// Her head is modeled as below and drawn HEAD times that, about a natural size for her height.
const HEAD = 1.12;
// Her head turns on her neck; the hat, once it is back on, sits here in the head's own space.
export const NECK = P(1.42, 0.2);
export const HAT_ON = { pos: P(0.42 * HEAD, -0.05 * HEAD), tilt: -0.42 };   // pushed back, so her face shows under the brim
// The point of her chin, in her own space: where her hands come to rest in scene 7.
export const CHIN = P(1.42 - 0.03 * HEAD, 0.2 + 0.15 * HEAD);
// Her arms, in her own space: the shoulder joints (z either side), upper arm, forearm and hand. The story aims them by these.
export const ARM = { sh: P(1.05, 0.22, 0.44), upper: 0.86, fore: 0.7, hand: 0.36 };
// How much higher she lies on the bed than the slim figure did, in world feet: her fuller seat sinks a little into the
// air bed, as it would, while her back and head still rest on it and the pillow.
export const LIFT = 0.07 * SIZE;

// Her head in its own space, face up (+y): face, navy hair and bun, two dark eyes.
const headParts = () => merge([
  piece(sphere(0.235, 20, 14), skin, 0.2, 0.04, 0, 0, 0, 0, 1.05, 1, 0.9),
  piece(sphere(0.25, 20, 14), { a: 'navy' }, 0.28, -0.05, 0, 0, 0, 0, 1, 0.92, 0.98),
  piece(sphere(0.14, 14, 10), { a: 'navy' }, 0.51, -0.12, 0),
  piece(sphere(1, 10, 6), { a: 'navy' }, 0.26, 0.272, 0.085, 0, 0, 0, 0.045, 0.012, 0.03),
  piece(sphere(1, 10, 6), { a: 'navy' }, 0.26, 0.272, -0.085, 0, 0, 0, 0.045, 0.012, 0.03),
]).scale(HEAD, HEAD, HEAD);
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
    // modest, natural hips the suit sits on, a waist, the bust, then shoulders about as wide as the hips
    tag(prof([[-0.4, 0.0], [-0.36, 0.3], [-0.22, 0.44], [-0.08, 0.47], [0.12, 0.43], [0.4, 0.34], [0.55, 0.335], [0.75, 0.36], [0.92, 0.375], [1.0, 0.0]]), suitLook),
    tag(prof([[0.98, 0.385], [1.08, 0.39], [1.17, 0.29], [1.24, 0.15], [1.4, 0.14], [1.44, 0.0]]), skin),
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
  mouth.position.set(0.1 * HEAD, 0.252 * HEAD, 0);
  mouth.scale.set(0.04, 0.018, 0.07);
  head.add(mouth);
  const arms: Limb[] = [], legs: THREE.Group[] = [];
  for (const s of [1, -1]) {
    // a full upper arm, a slimmer forearm, and a simple tapered hand, wrist to fingertips, never a ball
    const { upper, fore } = ARM;
    const hand = taper(P(-fore, 0.06), P(-fore - ARM.hand, 0.08), 0.056, 0.013, skin);
    const a = limb2(paint, taper(P(0, 0), P(-upper, 0), 0.108, 0.085, skin), merge([taper(P(0, 0), P(-fore, 0.06), 0.08, 0.06, skin), hand]), upper, fore);
    a.root.position.set(ARM.sh.x, ARM.sh.y, s * ARM.sh.z);
    core.add(a.root);
    arms.push(a);
    const l = new THREE.Group();
    l.position.set(-0.12, 0.2, s * 0.21);
    core.add(l);
    // one knee up, one leg long, as she lies in the hero: each thigh full at the hip and tapering to the knee, the calf
    // curving out behind the shin, then slim at the ankle
    // (thigh and shin about the same length, as in life; her larger head keeps her 5 ft 5 in with them)
    const knee = s > 0 ? P(-1.13, 0.4) : P(-1.22, 0);
    const ankle = s > 0 ? P(-2.26, 0.02) : P(-2.42, 0);
    const calf = knee.clone().lerp(ankle, 0.3).add(P(0, -0.02));
    l.add(new THREE.Mesh(merge([taper(P(0, 0), knee, 0.21, 0.13, skin), taper(knee, calf, 0.13, 0.145, skin), taper(calf, ankle, 0.145, 0.08, skin),
      piece(sphere(0.085, 10, 8), skin, ankle.x - 0.08, ankle.y + 0.03, 0, 0, 0, 0.4, 1.7, 0.7, 1)]), paint));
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
