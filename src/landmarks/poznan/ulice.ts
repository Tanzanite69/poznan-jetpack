import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { balustrade, beam, block, column, cornice, dye, face, gable, hip, Kit, lancet, lathe, ngon, plate, post, prism, rect, steps, wall, type P2, type Win } from './kit';

// The streets between Kaponiera and the Old Market. Every front looks south (+z) before it is turned.
// Places, bearings and the five towers of Alfa follow OpenStreetMap. ESTIMATED from photos: depths, heights and all details.
// The backs are plain, no photo showed them.
type G = THREE.BufferGeometry;
type V3 = [number, number, number];
type Skin = 'ashlar' | 'stone' | 'brick' | 'concrete';
/** A wall with openings that looks south at z (or another way with q), its stone, frames, panes and bars sorted into the kit. */
function put(k: Kit, what: Skin, x0: number, x1: number, y0: number, y1: number, wins: Win[], c: number, x: number, z: number, q = 2, o: { trim?: number; top?: P2[]; deep?: number; glass?: number } = {}) {
  // Turned to the south, x runs the other way. Mirror the openings so that they read as in the photo.
  const w = wall(-x1, -x0, y0, y1, wins.map(v => ({ ...v, x: -v.x })), c, { ...o, top: o.top?.map(([u, v]): P2 => [-u, v]).reverse() });
  k.add(what, ...face(w.stone, q, x, z)).add('stone', ...face(w.frames, q, x, z)).add('glass', ...face(w.glass, q, x, z)).add('wood', ...face(w.wood, q, x, z));
}
const row = (n: number, step: number, x = 0) => Array.from({ length: n }, (_, i) => x + (i - (n - 1) / 2) * step);
/** A gable end that looks south: a triangle with raking mouldings. */
function pediment(k: Kit, w: number, h: number, x: number, y: number, z: number, deep: number, c: number, inner = c) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  const a = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2);
  k.add('stone', plate(s, deep, z - deep, inner).translate(x, y, 0), ...[-1, 1].map(t => block(L + .4, .45, deep + .9, 0, 0, 0, c).rotateZ(-t * a).translate(x + t * w / 4, y + h / 2, z - deep / 2 + .25)));
}
/** An urn on a block. */
const urn = (x: number, y: number, z: number, c: number, s = 1) => [block(.7 * s, .5 * s, .7 * s, x, y, z, c), lathe([[0, 0], [.2, 0], [.14, .3], [.42, .75], [.46, 1.05], [.24, 1.2], [.3, 1.35], [.1, 1.6], [0, 1.75]].map(([r, h]): P2 => [r * s, h * s]), c, 9).translate(x, y + .5 * s, z)];

// ---- Fountain of Freedom on Plac Wolności: two sails of glass in cream frames, with the lamps of the square.
function fountain() {
  const k = new Kit(), FRAME = 0xd8d5c6, GLASS = 0xb4d3c8, bulbs: G[] = [];
  const quad = (a: V3, b: V3, c: V3, d: V3, n: number, m: number, frame: string, net: number) => {
    const at = (u: number, v: number): V3 => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v) as V3, g = new THREE.BufferGeometry(), p: number[] = [];
    // The sails are slightly warped, so each pane is its own.
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [e, f, h, l] = [at(i / n, j / m), at((i + 1) / n, j / m), at((i + 1) / n, (j + 1) / m), at(i / n, (j + 1) / m)]; p.push(...e, ...f, ...h, ...e, ...h, ...l); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.add('paint', dye(g, GLASS));
    for (let i = 0; i <= n; i++) k.add('steel', beam(at(i / n, 0), at(i / n, 1), .025, net, 4)); for (let i = 0; i <= m; i++) k.add('steel', beam(at(0, i / m), at(1, i / m), .025, net, 4));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, y, z] = at(i / n, j / m); k.add('steel', block(.13, .13, .13, x, y - .065, z, 0x8d9490)); }
    const e: [V3, V3][] = [[a, b], [b, c], [c, d], [d, a]]; [...frame].forEach((f, i) => { if (f === '1') k.add('paint', beam(e[i][0], e[i][1], .3, FRAME, 4)); });
  };
  quad([-6.1, 2.1, 1.5], [-2.5, 9.1, .2], [-.6, 3, -2.8], [-2.8, .3, -.7], 9, 6, '1111', 0x6f7773);
  quad([-3.6, 6.5, 1.6], [-.6, 8.7, -1.4], [3.4, 8.8, -1.2], [3.9, 2.9, 1.8], 7, 9, '0001', 0x8fa09a);
  quad([3.4, 8.8, -1.2], [3.9, 2.9, 1.8], [4.9, .3, 2.1], [6, 1.9, -1.7], 9, 4, '0100', 0x8fa09a);
  // Basin with its water, steps on both sides.
  const el = (r: number): P2[] => Array.from({ length: 40 }, (_, i): P2 => [Math.cos(i / 20 * Math.PI) * r * 1.35, Math.sin(i / 20 * Math.PI) * r]);
  k.add('stone', ...[[8.4, 0, .14], [7.9, .14, .28], [7.4, .28, .62]].map(([r, a, b]) => prism(el(r), a, b, 0xa8a196))).add('glass', prism(el(6.9), .62, .66, 0x5d8792));
  for (let i = 0; i < 13; i++) { const x = -5.6 + i * .95; k.add('paint', beam([x, .6, 3.6], [x + .1, 1.5 + (i % 3) * .3, 3.2], .035, 0xe6f1f3, 4)); }
  for (const [x, z] of [[-13, 12], [13, 12], [-13, -12], [13, -12]]) {
    k.add('stone', block(2.1, 1.1, 2.1, x, 0, z, 0xa19a8c), lathe([[0, 0], [.95, 0], [.9, .5], [.45, 1.3], [.3, 2], [.24, 8.6], [0, 8.6]], 0xd0ccbf, 14).translate(x, 1.1, z)); k.add('paint', post(.12, .1, .7, x, 9.7, z, 0x1d2023, 8));
    for (const s of [-1, 1]) { const g = dye(new THREE.TorusGeometry(.42, .045, 5, 14, Math.PI).translate(x + s * .42, 10.4, z), 0x1d2023); k.add('paint', g, lathe([[0, .5], [.12, .45], [.16, .15], [.44, 0], [0, .02]], 0x1d2023, 10).translate(x + s * .84, 9.85, z)); bulbs.push(dye(new THREE.SphereGeometry(.33, 10, 7).translate(x + s * .84, 9.7, z), 0xf3dca8)); }
  }
  bulbs.push(...row(6, 2).map(x => post(.12, .12, .06, x, .67, 2.6, 0xdff4ff, 8)));
  return k.done(lights(bulbs, 0xffdca0));
}

// ---- June 1956: two bound crosses of concrete and the stone with the eagle's head.
function crosses() {
  const k = new Kit(), C = 0xa9a39a, DARK = 0x948d86, BRONZE = 0x4a423c, d = 1.7;
  const leg = (x0: number, x1: number, t0: number, t1: number, h: number, c: number) => prism([[x0, -d / 2], [x1, -d / 2], [x1, d / 2], [x0, d / 2]], 0, h, c, [[t0, -d / 2], [t1, -d / 2], [t1, d / 2], [t0, d / 2]]);
  // The taller cross is upright on its right side, the other on its left.
  k.add('concrete', leg(-4.6, -1.1, -2.95, -1.1, 21, C), leg(1.1, 4.2, 1.1, 2.95, 18.9, DARK), block(12.3, 2, d - .16, .05, 14.5, 0, C));
  for (const [x, s] of [[-1.9, 1], [2.35, 1]]) for (let i = 0; i < 4; i++) k.add('copper', dye(new THREE.TorusGeometry(1.5, .19, 6, 22).scale(1, .62, 1).rotateX(Math.PI / 2).rotateZ(s * .52).translate(x, 14.8 + i * .4, 0), i % 2 ? BRONZE : 0x5a5049));
  // 1956 in raised bars on the first, five years as lines on the second.
  const SEG: Record<string, string> = { 1: '0010010', 9: '1111011', 5: '1101011', 6: '1101111' }, bars: V3[] = [[0, 1.8, 1], [-.28, .95, 0], [.28, .95, 0], [0, .9, 1], [-.28, .05, 0], [.28, .05, 0], [0, 0, 1]];
  [...'1956'].forEach((n, i) => bars.forEach(([x, y, flat], j) => { if (SEG[n][j] === '1') k.add('copper', flat ? block(.66, .2, .2, -3.85 + i * .75 + x, 3.5 + y, d / 2 + .06, BRONZE) : block(.18, 1, .2, -3.85 + i * .75 + x, 3.5 + y, d / 2 + .06, BRONZE)); }));
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) k.add('copper', block(.36, .72, .16, 1.75 + i * .46, 3.3 + j * .95, d / 2 + .05, BRONZE), block(.12, .4, .18, 1.75 + i * .46, 3.46 + j * .95, d / 2 + .07, DARK));
  // The eagle: a leaning block with a hollow, the hooked head above it.
  const e = new THREE.Shape(); e.moveTo(4.5, 0); e.lineTo(9, 0); e.lineTo(7.9, 7.6); e.lineTo(6.6, 7.5); e.quadraticCurveTo(7.4, 3.6, 6.2, 3.7); e.quadraticCurveTo(5.3, 4.6, 5.2, 6.2); e.lineTo(4.6, 6.2); e.lineTo(4.5, 0);
  k.add('concrete', plate(e, 1.8, -.9, 0xada69c)).add('copper', prism([[5, -.5], [7.3, -.6], [7.3, .6], [5, .5]], 6.4, 7.5, BRONZE, [[5.5, -.35], [7.3, -.5], [7.3, .5], [5.5, .35]]), prism([[4.9, -.3], [5.4, -.35], [5.4, .35], [4.9, .3]], 5.8, 6.7, BRONZE), block(1.2, 2.6, 1, 6.7, 4, 0, BRONZE));
  for (let i = 0; i < 3; i++) k.add('copper', block(3, .16, .1, 6.75, 1.5 + i * .3, .93, BRONZE));
  // Paved terrace, low wall and flower bed in front.
  k.add('stone', block(26, .3, 9, 3, 0, 1, 0x9f998f), block(17, .75, .7, -4, 0, 10.4, 0x55504c)).add('grass', block(17, .28, 5, -4, 0, 7.6, 0x6d8f46), ...row(9, 1.8, -4).map((x, i) => block(1.6, .5, .7, x, .2, 8.8, i % 2 ? 0xc6433d : 0xe9e2df)));
  k.add('stone', ...row(4, 5.2, -4).map(x => post(.05, .04, 6, x, .6, 10.4, 0xd9d5cd, 6)));
  return k.done();
}

// ---- Aula and Collegium Minus: a tall Renaissance gable between two towers, then the long wing with its red roof.
function collegium() {
  const k = new Kit(), WALL = 0xb7ab98, SAND = 0xb99c7c, ROOF = 0x8d4a45, COP = 0x3f5f55, y1 = 26.5;
  // Gable outline in steps with curls: half of it, mirrored.
  const HALF: P2[] = [[13.6, 26.5], [13, 28], [11.6, 28.3], [11, 29.8], [9.4, 30.3], [9, 32.2], [7.2, 32.6], [6.7, 34.8], [4.8, 35.2], [4.4, 37], [2.6, 37.4], [2.2, 38.4]], outline: P2[] = [...HALF, [0, 40.6], ...HALF.map(([x, y]): P2 => [-x, y]).reverse()];
  const wins: Win[] = [...[-6.2, 0, 6.2].flatMap((x): Win[] => [{ x, y: 14.4, w: 3.2, h: 6.6, trim: .4, bars: 3 }, { x, y: 9.7, w: 2.7, h: 2, trim: .35, round: true, bars: 2 }]), ...[-3.1, 0, 3.1].map((x): Win => ({ x, y: 28.8, w: 1.2, h: 1.9, trim: .25, bars: 1 })), { x: 0, y: 32.8, w: 1.2, h: 1.9, trim: .25, bars: 1 }];
  put(k, 'stone', -13.6, 13.6, 0, y1, wins, WALL, 0, 16, 2, { trim: SAND, top: outline, deep: .6 });
  for (const [x, y] of [...HALF.filter((_, i) => i % 2), ...HALF.filter((_, i) => i % 2).map(([x, y]): P2 => [-x, y]), [0, 40.4] as P2]) k.add('stone', ...urn(x * .98, y - .2, 15.7, SAND, .85));
  for (const [y, w] of [[26.8, 25], [31.8, 17], [36.4, 8.4]]) k.add('stone', block(w, .35, .5, 0, y, 16.1, SAND));
  for (const [y, xs] of [[27, [-9, -6, -1.6, 1.6, 6, 9]], [32.1, [-6, -2.2, 2.2, 6]]] as [number, number[]][]) k.add('stone', ...xs.map(x => block(.4, 4.4, .35, x, y, 16.1, SAND)));
  k.add('stone', ...[[-5.8, 33], [5.8, 33], [-8.4, 28.8], [8.4, 28.8], [0, 36.8]].map(([x, y]) => dye(new THREE.CylinderGeometry(.95, .95, .35, 12).rotateX(Math.PI / 2).translate(x, y + .5, 16.1), SAND)));
  for (const x of [-6.2, 0, 6.2]) { pediment(k, 4.6, 1.7, x, 21.6, 16.5, .6, SAND); k.add('stone', block(4.4, .3, 1.3, x, 13.2, 16.5, SAND), ...balustrade([x - 2, 17], [x + 2, 17], 13.5, SAND, .5, .95)); }
  // Saints between the windows, simply shaped.
  for (const x of [-3.1, 3.1]) k.add('stone', block(1.5, .5, 1, x, 14.8, 16.4, SAND), lathe([[0, 0], [.5, 0], [.42, 1.8], [.5, 2.6], [.2, 3], [.3, 3.4], [0, 3.8]], 0xcab79b, 9).translate(x, 15.3, 16.5), block(1.7, .4, .9, x, 20, 16.4, SAND));
  // Porch with three round arches.
  put(k, 'stone', -9.4, 9.4, 1.5, 8.6, [-5.9, 0, 5.9].map((x): Win => ({ x, y: 1.52, w: 4.7, h: 5.8, round: true, open: true, trim: .4 })), SAND, 0, 21, 2, { trim: 0xc7ad8d, deep: .8 });
  k.add('stone', block(19.4, .5, 5.6, 0, 8.6, 18.6, SAND), ...[-9, 9].map(x => block(.8, 7.2, 4.4, x, 1.5, 18.4, SAND)), ...[-8.7, -3, 3, 8.7].map(x => post(.42, .36, 4, x, 1.5, 21, SAND, 12))).add('wood', ...[-5.9, 0, 5.9].map(x => block(3, 4.6, .3, x, 1.5, 16.2, 0x4d2f23))).add('ashlar', block(27, 1.5, 6, 0, 0, 18.4, 0xa39a8c), ...face(steps(21, 1.5, 9, .42, 0xa39a8c, .1), 2, 0, 21.4));
  const lamps = [-5.9, 0, 5.9].map(x => dye(new THREE.SphereGeometry(.3, 8, 6).translate(x, 6.6, 18.6), 0xffe2a8));
  // Towers: sandstone, a green gallery with windows, two hoods.
  for (const s of [-1, 1]) {
    const x = s * 16.9, z = 14.6, r = 3.35, ring = ngon(r, 8, Math.PI / 8, x, z);
    k.add('ashlar', prism(ring, 0, 22.6, SAND)); k.add('stone', ...cornice(ring, [[0, .35, 1.4], [8.4, .12, .3], [22.2, .35, .5]], SAND));
    k.add('copper', prism(ngon(3.5, 8, Math.PI / 8, x, z), 22.7, 23.7, COP), prism(ngon(3.1, 8, Math.PI / 8, x, z), 23.7, 26.6, 0x2c3431), lathe([[4, 0], [3.9, .3], [3.1, 1.2], [2.1, 1.9], [2, 2.2], [0, 2.2]], 0x5f8d79, 8).rotateY(Math.PI / 8).translate(x, 26.5, z), lathe([[1.25, 0], [1.25, 3.2], [0, 3.2]], 0x232a28, 8).translate(x, 28.6, z), ...ngon(1.75, 8, Math.PI / 8, x, z).map(([u, v]) => post(.2, .2, 3.2, u, 28.6, v, COP, 5)), lathe([[2.3, 0], [2.2, .3], [1.4, 1.2], [.7, 1.7], [.75, 2.2], [.4, 2.9], [.12, 3.4], [.06, 5.4], [0, 5.4]], 0x5f8d79, 8).rotateY(Math.PI / 8).translate(x, 31.8, z));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.add('glass', block(1.3, 1.8, .1, 0, 24.3, -3.1 * .924 - .06, 0x6d7f7a).rotateY(a).translate(x, 0, z)); }
    k.add('glass', ...[5, 12, 18.5].map(y => block(.8, 1.9, .1, x, y, z + r * .924 + .04, 0x34434a)));
  }
  // Hall behind the gable, back to a plain end.
  k.add('stone', block(27, y1 - .4, 31, 0, 0, -.4, WALL)); k.add('tiles', gable(27.4, 31.6, 0, -.4, y1 - .4, 39, 'z', ROOF, .2));
  // The wing of Collegium Minus to the north: link, house with its own gable, long range with dormers.
  const wing = (x0: number, x1: number, z: number, h: number, floors: number, c = WALL) => new Facade().ring(rect(x1 - x0, 15, (x0 + x1) / 2, z), 0, h, { style: 'plaster', colour: c, bay: 3.5, floor: h / floors }).mesh();
  const side = [wing(20, 32, 5, 13.5, 3), wing(49, 88, 5, 14.5, 3)];
  k.add('tiles', gable(12.5, 15.4, 26, 5, 13.5, 20.5, 'x', ROOF), gable(39.5, 15.4, 68.5, 5, 14.5, 22, 'x', ROOF)).add('stone', block(12, 13.3, 14.4, 26, 0, 5, WALL), block(39, 14.3, 14.4, 68.5, 0, 5, WALL));
  const H2: P2[] = [[8.5, 15], [8, 17], [6.4, 17.6], [6, 20.4], [4.2, 21], [3.8, 24], [2.2, 24.6], [1.6, 26.4]];
  put(k, 'stone', -8.5, 8.5, 0, 15, [...[-4.6, 0, 4.6].flatMap((x): Win[] => [{ x, y: 5.4, w: 2.6, h: 3.6, round: true, trim: .35, bars: 2 }, { x, y: 11, w: 2, h: 3, trim: .3, bars: 1 }, ...(x ? [{ x, y: 1.3, w: 2, h: 2.4, trim: .3, bars: 1 }] : [])]), { x: 0, y: .3, w: 2.4, h: 4, round: true, trim: .4, bars: 1 }, ...[-2.8, 0, 2.8].map((x): Win => ({ x, y: 17.4, w: 1.2, h: 2, trim: .2, bars: 1 }))], WALL, 40.5, 14.5, 2, { trim: SAND, top: [...H2, [0, 28], ...H2.map(([x, y]): P2 => [-x, y]).reverse()] });
  k.add('stone', block(17, 15, 15.6, 40.5, 0, 6.2, WALL), ...urn(40.5, 27.6, 14.2, SAND, .8), block(7, .3, 1.6, 40.5, 4.9, 15.2, SAND), ...balustrade([37.2, 15.9], [43.8, 15.9], 5.2, SAND, .5, .9), block(2, 25, 2, 33.2, 0, 3, SAND)).add('tiles', gable(17, 16, 40.5, 6, 15, 26.5, 'z', ROOF, .1));
  for (const x of [55, 71]) { const s = new THREE.Shape(); s.moveTo(-2.4, 0); s.lineTo(2.4, 0); s.lineTo(2.4, 3); s.lineTo(1.4, 3.4); s.lineTo(1.2, 4.6); s.lineTo(0, 5.6); s.lineTo(-1.2, 4.6); s.lineTo(-1.4, 3.4); s.lineTo(-2.4, 3); s.lineTo(-2.4, 0); k.add('stone', plate(s, 3.6, 9, WALL).translate(x, 14.3, 0)); k.add('glass', ...[-.9, .9].map(u => block(1, 1.8, .1, x + u, 15.2, 12.63, 0x35454c))); }
  k.add('stone', post(3.2, 3.2, 26, 62, 0, 0, WALL, 16), dye(new THREE.CylinderGeometry(3.7, 3.4, .8, 20).translate(62, 26, 0), SAND)); k.add('paint', beam([62, 26, 0], [62, 33, 0], .06, 0x777777));
  return k.done(lights(lamps, 0xffc46e), ...side);
}

// ---- Teatr Polski: a small cream front in the yard behind 27 Grudnia.
function polski() {
  const k = new Kit(), C = 0xe0dccb, W = 0xeeebde, z = 18;
  const E = 15.4, mid = 6;
  // Middle part, a little forward, with side bays; lower wings on both sides.
  const bays: Win[] = [...[-2.15, 0, 2.15].flatMap((x): Win[] => [{ x, y: 5.6, w: 1.3, h: 2.5, round: true, trim: .16, bars: 1 }, ...[-.42, .42].map((u): Win => ({ x: x + u, y: 10.7, w: .66, h: 1.75, round: true, trim: .1, bars: 0 }))])];
  put(k, 'ashlar', -mid, mid, 0, E, bays, C, 0, z, 2, { trim: W });
  k.add('stone', block(mid * 2 - .1, E, 2, 0, 0, z - 1.65, C));
  for (const s of [-1, 1]) {
    k.add('ashlar', block(2.4, 13.6, 3, s * 7.2, 0, z - 2, C)); k.add('stone', ...cornice(rect(2.5, 3, s * 7.2, z - 2), [[9.6, .08, .25], [13.1, .15, .3], [13.4, .4, .28]], W));
    for (let y = 1; y < 9.4; y += .62) k.add('stone', block(2.52, .5, .1, s * 7.2, y, z - .5, C), block(1.4, .5, .1, s * 5.2, y + 4.2 < 9.6 && y > .3 ? y + 4.2 : 5.2, z + .08, C));
    // Blind panels and niches of the side bays.
    k.add('stone', block(1.6, 1.7, .12, s * 4.4, 10.7, z + .1, 0xd2cebc), block(1.7, .7, .12, s * 4.4, 8.9, z + .1, 0xd2cebc)); const n = new THREE.Shape(); n.moveTo(-.55, 0); n.lineTo(.55, 0); n.lineTo(.55, 1.4); n.absarc(0, 1.4, .55, 0, Math.PI, false); n.lineTo(-.55, 0); k.add('stone', plate(n, .1, z + .04, 0xc9c4b0).translate(s * 4.4, 5.6, 0));
    for (const x of [3.2, 5.7]) k.add('stone', block(.42, 3, .22, s * x, 10.4, z + .1, W));
  }
  for (const x of [-3.2, -1.08, 1.08, 3.2]) k.add('stone', ...column(x, z + .2, 5.1, 4.4, .2, W, false, 10), block(.32, 2.6, .2, x, 10.5, z + .1, W));
  k.add('stone', ...[-2.15, 0, 2.15].map(x => dye(new THREE.TorusGeometry(.5, .09, 5, 18).translate(x, 8.85, z + .06), W)));
  for (const [y, o, h] of [[4.8, .35, .3], [9.6, .3, .25], [9.85, .5, .2], [13.3, .2, .8], [14.1, .5, .2], [14.3, .85, .28]]) k.add('stone', block(mid * 2 + o * 2, h, .3 + o, 0, y, z + o / 2, W));
  for (let i = 0; i < 26; i++) k.add('stone', block(.2, .22, .3, -6 + i * .48, 13.92, z + .5, W));
  k.add('gold', ...row(10, .36).filter((_, i) => i !== 5).map(x => block(.2, .28, .05, x, 13.5, z + .38, 0xc9a24a)));
  // Attic with a round-headed panel, balustrades between piers.
  k.add('stone', ...[-5.8, -3, 3, 5.8].map(x => block(.8, 1.6, .8, x, 14.55, z - .1, W)), ...([[-5.3, -3.4], [-2.6, -1.2], [1.2, 2.6], [3.4, 5.3]] as P2[]).flatMap(([a, b]) => balustrade([a, z], [b, z], 14.6, W, .3, 1.2))); { const s = new THREE.Shape(); s.moveTo(-1.2, 0); s.lineTo(1.2, 0); s.lineTo(1.2, 1.3); s.absarc(0, 1.3, 1.2, 0, Math.PI, false); s.lineTo(-1.2, 0); k.add('stone', plate(s, .7, z - .5, W).translate(0, 14.55, 0), dye(new THREE.TorusGeometry(1.2, .13, 5, 16, Math.PI).translate(0, 15.85, z + .22), W)); }
  // Porch: a low block over the whole front, canopy, three pairs of doors, steps.
  k.add('ashlar', block(3.6, 4.6, 2, -6, 0, z + .9, C), block(3.6, 4.6, 2, 6, 0, z + .9, C)).add('stone', block(16, .3, 2.6, 0, 4.6, z + .9, W), block(9.6, .28, 3.6, 0, 4.1, z + 1.7, W), ...[-4, 4].map(x => block(.5, 3.4, .5, x, .7, z + 3, W)), ...[-4.4, 4.4].map(x => block(1.1, 1.2, 1.6, x, 0, z + 3.6, 0x8f8d88))).add('paint', ...[-2.6, 0, 2.6].flatMap(x => [-.44, .44].flatMap(u => [block(.84, 3, .16, x + u, .7, z + .35, 0xe4e1d2), block(.5, 1.5, .05, x + u, 1.95, z + .45, 0xc4c0ae), block(.5, .6, .05, x + u, 1, z + .45, 0xc4c0ae)])), ...[-2.6, 0, 2.6].map(x => block(.05, 3, .06, x, .7, z + .43, 0x6d6a60))).add('ashlar', block(8, .7, 3.2, 0, 0, z + 1.6, 0x9b9993), ...face(steps(7.8, .7, 5, .34, 0x9b9993), 2, 0, z + 3.2));
  const lamps = [-1.3, 1.3].map(x => block(.22, .4, .22, x, 3, z + .7, 0xffe5b0));
  k.add('slate', gable(15, 24, 0, 3, 13.4, 16.4, 'z', 0x4a4d50, .1), hip(13, 9.6, 0, -14, 17, 19, 0x4a4d50, 4)); k.add('stone', block(13, 17, 9.6, 0, 0, -14, C));
  return k.done(lights(lamps, 0xffcf87), new Facade().ring(rect(15, 26, 0, 3.4), 0, 13.4, { style: 'plaster', colour: C, bay: 4.2, floor: 4.5 }).mesh());
}

// ---- Hotel Bazar: a sandstone front between two painted gables, pilasters, vases along the edge.
function bazar() {
  const k = new Kit(), S = 0xcbbb9f, T = 0xb5a488, z = 13, w = 13, E = 18.6;
  const front = (half: number, mids: number[], ends: number[], q: number, x: number, zz: number, shops: boolean) => {
    const wins: Win[] = [];
    for (const u of mids) wins.push({ x: u, y: 5.7, w: 1.2, h: 2.5, trim: .15, bars: 1 }, { x: u, y: 9.4, w: 1.25, h: 2.4, trim: .18, bars: 1 }, { x: u, y: 13, w: 1.25, h: 2.4, trim: .18, bars: 1 }, { x: u, y: 16.4, w: 1.15, h: 1.5, trim: .15, bars: 1 });
    for (const u of ends) wins.push(...[-1, 1].flatMap((s): Win[] => [{ x: u + s, y: 5.7, w: 1.15, h: 2.5, trim: .15, bars: 1 }, { x: u + s, y: 16.4, w: 1.15, h: 1.5, trim: .15, bars: 1 }]), { x: u, y: 9.4, w: 3, h: 2.4, trim: .22, bars: 3 }, { x: u, y: 13, w: 3, h: 2.6, trim: .22, bars: 3 });
    if (shops) for (const u of [-9.6, -4.6, 4.6, 9.6]) wins.push({ x: u, y: .3, w: 4.3, h: 3.9, trim: .12, bars: 3 }); else for (const u of [...mids, ...ends]) wins.push({ x: u, y: 1.1, w: 1.5, h: 2.6, trim: .15, bars: 1 });
    if (shops) wins.push({ x: 0, y: .2, w: 2.3, h: 4, round: true, trim: .4, bars: 1 });
    put(k, 'ashlar', -half, half, 0, E, wins, S, x, zz, q, { trim: T });
    const g: G[] = [block(half * 2 + .3, .3, .7, 0, 4.6, -.2, T), block(half * 2 + .4, .4, .9, 0, 8.6, -.25, T), block(half * 2 + .6, .3, 1.1, 0, E - .5, -.3, T), block(half * 2 + 1.2, .35, 1.6, 0, E - .2, -.4, T)];
    // Pilasters through three storeys.
    for (const u of [...mids.map(m => m - (mids[1] - mids[0] || 3.4) / 2), (mids.at(-1) ?? 0) + (mids[1] - mids[0] || 3.4) / 2, ...ends.flatMap(e => [e - 2.35, e + 2.35])]) if (Math.abs(u) < half - .3) g.push(block(.75, 8.9, .3, -u, 9, -.12, T), block(1.05, .5, .5, -u, 17.6, -.2, T));
    for (const u of mids) g.push(block(1.7, .3, .4, -u, 15.55, -.15, T), block(1.7, .3, .4, -u, 11.95, -.15, T));
    for (const u of ends) g.push(block(3.8, .32, .5, -u, 15.8, -.2, T), block(3.8, .3, .5, -u, 12.2, -.2, T), block(3.6, .2, 1.1, -u, 8.9, -.5, T), ...balustrade([-u - 1.7, -.95], [-u + 1.7, -.95], 9.1, T, .35, .9));
    k.add('stone', ...face(g, q, x, zz));
  };
  front(w, row(5, 3.1), [-10.2, 10.2], 2, 0, z, true); front(12.6, [1.2, 4.6, 8], [-8.6], 3, -w, 0, false);
  // Doorway and the five gold letters' places above it, without the name.
  k.add('stone', block(4.2, .5, 1, 0, 4.7, z + .4, T), ...[-1.7, 1.7].flatMap(x => column(x, z + .5, .2, 4.4, .24, T, false, 10)), ...urn(-1.7, 5.2, z + .5, T, .7), ...urn(1.7, 5.2, z + .5, T, .7)).add('wood', block(1.8, 3.2, .2, 0, .2, z - .25, 0x5b3324), ...[-9.6, -4.6, 4.6, 9.6].map(x => block(4.2, .5, .2, x, 3.1, z - .25, 0x5b3324)));
  k.add('gold', ...row(5, 3.1).map(x => block(.5, .62, .06, x, 12.35, z + .2, 0xc9a24a)));
  // Curved gables with red panels over both ends, and one over the corner to the side street.
  const crest = (x: number, zz: number, q: number) => {
    const s = new THREE.Shape(); s.moveTo(-2.8, 0); s.lineTo(2.8, 0); s.quadraticCurveTo(2.6, 1.3, 1.6, 1.7); s.quadraticCurveTo(1.5, 3.2, .9, 3.5); s.lineTo(-.9, 3.5); s.quadraticCurveTo(-1.5, 3.2, -1.6, 1.7); s.quadraticCurveTo(-2.6, 1.3, -2.8, 0);
    k.add('stone', ...face([plate(s, .7, -.3, S), block(2.3, .3, 1, 0, 3.5, 0, T), block(1.2, .35, .9, 0, 3.8, 0, T)], q, x, zz, E + .15)).add('paint', ...face([block(1.35, 2, .1, 0, .7, -.36, 0xa9452f), lathe([[0, 0], [.32, 0], [.2, 1], [.26, 1.2], [.12, 1.3], [.16, 1.55], [0, 1.7]], 0xd3a873, 8).scale(1, 1, .4).translate(0, .8, -.42)], q, x, zz, E + .15));
    k.add('stone', ...face([...urn(-3.2, 0, 0, T, 1.1), ...urn(3.2, 0, 0, T, 1.1)], q, x, zz, E + .15));
  };
  crest(-9.6, z, 2); crest(9.6, z, 2);
  k.add('stone', ...row(4, 3.1).flatMap(x => urn(x, E + .15, z, T, 1)), ...[-3.5, .5, 4.5, 8.5].flatMap(v => urn(-w, E + .15, v, T, 1)));
  k.add('ashlar', block(w * 2 - 1.2, E - .4, 24, 0, 0, 0, S)).add('copper', hip(w * 2 - .6, 24, 0, 0, E + .1, E + 3, 0x5f7566, 7, 0));
  // The older plain range along Paderewskiego.
  k.add('copper', gable(13, 24, -w + 6.6, -24.4, 14.6, 17.6, 'z', 0x6d8576, .3)).add('stone', ...cornice(rect(12.8, 24, -w + 6.6, -24.4), [[4.6, .1, .25], [14.2, .4, .4]], T));
  return k.done(new Facade().ring(rect(12.8, 24, -w + 6.6, -24.4), 0, 14.4, { style: 'plaster', colour: 0xd3c9b0, bay: 2.9, floor: 3.6 }).mesh());
}

// ---- National Museum: dark sandstone, gold mosaics between half columns, a light green copper roof.
function museum() {
  const k = new Kit(), S = 0x7d6650, D = 0x5f4d3d, LIGHT = 0xb08a5a, z = 13, w = 22.5, xs = [-18.3, -14.2, -10.1, -4.5, 0, 4.5, 10.1, 14.2, 18.3];
  const lower = xs.map((x): Win => x ? { x, y: 2.6, w: 2, h: 3.4, round: true, trim: .35, bars: 2 } : { x, y: .5, w: 2.8, h: 5.3, round: true, trim: .5, bars: 1 }), upper = xs.map((x): Win => ({ x, y: 8.3, w: Math.abs(x) < 5 ? 2.4 : 2.1, h: 3.7, trim: .22, bars: 2 }));
  put(k, 'ashlar', -w, w, 0, 15.2, [...lower, ...upper], S, 0, z, 2, { trim: D });
  // White blinds, as in the photo.
  k.add('paint', ...upper.map(v => block(v.w, v.h * .92, .03, v.x, v.y + .1, z - .28, 0xe9e4d8)));
  for (let y = .9; y < 6.6; y += .72) k.add('ashlar', ...[-20.9, 20.9, -7.6, 7.6, -2.4, 2.4].map(x => block(Math.abs(x) > 5 ? 2.2 : 1, .56, .2, x, y, z + .06, D)));
  k.add('stone', block(w * 2 + .5, .4, .8, 0, 6.7, z + .1, D), block(w * 2 + .2, 1, .4, 0, 7.1, z, S), block(15.4, 1, .7, 0, 7.1, z + .3, S));
  // Mosaics: gold with a half round in white and red.
  for (const x of xs) { const m = Math.abs(x) < 5 ? 3.4 : 2.9; k.add('gold', block(m, 1.35, .06, x, 12.55, z + .06, 0xd8a640)); if (x) k.add('paint', dye(new THREE.RingGeometry(.35, .8, 14, 1, Math.PI, Math.PI).translate(x, 13.86, z + .11), 0xe5ddd0), dye(new THREE.CircleGeometry(.32, 12, Math.PI, Math.PI).translate(x, 13.86, z + .12), 0x9c4a3a)); }
  k.add('stone', lathe([[0, 0], [.7, .3], [.95, 1], [.6, 1.7], [0, 1.9]], D, 10).scale(1, 1, .4).translate(0, 12.3, z + .3));
  for (const x of [-16.25, -12.15, -20.3, -8.05, 8.05, 12.15, 16.25, 20.3]) k.add('ashlar', block(.8, 6, .32, x, 8.1, z + .1, D), block(1.05, .4, .5, x, 13.9, z + .15, D));
  k.add('stone', ...[-6.9, -2.25, 2.25, 6.9].flatMap(x => column(x, z + .35, 7.7, 6.6, .48, D, false, 14)));
  k.add('stone', ...cornice(rect(w * 2, 26), [[14.3, .15, .5], [14.8, .5, .3], [15.1, 1, .35]], D), block(15.8, 1.2, 1.8, 0, 14.3, z + .4, D), block(16.6, .35, 2.4, 0, 15.45, z + .4, D)); for (let i = 0; i < 60; i++) k.add('stone', block(.3, .3, .4, -22 + i * .746, 14.72, z + .75, LIGHT));
  k.add('gold', ...row(14, .5).filter((_, i) => i !== 6).map(x => block(.32, .42, .06, x, 14.65, z + 1.34, 0xc79d45)));
  pediment(k, 16.4, 4.2, 0, 15.8, z + 1.2, 2.2, D, LIGHT);
  // Attic, urns, corner figures.
  k.add('ashlar', ...[-15, 15].map(x => block(14.4, 1, .8, x, 15.45, z - .1, D)), ...[-8.8, 8.8, -21.8, 21.8].map(x => block(1.7, 1.5, 1.7, x, 15.45, z - .2, D))).add('stone', ...urn(-8.8, 16.9, z - .2, D, 1.35), ...urn(8.8, 16.9, z - .2, D, 1.35), ...[-1, 1].flatMap(s => [lathe([[0, 0], [.6, 0], [.5, 1.2], [.3, 1.5], [.34, 1.9], [0, 2.2]], D, 9).translate(s * 21.7, 16.9, z - .2), lathe([[0, 0], [.45, 0], [.4, .9], [.25, 1.1], [.28, 1.5], [0, 1.7]], D, 9).translate(s * 20.8, 16.9, z - .1)]));
  k.add('copper', hip(w * 2 - 2, 24, 0, 0, 15.6, 21.5, 0x8fc0a0, 8.5, 0)).add('ashlar', block(2.6, 1.2, 2.6, 0, 20.8, 4, D)).add('paint', beam([0, 21.8, 4], [0, 32, 4], .06, 0x33302c));
  k.add('wood', block(2.7, 3.6, .25, 0, .5, z - .2, 0x3f2417), ...[-.65, .65].flatMap(x => [1, 2.6].map(y => block(.95, 1.2, .06, x, y, z - .05, 0x55301e)))).add('ashlar', block(4.4, .5, 1.2, 0, 0, z + .5, LIGHT), block(w * 2 + .3, .9, .5, 0, 0, z + .02, LIGHT));
  k.add('ashlar', block(w * 2 - 1.6, 15, 24, 0, 0, -.4, S));
  return k.done(new Facade().ring(rect(w * 2, 25, 0, -.3), 0, 15.2, { style: 'hall', colour: S, bay: 4.4, floor: 7.5, skip: [2] }).mesh());
}

// ---- St. Martin: brick, a steep gable with pale lancets, a high tiled roof over nave and aisles, no tower.
function martin() {
  const k = new Kit(), B = 0xb08a66, R = 0x7d4334, PALE = 0xe6d4b0, z = 23, E = 14, A = 8.2;
  // The front: middle with its gable, then the aisles with half gables.
  put(k, 'brick', -5.4, 5.4, 0, E, [{ x: 0, y: 6, w: 1.4, h: 5.8, gothic: true, trim: 0, bars: 1 }, { x: 0, y: .3, w: 1.9, h: 3.4, gothic: true, trim: 0, bars: 1 }], B, 0, z, 2, { top: [[5.4, E], [0, 28.4], [-5.4, E]] });
  for (const s of [-1, 1]) put(k, 'brick', Math.min(s * 5.4, s * 10.6), Math.max(s * 5.4, s * 10.6), 0, A, [{ x: s * 8, y: 2.6, w: 1.2, h: 4, gothic: true, trim: 0, bars: 1 }], B, 0, z, 2, { top: s > 0 ? [[10.6, A], [5.4, 12.6]] : [[-5.4, 12.6], [-10.6, A]] });
  for (const [x, y, h] of [[0, 15.2, 10.6], [-1.35, 15.2, 6.6], [1.35, 15.2, 7.4], [-2.7, 15.2, 3], [2.7, 15.2, 3.9]]) { const s = new THREE.Shape(); lancet(x, y, .55, h, s); k.add('stone', plate(s, .06, z + .02, PALE, 4)); const f = new THREE.Shape(); lancet(x, y - .1, .95, h + .3, f); f.holes.push(lancet(x, y, .55, h)); k.add('brick', plate(f, .12, z, 0x93664a, 4)); }
  { const f = new THREE.Shape(); lancet(0, .3, 3, 4.6, f); f.holes.push(lancet(0, .3, 1.9, 3.4)); k.add('brick', plate(f, .25, z, 0x93664a, 5)); const g = new THREE.Shape(); lancet(0, 5.8, 2.3, 6.8, g); g.holes.push(lancet(0, 6, 1.4, 5.8)); k.add('brick', plate(g, .15, z, 0x93664a, 5)); }
  k.add('brick', block(11.4, .3, .5, 0, E, z + .1, 0x93664a), ...[-1, 1].map(s => block(5.4, .28, .4, s * 8, A, z + .1, 0x93664a))).add('wood', block(1.8, 2.4, .15, 0, .3, z - .2, 0x9a917a)).add('paint', block(.1, 1.9, .1, 0, 28.6, z - .3, 0x2c2b29), block(.8, .1, .1, 0, 29.6, z - .3, 0x2c2b29));
  // Buttresses with sloping tops.
  const prop = (x: number, y: number, along: number, w: number, d: number, h: number) => k.add('brick', block(w, h, d, x, y, along, B), prism(rect(w, d, x, along), y + h, y + h + 1.5, R, rect(.2, d, x, along)));
  for (const s of [-1, 1]) { k.add('brick', block(1.3, 10.8, 1.9, s * 4.5, 0, z + .8, B), prism(rect(1.4, 2, s * 4.5, z + .8), 10.8, 12.6, 0x8a5136, rect(1.4, .2, s * 4.5, z))); for (let v = -15; v <= 21; v += 6) prop(s * 11.3, 0, v, 1.6, 1.1, 6); }
  k.add('brick', block(20.4, A, 38.6, 0, 0, 3, B), block(10.4, E, 38.6, 0, 0, 3, B), prism(ngon(5.6, 8, Math.PI / 8, 0, -17), 0, E, B));
  for (const s of [-1, 1]) for (let v = -12; v <= 18; v += 6) { const g = new THREE.Shape(); lancet(0, 2.4, 1.5, 4.8, g); k.add('glass', ...face([plate(g, .1, -.06, 0x2d3a3f, 5)], s > 0 ? 1 : 3, s * 10.2, v)); }
  for (let i = 0; i < 8; i++) if (![3, 4, 5].includes(i)) { const g = new THREE.Shape(); lancet(0, 4, 1.4, 8, g); const a = i * Math.PI / 4, c = 5.6 * .924 + .02; k.add('glass', plate(g, .08, -.08, 0x2d3a3f, 5).rotateY(-a).translate(Math.sin(a) * c, 0, -17 - Math.cos(a) * c)); }
  k.add('tiles', gable(11, 38.8, 0, 3, E, 28, 'z', R, .15), prism(ngon(6, 8, Math.PI / 8, 0, -17), E, 28, R, ngon(.1, 8, Math.PI / 8, 0, -16.4)), ...[-1, 1].map(s => prism([[s * 5.2, -16.4], [s * 11, -16.4], [s * 11, 22.5], [s * 5.2, 22.5]], A, 12.7, R, [[s * 5.2, -16.4], [s * 5.4, -16.4], [s * 5.4, 22.5], [s * 5.2, 22.5]])));
  return k.done();
}

// ---- Alfa: slabs of light metal on closed white bases, glass pavilions between them, all along Święty Marcin.
const ALFA = [-96, -48, 0, 48, 96];
function alfa() {
  const k = new Kit(), PANEL = 0xc9cdcc, BASE = 0xdedcd5, GRID = 0xb9b6ad, W = 13, D = 26, F = 11, H = 3.35, y0 = 9.6, bay = 1.5;
  ALFA.forEach((x, n) => {
    const fin = n ? 0x747b80 : 0x2d9173, top = y0 + F * H;
    // Closed base with a lattice of concrete towards the lane, a recessed storey above it.
    k.add('concrete', block(W, 7.8, D, x, 0, 0, BASE), block(W + .1, .3, D + .1, x, 7.7, 0, GRID)).add('glass', block(W - 1.6, 1.9, D - 1.6, x, 7.8, 0, 0x33434b), block(W - 2, 2.6, .1, x, .3, D / 2 + .02, 0x33434b));
    for (const y of [1.2, 4.7]) for (let u = 0; u < 13; u++) for (let v = 0; v < 6; v++) k.add('concrete', block(.62, .1, .16, x - 5.4 + u * .9, y + v * .46, -D / 2 - .04, GRID), block(.1, .46, .16, x - 5.4 + u * .9, y + v * .46, -D / 2 - .04, GRID));
    k.add('glass', block(W - .1, F * H, D - .1, x, y0, 0, 0x6d8a98));
    for (let f = 0; f <= F; f++) k.add('paint', block(W + .06, f === F ? .7 : 1.6, D + .06, x, y0 + f * H - (f ? .0 : 0), 0, f === F ? 0x8f9698 : PANEL));
    for (const [half, deep, q] of [[W / 2, D / 2, 0], [W / 2, D / 2, 2], [D / 2, W / 2, 1], [D / 2, W / 2, 3]]) { const m = Math.round(half * 2 / bay), g: G[] = []; for (let i = 0; i <= m; i++) g.push(block(.09, F * H + .4, .22, -half + i * half * 2 / m, y0, -.06, fin)); const a = q * Math.PI / 2; k.add('paint', ...face(g, q, x + Math.sin(a) * deep, -Math.cos(a) * deep)); }
    k.add('concrete', block(5, 2.4, 7, x, top + .6, -2, 0xb0b2b0));
  });
  // Pavilions of shops: two storeys, wide glass towards the street, a thin flat roof.
  for (const x of [-72, -24, 24, 72]) k.add('concrete', block(35, 7, 15, x, 0, -2.6, BASE), block(35.2, .45, 18, x, 7, -1.4, GRID), block(35, .5, .5, x, 3.6, 5.2, BASE)).add('glass', block(34.6, 2.9, .12, x, .5, 4.98, 0x4a626d), block(34.6, 2.6, .12, x, 4.2, 4.98, 0x5d7681)).add('paint', ...row(15, 2.4, x).map(u => block(.1, 6.8, .2, u, .2, 5.05, 0x8d9498)));
  return k.done();
}
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Fontanna Wolności', lat: 52.40804, lon: 16.9282, look: 7.7, build: fountain, move: night(0xcfe8ff, .7, 9) },
  { name: 'Poznańskie Krzyże', lat: 52.40828, lon: 16.91722, look: 7.1, build: crosses, move: night(0xffe2b8, .6, 22) },
  { name: 'Collegium Minus', lat: 52.407883, lon: 16.915716, look: -79.9, build: collegium, move: night(0xffd6a0, .5, 24) },
  { name: 'Teatr Polski', lat: 52.408602, lon: 16.92372, look: 7.9, build: polski, move: night(0xffe4b8, .6, 14) },
  { name: 'Hotel Bazar', lat: 52.407625, lon: 16.929781, look: 97.7, build: bazar, move: night(0xffdba8, .5, 16) },
  { name: 'Muzeum Narodowe', lat: 52.40833, lon: 16.92998, look: 97.7, build: museum, move: night(0xffcf94, .6, 14) },
  { name: 'Kościół św. Marcina', lat: 52.405768, lon: 16.928356, look: 97.7, build: martin, move: night(0xffc890, .5, 16) },
  { name: 'Alfa', lat: 52.40707, lon: 16.923203, look: 14.9, build: alfa },
] satisfies Landmark[];
