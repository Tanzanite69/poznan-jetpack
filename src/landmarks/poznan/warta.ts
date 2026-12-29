import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, lights, shine } from '../kit';
import { block, beam, cornice, dye, gable, hip, Kit, lathe, ngon, outset, plate, post, prism, type P2 } from './kit';
import { cw, slab } from './bits';
import { on, tri, type G } from './stare';

// Along the Warta: the old slaughterhouse, the gasworks, the city beach. Outlines after OpenStreetMap, looks after street photos (see the commit), backs ESTIMATED.
const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

/** Wide things on uneven ground: every point goes up or down with the ground under its nearest anchor (or under itself, for a cover on a slope). Local metres. */
export const settle = (look: number, anchors: P2[] | 'drape'): Pick<Landmark, 'fit'> => ({
  fit(o, land) {
    const c = Math.cos(look * Math.PI / 180), s = Math.sin(look * Math.PI / 180), high = (x: number, z: number) => { const h = land(o.position.x + x * c - z * s, o.position.z + x * s + z * c); return h === null ? null : h - o.position.y; };
    const at = anchors === 'drape' ? [] : anchors.map(([x, z]) => high(x, z));
    o.traverse((m) => {
      const g = (m as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; if (!g) return;
      const p = g.attributes.position, y = (m.userData.flat ??= Float32Array.from({ length: p.count }, (_, i) => p.getY(i))) as Float32Array;
      const near = anchors === 'drape' ? null : (m.userData.near ??= Uint16Array.from({ length: p.count }, (_, i) => { let best = 0, d = Infinity; anchors.forEach(([x, z], j) => { const e = (x - p.getX(i)) ** 2 + (z - p.getZ(i)) ** 2; if (e < d) { d = e; best = j; } }); return best; })) as Uint16Array;
      for (let i = 0; i < p.count; i++) { const h = near ? at[near[i]] : high(p.getX(i), p.getZ(i)); if (h !== null) p.setY(i, y[i] + h); }
      p.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
    });
  },
});
const R = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// ---- Stara Rzeźnia, the slaughterhouse of 1900, empty since long: yellow-brown brick with dark red bands, stepped gables with little brick caps, flat halls.
const BRICK = 0xb58a5c, RED = 0x7a4433, TILE = 0x96513a, TAR = 0x55534f;
/** A brick body with a dark foot, red bands and a cornice. */
function brick(k: Kit, f: Facade, ring: P2[], h: number, floor: number, o: { bay?: number; roof?: number; c?: number; style?: 'brick' | 'hall' } = {}) {
  const p = cw(ring), c = o.c ?? BRICK; f.ring(p, 0, h, { style: o.style ?? 'brick', colour: c, bay: o.bay ?? 3.2, floor, seed: ring[0][0] * .137, above: true });
  k.add('brick', ...cornice(p, [[0, .12, .8], [h - .9, .1, .22], [h - .45, .22, .5]], RED)); for (let y = floor; y < h - 1.5; y += floor) k.add('brick', ...cornice(p, [[y - .15, .08, .28]], RED)); k.add('concrete', prism(outset(p, -.2), h, h + .12, o.roof ?? TAR));
}
/** A gable wall over a front from a to b: shoulders with small capped turrets, a taller one on the top. */
function crown(k: Kit, a: P2, b: P2, x: number, w: number, y: number, h: number) {
  const o = on(a, b), s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, 1); s.lineTo(.9, h); s.lineTo(-.9, h); s.lineTo(-w / 2, 1); s.lineTo(-w / 2, 0);
  const cap = (u: number, v: number, t: number) => [block(1.1, t, .9, u, v, -.05, RED), block(1.4, .22, 1.2, u, v + t, -.05, RED), prism([[u - .6, -.6], [u + .6, -.6], [u + .6, .5], [u - .6, .5]], v + t + .22, v + t + .8, RED, [[u - .1, -.1], [u + .1, -.1], [u + .1, .1], [u - .1, .1]])];
  k.add('brick', ...o.at(plate(s, .6, -.1, BRICK).translate(x, y, 0), ...[-1, 1].flatMap(q => [beam([x + q * w / 2, y + 1, -.1], [x + q * .9, y + h, -.1], .2, RED, 4), ...cap(x + q * w / 2, y - .4, 2.2)]), ...cap(x, y + h - .5, 1.5), tri(2.4, .8, x, y + h * .62, .25, RED)));
  k.add('glass', ...o.at(...[-.85, .85].map(u => slab(1, h * .36, .16, x + u, y + .5, 0x2b353a)))).add('stone', ...o.at(...[-.85, .85].map(u => slab(.09, h * .36, .2, x + u, y + .5, 0xcfccc2))));
}
const YARD = { mid: [[-56.6, -11.4], [-35.3, -11.5], [-34.3, 5.1], [-37, 9.2], [-37.4, 22.7], [-53.7, 22.7], [-57.1, 11.4]] as P2[], great: [[-12.6, -93], [-18.1, -101.6], [7.4, -101.6], [7.4, -93], [43.1, -93.4], [43.1, -71], [40.3, -70.9], [40.2, -20.8], [-13.4, -20.5], [-11.7, -39]] as P2[], south: [[-12.5, -20.4], [40.2, -20.8], [40.1, 4.6], [22.5, 4.5], [22.3, 8], [5.4, 8], [5.3, 11.5], [-12.5, 11.4]] as P2[], front: R(5.4, 8, 22.3, 29.4), w1: R(-137, -5, -83.4, 22.2), w1e: R(-83.4, -4.9, -77.8, 22.4), w2: R(-137, -40.8, -77, -16.8), w3: R(-136.7, -79.4, -80.5, -52.4), north: [[-49.4, -63.5], [-53.1, -62.1], [-54.2, -48.8], [-48.1, -45.3], [-38.2, -45.4], [-37.7, -58.6], [-42.3, -63.4]] as P2[], v1: R(15, -129, 32.7, -108.6), v2: R(33, -126, 63.3, -107.4), e1: R(74.4, -7.8, 90.9, 10), e2: R(74.5, -65, 91.1, -48.4) };
function slaughterhouse() {
  const k = new Kit(), f = new Facade(), Y = YARD;
  // The inn in the middle: low rooms around a taller house with two gables, outer stairs on its southern side.
  brick(k, f, Y.mid, 7.4, 3.7); { const c = R(-52.5, -8.5, -38.5, 12); brick(k, f, c, 12.4, 4.1, { bay: 2.9 }); k.add('tiles', hip(14, 20.5, -45.5, 1.75, 12.5, 16.4, TILE, 6.6, .6)); crown(k, [-52.5, 12], [-52.5, -8.5], 5.2, 7, 12.2, 4.6); crown(k, [-38.5, 12], [-52.5, 12], 0, 7, 12.2, 4.6); crown(k, [-38.5, -8.5], [-38.5, 12], -5, 7, 12.2, 4.6);
    k.add('brick', ...[[-50, -4], [-42, 3], [-42, -6]].map(([x, z]) => block(1.1, 3.4, 1.1, x, 13.6, z, RED)), ...Array.from({ length: 7 }, (_, i) => block(.42, .5 * (i + 1), 2.4, -46 + i * .42, 0, 24, 0x9d8a72)), block(3, 3.5, 2.4, -41.5, 0, 24, BRICK)).add('wood', ...on([-37.4, 22.7], [-53.7, 22.7]).at(slab(1.6, 2.9, .3, -3.9, 3.5, 0x4a3a2c))); }
  // The great halls: low aisles, over them long lanterns of glass with bent roofs.
  brick(k, f, Y.great, 6.8, 6.8, { bay: 4, style: 'hall' }); brick(k, f, Y.south, 7.8, 3.9, { bay: 3.6 });
  for (const x of [-1.5, 15, 31.5]) { const z0 = x > 30 ? -90 : -99, z1 = -24, L = z1 - z0, m = (z0 + z1) / 2; k.add('glass', block(6.4, 2.6, L, x, 6.8, m, 0x59676b)).add('steel', ...[-1, 1].flatMap(s => [...Array.from({ length: Math.round(L / 2.4) + 1 }, (_, i) => block(.08, 2.6, .1, x + s * 3.22, 6.8, z0 + i * L / Math.round(L / 2.4), 0x3d3a36)), block(.1, .12, L, x + s * 3.22, 8, m, 0x3d3a36)]));
    const a = (r: number) => Array.from({ length: 7 }, (_, i): P2 => [-3.9 + i * 1.3, r + 1.1 * Math.sin(i / 6 * Math.PI)]), s = new THREE.Shape([...a(0), ...a(-.3).reverse()].map(([u, v]) => new THREE.Vector2(u, v))); k.add('concrete', plate(s, L + 1, z0 - .5, TAR).translate(x, 9.4, 0)); }
  // The two-storey head of the halls, gable to the south.
  brick(k, f, Y.front, 9.4, 4.7, { bay: 3 }); k.add('tiles', gable(16.9, 21.4, 13.85, 18.7, 9.5, 13.6, 'z', TILE, -.7)); crown(k, [22.3, 29.4], [5.4, 29.4], 0, 12, 9.3, 5.4); crown(k, [22.3, 8], [22.3, 29.4], 4, 6.4, 9.2, 4); crown(k, [5.4, 29.4], [5.4, 8], -4, 6.4, 9.2, 4); k.add('brick', block(1.6, 6, 1.2, 8.6, 10.4, 17, RED), block(1.9, .4, 1.5, 8.6, 16.4, 17, RED));
  // Western halls, side by side, with a house of two floors at the end.
  for (const [r, h] of [[Y.w1, 6], [Y.w2, 6.4], [Y.w3, 6]] as [P2[], number][]) { brick(k, f, r, h, h, { bay: 4.4, style: 'hall' }); const [x0, z0] = r[0], [x1, z1] = r[2]; k.add('concrete', gable(x1 - x0 - 1, z1 - z0 - 1, (x0 + x1) / 2, (z0 + z1) / 2, h, h + 2.3, 'x', TAR, 0)); }
  brick(k, f, Y.w1e, 8.2, 4.1, { bay: 2.9 });
  brick(k, f, Y.north, 9.6, 4.6); k.add('tiles', prism(outset(cw(Y.north), .4), 9.7, 13.4, TILE, [[-47.5, -54.5], [-47.5, -54.3], [-47.4, -54.2], [-46, -54.2], [-44.6, -54.2], [-44.5, -54.3], [-44.5, -54.5]]));
  // Offices and flats towards the streets.
  for (const [r, h, fl] of [[Y.v1, 11.2, 3.7], [Y.v2, 5, 5], [Y.e1, 11.2, 3.7], [Y.e2, 11.2, 3.7]] as [P2[], number, number][]) { brick(k, f, r, h, fl); const [x0, z0] = r[0], [x1, z1] = r[2]; if (h > 6) { k.add('tiles', hip(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2, h + .1, h + 4.2, TILE)); crown(k, [x1, z1], [x0, z1], 0, 7, h - .2, 4); } }
  k.add('brick', post(1.5, 1, 24, 13, 0, -112, RED, 12), post(1.2, 1.2, .8, 13, 23.6, -112, 0x5f3328, 12));
  return k.done(f.mesh());
}

// ---- Gazownia, the gasworks: above all the tall pale chimney with a dark ring low on its shaft, brick halls with gables around it.
function gasworks() {
  const k = new Kit(), f = new Facade(), PALE = 0xb9ab8b, B = 0xa2603f, D = 0x7c4330, IRON = 0x4c5355;
  // The chimney. ESTIMATED from two photos: 50 metres high.
  k.add('brick', prism(ngon(3.5, 8, Math.PI / 8), 0, 4.2, B), ...cornice(ngon(3.5, 8, Math.PI / 8), [[4, .25, .5]], D), lathe([[0, 0], [2.75, 0], [2.6, 6], [1.75, 45.4], [0, 45.4]], PALE, 24).translate(0, 4.2, 0), ...[14, 22, 30, 38, 45].map(y => lathe([[0, 0], [2.86 - y * .0215, 0], [2.86 - y * .0215, .3], [0, .3]], 0xa19374, 24).translate(0, y, 0)), lathe([[1.8, 0], [2.15, .5], [2.15, 1.3], [1.6, 1.3]], 0x9c8e70, 24).translate(0, 48.4, 0));
  k.add('paint', lathe([[2.6, 0], [3.5, .7], [3.5, 3], [2.6, 3.4]], IRON, 24).translate(0, 9.6, 0), ...[10.3, 11.4, 12.6].map(y => dye(new THREE.TorusGeometry(3.52, .07, 4, 24).rotateX(Math.PI / 2).translate(0, y, 0), 0x343a3b)), ...Array.from({ length: 28 }, (_, i) => block(.5, .08, .08, 2.62 - i * .012, 13.6 + i * 1.2, 0, 0x343a3b)));
  const hall = (r: P2[], h: number, floor: number, along: 'x' | 'z' | 0, up = 3.6, style: 'brick' | 'hall' = 'brick') => {
    const p = cw(r); f.ring(p, 0, h, { style, colour: B, bay: 3.5, floor, seed: r[0][0] * .11, above: true }); k.add('brick', ...cornice(p, [[0, .14, .9], [h - .5, .24, .55]], D)); k.add('concrete', prism(outset(p, -.2), h, h + .12, 0x5f5d58));
    const [x0, z0] = r[0], [x1, z1] = r[2]; if (along) { k.add('tiles', gable(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2, h + .1, h + up, along, 0x7b4638, .3)); const ends: [P2, P2][] = along === 'x' ? [[[x0, z1], [x0, z0]], [[x1, z0], [x1, z1]]] : [[[x0, z0], [x1, z0]], [[x1, z1], [x0, z1]]];
      for (const [a, b] of ends) { const o = on(a, b); k.add('brick', ...o.at(tri(o.L + .8, up + .9, 0, h, .5, B), ...[-1, 1].flatMap(s => [beam([s * (o.L / 2 + .3), h + .2, -.3], [0, h + up + .8, -.3], .2, D, 4), block(1.2, 2.4, 1, s * (o.L / 2 - .1), h - .3, -.1, B), block(1.5, .3, 1.3, s * (o.L / 2 - .1), h + 2.1, -.1, D)]), block(1.3, 1.6, 1, 0, h + up, -.1, B), block(1.6, .3, 1.3, 0, h + up + 1.6, -.1, D))).add('glass', ...o.at(dye(new THREE.CylinderGeometry(up * .24, up * .24, .12, 16).rotateX(Math.PI / 2).translate(0, h + up * .42, -.55), 0x2d383c))); } }
  };
  hall(R(5.8, 4.4, 47.6, 32), 8.6, 4.3, 'x', 5.4); hall(R(6, -8.4, 32.8, 4.4), 7.4, 3.7, 0); hall(R(28.3, -29.9, 47, -8.6), 6.4, 6.4, 'z', 4.6, 'hall'); hall(R(7.5, -20.9, 28.3, -8.4), 6, 6, 'x', 3.8, 'hall'); hall(R(-48, 1.6, -16.9, 34.5), 6.2, 6.2, 0, 0, 'hall'); hall(R(-31.4, -15, -15.4, 1.5), 8, 4, 'x', 3.8);
  k.add('concrete', gable(29, 14, -32.4, 10, 6.2, 8.8, 'x', 0x67645e, 0), gable(29, 14, -32.4, 25.8, 6.2, 8.8, 'x', 0x67645e, 0));
  // The small round house beside the chimney.
  { const r = cw(ngon(5.2, 16, 0, -.8, -9.6)); f.ring(r, 0, 4.6, { style: 'brick', colour: B, bay: 2, floor: 4.6, above: true }); k.add('brick', ...cornice(r, [[4.2, .2, .5]], D)).add('slate', prism(outset(r, .4), 4.7, 6.8, 0x4d5254, ngon(.4, 16, 0, -.8, -9.6))); }
  return k.done(f.mesh());
}

// ---- KontenerART and the city beach: white containers in a yard, a fence of black boards, parasols, deck chairs, paper balls on strings.
const BEACH: P2[] = [[0, -34], [3, -20], [-4, -6], [6, -4], [10, 8], [2, 12], [-4, 20], [4, 24], [15, 20], [17, 2], [16, -14], [14, -28]];
function beach() {
  const k = new Kit(), W = 0xe4e2dc, BLACK = 0x2a2926, CLOTH = 0xe9e2d0, bulbs: G[] = [], PARTY = [0xc93a46, 0xe7b13c, 0xe3e0d8, 0xd96d8c, 0x4d9aa8];
  /** A container of 6 or 12 metres, its long side along x. */
  const box = (x: number, z: number, turn: number, c: number, L = 6, y = 0) => { const g: G[] = [block(L, 2.5, 2.4, 0, .1, 0, c), ...[-1, 1].flatMap(s => [...Array.from({ length: Math.round(L / .5) }, (_, i) => block(.16, 2.2, .06, -L / 2 + .25 + i * .5, .25, s * 1.22, c)), block(L + .06, .16, .08, 0, 2.5, s * 1.2, c), block(L + .06, .16, .08, 0, .08, s * 1.2, c)])]; k.add('paint', ...g.map(q => q.rotateY(turn).translate(x, y, z))); };
  box(0, -37, 1.35, W, 12); box(-3, 25, 1.45, W, 6); box(2.4, 19.6, -.12, W, 6); box(-4.6, 19.4, -.12, 0xb9483c, 6); box(-5.4, 25, 1.45, 0x2f6f86, 6, 2.6); box(17, 19.6, -.12, W, 12);
  k.add('glass', block(3, 1.3, .1, 17, 1, 18.3, 0x39484c), block(.1, 1.3, 4, 1.4, 1, -37, 0x39484c)).add('wood', block(3.4, .1, .7, 17, .95, 18, 0x8a6a45), block(9, .25, 5, 3, 0, 13.4, 0x937350), ...Array.from({ length: 34 }, (_, i) => block(.2, 2.9 + (i % 3) * .16, .07, 4 + i * .42, 0, -42.6 + i * .06, BLACK)), ...Array.from({ length: 20 }, (_, i) => block(.07, 2.9 + (i % 3) * .16, .2, 18.6 + i * .02, 0, -40 + i * .42, BLACK)));
  // Parasols, most of them open, tables and chairs beneath.
  BEACH.slice(0, 11).forEach(([x, z], i) => {
    const open = i % 4 !== 1; k.add('wood', post(.04, .04, 2.9, x, 0, z, 0x8d6b45, 6), block(.8, .06, .8, x + .9, .7, z, 0x9a7a52), block(.08, .7, .08, x + .9, 0, z, 0x6d5234)); k.add('paint', open ? prism(ngon(1.7, 8, 0, x, z), 2.35, 2.95, CLOTH, ngon(.08, 8, 0, x, z)) : post(.26, .06, 1.9, x, 1, z, CLOTH, 8), ...[-1, 1].flatMap(s => [block(.45, .06, .45, x + .9 + s * .85, .42, z, 0xf0eee8), block(.05, .5, .45, x + .9 + s * 1.07, .42, z, 0xf0eee8), block(.36, .4, .36, x + .9 + s * .85, .02, z, 0xc9c6be)]));
    // Two deck chairs looking to the river.
    for (const s of [-1, 1]) { const u = x - 1.3, v = z + s * 1.1, c = PARTY[(i + (s > 0 ? 2 : 0)) % 5]; k.add('wood', ...[-.32, .32].flatMap(d => [beam([u - .5, .05, v + d], [u + .5, .75, v + d], .025, 0xa98756, 4), beam([u + .5, .05, v + d], [u - .55, .95, v + d], .025, 0xa98756, 4)])).add('paint', beam([u - .52, .92, v], [u - .05, .34, v], .02, c, 4), prism([[u - .5, v - .28], [u - .1, v - .28], [u - .1, v + .28], [u - .5, v + .28]], .36, .4, c), block(.05, .75, .56, 0, 0, 0, c).rotateZ(.62).translate(u - .12, .34, v)); }
  });
  // Strings of balls and bulbs between tall poles.
  const poles: P2[] = [[-2, -28], [12, -20], [-6, -12], [12, -4], [-6, 6], [12, 14]]; k.add('wood', ...poles.map(([x, z]) => post(.09, .07, 4.6, x, 0, z, 0x5a4a38, 6)));
  poles.slice(1).forEach(([x, z], i) => { const [u, v] = poles[i], at = (t: number): [number, number, number] => [u + (x - u) * t, 4.5 - Math.sin(t * Math.PI) * .7, v + (z - v) * t]; for (let j = 0; j < 8; j++) { k.add('steel', beam(at(j / 8), at((j + 1) / 8), .012, 0x2b2b2b, 3)); const [a, b, c] = at((j + .5) / 8); if (j % 2) k.add('paint', dye(new THREE.IcosahedronGeometry(.3 + (j % 3) * .06, 1).translate(a, b - .4, c), PARTY[(i + j) % 5])); else bulbs.push(dye(new THREE.OctahedronGeometry(.08).translate(a, b - .1, c), 0xffe2a8)); } });
  return k.done(lights(bulbs, 0xffd08a));
}

export default [
  { name: 'Stara Rzeźnia', lat: 52.4134, lon: 16.9372, look: 6.3, build: slaughterhouse },
  { name: 'Stara Gazownia', lat: 52.406601, lon: 16.942885, look: 44, high: true, build: gasworks, move: night(0xffdcb0, .3, 30) },
  { name: 'KontenerART', lat: 52.406209, lon: 16.944791, look: 0, build: beach, move: night(0xffd9a0, .3, 5), ...settle(0, [...BEACH, [0, -37], [-3, 25], [17, 19.6], [11, -42], [18.6, -36]]) },
] satisfies Landmark[];
