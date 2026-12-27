// Arms and legs in two parts, an elbow or a knee between them, aimed at points rather than posed by angles.
// A limb hangs along -x from its joint; reach() turns it so the bend lands on one point and the end on another.
import * as THREE from 'three';
import { piece, merge, tag, type Look } from './geo';

const sphere = (r: number, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);

// A limb part that narrows: from a (radius ra) to b (radius rb), rounded at both ends.
export function taper(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, look: Look) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(rb, ra, d.length(), 14, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return merge([tag(g, look), piece(sphere(ra), look, a.x, a.y, a.z), piece(sphere(rb), look, b.x, b.y, b.z)]);
}
export const P = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export interface Limb { root: THREE.Group; mid: THREE.Group; l1: number; l2: number }

// upper: from the joint to the bend; lower: from the bend to the end; end: the hand or foot, if any.
export function limb2(paint: THREE.Material, upper: THREE.BufferGeometry, lower: THREE.BufferGeometry, l1: number, l2: number): Limb {
  const root = new THREE.Group(), mid = new THREE.Group();
  root.add(new THREE.Mesh(upper, paint));
  mid.position.set(-l1, 0, 0);
  mid.add(new THREE.Mesh(lower, paint));
  root.add(mid);
  return { root, mid, l1, l2 };
}

const X = new THREE.Vector3(-1, 0, 0), d1 = new THREE.Vector3(), d2 = new THREE.Vector3(), qi = new THREE.Quaternion();
// e and h are in the space of the limb's parent: the bend goes toward e, the end toward h.
export function reach(l: Limb, e: THREE.Vector3, h: THREE.Vector3) {
  d1.copy(e).sub(l.root.position).normalize();
  l.root.quaternion.setFromUnitVectors(X, d1);
  qi.copy(l.root.quaternion).invert();
  d2.copy(h).sub(e).applyQuaternion(qi).normalize();
  l.mid.quaternion.setFromUnitVectors(X, d2);
}

// Where the bend goes for a limb from j to f, bowing toward bend (any direction not along the limb).
const u = new THREE.Vector3(), w = new THREE.Vector3();
export function bendAt(j: THREE.Vector3, f: THREE.Vector3, l1: number, l2: number, bend: THREE.Vector3, out = new THREE.Vector3()) {
  u.copy(f).sub(j);
  const d = Math.min(Math.max(u.length(), 1e-3), (l1 + l2) * 0.999);
  u.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  w.copy(bend).addScaledVector(u, -bend.dot(u)).normalize();
  return out.copy(j).addScaledVector(u, a).addScaledVector(w, h);
}
