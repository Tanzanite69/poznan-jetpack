// The trees of Poznań from OpenStreetMap: single ones where people mapped them, rows planted along their line.
// A square with a list of trees gets no others from the game, neither in its woods nor in its gardens (see `listed` in
// src/worker/build.ts). So only squares where the mapping is good get a list, and what nobody maps tree by tree is
// filled in here from the outlines of woods, parks, cemeteries, allotments and homes. The rest of the city stays as it was.
import { hash, latOf, lonOf } from '../../src/shared/geo.ts';
import { Pack } from '../seattle/pack.mjs';
import { clamp, mx, my, N, Near } from '../seattle/shape.mjs';
import { treeSpots } from '../seattle/trees.mjs';

/** What counts as good mapping: so many trees in a square, and at least two in this share of its blocks outside the woods. */
export const GOOD = { trees: 300, share: 0.3 }, BLOCK = 150;
/** Metres between the places where a filled-in tree may stand, and the most trees one square can carry. */
const STEP = 9.5, MOST = 10000;
/** Trees for each hectare, and how far they keep from a mapped one. A later kind lies on top of an earlier one. */
const LAND = { residential: [14, 18], allotments: [35, 10], cemetery: [45, 10], park: [30, 14], wood: [111, 5] }, KINDS = Object.keys(LAND);
/** Nothing is made up on the market square: lat, lon, metres. */
const BARE = [[52.4083, 16.9342, 130]];

/** One request for everything. area: south, west, north, east. */
export function greenQuery(area) {
  const lands = ['["landuse"~"^(forest|cemetery|allotments|residential)$"]', '["natural"="wood"]', '["leisure"="park"]'];
  return `[out:json][timeout:180][bbox:${area}];node["natural"="tree"];out body qt;way["natural"="tree_row"];out tags geom qt;(${lands.map(l => `way${l};`).join('')});out tags geom qt;(${lands.map(l => `relation["type"="multipolygon"]${l};`).join('')});out body geom qt;`; // with tags alone a relation comes without its outlines
}

const GENUS = {
  Tilia: 'linden', Acer: 'maple', Quercus: 'oak', Betula: 'birch', Fraxinus: 'ash', Robinia: 'ash', Gleditsia: 'ash', Styphnolobium: 'ash', Ailanthus: 'ash', Aesculus: 'chestnut', Juglans: 'chestnut', Catalpa: 'chestnut',
  Platanus: 'plane', Populus: 'poplar', Salix: 'willow', Carpinus: 'hornbeam', Fagus: 'hornbeam', Ulmus: 'elm', Celtis: 'elm', Alnus: 'alder', Prunus: 'cherry', Pyrus: 'pear', Ginkgo: 'ginkgo', Liquidambar: 'sweetgum', Liriodendron: 'sweetgum',
  Malus: 'small blossom', Crataegus: 'small blossom', Sorbus: 'small blossom', Magnolia: 'small blossom', Corylus: 'small blossom',
  Pinus: 'pine', Picea: 'spruce', Abies: 'spruce', Pseudotsuga: 'douglas fir', Tsuga: 'hemlock', Cedrus: 'cedar', Larix: 'conifer', Metasequoia: 'conifer', Taxodium: 'conifer', Thuja: 'cypress', Taxus: 'cypress', Juniperus: 'cypress', Chamaecyparis: 'cypress',
};
const FIRS = new Set(['pine', 'spruce', 'douglas fir', 'hemlock', 'cedar', 'conifer', 'cypress']), LOW = new Set(['small blossom', 'cherry', 'pear']);
function speciesOf(t) {
  const g = (t.genus ?? t.species ?? t.taxon ?? '').trim().split(/\s/)[0];
  return GENUS[g[0]?.toUpperCase() + g.slice(1).toLowerCase()] ?? (t.leaf_type === 'needleleaved' ? 'conifer' : 'broadleaf');
}
/** A length in metres, or 0 for what is missing or cannot be true. */
function metres(v, least, most) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*(m|cm|mm)?\s*$/.exec(v ?? ''), n = m ? +m[1].replace(',', '.') * ({ cm: 0.01, mm: 0.001 }[m[2]] ?? 1) : 0;
  return n >= least && n <= most ? n : 0;
}
/** Size and kind from the tags, and sensible guesses for the rest. a, b: any two whole numbers that belong to the place. */
export function treeFrom(t = {}, a = 0, b = 0) {
  const name = speciesOf(t), q = hash(a, b, 1), fir = FIRS.has(name);
  // Girths are often written in centimetres without saying so.
  const girth = metres(t.circumference, 0.05, 12) || metres(t.circumference, 12, 900) / 100, stem = girth / Math.PI;
  const high = metres(t.height ?? t.est_height, 1.5, 45), wide = metres(t.diameter_crown, 0.6, 32);
  const h = high || (stem ? clamp(4 + stem * 28, 3.5, 25) : wide ? clamp(wide * 1.4, 3.5, 22) : LOW.has(name) ? 4.5 + q * 2.5 : 8 + q * 5);
  return { name, h, r: wide / 2 || clamp(h * (fir ? 0.2 : name === 'poplar' ? 0.17 : 0.33), 0.8, 6.5), trunk: clamp(stem || h * 0.025, 0.08, 1.6), pit: false };
}

const kindOf = t => (t.natural === 'wood' || t.landuse === 'forest' ? 'wood' : t.leisure === 'park' ? 'park' : LAND[t.landuse] ? t.landuse : '');

/** Marks the cells whose middle lies inside. Edges in any order will do, holes and outer rings alike: each crossing changes sides. */
function paint(cells, n, step, edges, value) {
  const rows = Array.from({ length: n }, () => []);
  for (const [ax, az, bx, bz] of edges) {
    const lo = Math.min(az, bz), hi = Math.max(az, bz);
    for (let j = Math.max(0, Math.ceil(lo / step - 0.5)); j < n && (j + 0.5) * step < hi; j++) rows[j].push(ax + (((j + 0.5) * step - az) * (bx - ax)) / (bz - az));
  }
  rows.forEach((xs, j) => {
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil(xs[k] / step - 0.5)); i < n && (i + 0.5) * step < xs[k + 1]; i++) cells[j * n + i] = value;
  });
}

/** The trees of all squares that lie wholly inside the area, by the name of the square, and why the others got none. */
export function green(elements, area, size) {
  const [south, west, north, east] = area, x0 = Math.ceil(mx(west)), x1 = Math.floor(mx(east)), z0 = Math.ceil(my(north)), z1 = Math.floor(my(south));
  const squares = new Map(), lands = [];
  for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) squares.set(`${x}-${z}`, { x, z, trees: [], near: new Near(20) });
  const put = (lon, lat, tags, apart) => {
    const u = mx(lon), v = my(lat), s = squares.get(`${Math.floor(u)}-${Math.floor(v)}`);
    if (!s) return;
    const x = (u - s.x) * size, z = (v - s.z) * size;
    if (close(s, x, z, apart)) return;
    s.trees.push({ x, z, ...treeFrom(tags, Math.round(u * 1e6), Math.round(v * 1e6)) });
    s.near.add({ ax: x, az: z, bx: x, bz: z });
  };
  const close = (s, x, z, r) => { for (const e of s.near.around(x, z, r)) if (Math.hypot(e.ax - x, e.az - z) < r) return true; return false; };
  // Rows come after the single trees, since some streets are mapped both ways.
  for (const e of elements) if (e.type === 'node' && e.tags?.natural === 'tree') put(e.lon, e.lat, e.tags, 0.5);
  for (const e of elements) {
    if (e.type === 'node' || !e.tags) continue;
    if (e.tags.natural === 'tree_row') {
      const p = (e.geometry ?? []).filter(Boolean).map(g => [mx(g.lon) * size, my(g.lat) * size]);
      for (let i = 1, next = 0; i < p.length; i++) {
        const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az);
        for (; next <= l; next += 8) { const t = l ? next / l : 0; put(lonOf((ax + (bx - ax) * t) / size / N), latOf((az + (bz - az) * t) / size / N), e.tags, 4); }
        next -= l;
      }
      continue;
    }
    const kind = kindOf(e.tags), lines = e.type === 'relation' ? (e.members ?? []).filter(m => m.type === 'way').map(m => m.geometry) : [e.geometry];
    const edges = lines.flatMap(g => (g ?? []).slice(1).flatMap((b, i) => (g[i] && b ? [[mx(g[i].lon), my(g[i].lat), mx(b.lon), my(b.lat)]] : [])));
    if (kind && edges.length > 2) lands.push({ kind, tags: e.tags, edges, x0: Math.min(...edges.map(q => q[0])), x1: Math.max(...edges.map(q => q[0])), z0: Math.min(...edges.map(q => q[1])), z1: Math.max(...edges.map(q => q[1])) });
  }
  lands.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  const files = new Map(), report = [];
  for (const [name, s] of squares) {
    const n = Math.ceil(size / STEP), cells = new Uint16Array(n * n), here = lands.filter(l => l.x0 < s.x + 1 && l.x1 > s.x && l.z0 < s.z + 1 && l.z1 > s.z);
    here.forEach((l, i) => paint(cells, n, STEP, l.edges.map(([a, b, c, d]) => [(a - s.x) * size, (b - s.z) * size, (c - s.x) * size, (d - s.z) * size]), i + 1));
    const m = Math.ceil(size / BLOCK), counts = new Uint16Array(m * m), block = (x, z) => Math.min(m - 1, Math.floor(z / BLOCK)) * m + Math.min(m - 1, Math.floor(x / BLOCK));
    for (const t of s.trees) counts[block(t.x, t.z)]++;
    let open = 0, good = 0;
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
      const u = Math.min(n - 1, Math.floor(((i + 0.5) * BLOCK) / STEP)), v = Math.min(n - 1, Math.floor(((j + 0.5) * BLOCK) / STEP));
      if (here[cells[v * n + u] - 1]?.kind === 'wood') continue;
      open++; if (counts[j * m + i] > 1) good++;
    }
    const mapped = s.trees.length, share = open ? good / open : 0, used = mapped >= GOOD.trees && share >= GOOD.share;
    report.push({ name, mapped, share, used, filled: 0 });
    if (!used) continue;
    const bare = BARE.map(([lat, lon, r]) => [(mx(lon) - s.x) * size, (my(lat) - s.z) * size, r]), extra = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const land = here[cells[j * n + i] - 1];
      if (!land) continue;
      const { kind, tags } = land, [many, apart] = LAND[kind], q = k => hash(s.x * 8192 + i, s.z * 8192 + j, k);
      if (q(1) >= (many * STEP * STEP) / 1e4) continue;
      const x = (i + 0.15 + q(2) * 0.7) * STEP, z = (j + 0.15 + q(3) * 0.7) * STEP;
      if (x >= size || z >= size) continue;
      // Eight or more in a block: here somebody did map them all.
      if ((kind !== 'wood' && counts[block(x, z)] > 7) || close(s, x, z, apart) || bare.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)) continue;
      // The woods around the city are mostly pine where the map says nothing else than needles.
      const needles = tags.leaf_type === 'needleleaved' ? 0.95 : tags.leaf_type === 'mixed' ? 0.5 : tags.leaf_type === 'broadleaved' ? 0.02 : kind === 'wood' ? 0.15 : kind === 'cemetery' ? 0.2 : 0.08;
      const fir = q(4) < needles, h = kind === 'wood' ? 11 + q(5) * 9 : kind === 'allotments' ? 3 + q(5) * 2.5 : 6 + q(5) * 8;
      extra.push({ x, z, name: fir ? 'pine' : kind === 'allotments' ? 'small blossom' : 'broadleaf', h, r: h * (fir ? 0.2 : kind === 'wood' ? 0.36 : 0.34), trunk: 0, pit: false, order: q(6) });
    }
    // Too many to draw: fewer but wider ones close the wood just as well.
    const room = Math.max(0, MOST - mapped), wide = Math.sqrt(Math.max(1, extra.length / Math.max(1, room)));
    const kept = extra.length > room ? extra.sort((a, b) => a.order - b.order).slice(0, room).map(t => ({ ...t, r: t.r * Math.min(1.6, wide) })) : extra;
    report.at(-1).filled = kept.length;
    files.set(name, [...s.trees, ...kept]);
  }
  return { files, report };
}

/** Adds the packed squares to the files of the city. */
export function plantCity(elements, area, size, files) {
  const { files: squares, report } = green(elements, area, size);
  for (const r of report) console.log(`trees ${r.name}: ${r.mapped} mapped, in ${Math.round(r.share * 100)}% of the blocks${r.used ? `, ${r.filled} filled in` : ', left to the game'}`);
  if (!squares.size) throw Error('No square has enough mapped trees. Lower GOOD in tools/poznan/trees.mjs or drop the trees layer.');
  for (const [name, list] of squares) {
    const pack = new Pack(size);
    treeSpots(pack, list);
    files.set(`s-trees-${name}.bin`, pack.done());
  }
}
