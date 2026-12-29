import * as THREE from 'three';
import type { World } from '../../world';
import type { Landmark } from '../index';
import { flood, lights, shine } from '../kit';
import { beam, block, group, Kit, lathe, post } from './kit';

// Bridges. The game lays the deck itself, from the map. These are the arches that stand on it: x runs along the bridge, y = 0 is the deck.
// ESTIMATED: all lengths, widths and bearings, no survey was at hand. So each model looks for the real deck around its pin,
// turns to it, stretches to its length and width, follows its height, and stays hidden as long as there is none.

/** What a model was drawn for: half the length and half the width of the deck. */
interface Drawn { long: number; half: number }
interface Found { x: number; z: number; turn: number; long: number; half: number; ys: number[] }
type Deck = (x: number, z: number) => number | null;
const STEP = 4, SAMPLES = 24;

/** The deck across a line at a point: offset of its middle and half its width. Gaps between road and footway count as deck. */
function across(deck: Deck, x: number, z: number, dx: number, dz: number, reach: number) {
  const runs: [number, number][] = [];
  for (let v = -reach; v <= reach; v += .5) if (deck(x - dz * v, z + dx * v) !== null) { const l = runs.at(-1); if (l && v - l[1] <= 3) l[1] = v; else runs.push([v, v]); }
  const best = runs.filter(([a, b]) => b - a > 1.5).sort((a, b) => Math.max(0, a[0], -a[1]) - Math.max(0, b[0], -b[1]))[0];
  return best && { off: (best[0] + best[1]) / 2, half: (best[1] - best[0]) / 2 + .25 };
}
/** Finds the deck near (x, z) that runs roughly along `turn` (radians, from east to south). */
export function findDeck(deck: Deck, x: number, z: number, turn: number, reach = 30): Found | null {
  let half = 0;
  for (let round = 0; round < 3; round++) {
    const dx = Math.cos(turn), dz = Math.sin(turn), a = across(deck, x - dx * 12, z - dz * 12, dx, dz, reach), b = across(deck, x + dx * 12, z + dz * 12, dx, dz, reach);
    if (!a || !b) return null;
    const off = (a.off + b.off) / 2; x -= dz * off; z += dx * off; turn += Math.atan2(b.off - a.off, 24); half = Math.min(a.half, b.half); reach = Math.max(6, half + 4);
  }
  const dx = Math.cos(turn), dz = Math.sin(turn), end = (s: number) => { let d = 0; while (d < 160 && deck(x + dx * s * (d + STEP), z + dz * s * (d + STEP)) !== null) d += STEP; return d; };
  const back = end(-1), on = end(1), mid = (on - back) / 2, long = (on + back) / 2;
  if (long < 10) return null;
  x += dx * mid; z += dz * mid;
  const ys = Array.from({ length: SAMPLES + 1 }, (_, i) => { const u = (i / SAMPLES * 2 - 1) * long; return deck(x + dx * u, z + dz * u) ?? NaN; });
  for (let i = 1; i <= SAMPLES; i++) if (Number.isNaN(ys[i])) ys[i] = ys[i - 1];
  for (let i = SAMPLES; i--;) if (Number.isNaN(ys[i])) ys[i] = ys[i + 1];
  return ys.some(Number.isNaN) ? null : { x, z, turn, long, half, ys };
}
/** Moves every point along with the deck. The first shape is kept, so that this can be done again. */
function lay(o: THREE.Object3D, f: Found, drawn: Drawn, y: number) {
  const k = THREE.MathUtils.clamp(f.long / drawn.long, .55, 1.7), wider = THREE.MathUtils.clamp(f.half - drawn.half, -drawn.half * .3, 5);
  o.traverse((q) => {
    const g = (q as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; if (!g) return;
    const p = g.attributes.position as THREE.BufferAttribute, own = (g.userData.own ??= Float32Array.from(p.array)) as Float32Array;
    for (let i = 0; i < own.length; i += 3) {
      const u = own[i] * k, t = THREE.MathUtils.clamp((u / f.long + 1) / 2, 0, 1) * SAMPLES, j = Math.min(SAMPLES - 1, Math.floor(t));
      p.setXYZ(i / 3, u, own[i + 1] + f.ys[j] + (f.ys[j + 1] - f.ys[j]) * (t - j) - y, own[i + 2] + Math.sign(own[i + 2]) * wider);
    }
    p.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
  });
}
/** Hidden until the ground is there, then looks for the deck again whenever the streets change. */
export const onDeck = (drawn: Drawn, look: number): Pick<Landmark, 'fit' | 'visit' | 'body'> => ({
  // No walls: they would stay where the estimate was. An empty list still lets a jetpack land on the arches.
  body: [],
  fit(o) { o.userData.seek = true; if (!o.userData.laid) o.children[0].visible = false; },
  visit(o, _t, _n, _x, _z, world: World) {
    if (!o.userData.seek) return false;
    o.userData.seek = false;
    const { x, y, z } = o.position, a = look * Math.PI / 180, inner = o.children[0], f = findDeck((u, v) => { const h = world.floor(u, v, 1e3); return h.deck && !h.tunnel ? h.y : null; }, x, z, a);
    // A much narrower deck is another bridge, or only one of several beside each other.
    const fits = !!f && f.half > drawn.half * .7;
    inner.visible = o.userData.laid = fits;
    if (!f || !fits) return false;
    const c = Math.cos(a), s = Math.sin(a), dx = f.x - x, dz = f.z - z;
    inner.position.set(dx * c + dz * s, 0, dz * c - dx * s); inner.rotation.y = -(f.turn - a);
    lay(inner, f, drawn, y);
    return false;
  },
});

/** A box-shaped arch from foot to foot with flat uprights down to the deck. */
function arch(z: number, half: number, rise: number, deep: number, wide: number, uprights: number, flat: number, thick: number, c: number, seam = 0) {
  const at = (x: number) => rise * (1 - (x / half) ** 2), g: THREE.BufferGeometry[] = [], n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n * 2 - 1) * half, b = ((i + 1) / n * 2 - 1) * half, L = Math.hypot(b - a, at(b) - at(a));
    // Thicker towards the feet.
    const d = deep * (1 + .35 * Math.abs((a + b) / 2 / half) ** 2);
    g.push(block(L + d * .16, d, wide, 0, -d / 2, 0, c).rotateZ(Math.atan2(at(b) - at(a), b - a)).translate((a + b) / 2, (at(a) + at(b)) / 2, z));
  }
  for (let i = 1; i <= uprights; i++) {
    const x = (i / (uprights + 1) * 2 - 1) * half, h = at(x); if (h < deep) continue;
    g.push(block(flat, h, thick, x, 0, z, c));
    if (seam) for (let y = seam; y < h - .5; y += seam) g.push(block(flat + .05, .07, thick + .05, x, y, z, 0xb9b29c));
  }
  return g;
}
/** A long bar in short pieces, so that it can follow a deck that rises and falls. */
const run = (half: number, h: number, d: number, y: number, z: number, c: number) => { const n = Math.ceil(half / 2), l = half * 2 / n; return Array.from({ length: n }, (_, i) => block(l, h, d, -half + (i + .5) * l, y, z, c)); };
/** Railing along one edge, posts and flat bars. */
function railing(z: number, half: number, c: number, every: number, h = 1.1) {
  const g = [...run(half, .09, .1, h - .09, z, c), ...run(half, .06, .07, .12, z, c)];
  for (let x = -half; x <= half; x += every) g.push(block(.07, h, .1, x, 0, z, c));
  for (let x = -half; x < half; x += .32) g.push(block(.025, h - .2, .05, x, .12, z, c));
  return g;
}

// ---- Most Biskupa Jordana: two red arches between Ostrów Tumski and Śródka. The span stood in the old St. Roch bridge before.
const JORDAN: Drawn = { long: 34, half: 6.2 };
function jordan() {
  const k = new Kit(), RED = 0xb4282b, IRON = 0x3e444b, bulbs: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    k.add('paint', ...arch(s * 4.7, 27, 6.6, .95, .75, 11, .62, .34, RED), ...railing(s * 6, 34, IRON, 2.4));
    for (const x of [-32, 32]) {
      k.add('paint', lathe([[0, 0], [.3, 0], [.3, .35], [.2, .5], [.22, 1.3], [.14, 1.5], [.15, 2.4], [.09, 2.6], [.07, 5.3], [0, 5.3]], 0x17191b, 10).translate(x, 0, s * 5.5), lathe([[0, .55], [.34, .3], [.05, .75], [0, .8]], 0x17191b, 8).translate(x, 5.4, s * 5.5));
      bulbs.push(lathe([[0, 0], [.14, .02], [.24, .35], [0, .4]], 0xffe9c4, 8).translate(x, 5.35, s * 5.5));
    }
  }
  return group(k.done(lights(bulbs, 0xffcf8a)));
}
// ---- Most św. Rocha: two cream arches between the road and the footways, broad uprights, white masts with round reflectors.
const ROCH: Drawn = { long: 60, half: 15 };
function roch() {
  const k = new Kit(), CREAM = 0xded8c4, WHITE = 0xe9e9e4, SAND = 0xd9c48f, bulbs: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    k.add('paint', ...arch(s * 9.9, 38, 11.5, 1.5, 1.7, 12, 1.75, .7, CREAM, 2.6));
    // Guard rail beside the road, panels and a rail at the outer edge.
    k.add('steel', ...run(59, .28, .07, .62, s * 8.5, 0x8f9698), ...run(59, .1, .1, 1.02, s * 8.55, 0x8f9698), ...Array.from({ length: 48 }, (_, i) => block(.14, 1, .12, -58.7 + i * 2.5, 0, s * 8.62, 0x7d8486)));
    k.add('stone', ...[-1, 1].flatMap(e => Array.from({ length: 8 }, (_, i) => block(1.9, 1, .16, e * (43 + i * 2), .05, s * 14.7, SAND)))).add('paint', ...run(59, .1, .14, 1.12, s * 14.7, 0x5e5a50), ...Array.from({ length: 112 }, (_, i) => i * .7 - 38.8).filter(x => x < 39).map(x => block(.07, 1.1, .09, x, 0, s * 14.7, 0x8a7a55)));
    for (const x of [-54, -42, 42, 54]) {
      const z = s * 12.8, i = -s; // the arm reaches over the road
      k.add('paint', post(.17, .1, 10.6, x, 0, z, WHITE, 8), post(.03, .02, 2.4, x, 10.6, z, WHITE, 5), beam([x, 7.6, z], [x, 9.3, z + i * 2.2], .06, WHITE), beam([x, 8.7, z], [x, 9.4, z + i * 2.4], .08, WHITE), beam([x, 9.4, z + i * 2.4], [x, 9.55, z + i * 5], .07, WHITE), beam([x, 4.5, z], [x, 4.9, z - i * .9], .05, WHITE),
        lathe([[0, .1], [.62, .24], [.6, .3], [0, .16]], WHITE, 14).rotateX(-i * .5).translate(x, 5.5, z - i * .95), post(.09, .09, .7, x, 4.6, z - i * .9, WHITE, 8));
      bulbs.push(block(.3, .07, .9, x, 9.44, z + i * 5.2, 0xfff0d4), post(.1, .08, .12, x, 5.3, z - i * .9, 0xfff0d4, 8));
    }
  }
  return group(k.done(lights(bulbs, 0xffdca8)));
}
const lit = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Most Biskupa Jordana', lat: 52.411577, lon: 16.950876, look: 8.9, build: jordan, move: lit(0xffb090, .5, 9), ...onDeck(JORDAN, 12) },
  { name: 'Most św. Rocha', lat: 52.402027, lon: 16.944798, look: 29, build: roch, move: lit(0xfff0d0, .45, 14), ...onDeck(ROCH, 38) },
] satisfies Landmark[];
