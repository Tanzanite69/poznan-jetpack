import * as THREE from 'three';
import type { Landmark } from '../index';
import { flood, shine } from '../kit';
import { along, on, skin, spread, tri, type G, type Skin } from './stare';
import { balustrade, block, column, cornice, dye, face, Kit, lancet, lathe, opening, outset, plate, post, prism, rect, type P2, type Win } from './kit';

// Churches of the old town, Ostrów Tumski and Śródka. Outlines and bearings follow OpenStreetMap, the highest points the city's 3D model (GEOPOZ, CC BY 4.0), fronts and colours photos on Wikimedia Commons.
// ESTIMATED from photos: eaves and cornices. ESTIMATED without one: the sides away from the street.
const IRON = 0x2f302e, DARK = 0x20292f;
const pil = (x: number, w: number, y0: number, y1: number, c: number, out = .3): G[] => [block(w, y1 - y0, out, x, y0, -out / 2, c), block(w + .3, .55, out + .16, x, y0, -out / 2, c), block(w + .2, .18, out + .12, x, y1 - .95, -out / 2, c), block(w + .34, .5, out + .2, x, y1 - .5, -out / 2, c)];
/** Mouldings right across a front: [y, height, how far out]. */
const bands = (L: number, s: [number, number, number][], c: number, x = 0): G[] => s.map(([y, h, o]) => block(L + 2 * o, h, o + .1, x, y, -o / 2 + .05, c));
/** A raised frame around a field, corners cut off when asked. */
const frame = (x: number, y: number, w: number, h: number, c: number, t = .28, cut = 0): G[] => [...[y, y + h - t].map(v => block(w, t, .12, x, v, -.05, c)), ...[-1, 1].map(s => block(t, h, .12, x + s * (w - t) / 2, y, -.05, c)), ...(cut ? [-1, 1].flatMap(s => [-1, 1].map(v => block(cut, cut, .11, 0, -cut / 2, -.045, c).rotateZ(Math.PI / 4).translate(x + s * w / 2, y + h / 2 + v * h / 2, 0))) : [])];
/** Ball and cross. turn: the arms lie along z. */
const cross = (k: Kit, x: number, y: number, z: number, h: number, turn = false, c = IRON) => k.add('gold', dye(new THREE.SphereGeometry(h * .1, 8, 6).translate(x, y + h * .08, z), 0xb58f45)).add('paint', block(.12, h, .12, x, y, z, c), block(turn ? .12 : h * .5, .12, turn ? h * .5 : .12, x, y + h * .66, z, c));
const eight = (line: P2[], x: number, y: number, z: number, c: number, n = 8) => lathe(line, c, n).rotateY(Math.PI / 8).translate(x, y, z);
/** Walls around an outline (clockwise on the map), each edge with its own openings, and the solid core behind them. */
function walls(k: Kit, ring: P2[], what: Skin, y0: number, y1: number, c: number, wins: (L: number, edge: number) => Win[], o: { trim?: number; glass?: number; skip?: number[] } = {}) {
  ring.forEach((a, i) => { if (o.skip?.includes(i)) return; const f = on(a, ring[(i + 1) % ring.length]); skin(k, f, what, y0, y1, wins(f.L, i), c, { trim: o.trim, glass: o.glass ?? DARK }); });
  k.add(what, prism(outset(ring, -.42), y0, y1 - .05, c));
}
/** Saddle roof with its ridge along x. cut: how far the ridge stops short of the ends, for hips. */
const saddle = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: number, o = .5, cut: P2 = [0, 0]) => { const m = (z0 + z1) / 2; return prism([[x0 - (cut[0] ? o : 0), z0 - o], [x1 + (cut[1] ? o : 0), z0 - o], [x1 + (cut[1] ? o : 0), z1 + o], [x0 - (cut[0] ? o : 0), z1 + o]], y0, y1, c, [[x0 + cut[0], m - .06], [x1 - cut[1], m - .06], [x1 - cut[1], m + .06], [x0 + cut[0], m + .06]]); };
/** The same with the ridge along z. */
const saddleZ = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: number, o = .5, cut: P2 = [0, 0]) => { const m = (x0 + x1) / 2; return prism([[x0 - o, z0 - (cut[0] ? o : 0)], [x1 + o, z0 - (cut[0] ? o : 0)], [x1 + o, z1 + (cut[1] ? o : 0)], [x0 - o, z1 + (cut[1] ? o : 0)]], y0, y1, c, [[m - .06, z0 + cut[0]], [m + .06, z0 + cut[0]], [m + .06, z1 - cut[1]], [m - .06, z1 - cut[1]]]); };
/** A buttress in two steps, its back to the wall at x, z. quarter: where it points, 0 north, 1 east. */
function prop(k: Kit, x: number, z: number, quarter: number, w: number, d: number, h: number, c: number, roof: number, what: Skin = 'brick') {
  const low = h * .58, up = d * .62;
  k.add(what, ...face([block(w, low, d + .3, 0, 0, -d / 2 + .15, c), block(w - .1, h, up + .3, 0, 0, -up / 2 + .15, c)], quarter, x, z));
  k.add('tiles', ...face([prism(rect(w + .1, d - up + .12, 0, -(up + d) / 2), low, low + .7, roof, rect(w + .1, .06, 0, -up)), prism(rect(w + .05, up + .12, 0, -up / 2), h, h + 1.1, roof, rect(w + .05, .06, 0, .05))], quarter, x, z));
}
/** A blind niche: a real hole with plaster at the back of it. */
const niche = (w: Win): Win => ({ ...w, open: true, trim: 0 });
const back = (w: Win, c: number, z = .26): G => plate((w.gothic ? lancet(w.x, w.y, w.w, w.h, new THREE.Shape()) : opening(w.x, w.y, w.w, w.h, w.round ?? false, new THREE.Shape())) as THREE.Shape, .05, z, c, 6);
/** Upright boards or louvres in an opening. */
const louvres = (x: number, y: number, w: number, h: number, c: number): G[] => [plate(opening(x, y, w, h, true, new THREE.Shape()) as THREE.Shape, .05, .3, c, 6), ...Array.from({ length: Math.floor((h - w / 2) / .28) }, (_, i) => block(w, .1, .16, x, y + .1 + i * .28, .2, c))];
/** Half an outline given from the foot to the top, made whole: the points a wall wants for its top. */
const whole = (half: P2[]): P2[] => [...half, ...half.filter(([x]) => x > 0).map(([x, y]): P2 => [-x, y]).reverse()];

// ---- Franciscans: ochre front with two orders under two dark onion towers, a gable with scrolls between them, on a terrace above the street. The front looks north.
// ESTIMATED: where exactly the green dome stands, the terrace, the back.
function franciscans() {
  const k = new Kit(), Y = 0xe8b265, W = 0xe4decf, ONION = 0x557a70, GREEN = 0x83ab8d, METAL = 0x5d5650, C = 7.4, H = 14.35, Z = -20.7, f = on([C - H, Z], [C + H, Z]), A = 11.3, B = 18.6, T = 25.6;
  skin(k, f, 'stone', 0, B, [{ x: 0, y: .02, w: 2.7, h: 4.9, round: true, trim: .5, bars: 1 }, { x: 0, y: 12.5, w: 2.6, h: 4, round: true, trim: .5, bars: 3 }, ...[-10.9, 10.9].flatMap((x): Win[] => [{ x, y: 7.4, w: 2.7, h: 1.6, round: true, trim: .35, bars: 3 }, { x, y: 4.1, w: 1.7, h: 1.25, round: true, trim: .28, bars: 2 }, { x, y: .02, w: 1.6, h: 2.6, round: true, trim: .3, bars: 1 }])], Y, { trim: W, glass: DARK });
  const cols = [-13.65, -8.15, -2.45, 2.45, 8.15, 13.65];
  k.add('stone', ...f.at(...cols.flatMap(x => [...pil(x, 1.35, 0, A - 1.1, W, .34), ...pil(x, 1, A + .7, B - 1.2, W, .22)]),
    ...bands(2 * H, [[A - 1.1, .35, .3], [A - .75, .5, .12], [A - .25, .25, .5], [A, .2, .75], [A + .6, .3, .18], [B - 1.2, .3, .25], [B - .9, .5, .1], [B - .4, .22, .45], [B - .18, .2, .7]], W), ...cols.map(x => block(1.6, 1.1, .5, x, A - 1.1, -.2, W)),
    ...[-1, 1].flatMap(s => [...frame(s * 5.3, 1.6, 4.2, 8.4, W, .3), ...frame(s * 5.3, 12.4, 4.3, 4.3, W, .35, .8), ...frame(s * 10.85, 12.4, 3.9, 4.3, W, .35, .8), ...[-1.25, 1.25].flatMap(u => pil(s * 10.9 + u, .5, 0, 3.2, W, .3)), block(3.5, .4, .6, s * 10.9, 3.2, -.25, W), ...along([[s * 10.9 - 1.6, 3.9], [s * 10.9 - .7, 4.05], [s * 10.9, 5.85], [s * 10.9 + .7, 4.05], [s * 10.9 + 1.6, 3.9]], W, .22, .35)])))
    .add('copper', ...f.at(block(2 * H + 1.7, .12, 1.1, 0, A + .2, -.3, METAL), block(2 * H + 1.5, .14, 1, 0, B + .02, -.25, ONION)));
  // Gable between the towers.
  { const half: P2[] = [[6.5, B], [6.5, B + .7], [5.9, B + 1.5], [4.9, B + 2], [4, B + 3.2], [3.45, B + 4.6], [3.2, B + 6.1], [3.2, 25], [0, 27.1]], top = whole(half), R = (x: number, y: number, r: number) => dye(new THREE.TorusGeometry(r, .16, 5, 12).translate(x, y, -.2), W);
    skin(k, f, 'stone', B - .02, B, [{ x: 0, y: 19.9, w: 1.15, h: 1.75, trim: .2, bars: 1 }], Y, { trim: W, x0: -6.5, x1: 6.5, top, deep: .7, glass: DARK });
    k.add('stone', ...f.at(...along(top.slice(1, 7), W, .4, .7), ...along(top.slice(-7, -1), W, .4, .7), ...[-1, 1].flatMap(s => [R(s * 5.5, B + 1.15, .5), R(s * 5.5, B + 1.15, .18), ...[1.55, 2.65].flatMap(x => pil(s * x, .7, B + .2, 24.2, W, .26))]), ...bands(6.6, [[24.2, .25, .2], [24.45, .35, .1], [24.8, .22, .5]], W), ...along([[3.9, 25], [0, 27.35], [-3.9, 25]], W, .36, .8), block(12.6, .3, .4, 0, B + .2, -.15, W)));
    k.add('copper', post(.35, .12, .7, C, 27.3, Z + .3, ONION)); cross(k, C, 27.9, Z + .3, 1.4); }
  // Towers: a square storey each, the onion in two swellings.
  for (const s of [-1, 1]) {
    const x = C + s * 8.85, z = Z + 3.5, q = rect(6, 6, x, z);
    q.forEach((a, i) => { const g = on(a, q[(i + 1) % 4]), blind: Win = { x: 0, y: 20.7, w: 1.15, h: 3, round: true, trim: .25 }; skin(k, g, 'stone', B - .1, T, [i % 2 ? { ...blind, bars: 1 } : { ...blind, open: true }], Y, { trim: W, glass: DARK }); if (i % 2 === 0) k.add('stone', ...g.at(back(blind, Y)));
      k.add('stone', ...g.at(...[-2.5, 2.5].flatMap(u => pil(u, .9, B, T - 1.1, W, .28)), ...bands(6, [[T - 1.1, .3, .25], [T - .8, .5, .1], [T - .3, .2, .45], [T - .1, .2, .7]], W))); });
    k.add('stone', prism(outset(q, -.42), B - .1, T, Y)).add('copper', eight([[3.75, 0], [3.65, .25], [3.35, .45], [3.65, .9], [3.7, 1.4], [3.45, 2], [2.7, 2.45], [2, 2.6], [1.95, 2.8], [1.5, 3], [1.15, 3.6], [.95, 4.4], [1.2, 4.55], [1.3, 4.85], [1.2, 5.4], [.8, 5.75], [.3, 6], [.16, 6.6], [0, 6.6]], x, T + .1, z, ONION));
    cross(k, x, T + 6.5, z, 2.1);
  }
  // Behind the front: a high nave with low aisles, a short choir, green roofs.
  k.add('stone', prism([[C - H + .4, Z + .42], [C + H - .4, Z + .42], [C + H - .4, Z + 6.6], [C - H + .4, Z + 6.6]], 0, B, Y), prism(rect(2 * H, .5, C, Z + 6.6), 0, B, Y), ...[-1, 1].map(s => block(.5, B, 6.3, C + s * (H - .25), 0, Z + 3.4, Y))).add('copper', prism(rect(2 * H + .8, 7.2, C, Z + 3.4), B, B + .9, METAL, rect(2 * H - 5, .6, C, Z + 3.4)));
  k.add('stone', ...[C - H, C + H].flatMap((x, i) => { const g = i ? on([x, Z], [x, Z + 6.8]) : on([x, Z + 6.8], [x, Z]); return g.at(...[-2.7, 2.7].flatMap(u => [...pil(u, 1.2, 0, A - 1.1, W), ...pil(u, 1, A + .7, B - 1.2, W, .22)]), ...bands(6.8, [[A - 1.1, .85, .2], [A - .25, .45, .6], [B - 1.2, .8, .2], [B - .4, .4, .6]], W)); }));
  walls(k, [[-6.8, -14], [21.6, -14], [21.6, 12.7], [16.9, 12.7], [16.9, 22.3], [-6.8, 22.3]], 'stone', 0, A, Y, (L, i) => i === 0 || i === 2 ? [] : spread(i === 1 ? 4 : i === 5 ? 5 : 2, L).map((x): Win => ({ x, y: 4.6, w: 1.9, h: 3.8, round: true, trim: .3, bars: 2 })), { trim: W });
  k.add('stone', ...cornice([[-6.8, -14], [21.6, -14], [21.6, 12.7], [16.9, 12.7], [16.9, 22.3], [-6.8, 22.3]], [[0, .12, 1], [A - .8, .15, .4], [A - .3, .45, .3]], W));
  k.add('copper', prism([[-7.4, -14.2], [1.3, -14.2], [1.3, 22.9], [-7.4, 22.9]], A, A + 3.6, GREEN, [[1.1, -14.2], [1.3, -14.2], [1.3, 20], [1.1, 20]]), prism([[13.5, -14.2], [22.2, -14.2], [22.2, 13.3], [13.5, 13.3]], A, A + 3.6, GREEN, [[13.5, -14.2], [13.7, -14.2], [13.7, 11], [13.5, 11]]), prism([[13.5, 12], [17.5, 12], [17.5, 22.9], [13.5, 22.9]], A, A + 2, GREEN, [[13.5, 12], [13.7, 12], [13.7, 20], [13.5, 20]]));
  { const x0 = C - 6.3, x1 = C + 6.3; walls(k, [[x0, -14.5], [x1, -14.5], [x1, 21.5], [x0, 21.5]], 'stone', A, 17.8, Y, (L, i) => i % 2 ? spread(6, L).map((x): Win => ({ x, y: 15, w: 1.7, h: 1.9, round: true, trim: .25, bars: 2 })) : [], { trim: W });
    k.add('stone', ...cornice([[x0, -14.5], [x1, -14.5], [x1, 21.5], [x0, 21.5]], [[17.3, .4, .45]], W)).add('copper', saddleZ(x0, x1, -17, 21.5, 17.8, 24.4, GREEN, .7, [0, 5]), saddle(1, 21.4, .4, 12.4, 15.5, 22.8, GREEN, .5, [0, 4])); }
  { const q: P2[] = [[13.6, .4], [21.6, .4], [21.6, 12.4], [13.6, 12.4]]; walls(k, q, 'stone', A - .1, 15.5, Y, (_, i) => i === 1 ? [{ x: 0, y: 12.2, w: 3, h: 2.4, round: true, trim: .3, bars: 3 }] : [], { trim: W, skip: [3] }); k.add('stone', ...cornice(q, [[15, .35, .45]], W)); }
  // Western arm of the transept under the green dome with a white lantern and a gilded figure.
  { const x = -3.7, z = 6.3, q = rect(12.4, 12.2, x, z); walls(k, q, 'stone', 0, 13.2, Y, (L, i) => i === 1 ? [] : spread(i === 3 ? 3 : 1, L).map((u): Win => ({ x: u, y: 5.4, w: 2, h: 4.4, round: true, trim: .35, bars: 2 })), { trim: W });
    k.add('stone', ...cornice(q, [[0, .12, 1], [12.2, .15, .4], [12.7, .5, .5]], W), ...[on(q[3], q[0])].flatMap(g => g.at(...[-5.3, -2, 2, 5.3].flatMap(u => pil(u, .9, 0, 12.2, W)))), eight([[5.7, 13.2], [5.7, 14.6], [5.95, 14.7], [5.95, 15], [0, 15]], x, 0, z, W, 8));
    k.add('copper', prism(outset(q, .55), 13.2, 14.3, GREEN, outset(q, -1)), eight([[6.1, 15], [5.8, 15.5], [5.35, 16.8], [4.5, 18.4], [3.3, 19.8], [1.7, 20.6], [0, 20.7]], x, 0, z, GREEN, 24), ...Array.from({ length: 16 }, (_, i) => dye(new THREE.TorusGeometry(5.7, .05, 3, 8, 1.27).scale(1, 1, 1).translate(0, 15, 0).rotateY(i * Math.PI / 8).translate(x, 0, z), 0x6d947a)), eight([[1.75, 24], [1.6, 24.5], [.9, 25.1], [0, 25.3]], x, 0, z, GREEN, 16));
    k.add('stone', eight([[1.7, 20.4], [1.7, 21.1], [1.3, 21.2], [1.3, 23.1], [1.65, 23.3], [1.7, 24], [0, 24]], x, 0, z, W, 16)).add('glass', ...Array.from({ length: 8 }, (_, i) => block(.62, 1.6, .1, 0, 21.4, 1.3, DARK).rotateY(i * Math.PI / 4).translate(x, 0, z)));
    k.add('gold', lathe([[0, 0], [.3, 0], [.22, .8], [.32, 1.1], [.1, 1.4], [.17, 1.6], [0, 1.8]], 0xd8a84a, 8).translate(x, 25.2, z), block(1.1, .13, .13, x, 26.3, z, 0xd8a84a)); }
  // Chapel wing in the west, stair turret in the east.
  { const q: P2[] = [[-24.5, -20.4], [-7, -20.4], [-7, -9], [-24.5, -9]]; walls(k, q, 'stone', 0, 8.8, Y, (L, i) => i === 1 ? [] : spread(i === 3 ? 2 : 4, L).map((x): Win => ({ x, y: 3.6, w: 1.5, h: 3, round: true, trim: .3, bars: 1 })), { trim: W });
    k.add('stone', ...cornice(q, [[0, .12, .9], [8, .15, .3], [8.4, .5, .4]], W), ...on(q[0], q[1]).at(...[-8.2, -4.4, 0, 4.4, 8.2].flatMap(x => pil(x, .8, 0, 8, W)))).add('copper', saddle(-24.5, -7, -20.4, -9, 8.8, 13, METAL, .6, [4, 0])); }
  { const q = rect(2.6, 5.1, 22.5, -1.5); k.add('stone', prism(q, 0, 9.5, Y), ...cornice(q, [[9.1, .3, .4]], W)).add('copper', prism(outset(q, .3), 9.5, 10.8, METAL, outset(q, -1))); }
  // Terrace: solid down to the street, stairs in the middle, stone rails and lamps.
  { const D = 4.6, z1 = Z - D, S = 0xb7ae9e; for (const s of [-1, 1]) { const x0 = C + s * 2.6, x1 = C + s * 14.2, x2 = C + s * 19.5; k.add('stone', prism(s > 0 ? [[x0, z1], [x1, z1], [x1, Z], [x0, Z]] : [[x1, z1], [x0, z1], [x0, Z], [x1, Z]], -5, .02, S), block(Math.abs(x1 - x0) + .3, .3, .3, (x0 + x1) / 2, -.35, z1 - .1, W), ...balustrade([Math.min(x0, x1), z1 + .25], [Math.max(x0, x1), z1 + .25], 0, W, .8), ...balustrade([x0, z1 + .5], [x0, Z - 1.4], 0, W, .8), ...Array.from({ length: 14 }, (_, i) => block(.4, 5 - i * .34, 2, x1 + s * (i + .5) * .38, -5, Z - 1.4, S)), beamRail(x1, x2, z1 + 2.1));
      k.add('paint', ...[x0 + s * .6, x1 - s * .4].flatMap(x => [post(.09, .06, 2.4, x, 1.1, z1 + .3, IRON, 6)])).add('glass', ...[x0 + s * .6, x1 - s * .4].map(x => post(.16, .26, .5, x, 3.5, z1 + .3, 0xd8d2b8, 6))); }
    k.add('stone', ...Array.from({ length: 15 }, (_, i) => block(5, 5 - i * .33, .36, C, -5, z1 - .6 + i * .35, 0x9d958a))); }
  return k.done();
}
/** The sloping parapet beside a flight of stairs that falls away from a to b. */
function beamRail(a: number, b: number, z: number) { const s = Math.sign(b - a), L = Math.abs(b - a); return prism([[0, -.15], [L, -.15], [L, .15], [0, .15]], -.6, .95, 0xe4decf).applyMatrix4(new THREE.Matrix4().makeShear(-.88, 0, 0, 0, 0, 0)).scale(s, 1, 1).translate(a, 0, z); }

// ---- Dominicans, the Jesuits today: a brown brick front under a white gable with pilasters, a Gothic porch, and at its corner a white Baroque tower. The front looks west.
// ESTIMATED: the south and east sides.
function dominicans() {
  const k = new Kit(), B = 0xa58468, RED = 0xb27a60, W = 0xe6e1d6, TILE = 0x9c5236, X = -16.1, C = 3.3, H = 8, f = on([X, C + H], [X, C - H]), A = 14.2, blind: Win = { x: .2, y: 8.9, w: 3.7, h: 3.3 };
  skin(k, f, 'brick', 0, A, [niche(blind), { x: .2, y: .02, w: 2.5, h: 3.7, gothic: true, trim: 0, bars: 1 }], B, { glass: DARK });
  k.add('stone', ...f.at(back(blind, W), ...frame(.2, 8.6, 4.4, 3.9, W, .38), ...bands(2 * H, [[A - .25, .3, .2], [A + .05, .25, .45]], W)));
  { const half: P2[] = [[H, A], [H, A + 2.6], [7.3, A + 3], [6.6, A + 3.7], [6.1, A + 4.7], [5.9, A + 5.4], [5.9, 21], [0, 23.9]], win: Win = { x: 0, y: 16.8, w: 1.5, h: 1.9, trim: 0, bars: 2 };
    skin(k, f, 'stone', A - .02, A, [win], W, { top: whole(half), deep: .7, glass: DARK });
    k.add('stone', ...f.at(...[-1, 1].flatMap(s => [2.4, 3.9, 5.4].flatMap(x => [block(.8, 4.9, .22, s * x, A + 1.5, -.1, W), block(1.1, 1.2, .34, s * x, A + .3, -.15, W)])), ...bands(6, [[20.6, .3, .2], [21, .25, .5]], W), ...along([[6.5, 21.05], [0, 24.1], [-6.5, 21.05]], W, .34, .85), ...bands(2 * H, [[A + .3, .9, .12]], W), ...along(half.slice(1, 6), W, .25, .8), ...along(half.slice(1, 6).map(([x, y]): P2 => [-x, y]).reverse(), W, .25, .8), ...Array.from({ length: 24 }, (_, i) => block(.22, .22, .3, -5.75 + i * .5, 20.38, -.2, W)), dye(new THREE.TorusGeometry(1, .14, 5, 12, Math.PI).translate(0, 18.8, -.05), W), ...[-1, 1].map(x => block(.26, 2.6, .2, x, 16.3, -.05, W))));
    k.add('copper', post(.3, .12, .6, X + .4, 24.1, C, 0x6d9a86)); cross(k, X + .4, 24.7, C, 1.8, true); }
  // Porch: a brick arch in steps under a small dark roof.
  { const w = 4.6, y = 4.6, s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, y); s.lineTo(-w / 2, y); s.lineTo(-w / 2, 0); s.holes.push(lancet(0, .03, 3, 4)); k.add('brick', ...f.at(plate(s, .5, -1.9, RED), ...[0, 1].map(i => { const r = lancet(0, 0, 3 - i * .4, 4 - i * .25, new THREE.Shape()) as THREE.Shape; r.holes.push(lancet(0, .03, 2.6 - i * .4, 3.75 - i * .25)); return plate(r, .5, -1.4 + i * .5, i ? 0x8a4f3b : 0xb06f52); }), ...[-1, 1].map(u => block(.8, y, 1.9, u * (w / 2 - .4), 0, -.95, RED))).map(g => g.translate(0, 0, -.2)));
    k.add('tiles', ...f.at(prism(rect(w + .8, 2.6, .2, -1.1), y, y + 1.7, 0x57423a, rect(w - 1, .1, .2, -.05)))); }
  // Tower: two storeys of clustered pilasters, every cornice rises over the window in the middle.
  { const w = 8.8, x = -19.2, z = -7.2, q = rect(w, w, x, z), M = 13.4, T = 23.3, bow = (y: number, o = 0): P2[] => [[w / 2 + o, y], [2.1, y], [1.6, y + .35], [.9, y + 1], [0, y + 1.25], [-.9, y + 1], [-1.6, y + .35], [-2.1, y], [-w / 2 - o, y]];
    k.add('stone', prism(outset(q, -.42), 0, T, W));
    q.forEach((a, i) => { const g = on(a, q[(i + 1) % 4]), one: Win = { x: 0, y: 7, w: 1.75, h: 4.4, round: true }, two: Win = { x: 0, y: 15.9, w: 1.6, h: 3.5, round: true };
      skin(k, g, 'stone', 0, T, [{ ...one, open: true, trim: .2 }, { ...two, open: true, trim: .2 }, ...(i === 3 ? [{ x: -2.2, y: .02, w: 1.1, h: 2.4, round: true, trim: .18, bars: 1 } as Win] : [])], W, { trim: 0xd8d2c6, top: bow(T).slice(1, -1), glass: DARK });
      k.add('wood', ...g.at(...louvres(one.x, one.y, one.w, one.h, 0x5d3d2a), ...louvres(two.x, two.y, two.w, two.h, 0x5d3d2a)));
      k.add('stone', ...g.at(...[-1, 1].flatMap(s => [...pil(s * 3.75, .95, .9, M - 1.6, W, .42), ...pil(s * 2.65, .75, .9, M - 1.6, W, .24), ...pil(s * 3.75, .95, M + 1.6, T - 1.1, W, .42), ...pil(s * 2.65, .75, M + 1.6, T - 1.1, W, .24)]), ...bands(w, [[0, .9, .3], [M + .75, .8, .3]], W), ...along(bow(M - 1.2), W, .5, .5), ...along(bow(M - .1), W, .45, 1), ...along(bow(M + .4), 0xcfc8ba, .4, 1.5), ...along(bow(T - .9), W, .45, .55), ...along(bow(T), W, .4, 1), ...along(bow(T + .4), 0xcfc8ba, .36, 1.5), block(2.3, .22, .4, 0, 6.8, -.15, W), block(2.1, .22, .4, 0, 15.7, -.15, W),
        dye(new THREE.TorusGeometry(.72, .12, 5, 14).translate(0, 21.3, -.05), W), ...(i === 0 ? [tri(2.9, 1, 0, 3.75, .5, W), block(2.9, .3, .5, 0, 3.45, -.2, W), ...[-1.1, 1.1].map(u => block(.45, 3.5, .35, u, 0, -.15, W)), block(1.75, 3.2, .1, 0, .1, -.03, 0xc4bdb0)] : []))); });
    k.add('tiles', prism(outset(q, .7), T + .4, T + 1.5, 0x7d4a38, outset(q, -.9)), prism(outset(q, -.9), T + 1.5, 27, 0x7d4a38, rect(.3, .3, x, z))).add('copper', post(.12, .09, 1.3, x, 26.9, z, 0x6d9a86)); cross(k, x, 28.2, z, 1.9, true); }
  // Long brick nave with buttresses under one steep roof, the straight choir end with a plain gable.
  { const q: P2[] = [[X, C - H], [22.3, C - H], [22.3, C + H], [X, C + H]], E = 12.4; walls(k, q, 'brick', 0, E, RED, (L, i) => (i === 1 ? [-3.2, 3.2] : i === 0 ? [-6, 0, 6, 12] : [-13, -7.8, -2.6, 2.6, 7.8, 13]).filter(x => Math.abs(x) < L / 2 - 1).map((x): Win => ({ x, y: 4.6, w: 1.5, h: 6, gothic: true, trim: .25, bars: 1 })), { trim: 0x7f4634, skip: [3] });
    k.add('brick', ...cornice([[X + 1, C - H], q[1], q[2], [X + 1, C + H]], [[0, .15, 1.1], [E - .8, .12, .25], [E - .3, .3, .35]], 0x8b5540)).add('tiles', saddle(X + .5, 22, C - H, C + H, E, 22.6, TILE, .55));
    const e = on(q[1], q[2]); skin(k, e, 'brick', E - .02, E, [-3, 0, 3].map((x): Win => niche({ x, y: E + .8, w: 1.2, h: x ? 4.2 : 6.6, gothic: true })), RED, { top: whole([[H, E], [H, E + .9], [0, 23.4]]), deep: .6 }); k.add('stone', ...e.at(...[-3, 0, 3].map(x => back({ x, y: E + .8, w: 1.2, h: x ? 4.2 : 6.6, gothic: true }, W)))); k.add('brick', ...e.at(...along([[H, E + 1], [0, 23.7], [-H, E + 1]], 0x8b5540, .4, .8)));
    for (const x of [-15.2, -9.7, -4.5, .7, 5.9, 11.1, 16.8, 21.5]) prop(k, x, C + H, 2, 1.1, 1.3, 9.2, RED, TILE); for (const z of [C - 7.2, C, C + 7.2]) prop(k, 22.3, z, 1, 1.1, 1.3, 9.2, RED, TILE); }
  return k.done();
}

// ---- St Mary's on Ostrów Tumski: a short, very tall brick church under a steep roof. The stepped west gable is full of white blind lancets and carries a white turret.
// ESTIMATED: windows on the north side.
function saintMary() {
  const k = new Kit(), B = 0xb3785c, D = 0x8a5745, W = 0xeee8da, TILE = 0xc06a42, C = -.95, E = 10.8, R = 24.6, bay = 1.878, tops = [25.2, 23.4, 20.6, 17.4, 14.2];
  // The northern part of the front stands almost a metre proud. Bays run from the middle outwards.
  const front = (X: number, from: number, to: number, wins: Win[]) => {
    const f = on([X, C + 8.45], [X, C - 8.45]), at = Array.from({ length: to - from + 1 }, (_, i) => from + i), x0 = (from - .5) * bay, x1 = (to + .5) * bay, line = [...at].reverse().flatMap((i): P2[] => [[(i + .5) * bay, tops[Math.abs(i)]], [(i - .5) * bay, tops[Math.abs(i)]]]);
    const lances = at.map((i): Win => ({ x: i * bay, y: E + .9, w: 1.12, h: tops[Math.abs(i)] - E - 1.7, gothic: true }));
    skin(k, f, 'brick', 0, E, [...wins, ...lances.map(niche)], B, { trim: D, x0, x1, top: line, deep: .85, glass: DARK });
    k.add('stone', ...f.at(...lances.map(w => back(w, W, .3)))).add('paint', ...f.at(...lances.filter((_, i) => i % 2).map(w => block(.36, 1.1, .05, w.x, E + 2.2, .26, 0x4a3c34))));
    k.add('brick', ...f.at(...at.map(i => block(bay + .1, .22, 1.05, i * bay, tops[Math.abs(i)] - .1, .35, D)), ...[from - .5, ...at.map(i => i + .5)].filter(e => Math.abs(e) > .6).map(e => { const h = tops[Math.floor(Math.abs(e))]; return block(.5, h + 1.3 - E, .62, e * bay, E, -.05, B); }), block(x1 - x0, 1, .3, (x0 + x1) / 2, 0, -.1, D), block(x1 - x0, .3, .2, (x0 + x1) / 2, E - .2, -.08, D)));
    k.add('stone', ...f.at(...[from - .5, ...at.map(i => i + .5)].filter(e => Math.abs(e) > .6).map(e => { const h = tops[Math.floor(Math.abs(e))]; return block(.24, 1.7, .05, e * bay, h - .8, -.39, W); }))).add('paint', ...f.at(...[from - .5, ...at.map(i => i + .5)].filter(e => Math.abs(e) > .6).map(e => dye(new THREE.ConeGeometry(.42, .8, 4).rotateY(Math.PI / 4).translate(e * bay, tops[Math.floor(Math.abs(e))] + 1.7, -.05), 0x6a4032))));
    return f;
  };
  front(-9.75, -1, 4, [{ x: 1.7, y: 4.6, w: 1.25, h: 2.3, round: true, trim: .25, bars: 2 }, { x: 1.7, y: 7.9, w: .9, h: 1.9, gothic: true, trim: .2, bars: 0 }]);
  front(-9.05, -4, -2, []);
  // Turret on the top step.
  k.add('stone', eight([[.85, 24.9], [.85, 26.3], [.72, 26.4], [.72, 27.6], [1, 27.75], [1, 27.95], [0, 27.95]], -9.35, 0, C, W)).add('paint', ...Array.from({ length: 8 }, (_, i) => block(.28, .85, .05, 0, 26.6, .67, DARK).rotateY(i * Math.PI / 4).translate(-9.35, 0, C))).add('copper', eight([[1.02, 27.9], [.75, 28.3], [.3, 28.7], [.12, 29.3], [0, 29.3]], -9.35, 0, C, 0x8fae7c)); cross(k, -9.35, 29.2, C, 1.6, true);
  // Three bays and a five-sided end; between the windows stand flat ribbed buttresses.
  const q: P2[] = [[-9.2, -9.4], [4.4, -9.4], [9.4, -7.7], [12.7, -3.2], [12.7, 1.3], [9.4, 5.8], [4.4, 7.5], [-9.2, 7.5]], door: Win = { x: 4.5, y: .02, w: 1.3, h: 3.5, gothic: true, trim: .5, bars: 1 }, tall = (x: number, blind = false): Win => ({ x, y: blind ? 4.7 : 3.2, w: 1.35, h: blind ? 5.3 : 6.8, gothic: true, trim: .42, bars: 2 });
  q.forEach((a, i) => { if (i === 7) return; const f = on(a, q[(i + 1) % 8]), blind = tall(4.5, true), wins = i === 0 ? [-4.5, 0, 4.5].map(x => tall(x)) : i === 6 ? [{ ...niche(blind), trim: .42 }, door, tall(0), tall(-4.5)] : [tall(0)];
    skin(k, f, 'brick', 0, E - .5, wins, B, { trim: D, glass: DARK, deep: .5 }); if (i === 6) k.add('brick', ...f.at(back(blind, 0xa66c53, .3)));
    const ribs = i === 0 || i === 6 ? [-6.3, -2.25, 2.25, 6.3] : [-f.L / 2, f.L / 2];
    k.add('brick', ...f.at(...ribs.flatMap(x => [block(1.35, E - .7, .35, x, 0, -.15, B), ...[-.5, 0, .5].map(u => dye(new THREE.CylinderGeometry(.11, .11, E - 1.4, 5).translate(x + u, (E - 1.4) / 2 + .4, -.38), D)), block(1.5, .3, .5, x, 5.2, -.2, D), block(1.5, .3, .5, x, E - 1, -.2, D)]), block(f.L, .9, .3, 0, 0, -.12, D), ...wins.filter(w => w.y > 1).map(w => prism(rect(2.1, .5, w.x, -.12), w.y - .45, w.y, D, rect(2.1, .1, w.x, .1)))));
    k.add('stone', ...f.at(block(f.L + .2, .55, .3, 0, E - .55, .05, W))); });
  k.add('brick', prism(outset(q, -.52), 0, E - .1, B));
  // Roof: a sharp ridge that falls over the five-sided end.
  { const o = outset(q, .55), m = C, r0: P2 = [-9.1, m - .04], r1: P2 = [5.2, m - .04], r2: P2 = [5.2, m + .04], r3: P2 = [-9.1, m + .04]; o[0] = [-9.1, o[0][1]]; o[7] = [-9.1, o[7][1]]; k.add('tiles', prism(o, E, R, TILE, [r0, r1, r1, r1, r2, r2, r2, r3]), ...along([[-9, R + .15], [5.4, R + .15]], 0x9c5236, .3, .35).map(g => g.translate(0, 0, m + .17))); }
  return k.done();
}

// ---- St Margaret's in Śródka: brick, a stepped gable with white blind niches, a stout block with one belfry window in front of it, low chapels north and south.
// ESTIMATED: the height of the chapels, the choir windows, the side towards the north.
function saintMargaret() {
  const k = new Kit(), B = 0xb07b62, D = 0x865748, W = 0xe9e3d6, P = 0xddd2bd, TILE = 0xb3623f, C = 1.45, X = -10, H = 6.25, E = 9.6, f = on([X, C + H], [X, C - H]);
  // Ten steps on each side of the top.
  const n = 8, half: P2[] = [[H, E], ...Array.from({ length: n }, (_, i): P2[] => [[H - i * H / (n + .5), E + 1.2 + i * 1.18], [H - (i + 1) * H / (n + .5), E + 1.2 + i * 1.18]]).flat(), [H - n * H / (n + .5), 20.3]], top = whole(half);
  const lances: Win[] = [[0, 9.2], [1.75, 6.4], [3.35, 4.3], [4.8, 2.2]].flatMap(([x, h]) => (x ? [-x, x] : [0]).map((u): Win => ({ x: u, y: E + .3, w: x ? 1.1 : 1.3, h, gothic: true })));
  skin(k, f, 'brick', 0, E, lances.map(niche), B, { top, deep: .8 });
  k.add('stone', ...f.at(...lances.map(w => back(w, W, .3)), block(2 * H - .6, .7, .06, 0, E - .5, -.02, W))).add('brick', ...f.at(...Array.from({ length: n }, (_, i) => [-1, 1].map(s => block(H / (n + .5) + .16, .2, 1, s * (H - (i + .5) * H / (n + .5)), E + 1.15 + i * 1.18, .35, D))).flat(), block(.95, .2, 1, 0, 20.25, .35, D))).add('paint', ...f.at(block(.45, 1.2, .05, 0, 16.9, .25, 0x3b302b)));
  cross(k, X + .4, 20.4, C, 1.6, true);
  // The block in front, its corners held by slanting buttresses.
  { const q: P2[] = [[-14.9, -2.4], [X, -2.4], [X, 5.3], [-14.9, 5.3]], h = 13; walls(k, q, 'brick', 0, h, B, (_, i) => i === 1 ? [] : [{ x: 0, y: 9.4, w: 1.1, h: 2.3, round: true, trim: .2, bars: 0 }, ...(i === 3 ? [{ x: 0, y: .02, w: 1.9, h: 3.4, gothic: true, trim: .4, bars: 1 } as Win] : [])], { trim: D });
    k.add('brick', ...cornice(q, [[0, .12, .8], [h - .3, .18, .3]], D)).add('tiles', prism(outset(q, .3), h, h + .9, 0x8c4d36, [[-13.4, -.6], [X, -.6], [X, 3.5], [-13.4, 3.5]]));
    prop(k, -14.6, -2.1, 3.5, 1.3, 2, 11, B, TILE); prop(k, -14.6, 5, 2.5, 1.3, 2, 11, B, TILE);
    for (const [z0, z1] of [[-4.6, -2.4], [5.3, 7.5]]) { const r: P2[] = [[-13.6, z0], [X, z0], [X, z1], [-13.6, z1]], s = z0 < 0; k.add('stone', prism(r, 0, 3, P)).add('tiles', prism(outset(r, .3), 3, 5.4, TILE, s ? [[-13.6, z1 - .1], [X, z1 - .1], [X, z1], [-13.6, z1]] : [[-13.6, z0], [X, z0], [X, z0 + .1], [-13.6, z0 + .1]])).add('glass', block(.9, 1.1, .08, -11.8, 1.2, s ? z0 : z1, DARK)); } }
  // Nave and three-sided choir under one roof.
  { const q: P2[] = [[X, C - H], [13.4, C - H], [16.3, -1.9], [16.3, 3.3], [13.4, C + H], [X, C + H]], w = (x: number): Win => ({ x, y: 3.4, w: 1.5, h: 4.6, round: true, trim: .28, bars: 2 });
    walls(k, q, 'brick', 0, E, B, (_, i) => i === 0 ? [w(-8.5)] : i === 4 ? [w(8), w(-6), w(-10)] : [w(0)], { trim: W, skip: [5] }); k.add('stone', ...cornice([[X + .9, C - H], ...q.slice(1, 5), [X + .9, C + H]], [[E - .6, .1, .3], [E - .3, .35, .3]], P)).add('brick', ...cornice([[X + .9, C - H], ...q.slice(1, 5), [X + .9, C + H]], [[0, .15, .8]], D));
    const o = outset(q, .55), a: P2 = [X + .5, C - .05], b: P2 = [9.5, C - .05], c: P2 = [9.5, C + .05], e: P2 = [X + .5, C + .05]; o[0] = [X + .5, o[0][1]]; o[5] = [X + .5, o[5][1]]; k.add('tiles', prism(o, E, 19.2, TILE, [a, b, b, c, c, e]));
    for (const [x, z, t] of [[X + .3, C - H + .3, 3.5], [X + .3, C + H - .3, 2.5], [8, C + H, 2], [12.9, C + H, 2], [13.4, C - H, .4], [16.2, -1.9, .8], [16.2, 3.3, 1.2], [13.5, C + H, 1.6]]) prop(k, x, z, t, 1, 1.4, 7, B, TILE); }
  // Chapels: the long one with the sacristy in the north, the short one in the south.
  { const a: P2[] = [[-3.9, -12.6], [14, -12.6], [13.6, -4.8], [-3.9, -4.8]], b: P2[] = [[-3.1, 7.6], [4.3, 7.6], [4.4, 12.2], [-3.1, 12.2]], w = (x: number): Win => ({ x, y: 2.6, w: 1.3, h: 2.9, round: true, trim: .25, bars: 1 });
    walls(k, a, 'stone', 0, 6.6, P, (L, i) => i === 0 ? spread(4, L).map(w) : [w(0)], { trim: W, skip: [2] }); walls(k, b, 'stone', 0, 7, P, () => [w(0)], { trim: W, skip: [0] });
    k.add('stone', ...cornice(a, [[0, .1, .7], [6.2, .3, .4]], W), ...cornice(b, [[0, .1, .7], [6.6, .3, .4]], W)).add('tiles', saddle(-3.9, 13.9, -12.6, -4.6, 6.6, 11.6, TILE, .5, [3, 3]), saddleZ(-3.1, 4.35, 2, 12.2, 7, 12.6, TILE, .5, [0, .02])); skin(k, on(b[2], b[3]), 'stone', 6.98, 7, [], P, { top: [[3.7, 7], [0, 12.6], [-3.7, 7]] }); }
  return k.done();
}

const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Kościół Franciszkanów', lat: 52.408293, lon: 16.931005, look: 8, build: franciscans, move: night(0xffd29a, .5, 22) },
  { name: 'Kościół Dominikanów', lat: 52.409644, lon: 16.937158, look: 9.4, build: dominicans, move: night(0xffdcb0, .5, 20) },
  { name: 'Kościół NMP na Ostrowie Tumskim', lat: 52.411092, lon: 16.947087, look: -24.5, build: saintMary, move: night(0xffc890, .5, 20) },
  { name: 'Kościół św. Małgorzaty', lat: 52.411237, lon: 16.954329, look: 7.6, build: saintMargaret, move: night(0xffcf98, .45, 16) },
] satisfies Landmark[];
