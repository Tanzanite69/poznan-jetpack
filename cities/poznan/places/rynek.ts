import * as THREE from 'three';
import type { Landmark } from '../../../src/landmarks';
import { dye, flood, group, lights, made, plate, shine, type Made } from '../../../src/landmarks/kit';
import { block } from '../kit';

// The market square of "Poznań After Hours", by the owner of this project. tools/poznan/rynek.cjs packs it.
async function load(file: string): Promise<THREE.Group> {
  const res = await fetch(import.meta.env.BASE_URL + 'poznan/' + file);
  if (!res.ok || !res.body) throw new Error(`${file}: ${res.status}`);
  // Some servers unpack .bin files themselves, so look at the first two bytes.
  let raw = await res.arrayBuffer(); const b = new Uint8Array(raw);
  if (b[0] === 31 && b[1] === 139) raw = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))) as { what: Made | 'lamp'; n: number; t: number }[];
  let at = 4 + n; const cut = (bytes: number) => raw.slice(at, at += bytes), o = new THREE.Group();
  for (const h of head) {
    const p = new Int16Array(cut(h.n * 6)), nor = new Int8Array(cut(h.n * 4)), c = new Uint8Array(cut(h.n * 4)), ix = new Uint32Array(cut(h.t * 4)), pos = new Float32Array(h.n * 3), col = new Float32Array(h.n * 3);
    for (let i = 0; i < p.length; i++) { if (i >= 3) p[i] += p[i - 3]; pos[i] = p[i] / 100; }
    for (let i = 1; i < ix.length; i++) ix[i] = (ix[i] + ix[i - 1]) >>> 0;
    const g = new THREE.BufferGeometry(), normal = new Float32Array(h.n * 3);
    for (let i = 0; i < h.n; i++) for (let k = 0; k < 3; k++) { col[i * 3 + k] = c[i * 4 + k] / 255; normal[i * 3 + k] = nor[i * 4 + k] / 127; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    o.add(h.what === 'lamp' ? lights([g], 0xffb868) : made([g], h.what));
  }
  return o;
}
/** Gold numerals and hands on a dark face, turned to the east like the front of the town hall. */
function clock() {
  const s = new THREE.Shape(); s.absarc(0, 0, 1.25, 0, Math.PI * 2, false);
  const gold = Array.from({ length: 12 }, (_, i) => block(.12, .32, .06, 0, .86, -.12, 0xe0b64e).rotateZ(-i * Math.PI / 6));
  gold.push(block(.13, .75, .05, 0, -.05, -.18, 0xe0b64e).rotateZ(.95), block(.09, 1.05, .05, 0, -.05, -.22, 0xe0b64e).rotateZ(-1.9), dye(new THREE.TorusGeometry(1.25, .1, 6, 28).translate(0, 0, -.08), 0xe0b64e));
  const o = group(made([plate(s, .08, -.08, 0x14181c)], 'paint'), made(gold, 'gold'));
  o.position.set(44.72, 22.55, -26.88); o.rotation.y = -Math.atan2(.9557, -.2944);
  return o;
}
const at = { lat: 52.408274, lon: 16.933602 };
export default [
  { name: 'Ratusz', ...at, build: () => new THREE.Group(), move: (o, _t, night) => { flood(o, night, 0xffd9a0, .55, 26); shine(o, night); } },
  { name: 'Stary Rynek', ...at, build: () => new THREE.Group(), move: (o, _t, night) => { flood(o, night, 0xffc98a, .12, 9); shine(o, night, 1.6); } },
] satisfies Landmark[];
export const square = async () => { const o = await load('rynek.bin'); o.add(clock()); return o; };
export const houses = () => load('kamienice.bin');

