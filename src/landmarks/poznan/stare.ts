import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, shine } from '../kit';
import { balustrade, block, cornice, dye, face, Kit, lathe, outset, plate, prism, steps, wall, type P2, type Win } from './kit';

// Old sights around the Old Market. They are drawn in map axes (look 0), corner by corner after OpenStreetMap, so they need no turning.
// Eaves and ridges of the college, the museum and the Górka palace: the city's own 3D model (GEOPOZ, CC BY 4.0). ESTIMATED from photos: the rest.
export type G = THREE.BufferGeometry;
export type Skin = 'ashlar' | 'stone' | 'brick' | 'concrete';
/** A front from a to b, seen from outside b is on the left. Parts made facing north are put there. */
export function on(a: P2, b: P2) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 2), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
  return { L, at: (...g: G[]) => face(g, q, x, z) };
}
type Front = ReturnType<typeof on>;
/** The game's own windows on one front only. */
export const plainFront = (f: Facade, a: P2, b: P2, y0: number, y1: number, o: Parameters<Facade['ring']>[3]) => f.ring([a, b, [(a[0] + b[0]) / 2 - (b[1] - a[1]) * .1, (a[1] + b[1]) / 2 + (b[0] - a[0]) * .1]], y0, y1, { ...o, skip: [1, 2] });
/** Windows and wall of a front, sorted into the kit. */
export function skin(k: Kit, f: Front, what: Skin, y0: number, y1: number, wins: Win[], c: number, o: { trim?: number; top?: P2[]; deep?: number; glass?: number; x0?: number; x1?: number } = {}) {
  const w = wall(o.x0 ?? -f.L / 2, o.x1 ?? f.L / 2, y0, y1, wins, c, { deep: .4, ...o });
  k.add(what, ...f.at(...w.stone)); if (w.frames.length) k.add('stone', ...f.at(...w.frames)); if (w.glass.length) k.add('glass', ...f.at(...w.glass)); if (w.wood.length) k.add('wood', ...f.at(...w.wood));
}
export const spread = (n: number, L: number) => Array.from({ length: n }, (_, i) => (i + .5) * L / n - L / 2);
/** A roof over four corners that climbs to a ridge from r to s. The first corner is next to r, the second next to s. */
export const ridge = (p: P2[], y0: number, y1: number, r: P2, s: P2, c: number) => prism(p, y0, y1, c, [r, s, [s[0] + .06, s[1] + .06], [r[0] + .06, r[1] + .06]]);
/** Outline of a curled gable, from its right foot over the top to the left one, w wide and h high. */
export const curls = (w: number, y: number, h: number): P2[] => {
  const half: P2[] = [[.5, 0], [.5, .05], [.46, .1], [.41, .2], [.38, .34], [.34, .42], [.34, .5], [.29, .52], [.26, .62], [.2, .7], [.17, .74], [.17, .86], [.13, .89], [.07, .97]];
  return [...half, [0, 1] as P2, ...half.map(([u, v]): P2 => [-u, v]).reverse()].map(([u, v]): P2 => [u * w, y + v * h]);
};
/** Stucco moulding along a line of points on a front. */
export const along = (p: P2[], c: number, wide = .4, deep = .35) => p.slice(1).map((b, i) => { const a = p[i]; return block(Math.hypot(b[0] - a[0], b[1] - a[1]) + wide * .6, wide, deep, 0, -wide / 2, -deep / 2, c).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); });
/** A low triangle over a window or door. */
export function tri(w: number, h: number, x: number, y: number, deep: number, c: number) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); return plate(s, deep, -deep, c).translate(x, y, 0); }

// ---- The former Jesuit college, city hall today: rose and white, four storeys around a court, green roofs, curled gables to the square.
const COLLEGE: Record<'north' | 'west' | 'long' | 'head' | 'porch', P2[]> = {
  north: [[10.4, -43.4], [43.6, -55.2], [48, -40.6], [23.2, -30.4]],
  west: [[5.4, -41], [10.4, -43.4], [23.2, -30.4], [31.6, 6], [13.7, -6.8]],
  long: [[-38, 15.6], [9.6, .9], [31.6, 6], [33.1, 11.4], [-28.5, 29.2]],
  head: [[-62.2, 12.4], [-39.4, 10.7], [-38, 15.6], [-28.5, 29.2], [-54.8, 39.5]],
  porch: [[-24.9, -.6], [-10.7, -5], [-6.7, 6], [-21.2, 10.6]],
};
const EAST: P2[][] = [[[34, -35], [48, -40.6], [60, 11], [49.6, 11], [50.5, .1], [31.6, 6], [29.4, -5.3], [41.8, -9]], [[46.4, 11.6], [60.4, 10.7], [63.3, 54], [52.4, 54.8], [51.6, 41.6], [47.3, 41.6]]];
function college() {
  const k = new Kit(), W = 0xdccfc9, RED = 0xb85a5c, COP = 0x68917d, SLATE = 0x75706b, EAVE = 20.2, TOP = 30;
  /** One front: rose wall, white pilasters, white field around each window. low: what the ground floor has. */
  const front = (a: P2, b: P2, n: number, low: 'arch' | 'window', o: { blind?: number[]; pass?: number; to?: number } = {}) => {
    const f = on(a, b), xs = spread(n, f.L), wins: Win[] = [], g: G[] = [], dark: G[] = [], bay = f.L / n, h = o.to ?? EAVE;
    xs.forEach((x, i) => {
      const blind = o.blind?.includes(i);
      if (i === o.pass) wins.push({ x, y: .02, w: 2.7, h: 4.3, round: true, open: true, trim: .4 });
      else if (low === 'arch') wins.push({ x, y: .4, w: 2, h: 3.7, round: true, trim: .38, bars: 1 }); else wins.push({ x, y: 1.9, w: 1.35, h: 2.4, trim: .32, bars: 1 });
      for (const [y, hh] of [[6.6, 2.5], [11.5, 2.4], [16.3, 1.6]]) {
        if (blind) dark.push(block(1.5, hh, .1, x, y, -.02, W)); else wins.push({ x, y, w: 1.3, h: hh, trim: .3, bars: 1 });
        g.push(block(2.1, .24, .3, x, y - .5, -.12, W), block(1.9, y > 16 ? .5 : 1.1, .12, x, y - (y > 16 ? 1 : 1.6), -.03, W));
        if (y < 16) g.push(tri(2.3, .55, x, y + hh + .32, .3, W), block(2.3, .16, .34, x, y + hh + .24, -.14, W));
      }
    });
    for (let i = 0; i <= n; i++) { const x = THREE.MathUtils.clamp(-f.L / 2 + i * bay, -f.L / 2 + .5, f.L / 2 - .5); g.push(block(1, h - .8, .3, x, .4, -.12, W), block(1.25, .5, .44, x, 9.9, -.16, W), block(1.25, .5, .44, x, h - .9, -.16, W)); }
    g.push(...[[.0, .9, .28], [5, .35, .4], [10.4, .45, .5], [h - .4, .3, .5], [h - .1, .3, .85]].flatMap(([y, d, out]) => y || o.pass === undefined ? [block(f.L + .2, d, out, 0, y, -out / 2 + .1, W)] : xs.filter((_, i) => i !== o.pass).map(x => block(bay, d, out, x, y, -out / 2 + .1, W))));
    skin(k, f, 'stone', 0, h, wins, RED, { trim: W }); k.add('stone', ...f.at(...g, ...dark));
    return f;
  };
  // To Plac Kolegiacki: the long side with a gable at its west end, the narrow side with the great gable.
  const N0: P2 = [5.4, -41], N1: P2 = [43.6, -55.2], N2: P2 = [48, -40.6];
  const n = front(N0, N1, 11, 'window'), e = front(N1, N2, 5, 'window', { blind: [0, 1] });
  for (const [f, w, x, h, m] of [[e, 14.6, 0, 12.6, 1.6], [n, 14.6, -n.L / 2 + 7.4, 11.6, 1.8]] as [Front, number, number, number, number][]) {
    const line = curls(w, EAVE, h), to = (p: P2[]): P2[] => p.map(([u, v]) => [u + x, v]);
    skin(k, f, 'stone', EAVE - .02, EAVE, [...[-m, m].map((u): Win => ({ x: u + x, y: EAVE + 1.4, w: 1.2, h: 2.2, trim: .3, bars: 1 })), { x, y: EAVE + 7.6, w: 1, h: 1.7, trim: .25, bars: 1 }], RED, { trim: W, x0: x - w / 2, x1: x + w / 2, top: to(line) });
    k.add('stone', ...f.at(...along(to(line), W, .5, .7), block(w * .72, .4, .5, x, EAVE + h * .5, -.2, W), ...[-.33, -.12, .12, .33].map(u => block(.7, h * .46, .28, x + u * w * .86, EAVE + .2, -.1, W)), ...[-.15, .15].map(u => block(.55, h * .34, .28, x + u * w, EAVE + h * .52, -.1, W)), ...[-m, m].map(u => tri(2.2, .7, x + u, EAVE + 4, .3, W))));
  }
  // The court towards the parish church: arcades below, windows above, a small tower in the corner, the porch with its terrace.
  front([13.7, -6.8], [5.4, -41], 9, 'arch');
  front([-38, 15.6], [9.6, .9], 12, 'arch', { pass: 10 });
  front([-62.2, 12.4], [-39.4, 11], 6, 'window');
  front([33.1, 11.4], [-28.5, 29.2], 15, 'arch', { pass: 5 }); 
  const plain = new Facade(); for (const [a, b] of [[[48, -40.6], [23.2, -30.4]], [[23.2, -30.4], [31.6, 6]], [[-54.8, 39.5], [-62.2, 12.4]], [[-28.5, 29.2], [-54.8, 39.5]]] as P2[][]) plainFront(plain, a, b, 0, EAVE, { style: 'plaster', colour: 0xc58f8b, bay: 3.6, floor: 5 });
  { const ring: P2[] = [[8.4, -4.8], [13.4, -6.4], [14.6, -1.4], [9.6, .2]]; k.add('stone', prism(ring, 0, 23.6, RED), ...cornice(ring, [[0, .25, .9], [5, .3, .35], [10.4, .35, .45], [19.8, .4, .5], [23.2, .35, .3], [23.5, .6, .35]], W), ...ring.map(([x, z]) => block(1.1, 23, 1.1, x + (11.5 - x) * .12, .3, z + (-3.1 - z) * .12, W)));
    k.add('stone', ...[[ring[0], ring[1]], [ring[3], ring[0]]].flatMap(([a, b]) => on(a, b).at(...[6.4, 11.4, 16, 20.4].map(y => block(1.7, 2.6, .2, 0, y, -.06, W))))).add('copper', prism(outset(ring, .6), 23.8, 27, COP, outset(ring, -2)), lathe([[.5, 0], [.55, .5], [.25, .9], [.4, 1.4], [.1, 2], [.04, 3.2], [0, 3.2]], COP, 10).translate(11.5, 26.8, -3.1)); }
  { const [a, b, c, d] = COLLEGE.porch, H = 12.2, f = on(a, b), xs = spread(3, f.L); k.add('stone', prism(outset(COLLEGE.porch, -.45), 0, H, W), ...cornice(COLLEGE.porch, [[H - 1.3, .1, .4], [H - .5, .35, .4], [H - .1, .7, .35]], W));
    skin(k, f, 'stone', 0, H, [...xs.map((x): Win => ({ x, y: 6.2, w: 1.5, h: 2.7, trim: .4, bars: 1 })), { x: 0, y: .9, w: 2.2, h: 3.7, trim: .4, bars: 1, }, ...[xs[0], xs[2]].map((x): Win => ({ x, y: .5, w: 2, h: 3.6, round: true, trim: .35, bars: 1 }))], W, { trim: 0xe6ddd6, glass: 0x33302f });
    k.add('stone', ...f.at(...xs.flatMap(x => [-1.25, 1.25].map(s => block(.5, 5.6, .1, x + s, 4.9, -.03, RED))), ...xs.map(x => dye(new THREE.CylinderGeometry(.5, .5, .2, 14).rotateX(Math.PI / 2).translate(x, 10.1, -.08), RED)), ...[...xs.map(x => x - f.L / 6), f.L / 2].map(x => block(.95, H - .6, .4, THREE.MathUtils.clamp(x, -f.L / 2 + .5, f.L / 2 - .5), .3, -.18, W)), ...steps(4.4, .9, 5, .4, 0x9b938a)));
    for (const [p, q] of [[b, c], [d, a]]) { const s = on(p, q), us = spread(3, s.L); skin(k, s, 'stone', 0, H, us.flatMap((x): Win[] => [{ x, y: 6.2, w: 1.2, h: 2.7, trim: .3, bars: 1 }, { x, y: .6, w: 1.6, h: 3.4, round: true, trim: .3, bars: 1 }]), W, { trim: 0xe6ddd6 }); }
    k.add('stone', ...balustrade(a, b, H + .25, W, .6), ...balustrade(b, c, H + .25, W, .6), ...balustrade(d, a, H + .25, W, .6), ...[a, b].map(([x, z]) => lathe([[0, 0], [.5, 0], [.3, .5], [1, 1], [1.1, 1.25], [0, 1.3]], 0x9c948a, 14).translate(x, H + 1.5, z))); }
  // Bodies behind the fronts. The passage under the long wing stays open.
  const cut = ([a, b]: [P2, P2], t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A: [P2, P2] = [[-38, 15.6], [9.6, .9]], D: [P2, P2] = [[-28.5, 29.2], [33.1, 11.4]];
  // ground floor of the long wing in two pieces, left and right of the arch
  k.add('stone', prism(outset([A[0], cut(A, .845), cut(D, .597), D[0]], -.42), 0, 5, RED), prism(outset([cut(A, .905), A[1], [31.6, 6], D[1], cut(D, .67)], -.42), 0, 5, RED), ...[COLLEGE.north, COLLEGE.head, COLLEGE.west].map(p => prism(outset(p, -.42), 0, EAVE, RED)), prism(outset(COLLEGE.long, -.42), 5, EAVE, RED), prism([cut(A, .842), cut(A, .848), cut(D, .6), cut(D, .594)], 0, 5, W), prism([cut(A, .902), cut(A, .908), cut(D, .673), cut(D, .667)], 0, 5, W));
  const roof = (p: P2[], r: P2, s: P2) => ridge(outset(p, .7), EAVE + .1, TOP, r, s, COP);
  k.add('copper', ridge([[9, -43.7], [43, -55.7], [47.6, -40], [23, -29.6]], EAVE + .1, TOP, [17, -37], [45.3, -47.8], COP), ridge([[4.9, -40.4], [13.1, 1], [32, 6], [19.9, -45.9]], EAVE + .1, TOP, [12.6, -42.9], [22.2, 1], COP), roof([[-38, 15.6], [31, -5], [33.1, 11.4], [-28.5, 29.2]], [-46, 24.6], [23, 3]), roof([[-62.2, 12.4], [-54.8, 39.5], [-28.5, 29.2], [-39.4, 10.7]], [-51, 11.9], [-46.4, 27]));
  // Round dormers low on the slopes, broad chimneys near the ridge.
  const dormers = (a: P2, b: P2, m: number, big = false) => { const f = on(a, b), g: G[] = [], w: G[] = [], s: G[] = []; for (const x of spread(m, f.L)) { const r = big ? .75 : .95, z = 1.5, y = EAVE + 1.9; g.push(dye(new THREE.CylinderGeometry(r + .25, r + .25, 2.6, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI).scale(1, big ? 1 : .8, 1).translate(x, y + (big ? .9 : 0), z + .9), 0x3c4542)); if (big) g.push(block(2 * r + .5, 1.1, 2.6, x, y - .2, z + .9, 0x3c4542)); w.push(dye(new THREE.CircleGeometry(r * .8, 10, Math.PI, Math.PI).rotateX(Math.PI).scale(1, big ? 1 : .8, 1).translate(x, y + (big ? .9 : .05), z - .43), 0x9fb0b4)); if (big) w.push(block(1.2, .9, .05, x, y, z - .43, 0x9fb0b4)); } k.add('copper', ...f.at(...g)).add('glass', ...f.at(...w)); if (s.length) k.add('stone', ...s); };
  dormers([22, -47.6], [43, -55], 5, true); dormers([13.7, -6.8], [6, -38], 4); dormers([-36, 15], [8, 1.4], 7, true); dormers([31, 12], [-27, 28.8], 8, true);
  k.add('stone', ...([[34, -44, 1.6, 1], [26, -41, 2.2, 1], [14.6, -31, 1.4, 1], [17, -20, 1.4, 1], [18.6, -14, 1.2, 1], [12, 5, 2, 1.2], [3, 7.7, 1.4, 1.2], [-8, 11, 2.4, 1.2], [-16, 13.6, 1.2, 1.2], [-22, 15.4, 1.6, 1.2], [-34, 19, 2.4, 1.2], [-50, 21, 2, 1.2]] as number[][]).map(([x, z, w, d]) => block(w, 6.6, d, x, 24.6, z, SLATE)));
  // The low wings by the street in the east.
  EAST.forEach((p, i) => { const h = i ? 13.6 : 9.6; plain.ring(p, 0, h, { style: 'plaster', colour: i ? 0xd9c7ae : 0xc58f8b, bay: 3.4, floor: 4.4 }); k.add('stone', ...cornice(p, [[h - .3, .3, .4]], W)).add('tiles', prism(outset(p, .4), h + .1, h + 3.4, 0x9a4f3b, outset(p, -3))); });
  return k.done(plain.mesh());
}

const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Kolegium Jezuickie', lat: 52.40603, lon: 16.935158, look: 0, build: college, move: night(0xffd9b0, .5, 22) },
] satisfies Landmark[];
