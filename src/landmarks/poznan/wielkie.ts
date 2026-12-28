import * as THREE from 'three';
import type { Landmark } from '../index';
import { Facade, flood, shine } from '../kit';
import { beam, block, cornice, dye, face, gable, helm, hip, Kit, lancet, lathe, ngon, outset, plate, post, prism, rect, steps, wall, type P2, type Win } from './kit';
import { brewery, passage } from './browar';
import { stadium } from './stadion';
import { royal } from './zamek';

// ---- Cathedral on Ostrów Tumski. Brick towers, green copper helms, a ring of cream chapels.
function cathedral() {
  const k = new Kit(), B = 0xb5694b, CREAM = 0xdcc38f, COP = 0x6f9f8b, DARK = 0x3d4a45, W = 0xe6dcc4;
  const windows = (x0: number, x1: number, y0: number, y1: number, wins: Win[], c: number, q: number, x: number, z: number, trim = 0) => { const w = wall(x0, x1, y0, y1, wins, c, { deep: .5, trim: trim || c }); k.add(c === B ? 'brick' : 'stone', ...face([...w.stone, ...(trim ? [] : w.frames)], q, x, z)); if (trim) k.add('stone', ...face(w.frames, q, x, z)); k.add('glass', ...face(w.glass, q, x, z)).add('wood', ...face(w.wood, q, x, z)); };
  // West towers: four storeys with blind lancets and a clock.
  for (const s of [-1, 1]) {
    const x = -31.5, z = s * 9.3; k.add('brick', block(9, 38, 9, x, 0, z, B), ...[-1, 1].flatMap(a => [-1, 1].map(b => block(1.7, 27, 1.7, x + a * 4.6, 0, z + b * 4.6, B))));
    for (let q = 0; q < 4; q++) { windows(-4.5, 4.5, 0, 38, [{ x: 0, y: 7, w: 1.5, h: 7, gothic: true, trim: .3 }, { x: -1.9, y: 17.5, w: 1.3, h: 7.5, gothic: true, trim: .25 }, { x: 1.9, y: 17.5, w: 1.3, h: 7.5, gothic: true, trim: .25 }, { x: 0, y: 27.4, w: 1.9, h: 6.4, gothic: true, trim: .3 }], B, q, x + [0, 1, 0, -1][q] * 5.05, z + [-1, 0, 1, 0][q] * 5.05); k.add('paint', ...face([dye(new THREE.CylinderGeometry(1.05, 1.05, .15, 24).rotateX(Math.PI / 2), 0x20262a)], q, x + [0, 1, 0, -1][q] * 5.15, z + [-1, 0, 1, 0][q] * 5.15, 35.6)); }
    for (const y of [15.6, 26, 34.2]) k.add('stone', ...cornice(rect(10.1, 10.1, x, z), [[y, .15, .35]], W)); k.add('stone', ...cornice(rect(10.1, 10.1, x, z), [[37.6, .3, .4], [38, .65, .4]], W));
    k.add('copper', ...helm(x, z, 38.4, 5, 25, DARK));
  }
  windows(-4.4, 4.4, 0, 27, [{ x: 0, y: .2, w: 3.4, h: 7, gothic: true, trim: .8 }], B, 3, -33.2, 0); k.add('gold', dye(new THREE.TorusGeometry(2.7, .28, 6, 32).rotateY(Math.PI / 2).translate(-33.4, 17, 0), 0xcfc3a3)); k.add('glass', dye(new THREE.CylinderGeometry(2.6, 2.6, .1, 32).rotateZ(Math.PI / 2).translate(-33.3, 17, 0), 0x2f4654));
  for (let i = 0; i < 12; i++) k.add('stone', beam([-33.5, 17, 0], [-33.5, 17 + 2.6 * Math.sin(i * Math.PI / 6), 2.6 * Math.cos(i * Math.PI / 6)], .1, 0xcfc3a3, 4));
  { const g = new THREE.Shape(); g.moveTo(-5, 0); g.lineTo(5, 0); g.lineTo(0, 9); g.lineTo(-5, 0); k.add('brick', ...face([plate(g, .8, 0, B)], 3, -33, 0, 26.6)); }
  // Nave with buttresses, choir and apse.
  k.add('brick', block(50, 27, 11, -4, 0, 0, B), block(46, 11, 25, -6, 0, 0, B), prism(ngon(9.2, 8, Math.PI / 8, 20, 0), 0, 27, B));
  k.add('copper', gable(51, 11.6, -5, 0, 27, 36.5, 'x', COP, .3), prism(outset(ngon(9.2, 8, Math.PI / 8, 20, 0), .5), 27, 36, COP, ngon(.3, 8, Math.PI / 8, 17, 0)), ...[-1, 1].map(s => prism([[-30, s * 5.4], [22, s * 5.4], [22, s * 13.8], [-30, s * 13.8]], 11, 16, COP, [[-30, s * 5.4], [22, s * 5.4], [22, s * 5.6], [-30, s * 5.6]])));
  for (const s of [-1, 1]) windows(-24, 12, 15.5, 26.8, Array.from({ length: 6 }, (_, i): Win => ({ x: -20 + i * 5.6, y: 17, w: 2, h: 8, gothic: true, trim: .3 })), B, s < 0 ? 0 : 2, 0, s * 5.95);
  // Three helmed towers around the choir. The eastern one is the tallest.
  for (const [x, z, r, y, h] of [[25.4, 0, 5.2, 25, 23], [16.5, -11.4, 4.7, 24, 20], [15.6, 9.8, 4.7, 24, 20]]) {
    const p = ngon(r, 8, Math.PI / 8, x, z); k.add('brick', prism(p, 0, y, B)); k.add('stone', ...cornice(p, [[y - .9, .1, .9], [y, .4, .35]], W)).add('copper', ...helm(x, z, y + .35, r * 1.02, h, COP, 0x4f7565));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(Math.PI / 8) * r + .06, S = new THREE.Shape(); lancet(0, 13, 1.7, 8.5, S); k.add('glass', plate(S, .05, 0, 0x27343a, 5).rotateY(-a).translate(x + Math.sin(a) * c, 0, z - Math.cos(a) * c)); const F = new THREE.Shape(); lancet(0, 12.8, 2.3, 9.1, F); F.holes.push(lancet(0, 13, 1.7, 8.5)); k.add('brick', plate(F, .22, 0, 0x8e4a33, 5).rotateY(-a).translate(x + Math.sin(a) * (c + .12), 0, z - Math.cos(a) * (c + .12))); }
  }
  // Chapels: cream walls, round windows, lean-to copper roofs.
  const ring: P2[] = [[-27, -18.6], [13.6, -19.2], [21.6, -20.6], [28, -13.4], [33.5, -8], [33.5, 6.5], [28.5, 11.6], [21, 17.6], [13, 18.2], [-26, 18.8]];
  k.add('stone', prism(outset(ring, -.62), 0, 9.4, CREAM), ...cornice(ring, [[0, .2, 1], [9.1, .2, .4], [9.5, .55, .35]], W)); k.add('copper', prism(outset(ring, .3), 9.8, 14, COP, ring.map(([x, z]): P2 => [x * .72 + (x > 0 ? 3 : -4), z * .66])));
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(L / 6)), q = Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 2); if (i === ring.length - 1) return; windows(-L / 2, L / 2, 0, 9.3, Array.from({ length: n }, (_, j): Win => ({ x: (j - (n - 1) / 2) * L / n, y: 3, w: 1.7, h: 3.6, round: true, trim: .3 })), CREAM, q, (a[0] + b[0]) / 2 + Math.sin(q * Math.PI / 2) * .08, (a[1] + b[1]) / 2 - Math.cos(q * Math.PI / 2) * .08, W); });
  // The Golden Chapel at the east end: eight sides, white columns, saints, a green dome.
  const G = ngon(6.6, 8, Math.PI / 8, 36, 0); k.add('stone', prism(G, 0, 10.6, CREAM), ...cornice(G, [[0, .3, 1.2], [8.6, .15, .3], [10, .3, .35], [10.4, .7, .4]], W), ...G.flatMap(([x, z]) => [post(.45, .4, 7.6, 36 + (x - 36) * 1.03, 1.2, z * 1.03, W, 10), block(1.1, .8, 1.1, 36 + (x - 36) * 1.03, 8.6, z * 1.03, W), block(.9, 1.4, .9, 36 + (x - 36) * 1.02, 10.8, z * 1.02, W), lathe([[0, 0], [.42, 0], [.34, 1.2], [.4, 1.7], [.16, 2], [.22, 2.3], [0, 2.6]], 0xb8ab90, 8).translate(36 + (x - 36) * 1.02, 12.2, z * 1.02)]));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(Math.PI / 8) * 6.6 + .05, S = new THREE.Shape(); S.moveTo(-1.1, 4.6); S.lineTo(1.1, 4.6); S.lineTo(1.1, 6.4); S.absarc(0, 6.4, 1.1, 0, Math.PI, false); S.lineTo(-1.1, 4.6); k.add('glass', plate(S, .06, 0, 0x2c3a3e, 6).rotateY(-a).translate(36 + Math.sin(a) * c, 0, -Math.cos(a) * c)); }
  k.add('copper', lathe([[6.7, 0], [6.3, 1.6], [5.4, 3.3], [3.8, 4.8], [1.7, 5.7], [1.2, 5.8], [1.3, 6.5], [.7, 7.1], [.15, 7.6], [.08, 9], [0, 9]], COP, 32).translate(36, 10.8, 0)).add('gold', dye(new THREE.SphereGeometry(.3, 8, 6).translate(36, 19.8, 0), 0xd2a94c));
  return k.done();
}

// ---- Imperial Castle: rough sandstone, the clock tower at the corner of Święty Marcin.
function castle() {
  const k = new Kit(), S = 0xc4a87f, D = 0xae9068, ROOF = 0x49525c, body = new Facade();
  const T: [number, number, number, number] = [-44.2, 27, 15.8, 26], [tx, tz, tw, td] = T, top = 49;
  k.add('ashlar', block(tw, top, td, tx, 0, tz, S), block(tw + 1.2, 3, td + 1.2, tx, 0, tz, D));
  const W = (q: number, half: number, wins: Win[], x: number, z: number) => { const w = wall(-half, half, 3, top - 1, wins, S, { deep: .55, trim: D }); k.add('ashlar', ...face([...w.stone, ...w.frames], q, x, z)).add('glass', ...face(w.glass, q, x, z)).add('wood', ...face(w.wood, q, x, z)); };
  const slits = (n: number, y: number, h: number, step = 1.5, x = 0, w = .85): Win[] => Array.from({ length: n }, (_, i) => ({ x: x + (i - (n - 1) / 2) * step, y, w, h, trim: .12, bars: 0 }));
  W(3, td / 2, [...slits(4, 32, 2.6, 1.6), ...slits(5, 17.4, 1.5, 1.6), ...slits(1, 39, 1.6), ...slits(2, 43, 2, 14)], tx - tw / 2 - .5, tz);
  W(1, td / 2, [...slits(4, 32, 2.6, 1.6), ...slits(5, 17.4, 1.5, 1.6), ...slits(2, 43, 2, 14)], tx + tw / 2 + .5, tz);
  W(2, tw / 2, [...[-2.3, 0, 2.3].map((x): Win => ({ x, y: 9.4, w: 1.5, h: 4, round: true, trim: .3, bars: 1 })), ...slits(4, 18, 1.9, 1.5), ...slits(3, 32, 2.6, 1.6)], tx, tz + td / 2 + .5);
  W(0, tw / 2, [...slits(3, 32, 2.6, 1.6)], tx, tz - td / 2 - .5);
  // Clocks in square frames, a frieze of small arches, the low dark roof.
  for (const [q, x, z] of [[3, tx - tw / 2 - .6, tz], [2, tx, tz + td / 2 + .6]] as [number, number, number][]) {
    k.add('ashlar', ...face([block(6.6, 7.4, .5, 0, 39.4, -.1, D), block(7.4, .5, .9, 0, 46.8, -.2, D)], q, x, z)).add('paint', ...face([dye(new THREE.CylinderGeometry(2.5, 2.5, .2, 36).rotateX(Math.PI / 2).translate(0, 43, -.45), 0x8b6d43)], q, x, z));
    k.add('gold', ...face([dye(new THREE.TorusGeometry(2.5, .16, 6, 36).translate(0, 43, -.55), 0xdab04c), dye(new THREE.TorusGeometry(1.7, .07, 6, 30).translate(0, 43, -.55), 0xdab04c), ...Array.from({ length: 12 }, (_, i) => block(.2, .62, .1, 0, 1.75, 0, 0xdab04c).rotateZ(i * Math.PI / 6).translate(0, 43, -.6)), block(.24, 1.5, .1, 0, 0, 0, 0xdab04c).rotateZ(1.1).translate(0, 43, -.66), block(.18, 2.1, .1, 0, 0, 0, 0xdab04c).rotateZ(-2.2).translate(0, 43, -.7)], q, x, z));
    const L = q === 3 ? td : tw; for (let u = -L / 2 + .6; u < L / 2; u += 1.2) k.add('ashlar', ...face([block(.4, 1.2, .5, u, 36.6, -.15, D), block(.4, 1, .5, u, 47, -.15, D)], q, x, z)); k.add('ashlar', ...face([block(L, .4, .7, 0, 37.8, -.2, D)], q, x, z));
  }
  k.add('slate', prism(rect(tw + 3, td + 3, tx, tz), top, top + .7, 0x2e3336), hip(tw + 2, td + 2, tx, tz, top + .7, top + 4.6, 0x3a4147, 8.4, 0)); k.add('paint', beam([tx, top + 3, tz], [tx, top + 11, tz], .09, 0x777777), block(2.6, .85, .05, tx + 1.35, top + 9.6, tz, 0xd8d6d0), block(2.6, .85, .05, tx + 1.35, top + 8.75, tz, 0xbd2c34));
  // Portal block to the west, balcony on arches to the south.
  k.add('ashlar', block(4.6, 9.6, 14, tx - tw / 2 - 1.6, 0, 20.4, S), block(5.4, .7, 15, tx - tw / 2 - 1.6, 9.4, 20.4, D), ...[-1, 1].map(s => block(.8, 6.4, 1.1, tx - tw / 2 - 4, 0, 20.4 + s * 3.2, D)), block(.8, 1, 7.6, tx - tw / 2 - 4, 6.4, 20.4, D)).add('wood', block(.3, 6.2, 5.2, tx - tw / 2 - 3.95, .2, 20.4, 0x5c2820), ...Array.from({ length: 5 }, (_, i) => block(.12, 6.2, .1, tx - tw / 2 - 4.15, .2, 18.4 + i, 0x3a1914)));
  k.add('ashlar', block(9.4, .6, 2.2, tx, 8, tz + td / 2 + 1.4, D), block(9.4, 1.3, .4, tx, 8.6, tz + td / 2 + 2.3, S), ...Array.from({ length: 8 }, (_, i) => lathe([[0, 0], [.35, .4], [.55, 1.4], [.55, 1.7], [0, 1.7]], D, 8).translate(tx - 4.1 + i * 1.17, 6.3, tz + td / 2 + 1.3)));
  // Wings around the two courts. Their windows come from the game's own walls.
  const wing = (x0: number, x1: number, z0: number, z1: number, h: number, roof: number, hall = false) => { const r: P2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; body.ring(r, 0, h, { style: hall ? 'hall' : 'plaster', colour: S, bay: hall ? 3.6 : 3.1, floor: hall ? 6 : 4.3, seed: x0 * .13 }); k.add('ashlar', ...cornice(r, [[0, .25, 1.6], [h - .5, .2, .5], [h, .6, .35]], D)); if (roof) k.add('slate', hip(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2, h + .35, h + roof, ROOF)); };
  wing(-52.6, -36.5, 1, 14, 22, 3.2); wing(-51.6, -36, -39.9, 1, 17, 8); wing(-36, 33, -39, -24.4, 17, 8); wing(33, 55.6, -32, 12.8, 16, 9); wing(-38.4, 33, -3, 12.6, 18, 8.5, true); wing(18, 54.6, 12.8, 39.8, 18, 11, true);
  // Corner towers with pyramid roofs, and gabled dormers along the west wing.
  for (const [x, z, w, h] of [[49.6, -36, 9.5, 23], [-46.2, -36, 11, 20], [50, 35, 9.6, 24], [22, 35, 8.4, 22], [15, -36, 11, 21]]) { const r = rect(w, w, x, z); body.ring(r, 0, h, { style: 'plaster', colour: S, bay: 3, floor: 4.4, seed: x * .07 }); k.add('ashlar', ...cornice(r, [[h - .4, .2, .5], [h, .6, .35]], D)).add('slate', hip(w, w, x, z, h + .35, h + 8.6, ROOF)); }
  for (let z = -30; z < 0; z += 5.6) k.add('ashlar', block(1.1, 3.4, 2.6, -51.6, 17.3, z, S)).add('slate', gable(3, 3, -50.6, z, 20.6, 22.4, 'x', ROOF, .2)).add('glass', block(.1, 1.8, 1.3, -52.2, 18.2, z, 0x26323a));
  const m = body.mesh();
  return k.done(m);
}

// ---- Citadel: the obelisk above its long stairs.
function obelisk() {
  const k = new Kit(), S = 0xa9a79f; k.add('ashlar', ...[[13, .9], [9.6, 1.8], [6.6, 3.6]].map(([w, y]) => block(w, y, w, 0, 0, 0, 0x98968e)), prism(rect(4.2, 4.2), 3.6, 5.4, S), prism(rect(3.5, 3.5), 5.4, 21.6, S, rect(2.2, 2.2)), prism(rect(2.2, 2.2), 21.6, 23.4, S, rect(.1, .1)));
  k.add('ashlar', ...face(steps(12, .9, 5, .5, 0xa7a49b), 2, 0, 6.5), ...face(steps(12, .9, 5, .5, 0xa7a49b), 0, 0, -6.5)); k.add('copper', ...face([block(2.4, 1.1, .12, 0, 7.4, -1.76, 0x54655a)], 2)); return k.done();
}

const night = (c: number, p: number, r: number) => (o: THREE.Object3D, _t: number, n: number) => { flood(o, n, c, p, r); shine(o, n); };

export default [
  { name: 'Katedra', lat: 52.411569, lon: 16.948696, look: -21, build: cathedral, move: night(0xffd9a0, .6, 30) },
  { name: 'Zamek Cesarski', lat: 52.408025, lon: 16.918711, look: 7.1, build: castle, move: night(0xffcf94, .55, 34) },
  { name: 'Stary Browar', lat: 52.401433, lon: 16.927924, look: 27, build: brewery, move: night(0xffc78c, .4, 16) },
  { name: 'Stary Browar · Pasaż', lat: 52.402446, lon: 16.92545, look: 27, build: passage, move: night(0xffc78c, .35, 16) },
  { name: 'Stadion Poznań', lat: 52.397671, lon: 16.858181, look: 34.9, build: stadium, move: night(0xa8c6ff, .45, 60) },
  { name: 'Cytadela', lat: 52.418917, lon: 16.932269, look: 0, build: obelisk, move: night(0xfff0d6, .5, 20) },
  { name: 'Zamek Królewski', lat: 52.409157, lon: 16.931007, look: 43, build: royal, move: night(0xffd4a0, .55, 26) },
] satisfies Landmark[];
