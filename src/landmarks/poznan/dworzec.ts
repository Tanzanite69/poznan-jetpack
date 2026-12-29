import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, made, shine } from '../kit';
import { beam, block, cornice, dye, Kit, outset, post, prism, type P2 } from './kit';
import { between, cw, edges, len, slab, solid, spread, word } from './bits';
import { on, type G } from './stare';

// The station yard of Poznań Główny: tracks, platforms, canopies, wires, trains, and the old station house. x east and z south of 52.4017, 16.9115, in metres.
// Tracks, platforms and roofs after OpenStreetMap. Looks after street photos on Mapillary (CC BY-SA 4.0) by mateopoznan, masterofnoroad and km2bp, 2020 to 2026.
// ESTIMATED: heights, places of the gantries, which trains stand where, the timetable.
const L = (s: string): P2[] => s.split(' ').map(q => q.split(',').map(Number) as P2);
const TRACKS = `52.5,-408 73,-508|72,-522 66.5,-499.5 38,-360.5|149.5,-446 138.5,-320 135,-292 129,-257.5 104.5,-134|16,285.5 9.5,303 -6,340 -17.5,374.5 -32.5,426 -44.5,481|-4,277.5 25,219.5 33,199 44.5,164|-38,118 -97.5,409 -108.5,455 -130.5,538.5|-114.5,393.5 -121.5,430.5 -128,458 -150,540|-82.5,282 -74.5,243 -68.5,192|-145,540 -123,456 -30.5,6.5|22,239 -21,336 -33.5,367.5 -75,475|149.5,-446 146.5,-421 141.5,-392 129,-336|44.5,105 62,15 93,-136.5|46.5,-12 24,100.5|62,-500 26,-322.5|38,-360.5 11.5,-275.5 -10,-182.5|28,101.5 76.5,-139.5|76.5,-139.5 133.5,-426|128.5,-470.5 123.5,-451.5 88.5,-266 72.5,-187.5|22.5,189.5 40,104|157,-480 151,-415 144.5,-378.5 141.5,-355.5|124.5,-312.5 133.5,-364.5 151,-513.5|58.5,10.5 88,-137.5|88,-137.5 113,-261 124.5,-312.5|73.5,-482 25,-245.5|56,107.5 104.5,-134|25,-245.5 21,-230.5 1,-167 -5.5,-141|146.5,-511 140,-459.5 135.5,-434.5|-21,-149 -52.5,-56.5 -61.5,-22 -108.5,213.5 -124.5,311.5 -136.5,369.5 -148.5,448.5|-100,256.5 -140.5,452 -160,529|-14,-168 -21,-149 -27,-125.5 -112.5,297.5 -140.5,431 -155.5,493.5|-56,371.5 -50.5,355 -1,166.5|-69,312.5 -44.5,237 -39,211|-44.5,147 -49,195 -85,367.5 -94,418.5 -107,464.5|96.5,-200.5 122,-328.5 127,-364.5 131,-410 133.5,-426|149.5,-527 72,-140.5|152,-425 138.5,-267.5 132.5,-224 114,-132|135,-292 128.5,-232.5 109,-133.5|114,-424.5 76.5,-229|72.5,-230.5 99.5,-374.5 103,-389 128.5,-470.5|109,-133.5 61,108.5|101.5,-67.5 75.5,61.5 71,81 62.5,108.5|62.5,108.5 44.5,164|162,-479 152.5,-294 149.5,-253 142.5,-203 128,-129.5|72,-140.5 59.5,-77.5 57.5,-67 46.5,-12|151,-513.5 135.5,-434.5 133.5,-426|115.5,-65.5 94.5,38.5 84.5,75 76.5,98.5 71.5,110.5|22.5,189.5 7,235 -27,323.5 -69.5,433|44.5,105 38,138 34,153.5 22.5,189.5|38,138 26,192 14,230.5 5,255 -4,277.5 -39.5,368.5|40,104 58.5,10.5|-30.5,6.5 20,-247 52.5,-408|-48.5,4 -100,256.5|24,100.5 14.5,143.5 3,188.5 -21.5,276 -42,336 -90,458|71.5,110.5 44.5,181|61,108.5 49,164.5|28,101.5 20,141.5 11,177 -23.5,298 -85,460|44.5,164 56,107.5|-69,312.5 -38,160.5|128,-129.5 115.5,-65.5|114,-132 101.5,-67.5|93,-136.5 116,-255 124.5,-312.5|-10,-182.5 -21,-132 -48.5,4|38,-360.5 24.5,-290 -35,5.5 -114.5,393.5|-123,481.5 -82.5,282|-27,323.5 -4,277.5|44.5,181 27.5,249 16,285.5`.split('|').map(L);
/** Platforms, numbered as since 2022: 6, 2, 8, 10, 9, 7, 11, 5, 4, 3, 1. */
const PLATFORMS = `74.5,-186 113.5,-390.5 119.5,-391 79,-185|49.5,112.5 45,127.5 42,127 46,110 107,-198 114.5,-196.5 102.5,-134.5 60,76.5|-37.5,107.5 -46.5,145 -51.5,144 -59,178.5 -63.5,177.5 -1,-133 7,-131 -6,-67.5 -13,-20 -29.5,61|-4.5,-158 -92.5,278 -100,276.5 -95.5,245 -16,-142 -12,-159.5|34.5,-260.5 78,-469 89.5,-515.5 84.5,-517 73,-470 29.5,-261.5|-113,440.5 -51.5,144 -45.5,145 -107,441.5|-112,284.5 -40.5,-68 -46.5,-69 -59,-24 -108,219.5 -118,283.5|11,98 2.5,153.5 -14.5,229 -10.5,230 10,155 16.5,128 79.5,-185 70,-186.5 48.5,-83.5 34,-10.5 22.5,46.5|94.5,-200 91,-200.5 117,-329.5 120,-329|15,195 4,234 -2,232.5 18.5,156 26.5,119 91,-200.5 99,-199 37.5,108 32,125.5|86,64 95,29 142.5,-213.5 149,-264 153,-346.5 147,-347 139.5,-264.5 135.5,-231.5 77.5,62`.split('|').map(L);
/** Canopies: axis and width. */
const ROOFS: [P2, P2, number][] = [[[-54.5, -40], [-95.7, 182.5], 8.6], [[-12, -141], [-84.5, 215], 8.6], [[-9.3, -66], [-40.5, 88], 8], [[-59.3, 195], [-101, 399], 6.6], [[43.6, -327], [61.6, -415.5], 9.6], [[133.3, -193], [138.6, -231], 10], [[138.6, -231], [145.8, -280], 9]];
const COACHROOF: [P2, P2, number] = [[-85.4, 34], [-107, 144], 14];
/** The house of the new station and the car park stand over the tracks here: no masts, no wires, no canopies. */
const covered = ([x, z]: P2) => { const u = x + z * .2; return z > -150 && z < 118 && u > 32 && u < 112; };
const HIGH = .92, RAIL = .34;

/** Coarse shape of the ground under the yard, so that long things bend softly with it and never step. */
class Lie {
  private h: Float32Array; private nx: number; private nz: number;
  constructor(land: (x: number, z: number) => number | null, private x0 = -300, private z0 = -960, x1 = 260, z1 = 1100, private d = 40) {
    this.nx = Math.ceil((x1 - x0) / d) + 1; this.nz = Math.ceil((z1 - z0) / d) + 1; const raw = Array.from({ length: this.nx * this.nz }, (_, i) => land(x0 + (i % this.nx) * d, z0 + Math.floor(i / this.nx) * d)), known = raw.filter((v): v is number => v !== null).sort((a, b) => a - b), mid = known[known.length >> 1] ?? 0;
    // A lamp of earth beside a bridge must not lift the tracks: every point takes the middle of itself and its neighbours.
    this.h = Float32Array.from(raw, (_, i) => { const u = i % this.nx, v = Math.floor(i / this.nx), l: number[] = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (u + a >= 0 && u + a < this.nx && v + b >= 0 && v + b < this.nz) { const q = raw[i + a + b * this.nx]; if (q !== null) l.push(q); } l.sort((a, b) => a - b); return l.length ? l[(l.length - 1) >> 1] : mid; });
  }
  at(x: number, z: number) { const u = THREE.MathUtils.clamp((x - this.x0) / this.d, 0, this.nx - 1.001), v = THREE.MathUtils.clamp((z - this.z0) / this.d, 0, this.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = i + j * this.nx, h = this.h; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + this.nx] * (1 - a) + h[k + this.nx + 1] * a) * b; }
}
function lay(o: THREE.Object3D, land: (x: number, z: number) => number | null) {
  const p = o.position, lie = new Lie((x, z) => { const h = land(p.x + x, p.z + z); return h === null ? null : h - p.y; }); o.userData.lie = lie;
  o.traverse(m => { const g = (m as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; if (!g || m.userData.rolls) return; const a = g.attributes.position, y = (m.userData.flat ??= Float32Array.from({ length: a.count }, (_, i) => a.getY(i))) as Float32Array; for (let i = 0; i < a.count; i++) a.setY(i, y[i] + lie.at(a.getX(i), a.getZ(i))); a.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); });
}
/** A line one can walk along. */
class Path {
  readonly s: number[] = [0]; readonly len: number;
  constructor(readonly p: P2[]) { p.slice(1).forEach((q, i) => this.s.push(this.s[i] + len(p[i], q))); this.len = this.s.at(-1)!; }
  at(s: number): P2 { let i = 1; while (i < this.s.length - 1 && this.s[i] < s) i++; return between(this.p[i - 1], this.p[i], (s - this.s[i - 1]) / (this.s[i] - this.s[i - 1])); }
}
/** Strips of colour, four corners each, facing up. */
function tops(list: [P2, P2, P2, P2, number, number][]): G { const pos: number[] = [], col: number[] = [], c = new THREE.Color(); for (const [a, b, d, e, y, h] of list) { c.set(h); for (const q of [a, d, b, a, e, d]) { pos.push(q[0], y, q[1]); col.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
/** A strip w wide along a to b, at the distance d beside it. Its front side is up. */
const strip = (a: P2, b: P2, w: number, d: number, y: number, c: number): [P2, P2, P2, P2, number, number] => { const l = len(a, b) || 1, n: P2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], o = (p: P2, k: number): P2 => [p[0] + n[0] * k, p[1] + n[1] * k]; return [o(a, d - w / 2), o(b, d - w / 2), o(b, d + w / 2), o(a, d + w / 2), y, c]; };

// ---- Trains. A carriage lies along z with its middle at 0, y = 0 is the top of the rail.
type Paint = { body: number; roof: number; band: number; door: number; glass?: number };
const RED = 0xc42a22, REGIO: Paint = { body: 0xe9e9e6, roof: RED, band: RED, door: RED }, COACH: Paint = { body: 0xd3d7da, roof: 0x8b9298, band: 0x27406b, door: 0x27406b }, GREY: Paint = { body: 0x26436f, roof: 0x565d63, band: 0xd7dadc, door: 0xd7dadc };
const W = 2.86, side = (y: number, h: number, z: number, l: number, c: number, out = .02) => [-1, 1].map(s => block(.05, h, l, s * (W / 2 + out - .025), y, z, c));
function carriage(l: number, p: Paint, o: { nose?: -1 | 1; low?: boolean; engine?: boolean } = {}): { paint: G[]; glass: G[] } {
  const paint: G[] = [], glass: G[] = [], n = o.nose ?? 0, cut = n && !o.engine ? 3.1 : n ? .9 : 0, body = l - cut, mid = -n * cut / 2, F = .42;
  paint.push(block(W, 3.05, body, 0, F, mid, p.body), block(W - .5, .5, l - 2, 0, 0, 0, 0x2b2d2f), prism(([[-W / 2, mid - body / 2], [W / 2, mid - body / 2], [W / 2, mid + body / 2], [-W / 2, mid + body / 2]] as P2[]), F + 3.05, F + 3.5, p.roof, [[-W / 2 + .45, mid - body / 2], [W / 2 - .45, mid - body / 2], [W / 2 - .45, mid + body / 2], [-W / 2 + .45, mid + body / 2]]));
  for (const z of [-l / 2 + 2.6, l / 2 - 2.6]) paint.push(...[-.75, .75].map(d => block(2.2, .85, .8, 0, -.05, z + d, 0x1d1e20)));
  paint.push(...side(F, .42, mid, body, p.band));
  if (o.engine) { paint.push(...side(F + 1.7, .3, mid, body, 0xd7dadc), block(1.8, .5, l * .5, 0, F + 3.4, 0, 0x4b5054)); glass.push(...side(F + 2, .7, mid + n * (body / 2 - 1.2), 1, 0x1f282e)); }
  else { const doors = o.low ? [-body * .22, body * .22] : [-body / 2 + 1, body / 2 - 1], wins = Math.floor(body / 1.9); for (const z of doors) { paint.push(...side(F + .1, 2.55, mid + z, 1.35, p.door, .03)); glass.push(...side(F + 1.35, .95, mid + z, .9, 0x20292f, .05)); }
    for (let i = 0; i < wins; i++) { const z = -body / 2 + (i + .5) * body / wins; if (doors.some(d => Math.abs(d - z) < 1.5)) continue; glass.push(...side(F + 1.3, 1.05, mid + z, 1.55, 0x20292f, .04)); }
    paint.push(block(1.7, .4, 3.2, 0, F + 3.4, mid - 3, 0x74797c), block(1.7, .34, 4, 0, F + 3.4, mid + 4, 0x74797c)); }
  if (n) { const a = mid + n * body / 2, b = n * l / 2, ring = (z: number, w: number): P2[] => [[-w / 2, Math.min(z, a)], [w / 2, Math.min(z, a)], [w / 2, Math.max(z, a)], [-w / 2, Math.max(z, a)]];
    if (o.engine) { paint.push(block(W, 1.6, cut, 0, F, (a + b) / 2, p.body), prism(ring(b, W), F + 1.6, F + 3.4, p.body, [[-W / 2 + .2, Math.min(a, a + n * .2)], [W / 2 - .2, Math.min(a, a + n * .2)], [W / 2 - .2, Math.max(a, a + n * .2)], [-W / 2 + .2, Math.max(a, a + n * .2)]])); glass.push(block(2.3, .85, .1, 0, F + 1.95, a + n * .62, 0x1a2126)); }
    else { // A hood that leans back in two steps, black between red cheeks.
      const e = (t: number) => a + (b - a) * t, slope = (y0: number, y1: number, t0: number, t1: number, w: number, c: number) => prism(n > 0 ? [[-w / 2, a], [w / 2, a], [w / 2, e(t0)], [-w / 2, e(t0)]] : [[-w / 2, e(t0)], [w / 2, e(t0)], [w / 2, a], [-w / 2, a]], y0, y1, c, n > 0 ? [[-w / 2, a], [w / 2, a], [w / 2, e(t1)], [-w / 2, e(t1)]] : [[-w / 2, e(t1)], [w / 2, e(t1)], [w / 2, a], [-w / 2, a]]);
      paint.push(slope(F - .1, F + .9, .86, 1, W - .1, p.body), slope(F + .9, F + 1.7, 1, .8, W - .16, p.roof), slope(F + 1.7, F + 3.4, .8, .1, W - .2, p.roof), slope(F + .92, F + 1.68, 1.02, .82, W * .62, 0x17181a)); glass.push(slope(F + 1.75, F + 3, .815, .32, W * .66, 0x222c33)); } }
  return { paint, glass };
}
type Wagon = { l: number; g: { paint: G[]; glass: G[] } };
const regio = (n = 4): Wagon[] => Array.from({ length: n }, (_, i) => ({ l: i && i < n - 1 ? 17 : 21, g: carriage(i && i < n - 1 ? 16.7 : 20.7, REGIO, { nose: i === 0 ? -1 : i === n - 1 ? 1 : undefined, low: true }) }));
const express = (n = 6): Wagon[] => [...Array.from({ length: n }, () => ({ l: 26.4, g: carriage(25.6, COACH) })), { l: 19.6, g: carriage(18.6, GREY, { nose: 1, engine: true }) }];
/** Puts the first wagon s metres along the path and the others behind it. Calls back with middle and turn of each. */
function string(path: Path, s: number, list: Wagon[], put: (i: number, x: number, z: number, yaw: number) => void) { let at = s; list.forEach((w, i) => { const a = path.at(at + 2.5), b = path.at(at + w.l - 2.5); put(i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1])); at += w.l; }); }
const T = (i: number) => new Path(TRACKS[i]);

function yard() {
  const k = new Kit(), bulbs: G[] = [], ground: Parameters<typeof tops>[0] = [], bed: Parameters<typeof tops>[0] = [];
  // Stones, sleepers and two rails on every track. Tracks of the same fan overlap, so each bed lies a hair above the last one.
  TRACKS.forEach((p, i) => { const y = .13 + (i % 7) * .006; for (const [a, b] of p.slice(1).map((q, j): [P2, P2] => [p[j], q])) { const l = len(a, b), n = Math.max(1, Math.round(l / 40)); for (let j = 0; j < n; j++) { const u = between(a, b, j / n), v = between(a, b, (j + 1) / n); bed.push(strip(u, v, 3.7, 0, y, j % 2 ? 0x6e6258 : 0x675c53)); for (const d of [-.75, .75]) { ground.push(strip(u, v, .16, d - .05, RAIL - .08, 0x5b4638), strip(u, v, .07, d, RAIL, 0xa9aaa8)); } k.add('steel', ...[-.75, .75].map(d => { const o = on(u, v); return o.at(block(o.L, .16, .05, 0, RAIL - .18, -d, 0x5b4638))[0]; })); }
    const m = Math.floor(l / .75), dir: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let j = 0; j < m; j++) { const c = between(a, b, (j + .5) / m), e: P2 = [c[0] - dir[0] * .13, c[1] - dir[1] * .13], f: P2 = [c[0] + dir[0] * .13, c[1] + dir[1] * .13]; bed.push(strip(e, f, 2.5, 0, y + .045, j % 5 ? 0x8f8a80 : 0x857f75)); } } });
  k.add('concrete', tops(bed)).add('steel', tops(ground));
  // Platforms: grey slabs, a pale edge, the yellow line.
  for (const p0 of PLATFORMS) { const p = cw(p0); k.add('concrete', prism(p, -.6, HIGH, 0x9d988c), ...edges(p).flatMap(([a, b]) => { const o = on(a, b), g: G[] = [slab(o.L, .22, .07, 0, HIGH - .2, 0xc3beb2)]; if (o.L > 26) g.push(dye(new THREE.PlaneGeometry(o.L - 1, .16).rotateX(-Math.PI / 2).translate(0, HIGH + .012, 1), 0xd8b63a), dye(new THREE.PlaneGeometry(o.L - 1, .6).rotateX(-Math.PI / 2).translate(0, HIGH + .01, 1.5), 0x84807a)); return o.at(...g); })); }
  // Benches, bins, lamps and blue boards.
  for (const [a, b] of ROOFS) { const o = on(a, b); for (const x of spread(Math.floor(o.L / 24), o.L)) k.add('steel', ...o.at(block(2.2, .08, .5, x, HIGH + .45, .5, 0x4a5358), block(2.2, .5, .06, x, HIGH + .55, .75, 0x4a5358), block(.45, .8, .45, x + 3, HIGH, .3, 0x5b6366))).add('paint', ...o.at(block(.12, .55, 2.2, x + 6, HIGH + 2.7, 0, 0x1f3d78))); }
  // Canopies: two leaves of grey sheet that rise from the gutter over the row of posts, bent arms, a pale edge, a line of light.
  const canopy = ([a, b, w]: [P2, P2, number], y: number, c = 0x8f9391) => { const o = on(a, b), n = Math.max(2, Math.round(o.L / 11.8)), h = w / 2;
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(o.L, .12, h).rotateX(-s * .1).translate(0, y + h * .05, s * h / 2); k.add('paint', ...o.at(dye(g, c), block(o.L + .1, .34, .1, 0, y + h * .1 - .1, s * h, 0xc6cac8))); for (let i = 0; i < o.L / 3; i++) k.add('steel', ...o.at(dye(new THREE.BoxGeometry(.09, .14, h - .2).rotateX(-s * .1).translate(-o.L / 2 + i * 3 + 1.5, y + h * .05 - .13, s * h / 2), 0x5f6567))); }
    for (const x of spread(n, o.L)) k.add('steel', ...o.at(block(.26, y, .34, x, 0, 0, 0x656b6c), ...[-1, 1].flatMap(s => [beam([x, y - 1, 0], [x, y - .28, s * h * .32], .1, 0x656b6c, 4), beam([x, y - .28, s * h * .3], [x, y + h * .08 - .12, s * h * .92], .08, 0x656b6c, 4)])));
    bulbs.push(...o.at(...spread(Math.round(o.L / 6), o.L).map(x => block(3, .06, .1, x, y - .2, h * .45, 0xfff0d4)))); };
  for (const r of ROOFS) canopy(r, HIGH + 3.7); canopy(COACHROOF, 4.6, 0x7f8688);
  // Gantries: lattice posts on both sides of the fan, a beam across, wires over each track.
  const LINE = [-478, -424, -370, -316, -262, 150, 204, 258, 312, 366, 420], hang: { x: number; z: number; t: number }[][] = [];
  for (const zc of [...LINE, -96, -30, 36, 98]) { const hits: { x: number; z: number; t: number }[] = []; TRACKS.forEach((p, t) => { for (let i = 1; i < p.length; i++) { const f = ([x, z]: P2) => z - zc - .2 * (x - 0), a = f(p[i - 1]), b = f(p[i]); if (a * b <= 0 && a !== b) { const q = between(p[i - 1], p[i], a / (a - b)); if (!covered(q)) hits.push({ x: q[0], z: q[1], t }); } } }); hits.sort((a, b) => a.x - b.x); hang.push(hits); if (!hits.length) continue;
    const e0 = hits[0].x - 3.4, e1 = hits.at(-1)!.x + 3.4, feet = [e0, e1]; hits.forEach((q, i) => { if (i && q.x - hits[i - 1].x > 7.4 && q.x - Math.max(...feet.filter(v => v < q.x)) > 20) feet.push((q.x + hits[i - 1].x) / 2); }); feet.sort((a, b) => a - b);
    const P = (x: number): P2 => [x, zc + .2 * x], MAST = 0x9aa09f;
    for (const x of feet) { const [u, v] = P(x), R = .34, H = 9.2; for (const [i, j] of [[-R, -R], [R, -R], [R, R], [-R, R]]) k.add('steel', beam([u + i, 0, v + j], [u + i * .7, H, v + j * .7], .045, MAST, 3)); for (let y = 0, i = 0; y < H - .6; y += .75, i++) { const s = i % 2 ? 1 : -1, r = R * (1 - .3 * y / H); k.add('steel', beam([u - r * s, y, v - r], [u + r * s, y + .75, v - r], .025, MAST, 3), beam([u - r * s, y, v + r], [u + r * s, y + .75, v + r], .025, MAST, 3)); } k.add('concrete', block(1.1, .5, 1.1, u, 0, v, 0xa19d93)); }
    if (e1 - e0 < 12) { for (const q of hits) k.add('steel', beam([e0, 6.9, P(e0)[1]], [q.x, 6.5, q.z], .04, MAST, 4), beam([e0, 8.4, P(e0)[1]], [q.x, 6.6, q.z], .025, MAST, 3)); }
    else for (let i = 1; i < feet.length; i++) { const [a, b] = [P(feet[i - 1]), P(feet[i])], n = Math.round(len(a, b) / 1.3); for (const y of [7.9, 8.6]) k.add('steel', beam([a[0], y, a[1]], [b[0], y, b[1]], .06, MAST, 4)); for (let j = 0; j < n; j++) { const c = between(a, b, j / n), d = between(a, b, (j + 1) / n), s = j % 2; k.add('steel', beam([c[0], s ? 7.9 : 8.6, c[1]], [d[0], s ? 8.6 : 7.9, d[1]], .03, MAST, 3)); } }
    if (e1 - e0 >= 12) for (const q of hits) k.add('steel', beam([q.x, 7.9, q.z], [q.x, 5.9, q.z], .03, 0x6b6f70, 3), block(.14, .4, .14, q.x, 7.3, q.z, 0x7a4a3a)); }
  for (let g = 1; g < LINE.length; g++) { if (LINE[g] - LINE[g - 1] > 60) continue; for (const a of hang[g - 1]) { const b = hang[g].find(q => q.t === a.t); if (!b) continue; k.add('steel', beam([a.x, 5.9, a.z], [b.x, 5.9, b.z], .014, 0x4a3a30, 3)); const M: [number, number, number] = [(a.x + b.x) / 2, 6.45, (a.z + b.z) / 2]; k.add('steel', beam([a.x, 7.2, a.z], M, .012, 0x4a3a30, 3), beam(M, [b.x, 7.2, b.z], .012, 0x4a3a30, 3)); } }
  // Trains that rest at the platforms and on the sidings.
  for (const [t, s, list] of [[5, 30, regio(4)], [23, 40, express(5)], [2, 60, regio(4)], [29, 120, regio(5)], [32, 60, regio(4)], [42, 120, express(6)], [28, 40, express(5)], [36, 20, regio(4)]] as [number, number, Wagon[]][]) { const path = T(t); if (path.len < s + list.reduce((v, w) => v + w.l, 0)) continue; string(path, s, list, (i, x, z, yaw) => { for (const w of ['paint', 'glass'] as const) k.add(w, ...list[i].g[w].map(g => g.rotateY(yaw).translate(x, RAIL, z))); }); }
  // Two that come and go.
  const all = k.done(lights(bulbs, 0xffeccb)), roll: Run[] = [];
  for (const [line, list, stop, every, shift] of [[`-274.5,1097 -180,743 -145,540 -123,456 -30.5,6.5 20,-247 52.5,-408 73,-508 101,-589 184,-785 212,-875`, regio(4), 1010, 210, 60], [`231,-930 200,-782 156,-559.5 149.5,-527 72,-140.5 59.5,-77.5 46.5,-12 24,100.5 14.5,143.5 3,188.5 -21.5,276 -42,336 -139.5,587 -164.5,692.5 -274.5,1097`, express(5), 700, 260, 150]] as [string, Wagon[], number, number, number][]) {
    const cars = list.map(w => { const o = new THREE.Group(); o.add(made(w.g.paint, 'paint'), made(w.g.glass, 'glass')); o.children.forEach(c => { c.userData.rolls = true; }); o.userData.rolls = true; all.add(o); return o; }); roll.push({ path: new Path(L(line)), list, cars, stop, every, shift }); }
  all.userData.roll = roll; return all;
}
interface Run { path: Path; list: Wagon[]; cars: THREE.Object3D[]; stop: number; every: number; shift: number }
const RUN = 72, REST = 40, ease = (t: number) => 1 - (1 - t) ** 2;
function roll(o: THREE.Object3D, time: number) {
  for (const r of (o.userData.roll ?? []) as Run[]) {
    const t = (time + r.shift) % r.every, long = r.list.reduce((s, w) => s + w.l, 0), last = r.path.len - long - 2, s = t < RUN ? ease(t / RUN) * r.stop : t < RUN + REST ? r.stop : t < 2 * RUN + REST ? r.stop + ((t - RUN - REST) / RUN) ** 2 * (last - r.stop) : -1, seen = s >= 0 && s <= last;
    r.cars.forEach(c => { c.visible = seen; }); if (!seen) continue;
    string(r.path, last - s < 0 ? 0 : s, r.list, (i, x, z, yaw) => { const lie = o.userData.lie as Lie | undefined, a = Math.sin(yaw) * 7, b = Math.cos(yaw) * 7, y0 = lie?.at(x - a, z - b) ?? 0, y1 = lie?.at(x + a, z + b) ?? 0, c = r.cars[i]; c.position.set(x, (y0 + y1) / 2 + RAIL, z); c.rotation.set(-Math.atan2(y1 - y0, 14), yaw, 0, 'YXZ'); });
  }
}

// ---- The old station house of the sixties: brown-grey walls, a white box with the name on top, glass doors under a long ribbed canopy. A food hall today.
// ESTIMATED: the long sides, the roof.
const HALL = L('8,-48 -7,-51 -13,-20 -12,-20 -29.5,61 -28.5,61 -34,89 11,98 22.5,46.5 21.5,46.5 32,2 34,-10.5 40,-41.5');
function old() {
  const k = new Kit(), f = new Facade(), H = 10.8, WALL = 0x79726a, p = cw(HALL), bulbs: G[] = [], court = cw(L('-18,63.5 -21.5,79.5 3,84.5 6.5,68.5'));
  k.add('stone', solid(p, [court], 0, H, WALL), ...cornice(p, [[H - .1, .15, .35]], 0x9b958a)).add('concrete', solid(outset(p, -.5), [outset(court, .4)], H - .05, H + .08, 0x6f6d68));
  for (const [a, b] of edges(p)) { const o = on(a, b); if (o.L < 14) continue; const n = Math.round(o.L / 4.2); k.add('glass', ...o.at(...spread(n, o.L).map((x, i) => slab(3, i % 5 === 3 ? 2.6 : 3.5, .08, x, .3, 0x35444b)))).add('steel', ...o.at(...spread(n, o.L).flatMap(x => [-1.5, 0, 1.5].map(d => slab(.1, 3.5, .14, x + d, .3, 0x2c3134))))); if (o.L > 60) k.add('glass', ...o.at(...spread(Math.round(o.L / 5), o.L).map(x => slab(3.6, 1.5, .08, x, 7.4, 0x3c4a50)))); }
  // North front: canopy, name, the plain wall with a paler patch where the big board hung.
  const o = on([-7, -51], [40, -41.5]), lid = (l: number, d: number, x: number, z: number) => { k.add('paint', ...o.at(block(l, .3, d, x, 4.5, z, 0x5d5a55), ...Array.from({ length: Math.round(l / .45) }, (_, i) => block(.16, .85, .08, x - l / 2 + .2 + i * .45, 4.35, z - d / 2 - .04, 0xc4c5c1)), block(l, .8, .06, x, 4.37, z - d / 2, 0x9fa19d))); };
  lid(o.L + 8, 5.4, 0, -2.7); k.add('stone', ...o.at(slab(30, 1.6, .06, -4, 5.7, 0x8f8b84))); for (const x of spread(7, o.L)) k.add('steel', ...o.at(block(.3, 4.4, .3, x, 0, -4.6, 0x45484a)));
  k.add('stone', ...o.at(block(27, 5.2, 13, -5, H, 9, 0xd9d8d3), block(27.6, .4, 13.6, -5, H + 5.1, 9, 0xb7b5ae))).add('paint', ...o.at(...word('POZNAŃ GŁÓWNY', -5, H + 1.3, 2.1, 0x2c4d86, { out: .3 }).map(g => g.translate(0, 0, 2.5)))); bulbs.push(...o.at(...word('POZNAŃ GŁÓWNY', -5, H + 1.3, 2.1, 0x9fc0ff, { out: .34, thick: .07 }).map(g => g.translate(0, 0, 2.5)), ...spread(9, o.L).map(x => block(1.6, .08, .2, x, 4.3, -2.6, 0xfff0d4))));
  for (const [x, z, w, d] of [[-14, 30, 8, 5], [4, 40, 10, 6], [12, 6, 6, 6], [-20, 84, 6, 4]]) k.add('paint', block(w, 1.8, d, x, H, z, 0x9b9e9c));
  return k.done(f.mesh(), lights(bulbs, 0xffeccb));
}

// ---- Stairs from Most Dworcowy down to the square and the platforms: walls of pale stone, blue rails, a lift of glass beside each.
// ESTIMATED: how high the bridge lies over the ground.
const STAIRS: [P2, P2, number][] = [[[-3.5, -181], [-7.5, -161], 3], [[19.5, -178], [15.5, -158], 4], [[88, -164.5], [84, -145], 3]];
function flights() {
  const k = new Kit(), H = 6, BLUE = 0x2f5596, STONE = 0xb9ab8d;
  for (const [a, b, w] of STAIRS) { const o = on(a, b), n = 30, r = o.L / n; k.add('stone', ...o.at(...Array.from({ length: n }, (_, i) => block(r + .01, H * (1 - (i + 1) / n) + .02, w, -o.L / 2 + (i + .5) * r, 0, 0, i % 2 ? STONE : 0xaea083))));
    for (const s of [-1, 1]) { k.add('stone', ...o.at(...Array.from({ length: 10 }, (_, i) => block(o.L / 10 + .02, H * (1 - i / 10) + .35, .3, -o.L / 2 + (i + .5) * o.L / 10, 0, s * (w / 2 + .15), STONE)))).add('steel', ...o.at(beam([-o.L / 2, H + 1.25, s * (w / 2 + .15)], [o.L / 2, 1.15, s * (w / 2 + .15)], .05, BLUE, 4), beam([-o.L / 2, H + .85, s * (w / 2 + .15)], [o.L / 2, .75, s * (w / 2 + .15)], .035, BLUE, 4), ...Array.from({ length: 11 }, (_, i) => post(.04, .04, 1, -o.L / 2 + i * o.L / 10, H * (1 - i / 10) + .2, s * (w / 2 + .15), BLUE, 4)))); }
    k.add('stone', ...o.at(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => block(.4, H + 4, .4, -o.L / 2 + 1.6 + u * 1.2, 0, w / 2 + 2.1 + v * 1.2, 0xc4bba4)), block(3, .5, 3, -o.L / 2 + 1.6, H + 3.6, w / 2 + 2.1, 0xc4bba4), block(3, .4, 3, -o.L / 2 + 1.6, H + .2, w / 2 + 2.1, 0xc4bba4))).add('glass', ...o.at(block(2.2, H + 3.6, 2.2, -o.L / 2 + 1.6, 0, w / 2 + 2.1, 0x7e98a4))); }
  return k.done();
}
const glow = (r: number) => (o: THREE.Object3D, time: number, n: number) => { flood(o, n, 0xffeccb, .16, r); shine(o, n); roll(o, time); };
export default [
  { name: 'Poznań Główny · Perony', lat: 52.4017, lon: 16.9115, look: 0, build: yard, fit: lay, move: glow(8) },
  { name: 'Stary Dworzec', lat: 52.4017, lon: 16.9115, look: 0, build: old, fit: lay, move: glow(8) },
  { name: 'Most Dworcowy · Schody', lat: 52.4017, lon: 16.9115, look: 0, build: flights, fit: lay },
] satisfies Landmark[];
