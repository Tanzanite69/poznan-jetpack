import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, shine } from '../kit';
import streets from './ulice';
import { balustrade, block, column, cornice, dye, face, group, Kit, lathe, outset, plate, post, prism, rect, steps, wall, type P2, type Win } from './kit';

// Old sights around the Old Market. Outlines and bearings follow OpenStreetMap corner by corner. The college is drawn in map axes, so it needs no turning.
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
  head: [[-62.2, 12.4], [-45.5, 8.2], [-44.5, 12.4], [-39.4, 10.7], [-38, 15.6], [-28.5, 29.2], [-54.8, 39.5]],
  porch: [[-24.9, -.6], [-10.7, -5], [-6.7, 6], [-21.2, 10.6]],
};
const EAST: P2[][] = [[[34, -35], [48, -40.6], [55.4, -13.3], [58.8, -2.8], [60.2, 10.8], [49.6, 11], [50.5, .1], [31.6, 6], [29.4, -5.3], [41.8, -9]], [[46.4, 11.6], [60.4, 10.7], [63.3, 54], [52.4, 54.8], [51.6, 41.6], [47.3, 41.6]]];
/** The southern low wing as on the map, with the notch of its yard. */
const YARD: P2[] = [[46.5, 11.8], [60.4, 10.7], [63.3, 54], [52.4, 54.8], [51.6, 46.7], [53.1, 46.7], [52.7, 41.6], [47.3, 41.6], [46.2, 24.9], [51.3, 24.5], [50.9, 19.8], [47.3, 19.8]];
function college() {
  const k = new Kit(), W = 0xe9dcd5, RED = 0xd07d78, COP = 0x7a9f8a, SLATE = 0x75706b, EAVE = 20.2, TOP = 30;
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
  front([-62.2, 12.4], [-45.5, 8.2], 4, 'window'); front([-44.5, 12.4], [-39.4, 10.9], 1, 'window');
  // A low link to the house in the north. ESTIMATED, only its outline is known.
  { const p: P2[] = [[-62.8, 6.7], [-47.1, 2.7], [-45.4, 8.4], [-62, 12.6]]; k.add('stone', prism(p, 0, 4.6, RED), ...cornice(p, [[0, .1, .9], [4.4, .25, .4]], W)); }
  front([33.1, 11.4], [-28.5, 29.2], 15, 'arch', { pass: 5 }); 
  const plain = new Facade(); for (const [a, b] of [[[-45.5, 8.2], [-44.5, 12.4]], [[48, -40.6], [23.2, -30.4]], [[23.2, -30.4], [31.6, 6]], [[-54.8, 39.5], [-62.2, 12.4]], [[-28.5, 29.2], [-54.8, 39.5]]] as P2[][]) plainFront(plain, a, b, 0, EAVE, { style: 'plaster', colour: 0xc58f8b, bay: 3.6, floor: 5 });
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
  k.add('copper', ridge([[9, -43.7], [43, -55.7], [47.6, -40], [23, -29.6]], EAVE + .1, TOP, [17, -37], [45.3, -47.8], COP), ridge([[4.9, -40.4], [13.1, 1], [32, 6], [19.9, -45.9]], EAVE + .1, TOP, [12.6, -42.9], [22.2, 1], COP), roof([[-43.4, 17.2], [31, -5], [33.1, 11.4], [-34, 30.8]], [-48.6, 25.4], [23, 3]), roof([[-62.2, 12.4], [-54.8, 39.5], [-28.5, 29.2], [-45.4, 8.3]], [-53.4, 12.7], [-49, 28]), prism([[-45.4, 11.9], [-39.2, 10], [-37, 16], [-41.5, 20]], EAVE + .1, 28.6, COP, [[-44, 17.4], [-43.9, 17.3], [-43.8, 17.4], [-43.9, 17.5]]));
  // Round dormers low on the slopes, broad chimneys near the ridge.
  const dormers = (a: P2, b: P2, m: number, big = false) => { const f = on(a, b), g: G[] = [], w: G[] = [], s: G[] = []; for (const x of spread(m, f.L)) { const r = big ? 1 : 1.7, z = 1.3, y = EAVE + 1.9; g.push(dye(new THREE.CylinderGeometry(r + .25, r + .25, 2.6, 8, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI).scale(1, big ? 1 : .55, 1).translate(x, y + (big ? .9 : 0), z + .9), 0x3c4542)); if (big) g.push(block(2 * r + .5, 1.1, 2.6, x, y - .2, z + .9, 0x3c4542)); w.push(dye(new THREE.CircleGeometry(r * .8, 10, Math.PI, Math.PI).rotateX(Math.PI).scale(1, big ? 1 : .55, 1).translate(x, y + (big ? .9 : .05), z - .43), 0x9fb0b4)); if (big) w.push(block(1.6, .9, .05, x, y, z - .43, 0x9fb0b4)); } k.add('copper', ...f.at(...g)).add('glass', ...f.at(...w)); if (s.length) k.add('stone', ...s); };
  dormers([22, -47.6], [43, -55], 5, true); dormers([13.7, -6.8], [6, -38], 4); dormers([-36, 15], [8, 1.4], 7, true); dormers([31, 12], [-27, 28.8], 8, true);
  k.add('stone', ...([[34, -44, 1.6, 1], [26, -41, 2.2, 1], [14.6, -31, 1.4, 1], [17, -20, 1.4, 1], [18.6, -14, 1.2, 1], [12, 5, 2, 1.2], [3, 7.7, 1.4, 1.2], [-8, 11, 2.4, 1.2], [-16, 13.6, 1.2, 1.2], [-22, 15.4, 1.6, 1.2], [-34, 19, 2.4, 1.2], [-50, 21, 2, 1.2]] as number[][]).map(([x, z, w, d]) => block(w, 6.6, d, x, 24.6, z, SLATE)));
  // The low wings by the street in the east.
  EAST.forEach((p, i) => { const h = i ? 13.6 : 9.6; plain.ring(i ? YARD : p, 0, h, { style: 'plaster', colour: i ? 0xd9c7ae : 0xc58f8b, bay: 3.4, floor: 4.4 }); k.add('stone', ...cornice(p, [[h - .3, .3, .4]], W)).add('tiles', prism(outset(p, .4), h + .1, h + 3.4, 0x9a4f3b, outset(p, -3))); });
  return k.done(plain.mesh());
}

// ---- Bernardine church: a yellow front with two orders of pilasters, two tall open-work green spires of different height, a green roof behind.
/** A figure in a niche with a small gable above, on a front. */
const saint = (x: number, y: number, h: number, w: number, c: number, s = .5): G[] => [block(1.5, h + .5, .06, x, y - .2, -.03, 0x8d8272), ...[-.85, .85].map(u => block(.22, h + .5, .3, x + u, y - .2, -.12, c)), block(2.1, .25, .5, x, y - .45, -.2, c), tri(2.3, .6, x, y + h + .5, .42, c), block(2.2, .2, .45, x, y + h + .32, -.18, c), lathe([[0, 0], [s * .8, 0], [s * .62, h * .5], [s * .75, h * .7], [s * .3, h * .78], [s * .38, h * .88], [0, h * .97]], w, 7).translate(x, y, -.32)];
/** A spire in storeys: swelling hood, open lantern, again a hood, a small lantern, an onion, ball and cross. The heights follow the photo. */
function openSpire(k: Kit, x: number, z: number, y: number, r: number, h: number, c: number) {
  const t = Math.PI / 8, L = (l: P2[], a = c) => lathe(l.map(([u, v]): P2 => [u * r, v * h]), a, 8).rotateY(t).translate(x, y, z), dark = 0x2c4540;
  k.add('copper', L([[1.04, 0], [1.12, .012], [1.06, .03], [.98, .045], [1.08, .06], [1.04, .085], [.84, .115], [.77, .14], [.82, .145], [.82, .155], [.72, .16], [.72, .185], [0, .185]]),
    L([[0, .295], [.74, .295], [.8, .305], [.8, .345], [.86, .35], [.8, .375], [.6, .405], [.5, .44], [.55, .445], [.55, .455], [.46, .46], [.46, .475], [0, .475]]),
    L([[0, .565], [.48, .565], [.53, .575], [.53, .6], [.57, .605], [.5, .635], [.3, .66], [.2, .69], [.16, .715], [.32, .735], [.36, .755], [.28, .78], [.1, .8], [.05, .85], [.03, .88], [0, .88]]));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t, u = Math.sin(a), v = Math.cos(a); k.add('copper', post(.1 * r, .1 * r, .11 * h, x + u * r * .66, y + .185 * h, z + v * r * .66, c, 5), post(.07 * r, .07 * r, .09 * h, x + u * r * .42, y + .475 * h, z + v * r * .42, c, 5), block(.3, .02 * h, .3, x + u * r * .74, y + .32 * h, z + v * r * .74, dark)); }
  k.add('gold', dye(new THREE.SphereGeometry(.09 * r, 8, 6).translate(x, y + .885 * h, z), 0x4b4a42)); k.add('paint', block(.13, .11 * h, .13, x, y + .89 * h, z, 0x2f302e), block(.13, .13, 1.5, x, y + .95 * h, z, 0x2f302e), ...[-1, 1].map(s => block(.09, 1.1, .09, 0, -.55, 0, 0x2f302e).rotateX(s * .8).translate(x, y + .95 * h, z)));
}
function bernardine() {
  const k = new Kit(), Y = 0xe8c396, W = 0xe8dfcc, COP = 0x55897a, ROOF = 0x7fa892, X = -33.4, C = -6.5, H = 12.35, f = on([X, C + H], [X, C - H]), A = 13.4, B = 25;
  // Lower and upper order. From the outside the left tower stands in the north.
  const door: Win = { x: 1, y: 0, w: 1.9, h: 3.3, trim: .3 }, wins: Win[] = [door, { x: 1, y: 5.4, w: 1.9, h: 1.7, trim: .3 }, { x: -2, y: .5, w: 1.3, h: 2.2, trim: .15 }, ...[-8, 8].map((x): Win => ({ x, y: 4.2, w: 1.4, h: 2.1, trim: .35 })), { x: 0, y: 17.4, w: 1.7, h: 4, trim: .45, bars: 3 }, ...[-8, 8].map((x): Win => ({ x, y: 17.2, w: 1.7, h: 5.4, round: true, trim: .5, bars: 2 }))];
  skin(k, f, 'stone', 0, 27, wins.map(w => ({ bars: 1, ...w, x: w.x === 1 ? 0 : w.x })), Y, { trim: W, glass: 0x232c33 });
  const pil = (x: number, w: number, y0: number, y1: number, out = .35) => [block(w, y1 - y0, out, x, y0, -out / 2, W), block(w + .3, .55, out + .2, x, y0, -out / 2, W), block(w + .35, .9, out + .22, x, y1 - 1, -out / 2, W)];
  k.add('stone', ...f.at(block(.9, 3.4, .22, -11.9, 0, -.1, W), ...[[-9, 5.6], [-4, 2.4], [4.2, 5.6], [10, 4.6]].map(([x, w]) => block(w, 3.4, .2, x, 0, -.1, W)), block(H * 2, .35, .5, 0, 3.4, -.2, W), block(3.4, .3, 1.1, 0, 4.6, -.5, W), tri(3, .8, 0, 7.4, .45, W),
    ...[-11.5, -10.3, 10.3, 11.5, -5.3, -4.1, 4.1, 5.3].flatMap(x => [...pil(x, .85, 3.6, A), ...pil(x, .85, 16, B)]), ...[-1.9, 1.9].flatMap(x => [...pil(x, .8, 3.6, A, .25), ...pil(x, .8, 16, B, .25)]),
    ...[[A, .9, .3], [A + .9, .7, .15], [A + 1.6, .35, .6], [A + 1.95, .3, .95], [B, .7, .3], [B + .7, .6, .15], [B + 1.3, .35, .6], [B + 1.65, .35, 1]].flatMap(([y, h, o]) => [block(H * 2 + o, h, o, 0, y, -o / 2, W), ...[-10.9, -4.7, 4.7, 10.9].map(x => block(2.5, h, .35, x, y, -o - .15, W))]),
    ...[-3.05, 3.05].flatMap(x => [...saint(x, 6.6, 2.1, 0x9c8f7c, W, .42), ...saint(x, 18, 2.2, 0x9c8f7c, W, .42)]), ...saint(0, 9.2, 2.1, 0x9c8f7c, W), ...[-8, 8].flatMap(x => [...saint(x, 8.6, 2.4, 0x9c8f7c, W), tri(2.6, .7, x, 6.7, .4, W)])));
  // Gable between the towers: three figures, a curved top.
  { const line: P2[] = [[-5.2, 27.2], [-5.2, 29.4], [-4.3, 30.6], [-3.3, 31], [-2.7, 31.1], [-2.6, 32.4], [-2, 33.5], [-1, 34.1], [0, 34.3]], top = [...line.map(([x, y]): P2 => [-x, y]), ...line.slice(0, -1).reverse()];
    skin(k, f, 'stone', 27.19, 27.2, [], Y, { x0: -5.2, x1: 5.2, top, deep: .8 }); const arc: P2[] = [[4.3, 30.4], [3.1, 30.9], [2, 31.8], [1, 32.2], [0, 32.35], [-1, 32.2], [-2, 31.8], [-3.1, 30.9], [-4.3, 30.4]];
    k.add('stone', ...f.at(...along(top.slice(1, -1), W, .45, .7), ...along(arc, W, .4, .6), ...[-3.4, 0, 3.4].flatMap(x => saint(x, x ? 27.6 : 27.9, x ? 1.8 : 2.4, 0x9c8f7c, W, .42)), ...[-1.6, 1.6].map(x => block(.6, 3.6, .3, x, 27.2, -.12, W)))).add('paint', ...f.at(block(.14, 2.4, .14, 0, 34.3, .2, 0x2f302e), block(1.5, .12, .12, 0, 35.6, .2, 0x2f302e), ...[0, 1, 2, 3, 4, 5].map(i => block(.6, .9, .05, -1.5 + i * .6, 27.2, -.75, 0x2f302e)))); }
  // Tower tops. The curve of the cornice rises over a round panel on each side.
  for (const [s, h] of [[-1, 27], [1, 29.5]] as const) {
    const w = 7.1, z = C + s * 8.75, x = X + w / 2, y0 = 27, y1 = 35.2, q = rect(w, w, x, z); k.add('stone', prism(outset(q, -.35), y0, y1 + 1.5, Y), prism(outset(rect(w, 7.6, x, z), -.4), 0, y0, Y));
    ([[[x - w / 2, z + w / 2], [x - w / 2, z - w / 2]], [[x - w / 2, z - w / 2], [x + w / 2, z - w / 2]], [[x + w / 2, z - w / 2], [x + w / 2, z + w / 2]], [[x + w / 2, z + w / 2], [x - w / 2, z + w / 2]]] as [P2, P2][]).forEach(([a, b]) => {
      const g = on(a, b), bow: P2[] = [[3.7, y1], [2, y1], [1.7, y1 + .5], [1, y1 + 1.3], [0, y1 + 1.6], [-1, y1 + 1.3], [-1.7, y1 + .5], [-2, y1], [-3.7, y1]];
      skin(k, g, 'stone', y0, y1, [{ x: 0, y: 28.6, w: 1.6, h: 3.7, round: true, trim: .4, bars: 2 }], Y, { trim: W, glass: 0x232c33, top: bow.slice(1, -1) });
      k.add('stone', ...g.at(...[-2.9, 2.9].flatMap(u => [...pil(u, 1, y0 + .3, y1 - .4, .3)]), ...along(bow, W, .5, .8), ...along(bow.map(([u, v]): P2 => [u * 1.05, v + .5]), W, .4, 1.3), dye(new THREE.CylinderGeometry(.95, .95, .3, 16).rotateX(Math.PI / 2).translate(0, y1 - .3, -.05), 0xd9a36c), dye(new THREE.TorusGeometry(1, .12, 5, 16).translate(0, y1 - .3, -.2), W)));
    });
    openSpire(k, x, z, y1 + .9, 4, h, COP);
    // Scrolls where the tops step back.
    k.add('stone', ...f.at(dye(new THREE.TorusGeometry(.75, .3, 6, 14).translate(-s * -12.1, 28.2, .5), W)));
  }
  // The south and north side of the towers.
  for (const [a, b] of [[[-26.1, C + H], [X, C + H]], [[X, C - H], [-26.1, C - H]]] as [P2, P2][]) { const g = on(a, b); skin(k, g, 'stone', 0, 27, [{ x: 0, y: 17.2, w: 1.7, h: 5.4, round: true, trim: .5, bars: 2 }], Y, { trim: W }); k.add('stone', ...g.at(...[-2.9, 2.9].flatMap(u => [...pil(u, 1, 3.6, A), ...pil(u, 1, 16, B)]), ...[[A, 1.6, .2], [A + 1.6, .6, .8], [B, 1.3, .2], [B + 1.3, .7, .9]].map(([y, h, o]) => block(g.L, h, o, 0, y, -o / 2, W)))); }
  k.add('stone', block(6.6, 26, 10, X + 3.8, 0, C, Y));
  // Nave and choir with buttresses, tall round-headed windows and one green roof.
  const nave = (x0: number, x1: number, z0: number, z1: number, e: number, top: number, end: boolean) => {
    k.add('stone', prism(outset([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -.4), 0, e, Y), ...cornice([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [[0, .15, 1.2], [e - 1, .15, .5], [e - .5, .45, .5]], W));
    const m = (z0 + z1) / 2, o = .7; k.add('copper', prism([[x0, z0 - o], [x1 + o, z0 - o], [x1 + o, z1 + o], [x0, z1 + o]], e, top, ROOF, [[x0, m - .05], [end ? x1 - 5 : x1 + o, m - .05], [end ? x1 - 5 : x1 + o, m + .05], [x0, m + .05]]));
  };
  nave(-26.9, 11.2, -16.4, 3.9, 19.5, 30, false); nave(11, 45.6, -12.4, .8, 16.5, 26, true);
  const side = (a: P2, b: P2, xs: number[], y: number, h: number, e: number) => { const g = on(a, b); skin(k, g, 'stone', 0, e - .5, xs.map((x): Win => ({ x, y, w: 1.9, h, round: true, trim: .35, bars: 2 })), Y, { trim: W, glass: 0x232c33 }); };
  side([-26.9, -16.4], [11.2, -16.4], [-12.6, -4.2, 4.2, 12.6], 8.5, 8, 19.5); side([11.2, 3.9], [-13.9, 3.9], [-8.2, 0, 8.2], 8.5, 8, 19.5); side([11.2, -12.4], [45.6, -12.4], [-11, -4, 3, 10], 6, 7.5, 16.5); side([45.6, .8], [11.2, .8], [-12.6, -6.6, -.6, 5.4, 11.4], 6, 7.5, 16.5); side([45.6, -12.4], [45.6, .8], [], 6, 7, 16.5);
  for (const [x, z, w, d, h] of [[-25.1, -17.8, 2.2, 2.2, 12], ...[-16.2, -7.8].map(x => [x, -17.2, 1.9, 1.8, 13]), ...[-7.5, 1.1, 10].map(x => [x, 4.7, 1.5, 1.8, 13]), ...[12.1, 18.1, 24, 29.8, 35.8, 43.8].map(x => [x, 1.4, 1.2, 1.5, 11])]) { const t = z < 0 ? z + .8 : z - .8; k.add('stone', block(w, h, d, x, 0, z, W)).add('copper', prism(rect(w + .2, d + .2, x, z), h, h + 1.6, ROOF, rect(w + .2, .1, x, t))); }
  // Chapel to the south with its own gabled front.
  { const E = 9.8, a: P2 = [-26, 20.1], b: P2 = [-26, 5.9], g = on(a, b); k.add('stone', prism(outset([[-26, 3], [-13.7, 3], [-13.7, 20], [-26, 20.1]], -.4), 0, E, Y));
    skin(k, g, 'stone', 0, E, [-5.4, 0, 5.4].flatMap((x): Win[] => [{ x, y: 4, w: 1.2, h: 1.9, trim: .4, bars: 1 }, { x, y: .5, w: 1.1, h: 1.1, trim: .15, bars: 1 }]), Y, { trim: W, top: [[7.1, E], [6.6, E + .8], [4, E + 1.9], [4, 14.4], [0, 16.8], [-4, 14.4], [-4, E + 1.9], [-6.6, E + .8], [-7.1, E]] });
    k.add('stone', ...g.at(block(g.L, 2.3, .15, 0, 0, -.05, W), block(g.L + .3, .5, .5, 0, E - .5, -.2, W), block(8.8, .45, .6, 0, 14.1, -.25, W), ...along([[4.3, 14.6], [0, 17], [-4.3, 14.6]], W, .4, .7), ...along([[7.2, E + .3], [6.4, E + 1], [4, E + 2]], W, .35, .5), ...along([[-7.2, E + .3], [-6.4, E + 1], [-4, E + 2]], W, .35, .5), ...[-6.6, -2.6, 2.6, 6.6].map(x => block(.75, E - 2.6, .25, x, 2.3, -.1, W)), ...[-3.5, 3.5].map(x => block(.75, 4, .25, x, E + .2, -.1, W)), ...[-5.4, 0, 5.4].map(x => tri(2.3, .55, x, 6.4, .35, W)), ...[-4.1, 0, 4.1].map(x => lathe([[0, 0], [.35, 0], [.2, .5], [.38, .8], [.1, 1.8], [0, 2]], W, 7).translate(x, x ? 14.6 : 17, .3)), block(1.9, 2.3, .2, 0, 10.4, -.06, W), block(1.1, 1.5, .1, 0, 10.8, -.18, 0x232c33)));
    k.add('copper', prism([[-25.8, 3], [-13.4, 3], [-13.4, 20.5], [-25.8, 20.5]], E, 14.6, ROOF, [[-25.8, 12.9], [-13.4, 12.9], [-13.4, 13], [-25.8, 13]])); const r = on([-13.7, 3.9], [-13.7, 20]); skin(k, r, 'stone', 0, E, [-4, 0, 4].map((x): Win => ({ x, y: 3.6, w: 1.4, h: 3.4, round: true, trim: .3 })), Y, { trim: W, x1: 8, x0: -8 }); const u = on([-13.7, 20], [-26, 20]); skin(k, u, 'stone', 0, E, [-3.4, 3.4].map((x): Win => ({ x, y: 3.6, w: 1.4, h: 3.4, round: true, trim: .3 })), Y, { trim: W }); k.add('stone', block(3.4, 5, 2.2, -18.8, 0, 21, Y)).add('copper', prism(rect(3.8, 2.8, -18.8, 21), 5, 6.4, ROOF, rect(3.8, .1, -18.8, 20))); }
  return k.done();
}

// ---- National Museum: the dark sandstone palace to Aleje Marcinkowskiego (its front is drawn in ulice.ts), the halls behind it and the new wing.
// Heights of all roofs after the city's 3D model. ESTIMATED: the walls of the new wing, no free photo showed them.
function nationalMuseum() {
  const k = new Kit(), S = 0x7d6650, D = 0x5f4d3d, COP = 0x8fc0a0, NEW = 0xcbbea6, front = streets.find(m => m.name === 'Muzeum Narodowe')!.build();
  front.rotation.y = -Math.PI / 2; front.scale.set(1.012, 1.1, 1); front.position.set(-16.9, 0, 47.4);
  const f = new Facade(), old = (r: P2[], h: number, skip: number[] = []) => { f.ring(r, 0, h, { style: 'hall', colour: S, bay: 4.4, floor: h / 2, skip }); k.add('ashlar', ...cornice(r, [[0, .2, 1], [h - .6, .3, .4], [h - .2, .7, .35]], D)); };
  // Old halls around the glazed court.
  old([[-4, 56.5], [21.4, 56.5], [21.4, 70.2], [-4, 69.8]], 16.4); old([[-13, 30.4], [21.5, 30.4], [21.5, 41], [-13, 41]], 16.2); old([[21.3, 30.2], [32.8, 30.2], [32.8, 40.8], [32.5, 40.8], [32.5, 71], [21.3, 70.8]], 17.2);
  k.add('stone', prism(rect(27, 16, 8, 48.8), 0, 17.4, S), block(6, 1, .5, 29.2, 0, 71, D));
  k.add('copper', prism([[-4, 57], [21.4, 57], [21.4, 70], [-4, 70]], 16.5, 21.3, COP, [[-4, 61.5], [21.4, 61.5], [21.4, 64.4], [-4, 64.4]]), prism([[21.4, 31], [32.6, 31], [32.6, 70.8], [21.4, 70.8]], 17.3, 21.1, COP, [[26, 36], [28, 36], [28, 66], [26, 66]]), prism(rect(8.6, 9, 16.8, 36), 16.4, 22.7, COP, rect(6, 6, 16.8, 36)))
    .add('glass', prism([[-5, 40.4], [17, 40.4], [17, 55], [-5, 55]], 17.4, 23.9, 0x9fb6b4, [[-5, 47.5], [17, 47.5], [17, 47.7], [-5, 47.7]]), prism([[24.6, 58.4], [29.4, 58.4], [29.4, 66.6], [24.6, 66.6]], 19.8, 23.6, 0x9fb6b4, [[26.6, 60.8], [26.8, 60.8], [26.8, 65], [26.6, 65]])).add('steel', ...spread(9, 21).map(x => block(.12, .2, 15, x + 6, 17.4, 47.7, 0x7c8a86)));
  // New wing: long strips of roof, each at its own height, light stone with upright slits.
  const strip = (x0: number, x1: number, z0: number, z1: number, h: number, c = NEW) => k.add('ashlar', prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, h, c)).add('steel', block(x1 - x0 + .1, .25, z1 - z0 + .1, (x0 + x1) / 2, h, (z0 + z1) / 2, 0x7d827f));
  strip(-22.1, -17, -61.2, 24, 13.3); strip(-17, -11, -61.2, 24.2, 15.5); strip(-11, -5, -61.2, 24.2, 13.6); strip(-5, 2, -61.2, 24.2, 15.5); strip(2, 7.5, -61.1, 24.2, 17.4); strip(7.5, 13.8, -61.1, -30.4, 17.4); strip(7.5, 13.8, -30.4, 30.3, 20.9, 0xa89c86); strip(13.6, 20.2, -72.7, 30.4, 17.4); strip(20.2, 26.4, -72.7, -29.8, 15.3); strip(0, 6.9, 24.4, 30.3, 24.4, 0xa89c86); strip(-11.5, 0, 24, 30.2, 19.5);
  k.add('glass', prism(Array.from({ length: 11 }, (_, i): P2 => [Math.cos(i / 10 * Math.PI) * 6, Math.sin(i / 10 * Math.PI) * -6.8]), 0, 36.6, 0x90a9ab).rotateX(Math.PI / 2).translate(-5, 15.4, -12.4)); k.add('steel', ...spread(10, 36.6).map(z => dye(new THREE.TorusGeometry(1, .02, 4, 12, Math.PI).scale(6.05, 6.85, 6).translate(-5, 15.4, 5.9 + z), 0x6c7674)));
  { const g = on([-22.6, 24], [-22.6, -61.2]), xs = spread(14, g.L); skin(k, g, 'ashlar', 0, 13.8, xs.flatMap((x, i): Win[] => i > 4 && i < 9 ? [{ x, y: .1, w: 5.2, h: 3.9, trim: .12, bars: 3 }, { x, y: 5.6, w: 1.1, h: 6.6, trim: .15, bars: 0 }] : [{ x: x - .9, y: 1.4, w: .8, h: 10.8, trim: .15, bars: 0 }, { x: x + .9, y: 1.4, w: .8, h: 10.8, trim: .15, bars: 0 }]), NEW, { trim: 0x9c907a, deep: .5 }); k.add('ashlar', ...g.at(...xs.map(x => block(.3, 13.9, .25, x + g.L / 28, 0, -.1, 0xa79b85)))).add('steel', ...g.at(block(g.L, .3, .7, 0, 13.7, -.2, 0x7d827f), block(24.4, .3, 2.2, xs[6] + 3, 4.4, -1.1, 0x7d827f))); }
  { const g = on([-22.6, -61.2], [13.6, -61.1]); skin(k, g, 'ashlar', 0, 13.3, spread(5, g.L).map((x): Win => ({ x, y: 1.4, w: 1.4, h: 10, trim: .15, bars: 1 })), NEW, { trim: 0x9c907a, deep: .3 }); }
  return group(front, k.done(f.mesh()));
}

// ---- Arkadia: the city theatre of 1879 at the west end of Plac Wolności. A high stage house with gables, a loggia with urns to 27 Grudnia, a small belvedere.
function arkadia() {
  const k = new Kit(), C = 0xe5decb, W = 0xeee9da, D = 0xb9ae97, ROOF = 0x4c5557, DARK = 0x2a3238, E = 14.2, T = 18.6;
  /** Bracketed main cornice on a front. */
  const eave = (L: number, y: number, x = 0) => [block(L, .5, .25, x, y - 1.5, -.1, W), block(L, .3, .5, x, y - .5, -.2, W), block(L + .6, .35, 1.1, x, y - .2, -.45, W), ...Array.from({ length: Math.floor(L / .75) }, (_, i) => block(.3, .5, .6, x - L / 2 + .4 + i * .75, y - .85, -.3, W))];
  /** Shop below, one tall window with a straight hood, two small ones on top. Pilaster strips between. */
  const front = (a: P2, b: P2, n: number, top: number, o: { low?: 'shop' | 'arch' | 'none'; twin?: number; third?: number } = {}) => {
    const f = on(a, b), xs = spread(n, f.L), third = o.third ?? 10.8, w: Win[] = [], g: G[] = [];
    xs.forEach((x, i) => {
      if (o.low !== 'none') w.push(o.low === 'arch' ? { x, y: .3, w: 1.9, h: 3.7, round: true, trim: .35, bars: 1 } : { x, y: .5, w: Math.min(2.7, f.L / n - 1), h: 3.4, trim: .2, bars: 2 });
      if (o.twin === i) w.push(...[-.62, .62].map((u): Win => ({ x: x + u, y: 6.7, w: .95, h: 2.7, round: true, trim: .22, bars: 1 }))); else { w.push({ x, y: 6.6, w: 1.15, h: 2.3, trim: .25, bars: 1 }); g.push(block(1.9, .25, .5, x, 9.35, -.2, W)); }
      g.push(block(1.8, .2, .4, x, 6.3, -.15, W)); w.push(...[-.5, .5].map((u): Win => ({ x: x + u, y: third, w: .7, h: 1.6, trim: .16, bars: 0 }))); if (top > 17) { w.push({ x, y: 14, w: 1.1, h: 2, trim: .22, bars: 1 }); g.push(block(1.8, .2, .4, x, 13.6, -.15, W)); }
    });
    g.push(block(f.L, .45, .5, 0, 4.7, -.2, W), block(f.L, .25, .35, 0, 5.3, -.12, W), block(f.L, .25, .3, 0, 10.2, -.1, W), block(f.L, .5, .3, 0, 0, -.1, D), ...[-f.L / 2 + .45, f.L / 2 - .45].map(x => block(.9, top - 1, .22, x, 0, -.06, W)), ...eave(f.L, top));
    skin(k, f, 'ashlar', 0, top, w, C, { trim: W, glass: DARK }); k.add('stone', ...f.at(...g)); return f;
  };
  const roof = (r: P2[], y: number, up: number, inset: number) => k.add('copper', prism(outset(r, .7), y + .1, y + .4, ROOF), prism(outset(r, .6), y + .4, y + up, ROOF, outset(r, -inset)));
  const gable = (f: Front, w: number, h: number, y: number, x = 0, deep = 1) => { k.add('stone', ...f.at(tri(w, h, x, y, .3, C), ...along([[x + w / 2 + .5, y + .1], [x, y + h + .15], [x - w / 2 - .5, y + .1]], W, .4, deep), dye(new THREE.TorusGeometry(h * .27, .09, 5, 18).translate(x, y + h * .4, -.32), W))); };
  // West wing to Ratajczaka: three parts, the middle one with a low gable.
  const WEST: P2[] = [[-26.8, -17], [-7, -17.3], [-7, 12.4], [-18.4, 12.4], [-18.4, 15.6], [-26.6, 15.6]];
  k.add('stone', prism(outset(WEST, -.42), 0, E, C)); roof(WEST, E, 1.7, 5.5);
  front([-26.6, 15.6], [-26.8, 3], 3, E); const mid = front([-27.2, 3], [-27.2, -8.8], 3, E, { twin: 1 }); front([-26.8, -8.8], [-26.8, -17], 3, E); gable(mid, 11.8, 2.4, E + .1, 0, 1.4); k.add('stone', prism([[-26.75, -8.8], [-26, -8.8], [-26, 3], [-26.75, 3]], 0, E, C)).add('copper', prism([[-27.4, -9], [-20, -9], [-20, 3.2], [-27.4, 3.2]], E + .1, E + 2.5, ROOF, [[-27.4, -3], [-20, -3], [-20, -2.8], [-27.4, -2.8]]));
  k.add('stone', ...mid.at(...[-1.4, 1.4].map(x => block(.35, 3.2, .3, x, 6.6, -.12, W)), block(3.4, .3, .55, 0, 9.8, -.2, W)));
  front([-18.4, 15.6], [-26.6, 15.6], 2, E); front([-7, 12.4], [-18.4, 12.4], 3, E); front([-18.4, 12.4], [-18.4, 15.6], 1, E); front([-26.8, -17], [-6, -17.3], 6, E, { low: 'arch' });
  // Stage house with a gable at each end and urns on its corners.
  const X0 = -13, X1 = 2, Z0 = -11.9, Z1 = 6.3, S: P2[] = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], H = 21.2; k.add('ashlar', prism(S, 0, H, C));
  for (const [a, b, g] of [[[X0, Z1], [X0, Z0], 1], [[X1, Z0], [X1, Z1], 1], [[X1, Z1], [X0, Z1], 0], [[X0, Z0], [X1, Z0], 0]] as [P2, P2, number][]) { const f = on(a, b), n = 9; k.add('stone', ...f.at(...eave(f.L, H), ...spread(n, f.L).map(x => block(.3, 2.2, .15, x, H - 3.9, -.05, W)), block(f.L, .25, .3, 0, H - 4.2, -.1, W), block(f.L, .2, .25, 0, H - 1.8, -.1, W))); if (g) gable(f, f.L, 3.6, H + .1, 0, 1.2); }
  k.add('copper', prism([[X0, Z0 - .8], [X1, Z0 - .8], [X1, Z1 + .8], [X0, Z1 + .8]], H + .15, H + 3.8, ROOF, [[X0, -2.85], [X1, -2.85], [X1, -2.75], [X0, -2.75]]));
  const urn = (x: number, y: number, z: number, q = 1) => k.add('stone', block(.9 * q, 1 * q, .9 * q, x, y, z, W), lathe([[0, 0], [.2, 0], [.16, .15], [.5, .5], [.55, .75], [.3, .85], [.45, 1.1], [0, 1.15]].map(([r, h]): P2 => [r * q, h * q]), D, 9).translate(x, y + q, z)); for (const [x, z] of S) urn(x + (x < 0 ? .5 : -.5), H + .3, z + (z < 0 ? .2 : -.2), 1.5);
  // East house to Plac Wolności, higher, with a balcony on columns over arches.
  const EAST_: P2[] = [[1, -17.4], [16.6, -17.4], [22.3, -17.6], [22.4, 12], [1, 12]]; k.add('stone', prism(outset(EAST_, -.42), 0, T, C)); roof(EAST_, T, 1.8, 6);
  front([1, -17.4], [22.3, -17.6], 6, T, { low: 'arch' }); front([22.3, -17.6], [22.4, 12], 8, T, { low: 'arch' }); front([22.4, 12], [1, 12], 6, T);
  { const a: P2 = [26, -2.7], b: P2 = [26, 6.6], f = on(a, b), xs = spread(3, f.L); skin(k, f, 'stone', 0, 5.4, xs.map((x): Win => ({ x, y: .3, w: 1.9, h: 3.8, round: true, trim: .3, open: true })), W, { trim: 0xf0ebdd }); k.add('stone', block(4, .35, 9.6, 24.2, 5.3, 1.95, W), block(4, .7, 9.6, 24.2, 10.6, 1.95, W), block(4.5, .3, 10.2, 24.3, 11.3, 1.95, W), ...[-2.6, 6.5].map(z => block(3.6, 5.4, .5, 24.2, 0, z, W)), ...f.at(...balustrade([-4.5, .4], [4.5, .4], 5.6, W, .5, 1)), ...[-2.2, .6, 3.4, 6.1].flatMap(z => column(25.5, z, 5.6, 5, .34, W, true, 10)), ...[-2.4, 6.3].map(z => block(.5, 5, .5, 22.7, 5.6, z, W)));
    k.add('copper', prism(rect(4.6, 10.4, 24.3, 1.95), 11.6, 12.7, ROOF, [[22.3, .5], [22.4, .5], [22.4, 3.4], [22.3, 3.4]]));
    // Stairs with a railing to the square.
    k.add('stone', ...f.at(...steps(9, .3, 2, .5, D))); }
  // A low porch at the north corner. ESTIMATED, only its outline is known.
  { const r: P2[] = [[22, -17.6], [25.1, -18.3], [26.6, -17.6], [26.5, -13.2], [22, -12.6]]; k.add('stone', prism(r, 0, 3.6, C), ...cornice(r, [[3.4, .2, .35]], W)); }
  // Loggia: Doric columns, a flat roof with railing and urns.
  { const z0 = 12.2, z1 = 17.2, y = 4.9; k.add('stone', block(44.4, .9, z1 - z0 + 3.2, -4.6, y, (z0 + z1 - 3.2) / 2 + .1, W), block(44.9, .3, 1.2, -4.6, y + .9, z1 - .2, W), block(44, 4.15, 5, -4.6, -4, 14.7, D), ...Array.from({ length: 11 }, (_, i) => -26 + i * 4.25).flatMap(x => [...column(x, z1 - .6, .15, y - .15, .42, D, false, 12), block(.8, 1.25, .7, x, y + 1.2, z1 - .5, W)]), ...column(-26, 13.2, .15, y - .15, .42, D, false, 12), ...balustrade([-26.4, z1 - .5], [17.2, z1 - .5], y + 1.2, W, .55, 1), ...balustrade([-26.4, 15.8], [-26.4, z1 - .5], y + 1.2, W, .5, 1)); for (let i = 0; i < 11; i++) urn(-26 + i * 4.25, y + 2.3, z1 - .5, .75); }
  // Pavilion at the corner of the square, open below and above, with a slate cap.
  { const x = 20.1, z = 14.5, w = 5.5, r = rect(w, w, x, z); k.add('stone', prism(r, -4, .1, D)); for (const [a, b] of [[r[1], r[2]], [r[2], r[3]], [r[3], r[0]], [r[0], r[1]]] as [P2, P2][]) { const f = on(a, b); skin(k, f, 'ashlar', 0, 5.6, [{ x: 0, y: .02, w: 2.6, h: 4.6, round: true, open: true, trim: .3 }], D, { trim: 0xc9bfa8 }); k.add('stone', ...f.at(block(w + .3, .35, .6, 0, 5.5, -.2, D), ...[-2.3, 2.3].map(u => block(.7, 5.4, .3, u, 0, -.12, 0xc9bfa8)), tri(w + .2, 1.4, 0, 5.85, .3, D), ...along([[w / 2 + .2, 5.95], [0, 7.4], [-w / 2 - .2, 5.95]], 0xc9bfa8, .3, .6)));
      skin(k, on([a[0] + (x - a[0]) * .12, a[1] + (z - a[1]) * .12], [b[0] + (x - b[0]) * .12, b[1] + (z - b[1]) * .12]), 'ashlar', 5.6, 10, [{ x: 0, y: 7.5, w: 1.7, h: 2.1, open: true, trim: .2 }], D, { trim: 0xc9bfa8 }); }
    k.add('stone', ...cornice(rect(4.9, 4.9, x, z), [[9.8, .15, .3], [10.1, .5, .3]], W)).add('copper', prism(rect(6, 6, x, z), 10.4, 12.6, ROOF, rect(.2, .2, x, z))); }
  return k.done();
}

// ---- Górka palace: high salmon walls with deep Gothic openings, the portal to Wodna, a steep roof between curled gables. The yellow corner house belongs to the museum too.
// Eaves and ridges after the city's 3D model, openings measured in a photo of the Wodna front. ESTIMATED: the south and east walls and the court.
function gorka() {
  const k = new Kit(), P = 0xe59f8e, SALM = 0xeba096, STONE = 0xc9bda4, PALE = 0xe4e0d6, TILE = 0xc06040, DARK = 0x262c30, Y = 0xecd99a, OCH = 0xdcb95e, GREY = 0xd3d1cb, E = 20.2;
  // North front, measured from its west corner.
  const n = on([-14.8, -16.1], [14.5, -16.1]), u = (m: number) => m - n.L / 2, low = [16.4, 22.6, 26.4];
  const wins: Win[] = [
    ...[2.5, 5.1, 7.9].flatMap((m): Win[] => [{ x: u(m), y: 7.4, w: 1.1, h: 1.8, trim: 0, bars: 1 }, { x: u(m), y: 12.2, w: 1.2, h: 2.9, round: true, trim: 0, bars: 1 }, { x: u(m), y: 17.2, w: .95, h: 1.5, trim: .12, bars: 1 }]), { x: u(2.5), y: 2.9, w: 1.3, h: 1.6, trim: 0, bars: 1 },
    { x: u(11.8), y: 1.1, w: 1.5, h: 2.5, trim: .15, bars: 1 }, { x: u(11.8), y: 6.3, w: 1.3, h: 2.1, trim: .25, bars: 1 }, { x: u(11.8), y: 11.6, w: 1.2, h: 2.9, round: true, trim: 0, bars: 1 }, { x: u(11.8), y: 16.6, w: 1.3, h: 2.1, trim: .25, bars: 1 },
    ...low.flatMap((m): Win[] => [{ x: u(m), y: 1.2, w: 1.4, h: 2.4, trim: .15, bars: 1 }, { x: u(m), y: 6.3, w: 1.1, h: 8.3, round: true, trim: 0, bars: 1 }, { x: u(m), y: 16.6, w: 1.3, h: 2.1, trim: .25, bars: 1 }]), { x: u(8.3), y: .1, w: 1.3, h: 3.1, round: true, trim: .2, bars: 0 }];
  skin(k, n, 'stone', 0, E, wins, P, { trim: STONE, deep: .75, glass: DARK });
  // Whitened reveals, iron baskets, the portal with columns, entablature and a crest.
  k.add('stone', ...n.at(...wins.filter(w => w.trim === 0 && w.round).flatMap(w => [-1, 1].map(s => block(.05, w.h - w.w / 2, .5, w.x + s * (w.w / 2 - .03), w.y, .27, PALE))), ...wins.filter(w => w.trim! > .2).map(w => block(w.w + .8, .22, .4, w.x, w.y + w.h + .25, -.15, STONE)), block(n.L, .3, .4, 0, E - 1, -.15, STONE), block(n.L + .2, .35, .7, 0, E - .4, -.3, STONE)));
  k.add('paint', ...n.at(...wins.filter(w => w.trim === 0 && !w.round).flatMap(w => [...Array.from({ length: 5 }, (_, i) => block(.06, w.h + .5, .06, w.x - .7 + i * .35, w.y - .25, -.3, 0x23262a)), ...Array.from({ length: 5 }, (_, i) => block(1.6, .06, .06, w.x, w.y - .15 + i * w.h / 4 * 1.05, -.3, 0x23262a))])));
  { const x = u(8.3); k.add('stone', ...n.at(...[-1.15, 1.15].flatMap(d => [block(.6, 1, .6, x + d, 0, -.35, STONE), block(.7, .4, .7, x + d, 3.9, -.35, STONE), lathe([[0, 0], [.22, 0], [.16, .2], [.32, .5], [.12, 1], [0, 1.1]], STONE, 8).translate(x + d, 4.8, -.35)]), block(3.2, .5, .75, x, 4.3, -.35, STONE), block(1.4, 2, .35, x, 4.8, -.18, STONE), block(1.7, .25, .5, x, 6.8, -.22, STONE), tri(1.3, .7, x, 7.05, .3, STONE), block(3.4, .2, 1.1, x, 0, -.5, 0x9b9488)), ...[-1.15, 1.15].flatMap(d => n.at(dye(new THREE.CylinderGeometry(.2, .24, 2.9, 10).translate(x + d, 2.45, -.35), STONE)))); }
  // The corner to Klasztorna: a round-off with a tiled cap and a saint.
  k.add('stone', prism([[12.2, -17], [14.6, -16.8], [14.6, -14.6], [12.2, -14.6]], 0, 9.6, P), ...cornice([[12.2, -17], [14.6, -16.8], [14.6, -14.6], [12.2, -14.6]], [[4, .2, .3], [9.4, .25, .35]], STONE), lathe([[0, 0], [.35, 0], [.28, 1], [.34, 1.4], [.14, 1.6], [.18, 1.85], [0, 2]], PALE, 8).translate(13.4, 5.2, -17.2)).add('tiles', prism([[11.9, -17.4], [15, -17.2], [15, -14.6], [11.9, -14.6]], 9.7, 12.2, TILE, [[13.2, -16], [13.4, -16], [13.4, -15.6], [13.2, -15.6]]));
  // East, south and west. The west wall only shows above the corner house.
  const wall_ = (a: P2, b: P2, n_: number, h: number, c = P) => { const f = on(a, b); skin(k, f, 'stone', 0, h, spread(n_, f.L).flatMap((x): Win[] => [{ x, y: 1.6, w: 1.2, h: 2, trim: .2, bars: 1 }, { x, y: 6.4, w: 1.2, h: 2.1, trim: .22, bars: 1 }, { x, y: 11.2, w: 1.2, h: 2.1, trim: .22, bars: 1 }, ...(h > 17 ? [{ x, y: 16, w: 1.1, h: 1.6, trim: .2, bars: 1 }] : [])]), c, { trim: STONE, glass: DARK }); k.add('stone', ...f.at(block(f.L, .35, .6, 0, h - .35, -.25, STONE), block(f.L, .7, .15, 0, 0, -.05, 0xa9a196))); return f; };
  wall_([14.5, -16.1], [14.1, 16], 9, E); wall_([14.1, 16], [-5.1, 16.6], 5, 18.2); wall_([-5.1, 16.6], [-5.3, 14], 1, 18.2); wall_([-5.3, 14], [-14.9, 14.1], 3, 14.5);
  // The court with its round arches, bodies and roofs around it.
  const CX0 = -.7, CX1 = 9, CZ0 = -1.1, CZ1 = 8, B = (x0: number, x1: number, z0: number, z1: number, h: number) => k.add('stone', prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, h, SALM));
  B(-14.4, 13.7, -15.3, -5, E); B(-14.4, CX0 - .5, -5, 13.6, 18); B(CX1 + .5, 13.7, -5, 15.6, E); B(CX0 - .5, CX1 + .5, CZ1 + .5, 15.8, 18); B(CX0 - .5, CX1 + .5, -5, CZ0 - .5, 18.5);
  for (const [a, b, m] of [[[CX1, CZ0], [CX0, CZ0], 4], [[CX0, CZ1], [CX1, CZ1], 4], [[CX0, CZ0], [CX0, CZ1], 3], [[CX1, CZ1], [CX1, CZ0], 3]] as [P2, P2, number][]) { const f = on(a, b), w = f.L / m; skin(k, f, 'stone', 0, 17, spread(m, f.L).flatMap((x): Win[] => [{ x, y: .1, w: w * .72, h: 3.9, round: true, trim: .2, bars: 1 }, { x, y: 5.6, w: 1.2, h: 2.4, trim: .2, bars: 1 }, { x, y: 10.4, w: 1.2, h: 2.2, trim: .2, bars: 1 }]), 0xe6d2b4, { trim: STONE, glass: DARK }); }
  const slope = (a: P2[], y0: number, b: P2[], y1: number) => k.add('tiles', prism(a, y0, y1, TILE, b));
  slope([[-14.9, -16.6], [14.6, -16.6], [14.6, -4.6], [-14.9, -4.6]], E, [[-14.9, -10.6], [14.6, -10.6], [14.6, -10.4], [-14.9, -10.4]], 27.4);
  slope([[CX1 + .2, -5], [14.7, -5], [14.4, 16.2], [CX1 + .2, 16.2]], E, [[11.4, -5], [11.5, -5], [11.5, 13], [11.4, 13]], 23.4); slope([[-14.9, -5], [CX0 - .2, -5], [CX0 - .2, 14], [-14.9, 14]], 18, [[-12, -5], [-7, -5], [-7, 10], [-12, 10]], 23.4); slope([[-5.3, CZ1 + .2], [14.3, CZ1 + .2], [14.3, 16.5], [-5.3, 16.9]], 18.2, [[-3, 12.6], [11, 12.6], [11, 12.7], [-3, 12.7]], 22.7);
  k.add('brick', block(2.4, 5.5, 1.3, -5, 23.4, -9, 0x9a4634), block(1.6, 5, 1.2, 7, 24, -11.5, 0x9a4634));
  // Curled gables at both ends of the north wing.
  for (const [a, b] of [[[-14.8, -4.6], [-14.8, -16.4]], [[14.5, -16.4], [14.5, -4.6]]] as [P2, P2][]) { const f = on(a, b), top = curls(f.L, E, 9.4); skin(k, f, 'stone', E - .02, E, [-1.5, 1.5].map((x): Win => ({ x, y: 22.8, w: .9, h: 1.3, trim: .15, bars: 1 })), SALM, { trim: PALE, top, deep: .7 }); k.add('stone', ...f.at(...along(top, PALE, .35, .9), ...[[E + .1, .98], [24.8, .7], [27.4, .36]].map(([y, w]) => block(f.L * w, .35, .4, 0, y, -.15, PALE)), ...[-3.7, -.05, 3.7].map(x => block(.45, 4.4, .25, x, E + .3, -.1, PALE)), ...[-2, 2].map(x => block(.4, 2.5, .25, x, 25, -.1, PALE)), ...[-1, 1].map(x => dye(new THREE.CylinderGeometry(.42, .42, .2, 12).rotateX(Math.PI / 2).translate(x, 26.1, -.08), PALE)))); }
  // Yellow corner house: Ionic pilasters, an attic railing and a round-headed gable to Wodna, a plain green panel in place of the painted one.
  { const H = 15.6, X0 = -24.5, X1 = -14.85, Z0 = -16, Z1 = 14.2, f = on([X0, Z0], [X1, Z0]), g = on([X0, Z1], [X0, Z0]), s = on([X1, Z1], [X0, Z1]); k.add('stone', prism(rect(X1 - X0 - .9, Z1 - Z0 - .9, (X0 + X1) / 2, (Z0 + Z1) / 2), 0, H, Y));
    const house = (q: Front, xs: number[], pil: number[], skip: (x: number) => boolean) => { skin(k, q, 'stone', 5.1, H - 1.6, xs.filter(x => !skip(x)).flatMap((x): Win[] => [{ x, y: 6.4, w: 1.15, h: 2.3, trim: .3, bars: 1 }, { x, y: 10.7, w: 1.15, h: 1.8, trim: .3, bars: 1 }]), Y, { trim: GREY }); skin(k, q, 'stone', 0, 5.1, xs.map((x): Win => ({ x, y: 2.1, w: 1.2, h: 2, trim: .28, bars: 1 })), OCH, { trim: GREY });
      k.add('stone', ...q.at(block(q.L, 1.3, .2, 0, 0, -.06, 0xb5b2aa), block(q.L, .4, .35, 0, 4.9, -.12, GREY), block(q.L, 1.6, .4, 0, H - 1.6, 0, GREY), block(q.L + .3, .3, .6, 0, H - .9, -.25, GREY), block(q.L + .8, .35, 1, 0, H - .3, -.4, GREY), ...pil.flatMap(x => [block(1, 8.9, .3, x, 5.2, -.12, GREY), block(1, 3.8, .22, x, 1.2, -.08, GREY), block(1.4, .5, .5, x, H - 2, -.2, GREY)]), ...xs.filter(x => !skip(x)).flatMap(x => [6.15, 10.45].map(y => block(1.8, .18, .4, x, y, -.18, 0x8d8a83)))))
        .add('paint', ...q.at(...xs.flatMap(x => Array.from({ length: 4 }, (_, i) => block(.05, 2, .05, x - .45 + i * .3, 2.1, -.22, 0x23262a))))); };
    house(f, [-2.9, 0, 2.9], [-4.3, 4.3], () => false); const xs = spread(6, g.L); house(g, xs, [...spread(6, g.L).map(x => x - g.L / 12), g.L / 2 - .5].map(x => Math.max(x, -g.L / 2 + .5)), x => x > 12); house(s, [-2.5, 2.5], [-4.3, 4.3], () => false);
    k.add('paint', ...g.at(block(4.3, 8.2, .12, xs[5] + .1, 5.4, -.08, 0x5e6b4c)));
    const half: P2[] = [[4.85, H], [4.85, H + 1.7], [4.2, H + 1.7], [3.3, H + 2.6], [2.9, H + 3.9], [2.8, H + 5], [2.8, H + 5.4], [2.1, H + 5.6], [2, H + 6.4], [1.4, H + 7.2], [.7, H + 7.6]], top: P2[] = [...half, [0, H + 7.7] as P2, ...half.map(([x, y]): P2 => [-x, y]).reverse()];
    skin(k, f, 'stone', H - .02, H, [-1.1, 1.1].map((x): Win => ({ x, y: H + 2.3, w: .6, h: .8, trim: .1, bars: 0 })), Y, { trim: GREY, top, deep: .8 });
    k.add('stone', ...f.at(...along(top.slice(3, -3), GREY, .22, 1), block(6.4, .45, .7, 0, H + 5.2, -.2, GREY), block(9.7, .3, .5, 0, H + 1.45, -.2, GREY), block(9.7, .3, .4, 0, H + .1, -.15, GREY), ...[-4.4, -2.2, 0, 2.2, 4.4].map(x => block(.6, 1.6, .3, x, H + .1, -.12, GREY)), ...[-2.4, 0, 2.4].map(x => block(.4, 3.6, .3, x, H + 1.7, -.1, GREY)), dye(new THREE.TorusGeometry(1.3, .14, 5, 14, Math.PI).translate(0, H + 5.8, -.15), GREY))).add('paint', ...f.at(...[-3.6, -3, -1.4, -.8, .8, 1.4, 3, 3.6].map(x => block(.24, .85, .08, x, H + .5, -.03, 0xb98c3a))));
    k.add('tiles', prism([[X0 - .6, Z0 + .3], [X1, Z0 + .3], [X1, Z1 + .4], [X0 - .6, Z1 + .4]], H, 20.6, TILE, [[-20.1, Z0 + .3], [-20, Z0 + .3], [-20, Z1 - 3], [-20.1, Z1 - 3]])).add('brick', block(1.6, 4.6, 2.6, -21.6, 17, -6, 0x9c4532), block(1.2, 4, 1.2, -18, 17.6, 6, 0x9c4532));
    k.add('copper', ...[-11, 2].map(z => prism(rect(1.6, 2.6, -23, z), 16.9, 18.2, 0x7fb59d, rect(.2, 1.4, -22, z)))); }
  return k.done();
}

// ---- St. Adalbert on its hill: brick, a cream Renaissance gable in three steps to the west, one steep roof, beside it the timber belfry.
// After one photo from the west. ESTIMATED: the other sides, all heights.
function adalbert() {
  const k = new Kit(), B = 0xd0906e, CREAM = 0xf2e6c6, TILE = 0xb0603f, WOOD = 0x8f664a, DARK = 0x262d31, H = 13.6, A = 8.6, f = on([-12.2, 9.9], [-12.2, -8.8]);
  skin(k, f, 'brick', 0, A, [{ x: 0, y: .1, w: 2, h: 3.2, round: true, trim: .35, bars: 1 }], B, { trim: 0xb0694b, top: [[6.2, A], [6.2, H], [-6.2, H], [-6.2, A]] });
  // Outline of the plastered gable, right half from the foot to the top.
  const half: P2[] = [[9.3, A], [9.3, A + 1.4], [8.2, A + 2.4], [7.2, A + 3.9], [6.7, H - .4], [6.7, H + 1.6], [6.2, H + 1.8], [5.4, H + 2.6], [4.9, H + 4], [4.7, 17.8], [4.7, 19], [4, 19.2], [3, 20.2], [2.2, 21.3], [1.9, 22.3], [1.9, 23]];
  const aisle = (s: number) => half.slice(0, 5).map(([x, y]): P2 => [s * x, y]);
  for (const s of [-1, 1]) { const p = aisle(s), g = new THREE.Shape(); g.moveTo(s * 6.2, A); for (const [x, y] of p) g.lineTo(x, y); g.lineTo(s * 6.2, H); g.lineTo(s * 6.2, A); k.add('stone', ...f.at(plate(g, .5, -.06, CREAM), ...along(p, CREAM, .3, .7), ...[7.9, 6.7].map((x, i) => dye(new THREE.TorusGeometry(.5, .07, 4, 10, Math.PI).translate(s * x, A + (i ? 3 : 1.6), -.1), CREAM)), ...[0, 1, 2].map(i => dye(new THREE.CylinderGeometry(.5, .5, .5, 10).rotateX(Math.PI / 2).translate(s * (6.8 + i), A, .19), CREAM)))); }
  { const p = half.slice(4), top: P2[] = [...p, [0, 24.2] as P2, ...p.map(([x, y]): P2 => [-x, y]).reverse()], g = new THREE.Shape(); g.moveTo(-6.2, H); g.lineTo(6.2, H); for (const [x, y] of top.slice(1)) g.lineTo(x, y); g.lineTo(-6.2, H);
    k.add('stone', ...f.at(plate(g, .6, -.08, CREAM), ...along(half.slice(6, 9), CREAM, .3, .8), ...along(half.slice(6, 9).map(([x, y]): P2 => [-x, y]), CREAM, .3, .8), ...along(half.slice(11, 15), CREAM, .3, .8), ...along(half.slice(11, 15).map(([x, y]): P2 => [-x, y]), CREAM, .3, .8), block(12.8, .35, .5, 0, H - .1, -.2, CREAM), block(9.7, .35, .6, 0, 17.5, -.25, CREAM), block(9.9, .3, .8, 0, 18.3, -.3, CREAM), ...[-4.4, -1.45, 1.45, 4.4].flatMap(x => [block(.45, 3.6, .35, x, H + .3, -.18, CREAM), block(.65, .4, .5, x, H + .3, -.22, CREAM), block(.65, .35, .5, x, 17.1, -.22, CREAM)]), ...[-1.45, 1.45].map(x => block(.5, 4, .25, x, 18.7, -.1, CREAM)), ...[-2.9, 0, 2.9].map(x => dye(new THREE.TorusGeometry(1.05, .07, 5, 14, Math.PI).translate(x, 15.8, -.1), CREAM)), block(4.4, .35, .7, 0, 22.4, -.25, CREAM), ...along([[2.2, 22.9], [0, 24.3], [-2.2, 22.9]], CREAM, .3, .9), ...[-4.6, 4.6, -6.6, 6.6].map(x => post(.28, .3, .5, x, Math.abs(x) < 5 ? 19 : H + 1.6, .2, 0x4a3f38, 8))))
      .add('paint', ...f.at(...[-2.9, 0, 2.9].map(x => dye(new THREE.CylinderGeometry(.24, .24, .1, 10).rotateX(Math.PI / 2).translate(x, H + 1.4, -.12), DARK)), ...[-6.9, 6.9].map(x => dye(new THREE.CylinderGeometry(.16, .16, .1, 8).rotateX(Math.PI / 2).translate(x, A + 2.8, -.12), DARK)))).add('gold', ...f.at(block(.12, 1.9, .12, 0, 24.3, .2, 0xe3c67c), block(1.1, .13, .12, 0, 25.5, .2, 0xe3c67c))); }
  // The tall window stands a little proud, in a frame of bricks.
  { const s = new THREE.Shape(); s.moveTo(-.8, 8.5); s.lineTo(.8, 8.5); s.lineTo(.8, 11.2); s.absarc(0, 11.2, .8, 0, Math.PI, false); s.lineTo(-.8, 8.5); k.add('glass', ...f.at(plate(s, .06, -.05, 0x4b5a5c))); k.add('brick', ...f.at(dye(new THREE.TorusGeometry(1.05, .16, 5, 12, Math.PI).translate(0, 11.2, -.05), 0xb0694b), ...[-1.05, 1.05].map(x => block(.3, 2.7, .3, x, 8.5, -.02, 0xb0694b)), block(2.6, .25, .4, 0, 8.25, -.1, 0xb0694b), block(12.4, .3, .25, 0, 7, -.08, 0xb0694b))); k.add('paint', ...f.at(...[-.27, .27].map(x => block(.05, 3.2, .05, x, 8.5, -.1, 0x2b2d2c)), ...[0, 1, 2, 3, 4].map(i => block(1.6, .05, .05, 0, 9 + i * .6, -.1, 0x2b2d2c)))); }
  k.add('brick', ...[-6.2, 6.2].flatMap(u => f.at(block(1, 9.6, .5, u, 0, -.2, B))));
  // Nave and aisles under one roof, buttresses after the map, windows between them.
  const long = (a: P2, b: P2, xs: number[], y = 3.2, h = 3.9, top = A) => skin(k, on(a, b), 'brick', 0, top, xs.map((x): Win => ({ x, y, w: 1.3, h, gothic: true, trim: .22, bars: 1 })), B, { trim: 0xb0694b, glass: DARK });
  long([-12.2, -9], [15.8, -9.5], [-10.2, -5.8, -.2, 4.4, 10]); long([15.2, 9.9], [-12.2, 9.9], [-11.8, 9.7, 5.4]); long([15.8, -9.5], [15.5, 9.8], [-6.6, 6.6], 3.2, 3.9, 8.4);
  k.add('brick', prism(outset([[-12.2, -8.9], [15.8, -9.4], [15.2, 9.8], [-12.2, 9.8]], -.42), 0, A - .1, B));
  k.add('tiles', prism([[-11.7, -9.7], [16, -10.2], [15.7, 10.6], [-11.7, 10.6]], A, 22, TILE, [[-11.7, .45], [16, .1], [16, .2], [-11.7, .55]])).add('brick', prism([[15.3, -9.4], [15.9, -9.4], [15.9, 9.7], [15.3, 9.7]], A - .2, 22.3, B, [[15.3, 0], [15.9, 0], [15.9, .3], [15.3, .3]]));
  const prop = (x: number, z: number, w: number, d: number, turn = 0, h = 6.4) => { const g = [block(w, h, d, 0, 0, 0, B), prism(rect(w, d), h, h + 1.3, TILE, rect(w * .98, d * .3, 0, z < 0 ? d * .35 : -d * .35))]; k.add('brick', ...g.map(q => q.rotateY(turn).translate(x, 0, z))); };
  for (const x of [-7, -2.9, 2.8, 6.9, 11.7]) prop(x, x === 6.9 ? -9.8 : -9.4, x === 6.9 ? 1.9 : 1.2, 1.5); for (const x of [-6.8, -1.8]) prop(x, 10.3, 1.2, 1.3);
  for (const [x, z, t] of [[-12.3, -8.6, .8], [15.7, -9.4, -.8], [-12.2, 9.7, -.8], [15.3, 10.2, .8]]) prop(x, z, 1.2, 1.5, t); for (const z of [-4.6, 4.7]) k.add('brick', block(1.1, 6.4, 1.2, -12.5, 0, z, B));
  // Chancel in the east, chapel in the south.
  k.add('brick', prism(outset([[15.5, -3.6], [22, -3.1], [21.7, 3], [15.5, 2.8]], -.42), 0, 7.4, B)).add('tiles', prism([[15.8, -4.2], [22.5, -3.7], [22.2, 3.5], [15.8, 3.3]], 7.5, 12.6, TILE, [[15.8, -.5], [18.6, -.4], [18.6, -.2], [15.8, -.3]])); long([15.8, -3.7], [22, -3.1], [0], 2.8, 3.6, 7.5); long([22, -3.1], [21.7, 3], [0], 2.8, 3.6, 7.5); long([21.7, 3], [15.5, 2.8], [0], 2.8, 3.6, 7.5);
  k.add('brick', prism(outset([[1.5, 9.5], [9.2, 9.5], [9.3, 15.2], [1.6, 15.4]], -.42), 0, 6, B)).add('tiles', prism([[1, 9.6], [9.8, 9.6], [9.8, 15.9], [1, 15.9]], 6, 10.4, TILE, [[5.3, 9.6], [5.5, 9.6], [5.5, 14.8], [5.3, 14.8]])); long([9.2, 9.5], [9.3, 15.2], [0], 2.2, 2.6, 6); long([9.3, 15.2], [1.6, 15.4], [-2, 2], 2.2, 2.6, 6); long([1.6, 15.4], [1.5, 9.5], [0], 2.2, 2.6, 6);
  // Belfry: boards on a stone foot, a jettied top floor with louvres, a bell-cast shingle roof.
  { const T: P2[] = BELFRY, m: P2 = [T.reduce((a, p) => a + p[0], 0) / 4, T.reduce((a, p) => a + p[1], 0) / 4]; k.add('ashlar', prism(T, 0, 1, 0xb09a7c)).add('wood', prism(outset(T, -.1), 1, 7.1, WOOD), prism(outset(T, .15), 7.1, 8.7, WOOD), ...cornice(T, [[6.9, .28, .22], [8.5, .4, .25]], 0x4e3325)).add('tiles', prism(outset(T, .75), 8.7, 9.7, 0x8d6650, outset(T, -.3)), prism(outset(T, -.3), 9.7, 14, 0x8d6650, T.map((): P2 => m).map(([x, z], i): P2 => [x + [-.05, .05, .05, -.05][i], z + [-.05, -.05, .05, .05][i]])));
    T.forEach((a, i) => { const q = on(a, T[(i + 1) % 4]), n = Math.round(q.L / .3); k.add('wood', ...q.at(...Array.from({ length: n }, (_, j) => block(.05, 6, .07, -q.L / 2 + (j + .5) * q.L / n, 1, .06, 0x74513b)), ...[-1.5, 1.5].flatMap(x => [...[7.4, 3.9].flatMap((y, l) => Array.from({ length: 5 }, (_, j) => block(l ? .9 : 1.5, .1, .16, x, y + j * .21, l ? .04 : -.2, 0x3a2820)))]))); });
    k.add('paint', block(.08, 1.2, .08, m[0], 14, m[1], 0xd8d2c4), block(.6, .08, .08, m[0], 14.8, m[1], 0xd8d2c4)); }
  return k.done();
}
const BELFRY: P2[] = [[-32.1, 1.3], [-25.3, .6], [-25, 7.2], [-31.3, 7.6]];

const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Kolegium Jezuickie', lat: 52.40603, lon: 16.935158, look: 0, build: college, move: night(0xffd9b0, .5, 22) },
  { name: 'Kościół Bernardynów', lat: 52.403528, lon: 16.937488, look: 29.08, build: bernardine, move: night(0xffd6a0, .55, 22) },
  { name: 'Muzeum Narodowe', lat: 52.408589, lon: 16.929938, look: 1.55, build: nationalMuseum, move: night(0xffcf94, .55, 16) },
  { name: 'Arkadia', lat: 52.408232, lon: 16.92569, look: 6.62, build: arkadia, move: night(0xffe2b4, .55, 14) },
  { name: 'Pałac Górków', lat: 52.407285, lon: 16.93477, look: 11.53, build: gorka, move: night(0xffd2a0, .45, 14) },
  { name: 'Kościół św. Wojciecha', lat: 52.413629, lon: 16.932415, look: -6.49, build: adalbert, move: night(0xffcf98, .45, 14) },
] satisfies Landmark[];
