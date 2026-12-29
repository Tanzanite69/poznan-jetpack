import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, dye, hip, Kit, lathe, ngon, opening, outset, plate, post, prism, rect, type P2 } from './kit';
import { cw, panes, slab, spread } from './bits';
import { on, type G } from './stare';
import { settle } from './warta';

// The Citadel and other parks. Places after OpenStreetMap, looks after photos (see the commit). Works of living artists are only plain masses here.
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };
const turned = (g: G[], a: number, x: number, z: number, y = 0) => g.map((p) => p.rotateY(-a).translate(x, y, z));

// ---- Dzwon Pokoju: the shape of the tower is an artist's work, so there are only two plain posts of concrete here, with a bell between them.
function bell() {
  const k = new Kit(), C = 0xa89f8c;
  k.add('ashlar', prism(ngon(5.4, 8, Math.PI / 8), -1, .16, 0x98948a)).add('concrete', ...[-1, 1].flatMap(s => [block(2.2, 12, .8, 0, .1, s * 1.35, C), block(2.4, .8, 1, 0, .1, s * 1.35, 0xb4b1a7)]));
  k.add('steel', beam([0, 11.4, -1.2], [0, 11.4, 1.2], .11, 0x3a3f40, 6)).add('copper', lathe([[.1, 0], [.62, 0], [.56, .16], [.42, .5], [.34, .85], [.2, 1], [0, 1.02]], 0x4f6e66, 16).translate(0, 10.3, 0));
  return k.done();
}

// ---- Pomnik Armii Poznań: the work itself is not copied. Its broad steps and terrace, on them one plain leaning mass of pale metal.
function army() {
  const k = new Kit(), S = 0xaaa79f;
  k.add('ashlar', ...Array.from({ length: 6 }, (_, i) => prism(rect(34 - i * 1.6, 20 - i * 1.6), i ? i * .22 - .22 : -2, (i + 1) * .22, i % 2 ? S : 0xa19e96))); k.add('stone', prism(rect(17, 7, 0, -2.4), 1.3, 2.5, 0xb7b9b6), prism(rect(18.4, 8.2, 0, -2.4), 2.5, 3.1, 0xc2c4c1));
  k.add('steel', prism(rect(5, 3.6, 0, -2.4), 3.1, 13, 0xaeb4b6, rect(2.4, 2, 1.8, -2.4))); return k.done();
}

// ---- Muzeum Uzbrojenia: a bent wall of yellow brick with round gates, tanks before it, aeroplanes behind it, two glass roofs on grey trusses. Machines are simple shapes; which stands where is after the map, their bearings ESTIMATED.
const TANKS: [number, number, number][] = [[25.6, 46.7, 1.7], [13.1, 47.3, 1.5], [9.6, 53.2, 1.6], [22.8, 61.5, 1.2], [-28.6, -3.1, .1], [-22.9, -7, .1], [-12.4, -6, 0], [3.3, -.5, .2]], PLANES: [number, number, number, 'jet' | 'big' | 'prop' | 'heli'][] = [[.8, -67.8, 2.8, 'prop'], [-7.4, -29, 1.6, 'big'], [11.1, -27.1, 2.8, 'prop'], [6.8, -53.6, 2.7, 'jet'], [25.1, 32.1, 1.2, 'jet'], [-14.5, -68.3, .4, 'jet'], [25.4, -3.1, 1.8, 'heli'], [-21.6, -57.3, .5, 'jet'], [-23.6, -41, .4, 'jet'], [16.1, -4.7, 1.4, 'heli']];
const FORT: P2[] = [[-15.5, 43.4], [-4.4, 46.6], [-1.3, 44], [15.6, 40.8], [28.8, 38.4], [33, 39.7], [41.5, 33.4]], SHEDS: P2[][] = [[[1.9, -35.8], [12.6, -39.3], [19.3, -19.3], [8.7, -15.7]], [[-11.3, 9.4], [21.5, 4.1], [22.8, 11.7], [-10, 17.3]]];
function arms() {
  const k = new Kit(), B = 0xb09a72, D = 0x8b7552, GREEN = 0x565b3f, DARK = 0x35372c, GREY = 0x9aa3a7;
  FORT.slice(1).forEach((b, i) => { const a = FORT[i], o = on(b, a), n = Math.floor(o.L / 5.6), xs = spread(Math.max(1, n), o.L), s = new THREE.Shape([[-o.L / 2, -1.5], [o.L / 2, -1.5], [o.L / 2, 4.6], [-o.L / 2, 4.6]].map(([x, y]) => new THREE.Vector2(x, y))); if (n) s.holes.push(...xs.map(x => opening(x, .05, 2.6, 3, true)));
    k.add('brick', ...o.at(plate(s, .7, 0, B, 8), slab(o.L + .1, .22, .22, 0, 4.1, D), slab(o.L + .1, .3, .4, 0, 4.5, D), ...Array.from({ length: Math.round(o.L / .6) }, (_, j) => slab(.26, .3, .3, -o.L / 2 + .3 + j * .6, 4.24, D)), prism([[-o.L / 2, 0], [o.L / 2, 0], [o.L / 2, 4], [-o.L / 2, 4]], 4.7, 5, B, [[-o.L / 2, 2.2], [o.L / 2, 2.2], [o.L / 2, 4], [-o.L / 2, 4]]), beam([-o.L / 2, 4.8, -.1], [o.L / 2, 4.8, -.1], .12, D, 4)));
    k.add('stone', ...o.at(prism([[-o.L / 2, -.1], [o.L / 2, -.1], [o.L / 2, 4.2], [-o.L / 2, 4.2]], 4.78, 6.5, 0x8f8468, [[-o.L / 2, 2.4], [o.L / 2, 2.4], [o.L / 2, 4.2], [-o.L / 2, 4.2]]), block(o.L, 6, .3, 0, -1.5, 4, B)));
    if (n) k.add('glass', ...o.at(...xs.map(x => plate(opening(x, .05, 2.6, 3, true, new THREE.Shape()) as THREE.Shape, .06, .5, 0x2a3538, 8)))).add('steel', ...o.at(...xs.flatMap(x => [-.65, 0, .65].map(d => slab(.07, 2.7, .1, x + d, .05, 0x2c2e2c).translate(0, 0, .5))))).add('wood', ...o.at(...xs.slice(0, 2).flatMap(x => [-1, 1].map(q => block(.12, 2.6, 1.3, x + q * 1.42, .05, -.7, 0x6b4a2f))))); });
  for (const r of SHEDS) { const p = cw(r), m: P2 = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2]; k.add('glass', prism(outset(p, .5), 4.9, 5.7, 0xc2ced0, p.map(([x, z]): P2 => [m[0] + (x - m[0]) * .3, m[1] + (z - m[1]) * .3])));
    p.forEach((q, i) => { const b = p[(i + 1) % 4], n = Math.round(Math.hypot(b[0] - q[0], b[1] - q[1]) / 5.4); for (let j = 0; j < n; j++) { const t = j / n, x = q[0] + (b[0] - q[0]) * t, z = q[1] + (b[1] - q[1]) * t; k.add('steel', post(.13, .13, 5, x, 0, z, GREY, 8), beam([x, 4.3, z], [q[0] + (b[0] - q[0]) * (j + .5) / n, 4.9, q[1] + (b[1] - q[1]) * (j + .5) / n], .05, GREY, 4)); } k.add('steel', beam([q[0], 4.9, q[1]], [b[0], 4.9, b[1]], .1, GREY, 4), beam([q[0], 4.3, q[1]], [b[0], 4.3, b[1]], .07, GREY, 4)); }); }
  // A tank looking along -z: tracks, hull with a slanting nose, turret, gun.
  TANKS.forEach(([x, z, a], i) => { const c = i % 3 === 1 ? 0x676a55 : GREEN; k.add('paint', ...turned([...[-1.25, 1.25].flatMap(u => [prism([[u - .3, -2.6], [u + .3, -2.6], [u + .3, 2.6], [u - .3, 2.6]], .12, .95, DARK, [[u - .3, -3.1], [u + .3, -3.1], [u + .3, 3], [u - .3, 3]]), block(.72, .08, 6.2, u, .98, 0, c), ...[-2, -1, 0, 1, 2].map(w => dye(new THREE.CylinderGeometry(.38, .38, .1, 9).rotateZ(Math.PI / 2).translate(u + Math.sign(u) * .32, .45, w), c))]),
    prism([[-.95, -2.4], [.95, -2.4], [.95, 2.8], [-.95, 2.8]], .5, 1.15, c, [[-.95, -3], [.95, -3], [.95, 2.9], [-.95, 2.9]]), prism(rect(2.9, 5, 0, .4), 1.05, 1.5, c, rect(2.4, 4, 0, .6)), lathe([[0, 0], [1.15, 0], [1.05, .4], [.7, .72], [0, .78]], c, 10).scale(1, 1, 1.15).translate(0, 1.48, 0), beam([0, 1.85, -1], [0, 2.15, -5.2], .09, c, 7), beam([0, 2.13, -4.9], [0, 2.17, -5.5], .13, c, 7), block(1.8, .3, .5, 0, 1.2, 2.7, DARK)], a, x, z)); });
  // Machines that fly, nose to -z.
  for (const [x, z, a, kind] of PLANES) {
    const c = kind === 'prop' ? 0x5e6a42 : kind === 'heli' ? 0x6a7354 : 0xa3a9a8, body = (r: number, L: number, y: number, open = true) => lathe([[0, 0], [r * .85, .04], [r, L * .3], [r, L * .65], [r * (open ? .75 : .2), L], [0, L]], c, 10).rotateX(-Math.PI / 2).translate(0, y, L / 2);
    const wing = (half: number, root: number, tip: number, sweep: number, y: number, at: number, t = .14): G[] => [-1, 1].map(s => prism([[0, at], [s * half, at + sweep], [s * half, at + sweep + tip], [0, at + root]], y, y + t, c)), fin = (y: number, h: number, at: number, L: number) => plate(new THREE.Shape([[-at, 0], [-at - L, 0], [-at - L * 1.15, h], [-at - L * .6, h]].map(([u, v]) => new THREE.Vector2(u, v))), .12, -.06, c).rotateY(Math.PI / 2).translate(0, y, 0), g: G[] = [], legs = (y: number, u: number) => [post(.06, .06, y, 0, 0, -2.6, 0x7a7d7a, 5), ...[-u, u].flatMap(v => [post(.06, .06, y, v, 0, .8, 0x7a7d7a, 5), dye(new THREE.CylinderGeometry(.3, .3, .18, 9).rotateZ(Math.PI / 2).translate(v, .3, .8), 0x232323)])];
    if (kind === 'jet') g.push(body(.72, 10, 1.7), ...wing(4.7, 3, 1.4, 3.4, 1.5, -1.6), ...wing(1.9, 1.2, .6, 1.3, 2.5, 3.4, .09), fin(2.2, 2.2, 2.4, 2), ...legs(1.3, 1.5)); else if (kind === 'big') g.push(body(.95, 16, 2.2, false), ...wing(10, 2.8, 1.4, .3, 2.6, -1.6, .2), ...wing(3.4, 1.4, .8, 1.2, 3.1, 6, .12), fin(2.8, 2.8, 5, 2.4), ...[-3.2, 3.2].map(u => body(.55, 7, 2.1).translate(u, 0, 0)), ...legs(1.6, 3)); else if (kind === 'prop') g.push(body(.75, 9, 1.8, false), ...wing(7, 1.8, 1.6, 0, 2.7, -2, .18), ...wing(2.2, 1.1, .8, .1, 1.9, 3.6, .1), fin(2, 1.6, 3, 1.3), ...[-1, 1].map(s => beam([s * .5, 1.3, -1], [s * 3.6, 2.7, -1], .05, GREY, 4)), block(.2, 2.6, .06, 0, .6, -4.6, 0x3d6ea8), ...legs(1.1, 1.2)); else g.push(body(.95, 5.4, 1.7), beam([0, 2.2, 2], [0, 2.7, 7], .22, c, 7), block(.1, 1.6, .5, 0, 2.2, 6.9, c), ...[.4, 1.97, 3.54, 5.1].map(r => block(5, .05, .26, 2.6, 3.4, 0, 0x4d5145).rotateY(r)), post(.12, .1, .8, 0, 2.6, 0, 0x4d5145, 6), ...legs(1, 1.1));
    k.add('paint', ...turned(g, a, x, z)).add('glass', ...turned([dye(new THREE.SphereGeometry(.55, 8, 5).scale(1, .8, 1.7).translate(0, kind === 'big' ? 2.9 : 2.2, kind === 'heli' ? -1.8 : -2.4), 0x4c6570)], a, x, z));
  }
  k.add('paint', beam([10, 5.8, 39.4], [9.4, 8.2, 41.4], .04, 0xc9c9c5, 5), block(.04, .5, 1.4, 9.6, 7.4, 41.6, 0xefefec), block(.04, .5, 1.4, 9.6, 6.9, 41.6, 0xc8323c)); return k.done();
}

// ---- Rosarium: around the pond terraces with low stone walls and beds of roses. Beds ESTIMATED from one photo and the paths on the map.
const POND = { x: 27, z: -27, turn: -.6 };
function roses() {
  const k = new Kit(), at = (a: number, r: number): P2 => { const u = Math.cos(a) * (44 + r), v = Math.sin(a) * (22 + r), c = Math.cos(POND.turn), s = Math.sin(POND.turn); return [POND.x + u * c - v * s, POND.z + u * s + v * c]; }, HUES = [0xb7323f, 0xe0a13a, 0xe8d9d2, 0xd9738c, 0xc65a34];
  for (const [i, r] of [7, 15, 23, 31].entries()) { const n = 56 + i * 8, gap = (j: number) => j % 9 === 4;
    for (let j = 0; j < n; j++) { const a = Math.PI * .92 + j / n * Math.PI * 1.22, b = a + Math.PI * 1.22 / n; if (gap(j)) continue; const p = [at(a, r), at(b, r), at(b, r + .5), at(a, r + .5)]; k.add('stone', prism(p, -.6, .5, 0x9c978a)); const q = [at(a, r + 1), at(b - .004, r + 1), at(b - .004, r + 3.4), at(a, r + 3.4)]; k.add('grass', prism(q, -.3, .42, 0x47552f));
      for (let m = 0; m < 5; m++) { const t = (m * .37 + j * .61) % 1, [x, z] = at(a + (b - a) * ((m + .5) / 5), r + 1.3 + t * 1.8); k.add('paint', dye(new THREE.OctahedronGeometry(.2).translate(x, .5 + (m % 2) * .08, z), HUES[(Math.floor(j / 3) + i) % 5])); } } }
  return k.done();
}

// ---- The field of iron figures: only a crowd of plain dark posts of our own, all different, none of them the artist's.
const CROWD: P2[] = Array.from({ length: 78 }, (_, i) => { const a = i * 2.39996, r = 2.6 * Math.sqrt(i + 1); return [Math.cos(a) * r * 1.35 + Math.sin(i * 7.1) * 1.1, Math.sin(a) * r * .8 + Math.cos(i * 5.3) * 1.1]; });
function crowd() { const k = new Kit(); k.add('copper', ...CROWD.map(([x, z], i) => { const h = 1.75 + (i * 7 % 5) * .11, w = .23 + (i % 3) * .03; return prism(ngon(w, 6), -.3, h, [0x4b3a30, 0x40342d, 0x55402f][i % 3], ngon(w * 1.25, 6)).scale(1.2, 1, .7).rotateY(Math.sin(i) * .7 + 1).translate(x, 0, z); })); return k.done(); }

// ---- Fontanna Lwów behind the Castle, 1910, after the one in the Alhambra: eight lions under a broad bowl, a smaller bowl, a round cap.
function lions() {
  const k = new Kit(), S = 0xaaa498, D = 0x928c80, W = 0x5f7c80;
  k.add('ashlar', prism(ngon(3, 32), -.6, .06, 0xa29d92)); k.add('stone', prism(ngon(1.75, 32), 0, .26, S), post(.36, .36, 1.2, 0, .2, 0, 0x5b5850, 10), lathe([[0, 0], [.6, 0], [1.15, .22], [1.4, .55], [1.45, .78], [1.36, .78], [1.3, .66], [0, .6]], S, 32).translate(0, 1.3, 0), lathe([[1.42, .3], [1.46, .33], [1.47, .66], [1.45, .7]], D, 32).translate(0, 1.3, 0));
  k.add('stone', ...ngon(.2, 6).map(([x, z]) => post(.09, .09, .62, x, 2, z, S, 7)), post(.3, .3, .08, 0, 1.98, 0, S, 12), post(.24, .32, .1, 0, 2.6, 0, S, 12), lathe([[0, 0], [.35, .02], [.68, .2], [.75, .42], [.7, .44], [0, .4]], S, 28).translate(0, 2.68, 0), post(.19, .18, .4, 0, 3.08, 0, S, 12), lathe([[.2, 0], [.29, .05], [.29, .2], [.27, .24], [.2, .4], [.1, .48], [0, .5]], S, 20).translate(0, 3.44, 0), ...ngon(.74, 8).map(([x, z]) => dye(new THREE.OctahedronGeometry(.06).translate(x, 2.94, z), D))).add('glass', prism(ngon(1.33, 28), 1.96, 1.99, W), prism(ngon(.68, 24), 3.08, 3.1, W));
  const ball = (r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number, c = S) => dye(new THREE.SphereGeometry(r, 9, 7).scale(sx, sy, sz).translate(x, y, z), c);
  for (let i = 0; i < 8; i++) k.add('stone', ...turned([ball(.24, .8, .85, 1.7, 0, .72, .1), ball(.26, .85, 1.15, .85, 0, .84, -.28, 0x9f998c), ball(.17, .9, 1, 1, 0, 1.12, -.42), block(.14, .12, .16, 0, 1.02, -.62, S), ...[-.13, .13].flatMap(x => [post(.06, .055, .5, x, .26, -.36, S, 6), post(.06, .06, .42, x, .26, .42, S, 6), block(.11, .07, .18, x, .26, -.42, S)])], i * Math.PI / 4, Math.sin(i * Math.PI / 4) * 1.12, -Math.cos(i * Math.PI / 4) * 1.12));
  return k.done();
}

// ---- The restaurant and hotel in Park Sołacki: white rooms with tall panes, a red hipped roof with small white dormers, a terrace with steps.
function inn() {
  const k = new Kit(), f = new Facade(), W = 0xe2dfd6, TILE = 0xa54a35, T = 0xefece4, bulbs: G[] = [], ring = cw([[-13.2, -18.9], [12, -18.9], [12, 16], [-13.2, 14.5]]);
  f.ring(ring, .8, 4.6, { style: 'plaster', colour: W, bay: 3.4, floor: 3.8, above: true }); k.add('stone', prism(outset(ring, .15), -.5, .8, 0xa9a59b), ...cornice(ring, [[4.4, .4, .3]], T)).add('tiles', hip(25.2, 34.6, -.6, -1.6, 4.7, 11.6, TILE, 11.6, .8));
  for (const s of [-1, 1]) for (const z of [-11, -3.6, 3.8]) { const x = -.6 + s * 9; k.add('stone', block(2.6, 1.8, 1.9, x, 6, z, T)).add('tiles', prism([[x - 1.6, z - 1.3], [x + 1.6, z - 1.3], [x + 1.6, z + 1.3], [x - 1.6, z + 1.3]], 7.7, 8.8, TILE, [[x - 1.6, z - .05], [x + 1.6, z - .05], [x + 1.6, z + .05], [x - 1.6, z + .05]])).add('glass', block(.1, 1.2, 1, x + s * 1.32, 6.3, z, 0x36454b)); }
  // Verandas of white-framed panes along the front and the side to the pond.
  const veranda = (a: P2, b: P2, deep: number) => { const o = on(a, b), n = Math.round(o.L / 2.8), e = o.L / n; k.add('stone', ...o.at(block(o.L, .8, deep, 0, 0, deep / 2, 0xb2ada2), block(o.L + .8, .4, deep + .4, 0, 4.1, deep / 2 - .2, T), ...Array.from({ length: n + 1 }, (_, i) => block(.34, 3.3, .34, -o.L / 2 + i * e, .8, .1, T)))); panes(k, a, b, spread(n, o.L).map(x => [x, 1.1, e - .4, 2.9]), { frame: 0xeeebe3, glass: 0x5b7276, every: .9, floor: 1 }); };
  veranda([9.3, 21.6], [-2, 21.6], 6); veranda([9.3, 15.8], [9.3, 21.6], .4); veranda([-2, 21.6], [-2, 15.8], .4); veranda([14.6, -14], [14.6, 12], 2.6);
  k.add('stone', prism([[-9, 21.8], [16, 21.8], [16, 28], [-9, 28]], -.6, .7, 0x9d988d), ...Array.from({ length: 4 }, (_, i) => block(8, .7 - i * .17, .4, 3.6, 0, 28.2 + i * .4, 0xaaa69b))).add('steel', ...([[-9, -.6], [7.8, 16]] as P2[]).flatMap(([u, v]) => [beam([u, 1.7, 27.8], [v, 1.7, 27.8], .04, 0x2c2f30, 4), ...Array.from({ length: 11 }, (_, i) => post(.02, .02, 1, u + (v - u) * i / 10, .7, 27.8, 0x2c2f30, 4))]));
  k.add('brick', block(1, 2.6, 1.2, -3, 9.6, -7, 0x8e5140), block(1, 2.6, 1.2, 2, 9.6, 5, 0x8e5140)); for (const x of [-1, 8.4]) bulbs.push(dye(new THREE.SphereGeometry(.16, 8, 6).translate(x, 3, 22), 0xfff0d0)); return k.done(f.mesh(), lights(bulbs, 0xffdca8));
}

// ---- Fountain in Park Wilsona: a flat star of eight points in a rim of pale stone.
function star() {
  const k = new Kit(), S = 0xb0aba0, p = (r: number): P2[] => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, q = i % 2 ? r * .73 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), a = p(15), b = p(14.2);
  k.add('stone', ...a.map((q, i) => prism([q, a[(i + 1) % 16], b[(i + 1) % 16], b[i]], -.6, .52, S)), ...a.map((q, i) => beam([q[0] * .973, .55, q[1] * .973], [a[(i + 1) % 16][0] * .973, .55, a[(i + 1) % 16][1] * .973], .1, 0xbdb8ad, 4))).add('concrete', prism(b, -.4, .1, 0x8f897c)).add('stone', prism(ngon(1.7, 8), .1, .5, S), prism(ngon(.8, 8), .5, .8, S)); return k.done();
}

// ---- Rondo Kaponiera: the entrances to the passages below. Graphite slabs, a flat roof, open towards the stairs. Middle, length, width, turn (degrees) after the map.
const DOORS: [number, number, number, number, number][] = [[79.8, -31.6, 11.5, 5.9, 25.2], [83.6, -50.5, 9.8, 3.5, 102], [99.1, -45.6, 9.8, 3.6, 107], [50.3, -43.9, 10.3, 6.2, 88], [28.5, -47.1, 11, 6.3, 102], [5.8, -50.7, 9.2, 9.1, -41.8], [-4.6, 42.1, 9.1, 9, -39.8]];
function gates() {
  const k = new Kit(), D = 0x3b3f42, bulbs: G[] = [];
  for (const [x, z, L, w, a] of DOORS) { const h = 3.5, t = (...g: G[]) => turned(g, a * Math.PI / 180, x, z);
    k.add('stone', ...t(...[-1, 1].flatMap(s => [block(L * .42, h, .3, -L * .29, 0, s * (w / 2 - .15), D), ...[.85, 1.75, 2.65].map(y => block(L * .42 + .04, .04, .34, -L * .29, y, s * (w / 2 - .15), 0x1f2123)), block(L * .5, 1, .16, L * .22, 0, s * (w / 2 - .15), D), block(.32, h, .32, L * .46, 0, s * (w / 2 - .2), D)]), block(.3, h, w, -L / 2 + .15, 0, 0, D)));
    k.add('paint', ...t(prism(rect(L + 1.2, w + .5), h, h + .5, D, rect(L + 1.4, w + .7)), prism(rect(L + .8, w + .1), h - .04, h, 0x6f7476))).add('steel', ...t(...[-1, 1].flatMap(s => [beam([-L * .05, 1.1, s * (w / 2 - .15)], [L * .46, 1.1, s * (w / 2 - .15)], .04, 0xb9bfc0, 6)]), ...[-w * .22, w * .22].map(u => beam([L * .42, 1, u], [-L * .3, .3, u], .07, 0x1d1f20, 5)))).add('concrete', ...t(...Array.from({ length: 9 }, (_, i) => block(L * .08, .08, w - .7, L * .4 - i * L * .08, .02, 0, i % 2 ? 0x5b5d5d : 0x2b2c2c))));
    bulbs.push(...t(block(L * .7, .05, .16, 0, h - .1, 0, 0xf4f6ff))); }
  return k.done(lights(bulbs, 0xe8f0ff));
}

export default [
  { name: 'Dzwon Pokoju', lat: 52.41964, lon: 16.935659, look: -50, build: bell, move: night(0xfff0d6, .4, 9) },
  { name: 'Pomnik Armii Poznań', lat: 52.41521, lon: 16.93062, look: 28, build: army, move: night(0xeef2ff, .5, 10) },
  { name: 'Muzeum Uzbrojenia', lat: 52.4204, lon: 16.9326, look: 0, build: arms, ...settle(0, [...TANKS.map(([x, z]): P2 => [x, z]), ...PLANES.map(([x, z]): P2 => [x, z]), ...FORT, ...SHEDS.map((r): P2 => [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2])]) },
  { name: 'Rosarium', lat: 52.4236, lon: 16.9319, look: 0, build: roses, ...settle(0, 'drape') },
  { name: 'Pole figur na Cytadeli', lat: 52.42213, lon: 16.93589, look: 0, build: crowd, ...settle(0, CROWD) },
  { name: 'Fontanna Lwów', lat: 52.408623, lon: 16.919391, look: 7.1, build: lions, move: night(0xffe2b8, .4, 4) },
  { name: 'Park Sołacki · Restauracja', lat: 52.421788, lon: 16.902278, look: 29, build: inn, move: night(0xffe2b8, .25, 6) },
  { name: 'Fontanna w Parku Wilsona', lat: 52.40033, lon: 16.90148, look: 0, build: star },
  { name: 'Rondo Kaponiera · Wejścia', lat: 52.4078, lon: 16.912, look: 0, build: gates, move: night(0xdfe8ff, .15, 5), ...settle(0, DOORS.map(([x, z]): P2 => [x, z])) },
] satisfies Landmark[];
