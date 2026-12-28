import * as THREE from 'three';
import { dye } from '../kit';

export type P3 = [number, number, number];
/** A smooth skin over a grid: p(u, v) with both from 0 to 1. For membranes and rippled metal. */
export function sheet(p: (u: number, v: number) => P3, nu: number, nv: number, colour: number) {
  const pos: number[] = [], at: number[] = [], w = nv + 1;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...p(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j; at.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(at); g.computeVertexNormals();
  return dye(g, colour);
}
