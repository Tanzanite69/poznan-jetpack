import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, column, cornice, Kit, lathe, ngon, outset, plate, post, prism, type P2 } from './kit';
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

// ---- Uniwersytet Ekonomiczny: grey-brown stone, square pillars three floors high between tall windows, a low top floor over the cornice.
function ekonomiczny() {
  const k = new Kit(), f = new Facade(), STONE = 0xa39682, PALE = 0xb3a792, DARK = 0x3b3a36, H = 21.5;
  const OUT: P2[] = [[-11.1, -17.9], [-12.1, 37.1], [-6, 37.2], [-5.6, 38.8], [4, 44.8], [13, 34.7], [13.5, 26.2], [13, 19.6], [14.3, 19.5], [14.3, 16.5], [13, 16.6], [13, 13.1], [17.1, 5.7], [18.4, -2], [17.3, -7.6], [13.6, -14.1], [14, -36], [6.8, -36.1], [-10.7, -38.8]], p = cw(OUT);
  f.ring(p, 3.2, H - 4.4, { style: 'plaster', colour: STONE, bay: 3.4, floor: 4.6, above: true }); f.ring(p, H - 4.4, H - .6, { style: 'plaster', colour: STONE, bay: 3.4, floor: 3.8, above: true });
  k.add('ashlar', prism(outset(p, .25), 0, 3.2, 0x958975), ...cornice(p, [[3, .3, .4], [H - 4.9, .75, .55], [H - .7, .35, .9]], PALE)).add('concrete', prism(outset(p, -.4), H, H + .15, 0x77756e));
  // The front to Aleja Niepodległości: a row of square pillars, dark tall windows behind, three doors.
  { const o = on([-12.1, 37.1], [-11.1, -17.9]), n = 13, s = (o.L - 6) / n; k.add('glass', ...o.at(slab(o.L - 4, H - 9, .12, 0, 3.6, 0x3a474d))).add('paint', ...o.at(...[7.4, 11.6].map(y => slab(o.L - 4, 1.1, .3, 0, y, 0x6f675a)), ...Array.from({ length: n }, (_, i) => slab(.14, H - 9, .2, -o.L / 2 + 3 + (i + .5) * s, 3.6, DARK))));
    k.add('stone', ...o.at(...Array.from({ length: n + 1 }, (_, i) => block(1.25, H - 8, 1.1, -o.L / 2 + 3 + i * s, 3.2, -.55, PALE)), ...[-1, 1].map(e => block(2.4, H - 4.9, .7, e * (o.L / 2 - 1.2), 0, -.3, STONE)), block(o.L - 1, .8, 1.5, 0, H - 5.6, -.6, PALE)));
    k.add('wood', ...o.at(...[-1, 0, 1].map(i => slab(1.9, 3, .4, i * s * 1 + s / 2 * 0, .1, 0x4b3526)))).add('stone', ...o.at(...Array.from({ length: 4 }, (_, i) => block(s * 3 + 3 + i * .7, .22, .4, 0, .66 - i * .22, -1.4 - i * .4 - .0, PALE)), block(s * 3 + 1, .5, 1.6, 0, 3.1, -.7, PALE))); }
  k.add('paint', block(9, 2.6, 7, 1, H, 0, 0x9a968c), block(6, 2.2, 5, -2, H, -26, 0x9a968c));
  return k.done(f.mesh());
}

// ---- Collegium Iuridicum: sandstone in the style of the northern Renaissance, scrolled gables over a steep roof of tiles, a many-sided bay in the west.
function iuridicum() {
  const k = new Kit(), f = new Facade(), SAND = 0xbfae8c, TRIM = 0xcdbd9b, TILE = 0x8f4b3b, H = 18.4, TOP = 27;
  const OUT: P2[] = [[-3.1, -7.4], [-3, -17.1], [-17.4, -17.2], [-17.6, 7.5], [-18.8, 7.5], [-18.3, 15.2], [-18.9, 19], [-2.8, 18.6], [-2.8, 16.9], [20.3, 16.6], [21, -7.2]], p = cw(OUT);
  f.ring(p, 4, H, { style: 'plaster', colour: SAND, bay: 3, floor: 4.8, above: true }); f.ring(p, .8, 4, { style: 'hall', colour: 0xac9b7a, bay: 3, floor: 3.2 }); k.add('ashlar', prism(outset(p, .2), 0, .9, 0x9c8c6e));
  k.add('stone', ...cornice(p, [[3.9, .2, .4], [8.6, .14, .28], [13.4, .14, .28], [H - .4, .5, .7]], TRIM));
  // Two roofs with their ridges crossing over the corner.
  k.add('tiles', prism([[-3, -7.7], [21.2, -7.4], [20.6, 17], [-3, 17.1]], H + .2, TOP, TILE, [[-3, 4.7], [14, 4.8], [14, 4.9], [-3, 4.8]]), prism([[-17.7, -17.5], [-2.8, -17.4], [-2.6, 18.9], [-19, 19.2]], H + .2, TOP + .6, TILE, [[-10.4, -11], [-10.3, -11], [-10.3, 13], [-10.4, 13]]));
  const gab = (w: number, h: number) => { const s = new THREE.Shape(), t = w / 2; s.moveTo(-t, 0); s.lineTo(t, 0); s.lineTo(t, h * .16); s.quadraticCurveTo(t * .74, h * .18, t * .74, h * .42); s.lineTo(t * .8, h * .46); s.quadraticCurveTo(t * .44, h * .5, t * .44, h * .74); s.lineTo(t * .5, h * .78); s.quadraticCurveTo(t * .3, h * .98, 0, h); s.quadraticCurveTo(-t * .3, h * .98, -t * .5, h * .78); s.lineTo(-t * .44, h * .74); s.quadraticCurveTo(-t * .44, h * .5, -t * .8, h * .46); s.lineTo(-t * .74, h * .42); s.quadraticCurveTo(-t * .74, h * .18, -t, h * .16); s.lineTo(-t, 0); return s; };
  const gable = (a: P2, b: P2, x: number, w: number, h: number) => { const o = on(a, b), q = plate(gab(w, h), .7, -.25, SAND, 5).translate(x, H + .2, 0), n = Math.max(1, Math.round(w / 3.2)); k.add('stone', ...o.at(q, ...[.17, .45, .77].map((y, i) => slab(w * [1, .8, .5][i], .25, .42, x, H + h * y, TRIM)), post(.28, .1, 1.5, x, H + h, -.1, TRIM, 6), ...[-1, 1].map(s => post(.2, .06, 1.1, x + s * w * .4, H + h * .46, -.1, TRIM, 6)))).add('glass', ...o.at(...Array.from({ length: n }, (_, i) => slab(1.1, h * .2, .3, x + (i - (n - 1) / 2) * w * .55 / n, H + h * .22, 0x35424a)), slab(.9, h * .16, .3, x, H + h * .53, 0x35424a)));
    k.add('tiles', ...o.at(prism([[x - w * .42, .3], [x + w * .42, .3], [x + w * .42, 7], [x - w * .42, 7]], H, H + h * .86, TILE, [[x - .05, .3], [x + .05, .3], [x + .05, 7], [x - .05, 7]]))); };
  gable([20.3, 16.6], [-2.8, 16.9], -7.4, 7.4, 7.6); gable([20.3, 16.6], [-2.8, 16.9], 4.2, 5.4, 6); gable([-2.8, 18.6], [-18.9, 19], -3.4, 7.8, 8.4); gable([21, -7.2], [20.3, 16.6], 5.6, 8.4, 8); gable([21, -7.2], [20.3, 16.6], -7, 5, 5.6);
  // The bay at the western end: five sides, a low roof of its own.
  { const B = ngon(3.7, 8, Math.PI / 8, -16.4, 16.4); f.ring(B, 4, H + 2.6, { style: 'plaster', colour: SAND, bay: 1.9, floor: 4.9, above: true }); k.add('ashlar', prism(ngon(3.9, 8, Math.PI / 8, -16.4, 16.4), 0, 4.1, 0xac9b7a)).add('stone', ...cornice(cw(B), [[8.6, .15, .3], [13.4, .15, .3], [H + 2.4, .35, .5]], TRIM)).add('tiles', prism(ngon(4, 8, Math.PI / 8, -16.4, 16.4), H + 2.8, H + 6.4, TILE, ngon(.3, 8, Math.PI / 8, -16.4, 16.4))); }
  // Dormers, chimneys, the stone fence with its posts.
  for (const [x, z] of [[-3.4, 12.4], [8.6, 11], [15.6, 11], [2.6, 11]]) k.add('stone', block(1.7, 2, 2.6, x, H + 2.6, z, SAND)).add('tiles', prism([[x - 1.1, z - 1.6], [x + 1.1, z - 1.6], [x + 1.1, z + 1.7], [x - 1.1, z + 1.7]], H + 4.6, H + 5.7, TILE, [[x - .05, z - 1.6], [x + .05, z - 1.6], [x + .05, z + 1.7], [x - .05, z + 1.7]])).add('glass', block(1, 1.4, .1, x, H + 2.9, z + 1.33, 0x35424a));
  k.add('brick', ...[[-8, -8], [6, -2], [13, 1]].map(([x, z]) => block(1.2, 5.6, .9, x, TOP - 3.6, z, 0x7f4a3c)));
  for (let i = 0; i <= 12; i++) { const x = -19 + i * 3.4; k.add('stone', block(.6, 1.7, .6, x, 0, 24.6, TRIM)); if (i < 12) k.add('stone', block(2.8, .5, .4, x + 1.7, 0, 24.6, 0xac9b7a)).add('steel', block(2.8, .06, .06, x + 1.7, 1.35, 24.6, 0x2b2d2e), ...[-1, -.5, 0, .5, 1].map(d => block(.05, .9, .05, x + 1.7 + d, .5, 24.6, 0x2b2d2e))); }
  return k.done(f.mesh());
}

// ---- Collegium Maius: a palace of 1910 around two courts. Brown stone below, light plaster and tall pilasters above, a round middle under the great dome.
// ESTIMATED: all above the ground floor is from memory and the plan, no free photo of it was at hand.
function maius() {
  const k = new Kit(), f = new Facade(), PLASTER = 0xd3c7ad, STONE = 0x9a7f62, TRIM = 0xc2b192, TILE = 0x8a4a3a, COPPER = 0x6f9685, H = 17;
  const bow: P2[] = [[11.2, 31.1], [10.2, 33.4], [8.5, 35.2], [5.4, 37.5], [3, 38.4], [-1.3, 38.3], [-6.1, 36.7], [-8.8, 33.7], [-10.1, 31.1]];
  const OUT: P2[] = [[-43.3, -9], [-44.3, -11.9], [-45.4, -14.9], [-45.8, -30.7], [-28.3, -30.8], [-28.4, -8.3], [-10.2, -8.3], [-10.1, -16.9], [10, -16.9], [10.2, -9.1], [32.9, -8.6], [32.9, -21.3], [27, -21.5], [27, -31.2], [43.6, -31], [43.9, -9], [44.7, -8.9], [44.8, 24.3], [44.5, 24.5], [44.5, 31.1], ...bow, [-28.6, 31.3], [-43.4, 31.3]];
  const YARDS: P2[][] = [[[16.9, 8.5], [17.4, 11.9], [16.7, 14.4], [15, 16.1], [15, 20.1], [28.5, 20.2], [28.3, 2.5], [14.7, 2.3], [14.9, 6.2]], [[-14.4, 6.7], [-14.6, 3], [-27.5, 2.8], [-27.4, 20.8], [-14, 20.2], [-14.3, 16.4], [-16.2, 14.4], [-16.9, 11.6], [-16.3, 8.6]]], p = cw(OUT);
  f.ring(p, 0, 5.4, { style: 'hall', colour: STONE, bay: 3.6, floor: 5.4 }); f.ring(p, 5.4, H, { style: 'plaster', colour: PLASTER, bay: 3.6, floor: 5.6, above: true }); for (const y of YARDS) f.ring(outset(y, 0).reverse(), .1, H, { style: 'plaster', colour: PLASTER, bay: 3.4, floor: 5.4 });
  const band = (y: number, out: number, h: number, c: number) => solid(outset(p, out), YARDS, y, y + h, c);
  k.add('stone', band(5.2, .3, .45, TRIM), band(H - .5, .8, .7, TRIM)).add('ashlar', band(0, .3, 1, 0x7f684f)).add('concrete', ...YARDS.map(y => prism(y, 0, .12, 0x9a978d)));
  // Flat pilasters two floors high on the outer fronts.
  k.add('stone', ...edges(p).flatMap(([a, b]) => { const L = len(a, b), m = between(a, b, .5); if (L < 9 || m[1] < 0 && Math.abs(m[0]) < 40) return []; const n = Math.round(L / 3.6), o = on(a, b); return o.at(...Array.from({ length: n + 1 }, (_, i) => [slab(.7, H - 6.6, .22, -L / 2 + i * L / n, 5.7, TRIM), slab(1, .6, .34, -L / 2 + i * L / n, H - 1.1, TRIM)]).flat()); }));
  // Mansard roofs wing by wing: steep below, flat above.
  const roof = (x0: number, z0: number, x1: number, z1: number) => { const r = (d: number): P2[] => [[x0 + d, z0 + d], [x1 - d, z0 + d], [x1 - d, z1 - d], [x0 + d, z1 - d]]; k.add('tiles', prism(r(-.3), H + .2, H + 4.6, TILE, r(2.6)), prism(r(2.6), H + 4.6, H + 6.4, TILE, r(Math.min(x1 - x0, z1 - z0) / 2 - .1)));
    for (const [n, L, at] of [[Math.floor((x1 - x0) / 7), x1 - x0, 0], [Math.floor((z1 - z0) / 7), z1 - z0, 1]] as number[][]) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = (i + .5) * L / n, [x, z] = at ? [s < 0 ? x0 + .9 : x1 - .9, z0 + u] : [x0 + u, s < 0 ? z0 + .9 : z1 - .9]; k.add('stone', block(1.9, 2.1, 1.9, x, H + .9, z, PLASTER), block(2.2, .25, 2.2, x, H + 3, z, TRIM)).add('glass', block(at ? 1.96 : 1.1, 1.4, at ? 1.1 : 1.96, x, H + 1.2, z, 0x35424a)); } };
  roof(-43.4, 20.8, -10, 31.3); roof(11, 20.8, 44.5, 31.2); roof(-43.4, -30.7, -28.3, 20.8); roof(28.4, -30.9, 43.8, 20.8); roof(-28.3, -8.4, 32.8, 2.6);
  k.add('concrete', prism([[-14, -16.8], [10, -16.8], [13, 2], [14.8, 20], [-14, 20], [-14, 2]], H - .3, H + .3, 0x77756e));
  // Pavilions with low curved gables at both ends of the front.
  for (const x of [-37.5, 38.5]) { const s = new THREE.Shape(); s.moveTo(-6.2, 0); s.lineTo(6.2, 0); s.lineTo(6.2, 1); s.quadraticCurveTo(3.8, 1.4, 3.2, 3.6); s.quadraticCurveTo(0, 5.8, -3.2, 3.6); s.quadraticCurveTo(-3.8, 1.4, -6.2, 1); s.lineTo(-6.2, 0); k.add('stone', ...on([x + 6, 31.2], [x - 6, 31.3]).at(plate(s, .8, -.5, PLASTER, 6).translate(0, H + .2, 0), slab(6.4, .3, .7, 0, H + 3.7, TRIM), slab(12.6, .3, .7, 0, H + 1.1, TRIM))).add('glass', ...on([x + 6, 31.2], [x - 6, 31.3]).at(slab(1.6, 1.8, .6, 0, H + 1.6, 0x35424a))); }
  // The bow of the main door: columns on a base of brown stone, a balcony, an attic.
  { const c = bow.map(([x, z]): P2 => [x * 1.04, 31 + (z - 31) * 1.06]); for (let i = 0; i < c.length; i++) k.add('stone', ...column(c[i][0], c[i][1], 5.6, H - 6.2, .5, TRIM, true, 10)); const q: P2[] = [...bow, [-10.1, 24], [11.2, 24]]; k.add('stone', prism(outset(cw(q), .9), H - .5, H + .3, TRIM), prism(outset(cw(q), .1), H + .3, H + 2.6, PLASTER), prism(outset(cw(q), .5), H + 2.6, H + 3, TRIM), prism(outset(cw(q), .9), 5.1, 5.6, TRIM)).add('concrete', prism(outset(cw(q), -.2), H + 3, H + 3.1, 0x77756e));
    k.add('wood', ...on([4, 38.6], [-2.4, 38.6]).at(slab(3.4, 4.2, .5, 0, .2, 0x4a3425))).add('ashlar', ...[-3.2, 4.8].map(x => block(1.4, 5.2, 1.6, x, 0, 38.2, 0x8a7055))).add('stone', ...Array.from({ length: 5 }, (_, i) => block(11 + i * .8, .2, .45, .8, .9 - i * .2, 39.4 + i * .45, TRIM))); }
  // Drum and dome over the round hall.
  { const x = .4, z = 12, y = H + .3, C = (r: number, h0: number, h1: number, c: number) => prism(ngon(r, 32, 0, x, z), y + h0, y + h1, c); k.add('stone', C(11.6, 0, 3.4, PLASTER), C(12, 3.4, 3.9, TRIM), C(10.2, 3.9, 9, PLASTER), C(10.9, 9, 9.7, TRIM)); const D = ngon(10.35, 16, Math.PI / 16, x, z);
    k.add('glass', ...edges(cw(D)).flatMap(([a, b]) => on(a, b).at(slab(1.7, 3.6, .25, 0, y + 4.6, 0x35424a)))).add('stone', ...D.map(([u, v]) => post(.42, .38, 5, u, y + 3.9, v, TRIM, 8)));
    const line: P2[] = Array.from({ length: 10 }, (_, i) => { const a = i / 9 * 1.36; return [10.4 * Math.cos(a), 10.2 * Math.sin(a)]; }); k.add('copper', lathe([...line, [2.1, 10.2], [2.1, 10.5]], COPPER, 32).translate(x, y + 9.7, z), ...Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return line.slice(1).map((q, j) => beam([x + Math.cos(a) * line[j][0], y + 9.75 + line[j][1], z + Math.sin(a) * line[j][0]], [x + Math.cos(a) * q[0], y + 9.75 + q[1], z + Math.sin(a) * q[0]], .16, 0x7fa594, 3)); }).flat());
    k.add('stone', ...ngon(1.7, 8, 0, x, z).map(([u, v]) => post(.2, .2, 2.6, u, y + 20.1, v, TRIM, 6))).add('copper', lathe([[2.2, 0], [2.3, .3], [1.7, .9], [.8, 1.8], [.25, 2.6], [.08, 4.4], [0, 4.5]], COPPER, 16).translate(x, y + 22.6, z)).add('gold', post(.35, .35, .5, x, y + 26.6, z, 0xc9a24a, 8)); }
  return k.done(f.mesh());
}

export default [
  { name: 'Politechnika Poznańska', lat: 52.404176, lon: 16.949673, look: 0, build: politechnika, move: night(0xffe9c9, .3, 12) },
  { name: 'Collegium Novum', lat: 52.403652, lon: 16.921302, look: -31, build: novum },
  { name: 'Collegium Altum', lat: 52.404753, lon: 16.921548, look: 11, high: true, build: altum, move: night(0xffd9b0, .25, 14) },
  { name: 'Uniwersytet Ekonomiczny', lat: 52.406198, lon: 16.918384, look: -30, build: ekonomiczny },
  { name: 'Collegium Iuridicum', lat: 52.4079, lon: 16.914838, look: 10, build: iuridicum },
  { name: 'Collegium Maius', lat: 52.409831, lon: 16.919156, look: 20, high: true, build: maius, move: night(0xffdca0, .3, 18) },
] satisfies Landmark[];
