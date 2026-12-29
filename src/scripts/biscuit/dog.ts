// Biscuit: a dachshund made of rounded parts, the only thing in the story with an ink line round it.
// He faces +x in his own space. Every pose is a function of the story's progress and the clock.
import * as THREE from 'three';
import { piece, merge, tag, type Look } from './geo';

const fur: Look = { a: 'dog', tint: 1 };
const ear: Look = { a: 'dogEar', tint: 1 };
const nose: Look = { a: 'navy' };

const sphere = (r: number, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const capsule = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 6, 14);

export interface DogPose {
  x: number; y: number; z: number; yaw: number;
  pitch: number;        // body, about the hips
  hipY: number;         // hip height above the root
  front: number; rear: number; // leg swing
  paddle: number;       // 0 still, 1 legs going
  head: number;         // head pitch, against the body
  ears: number;         // 0 hanging, 1 streaming back, 2 floating up
  tail: number;         // tail lift
  wag: number;          // tail wag amount
  eyes: number;         // 0 calm, 1 wide
  crouch: number;
  phase?: number;       // walking: the legs follow the ground covered, not the clock
  shake?: number;       // 0 still, 1 shaking himself dry
}

// He is modeled 2 ft 3.7 in nose to tail tip and 8.5 in at the shoulder, and drawn 1.08 times that: about 2 ft 6 in and 9 in.
export const SIZE = 1.08;

export function makeDog(paint: THREE.Material, ink: THREE.Material) {
  const root = new THREE.Group();
  root.scale.setScalar(SIZE);
  const hip = new THREE.Group();
  root.add(hip);
  const meshes: THREE.Mesh[] = [];
  const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, lined = true) => {
    const m = new THREE.Mesh(g, paint);
    parent.add(m);
    if (lined) m.add(new THREE.Mesh(g, ink));
    meshes.push(m);
    return m;
  };

  // body: a long barrel with a deep chest, the neck and a blue collar
  add(hip, merge([
    piece(capsule(0.2, 1.05), fur, 0.52, 0.03, 0, 0, 0, Math.PI / 2, 1, 1, 1.02),
    piece(sphere(0.235), fur, 0.88, -0.02, 0, 0, 0, 0, 1.12, 1.06, 1),
    piece(capsule(0.12, 0.2), fur, 1.08, 0.2, 0, 0, 0, -0.75),
    piece(new THREE.TorusGeometry(0.125, 0.032, 8, 20).rotateX(-Math.PI / 2), { a: 'parasolShade' }, 1.06, 0.18, 0, 0, 0, -0.75),
  ]));

  const head = new THREE.Group();
  head.position.set(1.16, 0.33, 0);
  hip.add(head);
  add(head, merge([
    piece(sphere(0.165), fur, 0.05, 0.03, 0, 0, 0, 0, 1.15, 0.97, 0.92),
    piece(new THREE.CylinderGeometry(0.062, 0.088, 0.3, 14), fur, 0.27, -0.035, 0, 0, 0, -Math.PI / 2 - 0.12),
    piece(sphere(0.064, 12, 8), fur, 0.41, -0.05, 0),
    piece(sphere(0.046, 12, 8), nose, 0.46, -0.035, 0),
  ]));
  const whites = new THREE.Group();
  head.add(whites);
  const eyeW: THREE.Mesh[] = [], eyeP: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const w = add(whites, tag(sphere(0.045, 12, 8), { a: 'white', tint: 3 }), false);
    w.position.set(0.15, 0.09, s * 0.1);
    eyeW.push(w);
    const p = add(w, tag(sphere(0.026, 10, 8), nose), false);
    p.position.set(0.028, 0.006, s * 0.026);
    eyeP.push(p);
  }
  const ears: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group();
    e.position.set(-0.01, 0.1, s * 0.135);
    head.add(e);
    add(e, piece(sphere(1, 16, 12), ear, -0.02, -0.19, s * 0.02, 0, 0, 0, 0.12, 0.25, 0.04));
    ears.push(e);
  }

  // legs: short, each with its paw; front pair at the chest, back pair at the hips
  const legs: THREE.Group[] = [];
  for (const [lx, lz] of [[0.95, 0.11], [0.95, -0.11], [0.06, 0.11], [0.06, -0.11]]) {
    const g = new THREE.Group();
    g.position.set(lx, -0.12, lz);
    hip.add(g);
    add(g, merge([piece(capsule(0.062, 0.2), fur, 0, -0.16, 0), piece(sphere(0.075, 12, 8), fur, 0.035, -0.31, 0, 0, 0, 0, 1.3, 0.62, 1)]));
    legs.push(g);
  }
  const tail = new THREE.Group();
  tail.position.set(-0.16, 0.08, 0);
  hip.add(tail);
  add(tail, piece(new THREE.CylinderGeometry(0.018, 0.055, 0.56, 10).translate(0, 0.28, 0), fur));

  // The shadow he throws where he stands, set by the story.
  const pose = (s: DogPose, t: number) => {
    root.position.set(s.x, s.y, s.z);
    root.rotation.set(0, s.yaw, 0);
    hip.position.set(-0.5, s.hipY - s.crouch * 0.12, 0);
    // the shake: the body twists about its length, the head a beat behind, ears flung out
    const sh = s.shake ?? 0, tw = Math.sin(t * 26) * sh;
    hip.rotation.set(tw * 0.42, 0, s.pitch);
    head.rotation.set(Math.sin(t * 26 - 1.1) * sh * 0.85, 0, s.head);
    const go = s.paddle;
    const w = s.phase ?? t * 9.5;
    legs.forEach((g, i) => {
      const front = i < 2, side = i % 2 ? 1 : -1;
      const base = front ? s.front : s.rear;
      const swing = go * (front ? 0.75 : 0.6) * Math.sin(w + (front ? 0 : Math.PI) + (side > 0 ? 0 : Math.PI / 2));
      g.rotation.set(-tw * 0.42, 0, base + swing); // feet stay planted while the body twists
    });
    // ears: hang, stream back in the air, float up in the water; always a little alive
    const sway = Math.sin(t * 2.1) * 0.06;
    ears.forEach((e, i) => {
      const side = i ? 1 : -1;
      const back = s.ears <= 1 ? s.ears : 1 - (s.ears - 1) * 0.2;
      const up = Math.max(0, s.ears - 1);
      const fling = Math.abs(Math.sin(t * 26 + i)) * sh * 1.3;
      e.rotation.set(side * (0.12 + up * 0.75 + back * 0.3 + fling) + sway * side, 0, -back * 1.45 - up * 0.9 + sway + Math.sin(t * 6 + i) * 0.08 * up);
    });
    tail.rotation.set(0, Math.sin(t * (s.paddle > 0.5 || sh > 0.1 ? 11 : 5.5)) * s.wag, 1.25 - s.tail);
    const wide = s.eyes;
    eyeW.forEach((m) => m.scale.setScalar(0.62 + wide * 0.75));
    eyeP.forEach((m) => { m.scale.setScalar(1.25 - wide * 0.55); m.position.x = 0.03 + wide * 0.012; });
  };
  return { root, pose, meshes };
}
