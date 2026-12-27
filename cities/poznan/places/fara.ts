import type { Landmark } from '../../../src/landmarks';
import { flood } from '../../../src/landmarks/kit';
import { balustrade, block, column, cornice, face, gable, helm, Kit, lathe, opening, plate, prism, rect, steps, wall, type P2, type Win } from '../kit';
import * as THREE from 'three';

const RED = 0xc96a52, WHITE = 0xebe5d8, DARK = 0x4a4038, ROOF = 0x8c4a35, Z = -28.3;
/** A saint in a white niche. */
const saint = (x: number, y: number, h: number) => [lathe([[0, 0], [h * .2, 0], [h * .17, h * .3], [h * .19, h * .62], [h * .09, h * .78], [0, h * .8]], 0xd9d4c8, 8).translate(x, y, Z + .1), lathe([[0, 0], [h * .085, h * .06], [h * .085, h * .13], [0, h * .19]], 0xd9d4c8, 8).translate(x, y + h * .8, Z + .1)];
/** A rounded scroll filling the corner between a wide storey and a narrow one. s: which side. */
function scroll(x: number, y: number, w: number, h: number, s: number, c: number) {
  const p = new THREE.Shape(); p.moveTo(0, 0); p.lineTo(s * w, 0); p.quadraticCurveTo(s * w * .92, h * .3, s * w * .55, h * .28); p.quadraticCurveTo(s * w * .12, h * .3, 0, h); p.lineTo(0, 0);
  return plate(p, .7, 0, c, 8).translate(x, y, Z + .2);
}
function build() {
  const k = new Kit(), low: Win[] = [{ x: 0, y: .3, w: 2.5, h: 6.4, round: true, trim: .5, bars: 1 }, ...[-1, 1].flatMap((s): Win[] => [{ x: s * 6.7, y: 4.2, w: 2, h: 3.8, round: true, trim: .4 }, { x: s * 6.7, y: 11.2, w: 1.9, h: 4.4, round: true, trim: .45, open: true }, { x: s * 13.4, y: 4.2, w: 1.7, h: 3.6, round: true, trim: .35 }, { x: s * 13.4, y: 12, w: 1.6, h: 3.8, round: true, trim: .35 }]), { x: 0, y: 11, w: 4.2, h: 6.4, round: true, trim: .6, open: true }];
  const up: Win[] = [{ x: 0, y: 22.6, w: 3.3, h: 5.4, round: true, trim: .75, bars: 3 }, ...[-1, 1].flatMap((s): Win[] => [{ x: s * 5.6, y: 23.4, w: 1.5, h: 3.4, round: true, trim: .4, open: true }, { x: s * 13.4, y: 23, w: 1.5, h: 3.4, round: true, trim: .35, open: true }])];
  for (const w of [wall(-16.2, 16.2, 0, 19.2, low, RED), wall(-16.2, 16.2, 21, 31, up, RED)]) k.add('stone', ...face([...w.stone, ...w.frames], 0, 0, Z)).add('glass', ...face(w.glass, 0, 0, Z)).add('wood', ...face(w.wood, 0, 0, Z));
  // Behind the empty niches.
  k.add('stone', block(4.4, 7, .2, 0, 10.8, Z + .7, 0xb9b3a6), ...[-1, 1].flatMap(s => [block(2.2, 5, .2, s * 6.7, 11, Z + .7, 0xcfc8ba), block(1.8, 4, .2, s * 5.6, 23.2, Z + .7, 0xcfc8ba), block(1.8, 4, .2, s * 13.4, 22.8, Z + .9, 0x2c2622)]));
  // Pilasters in two storeys, double at the corners of the middle part.
  for (const s of [-1, 1]) {
    for (const [x, w] of [[3.6, .9], [9.7, 1.5], [11.3, 1], [15.7, .9]]) {
      k.add('stone', block(w * 1.2, 1.4, .8, s * x, 0, Z - .1, WHITE), block(w, 15.6, .55, s * x, 1.4, Z - .08, WHITE), block(w * 1.35, 1.5, .85, s * x, 17, Z - .15, WHITE));
      if (x > 4) k.add('stone', block(w, 8.4, .5, s * x, 21.2, Z - .06, WHITE), block(w * 1.35, 1.3, .8, s * x, 29.6, Z - .12, WHITE));
    }
    k.add('stone', ...saint(s * 6.7, 11.4, 3.4), ...saint(s * 5.6, 23.6, 2.6));
    k.add('stone', scroll(s * 5.4, 33.1, 4.4, 3.2, s, RED), scroll(s * 5.4, 33.1, 4.8, 3.6, s, WHITE).translate(0, -.02, .35), block(1.3, 2.2, 1.1, s * 10, 33.1, Z + .3, WHITE));
    // The two low towers beside the front.
    k.add('stone', block(5.4, 31, 5.4, s * 13.5, 0, Z + 3.2, RED), ...cornice(rect(5.4, 5.4, s * 13.5, Z + 3.2), [[31, .25, .4], [31.4, .6, .45]], WHITE));
    k.add('copper', ...helm(s * 13.5, Z + 3.2, 31.8, 2.75, 12, DARK));
  }
  // The portal: columns, a broken arch and a balcony with the arms above it.
  for (const s of [-1, 1]) for (const [x, d] of [[2.1, .9], [3, .55]]) k.add('stone', ...column(s * x, Z - d, .4, 6.4, .32, WHITE));
  k.add('stone', block(7.4, 1.1, 1.5, 0, 6.9, Z - .6, WHITE), block(8, .35, 1.8, 0, 8, Z - .65, WHITE));
  const arch = opening(0, 0, 5.4, 3.2, true, new THREE.Shape()) as THREE.Shape; arch.holes.push(opening(0, -.1, 4.2, 2.6));
  k.add('stone', plate(arch, .9, 0, WHITE).translate(0, 8.3, Z - .8), ...balustrade([-3.2, Z - .9], [3.2, Z - .9], 9.6, WHITE, .5, .9), block(1.5, 1.8, .5, 0, 8.4, Z - .7, 0x9c2f25));
  // Curved hood over the relief in the middle.
  const hood = opening(0, 0, 6.6, 3.2, true, new THREE.Shape()) as THREE.Shape; hood.holes.push(opening(0, -.1, 5.4, 2.6)); k.add('stone', plate(hood, .6, 0, WHITE).translate(0, 15.7, Z - .45), ...saint(0, 11.6, 5), ...saint(-1.2, 11.4, 3.4), ...saint(1.2, 11.4, 3.4));
  // Entablatures.
  const front: P2[] = rect(32.4, 1.2, 0, Z + .4), mid: P2[] = rect(21.6, 1.4, 0, Z + .3);
  k.add('stone', ...cornice(front, [[18.6, .15, .7], [19.3, .05, .9], [20.2, .5, .45], [20.65, .8, .4]], WHITE), ...cornice(mid, [[30.9, .15, .6], [31.5, .05, .8], [32.3, .5, .4], [32.7, .85, .4]], WHITE));
  for (let x = -15.6; x <= 15.7; x += .8) k.add('stone', block(.34, .3, .5, x, 20, Z - .55, WHITE));
  // The gable with the golden rays.
  k.add('stone', block(10.8, 5, .9, 0, 33.1, Z + .4, RED), ...[-1, 1].flatMap(s => [block(1.1, 5.2, .6, s * 4.7, 33.1, Z - .1, WHITE), block(1, 4.4, .5, s * 3, 33.1, Z - .05, WHITE)]), block(12, .7, 1.5, 0, 38, Z + .2, WHITE));
  const top = new THREE.Shape(); top.moveTo(-5.6, 0); top.quadraticCurveTo(-5.2, 1, -3.4, .9); top.absarc(0, .4, 3, Math.PI * .95, .05 * Math.PI, true); top.quadraticCurveTo(5.2, 1, 5.6, 0); top.lineTo(-5.6, 0);
  k.add('stone', plate(top, .9, 0, WHITE, 10).translate(0, 38.6, Z));
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = i % 2 ? 2.3 : 1.8; k.add('gold', prism([[-.13, 0], [.13, 0], [0, .1]], .4, r, 0xd8a840, [[-.02, 0], [.02, 0], [0, .02]]).rotateZ(a).translate(0, 35.6, Z - .15)); }
  k.add('stone', lathe([[0, -.8], [.8, -.4], [.95, .2], [.5, .8], [0, 1]], 0xe9e4d8, 10).scale(1, 1, .4).translate(0, 35.5, Z - .2));
  k.add('paint', block(.16, 2, .16, 0, 42, Z + .4, 0x2b2b28), block(1.2, .16, .16, 0, 43.2, Z + .4, 0x2b2b28));
  // The body: a high nave between lower aisles.
  k.add('stone', prism([[-16.2, Z + .5], [16, Z + .5], [16, 28.2], [-16.1, 28.2]], 0, 14.5, RED), block(18, 12, 54, 0, 14.5, .6, RED), ...cornice([[-16.2, Z + .5], [16, Z + .5], [16, 28.2], [-16.1, 28.2]], [[14.2, .35, .5]], WHITE), ...cornice(rect(18, 54, 0, .6), [[26, .4, .6]], WHITE));
  k.add('tiles', gable(18, 55, 0, .4, 26.5, 35, 'z', ROOF), ...[-1, 1].map(s => prism([[s * 9, Z + 1], [s * 16.5, Z + 1], [s * 16.5, 28.4], [s * 9, 28.4]], 14.7, 19.4, ROOF, [[s * 9, Z + 1], [s * 9.2, Z + 1], [s * 9.2, 28.4], [s * 9, 28.4]])));
  for (const s of [-1, 1]) {
    const w = wall(-26, 26, 1, 13.6, Array.from({ length: 6 }, (_, i): Win => ({ x: -21.5 + i * 8.6, y: 4, w: 2.4, h: 6.4, round: true, trim: .4, bars: 2 })), RED, { deep: .35 });
    k.add('stone', ...face([...w.stone, ...w.frames], s, s * 16.35, 0)).add('glass', ...face(w.glass, s, s * 16.35, 0)).add('wood', ...face(w.wood, s, s * 16.35, 0));
    for (let z = -26; z < 28; z += 8.6) k.add('stone', block(.6, 13.4, 1.1, s * 16.5, .8, z, WHITE));
  }
  k.add('ashlar', ...steps(7, .3, 2, .45, 0xa7a299).map(g => g.translate(0, 0, Z - 1.2)));
  return k.done();
}
export default [{ name: 'Fara Poznańska', lat: 52.406248, lon: 16.934051, look: 8, build, move: (o, _t, night) => flood(o, night, 0xffd7a8, .7, 22) }] satisfies Landmark[];
