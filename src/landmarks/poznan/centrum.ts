import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { balustrade, beam, block, column, cornice, dye, face, gable, hip, Kit, lathe, ngon, outset, plate, post, prism, rect, steps, wall, type P2, type Win } from './kit';

/** Pediment facing north: triangle, raking mouldings and dentils. */
function pediment(k: Kit, w: number, h: number, x: number, y: number, z: number, deep: number, c: number, q = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  const g = [plate(s, deep, 0, c)], a = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2);
  for (const t of [-1, 1]) {
    g.push(block(L + .5, .5, deep + 1.2, 0, 0, deep / 2 - .3, c).rotateZ(-t * a).translate(t * w / 4, h / 2, 0), block(L + .7, .22, deep + 1.6, 0, .5, deep / 2 - .3, c).rotateZ(-t * a).translate(t * w / 4, h / 2, 0));
    for (let i = 1; i < L / .8; i++) g.push(block(.36, .3, .5, 0, 0, -.45, c).translate(t * (w / 2 - i * .8 * Math.cos(a)), i * .8 * Math.sin(a) - .32, 0));
  }
  k.add('stone', ...face(g, q, x, z, y));
}

/** A robed woman on a seat, facing south. */
function seated(x: number, y: number, z: number) {
  const c = 0x5a8a77, round = (line: P2[], n = 12) => lathe(line, c, n);
  return [block(1.15, .95, .9, 0, 0, -.25, c), round([[0, 0], [.52, 0], [.46, .5], [.5, 1.02], [0, 1.08]]).scale(1, 1, 1.15).translate(0, 0, .42),
    round([[0, .85], [.42, .9], [.36, 1.45], [.44, 1.85], [.17, 2.02], [.13, 2.12], [0, 2.14]]).scale(1, 1, .72).translate(0, 0, -.12), round([[0, 2.08], [.16, 2.16], [.19, 2.32], [.12, 2.48], [0, 2.52]]).translate(0, 0, -.08),
    beam([.42, 1.75, -.1], [.55, 1.2, .3], .11, c), beam([.55, 1.2, .3], [.25, 1.12, .78], .09, c), beam([-.42, 1.75, -.1], [-.56, 1.25, .25], .11, c), beam([-.56, 1.25, .25], [-.5, 1.7, .62], .09, c)].map((g) => g.translate(x, y, z));
}
// ---- Raczyński Library: twelve pairs of columns towards Plac Wolności (south).
function library() {
  const k = new Kit(), S = 0xe9e3d4, OCHRE = 0xc79a4b, g: THREE.BufferGeometry[] = [], xs = Array.from({ length: 13 }, (_, i) => (i - 6) * 2.72);
  const low = wall(-19.4, 19.4, 0, 5.6, xs.map((x, i): Win => i === 6 ? { x, y: .2, w: 1.7, h: 4, trim: 0, bars: 1 } : { x, y: 1.9, w: 1.15, h: 2.3, trim: 0, bars: 1 }), S), up = wall(-17.6, 17.6, 6.4, 13, xs.slice(0).flatMap((x): Win[] => [{ x, y: 6.9, w: 1.15, h: 2.7, trim: .14, bars: 1 }, { x, y: 10.7, w: 1.1, h: 1.5, trim: .14, bars: 1 }]), OCHRE);
  k.add('ashlar', ...face(low.stone, 2, 0, 8)).add('glass', ...face([...low.glass, ...up.glass.map(p => p.translate(0, 0, 1.5))], 2, 0, 8)).add('wood', ...face([...low.wood, ...up.wood.map(p => p.translate(0, 0, 1.5))], 2, 0, 8));
  k.add('stone', ...face([...up.stone, ...up.frames].map(p => p.translate(0, 0, 1.5)), 2, 0, 8));
  g.push(block(39.2, .8, 2.2, 0, 5.6, .9, S));
  for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 2.72; g.push(block(1.7, .95, 1, x, 6.4, .45, S)); for (const s of [-.42, .42]) g.push(...column(x + s, .45, 7.35, 5.75, .27, S, false, 12)); if (i < 11) g.push(...balustrade([x + .95, .4], [x + 1.77, .4], 6.4, S, .27, .85)); }
  for (const s of [-1, 1]) for (const x of [16.7, 17.6, 18.9]) g.push(block(.72, 6.7, .5, s * x, 6.4, .1, S), block(.95, .5, .7, s * x, 12.6, .05, S));
  k.add('stone', ...face(g, 2, 0, 8));
  const R = rect(39, 16);
  k.add('stone', prism(rect(35.6, 12.6, 0, -1.4), 6.3, 13.1, OCHRE), prism(rect(2.6, 15.6, -18.2, 0), 6.3, 13.1, S), prism(rect(2.6, 15.6, 18.2, 0), 6.3, 13.1, S), ...cornice(R, [[13.1, .02, 1.1], [14.2, .35, .25], [14.45, .75, .3], [14.75, .95, .2]], S)).add('ashlar', prism(rect(38.4, 14.6, 0, -.6), 0, 5.6, S));
  pediment(k, 10.4, 2.3, 0, 14.9, 8.3, 1.4, S, 2);
  for (const s of [-1, 1]) for (const [a, b] of [[5.6, 12.4], [12.4, 19.2]]) k.add('stone', ...balustrade([s * a, 7.7], [s * b, 7.7], 14.95, S));
  k.add('copper', hip(37, 14.4, 0, -.2, 15, 18.2, 0x7fae97, 6, 0)); for (const s of [-1, 1]) k.add('stone', block(1.3, 2, 1.2, s * 9, 16.6, 1, 0x8b8a80));
  // Hygieia on her drum in front.
  k.add('ashlar', block(2.4, .8, 2.4, 9.8, 0, 19, 0xb2aa9b), post(1, .85, 2.9, 9.8, .8, 19, 0xc8c0ae, 12), block(2, .4, 2, 9.8, 3.7, 19, 0xb2aa9b)).add('copper', ...seated(9.8, 4.1, 19));
  return k.done();
}

// ---- Okrąglak: the round department store. Concrete ribs and rings around glass.
function rotunda() {
  const k = new Kit(), C = 0xa39d90, D = 0x8b867b, N = 48, y0 = 6, H = 4.35, F = 8, top = y0 + F * H;
  k.add('glass', lathe([[13, .4], [13, 5]], 0x3a4a54, N), lathe([[13.05, y0], [13.05, top]], 0x466072, N));
  for (let f = 0; f <= F; f++) k.add('concrete', lathe([[12.6, 0], [14.15, 0], [14.15, .42], [12.6, .42], [12.6, 0]], C, N * 2).translate(0, y0 + f * H - .2, 0));
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; k.add('concrete', block(.24, top - y0, 1.15, 0, y0, -13.6, C).rotateY(-a)); if (i % 4 === 0) k.add('concrete', block(.75, 5.2, .9, 0, .3, -13.1, C).rotateY(-a)); else k.add('paint', block(.12, 4.6, .15, 0, .4, -13.05, 0x4c4a45).rotateY(-a)); }
  k.add('concrete', lathe([[12.4, 4.7], [13.2, 4.9], [14.1, 5.5], [14.15, 6], [12.4, 6]], D, N * 2), lathe([[0, 0], [15, 0], [15, .3], [0, .3]], 0x9f9b93, N), lathe([[0, top], [13.8, top], [13.8, top + .5], [0, top + .5]], C, N), lathe([[0, top + .5], [9, top + .5], [9, top + 3.4], [0, top + 3.6]], D, 32));
  // The lattice crown.
  k.add('paint', ...[.5, 1.95].map(y => dye(new THREE.TorusGeometry(13.95, .09, 5, N * 2).rotateX(Math.PI / 2).translate(0, top + y, 0), 0xb9b4a7)));
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, p = (t: number, y: number): [number, number, number] => [Math.sin(t) * 13.95, top + y, Math.cos(t) * 13.95], d = Math.PI / 48; k.add('paint', beam(p(a, .5), p(a + d, 1.95), .05, 0xb9b4a7, 4), beam(p(a + d, .5), p(a, 1.95), .05, 0xb9b4a7, 4)); }
  return k.done();
}

// ---- Bałtyk: every floor has its own outline, black slats all around. Floors after OpenStreetMap.
const NORTH: [number, P2, P2][] = [[11, [-4.2, -38.2], [-3.4, -38.2]], [12, [-5, -34.4], [-1.9, -37]], [13, [-6, -30.2], [-.2, -35.5]], [14, [-6.8, -26.3], [1.4, -34]], [15, [-7.6, -22.4], [3, -32.6]], [16, [-8.5, -18.4], [4.6, -31.2]], [17, [-9.3, -14.6], [6.2, -29.7]]];
const SOUTH: [number, P2, P2][] = [[17, [-12.9, 2.2], [9, -9.4]], [16, [-13.6, 5.6], [9.3, -5.8]], [15, [-13.4, 9], [9.7, -2.2]], [14, [-13.3, 12.6], [10, 1.4]], [13, [-13.2, 16.1], [10.3, 5]], [12, [-13.1, 19.7], [10.7, 8.4]], [11, [-13.4, 23.4], [10.1, 12]], [10, [-13.9, 26.8], [9.3, 16.6]], [9, [-14.6, 29.6], [8, 22]], [8, [-15.2, 32.4], [7, 27]], [7, [-15.8, 34.6], [6, 31]], [6, [-16.1, 36.6], [5.2, 34.4]], [5, [-16.4, 38.4], [4.5, 37.5]]];
function baltyk() {
  const k = new Kit(), BLACK = 0x34393c, H = 3.92;
  for (let f = 1; f <= 17; f++) {
    const n = NORTH.find(([l]) => l >= f) ?? NORTH[6], s = [...SOUTH].reverse().find(([l]) => l >= f) ?? SOUTH[0], y = (f - 1) * H, y1 = y + H;
    let ring: P2[] = [n[1], n[2], [17, -19.8], s[2], s[1]];
    if (f <= 11) ring.push([-17, 19.8], [-13.1, 19.7]); ring.push([-13.6, 5.6]);
    // The lowest floors step back under the north tip.
    if (f <= 3) ring = ring.map(([x, z]) => [x, Math.max(z, -30 + f * -2)]);
    ring = ring.filter((p, i) => Math.hypot(p[0] - ring[(i + 1) % ring.length][0], p[1] - ring[(i + 1) % ring.length][1]) > .3);
    k.add('glass', prism(outset(ring, -.45), y, y1, f % 3 ? 0x5d7d8b : 0x5f9184)).add('paint', prism(outset(ring, .05), y1 - .38, y1, BLACK));
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 1.65)), t = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < m; j++) { const u = j / m; k.add('paint', dye(new THREE.PlaneGeometry(.6, H).rotateY(Math.PI / 2 + t).translate(a[0] + (b[0] - a[0]) * u, y + H / 2, a[1] + (b[1] - a[1]) * u), BLACK), dye(new THREE.PlaneGeometry(.2, H).rotateY(t).translate(a[0] + (b[0] - a[0]) * u, y + H / 2, a[1] + (b[1] - a[1]) * u), 0x44494c)); } });
  }
  return k.done();
}

// ---- Trade fair: the round hall no. 11 and the Iglica on the stump of the Upper Silesian Tower.
function iglica() {
  const k = new Kit(), CREAM = 0xd8d2bf, GREEN = 0x2f8f57, N = 64;
  k.add('stone', prism(ngon(28.4, N), 0, 5.2, CREAM), prism(ngon(28.9, N), 5.2, 5.9, CREAM), prism(ngon(24.2, N), 5.9, 6.8, CREAM), prism(ngon(24.7, N), 9.4, 13.6, CREAM), prism(ngon(24.7, N), 13.6, 14.6, CREAM, ngon(23, N)));
  k.add('glass', lathe([[23.9, 6.6], [23.9, 9.6]], 0x34454f, N)); for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; k.add('paint', block(.18, 2.9, .3, 0, 6.6, -24.1, 0xbdb7a6).rotateY(a)); if (i % 2) k.add('stone', block(.5, 5.2, .7, 0, 0, -28.5, 0xc6c0ae).rotateY(a)); }
  for (const q of [0, 1, 2, 3]) k.add('glass', ...face([block(9, 4.2, .3, 0, .4, -28.75, 0x2c3a42)], q)).add('paint', ...face(Array.from({ length: 7 }, (_, i) => block(.14, 4.3, .4, -4.5 + i * 1.5, .3, -28.8, 0x3b3f40)), q));
  // The concrete skirt, flaring at the foot, with its ribs.
  k.add('concrete', lathe([[9.6, 14], [8.2, 18], [7.2, 24], [6.6, 31], [6.4, 39]], 0xb8b4a8, 48)); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; for (const [r0, y0, r1, y1] of [[9.8, 14, 8.35, 18], [8.35, 18, 7.35, 24], [7.35, 24, 6.75, 31], [6.75, 31, 6.55, 39]]) k.add('concrete', beam([Math.sin(a) * r0, y0, Math.cos(a) * r0], [Math.sin(a) * r1, y1, Math.cos(a) * r1], .3, 0xc6c2b6, 5)); }
  k.add('concrete', lathe([[0, 39], [6.9, 39], [6.9, 39.6], [0, 39.6]], 0xa9a599, 32), lathe([[0, 43.2], [7.3, 43.2], [7.3, 44], [0, 44]], 0x5c5f5e, 32)).add('glass', lathe([[6.3, 39.6], [6.3, 43.2]], 0x3d525e, 32));
  // Eight-sided lattice, narrowing to the red tip.
  const rad = (y: number) => 5 - 4.45 * ((y - 44) / 33) ** .8, at = (i: number, y: number): [number, number, number] => { const a = i * Math.PI / 4; return [Math.sin(a) * rad(y), y, Math.cos(a) * rad(y)]; }, ys = [44, 49, 53.6, 57.8, 61.6, 65, 68.1, 70.9, 73.4, 75.5, 77];
  const mast: THREE.BufferGeometry[] = [];
  ys.slice(1).forEach((y, j) => { const y0 = ys[j], c = j > 7 ? 0xc22f27 : GREEN; for (let i = 0; i < 8; i++) mast.push(beam(at(i, y0), at(i, y), .13, c, 5), beam(at(i, y), at(i + 1, y), .08, c, 4), beam(at(i + (j % 2), y0), at(i + 1 - (j % 2), y), .07, c, 4)); });
  k.add('paint', ...mast, beam([0, 77, 0], [0, 84, 0], .14, 0xc22f27), block(2.2, .8, .05, 1.15, 82.9, 0, 0xc22f27), block(2.2, .8, .05, 1.15, 83.7, 0, 0xe9e6df));
  const lamps = lights([lathe([[0, 0], [.5, .3], [0, .8]], 0xff3b2a, 8).translate(0, 77, 0), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return post(.25, .25, .25, Math.sin(a) * 26.5, 6, Math.cos(a) * 26.5, 0xfff1cf, 6); })], 0xffd9a0);
  return k.done(lamps);
}

// ---- Grand Theatre: six Ionic columns, broad steps, Pegasus on top. The front looks south.
function opera() {
  const k = new Kit(), S = 0xd8bf9a, X = -4.6, Y = 3.4, col = 11.2, E = Y + col;
  const f = wall(-18, 18, Y, E + 1.6, [...[-2, -1, 0, 1, 2].map((i): Win => ({ x: i * 4, y: Y + .05, w: 1.9, h: 3.1, trim: .25, bars: 1 })), ...[-1, 0, 1].flatMap((i): Win[] => [{ x: i * 4, y: Y + 4.6, w: 1.75, h: 3.5, trim: .22, bars: 2 }, { x: i * 4, y: Y + 9.2, w: 1.75, h: 1.1, trim: .2, bars: 2 }])], S);
  k.add('ashlar', ...face(f.stone, 2, X, 30.4)).add('stone', ...face(f.frames, 2, X, 30.4)).add('glass', ...face(f.glass, 2, X, 30.4)).add('wood', ...face(f.wood, 2, X, 30.4));
  const g = [-2.5, -1.5, -.5, .5, 1.5, 2.5].flatMap(i => column(i * 4, 0, Y, col, .86, S, true, 20));
  g.push(block(22.6, 1.5, 2.3, 0, E, .1, S), block(23.4, .35, 3, 0, E + 1.5, .1, S), block(20, .9, .5, 0, Y + 3.6, 3, S), ...[-1, 1].flatMap(s => [block(3.4, 1.4, .25, s * 14.4, Y + 8.6, 3.5, 0xc29f72), ...balustrade([s * 17, 3.2], [s * 11.6, 3.2], Y + 3.5, S, .5, .8), block(6.6, .5, 1.2, s * 14.6, E - .3, 3.4, S)]));
  for (let i = 0; i < 28; i++) g.push(block(.4, .32, .5, -11 + i * .815, E + 1.2, -1.3, S));
  k.add('stone', ...face(g, 2, X, 34));
  pediment(k, 23.4, 4.6, X, E + 1.85, 35.4, 9, S, 2);
  // Steps with two stone groups: a woman on a panther, a man with a lion.
  k.add('ashlar', ...face(steps(24, Y, 17, .4, 0xb7ae9e, .02), 2, X, 35.4), block(24.4, Y, 5.4, X, 0, 32.8, 0xc4a77d), ...[-1, 1].map(s => block(2.6, 3.6, 5.4, X + s * 13.6, 0, 38.2, 0xbda37a)));
  for (const s of [-1, 1]) k.add('stone', lathe([[0, -1.7], [.75, -1.2], [.85, 0], [.7, 1.2], [0, 1.7]], 0xd9cdb4, 10).rotateX(Math.PI / 2).translate(X + s * 13.6, 4.9, 38.4), lathe([[0, 0], [.6, .1], [.65, .7], [0, 1.2]], 0xd9cdb4, 10).translate(X + s * 13.6, 5, 40), ...[-.4, .4].flatMap(x => [37.2, 39.6].map(z => post(.2, .16, 1, X + s * 13.6 + x, 3.6, z, 0xd9cdb4, 6))), lathe([[0, 0], [.55, 0], [.5, 1], [.55, 1.7], [.2, 2], [.3, 2.3], [0, 2.75]], 0xd9cdb4, 10).translate(X + s * 13.6, 5.3, 38));
  // The masses behind: foyer, auditorium, stage house, side wings.
  const side = (r: P2[], y1: number, style: 'plaster' | 'hall' = 'plaster', bay = 3.6, floor = 4.4) => new Facade().ring(r, 0, y1, { style, colour: S, bay, floor }).mesh();
  k.add('ashlar', block(36, Y, 1, X, 0, 29.8, S), block(36, E + 1.4, 14, X, 0, 22.6, S), block(21, 19, 40, X, 0, 9, S), block(34.5, 22, 18, X, 0, -17, S), block(21, 17, 9, X, 0, -30.5, S));
  k.add('stone', ...cornice(rect(36, 15, X, 22.9), [[E + 1.1, .3, .4], [E + 1.5, .75, .35]], S), ...cornice(rect(34.5, 18, X, -17), [[21.7, .3, .4], [22.1, .7, .35]], S));
  k.add('copper', gable(22, 44, X, 8, 18.9, 23, 'z', 0x7d9a8a), gable(36, 19, X, -17, 22.4, 27, 'x', 0x7d9a8a), gable(21.4, 9.4, X, -30.6, 17, 21, 'z', 0x7d9a8a));
  // Pegasus.
  const P = 0x5f8f7a, y = E + 6.7; k.add('copper', lathe([[0, -1.2], [.5, -.9], [.55, .6], [0, 1.3]], P, 8).rotateX(1.2).translate(X, y + 1.9, 36), beam([X, y + 2.4, 36.9], [X, y + 3.7, 37.4], .26, P), beam([X, y + 3.7, 37.3], [X, y + 3.4, 38.1], .2, P), ...[-.28, .28].flatMap(x => [beam([X + x, y, 35.3], [X + x, y + 1.6, 35.4], .13, P), beam([X + x, y + 1.9, 36.8], [X + x, y + 1.7, 37.8], .12, P)]), ...[-1, 1].map(s => prism([[0, 0], [s * .1, 0], [s * .1, 1.7], [0, 1.4]], 0, 2.6, P, [[s * 1, -.4], [s * 1.1, -.4], [s * 1.1, .4], [s, .4]]).translate(X, y + 2, 35.2)));
  return k.done(side([[15, -21], [25.7, -21], [25.7, 15.6], [15, 15.6]], 9), side([[-25, -26], [-21.5, -26], [-21.5, 15], [-25, 15]], 12), side([[13.6, 14.6], [36, 14.6], [36, 30], [13.6, 30]], 6), side(rect(37.4, 17, X, 6.6), 13, 'hall', 4.2, 6.5));
}
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Biblioteka Raczyńskich', lat: 52.408441, lon: 16.928647, look: 7.7, build: library, move: night(0xffdfb0, .6, 14) },
  { name: 'Okrąglak', lat: 52.408413, lon: 16.922247, build: rotunda, move: night(0xfff0d8, .25, 40) },
  { name: 'Bałtyk', lat: 52.407095, lon: 16.911679, build: baltyk },
  { name: 'Targi Poznańskie', lat: 52.403697, lon: 16.909154, build: iglica, move: (o, _t, n) => { flood(o, n, 0x9fc4ff, .8, 60); shine(o, n); } },
  { name: 'Teatr Wielki', lat: 52.410225, lon: 16.917659, look: 19.7, build: opera, move: night(0xffd9a4, .7, 18) },
] satisfies Landmark[];
