import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, dye, gable, group, hip, Kit, lancet, lathe, ngon, outset, plate, post, prism, rect, wall, face, type P2, type Win } from './kit';
import { cw, grid, slab, word } from './bits';
import { on, type G } from './stare';
import { settle } from './warta';
import { onDeck } from './mosty';

// What the earlier files left out. Outlines after OpenStreetMap; which looks come from a photo and which are ESTIMATED stands above each model.
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };
const R = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const every = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => a + (b - a) * (n > 1 ? i / (n - 1) : .5));

// ---- Elektrociepłownia Garbary at the end of 2026: the closed power station and new flats being built around it. Outlines of the old halls after the map; heights, fronts, the crane by the canal and the place of the building site ESTIMATED, no photo showed them.
const HALL: P2[] = [[16, -45.7], [12.8, -46.8], [12.2, -40.5], [-21.5, -44.8], [-27, 11.3], [-28.9, 13.5], [-31.5, 12.7], [-32.4, 21.5], [-31.7, 24.1], [5.5, 27.6], [3.4, 44.9], [20.7, 46.8], [21.3, 35], [26.3, 35.1], [27.4, 26.2], [28.7, 26.4], [30.2, 11.8], [23.9, 11.1], [28.6, -32.2], [32.1, -32.1], [32.4, -35.5], [29.1, -36.2], [30.8, -44.8]];
const COAL: P2[] = [[37.4, 24.4], [33.3, 57.9], [41.4, 58.7], [51.7, -36.1], [43.9, -36.9], [41, -34.5], [43.6, -29.9]], BOILER: P2[] = [[-19, -41], [27, -36], [23, 6], [-23.5, 1.5]], SITE = R(-108, 22, -72, 40);
function power() {
  const k = new Kit(), f = new Facade(), B = 0x8f5a43, D = 0x6d4335, C = 0xb3b0a7, TAR = 0x5b5a55, bulbs: G[] = [];
  f.ring(cw(HALL), 0, 12.5, { style: 'hall', colour: B, bay: 4.2, floor: 12.5, seed: .3, above: true }); k.add('brick', ...cornice(HALL, [[0, .1, 1], [12, .18, .8]], D)).add('concrete', prism(outset(HALL, -.4), 12.4, 12.6, TAR));
  // The boiler house stands out above the halls; a lantern of glass on it.
  f.ring(cw(BOILER), 12.5, 25, { style: 'piers', colour: B, bay: 3.6, floor: 12.5, seed: .6, above: true }); k.add('brick', ...cornice(BOILER, [[24.6, .2, .9]], D)).add('concrete', prism(outset(BOILER, -.4), 25, 25.2, TAR)).add('glass', prism([[-10, -30], [16, -27], [14, -6], [-12, -8.5]], 25.1, 28, 0x57676b)).add('steel', prism([[-10.6, -30.6], [16.6, -27.6], [14.6, -5.4], [-12.6, -7.9]], 28, 28.4, 0x74797a));
  // The coal bunker: concrete frames with brick between them.
  k.add('brick', prism(COAL, 0, 8, B)).add('concrete', prism(outset(COAL, .3), 8, 8.7, C), ...every(16, .02, .98).flatMap(t => [[33.2, 57.9, 10.6], [41.5, 58.7, 10.2]].map(([x, z, d]) => block(.6, 8, .6, x + d * t, 0, z - 94.8 * t, C))));
  // The portal crane by the canal.
  const Y = 0x7d8a8c; k.add('steel', ...[-4, 4].flatMap(x => [-3, 3].map(z => beam([86 + x, 0, -18 + z], [86 + x * .8, 10, -18 + z * .8], .28, Y, 5))), block(8.4, .8, 6.4, 86, 9.8, -18, Y), block(3.4, 3, 3.6, 86, 10.6, -18, 0x9aa19c), beam([86, 13, -18], [103, 23, -18], .35, Y, 4), beam([86, 12, -17], [103, 23, -18], .2, Y, 4), beam([86, 17, -18], [103, 23, -18], .06, 0x3a3f40, 4), beam([86, 13.6, -18], [86, 17, -18], .2, Y, 4), beam([103, 23, -18], [103, 5, -18], .04, 0x3a3f40, 3));
  // The building site: a shell of bare concrete, scaffolds, a tower crane, cabins.
  const S = cw(SITE); k.add('concrete', ...[0, 1, 2, 3].flatMap(i => [prism(S, i * 3.2 + 2.9, i * 3.2 + 3.2, 0xc3c0b7), ...every(7, -107, -73).flatMap(x => [22.6, 31, 39.4].map(z => block(.4, 2.9, .5, x, i * 3.2, z, 0xb6b3aa)))]), block(5, 15.5, 5, -90, 0, 31, 0xbab7ae)).add('wood', ...[1, 2, 3].map(i => block(37, .06, 1, -90, i * 3.2 - .2, 20.8, 0xa58a5e))).add('steel', ...every(13, -108, -72).map(x => block(.07, 12.6, .07, x, 0, 20.4, 0x8d9496)), ...[1, 2, 3, 4].map(i => block(36, .06, .06, -90, i * 3.2 - 1, 20.4, 0x8d9496)));
  const T = 0xd6a92c, cx = -90, cz = 48; k.add('paint', ...[-.8, .8].flatMap(x => [-.8, .8].map(z => block(.16, 34, .16, cx + x, 0, cz + z, T))), ...Array.from({ length: 17 }, (_, i) => [-.8, .8].flatMap(s => [beam([cx - .8, i * 2, cz + s], [cx + .8, i * 2 + 2, cz + s], .05, T, 3), beam([cx + s, i * 2, cz - .8], [cx + s, i * 2 + 2, cz + .8], .05, T, 3)])).flat(), block(1.4, 2, 1.6, cx + 1.4, 32, cz - 1, 0xe5e3dc));
  { const g: G[] = [beam([-12, 34.4, 0], [42, 34.4, -.6], .12, T, 4), beam([-12, 34.4, 0], [42, 34.4, .6], .12, T, 4), beam([0, 35.8, 0], [42, 35.4, 0], .1, T, 4), ...Array.from({ length: 21 }, (_, i) => beam([i * 2, 34.4, i % 2 ? .6 : -.6], [i * 2 + 2, 35.7, 0], .05, T, 3)), beam([0, 34, 0], [0, 40, 0], .25, T, 4), beam([0, 40, 0], [28, 35.7, 0], .05, T, 3), beam([0, 40, 0], [-11, 34.4, 0], .05, T, 3), block(3, 2.4, 1.6, -10.5, 32.4, 0, 0x9a978e), beam([25, 34.4, 0], [25, 19, 0], .03, 0x333333, 3)]; k.add('paint', ...g.map(p => p.rotateY(.5).translate(cx, 0, cz))); }
  k.add('paint', ...[0, 1, 2].map(i => block(6, 2.6, 2.4, -66 + (i % 2) * .1, i > 1 ? 2.65 : 0, 46 + (i % 2) * 3, i ? 0xdad8d1 : 0x55748a))); bulbs.push(block(.4, .3, .4, cx, 40, cz, 0xff5040));
  return k.done(f.mesh(), lights(bulbs, 0xff4030));
}

// ---- Malta: the grandstand of the regatta course and the club house beside it, after a photo from the lake. The back is ESTIMATED. The lake is to the north.
const CLUB: P2[] = [[50.1, 2.7], [56.3, -7], [66.2, -8.9], [73.7, -10.6], [81.2, -18.3], [91.2, -18.6], [99.2, -10.5], [100.6, -3.1], [102.9, 2.2], [89.4, 2.2], [81, 6.1], [77.2, 2.9], [55.3, 6]];
function stand() {
  const k = new Kit(), f = new Facade(), W = 0xe9e8e3, Y = 0xe9b90f, S = 0x8b9099, RED = 0xb0303a, BLUE = 0x2b4b9b, GREEN = 0x6d8272, x0 = -45, x1 = 41, L = x1 - x0, m = (x0 + x1) / 2, bulbs: G[] = [];
  // One tier: a yellow parapet, rows of seats behind it.
  const tier = (z: number, y: number, rows: number, up: number, deep: number) => { k.add('paint', block(L + 1, 1.7, .5, m, y, z, Y), block(L + 1, .3, 1.4, m, y - .2, z + .5, W)); for (let i = 0; i < rows; i++) { const zz = z + 1.2 + (i + .5) * deep; k.add('concrete', block(L, .3, deep + .05, m, y + .3 + i * up, zz, 0xb7b6b0)).add('paint', block(L - 1, .32, .4, m, y + .6 + i * up, zz + deep * .2, S)); } };
  tier(-9, 2.6, 7, .48, .85); tier(-7, 9.2, 12, .5, .95);
  k.add('concrete', block(L, 2.6, 13, m, 0, -.5, 0xc9c7bf), block(L, 6, .5, m, 3, -1.4, 0x8f918f), ...every(9, x0 + .5, x1 - .5).map(x => block(.6, 6.4, 6, x, 2.6, -3.6, W)));
  k.add('stone', block(L, 15.4, .5, m, 0, 6.5, W), ...[x0, x1].map(x => plate(new THREE.Shape([[7.4, 0], [7.4, 9], [-6.6, 15.8], [-6.6, 0]].map(([a, b]) => new THREE.Vector2(a, b))), .5, x - .25, W).rotateY(Math.PI / 2)));
  // White stairs with red rails up the tiers, a small gable in the middle of the back, masts.
  for (const x of every(6, x0 + 5, x1 - 6)) { k.add('stone', prism(R(x - 1, -6.2, x + 1, -5.8), 10.4, 10.6, W), ...Array.from({ length: 12 }, (_, i) => block(1.8, .34, .95, x, 9.72 + i * .5, -5.3 + i * .95, W))).add('paint', ...[-1, 1].flatMap(s => [beam([x + s, 11, -5.6], [x + s, 16.6, 5.4], .05, RED, 4), ...[0, .5, 1].map(t => post(.04, .04, 1.1, x + s, 10 + t * 5.5, -5.6 + t * 11, RED, 4))])); }
  k.add('stone', prism([[-6, 6], [0, 6], [0, 7], [-6, 7]], 15, 16.4, W), gable(6.6, 1.4, -3, 6.5, 16.4, 18.4, 'z', 0x8f989d, .2)).add('paint', ...every(14, x0 + 1, x1 - 1).map(x => post(.06, .04, 4.4, x, 15.2, 6.7, W, 5)), ...[-44, -41, -38].map(x => post(.09, .05, 10, x, 0, -12, W, 5)));
  // The tower: blue glass with a slanting white head, four yellow collars, a blue mast with stairs.
  k.add('glass', block(6.5, 23, 6, 46, 0, -2, 0x3c6f8a)).add('steel', ...grid([49.3, -5], [42.7, -5], 0, 23, 1.6, 2.2, 0x9fb4bd)).add('stone', block(.6, 26, 6.4, 42.6, 0, -2, W), prism([[42.4, -5.2], [49.4, -5.2], [49.4, 1.2], [42.4, 1.2]], 23, 23.4, W), plate(new THREE.Shape([[-49.4, 23], [-42.4, 23], [-42.4, 28.5]].map(([a, b]) => new THREE.Vector2(a, b))), .6, 4.7, W).rotateY(Math.PI));
  k.add('glass', post(2, 2, 13, 41.4, 9, -5.6, 0x35586a, 14)); for (const y of [10.6, 14.4, 18.2, 21.8]) k.add('paint', lathe([[2, 0], [2.9, 0], [2.4, 1.7], [0, 1.7]], Y, 16).translate(41.4, y, -5.6));
  k.add('paint', ...[-1.2, 1.2].flatMap(x => [-1.2, 1.2].map(z => block(.3, x > 0 ? 40 : 35, .3, 52 + x, 0, -6 + z, BLUE))), ...every(8, 4, 34).flatMap((y, i) => [block(2.6, .2, .2, 52, y, -7.2, BLUE), block(.2, .2, 2.6, 50.8, y, -6, BLUE), beam([50.8, y, -7.2], [53.2, y + 4.2 * (i < 7 ? 1 : 0), -7.2], .06, RED, 4)]), block(3.4, .2, 3.4, 52, 30, -6, RED), block(3.4, .2, 3.4, 52, 35, -6, RED), post(.05, .04, 8, 53.2, 40, -7.2, 0xd9d9d5, 5), block(3, 1.8, .06, 54.8, 46, -7.2, 0xf2f2ee));
  k.add('stone', prism(R(43, -12.5, 58, -5), 3.4, 3.8, W), prism(R(50, -12.5, 51, -6), 0, 3.4, W), ...Array.from({ length: 11 }, (_, i) => block(.6, .3, 1.8, 43.4 - i * .55, 3.3 - i * .3, -11.5, W))).add('paint', beam([43.4, 4.6, -12.4], [37.6, 1.3, -12.4], .05, RED, 4));
  // The club house: white, a round end with bands of windows, brown ground floor, green roofs.
  f.ring(cw(CLUB), 0, 4, { style: 'loft', colour: 0xb58a55, bay: 4, floor: 4, seed: .2 }); f.ring(cw(CLUB), 4, 11.5, { style: 'plaster', colour: 0xf0efea, bay: 4.6, floor: 3.75, above: true, seed: .7 });
  k.add('stone', ...cornice(CLUB, [[11.3, .15, 1.1], [3.8, .15, .5]], W)).add('concrete', prism(outset(CLUB, -.3), 11.4, 11.6, 0x8e908b)).add('copper', hip(17, 13, 74, -3, 11.6, 14.6, GREEN, 5, .2), hip(7, 6, 92, -8, 13.8, 16.6, GREEN)).add('stone', prism(rect(6, 5, 92, -8), 11.6, 13.8, 0xd7bd86), post(5.4, 5.4, 12.2, 95.4, 0, -12.2, W, 24)).add('glass', ...[4.8, 8.4].map(y => post(5.5, 5.5, 1.7, 95.4, y, -12.2, 0x35464e, 24)));
  k.add('stone', post(2.1, 2.1, 8, 79, 0, -19.6, W, 18), block(.8, 14.6, 1.6, 78.4, 0, -15.6, W)).add('glass', prism(R(79.4, -18.9, 82.8, -15.4), 5, 11, 0x40606e)).add('paint', ...[[70, 7], [87, 9]].map(([x, w]) => prism(R(x - w / 2, -20.6, x + w / 2, -14), 4.1, 5.6, Y, R(x - w / 2 + .6, -19.4, x + w / 2 - .6, -14))));
  // The low terrace to the east.
  f.ring(R(101, -3.4, 126, 5.7), 0, 3.6, { style: 'loft', colour: 0xb58a55, bay: 4, floor: 3.6, seed: .4 }); k.add('paint', prism(R(100.6, -7, 126.4, 5.8), 3.5, 5, Y, R(101.4, -5.6, 125.8, 5.6))).add('concrete', prism(R(101.6, -5.4, 125.6, 5.4), 5, 5.1, 0x9b9890));
  for (const x of every(5, x0 + 8, x1 - 8)) bulbs.push(block(1.4, .2, .3, x, 8.6, -7.2, 0xfff0d0));
  return k.done(f.mesh(), lights(bulbs, 0xffe6bb));
}

// ---- Fontanna na Malcie: one tall jet out in the lake, falling back as spray. Height ESTIMATED.
function jet() {
  const g = (r: number, h: number, o: number) => { const m = new THREE.Mesh(new THREE.LatheGeometry([[.12, 0], [.2, h * .5], [r * .5, h * .86], [r * .4, h * .97], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)), 12), new THREE.MeshStandardMaterial({ color: 0xf2f7fa, transparent: true, opacity: o, roughness: .5, depthWrite: false, side: THREE.DoubleSide, emissive: 0xbfd8ee, emissiveIntensity: .05 })); return m; };
  const veil = new THREE.Mesh(new THREE.LatheGeometry([[0, 24], [1.6, 21], [2.8, 12], [3.8, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 14), new THREE.MeshStandardMaterial({ color: 0xf2f7fa, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }));
  const foam = new THREE.Mesh(new THREE.CircleGeometry(4.6, 20).rotateX(-Math.PI / 2).translate(0, .12, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false }));
  return group(g(1.7, 26, .8), g(2.6, 24, .35), veil, foam);
}
const spray = (o: THREE.Object3D, t: number, n: number) => o.children.forEach((m, i) => { if (i < 3) { m.scale.y = 1 + .035 * Math.sin(t * 2.3 + i * 2) + .02 * Math.sin(t * 5.1 + i); ((m as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = .05 + n * .5; } });

// ---- Maltanka: the station of the little park railway, white walls between dark timbers, red tiles; open wagons at the platform, an old black engine on a plinth. After two photos of 2022; the far side ESTIMATED. The front looks to the track.
const HOUSE = R(-11.7, -5.2, 11.7, 5.2), WING = R(4.6, -8.2, 11.2, -5), RAIL = -18.2;
function station() {
  const k = new Kit(), T = 0x3a2a22, W = 0xeeebe2, TILE = 0xb0583a, bulbs: G[] = [], H = 3.7;
  k.add('stone', prism(HOUSE, .4, H, W), prism(WING, .4, H, W)).add('brick', prism(outset(HOUSE, .06), 0, .42, 0xa0543c), prism(outset(WING, .06), 0, .42, 0xa0543c));
  // Timbers: posts, rails, slanting braces; windows with shutters.
  const frame = (a: P2, b: P2, wins: [number, number][] = [], gab = 0) => { const o = on(a, b), n = Math.round(o.L / 1.45), g: G[] = [slab(o.L, .2, .1, 0, .42, T), slab(o.L, .2, .1, 0, 1.35, T), slab(o.L, .2, .1, 0, H - .75, T), slab(o.L, .22, .1, 0, H - .2, T)];
    for (let i = 0; i <= n; i++) g.push(slab(.19, H - .4, .1, -o.L / 2 + i * o.L / n, .4, T)); for (const i of [0, n - 1, Math.floor(n / 2)]) { const x = -o.L / 2 + i * o.L / n; g.push(beam([x, .5, -.05], [x + o.L / n, 1.4, -.05], .08, T, 4), beam([x + o.L / n, .5, -.05], [x, 1.4, -.05], .08, T, 4)); }
    if (gab) { const s = new THREE.Shape([[-o.L / 2, H], [o.L / 2, H], [0, H + gab]].map(([x, y]) => new THREE.Vector2(x, y))); k.add('stone', ...o.at(plate(s, .2, 0, W))); for (const q of [-1, 1]) g.push(beam([q * o.L / 2, H, -.05], [0, H + gab, -.05], .11, T, 4)); for (const t of [-.5, -.25, 0, .25, .5]) g.push(slab(.17, gab * (1 - Math.abs(t) * 2), .1, t * o.L, H, T)); }
    k.add('wood', ...o.at(...g, ...wins.flatMap(([x, w]) => [-1, 1].map(q => slab(.5, 1.55, .16, x + q * (w / 2 + .28), 1.4, 0x4a3226))))).add('glass', ...o.at(...wins.map(([x, w]) => slab(w, 1.55, .12, x, 1.4, 0x36454b)))); return o; };
  const front = frame([-11.7, -5.2], [4.6, -5.2], [[-6.9, .8], [.3, .8]]); frame([4.6, -8.2], [11.2, -8.2], [], 2.6); frame([4.6, -5.2], [4.6, -8.2]); frame([11.2, -8.2], [11.2, -5.2]); frame([11.7, -5.2], [11.7, 5.2], [[-2, .8], [2, .8]], 3.4); frame([11.7, 5.2], [-11.7, 5.2], [[-7, .8], [-2, .8], [3, .8], [8, .8]]); frame([-11.7, 5.2], [-11.7, -5.2], [[-2, .8], [2, .8]], 3.4);
  k.add('wood', ...front.at(slab(1.1, 2.3, .14, 6.4, .3, 0x54402f))).add('paint', ...front.at(slab(3.4, .75, .2, -3.4, 2.62, 0xf4f2ea), ...word('MALTANKA', -3.4, 2.79, .42, 0x1d1d1d, { out: .26 }), slab(1.6, .75, .2, 6.4, 2.62, 0xf4f2ea), ...word('KASA', 6.4, 2.79, .42, 0x1d1d1d, { out: .26 })), post(.42, .42, .16, 0, 0, 0, 0x1c1c1c, 14).rotateX(Math.PI / 2).translate(1.5, 2.75, -5.6), post(.34, .34, .2, 0, 0, 0, 0xf4f2ea, 14).rotateX(Math.PI / 2).translate(1.5, 2.75, -5.62));
  k.add('tiles', gable(23.4, 10.4, 0, 0, H - .1, H + 3.7, 'x', TILE, .9), gable(6.6, 7, 7.9, -5, H - .1, H + 2.9, 'z', TILE, .7)).add('brick', block(.7, 1.6, .7, -4, H + 2.4, 1, 0x9a4f3a)).add('steel', ...[[-12.4, 0], [12.4, 0]].map(([x, z]) => beam([x, H + 3.4, z], [x, H + 5, z], .05, 0x26282a, 5)));
  // Platform, track, train.
  k.add('concrete', block(32, .3, 2.6, 0, 0, RAIL + 2.6, 0xaaa69b), block(32.1, .1, .3, 0, .24, RAIL + 1.35, 0xd6d3c9)).add('steel', ...[-.3, .3].map(z => block(38, .1, .06, 0, .1, RAIL + z, 0x6b625a))).add('wood', ...every(32, -18, 18).map(x => block(.18, .1, 1.1, x, 0, RAIL, 0x564536)));
  const wheels = (x: number, z: number, xs: number[], r: number, c: number) => xs.flatMap(u => [-.36, .36].map(s => post(r, r, .1, 0, -.05, 0, c, 10).rotateX(Math.PI / 2).translate(x + u, .16 + r, z + s)));
  [0x2e6f4a, 0xb7352f, 0x2f5f9a, 0xd9a62e].forEach((c, i) => { const x = -4.6 + i * 5.7, z = RAIL; k.add('paint', block(5.1, .16, 1.5, x, .5, z, 0x1f2022), ...[-.74, .74].flatMap(s => [block(5, .85, .07, x, .66, z + s, c), ...[0, .3, .58].map(y => block(5.02, .03, .1, x, .78 + y * .9, z + s, 0x1f2022)), block(5.1, .08, .1, x, 1.52, z + s, 0x1f2022), ...[-2.5, 0, 2.5].map(u => post(.045, .045, 1.75, x + u, .6, z + s, 0x1f2022, 5))]), ...[-2.5, 2.5].map(u => block(.07, .85, 1.5, x + u, .66, z, c)), block(5.4, .1, 1.8, x, 2.34, z, 0x2a2b2c), block(5.3, .08, 1.3, x, 2.44, z, 0x36383a), ...wheels(x, z, [-1.7, 1.7], .24, 0x2a2a2a)).add('wood', ...[-1.8, -.6, .6, 1.8].map(u => block(.4, .08, 1.3, x + u, .95, z, 0x9a7347))); });
  // Engines look towards -x: boiler, side tanks, domes, chimney, cab with round windows.
  const engine = (x: number, z: number, y: number, c: number, stripe: number, s = 1) => { const g: G[] = [block(4.6, .22, 1.5, 0, .55, 0, 0x1c1c1d), post(.52, .52, 2.9, 0, 0, 0, c, 14).rotateZ(Math.PI / 2).translate(.9, 1.35, 0), block(2, .9, 1.55, -.1, .8, 0, c), post(.13, .17, .9, -1.6, 1.7, 0, c, 9), lathe([[0, 0], [.26, 0], [.2, .2], [0, .2]], c, 9).translate(-1.6, 2.5, 0), post(.24, .27, .55, -.6, 1.75, 0, c, 10), post(.18, .2, .45, .15, 1.75, 0, c, 10), block(1.35, 1.1, 1.6, 1.6, .75, 0, c), ...[-.76, .76].flatMap(q => [-.6, .6].map(u => block(.12, .9, .08, 1.6 + u, 1.8, q, c))), block(1.7, .1, 1.85, 1.6, 2.65, 0, c), block(4.7, .07, 1.56, 0, .72, 0, stripe), block(.16, .3, 1.5, -2.4, .45, 0, stripe), ...[-.5, .5].map(q => post(.17, .17, .14, 0, 0, 0, 0xe8dfc4, 10).rotateZ(Math.PI / 2).translate(-2.1, 1.05, q)), ...wheels(0, 0, [-1.1, 0, 1.1], .32, 0xa8382c).map(q => q.translate(0, -.1, 0)), beam([-1.2, .42, -.45], [1.2, .42, -.45], .05, 0xd4d2cb, 4), beam([-1.2, .42, .45], [1.2, .42, .45], .05, 0xd4d2cb, 4)]; k.add('paint', ...g.map(p => p.scale(s, s, s).translate(x, y, z))); };
  engine(-11, RAIL, 0, 0x2c5a40, 0xb5342d); engine(12.7, -28.5, .35, 0x1d1e20, 0xb5532f, 1.25); k.add('concrete', block(8, .3, 3.2, 12.7, 0, -28.5, 0xd2d0c8), block(7.4, .06, 2.6, 12.7, .28, -28.5, 0x8f8b84));
  k.add('paint', ...[-14, -5, 4, 13].map(x => post(.06, .05, 3.6, x, .3, RAIL + 3.6, 0x23302a, 6))); bulbs.push(...[-14, -5, 4, 13].map(x => dye(new THREE.OctahedronGeometry(.24, 1).translate(x, 4.05, RAIL + 3.6), 0xffeecb)));
  return k.done(lights(bulbs, 0xffdca0));
}

// ---- Malta Ski: the mat-covered slope with its drag lift, the steel run of the coaster to the west. Slope, lifts and round lower station after the map, the round station's look after a street photo of 2024. The course of the coaster, the lift towers and all colours of the slope ESTIMATED. North, and the foot of the hill, is -z.
function ski() {
  const k = new Kit(), MAT = 0xc9d2cf, LIFT = 0x8d989c, A: [number, number] = [20.5, -72.5], B: [number, number] = [31.7, 63.1], at = (t: number): P2 => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  // The mats in cells of about five metres, so that they can follow the hill.
  const side = (z: number, east: boolean) => { const p = (east ? [[7.3, -70.7], [20.8, -17.5], [30.3, 62.1]] : [[-12.6, -65.7], [-19.6, -54.9], [-4, 10], [8, 66]]) as P2[]; for (let i = 1; i < p.length; i++) if (z <= p[i][1] || i === p.length - 1) { const t = Math.max(0, Math.min(1, (z - p[i - 1][1]) / (p[i][1] - p[i - 1][1]))); return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t; } return 0; };
  const pos: number[] = [], col: number[] = [], c = new THREE.Color(), n = 27, m = 6, P = (i: number, j: number) => { const z = -68 + i * 5, a = side(z, false), b = side(z, true); return [a + (b - a) * j / m, .22, z]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j), P(i + 1, j + 1), P(i, j + 1)]; c.set(j === 0 || j === m - 1 ? 0x93a59b : i % 2 ? MAT : 0xc6cfcc); for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); k.add('concrete', g);
  // Nets on both sides.
  for (const e of [false, true]) for (let i = 0; i < 18; i++) { const z = -62 + i * 7, x = side(z, e) + (e ? 1.2 : -1.2), x2 = side(z + 7, e) + (e ? 1.2 : -1.2); k.add('paint', post(.05, .05, 1.5, x, 0, z, 0xc23a31, 4), beam([x, 1.4, z], [x2, 1.4, z + 7], .035, 0xd8662d, 3), beam([x, .7, z], [x2, .7, z + 7], .025, 0xd8662d, 3)); }
  // The drag lift: towers with two arms, two ropes, hanging bars, a wheel at each end.
  const N = 7; for (let i = 0; i < N; i++) { const [x, z] = at(i / (N - 1)); k.add('steel', post(.2, .15, 6.4, x, 0, z, LIFT, 8), block(3, .22, .22, x, 6.2, z, LIFT), ...[-1.4, 1.4].map(s => block(.14, .3, .9, x + s, 6, z, 0x4a5053)));
    if (i < N - 1) { const [u, v] = at((i + 1) / (N - 1)); for (const s of [-1.4, 1.4]) k.add('steel', beam([x + s, 6.35, z], [u + s, 6.35, v], .035, 0x2e3133, 4)); } }
  for (let i = 0; i < 16; i++) { const [x, z] = at((i + .5) / 16); k.add('steel', block(.05, 3.6, .05, x + (i % 2 ? 1.4 : -1.4), 2.7, z, 0x33373a), block(.5, .06, .06, x + (i % 2 ? 1.4 : -1.4), 2.6, z, 0xc23a31)); }
  for (const [p, h] of [[A, 0], [B, 0]] as [P2, number][]) k.add('steel', post(1.5, 1.5, .25, p[0], 6.5 + h, p[1], 0x5b6569, 14)); k.add('paint', block(3.4, 2.6, 2.6, B[0] + 4, 0, B[1], 0xe4e3dd), block(3.8, .2, 3, B[0] + 4, 2.6, B[1], 0x9a3a30), block(2.6, 2.6, 2.6, A[0] + 4.4, 0, A[1] + 4, 0xe4e3dd), block(3, .2, 3, A[0] + 4.4, 2.6, A[1] + 4, 0x9a3a30));
  // The coaster: up along its own lift, down in bends on short posts.
  const run = new THREE.CatmullRomCurve3(([[-42, -58], [-35, -30], [-20, 25], [0, 70], [-12, 80], [-34, 74], [-46, 58], [-70, 60], [-82, 44], [-62, 32], [-50, 18], [-76, 8], [-88, -8], [-66, -16], [-54, -30], [-74, -40], [-70, -54], [-48, -58]] as P2[]).map(([x, z], i) => new THREE.Vector3(x, i > 3 && i < 17 ? 2.2 + (i % 3) : 1, z)), true), pts = run.getSpacedPoints(120), turn = (i: number): P2 => { const t = run.getTangentAt(i / 120); return [t.z * .35, -t.x * .35]; };
  for (let i = 0; i < 120; i++) { const a = pts[i], b = pts[i + 1], [u, v] = turn(i), [s, t] = turn(i + 1); for (const q of [-1, 1]) k.add('steel', beam([a.x + u * q, a.y, a.z + v * q], [b.x + s * q, b.y, b.z + t * q], .06, 0xb9c0c2, 4)); if (i % 3 === 0) k.add('steel', post(.07, .07, a.y, a.x, 0, a.z, 0x7d878a, 5), beam([a.x + u, a.y - .1, a.z + v], [a.x - u, a.y - .1, a.z - v], .05, 0x7d878a, 4)); }
  for (const i of [30, 58, 91]) { const p = pts[i], a = Math.atan2(turn(i)[0], -turn(i)[1]); k.add('paint', ...[block(1.6, .35, .8, 0, .1, 0, 0xd8a427), block(.2, .7, .7, -.6, .3, 0, 0x26282a)].map(o => o.rotateY(-a + Math.PI / 2).translate(p.x, p.y, p.z))); }
  return k.done();
}
/** The houses at the foot: they stand level. */
const ROUND = ngon(5.7, 18, 0, -42, -65.4), SHED: P2[] = [[-63.9, -51.2], [-45.7, -56], [-42.9, -47], [-52.3, -42.4], [-53.8, -47.2], [-62.8, -45.9]], BARN: P2[] = [[-37.4, -54], [-31.9, -55.3], [-29.3, -44.4], [-34.1, -42.6]], BASE = R(44.5, -76, 75, -67.3);
function lodge() {
  const k = new Kit(), f = new Facade(), DARK = 0x2f3437, bulbs: G[] = [];
  // The round station of the coaster: glass all around, a dark band, a flat light roof that hangs over.
  k.add('concrete', prism(outset(ROUND, .5), 0, .35, 0xa8a59c)).add('glass', prism(ROUND, .35, 3.6, 0x4d6468)).add('steel', ...ROUND.map(([x, z]) => block(.12, 3.3, .12, x, .3, z, DARK)), prism(outset(ROUND, .15), 1.1, 1.18, DARK)).add('paint', prism(outset(ROUND, .5), 3.5, 4.4, DARK), prism(outset(ROUND, .54), 3.8, 4, 0xd9b22c)).add('concrete', prism(outset(ROUND, 1.5), 4.4, 4.7, 0xb4b8b6));
  for (const [r, h, c] of [[SHED, 3.6, 0xc8b38b], [BARN, 4, 0xb9b6ac]] as [P2[], number, number][]) { f.ring(cw(r), 0, h, { style: 'loft', colour: c, bay: 3.2, floor: h, seed: r[0][0] * .1 }); k.add('wood', prism(outset(r, .6), h, h + .3, 0x5a4a3c)); }
  // The house of the ski school and hire: timber front to the square, a terrace.
  f.ring(cw(BASE), 0, 3.6, { style: 'timber', colour: 0xa98359, bay: 3.4, floor: 3.6, seed: .5 }); k.add('slate', gable(30.5, 8.7, 59.75, -71.65, 3.5, 6.6, 'x', 0x595f63, .9)).add('wood', ...on([75, -67.3], [75, -76]).at(plate(new THREE.Shape([[-4.3, 3.6], [4.3, 3.6], [0, 6.3]].map(([x, y]) => new THREE.Vector2(x, y))), .2, 0, 0x8d6a45)), ...on([44.5, -76], [44.5, -67.3]).at(plate(new THREE.Shape([[-4.3, 3.6], [4.3, 3.6], [0, 6.3]].map(([x, y]) => new THREE.Vector2(x, y))), .2, 0, 0x8d6a45)), block(20, .2, 4, 60, .05, -78.6, 0x8a6b48));
  k.add('paint', ...[52, 58, 64].map((x, i) => prism(ngon(1.6, 8, 0, x, -78.8), 2.4, 2.9, i % 2 ? 0xe9e6dc : 0xc33a34, ngon(.08, 8, 0, x, -78.8))), ...[52, 58, 64].map(x => post(.04, .04, 2.5, x, .2, -78.8, 0x4a4238, 5)));
  bulbs.push(...[0, 4, 8, 12, 16].map(i => block(.4, .1, .4, ROUND[i][0], 3.4, ROUND[i][1], 0xfff0d0)), ...[48, 56, 64, 72].map(x => block(.3, .3, .2, x, 3, -76.3, 0xffe9c4)));
  return k.done(f.mesh(), lights(bulbs, 0xffe0b0));
}

// ---- Baszta Katarzynek and the town wall by it: low brick walls behind the fire station, the tower a half round open to the town, a smaller half round to the west. Outlines after the map; heights and details ESTIMATED, no free photo was at hand.
const TOWER: P2[] = [[10.5, -10.3], [9.7, -8.2], [8.6, -10], [6.3, -11.4], [4.9, -11.4], [3.4, -10.3], [2.8, -8.4], [3.3, -6.8], [4.8, -4.9], [2.6, -4.8], [1.1, -7.9], [1.3, -10], [2.4, -11.8], [4.3, -13], [6.2, -13.1], [8, -12.5]];
const WALLS: [P2, P2, number, number][] = [[[9.6, -9.4], [29.2, -22.4], 3.4, 1.2], [[3.6, -5], [-20.3, 14.3], 3.8, 1.2], [[-20.3, 14.3], [-27.6, 21], 2.4, 1.2], [[21.8, -.7], [1.2, 14.3], 2.2, .8], [[9.8, -8.2], [4.8, -5], 1.2, .7]];
const GUNS: P2[] = [[6.6, 6.4], [-3.9, -.9], [-4.9, -2.4], [-4.9, -3.9], [-4, -5.4], [-2.6, -6.1], [.2, -5], [1, -6.2], [-.7, -7.2], [-2.5, -7.5], [-4.2, -7.3], [-5.6, -6.2], [-6.4, -4.9], [-6.6, -3.2], [-6.1, -1.3], [-4.8, .3], [6, 7.5]].map(([x, z]): P2 => [x - 55.8, z + 51.8]), BIT: P2[] = [[-2.2, 3], [-6.4, 7.6], [-8.2, 7.3], [4.4, -5.7], [7.5, -7.6], [8.2, -6], [5.2, -4.4], [6.1, -3.5], [4.8, -2.2], [3.9, -3.1], [2.3, -1.6]].map(([x, z]): P2 => [x - 43.4, z + 32.7]);
function towers() {
  const k = new Kit(), B = 0x9c5e45, D = 0x7b4636, S = 0x8f877a;
  const mass = (r: P2[], h: number) => k.add('ashlar', prism(outset(r, .12), -1.5, .8, S)).add('brick', prism(r, .8, h, B)).add('tiles', prism(outset(r, .16), h, h + .22, D));
  mass(TOWER, 7.6); mass(GUNS, 4.4); mass(BIT, 2.6);
  // Slits in the round of the tower, a band under its head.
  const mid: P2 = [5.6, -8.6]; for (const i of [0, 1, 2, 3, 4]) { const a = Math.PI * (.95 + i * .23), x = mid[0] + Math.cos(a) * 4.42, z = mid[1] + Math.sin(a) * 4.42; k.add('stone', ...[2.6, 5.2].map(y => block(.5, 1.2, .3, 0, 0, 0, 0x231f1d).rotateY(-a + Math.PI / 2).translate(x, y, z))); }
  for (const [a, b, h, t] of WALLS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 4)), q = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, e = h + [0, .35, -.2, .15][i % 4] * (h > 3 ? 1 : .4), w = L / n + .02, put = (g: G) => g.rotateY(q).translate(x, 0, z); k.add('ashlar', put(block(w, 2.3, t + .2, 0, -1.5, 0, S))).add('brick', put(block(w, e - .7, t, 0, .7, 0, B))).add('tiles', put(block(w, .2, t + .3, 0, e, 0, D))); } }
  return k.done();
}

// ---- Kościół Najświętszego Zbawiciela in Fredry street, 1869: red brick Gothic, one tower with an open octagon and a slate spire, gables with round tracery, green copper roof. The street side after a photo, the outline after the map, the back ESTIMATED. The front with the tower is -z.
function saviour() {
  const k = new Kit(), B = 0x8f533f, D = 0x5b362d, CU = 0x7fae95, SL = 0x4b4a4c, GL = 0x3a4a50, F = -21.4, TZ = -16.9, r = 4.7;
  const put = (w: ReturnType<typeof wall>, q: number, x: number, z: number, y = 0) => { k.add('brick', ...face(w.stone, q, x, z, y), ...face(w.frames, q, x, z, y)).add('glass', ...face(w.glass, q, x, z, y)).add('stone', ...face(w.wood, q, x, z, y)); };
  const pin = (x: number, z: number, y: number, h: number, s = .5) => k.add('brick', block(s * 2, h * .5, s * 2, x, y, z, B), prism(rect(s * 2.5, s * 2.5, x, z), y + h * .5, y + h, D, rect(.08, .08, x, z)));
  // Nave: tall windows between buttresses, two bays at the back end in gables with a round opening.
  const X = 9.2, z0 = -13, z1 = 13.4, H = 15, zs = [-9.7, -3.1, 3.5, 10.1], L = z1 - z0, zm = (z0 + z1) / 2;
  for (const s of [-1, 1]) {
    put(wall(-L / 2, L / 2, 0, H, zs.map(z => ({ x: (z - zm) * s, y: 4.4, w: 2.1, h: 9, gothic: true, trim: .35, bars: 1 }) as Win), B, { trim: D, deep: .6, glass: GL }), s > 0 ? 1 : 3, s * X, zm);
    for (const z of [z0 + .2, -6.4, .2, 6.8, z1 - .2]) { k.add('brick', block(1.5, 9, 1.1, s * (X + .7), 0, z, B), block(1, 4, 1, s * (X + .45), 9, z, B), prism(rect(1.9, 1.3, s * (X + .7), z), 9, 9.8, D, rect(.9, 1.2, s * (X + .3), z)), prism(rect(1.4, 1.2, s * (X + .4), z), 13, 13.8, D, rect(.4, 1.1, s * X, z))); pin(s * (X + .1), z, 14, 3.2, .45); }
    k.add('brick', block(.5, .5, L, s * (X + .1), H - .3, zm, D), block(.4, .35, L, s * (X + .1), 3.8, zm, D));
    for (const z of [3.5, 10.1]) { const g = new THREE.Shape([[-3.1, H], [3.1, H], [3.1, H + 1], [0, H + 8.2], [-3.1, H + 1]].map(([x, y]) => new THREE.Vector2(x, y))), h = new THREE.Path(); h.absarc(0, H + 3.4, 1.15, 0, Math.PI * 2); g.holes.push(h); k.add('brick', ...face([plate(g, .6, 0, B, 8), beam([-3.1, H + 1, 0], [0, H + 8.2, 0], .22, D, 4), beam([3.1, H + 1, 0], [0, H + 8.2, 0], .22, D, 4), dye(new THREE.TorusGeometry(1.2, .16, 4, 14).translate(0, H + 3.4, 0), D), ...[0, 1, 2].map(i => block(.14, 2.2, .3, 0, -1.1, 0, D).rotateZ(i * Math.PI / 3).translate(0, H + 3.4, .2))], s > 0 ? 1 : 3, s * X, z)); }
  }
  k.add('copper', gable(2 * X, L, 0, zm, H, 24.4, 'z', CU, .2), ...[3.5, 10.1].map(z => gable(2 * X - 1, 5.8, 0, z, H + .4, H + 7.4, 'x', CU, 0)));
  // The front beside the tower: a gable wall with blind arches and a round opening on each side.
  for (const s of [-1, 1]) {
    const c = s * 6.9, w = wall(-2.4, 2.4, 0, 18.4, [{ x: 0, y: 5.4, w: 1.3, h: 4.4, gothic: true, trim: .25, bars: 1 }, { x: -1, y: 13.2, w: 1.3, h: 3.6, gothic: true, trim: .2, bars: 0 }, { x: 1, y: 13.2, w: 1.3, h: 3.6, gothic: true, trim: .2, bars: 0 }], B, { trim: D, deep: .7, glass: 0x5a3328 }); put(w, 0, c, z0);
    const g = new THREE.Shape([[-2.4, 18.4], [2.4, 18.4], [0, 24.6]].map(([x, y]) => new THREE.Vector2(x, y))), h = new THREE.Path(); h.absarc(0, 20.4, .95, 0, Math.PI * 2); g.holes.push(h);
    k.add('brick', ...face([plate(g, .7, 0, B, 8), beam([-2.4, 18.4, 0], [0, 24.6, 0], .2, D, 4), beam([2.4, 18.4, 0], [0, 24.6, 0], .2, D, 4), dye(new THREE.TorusGeometry(1, .15, 4, 14).translate(0, 20.4, 0), D), block(4.8, .35, .3, 0, 12.6, 0, D), block(.14, 1.9, .3, 0, 19.45, .2, D), block(1.9, .14, .3, 0, 20.33, .2, D)], 0, c, z0)); pin(c - s * -2.5, z0 + .4, 15, 6.4, .55);
    // Little houses of stairs with green tent roofs.
    const o = ngon(2.9, 8, Math.PI / 8, s * 6.6, -15.2); k.add('brick', prism(o, 0, 8.8, B), prism(outset(o, .2), 8.4, 8.9, D), prism(outset(o, .15), 0, .9, D)).add('copper', prism(outset(o, .3), 8.9, 12.4, CU, ngon(.1, 8, Math.PI / 8, s * 6.6, -14))).add('stone', ...[3, 2, 1].map(i => block(2.6 + i * .5, .17 * (4 - i), .4, s * 6.6, 0, -18 - i * .35, 0xa9a59b)));
    const door = plate(lancet(0, .5, 1.7, 3.6, new THREE.Shape()) as THREE.Shape, .15, -.05, 0x4c2f22, 6), arch = plate((() => { const q = lancet(0, .5, 2.4, 4.2, new THREE.Shape()) as THREE.Shape; q.holes.push(lancet(0, .499, 1.7, 3.6)); return q; })(), .3, -.2, D, 6); k.add('wood', door.translate(s * 6.6, 0, -17.95)).add('brick', arch.translate(s * 6.6, 0, -17.95)).add('glass', plate(lancet(0, 5.2, 1, 2.6, new THREE.Shape()) as THREE.Shape, .1, 0, GL, 6).translate(s * 6.6, 0, -17.97));
  }
  // Tower: door, round window, one tall window on each side, clocks, a gallery with four pinnacles.
  for (let q = 0; q < 4; q++) {
    const wins: Win[] = [{ x: 0, y: 20.4, w: 2.3, h: 9.6, gothic: true, trim: .5, bars: 2 }]; if (!q) wins.push({ x: 0, y: .6, w: 2.4, h: 5, gothic: true, trim: .5, bars: 1 }); const a = q * Math.PI / 2, dx = Math.sin(a), dz = -Math.cos(a);
    const w = wall(-r, r, q === 2 ? 14 : 0, 35.6, wins, B, { trim: D, deep: .7, glass: GL }), dial = [post(1.15, 1.15, .16, 0, -.08, 0, 0x20262b, 20).rotateX(Math.PI / 2).translate(0, 33.4, -.1), post(.72, .72, .2, 0, -.1, 0, 0xd9d6cb, 16).rotateX(Math.PI / 2).translate(0, 33.4, -.1), block(.1, .95, .1, 0, 33.4, -.24, 0x20262b), block(.7, .1, .1, .3, 33.35, -.24, 0x20262b)];
    put(w, q, dx * r, TZ + dz * r); k.add('stone', ...face(dial, q, dx * r, TZ + dz * r));
    const trim: G[] = [block(2 * r + .3, .45, .4, 0, 13, 0, D), block(2 * r + .3, .4, .35, 0, 19, 0, D), block(2 * r + .5, .6, .6, 0, 35.2, 0, D), block(2 * r, .15, .3, 0, 36.9, 0, D), ...every(11, -r + .5, r - .5).map(x => block(.2, 1, .2, x, 35.9, 0, D)), ...[.1, .5, .9].map(t => block(1, .4, .3, -r + 1 + t * (2 * r - 2), 31.4, 0, D))]; if (q !== 2) trim.push(dye(new THREE.TorusGeometry(1.75, .28, 5, 20).translate(0, 16, -.1), D)); k.add('brick', ...face(trim, q, dx * r, TZ + dz * r));
    if (q !== 2) k.add('glass', ...face([post(1.6, 1.6, .1, 0, -.05, 0, GL, 20).rotateX(Math.PI / 2).translate(0, 16, -.06)], q, dx * r, TZ + dz * r)).add('brick', ...face([0, 1, 2, 3].map(i => block(.13, 3.2, .14, 0, -1.6, 0, D).rotateZ(i * Math.PI / 4).translate(0, 16, -.14)), q, dx * r, TZ + dz * r));
    // Corner buttresses, stepped.
    const ux = q % 3 ? 1 : -1, uz = q > 1 ? 1 : -1, bx = ux * (r + .15), bz = TZ + uz * (r + .15); k.add('brick', block(1.9, 14, 1.9, bx, 0, bz, B), prism(rect(2.1, 2.1, bx, bz), 14, 14.9, D, rect(1.4, 1.4, bx, bz)), block(1.5, 14.5, 1.5, bx, 14, bz, B), prism(rect(1.7, 1.7, bx, bz), 28.5, 29.4, D, rect(1.1, 1.1, bx, bz)), block(1.1, 7, 1.1, bx, 29, bz, B)); pin(bx, bz, 36, 5.2, .55);
  }
  // Octagon with open lancets and gables, spire with small dormers, cross.
  const R8 = 3.75, ap = R8 * Math.cos(Math.PI / 8), w8 = R8 * Math.sin(Math.PI / 8); k.add('concrete', prism(rect(2 * r, 2 * r, 0, TZ), 35.5, 35.8, 0x6f6a62)).add('steel', post(.9, 1.1, 1.8, 0, 38.5, TZ, 0x3b3d3c, 10));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, w = wall(-w8, w8, 35.8, 44.2, [{ x: 0, y: 36.8, w: 1.5, h: 6.8, gothic: true, trim: .2, open: true }], B, { trim: D, deep: .4, top: [[0, 47]] }), x = Math.sin(a) * ap, z = TZ - Math.cos(a) * ap; k.add('brick', ...face([...w.stone, ...w.frames, block(.09, 6, .1, 0, 36.8, .2, D), beam([-w8, 44.2, -.05], [0, 47, -.05], .12, D, 4), beam([w8, 44.2, -.05], [0, 47, -.05], .12, D, 4)], i / 2, x, z)); const b = a + Math.PI / 8; pin(Math.sin(b) * R8, TZ - Math.cos(b) * R8, 42.6, 3, .24); }
  k.add('slate', prism(ngon(3.7, 8, Math.PI / 8, 0, TZ), 44.2, 62, SL, ngon(.14, 8, Math.PI / 8, 0, TZ)), ...[0, 1, 2, 3].map(q => { const a = q * Math.PI / 2; return prism(rect(.8, .8, Math.sin(a) * 2.2, TZ - Math.cos(a) * 2.2), 50, 52.4, D, rect(.1, .1, Math.sin(a) * 1.8, TZ - Math.cos(a) * 1.8)); })).add('steel', block(.12, 2.4, .12, 0, 61.8, TZ, 0x2d2f30), block(1.1, .12, .12, 0, 63.2, TZ, 0x2d2f30));
  k.add('brick', plate(new THREE.Shape([[-X, 0], [X, 0], [X, H], [0, 24.2], [-X, H]].map(([x, y]) => new THREE.Vector2(x, y))), .5, z1 - .5, B));
  // Choir: a low polygon with tall windows.
  const ap8: P2[] = [[-6.6, 13], [6.6, 13], [6.6, 17], [3.4, 21], [-3.4, 21], [-6.6, 17]]; k.add('brick', prism(ap8, 0, 13, B), prism(outset(ap8, .2), 12.6, 13.2, D)).add('copper', prism(outset(ap8, .3), 13.2, 20.4, CU, ap8.map(([x]): P2 => [x * .03, 13.4])));
  ap8.slice(1, 6).forEach((a, i) => { const b = ap8[(i + 2) % 6], o = on(b, a); k.add('glass', ...o.at(plate(lancet(0, 4, 1.7, 7, new THREE.Shape()) as THREE.Shape, .1, -.06, GL, 6))); k.add('brick', post(.7, .6, 12, a[0], 0, a[1], B, 6)); });
  k.add('ashlar', prism(R(-X - .3, z0 - .3, X + .3, z1), -.5, .7, 0x877d70), prism(rect(2 * r + .5, 2 * r + .5, 0, TZ), -.5, .6, 0x877d70), ...[0, 1, 2].map(i => block(4 + i, .2 * (3 - i), .5, 0, 0, F - .4 - i * .45, 0xa9a59b)));
  return k.done();
}

// ---- Park Sołacki: two small footbridges that meet on the islet between the ponds. The game lays the deck; railings and beams ESTIMATED.
const PLANK = (long: number) => ({ long, half: 1.7 });
const footbridge = (long: number) => () => {
  const k = new Kit(), W = 0x6e5138, n = Math.round(long * 2 / 2), l = long * 2 / n;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = -long + (i + .5) * l, z = s * 1.6; k.add('wood', block(l + .02, .1, .14, x, 1.02, z, 0x8a6a4a), block(l + .02, .07, .07, x, .55, z, W), block(l + .02, .32, .24, x, -.42, z, W), block(.13, 1.2, .13, x - l / 2, -.1, z, W), beam([x - l / 2, .12, z], [x + l / 2, .98, z], .035, W, 4)); if (i === n - 1) k.add('wood', block(.13, 1.2, .13, x + l / 2, -.1, z, W)); }
  k.add('ashlar', ...[-1, 1].map(s => block(1.1, 1.8, 4, s * long, -2.1, 0, 0x8f897d))).add('wood', ...[-.34, .34].flatMap(t => [-1.2, 1.2].map(z => post(.13, .13, 3, long * 2 * t * .5, -3.3, z, W, 6))));
  return group(k.done());
};

// ---- Park Wilsona: the band shell, open to the fountain in the north. Outline after the map, the stepped arches ESTIMATED.
function shell() {
  const k = new Kit(), C = 0xd9d3c3, IN = 0xe9e4d6, F = -4.6;
  k.add('concrete', prism([[-7.3, F], [7.3, F], [7, .6], [5, 3], [0, 5], [-5, 3], [-7, .6]], -1, 1, 0xa9a498), ...[0, 1, 2, 3].map(i => block(3, 1 - i * .25, .35, 5, 0, F - .17 - i * .35, 0xb4b0a4))).add('wood', prism([[-6.4, F + .2], [6.4, F + .2], [5, 2], [-5, 2]], 1, 1.06, 0x8a6e4c));
  // Four half rings, each smaller and further back, then a quarter of a ball.
  const bow = (r: number) => Array.from({ length: 19 }, (_, i): P2 => { const a = i / 18 * Math.PI; return [Math.cos(a) * r, 2 + Math.sin(a) * r * .82]; });
  for (let i = 0; i < 4; i++) { const o = 7.1 - i * .75, q = i < 3 ? o - .8 : o - .5; k.add('stone', plate(new THREE.Shape([[o, 1], ...bow(o), [-o, 1], [-q, 1], ...bow(q).reverse(), [q, 1]].map(([x, y]) => new THREE.Vector2(x, y))), 1.25, F + i * 1.2, i % 2 ? IN : C)); }
  k.add('stone', dye(new THREE.SphereGeometry(4.5, 18, 8, 0, Math.PI, 0, Math.PI / 2).scale(1, .84, .8).translate(0, 2, .2), IN), dye(new THREE.CylinderGeometry(4.5, 4.5, 1.5, 18, 1, true, -Math.PI / 2, Math.PI).scale(1, 1, .8).translate(0, 1.7, .2), IN));
  const bulbs = [-3, -1, 1, 3].map(x => block(.3, .15, .3, x, 6.2, F + 2, 0xfff0d0));
  return k.done(lights(bulbs, 0xffe6bb));
}

export default [
  { name: 'Elektrociepłownia Garbary', lat: 52.41655, lon: 16.94413, look: 0, high: true, build: power, move: night(0xffd9b0, .12, 20) },
  { name: 'Trybuna nad Maltą', lat: 52.400113, lon: 16.983644, look: 4.6, high: true, build: stand, move: night(0xffe2b8, .25, 14) },
  { name: 'Fontanna na Malcie', lat: 52.4063446, lon: 16.9585462, build: jet, move: spray },
  { name: 'Maltanka', lat: 52.408483, lon: 16.957047, look: 112, build: station, move: night(0xffdcae, .25, 6), ...settle(112, [[0, 0], [-15, -16], [-8, -17], [0, -17], [8, -17], [16, -17], [12.7, -28.5]]) },
  { name: 'Malta Ski · Stok', lat: 52.399266, lon: 16.97925, build: ski, ...settle(0, 'drape') },
  { name: 'Malta Ski · Domy', lat: 52.399266, lon: 16.97925, build: lodge, move: night(0xffe0b4, .25, 6), ...settle(0, [[-42, -65.4], [-54, -50], [-33.5, -49], [59.7, -72]]) },
  { name: 'Baszta Katarzynek', lat: 52.410493, lon: 16.933097, build: towers, move: night(0xffc890, .35, 7), ...settle(0, [[5.6, -8.6], [14, -12.5], [22, -18], [28, -22], [-3, .5], [-10, 6], [-18, 12.5], [-25, 18.5], [20, 1], [12, 6.5], [4, 12.5], [-43.4, 32.7], [-58, 48], [-51, 57]]) },
  { name: 'Kościół Najświętszego Zbawiciela', lat: 52.409247, lon: 16.920676, look: 213, high: true, build: saviour, move: night(0xffcf9a, .35, 26) },
  { name: 'Park Sołacki · Mostek zachodni', lat: 52.422342, lon: 16.902446, look: -41.6, build: footbridge(8.5), ...onDeck(PLANK(8.5), -41.6) },
  { name: 'Park Sołacki · Mostek wschodni', lat: 52.422444, lon: 16.902741, look: -19.6, build: footbridge(11.5), ...onDeck(PLANK(11.5), -19.6) },
  { name: 'Muszla koncertowa', lat: 52.399798, lon: 16.901525, look: -9.8, build: shell, move: night(0xffe2b4, .4, 8) },
] satisfies Landmark[];
