import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, dye, Kit, ngon, outset, plate, post, prism, rect, type P2 } from './kit';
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

// ---- Poznań Główny, the "bread box": a long shell of diamonds over the tracks and the coach station, open glass at both ends.
// The map has only its western half. The eastern one follows street photos and the base map of Mapillary. ESTIMATED: height of the deck, the western end.
/** Cross-section of the shell, from the foot in the north over the top to the foot in the south: z and height above the deck. */
const LOAF: P2[] = [[-22, 0], [-22.1, 2], [-21.7, 4.4], [-20.6, 7], [-18.8, 9.7], [-16.4, 12.2], [-13.2, 14.5], [-9.4, 16.2], [-5.2, 17.2], [-1, 17.4], [3.4, 16.9], [8, 15.8], [12.6, 14.3], [16.6, 12.7], [19.4, 11.2], [21.2, 9.4], [22, 7], [22.1, 3.5], [22, 0]];
const DECK = 5.8, WESTEND = -35.6, EASTEND = 128;
function station() {
  const k = new Kit(), CREAM = 0xcfd1cb, bulbs: G[] = [], len: number[] = [0];
  LOAF.slice(1).forEach(([z, y], i) => len.push(len[i] + Math.hypot(z - LOAF[i][0], y - LOAF[i][1])));
  const all = len.at(-1)!, at = (s: number): P2 => { s = THREE.MathUtils.clamp(s, 0, all); let i = 1; while (i < len.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1]); return [LOAF[i - 1][0] + (LOAF[i][0] - LOAF[i - 1][0]) * t, LOAF[i - 1][1] + (LOAF[i][1] - LOAF[i - 1][1]) * t]; };
  // The dark skin below, seen as seams, then the diamonds.
  const shell = (by: number) => new THREE.Shape(outset(LOAF, by).map(([z, y]) => new THREE.Vector2(-z, Math.max(0, y))));
  { const s = shell(-.12); s.holes.push(shell(-.7)); k.add('paint', plate(s, EASTEND - WESTEND - 1.4, WESTEND + .7, 0x5b6468).rotateY(Math.PI / 2).translate(0, DECK, 0)); }
  const tints = [0xb9bcb6, 0xb1b5b0, 0xc4c5bd, 0xa4aaa8], blue = [0x5f86ab, 0x7397b8, 0x4d7196], W = 3.4, H = all / 20, n = Math.round((EASTEND - WESTEND - 2) / W), w = (EASTEND - WESTEND - 2) / n, by = new Map<number, number[]>();
  for (let j = 0; j <= 40; j++) for (let i = 0; i < n + (j % 2 ? 1 : 0); i++) {
    const x = WESTEND + 1 + (i + (j % 2 ? 0 : .5)) * w, s = j * H / 2, r = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1, c = r < .24 && j < 27 ? blue[Math.floor(r * 12.4)] : tints[Math.floor(r * 3.99)];
    const pts = [[x, s - H * .46], [Math.min(x + w * .46, EASTEND - 1), s], [x, s + H * .46], [Math.max(x - w * .46, WESTEND + 1), s]].map(([u, v]) => { const [z, y] = at(v), [a, b] = [at(v - .4), at(v + .4)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [u, DECK + y + (b[0] - a[0]) / d * .06, z - (b[1] - a[1]) / d * .06]; });
    const l = by.get(c) ?? []; by.set(c, l); for (const t of [[0, 2, 1], [0, 3, 2]]) for (const q of t) l.push(...pts[q]);
  }
  for (const [c, pos] of by) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); k.add('paint', dye(g, c)); }
  // Ends: a broad pale rim, blue panes in a fine grid, one row of windows that open.
  for (const [x, s] of [[EASTEND, 1], [WESTEND, -1]]) {
    const rim = shell(.12); rim.holes.push(shell(-1.7)); k.add('concrete', plate(rim, 1.3, s > 0 ? x - 1.3 : x, CREAM, 4).rotateY(Math.PI / 2).translate(0, DECK, 0));
    k.add('glass', plate(shell(-1.6), .2, x - s * .9 - .1, 0x7f9db4).rotateY(Math.PI / 2).translate(0, DECK, 0));
    const inside = outset(LOAF, -1.7), roof = (z: number) => { let y = 0; for (let i = 1; i < inside.length; i++) { const [a, b] = [inside[i - 1], inside[i]]; if ((a[0] <= z) !== (b[0] <= z)) y = Math.max(y, a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0])); } return y; };
    for (let z = -19.8; z < 20.2; z += 1.4) k.add('steel', block(.16, Math.max(.2, roof(z) - 1.7), .08, x - s * .74, DECK + 1.7, z, 0x4b5a66));
    for (const y of [1.7, 4.9, 8.1, 11.3, 14.2]) { const e = [-1, 1].map(t => { let z = 0; while (Math.abs(z) < 20.3 && roof(z + t * .2) > y) z += t * .2; return z; }); k.add('steel', block(.16, .1, e[1] - e[0], x - s * .74, DECK + y, (e[0] + e[1]) / 2, 0x4b5a66)); }
    k.add('concrete', block(1.2, 1.8, 42, x - s * .7, DECK, 0, CREAM));
  }
  // The deck on its posts, tracks and coaches pass below.
  k.add('concrete', block(EASTEND - WESTEND, 1.1, 44.4, (EASTEND + WESTEND) / 2, DECK - 1.1, 0, 0xa7a59c));
  for (let x = WESTEND + 4; x < EASTEND; x += 13.2) for (const z of [-20, -7, 7, 20]) k.add('concrete', post(.5, .5, DECK - 1, x, 0, z, 0x9b9990, 10));
  // Low glass with blue portals along the pavement in the north.
  for (let x = -30; x < 118; x += 9.6) { k.add('paint', ...[-3.4, 3.4].map(d => block(.35, 3.6, 1.2, x + d, DECK, -22.7, 0x35558c)), block(7.2, .5, 1.5, x, DECK + 3.4, -22.8, 0x35558c)).add('glass', block(6.4, 3.2, .2, x, DECK + .1, -22.4, 0x5e7684)); bulbs.push(block(5.6, .12, .3, x, DECK + 3.28, -23, 0xfff2d6)); }
  return k.done(lights(bulbs, 0xffe2b0));
}

// ---- Avenida: a long pale block beside the station, big glass openings with round corners cut into its panels. A low car park stands over the tracks.
function avenida() {
  const k = new Kit(), f = new Facade(), PANEL = 0xcdcfca, DARK = 0x3c4346, H = 21.6;
  const MAIN: P2[] = [[48.6, -166.6], [48.6, -186.2], [-46.7, -186.5], [-47.2, -7.5], [-47.2, 15.6], [-46.8, 20.8], [-47.1, 193.3], [-46.4, 195.4], [-44.6, 197.3], [-42.8, 198.3], [-38.8, 198.8], [-29.3, 199.5], [-16.3, 198.9], [-9.7, 197.7], [-6.4, 195.5], [-5.3, 193], [-1.6, 181.8], [12, 140.4], [26.3, 91.5], [39.9, 44], [47.3, 19.5], [48.1, 11.5], [48.5, -142.3], [47.2, -145.7], [44.6, -146.9], [44.6, -162.8], [47.2, -163.7]], p = cw(MAIN);
  // One edge of the outline: panels with joints and a few narrow windows, or a large opening with fins of glass.
  k.add('concrete', prism(outset(p, -.02), 0, H, PANEL), prism(outset(p, -.5), H - .1, H + .1, 0x7b7a72)).add('stone', ...cornice(p, [[H - .2, .12, .5], [5.6, .1, .3]], 0xd3d1c8));
  const open = (a: P2, b: P2, t: number, w: number, y0: number, y1: number, slant = 0) => {
    const o = on(a, b), r = 3, x0 = -w / 2, x1 = w / 2, outline = (g: number) => { const s = new THREE.Shape(), [l, m, u, v] = [x0 - g, x1 + g, y0 - g, y1 + g]; s.moveTo(l + r, u); s.lineTo(m - r, u); s.quadraticCurveTo(m, u, m, u + r); s.lineTo(m, v - r); s.quadraticCurveTo(m, v, m - r, v); s.lineTo(l + r + slant, v); s.quadraticCurveTo(l + slant, v, l + slant * .9, v - r); s.lineTo(l, u + r); s.quadraticCurveTo(l, u, l + r, u); return s; };
    const rim = outline(.8); rim.holes.push(outline(0)); const X = (t - .5) * o.L, g: G[] = [], n = Math.round(w / 1.8);
    k.add('paint', ...o.at(plate(rim, .7, -.6, DARK, 5).translate(X, 0, 0))).add('glass', ...o.at(plate(outline(.1), .1, -.12, 0x66808c, 5).translate(X, 0, 0)));
    for (let i = 1; i < n; i++) { const x = x0 + i * w / n, top = slant && x < x0 + slant ? y0 + (y1 - y0) * (x - x0) / slant : y1; if (top - y0 > 1.4) g.push(block(.12, top - y0 - .6, .4, X + x, y0 + .3, -.3, 0x8d989c)); }
    for (let y = y0 + 3.6; y < y1 - 1; y += 3.6) { const c = slant * (y - y0) / (y1 - y0); g.push(block(w - c - .4, .22, .3, X + c / 2, y, -.25, 0x5a6569)); }
    k.add('steel', ...o.at(...g));
  };
  const E1: P2 = [48.5, -142.3], E2: P2 = [48.1, 11.5], S1: P2 = [47.3, 19.5], S2: P2 = [-1.6, 181.8], N1: P2 = [-46.7, -186.5], W2: P2 = [-47.1, 193.3];
  open(E1, E2, .14, 32, 6.5, 19.5, 12); open(E1, E2, .5, 40, 6.5, 19, 12); open(E1, E2, .86, 26, 6.5, 19.5); open(S1, S2, .3, 36, 6.5, 19.5, 12); open(S1, S2, .76, 30, 6.5, 19.5); open([-38.8, 198.8], [-9.7, 197.7], .5, 18, 2, 19.5);
  for (const [a, b] of [[E1, E2], [S1, S2], [W2, N1]] as [P2, P2][]) {
    const o = on(a, b), g: G[] = [], w: G[] = []; for (let x = -o.L / 2 + 3; x < o.L / 2; x += 3) g.push(block(.07, H - 6, .05, x, 5.8, -.02, 0x9f9d94)); for (const y of [9.3, 12.8, 16.3, 19.8]) g.push(block(o.L, .07, .05, 0, y, -.02, 0x9f9d94));
    for (let i = 0; i < o.L / 7; i++) { const r = Math.abs(Math.sin(i * 91.7) * 431.3) % 1; w.push(block(.9, 2.4 + r * 3, .08, -o.L / 2 + 4 + i * 7, 13.2 + (r > .5 ? 3 : 0), -.03, DARK)); } k.add('stone', ...o.at(...g)).add('glass', ...o.at(...w));
  }
  // Doors, shops and loading bays along the lower street.
  f.ring(cw(outset(p, .06)), 0, 5.4, { style: 'bands', colour: 0x8c8a82, bay: 5, floor: 5.4, shop: true, skip: [] });
  // The car park over the tracks, 80 m to the west: an open deck with posts below and louvres in front.
  const PARK = ([[-34.8, -73.9], [-35.1, -93.7], [-32.5, -95.8], [-32.4, -101], [-28, -101], [-28, -95.7], [14.2, -95.5], [14.3, -100.9], [18.3, -101], [18.3, -95.5], [28.9, -95.5], [29.1, -101], [33.1, -101], [32.7, 101.1], [-33.1, 101], [-33.1, 87.6], [-35, 87.6], [-35.1, 67.2], [-33, 65.6], [-32.7, -69.8]] as P2[]).map(([x, z]): P2 => [x - 80, z - 85.6]), q = cw(PARK);
  // Its walls are upright metal blades: coral at the northern end, then orange, gold and brown; the last part is bare concrete. ESTIMATED: heights.
  { const TOPS = 17.4; k.add('concrete', prism(q, DECK - 1.1, DECK, 0xa7a59c), ...[9.6, 13.4].map(y => prism(q, y - .4, y, 0x9c9a92)), prism(outset(q, -.1), TOPS - .5, TOPS, 0x9c9a92)).add('paint', prism(outset(q, -1.4), DECK, TOPS - .5, 0x3f4345));
    const tones = [[0xd9705c, 0xe08a74, 0xc65b4b, 0xb24d42], [0xdf8a4a, 0xe5a062, 0xcf7638, 0xb5653a], [0xd6a73e, 0xe0b957, 0xb98c32, 0x9c7430], [0x6d5436, 0xb08a45, 0x57452f, 0x8b6c3c]], wob = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    for (const [a, b] of edges(q)) { const o = on(a, b); if (o.L < 8) continue; const n = Math.round(o.L / 1.15); for (let i = 0; i < n; i++) { const t = (i + .5) / n, z = a[1] + (b[1] - a[1]) * t, u = THREE.MathUtils.clamp((z + 186) / 200, 0, 1), r = wob(i * 3 + Math.round(a[0])), x = -o.L / 2 + t * o.L; if (u > .74) { if (i % 3 === 0) k.add('concrete', ...o.at(block(.5, TOPS - DECK, .5, x, DECK, .2, 0xa3a098))); continue; }
        const row = tones[Math.min(3, Math.floor(u * 5.6 + (r - .5) * .5) < 0 ? 0 : Math.floor(u * 5.6 + (r - .5) * .5))], up = u < .2 ? 1.6 : u < .27 ? 1.6 * (.27 - u) / .07 : 0, cut = DECK + 3 + wob(i * 7) * 5; if (r > .9) { k.add('glass', ...o.at(block(.9, TOPS - DECK, .1, x, DECK, -.05, 0x5c6a70))); continue; }
        k.add('paint', ...o.at(block(.86, cut - DECK, .22, x, DECK - .2, -.12, row[Math.floor(r * 3.99)]), block(.86, TOPS + up - cut, .22, x, cut, -.2, row[Math.floor(wob(i * 5) * 3.99)]))); } } }
  for (let z = -178; z < 14; z += 13) for (const x of [-108, -95, -81, -67, -52]) k.add('concrete', post(.5, .5, DECK - 1, x, 0, z, 0x9b9990, 8));
  // Roof: ramps, plant and skylights.
  for (let i = 0; i < 9; i++) k.add('paint', block(12, 3, 9, i % 2 ? -26 : 14, H, -160 + i * 34, 0xa9aba7)); k.add('glass', ...Array.from({ length: 6 }, (_, i) => block(8, 1.4, 22, -6, H, -130 + i * 40, 0x6d8590)), ...Array.from({ length: 4 }, (_, i) => block(20, .8, 6, -80, 17.4, -150 + i * 40, 0x6d8590)));
  return k.done(f.mesh());
}

// ---- Brama Poznania: a blind block of pale concrete that floats over the bank, cut in two by a gap that points at the cathedral. A glass bridge leads
// over the Cybina to the brick lock of the old fortress. ESTIMATED: heights, and the ground, which falls to the river in truth.
function brama() {
  const k = new Kit(), f = new Facade(), WHITE = 0xe3e3df, JOINT = 0xb9b9b3, BRICK = 0x9d6248, LOW = 3.4, TOP = 17.6, bulbs: G[] = [];
  const NORTH: P2[] = [[-10.4, -16.4], [10.5, -16.4], [10.5, -5.1], [-10.5, 5.4]], SOUTH: P2[] = [[10.4, -2.7], [10.4, 16.4], [-10.5, 16.3], [-10.5, 7.8]];
  for (const m of [NORTH, SOUTH]) { k.add('stone', prism(m, LOW, TOP, WHITE)); for (const [a, b] of edges(cw(m))) { const o = on(a, b); k.add('concrete', ...o.at(...[6.2, 9, 11.8, 14.6].map(y => block(o.L, .06, .04, 0, y, -.01, JOINT)), ...Array.from({ length: Math.floor(o.L / 5) }, (_, i) => block(.05, TOP - LOW, .04, -o.L / 2 + (i + 1) * 5, LOW, -.01, JOINT)))); } }
  // Long low windows, dark glass below the floating edge, bridges in the gap.
  for (const [a, b, t, w] of [[[-10.5, 16.3], [10.4, 16.4], .44, 14], [[10.4, 16.4], [10.4, -2.7], .5, 9], [[10.5, -16.4], [-10.4, -16.4], .5, 12]] as [P2, P2, number, number][]) { const o = on(b, a), X = (.5 - t) * o.L; k.add('glass', ...o.at(block(w, 2.5, .12, X, LOW + 1, -.02, 0x44565e))).add('steel', ...o.at(...Array.from({ length: Math.round(w / 2) + 1 }, (_, i) => block(.08, 2.5, .16, X - w / 2 + i * w / Math.round(w / 2), LOW + 1, -.04, 0x3b4347)))); }
  f.ring([[-8.8, -14.6], [8.8, -14.6], [8.8, -5.8], [-8.8, 3]], 0, LOW, { style: 'glass', colour: 0x526871, bay: 2.4, floor: LOW }); f.ring([[8.8, -.4], [8.8, 14.6], [-8.8, 14.6], [-8.8, 8.4]], 0, LOW, { style: 'glass', colour: 0x526871, bay: 2.4, floor: LOW });
  for (const [x, y] of [[-4, 7.6], [2, 12]]) k.add('glass', block(2, 2.6, 2.1, x, y, 1.3 - x * .5, 0x7f9aa6)); bulbs.push(...[-8, -4, 0, 4].map(x => block(.7, .08, .2, x, .1, 1.3 - x * .5, 0xfff0d0)));
  // Terraces and steps to the water, the small cube beside them.
  k.add('concrete', prism([[-24, 4], [-11, 4], [-11, 24], [-24, 24]], -4, .1, 0xc3c2bb), ...Array.from({ length: 8 }, (_, i) => block(14, .5, .8, -4, .5 + i * .0, 17.2 + i * .8, 0xcfcec8).translate(0, -.45 - i * .42, 0)), block(.5, 3.4, 12, 6.6, -2.6, 22, WHITE)).add('stone', prism(rect(5.4, 5.4, 9.6, 20.6), -2, 4, WHITE));
  // The glass bridge: floor, flat roof, panes with thin posts, two piers in the river.
  { const x0 = -84.7, x1 = -10.4, L = x1 - x0, m = (x0 + x1) / 2, z = -6, y = LOW + .1; k.add('concrete', block(L, .5, 3.6, m, y, z, 0xd9d9d4), block(L, .45, 4, m, y + 3.4, z, 0xe6e6e2), ...[-60, -34].map(x => block(.7, 9, 2.4, x, y - 9, z, 0xb5b4ac)));
    k.add('glass', ...[-1, 1].map(s => block(L, 2.9, .08, m, y + .5, z + s * 1.7, 0x8fa9b2))).add('steel', ...[-1, 1].flatMap(s => Array.from({ length: 38 }, (_, i) => block(.09, 2.9, .14, x0 + (i + .5) * L / 38, y + .5, z + s * 1.74, 0x5d686c)))); bulbs.push(...Array.from({ length: 19 }, (_, i) => block(2.4, .06, .2, x0 + (i + .5) * L / 19, y + 3.33, z, 0xfff0d0))); }
  // Śluza Katedralna: brick with a cornice, loopholes, earth and grass on its back.
  { const x = -91.1, z = -5.6, p: P2[] = rect(12.6, 26.5, x, z), H = 7.2; k.add('brick', prism(p, -4, H, BRICK), ...cornice(p, [[H - .5, .22, .3], [H - .2, .4, .35], [2, .1, .25]], 0x8a5440), ...[[x, z - 10, 5], [x, z + 10, 5]].map(([a, b, r]) => post(r + .6, r + .6, H + 1.3, a, -.2, b, BRICK, 12)));
    k.add('grass', prism(outset(p, .1), H + .1, H + 1.7, 0x6f8248, outset(p, -2.6)), ...[-10, 10].map(d => dye(new THREE.CylinderGeometry(2, 5.7, 1.4, 12).translate(x, H + 1.8, z + d), 0x6f8248)));
    for (const [a, b] of edges(cw(p))) { const o = on(a, b), n = Math.round(o.L / 3.4); k.add('stone', ...o.at(...Array.from({ length: n }, (_, i) => block(.8, .9, .1, -o.L / 2 + (i + .5) * o.L / n, 3.9, -.02, 0x2b2723)))).add('brick', ...o.at(...Array.from({ length: n }, (_, i) => block(1.2, .22, .2, -o.L / 2 + (i + .5) * o.L / n, 4.8, -.05, 0x8a5440)))); } }
  return k.done(f.mesh(), lights(bulbs, 0xffe6b8));
}

// ---- Palm house in Park Wilsona: glass halls of different height in a row, steep pale roofs, a sandstone foot, a brick chimney behind.
// Shown as everybody knows it, before the great repair that closed it (until 2028 after OpenStreetMap). ESTIMATED: heights and the back.
function palms() {
  const k = new Kit(), WHITE = 0xe2e6e3, ROOF = 0xbfcac8, SAND = 0xc29a6c, bulbs: G[] = [];
  /** One hall: x and z from-to, height of the eaves and of the ridge. */
  const hall = (x0: number, x1: number, z0: number, z1: number, eave: number, top: number) => {
    const p: P2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, long = w > d, half = Math.min(w, d) / 2, end = half * .45, e = .35;
    const R: [P2, P2] = long ? [[x0 + end, mz], [x1 - end, mz]] : [[mx, z0 + end], [mx, z1 - end]], [r, s] = R, q = .5;
    // The ridge is a narrow flat strip.
    const t: P2[] = long ? [[r[0], mz - q], [s[0], mz - q], [s[0], mz + q], [r[0], mz + q]] : [[mx - q, r[1]], [mx + q, r[1]], [mx + q, s[1]], [mx - q, s[1]]], o = outset(p, e);
    k.add('stone', prism(p, 0, 1.1, SAND)).add('glass', prism(outset(p, -.1), 1.1, eave, 0x8aa8a0)).add('paint', prism(o, eave, top, ROOF, t), ...cornice(p, [[eave - .35, .2, .4], [1, .1, .15], [(eave + 1) / 2, .04, .14]], WHITE), ...edges(cw(p)).flatMap(([a, b]) => grid(a, b, 1.1, eave - .3, 1.9, 0, WHITE, { wide: .13, out: .16 })));
    const lerp = (a: P2, b: P2, f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    for (let i = 0; i < 4; i++) {
      const a = o[i], b = o[(i + 1) % 4], c = t[(i + 1) % 4], h = t[i], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.9));
      for (let j = 0; j <= n; j++) { const u = lerp(a, b, j / n), v = lerp(h, c, j / n); k.add('steel', beam([u[0], eave + .05, u[1]], [v[0], top + .05, v[1]], .06, 0x8d9896, 3)); }
      for (const f of [.33, .66]) { const u = lerp(a, h, f), v = lerp(b, c, f), y = eave + (top - eave) * f + .05; k.add('steel', beam([u[0], y, u[1]], [v[0], y, v[1]], .06, 0x8d9896, 3)); }
    }
    k.add('paint', block(t[1][0] - t[0][0] + .3, .3, t[2][1] - t[1][1] + .3, mx, top - .05, mz, WHITE));
  };
  hall(-88.5, -66.5, -7.6, 10.4, 5, 10.5); hall(-66.5, -47.6, -17.6, 19.3, 7, 14.5); hall(-47.6, -31.5, -16.4, 1, 5, 10); hall(-31.5, -8.9, -17.7, 12.9, 8, 17.5); hall(-8.9, 8, -16.6, .8, 5, 10);
  hall(8, 26.2, -17.8, 19.4, 7, 14.5); hall(26.2, 48.6, -8, 10.7, 5, 10.2); hall(48.6, 66.9, -9.4, 27.9, 7, 14.5); hall(66.9, 88.6, -11.6, 7, 5, 10.5);
  // Low rooms at the back and the chimney.
  { const back: P2[] = [[26.2, -17.2], [29.7, -17.2], [29.8, -20.4], [59.8, -20.3], [59.8, -11.3], [30, -11.3], [30, -13], [26.2, -13]]; k.add('stone', prism(back, 0, 3.8, 0xd2c7b2), ...cornice(back, [[3.7, .3, .3]], 0x8f8b82)); }
  k.add('brick', prism(rect(2.2, 2.2, -14, -20), 0, 25, 0x8f5b45, rect(1.7, 1.7, -14, -20)), ...cornice(rect(1.7, 1.7, -14, -20), [[24.2, .2, .4], [25, .3, .3]], 0x7c4c3a));
  // The way in: a low sandstone porch in front of the middle hall, a terrace with a railing and urns.
  k.add('stone', block(12, 4.2, 5.4, -20.2, 0, 15.6, SAND), block(13, .4, 6.4, -20.2, 4.2, 15.8, 0xb48b5e), ...[-24.6, -22, -18.4, -15.8].map(x => block(.7, 4.2, .4, x, 0, 18.5, 0xd1ab7d)), block(40, .35, 9, -20, -.2, 23, 0xb9b1a2), ...[-38, -28, -12, -2].flatMap(x => [block(.9, 1, .9, x, 0, 26.6, 0xc9c2b2), post(.25, .6, .9, x, 1, 26.6, 0xc9c2b2, 10)]))
    .add('glass', block(3, 3, .12, -20.2, .2, 18.33, 0x4a5a5c), ...[-23.3, -17.1].map(x => block(1.8, 2, .12, x, 1.2, 18.33, 0x4a5a5c)));
  bulbs.push(...[-23.3, -17.1].map(x => block(.4, .4, .2, x, 3.5, 18.5, 0xffe8c0)));
  return k.done(lights(bulbs, 0xffdfa8));
}

// ---- Hala Arena, 1974: a folded round roof on slanting concrete legs, glass all around below it, a small lantern with a mast on top.
// ESTIMATED: heights and the number of folds (eighteen), counted from one photo of the front.
function arena() {
  const k = new Kit(), f = new Facade(), N = 18, CONC = 0xaaa69c, bulbs: G[] = [], rows = [50, 43, 35, 26, 17, 9, 4.6], roof: number[] = [];
  const at = (i: number, r: number): [number, number, number] => { const a = i * Math.PI / N, y = 24.2 - 12.4 * (r / 50) ** 2 + (i % 2 ? 1 : -1) * 1.35 * (r / 50) ** 1.3; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let i = 0; i < 2 * N; i++) for (let j = 0; j < rows.length - 1; j++) { const [a, b, c, d] = [at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1])]; roof.push(...a, ...c, ...b, ...a, ...d, ...c); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(roof, 3)); g.computeVertexNormals(); k.add('copper', dye(g, 0xb4bab8)); }
  for (let i = 0; i < 2 * N; i++) {
    // White edge, a rib on every fold, the seams between.
    const a = at(i, 50), b = at(i + 1, 50); k.add('paint', beam([a[0], a[1] - .3, a[2]], [b[0], b[1] - .3, b[2]], .42, 0xe9e9e2, 4));
    for (let j = 0; j < 5; j++) k.add('steel', beam(at(i, rows[j]), at(i, rows[j + 1]), i % 2 ? .12 : .08, 0x8c9391, 3));
    for (const r of [46, 39, 31]) k.add('steel', beam(at(i, r), at(i + 1, r), .05, 0x959c9a, 3));
  }
  // Legs: from the ground far outside, inwards under every low fold.
  for (let i = 0; i < 2 * N; i += 2) {
    const a = i * Math.PI / N, s = new THREE.Shape(); s.moveTo(58.6, 0); s.lineTo(56.4, 0); s.lineTo(43.5, 9.2); s.lineTo(43.5, 11.2); s.lineTo(49.4, 9.9); s.lineTo(50.2, 7.1); s.lineTo(58.6, .9); s.lineTo(58.6, 0);
    k.add('concrete', plate(s, 1, -.5, CONC).rotateY(-a), block(3, .8, 1.6, 57.6, -.4, 0, 0x99958b).rotateY(-a));
    bulbs.push(block(.3, .3, .3, 48, 8.9, 1.2, 0xfff0d0).rotateY(-a));
  }
  // Glass behind them, the gallery with its parapet half way up, a dark foot.
  f.ring(ngon(43.4, 36), .6, 5, { style: 'glass', colour: 0x6b7f86, bay: 1.9, floor: 4.4 }); f.ring(ngon(44.2, 36), 6.2, 11.2, { style: 'glass', colour: 0x7a8f97, bay: 1.9, floor: 2.6, above: true });
  k.add('concrete', prism(ngon(44.6, 36), 0, .6, 0x8d897f), prism(ngon(49.4, 36), 4.9, 5.5, CONC), prism(ngon(44.4, 36), 5.5, 6.2, 0x6e6b64)).add('paint', ...edges(ngon(49.2, 36)).flatMap(([a, b]) => [block(Math.hypot(b[0] - a[0], b[1] - a[1]) + .1, .85, .14, 0, 5.5, 0, 0xd8d6cc)].map(g => g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2))));
  for (const [r, h, y, c, g] of [[45, 5, 6.2, 0xc5c8c4, 36], [43.9, 4.3, .6, 0xc5c8c4, 36]] as number[][]) for (let i = 0; i < g; i++) k.add('steel', block(.16, h, .16, r, y, 0, c).rotateY(-(i + .5) * Math.PI * 2 / g));
  // Porches at the four ways in, the lantern and its mast.
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.add('concrete', block(6, .4, 11, 46, 3.5, 0, CONC).rotateY(-a), ...[-5, 5].map(z => block(.5, 3.5, .5, 48.4, 0, z, CONC).rotateY(-a))).add('glass', block(.2, 2.9, 8, 44.3, .5, 0, 0x3d4d54).rotateY(-a)); }
  k.add('paint', prism(ngon(4.8, 16), 23.3, 24.5, 0xd8d9d4), ...ngon(4.6, 16).map(([x, z]) => post(.06, .06, 1.1, x, 24.5, z, 0xd8d9d4, 5)), prism(ngon(4.7, 16), 25.5, 25.7, 0xd8d9d4), prism(ngon(2.4, 12), 24.5, 25.6, 0xb9bdb9), post(.16, .05, 9.4, 0, 25.6, 0, 0xe6e6e0, 7));
  return k.done(f.mesh(), lights(bulbs, 0xffe2b0));
}

export default [
  { name: 'Andersia Tower', lat: 52.400999, lon: 16.925866, look: 30, build: andersia, move: night(0xd8e6ff, .25, 24) },
  { name: 'Poznańskie Centrum Finansowe', lat: 52.400714, lon: 16.926635, look: 30, build: pfc, move: night(0xd8e6ff, .25, 24) },
  { name: 'Andersia Business Centre', lat: 52.400539, lon: 16.925827, look: 30, build: business, move: night(0xd8e6ff, .25, 12) },
  { name: 'Novotel', lat: 52.401642, lon: 16.924133, look: 32, build: novotel, move: night(0xffe6c8, .3, 24) },
  { name: 'AND2', lat: 52.401263, lon: 16.925089, look: 30, build: and2, move: night(0xd8e6ff, .25, 24) },
  { name: 'Dworzec Główny', lat: 52.402725, lon: 16.912854, look: 11.2, build: station, move: night(0xdfe8ff, .35, 16) },
  { name: 'Avenida', lat: 52.400742, lon: 16.913441, look: 11.2, build: avenida, move: night(0xffe8c8, .25, 14) },
  { name: 'Brama Poznania', lat: 52.412324, lon: 16.951665, look: 4, build: brama, move: night(0xfff0dc, .4, 12) },
  { name: 'Palmiarnia', lat: 52.401899, lon: 16.901251, look: -9.7, build: palms, move: night(0xe8ffe0, .3, 12) },
  { name: 'Hala Arena', lat: 52.397712, lon: 16.892078, build: arena, move: night(0xfff0d8, .35, 12) },
] satisfies Landmark[];
