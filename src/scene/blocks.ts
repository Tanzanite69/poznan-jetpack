import * as THREE from 'three';
import { RUN } from '../shared/blocks';

const frustum = new THREE.Frustum(), clip = new THREE.Matrix4(), box = new THREE.Box3(), eye = new THREE.Vector3(), back = new THREE.Matrix4();
/** Blocks with less than this many triangles between them are drawn in one go. */ const GAP = 900;

/** The index never changes. Each camera draws only the blocks in its view: three.js the first stretch, and the rest right after it, while everything is still bound.
 * reach: small things such as kerbs and paint are left out farther away than so many metres, where they are thinner than a point. */
export function inView(mesh: THREE.Mesh, runs: Float32Array, reach = Infinity) {
  const g = mesh.geometry, bounds = g.boundingBox = new THREE.Box3(), more: number[] = [], /** Asked now: once the card has the numbers, the page lets go of them. */ size = g.index?.array.BYTES_PER_ELEMENT ?? 4;
  for (let i = 0; i < runs.length; i += RUN) bounds.expandByPoint(box.min.fromArray(runs, i)).expandByPoint(box.max.fromArray(runs, i + 3));
  g.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());
  const select = (camera: THREE.Camera, far: number) => {
    more.length = 0;
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld));
    if (!frustum.intersectsBox(bounds)) return g.setDrawRange(0, 0);
    if (far < Infinity) eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back.copy(mesh.matrixWorld).invert());
    let start = -1, end = -1, first = true;
    const put = () => { if (first) { g.setDrawRange(start, end - start); first = false; } else more.push(start, end - start); };
    for (let i = 0; i < runs.length; i += RUN) {
      box.min.fromArray(runs, i); box.max.fromArray(runs, i + 3);
      if (!frustum.intersectsBox(box) || (far < Infinity && box.distanceToPoint(eye) > far)) continue;
      const a = runs[i + 6], b = a + runs[i + 7];
      if (start < 0) start = a; else if (a - end > GAP * 3) { put(); start = a; }
      end = b;
    }
    if (start < 0) g.setDrawRange(0, 0); else put();
  };
  const rest = (r: THREE.WebGLRenderer) => {
    if (!more.length || !g.index) return;
    const gl = r.getContext(), type = size === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, info = r.info.render;
    for (let i = 0; i < more.length; i += 2) { gl.drawElements(gl.TRIANGLES, more[i + 1], type, more[i] * size); info.calls++; info.triangles += more[i + 1] / 3; }
  };
  mesh.onBeforeRender = (_, _scene, camera) => select(camera, reach);
  mesh.onAfterRender = rest;
  mesh.onBeforeShadow = (_, _o, _camera, shadow) => select(shadow, Infinity);
  mesh.onAfterShadow = rest;
}
