import { type Ground, MESH, type Surf } from './geom';
import type { Pitch } from './pitches';
import type { Spot, Trim } from './trim';

// Every Polish housing estate has one: a small pitch of artificial turf in a cage of green mesh, with goals, lamps on masts and a red court with two baskets beside it.
// The map gives the outline. The sizes are those of the building programme of 2008 to 2012: a fence of four metres, six behind the goals, lamps at nine.

const GREEN = 0x2f5b3e, NET = 0x3c6b4a, STEEL = 0x8d9396, WHITE = 0xf1f1ec, LAMP = 0xfff4d8;
type P = [number, number, number];

export function cages(list: Pitch[], g: Ground, out: Surf, trim: Trim, solid: number[], lights: number[], free: (x: number, z: number) => boolean, x0: number, z0: number) {
  for (const p of list) {
    if (p.game === 'baseball' || p.game === 'track' || p.game === 'american_football') continue;
    const { x, z, ux, uz, l, w, game } = p;
    if (x < 0 || z < 0 || x >= g.size || z >= g.size) continue;
    const plan = (a: number, b: number): [number, number] => [x + a * ux - b * uz, z + a * uz + b * ux];
    const at = (a: number, b: number, h: number): P => { const [i, k] = plan(a, b); return [i, g.height(Math.min(g.size, Math.max(0, i)), Math.min(g.size, Math.max(0, k))) + h, k]; };
    const post = (a: number, b: number, h: number, r: number, c: number) => trim.bar(at(a, b, -.2), at(a, b, h), r, c);
    /** Mesh between two points, seen from both sides. */
    const mesh = (a: P, b: P, h: number, c: number) => {
      const dx = b[0] - a[0], dz = b[2] - a[2], n = Math.hypot(dx, dz); if (n < .2) return;
      const v = (q: P, y: number, u: number) => out.vert(q[0], q[1] + y, q[2], dz / n, 0, -dx / n, u, y, c, MESH);
      out.quad(v(a, .03, 0), v(b, .03, n), v(b, h, n), v(a, h, 0));
    };
    const small = game === 'orlik' || game === 'multi' || game === 'basketball' || game === 'tennis';

    // The goals, with their nets.
    if (game === 'orlik' || game === 'soccer') for (const s of [-1, 1]) {
      const a = s * (l - (game === 'orlik' ? l * .08 : 1)), half = game === 'orlik' ? 2.5 : 3.66, h = game === 'orlik' ? 2 : 2.44, back = a + s * 1.3, r = .06;
      if (game === 'soccer' && p.arena && p.height) continue;
      for (const t of [-half, half]) { trim.bar(at(a, t, 0), at(a, t, h), r, WHITE); trim.bar(at(a, t, h), at(back, t, .05), .025, WHITE); }
      trim.bar(at(a, -half, h), at(a, half, h), r, WHITE); trim.bar(at(back, -half, .05), at(back, half, .05), .025, WHITE);
      // The back of the net leans, so it is two pieces.
      const v = (q: P, i: number, j: number) => out.vert(q[0], q[1], q[2], s * ux, .3, s * uz, i, j, 0xd9dcda, MESH);
      out.quad(v(at(a, -half, h), 0, h), v(at(a, half, h), 2 * half, h), v(at(back, half, .05), 2 * half, 0), v(at(back, -half, .05), 0, 0));
    }
    // Two baskets.
    if (game === 'multi' || game === 'basketball') for (const s of [-1, 1]) {
      const a = s * l * .93, board = s * l * .855;
      post(a, 0, 3.6, .08, STEEL); trim.bar(at(a, 0, 3.4), at(board, 0, 3.3), .05, STEEL);
      const q: Spot = { x: plan(board, 0)[0], z: plan(board, 0)[1], tx: -uz, tz: ux, nx: ux, nz: uz }, y = g.height(q.x, q.z);
      trim.box(q, -.9, .9, y + 2.9, y + 3.95, -.03, .03, WHITE);
      trim.box(q, -.3, .3, y + 3.02, y + 3.47, -.035, .035, 0xc8412e); trim.box(q, -.24, .24, y + 3.08, y + 3.41, -.04, .04, WHITE);
      const ring = board - s * .38; for (let i = 0; i < 8; i++) { const c = (k: number) => at(ring + Math.cos(k / 4 * Math.PI) * .23, Math.sin(k / 4 * Math.PI) * .23, 3.05); trim.bar(c(i), c(i + 1), .012, 0xd9622a); }
    }
    if (game === 'tennis') { for (const t of [-1, 1]) post(0, t * w * .92, 1.07, .05, GREEN); mesh(at(0, -w * .92, 0), at(0, w * .92, 0), .95, 0x23282a); trim.bar(at(0, -w * .92, .98), at(0, w * .92, .98), .025, WHITE); }
    if (!small) continue;

    // The cage. One side has a gate, wide enough for a bicycle. Where a street or a path runs right beside the field it stands on the edge of the turf.
    const low = game === 'orlik' ? 4 : 3, high = game === 'orlik' ? 6 : 4;
    const gapAt = (spots: [number, number][]) => spots.every(([a, b]) => free(...plan(a, b))) ? .7 : .08, thirds = [-.8, -.4, 0, .4, .8];
    const right = w + gapAt(thirds.map(t => [t * l, w + 1.7])), left = -w - gapAt(thirds.map(t => [t * l, -w - 1.7])), end = l + gapAt(thirds.map(t => [l + 1.7, t * w])), start = -l - gapAt(thirds.map(t => [-l - 1.7, t * w]));
    const side = (a0: number, b0: number, a1: number, b1: number, h: number, gate: boolean) => {
      const len = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(len / 3)), mid = gate ? Math.floor(n / 2) : -1;
      for (let i = 0; i <= n; i++) {
        const t = i / n, a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t; post(a, b, h, .035, GREEN);
        if (i === n) break;
        const c = at(a, b, 0), d = at(a0 + (a1 - a0) * (i + 1) / n, b0 + (b1 - b0) * (i + 1) / n, 0);
        const up = (q: P, y: number): P => [q[0], q[1] + y, q[2]];
        trim.bar(up(c, h), up(d, h), .025, GREEN);
        if (i === mid) { trim.bar(up(c, 2.3), up(d, 2.3), .025, GREEN); mesh(up(c, 2.3), up(d, 2.3), h - 2.3, NET); continue; }
        trim.bar(up(c, 1.1), up(d, 1.1), .02, GREEN); mesh(c, d, h, NET); solid.push(c[0], c[2], d[0], d[2]);
      }
    };
    // A court that touches another one shares its fence.
    const beside = (a: number, b: number) => list.some(q => q !== p && q.game !== 'track' && (() => { const [i, k] = plan(a, b), dx = i - q.x, dz = k - q.z; return Math.abs(dx * q.ux + dz * q.uz) < q.l && Math.abs(-dx * q.uz + dz * q.ux) < q.w; })());
    if (!beside(0, w + 1.7)) side(start, right, end, right, low, true);
    if (!beside(0, -w - 1.7)) side(start, left, end, left, low, true);
    if (!beside(l + 1.7, 0)) side(end, left, end, right, high, false);
    if (!beside(-l - 1.7, 0)) side(start, left, start, right, high, false);

    if (game === 'orlik' || game === 'multi') {
      const row = game === 'orlik' ? [-.62, .62] : [0];
      for (const a of row) for (const b of [-1, 1]) {
        const A = a * l, B = b > 0 ? right + .1 : left - .1; if (beside(A, b * (w + 1.7))) continue;
        const h = 9; post(A, B, h, .07, STEEL);
        for (const t of [-.55, .55]) { trim.bar(at(A + t - .28, B - b * .15, h), at(A + t + .28, B - b * .15, h), .14, 0x55595c); trim.bar(at(A + t - .24, B - b * .22, h - .1), at(A + t + .24, B - b * .22, h - .1), .09, LAMP); }
        const [i, , k] = at(A, B - b * 3, 0); lights.push(i + x0, g.height(i, k) + h - .5, k + z0, 210, 30, 0, 0, .9, .95, 1);
      }
      // Benches for those who wait.
      if (game === 'orlik') for (const a of [-5, 5]) {
        const b = -(w - .35), [i, k] = plan(a, b), q: Spot = { x: i, z: k, tx: ux, tz: uz, nx: -uz, nz: ux }, y = g.height(i, k);
        trim.box(q, -1.5, 1.5, y + .42, y + .48, -.17, .17, 0x9a6a3f); for (const t of [-1.2, 1.2]) trim.box(q, t - .04, t + .04, y, y + .42, -.14, .14, STEEL);
      }
    }
  }
}
