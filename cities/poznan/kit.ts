import * as THREE from 'three';
import { bar, box, copies, dye, group, lathe, made, ngon, plate, prism, rect, rod, type Made, type P2, type Parts } from '../../src/landmarks/kit';

// Shared parts for the models of Poznań. Metres, y up. The models keep x roughly east and z roughly south.
type G = THREE.BufferGeometry;
/** Collects parts by what they are made of: one draw per material. */
export class Kit {
  private all = new Map<Made, Parts>();
  add(what: Made, ...g: G[]) { const l = this.all.get(what); if (l) l.push(...g); else this.all.set(what, g); return this; }
  done(...more: THREE.Object3D[]) { return group(...[...this.all].map(([w, p]) => made(p, w)), ...more); }
}
export const block = (w: number, h: number, d: number, x: number, y: number, z: number, c: number) => dye(box(w, h, d, x, y + h / 2, z), c);
export const post = (r0: number, r1: number, h: number, x: number, y: number, z: number, c: number, n = 10) => dye(rod(r0, r1, h, x, y, z, n), c);
export const beam = (a: [number, number, number], b: [number, number, number], r: number, c: number, n = 6) => dye(bar(a, b, r, r, n), c);
/** Turns parts that were made facing north (-z) to face another way and puts them there. 0 north, 1 east, 2 south, 3 west, or any fraction. */
export const face = (g: G[], quarter: number, x = 0, z = 0, y = 0) => g.map(p => p.rotateY(-quarter * Math.PI / 2).translate(x, y, z));

/** An opening outline with a round (or straight) head, its middle at x. */
export function opening(x: number, y: number, w: number, h: number, round = true, path: THREE.Path = new THREE.Path()) {
  const r = round ? w / 2 : 0;
  path.moveTo(x - w / 2, y); path.lineTo(x + w / 2, y); path.lineTo(x + w / 2, y + h - r);
  if (round) path.absarc(x, y + h - r, r, 0, Math.PI, false); else path.lineTo(x - w / 2, y + h);
  path.lineTo(x - w / 2, y);
  return path;
}
/** Pointed head, for Gothic brick. */
export function lancet(x: number, y: number, w: number, h: number, path: THREE.Path = new THREE.Path()) {
  const k = y + h - w * .95;
  path.moveTo(x - w / 2, y); path.lineTo(x + w / 2, y); path.lineTo(x + w / 2, k);
  path.quadraticCurveTo(x + w / 2, k + w * .55, x, y + h); path.quadraticCurveTo(x - w / 2, k + w * .55, x - w / 2, k); path.lineTo(x - w / 2, y);
  return path;
}
export interface Win { x: number; y: number; w: number; h: number; round?: boolean; gothic?: boolean; trim?: number; /** Nothing behind it. */ open?: boolean; sill?: boolean; bars?: number }
/** A wall facing north at z = 0 with real openings: reveals, glass set back, frames and glazing bars. Turn it with face(). */
export function wall(x0: number, x1: number, y0: number, y1: number, wins: Win[], colour: number, o: { deep?: number; trim?: number; glass?: number; top?: P2[] } = {}) {
  const deep = o.deep ?? .45, trim = o.trim ?? 0xe8e2d4, s = new THREE.Shape(), stone: G[] = [], frames: G[] = [], glass: G[] = [], wood: G[] = [];
  s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); for (const [x, y] of o.top ?? []) s.lineTo(x, y); s.lineTo(x0, y1); s.lineTo(x0, y0);
  for (const w of wins) {
    const make = (g: number, p?: THREE.Path) => w.gothic ? lancet(w.x, w.y - (g ? .001 : 0), w.w + 2 * g, w.h + g, p) : opening(w.x, w.y - (g ? .001 : 0), w.w + 2 * g, w.h + g, w.round ?? false, p);
    s.holes.push(make(0));
    if (w.trim !== 0) { const f = make(w.trim ?? .22, new THREE.Shape()) as THREE.Shape; f.holes.push(make(0)); frames.push(plate(f, .14, -.14, trim, 6)); }
    if (w.sill) frames.push(block(w.w + .7, .16, .4, w.x, w.y - .16, -.1, trim));
    if (w.open) continue;
    glass.push(plate(make(0, new THREE.Shape()) as THREE.Shape, .04, deep * .72, o.glass ?? 0x2b3a44, 6));
    const n = w.bars ?? Math.max(1, Math.round(w.w / .8) - 1), top = w.y + w.h - (w.round ? w.w / 2 : w.gothic ? w.w * .6 : 0);
    for (let i = 1; i <= n; i++) wood.push(block(.07, top - w.y, .08, w.x - w.w / 2 + w.w * i / (n + 1), w.y, deep * .66, 0xd9d6cc));
    for (let y = w.y + 1.1; y < top + .1; y += 1.25) wood.push(block(w.w, .07, .08, w.x, y, deep * .66, 0xd9d6cc));
  }
  stone.push(plate(s, deep, 0, colour, 6));
  return { stone, frames, glass, wood };
}
/** A classical column: base, slightly swelling shaft, capital. */
export function column(x: number, z: number, y: number, h: number, r: number, c: number, ionic = false, n = 16): G[] {
  const cap = r * (ionic ? .9 : 1.5);
  const g = [lathe([[0, 0], [r * 1.38, 0], [r * 1.38, r * .3], [r * 1.16, r * .5], [r, r * .7], [r * .99, h * .4], [r * .84, h - cap], [r * .95, h - cap * .9], [r * (ionic ? 1 : 1.25), h - cap * .25], [0, h - cap * .25]], c, n).translate(x, y, z), block(r * 2.6, cap * .28, r * 2.6, x, y + h - cap * .28, z, c)];
  if (ionic) for (const s of [-1, 1]) g.push(dye(rod(r * .42, r * .42, r * 2.2, 0, -r * 1.1, 0, 10).rotateX(Math.PI / 2).translate(x + s * r * 1.02, y + h - cap * .62, z), c));
  return g;
}
/** Mouldings around an outline: each step is [y, how far out, height]. */
export const cornice = (ring: P2[], steps: [number, number, number][], c: number) => steps.map(([y, out, h]) => prism(outset(ring, out), y, y + h, c));
/** The same outline, moved out by d on all sides. */
export function outset(p: P2[], d: number): P2[] {
  let a = 0; p.forEach(([x, z], i) => { const [u, v] = p[(i + 1) % p.length]; a += x * v - u * z; });
  const s = a > 0 ? 1 : -1, n = p.length;
  return p.map((b, i) => {
    const q = p[(i + n - 1) % n], r = p[(i + 1) % n], u = [b[0] - q[0], b[1] - q[1]], v = [r[0] - b[0], r[1] - b[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1;
    const m = [s * (u[1] / lu + v[1] / lv), -s * (u[0] / lu + v[0] / lv)], k = Math.max(.35, (m[0] ** 2 + m[1] ** 2) / 2);
    return [b[0] + m[0] * d / k, b[1] + m[1] * d / k];
  });
}
/** Stone railing from a to b. */
export function balustrade(a: P2, b: P2, y: number, c: number, every = .42, h = 1.05): G[] {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.max(2, Math.round(L / every)), g: G[] = [block(L, .16, .4, 0, 0, 0, c), block(L, .17, .42, 0, h - .17, 0, c)];
  for (let i = 0; i < n; i++) g.push(post(.1, .07, h - .3, -L / 2 + L * (i + .5) / n, .15, 0, c, 5));
  for (const x of [-L / 2, L / 2]) g.push(block(.5, h + .12, .5, x, 0, 0, c));
  return g.map(p => p.rotateY(turn).translate((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2));
}
/** Saddle roof over a rectangle, ridge along x (or z), with its two gable walls. */
export function gable(w: number, d: number, x: number, z: number, y0: number, y1: number, along: 'x' | 'z', roof: number, over = .5): G {
  const L = (along === 'x' ? w : d) + 2 * over, W = (along === 'x' ? d : w) / 2 + over, s = new THREE.Shape();
  s.moveTo(-W, 0); s.lineTo(W, 0); s.lineTo(W, .25); s.lineTo(0, y1 - y0); s.lineTo(-W, .25); s.lineTo(-W, 0);
  const g = plate(s, L, -L / 2, roof, 2); if (along === 'x') g.rotateY(Math.PI / 2);
  return g.translate(x, y0, z);
}
/** Hipped roof: the outline climbs to a smaller one. */
export const hip = (w: number, d: number, x: number, z: number, y0: number, y1: number, c: number, inset = Math.min(w, d) / 2 - .05, over = .5) => prism(rect(w + 2 * over, d + 2 * over, x, z), y0, y1, c, rect(Math.max(.1, w - 2 * inset), Math.max(.1, d - 2 * inset), x, z));
/** A Baroque helm on eight sides: a swelling hood, an open lantern, a small onion, a spire with ball and cross. */
export function helm(x: number, z: number, y: number, r: number, h: number, c: number, post_ = c): G[] {
  const turn = Math.PI / 8, L = (line: P2[], n = 8) => lathe(line, c, n).rotateY(turn).translate(x, y, z), g: G[] = [];
  g.push(L([[r * 1.08, 0], [r * 1.12, h * .015], [r * 1.02, h * .035], [r * 1.1, h * .09], [r * 1.06, h * .15], [r * .84, h * .215], [r * .62, h * .26], [r * .56, h * .3], [r * .7, h * .31], [r * .7, h * .325], [0, h * .325]]));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + turn; g.push(post(r * .085, r * .085, h * .2, x + Math.sin(a) * r * .5, y + h * .325, z + Math.cos(a) * r * .5, post_, 5)); }
  g.push(L([[0, h * .5], [r * .68, h * .5], [r * .72, h * .525], [r * .5, h * .55], [r * .56, h * .6], [r * .46, h * .65], [r * .2, h * .7], [r * .12, h * .74], [r * .16, h * .76], [r * .05, h * .8], [r * .03, h * .9], [0, h * .9]]));
  g.push(dye(new THREE.SphereGeometry(r * .11, 8, 6).translate(x, y + h * .885, z), 0xc9a24a), block(.12, h * .1, .12, x, y + h * .9, z, 0x3a3a36), block(h * .045, .12, .12, x, y + h * .955, z, 0x3a3a36));
  return g;
}
/** Broad steps going down towards the north from z = 0, the top at y. */
export const steps = (w: number, y: number, n: number, tread: number, c: number, grow = 0): G[] => Array.from({ length: n }, (_, i) => block(w + 2 * grow * i, y * (n - i) / n, tread, 0, 0, -tread * (i + .5), c));
export { box, copies, dye, group, lathe, ngon, plate, prism, rect, rod };
export type { P2 };
