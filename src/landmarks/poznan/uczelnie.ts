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

export default [
  { name: 'Politechnika Poznańska', lat: 52.404176, lon: 16.949673, look: 0, build: politechnika, move: night(0xffe9c9, .3, 12) },
] satisfies Landmark[];
