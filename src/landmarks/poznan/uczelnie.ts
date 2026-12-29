import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, Kit, outset, post, prism, type P2 } from './kit';
import { between, cw, edges, grid, len, panes, slab, solid, spread, word } from './bits';
import { on, type G } from './stare';

// Universities of Poznań. Outlines after OpenStreetMap corner by corner, looks after photos (see the commit), backs ESTIMATED.
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

// ---- Politechnika by the Warta: lecture centre in the north, library in the south, between them a round hall of glass that opens to the green.
function politechnika() {
  const k = new Kit(), f = new Facade(), SAND = 0xcfc9b8, SEAM = 0xa8a393, DARK = 0x3d4448, ZINC = 0x565d63, bulbs: G[] = [], lib = (p: P2[]) => p.map(([x, z]): P2 => [x - 41.2, z + 72.5]);
  const CW: P2[] = [[9.4, -27], [43.3, 5.9], [44.6, 15.3], [32, 36], [25.2, 35.4], [15.9, 37.4], [15.7, 35.7], [10.3, 36.4], [10.8, 40.1], [3.8, 46.5], [-23.3, 30.1], [-44.6, 17.2], [-13.7, -33.9], [-17.2, -36], [-10.8, -46.6], [.4, -35.8], [2.9, -17.6], [8.4, -18.3], [7.2, -26.7]];
  const BT = lib([[18.7, 53.9], [45.6, 9.6], [41.4, 2.8], [40.1, -.9], [39.1, -8.6], [41, -19.1], [45, -26], [-1.1, -53.9], [-5.3, -46.6], [-7.9, -47.9], [-29.8, -11.7], [-25.1, -11.7], [-25.1, -5.4], [-33.4, -5.5], [-45.6, 14.7]]);
  const YARDS = [[[11.8, -31.7], [17.6, -28.1], [9.7, -15.2], [1.7, -15.2]], [[-.1, 24.5], [-22.3, 10.9], [-19.5, 6.2], [2.8, 19.7]], [[5.2, 21.1], [17.1, 28.3], [14.1, 33.2], [2.3, 26]]].map(p => lib(p as P2[]));
  const H = 11.6, HL = 12.6, mid: P2 = [33.3, 67.5], round = ([x, z]: P2) => Math.abs(Math.hypot(x - mid[0], z - mid[1]) - 35) < 4;
  k.add('stone', prism(CW, 0, H, SAND), solid(BT, YARDS, 0, HL, SAND), ...cornice(cw(CW), [[H - .1, .15, .35]], 0x7b7d7a), solid(outset(cw(BT), .15), YARDS, HL - .1, HL + .25, 0x7b7d7a)).add('concrete', prism(outset(cw(CW), -.4), H + .2, H + .3, 0x7a7972), solid(outset(cw(BT), -.4), YARDS, HL + .2, HL + .3, 0x7a7972));
  // Joints between the slabs of the wall, tall panes that differ from side to side.
  const fronts = (p: P2[], h: number, by: number) => edges(cw(p)).forEach(([a, b], i) => {
    const L = len(a, b), m = between(a, b, .5); if (L < 5 || round(m)) return; const o = on(a, b), n = Math.round(L / 2.6);
    k.add('stone', ...o.at(...Array.from({ length: n - 1 }, (_, j) => slab(.05, h, .03, -L / 2 + (j + 1) * L / n, 0, SEAM)), ...[1.6, 5.2, 8.8].map(y => slab(L, .05, .03, 0, y, SEAM))));
    const seen = by && m[0] < 0 && m[1] > 100 || by && m[0] > -14 && m[1] > 80;
    if (seen) panes(k, a, b, spread(Math.round(L / 3.6), L).map(x => [x, 1.2, 1.9, h - 2.6]), { every: .95, floor: 2.3, glass: 0x86a4a8 });
    else panes(k, a, b, spread(Math.max(1, Math.round(L / 9)), L).map((x, j) => (i + j) % 3 ? [x, 1, 2.6, h - 3.4] : [x, 5.4, 1.1, 2.6]), { every: 1.3, floor: 1.7 });
  });
  fronts(CW, H, 0); fronts(BT, HL, 1);
  for (const y of YARDS) f.ring(outset(y, -.05).reverse(), .2, HL, { style: 'bands', colour: 0xc4bfb0, bay: 3, floor: 4.1 });
  k.add('concrete', ...YARDS.map(y => prism(y, 0, .2, 0x9a978d)));
  // The round hall: glass in a dark frame on 35 metres of radius, a pale beam over it, thin columns.
  { const n = 22, a0 = Math.atan2(36.4 - mid[1], 10.3 - mid[0]), a1 = Math.atan2(83 - mid[1], 2.5 - mid[0]) - Math.PI * 2, arc = (r: number, m = n): P2[] => Array.from({ length: m + 1 }, (_, i): P2 => { const a = a0 + (a1 - a0) * i / m; return [mid[0] + Math.cos(a) * r, mid[1] + Math.sin(a) * r]; }), at = arc(33.6), back = arc(39);
    for (let i = 0; i < n; i++) { const [a, b] = [at[i + 1], at[i]], [u, v] = [back[i], back[i + 1]]; k.add('glass', prism([a, b, u, v], .1, 7.2, 0x7d9c9f)).add('stone', prism([a, b, u, v], 7.2, 9, SAND)).add('concrete', prism([a, b, u, v], 9, 9.1, 0x7a7972)); k.add('steel', ...grid(a, b, .1, 7.2, 1.6, 1.75, DARK, { wide: .08, band: .08, out: .1 }), ...grid(b, a, .1, 7.2, 1.6, 1.75, DARK, { wide: .08, band: .08, out: .1 })); bulbs.push(...on(a, b).at(slab(1.6, .12, .2, 0, 6.9, 0xfff0d0))); }
    for (let i = 2; i < 12; i += 3) { const [x, z] = arc(28, 13)[i]; k.add('steel', post(.22, .22, 9.4, x, 0, z, 0xc9cdce, 10)); }
    // The slanting glass roof on white trusses, higher towards the lecture centre.
    const P = (u: number, v: number, lift = 0): [number, number, number] => { const a: P2 = [27, 36.5], b: P2 = [9, 90], c = between(a, b, v), d = Math.sqrt(Math.max(0, 33 ** 2 - ((v - .5) * 66) ** 2)); const q = [-Math.cos(.317), -Math.sin(.317)]; return [c[0] + q[0] * u * d * .98 + 6 * (1 - u), 12.6 - v * 3 - u * .8 + lift, c[1] + q[1] * u * d * .98 + 2 * (1 - u)]; };
    const m = 16; for (let i = 0; i <= m; i++) { const v = i / m; k.add('steel', beam(P(0, v), P(1, v), .09, 0xd2d6d6, 4)); if (i % 4 === 0) k.add('steel', beam(P(0, v, -1.7), P(1, v, -1.2), .09, 0xd2d6d6, 4)); }
    for (const u of [0, .5]) for (let i = 0; i < m; i++) { const [a, b] = [i / m, (i + 1) / m]; k.add('steel', beam(P(u, a), P(u, b), .1, 0xd2d6d6, 4), beam(P(u, a, -1.7), P(u, b, -1.7), .1, 0xd2d6d6, 4), beam(P(u, a, i % 2 ? 0 : -1.7), P(u, b, i % 2 ? -1.7 : 0), .06, 0xd2d6d6, 4), ...(i % 2 ? [beam(P(u, a), P(u, a, -1.7), .07, 0xd2d6d6, 4)] : [])); }
    for (let i = 0; i < m; i++) for (let j = 0; j < 9; j++) { const [a, b, c, d] = [P(j / 9 + .012, i / m + .004, .1), P(j / 9 + .012, (i + 1) / m - .004, .1), P(j / 9 + .075, (i + 1) / m - .004, .1), P(j / 9 + .075, i / m + .004, .1)], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 6 }, () => [.32, .47, .48]).flat(), 3)); k.add('glass', g); }
  }
  // Over the roofs: the oval of the great hall in dark metal, the long body of the lecture rooms, screens for the machines.
  { const oval = (r: number): P2[] => Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [-5.5 + Math.cos(a) * (17.4 + r), 7 + Math.sin(a) * (20 + r)]; }); k.add('paint', prism(oval(0), H, 16.6, ZINC), ...oval(.05).map(([x, z]) => block(.14, 5, .14, x, H, z, 0x474d52)), prism(oval(.2), 16.4, 16.9, 0x43484c)).add('concrete', prism(oval(-.5), 16.9, 17, 0x73736d));
    const q: P2[] = [[19.8, -10], [28, -9], [40, 5], [41.5, 14], [30, 33], [22, 31]]; k.add('paint', prism(q, H, 14.6, ZINC), ...cornice(cw(q), [[14.3, .2, .4]], 0x43484c)); for (const [a, b] of edges(cw(q))) if (len(a, b) > 10) panes(k, a, b, [[0, H + .6, len(a, b) - 3, 1.9]], { every: 1.6, floor: 1.9 });
    k.add('paint', prism(lib([[-8, -30], [20, -13], [12, 0], [-16, -16]]), HL, HL + 3, ZINC), prism(lib([[24, 6], [34, 12], [26, 25], [16, 19]]), HL, HL + 2.6, 0x8d9294)); }
  // Boxes that hang over the terrace by the river, one with louvres on top.
  { const o = on([-44.6, 17.2], [-13.7, -33.9]); k.add('stone', ...o.at(block(7, 4.6, 5.2, 6, 7, -2.4, SAND), block(6, 6, 4, -16, 2.6, -1.8, SAND))).add('paint', ...o.at(block(6.1, 3, 4.1, -16, 8.6, -1.8, ZINC), ...Array.from({ length: 8 }, (_, i) => block(6.2, .12, 4.2, -16, 8.8 + i * .36, -1.8, 0x3f454a)))).add('concrete', ...o.at(post(.32, .32, 7, 6, 0, -4, 0x8f8d86, 10))); }
  // In front: low walls, flagpoles, lamps like funnels.
  k.add('stone', ...on([43.6, 18], [33, 36]).at(...word('CENTRUM', 3.6, 6.6, .9, 0x3b3f41))).add('steel', ...[0, 3, 6].map(i => post(.09, .05, 11, 36 + i * .9, 0, 42 - i * 1.3, 0xe6e8e8, 6)));
  for (const [x, z] of [[50, 50], [62, 66], [58, 88], [40, 100], [22, 108]]) { k.add('steel', post(.09, .06, 5, x, 0, z, 0x2c2f31, 6), post(.12, .75, .5, x, 5, z, 0x3b3f41, 10)); bulbs.push(post(.5, .5, .06, x, 4.93, z, 0xfff0d0, 8)); }
  { const a = Array.from({ length: 9 }, (_, i): P2 => { const t = -.9 + i * .28; return [mid[0] + Math.cos(t) * 30, mid[1] + Math.sin(t) * 30]; }); for (let i = 0; i < 8; i++) if (i !== 4) k.add('brick', ...on(a[i], a[i + 1]).at(block(len(a[i], a[i + 1]), .55, .4, 0, 0, 0, 0x8f6a55))); }
  return k.done(f.mesh(), lights(bulbs, 0xffeccb));
}

// ---- Collegium Novum: a high slab along Kościuszki in a deep grid of grey concrete, a lower one behind, joined by flat wings.
/** A block of offices behind a grid of piers, with a parapet. The ground floor stands back. */
function gridded(k: Kit, f: Facade, ring: P2[], h: number, floors: number, o: { pier: number; every: number; panel: number; wall: number; deep?: number; glass?: number; foot?: number }) {
  const p = cw(ring), foot = o.foot ?? 3.6, fh = (h - foot - .8) / floors, d = o.deep ?? .5; f.ring(p, foot, h - .8, { style: 'glass', colour: o.glass ?? 0x6d8593, bay: o.every, floor: fh, above: true }); f.ring(outset(p, -.3), 0, foot, { style: 'bands', colour: o.wall, bay: 3, floor: foot });
  k.add('concrete', ...edges(p).filter(([a, b]) => len(a, b) > 6).flatMap(([a, b]) => { const L = len(a, b); return [...grid(a, b, foot, h, o.every, 99, o.pier, { wide: .42, out: d, band: .3 }), ...on(a, b).at(...Array.from({ length: floors }, (_, i) => slab(L, fh * .42, d * .55, 0, foot + i * fh, o.panel)), slab(L, .9, d * 1.1, 0, h - .9, o.pier))]; }), prism(outset(p, -.2), h - .8, h - .4, 0x77756e));
}
function novum() {
  const k = new Kit(), f = new Facade(), GREY = 0xb0ada4, CORE = 0xc4c1b8;
  gridded(k, f, [[3.7, -59.7], [19.3, -59.8], [19.1, -4.6], [3.7, -4.7]], 37, 10, { pier: GREY, every: 1.9, panel: 0x8d8b85, wall: GREY });
  gridded(k, f, [[-36, -16.5], [-20.8, -16.4], [-20.9, 49.8], [-35.8, 49.9]], 21.5, 5, { pier: GREY, every: 1.9, panel: 0x8d8b85, wall: GREY });
  const low = (r: P2[], h: number, floor = 3.7) => { const p = cw(r); f.ring(p, 0, h, { style: 'bands', colour: CORE, bay: 3, floor }); k.add('stone', ...cornice(p, [[h - .3, .15, .6]], CORE)).add('concrete', prism(outset(p, -.3), h, h + .15, 0x77756e)); };
  low([[-20.8, -16.3], [3.6, -16.2], [3.7, -4.7], [-20.8, -4.9]], 11.4); low([[-14.2, -22.5], [-5.8, -22.4], [-5.8, -16.3], [-14.3, -16.3]], 5); low([[-.9, -4.7], [7.4, -4.7], [7.4, 42.8], [-.9, 42.8]], 7.8); low([[-18.2, 36.1], [-.9, 35.8], [-.9, 42.8], [-18.3, 43.1]], 7.8);
  for (const r of [[[7.4, 1.3], [16.3, 1.4], [16.2, 14], [7.3, 13.9]], [[7.3, 19.6], [16.2, 19.6], [16.1, 32], [7.5, 31.9]], [[7.4, 37.4], [15.8, 37.6], [15.6, 50.5], [3.2, 50.5], [3.2, 42.8], [7.4, 42.8]]] as P2[][]) low(r, 5.2);
  // Blind end wall in the north, houses of the lifts, the door.
  k.add('concrete', ...on([3.7, -59.7], [19.3, -59.8]).at(slab(4.4, 33.4, .62, 0, 3.6, 0xbab7ae)), block(9, 3.4, 12, 11.4, 36.4, -30, 0xa5a29a), block(8, 3, 10, -28.4, 21, 10, 0xa5a29a)).add('paint', ...on([-14.2, -22.5], [-5.8, -22.4]).at(block(9, .35, 4, 0, 3.4, -1.6, 0x45494b)), ...[-46, -14].map(z => post(.07, .04, 5, 11, 39.6, z, 0xc9cccc, 5)));
  return k.done(f.mesh());
}

// ---- Collegium Altum: a high house over two wide floors in rust-red metal on round posts. ESTIMATED: the skin of the tower, which no street photo showed.
function altum() {
  const k = new Kit(), f = new Facade(), RUST = 0x85503f, DEEP = 0x633d31, GREY = 0x9b9a95, red: G[] = [], BASE: P2[] = [[25, -22.1], [25, 23.4], [-5.3, 23.1], [-32.1, -13.9], [-26.5, -17.9], [-28.6, -20.7], [-24.7, -23.5], [-22.7, -20.7], [-20.7, -22.1]], p = cw(BASE);
  // Ground floor well back, posts, then two floors that step out over each other with bands of windows.
  f.ring(outset(p, -4), 0, 5.6, { style: 'glass', colour: 0x59686b, bay: 3, floor: 5.6 }); k.add('stone', prism(outset(p, -.4), 0, .7, 0x8c8a84));
  for (const [a, b] of edges(p)) { const L = len(a, b), n = Math.round(L / 6); if (L < 6) continue; const o = on(a, b); k.add('concrete', ...o.at(...Array.from({ length: n + 1 }, (_, i) => post(.42, .42, 10.2, -L / 2 + 1 + i * (L - 2) / n, 0, 1.4, GREY, 12)))); }
  for (const [y0, y1, d] of [[5.6, 10.6, -1.8], [10.6, 16, -.3]]) { const q = outset(p, d); k.add('paint', prism(q, y0, y0 + 2, RUST, outset(p, d + .3)), prism(outset(p, d + .3), y1 - 1.5, y1, RUST), prism(outset(p, d - .3), y0 - .2, y0, DEEP)); f.ring(outset(p, d - .3), y0 + 1.6, y1 - 1.4, { style: 'glass', colour: 0x6c7f86, bay: 1.6, floor: 2.4, above: true }); k.add('steel', ...edges(outset(p, d - .3)).filter(([a, b]) => len(a, b) > 6).flatMap(([a, b]) => grid(a, b, y0 + 2, y1 - 1.5, 1.6, 99, 0xb9b9b4, { wide: .12, band: .1, out: .12 }))); }
  k.add('concrete', prism(outset(p, -.6), 15.6, 16.06, 0x77756e));
  // Glass boxes that light the halls below.
  for (const [x, z] of [[-8.2, -5.7], [7.7, 15.8], [-14.1, -5.9], [-7.9, -11.6], [13.7, 9.7], [7.7, 9.5], [13.8, 15.8], [20, 16], [-13.9, -11.8], [1.7, 9.5], [20, 9.8]]) k.add('glass', prism([[x - 2.4, z - 2.4], [x + 2.4, z - 2.4], [x + 2.4, z + 2.4], [x - 2.4, z + 2.4]], 15.7, 20, 0x7f9aa3, [[x - 2.4, z - .3], [x + 2.4, z - .3], [x + 2.4, z + .3], [x - 2.4, z + .3]])).add('steel', ...[-2.4, 2.4].map(d => beam([x + d, 15.8, z - 2.4], [x + d, 20, z - .3], .09, 0x6a4a42, 4)));
  // The tower: 22 storeys, corners cut, two halves that end at different heights.
  const T: [P2[], number][] = [[[[1.5, -20.5], [13.5, -20.5], [13.5, 4], [-1, 4], [-1, -18]], 80], [[[13.5, -20.5], [21, -20.5], [23.5, -18], [23.5, 1.5], [21, 4], [13.5, 4]], 76]];
  for (const [r, h] of T) { const q = cw(r), n = Math.round((h - 16) / 3.4), fh = (h - 16) / n; f.ring(q, 15, h, { style: 'glass', colour: 0x64767e, bay: 1.7, floor: fh, above: true });
    for (const [a, b] of edges(q)) { const L = len(a, b), o = on(a, b); k.add('paint', ...o.at(...Array.from({ length: n + 1 }, (_, i) => slab(L, 1.5, .28, 0, 15.4 + i * fh, i === n ? DEEP : RUST)))); if (L > 5) k.add('steel', ...grid(a, b, 16, h, 1.7, 999, 0xb7b1a8, { wide: .1, out: .34, band: .1 })); }
    k.add('concrete', prism(outset(q, -.3), h + .6, h + .8, 0x77756e)); }
  k.add('paint', block(12, 5, 10, 9, 80, -9, DEEP), block(8, 3, 6, 18, 76, -8, DEEP)).add('steel', post(.5, .3, 9, 11.2, 85, -8.6, 0xd0d2d1, 10), post(.25, .08, 9.3, 11.2, 94, -8.6, 0xd0d2d1, 8), ...[87, 89.5, 92].map(y => post(.95, .95, .2, 11.2, y, -8.6, 0xb4b8b8, 12)));
  red.push(post(.22, .22, .4, 11.2, 103, -8.6, 0xff5040, 8), post(.22, .22, .4, 23, 77, 1, 0xff5040, 8));
  return k.done(f.mesh(), lights(red, 0xff3020));
}

export default [
  { name: 'Politechnika Poznańska', lat: 52.404176, lon: 16.949673, look: 0, build: politechnika, move: night(0xffe9c9, .3, 12) },
  { name: 'Collegium Novum', lat: 52.403652, lon: 16.921302, look: -31, build: novum },
  { name: 'Collegium Altum', lat: 52.404753, lon: 16.921548, look: 11, high: true, build: altum, move: night(0xffd9b0, .25, 14) },
] satisfies Landmark[];
