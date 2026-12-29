import * as THREE from 'three';
import { lights } from '../kit';
import { beam, block, dye, face, Kit, post, prism, type P2 } from './kit';
import { LETTERS, word } from './bits';
import { sheet, type P3 } from './sheet';

// ---- Stadium, after photos of 2010, 2018 and 2024. A quilted white shell rises over both long sides and dips behind the south-west goal (+z).
// The north-east stand (-z) has its own low pleated roof and an open concrete back. One can fly in from above.
export const BOWL = (t: number, r = 1): P2 => { const c = Math.cos(t), s = Math.sin(t), n = 3.2; return [Math.sign(c) * Math.abs(c) ** (2 / n) * 96 * r, Math.sign(s) * Math.abs(s) ** (2 / n) * 104 * r]; };
export function stadium() {
  const k = new Kit(), WHITE = 0xf0efe9, GREY = 0x8d9298, CON = 0xa3a199, cut = -Math.asin((62 / 104) ** 1.6);
  // Even steps along the outline between two angles.
  const walk = (a: number, b: number) => { const S = [0], n = 600, at = (i: number) => a + (b - a) * i / n; for (let i = 1; i <= n; i++) { const p = BOWL(at(i - 1)), q = BOWL(at(i)); S.push(S[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); } return (u: number) => { const s = u * S[n]; let i = 1; while (i < n && S[i] < s) i++; return at(i - 1 + (s - S[i - 1]) / (S[i] - S[i - 1] || 1)); }; };
  const T = walk(cut, Math.PI - cut), E = walk(cut, -Math.PI - cut), crest = (t: number) => { const z = BOWL(t)[1]; return 30 + 13 * Math.max(0, 1 - (z / 82) ** 2); };
  // Section of the shell from the concourse up and over to its inner edge: [how far out, how high].
  const line = new THREE.SplineCurve([[.985, 0], [1.005, .3], [.99, .6], [.94, .86], [.86, .98], [.76, 1], [.65, .97], [.55, .9]].map(([r, y]) => new THREE.Vector2(r, y)));
  const shell = (u: number, v: number, puff = 0): P3 => { const t = T(u), q = line.getPoint(v), H = crest(t), out = puff * (1 - v * .9), [x, z] = BOWL(t, q.x + out / 100); return [x, 5.4 + (H - 5.4) * q.y + puff * v, z]; };
  const BAYS = 46, soft = (a: number) => Math.sqrt(Math.max(0, Math.sin(Math.PI * a)));
  k.add('paint', sheet((u, v) => shell(u, v, 1.5 * soft(u * BAYS % 1) * (.35 + .65 * soft(v * 9 % 1))), BAYS * 3, 27, WHITE));
  for (let i = 0; i <= BAYS; i++) { const end = i === 0 || i === BAYS; for (let j = 0; j < 14; j++) k.add('paint', beam(shell(i / BAYS, j / 14, .15), shell(i / BAYS, (j + 1) / 14, .15), end ? .55 : .14, end ? GREY : 0xcfd0cc, end ? 4 : 3)); }
  // Pillars of concrete hold the membrane from the terrace up to a steel head, one at every seam.
  for (let i = 1; i < BAYS; i++) { const P = [0, .1, .2, .3].map(v => shell(i / BAYS, v, .9)); for (let j = 0; j < 3; j++) k.add('concrete', beam(P[j], P[j + 1], .62, 0xa9a59b, 4)); k.add('steel', beam(P[3], shell(i / BAYS, .325, 1.1), .85, 0x6a7078, 4)); }
  // Low roof of the north-east stand: pleats between arched ribs.
  const low = (u: number, v: number, puff = 0): P3 => { const [x, z] = BOWL(E(u), .985 - .43 * v), m = 1 - (2 * u - 1) ** 2; return [x, 18 + 7 * m + 7 * Math.sin(Math.PI * (.12 + .62 * v)) + puff, z]; }, FAN = 20;
  k.add('paint', sheet((u, v) => low(u, v, 1.3 * soft(u * FAN % 1)), FAN * 4, 10, WHITE)); for (let i = 0; i <= FAN; i++) for (let j = 0; j < 8; j++) k.add('paint', beam(low(i / FAN, j / 8, -.2), low(i / FAN, (j + 1) / 8, -.2), .26, 0x5b626a, 4));
  // Stands in three tiers, stairs between the blocks.
  const N = 96, tri: Record<string, number[]> = {}, quad = (key: string, a: P3, b: P3, c: P3, d: P3) => (tri[key] ??= []).push(...a, ...b, ...c, ...a, ...c, ...d), e = (t: number, r: number, y: number): P3 => { const [x, z] = BOWL(t, r); return [x, y, z]; };
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, back = BOWL((a + b) / 2)[1] < -62;
    for (const [r0, y0, r1, y1, n] of back ? [[.55, 1.4, .67, 7.5, 7], [.7, 9, .87, 20, 9]] : [[.55, 1.4, .66, 7, 7], [.68, 8.6, .77, 13.6, 6], [.79, 16, .9, 25, 8]]) {
      for (let j = 0; j < n; j++) { const r = r0 + (r1 - r0) * j / n, s = r0 + (r1 - r0) * (j + 1) / n, y = y0 + (y1 - y0) * j / n, Y = y0 + (y1 - y0) * (j + 1) / n; quad('seat', e(a, r, Y), e(b, r, Y), e(b, s, Y), e(a, s, Y)); quad('seat', e(a, r, y), e(b, r, y), e(b, r, Y), e(a, r, Y)); if (i % 4 === 0) quad('step', e(a - .009, r - .002, Y + .08), e(a + .009, r - .002, Y + .08), e(a + .009, s, Y + .08), e(a - .009, s, Y + .08)); }
      quad('step', e(a, r0, y0 - 1.4), e(b, r0, y0 - 1.4), e(b, r0, y0), e(a, r0, y0)); quad('step', e(a, r1, y1 - 2.5), e(b, r1, y1 - 2.5), e(b, r1, y1), e(a, r1, y1));
    }
    // Outside: concourse, white edge of the deck, columns. The back of the low stand stays open.
    for (const y of back ? [4.8, 8.4, 12.4, 16.4] : [4.8]) k.add('concrete', prism([BOWL(a, .985), BOWL(b, .985), BOWL(b, .86), BOWL(a, .86)], y - .45, y, CON));
    if (!back) { const O = 1.055; quad('edge', e(a, O, 4.3), e(b, O, 4.3), e(b, O, 5.3), e(a, O, 5.3)); quad('step', e(a, O, 5.2), e(b, O, 5.2), e(b, .97, 5.2), e(a, .97, 5.2)); quad('dark', e(a, O, 4.4), e(b, O, 4.4), e(b, .92, 4.4), e(a, .92, 4.4)); for (const y of [5.6, 5.9, 6.25]) k.add('steel', beam(e(a, O - .002, y), e(b, O - .002, y), y > 6 ? .05 : .03, 0x5b6268, 3)); }
    if (i % 16) quad('glass', e(a, .92, .2), e(b, .92, .2), e(b, .92, 4.3), e(a, .92, 4.3));
    if (i % 2 === 0) { const [x, z] = BOWL(a, .975); k.add('concrete', post(.45, .45, back ? 19 : 4.5, x * (back ? 1 : 1.055), 0, z * (back ? 1 : 1.055), 0xa39f94, 6)); }
  }
  const C: Record<string, ['paint' | 'concrete' | 'glass', number]> = { dark: ['paint', 0x3b3f43], word: ['paint', 0xeef0f0], seat: ['paint', 0x2a63bb], step: ['concrete', 0x8f8f89], edge: ['paint', 0xe4e5e3], glass: ['glass', 0x31424d] };
  // The name of the city in white seats on the lower tier, read from across the pitch.
  { const side = (z: number, v: number): P3 => { const R = .555 + .1 * v; return [-96 * R * (1 - Math.abs(z / (104 * R)) ** 3.2) ** (1 / 3.2), 2.5 + 5.2 * v, z]; }, H = 1, W = 7.6;
    [...'POZNAN'].forEach((c, i) => { for (const l of LETTERS[c]) for (let j = 1; j < l.length; j++) { const [a, b] = [l[j - 1], l[j]], L = Math.hypot((b[0] - a[0]) * W, (b[1] - a[1]) * 9) || 1, nx = -(b[1] - a[1]) * 9 / L * .6 / W, ny = (b[0] - a[0]) * W / L * .6 / 9, z0 = 31 - i * 11, at = (q: P2, s: number) => side(z0 - (q[0] + s * nx) * W, .06 + H * .86 * (q[1] + s * ny)); quad('word', at(a, 1), at(b, 1), at(b, -1), at(a, -1)); } });
    const z0 = 31 - 55 - 2.2; quad('word', side(z0, .97), side(z0 - 1, .97), side(z0 - 2.4, 1.1), side(z0 - 1.4, 1.1)); }
  // A blue board with the plain word over the terrace on the side of the main square.
  { const g = [block(34, 5, .5, 0, 9.2, 0, 0x2c3550), ...word('STADION', 0, 10.2, 3, 0xf2f3f4, { out: .75, thick: .17 })]; for (const q of face(g, 1, 104.5, 0)) k.add('paint', q); }
  for (const [key, p] of Object.entries(tri)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.add(C[key][0], dye(g, C[key][1])); }
  // Stair towers behind grey mesh, where the shell ends.
  for (const s of [-1, 1]) k.add('steel', block(9, 24, 8, s * 82, 0, -66, 0x7f878e));
  // White lattice girders under the inner edge: arches along the sides, nearly level behind the goals, each with a dark screen.
  const truss = (top: P3[], deep: number) => { const low_ = top.map(([x, y, z]): P3 => [x, y - deep, z]); top.forEach((p, i) => { if (!i) return; k.add('paint', beam(top[i - 1], p, .26, 0xc6cdd4, 4), beam(low_[i - 1], low_[i], .26, 0xc6cdd4, 4), beam(i % 2 ? low_[i - 1] : top[i - 1], i % 2 ? p : low_[i], .15, 0xc6cdd4, 4), beam(p, low_[i], .13, 0xc6cdd4, 4)); }); };
  for (const s of [-1, 1]) { truss(Array.from({ length: BAYS + 1 }, (_, i) => shell(i / BAYS, 1)).filter(([x, , z]) => x * s > 40 && Math.abs(z) < 46), 5); truss(Array.from({ length: 17 }, (_, i): P3 => { const x = -40 + i * 5; return [x, 26.8 + 1.6 * (1 - (x / 40) ** 2), s * 55]; }), 4); k.add('paint', block(13, 7, .5, 0, 21.5, s * 54.2, 0x15181b)); }
  // Pitch, 105 by 68, mown in stripes.
  k.add('grass', block(100, .1, 118, 0, 0, 0, 0x557f3e)); for (let i = 0; i < 14; i++) k.add('grass', block(75, .12, 8.2, 0, .12, -53.3 + i * 8.2, i % 2 ? 0x3f7a2f : 0x4c8a38)); const mark = (w: number, d: number, x: number, z: number) => k.add('stone', block(w, .03, d, x, .25, z, 0xf2f2ee));
  for (const s of [-1, 1]) { mark(.14, 105, s * 34, 0); mark(68, .14, 0, s * 52.5); mark(40.3, .14, 0, s * 36); for (const t of [-1, 1]) mark(.14, 16.5, t * 20.15, s * 44.25); k.add('paint', ...[-3.66, 3.66].map(x => post(.07, .07, 2.44, x, .2, s * 52.5, 0xffffff, 6)), beam([-3.66, 2.64, s * 52.5], [3.66, 2.64, s * 52.5], .07, 0xffffff)); }
  mark(68, .14, 0, 0); k.add('stone', dye(new THREE.RingGeometry(9.05, 9.2, 48).rotateX(-Math.PI / 2).translate(0, .29, 0), 0xf2f2ee));
  // Floodlights hang on the girders. The old masts are gone.
  return k.done(lights([-1, 1].flatMap(s => Array.from({ length: 18 }, (_, i) => { const z = -34 + i * 4; return dye(new THREE.BoxGeometry(.9, .5, 2.2).translate(s * 51, 22.5 + 11.7 * (1 - (z / 82) ** 2), z), 0xffffff); })), 0xf3f6ff));
}
