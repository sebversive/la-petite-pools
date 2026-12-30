// The story's timeline. update(p, t) poses everything: p is the scroll, 0 to 1, and drives every movement
// forward and backward; t is the clock, for the things that keep moving when the scroll stops.
import * as THREE from 'three';
import { ENTRY, SURFACE } from './plan';
import type { DogPose } from './dog';
import { NECK, HAT_ON, HAT_FACE, BRIM, CHIN, ARM, LIFT, SIZE as WS, type WomanPose } from './swimmer';
import { bendAt } from './rig';
import { running, crouched, blendChild, CROUCH, TALL, type ChildPose } from './child';
import { groundAt, DOOR } from './world';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (a: number, b: number, x: number) => clamp((x - a) / (b - a));
const smooth = (a: number, b: number, x: number) => { const u = lin(a, b, x); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- the camera ----------
// One track of keys, no cuts: the camera follows him down through the surface and back up. Between keys it
// follows a smooth curve; it comes to rest only at keys marked stop. fov is the vertical angle on a 16:9 screen.
// tall, where given, is the same moment framed for a phone held upright: [pos, tgt, vertical fov]. A key marked
// phone is one only a phone held upright uses: a wide screen never sees it, so its camera path is left exactly as it was.
// A key marked wide is the reverse: only screens wider than a phone held upright use it.
// lead, where given, is the point the curve out of a key is drawn from in place of the key before it, so a move that
// was approved keeps its exact curve when the way into it changes.
interface Key { t: number; pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; stop?: boolean; phone?: boolean; wide?: boolean; tall?: { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number }; lead?: Key }
const k = (t: number, pos: number[], tgt: number[], fov: number, stop = false, tall?: [number[], number[], number]): Key => ({
  t, pos: V(pos[0], pos[1], pos[2]), tgt: V(tgt[0], tgt[1], tgt[2]), fov, stop,
  tall: tall && { pos: V(tall[0][0], tall[0][1], tall[0][2]), tgt: V(tall[1][0], tall[1][1], tall[1][2]), fov: tall[2] },
});

// The float. A phone held upright sees it from higher and further round to the west, over Biscuit's shoulder, so its
// narrow frame holds him, the whole bed and her face under the hat at 360 to 430 wide; it stays put while she drifts.
const FLOAT_TALL: [number[], number[], number] = [[-6.82, 7.36, 8.42], [-0.75, 0.5, 2.95], 64];
const WIDE0 = k(0, [-10.5, 5.4, 17.5], [1.2, 1.5, -4], 38, true, FLOAT_TALL);
const WIDE1 = k(0.12, [-8.2, 4.3, 14.6], [-0.2, 1.2, -1.5], 38, false, FLOAT_TALL);
const SHOULDER = k(0.19, [0.9, 1.5, 7.6], [-2.1, 0.35, 3.0], 44, false, [[-2.5, 2.5, 8.6], [-1.3, 0.25, 1.9], 58]);
const UNDER1 = k(0, [-4.2, -1.9, 4.72], [-1.4, -0.95, 1.95], 55, false, [[-3.6, -2.05, 4.72], [-1.5, -0.7, 2.1], 66]);
const UNDER2 = k(0, [-4.4, -1.95, 4.72], [-1.15, -0.95, 1.55], 55, false, [[-3.8, -2.1, 4.72], [-1.3, -0.72, 1.8], 66]);
const SHAKE = k(0, [8.7, 1.15, 6.4], [10.0, 0.75, 2.9], 40, true, [[8.9, 1.2, 6.2], [10.05, 1.0, 2.9], 58]);
const HUG = k(0, [10.15, 1.9, -4.0], [11.95, 1.45, -10.3], 38, true, [[10.0, 2.0, -3.9], [11.95, 1.3, -10.3], 54]);
// the slow push-in through the hug keeps the curve it was approved with, drawn from the camera that led into it then
const HUG_LEAD = k(0, [9.9, 3.0, 1.2], [6.0, 0.5, -11.5], 46, false, [[9.8, 3.0, -0.8], [-1.0, 0.2, -11.0], 56]);
const at = (key: Key, t: number, stop = key.stop): Key => ({ ...key, t, stop });
const phone = (t: number, pos: number[], tgt: number[], fov: number): Key => ({ ...k(t, pos, tgt, fov, false, [pos, tgt, fov]), phone: true });
const wide = (t: number, pos: number[], tgt: number[], fov: number): Key => ({ ...k(t, pos, tgt, fov), wide: true });

export const track: Key[] = [
  at(WIDE0, 0), WIDE1,
  // a phone holds the float until he gets up, as a wide screen does, then comes round behind him no faster than
  // the wide screen's own move here
  phone(0.158, [-5.82, 6.3, 8.34], [-0.33, 0.5, 2.64], 68),
  SHOULDER,
  // a phone held upright stays behind him as he gathers and goes, so he never slips off the left edge
  k(0.205, [0.6, 1.5, 7.3], [-2.0, 0.7, 4.4], 44, false, [[-1.2, 2.2, 8.4], [-2.0, 0.55, 4.2], 62]),
  k(0.232, [0.5, 1.75, 7.0], [-1.95, 0.75, 3.9], 46),
  k(0.245, [0.0, 1.45, 6.2], [-1.9, 0.1, 3.4], 47),
  // Through the surface. The coping is right behind the lens, so on a wide screen the camera looks up and
  // opens out to keep his head in frame; a phone already has the height.
  k(0.255, [-0.6, 0.85, 5.1], [-1.88, -0.05, 3.2], 52, false, [[-0.6, 0.85, 5.1], [-1.88, -0.25, 3.2], 84]),
  k(0.264, [-0.6, 0.24, 4.5], [-1.85, -0.2, 3.05], 56, false, [[-1.0, 0.24, 4.55], [-1.85, -0.5, 3.05], 84]),
  k(0.276, [-1.05, -0.06, 4.45], [-1.8, -0.42, 2.9], 57, false, [[-1.35, -0.06, 4.45], [-1.8, -0.75, 2.9], 84]),
  k(0.29, [-2.6, -1.2, 4.6], [-1.7, -0.6, 2.6], 57, false, [[-2.6, -1.2, 4.6], [-1.7, -0.9, 2.6], 84]),
  at(UNDER1, 0.31), at(UNDER2, 0.42),
  // up through the surface by the south wall, turning to find them both
  k(0.433, [-4.0, -1.0, 4.5], [0, -0.2, 2.0], 50, false, [[-5.0, -1.0, 3.6], [-0.6, -0.6, 2.3], 66]),
  k(0.441, [-3.4, -0.25, 4.5], [0.5, 0.1, 1.8], 48, false, [[-6.4, -0.25, 2.6], [-0.6, -0.3, 1.5], 64]),
  k(0.449, [-3.4, 0.55, 4.7], [0.6, 0.1, 1.8], 46, false, [[-6.8, 0.9, 2.6], [-0.2, -0.1, 1.5], 62]),
  // Scene 4: from the south edge, low, alongside him the length of the pool: she comes up behind him
  // and fishes out her hat; he takes the steps and walks out
  k(0.47, [-0.6, 1.5, 7.4], [0.6, 0.0, 1.4], 46, false, [[-6.8, 1.9, 2.6], [0.6, -0.2, 1.4], 60]),
  k(0.5, [0.2, 1.6, 7.6], [1.1, 0.0, 1.4], 46, false, [[-6.6, 2.8, 2.4], [2.6, -0.1, 1.4], 56]),
  k(0.535, [4.0, 1.5, 6.8], [6.3, 0.0, 1.6], 42, false, [[2.6, 2.3, 3.9], [6.0, -0.1, 1.6], 56]),
  k(0.575, [6.4, 1.8, 6.7], [8.9, 0.45, 1.8], 42, true, [[5.4, 3.0, 7.8], [9.1, 0.45, 2.0], 56]),
  // Scene 5: down low in front of him as he plants his feet, close enough to be in range
  k(0.6, [7.5, 1.45, 6.9], [9.8, 0.55, 2.5], 42, false, [[6.9, 2.3, 8.3], [9.8, 0.55, 2.5], 56]),
  at(SHAKE, 0.622), at(SHAKE, 0.69),
  // Scene 6: he hears the back door, and we come round him over the water's edge as he looks to her house at the end
  // of the deck and her children run out of it; he trots off past us up the deck, they run straight up it toward us,
  // between the parasol and the lounger, and we turn with them as they pass, to the far corner where he waits; and
  // down to their level for the hug
  k(0.708, [8.75, 1.3, 6.45], [9.9, 0.85, 3.0], 40, false, [[8.95, 1.35, 6.25], [10.0, 1.0, 2.95], 58]),
  k(0.716, [6.9, 1.9, 3.6], [11.5, 0.9, 2.0], 42, false, [[7.0, 2.3, 3.8], [11.3, 0.8, 2.3], 60]),
  k(0.728, [7.3, 2.9, -2.0], [12.2, 0.9, 12.5], 48, false, [[7.3, 3.4, -2.2], [12.2, 0.8, 8.8], 58]),
  k(0.745, [4.0, 3.6, -3.5], [13.6, 1.2, 5.0], 42, false, [[4.0, 4.0, -3.7], [13.6, 1.0, 6.0], 56]),
  k(0.758, [4.1, 3.6, -3.7], [13.6, 1.3, 0.0], 42, false, [[4.1, 4.0, -3.9], [13.6, 1.0, -0.8], 56]),
  // a phone, too narrow for both as they spread out, goes with the one in front to him
  phone(0.765, [4.9, 4.1, -4.1], [13.7, 1.5, -7.8], 56),
  k(0.772, [5.6, 3.9, -4.0], [13.0, 2.1, -6.5], 48, false, [[5.6, 4.2, -4.2], [12.6, 1.6, -9.0], 56]),
  // a wide screen stays up with them, hats and all, until they crouch to him, then comes down with them for the hug
  wide(0.793, [9.6, 2.5, -3.1], [11.9, 2.6, -10.3], 47),
  { ...at(HUG, 0.8), lead: HUG_LEAD }, k(0.855, [10.35, 1.85, -4.6], [11.95, 1.45, -10.3], 37, true, [[10.15, 1.95, -4.4], [11.95, 1.3, -10.3], 53]),
  // Scene 7: back from the hug over the water and round to the near side of the pool, where she has her
  // arms on the coping and her chin on her hands: her close and low, the children and Biscuit across the pool
  // behind her and higher. On a wide screen she is on the right, clear of the caption, the hug up on the left.
  k(0.885, [6.5, 3.4, 4.0], [11.0, 1.0, -9.0], 40, false, [[6.0, 3.0, 3.6], [11.5, 1.0, -9.5], 52]),
  k(0.915, [-3.0, 3.0, 10.5], [5.66, 1.13, -4.74], 36, true, [[-3.0, 5.4, 12.5], [5.0, 0.1, 0.2], 38]),
  k(1, [-2.9, 2.98, 10.33], [5.66, 1.13, -4.74], 35.5, true, [[-2.9, 5.33, 12.34], [5.0, 0.1, 0.2], 37.5])];

// On a screen narrower than 16:9 the view widens, but only part way: the subject keeps its size and the
// sides give. Shots framed for a phone already say how wide they want to be.
const widen = (fov: number, aspect: number) => aspect >= 16 / 9 ? fov
  : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * Math.pow(16 / 9 / aspect, 0.52)));
function onTrack(list: Key[], p: number, aspect: number) {
  const tall = aspect < 0.9;
  const keys = list.filter((x) => (tall ? !x.wide : !x.phone)).map((x) => (tall && x.tall ? { ...x, ...x.tall } : { ...x, fov: widen(x.fov, aspect) }));
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  let u = lin(a.t, b.t, p);
  // ease only where the camera comes to rest
  if (a.stop && b.stop) u = u * u * (3 - 2 * u);
  else if (a.stop) u = u * u * (2 - u);
  else if (b.stop) u = 1 - (1 - u) * (1 - u) * (1 + u);
  const lead = a.lead && (tall && a.lead.tall ? { ...a.lead, ...a.lead.tall } : a.lead);
  const pa = lead ?? keys[Math.max(0, i - 1)], pb = keys[Math.min(keys.length - 1, i + 2)];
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

export const cameraAt = (p: number, aspect = 16 / 9) => onTrack(track, p, aspect);

// ---------- Biscuit ----------
export const B0 = V(-2.2, 0.5, 5.62);         // where he sits, on the south coping
export const E = V(-1.9, 0, 3.35);            // where he goes in
const NORTH = Math.PI / 2;
// sitting: fitted so his rump and all four paws rest on what he sits on
const sit: DogPose = { x: 0, y: 0, z: 0, yaw: NORTH, pitch: 0.321, hipY: 0.177, front: -0.545, rear: 1.196, paddle: 0, head: -0.4, ears: 0, tail: -0.25, wag: 0.45, eyes: 0, crouch: 0 };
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
  if (p >= SURFACE) return outAt(p, t);
  // in the water: under, paddling, then up for air
  const U1 = V(-1.65, -1.65, 2.75), U2 = V(-1.5, -1.4, 2.6);
  const pos = new THREE.Vector3();
  if (p < 0.3) pos.lerpVectors(V(E.x, -0.8, E.z), U1, smooth(T1, 0.3, p) ** 0.7);
  else if (p < 0.42) pos.lerpVectors(U1, U2, smooth(0.3, 0.42, p));
  else pos.lerpVectors(U2, U3, smooth(0.42, SURFACE, p));
  const up = smooth(0.42, SURFACE + 0.01, p);
  pos.y += Math.sin(t * 2.2) * 0.04;
  return {
    x: pos.x, y: pos.y, z: pos.z, yaw: NORTH + 0.25 + 2.55 * smooth(T1 + 0.004, 0.3, p) - 2.55 * smooth(0.42, 0.47, p) - 0.9 * smooth(SURFACE, 0.5, p), pitch: mix(0.38, 0.42, up), hipY: 0.5, crouch: 0,
    front: 0.45, rear: -0.35, paddle: 1, head: mix(-0.28, 0.25, up), ears: mix(2, 0.6, up), tail: 0.1, wag: 0.5,
    eyes: mix(1, 0.35, smooth(SURFACE, SURFACE + 0.02, p)),
  };
}

// Scene 4: he paddles the length of the pool to the steps, takes them like a guest and steps out by the parasol.
const U3 = V(-1.3, -0.98, 2.5);                // where he comes up
const W1 = V(6.15, -0.98, 1.75);               // over the second step
const W2 = V(7.35, -0.75, 1.65);               // standing on the top step, chest out of the water
const W3 = V(8.7, 0.5, 1.6);                   // up on the coping
export const W4 = V(9.85, 0.45, 2.1);          // on the deck
const stand: DogPose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, hipY: 0.48, front: 0, rear: 0, paddle: 0, head: 0.12, ears: 0.15, tail: 0.35, wag: 0.5, eyes: 0.2, crouch: 0 };
const heading = (a: THREE.Vector3, b: THREE.Vector3) => Math.atan2(-(b.z - a.z), b.x - a.x);
const turn = (a: number, b: number, u: number) => a + (Math.atan2(Math.sin(b - a), Math.cos(b - a))) * u;
// along a run of points, by share of its length: where, which way, and how far along in feet
function along(pts: THREE.Vector3[], u: number) {
  const lens = pts.slice(1).map((q, i) => q.distanceTo(pts[i])), all = lens.reduce((a, b) => a + b, 0);
  let d = clamp(u) * all, i = 0;
  while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
  const f = lens[i] ? d / lens[i] : 0;
  return { pos: pts[i].clone().lerp(pts[i + 1], f), yaw: heading(pts[i], pts[i + 1]), dist: clamp(u) * all };
}

function outAt(p: number, t: number): DogPose {
  const swim: DogPose = { ...stand, pitch: 0.42, hipY: 0.5, front: 0.45, rear: -0.35, paddle: 1, head: 0.25, ears: 0.6, tail: 0.1, wag: 0.5, eyes: 0.35 };
  const bob = Math.sin(t * 2.2) * 0.04;
  if (p < 0.535) {
    // up for air, turning from the lens to the steps, then paddling the length of the pool
    const u = smooth(SURFACE, 0.535, p);
    const pos = U3.clone().lerp(W1, u);
    const yaw = turn(3.1, heading(U3, W1), smooth(SURFACE, 0.478, p));
    return { ...swim, x: pos.x, y: pos.y + bob, z: pos.z, yaw, eyes: mix(1, 0.35, smooth(SURFACE, SURFACE + 0.02, p)), ears: mix(2, 0.6, smooth(SURFACE, SURFACE + 0.02, p)) };
  }
  if (p < 0.552) {
    // front paws on the top step, then up onto it, chest out of the water
    const u = smooth(0.535, 0.552, p);
    const pos = W1.clone().lerp(W2, u);
    return { ...swim, x: pos.x, y: pos.y + bob * (1 - u), z: pos.z, yaw: heading(W1, W3), pitch: mix(0.42, 0.62, u), front: mix(0.45, 1.0, u), rear: mix(-0.35, 0.2, u), paddle: mix(1, 0.25, u), head: mix(0.25, 0.05, u), ears: mix(0.6, 0.2, u) };
  }
  if (p < 0.572) {
    // a scramble up onto the coping
    const u = lin(0.552, 0.572, p);
    const pos = W2.clone().lerp(W3, smooth(0, 1, u));
    pos.y += 0.42 * 4 * u * (1 - u);
    return { ...stand, x: pos.x, y: pos.y, z: pos.z, yaw: heading(W2, W3), pitch: mix(0.62, 0, smooth(0.35, 1, u)), front: mix(1.0, 0, smooth(0.3, 0.9, u)), rear: mix(0.2, -0.6, Math.sin(Math.PI * u)), paddle: 0, head: mix(0.05, 0.15, u), ears: mix(0.2, 0.5, Math.sin(Math.PI * u)), wag: 0.3 };
  }
  // out, dripping, he walks onto the deck and a few steps toward us, turning the corner at W4
  const l1 = W3.distanceTo(W4), a = along([W3, W4, S5], smooth(0.572, 0.612, p));
  const yaw = turn(turn(heading(W3, W4), heading(W4, S5), smooth(l1 - 0.35, l1 + 0.35, a.dist)), FACE5, smooth(0.6, 0.618, p));
  const walk: DogPose = { ...stand, x: a.pos.x, y: a.pos.y, z: a.pos.z, yaw, phase: a.dist * 7, paddle: 0.55 * (1 - smooth(0.604, 0.613, p)), wag: 0.7 };
  if (p < SHAKE0 - 0.004) return walk;
  if (p >= 0.705) return fansDog(p, t);
  // Scene 5: feet planted, and he shakes it all off, head first, on the clock, so it keeps going while the
  // scroll rests. Then a big wag.
  const sh = smooth(SHAKE0 - 0.004, SHAKE0 + 0.006, p) * (1 - smooth(SHAKE1 - 0.012, SHAKE1, p));
  const after = smooth(SHAKE1 - 0.006, SHAKE1 + 0.008, p);
  return { ...walk, head: mix(0.12, 0.3, sh) + 0.1 * after, ears: mix(0.15, 0.4, sh), eyes: mix(0.2, 0, sh), tail: mix(0.35, 0.6, after), wag: mix(0.7, 1, after), shake: sh };
}
// Scene 5: where he stops to shake, facing us three-quarters on, and when.
export const S5 = V(10.05, 0.45, 2.95), FACE5 = -1.8;
export const SHAKE0 = 0.622, SHAKE1 = 0.69;

// Scene 6: he hears her back door and looks round to the house as her children run out, then trots ahead of them up
// the east deck to its far corner, where they catch him up as he spins and sits facing us, and they hug him. His trot
// and spin take about as long as their run, so neither looks hurried.
const F1 = V(10.2, 0.45, -1.0);
export const M = V(11.9, 0.45, -10.3);         // where he sits for the hug
const FACE6 = -2.25;                           // sitting, three-quarters to us, looking up at her
const HOUSE = Math.atan2(-(DOOR.z - S5.z), DOOR.x - S5.x); // the way to her back door, from where he shook
const TROT = 0.718, ARRIVE = 0.774, SPUN = 0.788;
function fansDog(p: number, t: number): DogPose {
  const after: DogPose = { ...stand, x: S5.x, y: S5.y, z: S5.z, yaw: FACE5, head: 0.22, tail: 0.6, wag: 1 };
  // ears up and head round: he has heard something; and round he turns, to the house
  const hear = smooth(0.703, 0.71, p), look = turn(FACE5, HOUSE, smooth(0.703, 0.711, p));
  if (p < TROT) return { ...after, yaw: look, head: mix(0.22, 0.45, hear), ears: mix(0.15, 0.45, hear), eyes: mix(0.2, 0.6, hear) };
  const route = [S5, F1, M], u = smooth(TROT, ARRIVE, p);
  const a = along(route, u), l1 = S5.distanceTo(F1);
  let yaw = turn(look, heading(S5, F1), smooth(TROT - 0.002, TROT + 0.012, p));
  yaw = turn(yaw, heading(F1, M), smooth(l1 - 0.5, l1 + 0.5, a.dist));
  const trot: DogPose = { ...stand, x: a.pos.x, y: a.pos.y, z: a.pos.z, yaw, phase: a.dist * 5.2, paddle: 0.7 * (1 - smooth(ARRIVE - 0.004, ARRIVE + 0.004, p)), head: 0.35, ears: 0.45, tail: 0.6, wag: 1, eyes: 0.5 };
  if (p < ARRIVE) return trot;
  // a happy spin on the spot, with a little hop, ending facing us, and down he sits
  const s = smooth(ARRIVE, SPUN, p);
  const end = heading(F1, M);
  const spunYaw = end + s * (FACE6 + Math.PI * 2 - end);
  const spin: DogPose = { ...trot, x: M.x, y: M.y + 0.22 * Math.sin(Math.PI * lin(ARRIVE, SPUN - 0.004, p)), z: M.z, yaw: spunYaw, phase: 0, paddle: 0 };
  const seated: DogPose = { ...sit, x: M.x, y: M.y, z: M.z, yaw: FACE6, phase: 0, head: 0.05 + 0.05 * Math.sin(t * 1.3), ears: 0.2, tail: 0.1, wag: 1, eyes: 0 };
  return blend(spin, seated, smooth(SPUN - 0.004, SPUN + 0.01, p));
}

// Her children: out of her back door, from inside the house, and straight up the deck side by side, between the
// parasol and the lounger, at least 4 ft from the coping all the way (their routes keep 4.5 ft to their middles), to
// where each crouches beside him: one either side of him as the camera sees him, so neither hides him.
export interface Child { on: boolean; pos: THREE.Vector3; yaw: number; pose: ChildPose }
const KIDS = [
  // in a striped top: the inner lane, nearer the pool, straight to his east side, one hand on his side, the other arm
  // over his back
  { size: TALL.stripes, route: [V(13.1, 0, 21), V(13.1, 0, 17.5), V(13.5, 0, 6.5), V(13.55, 0, -6), V(13.4, 0, -8.6), V(12.91, 0, -10.01)], face: 2.87, go: 0.712, at: 0.794,
    hands: [V(12.22, 0.98, -10.2), V(12.08, 1.12, -10.5)], look: 0.6 },
  // in the coral dress: the outer lane, a step ahead, then round behind him, clear of his spin, to his west side, an
  // arm over his shoulders, a hand on his chest
  { size: TALL.dress, route: [V(14.1, 0, 21), V(14.1, 0, 17.5), V(14.35, 0, 9), V(14.4, 0, -6), V(14.4, 0, -9.2), V(13.55, 0, -11.75), V(11.5, 0, -12.0),
    V(10.55, 0, -11.35), V(10.89, 0, -10.59)], face: -0.27, go: 0.71, at: 0.79,
    hands: [V(11.78, 1.16, -10.45), V(11.62, 0.98, -10.12)], look: -0.85, hipY: 0.345 },
];
const STRIDE = (Math.PI * 2) / 2.3;            // radians of stride per foot covered, for a child of model size; a taller one's stride is longer
export function kidsAt(p: number, t: number): Child[] {
  return KIDS.map((k, i) => {
    // out of the door at a run, easing only as they come to him; inside the house the wall hides them
    const u = 0.5 * (lin(k.go, k.at, p) + smooth(k.go, k.at, p));
    const a = along(k.route, u);
    const pos = a.pos.setY(groundAt(a.pos.x, a.pos.z));
    const settle = smooth(k.at - 0.012, k.at, p);
    const yaw = turn(a.yaw, k.face, settle);
    const run = running((a.dist * STRIDE) / k.size, 1 - smooth(k.at - 0.016, k.at - 0.002, p));
    if (p < k.at - 0.004) return { on: p > 0.705, pos, yaw, pose: run };
    // down on their heels, arms round him; hands are worked out in each child's own upper-body space
    const hipY = k.hipY ?? CROUCH.hipY;
    const hug = crouched([0, 1].map((j) => toKid(pos, k.face, k.size, k.hands[j].clone().add(V(0, 0.025 * Math.sin(t * 1.6 + i * 2), 0)), hipY)) as [THREE.Vector3, THREE.Vector3], hipY);
    hug.look = k.look + 0.08 * Math.sin(t * 0.9 + i);
    hug.tilt = 0.14 * (i ? 1 : -1);
    hug.mouth = 0.75 + 0.2 * Math.sin(t * 7 + i * 3);
    return { on: true, pos, yaw, pose: blendChild(run, hug, smooth(k.at - 0.004, k.at + 0.012, p)) };
  });
}
// A world point in a crouched child's upper-body space: standing at pos, facing yaw, drawn size times the model, hips down, leaning in.
function toKid(pos: THREE.Vector3, yaw: number, size: number, world: THREE.Vector3, hipY = CROUCH.hipY) {
  const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(size, size, size))
    .multiply(new THREE.Matrix4().makeTranslation(0, hipY, 0)).multiply(new THREE.Matrix4().makeRotationZ(-CROUCH.lean));
  return world.clone().applyMatrix4(m.invert());
}

// ---------- the bed, the woman, her hat ----------
export const RELEASE = 0.365;
export function bedAt(p: number, t: number, idle = true) {
  const drift = lin(0, 0.33, p);
  const pos = V(mix(3.4, -1.2, drift), 0.04, mix(0.9, 1.6, drift));
  pos.z += 0.25 * smooth(RELEASE, 0.4, p);
  // once she is off, the empty bed drifts away to the north-west corner: west first, so it passes neither the hat on
  // the water nor her as she comes up, then north
  pos.x += -3.6 * smooth(0.38, 0.44, p); pos.z += -4.2 * smooth(0.42, 0.5, p);
  const yaw = mix(0.26, 0.1, drift);
  let roll = -0.55 * smooth(0.3, 0.345, p);
  roll = mix(roll, 0.12, smooth(RELEASE, 0.385, p));
  roll = mix(roll, 0, smooth(0.385, 0.41, p));
  if (idle) { pos.y += 0.022 * Math.sin(t * 1.4); roll += 0.022 * Math.sin(t * 1.1 + 1); }
  return { pos, yaw, roll, pitch: idle ? 0.012 * Math.sin(t * 0.9) : 0 };
}
export const bedMatrix = (b: ReturnType<typeof bedAt>, m = new THREE.Matrix4()) =>
  m.compose(b.pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(b.roll, b.yaw, b.pitch, 'YXZ')), V(1, 1, 1));

// Where she lies on the bed, and how far she has slid: 0 on it, 1 off the north side at the waterline. She slides
// across the top, rolls as she comes to the edge (lifted as she turns, so her lower side never sinks into the bed),
// and drops only once she is past the edge: nothing of her passes through it.
function onBed(slide: number) {
  const across = smooth(0, 0.75, slide), roll = smooth(0.35, 1, slide), drop = smooth(0.75, 1, slide);
  const m = new THREE.Matrix4().makeTranslation(0.4, 0.19 + (LIFT + 0.3 * Math.sin(1.25 * roll)) * (1 - drop) - 0.55 * drop, -1.6 * across);
  return m.multiply(new THREE.Matrix4().makeRotationX(-1.25 * roll)).multiply(new THREE.Matrix4().makeRotationZ(0.1));
}
const upright = (face: THREE.Vector3) => {
  const y = new THREE.Vector3(0, 1, 0), f = face.clone().normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y, f, y.clone().cross(f)));
};

export interface Woman extends WomanPose { pos: THREE.Vector3; q: THREE.Quaternion; under: number }
// Her arms, in her own space when upright (x up, y the way she faces, z her left): shoulders, and treading water.
// Her space is in model feet: WS times larger in the world.
const SHOULDER_L = ARM.sh.clone(), SHOULDER_R = ARM.sh.clone().setZ(-ARM.sh.z);
const arm = (sh: THREE.Vector3, hand: THREE.Vector3, bend: THREE.Vector3): [THREE.Vector3, THREE.Vector3] => [bendAt(sh, hand, ARM.upper, ARM.fore, bend), hand.clone()];
// low: 1 keeps the hands a little deeper, under the brim of a hat floating in front of her.
const treading = (t: number, low = 0): [THREE.Vector3, THREE.Vector3][] => [
  arm(SHOULDER_L, V(0.8 - 0.2 * low, 0.62 + 0.12 * Math.sin(t * 3), 0.62), V(-0.4, -0.2, 1)),
  arm(SHOULDER_R, V(0.8 - 0.2 * low, 0.62 + 0.12 * Math.sin(t * 3 + 1.4), -0.62), V(-0.4, -0.2, -1)),
];
const toLocal = (w: { pos: THREE.Vector3; q: THREE.Quaternion }, world: THREE.Vector3) => world.clone().sub(w.pos).applyQuaternion(w.q.clone().invert()).divideScalar(WS);

// Asleep on the bed (her own space): her left hand tucked behind her head on the pillow, elbow out; her right arm
// along the bed and over its side, fingers trailing in the water. Wrist targets; the elbows fall where the arm's
// lengths put them, bowed toward the given side.
export const FLOAT_ARMS: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
  [SHOULDER_L, V(1.66, 0.1, 0.3), V(0.1, 0.35, 1)],
  [SHOULDER_R, V(0.95, -0.35, -1.75), V(0, 1, 0.3)],
];
// The pose an arm has from its two angles, elbow straight, as elbow and wrist points: so a reach can blend into it.
const fromAngles = (sh: THREE.Vector3, a: [number, number]): [THREE.Vector3, THREE.Vector3] => {
  const d = V(-1, 0, 0).applyEuler(new THREE.Euler(0, a[1], a[0]));
  return [sh.clone().addScaledVector(d, ARM.upper), sh.clone().addScaledVector(d, ARM.upper + ARM.fore)];
};
export function womanAt(p: number, t: number): Woman {
  const slide = smooth(0.33, RELEASE, p);
  const out: Woman = { pos: new THREE.Vector3(), q: new THREE.Quaternion(), arms: [[3.4, 0.5], [1.6, -0.6]], legs: [[-0.03, 0.06], [-0.12, -0.04]], mouth: 0.15, under: 0 };
  if (p < RELEASE) {
    const m = bedMatrix(bedAt(p, t)).multiply(onBed(slide));
    m.decompose(out.pos, out.q, new THREE.Vector3());
    // reaching out as she goes: from the sleeping arms to the ones she flings out, once she is mostly off the bed
    const fling = smooth(0.72, 1, slide);
    out.reach = FLOAT_ARMS.map(([sh, wrist, bow], i) => {
      const [e0, h0] = arm(sh, wrist, bow), [e1, h1] = fromAngles(sh, out.arms[i]);
      return [e0.lerp(e1, fling), h0.lerp(h1, fling)];
    });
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
  // Under, she turns to the lens, sitting back in the water: arms thrown up and out, legs kicking, laughing.
  // Surprised, never in trouble. Then she rises upright, treading water, and laughs as she comes up.
  const qu = upright(V(-0.6, 0, 0.8));
  const qm = q0.clone().slerp(qu, 0.75);
  out.q.copy(q0).slerp(qm, down).slerp(qu, rise);
  const flail = (1 - rise) * down, wob = Math.sin(t * 4) * 0.22 * flail, wob2 = Math.sin(t * 4 + 2) * 0.22 * flail;
  const slid: [number, number][] = [[3.4, 0.5], [1.6, -0.6]], whoa: [number, number][] = [[0.35 + wob, 2.0 + wob], [0.35 + wob2, -2.0 + wob2]];
  const tread: [number, number][] = [[1.4, 0.9], [1.4, -0.9]];
  out.arms = slid.map((a, i) => [mix(mix(a[0], whoa[i][0], down), tread[i][0], rise), mix(mix(a[1], whoa[i][1], down), tread[i][1], rise)]) as [number, number][];
  out.legs = [[-1.0 * down + Math.sin(t * 5) * 0.22 * flail, 0.18], [-0.8 * down + Math.sin(t * 5 + 2) * 0.22 * flail, -0.18]];
  out.mouth = mix(mix(0.5, 0.7, down), 1, smooth(SURFACE, SURFACE + 0.02, p));
  out.under = 1;
  if (p <= SURFACE) return out;

  // Scene 4: she comes up behind him, laughing, swims to her hat, puts it back on and turns to us.
  const hat0 = hatFloat(GRAB, 0);
  // standing on the floor, in to her chest; at the hat she stops an arm's length off, so the brim clears her
  const T0 = V(-0.35, -0.95, 0.05), T1 = V(hat0.x + 1.32, -0.95, hat0.z - 0.15);
  const up = smooth(SURFACE, 0.465, p), go = smooth(0.465, GRAB, p);
  out.pos.copy(top).lerp(T0, up).lerp(T1, go);
  out.pos.x += 0.3 * Math.sin(Math.PI * go);    // round the hat's brim, not through it
  out.pos.y += Math.sin(t * 1.7) * 0.05 * (1 - up) + Math.sin(t * 2.3) * 0.035 * up;
  const toHat = hat0.clone().sub(out.pos).setY(0).normalize();
  out.q.copy(qu).slerp(upright(toHat), up).slerp(upright(LENS), smooth(GRAB + 0.006, ON + 0.004, p));
  out.reach = treading(t, smooth(0.455, 0.475, p) * (1 - smooth(ON, ON + 0.01, p)));
  if (p > GRAB - 0.012 && p < ON + 0.008) {
    // the right hand goes out to the hat, slips its fingers under the near edge of the brim and carries it up to her
    // head. The hand runs on along the forearm, so the wrist is set where the fingertips come to rest under the brim.
    const h = hatAt(p, t, out), hq = h.q.clone().invert(), bow = V(-0.6, 0, -1);
    const inHer = (v: THREE.Vector3) => toLocal(out, v.clone().applyQuaternion(h.q).add(h.pos));
    // the grip slides round the brim as the hat goes up, to her right side by the time it is on
    const right = V(0, 0.45, -0.9).applyQuaternion(out.q).applyQuaternion(hq).setY(0).normalize();
    const grip = RIM.clone().normalize().lerp(right, smooth(0.2, 0.9, smooth(GRAB, ON, p))).setY(0).normalize().multiplyScalar(0.9);
    // aim the fingertips just under the brim, inside its edge, and move the wrist until the rig puts them there
    const want = grip.clone().multiplyScalar(0.8 / 0.9).setY(-BRIM - TIP), w = grip.clone().setY(-0.15);
    const inHat = (v: THREE.Vector3) => v.clone().multiplyScalar(WS).applyQuaternion(out.q).add(out.pos).sub(h.pos).applyQuaternion(hq);
    let r = arm(SHOULDER_R, inHer(w), bow);
    for (let k = 0; k < 6; k++) {
      w.add(want.clone().sub(inHat(fingertip(SHOULDER_R, r[0], r[1]))));
      r = arm(SHOULDER_R, inHer(w), bow);
    }
    const u = smooth(GRAB - 0.012, GRAB - 0.002, p) * (1 - smooth(ON, ON + 0.008, p));
    out.reach[1] = [out.reach[1][0].lerp(r[0], u), out.reach[1][1].lerp(r[1], u)];
  }
  out.legs = [[-0.25 + 0.15 * Math.sin(t * 2.6), 0.15], [-0.1 + 0.15 * Math.sin(t * 2.6 + 2), -0.15]];
  out.mouth = 0.85 + 0.15 * Math.sin(t * 9);
  out.under = 0;
  if (p <= SWIM0) return out;
  // Scenes 6 and 7: an easy swim over to the near edge, the south side, out of everyone's way.
  const sw = smooth(SWIM0, SWIM1, p), from = out.pos.clone();
  out.pos.lerpVectors(from, REST, sw);
  out.pos.y = from.y;
  const dir = REST.clone().sub(from).setY(0).normalize();
  out.q.slerp(upright(dir), smooth(SWIM0, SWIM0 + 0.02, p) * (1 - smooth(SWIM1 - 0.02, SWIM1, p))).slerp(upright(SOUTH), smooth(SWIM1 - 0.02, SWIM1, p));
  out.mouth = mix(out.mouth, 0.35, smooth(SWIM0, SWIM0 + 0.02, p));
  if (p <= SWIM1) return out;
  // Scene 7: she settles at the edge, leaning in, arms folded on the coping and her chin on her hands,
  // smiling out at us, while across the pool behind her the children hug Biscuit. Still in the water:
  // best seat there is.
  const r = smooth(SWIM1, SETTLED, p);
  out.pos.lerpVectors(REST, RESTED, r);
  out.pos.y += Math.sin(t * 1.1) * 0.015 * r;
  out.q.copy(upright(SOUTH)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.36 * r));
  // elbows forward on the coping, an upper arm's length in front of each shoulder; forearms up and in to meet
  // under her chin, so seen from in front they make a V
  const chin = CHIN.clone().multiplyScalar(WS).applyQuaternion(out.q).add(out.pos).add(V(0, -0.075, 0.07));
  const rest = [SHOULDER_L, SHOULDER_R].map((sh): [THREE.Vector3, THREE.Vector3] => {
    const s = sh.clone().multiplyScalar(WS).applyQuaternion(out.q).add(out.pos), side = Math.sign(s.x - out.pos.x), up = ARM.upper * WS;
    const dy = 0.57 - s.y, dz = Math.sqrt(Math.max(0, up * up - 0.03 * 0.03 - dy * dy));
    const elbow = V(s.x + side * 0.03, 0.57, s.z + dz);
    const hand = elbow.clone().addScaledVector(chin.clone().sub(elbow).normalize(), Math.min(ARM.fore * WS, elbow.distanceTo(chin)));
    return [toLocal(out, elbow), toLocal(out, hand)];
  });
  out.reach = out.reach!.map((a, i) => [a[0].clone().lerp(rest[i][0], r), a[1].clone().lerp(rest[i][1], r)]);
  out.look = LOOK7 * smooth(SWIM1 + 0.01, SETTLED + 0.01, p) + 0.05 * Math.sin(t * 0.5);
  out.mouth = mix(out.mouth, 0.25, r);
  out.legs = [[-0.35 + 0.12 * Math.sin(t * 1.4), 0.12], [-0.15 + 0.12 * Math.sin(t * 1.4 + 2.2), -0.12]];
  return out;
}
const SWIM0 = 0.6, SWIM1 = 0.8, SETTLED = 0.845;
const REST = V(2.0, -0.95, 4.3);               // where she swims to, at the south edge, facing out toward us
const RESTED = V(2.0, -0.43, 4.02);            // her hips once she is up on her elbows on the coping, chin on her hands
const SOUTH = V(0, 0, 1), EDGE = 5.0;          // the way she faces at rest, and the pool's south wall
const LOOK7 = -0.35;                           // her head turned a little to her right, to the lens

// Scene 4 timing for the hat: she reaches it at GRAB and has it back on her head by ON.
const GRAB = 0.49, ON = 0.515;
// Where her hand holds the hat, in the hat's own space: the wrist just past the brim's edge on her side, the hand
// reaching in under it. Her side: the way she stands from it at GRAB (T1 in womanAt).
const RIM = (() => {
  const toHer = V(1.32, 0, -0.15).normalize().applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4 + GRAB, 0)).invert());
  return toHer.multiplyScalar(0.9);
})();
const TIP = 0.013;                             // her fingertip's thickness, in feet
// Where the rig puts her fingertips for an arm posed by reach() from shoulder sh to elbow e and wrist h (her space):
// the same turns reach() makes, then the hand's end in the forearm's own space (swimmer.ts).
const ALONG = V(-1, 0, 0), TIP_AT = V(-ARM.fore - ARM.hand, 0.08, 0);
function fingertip(sh: THREE.Vector3, e: THREE.Vector3, h: THREE.Vector3) {
  const q1 = new THREE.Quaternion().setFromUnitVectors(ALONG, e.clone().sub(sh).normalize());
  const q2 = new THREE.Quaternion().setFromUnitVectors(ALONG, h.clone().sub(e).applyQuaternion(q1.clone().invert()).normalize());
  return TIP_AT.clone().applyQuaternion(q1.multiply(q2)).add(e);
}
const LENS = V(-0.15, 0, 1).normalize();       // the way she faces once the hat is back on: toward us
// The hat on the water: it rides on her face as she slides off the bed, comes off as her face reaches the water, and
// stays on the surface where she goes in, lying flat, then drifts toward us until she takes it.
// hatOff(): her face meets the water; hatOff(1): her face is a hand's depth under it and the hat is left behind.
const offs: number[] = [];
function hatOff(n = 0) {
  if (offs[n]) return offs[n];
  let a = 0.33, b = RELEASE;
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (hatOnFace(womanAt(m, 0)).pos.y > (n ? -0.3 : 0.06)) a = m; else b = m; }
  return (offs[n] = a);
}
// It waits by the place she went in, north of the bed, while the bed drifts west out of the way, then floats round
// the bed's old place and south of her as she comes up, to where she takes it (TAKE, the spot of the approved
// scene 4), and waits there for her.
const TAKE = V(-1.03, 0, 1.35);
function hatFloat(p: number, t: number) {
  const o = hatOff(1), a = hatOffFace(womanAt(o, 0), 1).pos.setY(0), w = smooth(o, 0.41, p), u = smooth(0.41, 0.47, p);
  a.add(V(0.3 * w, 0, -0.2 * w));
  const c = V(1.4, 0, 2.8), v = a.multiplyScalar((1 - u) * (1 - u)).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(TAKE, u * u);
  return v.setY(-0.004 + 0.015 * Math.sin(t * 1.5));
}
// The hat over her face while she sleeps: fixed to her head (HAT_FACE in swimmer.ts), so it rises and falls with
// her and the bed and always touches her face.
function hatOnFace(w: Woman) {
  const m = new THREE.Matrix4().compose(w.pos, w.q, V(WS, WS, WS))
    .multiply(new THREE.Matrix4().makeTranslation(NECK.x, NECK.y, NECK.z))
    .multiply(new THREE.Matrix4().makeRotationX(w.look ?? 0))
    .multiply(new THREE.Matrix4().compose(HAT_FACE.pos, HAT_FACE.q, V(1, 1, 1)));
  const pos = new THREE.Vector3(), q = new THREE.Quaternion();
  m.decompose(pos, q, new THREE.Vector3());
  return { pos, q };
}
// The hat as it comes off her face, laid a share of the way flat (0 to 1): pushed off the way it faces, away from her,
// as it lies down, so the crown never swings back over her.
function hatOffFace(w: Woman, lay: number) {
  const h = hatOnFace(w), n = V(0, 1, 0).applyQuaternion(h.q).setY(0).normalize();
  h.pos.addScaledVector(n, 0.75 * lay);
  return h;
}
// The hat on her head, from her pose: on her neck, the head turned, then the hat's own seat and tilt.
function hatOnHead(w: Woman) {
  const m = new THREE.Matrix4().compose(w.pos, w.q, V(WS, WS, WS))
    .multiply(new THREE.Matrix4().makeTranslation(NECK.x, NECK.y, NECK.z))
    .multiply(new THREE.Matrix4().makeRotationX(w.look ?? 0))
    .multiply(new THREE.Matrix4().makeTranslation(HAT_ON.pos.x, HAT_ON.pos.y, HAT_ON.pos.z))
    .multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2 + HAT_ON.tilt));
  const pos = new THREE.Vector3(), q = new THREE.Quaternion();
  m.decompose(pos, q, new THREE.Vector3());
  return { pos, q };
}

// How much the hat shades her: all of it while it lies over her face, none once it is off on the water.
export const hatShade = (p: number) => (p < GRAB ? 1 - smooth(hatOff(), hatOff(1), p) : 0);
export function hatAt(p: number, t: number, woman: Woman) {
  if (p > GRAB) {
    // lifted up off the water in front of her, carried level over her head, just clear of it, and set down on it,
    // so it never passes through her and stays in her hand's reach
    const on = hatOnHead(woman);
    if (p >= ON) return on;
    const u = smooth(GRAB, ON, p), from = hatFloat(GRAB, t), high = on.pos.y + 0.3;
    const over = smooth(0.22, 0.62, u), y = mix(mix(from.y, high, smooth(0, 0.25, u)), on.pos.y, smooth(0.62, 0.92, u));
    const pos = V(mix(from.x, on.pos.x, over), y, mix(from.z, on.pos.z, over));
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4 + GRAB, 0)).slerp(on.q, smooth(0.6, 0.95, u));
    return { pos, q };
  }
  // On her face until it meets the water. Then it stays on the surface and her face goes on down under it: carried
  // along over her face, laying itself flat, until she is a hand's depth down, then left where she went in.
  const o = hatOff(), o1 = hatOff(1), lay = smooth(o, o1, p);
  const { pos, q } = hatOffFace(p < o1 ? woman : womanAt(o1, t), lay);
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.03 * Math.sin(t * 1.2), 0.4 + p, 0.03 * Math.cos(t * 1.4)));
  if (p > o) {
    const y = -0.004 + 0.015 * Math.sin(t * 1.5);
    pos.y = Math.max(pos.y, mix(pos.y, y, lay), y);
    q.slerp(flat, lay);
    pos.lerp(hatFloat(p, t), smooth(o1, o1 + 0.01, p));
  }
  return { pos, q };
}

export { smooth, lin, mix, clamp };
