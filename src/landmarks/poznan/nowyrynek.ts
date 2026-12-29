import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { beam, block, cornice, Kit, outset, post, prism, type P2 } from './kit';
import { between, cw, edges, grid, len, slab, spread, type Skin } from './bits';
import { on, type G } from './stare';

// Nowy Rynek: five office houses round a small square, where the bus station was. Outlines after OpenStreetMap, x east and z south from 52.4005, 16.9197.
// Fronts after street photos on Mapillary (CC BY-SA 4.0) by Fixtor, 6b17d8c50e264a46 and and987, 2024 to 2026. No names or signs of firms.
const LAT = 52.4005, LON = 16.9197, night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };
const move = (p: P2[], [x, z]: P2): P2[] => p.map(([u, v]) => [u - x, v - z]);
const place = ([x, z]: P2) => ({ lat: +(LAT - z / 111250).toFixed(6), lon: +(LON + x / 67917).toFixed(6), look: 0 });
const wob = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
const glass = (colour: number, bay: number, floor: number): Skin => ({ style: 'glass', colour, bay, floor, above: true });
const machines = (k: Kit, y: number, list: [number, number, number, number, number][]) => { for (const [x, z, w, d, h] of list) k.add('paint', block(w, h, d, x, y, z, 0x8f9496), block(w * .4, .5, d * .5, x, y + h, z, 0xb0b4b4)); };

// ---- E, the tower: a net of brown metal over glass, seventeen fields wide at its foot; towards the square the floors step back by one field three times. The two topmost rows are an open net.
// ESTIMATED: the steps on the southern side.
const CE: P2 = [62, -45], TE = move([[39.2, -71.9], [85.7, -72], [83.1, -25.4], [37.9, -14.5]], CE);
const PERGOLA: P2[][] = [move([[50.9, -111], [40.2, -86.8], [66.8, -89.4]], CE), move([[51.2, -106.4], [44, -90.2], [61.9, -92]], CE)];
function tower() {
  const k = new Kit(), f = new Facade(), BROWN = 0x5d443d, B = 2.72, F = 3.8, Y0 = 4.6, bulbs: G[] = [], [nw, ne, se, sw] = TE;
  const step = (n: number): P2[] => { const t = n * B; return cw([[nw[0] + t, nw[1]], ne, [se[0] + t * .055, se[1] - t], [sw[0] + t, sw[1] - t * 1.24]]); };
  const net = (p: P2[], y0: number, y1: number) => k.add('paint', ...edges(p).flatMap(([a, b]) => grid(a, b, y0, y1, B, F, BROWN, { wide: .62, band: .82, out: .42 })));
  let y = Y0; for (const [n, floors] of [[0, 2], [1, 1], [2, 2], [3, 9]]) { const p = step(n), y1 = y + floors * F; f.ring(p, y, y1, glass(0x55697c, B, F)); net(p, y, y1); k.add('concrete', prism(outset(p, -.2), y1 - .05, y1 + .12, 0x6f6a66)); if (n < 3) k.add('steel', ...edges(p).flatMap(([a, b]) => grid(a, b, y1 + .1, y1 + 1.1, B, .5, 0x3a2e2a, { wide: .05, band: .05, out: .06 }))); y = y1; }
  // The ground floor: taller panes; the corner to the crossing is cut out over two floors.
  { const p = step(0); f.ring(p, 0, Y0, { style: 'glass', colour: 0x43545c, bay: B, floor: Y0 }); k.add('paint', ...edges(p).flatMap(([a, b]) => grid(a, b, 0, Y0, B, Y0, BROWN, { wide: .62, band: .82, out: .42 }))); for (const [a, b, s] of [[p[0], p[1], 1], [p[1], p[2], -1]] as [P2, P2, number][]) { const o = on(a, b); k.add('concrete', ...o.at(...[0, 1].flatMap(i => [[.3, 3.9], [Y0 + .4, 3]].map(([v, h]) => slab(2.05, h, .12, s * (o.L / 2 - (i + .5) * B), v, 0x1b1716))))); } }
  // The open net on top, plant behind it.
  { const p = step(3), y1 = y + 2 * F; net(p, y, y1); net(outset(p, -.55), y, y1); k.add('paint', prism(outset(p, -7), y, y1 - .8, 0x4b4542), ...edges(p).flatMap(([a, b]) => on(a, b).at(block(len(a, b) + .4, .5, .9, 0, y1 - .25, .1, BROWN)))); machines(k, y1 - .8, [[6, -14, 6, 4, .7], [10, 2, 7, 5, .7]]); }
  // The pergola at the crossing: a triangle with broad posts, climbers and seats inside; a small one closes the view from the square (its place is ESTIMATED).
  const net3 = (ring: P2[], hole: P2[], H: number) => { const s = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z))); s.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z)))); k.add('paint', ...[ring, hole].flatMap((r, i) => edges(cw(r)).flatMap(([a, b]) => { const o = on(a, b), n = Math.max(2, Math.round(o.L / 3.1)); return o.at(slab(o.L + .3, 1.25, .3, 0, H - 1.25, 0x7a4a3a), ...Array.from({ length: n + 1 }, (_, j) => block(i ? .4 : .75, H - 1.2, .55, -o.L / 2 + j * o.L / n, 0, .15, 0x6d4336))); })));
    const lid = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, H - .3, 0).toNonIndexed(), q = lid.attributes.position.count, c = new THREE.Color(0x8e8a84), a = new Float32Array(q * 3); for (let i = 0; i < q; i++) c.toArray(a, i * 3); lid.deleteAttribute('uv'); lid.setAttribute('color', new THREE.BufferAttribute(a, 3)); k.add('concrete', lid); };
  net3(PERGOLA[0], PERGOLA[1], 5); for (const [x, z] of [[-10, -58], [-7, -52], [-13, -50]]) k.add('wood', block(1.6, 3.6, 1.6, x, 0, z, 0x5a4638)).add('concrete', block(2.6, .5, 2.6, x, 0, z, 0x9a968f));
  bulbs.push(...edges(cw(PERGOLA[1])).flatMap(([a, b]) => on(a, b).at(slab(len(a, b) - 3, .1, .12, 0, 3.7, 0xf3d899))), ...edges(step(0)).slice(0, 2).flatMap(([a, b]) => on(a, b).at(...spread(6, len(a, b)).map(x => block(1.2, .1, .1, x, 4, -.5, 0xf3d899)))));
  return k.done(f.mesh(), lights(bulbs, 0xffe0b0));
}

// ---- D: ground floor behind pale round columns, five floors in dark green metal ribs with narrow panes thrown over them, and to Wierzbięcice three glass boxes of two floors each, pushed out over the street.
// ESTIMATED: how far the boxes stand out, everything towards the yard.
const CD: P2 = [48, 38];
const D1 = move([[30.9, 4], [28.4, 37.3], [31.1, 37], [31.7, 36], [34.4, 33.2], [35.9, 32], [56.7, 30.3], [59.8, 32.3], [60.7, 33.2], [62.2, 51.5], [64.9, 51.3], [65.4, 58], [89.4, 56], [88.9, 49.4], [90.2, 49.2], [86, -.5]], CD);
const D2 = move([[5.1, 6], [.7, 77.1], [22.1, 74.2], [55, 69.7], [53.8, 54.8], [45.1, 55.5], [41.1, 55.1], [35.9, 53.2], [31.9, 49.9], [29.6, 45.2], [29.4, 42.6], [30.7, 37.7], [31.1, 37], [28.4, 37.3], [30.5, 3.8]], CD);
const TOP = move([[31.1, 2.4], [28.6, 34], [56.7, 30.3], [59.8, 32.3], [61, 37], [62.2, 57.6], [91.1, 55.8], [92, 49], [87.7, -2.3]], CD);
function ribs() {
  const k = new Kit(), f = new Facade(), F = 3.7, Y0 = 4.9, H = Y0 + 5 * F, GREEN = 0x26382f, bulbs: G[] = [], RUST = 0x6a4338;
  for (const [n, ring] of [D1, D2].entries()) {
    const p = cw(ring); k.add('paint', prism(p, Y0, H, 0x1f2e27)).add('concrete', prism(outset(p, -.3), H, H + .15, 0x67706a)); f.ring(outset(p, -2.6), 0, Y0, { style: 'glass', colour: 0x3a4a50, bay: 3, floor: Y0 });
    for (const [i, [a, b]] of edges(p).entries()) { const L = len(a, b), o = on(a, b), m = Math.round(L / .62), w = Math.floor(L / 3.1); if (L < 1.5) continue;
      k.add('paint', ...o.at(...Array.from({ length: m }, (_, j) => slab(.2, F * 5 + .35 + .3 * wob(j + i * 31), .17, -L / 2 + (j + .5) * L / m, Y0 - .2 - .15 * wob(j * 3), j % 4 ? GREEN : 0x34493c))));
      for (let v = 0; v < 5; v++) for (let j = 0; j < w; j++) { const r = wob(i * 71 + v * 13 + j * 7 + n * 3); if (r < .12) continue; const x = -L / 2 + (j + .5) * L / w + (r - .5) * 1.3; k.add('glass', ...o.at(slab(1.45, 2.75, .2, x, Y0 + v * F + .45, r > .5 ? 0x6b8290 : 0x4a5c66))).add('steel', ...o.at(slab(.07, 2.75, .23, x, Y0 + v * F + .45, 0x1a211d))); }
      if (L > 9) { const c = Math.round(L / 5.6); k.add('stone', ...o.at(...Array.from({ length: c }, (_, j) => post(.36, .36, Y0, -L / 2 + (j + .5) * L / c, 0, .75, 0xc4c1b8, 10)))); bulbs.push(...o.at(...spread(Math.max(1, Math.round(c / 2)), L).map(x => block(1.4, .08, .14, x, Y0 - .12, 1.7, 0xf3d899)))); } }
    k.add('paint', prism(outset(p, -.1), Y0 - .1, Y0 + .02, RUST)); }
  // The glass boxes over the eastern part.
  let y = H + 1.1; k.add('concrete', prism(outset(cw(D1), -1.4), H, y, 0x3a3532));
  for (const [i, d] of [0, -.9, -2.6].entries()) { const p = cw(outset(cw(TOP), d).map(([x, z]): P2 => [x + [.5, -.4, -.4][i], z])), y1 = y + 2 * F; k.add('paint', prism(p, y - .15, y, RUST)); f.ring(p, y, y1 - .5, glass(0x46596a, 1.5, F)); k.add('paint', ...edges(p).filter(([a, b]) => len(a, b) > 2).flatMap(([a, b]) => grid(a, b, y, y1 - .5, 1.5, F, 0x2b3338, { wide: .1, band: .32, out: .16 })), prism(outset(p, -.5), y1 - .5, y1, 0x282d30), ...cornice(p, [[y1 - .55, .12, .3]], 0x3c4448)); y = y1; }
  k.add('concrete', prism(outset(cw(TOP), -4), y, y + .1, 0x6c6f6d)); machines(k, y, [[10, -22, 14, 8, 3], [26, -4, 10, 9, 2.6]]); machines(k, H + .15, [[-32, 6, 8, 5, 2.2], [-34, 22, 6, 5, 1.8]]);
  return k.done(f.mesh(), lights(bulbs, 0xffe0b0));
}

// ---- A to Matyi: bands of pale stone, between them panes and dark ribbed panels that change place on every floor; the two lowest floors are one tall row.
// ESTIMATED: the southern side.
const CA: P2 = [-30, -138], RA = move([[-76.2, -164.5], [-73.4, -131.1], [-3.5, -117.2], [26.9, -119.7], [26.9, -125.4]], CA);
function matyi() {
  const k = new Kit(), f = new Facade(), F = 3.75, Y0 = 8.2, H = Y0 + 4 * F, PALE = 0xb9b6ac, DARK = 0x34363a, p = cw(RA), bulbs: G[] = [];
  f.ring(p, 0, Y0, glass(0x4a5c62, 3.2, 4.1)); f.ring(p, Y0, H, glass(0x5f7482, 3.2, F));
  for (const [i, [a, b]] of edges(p).entries()) { const o = on(a, b), n = Math.max(1, Math.round(o.L / 3.2)), w = o.L / n;
    k.add('stone', ...o.at(...[Y0 - .5, ...[1, 2, 3].map(j => Y0 + j * F - .5)].map(y => slab(o.L + .2, 1.05, .16, 0, y, PALE)), slab(o.L + .3, 1.3, .2, 0, H - .7, PALE), slab(o.L, .5, .14, 0, 0, 0x77756f)));
    k.add('paint', ...o.at(slab(o.L, .3, .12, 0, 4, DARK), ...Array.from({ length: n }, (_, j) => { const x = -o.L / 2 + (j + .5) * w; return [slab(1.15, Y0 - .5, .22, x + w * .3, .1, DARK), slab(.09, Y0 - .5, .26, x + w * .3 - .62, .1, 0xc9c8c2), ...[0, 1, 2, 3].flatMap(v => { const s = [-.26, .04, .3, -.08][(v + i) % 4] * w + (wob(j + v * 5) - .5) * .3; return [slab(1.2, F - 1, .22, x + s, Y0 + v * F + .53, DARK), slab(.08, F - 1, .26, x + s + .64, Y0 + v * F + .53, 0xc9c8c2)]; })]; }).flat()));
    if (o.L > 40) bulbs.push(...o.at(...spread(9, o.L).map(x => block(1.3, .1, .12, x, 3.8, -.4, 0xf3d899)))); }
  k.add('concrete', prism(outset(p, -.4), H, H + .15, 0x74746f)); machines(k, H, [[-14, -4, 14, 6, 2.6], [12, 6, 12, 5, 2.4], [-34, -14, 8, 6, 2.2]]);
  return k.done(f.mesh(), lights(bulbs, 0xffe0b0));
}

// ---- B: a white frame of narrow fields with dark panes, six floors, a small court open to the north. ESTIMATED: all sides but the northern and eastern one.
const CB: P2 = [-28, -78], RB = move([[-35, -75.5], [-45.1, -107.2], [-83.1, -114.8], [-77.5, -46.6], [26.7, -55.3], [26.8, -92.9], [-14.5, -101.1], [-12.5, -77.4]], CB);
function white() {
  const k = new Kit(), f = new Facade(), F = 3.75, Y0 = 4.4, H = Y0 + 5 * F, WHITE = 0xd3d4d0, p = cw(RB), bulbs: G[] = [];
  f.ring(p, 0, Y0, { style: 'glass', colour: 0x4a5a5f, bay: 3.6, floor: Y0 }); f.ring(p, Y0, H, glass(0x3f4e55, 1.8, F));
  for (const [a, b] of edges(p)) { k.add('stone', ...grid(a, b, Y0, H, 3.6, F, WHITE, { wide: .55, band: .85, out: .28 }), ...grid(a, b, 0, Y0, 3.6, Y0, WHITE, { wide: .55, band: .3, out: .28 })).add('paint', ...grid(a, b, Y0, H, 1.8, 0, 0x8f9493, { wide: .16, out: .2 })); if (len(a, b) > 30) bulbs.push(...on(a, b).at(...spread(8, len(a, b)).map(x => block(1.2, .1, .12, x, 3.9, -.4, 0xf3d899)))); }
  k.add('stone', ...cornice(p, [[H - .3, .3, 1]], WHITE)).add('concrete', prism(outset(p, -.4), H, H + .15, 0x7a7a76)); machines(k, H, [[-30, 14, 14, 7, 2.6], [14, 8, 16, 8, 2.8], [36, -4, 8, 6, 2.2], [-42, -18, 7, 7, 2]]);
  return k.done(f.mesh(), lights(bulbs, 0xffe0b0));
}

// ---- C is being built (November 2025 to 2027, six floors planned). The plot follows the map. ESTIMATED: how far the building has grown, cranes, cabins.
const CC: P2 = [-43, 14], PLOT = move([[-20.1, -49.1], [-16, 3.6], [-9.5, 77.5], [-19.4, 79.7], [-54.9, 83.9], [-64.6, 75], [-68, 63.6], [-75.3, -11.3], [-78.2, -41.8], [-76.8, -44]], CC), RC = move([[-27, -39], [-18, 70], [-50, 75], [-58, 66], [-60, 58], [-68, -35.5]], CC);
function site() {
  const k = new Kit(), p = cw(RC), F = 3.9, RAW = 0xa5a29a, YEL = 0xd8a428, red: G[] = [], inside = ([x, z]: P2) => edges(p).reduce((s, [a, b]) => (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !s : s, false);
  const at: P2[] = []; for (let x = -24; x < 26; x += 7.6) for (let z = -52; z < 62; z += 7.6) if (inside([x + 1.5, z]) && inside([x - 1.5, z])) at.push([x, z]);
  for (const [i, part] of [p, p, cw([...p.map(([x, z]): P2 => [x, Math.max(z, -18)])])].entries()) { k.add('concrete', prism(part, (i + 1) * F - .3, (i + 1) * F, RAW), ...at.filter(([, z]) => i < 2 || z > -17).map(([x, z]) => block(.5, F - .3, .5, x, i * F, z, 0x98958d))); }
  k.add('concrete', ...at.filter(([, z]) => z > 2).map(([x, z]) => block(.45, 2.6, .45, x, 3 * F, z, 0x98958d)), ...[[-6, -22], [4, 34]].map(([x, z]) => block(8, 4.6 * F, 7, x, 0, z, 0xb0ada5)));
  k.add('steel', ...edges(p).flatMap(([a, b]) => grid(a, b, 2 * F, 2 * F + 1.1, 2.4, .55, 0xc98a2c, { wide: .05, band: .05, out: .05 })));
  for (const [x, z, h, t] of [[-24.5, -14, 47, .5], [27.5, 30, 40, 2.5]]) { const e = (g: G[]) => g.map(q => q.rotateY(t).translate(x, 0, z)), g: G[] = [block(4, .8, 4, 0, 0, 0, RAW)];
    for (const [u, v] of [[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]]) g.push(block(.16, h, .16, u, 0, v, YEL)); for (let y = 0, i = 0; y < h - 2; y += 2, i++) { const s = i % 2 ? 1 : -1; for (const d of [-.8, .8]) g.push(beam([-.8 * s, y, d], [.8 * s, y + 2, d], .06, YEL, 3), beam([d, y, -.8 * s], [d, y + 2, .8 * s], .06, YEL, 3)); }
    g.push(block(1.5, 1.8, 1.5, 1.6, h - 1, 0, 0xe4e4df), block(.2, 7, .2, 0, h, 0, YEL), beam([0, h + 7, 0], [30, h + 1.4, 0], .05, 0x3b3b3b, 3), beam([0, h + 7, 0], [-11, h + .4, 0], .05, 0x3b3b3b, 3), block(44, .14, .14, 22, h + 1.4, 0, YEL), ...[-.6, .6].map(d => block(56, .16, .16, 16, h, d, YEL)), block(3, 2.4, 1.6, -10.5, h - 2.2, 0, 0x8c8a84), beam([24, h, 0], [24, h - 22, 0], .04, 0x2f2f2f, 3), block(.5, .7, .5, 24, h - 22.6, 0, YEL));
    for (let u = 0, i = 0; u < 43; u += 2.2, i++) g.push(beam([u, h, i % 2 ? .6 : -.6], [u + 1.1, h + 1.4, 0], .05, YEL, 3), beam([u + 1.1, h + 1.4, 0], [u + 2.2, h, i % 2 ? -.6 : .6], .05, YEL, 3)); k.add('paint', ...e(g)); red.push(...e([block(.35, .35, .35, 0, h + 7, 0, 0xff5040)])); }
  for (const [a, b] of edges(cw(PLOT))) { const L = len(a, b), n = Math.max(1, Math.round(L / 3.5)); for (let i = 0; i < n; i++) { const o = on(between(a, b, i / n), between(a, b, (i + 1) / n)); k.add('paint', ...o.at(block(o.L + .02, 2, .06, 0, .05, 0, i % 6 ? 0xc3c8c8 : 0x9fa8ac), block(.09, 2.2, .1, o.L / 2, 0, .06, 0x6d7375))); } }
  for (let i = 0; i < 6; i++) k.add('paint', block(2.5, 2.6, 6, -30.4 + (i % 2) * 2.6, .1 + Math.floor(i / 2 % 2) * 2.7, 18 + Math.floor(i / 4) * 6.4, i % 3 ? 0xdfe1dd : 0x44729a));
  return k.done(lights(red, 0xff3020));
}
export default [
  { name: 'Nowy Rynek E', ...place(CE), build: tower, move: night(0xffdcb8, .22, 16) },
  { name: 'Nowy Rynek D', ...place(CD), build: ribs, move: night(0xffe0b4, .2, 14) },
  { name: 'Nowy Rynek A', ...place(CA), build: matyi, move: night(0xffe6c8, .2, 12) },
  { name: 'Nowy Rynek B', ...place(CB), build: white, move: night(0xffe6c8, .2, 12) },
  { name: 'Nowy Rynek C · Budowa', ...place(CC), build: site, move: night(0xffeccb, .12, 10) },
] satisfies Landmark[];
