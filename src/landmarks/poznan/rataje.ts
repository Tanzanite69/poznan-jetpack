import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, dye, group, Kit, ngon, outset, post, prism, type P2 } from './kit';
import { between, cw, edges, grid, len, slab, word } from './bits';
import { onDeck } from './mosty';
import { on, type G } from './stare';

// Posnania, the shopping centre in Rataje. The outline is OpenStreetMap's, corner by corner; the hall over the main door stands before it on its own. Fronts after street photos of 2025 and one of the main door.
// ESTIMATED: the north-eastern and eastern walls, and all that stands on the roof.
const OUT: P2[] = [[94.4, -127], [84.4, -131], [82.9, -127.4], [55.8, -138.3], [55.2, -142.7], [47.6, -141.6], [11.1, -156.4], [13.9, -163.2], [4.3, -167], [1.5, -160.2], [-21.8, -169.6], [-26.6, -171.5], [-40.2, -177], [-34.4, -191.9], [-72.4, -207.1], [-76.8, -196.1], [-84.3, -199.1], [-87, -193.5], [-91, -184.9], [-94.5, -181.5], [-96, -176], [-164, -157], [-170, -156.8], [-182.4, -153], [-174.5, -126.1], [-176.4, -125.5], [-173.9, -117], [-171.9, -117.6], [-156.3, -64.9], [-158.3, -64.3], [-155.7, -55.6], [-153.9, -56.2], [-140.5, -11.2], [-142.5, -10.7], [-139.9, -2], [-138, -2.6], [-136.8, 1.5], [-132.5, 1], [-130.3, 8.5], [-132.1, 12.5], [-128.5, 14.3], [-126.4, 21.8], [-130.5, 23.1], [-123.6, 46.4], [-125.4, 46.9], [-123, 55.6], [-121, 55], [-116.3, 72.3], [-111.9, 83.9], [-107.4, 91.4], [-99.9, 98.9], [-86.4, 106.4], [-87.3, 108.1], [-79.2, 112.2], [-78.3, 110.4], [-22.5, 138.4], [4.8, 149.4], [5.7, 147.1], [15.7, 151.2], [14.8, 153.4], [37.4, 162.5], [36, 165.8], [44.3, 169.2], [45.7, 165.8], [113, 193.2], [125, 182.7], [140.1, 145.1], [142.9, 146.1], [145.6, 139.6], [142.8, 138.5], [161.5, 91.7], [170, 70.7], [170.9, 68.5], [133.6, 53.1], [134.1, 51.7], [127.6, 49], [127.1, 50.4], [59.7, 22.9], [60.4, 21], [52.2, 17.6], [51.4, 19.7], [37.8, 14.2], [46.9, -8.5], [43.5, -10.2], [46.6, -18], [50.2, -16.9]];
/** The dark towers that carry names of shops: they stand out of the wall by two metres. */
const PYLON: [P2, P2][] = [[[-173.9, -117], [-176.4, -125.5]], [[-155.7, -55.6], [-158.3, -64.3]], [[-139.9, -2], [-142.5, -10.7]], [[-123, 55.6], [-125.4, 46.9]], [[-79.2, 112.2], [-87.3, 108.1]], [[44.3, 169.2], [36, 165.8]], [[52.2, 17.6], [60.4, 21]], [[127.6, 49], [134.1, 51.7]], [[142.8, 146.1], [145.6, 139.6]]];
/** The hall of glass over the main door: straight in the middle, round at both ends. */
const HALL: P2[] = [[-170, -152], [-170.4, -157], [-168.6, -161.8], [-164.5, -165.4], [-159, -167.6], [-130, -172.4], [-104, -179.4], [-98.4, -179.3], [-93.4, -176.6], [-90.4, -171.4], [-89.4, -165], [-92, -152], [-106, -141], [-150, -132], [-166, -140]];
const DRUMS: P2[] = [[169.9, 82.8], [125.2, 194.8]], R = 12.4;

function posnania() {
  const k = new Kit(), f = new Facade(), PALE = 0xc8c4ba, SEAM = 0xa29d92, BAND = 0x51453d, DARK = 0x413a36, H = 16.3, TOP = 21, bulbs: G[] = [], p = cw(OUT), tag = 0xe9e7e0;
  const rnd = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  // The body: pale stone, a brown band all the way round under the roof, a parapet.
  k.add('stone', prism(p, 0, H - .9, PALE)).add('paint', ...cornice(p, [[H - 1.7, .1, 1.7]], BAND)).add('concrete', prism(outset(p, -.5), H - .1, H + .05, 0x85837b));
  const near = (a: P2, b: P2) => PYLON.some(([u, v]) => len(between(a, b, .5), between(u, v, .5)) < 2), inside = ([x, z]: P2) => x > -168 && x < -98 && z < -160;
  edges(p).forEach(([a, b], e) => {
    const o = on(a, b), m = between(a, b, .5); if (o.L < 9 || near(a, b) || inside(m)) return;
    const g: G[] = [], slots: G[] = [], n = Math.round(o.L / 4.2), step = o.L / n;
    for (let i = 1; i < n; i++) g.push(slab(.06, H - 1.8, .03, -o.L / 2 + i * step, 0, SEAM));
    for (const y of [4.9, 7.4, 9.9, 12.4]) g.push(slab(o.L, .06, .03, 0, y, SEAM));
    // Upright slots, dark or the colour of sand, strewn over the panels.
    for (let i = 0; i < o.L / 1.5; i++) { const r = rnd(i * 7 + e * 131), q = rnd(i * 3 + e * 17); slots.push(slab(.22, .9 + r, .05, -o.L / 2 + 1 + (o.L - 2) * rnd(i + e * 57), 5.4 + Math.floor(q * 4) * 2.4, r < .35 ? 0x6d6152 : r < .8 ? 0xc7a56a : 0xe3ddcf)); }
    k.add('stone', ...o.at(...g, ...slots));
    // Shop windows by the pavement in the south, doors for goods in the north, high slits towards Pleszewska.
    if (m[1] > 60 && m[0] < 110) { const W = Math.floor(o.L / 7); for (let i = 0; i < W; i++) { const x = -o.L / 2 + (i + .5) * o.L / W; k.add('glass', ...o.at(slab(5.4, 3.7, .08, x, .3, 0x4c5a5e))).add('paint', ...o.at(slab(5.8, .3, .2, x, 4, DARK), slab(.12, 3.7, .16, x, .3, DARK))); } }
    else if (m[1] < -100 && m[0] > -30) for (let x = -o.L / 2 + 5; x < o.L / 2 - 4; x += 8.5) k.add('paint', ...o.at(slab(4.2, 4.4, .12, x, .1, 0x7b7d7c), slab(4.8, .35, .5, x, 4.5, DARK)));
    else { const W = Math.floor(o.L / 13); for (let i = 0; i < W; i++) k.add('glass', ...o.at(slab(1, 5.4, .1, -o.L / 2 + (i + .5) * o.L / W, 8, 0x343b3e))).add('paint', ...o.at(slab(2.4, 2.6, .12, -o.L / 2 + (i + .5) * o.L / W + 3, .1, 0x6f6a62))); }
  });
  for (const [a, b] of PYLON) { const o = on(a, b); k.add('paint', ...o.at(block(o.L - .1, H + 1.4, 3.4, 0, 0, 1.6, DARK), ...Array.from({ length: 6 }, (_, i) => slab(o.L - .1, .05, .03, 0, 3 + i * 2.4, 0x5f554f)))); bulbs.push(...o.at(...[13.4, 11.6, 9.8, 8].map((y, i) => slab(o.L * (.5 + .13 * (i % 3)), .55, .12, 0, y, tag)))); }
  // The corner by the square: two floors with large windows beside the hall.
  { const q: [P2, P2][] = [[[-72.4, -207.1], [-34.4, -191.9]], [[-182.4, -153], [-170, -156.8]], [[-174.5, -126.1], [-182.4, -153]]]; for (const [a, b] of q) { const o = on(a, b), n = Math.round(o.L / 6.4); for (let i = 0; i < n; i++) { const x = -o.L / 2 + (i + .5) * o.L / n; k.add('glass', ...o.at(slab(4.8, 4, .1, x, .4, 0x4b5b61), slab(4.8, 3.8, .1, x, 7, 0x5a6e76))).add('paint', ...o.at(slab(.12, 4, .16, x, .4, DARK), slab(.12, 3.8, .16, x, 7, DARK), slab(5.1, .3, .4, x, 4.4, DARK))); } } }

  // The hall of glass. Its lower half shows the doors, a canopy hangs on black struts.
  const h = cw(HALL), front = edges(h).filter(([a, b]) => between(a, b, .5)[1] < -153);
  k.add('glass', prism(h, .1, TOP - .8, 0x86a9ba)).add('paint', ...cornice(h, [[TOP - 1, .25, 1.1]], 0x453f3f)).add('concrete', prism(outset(h, -.6), TOP, TOP + .15, 0x7f7f7a));
  for (const [a, b] of front) k.add('steel', ...grid(a, b, .1, TOP - 1, 2.7, 2.05, 0x2f373b, { wide: .09, band: .09, out: .12 })).add('glass', ...on(a, b).at(slab(len(a, b), 3.4, .05, 0, TOP - 4.6, 0x9db4b6)));
  { const a: P2 = [-159, -167.6], b: P2 = [-104, -179.4], o = on(a, b), W = 47, y = 4.9;
    k.add('paint', ...o.at(block(W, .45, 7.5, 0, y, -2.4, 0x3a3c3e))).add('steel', ...o.at(...Array.from({ length: 16 }, (_, i) => block(.18, .5, 8, -W / 2 + 1 + i * (W - 2) / 15, y + .4, -2.6, 0x2c2f31))));
    bulbs.push(...o.at(block(W - 1, .8, .25, 0, y - .95, -1.2, 0xf3d899)));
    for (let i = 0; i < 6; i++) { const x = -W / 2 + 4 + i * (W - 8) / 5; k.add('steel', ...o.at(...([[x - 2.6, -5.4], [x + 2.6, -5.4], [x, -5.8]] as P2[]).map(([u, v]) => beam([u, y + .5, v], [x, y + 4.4, .3], .11, 0x25282a, 5)))); }
    // Two round doors stand in front of the wall, three more pairs between them.
    for (const [x, z] of [[-143.8, -172.6], [-157.6, -168.4], [-135, -171.2]]) k.add('glass', post(2.6, 2.6, 3.7, x, .1, z, 0x55707b, 14)).add('paint', post(2.85, 2.85, .3, x, 3.7, z, 0x2c2f31, 14));
    k.add('paint', ...o.at(...word('posnania', -8, 8.4, 2.1, 0xf4f4f2)));
    bulbs.push(...o.at(...word('posnania', -8, 8.4, 2.1, 0xf4f4f2, { out: .32, thick: .1 }))); }
  // The door in the south: glass higher than the roof in a frame of the same stone, a canopy of beams.
  { const a: P2 = [-8.5, 143.9], b: P2 = [21, 156], o = on(b, a); k.add('glass', ...o.at(block(20, 17.6, 3, 0, 0, .9, 0x5b7a86))).add('steel', ...o.at(...Array.from({ length: 9 }, (_, i) => slab(.1, 17.6, .8, -10 + i * 2.5, 0, 0x2f373b)), ...Array.from({ length: 8 }, (_, i) => slab(20, .1, .8, 0, 1 + i * 2.2, 0x2f373b)))).add('paint', ...o.at(block(20.6, .8, 4, 0, 17.4, .7, BAND), block(20, .3, 5, 0, 5, -2.8, 0x4a4540), ...Array.from({ length: 11 }, (_, i) => block(.2, .35, 6, -9.6 + i * 1.92, 5.3, -3, 0x4a4540))));
    bulbs.push(...o.at(...word('posnania', 1, 10.4, 1.6, 0xf4f4f2, { out: 1.1 }), block(18, .5, .2, 0, 4.3, -.9, 0xf3d899))); }

  // Two round ramps to the car park: pale foot, dark net between thin posts, the name on the rim.
  for (const [i, [x, z]] of DRUMS.entries()) {
    const T = 20.6, ringOf = (r: number, n = 40) => ngon(r, n, 0, x, z);
    k.add('stone', prism(ringOf(R), 0, 5.2, PALE)).add('paint', prism(ringOf(R - .5), 5.2, T - .5, 0x2e2b2c), ...[5.3, 9.1, 12.9, 16.7, T - .4].map(y => prism(ringOf(R + .12), y, y + .28, 0x4b4545)), ...ringOf(R + .2).map(([u, v]) => post(.1, .1, T - 5.2, u, 5.2, v, 0x5a5353, 4)));
    // The net leans from post to post, so that it glitters.
    { const q = ringOf(R + .05); k.add('steel', ...q.flatMap((a, j) => [0, 1, 2, 3].map(s => { const b = q[(j + 1) % q.length], y = 5.4 + s * 3.8; return beam([a[0], y, a[1]], [b[0], y + 3.6, b[1]], .035, 0x6d6664, 3); }))); }
    const turn = i ? 2.62 : 1.9; k.add('paint', ...word('posnania', 0, T, 3, 0xf1f1ee, { r: R - .4, out: .35 }).map(g => g.rotateY(-turn).translate(x, 0, z))); bulbs.push(...word('posnania', 0, T, 3, 0xf1f1ee, { r: R - .3, out: .3, thick: .09 }).map(g => g.rotateY(-turn).translate(x, 0, z)));
    for (const t of i ? [2.2, 2.9] : [1.2, 1.75, 2.3]) k.add('glass', ...[block(5, 2.9, .5, 0, .1, -R + .2, 0x1b1d1e).rotateY(-t).translate(x, 0, z)]).add('paint', ...[block(6, .9, .5, 0, 3.2, -R - .1, 0x26282a), block(1, .6, .6, -1, 3.35, -R - .12, 0x2f6fc0)].map(g => g.rotateY(-t).translate(x, 0, z)));
  }
  // Louvred side of the car park between the two ramps.
  { const o = on([161.5, 91.7], [130, 170]); k.add('paint', ...o.at(...[6, 9.6, 13.2].flatMap(y => [slab(o.L - 6, 2.2, .1, 0, y, 0x2f2c2c), ...[0, .7, 1.4].map(d => slab(o.L - 6, .14, .3, 0, y + .2 + d, 0x6b6460))]))); }

  // The roof: glass over the streets of shops, which run in a loop, machines in rows, a deck for cars in the east.
  { const LOOP: P2[] = [[-126, -146], [-112, -92], [-92, -26], [-74, 36], [-46, 84], [6, 112], [62, 134], [110, 146], [128, 104], [84, 70], [26, 50], [-10, 20], [-2, -40], [14, -92], [-30, -130], [-84, -146]];
    edges(LOOP).forEach(([a, b], i) => { const o = on(a, b), n = Math.round(o.L / 6); k.add('glass', ...o.at(block(o.L - 3, .5, 6, 0, H, 0, 0x7f9aa3), prism([[-o.L / 2 + 1.5, -3], [o.L / 2 - 1.5, -3], [o.L / 2 - 1.5, 3], [-o.L / 2 + 1.5, 3]], H + .5, H + 1.9, 0x8aa5ad, [[-o.L / 2 + 1.5, -.1], [o.L / 2 - 1.5, -.1], [o.L / 2 - 1.5, .1], [-o.L / 2 + 1.5, .1]]))).add('steel', ...o.at(...Array.from({ length: n + 1 }, (_, j) => [-1, 1].map(s => beam([-o.L / 2 + 1.5 + j * (o.L - 3) / n, H + .55, s * 3], [-o.L / 2 + 1.5 + j * (o.L - 3) / n, H + 1.98, 0], .09, 0xc3c8c8, 4))).flat()));
      if (i % 3 === 0) k.add('glass', post(7, 6.6, 1.6, a[0], H, a[1], 0x7f9aa3, 20)).add('steel', post(7.3, 7.3, .4, a[0], H, a[1], 0xb9bdbc, 20)); });
    for (let i = 0; i < 46; i++) { const x = -150 + (i * 47) % 200, z = -130 + (i * 71) % 260, q: P2 = [x, z]; if (!within(q, p, 9) || edges(LOOP).some(([a, b]) => off(q, a, b) < 9)) continue; k.add('paint', block(5 + i % 3 * 2, 1.8 + i % 2, 3.4, x, H, z, i % 4 ? 0xb1b3b0 : 0x94979a).rotateY(0)); }
    for (let r = 0; r < 4; r++) { const o = on([36 + r * 0 + r * 12, 143 - r * 24], [118 + r * 6, 176 - r * 26]); k.add('stone', ...o.at(...Array.from({ length: Math.floor(o.L / 2.6) }, (_, i) => block(.12, .03, 4.8, -o.L / 2 + i * 2.6, H + .05, 0, 0xdcdad2)))); } }
  // On the square: a bundle of thin posts in black and white, low walls with benches.
  for (let i = 0; i < 16; i++) { const x = -181 + (i % 8) * 1.7 + (i > 7 ? .8 : 0), z = -176 - (i % 8) * 2.6 - (i > 7 ? 3 : 0), t = 4.6 + rnd(i) * 1.6; k.add('paint', post(.11, .11, 1.8, x, 0, z, 0x2b2b2b, 6), post(.11, .11, t - 1.8, x, 1.8, z, 0xe8e8e4, 6)); }
  for (const [a, b] of [[[-176, -170], [-168, -184]], [[-112, -214], [-90, -222]]] as [P2, P2][]) { const o = on(a, b); k.add('stone', ...o.at(block(o.L, .9, .8, 0, 0, 0, 0x57534f))).add('wood', ...o.at(block(o.L, .1, .9, 0, .9, 0, 0x9c7b56))); }
  return k.done(f.mesh(), lights(bulbs, 0xffeccb));
}
/** How far a point is from a line between two others, and whether it lies in an outline at least d from its edge. */
const off = (q: P2, a: P2, b: P2) => { const u = b[0] - a[0], v = b[1] - a[1], t = THREE.MathUtils.clamp(((q[0] - a[0]) * u + (q[1] - a[1]) * v) / (u * u + v * v), 0, 1); return Math.hypot(a[0] + u * t - q[0], a[1] + v * t - q[1]); };
const within = (q: P2, p: P2[], d: number) => edges(p).reduce((s, [a, b]) => (a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0] ? !s : s, false) && edges(p).every(([a, b]) => off(q, a, b) > d);

// ---- Bridges over the Warta, in the same way as mosty.ts: the game lays the deck, these are railings, lamps and piers. x runs along the bridge, y = 0 is the deck.
// Bearings and sizes after OpenStreetMap, railings and lamps after street photos of 2025 and 2026. ESTIMATED: the piers, which no photo showed.
/** A thin upright bar without top and bottom. */
const stick = (h: number, x: number, y: number, z: number, c: number) => { const g = new THREE.BoxGeometry(.03, h, .04); g.setIndex(Array.from(g.index!.array).filter((_, i) => i < 12 || i >= 24)); return dye(g.toNonIndexed().translate(x, y + h / 2, z), c); };
/** Edge of the deck in short fields that can follow it: a railing of close bars, the girder below, a guard rail beside the road. */
function edge(k: Kit, half: number, z: number, c: number, o: { every: number; bars: number; deep: number; girder: number; guard: number; h?: number }) {
  const n = Math.round(half * 2 / o.every), l = half * 2 / n, s = Math.sign(z), h = o.h ?? 1.15;
  for (let i = 0; i < n; i++) { const x = -half + (i + .5) * l; k.add('paint', block(l + .02, .08, .12, x, h - .08, z, c), block(l + .02, .07, .08, x, .12, z, c), block(.1, h, .12, x - l / 2, 0, z, c), ...Array.from({ length: o.bars }, (_, j) => stick(h - .22, x - l / 2 + (j + 1) * l / (o.bars + 1), .15, z, c)));
    k.add('steel', block(l + .02, .3, .07, x, .5, z - s * o.guard, 0x8f8a80), block(.13, .8, .12, x, 0, z - s * (o.guard - .09), 0x7d776d)).add('concrete', block(l + .02, .36, .55, x, -.37, z, 0xb8b4a8)).add('paint', block(l + .02, o.deep, .3, x, -.37 - o.deep, z - s * .6, o.girder)); }
}
/** Round-ended piers of concrete under a cross-beam. */
const piers = (k: Kit, xs: number[], half: number, top: number) => { for (const x of xs) k.add('concrete', block(2.1, 9, half * 2 - 5, x, -top - 9.7, 0, 0xa19d92), block(2.7, .75, half * 2 - 2, x, -top - .75, 0, 0xaba79c), ...[-1, 1].map(s => post(1.05, 1.05, 9, x, -top - 9.7, s * (half - 2.5), 0xa19d92, 10))); };
const mast = (k: Kit, bulbs: G[], x: number, z: number, arms: number[], h: number, c: number) => { k.add('paint', post(.16, .09, h, x, 0, z, c, 8), ...arms.flatMap(a => [beam([x, h - .1, z], [x, h + .35, z + a * .75], .05, c, 5), block(.28, .13, .85, x, h + .28, z + a, c)])); bulbs.push(...arms.map(a => block(.2, .05, .65, x, h + .23, z + a, 0xfff0d4))); };

const JADWIGA = { long: 95, half: 11 }, PRZEMYSL = { long: 105, half: 15 }, LECH = { long: 116, half: 7.2 };
/** Królowej Jadwigi: grey railings, masts on both footways that lean in with one arm and carry the wires of the tram. */
function jadwiga() {
  const k = new Kit(), bulbs: G[] = [], GREY = 0x9a9d98; for (const s of [-1, 1]) { edge(k, 95, s * 10.8, 0xb9b8ae, { every: 2.4, bars: 11, deep: 2.1, girder: 0x7f8785, guard: 2.6 }); for (let i = 0; i < 6; i++) mast(k, bulbs, -80 + i * 32, s * 8.6, [-s * 2.6], 9, GREY); }
  for (let i = 0; i < 6; i++) k.add('steel', beam([-80 + i * 32, 6.6, -8.6], [-80 + i * 32, 6.6, 8.6], .025, 0x4b4f50, 3)); piers(k, [-58, -20, 20, 58], 11, 2.5);
  return group(k.done(lights(bulbs, 0xffdca8)));
}
/** Przemysła I: blue-grey railings, one row of masts between the tram tracks with two lamps and two pairs of brackets for the wires. */
function przemysl() {
  const k = new Kit(), bulbs: G[] = [], BLUE = 0x7f98a6, GREY = 0xa5aaa9; for (const s of [-1, 1]) edge(k, 105, s * 14.8, BLUE, { every: 2.5, bars: 12, deep: 2.2, girder: 0x7a8688, guard: 1.9 });
  for (let i = 0; i < 7; i++) { const x = -96 + i * 32; mast(k, bulbs, x, 0, [-1.9, 1.9], 9.6, GREY); k.add('paint', post(.3, .3, .3, x, 0, 0, 0xb3b0a6, 8), ...[-1, 1].flatMap(s => [beam([x, 6.4, 0], [x, 6.1, s * 3], .05, GREY, 4), beam([x, 7.4, 0], [x, 6.15, s * 2.4], .03, GREY, 4)])); }
  piers(k, [-62, -21, 21, 62], 15, 2.6); return group(k.done(lights(bulbs, 0xffdca8)));
}
/** Lecha: two decks side by side. Yellow railings and masts on the outer edge by the footway, grey ones between them. */
function lech(out: number) {
  const k = new Kit(), bulbs: G[] = []; for (const s of [-1, 1]) edge(k, 116, s * 7, s === out ? 0xcdb95c : 0x9a9f9d, { every: 2.6, bars: 9, deep: 2.3, girder: 0x74807f, guard: s === out ? 2.1 : .7 });
  for (let i = 0; i < 7; i++) mast(k, bulbs, -102 + i * 34, out * 6.4, [-out * 2.4], 10, 0xc0b06a); piers(k, [-70, -24, 24, 70], 7.2, 2.7);
  return group(k.done(lights(bulbs, 0xffdca8)));
}
const lit = (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, 0xfff0d0, .3, 10); shine(o, n); };

export default [
  { name: 'Posnania', lat: 52.3965106, lon: 16.9561174, look: 0, build: posnania, move: (o, _t, n) => { flood(o, n, 0xffe6c4, .35, 14); shine(o, n); } },
  { name: 'Most Królowej Jadwigi', lat: 52.398104, lon: 16.940563, look: 21.1, build: jadwiga, move: lit, ...onDeck(JADWIGA, 21.1) },
  { name: 'Most Przemysła I', lat: 52.381891, lon: 16.935627, look: 13.9, build: przemysl, move: lit, ...onDeck(PRZEMYSL, 13.9) },
  { name: 'Most Lecha', lat: 52.428868, lon: 16.963743, look: 50.5, build: () => lech(1), move: lit, ...onDeck(LECH, 50.5) },
  { name: 'Most Lecha · wschód', lat: 52.428964, lon: 16.963935, look: 50.5, build: () => lech(-1), move: lit, ...onDeck(LECH, 50.5) },
] satisfies Landmark[];
