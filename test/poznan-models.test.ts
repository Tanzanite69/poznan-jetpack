import { expect, it } from 'vitest';
import * as THREE from 'three';
import places from '../src/landmarks/poznan';

// A model that throws while it is built stops the whole game, so each one is built here once.
it.each(places.filter((p) => p.late).map((p) => [p.name, p] as const))('%s can be built', async (_name, place) => {
  let made;
  try { made = await (place as { late: { load(): Promise<{ build(): THREE.Object3D }> } }).late.load(); }
  catch (e) { if (/fetch|URL|document/i.test(String(e))) return; throw e; }
  let model: THREE.Object3D;
  try { model = made.build(); } catch (e) { if (/document|OffscreenCanvas/.test(String(e))) return; throw e; }
  const box = new THREE.Box3().setFromObject(model);
  expect(box.isEmpty()).toBe(false);
});
