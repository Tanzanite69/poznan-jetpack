import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { balustrade, beam, block, column, cornice, Kit, lathe, ngon, opening, outset, plate, post, prism, rect, type P2 } from './kit';
import { between, cw, edges, grid, house, len, panes, slab, solid, spread, word } from './bits';
import { along, curls, on, skin, type G } from './stare';

// Universities of Poznań and well-known houses near them. Outlines after OpenStreetMap corner by corner, looks after photos (see the commit), backs ESTIMATED.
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

// ---- Collegium Altum: a high house over two wide floors in red metal on round posts, after a photo from the air (Wikipedia): red bands, dark glass, a closed red top. 78.45 m to the roof, 103.35 m with the mast.
function altum() {
  const k = new Kit(), f = new Facade(), RUST = 0x9a4636, DEEP = 0x7d3528, GREY = 0x9b9a95, red: G[] = [], BASE: P2[] = [[25, -22.1], [25, 23.4], [-5.3, 23.1], [-32.1, -13.9], [-26.5, -17.9], [-28.6, -20.7], [-24.7, -23.5], [-22.7, -20.7], [-20.7, -22.1]], p = cw(BASE);
  // Ground floor well back, posts, then two floors that step out over each other with bands of windows.
  f.ring(outset(p, -4), 0, 5.6, { style: 'glass', colour: 0x59686b, bay: 3, floor: 5.6 }); k.add('stone', prism(outset(p, -.4), 0, .7, 0x8c8a84));
  for (const [a, b] of edges(p)) { const L = len(a, b), n = Math.round(L / 6); if (L < 6) continue; const o = on(a, b); k.add('concrete', ...o.at(...Array.from({ length: n + 1 }, (_, i) => post(.42, .42, 10.2, -L / 2 + 1 + i * (L - 2) / n, 0, 1.4, GREY, 12)))); }
  for (const [y0, y1, d] of [[5.6, 10.6, -1.8], [10.6, 16, -.3]]) { const q = outset(p, d); k.add('paint', prism(q, y0, y0 + 2, RUST, outset(p, d + .3)), prism(outset(p, d + .3), y1 - 1.5, y1, RUST), prism(outset(p, d - .3), y0 - .2, y0, DEEP)); f.ring(outset(p, d - .3), y0 + 1.6, y1 - 1.4, { style: 'glass', colour: 0x6c7f86, bay: 1.6, floor: 2.4, above: true }); k.add('steel', ...edges(outset(p, d - .3)).filter(([a, b]) => len(a, b) > 6).flatMap(([a, b]) => grid(a, b, y0 + 2, y1 - 1.5, 1.6, 99, 0xb9b9b4, { wide: .12, band: .1, out: .12 }))); }
  k.add('concrete', prism(outset(p, -.6), 15.6, 16.06, 0x77756e));
  // Glass boxes that light the halls below.
  for (const [x, z] of [[-8.2, -5.7], [7.7, 15.8], [-14.1, -5.9], [-7.9, -11.6], [13.7, 9.7], [7.7, 9.5], [13.8, 15.8], [20, 16], [-13.9, -11.8], [1.7, 9.5], [20, 9.8]]) k.add('paint', prism([[x - 2.4, z - 2.4], [x + 2.4, z - 2.4], [x + 2.4, z + 2.4], [x - 2.4, z + 2.4]], 15.7, 20, 0x9a4636, [[x - 2.4, z - .3], [x + 2.4, z - .3], [x + 2.4, z + .3], [x - 2.4, z + .3]])).add('steel', ...[-2.4, 2.4].map(d => beam([x + d, 15.8, z - 2.4], [x + d, 20, z - .3], .09, 0x6a4a42, 4)));
  // The tower: 22 storeys, corners cut, two halves that end at different heights.
  const T: [P2[], number][] = [[[[1.5, -20.5], [13.5, -20.5], [13.5, 4], [-1, 4], [-1, -18]], 78.4], [[[13.5, -20.5], [21, -20.5], [23.5, -18], [23.5, 1.5], [21, 4], [13.5, 4]], 75]];
  for (const [r, h] of T) { const q = cw(r), n = Math.round((h - 16) / 3.4), fh = (h - 16) / n; f.ring(q, 15, h, { style: 'glass', colour: 0x2b3136, bay: 1.7, floor: fh, above: true });
    for (const [a, b] of edges(q)) { const L = len(a, b), o = on(a, b); k.add('paint', ...o.at(...Array.from({ length: n + 1 }, (_, i) => slab(L, 1.95, .28, 0, 15.4 + i * fh, i === n ? DEEP : RUST)))); if (L > 5) k.add('steel', ...grid(a, b, 16, h, 3.4, 999, 0x6e2a1e, { wide: .1, out: .34, band: .1 })); }
    k.add('paint', prism(outset(q, .3), h - 6.5, h + .6, RUST)); k.add('concrete', prism(outset(q, -.3), h + .6, h + .8, 0x77756e)); }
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

// ---- Collegium Maius: a palace of 1910 around two courts. Grey-brown stone in four rows of windows, over the door a round
// house with tall columns, an attic and a low dark dome. After a street photo of 2026. ESTIMATED: the wings at the back and the courts.
function maius() {
  const k = new Kit(), f = new Facade(), PLASTER = 0xa8987e, STONE = 0x97866c, TRIM = 0xb3a48a, TILE = 0x5c4038, COPPER = 0x59685f, H = 19.4;
  const bow: P2[] = [[11.2, 31.1], [10.2, 33.4], [8.5, 35.2], [5.4, 37.5], [3, 38.4], [-1.3, 38.3], [-6.1, 36.7], [-8.8, 33.7], [-10.1, 31.1]];
  const OUT: P2[] = [[-43.3, -9], [-44.3, -11.9], [-45.4, -14.9], [-45.8, -30.7], [-28.3, -30.8], [-28.4, -8.3], [-10.2, -8.3], [-10.1, -16.9], [10, -16.9], [10.2, -9.1], [32.9, -8.6], [32.9, -21.3], [27, -21.5], [27, -31.2], [43.6, -31], [43.9, -9], [44.7, -8.9], [44.8, 24.3], [44.5, 24.5], [44.5, 31.1], ...bow, [-43.4, 31.3]];
  const YARDS: P2[][] = [[[16.9, 8.5], [17.4, 11.9], [16.7, 14.4], [15, 16.1], [15, 20.1], [28.5, 20.2], [28.3, 2.5], [14.7, 2.3], [14.9, 6.2]], [[-14.4, 6.7], [-14.6, 3], [-27.5, 2.8], [-27.4, 20.8], [-14, 20.2], [-14.3, 16.4], [-16.2, 14.4], [-16.9, 11.6], [-16.3, 8.6]]], p = cw(OUT);
  f.ring(p, .8, 5.6, { style: 'plaster', colour: STONE, bay: 3.6, floor: 4.8, above: true }); f.ring(p, 5.6, 15.8, { style: 'plaster', colour: PLASTER, bay: 3.6, floor: 5.1, above: true }); f.ring(p, 15.8, H, { style: 'plaster', colour: PLASTER, bay: 3.6, floor: 3.6, above: true }); for (const y of YARDS) f.ring(outset(y, 0).reverse(), .1, H, { style: 'plaster', colour: PLASTER, bay: 3.4, floor: 5.4 });
  const band = (y: number, out: number, h: number, c: number) => solid(outset(p, out), YARDS, y, y + h, c);
  k.add('stone', band(5.4, .3, .4, TRIM), band(.9, .1, .1, TRIM), band(15.6, .1, .18, TRIM), band(H - .5, .8, .7, TRIM)).add('ashlar', band(0, .3, 1, 0x7f684f)).add('concrete', ...YARDS.map(y => prism(y, 0, .12, 0x9a978d)));
  // Carved crowns over some windows, banded corners.
  k.add('stone', ...edges(p).flatMap(([a, b]) => { const L = len(a, b), m = between(a, b, .5); if (L < 9 || m[1] < 0 && Math.abs(m[0]) < 40) return []; const n = Math.round(L / 3.6), o = on(a, b); return o.at(...Array.from({ length: n }, (_, i) => i % 3 === 1 ? [slab(1.9, .3, .4, -L / 2 + (i + .5) * L / n, 15.1, TRIM), slab(1.1, .7, .3, -L / 2 + (i + .5) * L / n, 15.4, TRIM)] : []).flat(), ...[-1, 1].flatMap(s => Array.from({ length: 9 }, (_, i) => slab(1.7, .95, .16, s * (L / 2 - .85), 5.9 + i * 1.5, STONE)))); }));
  // Mansard roofs wing by wing: steep below, flat above.
  const roof = (x0: number, z0: number, x1: number, z1: number) => { const r = (d: number): P2[] => [[x0 + d, z0 + d], [x1 - d, z0 + d], [x1 - d, z1 - d], [x0 + d, z1 - d]]; k.add('tiles', prism(r(-.3), H + .2, H + 4.6, TILE, r(2.6)), prism(r(2.6), H + 4.6, H + 6.4, TILE, r(Math.min(x1 - x0, z1 - z0) / 2 - .1)));
    for (const [n, L, at] of [[Math.floor((x1 - x0) / 7), x1 - x0, 0], [Math.floor((z1 - z0) / 7), z1 - z0, 1]] as number[][]) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = (i + .5) * L / n, [x, z] = at ? [s < 0 ? x0 + .9 : x1 - .9, z0 + u] : [x0 + u, s < 0 ? z0 + .9 : z1 - .9]; k.add('stone', block(1.9, 2.1, 1.9, x, H + .9, z, PLASTER), block(2.2, .25, 2.2, x, H + 3, z, TRIM)).add('glass', block(at ? 1.96 : 1.1, 1.4, at ? 1.1 : 1.96, x, H + 1.2, z, 0x35424a)); } };
  roof(-43.4, 20.8, -10, 31.3); roof(11, 20.8, 44.5, 31.2); roof(-43.4, -30.7, -28.3, 20.8); roof(28.4, -30.9, 43.8, 20.8); roof(-28.3, -8.4, 32.8, 2.6);
  k.add('concrete', prism([[-14, -16.8], [10, -16.8], [13, 2], [14.8, 20], [-14, 20], [-14, 2]], H - .3, H + .3, 0x77756e));
  // The round house over the door: half its columns seen from the street, a heavy cornice, an attic with windows, a low dome.
  { const x = .5, z = 28.2, r = 10.4, C = (d: number, y0: number, y1: number, c: number) => prism(ngon(r + d, 36, 0, x, z), y0, y1, c), A = 25.6; f.ring(cw(ngon(r - .9, 24, 0, x, z)), 5.6, H, { style: 'plaster', colour: PLASTER, bay: 2.6, floor: 6.9, above: true }); f.ring(cw(ngon(r - .3, 24, 0, x, z)), H + 1.4, A, { style: 'plaster', colour: PLASTER, bay: 2.6, floor: 4.8, above: true });
    k.add('ashlar', C(.5, 0, 5.4, 0x8d7c62)).add('stone', C(1, 5.2, 5.8, TRIM), C(.8, H - 1.4, H - .4, PLASTER), C(1.5, H - .4, H + .5, TRIM), C(.5, H + .5, H + 1.4, TRIM), C(.25, A - .5, A + .1, TRIM), C(-.4, A, A + .8, PLASTER));
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; if (Math.sin(a) > -.2) k.add('stone', ...column(x + Math.cos(a) * (r + .3), z + Math.sin(a) * (r + .3), 5.8, H - 7.1, .55, TRIM, true, 10)); }
    const line: P2[] = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 1.45; return [(r - .7) * Math.cos(t), 5 * Math.sin(t)]; }); k.add('copper', lathe([...line, [0, 5.1]], COPPER, 32).translate(x, A + .7, z), post(1.3, 1.1, 1, x, A + 5.4, z, COPPER, 12), ...Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return line.slice(1).map((q, j) => beam([x + Math.cos(a) * line[j][0], A + .75 + line[j][1], z + Math.sin(a) * line[j][0]], [x + Math.cos(a) * q[0], A + .75 + q[1], z + Math.sin(a) * q[0]], .14, 0x6d7d73, 3)); }).flat()).add('steel', post(.08, .05, 6, x, A + 6.4, z, 0x8d9394, 6));
    k.add('glass', ...[-1, 0, 1].flatMap(i => on([x + 6, z + 10.7], [x - 6, z + 10.7]).at(slab(1.9, 3.4, .3, i * 3.1, .9, 0x2d363a)))).add('stone', ...Array.from({ length: 5 }, (_, i) => block(11 + i * .8, .2, .45, x, .9 - i * .2, 38.9 + i * .45, TRIM))); }
  return k.done(f.mesh());
}

// ---- Biblioteka Uniwersytecka: grey sandstone of 1902, banded below, a row of great round-headed windows above. Behind it the plain store of books.
function biblioteka() {
  const k = new Kit(), f = new Facade(), STONE = 0xa9a08c, TRIM = 0xbcb39e, H = 17, N: P2 = [-22, -26.4], S: P2 = [-21.6, 29], M = between(N, S, .905);
  const old: P2[] = [[-22, -26.4], M, [-4.3, 24], [-4.4, -26.6]], o = on(M, N), n = 12, b = o.L / n, xs = spread(n, o.L);
  skin(k, o, 'ashlar', 0, 4.6, xs.map(x => ({ x, y: 1.2, w: 2, h: 2.6, round: true, trim: 0, bars: 1 })), STONE); skin(k, o, 'ashlar', 4.6, 9.4, xs.map(x => ({ x, y: 5.2, w: 2.2, h: 3.6, trim: .2, bars: 1, sill: true })), STONE, { trim: TRIM }); skin(k, o, 'stone', 9.4, H - 1.6, xs.map(x => ({ x, y: 10.4, w: 2.7, h: 4.4, round: true, trim: .24, bars: 2 })), STONE, { trim: TRIM });
  // Bands of the banded stone, pilasters, the heavy cornice, a parapet with small posts, obelisks at the corners.
  k.add('stone', ...o.at(...[.8, 4.4, 9.1].map(y => slab(o.L + .4, .4, .35, 0, y, TRIM)), ...Array.from({ length: n + 1 }, (_, i) => [slab(.7, 5.6, .26, -o.L / 2 + i * b, 9.5, TRIM), slab(.95, .5, .36, -o.L / 2 + i * b, 14.7, TRIM)]).flat(), slab(o.L + .6, .7, .5, 0, H - 1.7, TRIM), slab(o.L + 1.2, .5, 1, 0, H - 1, TRIM)), ...balustrade([M[0] + .2, M[1]], [N[0] + .2, N[1]], H - .5, TRIM, .9, 1.2), ...[M, N].flatMap(([x, z]) => [block(1.5, 1.6, 1.5, x + .8, H - .5, z + (z > 0 ? -.8 : .8), TRIM), post(.5, .12, 3, x + .8, H + 1.1, z + (z > 0 ? -.8 : .8), TRIM, 4)]));
  const p = cw(old); f.ring(p, 0, H - .5, { style: 'plaster', colour: STONE, bay: 4, floor: 5.4, skip: [edges(p).findIndex(([a, c]) => a[0] < -21 && c[0] < -21)] }); k.add('slate', prism(outset(p, -.4), H - .6, H + 3.4, 0x5b5a57, [[-13.8, -19], [-13.6, 17], [-12.8, 17], [-13, -19]]));
  // The gate at the southern end, the taller house behind.
  { const g: P2[] = [M, S, [-4.3, 28.8], [-4.3, 24]]; k.add('ashlar', prism(cw(g), 0, 7.4, STONE)).add('stone', ...cornice(cw(g), [[7.1, .25, .5]], TRIM)); const q = on(S, M); k.add('wood', ...q.at(plate(opening(0, .1, 2.4, 4.2, true, new THREE.Shape()) as THREE.Shape, .3, -.2, 0x5a3324))).add('stone', ...q.at(slab(2.6, .9, .2, 0, 5.4, TRIM))); }
  house(k, f, [[-4.2, 6.4], [.3, 6.4], [.3, 5.7], [23.1, 6.1], [23.1, -11.9], [-4.1, -12.7]], 0, 25, { style: 'bands', colour: 0xcfc9ba, bay: 3.2, floor: 3.55 }); k.add('concrete', block(8, 3, 6, 10, 25, -3, 0xb4afa3));
  return k.done(f.mesh());
}

// ---- Urząd Wojewódzki: eight floors of glass and blinds in a frame of white stone on tall piers, a longer lower wing behind it.
function urzad() {
  const k = new Kit(), f = new Facade(), WHITE = 0xd2cfc4, BLIND = 0x9fb0b7, SASH = 0x6e8790, H = 32, A: P2[] = [[-22.2, -6.2], [5, -6.4], [5.4, 34], [-11.9, 35.1], [-15.9, 33.7], [-21.5, 34.7]], p = cw(A), foot = 5.2, n = 8, fh = (H - foot - 1.4) / n;
  f.ring(outset(p, -2.6), 0, foot, { style: 'glass', colour: 0x5b6a6e, bay: 3, floor: foot }); f.ring(outset(p, -.25), foot, H - 1.2, { style: 'glass', colour: SASH, bay: 1.5, floor: fh, above: true });
  for (const [a, b, bays] of [[[-21.5, 34.7], [-22.2, -6.2], 5], [[5.4, 34], [-21.5, 34.7], 3], [[-22.2, -6.2], [5, -6.4], 3]] as [P2, P2, number][]) { const o = on(a, b), L = o.L;
    k.add('stone', ...o.at(...Array.from({ length: bays + 1 }, (_, i) => slab(i % bays ? .7 : 1.5, H - foot + .6, .55, -L / 2 + (i % bays ? 0 : i ? -.75 : .75) + i * L / bays, foot - .6, WHITE)), slab(L, 1.6, .6, 0, H - 1.6, WHITE), slab(L, 1, .6, 0, foot - .6, WHITE), ...Array.from({ length: bays + 1 }, (_, i) => block(.9, foot, 1.8, -L / 2 + .6 + i * (L - 1.2) / bays, 0, 1, WHITE))));
    k.add('paint', ...o.at(...Array.from({ length: n }, (_, i) => [slab(L - 2, .85, .22, 0, foot + .5 + i * fh, 0x8398a0), slab(L - 2, .12, .5, 0, foot + 2.5 + i * fh, BLIND), slab(L - 2, .12, .5, 0, foot + 2.95 + i * fh, BLIND)]).flat())); }
  k.add('concrete', prism(outset(p, -.4), H - .4, H - .2, 0x77756e)).add('stone', block(12, 3.2, 14, -7, H - .4, 12, 0xb9b5aa)).add('steel', post(.08, .05, 6, -16, H, 28, 0xc9cccc, 5), post(.08, .05, 5, 0, H, 26, 0xc9cccc, 5), ...[0, 2.4, 4.8].map(d => post(.07, .05, 9, -27, 0, -9 - d, 0xe2e4e4, 6)));
  for (const r of [[[4.5, -44.1], [17.4, -44.3], [18.6, 34.3], [5.4, 34.4], [5, -6.4]]] as P2[][]) { house(k, f, r, 0, 20.4, { style: 'bands', colour: 0xb9b5aa, bay: 2.4, floor: 3.4 }, { rim: WHITE }); }
  return k.done(f.mesh());
}

// ---- Teatr Nowy: an ochre front of four floors in the row of Dąbrowskiego, wide windows in threes, arches at the pavement. ESTIMATED: the stage house behind.
function nowy() {
  const k = new Kit(), f = new Facade(), OCHRE = 0xb9a070, TRIM = 0xa38c62, H = 18, F: P2[] = [[14.5, 38.8], [-12.5, 38.8], [-12.4, 25], [14.5, 24.8]], o = on([14.5, 38.8], [-12.5, 38.8]), xs = spread(5, o.L);
  skin(k, o, 'stone', 0, 5, xs.map((x, i) => ({ x, y: i % 2 ? .1 : .5, w: 3, h: 4.1, round: true, trim: .2, bars: 3 })), OCHRE, { trim: TRIM }); skin(k, o, 'stone', 5, H, xs.flatMap(x => [6.2, 10.2, 14].map(y => ({ x, y, w: 3.4, h: y > 13 ? 2 : 2.6, trim: .18, bars: 2, sill: true }))), OCHRE, { trim: TRIM });
  k.add('stone', ...o.at(...[4.9, 9.3, 13.3].map(y => slab(o.L, .3, .3, 0, y, TRIM)), slab(o.L + .8, .6, .9, 0, H - .3, TRIM), ...Array.from({ length: 6 }, (_, i) => slab(.7, 12.6, .28, -o.L / 2 + i * o.L / 5, 5.1, TRIM)), ...along(curls(11, H + .2, 4.4), TRIM, .3, .4)), ...o.at(((c) => { const s = new THREE.Shape(); c.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return plate(s, .6, 0, OCHRE); })(curls(11, H, 4.4))));
  f.ring(cw(F), 0, H, { style: 'plaster', colour: 0xb7a27c, bay: 3.4, floor: 4.5, skip: [edges(cw(F)).findIndex(([a, b]) => a[1] > 38 && b[1] > 38)] }); k.add('tiles', prism(cw([[14.5, 38.4], [-12.5, 38.4], [-12.4, 25], [14.5, 24.8]]), H, H + 5, 0x7d4a3a, [[11, 32], [-9, 32], [-9, 31.6], [11, 31.6]]));
  house(k, f, [[-12.3, 18], [-8.1, 18], [-8.2, 25], [14.5, 25], [14.4, -6.3], [-12.2, -6.3]], 0, 14, { style: 'plaster', colour: 0xbdb098, bay: 4, floor: 4.6 }); house(k, f, [[-11.9, -35.2], [2.5, -35], [2.5, -44.9], [10.2, -44.9], [10.2, -13], [3.4, -13], [3.4, -6.3], [-12.2, -6.3]], 0, 11, { style: 'plaster', colour: 0xb3a78f, bay: 4.4, floor: 3.7 });
  k.add('stone', block(18, 21, 13, -1, 0, 2, 0xb7ab93)).add('concrete', block(18.6, .5, 13.6, -1, 21, 2, 0x77756e)).add('paint', ...o.at(block(12, .25, 2.4, 0, 4.7, -1.1, 0x2c2f31), ...word('TEATR NOWY', 0, 5, .95, 0xf0e6cc, { thick: .15 }).map(g => g.translate(0, 0, -.45))));
  return k.done(f.mesh(), lights(o.at(slab(11, .1, 1.8, 0, 4.58, 0xffe7c0)), 0xffe0b0));
}

// ---- Bazylika św. Józefa on the hill: cream plaster, a broad front with pilasters and shell niches, stairs. ESTIMATED: the gable and the roof.
function jozef() {
  const k = new Kit(), f = new Facade(), CREAM = 0xd9c79c, TRIM = 0xe9dfc4, TILE = 0x96513d, E: P2 = [24.6, 10.1], W: P2 = [24.5, -13.4], o = on(W, E), A = 11.5;
  const AISLE: P2[] = [[-24.1, -12.7], [23.8, -11.2], [23.8, 7.7], [2.6, 9.5], [2.6, 13.6], [-23.9, 13.6]], p = cw(AISLE);
  f.ring(p, 0, A, { style: 'hall', colour: CREAM, bay: 6, floor: A }); k.add('stone', ...cornice(p, [[0, .25, 1], [A - .5, .4, .6]], TRIM), prism(rect(47, 13.6, .2, -1.6), A - .5, 17.5, CREAM), ...cornice(cw(rect(47, 13.6, .2, -1.6)), [[17, .45, .6]], TRIM));
  k.add('glass', ...[-1, 1].flatMap(s => [-18, -10, -2, 6, 14].map(x => block(2, 2.8, 13.75, x, 13.4, -1.6, 0x3a474d)).slice(0, s > 0 ? 5 : 0)));
  k.add('tiles', prism(outset(p, .3), A, A + 2.6, TILE, [[-23.9, -8.6], [23.6, -8.6], [23.6, 5.4], [2.6, 5.4], [2.6, 5.5], [-23.9, 5.5]]), prism(rect(48, 14.6, .2, -1.6), 17.5, 25, TILE, rect(46, .2, .2, -1.6)));
  // The front to the east: two storeys, the upper one narrower between scrolls, a pointed gable.
  skin(k, o, 'stone', 0, A + .6, [{ x: 0, y: .9, w: 2.6, h: 4.6, round: true, trim: .4, bars: 1 }], CREAM, { deep: .9, trim: TRIM });
  k.add('stone', ...o.at(...[-10.6, -7.2, -3.4, 3.4, 7.2, 10.6].map(x => slab(1, A - 1.6, .4, x, 1.2, TRIM)), slab(o.L + .4, 1.2, .5, 0, 0, TRIM), slab(o.L + .8, .9, .9, 0, A - .4, TRIM), ...[-8.9, -5.3, 5.3, 8.9].flatMap(x => [2.6, 7].map(y => plate(opening(x, y, 1.3, 2.9, true, new THREE.Shape()) as THREE.Shape, .12, -.12, 0xbca97c, 6)))));
  { const s = new THREE.Shape(), T = A + .5; s.moveTo(-11.2, T); s.quadraticCurveTo(-7.8, T + .6, -7.2, T + 5.6); s.lineTo(-7.2, T + 6.6); s.lineTo(0, T + 13); s.lineTo(7.2, T + 6.6); s.lineTo(7.2, T + 5.6); s.quadraticCurveTo(7.8, T + .6, 11.2, T); s.lineTo(-11.2, T); k.add('stone', ...o.at(plate(s, .9, 0, CREAM, 8), ...[-6, -2.6, 2.6, 6].map(x => slab(.9, 5.4, .35, x, T + .4, TRIM)), slab(15.2, .6, .7, 0, T + 6, TRIM), ...along([[-7.4, T + 6.8], [0, T + 13.2], [7.4, T + 6.8]], TRIM, .45, .6))).add('glass', ...o.at(plate(opening(0, T + 1.2, 2.4, 4, true, new THREE.Shape()) as THREE.Shape, .1, -.1, 0x3a474d, 8), slab(1.4, 1.4, .1, 0, T + 7.8, 0x3a474d))).add('gold', ...o.at(block(.14, 2, .14, 0, T + 13, .4, 0xc9a24a), block(1, .14, .14, 0, T + 14.2, .4, 0xc9a24a))); }
  k.add('stone', ...o.at(...Array.from({ length: 7 }, (_, i) => block(12 + i * .8, (7 - i) * .16, .42, 0, 0, -.6 - i * .42, 0xcfc4a6))));
  return k.done(f.mesh());
}

// ---- Nowa Synagoga: since the war without its domes, for long a swimming bath. A heavy cube of grey plaster, corner blocks, blind round arches. ESTIMATED but for the base and the plan.
function synagoga() {
  const k = new Kit(), GREY = 0x8d877a, DARK = 0x787266, TRIM = 0x9c9587, H = 17.5;
  const OUT: P2[] = [[-25.1, -13.7], [-25.1, -7.5], [-21.8, -7.5], [-21.9, 7.3], [-25.2, 7.2], [-25.3, 13.5], [-8.1, 13.7], [-8.8, 16.9], [8.7, 17.1], [8.2, 13.5], [25.1, 13.6], [25.1, 7.3], [24.4, 7.3], [25.3, -13.2], [8.3, -13.3], [8.8, -16.9], [-8.5, -17], [-8, -13.6]], p = cw(OUT);
  k.add('stone', prism(p, 0, H, GREY)).add('ashlar', prism(outset(p, .3), 0, 3.4, DARK)).add('stone', ...cornice(p, [[3.3, .4, .4], [H - 1, .3, .4], [H - .4, .6, .7]], TRIM)).add('slate', prism(outset(p, -.6), H + .2, H + 1.6, 0x55534f, outset(p, -3)), prism(rect(30, 20), H + 1, H + 6.4, 0x55534f, rect(17, 8)));
  for (const [a, b] of edges(p)) { const L = len(a, b); if (L < 5) continue; const o = on(a, b), mid = L > 15 && L < 18.5 && Math.abs(between(a, b, .5)[0]) < 3; k.add('stone', ...o.at(...[-1, 1].map(s => slab(1.4, H - 4.6, .3, s * (L / 2 - .7), 3.6, TRIM))));
    if (mid) k.add('glass', ...o.at(plate(opening(0, 5.4, 8.6, 9.6, true, new THREE.Shape()) as THREE.Shape, .1, -.1, 0x3b4246, 14))).add('stone', ...o.at(((s) => { s.holes.push(opening(0, 5.4, 8.6, 9.6)); return plate(s, .4, -.42, TRIM, 14); })(opening(0, 5.4, 9.8, 10.2, true, new THREE.Shape()) as THREE.Shape), ...[-2.1, 0, 2.1].map(x => slab(.4, 8.6, .35, x, 5.4, GREY)), slab(8.6, .5, .3, 0, 10.4, GREY)));
    else k.add('glass', ...o.at(...spread(Math.max(1, Math.round(L / 4.2)), L).flatMap(x => [plate(opening(x, 4.6, 1.5, 4, true, new THREE.Shape()) as THREE.Shape, .08, -.08, 0x3b4246, 5), slab(1.5, 2.2, .08, x, 10.4, 0x3b4246), slab(1.1, 1.2, .1, x, 1.2, 0x2b3034)]))).add('stone', ...o.at(...spread(Math.max(1, Math.round(L / 4.2)), L).flatMap(x => [slab(2, .22, .25, x, 4.4, TRIM), slab(2, .22, .25, x, 10.2, TRIM), slab(2, .3, .25, x, 12.8, TRIM)]))); }
  return k.done();
}

// ---- Kupiec Poznański: cream walls on a base of grey stone, pairs of white pipes, green glass, and on top a bow of slanting glass under a wide thin roof.
function kupiec() {
  const k = new Kit(), CREAM = 0xe4dcc6, GREY = 0x85827b, SASH = 0x57837c, WHITE = 0xe9e9e4, bulbs: G[] = [], H = 17.4;
  const OUT: P2[] = [[29.4, -37.2], [29.4, -35.6], [34.5, -35.6], [34.5, -37.2], [39.7, -37.3], [41, 26.2], [24.4, 26.5], [21.7, 25.1], [13.7, 25.8], [13, 1.8], [6.3, 1.4], [-5.3, 4], [-5.5, 26.5], [-16.7, 27.4], [-42.9, 27.7], [-46.2, 26.9], [-49.8, 24.3], [-52.9, 19.4], [-57.3, 6.3], [-55.3, 5.5], [-57.5, -.6], [-59.5, .1], [-60.3, -2.6], [-45.9, -7.1], [-50.1, -19.1], [-3.3, -35.2], [.2, -35.3], [5.5, -31.7], [11.3, -34.2], [13.7, -34.3], [20.2, -32.2]], p = cw(OUT);
  k.add('stone', prism(p, 5.2, H, CREAM), prism(p, 0, 5.2, GREY), ...cornice(p, [[5, .1, .3], [H - .5, .2, .6]], 0xcfc8b4)).add('concrete', prism(outset(p, -.3), H, H + .1, 0x77756e));
  for (const [a, b] of edges(p)) { const L = len(a, b), m = between(a, b, .5); if (L < 4 || m[0] > -5 && m[0] < 14 && m[1] > -5 && m[1] < 25) continue; const o = on(a, b), n = Math.max(1, Math.round(L / 5.6)), xs = spread(n, L);
    panes(k, a, b, xs.flatMap((x): [number, number, number, number][] => [[x, .5, 3.6, 3.8], [x, 6.6, 2.4, 2.6], [x - .9, 11, 1.2, 1.2], [x + .9, 11, 1.2, 1.2], [x, 14, 2.6, 1.6]]), { glass: SASH, frame: 0x3f5652, every: 1.3, floor: 1.5 });
    k.add('paint', ...o.at(...Array.from({ length: n + 1 }, (_, i) => i % 2 ? [] : [-.35, .35].map(d => post(.2, .2, H - 3.4, THREE.MathUtils.clamp(-L / 2 + i * L / n, -L / 2 + .8, L / 2 - .8) + d, 3, -.35, WHITE, 8))).flat())); }
  // The bow at the square and along both streets: glass leans back, a ring of brackets, the roof reaches far out.
  { const bow: P2[] = [[-50.1, -19.1], [-46.4, -8], [-59, -2], [-55.8, 6], [-51.8, 19.4], [-49, 23.6], [-45.8, 26.2], [-42.9, 27], [-16.7, 26.8], [-5.8, 26], [-5.6, 3.6], [6.3, .8], [13.4, 1.4], [14, 25], [40.4, 25.6], [39.2, -36.6], [20.2, -31.6], [13.7, -33.6], [5.5, -31], [0, -34.6], [-3.3, -34.4]], q = cw(bow), t = outset(q, -2.4); k.add('glass', prism(q, H + .1, H + 4.8, 0x7aa9a6, t)).add('paint', prism(outset(t, 1.5), H + 4.8, H + 5.15, 0xd9dbd7), ...edges(q).flatMap(([a, b], i) => { const [c, d] = [t[i], t[(i + 1) % t.length]], n = Math.max(1, Math.round(len(a, b) / 1.9)); return [...Array.from({ length: n }, (_, j) => { const u = between(a, b, j / n), v = between(c, d, j / n); return beam([u[0], H + .1, u[1]], [v[0], H + 4.8, v[1]], .07, 0xdfe3e1, 4); }), beam([a[0], H + 2.4, a[1]].map((w, z) => z === 1 ? w : (w + (z ? c[1] : c[0])) / 2) as [number, number, number], [(b[0] + d[0]) / 2, H + 2.4, (b[1] + d[1]) / 2], .07, 0xdfe3e1, 4)]; })).add('concrete', prism(outset(t, 1.2), H + 5.1, H + 5.2, 0x8d8c86), block(20, 2.6, 10, -20, H + 5.1, 4, 0xa9aba7), block(12, 2.2, 14, 27, H + 5.1, -10, 0xa9aba7)); }
  // The great door at the square.
  { const o = on([-57.3, 6.3], [-60.3, -2.6]); panes(k, [-57, 7.4], [-61, -3.4], [[0, .1, 7, 7.4]], { glass: SASH, frame: 0x3f5652, every: 1.4, floor: 1.6, out: .5 }); k.add('paint', ...o.at(block(8.4, .3, 2.6, 0, 7.6, -1, WHITE))); bulbs.push(...o.at(slab(6.4, .14, 1.4, 0, 7.4, 0xfff0d0))); }
  return k.done(lights(bulbs, 0xffeccb));
}

// ---- Concordia Design: a printing house of yellow brick with round-topped stepped gables, wide dark windows, roofs of grey metal.
function concordia() {
  const k = new Kit(), BRICK = 0xb39a66, EDGE = 0x98814f, METAL = 0x7f868a, H = 11.8;
  const OUT: P2[] = [[9.9, -29.3], [9.9, -30.9], [4.1, -31], [3.8, -29.3], [-2.1, -29.3], [-2.2, -21.1], [-.2, -20.8], [-.6, .3], [-16.2, .5], [-16.7, 26], [-7.8, 26.3], [-7.6, 27.9], [6, 28.1], [6.2, 26.5], [15.1, 26.4], [15.5, .9], [13.5, .6], [13.9, -20.5], [15.9, -20.8], [16.1, -28.9]], p = cw(OUT);
  for (const [a, b] of edges(p)) { const L = len(a, b), o = on(a, b), n = Math.max(1, Math.round(L / 4.4)); if (L < 4.5) { k.add('brick', ...o.at(block(L, H, .45, 0, 0, .22, BRICK))); continue; } skin(k, o, 'brick', 0, H, spread(n, L).flatMap(x => [[.6, 3], [4.6, 2.8], [8.3, 2.5]].map(([y, h]) => ({ x, y, w: Math.min(3, L / n - 1.2), h, trim: 0, bars: 3 }))), BRICK, { deep: .5, glass: 0x33444c }); k.add('brick', ...o.at(...[4, 7.7, H - .5].map(y => slab(L, .3, .14, 0, y, EDGE)), ...Array.from({ length: n + 1 }, (_, i) => slab(.6, H, .16, -L / 2 + .3 + i * (L - .6) / n, 0, EDGE)))); }
  k.add('concrete', prism(outset(p, -.3), H - .4, H - .2, 0x77756e));
  // Gables to the east and the west with their saddle roofs.
  const top = (w: number): THREE.Shape => { const s = new THREE.Shape(), t = w / 2; s.moveTo(-t, 0); s.lineTo(t, 0); s.lineTo(t, 1.2); s.lineTo(t * .8, 1.2); s.lineTo(t * .8, 2.8); s.lineTo(t * .52, 2.8); s.lineTo(t * .52, 4.2); s.quadraticCurveTo(t * .4, 6.4, 0, 6.5); s.quadraticCurveTo(-t * .4, 6.4, -t * .52, 4.2); s.lineTo(-t * .52, 2.8); s.lineTo(-t * .8, 2.8); s.lineTo(-t * .8, 1.2); s.lineTo(-t, 1.2); s.lineTo(-t, 0); return s; };
  for (const [z, w, x0, x1] of [[-24.8, 8, -1.8, 15.6], [7.2, 12.4, -16, 15.2], [19.8, 12.4, -16.2, 15]]) {
    for (const o of [on([x1, z - 6], [x1, z + 6]), on([x0, z + 6], [x0, z - 6])]) k.add('brick', ...o.at(plate(top(w), .5, 0, BRICK, 6).translate(0, H - .2, 0), slab(w * .5, .25, .15, 0, H + 3.8, EDGE), slab(w * .8, .25, .15, 0, H + 1, EDGE))).add('glass', ...o.at(...[-1.3, 0, 1.3].map(d => slab(.9, 1.7, .06, d, H + 1.5, 0x33444c)), ...[-.6, .6].map(d => slab(.7, .9, .06, d, H + 4.3, 0x33444c))));
    k.add('paint', prism([[x0 + .5, z - w * .46], [x1 - .5, z - w * .46], [x1 - .5, z + w * .46], [x0 + .5, z + w * .46]], H - .2, H + 5, METAL, [[x0 + .5, z - .1], [x1 - .5, z - .1], [x1 - .5, z + .1], [x0 + .5, z + .1]])); }
  k.add('paint', prism([[-.2, -20.6], [13.6, -20.6], [13.4, .6], [-.4, .6]], H - .2, H + 3.6, METAL, [[4, -20.6], [9.6, -20.6], [9.4, .6], [3.8, .6]])).add('glass', ...[-16, -10, -4].map(z => block(5, .3, 3.4, 6.8, H + 3.6, z, 0x6d8590)));
  k.add('paint', ...on([15.5, .9], [15.1, 26.4]).at(block(5, .25, 1.8, 6, 3.9, -.8, 0x2c2f31)));
  return k.done();
}

export default [
  { name: 'Politechnika Poznańska', lat: 52.404176, lon: 16.949673, look: 0, build: politechnika, move: night(0xffe9c9, .3, 12) },
  { name: 'Collegium Novum', lat: 52.403652, lon: 16.921302, look: -31, build: novum },
  { name: 'Collegium Altum', lat: 52.404753, lon: 16.921548, look: 11, high: true, build: altum, move: night(0xffd9b0, .25, 14) },
  { name: 'Uniwersytet Ekonomiczny', lat: 52.406198, lon: 16.918384, look: -30, build: ekonomiczny },
  { name: 'Collegium Iuridicum', lat: 52.4079, lon: 16.914838, look: 10, build: iuridicum },
  { name: 'Collegium Maius', lat: 52.409831, lon: 16.919156, look: 20, high: true, build: maius, move: night(0xffdca0, .3, 18) },
  { name: 'Biblioteka Uniwersytecka', lat: 52.406946, lon: 16.925669, look: 5, build: biblioteka },
  { name: 'Wielkopolski Urząd Wojewódzki', lat: 52.410479, lon: 16.919563, look: 23, build: urzad },
  { name: 'Teatr Nowy', lat: 52.411262, lon: 16.912574, look: 20, build: nowy, move: night(0xffdca0, .3, 12) },
  { name: 'Bazylika św. Józefa', lat: 52.413588, lon: 16.930384, look: -8, build: jozef, move: night(0xffdca0, .4, 14) },
  { name: 'Nowa Synagoga', lat: 52.410961, lon: 16.935033, look: 0, build: synagoga },
  { name: 'Kupiec Poznański', lat: 52.4052, lon: 16.932196, look: 38, build: kupiec, move: night(0xffeccb, .2, 10) },
  { name: 'Concordia Design', lat: 52.407259, lon: 16.910958, look: 13, build: concordia },
] satisfies Landmark[];
