// @ts-ignore The browser game does without the types of Node.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
// @ts-ignore The browser game does without the types of Node.
import { tmpdir } from 'node:os';
// @ts-ignore The browser game does without the types of Node.
import { gunzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { originAt, tileSize, lonOf, latOf, TILES } from '../src/shared/geo';
import { regionFor } from '../src/shared/region';
import { buildHouses, readHouses } from '../src/worker/buildings';
import { box, type Raw } from '../src/worker/facts';
import { Ground, Mask, Surf } from '../src/worker/geom';
import { readHeights, roofKey } from '../src/worker/heights';
import { Sheet } from '../src/worker/survey';
// @ts-ignore The tools are plain JavaScript.
import { ask, collect, contents, geodetic, house, records, solids, stands, tiles, tree, yearOf } from '../tools/poznan/geopoz.mjs';
// @ts-ignore
import { machineSeen, mixTrees, packRoofs, prepare, rowsOf, unpackTrees } from '../tools/poznan/geopoz-pack.mjs';
// @ts-ignore
import { Pack } from '../tools/seattle/pack.mjs';
// @ts-ignore
import { treeSpots } from '../tools/seattle/trees.mjs';

// Everything here is made up. No test asks the city.
const X = 8962, Z = 5381, size = tileSize(originAt(52.405, 0)), D = Math.PI / 180, LAT = latOf((Z + .5) / TILES), LON = lonOf((X + .5) / TILES);
const ecef = (lat: number, lon: number, h: number) => { const e2 = 0.00669437999014, n = 6378137 / Math.sqrt(1 - e2 * Math.sin(lat * D) ** 2), c = Math.cos(lat * D); return [(n + h) * c * Math.cos(lon * D), (n + h) * c * Math.sin(lon * D), (n * (1 - e2) + h) * Math.sin(lat * D)]; };
/** East, south and up of the middle of the square. */
const spot = ([x, z, h]: number[]) => ecef(LAT - z / 111265, LON + x / (111412 * Math.cos(LAT * D) + 80), h + 60);
type P = number[];
const quad = (a: P, b: P, c: P, d: P) => [a, b, c, a, c, d];
/** A house of w by d metres with a gable along x, walls of `eave` metres and a ridge at `ridge`. */
function gabled(x: number, z: number, w: number, d: number, eave: number, ridge: number) {
  const [a, b, c, e] = [[x, z], [x + w, z], [x + w, z + d], [x, z + d]], m = z + d / 2, at = (p: number[], h: number) => [...p, h], r0 = [x, m, ridge], r1 = [x + w, m, ridge];
  return [
    ...quad(at(e, eave), at(c, eave), r1, r0), ...quad(at(b, eave), at(a, eave), r0, r1), ...quad(at(a, 0), at(b, 0), at(c, 0), at(e, 0)),
    ...quad(at(e, 0), at(c, 0), at(c, eave), at(e, eave)), ...quad(at(b, 0), at(a, 0), at(a, eave), at(b, eave)),
    ...quad(at(a, 0), at(e, 0), at(e, eave), at(a, eave)), ...quad(at(c, 0), at(b, 0), at(b, eave), at(c, eave)), at(a, eave), at(e, eave), r0, at(c, eave), at(b, eave), r1,
  ];
}
const join = (...b: Uint8Array[]) => { const out = new Uint8Array(b.reduce((s, p) => s + p.length, 0)); let i = 0; for (const p of b) { out.set(p, i); i += p.length; } return out; };
const words = (...v: number[]) => new Uint8Array(new Uint32Array(v).buffer), json = (o: unknown) => { let s = JSON.stringify(o); while (new TextEncoder().encode(s).length % 8) s += ' '; return new TextEncoder().encode(s); }, name = (s: string) => new TextEncoder().encode(s);
function b3dm(things: { a: object; pts: P[] }[]) {
  const mid = spot([0, 0, 0]), pos: number[] = [], id: number[] = [];
  // y up in the file: the reader turns (x, y, z) into (x, -z, y).
  things.forEach(({ pts }, i) => { for (const p of pts) { const [x, y, z] = spot(p).map((v, k) => v - mid[k]); pos.push(x, z, -y); id.push(i); } });
  const bin = join(new Uint8Array(new Float32Array(pos).buffer), new Uint8Array(new Float32Array(id).buffer)), n = id.length;
  const g = json({ scenes: [{ nodes: [0] }], nodes: [{ children: [1] }, { mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0, _BATCHID: 1 } }] }], accessors: [{ bufferView: 0, componentType: 5126, count: n, type: 'VEC3' }, { bufferView: 1, componentType: 5126, count: n, type: 'SCALAR' }], bufferViews: [{ byteOffset: 0, byteLength: n * 12 }, { byteOffset: n * 12, byteLength: n * 4 }] });
  const glb = join(name('glTF'), words(2, 28 + g.length + bin.length, g.length), name('JSON'), g, words(bin.length), name('BIN\0'), bin), f = json({ BATCH_LENGTH: things.length, RTC_CENTER: mid }), t = json({ id: things.map((_, i) => 'x' + i), attributes: things.map(o => o.a) });
  return join(name('b3dm'), words(1, 28 + f.length + t.length + glb.length, f.length, 0, t.length, 0), f, t, glb);
}
function cmpt(list: { at: P; a: object }[]) {
  const mid = spot([0, 0, 0]), f = json({ INSTANCES_LENGTH: list.length, RTC_CENTER: mid, POSITION: { byteOffset: 0 } }), b = new Uint8Array(new Float32Array(list.flatMap(o => spot(o.at).map((v, k) => v - mid[k]))).buffer), t = json({ attributes: list.map(o => o.a) }), u = name('../../tree.glb');
  const one = join(name('i3dm'), words(1, 32 + f.length + b.length + t.length + u.length, f.length, b.length, t.length, 0, 0), f, b, t, u);
  return join(name('cmpt'), words(1, 16 + one.length, 1), one);
}
const known = { E_LKON_N: '3', E_ROK_BUD: '1905-01-01', E_STATUS_OP: 'wybudowany', E_RFUN_OZN: 'm' };
const outline = (x: number, z: number, w: number, d: number, more: Partial<Raw> = {}): Raw => { const a = x + size / 2, b = z + size / 2, r = [a, b, a + w, b, a + w, b + d, a, b + d]; return { rings: [r], ...box(r), hi: 0, lo: 0, floors: 0, hidden: false, given: '', shape: '', mat: '', tile: '', use: 'flats', faith: '', ...more }; };
const read = (p: any) => new Sheet(new Uint8Array(gunzipSync(p.done())));

it('reads places, houses and trees out of tiles', () => {
  const [lat, lon, h] = geodetic(...(ecef(52.4, 16.9, 57.8) as [number, number, number]));
  expect(lat).toBeCloseTo(52.4, 8); expect(lon).toBeCloseTo(16.9, 8); expect(h).toBeCloseTo(57.8, 4);
  const [one] = solids(b3dm([{ a: known, pts: gabled(-10, -6, 20, 12, 9, 14) }])).map(house);
  expect(one).toMatchObject({ floors: 3, year: 1905, use: 'm' });
  expect(one.ground).toBeCloseTo(60, 1); expect(one.high).toBeCloseTo(14, 1); expect(one.low).toBeCloseTo(9, 1);
  expect(one.roof).toHaveLength(2); expect(one.plan).toHaveLength(1);
  const [t] = tiles(cmpt([{ at: [30, 5, 0], a: { gatunek_l: "Acer platanoides 'Emerald Queen'", wysokosc: '8.4', status: 'istniejący' } }, { at: [0, 0, 0], a: { wysokosc: '9', status: 'usunięty' } }]));
  const trees = stands(t.b).map(tree);
  expect(trees[1]).toBeUndefined();
  expect(trees[0].slice(2)).toEqual([8.4, "Acer platanoides 'Emerald Queen'"]);
  expect(trees[0][0]).toBeCloseTo(LAT - 5 / 111265, 5);
  expect([yearOf('9999-01-01'), yearOf(''), yearOf(undefined), yearOf('1550-01-11')]).toEqual([0, 0, 0, 1550]);
});

it('takes only tiles inside the area, the middle first, and no path out of the folder', () => {
  const tile = (uri: string, lon: number) => ({ content: { uri }, boundingVolume: { region: [lon * D, 52.4 * D, (lon + .01) * D, 52.41 * D, 0, 9] } });
  const list = contents({ root: { boundingVolume: { region: [0, 0, 1, 1, 0, 1] }, children: [tile('15/1/1.b3dm', 16.88), tile('15/2/1.b3dm', 16.93), tile('15/3/1.b3dm', 18), tile('../../x.b3dm', 16.93), tile('https://elsewhere/x.b3dm', 16.93)] } }, [52.36, 16.85, 52.45, 17]);
  expect(list.map((o: { uri: string }) => o.uri)).toEqual(['15/2/1.b3dm', '15/1/1.b3dm']);
});

const packed = (raws: Raw[], pts: P[][], seen?: Set<string>) => {
  const houses = solids(b3dm(pts.map(p => ({ a: known, pts: p })))).map(house).map((r: object) => prepare(r, X, Z, size)), { rows, gone, stats } = rowsOf(raws, houses, size, roofKey, seen), p = new Pack(size);
  packRoofs(p, rows, size);
  return { sheet: read(p), rows, gone, stats };
};

it('puts the real roof on the matching outline, watertight, and nothing on its neighbour', () => {
  const mine = outline(-10, -6, 20, 12), other = outline(60, 0, 20, 12, { floors: 2 }), { sheet, stats } = packed([mine, other], [gabled(-10, -6, 20, 12, 9, 14)]);
  expect(stats).toMatchObject({ outlines: 1, matched: 1, forms: 1 });
  readHeights([mine, other], size, sheet);
  expect(mine).toMatchObject({ floors: 3, year: 1905 }); expect(mine.form!.faces).toHaveLength(2);
  expect(mine.profile!.h).toBeCloseTo(14, 0); expect(other.profile).toBeUndefined();
  const region = regionFor(52.405, 16.93, 'pl'), wall = new Surf(true), roof = new Surf(), list = readHouses([mine, other], size, region, 1, () => false, true);
  buildHouses(list, new Ground(1, size, new Float32Array(4)), new Mask(size), wall, roof, region, true);
  // At the ends the walls and what closes the gables reach the ridge; along the eaves they stop at 9 m.
  const top = (s: Surf, x: number, z: number) => { let y = -1; for (let i = 0; i < s.count; i++) if (Math.hypot(s.pos.a[i * 3] - x - size / 2, s.pos.a[i * 3 + 2] - z - size / 2) < .3) y = Math.max(y, s.pos.a[i * 3 + 1]); return y; };
  expect(top(wall, -10, 0)).toBeCloseTo(14, 0); expect(top(roof, -10, 0)).toBeCloseTo(14, 0);
  expect(top(wall, -10, -6)).toBeCloseTo(9, 0); expect(top(roof, -10, -6)).toBeCloseTo(9, 0);
  expect([...wall.pos.a.subarray(0, wall.pos.n), ...roof.pos.a.subarray(0, roof.pos.n)].every(Number.isFinite)).toBe(true);
});

it('takes away what only a machine has seen from the air, and nothing else', () => {
  const house = outline(-10, -6, 20, 12), shed = outline(24, 0, 7, 7), drawn = outline(24, 20, 7, 7);
  shed.group = 'shed'; drawn.group = 'drawn';
  expect(packed([house, shed, drawn], [gabled(-10, -6, 20, 12, 9, 14)], new Set(['shed'])).gone).toEqual([roofKey(shed, size)]);
  const layer = { length: 2, feature: (i: number) => ({ properties: { id: 'ab'[i], sources: JSON.stringify([{ dataset: i ? 'OpenStreetMap' : 'Microsoft ML Buildings' }]) } }) };
  expect([...machineSeen(layer)]).toEqual(['a']);
});

it('gives a part of a house its height only, and leaves damaged files alone', () => {
  const half = outline(-10, -6, 9, 12), { sheet, rows } = packed([half], [gabled(-10, -6, 20, 12, 9, 14)]);
  expect(rows[0].form).toBeUndefined();
  readHeights([half], size, sheet);
  expect(half.hi).toBeGreaterThan(9); expect(half.hi).toBeLessThan(14); expect(half.form).toBeUndefined();
  const whole = outline(-10, -6, 20, 12), good = packed([whole], [gabled(-10, -6, 20, 12, 9, 14)]).sheet, broken = { list: (n: string) => n === 'form.i' ? new Int32Array(2) : good.list(n) } as unknown as Sheet;
  expect(() => readHeights([whole], size, broken)).not.toThrow();
  expect(whole.form).toBeUndefined(); expect(whole.profile).toBeUndefined();
});

it('mixes the trees of the city with those of the map', () => {
  const t = (x: number, z: number, trunk = 0.3) => ({ x, z, h: 10, r: 3, name: 'linden', trunk, pit: false }), p = new Pack(size);
  treeSpots(p, [t(100, 100), t(300, 300), t(120, 120, 0)]);
  const back = unpackTrees(p.done(), size);
  expect(back).toHaveLength(3); expect(back[0].name).toBe('linden');
  const { trees, own } = mixTrees(Array.from({ length: 9 }, (_, i) => t(101 + i * 4, 100)), back, size);
  // The same tree twice, and one made up in a block that the city has counted, are left out.
  expect(own).toBe(9); expect(trees).toHaveLength(10);
});

it('asks politely, keeps what it has and goes on the next time', async () => {
  const waits: number[] = [], wait = async (ms: number) => { waits.push(ms); };
  let n = 0;
  const busy = async () => { n++; return new Response('', { status: n < 3 ? 503 : 200 }); };
  expect((await ask('x', { get: busy, wait })).body).toHaveLength(0); expect(waits).toEqual([5000, 20000]);
  await expect(ask('x', { get: async () => new Response('', { status: 403 }), wait })).rejects.toThrow('403');
  const dir = mkdtempSync(tmpdir() + '/geopoz-'), region = [16.93 * D, 52.4 * D, 16.94 * D, 52.41 * D, 0, 9], asked: string[] = [];
  const get = (down: boolean) => async (url: string) => {
    asked.push(url);
    if (url.endsWith('tileset.json')) return new Response(JSON.stringify({ root: { boundingVolume: { region }, children: url.includes('7e33') ? ['1', '2'].map(q => ({ boundingVolume: { region }, content: { uri: q + '.b3dm' } })) : [] } }));
    if (url.endsWith('2.b3dm')) return down ? new Response('', { status: 400 }) : new Response('nonsense');
    return new Response(b3dm([{ a: known, pts: gabled(0, 0, 20, 12, 9, 14) }]));
  };
  expect((await collect(dir, { get: get(true), wait })).complete).toBe(false);
  expect(records(dir, 'h')).toHaveLength(1);
  asked.length = 0;
  expect((await collect(dir, { get: get(false), wait })).complete).toBe(true);
  expect(asked.filter(u => u.endsWith('1.b3dm'))).toHaveLength(0);
  expect(JSON.parse(readFileSync(dir + '/state.json', 'utf8')).got).toHaveLength(2);
  rmSync(dir, { recursive: true });
});
