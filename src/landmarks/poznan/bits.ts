import * as THREE from 'three';
import { beam, block, outset, plate, prism, type Kit, type P2 } from './kit';
import { on, type G } from './stare';
import type { Facade } from '../kit';

// Small helpers shared by rataje.ts and uczelnie.ts.
export type Skin = Parameters<Facade['ring']>[3];
export const edges = (p: P2[]) => p.map((a, i): [P2, P2] => [a, p[(i + 1) % p.length]]);
export const len = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const between = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Outline that grid() and on() can use: clockwise from above, whatever way the map drew it. */
export const cw = (p: P2[]): P2[] => p.reduce((s, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * z; }, 0) > 0 ? p : [...p].reverse();
/** Thin bars on a front from a to b: uprights every `every` metres, level ones every `floor` metres. */
export function grid(a: P2, b: P2, y0: number, y1: number, every: number, floor: number, c: number, o: { wide?: number; band?: number; out?: number; dark?: number } = {}): G[] {
  const f = on(a, b), n = Math.max(1, Math.round(f.L / every)), m = Math.max(1, Math.round((y1 - y0) / floor)), g: G[] = [], wide = o.wide ?? .1, out = o.out ?? .16, band = o.band ?? .12;
  if (every) for (let i = 0; i <= n; i++) g.push(slab(wide, y1 - y0, out, -f.L / 2 + i * f.L / n, y0, c));
  if (floor) for (let j = 0; j <= m; j++) g.push(slab(f.L, band, out * .7, 0, y0 + j * (y1 - y0) / m - band / 2, o.dark ?? c));
  return f.at(...g);
}
/** A flat piece on a wall that faces north: only the front and the four rims, ten triangles. */
export function slab(w: number, h: number, out: number, x: number, y: number, c: number): G {
  const g = new THREE.BoxGeometry(w, h, out).translate(x, y + h / 2, -out / 2).toNonIndexed(), keep: number[] = [], p = g.attributes.position;
  for (let i = 0; i < p.count; i += 3) if (!(p.getZ(i) > -1e-6 && p.getZ(i + 1) > -1e-6 && p.getZ(i + 2) > -1e-6)) for (let j = 0; j < 3; j++) keep.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j));
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); q.computeVertexNormals();
  const k = new THREE.Color(c), l = new Float32Array(keep.length); for (let i = 0; i < l.length; i += 3) k.toArray(l, i); q.setAttribute('color', new THREE.BufferAttribute(l, 3)); return q;
}
/** A body of windows with a rim and a flat roof. */
export function house(k: Kit, f: Facade, ring: P2[], y0: number, y1: number, skin: Skin, o: { rim?: number; roof?: number; high?: number } = {}) {
  const p = cw(ring); f.ring(p, y0, y1, skin); k.add('stone', prism(outset(p, .12), y1 - (o.high ?? .5), y1 + .15, o.rim ?? 0xc9c5ba)).add('concrete', prism(outset(p, -.35), y1, y1 + .2, o.roof ?? 0x77756e));
}
// Letters drawn with a few strokes, in a box one high. No typeface, only enough to read the name of the house.
const S = (s: string) => s.split(' ').map(l => l.match(/../g)!.map((q): P2 => [+q[0] / 6, +q[1] / 6]));
export const LETTERS: Record<string, P2[][]> = {
  A: S('002640 1232'), B: S('000636453403 0334423100'), C: S('4536160501104041'), D: S('00062645413000'), E: S('46060040 0333'), F: S('460600 0333'), G: S('453616050110404323'), H: S('0006 4640 0343'), I: S('0006'), J: S('4641301001'), K: S('0006 460340'), L: S('060040'), M: S('0006234640'), N: S('00064046'), O: S('103041453616050110'), P: S('000636453403'), R: S('0006364534032340'), S: S('453616050413334241301001'), T: S('0646 2620'), U: S('060110304146'), V: S('062046'), W: S('0610233046'), Y: S('062346 2320'), Z: S('06460040'), 'Ń': S('00064046 2738'), 'Ł': S('060040 0234'), 'Ó': S('103041453616050110 2738'),
  a: S('4440 4334140301103041'), i: S('0004'), n: S('0004 0314344340'), o: S('103041433414030110'), p: S('0004 0314344341301001'), s: S('433414033241301001') };
const wide = (c: string) => c === ' ' ? .55 : c === 'I' || c === 'i' ? .25 : .92;
/** A word on a wall that faces north, its middle at x, h high. With r it follows a drum of that radius. */
export function word(text: string, x: number, y: number, h: number, c: number, o: { r?: number; thick?: number; out?: number } = {}): G[] {
  const all = [...text].reduce((s, q) => s + wide(q), 0) * h, g: G[] = [], t = (o.thick ?? .13) * h; let at = -all / 2;
  for (const q of text) {
    const w = wide(q) * h;
    for (const l of LETTERS[q] ?? []) for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]], L = len(a, b) * h, one = slab(L + t * .8, t, o.out ?? .2, 0, -t / 2, c).rotateZ(-Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI).translate(-(at + (a[0] + b[0]) / 2 * h + t * .5), y + (a[1] + b[1]) / 2 * h, 0);
      if (o.r) one.translate(at + w / 2, 0, -o.r).rotateY((at + w / 2) / o.r); g.push(one.translate(x, 0, 0));
    }
    at += w;
  }
  return g;
}
export { beam, block };
/** A body with courts: the outline, its holes, from y0 to y1. */
export function solid(ring: P2[], holes: P2[][], y0: number, y1: number, c: number): G {
  const v = (p: P2[]) => p.map(([x, z]) => new THREE.Vector2(x, -z)), s = new THREE.Shape(v(ring)); s.holes.push(...holes.map(h => new THREE.Path(v(h))));
  return plate(s, y1 - y0, 0, c).rotateX(-Math.PI / 2).translate(0, y0, 0);
}
/** Tall panes in dark frames on a front from a to b: [middle, foot, width, height] each. */
export function panes(k: Kit, a: P2, b: P2, list: [number, number, number, number][], o: { glass?: number; frame?: number; every?: number; floor?: number; out?: number } = {}) {
  const f = on(a, b), F = o.frame ?? 0x3a4144, d = o.out ?? .08;
  for (const [x, y, w, h] of list) { const n = Math.max(1, Math.round(w / (o.every ?? 1.4))), m = Math.max(1, Math.round(h / (o.floor ?? 1.8)));
    k.add('glass', ...f.at(slab(w, h, d, x, y, o.glass ?? 0x4f7074))).add('steel', ...f.at(...Array.from({ length: n + 1 }, (_, i) => slab(.09, h, d + .06, x - w / 2 + i * w / n, y, F)), ...Array.from({ length: m + 1 }, (_, i) => slab(w, .09, d + .05, x, y + i * h / m - .045, F)))); }
}
/** Middles of n equal fields on a front of length L. */
export const spread = (n: number, L: number) => Array.from({ length: n }, (_, i) => (i + .5) * L / n - L / 2);
