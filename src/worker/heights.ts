import type { Form, Raw } from './facts';
import type { Ground } from './geom';
import type { Sheet } from './survey';

// Leave shared tile edges alone, even on the finer grid.
function samples(sheet: Sheet, grid: string, n: number, put: (i: number, y: number) => void) {
  const index = sheet.list(grid + '.i'), cm = sheet.list(grid + '.cm'), w = n + 1;
  for (let k = 0; k < index.length && k < cm.length; k++) {
    const i = index[k];
    if (i >= w && i < n * w && i % w && i % w !== n) put(i, cm[k] / 100);
  }
}

// A street can flatten the bank behind a house. Restore surveyed ground
// before laying roads and foundations.
export function readGround(g: Ground, sheet: Sheet) {
  if (sheet.list('ground.cells')[0] === g.n) samples(sheet, 'ground', g.n, (i, y) => { g.h[i] = y; });
}

// A hillside drive and the road below can share a triangle. Fill the bank
// on a finer grid, leaving bridge approaches and shared tile edges alone.
export function readBank(g: Ground, sheet: Sheet) {
  const n = sheet.list('bank.cells')[0], factor = n / g.n;
  if (g.fine || !Number.isInteger(factor) || factor < 2 || factor > 4) return;
  const tops = new Map<number, number>();
  samples(sheet, 'bank', n, (i, y) => tops.set(i, y));
  if (tops.size) g.refine(factor, tops);
  return g.split;
}

// Map releases can move a wall or split a roof. Match the outline in tile
// coordinates, including the holes and the bottom storey, never just a centre.
export function roofKey(o: Raw, size: number) {
  let key = Math.round(o.lo * 10);
  // A fitted profile can replace a map estimate. Invalidate it when the map
  // gains a new height or storey count, even if the walls haven't moved.
  key = Math.imul(key ^ Math.round(o.hi * 1000), 16777619) ^ o.floors;
  for (const ring of o.rings) {
    key = Math.imul(key ^ ring.length, 16777619);
    for (const v of ring) key = Math.imul(key ^ Math.round(v * 8192 / size), 16777619);
  }
  return key & 0x7fffffff;
}

/** What a city's own 3D model adds to the heights: storeys, years and whole roofs. tools/poznan/geopoz-pack.mjs writes it. Null if there is nothing, undefined if anything is odd. */
function readCity(sheet: Sheet, count: number, size: number) {
  const [floors, years, has] = ['floors', 'year', 'form'].map(k => sheet.list('roof.' + k));
  if (!floors.length && !has.length) return null;
  if ([floors, years, has].some(a => a.length !== count)) return undefined;
  const forms: ({ rings: number[][]; form: Form } | undefined)[] = [], [n, x, z, c, h, r, ix] = ['n', 'x', 'z', 'c', 'h', 'r', 'i'].map(k => sheet.list('form.' + k)), k = size / 16384;
  let a = 0, s = 0, t = 0, l = 0, p = 0, u = 0, v = 0;
  for (let i = 0; i < count; i++) {
    if (!has[i]) { forms.push(undefined); continue; }
    let y = 0;
    const spots: number[] = [], at: number[] = [], high: number[] = [], rings: number[][] = [], faces: number[][][] = [], corners = n[a++], outline = n[a++], sides = n[a++];
    for (let j = 0; j < corners; j++, s++) {
      spots.push((u += x[s]) * k, (v += z[s]) * k);
      for (let m = 0; m < c[s]; m++) { at.push(j); high.push((y += h[t++]) / 20); }
    }
    const line = () => { const len = r[l++], out: number[] = []; for (let j = Math.abs(len), q = 0; j > 0; j--) out.push(q += ix[p++]); return { hole: len < 0, out }; };
    for (let j = 0; j < outline; j++) rings.push(line().out.flatMap(q => [spots[q * 2], spots[q * 2 + 1]]));
    for (let j = 0; j < sides; j++) {
      faces.push([line().out]);
      while (r[l] < 0) faces[j].push(line().out);
    }
    // A cut or damaged file ends in numbers that are none. Then the map's own houses stay.
    if (![...spots, ...high].every(Number.isFinite) || !rings[0]?.length || faces.some(f => f.some(g => g.some(q => !(q >= 0 && q < at.length))))) return undefined;
    forms.push({ rings, form: { spots, at, h: high, faces } });
  }
  return { floors, years, forms };
}

// One key for every kind of roof. Pages that still ask for roof.id will
// find no rows, rather than taking a ridge for a shop or a raised part.
export function readHeights(raw: Raw[], size: number, sheet: Sheet) {
  const keys = sheet.list('roof.key'), values = sheet.list('roof.h'), bases = sheet.list('roof.base'), rises = sheet.list('roof.rise');
  if (!keys.length || [values, bases, rises].some(a => a.length !== keys.length)) return;
  const index = new Map<number, number>();
  for (let i = 0; i < keys.length; i++) index.set(keys[i], i);
  const city = readCity(sheet, keys.length, size);
  if (city === undefined) return;
  const gone = new Set(sheet.list('roof.gone'));
  for (const o of raw) {
    // Seen from the air by a machine, unknown to the city: no house at all.
    if (gone.size && !o.lo && gone.has(roofKey(o, size))) { o.hidden = true; continue; }
    if (o.hidden || o.span || o.use === 'cover' || o.book?.front?.height) continue;
    const i = index.get(roofKey(o, size));
    if (i === undefined) continue;
    if (city) {
      const h = values[i] / 10;
      if (o.lo || !(h >= 2 && h <= 300)) continue;
      o.floors ||= city.floors[i];
      if (city.years[i]) o.year = city.years[i] + 1900;
      const form = city.forms[i];
      if (form) { o.rings = form.rings; const xs = o.rings[0].filter((_, q) => !(q % 2)), zs = o.rings[0].filter((_, q) => q % 2); o.x0 = Math.min(...xs); o.x1 = Math.max(...xs); o.z0 = Math.min(...zs); o.z1 = Math.max(...zs); o.form = form.form; }
      // Where one outline is only a part of a house, or several, there is a height and no more.
      if (rises[i] < 0) o.hi = h; else o.profile = { h, rise: rises[i] / 10, city: true };
      continue;
    }
    const h = values[i] / 10, rise = rises[i] / 10;
    if (!(h >= o.lo + 2 && h <= 830)) continue;
    // An unclassified median only fills a gap, including a podium or wing.
    if (rises[i] === -1) {
      if (!o.hi) o.measured = h;
      continue;
    }
    if (o.lo || o.book?.front || rise < 0 || values[i] - rises[i] < 25) continue;
    // The scan stores decimetres above -500 m. Zero means the survey
    // already used the game's footing, including on a hillside.
    if (!bases[i] || rise) {
      if (!o.book) o.profile = { h, rise, base: bases[i] ? (bases[i] - 5000) / 10 : undefined };
      continue;
    }
    // A window or hanging sign on the shop bay says nothing about the
    // upper floors. Leave any surveyed facade or high sign alone.
    if (o.book?.signs.some(({ sign }) => sign.up !== undefined || !['window', 'hanging'].includes(sign.shape))) continue;
    if (!o.hi || Math.abs(o.hi - h) > 3) o.deck = { h, base: (bases[i] - 5000) / 10, floors: o.floors, recorded: !!o.hi };
  }
}
