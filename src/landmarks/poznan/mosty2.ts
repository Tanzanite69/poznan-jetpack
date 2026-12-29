import * as THREE from 'three';
import type { Landmark } from '../index';
import { flood, lights, shine } from '../kit';
import { beam, block, dye, group, Kit, lathe, post } from './kit';
import { onDeck } from './mosty';

// More bridges, in the same way as mosty.ts: the game lays the deck, these are the railings, lamps and piers. x runs along the bridge, y = 0 is the deck.
// Bearings and sizes follow the outlines in OpenStreetMap. ESTIMATED from street photos: heights and spacing. No photo showed the piers.
type G = THREE.BufferGeometry;
/** Railing or parapet along one edge in fields of `every` metres, short enough to follow the deck. */
const fields = (half: number, every: number, make: (x: number, l: number) => G[]) => { const n = Math.max(1, Math.round(half * 2 / every)), l = half * 2 / n; return Array.from({ length: n }, (_, i) => make(-half + (i + .5) * l, l)).flat(); };
/** The girder one sees from the bank, in short pieces, a little lower towards each pier. */
const girder = (half: number, z: number, deep: number, c: number) => fields(half, 3, (x, l) => [block(l + .02, .35, .5, x, -.36, z, 0xbab7ad), block(l + .02, deep, .3, x, -.36 - deep, z - Math.sign(z) * .45, c)]);
const lit = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

// ---- Most Bolesława Chrobrego over the Warta: long and plain, pale green railings, grey masts with one arm. Its northern half was closed for works in October 2026; shown open.
const CHROBRY = { long: 60, half: 13.2 };
function chrobry() {
  const k = new Kit(), GREEN = 0xa9c4a0, GREY = 0x7f868a, bulbs: G[] = [];
  for (const s of [-1, 1]) {
    const z = s * 12.9;
    k.add('paint', ...fields(60, 2, (x, l) => [block(l + .02, .08, .12, x, 1.06, z, GREEN), block(l + .02, .06, .07, x, .14, z, GREEN), block(.09, 1.12, .12, x - l / 2, 0, z, GREEN), ...Array.from({ length: 9 }, (_, i) => block(.03, .88, .05, x - l / 2 + (i + .9) * l / 9.8, .18, z, GREEN))]));
    // Guard rail between the road and the footway.
    k.add('steel', ...fields(59, 3, (x, l) => [block(l + .02, .3, .07, x, .52, s * 9.6, 0x959b9c), block(.12, .8, .1, x, 0, s * 9.68, 0x838a8b)]), ...girder(60, z, 1.9, 0x8b9494));
    for (const x of [-54, -27, 0, 27, 54]) { const q = s * 10.2; k.add('paint', post(.13, .08, 8.6, x, 0, q, GREY, 7), beam([x, 8.5, q], [x, 9.1, q - s * 2.2], .05, GREY, 5), block(.26, .12, .8, x, 9.02, q - s * 2.5, GREY)); bulbs.push(block(.2, .05, .6, x, 8.97, q - s * 2.5, 0xfff0d4)); }
  }
  for (const x of [-21, 21]) k.add('concrete', block(2, 9, 23, x, -11.3, 0, 0xa19d92), block(2.6, .7, 25, x, -2.7, 0, 0xaba79c), ...[-1, 1].map(s => post(1, 1, 9, x, -11.3, s * 11.5, 0xa19d92, 10)));
  return group(k.done(lights(bulbs, 0xffdca8)));
}

// ---- Most Teatralny over the railway: a pale parapet between stepped stone pillars, black cast-iron lamps with a scroll and one hanging bell.
const TEATR = { long: 21, half: 9.1 };
/** The lamp of Fredry street. s: which way it hangs. */
function crook(k: Kit, bulbs: G[], x: number, z: number, s: number) {
  const B = 0x1c1f22;
  k.add('paint', lathe([[0, 0], [.34, 0], [.34, .3], [.24, .4], [.2, 1.1], [.24, 1.25], [.15, 1.4], [.13, 2.4], [.16, 2.5], [.09, 2.7], [.06, 6.4], [.1, 6.5], [.05, 6.7], [0, 6.7]], B, 9).translate(x, 0, z));
  // The bow over the top, small scrolls at both of its ends.
  const bow = Array.from({ length: 9 }, (_, i): [number, number, number] => { const a = i / 8 * Math.PI; return [x, 6.7 + Math.sin(a) * .62, z - s * (.62 - Math.cos(a) * .62)]; });
  k.add('paint', ...bow.slice(1).map((b, i) => beam(bow[i], b, .04, B, 4)), ...[[.24, 6.55, .16], [1.02, 6.95, .15]].map(([d, y, r]) => dye(new THREE.TorusGeometry(r, .03, 4, 10).rotateY(Math.PI / 2).translate(x, y, z - s * d), B)),
    lathe([[0, .75], [.08, .7], [.1, .45], [.24, .36], [.27, .1], [.42, 0], [0, .04]], B, 10).translate(x, 5.96, z - s * 1.24));
  bulbs.push(lathe([[0, -.22], [.14, -.18], [.2, -.04], [.18, .04], [0, .04]], 0xffe9c4, 9).translate(x, 5.96, z - s * 1.24));
}
function theatre() {
  const k = new Kit(), PALE = 0xd9d3bf, STONE = 0x8d8578, bulbs: G[] = [];
  for (const s of [-1, 1]) {
    const z = s * 8.85;
    k.add('concrete', ...fields(19.6, 4, (x, l) => [block(l + .02, .82, .26, x, .04, z, PALE), block(l + .02, .2, .42, x, .86, z, 0xe2ddcb), block(l - .9, .42, .32, x, .24, z, 0xcac3ae), block(.5, 1.16, .46, x - l / 2, 0, z, PALE)]));
    for (const x of [-20.4, 20.4]) k.add('ashlar', block(1.9, 1.9, 1.5, x, 0, z, STONE), block(1.4, 1, 1.1, x, 1.9, z, STONE), block(1.6, .22, 1.3, x, 2.9, z, 0x9a9284));
    k.add('steel', ...girder(20, z, 1.4, 0x5d6663)); for (const x of [-12, 12]) crook(k, bulbs, x, s * 5.6, -s);
  }
  for (const x of [-7.5, 7.5]) k.add('concrete', ...[-7, -2.4, 2.4, 7].map(z => post(.45, .45, 5, x, -7.2, z, 0x9d988c, 9)), block(1.1, .7, 16.4, x, -2.3, 0, 0xa5a094));
  return group(k.done(lights(bulbs, 0xffcf8a)));
}

// ---- Most Uniwersytecki by Kaponiera, wider than long: panels of pierced metal between steel posts, a round handrail, tapering masts that lean and bend.
// Because it is so wide, the finder has to follow it along the railway: the model is built along the street and then turned by a quarter.
const UNI = { long: 26, half: 11.8 };
function university() {
  const k = new Kit(), PANEL = 0xb4b9b9, POST = 0x8a9092, bulbs: G[] = [];
  for (const s of [-1, 1]) {
    const z = s * 25.7;
    k.add('steel', ...fields(11.8, 2, (x, l) => [block(.12, 1.16, .2, x - l / 2, 0, z, POST), beam([x - l / 2, 1.2, z - s * .06], [x + l / 2, 1.2, z - s * .06], .05, 0xc9cdcd, 6)]))
      .add('paint', ...fields(11.8, 2, (x, l) => [block(l - .24, .86, .04, x, .14, z, PANEL), ...Array.from({ length: 5 }, (_, j) => block(l - .4, .035, .06, x, .26 + j * .15, z, 0x868d8e)), ...Array.from({ length: 9 }, (_, j) => block(.03, .78, .06, x - l / 2 + (j + 1) * l / 10, .18, z, 0x9da3a3))]), ...girder(11.8, z, 1.2, 0x9a9b95));
    for (const x of [-8, 8]) { const q = s * 23.6, bend: [number, number, number][] = [[x, 0, q], [x, 3, q - s * .15], [x, 6, q - s * .65], [x, 8.4, q - s * 1.6], [x, 9.6, q - s * 2.8]]; k.add('paint', ...bend.slice(1).map((b, i) => beam(bend[i], b, .13 - i * .022, 0x9ba1a3, 7)), block(.22, .1, .9, x, 9.58, q - s * 3.1, 0x9ba1a3)); bulbs.push(block(.16, .04, .7, x, 9.54, q - s * 3.1, 0xf4f4ff)); }
  }
  for (const x of [-5.5, 5.5]) k.add('concrete', ...Array.from({ length: 7 }, (_, i) => post(.42, .42, 5, x, -7, -22.5 + i * 7.5, 0xa9a69c, 9)), block(1, .6, 48, x, -2, 0, 0xadaaa0));
  const o = k.done(lights(bulbs, 0xf0ecff)); o.traverse((m) => { (m as THREE.Mesh).geometry?.rotateY(Math.PI / 2); });
  return group(o);
}

export default [
  { name: 'Most Bolesława Chrobrego', lat: 52.409916, lon: 16.945056, look: -6.2, build: chrobry, move: lit(0xfff0d0, .3, 10), ...onDeck(CHROBRY, -6.2) },
  { name: 'Most Teatralny', lat: 52.410267, lon: 16.914932, look: 19.7, build: theatre, move: lit(0xffe0b0, .35, 8), ...onDeck(TEATR, 19.7) },
  { name: 'Most Uniwersytecki', lat: 52.407631, lon: 16.914228, look: 102.5, build: university, move: lit(0xe8ecff, .3, 9), ...onDeck(UNI, 102.5) },
] satisfies Landmark[];
