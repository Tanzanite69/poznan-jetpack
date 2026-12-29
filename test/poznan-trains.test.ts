import * as THREE from 'three';
import { expect, it } from 'vitest';
import list from '../src/landmarks/poznan/dworzec';

const yard = list[0], land = (x: number, z: number) => 60 + x * .004 - z * .002;
it('lays the station yard on the ground and runs its trains on the rails', () => {
  const o = yard.build(); o.position.set(100, 60, -200); yard.fit!(o, land); yard.fit!(o, land);
  const roll = o.userData.roll as { cars: THREE.Object3D[]; every: number }[]; let seen = 0, most = 0; const last = new Map<THREE.Object3D, THREE.Vector3>();
  for (let t = 0; t < 560; t += .25) { yard.move!(o, t, 0); for (const r of roll) for (const c of r.cars) {
    if (!c.visible) { last.delete(c); continue; } seen++; const p = c.position, was = last.get(c);
    expect(Math.abs(p.y + 60 - land(p.x + 100, p.z - 200))).toBeLessThan(1); if (was) most = Math.max(most, was.distanceTo(p) / .25); last.set(c, p.clone());
  } }
  expect(seen).toBeGreaterThan(1000); expect(most).toBeLessThan(36);
});
it('stays finite where no ground is known yet', () => { const o = yard.build(); yard.fit!(o, () => null); yard.move!(o, 40, 1); o.traverse(m => { const g = (m as THREE.Mesh).geometry; if (g) { g.computeBoundingBox(); expect(Number.isFinite(g.boundingBox!.max.y)).toBe(true); } }); });
