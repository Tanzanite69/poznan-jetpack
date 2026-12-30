// Turns the records of tools/poznan/geopoz.mjs into files for the game: a roof for each house of the map that is a house of the city's model, and its trees.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import earcut from 'earcut';
import { mercX, mercY, originAt, TILES, tileSize } from '../../src/shared/geo.ts';
import { checkData, outputs, sources } from '../city-data.mjs';
import { AREA, faces, records, straight } from './geopoz.mjs';
import { GOOD, BLOCK, treeFrom } from './trees.mjs';
import { indexOfSquares, Pack } from '../seattle/pack.mjs';
import { Near } from '../seattle/shape.mjs';
import { treeSpots } from '../seattle/trees.mjs';
import { SPECIES } from '../../src/shared/species.ts';

/** How far apart two corners must be to stay two, and how far two heights above one corner. In metres. */
const APART = 0.5, STEP = 0.5;
/** Points of a roof are written in steps of about 9 cm on the ground and 5 cm upwards. */
export const GRID = 16384, RISE = 20;
/** A roof with more faces than this says more than one sees, and costs too much. */
const MOST = 70;

const areaOf = r => r.reduce((s, [x, z], i) => { const [u, w] = r[(i + 1) % r.length]; return s + x * w - u * z; }, 0) / 2;
const inRing = (r, x, z) => { let hit = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) hit = !hit; return hit; };
const inside = (rings, x, z) => inRing(rings[0], x, z) && !rings.slice(1).some(r => inRing(r, x, z));
const triangles = rings => {
  const all = rings.flat(), holes = []; let at = rings[0].length;
  for (const r of rings.slice(1)) { holes.push(at); at += r.length; }
  const t = earcut(all.flatMap(p => [p[0], p[1]]), holes), out = [];
  for (let i = 0; i < t.length; i += 3) out.push([all[t[i]], all[t[i + 1]], all[t[i + 2]]]);
  return out;
};
/** The height of a roof above a point, or nothing where it has none. */
const over = (plain, x, z) => {
  let best;
  for (const [a, b, c] of plain) {
    const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-6) continue;
    const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / d, v = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / d;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) { const h = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v; if (best === undefined || h > best) best = h; }
  }
  return best;
};

/**
 * A plainer roof over the same plan. Corners closer than APART become one, so the slivers between them vanish without a gap, and what then nearly lies in
 * one plane becomes one face. plan: rings of [x, z]; roof: faces, each a list of rings of [x, z, h].
 */
export function plain(plan, roof) {
  const spots = [];
  const spot = (x, z) => { let best, least = APART; for (const s of spots) { const d = Math.hypot(s.x - x, s.z - z); if (d < least) { least = d; best = s; } } if (!best) spots.push((best = { x, z, h: [] })); return best; };
  const rings = plan.map(r => { const out = []; for (const p of r) { const s = spot(p[0], p[1]); if (out.at(-1) !== s && out[0] !== s) out.push(s); } return out; }).filter(r => r.length > 2);
  if (!rings.length) return;
  // Large faces settle the corners, small ones follow.
  const size = f => Math.abs(areaOf(f[0])), sorted = [...roof].sort((a, b) => size(b) - size(a)), tris = [];
  const corner = p => { const s = spot(p[0], p[1]); let best, least = STEP; for (const h of s.h) if (Math.abs(h - p[2]) < least) { least = Math.abs(h - p[2]); best = h; } if (best === undefined) s.h.push((best = p[2])); return [s.x, s.z, best]; };
  for (const f of sorted) for (const t of triangles(f)) {
    const q = t.map(corner), turn = areaOf(q);
    if (Math.abs(turn) > 0.02) tris.push(turn < 0 ? q : [q[0], q[2], q[1]]);
  }
  let list = faces(tris, 0.25, 0.97);
  // A dormer or a chimney that stands free on a face is left out. Its own faces go with the hole.
  const gone = [];
  for (const f of list) f.rings = f.rings.filter((r, i) => { if (!i || Math.abs(areaOf(r)) > 7) return true; gone.push(r); return false; });
  if (gone.length) list = list.filter(f => { const r = f.rings[0], x = r.reduce((s, p) => s + p[0], 0) / r.length, z = r.reduce((s, p) => s + p[1], 0) / r.length; return Math.abs(areaOf(r)) > 7 || !gone.some(g => inRing(g, x, z) || g.every(p => r.includes(p))); });
  return { rings, faces: list.map(f => f.rings.map(r => straight(r, 0.06))).filter(f => Math.abs(areaOf(f[0])) > 0.15) };
}

/** Where the walls end, metre by metre along the plan, and the points where that height jumps. */
function eaves(rings, tris) {
  const tops = [], out = rings.map((ring, k) => {
    const turn = Math.sign(areaOf(ring.map(s => [s.x, s.z]))) * (k ? -1 : 1), list = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], l = Math.hypot(b.x - a.x, b.z - a.z), nx = (-(b.z - a.z) / l) * turn, nz = ((b.x - a.x) / l) * turn;
      list.push(a);
      for (let t = 0.25; t < l; t += 0.5) { const h = over(tris, a.x + ((b.x - a.x) * t) / l + nx * 0.2, a.z + ((b.z - a.z) * t) / l + nz * 0.2); if (h !== undefined) tops.push(h); }
    });
    return list;
  });
  tops.sort((a, b) => a - b);
  return { eave: tops[Math.floor(tops.length * 0.45)] ?? 0, share: tops.length, out };
}

/** The record of one house as the game wants it, in metres from the corner of the square: how it covers the ground and what is on top. */
export function prepare(r, tx, ty, size) {
  const X = (mercX(r.at[1]) * TILES - tx) * size, Z = (mercY(r.at[0]) * TILES - ty) * size, plan = r.plan.map(f => f.map(g => g.map(([x, z]) => [x + X, z + Z])));
  const p = plan.flat(2), xs = p.map(q => q[0]), zs = p.map(q => q[1]);
  return { r, plan, X, Z, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), area: plan.reduce((s, f) => s + Math.abs(areaOf(f[0])) - f.slice(1).reduce((n, g) => n + Math.abs(areaOf(g)), 0), 0) };
}

/** Counts which houses of the city lie under an outline of the map. Overlap decides, never the middle alone. */
export function under(o, near) {
  const rings = o.rings.map(r => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]])), area = Math.abs(areaOf(rings[0])), step = Math.min(3, Math.max(0.4, Math.sqrt(area) / 32));
  const here = near.filter(h => h.x1 > o.x0 && h.x0 < o.x1 && h.z1 > o.z0 && h.z0 < o.z1), hits = new Map();
  let all = 0;
  for (let x = o.x0 + step / 2; x < o.x1; x += step) for (let z = o.z0 + step / 2; z < o.z1; z += step) {
    if (!inside(rings, x, z)) continue;
    all++;
    const h = here.find(q => q.plan.some(f => inside(f, x, z)));
    if (h) { if (!hits.has(h)) hits.set(h, []); hits.get(h).push([x, z]); }
  }
  return [...hits].map(([h, at]) => ({ h, at, share: at.length / all, back: (at.length * step * step) / h.area })).sort((a, b) => b.share - a.share);
}

/** What the city knows about one outline of the map. Null if it has nothing there, undefined if what it has does not fit. */
export function match(o, near) {
  const found = under(o, near), first = found[0];
  if (!first) return null;
  const { r } = first.h, known = found.reduce((s, f) => s + f.share, 0);
  // One house here and there: take it over whole.
  if (first.share > 0.75 && first.back > 0.75 && r.plan.length === 1 && r.high > 2 && r.high < 200) {
    const row = { h: r.high, rise: 0, floors: r.floors, year: r.year, house: first.h };
    if (r.high - r.low < 0.8) return { ...row, h: (r.high + r.low) / 2 };
    const p = plain(r.plan[0], r.roof);
    if (p?.faces.length && p.faces.length <= MOST) {
      const tris = p.faces.flatMap(triangles), sum = tris.reduce((s, t) => s + Math.abs(areaOf(t)), 0), plan = p.rings.reduce((s, g, i) => s + (i ? -1 : 1) * Math.abs(areaOf(g.map(q => [q.x, q.z]))), 0), { eave } = eaves(p.rings, tris);
      const high = Math.max(...p.faces.flat(2).map(q => q[2]));
      // Trust it only if the faces close the whole plan, once.
      if (Math.abs(sum - plan) < plan * 0.06 + 1 && eave > 1.8) {
        if (p.faces.length === 1 && high - eave < 0.8) return { ...row, h: high };
        return { ...row, h: high, rise: Math.max(0, high - eave), form: p };
      }
    }
  }
  if (known < 0.7) return;
  // Several houses on one outline, or a part of one: only the height that most of it has.
  const tops = [];
  for (const f of found) {
    const t = (f.h.tris ??= f.h.r.roof.flatMap(triangles));
    for (let i = 0; i < f.at.length; i += Math.max(1, Math.floor(f.at.length / 60))) { const h = over(t, f.at[i][0] - f.h.X, f.at[i][1] - f.h.Z); if (h !== undefined) tops.push(h); }
  }
  if (tops.length < 4) return;
  tops.sort((a, b) => a - b);
  const h = tops[Math.floor(tops.length * 0.6)];
  if (h < 2 || h > 200) return;
  return { h, rise: -1, floors: first.share > 0.6 ? r.floors : 0, year: first.share > 0.6 ? r.year : 0 };
}

/** Adds the rows of a square to a pack. rows: { key, h, rise, floors, year, form, house }. See readHeights in src/worker/heights.ts. */
export function packRoofs(pack, rows, size) {
  const list = n => pack.list(n), g = GRID / size;
  let px = 0, pz = 0;
  rows.forEach((o, i) => {
    list('roof.key').push(o.key); list('roof.h').push(Math.round(o.h * 10)); list('roof.base').push(0); list('roof.rise').push(o.rise < 0 ? -1 : Math.round(o.rise * 10));
    list('roof.floors').push(o.floors); list('roof.year').push(o.year ? o.year - 1900 : 0); list('roof.form').push(o.form ? 1 : 0);
    if (!o.form) return;
    const { X, Z } = o.house, spots = new Map(), at = [], heights = [];
    const spot = (x, z) => { const u = Math.round((X + x) * g), v = Math.round((Z + z) * g), k = u + ',' + v; let s = spots.get(k); if (!s) { spots.set(k, (s = { u, v, i: at.length, h: [] })); at.push(s); } return s; };
    const rings = o.form.rings.map(r => r.map(s => spot(s.x, s.z)));
    const fs_ = o.form.faces.map(f => f.map(r => r.map(([x, z, h]) => { const s = spot(x, z), q = Math.round(h * RISE); let c = s.h.find(e => e.q === q); if (!c) s.h.push((c = { q })); return c; })));
    for (const s of at) for (const c of s.h) { c.i = heights.length; heights.push(c.q); }
    list('form.n').push(at.length, rings.length, fs_.length);
    for (const s of at) { list('form.x').push(s.u - px); list('form.z').push(s.v - pz); list('form.c').push(s.h.length); px = s.u; pz = s.v; }
    let last = 0; for (const h of heights) { list('form.h').push(h - last); last = h; }
    const line = (r, hole) => { list('form.r').push(hole ? -r.length : r.length); let q = 0; for (const s of r) { list('form.i').push(s.i - q); q = s.i; } };
    rings.forEach((r, k) => line(r, k > 0));
    for (const f of fs_) f.forEach((r, k) => line(r, k > 0));
  });
  pack.empty = false;
}

/** The rows of one square: its outlines on the map against the houses of the city. key: roofKey. */
export function rowsOf(raw, houses, size, key, seen = new Set()) {
  const cell = 60, grid = new Map(), rows = new Map(), gone = [], twice = new Set(), at = v => Math.floor(v / cell);
  for (const h of houses) for (let i = at(h.x0); i <= at(h.x1); i++) for (let j = at(h.z0); j <= at(h.z1); j++) { const k = i + ' ' + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(h); }
  const stats = { outlines: 0, matched: 0, whole: 0, forms: 0, before: [], after: [] };
  for (const o of raw) {
    if (o.hidden || o.span || o.lo || ['cover', 'stand', 'bridge'].includes(o.use)) continue;
    const near = new Set();
    for (let i = at(o.x0); i <= at(o.x1); i++) for (let j = at(o.z0); j <= at(o.z1); j++) for (const h of grid.get(i + ' ' + j) ?? []) near.add(h);
    if (!near.size) continue;
    const m = match(o, [...near]);
    if (m !== null) stats.outlines++;
    // An outline that only a machine saw from the air, where the city has no house at all: parasols, a stage, lorries.
    if (m === null && seen.has(o.group)) gone.push(key(o, size));
    if (!m) continue;
    const k = key(o, size);
    // Two outlines with one key cannot be told apart.
    if (twice.has(k) || rows.has(k)) { twice.add(k); rows.delete(k); continue; }
    stats.matched++; if (m.rise >= 0) stats.whole++; if (m.form) stats.forms++;
    stats.after.push(m.h); stats.before.push(o.hi || (o.floors ? o.floors * 3.15 + 0.6 : NaN));
    rows.set(k, { key: k, ...m });
  }
  return { rows: [...rows.values()], gone, stats };
}

/** The trees of a packed square, in metres. */
export function unpackTrees(body, size) {
  const b = gunzipSync(body), from = 4 + b.readUInt32LE(), head = JSON.parse(b.subarray(4, from)), lists = {};
  let at = from;
  for (const [k, [n]] of Object.entries(head)) { const l = (lists[k] = []); for (let i = 0; i < n; i++) { let v = 0, m = 1, c; do { c = b[at++]; v += (c & 127) * m; m *= 128; } while (c > 127); l.push(v % 2 ? -(v + 1) / 2 : v / 2); } }
  let x = 0, z = 0; const k = (size * 8) / 65536;
  return lists['tree.x'].map((_, i) => ({ x: (x += lists['tree.x'][i]) * k, z: (z += lists['tree.z'][i]) * k, h: lists['tree.h'][i] / 4, r: lists['tree.r'][i] / 10, name: SPECIES[lists['tree.s'][i]]?.name ?? 'broadleaf', trunk: lists['tree.t'][i] / 50, pit: !!lists['tree.p'][i] }));
}
/** The city's trees first, then those of the map that stand clear of them. Trees made up for a park or a garden (they have no trunk) give way where the city has counted, but a mapped wood stays closed: there the city has counted only the trees along the paths. */
export function mixTrees(city, map, size) {
  const near = new Near(20), n = Math.ceil(size / BLOCK), counts = new Uint16Array(n * n), block = t => Math.min(n - 1, Math.floor(t.z / BLOCK)) * n + Math.min(n - 1, Math.floor(t.x / BLOCK)), out = [];
  const clear = (t, r) => { for (const e of near.around(t.x, t.z, r)) if (Math.hypot(e.ax - t.x, e.az - t.z) < r) return false; return true; };
  for (const t of city) { if (!clear(t, 0.5)) continue; out.push(t); near.add({ ax: t.x, az: t.z, bx: t.x, bz: t.z }); counts[block(t)]++; }
  const own = out.length;
  // More than forty for each hectare are only made up for a wood.
  const made = new Map(), cell = t => Math.floor(t.z / 50) * 1000 + Math.floor(t.x / 50); for (const t of map) if (!t.trunk) made.set(cell(t), (made.get(cell(t)) ?? 0) + 1);
  for (const t of map) { const wood = !t.trunk && made.get(cell(t)) > 12; if (clear(t, wood ? 5 : t.trunk ? 3.5 : 6) && (t.trunk || wood || counts[block(t)] < 8)) out.push(t); }
  return { trees: out, own, share: counts.reduce((s, c) => s + (c > 1), 0) / (n * n) };
}
const MOST_TREES = 11000;

/** The outlines that nobody drew: they were found in pictures from the air. */
export function machineSeen(layer) {
  const ids = new Set();
  for (let i = 0; i < (layer?.length ?? 0); i++) {
    const { id, sources } = layer.feature(i).properties;
    try { const list = JSON.parse(sources); if (id && list.length && list.every(s => /microsoft|google/i.test(s.dataset ?? s.provider ?? ''))) ids.add(id); } catch { /* No sources, no doubt. */ }
  }
  return ids;
}

/** Writes the files of the game into public/poznan/. dir: the records. */
export async function pack(dir, out, vite, map) {
  const { fromOverture } = await vite.ssrLoadModule('/src/worker/facts.ts'), { roofKey } = await vite.ssrLoadModule('/src/worker/heights.ts'), { Overture } = await vite.ssrLoadModule('/src/worker/overture.ts');
  const size = tileSize(originAt((AREA[0] + AREA[2]) / 2, 0)), squares = new Map(), at = (lat, lon) => { const u = mercX(lon) * TILES, v = mercY(lat) * TILES, k = `${Math.floor(u)}-${Math.floor(v)}`; if (!squares.has(k)) squares.set(k, { x: Math.floor(u), y: Math.floor(v), houses: [], trees: [] }); return { s: squares.get(k), u, v }; };
  // A house on the edge is in both squares of the map, so it is matched in both.
  for (const r of records(dir, 'h')) if (!r.gone) { const seen = new Set(); for (const [a, b] of [[0, 0], [4e-4, 0], [-4e-4, 0], [0, 6e-4], [0, -6e-4]]) { const { s } = at(r.at[0] + a, r.at[1] + b); if (!seen.has(s)) { seen.add(s); s.houses.push(r); } } }
  for (const [lat, lon, h, latin] of records(dir, 't')) { const { s, u, v } = at(lat, lon), t = treeFrom({ species: latin, ...(h >= 1.5 && { height: String(h) }) }, Math.round(u * 1e6), Math.round(v * 1e6)); s.trees.push({ ...t, x: (u - s.x) * size, z: (v - s.y) * size }); }
  map ??= new Overture('buildings', 20000);
  const sum = { outlines: 0, matched: 0, whole: 0, forms: 0, bytes: 0, before: [], after: [] }, files = new Map();
  for (const [name, s] of squares) {
    if (s.houses.length) {
      const tile = await map.get(14, s.x, s.y).catch(() => map.get(14, s.x, s.y)).catch(e => { console.warn(`${name}: ${e.message}`); return null; });
      if (tile) {
        const { rows, gone, stats } = rowsOf(fromOverture(tile, size), s.houses.map(r => prepare(r, s.x, s.y, size)), size, roofKey, machineSeen(tile.layers.building));
        if (rows.length) {
          const p = new Pack(size); packRoofs(p, rows, size); p.list('roof.gone').push(...gone);
          const body = p.done(); files.set(`s-heights-${name}.bin`, body); sum.bytes += body.length;
          for (const k of ['outlines', 'matched', 'whole', 'forms']) sum[k] += stats[k];
          sum.before.push(...stats.before); sum.after.push(...stats.after);
          console.log(`houses ${name}: ${stats.matched} of ${stats.outlines} matched, ${stats.forms} real roofs, ${gone.length} ghosts taken away, ${body.length} bytes`);
        }
      }
    }
    if (s.trees.length) {
      const file = `${out}s-trees-${name}.bin`, have = fs.existsSync(file) ? unpackTrees(fs.readFileSync(file), size) : null, { trees, own, share } = mixTrees(s.trees, have ?? [], size);
      // A list keeps the game from making up any tree in the square, not even in its woods. So where the map gave none, the city's has to be good.
      if (have || (own >= GOOD.trees && share >= 0.6)) {
        const p = new Pack(size); treeSpots(p, trees.length > MOST_TREES ? trees.sort((a, b) => b.trunk - a.trunk || b.h - a.h).slice(0, MOST_TREES) : trees);
        files.set(`s-trees-${name}.bin`, p.done());
        console.log(`trees ${name}: ${own} of the city, ${trees.length - own} of the map`);
      }
    }
  }
  if (!sum.matched) throw Error('No house of the city matches the map.');
  for (const [name, body] of files) fs.writeFileSync(out + name, body);
  indexOfSquares(out);
  const off = sum.before.map((b, i) => Math.abs(b - sum.after[i])).filter(Number.isFinite).sort((a, b) => a - b), q = k => off[Math.floor(off.length * k)]?.toFixed(1);
  console.log(`${sum.matched} of ${sum.outlines} outlines matched, ${sum.whole} whole, ${sum.forms} real roofs, ${sum.bytes} bytes. The game had guessed the height ${q(0.5)} m off for half of them, ${q(0.9)} m for a tenth.`);
  return sum;
}
/** Tells the city's settings that its heights are there. */
export function enlist(file) {
  const [s, w, n, e] = AREA, data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { area: [s, w, n, e] };
  const trees = data.trees ?? (outputs('poznan').some(f => f.startsWith('s-trees-')) ? 'installed' : undefined);
  fs.writeFileSync(file, JSON.stringify({ ...data, trees, heights: 'installed' }, null, 2) + '\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { createServer } = await import('vite'), vite = await createServer({ configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  try { await pack(process.argv[2] ?? 'geopoz', 'public/poznan/', vite); enlist('cities/poznan/data.json'); console.log(checkData('poznan', sources('poznan'))); } finally { await vite.close(); }
}
