// The two children who come running: hers, the woman's in the pool, with her skin and her navy hair. One in a
// striped top and a straw hat, one in a coral dress and a white hat. No ink line: only Biscuit has one. A child faces +x in its own space, y up, z to its right,
// with its feet at the origin. Arms and legs are two-part limbs, aimed at points.
import * as THREE from 'three';
import { piece, merge, tag, type Look } from './geo';
import { taper, limb2, reach, bendAt, P, type Limb } from './rig';

const sphere = (r: number, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);

// Body measures, in model feet: a child two and a half feet to the top of the head, with a big head. Each is drawn
// larger, to its real height: the one in stripes 3 ft 9 in, the one in the coral dress 4 ft 4 in.
export const TALL: Record<Kid, number> = { stripes: 3.75 / 2.5, dress: 4.33 / 2.5 };
export const KID = { hip: 1.2, shoulder: 0.7, shoulderW: 0.23, hipW: 0.115, thigh: 0.58, shin: 0.56, upper: 0.36, fore: 0.33, neck: 0.8, head: 0.26 };

export interface ChildPose {
  hipY: number;                           // hips above the feet
  lean: number;                           // forward, from the hips
  legs: [THREE.Vector3, THREE.Vector3][]; // knee and foot, in the hips' space
  arms: [THREE.Vector3, THREE.Vector3][]; // elbow and hand, in the upper body's space
  look?: number;                          // head turned to its left (+) or right (-)
  tilt?: number;                          // head tipped to one side
  mouth?: number;                         // 0 closed, 1 laughing
}

export type Kid = 'stripes' | 'dress';

export function makeChild(paint: THREE.Material, kind: Kid) {
  const skin: Look = { a: 'skinC', tint: 1 };   // their mother's
  const root = new THREE.Group();
  root.scale.setScalar(TALL[kind]);
  const hips = new THREE.Group();
  root.add(hips);
  const upper = new THREE.Group();
  hips.add(upper);

  // the body turned on a lathe, up from the hips, a little shallower front to back than side to side
  const prof = (pts: [number, number][], look: Look) => {
    const g = new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), 20);
    g.scale(0.74, 1, 1);
    return tag(g, look);
  };
  const neck = prof([[0.64, 0.1], [0.7, 0.06], [KID.neck + 0.04, 0.055], [KID.neck + 0.06, 0]], skin);
  const body = kind === 'stripes'
    ? merge([
      prof([[-0.16, 0], [-0.16, 0.2], [-0.04, 0.215], [0.08, 0.205]], { a: 'navy' }),
      prof([[0.06, 0.21], [0.26, 0.195], [0.48, 0.205], [0.62, 0.21], [0.69, 0.12], [0.71, 0]], { a: 'white', b: 'parasol', kind: 1, stripe: (p) => p.y / 0.1 }),
      neck,
    ])
    : merge([
      prof([[-0.3, 0], [-0.3, 0.31], [-0.15, 0.28], [0.05, 0.22], [0.26, 0.185], [0.48, 0.195], [0.62, 0.205], [0.69, 0.12], [0.71, 0]], { a: 'lip' }),
      neck,
    ]);

  // the head: face, hair, two dark eyes, a mouth, and the hat
  const hy = KID.neck + KID.head - 0.02, R = KID.head;
  const hair: Look = { a: 'navy' };
  const hat = kind === 'stripes'
    ? [
      piece(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 32), { a: 'straw', tint: 1 }, -0.02, hy + R * 0.78, 0, 0, 0, 0.18),
      piece(new THREE.CylinderGeometry(0.2, 0.215, 0.15, 20), { a: 'straw', tint: 1 }, -0.04, hy + R * 0.78 + 0.08, 0, 0, 0, 0.18),
      piece(new THREE.CylinderGeometry(0.218, 0.218, 0.045, 20), { a: 'navy' }, -0.03, hy + R * 0.78 + 0.03, 0, 0, 0, 0.18),
    ]
    : [
      piece(new THREE.CylinderGeometry(0.32, 0.38, 0.05, 32), { a: 'white' }, -0.02, hy + R * 0.7, 0, 0, 0, 0.16),
      piece(sphere(0.225, 18, 10), { a: 'white' }, -0.04, hy + R * 0.72, 0, 0, 0, 0.16, 1, 0.78, 1),
      piece(new THREE.CylinderGeometry(0.229, 0.229, 0.055, 20), { a: 'navy' }, -0.03, hy + R * 0.72 + 0.03, 0, 0, 0, 0.16),
    ];
  const head = new THREE.Group();
  head.position.set(0, hy, 0);
  upper.add(head);
  const at = (g: THREE.BufferGeometry) => g.translate(0, -hy, 0);
  head.add(new THREE.Mesh(at(merge([
    piece(sphere(R), skin, 0.02, hy, 0, 0, 0, 0, 0.95, 1, 0.92),
    kind === 'stripes'
      ? piece(sphere(R + 0.012), hair, -0.04, hy + 0.04, 0, 0, 0, 0, 0.95, 0.95, 0.96)
      : piece(sphere(R + 0.03), hair, -0.06, hy - 0.02, 0, 0, 0, 0, 0.95, 1.02, 1.02),
    piece(sphere(1, 10, 6), hair, R * 0.93, hy + 0.03, -0.085, 0, 0, 0, 0.012, 0.042, 0.03),
    piece(sphere(1, 10, 6), hair, R * 0.93, hy + 0.03, 0.085, 0, 0, 0, 0.012, 0.042, 0.03),
    ...hat,
  ])), paint));
  const mouth = new THREE.Mesh(tag(sphere(1, 10, 6), { a: 'lip' }), paint);
  mouth.position.set(R * 0.95, -0.09, 0);
  head.add(mouth);
  upper.add(new THREE.Mesh(body, paint));

  // arms from the shoulders, legs from the hips; shoes in navy or white
  const arms: Limb[] = [], legs: Limb[] = [];
  const sleeve: Look = kind === 'stripes' ? { a: 'white', b: 'parasol', kind: 1, stripe: (p) => p.x / 0.11 } : skin;
  for (const s of [-1, 1]) {
    // a healthy child's arm, the upper arm fuller than the forearm; a simple tapered hand, wrist to fingertips, never a ball
    const hand = taper(P(-KID.fore, 0), P(-KID.fore - 0.11, 0), 0.037, 0.011, skin);
    const a = limb2(paint, merge([taper(P(0, 0), P(-0.14, 0), 0.07, 0.064, sleeve), taper(P(-0.14, 0), P(-KID.upper, 0), 0.06, 0.05, skin)]),
      merge([taper(P(0, 0), P(-KID.fore, 0), 0.05, 0.039, skin), hand]), KID.upper, KID.fore);
    a.root.position.set(0, KID.shoulder - 0.06, s * KID.shoulderW);
    upper.add(a.root);
    arms.push(a);
    const shoe = piece(sphere(0.07, 12, 8), { a: kind === 'stripes' ? 'navy' : 'white' }, -KID.shin - 0.02, -0.05, 0, 0, 0, 0, 0.75, 1.55, 0.8);
    const legLook = kind === 'stripes' ? { a: 'navy' } as Look : skin;
    // a healthy child's leg: the thigh fuller than the calf and tapering to the knee, a little curve to the calf
    const calf = P(-KID.shin * 0.3, 0);
    const l = limb2(paint, merge([taper(P(0, 0), P(-0.18, 0), 0.105, 0.098, legLook), taper(P(-0.18, 0), P(-KID.thigh, 0), 0.09, 0.068, skin)]),
      merge([taper(P(0, 0), calf, 0.068, 0.072, skin), taper(calf, P(-KID.shin, 0), 0.072, 0.047, skin), shoe]), KID.thigh, KID.shin);
    l.root.position.set(0, 0, s * KID.hipW);
    hips.add(l.root);
    legs.push(l);
  }

  const pose = (o: ChildPose) => {
    hips.position.y = o.hipY;
    upper.rotation.set(0, 0, -o.lean);
    legs.forEach((l, i) => reach(l, o.legs[i][0], o.legs[i][1]));
    arms.forEach((a, i) => reach(a, o.arms[i][0], o.arms[i][1]));
    head.rotation.set(o.tilt ?? 0, o.look ?? 0, o.lean * 0.4, 'YXZ');
    const m = o.mouth ?? 0;
    mouth.scale.set(0.012, 0.016 + m * 0.03, 0.05 - m * 0.01);
  };
  return { root, hips, upper, head, pose };
}

// Joints, in the spaces ChildPose uses.
export const hipJoint = (s: number) => P(0, 0, s * KID.hipW);
export const shoulderJoint = (s: number) => P(0, KID.shoulder - 0.06, s * KID.shoulderW);
const leg = (s: number, foot: THREE.Vector3, bend = P(1, 0.15, 0)): [THREE.Vector3, THREE.Vector3] => [bendAt(hipJoint(s), foot, KID.thigh, KID.shin, bend), foot];
export const arm = (s: number, hand: THREE.Vector3, bend: THREE.Vector3): [THREE.Vector3, THREE.Vector3] => [bendAt(shoulderJoint(s), hand, KID.upper, KID.fore, bend), hand];

// Running, by the ground covered: phase goes once round a full stride. The hips bob, the body leans in,
// the arms pump against the legs.
export function running(phase: number, amount = 1): ChildPose {
  const hipY = KID.hip - 0.06 * amount + 0.07 * amount * Math.abs(Math.cos(phase));
  const legs = [-1, 1].map((s, i) => {
    const th = phase + i * Math.PI, sw = Math.sin(th);
    const lift = Math.max(0, Math.cos(th)) * 0.32 * amount;
    return leg(s, P(0.36 * sw * amount + 0.04, -hipY + 0.07 + lift, s * 0.09));
  });
  const arms = [-1, 1].map((s, i) => {
    const sw = -Math.sin(phase + i * Math.PI) * amount;
    return arm(s, P(0.05 + 0.24 * sw, KID.shoulder - 0.62 + 0.18 * amount + 0.08 * Math.max(0, sw), s * 0.24), P(-1, -0.3, s * 0.4));
  });
  return { hipY, lean: 0.2 * amount, legs, arms, mouth: 0.7 * amount };
}

// Standing, arms down, for blending into and out of.
export const standing = (): ChildPose => running(0, 0);

// Crouched low on its heels, knees up and apart, leaning in over a dog 9 in at the shoulder. hands: where the hands go, in the upper
// body's space; the elbows bow out and up, over and round whatever they hold.
export const CROUCH = { hipY: 0.26, lean: 0.25 };
// hipY: how high the hips sit; a child in a dress crouches a little higher, so the hem rests on the ground
export function crouched(hands: [THREE.Vector3, THREE.Vector3], hipY = CROUCH.hipY): ChildPose {
  const { lean } = CROUCH;
  const legs = [-1, 1].map((s) => leg(s, P(0.04, -hipY + 0.06, s * 0.2), P(0.55, 0.8, s * 0.9)));
  const arms = [-1, 1].map((s, i) => arm(s, hands[i], P(0, 0.6, s)));
  return { hipY, lean, legs, arms };
}

export function blendChild(a: ChildPose, b: ChildPose, u: number): ChildPose {
  const lerp = (x: THREE.Vector3, y: THREE.Vector3) => x.clone().lerp(y, u);
  return {
    hipY: a.hipY + (b.hipY - a.hipY) * u, lean: a.lean + (b.lean - a.lean) * u,
    legs: a.legs.map((l, i) => [lerp(l[0], b.legs[i][0]), lerp(l[1], b.legs[i][1])] as [THREE.Vector3, THREE.Vector3]),
    arms: a.arms.map((l, i) => [lerp(l[0], b.arms[i][0]), lerp(l[1], b.arms[i][1])] as [THREE.Vector3, THREE.Vector3]),
    look: (a.look ?? 0) + ((b.look ?? 0) - (a.look ?? 0)) * u, tilt: (a.tilt ?? 0) + ((b.tilt ?? 0) - (a.tilt ?? 0)) * u,
    mouth: (a.mouth ?? 0) + ((b.mouth ?? 0) - (a.mouth ?? 0)) * u,
  };
}
