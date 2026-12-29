import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, Kit, outset, plate, post, prism, rect, type P2 } from './kit';
import { on } from './stare';

// New and post-war places. Outlines and bearings follow OpenStreetMap corner by corner, heights are read from photos against the
// known 116 m of AND2. ESTIMATED: all roofs seen from below only, and every back that no photo showed.
type G = THREE.BufferGeometry;
type Skin = Parameters<Facade['ring']>[3];

/** Thin bars on a front from a to b: uprights every `every` metres, level ones every `floor` metres. Drawn clockwise as seen from above, they stand outside. */
function grid(a: P2, b: P2, y0: number, y1: number, every: number, floor: number, c: number, o: { wide?: number; band?: number; out?: number; dark?: number } = {}): G[] {
  const f = on(a, b), n = Math.max(1, Math.round(f.L / every)), m = Math.max(1, Math.round((y1 - y0) / floor)), g: G[] = [], wide = o.wide ?? .1, out = o.out ?? .16;
  if (every) for (let i = 0; i <= n; i++) g.push(block(wide, y1 - y0, out, -f.L / 2 + i * f.L / n, y0, -out / 2, c));
  if (floor) for (let j = 0; j <= m; j++) g.push(block(f.L, o.band ?? .12, out * .7, 0, y0 + j * (y1 - y0) / m - (o.band ?? .12) / 2, -out * .35, o.dark ?? c));
  return f.at(...g);
}
const edges = (p: P2[]) => p.map((a, i): [P2, P2] => [a, p[(i + 1) % p.length]]);
/** Outline that grid() and on() can use: clockwise from above, whatever way the map drew it. */
const cw = (p: P2[]): P2[] => p.reduce((s, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * z; }, 0) > 0 ? p : [...p].reverse();
/** A body of glass: panes on the walls, bars around them, a flat roof with its rim. */
function glazed(k: Kit, f: Facade, ring: P2[], y0: number, y1: number, skin: Skin, bars: { every: number; floor: number; c: number; wide?: number; band?: number; out?: number; dark?: number }, roof = 0x6b6d6c) {
  const p = cw(ring); f.ring(p, y0, y1, skin); k.add('paint', ...edges(p).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 1).flatMap(([a, b]) => grid(a, b, y0, y1, bars.every, bars.floor, bars.c, bars)));
  k.add('concrete', prism(outset(p, -.3), y1 - .4, y1 - .15, roof));
}
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

// ---- Andersia Tower: green glass, grey metal bands up the north-western side, the roof falls away from there. Hotel below.
function andersia() {
  const k = new Kit(), f = new Facade(), GREY = 0xa9adad, TEAL = 0x3f8a82, LINE = 0x7f9693, red: G[] = [];
  const TOWER: P2[] = [[-19, -32.9], [15.4, -32.9], [15.5, -31], [27.5, -31], [27.5, -20.7], [28, -20.8], [28, -12.1], [27.4, -12.1], [27.4, -7.2], [30.3, -7.1], [30.3, 9], [-21.6, 9], [-21.6, -11.3], [-22.7, -11.4], [-22.7, -22], [-19, -22.1]];
  const LOW: P2[] = [[-21.6, 8.6], [30.3, 8.6], [30.3, 12.7], [27.4, 12.7], [27.4, 27.9], [.8, 28], [.8, 29.7], [-24.6, 29.7], [-24.6, 29.4], [-28.4, 29.4], [-28.4, -3.1], [-21.6, -3.2]];
  const glass: Skin = { style: 'glass', colour: TEAL, bay: 2.8, floor: 3.7, above: true };
  glazed(k, f, TOWER, 13, 86, glass, { every: 2.8, floor: 3.65, c: LINE, band: .3, out: .12, dark: 0x9db0ac });
  // The high strip along the north-west, its glass ends cut on a slant.
  for (const [z, s] of [[-32.9, -1], [9, 1]]) {
    const x0 = z < 0 ? -19 : -21.6, sh = new THREE.Shape(); sh.moveTo(x0, 0); sh.lineTo(x0 + 15, 0); sh.lineTo(x0 + 3.5, 10.5); sh.lineTo(x0, 11); sh.lineTo(x0, 0);
    k.add('glass', plate(sh, .3, z - (s > 0 ? .3 : 0), 0x356b68).translate(0, 86, 0));
    k.add('paint', beam([x0 + 15, 86, z], [x0 + 3.5, 96.5, z], .22, GREY, 4), beam([x0 + 3.5, 96.5, z], [x0, 97, z], .22, GREY, 4), ...[3.65, 7.3].map(y => block(15 - y * 1.05, .3, .5, x0 + (15 - y * 1.05) / 2, 86 + y, z, LINE)));
  }
  const NW: P2[] = [[-22.7, -22], [-19, -22.1], [-19, -32.9], [-7, -32.6], [-7, 8.7], [-21.6, 9], [-21.6, -11.3], [-22.7, -11.4]];
  f.ring(NW, 86, 96, glass); k.add('concrete', prism(outset(cw(NW), -.3), 95.6, 95.9, 0x7c7f7f)).add('paint', ...edges(cw(NW)).flatMap(([a, b]) => grid(a, b, 86, 96, 2.8, 3.65, LINE, { band: .3, out: .12 })));
  // Slanting roof behind the slanted ends.
  k.add('steel', prism([[-7.2, -32.4], [-4.2, -32.4], [-4.2, 8.5], [-7.2, 8.5]], 86, 95.6, 0x8b9292, [[-7.2, -32.4], [-7.1, -32.4], [-7.1, 8.5], [-7.2, 8.5]]));
  // Grey metal bands on the narrow side.
  for (const [z, w, x] of [[-16.7, 10.7, -22.7], [-1.6, 3.6, -21.6]] as number[][]) { k.add('paint', block(1.4, 86, w, x + .3, 11, z, GREY)); for (let y = 14; y < 96; y += 3.65) k.add('paint', block(1.5, .08, w + .04, x + .27, y, z, 0x8c9191)); }
  // A plant floor open to the north-east.
  k.add('paint', ...[[-3, 11], [18, 5]].map(([x, w]) => block(w, 2.8, .3, x, 39.2, -33, 0x3b4344)), ...Array.from({ length: 6 }, (_, i) => block(.4, 2.8, .4, -7.5 + i * 1.9, 39.2, -33.1, GREY)));
  // Hotel floors: grey stone, tall openings behind columns by the square.
  const base = cw(TOWER); f.ring(base, 4.6, 13, { style: 'bands', colour: 0x8b8e90, bay: 4, floor: 4.2, above: true }); f.ring(cw(outset(TOWER, -1.6)), 0, 4.6, { style: 'glass', colour: 0x55666a, bay: 3, floor: 4.6 });
  k.add('stone', ...cornice(base, [[4.4, .15, .5], [12.7, .2, .5]], 0xa3a5a5), prism(outset(base, -.2), 4.2, 4.6, 0xb9bab8), ...edges(base).flatMap(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 7); return Array.from({ length: n }, (_, i) => block(.9, 4.5, .9, a[0] + (b[0] - a[0]) * (i + .5) / n, 0, a[1] + (b[1] - a[1]) * (i + .5) / n, 0x90928f)).map(g => g.translate((b[1] - a[1]) / L * -.7, 0, (b[0] - a[0]) / L * .7)); }));
  f.ring(cw(LOW), 0, 17, { style: 'glass', colour: 0x4d7573, bay: 3, floor: 4.2, shop: true }); k.add('stone', ...cornice(cw(LOW), [[16.6, .15, .7]], GREY)).add('concrete', prism(outset(cw(LOW), -.3), 16.6, 16.9, 0x77796f));
  // House of machines with a rail around it, two masts.
  k.add('paint', block(26, 5, 16, 6, 86, -12, 0xc3c6c4), block(18, 5.4, 12, -2, 91, -12, 0xb5b9b8), ...edges(cw(rect(20, 14, -2, -12))).flatMap(([a, b]) => grid(a, b, 96.4, 98, 1.6, .8, 0xc9cccc, { wide: .08, band: .08 })), ...edges(cw(outset(TOWER, -.2))).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 8 && a[0] > -7 && b[0] > -7).flatMap(([a, b]) => grid(a, b, 86, 87.2, 2.8, .6, 0xc9cccc, { wide: .08, band: .07 })));
  for (const [x, z] of [[-9, -12], [7, -12]]) { k.add('steel', post(.24, .08, 18, x, 96, z, 0xd5d8d8, 7)); red.push(post(.2, .2, .4, x, 114, z, 0xff5040, 8)); }
  return k.done(f.mesh(), lights(red, 0xff3020));
}

// ---- Poznańskie Centrum Finansowe: a slab with fins of grey metal, green ends with a grey upright band, a dark lower wing to the west.
function pfc() {
  const k = new Kit(), f = new Facade(), GREY = 0x9da3a4, FIN = 0xa9b3b2, red: G[] = [], GREEN: Skin = { style: 'glass', colour: 0x4b9a86, bay: 2.6, floor: 3.7, above: true }, DARK: Skin = { ...GREEN, colour: 0x24504f };
  const MAIN: P2[] = [[-7.5, -29.6], [23.3, -29.4], [23.5, -24.2], [27.4, -24.1], [27.3, -5.5], [26.3, -5.5], [26.3, -2.8], [27.2, -2.9], [27.2, 5], [27.4, 4.9], [27.4, 6.2], [26.3, 6.6], [26.3, 10.9], [27.2, 11], [27.2, 18.3], [23.1, 17], [19.6, 16.2], [19.5, 17.8], [-7.7, 18.3]];
  const WEST: P2[] = [[-30.8, -8.7], [-7.5, -8.5], [-7.6, 13.8], [-11.4, 14.1], [-18.7, 15.2], [-25, 16.5], [-27.1, 17.1], [-30.2, 18.3], [-30.8, 18.2], [-30.9, 11.4]];
  glazed(k, f, WEST, 5, 63, DARK, { every: 2.6, floor: 3.7, c: 0x4f6664, band: .2, out: .12 }, 0x5b5f5f);
  glazed(k, f, MAIN, 5, 71, GREEN, { every: 5.2, floor: 3.7, c: 0x87a59c, band: .34, out: .12 }, 0x5b5f5f);
  // Close fins on the long side to the north-east.
  k.add('steel', ...Array.from({ length: 30 }, (_, i) => block(.16, 66.5, .7, -7 + i * 1.03, 5, -29.9, FIN)));
  // The grey band in the end wall, and the grey crown of the taller half with two setbacks.
  k.add('paint', block(1.6, 69, 3.4, 27, 5, 4.5, GREY), ...Array.from({ length: 18 }, (_, i) => block(1.65, .08, 3.45, 27, 6 + i * 3.7, 4.5, 0x7e8586)));
  { const top: P2[] = [[4, -4], [26, -4], [26, 17], [4, 17.5]], back: P2[] = [[-7, -25], [23, -25], [23, -4], [-7, -4]]; k.add('concrete', prism(cw(top), 71, 78.4, 0x8d9392), prism(cw(back), 71, 76.6, 0x6d7574)).add('paint', ...cornice(cw(top), [[78.2, .3, .5]], GREY), ...cornice(cw(back), [[76.4, .25, .4]], GREY), block(16, 4, 9, -1, 76.5, -8, 0xcfd2d0)); }
  k.add('steel', post(.22, .06, 14, -3, 80, -8, 0xd5d8d8, 7), beam([-7, 76.5, 3], [6, 84, -7], .35, GREY, 4), beam([-7, 76.5, 3], [6, 77, -7], .3, GREY, 4), beam([6, 77, -7], [6, 84, -7], .3, GREY, 4)); red.push(post(.2, .2, .4, -3, 94, -8, 0xff5040, 8));
  // Ground floor behind a row of posts, a glass porch on the north-west side.
  for (const p of [MAIN, WEST]) { f.ring(cw(outset(p, -1.2)), 0, 5, { style: 'glass', colour: 0x5a6b6a, bay: 3, floor: 5, shop: true }); k.add('stone', ...cornice(cw(p), [[4.7, .15, .5]], GREY), ...edges(cw(p)).flatMap(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 6); return Array.from({ length: n }, (_, i) => post(.35, .35, 4.8, a[0] + (b[0] - a[0]) * (i + .5) / n, 0, a[1] + (b[1] - a[1]) * (i + .5) / n, 0xa5a7a4)); })); }
  const PORCH: P2[] = [[-16.7, -24.4], [-11.5, -24.3], [-7.6, -24.4], [-7.5, -15], [-11.6, -15], [-16.8, -15]]; f.ring(cw(PORCH), 0, 8, { style: 'glass', colour: 0x5d7f7b, bay: 2.4, floor: 4 }); k.add('paint', prism(outset(PORCH, .2), 8, 8.4, GREY));
  return k.done(f.mesh(), lights(red, 0xff3020));
}

// ---- Andersia Business Centre: a long low body of glass, its front to the street bent like a bow, fins in front of it, top floor set back.
function business() {
  const k = new Kit(), f = new Facade(), ring: P2[] = [[63.9, -3.4], [38.8, 6], [6.8, 18], [-7.3, 23.2], [-17.6, 26.5], [-26.4, 29], [-34.9, 30.9], [-53.7, 34.2], [-53.7, 27.2], [-53.4, -2.7], [9.4, -2.3], [11.3, -1.6], [11.3, -16.6], [63.9, -16.5]], p = cw(ring);
  glazed(k, f, ring, 0, 20.4, { style: 'glass', colour: 0x7fa2a6, bay: 2.7, floor: 4.08, shop: true }, { every: 2.7, floor: 4.08, c: 0xb9c3c4, band: .22, out: .14 });
  // The glass screen leans over the pavement on the bent front.
  const bow = ring.slice(0, 8), far = outset(p, 1.1), at = (q: P2): P2 => far[p.findIndex(v => v[0] === q[0] && v[1] === q[1])];
  for (let i = 0; i < 7; i++) { const [a, b, c, d] = [at(bow[i + 1]), at(bow[i]), bow[i], bow[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.35);
    k.add('paint', prism([a, b, c, d], 20.2, 20.7, 0xc5cbcb), ...Array.from({ length: n + 1 }, (_, j) => { const t = j / n, u: P2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return beam([u[0], 4.2, u[1]], [u[0], 20.4, u[1]], .07, 0xd3dada, 4); }), ...[4.2, 8.3, 12.3, 16.4].map(y => beam([a[0], y, a[1]], [b[0], y, b[1]], .07, 0xc2caca, 4))); }
  const TOP = outset(p, -4.5); f.ring(TOP, 20.4, 24.6, { style: 'bands', colour: 0x9a9f9e, bay: 3, floor: 4.2, above: true }); k.add('paint', ...cornice(TOP, [[24.4, .5, .4]], 0xb3b8b7), ...[[-38, 12], [-14, 8], [28, -5], [48, -10]].map(([x, z]) => block(9, 2.6, 5, x, 24.7, z, 0xa7abaa))).add('concrete', prism(outset(p, -.4), 20.2, 20.5, 0x77796f), prism(TOP, 24.4, 24.7, 0x6c6e6b));
  return k.done(f.mesh());
}

// ---- Novotel, before that Hotel Poznań: three towers of pale panels side by side in steps, small square windows, a low wide base.
function novotel() {
  const k = new Kit(), f = new Facade(), PALE = 0xdcd9d0, DARK = 0x55524c, wins: G[] = [], ribs: G[] = [], joints: G[] = [];
  const BASE: P2[] = [[-34.7, -43.1], [29.5, -43.6], [30.3, 25.1], [36.4, 25], [36.5, 33.5], [38.4, 33.5], [38.4, 40.6], [13.4, 40.9], [13.5, 55.6], [5, 55.7], [5, 57.5], [-2.3, 57.6], [-2.7, 32.6], [-18.6, 32.7], [-18.6, 36.7], [-33.7, 36.9], [-34.7, -40.1]];
  const T: { p: P2[]; h: number }[] = [{ p: rect(24.8, 15.7, 25.9, 32.9), h: 63 }, { p: rect(32, 16, -2.6, 24.6), h: 65 }, { p: rect(15.8, 25, 5.5, 45), h: 64 }];
  for (const { p, h } of T) {
    k.add('stone', prism(p, 0, h, PALE), ...cornice(p, [[h - .1, .12, 1]], 0xe4e0d6)).add('concrete', prism(outset(p, -.4), h, h + .3, 0x77756e));
    for (const [a, b] of edges(cw(p))) {
      const o = on(a, b), n = Math.round(o.L / 3.1), step = o.L / n, W: G[] = [], R: G[] = [], J: G[] = [];
      for (let i = 0; i < n; i++) { const x = -o.L / 2 + (i + .5) * step, q: P2 = [a[0] + (b[0] - a[0]) * (i + .5) / n, a[1] + (b[1] - a[1]) * (i + .5) / n]; if (T.some(t => t.p !== p && q[0] > t.p[0][0] && q[0] < t.p[2][0] && q[1] > t.p[0][1] && q[1] < t.p[2][1])) continue; for (let y = 12.4; y < h - 3; y += 2.95) { W.push(block(1.15, 1.25, .1, x, y, -.03, 0x39434a)); } }
      for (let i = 0; i <= n; i++) J.push(block(.07, h - 10, .06, -o.L / 2 + i * step, 10, -.03, 0xaaa598));
      for (let y = 11.5; y < h; y += 2.95) J.push(block(o.L, .07, .06, 0, y, -.03, 0xaaa598));
      for (let x = -o.L / 2 + .4; x < o.L / 2; x += .8) R.push(block(.34, 4, .3, x, 6, -.14, DARK));
      R.push(block(o.L, 4.1, .1, 0, 6, -.04, 0x6d6a63)); wins.push(...o.at(...W)); ribs.push(...o.at(...R)); joints.push(...o.at(...J));
    }
  }
  k.add('glass', ...wins).add('stone', ...joints).add('concrete', ...ribs);
  // Base: a dark band of glass under a white rim, a green roof, the porch to the square.
  f.ring(cw(BASE), 0, 7, { style: 'bands', colour: 0x8a867d, bay: 4, floor: 3.5, shop: true }); k.add('stone', ...cornice(cw(BASE), [[6.2, .35, 1.5], [3.2, .15, .4]], 0xdedbd2)).add('concrete', prism(outset(cw(BASE), -.4), 6.7, 7.2, 0x6f6e68)).add('grass', prism(rect(44, 26, -4, -27), 7.1, 7.35, 0x5d7446)).add('paint', block(20, 2.6, 9, -6, 7.2, -4, 0xb9b8b2), block(8, 2, 5, 18, 7.2, 6, 0xa7a6a0));
  // Houses of the lifts and the mast on top.
  k.add('stone', block(14, 5, 10, -1, 65, 24.6, 0xcfcabd), block(8, 4, 8, 6, 64, 42, 0xcfcabd), block(8, 3.4, 8, 24, 63, 33, 0xcfcabd)).add('steel', post(.3, .1, 11, -1, 70, 24.6, 0xc9cccc, 6), ...[72, 74.5].map(y => block(2.6, .12, 2.6, -1, y, 24.6, 0xb5b8b8)), ...[-1, 1].map(s => post(.08, .05, 6, -1 + s * 5, 70, 22, 0xc9cccc, 5)));
  return k.done(f.mesh(), lights([post(.2, .2, .4, -1, 81, 24.6, 0xff5040, 8)], 0xff3020));
}

// ---- AND2: the tallest house of the city, two slabs of blue glass side by side and a lower one behind. Shown finished, as announced for spring 2026.
function and2() {
  const k = new Kit(), f = new Facade(), red: G[] = [], BLUE: Skin = { style: 'glass', colour: 0x5b95b8, bay: 1.5, floor: 4.1, above: true }, bars = { every: 1.5, floor: 4.1, c: 0xc9d3d8, wide: .09, band: .5, out: .16, dark: 0x3f5a68 };
  const HIGH: P2[] = [[-20.5, -28], [-9.9, -27.8], [-9.9, -26], [-8.7, -25.9], [-8.7, -35.4], [18.7, -35.5], [18.4, -10.5], [18.2, 1.6], [-19.4, 1], [-20.5, 1]], LOW: P2[] = [[-20.5, 2.1], [-19.4, 2.2], [-19.4, 1], [18.2, 1.6], [18.2, 2.2], [14.6, 2.2], [14.6, 32], [-20.7, 31.9]];
  glazed(k, f, HIGH, 8.2, 111.6, BLUE, bars); glazed(k, f, LOW, 8.2, 82.2, BLUE, bars);
  // A dark joint between the slabs, the clear screens around the roofs.
  k.add('paint', block(1.4, 104, 1.6, -9.2, 8, -26.9, 0x2b3640), ...Array.from({ length: 25 }, (_, i) => block(1.6, .5, 1.8, -9.25, 9 + i * 4.1, -26.95, 0x55646d)));
  for (const [p, y, h] of [[HIGH, 111.6, 4.4], [LOW, 82.2, 3.2]] as [P2[], number, number][]) { const q = edges(cw(p)).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 3); k.add('paint', ...q.flatMap(([a, b]) => grid(a, b, y, y + h, 1.5, h / 2, 0xd4dcdf, { band: .16, wide: .1 }))); k.add('steel', ...q.map(([a, b]) => { const o = on(a, b); return o.at(block(o.L, h - .3, .05, 0, y + .1, .1, 0x9fc4d6))[0]; })); }
  k.add('concrete', block(18, 3.4, 12, 2, 111.6, -16, 0x8b8f90), block(14, 2.6, 10, -4, 82.2, 16, 0x8b8f90));
  // Two tall floors by the street behind slim posts.
  const RING: P2[] = [[-20.5, -28], [-9.9, -27.8], [-9.9, -26], [-8.7, -25.9], [-8.7, -35.4], [18.7, -35.5], [18.4, -10.5], [18.2, 2.2], [14.6, 2.2], [14.6, 32], [-20.7, 31.9], [-20.5, 2.1]], r = cw(RING); f.ring(outset(r, -.8), 0, 8.2, { style: 'glass', colour: 0x6f8b98, bay: 3, floor: 8.2 });
  k.add('paint', ...cornice(r, [[7.8, .1, .6], [3.9, -.5, .25]], 0xc3cbce), ...edges(r).flatMap(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 6); return Array.from({ length: n }, (_, i) => post(.3, .3, 8, a[0] + (b[0] - a[0]) * (i + .5) / n, 0, a[1] + (b[1] - a[1]) * (i + .5) / n, 0xc9ced0)); }));
  for (const [x, z] of [[-19, -27], [17.5, -34.5], [17, 0]]) red.push(post(.2, .2, .4, x, 116, z, 0xff5040, 8));
  return k.done(f.mesh(), lights(red, 0xff3020));
}

export default [
  { name: 'Andersia Tower', lat: 52.400999, lon: 16.925866, look: 30, build: andersia, move: night(0xd8e6ff, .25, 24) },
  { name: 'Poznańskie Centrum Finansowe', lat: 52.400714, lon: 16.926635, look: 30, build: pfc, move: night(0xd8e6ff, .25, 24) },
  { name: 'Andersia Business Centre', lat: 52.400539, lon: 16.925827, look: 30, build: business, move: night(0xd8e6ff, .25, 12) },
  { name: 'Novotel', lat: 52.401642, lon: 16.924133, look: 32, build: novotel, move: night(0xffe6c8, .3, 24) },
  { name: 'AND2', lat: 52.401263, lon: 16.925089, look: 30, build: and2, move: night(0xd8e6ff, .25, 24) },
] satisfies Landmark[];
