import * as THREE from 'three';
import type { Landmark } from '../index';
import { flood, lights, shine } from '../kit';
import { beam, block, cornice, dye, Kit, plate, post, prism, type P2 } from './kit';
import { grid, slab, word } from './bits';
import { on, type G } from './stare';

// Around the Malta lake. Outlines after OpenStreetMap, looks after photos (see the commit), backs ESTIMATED.
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };
const R = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// ---- The judges' tower that stands in the lake: a slanting white fin, a cabin with a window to one side, red railings, stairs down to a landing stage. Around it the buoys of the lanes.
/** Rows of buoys along the course: x from the tower, z from its lane. */
const LANES = Array.from({ length: 7 }, (_, i) => -16 - i * 13.5), ALONG = Array.from({ length: 15 }, (_, i) => -210 + i * 20);
function tower() {
  const k = new Kit(), W = 0xe6e6e2, RED = 0xb5303a, lamp: G[] = [];
  // The fin seen from the south: its foot far out to the west, a sharp point.
  const s = new THREE.Shape(([[-3.2, .6], [-2.4, 0], [-2.4, -2], [1, -2], [1, 9.7], [.5, 10.6], [0, 10.5]] as P2[]).map(([x, y]) => new THREE.Vector2(x, y)));
  k.add('stone', plate(s, .4, -2.1, W), plate(s, .4, 2.15, W)).add('stone', block(3.4, 2.6, 4.2, -.9, -2, .2, W), block(.7, 3.6, 4, .6, 6, .2, W));
  k.add('stone', block(6.6, .4, 4.4, 2, 2, .2, W), block(5.4, 3.9, 3.8, 1.7, 2.4, .2, W), block(5.4, .3, 4.5, 2, 6.3, .2, W)).add('glass', block(.1, 2.3, 3.2, 4.44, 3.5, .2, 0x3c5a55), block(1.6, 2.3, 3.9, 3.6, 3.5, .2, 0x3c5a55)).add('paint', block(1, 2.2, .1, 1.7, 2.5, 2.16, 0xc8cbca));
  const rail = (a: P2, b: P2, y: number, y1 = y) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2)); k.add('paint', ...[.5, 1].map(h => beam([a[0], y + h, a[1]], [b[0], y1 + h, b[1]], .035, RED, 5)), ...Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return post(.035, .035, 1, a[0] + (b[0] - a[0]) * t, y + (y1 - y) * t, a[1] + (b[1] - a[1]) * t, RED, 5); })); };
  for (const [y, x0, x1] of [[2.4, 1.1, 5.3], [6.6, 1.1, 4.7]]) { rail([x0, 2.6], [x1, 2.6], y); rail([x0, -2], [x1, -2], y); if (y > 3) rail([x1, -2], [x1, 2.6], y); }
  k.add('paint', ...Array.from({ length: 11 }, (_, i) => block(.7, .05, .3, 2.7 + i * .05, 2.7 + i * .38, 2.45, RED)), beam([2.3, 2.4, 2.45], [2.9, 6.8, 2.45], .04, RED, 4), beam([3, 2.4, 2.45], [3.6, 6.8, 2.45], .04, RED, 4), beam([.4, 10.3, 0], [.4, 14.6, 0], .03, 0x555b5d, 4), block(.35, .5, .3, 1.1, 10, 0, 0x50565a));
  // Stairs and the long low stage to the east.
  k.add('concrete', ...Array.from({ length: 9 }, (_, i) => block(.5, .16, 1.8, 5.5 + i * .5, 2.1 - i * .21, .2, 0xb9b8b2)), block(24, .35, 2.4, 21.6, .1, .2, 0x6b6e6c), block(24.1, .1, 2.5, 21.6, .45, .2, 0xa7a59c)); rail([5.3, 1.2], [9.9, 1.2], 2.2, .5); rail([5.3, -.8], [9.9, -.8], 2.2, .5);
  k.add('steel', ...[12, 20, 28, 33].flatMap(x => [-1, 1.4].map(z => post(.12, .12, 2.4, x, -1.6, z, 0x74797b, 6))));
  // Small buoys between the lanes, larger ones at the line.
  const ball = (x: number, z: number, r: number, c: number) => dye(new THREE.IcosahedronGeometry(r, r > .3 ? 2 : 0).translate(x, r * .3, z), c);
  LANES.forEach((z, i) => k.add('paint', ...ALONG.map(x => ball(x, z, .2, (x + i) % 60 ? 0xd9b73c : 0xe5e3dc)), ball(-3, z, .5, 0xe2512c), ball(98, z, .5, 0xe2512c)));
  k.add('paint', ball(-13, 7, .5, 0xe2512c), ball(-7, -7, .5, 0xe2512c), ball(9, 6, .5, 0xe2512c)); lamp.push(post(.15, .15, .25, .8, 9.8, .2, 0xffe6bc, 8));
  return k.done(lights(lamp, 0xffd9a0));
}

// ---- Termy Maltańskie: a great vaulted hall of grey metal with a glass bow at its eastern end, a lower glass hall that slopes to the lake, sand-coloured brick, broad stairs in the east.
function baths() {
  const k = new Kit(), SAND = 0xc9b083, METAL = 0x7e878d, ROOF = 0xa9b2b6, DARK = 0x3e4b50, WHITE = 0xe4e4df, bulbs: G[] = [];
  const x0 = -103, x1 = 40, z0 = -63, z1 = -17, H = 8.6;
  // Sand-coloured house in front of and beside the halls.
  k.add('brick', prism(R(x0, z1, x1, 16), 0, H, SAND), prism(R(4, 15.9, 40, 16.2), 0, H, SAND), block(2, H, 46, 39, 0, -40, SAND)).add('concrete', prism(R(x0 + .4, z1, x1 - .4, 15.6), H, H + .1, 0x8d8f8a), ...cornice(R(x0, z1, x1, 16), [[H - .1, .12, .35]], 0xb39d74));
  // The great hall: metal walls, a vault from north to south, glass between its trusses at the ends.
  const vault = (u: number) => 10.5 + 7 * Math.sqrt(Math.max(0, 1 - ((u - .5) * 1.72) ** 2)) - 3.6, n = 20, zz = (u: number) => z0 + u * (z1 - z0), bow = (lift: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => [zz(i / n), vault(i / n) + lift]);
  k.add('paint', prism(R(x0, z0, x1 - 2.2, z1), 0, 10, METAL), ...Array.from({ length: 35 }, (_, i) => block(.12, 10, .14, x0 + 2 + i * 4, 0, z0 - .05, 0x6b747a)));
  { const top = bow(.45), low = bow(0), sh = new THREE.Shape([...top, ...low.reverse()].map(([z, y]) => new THREE.Vector2(-z, y))); k.add('steel', plate(sh, x1 - x0 + 4, x0 - 2, ROOF).rotateY(Math.PI / 2)); }
  for (const x of [x0 + .4, x1 - .6]) { const p = bow(0), g = new THREE.Shape([[z0, 9.4], ...p, [z1, 9.4]].map(([z, y]) => new THREE.Vector2(-z, y))); k.add('glass', plate(g, .3, x, 0x86a3b0).rotateY(Math.PI / 2)); const e = x > 0 ? x + .4 : x - .1; for (let i = 0; i < n; i++) k.add('steel', beam([e, p[i][1] - .1, p[i][0]], [e, 9.6, zz((i + (i % 2 ? 1 : 0)) / n)], .11, WHITE, 4), beam([e, 9.6, zz(i / n)], [e, 9.6, zz((i + 1) / n)], .12, WHITE, 4)); }
  // Glass under the eaves on the lake side of the vault.
  k.add('glass', block(x1 - x0 - 6, 2.1, .2, (x0 + x1) / 2, 8.8, z1 + .1, 0x8fabb5)).add('steel', ...grid([x1 - 3, z1 + .2], [x0 + 3, z1 + .2], 8.8, 10.9, 4, 9, DARK));
  // The hall by the lake: its roof falls towards the water, its side edge is a wave.
  { const a = -60, b = 2, zs = Array.from({ length: 19 }, (_, i) => 6 + i * 3.6), y = (z: number) => { const t = (z - 6) / 65; return 11.6 - 5.4 * (t * t * (3 - 2 * t)) + .7 * Math.sin(t * Math.PI * 1.6); }, sh = new THREE.Shape([...zs.map(z => [z, y(z) + .4]), ...[...zs].reverse().map(z => [z, y(z)])].map(([z, v]) => new THREE.Vector2(-z, v)));
    k.add('steel', plate(sh, b - a + 3, a - 1.5, ROOF).rotateY(Math.PI / 2)); const side = new THREE.Shape([[8, .2], ...zs.filter(z => z > 8 && z < 70).map(z => [z, y(z)]), [69, y(69)], [69, .2]].map(([z, v]) => new THREE.Vector2(-z, v)));
    for (const x of [a, b - .2]) k.add('glass', plate(side, .2, x, 0x5d7c80).rotateY(Math.PI / 2)); k.add('glass', block(b - a, y(69) - .3, .2, (a + b) / 2, .2, 69, 0x4a6f6c)); k.add('steel', ...grid([b, 69.2], [a, 69.2], .2, y(69), 3, 2.6, DARK, { wide: .16 }), ...grid([b + .1, 17], [b + .1, 69], .2, 5.8, 4, 2.8, DARK));
    for (let i = 0; i <= 15; i++) { const x = a + 1 + i * 4; k.add('steel', beam([x, .1, 71], [x, 6, 71], .13, DARK, 6), beam([x, 4, 71], [x - 1.8, 6.1, 71], .08, DARK, 4), beam([x, 4, 71], [x + 1.8, 6.1, 71], .08, DARK, 4)); } }
  // Windows in the brick, the blue board, the glass corner in the north-east.
  k.add('glass', ...on([40.1, z1 + 4], [40.1, 16]).at(...[-10, -6.8, -3.6, -.4, 2.8, 6].map(x => slab(2.2, 1.6, .1, x, 3.4, 0x34464f))), ...on([40, 16.3], [4, 16.3]).at(...[-14, -9, 8, 12].map(x => slab(1.6, 1.8, .1, x, 4, 0x34464f)))).add('paint', ...on([40, 16.3], [4, 16.3]).at(slab(12, 5.6, .3, 0, 2.8, 0x2f4d80), ...word('TERMY', 2, 6, 1, 0xf0f0ec, { out: .4 }), ...word('MALTA', 2, 4.2, 1, 0xf0f0ec, { out: .4 })));
  k.add('glass', block(8, 9, 8, 36.6, .2, -59.4, 0x7ea0ad)).add('steel', ...grid([40.7, -63.5], [40.7, -55.3], .2, 9.2, 2, 3, METAL), ...grid([32.5, -63.5], [40.7, -63.5], .2, 9.2, 2, 3, METAL));
  // Stairs down to the street, a white gate with the name, lamps with flat heads.
  { const w = 25, m = -33, x = 41; k.add('stone', prism(R(x - 1, m - w / 2, x + 17, m + w / 2), -5, 1.1, 0xcdbb98), ...Array.from({ length: 12 }, (_, i) => block(.75, 5.6 - i * .4, w, x + 17.4 + i * .75, -4.9, m, i % 2 ? 0xd2c09c : 0xc5b28d))); 
    const g = on([x + 11, m - 9], [x + 11, m + 9]); k.add('paint', ...g.at(block(2, 5.6, 1.4, -8, 1, 0, WHITE), block(2, 5.6, 1.4, 8, 1, 0, WHITE), block(18, 1.5, 1.4, 0, 5.8, 0, WHITE), ...word('TERMY MALTANSKIE', 0, 6.1, 1, 0x2f55a8, { out: 1 })));
    for (const z of [-12.3, -6, 0, 6, 12.3]) { k.add('paint', beam([x + 17.6, 1.9, m + z], [x + 26, -2.6, m + z], .05, WHITE, 5), ...[0, 1, 2, 3].map(i => post(.04, .04, 1, x + 17.8 + i * 2.7, .95 - i * 1.44, m + z, WHITE, 5))); }
    for (const [u, v] of [[46, -46], [46, -20], [54, -46], [54, -20], [60, -47], [60, -19], [69, -47], [69, -19]]) { const y = u > 58 ? -3 : 1; k.add('paint', post(.09, .07, 6 + (1 - y), u, y, v, 0x25292b, 6), block(1.5, .14, .4, u, 7, v, 0x25292b)); bulbs.push(block(1.3, .05, .3, u, 6.95, v, 0xfff0d0)); }
    k.add('grass', prism([[58, -45.5], [72, -45.5], [72, -60], [58, -60]], -4.4, -4.2, 0x5f6b3c, [[41, -45.5], [42, -45.5], [42, -60], [41, -60]].map(([a, b]): P2 => [a + 16, b]))); }
  // Slides beside the lake hall in their bright colours, a white dome.
  { const C = [0xe8872f, 0xe8872f, 0x5fae3f, 0xe6c935, 0x4ab8b0, 0x2f7fc4], path = (i: number, t: number): [number, number, number] => i < 2 ? [9 + 3.4 * Math.cos(t * 12 + i * 3), 6.6 - 5.8 * t, 24 + 3.4 * Math.sin(t * 12 + i * 3) + t * 5] : [14.5 + (i - 2) * 2.6, .6 + 6 * (1 - t) ** 1.3 + .5 * Math.sin(t * 11), 20 + t * 17];
    C.forEach((c, i) => { const m = i < 2 ? 30 : 12; for (let j = 0; j < m; j++) k.add('paint', i < 2 ? beam(path(i, j / m), path(i, (j + 1) / m), .5, c, 7) : beam(path(i, j / m), path(i, (j + 1) / m), .62, c, 5)); });
    k.add('steel', ...[13, 18, 23].flatMap(x => [19, 22].map(z => post(.12, .12, 7, x, 0, z, 0x8e9799, 6))), block(12, .2, 3.4, 18.5, 6.8, 19.6, 0x9aa2a4)); k.add('paint', dye(new THREE.SphereGeometry(4.6, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(33, 0, 23), 0xdfe3e2)); }
  return k.done(lights(bulbs, 0xffeccb));
}

export default [
  { name: 'Wieża sędziowska na Malcie', lat: 52.401169, lon: 16.977938, look: 8, build: tower, move: night(0xffe6c0, .3, 10) },
  { name: 'Termy Maltańskie', lat: 52.4052, lon: 16.9743, look: -4, high: true, build: baths, move: night(0xffe2b4, .3, 12) },
] satisfies Landmark[];
