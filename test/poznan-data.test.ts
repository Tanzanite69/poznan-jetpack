// @ts-ignore The browser game does without the types of Node.
import { execFileSync } from 'node:child_process';
// @ts-ignore The browser game does without the types of Node.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
// @ts-ignore The browser game does without the types of Node.
import { tmpdir } from 'node:os';
// @ts-ignore The browser game does without the types of Node.
import { join, resolve } from 'node:path';
// @ts-ignore The browser game does without the types of Node.
import { gunzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { characterOf, quarterAt } from '../src/shared/character';
import { latOf, lonOf, originAt, tileSize, TILES } from '../src/shared/geo';
import { regionFor } from '../src/shared/region';
import { SPECIES } from '../src/shared/species';
import { fromOverture } from '../src/worker/facts';
import { BRICK, readHouses } from '../src/worker/buildings';
import { treesOf } from '../src/worker/grove';
import { Sheet } from '../src/worker/survey';
// @ts-ignore The tools are plain JavaScript.
import { apart, fronts, generated, overpass, together } from '../tools/city-data.mjs';
// @ts-ignore
import { streetQuery, streets } from '../tools/streets.mjs';
// @ts-ignore
import { green, greenQuery, plantCity, treeFrom } from '../tools/poznan/trees.mjs';

// Everything here is made up. No test asks a map server.
const size = tileSize(originAt(52.401, 0)), X = 8962, Z = 5381;
const at = (x: number, z: number, tx = X, tz = Z) => ({ lat: latOf((tz + z / size) / TILES), lon: lonOf((tx + x / size) / TILES) });
const ring = (x: number, z: number, w: number, d = w) => [[x, z], [x + w, z], [x + w, z + d], [x, z + d], [x, z]].map(([a, b]) => at(a, b));
declare const process: { execPath: string };
const sheet = (b: Uint8Array) => new Sheet(new Uint8Array(gunzipSync(b)));
const area = [at(0, size + 1).lat, at(-1, 0).lon, at(0, -1).lat, at(size + 1, 0).lon];
/** A tree every so many metres over the whole square. */
const grid = (step: number, tags = {}) => { const out: any[] = []; for (let x = 20; x < size; x += step) for (let z = 20; z < size; z += step) out.push({ type: 'node', ...at(x, z), tags: { natural: 'tree', ...tags } }); return out; };

describe('the look of Poznań', () => {
  it('knows its districts and leaves the other cities as they were', () => {
    const old = regionFor(52.4078, 16.9343, 'pl'), slabs = regionFor(52.388, 16.958, 'pl'), villas = regionFor(52.4235, 16.905, 'pl');
    for (const r of [old, slabs, villas, regionFor(52.4125, 16.9, 'pl'), regionFor(52.33, 16.8, 'pl')]) expect(r.brick).toBeLessThan(0.12);
    expect(old.attic).toBeGreaterThan(0.7);
    expect(slabs.modern).toBeGreaterThan(0.6);
    expect(villas.hip).toBeGreaterThan(old.hip);
    expect(characterOf(50.06, 19.94)).toEqual(characterOf(52.23, 21.01));
    expect(characterOf(50.06, 19.94)).toMatchObject({ brick: 0.12, attic: 0.6 });
    expect(characterOf(52.52, 13.4)).toMatchObject({ brick: 0.06, attic: 0.62 });
    expect(characterOf(51.76, 18.09)).toEqual(characterOf(50.06, 19.94));
    expect(quarterAt(52.23, 21.01)).toBeUndefined();
    // A square takes every field of its own district, so none may be missing.
    const all = Object.keys(quarterAt(52.4125, 16.9)!).sort();
    for (const [a, b] of [[52.4078, 16.9343], [52.4235, 16.905], [52.388, 16.958], [52.396, 16.872], [52.33, 16.8]]) expect(Object.keys(quarterAt(a, b)!).sort()).toEqual(all);
  });
  it('builds tenements of plaster under coloured roofs, not of bare brick', () => {
    const layer = (list: any[]) => ({ extent: 4096, length: list.length, feature: (i: number) => ({ type: 3, properties: { class: 'apartments', num_floors: 4 }, loadGeometry: () => [list[i]] }) });
    const homes = Array.from({ length: 400 }, (_, i) => { const x = 100 + (i % 20) * 150, y = 100 + Math.floor(i / 20) * 150; return [[x, y], [x + 50, y], [x + 50, y + 45], [x, y + 45], [x, y]].map(([a, b]) => ({ x: a, y: b })); });
    const look = (lat: number, lon: number) => readHouses(fromOverture({ layers: { building: layer(homes) } } as never, size), size, regionFor(lat, lon, 'pl'), 7, () => false, true);
    const old = look(52.4078, 16.9343), before = look(53.5, 17.9);
    expect(old.length).toBe(400);
    expect(old.filter(h => h.style === BRICK).length).toBeLessThan(40);
    expect(before.filter(h => h.style === BRICK).length).toBeGreaterThan(120);
    expect(old.filter(h => h.attic).length).toBeGreaterThan(240);
  });
});

describe('paving', () => {
  const way = (surface: string, highway = 'tertiary') => ({ type: 'way', tags: { highway, surface }, geometry: [at(100, 100), at(300, 100)] });
  it('takes concrete pavers and rough setts only where the city asks for them', () => {
    const list = ['sett', 'paving_stones', 'paving_stones:30', 'cobblestone:flattened', 'unhewn_cobblestone', 'asphalt'].map(s => way(s));
    const stone = (paved?: boolean) => { const files = new Map(); streets(list, size, files, paved); return [...sheet(files.get(`s-streets-${X}-${Z}.bin`)).list('stone')]; };
    expect(stone()).toEqual([1, 0, 0, 0, 0, 0]);
    expect(stone(true)).toEqual([1, 1, 1, 1, 1, 0]);
  });
  it('leaves the question for other cities unchanged', () => {
    expect(streetQuery()).toContain('way[highway][surface~"^(sett|cobblestone|bricks)$"];way(around.t:14)');
    expect(streetQuery(true)).not.toContain('paving_stones');
    expect(streetQuery(false, true, true)).toContain('way[highway~"^(primary|secondary|tertiary)$"][lanes~"^[1-9]$"];);out tags geom;');
    expect(streetQuery()).not.toContain('[1-9]');
    expect(streetQuery(false, true)).toMatch(/living_street\)\$"\]\[surface~"\^\(sett\|.*paving_stones\)\(:\.\*\)\?\$"\];way\(around\.t:14\)/);
  });
});

describe('trees', () => {
  it('reads sizes and kinds from tags and guesses the rest', () => {
    expect(treeFrom({ species: 'Tilia cordata', height: '14 m', diameter_crown: '8', circumference: '157' })).toMatchObject({ name: 'linden', h: 14, r: 4, trunk: expect.closeTo(0.5, 2) });
    expect(treeFrom({ circumference: '1.57' }).trunk).toBeCloseTo(0.5, 2);
    expect(treeFrom({ leaf_type: 'needleleaved' }).name).toBe('conifer');
    for (const t of [treeFrom(), treeFrom({ height: 'tall', diameter_crown: '900', circumference: '-3', genus: '' })]) {
      expect(t.name).toBe('broadleaf');
      expect(t.h).toBeGreaterThan(5); expect(t.h).toBeLessThan(15); expect(t.r).toBeGreaterThan(1); expect(t.trunk).toBeGreaterThan(0.05);
    }
  });
  it('leaves poorly mapped squares to the game, and half squares at the edge', () => {
    const few = green(grid(150), area, size), heap = green(Array.from({ length: 900 }, (_, i) => ({ type: 'node', ...at(100 + (i % 30) * 2, 100 + Math.floor(i / 30) * 2), tags: { natural: 'tree' } })), area, size);
    expect([few.files.size, heap.files.size]).toEqual([0, 0]);
    expect(green(grid(60), [area[0], area[1], at(0, 400).lat, area[3]], size).report).toEqual([]);
    expect(() => plantCity(grid(150), area, size, new Map())).toThrow(/enough mapped trees/);
  });
  it('fills woods and parks, but no hole, no mapped neighbourhood and not the market square', () => {
    const wood = { type: 'relation', tags: { type: 'multipolygon', landuse: 'forest', leaf_type: 'needleleaved' }, members: [
      // Two halves of the outside, in no order, and a clearing.
      { type: 'way', role: 'outer', geometry: [at(700, 700), at(1300, 700), at(1300, 1300)] }, { type: 'way', role: 'outer', geometry: [at(700, 700), at(700, 1300), at(1300, 1300)] },
      { type: 'way', role: 'inner', geometry: ring(900, 900, 200) }, { type: 'node', role: 'label' }] };
    const row = { type: 'way', tags: { natural: 'tree_row', genus: 'Populus' }, geometry: [at(30, 1400), at(110, 1400)] };
    const { files, report } = green([...grid(60), wood, row], area, size), list = files.get(`${X}-${Z}`), made = list.filter((t: any) => !t.trunk);
    const within = (x: number, z: number, w: number) => made.filter((t: any) => t.x > x && t.x < x + w && t.z > z && t.z < z + w).length;
    expect(report[0].used).toBe(true);
    expect(within(700, 700, 600)).toBeGreaterThan(2000);
    expect(within(905, 905, 190)).toBe(0);
    expect(made.length - within(690, 690, 620)).toBe(0);
    expect(made.filter((t: any) => t.name === 'pine').length / made.length).toBeGreaterThan(0.9);
    expect(list.filter((t: any) => t.name === 'poplar').length).toBeGreaterThan(8);
    const homes = green([...grid(60), { type: 'way', tags: { landuse: 'residential' }, geometry: ring(0, 0, size) }], area, size).files.get(`${X}-${Z}`).filter((t: any) => !t.trunk);
    const [mx, mz] = [((16.9342 + 180) / 360 * TILES - X) * size, at(0, 0).lat];
    expect(homes.length).toBeGreaterThan(200);
    expect(mz).toBeGreaterThan(52.4083);
    const lat = (t: any) => at(t.x, t.z).lat;
    expect(homes.some((t: any) => Math.hypot(t.x - mx, (lat(t) - 52.4083) * 111250) < 120)).toBe(false);
  });
  it('writes squares the game can read, and never more than it can draw', () => {
    const files = new Map(), all = { type: 'way', tags: { natural: 'wood' }, geometry: ring(-50, -50, size - 100, size + 100) };
    vi.spyOn(console, 'log').mockImplementation(() => {});
    plantCity([...grid(60, { genus: 'Acer', height: '12', diameter_crown: '7' }), all], area, size, files);
    vi.restoreAllMocks();
    expect([...files.keys()]).toEqual([`s-trees-${X}-${Z}.bin`]);
    const trees = treesOf(sheet(files.get(`s-trees-${X}-${Z}.bin`)), size), known = trees.filter(t => t.known);
    expect(trees.length).toBe(10000);
    expect(known.length).toBe(grid(60).length);
    expect(SPECIES[known[0].s].name).toBe('maple');
    expect(known[0].h).toBeCloseTo(12, 0); expect(known[0].r).toBeCloseTo(3.5, 1);
  });
});

describe('asking the map server', () => {
  const answer = (status: number, body: object = {}, wait?: string) => ({ ok: status === 200, status, json: async () => body, headers: new Headers(wait ? { 'retry-after': wait } : {}) });
  const run = async (...answers: any[]) => {
    const waits: number[] = [], urls: string[] = [];
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const get = async (url: string) => { urls.push(url); const a = answers.shift(); if (a instanceof Error) throw a; return a; };
    const got = await overpass('https://overpass-api.de/api/interpreter', 'q', { get, sleep: async (ms: number) => { waits.push(ms / 1000); } }).catch((e: Error) => e.message);
    vi.restoreAllMocks();
    return { got, waits, asked: urls.length };
  };
  it('waits 30 and 90 seconds, or as long as it is told, and gives up after three tries', async () => {
    expect(await run(answer(504), answer(429, {}, '120'), answer(200, { elements: [1] }))).toEqual({ got: [1], waits: [30, 120], asked: 3 });
    expect(await run(answer(504), Error('reset'), answer(504))).toEqual({ got: 'OpenStreetMap answered 504', waits: [30, 90], asked: 3 });
    expect((await run(answer(429, {}, '3600'))).asked).toBe(1);
    expect((await run(answer(400))).asked).toBe(1);
    expect(await run(answer(200, { elements: [], remark: 'out of memory' }))).toEqual({ got: 'out of memory', waits: [], asked: 1 });
  });
  it('tells the layers of one answer apart', () => {
    const n = { type: 'count' };
    expect(together(['a;out;', 'b;out;'])).toBe('a;out;out count;b;out;out count;');
    expect(apart([{ id: 1 }, n, { id: 2 }, { id: 3 }, n], 2).map((l: any[]) => l.length)).toEqual([1, 2]);
    expect(() => apart([{ id: 1 }, n, { id: 2 }], 2)).toThrow(/left out/);
    expect(() => apart([{ id: 1 }, n, n], 2)).toThrow(/No matching/);
  });
  it('takes plaster for stucco only on request, and a doubled outline once', async () => {
    const b = { id: 1, tags: { building: 'yes', 'building:material': 'plaster', 'building:levels': '4' }, geometry: ring(500, 500, 20), bounds: { minlat: at(0, 520).lat, maxlat: at(0, 500).lat, minlon: at(500, 0).lon, maxlon: at(520, 0).lon } };
    const source = { area, columns: { wall: 'building:material', color: 'building:colour', floors: 'building:levels', year: 'start_date' } };
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const rows = async (more = {}) => (await fronts({ ...source, ...more }, [b, { ...b, id: 2 }]))[0][1];
    expect(await rows()).toEqual([]);
    expect(await rows({ plaster: true })).toMatchObject([{ wall: 'stucco', floors: 4 }]);
    vi.restoreAllMocks();
  });
});

// CI drops data.json when the map server fails, and the tests run after that.
const setup = existsSync('cities/poznan/data.json') ? JSON.parse(readFileSync('cities/poznan/data.json', 'utf8')) : {};
describe.skipIf(!setup.lanes)('the whole command', () => {
  it('asks twice, writes every layer and keeps the art of the city', () => {
    const dir = mkdtempSync(join(tmpdir(), 'poznan-')), out = join(dir, 'public/poznan');
    try {
      mkdirSync(out, { recursive: true }); mkdirSync(join(dir, 'cities/poznan'), { recursive: true });
      // The city's own model comes after this command and adds its layer to the file.
      writeFileSync(join(dir, 'cities/poznan/data.json'), JSON.stringify({ ...setup, heights: undefined }));
      for (const f of ['rynek.bin', 'kamienice.bin']) cpSync('public/poznan/' + f, join(out, f));
      writeFileSync(join(out, 's-trees-1-1.bin'), 'stale');
      const count = { type: 'count' }, b = ring(500, 500, 20);
      const lines = [
        { type: 'way', id: 1, tags: { highway: 'motorway', oneway: 'yes', lanes: '2' }, geometry: [at(100, 100), at(900, 120)] }, count,
        { type: 'way', id: 2, tags: { highway: 'residential', surface: 'paving_stones' }, geometry: [at(100, 300), at(300, 300)] }, count,
        { type: 'way', id: 3, tags: { building: 'yes', start_date: '1908' }, geometry: b, bounds: { minlat: b[2].lat, maxlat: b[0].lat, minlon: b[0].lon, maxlon: b[1].lon } }, count];
      writeFileSync(join(dir, 'answers.json'), JSON.stringify([lines, grid(60)]));
      writeFileSync(join(dir, 'run.mjs'), `import fs from 'node:fs';
const answers = JSON.parse(fs.readFileSync('answers.json', 'utf8')), asked = [];
globalThis.fetch = async url => { asked.push(new URL(url)); return new Response(JSON.stringify({ elements: answers.shift() })); };
const { data, checkData, sources } = await import(${JSON.stringify('file://' + resolve('tools/city-data.mjs'))});
await data('poznan');
fs.writeFileSync('asked.json', JSON.stringify(asked.map(u => [u.host, u.searchParams.get('data')])));
checkData('poznan', sources('poznan'));`);
      execFileSync(process.execPath, ['run.mjs'], { cwd: dir, stdio: 'pipe' });
      const asked = JSON.parse(readFileSync(join(dir, 'asked.json'), 'utf8')), have = readdirSync(out);
      expect(asked.map((a: string[]) => a[0])).toEqual(['overpass-api.de', 'overpass-api.de']);
      expect(asked[0][1].match(/out count;/g)).toHaveLength(3);
      expect(asked[1][1]).toBe(greenQuery([52.36, 16.84, 52.47, 17]));
      expect(have).toEqual(expect.arrayContaining(['rynek.bin', 'kamienice.bin', 'lanes.bin', 's-index.json', `s-streets-${X}-${Z}.bin`, `s-book-${X}-${Z}.json`, `s-trees-${X}-${Z}.bin`]));
      expect(have).not.toContain('s-trees-1-1.bin');
      expect(readFileSync(join(out, 'rynek.bin')).equals(readFileSync('public/poznan/rynek.bin'))).toBe(true);
      expect(['rynek.bin', 'kamienice.bin', 'trams.bin'].some(f => generated(f))).toBe(false);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
