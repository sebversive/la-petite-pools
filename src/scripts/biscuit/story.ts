// The story's timeline. update(p, t) poses everything: p is the scroll, 0 to 1, and drives every movement
// forward and backward; t is the clock, for the things that keep moving when the scroll stops.
import * as THREE from 'three';
import { ENTRY, SURFACE } from './plan';
import type { DogPose } from './dog';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (a: number, b: number, x: number) => clamp((x - a) / (b - a));
const smooth = (a: number, b: number, x: number) => { const u = lin(a, b, x); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- the camera ----------
// A track is a run of keys with no cut inside it. Between keys the camera follows a smooth curve; it comes
// to rest only at keys marked stop. fov is the vertical angle on a 16:9 screen.
// tall, where given, is the same moment framed for a phone held upright: [pos, tgt, vertical fov].
interface Key { t: number; pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; stop?: boolean; tall?: { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number } }
const k = (t: number, pos: number[], tgt: number[], fov: number, stop = false, tall?: [number[], number[], number]): Key => ({
  t, pos: V(pos[0], pos[1], pos[2]), tgt: V(tgt[0], tgt[1], tgt[2]), fov, stop,
  tall: tall && { pos: V(tall[0][0], tall[0][1], tall[0][2]), tgt: V(tall[1][0], tall[1][1], tall[1][2]), fov: tall[2] },
});

const WIDE0 = k(0, [-10.5, 5.4, 17.5], [1.2, 1.5, -4], 38, true, [[-3.0, 9.6, 15.0], [0.1, 0.4, 0.4], 60]);
const WIDE1 = k(0.12, [-8.2, 4.3, 14.6], [-0.2, 1.2, -1.5], 38, false, [[-2.8, 7.6, 12.8], [-0.7, 0.4, 1.2], 60]);
const SHOULDER = k(0.19, [0.9, 1.5, 7.6], [-2.1, 0.35, 3.0], 44, false, [[-2.5, 2.5, 8.6], [-1.3, 0.25, 1.9], 58]);
const UNDER0 = k(0, [-4.0, -1.65, 4.7], [-1.85, -0.55, 2.9], 54, false, [[-3.4, -1.9, 4.7], [-1.85, -0.35, 2.8], 66]);
const UNDER1 = k(0, [-4.2, -1.9, 4.72], [-1.4, -0.95, 1.95], 55, false, [[-3.6, -2.05, 4.72], [-1.5, -0.7, 2.1], 66]);
const UNDER2 = k(0, [-4.4, -1.95, 4.72], [-1.15, -0.95, 1.55], 55, false, [[-3.8, -2.1, 4.72], [-1.3, -0.72, 1.8], 66]);
const STEPS = k(0, [-7.2, 0.55, 1.2], [5, 0.1, 0.3], 42, true);
const at = (key: Key, t: number, stop = key.stop): Key => ({ ...key, t, stop });

export const tracks = {
  cut: [
    [at(WIDE0, 0), WIDE1, SHOULDER, k(0.255, [0.4, 1.45, 7.0], [-2.1, 0.3, 2.9], 44, false, [[-2.6, 2.1, 7.9], [-1.6, -0.05, 2.5], 58])],
    [at(UNDER0, ENTRY), at(UNDER1, 0.3), at(UNDER2, SURFACE, true)],
    [at(STEPS, SURFACE), at(STEPS, 1)],
  ],
  pan: [
    [at(WIDE0, 0), WIDE1, SHOULDER,
      k(0.205, [0.6, 1.5, 7.3], [-2.0, 0.7, 4.4], 44),
      k(0.232, [0.5, 1.75, 7.0], [-1.95, 0.75, 3.9], 46),
      k(0.245, [0.0, 1.45, 6.2], [-1.9, 0.1, 3.4], 47),
      // Through the surface. The coping is right behind the lens, so on a wide screen the camera looks up and
      // opens out to keep his head in frame; a phone already has the height.
      k(0.255, [-0.6, 0.85, 5.1], [-1.88, -0.05, 3.2], 52, false, [[-0.6, 0.85, 5.1], [-1.88, -0.25, 3.2], 84]),
      k(0.264, [-0.6, 0.24, 4.5], [-1.85, -0.2, 3.05], 56, false, [[-1.0, 0.24, 4.55], [-1.85, -0.5, 3.05], 84]),
      k(0.276, [-1.05, -0.06, 4.45], [-1.8, -0.42, 2.9], 57, false, [[-1.35, -0.06, 4.45], [-1.8, -0.75, 2.9], 84]),
      k(0.29, [-2.6, -1.2, 4.6], [-1.7, -0.6, 2.6], 57, false, [[-2.6, -1.2, 4.6], [-1.7, -0.9, 2.6], 84]),
      at(UNDER1, 0.31), at(UNDER2, 0.42),
      k(0.433, [-4.5, -1.1, 2.5], [2, 0.1, 1.0], 48),
      k(0.441, [-5.2, -0.2, 1.9], [3, 0.3, 0.8], 46),
      k(0.449, [-5.9, 0.2, 1.55], [4, 0.25, 0.5], 44),
      at(STEPS, 0.47), at(STEPS, 1)],
  ],
};

// On a screen narrower than 16:9 the view widens, but only part way: the subject keeps its size and the
// sides give. Shots framed for a phone already say how wide they want to be.
const widen = (fov: number, aspect: number) => aspect >= 16 / 9 ? fov
  : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * Math.pow(16 / 9 / aspect, 0.52)));
function onTrack(list: Key[], p: number, aspect: number) {
  const tall = aspect < 0.9;
  const keys = list.map((x) => (tall && x.tall ? { ...x, ...x.tall } : { ...x, fov: widen(x.fov, aspect) }));
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  let u = lin(a.t, b.t, p);
  // ease only where the camera comes to rest
  if (a.stop && b.stop) u = u * u * (3 - 2 * u);
  else if (a.stop) u = u * u * (2 - u);
  else if (b.stop) u = 1 - (1 - u) * (1 - u) * (1 + u);
  const pa = keys[Math.max(0, i - 1)], pb = keys[Math.min(keys.length - 1, i + 2)];
  const cr = (q: (x: Key) => THREE.Vector3, out: THREE.Vector3) => {
    const p0 = q(pa), p1 = q(a), p2 = q(b), p3 = q(pb);
    const u2 = u * u, u3 = u2 * u;
    return out.set(0, 0, 0)
      .addScaledVector(p0, -0.5 * u3 + u2 - 0.5 * u)
      .addScaledVector(p1, 1.5 * u3 - 2.5 * u2 + 1)
      .addScaledVector(p2, -1.5 * u3 + 2 * u2 + 0.5 * u)
      .addScaledVector(p3, 0.5 * u3 - 0.5 * u2);
  };
  return { pos: cr((x) => x.pos, new THREE.Vector3()), tgt: cr((x) => x.tgt, new THREE.Vector3()), fov: Math.min(84, mix(a.fov, b.fov, u)) };
}

export function cameraAt(p: number, dive: 'cut' | 'pan', aspect = 16 / 9) {
  const list = tracks[dive];
  let tr = list[0];
  for (const t of list) if (p >= t[0].t) tr = t;
  return onTrack(tr, p, aspect);
}

// ---------- Biscuit ----------
export const B0 = V(-2.2, 0.5, 5.62);         // where he sits, on the south coping
export const E = V(-1.9, 0, 3.35);            // where he goes in
const NORTH = Math.PI / 2;
const sit: DogPose = { x: 0, y: 0, z: 0, yaw: NORTH, pitch: 0.34, hipY: 0.2, front: -0.34, rear: 0.95, paddle: 0, head: -0.4, ears: 0, tail: -0.25, wag: 0.45, eyes: 0, crouch: 0 };
const crouch: DogPose = { ...sit, pitch: -0.14, hipY: 0.5, front: 0.3, rear: -0.15, head: 0.22, ears: 0.1, tail: 0.55, wag: 0.25, crouch: 1 };
const blend = (a: DogPose, b: DogPose, u: number): DogPose => {
  const o = { ...a };
  for (const key of Object.keys(a) as (keyof DogPose)[]) o[key] = mix(a[key], b[key], u);
  return o;
};

export function dogAt(p: number, t: number): DogPose {
  const T0 = 0.205, T1 = ENTRY;
  if (p < T0) {
    // he sits and watches, then gets up into a crouch; his head follows the bed
    const look = Math.sin(t * 0.7) * 0.05;
    const s = blend(sit, crouch, smooth(0.17, T0, p));
    return { ...s, x: B0.x, y: B0.y, z: B0.z, yaw: NORTH - 0.12 + 0.18 * lin(0, 0.17, p) + look * (1 - smooth(0.17, T0, p)) };
  }
  if (p < T1) {
    const u = lin(T0, T1, p);
    const x = mix(B0.x, E.x, u), z = mix(B0.z, E.z, u);
    const y = mix(B0.y, -0.8, u) + 3.4 * u * (1 - u);
    const dy = (-1.3 + 3.4 * (1 - 2 * u)), span = B0.distanceTo(new THREE.Vector3(E.x, B0.y, E.z));
    const fly: DogPose = { ...crouch, x, y, z, yaw: NORTH + 0.06, pitch: Math.atan2(dy, span) * 0.72, hipY: 0.5, crouch: 0, front: 1.15, rear: -1.05, head: 0.15, ears: 1, tail: 0.05, wag: 0.1, eyes: smooth(0.55, 0.95, u) };
    return u < 0.12 ? blend({ ...crouch, x: B0.x, y: B0.y, z: B0.z, yaw: NORTH + 0.06 }, fly, u / 0.12) : fly;
  }
  // in the water: under, paddling, then up for air and off toward the steps
  const U1 = V(-1.65, -1.65, 2.75), U2 = V(-1.5, -1.4, 2.6), U3 = V(-1.3, -0.98, 2.5), U4 = V(-0.4, -0.98, 2.3);
  const pos = new THREE.Vector3();
  if (p < 0.3) pos.lerpVectors(V(E.x, -0.8, E.z), U1, smooth(T1, 0.3, p) ** 0.7);
  else if (p < 0.42) pos.lerpVectors(U1, U2, smooth(0.3, 0.42, p));
  else if (p < SURFACE) pos.lerpVectors(U2, U3, smooth(0.42, SURFACE, p));
  else pos.lerpVectors(U3, U4, smooth(SURFACE, 0.59, p));
  const up = smooth(0.42, SURFACE + 0.01, p);
  pos.y += Math.sin(t * 2.2) * 0.04;
  return {
    x: pos.x, y: pos.y, z: pos.z, yaw: NORTH + 0.25 + 2.55 * smooth(T1 + 0.004, 0.3, p) - 2.55 * smooth(0.42, 0.47, p) - 0.9 * smooth(SURFACE, 0.5, p), pitch: mix(0.38, 0.42, up), hipY: 0.5, crouch: 0,
    front: 0.45, rear: -0.35, paddle: 1, head: mix(-0.28, 0.25, up), ears: mix(2, 0.6, up), tail: 0.1, wag: 0.5,
    eyes: mix(1, 0.35, smooth(SURFACE, SURFACE + 0.02, p)),
  };
}

// ---------- the bed, the woman, her hat ----------
export const RELEASE = 0.365;
export function bedAt(p: number, t: number, idle = true) {
  const drift = lin(0, 0.33, p);
  const pos = V(mix(3.4, -1.2, drift), 0.04, mix(0.9, 1.6, drift));
  pos.z += 0.25 * smooth(RELEASE, 0.4, p);
  // once she is off, the empty bed drifts away to the north-west corner
  const away = smooth(0.4, 0.5, p);
  pos.x += -2.2 * away; pos.z += -4.2 * away;
  const yaw = mix(0.26, 0.1, drift);
  let roll = -0.55 * smooth(0.3, 0.345, p);
  roll = mix(roll, 0.12, smooth(RELEASE, 0.385, p));
  roll = mix(roll, 0, smooth(0.385, 0.41, p));
  if (idle) { pos.y += 0.022 * Math.sin(t * 1.4); roll += 0.022 * Math.sin(t * 1.1 + 1); }
  return { pos, yaw, roll, pitch: idle ? 0.012 * Math.sin(t * 0.9) : 0 };
}
export const bedMatrix = (b: ReturnType<typeof bedAt>, m = new THREE.Matrix4()) =>
  m.compose(b.pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(b.roll, b.yaw, b.pitch, 'YXZ')), V(1, 1, 1));

// Where she lies on the bed, and how far she has slid: 0 on it, 1 off the north side at the waterline.
function onBed(slide: number) {
  const u = slide * slide;
  const m = new THREE.Matrix4().makeTranslation(0.55, 0.19 - Math.max(0, (slide - 0.55) / 0.45) * 0.55, -1.6 * u);
  return m.multiply(new THREE.Matrix4().makeRotationX(-1.25 * u)).multiply(new THREE.Matrix4().makeRotationZ(0.1));
}
const upright = (face: THREE.Vector3) => {
  const y = new THREE.Vector3(0, 1, 0), f = face.clone().normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y, f, y.clone().cross(f)));
};

export function womanAt(p: number, t: number) {
  const slide = smooth(0.33, RELEASE, p);
  const out = { pos: new THREE.Vector3(), q: new THREE.Quaternion(), arms: [[2.7, 0.35], [0.35, -0.95]] as [number, number][], legs: [[0, 0.06], [-0.12, -0.04]] as [number, number][], mouth: 0.15, under: 0 };
  if (p < RELEASE) {
    const m = bedMatrix(bedAt(p, t)).multiply(onBed(slide));
    m.decompose(out.pos, out.q, new THREE.Vector3());
    // reaching out as she goes
    out.arms = [[mix(2.7, 2.2, slide), mix(0.35, 0.9, slide)], [mix(0.35, 1.6, slide), mix(-0.95, -0.6, slide)]];
    out.mouth = mix(0.15, 0.5, slide);
    return out;
  }
  const m0 = bedMatrix(bedAt(RELEASE, 0, false)).multiply(onBed(1));
  const p0 = new THREE.Vector3(), q0 = new THREE.Quaternion();
  m0.decompose(p0, q0, new THREE.Vector3());
  const down = smooth(RELEASE, 0.4, p), rise = smooth(0.42, SURFACE + 0.012, p);
  const deep = p0.clone().add(V(0.35, -0.7, -0.25)), top = p0.clone().add(V(0.5, -1.45, -0.6));
  out.pos.lerpVectors(p0, deep, down).lerp(top, rise);
  out.pos.y += Math.sin(t * 1.7) * 0.05;
  // Under, she turns to the lens, sitting back in the water: arms thrown up and out, legs kicking, mouth an o.
  // Surprised, not in trouble. Then she rises upright, treading water, and laughs as she comes up.
  const qu = upright(V(-0.6, 0, 0.8));
  const qm = q0.clone().slerp(qu, 0.75);
  out.q.copy(q0).slerp(qm, down).slerp(qu, rise);
  const flail = (1 - rise) * down, wob = Math.sin(t * 4) * 0.22 * flail, wob2 = Math.sin(t * 4 + 2) * 0.22 * flail;
  const slid: [number, number][] = [[2.2, 0.9], [1.6, -0.6]], whoa: [number, number][] = [[0.35 + wob, 2.0 + wob], [0.35 + wob2, -2.0 + wob2]];
  const tread: [number, number][] = [[1.4, 0.9], [1.4, -0.9]];
  out.arms = slid.map((a, i) => [mix(mix(a[0], whoa[i][0], down), tread[i][0], rise), mix(mix(a[1], whoa[i][1], down), tread[i][1], rise)]) as [number, number][];
  out.legs = [[-1.0 * down + Math.sin(t * 5) * 0.22 * flail, 0.18], [-0.8 * down + Math.sin(t * 5 + 2) * 0.22 * flail, -0.18]];
  out.mouth = mix(mix(0.5, 0.4, down), 1, smooth(SURFACE, SURFACE + 0.02, p));
  out.under = 1;
  return out;
}

export function hatAt(p: number, t: number, woman: ReturnType<typeof womanAt>) {
  const face = new THREE.Matrix4().compose(woman.pos, woman.q, V(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(1.62, 0.6, 0)).multiply(new THREE.Matrix4().makeRotationZ(-0.12));
  const pos = new THREE.Vector3(), q = new THREE.Quaternion();
  face.decompose(pos, q, new THREE.Vector3());
  // From the moment she starts to go, the hat stays on the water where it was, and drifts.
  const lift = smooth(0.33, 0.35, p);
  if (lift > 0) {
    const w0 = womanAt(0.33, 0);
    const f0 = new THREE.Matrix4().compose(w0.pos, w0.q, V(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(1.62, 0.6, 0));
    const p0 = new THREE.Vector3().setFromMatrixPosition(f0);
    const float = V(p0.x + 0.6 * lin(0.33, 0.6, p), -0.004 + 0.015 * Math.sin(t * 1.5), p0.z + 0.4 * lin(0.33, 0.6, p));
    pos.lerp(float, lift);
    q.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.03 * Math.sin(t * 1.2), 0.4 + p, 0.03 * Math.cos(t * 1.4))), lift);
  }
  return { pos, q };
}

export { smooth, lin, mix, clamp };
