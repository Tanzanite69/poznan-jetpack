import * as THREE from 'three';
import { beam, block, cornice, face, gable, hip, Kit, lancet, plate, post, prism, rect, wall, type P2, type Win } from './kit';

// ---- Royal Castle on Przemysł's hill, after photos of 2018 and 2023. The tower stands at the south-west end, three stepped gables look south-east (+x).
export function royal() {
  const k = new Kit(), B = 0xb0604a, DARK = 0x97503c, CREAM = 0xd9cdb0, R = 0xa24a34, X0 = -8.3, X1 = 9.2, Z0 = -16.6, Z1 = 14;
  const put = (q: number, x: number, z: number, x0: number, x1: number, h: number, wins: Win[], c = B, y = 0) => { const w = wall(x0, x1, y, h, wins, c, { deep: .4, trim: CREAM }); k.add(c === B ? 'brick' : 'stone', ...face(w.stone, q, x, z)).add('stone', ...face(w.frames, q, x, z)).add('glass', ...face(w.glass, q, x, z)).add('wood', ...face(w.wood, q, x, z)); };
  const rows = (us: number[]): Win[] => us.flatMap((x): Win[] => [{ x, y: .7, w: 1, h: 1.3, trim: .18 }, { x, y: 4, w: 1.7, h: 2.8, trim: .24, sill: true }, { x, y: 8.6, w: 1.5, h: 2.3, trim: .24, sill: true }]);
  k.add('brick', block(X1 - X0 - .8, 12.6, Z1 - Z0 - .8, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, B));
  put(1, X1, 0, Z0, Z1, 12.6, rows([5.6, 11.2, -9.6, -14])); put(3, X0, 0, -Z1, -Z0, 12.6, rows([-11, -7, -2, 2, 7, 12])); put(2, 0, Z1, -X1, -X0, 12.6, rows([-6.4])); put(0, 0, Z0, X0, X1, 12.6, rows([-5, 0, 5]));
  // Three houses side by side, each with its roof across and a stepped gable of tall blind arches at both ends.
  for (const [z, w, top, n] of [[8.4, 11.2, 21.4, 6], [-2.2, 10, 19.6, 5], [-11.9, 9.4, 18.6, 5]]) {
    k.add('tiles', gable(X1 - X0 - .6, w - .3, (X0 + X1) / 2, z, 12.6, top - 1.6, 'x', R, .1));
    for (const s of [1, 3]) {
      const g = new THREE.Shape(), back = new THREE.Shape(), H = top - 12.5, dx = w / 2 / (n + .5), dy = H / (n + 1); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0);
      for (let i = 0; i <= n; i++) { g.lineTo(w / 2 - i * dx, (i + 1) * dy); g.lineTo(w / 2 - Math.min(n + .5, i + 1) * dx + (i === n ? dx / 2 - .01 : 0), (i + 1) * dy); }
      for (let i = n; i >= 0; i--) { g.lineTo(-w / 2 + i * dx, (i + 1) * dy); if (i) g.lineTo(-w / 2 + i * dx, i * dy); } g.lineTo(-w / 2, 0); back.setFromPoints(g.getPoints(1));
      for (let i = -3; i <= 3; i++) g.holes.push(lancet(i * w / 8.4, .9, w / 13, H * (.8 - Math.abs(i) * .195) - .4));
      const x = s === 1 ? X1 : X0; k.add('brick', ...face([plate(g, .5, -.02, B, 4), plate(back, .1, .4, 0xc68a74)], s, x, z, 12.5));
      for (let i = 0; i < n; i++) for (const e of [-1, 1]) k.add('tiles', ...face([block(dx + .1, .14, .7, e * (w / 2 - (i + .5) * dx), 12.5 + (i + 1) * dy, .23, R)], s, x, z));
    }
  }
  k.add('paint', beam([X1 - .3, 21, 8.4], [X1 - .3, 23.4, 8.4], .05, 0x33363a), block(.05, .6, 1, X1 - .3, 22.6, 8.8, 0x33363a));
  // The cream loggia in front of the middle house: arches, a terrace with stepped parapet.
  const L = X1 + 2.4; put(1, L, -2.4, -5, 5, 11.4, [{ x: -2.6, y: 0, w: 2.6, h: 3.4, round: true, trim: .2 }, { x: 2.3, y: .6, w: 1.6, h: 2.2, trim: .2 }, ...[-2.6, .2, 3].map((x): Win => ({ x, y: 5, w: 2, h: 3.2, round: true, trim: .22, bars: 0 })), ...[-2.6, .2, 3].map((x): Win => ({ x, y: 9, w: 1, h: 1.5, trim: .16 }))], 0xddd2b8);
  k.add('stone', block(2.3, 11.4, 9.9, X1 + .9, 0, -2.4, 0xddd2b8), block(.4, 1.1, 10, L - .2, 11.4, -2.4, 0xddd2b8), ...[-4.6, -2.3, 0, 2.3, 4.6].map(z => block(.5, .6, .8, L - .2, 12.5, -2.4 + z, 0xddd2b8)), ...[4.5, 8.7].map(y => block(.4, .3, 10.2, L, y, -2.4, 0xc4b797)), ...[-4.2, -1.2, 1.6, 4.7].map(z => post(.28, .24, 3.4, L + .25, 4.8, -2.4 + z, 0xc4b797, 8)));
  // The tower: plain brick, slits in stone, a parapet on heavy cream corbels, a steep tiled roof. The map gives 30 m and a roof of 5 m.
  const x = -1.2, z = 19.4, w = 9.6, h = w / 2, o = 1.25; k.add('brick', block(w - .7, 27, w - .7, x, 0, z, B));
  for (let q = 0; q < 4; q++) {
    const X = x + [0, 1, 0, -1][q] * h, Z = z + [-1, 0, 1, 0][q] * h, s = q % 2 ? -.9 : 0; put(q, X, Z, -h, h, 27, [6.4, 11.6, 21].map((y): Win => ({ x: s, y, w: .5, h: 1.5, trim: .26, bars: 0 })).concat([{ x: s, y: 15.6, w: .5, h: 1.6, trim: .26, bars: 0 }]));
    { const f = new THREE.Shape(); lancet(s, 14.4, 2.5, 4.9, f); f.holes.push(lancet(s, 14.6, 2.1, 4.4)); k.add('brick', ...face([plate(f, .1, -.1, DARK, 5)], q, X, Z)); }
    const par = new THREE.Shape(), n = 7, u = 2 * (h + o) / n; par.moveTo(-h - o, 26.4); for (let i = 0; i < n; i++) par.absarc(-h - o + (i + .5) * u, 26.4, u * .32, Math.PI, 0, true); par.lineTo(h + o, 26.4); par.lineTo(h + o, 30);
    // Merlons with gaps between them.
    const m = 6, v = 2 * (h + o) / (2 * m - 1); for (let i = 0; i < m; i++) { const a = h + o - 2 * i * v; if (i) par.lineTo(a, 30); par.lineTo(a, 31.1); par.lineTo(a - v, 31.1); par.lineTo(a - v, 30); } par.lineTo(-h - o, 26.4);
    k.add('brick', ...face([plate(par, .5, -o, B, 4)], q, X, Z));
    for (let i = 0; i <= n; i++) { const a = Math.max(-h - o + .4, Math.min(h + o - .4, -h - o + i * u)); if (Math.abs(a) < h + .2) k.add('stone', ...face([block(.62, .9, .5, a, 23.9, -.25, CREAM), block(.62, .9, .95, a, 24.7, -.45, CREAM), block(.62, 1.1, 1.3, a, 25.5, -.6, CREAM)], q, X, Z)); }
    k.add('stone', ...face([-3, 3].map(a => post(.26, .26, 1.3, 0, 0, 0, CREAM, 8).rotateX(-Math.PI / 2).translate(a, 28.7, -o)), q, X, Z), block(1, 2.2, 1, x + [1, 1, -1, -1][q] * (h + .5), 24.4, z + [-1, 1, 1, -1][q] * (h + .5), CREAM));
  }
  k.add('concrete', prism(rect(w + 2, w + 2, x, z), 27.6, 28, 0x8f8a80)).add('tiles', hip(7.4, 7.4, x, z, 28, 36.6, R, 3.66, .1)); k.add('paint', beam([x, 36, z], [x, 40, z], .06, 0x9a9d9f), beam([x + 2.6, 28, z - 2.6], [x + 2.6, 36, z - 2.6], .04, 0x9a9d9f));
  // A shingled shelter at the foot of the tower.
  k.add('slate', prism([[3.7, 14.2], [9.6, 14.2], [9.6, 20], [3.7, 20]] as P2[], 3, 5.2, 0x4d4540, [[3.7, 14.2], [9.6, 14.2], [9.6, 14.4], [3.7, 14.4]])).add('wood', ...[[4, 19.6], [9.2, 19.6], [9.2, 15]].map(([a, b]) => block(.25, 3, .25, a, 0, b, 0x4a3426)));
  k.add('stone', ...cornice([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], [[12.3, .12, .35]], DARK));
  return k.done();
}
