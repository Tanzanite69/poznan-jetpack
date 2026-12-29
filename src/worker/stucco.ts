import { clamp } from '../shared/geo';
import type { Region } from '../shared/region';
import { bayWindow, colour, type House, lighter, type Part, type Wall } from './buildings';
import { HOUSE, IRON, type Mask, PLAIN, SHINGLE, type Surf } from './geom';
import type { Spot, Trim } from './trim';

// The dress of a tenement from the years around 1900: a grooved ground floor, courses, hoods and pediments over the windows, a cornice on brackets, bays and balconies on the axes of the front.
// Whatever is flat is drawn by the shader in scene/materials.ts, which knows such a front by its style. Only what throws a shadow or shows against the sky is built here.
// Only cities with a share of them in shared/character.ts have any.

/** The last style of front that the shader knows. */
export const ORNATE = 15;
/** Pediments on the first floor; only straight hoods; the smooth bands of the 1920s and 30s; brick over a plastered ground floor. */
const RICH = 0, HOODS = 1, BANDED = 2, CLINKER = 3;
/** Grooves up to the roof; windows with a flat arch; a strip of blocks along the edge of a front. */
const GROOVED = 1, ARCHED = 2, STRIP = 3;
const code = (sort: number, more: number) => ORNATE + (sort + 4 * more) / 16;
const sortOf = (skin: number) => Math.round((skin - ORNATE) * 16) & 3;

/** How a house is dressed, or nothing. year: 0 where nobody knows it, then the quarter decides. aged: it stands among town houses from before the war. */
export function stuccoOf(year: number, aged: boolean, brick: boolean, bare: boolean, h: number, seed: number, share: number): number | undefined {
  const q = (seed * 211.7) % 1, r = (seed * 157.3) % 1, k = (seed * 131.9) % 1;
  if (h < 6.5 || h > 30 || year > 1945) return undefined;
  if (year > 1918) return brick ? undefined : code(BANDED, 0);
  // Nothing taller than six storeys and a steep roof was built then.
  if (!year && (h > 24 || bare || q > (aged ? share : share * 0.4))) return undefined;
  const more = k < 0.14 ? GROOVED : k < 0.36 ? ARCHED : 0;
  if (brick) return code(CLINKER, more === GROOVED ? 0 : more);
  // Before the railway came the fronts were simpler.
  return code(year && year < 1860 ? HOODS : r < 0.56 && h > 10 ? RICH : HOODS, more);
}

/** The columns of windows that carry a bay or balconies. The front stays even about its middle, but for a door beside it. */
export function axes(bays: number, door: number, seed: number, bay: number, balcony: number) {
  const pick = (k: number) => (seed * k) % 1, last = bays - 1;
  const mid = bays % 2 ? last / 2 : door > 0 && door < last ? door : pick(11) < 0.5 ? bays / 2 - 1 : bays / 2;
  const oriels = bays < 3 || pick(97) >= bay ? [] : bays > 6 && pick(41) < 0.55 ? [1, last - 1] : [mid];
  let rails: number[] = [];
  if (pick(79) < balcony) rails = oriels.length > 1 ? [mid] : oriels.length ? (bays > 6 ? [1, last - 1] : []) : bays > 8 ? [1, mid, last - 1] : bays > 5 && pick(43) < 0.6 ? [1, last - 1] : bays > 2 ? [mid] : bays > 1 ? [pick(43) < 0.5 ? 0 : 1] : [];
  return { mid, oriels, rails };
}

type V = [number, number, number];
export interface Dress {
  ref: number; top: number; fh: number; floors: number; shop: boolean; door: number; front: Wall | null;
  /** A slope or a gable of the real roof starts right at the wall: no cornice. */ open: boolean;
  /** Height of the steep roof over the cornice, or 0. */ loft: number;
  mask: Mask; onRoad: (x: number, z: number) => boolean; clears: (q: Spot, wide: number, out: number, y: number) => boolean;
}

export function stucco(trim: Trim, wall: Surf, roof: Surf, b: House, p: Part, parts: Part[], region: Region, d: Dress) {
  const { ref, top, fh, floors, shop, door, front, mask } = d, { len, bays, nx, nz } = p, tx = -nz, tz = nx, sort = sortOf(p.style), pick = (k: number) => (b.seed * k) % 1;
  if (len < 3) return;
  const q: Spot = { x: p.ax, z: p.az, tx, tz, nx, nz }, on = (t: number): Spot => ({ ...q, x: q.x + tx * t, z: q.z + tz * t }), bay = len / bays;
  const at = (t: number, y: number, o: number): V => [q.x + tx * t + nx * o, y, q.z + tz * t + nz * o];
  const stone = b.book?.trim ? colour(b.book.trim)! : sort === CLINKER ? 0xd2c6aa : lighter(b.rgb);
  const taken = (t: number, o: number) => (mask.at(q.x + tx * t + nx * o, q.z + tz * t + nz * o) & HOUSE) !== 0;
  // Around a corner a ledge meets that of the next side.
  const meets = (o: Part | undefined, s: number) => (o && o.street && o.outer && o.style >= ORNATE && o.len >= 3 && (tx * o.nx + tz * o.nz) * s > 0.3 ? 1 : 0), m0 = meets(parts[p.prev], -1), m1 = meets(parts[p.next], 1);
  const ledge = (t0: number, t1: number, y: number, out: number, high: number) => {
    const a = t0 < 0.01 && m0 ? -out : 0, e = t1 > len - 0.01 && m1 ? out : 0, low = y - high, lip = y - high * 0.45, l = Math.hypot(out, lip - low);
    trim.face(at(t0, low, 0), at(t1, low, 0), at(t1 + e, lip, out), at(t0 + a, lip, out), [(nx * (lip - low)) / l, -out / l, (nz * (lip - low)) / l], stone);
    trim.face(at(t0 + a, lip, out), at(t1 + e, lip, out), at(t1 + e, y, out), at(t0 + a, y, out), [nx, 0, nz], stone);
    trim.face(at(t0 + a, y, out), at(t1 + e, y, out), at(t1, y + 0.03, 0), at(t0, y + 0.03, 0), [0, 1, 0], stone);
  };
  // The course over the ground floor follows the shops where there are any.
  if (floors > 1) {
    if (shop) { for (const u of front?.units ?? []) if (u && u.clear < top - 1) ledge(u.mid - u.wide / 2, u.mid + u.wide / 2, Math.min(u.clear + 0.02, u.floor + u.h + 0.12), 0.13, 0.24); }
    else if (!b.min) ledge(0, len, ref + fh + 0.06, 0.13, 0.26);
  }
  let under = top;
  if (!d.open && b.h > 5.5 && b.book?.top !== 'flat' && b.book?.top !== 'parapet') {
    const out = sort === BANDED ? 0.26 : 0.34 + pick(47) * 0.06, k = out / 0.4;
    under = top - 0.72 * k;
    // The board under the ledge, where the shader draws the brackets; its lower side, its edge, its top.
    const o = 0.05, y0 = under, y1 = top - 0.2 * k, y2 = top - 0.15 * k, a = m0 ? 1 : 0, e = m1 ? 1 : 0, l = Math.hypot(out - o, y2 - y1), rows = sort === RICH || (sort === CLINKER) || pick(53) < 0.5;
    const n = Math.max(2, Math.round(len / (0.75 + pick(59) * 0.35))), v = [[len + e * o, y0, n, 0], [-a * o, y0, 0, 0], [-a * o, y1, 0, 1], [len + e * o, y1, n, 1]].map(([t, y, u, h]) => wall.vert(...at(t, y, o), nx, 0, nz, u, h, stone, code(BANDED, STRIP)));
    for (let i = 0; i < 4; i++) wall.more(len / n, y1 - y0, b.seed, rows ? 2 : 1);
    wall.quad(v[0], v[1], v[2], v[3]);
    trim.face(at(-a * o, y1, o), at(len + e * o, y1, o), at(len + e * out, y2, out), at(-a * out, y2, out), [(nx * (y2 - y1)) / l, -(out - o) / l, (nz * (y2 - y1)) / l], stone);
    trim.face(at(-a * out, y2, out), at(len + e * out, y2, out), at(len + e * out, top, out), at(-a * out, top, out), [nx, 0, nz], stone);
    trim.face(at(-a * out, top, out), at(len + e * out, top, out), at(len, top + 0.05, 0), at(0, top + 0.05, 0), [0, 1, 0], stone);
    for (const [t, m, s] of [[0, m0, -1], [len, m1, 1]]) if (!m) trim.face(at(t, y1, 0), at(t, y2, out), at(t, top, out), at(t, top + 0.05, 0), [tx * s, 0, tz * s], stone);
  }
  if (sort === BANDED || floors < 2) return;

  // Blocks along both edges of the front.
  if (pick(67) < (sort === HOODS ? 0.3 : 0.55) && len > 6) {
    const y0 = ref + (shop ? 2 : 1) * fh + 0.08, y1 = under + 0.04, w = 0.46, o = 0.03, skin = code(sort, STRIP);
    if (y1 - y0 > 2) for (const t of [0, len - w]) {
      const n = Math.round((y1 - y0) / 0.42) / 7, v = [[t + w, y0, 1, 0], [t, y0, 0, 0], [t, y1, 0, n], [t + w, y1, 1, n]].map(([s, y, u, h]) => wall.vert(...at(s, y, o), nx, 0, nz, u, h, sort === CLINKER ? stone : b.rgb, skin));
      for (let i = 0; i < 4; i++) wall.more(w, 2.94, b.seed, 200);
      wall.quad(v[0], v[1], v[2], v[3]);
    }
  }

  const { mid, oriels, rails } = axes(bays, door, b.seed, b.book?.windows === 'bay' ? 1 : b.h > 8 && len > 7 ? Math.min(0.5, region.bays * 1.4) : 0, b.h > 8 && b.book?.windows !== 'punched' ? region.balconies : region.balconies * 0.5);
  const room = (t: number, w: number, o: number, far: number) => !taken(t - w / 2, o) && !taken(t + w / 2, o) && !taken(t, far) && t - w / 2 > 0.15 && t + w / 2 < len - 0.15;
  const high = floors > 3 && pick(113) < 0.6 ? ref + (floors - 1) * fh : under + 0.12, bow = new Set<number>(), decks = new Set<number>();
  for (const c of oriels) {
    const t = (c + 0.5) * bay, wide = Math.min(bay * 0.98, 3), m = on(t);
    if ((p.first?.[c] ?? 0) > 1 || high - ref < fh * 1.9 || !room(t, wide, 0.95, 5) || d.onRoad(m.x + nx * 1.5, m.z + nz * 1.5) || !d.clears(m, wide, 0.9, ref + fh - 0.1)) continue;
    bow.add(c);
    bayWindow(trim, wall, { ...b, skin: p.style, rgb: b.rgb }, m, wide, ref + fh, fh, floors, high);
    // Where it ends below the last floor there is a terrace on top.
    if (high < under) {
      const s = wide * 0.44, y = high + 0.2, r = 0.72;
      trim.face(at(t - s, y, r), at(t + s, y, r), at(t + s, y + 0.9, r), at(t - s, y + 0.9, r), [nx, 0, nz], 0x1b1d1f, IRON);
      for (const e of [-1, 1]) trim.face(at(t + e * s, y, 0), at(t + e * s, y, r), at(t + e * s, y + 0.9, r), at(t + e * s, y + 0.9, 0), [tx * e, 0, tz * e], 0x1b1d1f, IRON);
    }
  }
  for (const c of rails) {
    // Two windows share a wide one in the middle of an even front.
    const pair = bays % 2 === 0 && bays > 3 && c === mid && door < 0 && !bow.has(bays - 1 - c), t = pair ? len / 2 : (c + 0.5) * bay, w = Math.min(pair ? bay * 1.72 : bay * 0.84, 4.6);
    if (bow.has(c) || !room(t, w, 1, 4)) continue;
    let low = 0;
    for (let f = Math.max(shop ? 2 : 1, p.first?.[c] ?? 0); f < Math.min(floors, 5); f++) {
      const y = ref + f * fh + fh * 0.1;
      if (!d.clears(on(t), w, 0.95, y - 0.42)) continue;
      decks.add(f * 64 + c); if (pair) decks.add(f * 64 + bays - 1 - c);
      trim.balcony(on(t), w, y, 0.95, stone);
      // Only the lowest one is seen from below.
      if (w <= 4 && !low++) for (const s of [-1, 1]) trim.box(on(t + s * w * 0.36), -0.08, 0.08, y - 0.42, y - 0.16, 0, 0.55, stone);
    }
  }

  // Over the windows of the first floor: pediments on the best fronts, or straight hoods. The shader draws all others.
  const sash = (0.17 + 0.08 * ((b.seed * 5.3) % 1)) * bay, tips = pick(29) < 0.45 ? 2 : pick(29) < 0.8 ? 1 : 0;
  if (sort === RICH) for (let f = 1; f < Math.min(floors, 2); f++) for (let c = 0; c < bays; c++) {
    if (bow.has(c) && ref + f * fh < high - 1 || f < (p.first?.[c] ?? 0)) continue;
    const t = (c + 0.5) * bay, w = Math.min(sash + 0.27, bay * 0.47), y = ref + (f + 0.8) * fh + 0.2, tip = sort === RICH && f === 1 && fh > 2.95 && (tips === 2 || (tips === 1 && (c + mid) % 2 === 0));
    if (!tip) { trim.box(on(t), -w, w, y, y + 0.09, -0.02, 0.2, stone); continue; }
    const o = 0.22, rise = Math.min(0.42, ref + (f + 1) * fh - y - 0.12), k = 0.1, l = Math.hypot(w, rise), back = 0.05;
    trim.box(on(t), -w, w, y, y + 0.08, -0.02, o, stone);
    const i = roof.vert(...at(t - w, y + 0.08, back), nx, 0, nz, 0, 0, stone, PLAIN);
    roof.vert(...at(t + w, y + 0.08, back), nx, 0, nz, 1, 0, stone, PLAIN); roof.vert(...at(t, y + rise, back), nx, 0, nz, 0.5, 1, stone, PLAIN); roof.tri(i, i + 1, i + 2);
    for (const s of [-1, 1]) {
      const e = at(t + s * w, y + 0.08, o), a = at(t, y + rise, o), n: V = [(tx * s * rise) / l, w / l, (tz * s * rise) / l];
      trim.face(e, a, at(t, y + rise + k, o), at(t + s * w, y + 0.08 + k, o), [nx, 0, nz], stone);
      trim.face(at(t + s * w, y + 0.08 + k, 0), at(t, y + rise + k, 0), at(t, y + rise + k, o), at(t + s * w, y + 0.08 + k, o), n, stone);
    }
  }
  if (d.loft && !d.open && len > 8 && pick(73) < 0.42) gable(wall, trim, b, p, q, (mid + 0.5) * bay, clamp(bay * 0.95, 1.5, 2.6), top, d.loft, fh, floors, stone, pick(37) < 0.6);
  if (m1 && len > 5 && parts[p.next].len > 5 && b.h > 10 && sort !== HOODS && pick(89) < 0.5) turret(wall, roof, trim, b, p, parts[p.next], d, stone);
}

/** A front of its own that rises through the cornice in front of the steep roof, straight or in curves, with a window and a small roof behind it. */
function gable(wall: Surf, trim: Trim, b: House, p: Part, q: Spot, mid: number, W: number, top: number, loft: number, fh: number, floors: number, stone: number, round: boolean) {
  const { nx, nz } = p, H = loft + 0.9, at = (t: number, h: number, o: number): V => [q.x + q.tx * (mid + t) + nx * o, top + h, q.z + q.tz * (mid + t) + nz * o], out = 0.05, w = 0.72, up = Math.min(H * 0.6, 2.1);
  const line: [number, number][] = round ? [[1, 0], [1, 0.4], [0.74, 0.47], [0.62, 0.62], [0.58, 0.76], [0.42, 0.9], [0.2, 0.98], [0, 1]] : [[1, 0], [1, 0.34], [0, 1]];
  const wide = (h: number) => { for (let i = 0; i + 1 < line.length; i++) { const [a, y] = line[i], [e, z] = line[i + 1]; if (h <= z * H + 1e-6) return (z === y ? a : a + ((e - a) * (h / H - y)) / (z - y)) * W; } return 0; };
  const quad = (t0: number, t1: number, h0: number, t2: number, t3: number, h1: number, u: (t: number) => number, v: (h: number) => number, bay: number, tall: number, rows: number) => {
    const i = [[t1, h0], [t0, h0], [t2, h1], [t3, h1]].map(([t, h]) => wall.vert(...at(t, h, out), nx, 0, nz, u(t), v(h), b.rgb, p.style));
    for (let k = 0; k < 4; k++) wall.more(bay, tall, b.seed, rows);
    wall.quad(i[0], i[1], i[2], i[3]);
  };
  quad(-w, w, 0, -w, w, up, t => (t + w) / (2 * w), h => 1 + h / up, 2 * w, up, 4);
  const cuts = [...new Set([...line.map(l => l[1] * H), up])].sort((a, c) => a - c), u = (t: number) => (t + W) / (2 * W), v = (h: number) => floors + 0.05 + h / fh;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const h0 = cuts[i], h1 = cuts[i + 1], a = wide(h0 + 1e-4), e = wide(h1 - 1e-4);
    if (h1 <= up + 1e-6) { quad(-a, -w, h0, -e, -w, h1, u, v, 2 * W, fh, floors); quad(w, a, h0, w, e, h1, u, v, 2 * W, fh, floors); }
    else quad(-a, a, h0, -e, e, h1, u, v, 2 * W, fh, floors);
  }
  for (let i = 1; i + 1 < line.length; i++) for (const s of [-1, 1]) {
    const [a, h0] = line[i], [e, h1] = line[i + 1], dt = (e - a) * W, dh = (h1 - h0) * H, l = Math.hypot(dt, dh), n: V = [(q.tx * s * dh) / l, -dt / l, (q.tz * s * dh) / l];
    trim.face(at(s * a * W, h0 * H, 0.13), at(s * e * W, h1 * H, 0.13), at(s * e * W, h1 * H, -0.25), at(s * a * W, h0 * H, -0.25), n, stone);
    trim.face(at(s * a * W, h0 * H, 0.13), at(s * e * W, h1 * H, 0.13), at(s * e * W, h1 * H - 0.12, 0.13), at(s * a * W, h0 * H - 0.12, 0.13), [nx, 0, nz], stone);
  }
  if (round) trim.box({ ...q, x: q.x + q.tx * mid, z: q.z + q.tz * mid }, -0.16, 0.16, top + H, top + H + 0.32, -0.16, 0.12, stone);
  // The roof behind it runs into the slope of the house.
  const eave = H * 0.36, ridge = H * 0.86, w1 = W * 0.94, deep = Math.min(3.4, loft * 1.2 + 0.4), k = Math.hypot(ridge - eave, w1);
  for (const s of [-1, 1]) {
    const n: V = [(q.tx * s * (ridge - eave)) / k, w1 / k, (q.tz * s * (ridge - eave)) / k];
    trim.face(at(s * w1, eave, -0.02), at(s * w1, eave, -deep), at(0, ridge, -deep), at(0, ridge, -0.02), n, b.roof, SHINGLE);
    trim.face(at(s * w1, 0, -0.02), at(s * w1, 0, -deep), at(s * w1, eave, -deep), at(s * w1, eave, -0.02), [q.tx * s, 0, q.tz * s], b.rgb);
  }
}

/** Eight sides on the corner of two streets, from the first floor to a pointed roof. */
function turret(wall: Surf, roof: Surf, trim: Trim, b: House, p: Part, next: Part, d: Dress, stone: number) {
  const l = Math.hypot(p.nx + next.nx, p.nz + next.nz);
  if (l < 1 || (p.first?.[p.bays - 1] ?? 0) > 1 || (next.first?.[0] ?? 0) > 1) return;
  const dx = (p.nx + next.nx) / l, dz = (p.nz + next.nz) / l, R = 1.45, cx = p.bx - dx * 0.55, cz = p.bz - dz * 0.55, n = 8, turn = Math.atan2(dz, dx) + Math.PI / n;
  if (d.onRoad(p.bx + dx * 1.6, p.bz + dz * 1.6) || d.mask.at(p.bx + dx * 4, p.bz + dz * 4) & HOUSE || !d.clears({ x: p.bx, z: p.bz, tx: -dz, tz: dx, nx: dx, nz: dz }, 1.6, 0.9, d.ref + d.fh - 0.9)) return;
  const y0 = d.ref + d.fh, y1 = d.top + Math.max(1.4, d.loft * 0.75), tip = y1 + 3.1 + b.seed, at = (i: number, r: number): [number, number] => [cx + Math.cos(turn + (i / n) * Math.PI * 2) * r, cz + Math.sin(turn + (i / n) * Math.PI * 2) * r];
  for (let i = 0; i < n; i++) {
    const [ax, az] = at(i, R), [bx, bz] = at(i + 1, R), m = turn + ((i + 0.5) / n) * Math.PI * 2, ox = Math.cos(m), oz = Math.sin(m), side = Math.hypot(bx - ax, bz - az);
    // The sides that lie inside the house only show above its roof.
    const hid = ox * dx + oz * dz < -0.3, low = hid ? d.top - 0.5 : y0, up = (y: number) => 1 + (y - y0) / d.fh;
    const v = [wall.vert(ax, low, az, ox, 0, oz, 1, up(low), b.rgb, p.style), wall.vert(bx, low, bz, ox, 0, oz, 0, up(low), b.rgb, p.style), wall.vert(bx, y1, bz, ox, 0, oz, 0, up(y1), b.rgb, p.style), wall.vert(ax, y1, az, ox, 0, oz, 1, up(y1), b.rgb, p.style)];
    for (let k = 0; k < 4; k++) wall.more(side, d.fh, b.seed, d.floors);
    wall.quad(v[0], v[1], v[2], v[3]);
    const [ex, ez] = at(i, R + 0.16), [gx, gz] = at(i + 1, R + 0.16), o: V = [ox, 0, oz];
    trim.face([ex, y1 - 0.24, ez], [gx, y1 - 0.24, gz], [gx, y1 + 0.02, gz], [ex, y1 + 0.02, ez], o, stone);
    trim.face([ax, y1 - 0.3, az], [bx, y1 - 0.3, bz], [gx, y1 - 0.24, gz], [ex, y1 - 0.24, ez], [ox * 0.3, -0.95, oz * 0.3], stone);
    // Two slopes, the lower one flatter, as on a bell.
    const [kx, kz] = at(i, R * 0.5), [mx, mz] = at(i + 1, R * 0.5), y2 = y1 + (tip - y1) * 0.42;
    trim.face([ex, y1, ez], [gx, y1, gz], [mx, y2, mz], [kx, y2, kz], [ox * 0.82, 0.57, oz * 0.82], b.roof, SHINGLE);
    const j = roof.vert(kx, y2, kz, ox * 0.9, 0.43, oz * 0.9, 0, 0, b.roof, SHINGLE); roof.vert(mx, y2, mz, ox * 0.9, 0.43, oz * 0.9, 0.6, 0, b.roof, SHINGLE); roof.vert(cx, tip, cz, ox * 0.9, 0.43, oz * 0.9, 0.3, 2, b.roof, SHINGLE); roof.tri(j, j + 2, j + 1);
    if (hid) continue;
    const c = roof.vert(ax, y0, az, ox * 0.6, -0.8, oz * 0.6, 0, 0, stone, PLAIN); roof.vert(bx, y0, bz, ox * 0.6, -0.8, oz * 0.6, 1, 0, stone, PLAIN); roof.vert(p.bx - dx * 0.1, y0 - 0.85, p.bz - dz * 0.1, ox * 0.6, -0.8, oz * 0.6, 0.5, 1, stone, PLAIN); roof.tri(c, c + 1, c + 2);
  }
  trim.bar([cx, tip - 0.1, cz], [cx, tip + 0.7, cz], 0.03, 0x2b2d2e);
}
