import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, column, cornice, dye, Kit, lathe, ngon, opening, outset, plate, post, prism, rect, type P2 } from './kit';
import { between, cw, edges, grid, len, slab, solid, spread, word, type Skin } from './bits';
import { on, plainFront, type G } from './stare';
import { settle } from './warta';

// Shopping centres, two colleges, the hospital in Długa and the old western station. Outlines after OpenStreetMap, x east and z south unless a turn is given.
// Fronts after street photos on Mapillary (CC BY-SA 4.0); what no photo showed is marked ESTIMATED at each house.
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };
/** Windows of the game along an outline, or along the walls of a court when `court` is set. */
function walls(f: Facade, ring: P2[], y0: number, y1: number, skin: Skin, court = false) { for (const [a, b] of edges(cw(ring))) if (court) plainFront(f, b, a, y0, y1, skin); else plainFront(f, a, b, y0, y1, skin); }
/** Triangles from four corners each, with one colour a face. */
function quads(list: [P3, P3, P3, P3, number][]): G {
  const pos: number[] = [], col: number[] = [], c = new THREE.Color();
  for (const [a, b, d, e, h] of list) { c.set(h); for (const v of [a, b, d, a, d, e]) { pos.push(...v); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
type P3 = [number, number, number];
/** A steep roof all round: slopes from the walls inwards by `run`, a flat top, slopes down to the courts. */
function mansard(k: Kit, ring: P2[], holes: P2[][], y0: number, y1: number, run: number, c: number) {
  const slope = (p: P2[], d: number): [P3, P3, P3, P3, number][] => { const q = outset(p, d), n = p.length; return p.map((a, i) => { const j = (i + 1) % n; return [[a[0], y0, a[1]], [p[j][0], y0, p[j][1]], [q[j][0], y1, q[j][1]], [q[i][0], y1, q[i][1]], c]; }); };
  k.add('tiles', quads([...slope(ring, -run), ...holes.flatMap(h => slope(h, run))])).add('concrete', solid(outset(ring, -run), holes.map(h => outset(h, run)), y1 - .1, y1, 0x5d5a55));
}
/** Dormers on a slope over the front from a to b. */
const dormers = (k: Kit, a: P2, b: P2, y: number, n: number, c: number, back = .9) => { const o = on(a, b); for (const x of spread(n, o.L)) k.add('stone', ...o.at(block(1.7, 1.9, 1.8, x, y, back + .9, c))).add('copper', ...o.at(block(2.1, .18, 2.2, x, y + 1.9, back + .9, 0x5c5f5c))).add('glass', ...o.at(slab(1.1, 1.3, .06, x, y + .35, 0x3a464d).translate(0, 0, back))); };

// ---- Galeria Malta. The shopping centre was pulled down in 2024; the map notes for September 2025: the building is gone, earthworks go on. So this is a fenced building site.
// ESTIMATED: where the heaps, machines and cabins stand.
const PLOT: P2[] = [[-231.2, 90.6], [-227.6, 110.2], [-135.6, 124.9], [-86.7, 120.6], [144.9, 39.7], [171.2, 31.3], [174.3, 27], [180.5, -13.6], [175.9, -21.4], [141.9, -43], [83.2, -79.4], [44.8, -96.9], [-7, -111], [-52.8, -116.7], [-52.1, -61.5], [-164.2, -59.5], [-159.5, 58.7]];
const HEAPS: [number, number, number, number, number][] = [[-95, 60, 17, 5.2, 0xa3947a], [-68, 72, 13, 3.8, 0xa3947a], [20, 48, 19, 6, 0x988970], [96, -42, 15, 4.6, 0xa89a80], [-30, -86, 12, 3.4, 0x8f8a82], [-10, -80, 9, 2.6, 0x9a958c], [128, 14, 12, 3.4, 0xa3947a]];
const inRing = ([x, z]: P2, p: P2[]) => edges(p).reduce((s, [a, b]) => (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !s : s, false);
/** A wall w wide and h high with an arched door a wide and b high cut from below; round: the wall follows the arch. */
function arch(w: number, h: number, a: number, b: number, round = false) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-a / 2, 0); s.lineTo(-a / 2, b - a / 2); s.absarc(0, b - a / 2, a / 2, Math.PI, 0, true); s.lineTo(a / 2, 0); s.lineTo(w / 2, 0);
  if (round) { s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); } else { s.lineTo(w / 2, h); s.lineTo(-w / 2, h); } s.lineTo(-w / 2, 0); return s;
}
const wob = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
function malta() {
  const k = new Kit(), bulbs: G[] = [], q: [P3, P3, P3, P3, number][] = [], S = 9, inner = outset(cw(PLOT), -1.5);
  // Bare sand in squares that follow the ground, tracks of the lorries a little darker.
  for (let x = -234; x < 182; x += S) for (let z = -120; z < 126; z += S) { if (![[0, 0], [S, 0], [S, S], [0, S]].every(([u, v]) => inRing([x + u, z + v], inner))) continue; const r = .5 + .3 * Math.sin(x * .031 + z * .02) + .2 * Math.sin(x * .013 - z * .05), track = Math.abs(z + x * .3 - 18) < 6; q.push([[x, .14, z], [x, .14, z + S], [x + S, .14, z + S], [x + S, .14, z], new THREE.Color(track ? 0x91826a : 0x9d8d72).lerp(new THREE.Color(0xb3a589), track ? r * .3 : r).getHex()]); }
  k.add('concrete', quads(q));
  for (const [i, [x, z, r, h, c]] of HEAPS.entries()) { const a = ngon(r, 11, i, x, z).map(([u, v], j): P2 => [x + (u - x) * (.8 + .35 * wob(j + i * 9)), z + (v - z) * (.8 + .35 * wob(j * 5 + i))]), m = a.map(([u, v]): P2 => [x + (u - x) * .55 + 1, z + (v - z) * .55]); k.add('concrete', prism(a, -.4, h * .62, c, m), prism(m, h * .62, h, c, m.map(([u, v]): P2 => [x + (u - x) * .3, z + (v - z) * .3]))); }
  // The fence: sheets in pale grey, a gate to the street in the south.
  for (const [a, b] of edges(cw(PLOT))) { const L = len(a, b), n = Math.max(1, Math.round(L / 3.5)); for (let i = 0; i < n; i++) { const u = between(a, b, i / n), v = between(a, b, (i + 1) / n), m = between(u, v, .5); if (Math.hypot(m[0] - 60, m[1] - 69) < 7) continue; const o = on(u, v); k.add('paint', ...o.at(block(o.L + .02, 2, .06, 0, .1, 0, i % 7 ? 0xb9bfc0 : 0xa9b0b2), block(.09, 2.3, .12, o.L / 2, 0, .06, 0x6d7375))); } }
  k.add('steel', ...[[54, 71.5], [66.5, 67]].map(([x, z]) => post(.12, .12, 3, x, 0, z, 0x7d8386, 6)));
  // Cabins of the site office, two high.
  for (const [i, [x, z]] of ([[36, 62], [42.4, 59.8], [48.8, 57.6]] as P2[]).entries()) for (let f = 0; f < 2; f++) { const at = (g: G) => g.rotateY(.33).translate(x, .15 + f * 2.7, z); k.add('paint', at(block(6.1, 2.6, 2.5, 0, 0, 0, (i + f) % 2 ? 0xe2e4e1 : 0x4a78a0)), at(block(6.2, .14, 2.6, 0, 2.55, 0, 0x8c9294))).add('glass', at(block(1.6, 1, .1, -1.2, 1, 1.26, 0x48575f))); }
  // Three tracked diggers and two tippers.
  for (const [x, z, t] of [[-80, 48, .6], [36, 32, 2.2], [84, -28, 4]]) { const at = (...g: G[]) => g.map(p => p.rotateY(t).translate(x, .1, z)), Y = 0xe2a51f; k.add('paint', ...at(...[-1.2, 1.2].map(s => block(4.2, .9, .6, 0, 0, s, 0x2f3030)), block(3.6, 1.3, 2.6, -.4, 1, 0, Y), block(1.5, 1.7, 1.1, .7, 2.2, -.8, Y), beam([1.2, 1.8, .3], [5, 5, .3], .28, Y, 4), beam([5, 5, .3], [7.4, 1.8, .3], .22, Y, 4), block(1.1, 1, 1.2, 7.3, .8, .3, 0x4d4b47))).add('glass', ...at(block(1.2, .9, 1.14, .75, 2.8, -.8, 0x3a474d))); }
  for (const [x, z, t] of [[-20, 30, .3], [110, -12, 1.2]]) { const at = (...g: G[]) => g.map(p => p.rotateY(t).translate(x, .1, z)); k.add('paint', ...at(block(2.1, 2.2, 2.4, 3.2, .7, 0, 0xd8d9d5), block(5.4, 1.5, 2.5, -.8, 1.2, 0, 0xb5522e), block(8, .4, 1.2, 0, .7, 0, 0x33322f), ...[-2.6, -1.3, 3].flatMap(u => [-1.1, 1.1].map(s => block(1, 1, .35, u, 0, s, 0x222222))))); }
  bulbs.push(block(.8, .3, .4, 42, 7.6, 60, 0xfff2d0)); k.add('steel', post(.08, .08, 7.6, 42, 0, 61.6, 0x7d8386, 6));
  return k.done(lights(bulbs, 0xffeccb));
}

// ---- King Cross Marcelin: one very wide hall with white walls. Seen: the white wall and large red signs behind the trees of Bukowska, the way into the garage in the south. ESTIMATED: height, doors, roof.
const KC: P2[] = [[-79.7, 56.1], [-95.8, 25.6], [-111.3, -3.8], [-142, -61.9], [-143.5, -94.2], [-127.4, -94.7], [-127.9, -110.5], [-95.1, -111.4], [-94.9, -103.8], [182.2, -112.7], [189.5, -104.9], [196.7, -97], [187.8, -66], [179.9, -39.6], [167.8, -7.2], [176.5, -4], [173.5, 4.1], [164.8, .9], [141.1, 55], [136, 66.9], [124.2, 63.1], [92.4, 53.2], [92.3, 51.1], [85.2, 51.3], [84.9, 43.6], [56.7, 44.5], [56.4, 36.5], [-2.5, 38.4], [-2, 53.4], [-44.9, 54.7]];
function king() {
  const k = new Kit(), H = 10.8, WHITE = 0xe3e1da, SEAM = 0xbdbbb4, RED = 0xb3262a, DARK = 0x4d5153, bulbs: G[] = [], p = cw(KC);
  k.add('stone', prism(p, 0, H, WHITE)).add('paint', ...cornice(p, [[H - .5, .12, .75]], 0x9fa3a3)).add('concrete', ...cornice(p, [[0, .06, .9]], 0x7f7f7b), prism(outset(p, -.6), H, H + .1, 0x8b8a84));
  for (const [a, b] of edges(p)) { const o = on(a, b), n = Math.round(o.L / 6); if (o.L < 7) continue; k.add('stone', ...o.at(...Array.from({ length: n - 1 }, (_, i) => slab(.08, H - 1.5, .03, -o.L / 2 + (i + 1) * o.L / n, .9, SEAM)), slab(o.L, .08, .03, 0, 5.6, SEAM))); }
  // Bukowska: three groups of shop windows, blank red boards, the main door in the middle.
  { const o = on([-94.9, -103.8], [182.2, -112.7]); for (const x of [-96, -58, 62, 100]) k.add('glass', ...o.at(slab(17, 4, .1, x, .5, 0x52636a))).add('paint', ...o.at(...Array.from({ length: 7 }, (_, i) => slab(.14, 4, .18, x - 8.5 + i * 17 / 6, .5, DARK)), slab(17.6, .5, 1.4, x, 4.6, DARK), slab(13, 1.9, .3, x, 6.8, RED)));
    k.add('glass', ...o.at(block(24, 12.6, 4, 0, 0, -.4, 0x6c8a95))).add('steel', ...o.at(...Array.from({ length: 11 }, (_, i) => slab(.12, 12.6, .15, -12 + i * 2.4, 0, DARK).translate(0, 0, -2.4)), ...[2.8, 5.3, 7.8, 10.3].map(y => slab(24, .12, .15, 0, y, DARK).translate(0, 0, -2.4)))).add('paint', ...o.at(block(25, .8, 5, 0, 12.4, -.4, 0x9fa3a3), block(20, .35, 6, 0, 3.6, -4.6, RED), ...[-9, 9].map(x => post(.18, .18, 3.6, x, 0, -7, DARK, 8)), ...word('KING CROSS', 0, 9.2, 1.9, 0xf2f0ea, { out: 2.7 }), ...word('MARCELIN', 0, 6.9, 1.4, 0xf2f0ea, { out: 2.7 }))); bulbs.push(...o.at(...word('KING CROSS', 0, 9.2, 1.9, 0xffffff, { out: 2.8, thick: .09 }), block(18, .25, .2, 0, 3.3, -6, 0xf3d899))); }
  // Kolorowa in the east and the slanting wall in the west: doors for goods. South: the mouth of the garage under a lamp.
  for (const [a, b] of [[[179.9, -39.6], [167.8, -7.2]], [[-111.3, -3.8], [-142, -61.9]]] as [P2, P2][]) { const o = on(a, b); for (const x of spread(Math.floor(o.L / 8), o.L)) k.add('paint', ...o.at(slab(4.2, 4.3, .12, x, .1, 0x8d9192), slab(4.9, .35, .7, x, 4.5, DARK))); }
  { const o = on([56.4, 36.5], [-2.5, 38.4]); k.add('paint', ...o.at(slab(9, 4.2, .1, -8, 0, 0x26282a), slab(9, 4.2, .1, 8, 0, 0x26282a), slab(28, .7, .8, 0, 4.3, RED))); bulbs.push(...o.at(slab(7, .3, .25, -8, 3.7, 0xf3d899), slab(7, .3, .25, 8, 3.7, 0xf3d899))); }
  { const o = on([136, 66.9], [92.4, 53.2]); k.add('glass', ...o.at(slab(26, 4.2, .1, 0, .5, 0x52636a))).add('paint', ...o.at(...Array.from({ length: 9 }, (_, i) => slab(.14, 4.2, .18, -13 + i * 3.25, .5, DARK)), slab(27, .5, 1.6, 0, 4.8, DARK), slab(14, 1.9, .3, 0, 7, RED))); }
  // On the roof: glass over the long inner street, machines.
  { const o = on([-92, -22], [148, -34]); k.add('glass', ...o.at(prism(rect(o.L, 7), H, H + 1.9, 0x86a0a8, rect(o.L, .4)))).add('steel', ...o.at(...Array.from({ length: 31 }, (_, i) => [-1, 1].map(s => beam([-o.L / 2 + i * o.L / 30, H + .05, s * 3.5], [-o.L / 2 + i * o.L / 30, H + 1.95, 0], .08, 0xc3c8c8, 4))).flat())); }
  for (let i = 0; i < 34; i++) { const x = -110 + (i * 53) % 270, z = -98 + (i * 37) % 136; if (Math.abs(z + 28) < 9 || !inRing([x, z], outset(p, -10))) continue; k.add('paint', block(5 + i % 3 * 2, 1.7 + i % 2 * .8, 3.2, x, H, z, i % 4 ? 0xb1b3b0 : 0x94979a)); }
  return k.done(lights(bulbs, 0xffeccb));
}

// ---- Galeria MM on the corner of Święty Marcin and Marcinkowskiego: shingles of sand-coloured plates in long waves with dark lenses of glass between them, shop windows below, a floor of blue glass set back on top.
const MM: P2[] = [[34.1, -35.7], [-10.7, -52.6], [-12, -46.7], [-14.1, -47.2], [-16.7, -39.7], [-16.3, -39.5], [-18.3, -33.5], [-15.3, -32.5], [-17.7, -22.8], [-21, -8.1], [-22.7, -2.2], [-32.9, 33.3], [-32.3, 33.9], [-30.2, 34.3], [-28.4, 34.5], [-26.5, 34.8], [-16.4, 36.3], [-6.4, 32.9], [-5.1, 31.2], [-.7, 32.5], [2.7, 33.4], [-1, 37.5], [-1.9, 38.5], [12.5, 40.6], [21.9, 35.2], [26.1, 32.7], [39.9, -7.9], [31.5, -10.9], [27.5, -12.2], [23.4, -13.6], [30, -23.7], [31.3, -27.5], [32.4, -30.9], [33.6, -34.2]];
function mm() {
  const k = new Kit(), p = cw(MM), Y0 = 4.6, H = 18.6, TOP = 23, ROWS = 9, SAND = [0xa99e88, 0x9c917c, 0xb2a791, 0xa0957f], bulbs: G[] = [], list: [P3, P3, P3, P3, number][] = [], dark: [P3, P3, P3, P3, number][] = [];
  k.add('stone', prism(p, Y0 - .3, H, 0x8d8474)).add('glass', prism(outset(p, -.8), 0, Y0 - .3, 0x46545a)).add('concrete', prism(outset(p, -.4), H, H + .12, 0x7f7d76), prism(outset(p, -.3), 0, .25, 0x5a5853));
  // Party walls towards the neighbours stay plain. The run of metres goes on round the corners, so that the waves do too.
  let run = 0; const edge = (j: number, s: number) => Y0 + j * (H - Y0) / ROWS + (j === 0 || j === ROWS ? 0 : .42 * Math.sin(s * .14 + j * 1.9) + .3 * Math.sin(s * .31 - j * 2.7));
  for (const [a, b] of edges(p)) {
    const L = len(a, b), m = between(a, b, .5), s0 = run; run += L; const plain = m[0] < -10 && m[1] < 32.5; if (plain) continue;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out = [u[1], -u[0]], P = (s: number, y: number, d: number): P3 => [a[0] + u[0] * s + out[0] * d, y, a[1] + u[1] * s + out[1] * d], n = Math.max(1, Math.round(L / 2.4));
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < n; i++) { const s = i * L / n, t = (i + 1) * L / n, y0 = edge(j, s0 + s), y1 = edge(j, s0 + t), z0 = edge(j + 1, s0 + s), z1 = edge(j + 1, s0 + t), gap = (v: number) => j > 0 && j < ROWS ? Math.max(0, Math.sin((s0 + v) * .21 + j * 2.3) - .55) * 1.5 : 0, g0 = gap(s), g1 = gap(t), c = SAND[Math.floor(wob(j * 31 + i * 7 + Math.floor(s0)) * 4)];
      // Each plate leans out at its foot; where the row above lifts, a lens of dark glass opens.
      list.push([P(s, y0 + g0, .42), P(t, y1 + g1, .42), P(t, z1, .1), P(s, z0, .1), c], [P(s, y0 + g0, .42), P(t, y1 + g1, .42), P(t, y1 + g1, 0), P(s, y0 + g0, 0), 0x5d564a]);
      if (g0 + g1 > .05) dark.push([P(s, y0, .12), P(t, y1, .12), P(t, y1 + g1, .12), P(s, y0 + g0, .12), 0x2c3438]); }
    if (L > 6) { const o = on(a, b), w = Math.round(L / 3.2); k.add('paint', ...o.at(...Array.from({ length: w + 1 }, (_, i) => block(.16, Y0 - .3, .2, -L / 2 + i * L / w, 0, .75, 0x2e3132)))); bulbs.push(...o.at(...spread(w, L).map(x => block(1.2, .16, .16, x, Y0 - .75, .5, 0xf3d899)))); }
  }
  k.add('paint', quads(list)).add('glass', quads(dark));
  // The upper floor behind the edge, blue glass between thin bars.
  { const q = cw([[31, -33], [-8.5, -48], [-14, -30], [-20, -3], [-29.5, 31], [-16.5, 33], [12, 37], [23.5, 30], [36, -6], [20.5, -12.5]]); k.add('glass', prism(q, H, TOP - .4, 0x3f78b0)).add('paint', ...cornice(q, [[TOP - .5, .15, .5]], 0x39434b)).add('concrete', prism(outset(q, -.5), TOP, TOP + .1, 0x7f7d76)); for (const [a, b] of edges(q)) k.add('steel', ...grid(a, b, H, TOP - .5, 1.8, 2, 0x2d4a66, { wide: .08, band: .08, out: .1 })); }
  for (const [x, z, w, d] of [[-8, -26, 9, 5], [8, -20, 7, 6], [-14, 8, 8, 5], [6, 14, 10, 6]]) k.add('paint', block(w, 2, d, x, TOP, z, 0xa7aaa8));
  // The name on the front to Marcinkowskiego; its place is ESTIMATED.
  { const o = on([39.9, -7.9], [26.1, 32.7]); for (const [x, y] of [[-12, 13.4]]) { k.add('paint', ...o.at(block(6, 3.2, .3, x, y - .6, -.6, 0x2f3436), ...word('MM', x, y, 2, 0xf4f2ec, { out: .95 }))); bulbs.push(...o.at(...word('MM', x, y, 2, 0xffffff, { out: 1.02, thick: .09 }))); } }
  return k.done(lights(bulbs, 0xffeccb));
}

// ---- Collegium Heliodori Święcicki, Grunwaldzka 6: pale plaster, four storeys of windows in pairs, a tall roof with dormers, small gables over the cornice, a stouter block at both corners.
// ESTIMATED: the wings towards the yard.
const HE: P2[] = [[0, 0], [1.9, -4], [4.5, -3.6], [5.2, -7.7], [2.5, -8.2], [2.1, -12.5], [8.3, -48.7], [11.8, -52], [11.9, -56.9], [8.7, -60.4], [3.8, -60.5], [.3, -57.2], [-51.1, -51.6], [-54.1, -53.8], [-63.8, -52.4], [-66.1, -49.4], [-116.4, -38.4], [-120.3, -41.5], [-125, -41.1], [-128, -37.7], [-127.8, -32.6], [-124.2, -29.4], [-129.2, 15.9], [-132.6, 15.6], [-135.9, 46.9], [-121.9, 48.6], [-119, 21.9], [-103.5, 24.2], [-103, 20.4], [-71.6, 25.7], [-71.8, 27.4], [-65.5, 28.5], [-65.2, 26.8], [-17.1, 34.8], [-22.1, 65.4], [-8.9, 67.6], [-3.6, 36.4], [-6.3, 36]];
const COURTS: P2[][] = [[[-9.8, -45.9], [-4.8, -40.2], [-14.4, 19.3], [-30, 16.8], [-24.8, -12.8], [-37.9, -14.7], [-42.9, 15], [-58.4, 12.2], [-48.3, -41.4], [-32.9, -43.1], [-37.4, -17.1], [-24.4, -15], [-19.1, -44.7]], [[-81.9, -35.6], [-66.1, -38.8], [-73.3, 9.7], [-88.4, 7.3]], [[-109.1, -29.5], [-109.9, -25.3], [-114.7, -22.4], [-117.3, 2.4], [-101.6, 4.9], [-96.3, -32.8]]];
function heliodor() {
  const k = new Kit(), f = new Facade(), WALL = 0xd6ccb8, TRIM = 0xe6dfd0, H = 16.4, skin: Skin = { style: 'plaster', colour: WALL, bay: 2.9, floor: 4, above: true, seed: .31 }, p = cw(HE), holes = COURTS.map(cw);
  walls(f, HE, 1.2, H, skin); COURTS.forEach(c => walls(f, c, 1.2, H, skin, true));
  k.add('stone', prism(outset(p, .1), 0, 1.3, 0xa79f8f), ...edges(p).filter(([a, b]) => len(a, b) > 3).flatMap(([a, b]) => { const o = on(a, b); return o.at(slab(o.L, .3, .18, 0, 5.1, TRIM), slab(o.L + .4, .5, .45, 0, H - .5, TRIM), slab(o.L, .22, .2, 0, 12.9, TRIM)); }));
  mansard(k, p, holes, H, H + 4, 3.4, 0x8a4b38);
  // The front to Grunwaldzka in its two halves: piers between the pairs, gables, dormers.
  for (const [a, b, n] of [[[.3, -57.2], [-51.1, -51.6], 3], [[-66.1, -49.4], [-116.4, -38.4], 3], [[-124.2, -29.4], [-129.2, 15.9], 2], [[2.1, -12.5], [8.3, -48.7], 2]] as [P2, P2, number][]) { const s = cw(HE).findIndex(q => q[0] === a[0] && q[1] === a[1]), t = cw(HE)[(s + 1) % HE.length], [u, v]: [P2, P2] = t[0] === b[0] && t[1] === b[1] ? [a, b] : [b, a], o = on(u, v);
    for (const x of spread(n, o.L)) { const g = new THREE.Shape(); g.moveTo(-3.4, 0); g.lineTo(3.4, 0); g.lineTo(3.4, 2.1); g.quadraticCurveTo(2.2, 2.3, 1.9, 3.6); g.lineTo(0, 4.6); g.lineTo(-1.9, 3.6); g.quadraticCurveTo(-2.2, 2.3, -3.4, 2.1); g.lineTo(-3.4, 0); k.add('stone', ...o.at(plate(g, .5, -.1, WALL, 5).translate(x, H, 0), slab(7.2, .3, .3, x, H, TRIM), slab(4.4, .22, .25, x, H + 3.5, TRIM), ...[-3.3, 3.3].map(d => slab(.7, H - 5.4, .16, x + d, 5.4, TRIM)))).add('glass', ...o.at(slab(1.3, 1.7, .1, x, H + .9, 0x33404a).translate(0, 0, -.1))); }
    const all = spread(n * 4, o.L).filter(x => spread(n, o.L).every(y => Math.abs(x - y) > 4)); for (const x of all) k.add('stone', ...o.at(block(1.7, 1.9, 1.8, x, H + .7, 1.6, WALL))).add('copper', ...o.at(block(2.1, .18, 2.2, x, H + 2.6, 1.6, 0x5c5f5c))).add('glass', ...o.at(slab(1.1, 1.3, .06, x, H + 1, 0x3a464d).translate(0, 0, .68))); }
  // The corners: a storey more, a stone rim with small knobs, a low roof.
  for (const c of [[[8.3, -48.7], [11.8, -52], [11.9, -56.9], [8.7, -60.4], [3.8, -60.5], [.3, -57.2], [-.6, -50]], [[-116.4, -38.4], [-120.3, -41.5], [-125, -41.1], [-128, -37.7], [-127.8, -32.6], [-124.2, -29.4], [-117, -31]]] as P2[][]) { const q = cw(c); walls(f, c, H, H + 4.2, { ...skin, floor: 4.2 }); k.add('stone', ...cornice(q, [[H - .3, .3, .5], [H + 3.8, .35, .5]], TRIM), ...cornice(q, [[H + 4.3, .05, .9]], WALL), ...q.map(([x, z]) => post(.3, .16, 1.5, x, H + 5, z, TRIM, 6))).add('tiles', prism(outset(q, -.4), H + 5, H + 6.6, 0x8a4b38, q.map(([x, z]): P2 => { const m: P2 = [q.reduce((s, e) => s + e[0], 0) / q.length, q.reduce((s, e) => s + e[1], 0) / q.length]; return [m[0] + (x - m[0]) * .15, m[1] + (z - m[1]) * .15]; }))); }
  // The main door in the middle, where the two halves of the front meet.
  { const o = on([-63.8, -52.4], [-54.1, -53.8]); const d = opening(0, .3, 3, 5.2, true, new THREE.Shape()) as THREE.Shape; k.add('stone', ...o.at(slab(9.8, 6.8, .3, 0, 0, TRIM), ...[-3.4, 3.4].map(x => slab(1, 10, .4, x, 6.8, TRIM)), slab(9.8, 1.6, .5, 0, H, WALL))).add('wood', ...o.at(plate(d, .1, -.42, 0x4b3526, 8))).add('concrete', ...o.at(block(7, .3, 2.4, 0, 0, -1.2, 0xa29c90))); }
  return k.done(f.mesh());
}

// ---- Collegium Da Vinci by the Cytadela: a block with two courts and a round hall beside it. Only the southern end wall with its dark painting was in a photo.
// ESTIMATED: colours, windows, heights of all other fronts.
const CD: P2[] = [[0, 0], [7.8, -29.5], [3, -30.8], [11.6, -63.2], [-37.2, -75.4], [-47.3, -37.2], [-50.9, -23.9], [-56.8, -1.9], [-8.3, 11.8], [-6, 3.4]], CDH: P2[][] = [[[-27.9, -21.1], [-31.9, -22.1], [-35.4, -8.6], [-28.1, -6.7], [-25.3, -17.2], [-27.8, -18.6]], [[-20.8, -27.1], [-21.8, -29.8], [-23.8, -30.3], [-25.6, -29.3], [-27.1, -24.2], [-30.9, -25.2], [-23.3, -54.5], [-13.2, -51.8], [-19.8, -26.8]]];
function vinci() {
  const k = new Kit(), f = new Facade(), H = 14.8, WHITE = 0xdcdad2, GREY = 0x565b5e, p = cw(CD), holes = CDH.map(cw), skin: Skin = { style: 'bands', colour: WHITE, bay: 3, floor: 3.6, above: true, seed: .62 }, bulbs: G[] = [];
  walls(f, CD, .5, H - .5, skin); CDH.forEach(c => walls(f, c, .5, H - .5, skin, true)); k.add('concrete', prism(outset(p, .06), 0, .6, 0x77787a), solid(outset(p, -.3), holes, H - .3, H, 0x7b7a75)).add('stone', ...edges(p).flatMap(([a, b]) => on(a, b).at(slab(len(a, b) + .3, 1.1, .16, 0, H - .7, GREY))));
  // The end wall to Kutrzeby: a dark ground with pale upright shapes, nothing of the real painting.
  { const o = on(...edges(p).find(([a, b]) => Math.min(a[1], b[1]) < 0 && Math.max(a[1], b[1]) > 11)!); k.add('stone', ...o.at(slab(o.L - 1, 6.4, .14, 0, .2, 0x22262b), ...spread(17, o.L - 3).map((x, i) => slab(.55, 1.9 + wob(i) * 1.1, .17, x, .3, 0xd9d7cf)))); }
  // The round hall and its neck.
  { const C: P2 = [-73.3, -34.6], R = 16.5, h = 9.2, q = ngon(R, 36, 0, ...C); k.add('stone', prism(cw(q), 0, h, 0xc9c6bc), prism(cw([[-59, -41], [-47, -37.5], [-50.5, -24], [-57, -25.6]]), 0, 7.4, WHITE)).add('paint', ...cornice(cw(q), [[h - 1, .15, 1.1], [3.6, .12, .3]], GREY)).add('glass', ...edges(cw(q)).filter((_, i) => i % 3 !== 2).flatMap(([a, b]) => on(a, b).at(slab(len(a, b) - .3, 2.9, .06, 0, .5, 0x4d5d64)))).add('concrete', lathe([[R - .2, h], [R - .4, h + .3], [5, h + 2.2], [0, h + 2.4]], 0x85847e, 36).translate(C[0], 0, C[1])); for (let i = 0; i < 36; i += 2) k.add('stone', post(.28, .28, h - 1.2, C[0] + Math.sin(i / 18 * Math.PI) * (R + .15), 0, C[1] + Math.cos(i / 18 * Math.PI) * (R + .15), WHITE, 6)); }
  // The door between hall and block, under a flat roof on two posts.
  { const o = on([-56.8, -1.9], [-50.9, -23.9]); const s = edges(p).some(([a]) => a[0] === -56.8 && edges(p).some(([c, d]) => c === a && d[0] === -50.9)) ? o : on([-50.9, -23.9], [-56.8, -1.9]); k.add('glass', ...s.at(slab(8, 6.6, .12, 0, .3, 0x5a717a))).add('paint', ...s.at(block(10, .35, 4, 0, 3.6, -2, GREY), ...[-4.4, 4.4].map(x => post(.14, .14, 3.6, x, 0, -3.6, GREY, 8)), ...Array.from({ length: 5 }, (_, i) => slab(.1, 6.6, .18, -4 + i * 2, .3, 0x33383b)))); bulbs.push(...s.at(block(7, .15, .2, 0, 3.4, -1.4, 0xf3d899))); }
  for (const [x, z] of [[-5, -45], [-38, -55], [-42, -10], [-10, -8]]) k.add('paint', block(6, 1.8, 3.4, x, H, z, 0xa7aaa8));
  return k.done(f.mesh(), lights(bulbs, 0xffeccb));
}

// ---- Szpital Przemienienia Pańskiego in Długa: two dark wings meet in a drum of three storeys with tall pale pilasters, round windows and a black dome above; the eastern wing ends in a wall of brick under the roof.
// ESTIMATED: everything behind the forecourt.
const SZ: P2[] = [[50, -35], [44.5, -12], [33.7, -14], [33.9, -15.8], [17.5, -18.7], [19.5, -29.5], [7.2, -31.9], [4.3, -13.7], [.3, -15.6], [-2.8, -15.5], [-8.1, -12.2], [-16.8, -32.8], [-25.9, -28.8], [-27.6, -32.5], [-33.6, -29.9], [-24.6, -8.8], [-41.8, -1.1], [-46, -4.4], [-49.6, -4.1], [-52.4, -.9], [-52.3, 3.5], [-54.5, 4.5], [-51.7, 10.8], [-54.8, 12.2], [-49, 25.3], [-46, 24], [-38.9, 40.2], [-36.9, 42.5], [-33, 53.2], [-12.1, 43.9], [-18.2, 30.6], [-24, 33.1], [-31.8, 15.4], [-37.7, 17.9], [-38.8, 15.2], [-15.2, 4.8], [-13.8, 7.5], [-6.2, 4.2], [1.4, 5.3], [6.6, 2.6], [14.3, 3.9], [14.7, 1], [44.3, 6.2], [43.7, 8.8], [41.9, 8.4], [36.9, 30.7], [50.4, 34], [51.1, 30.9], [51.9, 31.1], [65.2, -29.5]];
function szpital() {
  const k = new Kit(), f = new Facade(), H = 14.6, DIM = 0x8d8a80, PALE = 0xcac6ba, p = cw(SZ), C: P2 = [-1, -5], R = 10.6, T = 15.2, bulbs: G[] = [];
  walls(f, SZ, 1, H, { style: 'plaster', colour: DIM, bay: 3.3, floor: 4.5, above: true, seed: .44 });
  k.add('stone', prism(outset(p, .1), 0, 1.1, 0x6f6c65), ...edges(p).filter(([a, b]) => len(a, b) > 2.5).flatMap(([a, b]) => { const o = on(a, b); return o.at(slab(o.L, .3, .2, 0, 5.4, PALE), slab(o.L + .4, .55, .5, 0, H - .5, PALE)); }));
  mansard(k, p, [], H, H + 3.6, 3, 0x6d4438);
  // The eastern wing by the forecourt has no roof to be seen: blind fields and a band of brick.
  { const q = cw([[17.6, -18.9], [19.6, -29.6], [7.1, -32], [4.9, -18.4], [9, -14], [16, -13]]); k.add('stone', prism(outset(q, .05), H - .2, H + .4, PALE), prism(q, H + 3.2, H + 3.7, PALE)).add('brick', prism(outset(q, -.05), H + .4, H + 3.2, 0x9c5b3d)).add('concrete', prism(outset(q, -.4), H + 3.7, H + 3.8, 0x66635e)); }
  for (const [a, b, n] of [[[-8.1, -12.2], [-16.8, -32.8], 4], [[44.5, -12], [50, -35], 4], [[4.9, 0], [4.9, 0], 0]] as [P2, P2, number][]) { if (!n) continue; const u = edges(p).find(([c, d]) => (c[0] === a[0] && d[0] === b[0]) || (c[0] === b[0] && d[0] === a[0]))!; dormers(k, u[0], u[1], H + .6, n, PALE); }
  // The drum.
  { const ring = (r: number, n = 40) => cw(ngon(r, n, 0, ...C)), at = (a: number, r: number, ...g: G[]) => g.map(q => q.translate(0, 0, -r).rotateY(-a).translate(C[0], 0, C[1])), hole = 0x39444b, lit = 0xe6e3da;
    k.add('stone', prism(ring(R), 0, T, DIM), ...cornice(ring(R), [[T - 1.3, .12, .5], [T - .5, .55, .6], [5.6, .2, .35]], PALE), prism(ring(R - 1), T, T + 3.6, 0xb7b3a7), ...cornice(ring(R - 1), [[T + 3.1, .4, .55]], PALE)).add('copper', lathe([[R - .9, T + 3.6], [R - 1.5, T + 5.2], [R - 3.2, T + 6.9], [R - 6, T + 8.1], [0, T + 8.6]], 0x34383a, 36).translate(C[0], 0, C[1]), post(.12, .05, 2.4, C[0], T + 8.5, C[1], 0x34383a, 6));
    for (let i = -3; i <= 2; i++) { const a = (i + .5) * .42; k.add('stone', ...at(a, R, slab(1.15, 7.9, .32, 0, 5.9, PALE), slab(1.4, .7, .42, 0, 13.2, 0x9a5b45), slab(1.4, .3, .4, 0, 5.8, PALE))); }
    for (let i = -2; i <= 2; i++) for (const [y, h] of [[6.5, 2.3], [10, 2.5]]) k.add('stone', ...at(i * .42, R, slab(1.7, h + .4, .12, 0, y - .2, lit))).add('glass', ...at(i * .42, R, slab(1.35, h, .16, 0, y, hole))).add('paint', ...at(i * .42, R, slab(.09, h, .2, 0, y, lit), slab(1.35, .09, .2, 0, y + h * .62, lit)));
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, disc = (r: number, c: number, d: number) => dye(new THREE.CylinderGeometry(r, r, d, 14).rotateX(Math.PI / 2).translate(0, T + 1.6, -d / 2), c); k.add('stone', ...at(a, R - 1, disc(.95, lit, .12))).add('glass', ...at(a, R - 1, disc(.72, hole, .16))).add('stone', ...at(a + Math.PI / 20, R - 1, slab(.45, 3, .14, 0, T, PALE))); }
    // Door between columns in the middle, a round-headed window on either side.
    k.add('stone', ...at(0, R, block(6.6, .7, 1.8, 0, 4.9, -.5, PALE), block(7, .3, 2.6, 0, 0, -1, 0x8a877f), slab(4.4, 4.7, .2, 0, .3, 0xb9b08a))).add('wood', ...at(0, R, slab(1.9, 2.7, .3, 0, .3, 0x4a3524))); bulbs.push(...at(0, R, slab(1.7, 1, .3, 0, 3.4, 0xf4c98a)));
    for (const x of [-2.7, -1.5, 1.5, 2.7]) k.add('stone', ...at(0, R, ...column(x, -.9, .3, 4.6, .3, PALE, false, 10)));
    for (const s of [-1, 1]) { const d = opening(0, 1.6, 1.5, 3, true, new THREE.Shape()) as THREE.Shape; k.add('glass', ...at(s * .43, R, plate(d, .05, -.12, hole, 8))); } }
  return k.done(f.mesh(), lights(bulbs, 0xffd9a0));
}

// ---- Dworzec Zachodni, the western station building: a hall of pink plaster with an arched door between two grey half-columns, a clock in the attic and a winged wheel above it; low wings with colonnades.
// Turned by 11.2 degrees, the square in front lies towards -x. ESTIMATED: the side by the tracks.
const DZ: P2[] = [[-5.1, -2.7], [-7.4, -2.6], [-9.1, -.7], [-9.1, 7.4], [-7.3, 9.4], [-5.2, 9.4], [-5.2, 29.4], [-7.4, 29.4], [-8.6, 32.1], [-8.6, 36.9], [-7.3, 39.8], [8.6, 39.7], [8.5, 11.8], [8.6, 10.4], [13.1, 10.5], [13.1, -3.5], [8.5, -3.5], [8.4, -32.8], [-7.5, -32.8], [-8.7, -30.1], [-8.7, -25.4], [-7.4, -22.6], [-5.1, -22.6]];
function zachodni() {
  const k = new Kit(), PINK = 0xc2b0ab, GREY = 0xc9c9c7, DOOR = 0x4a332b, H = 5.6, T = 11.6, bulbs: G[] = [], west = (z: number, x: number, ...g: G[]) => g.map(q => q.rotateY(Math.PI / 2).translate(x, 0, z));
  k.add('concrete', prism(cw(DZ), 0, .2, 0x8e8b85));
  // Low wings: a plain wall behind square piers, an end pavilion with one window.
  const low: P2[][] = [rect(13.6, 20.2, 1.7, 19.4), rect(13.5, 19.5, 1.65, -13)], ends: P2[][] = [rect(16, 10.4, .6, 34.6), rect(15.9, 10.2, .5, -27.7)];
  for (const r of low) k.add('stone', prism(outset(r, -.02), 0, H - .8, PINK), prism(outset(r, .5), H - 1, H, GREY)).add('copper', prism(outset(r, .7), H, H + 1.3, 0x5d6163, outset(r, -5)));
  for (const r of ends) k.add('stone', prism(r, 0, H + .4, PINK), prism(outset(r, .1), 0, .9, GREY), prism(outset(r, .45), H + .4, H + 1.2, GREY)).add('copper', prism(outset(r, .5), H + 1.2, H + 2.6, 0x5d6163, outset(r, -4.8)));
  for (const [z0, z1] of [[9.8, 29], [-22.4, -3.4]]) { for (let i = 0; i <= 9; i++) k.add('stone', block(.55, H - 1.3, .55, -7.1, .2, z0 + (z1 - z0) * i / 9, GREY)); k.add('stone', block(3, .8, z1 - z0 + 1, -6.1, H - 1.1, (z0 + z1) / 2, GREY), block(2.6, .2, z1 - z0, -6.2, 0, (z0 + z1) / 2, 0x8e8b85)).add('copper', block(3.4, .18, z1 - z0 + 1.2, -6.1, H - .3, (z0 + z1) / 2, 0x5d6163)); for (let i = 0; i < 5; i++) { const z = z0 + (i + .5) * (z1 - z0) / 5; k.add('glass', ...west(z, -5.14, slab(1.7, 2.6, .08, 0, .9, 0x3b474c))).add('paint', ...west(z, -5.14, slab(.1, 2.6, .12, 0, .9, DOOR), slab(1.9, .14, .14, 0, 2.7, DOOR))); } }
  for (const [x, z] of [[-7.4, 34.6], [-7.45, -27.7]]) k.add('stone', block(1.2, H + .2, 4.8, x - .55, 0, z, PINK), block(1.5, .5, 5.2, x - .55, H + .1, z, GREY)).add('glass', ...west(z, x - 1.16, slab(1.5, 2.8, .08, 0, 1.2, 0x3b474c))).add('stone', ...west(z, x - 1.15, slab(2, .3, .2, 0, .9, GREY), slab(.1, 2.8, .12, 0, 1.2, DOOR)));
  for (const [z0, z1] of [[11, 39], [-32, -4]]) for (let z = z0 + 2.5; z < z1; z += 4) k.add('glass', dye(slab(1.7, 2.4, .08, 0, 1.2, 0x3b474c), 0x3b474c).rotateY(-Math.PI / 2).translate(8.58, 0, z));
  // The hall. Its front is the plane x = -7.4, the porch with the arch stands out to -9.1.
  const hall = rect(20.4, 13.6, 2.8, 3.4);
  k.add('stone', prism(hall, 0, T, PINK), prism(outset(hall, .1), 0, 1, GREY), ...cornice(cw(hall), [[T - 1.8, .15, .4], [T - .4, .7, .7], [T + .2, .4, .3]], GREY)).add('copper', prism(outset(hall, .2), T + .4, T + 2, 0x5d6163, outset(hall, -6)));
  { const Z = 3.35, X = -9.1, W = 8.2;
    k.add('stone', ...west(Z, X, plate(arch(W, 9.4, 4.6, 7.7), 1.7, 0, PINK, 12)), ...west(Z, X, slab(W + .6, .5, .5, 0, 9.4, GREY), slab(W + .1, 1.5, .25, 0, 9.9, GREY), slab(W + 1.4, .55, 1, 0, 11.4, GREY), slab(W - .4, 3, .1, 0, 11.9, PINK), slab(W + .1, .45, .4, 0, 14.8, GREY)), block(2.4, 5.8, W, X + 1.2, 9.4, Z, PINK));
    k.add('stone', ...west(Z, X, plate(arch(5.5, 8.15, 4.6, 7.7, true), .18, -.18, GREY, 12)));
    for (const e of [-1, 1]) k.add('stone', ...column(X - .15, Z + e * 3.5, 0, 9.4, .5, GREY, true, 14), block(1.3, .5, 1.3, X - .15, 0, Z + e * 3.5, GREY));
    // Two brown doors, bars like a fan above them.
    k.add('wood', ...west(Z, X + 1.1, slab(2, 4.7, .1, -1.2, .1, DOOR), slab(2, 4.7, .1, 1.2, .1, DOOR), ...[-1.2, 1.2].flatMap(x => [.4, 1.9, 3.3].flatMap(y => [-.45, .45].map(d => slab(.7, 1.1, .05, x + d, y, 0x5b4137).translate(0, 0, -.1)))))).add('stone', ...west(Z, X + 1.1, slab(.4, 5, .3, 0, 0, GREY), slab(4.6, .35, .3, 0, 4.9, GREY)));
    { const w = opening(0, 5.2, 4.6, 2.4, true, new THREE.Shape()) as THREE.Shape; k.add('glass', ...west(Z, X + 1.2, plate(w, .05, 0, 0x3f5160, 12))).add('steel', ...west(Z, X + 1.1, ...Array.from({ length: 9 }, (_, i) => { const a = (i + 1) * Math.PI / 10; return beam([Math.cos(a) * .7, 5.3 + Math.sin(a) * .7, 0], [Math.cos(a) * 2.2, 5.3 + Math.sin(a) * 2.2, 0], .035, 0x23282b, 4); }), ...[.7, 1.5].flatMap(r => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 10, b = (i + 1) * Math.PI / 10; return beam([Math.cos(a) * r, 5.3 + Math.sin(a) * r, 0], [Math.cos(b) * r, 5.3 + Math.sin(b) * r, 0], .035, 0x23282b, 4); })))); }
    k.add('paint', ...west(Z, X - .25, ...word('DWORZEC ZACHODNI', 0, 10.35, .56, 0x3c3a37, { out: .07 })));
    { const disc = (r: number, c: number, d: number) => dye(new THREE.CylinderGeometry(r, r, d, 24).rotateX(Math.PI / 2).translate(0, 13.4, -d / 2), c); k.add('stone', ...west(Z, X - .1, disc(1.05, GREY, .16))).add('paint', ...west(Z, X - .1, disc(.8, 0x5f86a8, .2), slab(.09, .6, .24, 0, 13.4, 0xf2f0ea), slab(.42, .09, .24, .2, 13.36, 0xf2f0ea))); bulbs.push(...west(Z, X - .1, disc(.35, 0xdfe8f0, .22))); }
    // The winged wheel, only its outline.
    k.add('copper', dye(new THREE.TorusGeometry(.5, .11, 5, 14).translate(0, 16, 0), 0x2b2c2c).rotateY(Math.PI / 2).translate(X + .8, 0, Z), ...[-1, 1].flatMap(e => [0, 1, 2].map(i => beam([X + .8, 15.8 + i * .12, Z + e * .4], [X + .8, 16.3 + i * .55, Z + e * (2.2 - i * .3)], .13, 0x2b2c2c, 4))));
    for (const e of [-1, 1]) k.add('glass', ...west(Z + e * 5.6, -7.42, slab(1, 1, .07, 0, 6.4, 0x2f3a40))).add('paint', ...west(Z + e * 5.6, -7.42, slab(.08, 1, .1, 0, 6.4, DOOR), slab(1, .08, .1, 0, 6.9, DOOR)));
    bulbs.push(...west(Z, X + .9, slab(3.6, .12, .12, 0, 5.05, 0xf3d899))); }
  return k.done(lights(bulbs, 0xffeccb));
}

export default [
  { name: 'Galeria Malta · Budowa', lat: 52.401933, lon: 16.959741, look: 0, build: malta, move: night(0xffeccb, .1, 6), ...settle(0, 'drape') },
  { name: 'King Cross Marcelin', lat: 52.410459, lon: 16.861198, look: 0, build: king, move: night(0xffe6c0, .2, 9) },
  { name: 'Galeria MM', lat: 52.406441, lon: 16.927744, look: 0, build: mm, move: night(0xffe6c0, .3, 14) },
  { name: 'Collegium Heliodori Święcicki', lat: 52.40596, lon: 16.906066, look: 0, build: heliodor, move: night(0xffe0b4, .25, 10) },
  { name: 'Collegium Da Vinci', lat: 52.415513, lon: 16.932099, look: 0, build: vinci, move: night(0xffe6c0, .2, 9) },
  { name: 'Szpital Przemienienia Pańskiego', lat: 52.403104, lon: 16.935849, look: 0, build: szpital, move: night(0xffe0b4, .25, 10) },
  { name: 'Dworzec Zachodni', lat: 52.40184, lon: 16.910167, look: 11.2, build: zachodni, move: night(0xffe0b4, .3, 9) },
] satisfies Landmark[];
