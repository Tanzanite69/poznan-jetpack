import { expect, it, vi } from 'vitest';
import { decode, type File, poznan, PoznanTrams } from '../src/scene/poznan-trams';
// @ts-ignore: a plain script
import { build, chain, doubt, long, patience, regular, simplify, target } from '../tools/poznan/trams.mjs';

// A made-up town: x and z in steps of about 7 and 11 metres.
const at = (x: number, z: number): [number, number] => [+(16.9 + x / 1e4).toFixed(6), +(52.4 + z / 1e4).toFixed(6)];
const way = (l: [number, number][], role = '') => ({ type: 'way', role, geometry: l.map(([x, z]) => { const [lon, lat] = at(x, z); return { lon, lat }; }) });
const stop = (ref: number, x: number, z: number) => { const [lon, lat] = at(x, z); return { type: 'node', role: 'stop', ref, lon, lat }; };
const tags = (ref: string, to: string, more = {}) => ({ type: 'route', route: 'tram', ref, name: `Tram ${ref}: Pętla → ${to}`, network: 'ZTM Poznań', operator: 'MPK Poznań', ...more });

it('puts the ways of a route in one row, turned and in order, and goes round a loop only as far as needed', () => {
  const p = (l: [number, number][]) => l.map(([x, z]) => at(x, z));
  const run = chain([p([[10, 0], [0, 0]]), p([[20, 5], [10, 0]]), p([[40, 5], [30, 5]]), p([[30, 5], [20, 5]])]);
  expect(run.flat()).toEqual(p([[0, 0], [10, 0], [10, 0], [20, 5], [20, 5], [30, 5], [30, 5], [40, 5]]));
  // In at the left of the square, out at its far corner.
  const loop = chain([p([[-20, 0], [0, 0]]), p([[10, 10], [0, 10], [0, 0], [10, 0], [10, 10]]), p([[10, 10], [30, 10]])]);
  expect(loop[1]).toEqual(p([[0, 0], [10, 0], [10, 10]]));
  // Across a gap only the longer part stays.
  expect(chain([p([[0, 0], [10, 0]]), p([[50, 0], [90, 0]])]).flat()).toEqual(p([[50, 0], [90, 0]]));
});

it('takes day lines only', () => {
  expect(regular(tags('16', 'Franowo'))).toBe(true);
  for (const t of [tags('201', 'Franowo'), tags('0', 'Muzeum'), tags('5', 'Zajezdnia Franowo'), tags('5', 'x', { name: 'Night Tram 5' }), tags('5', 'x', { network: 'ZTM Warszawa', operator: 'Tramwaje Warszawskie' })]) expect(regular(t)).toBe(false);
  expect(target(tags('3', 'Błażeja'))).toBe('Błażeja');
});

it('writes each shared track once, drops platforms, and turns a route by its stops', () => {
  const trunk: [number, number][] = [[0, 0], [150, 0.01], [300, 0]], answer = { osm3s: { timestamp_osm_base: '2026-01-01' }, elements: [
    { type: 'relation', tags: tags('1', 'A'), members: [stop(1, 20, 0), stop(2, 290, 0), way(trunk), way([[20, 1], [24, 1]], 'platform')] },
    { type: 'relation', tags: tags('2', 'B'), members: [stop(2, 290, 0), stop(1, 20, 0), way(trunk)] },
    { type: 'relation', tags: tags('2', 'B'), members: [way([[0, 0], [250, 0]])] },
    { type: 'relation', tags: tags('201', 'C'), members: [way(trunk)] }] };
  const { file } = build(answer);
  expect(file.tracks).toHaveLength(1); expect(file.tracks[0]).toHaveLength(4);
  expect(file.lines.map((l: { id: string; to: string; on: number[] }) => [l.id, l.to, l.on])).toEqual([['1', 'A', [1]], ['2', 'B', [-1]]]);
  expect(doubt(file)).toMatch(/only 2 lines/);
  expect(long(simplify([at(0, 0), at(5, 3), at(10, 0)], 0.25))).toBeCloseTo(long([at(0, 0), at(5, 3), at(10, 0)]), 6);
});

it('is patient with the map server, and gives up in the end', () => {
  expect([patience(0, null), patience(1, null), patience(2, null)]).toEqual([30, 90, -1]);
  expect([patience(0, '120'), patience(0, '5'), patience(0, '3600')]).toEqual([120, 30, -1]);
});

const flat = (l: number[][]) => l.flatMap(([x, z]) => [x, z]);
const FILE: File = { tracks: [flat([[0, 0], [0, -300]]), flat([[300, -300], [0, -300]])], lines: [{ id: '1', to: 'A', on: [1, -2], stops: [0, -200] }] };
/** On a plain where degrees are metres. */
function ride() {
  const g = new Proxy({}, { get: () => () => {}, set: () => true }); vi.stubGlobal('document', { createElement: () => ({ getContext: () => g }) });
  const world = { origin: {}, version: 1, tile: () => ({}), land: () => 0, floor: (_: number, z: number) => ({ y: z < -100 ? 6 : 0 }), surface: () => 'walk', wet: () => false, push: () => 0 };
  const eye = { at: { x: 0, z: 0 }, in: () => true }, t = new PoznanTrams(world as never, { signalsNear() {}, go: () => true } as never, eye as never);
  const { tracks, routes } = decode(FILE, (lat, lon) => [lon, lat]); t.tracks = tracks; Object.assign(t, { coaches: { begin() {}, put() {}, done() {}, close() {} } });
  const make = (s: number) => ({ r: routes[0], s, v: 5, model: 0, colour: {}, row: 0, seed: 0.5, near: false, next: -1, rest: 0, stuck: 0, rolled: 0, brake: 0, y: 0, light: 0, parts: [] });
  t.trams = [make(60)] as never; return { t, make, r: routes[0] };
}

it('follows the track round the corner, over the bridge, and waits at the stop', () => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline'))); vi.spyOn(console, 'info').mockImplementation(() => {});
  const { t, r } = ride(), [tram] = t.trams, me = { x: 40, y: 0, z: 0, v: 0 }; let waited = 0;
  expect(r.len).toBe(600); expect(r.stops).toEqual([200]); expect(r.at(450)[0]).toBeCloseTo(150);
  for (let i = 0; i < 90 * 30 && tram.s < 420; i++) { t.update(1 / 30, me); if (tram.v < 0.01 && Math.abs(tram.s - 202) < 2) waited += 1 / 30; }
  expect(waited).toBeGreaterThan(12); expect(tram.s).toBeGreaterThan(400); expect(tram.y).toBeCloseTo(6);
  expect(tram.parts[0]).toBeGreaterThan(80); expect(tram.parts[1]).toBeCloseTo(-300);
});

it('stops for the rider and behind another tram', () => {
  const { t, make } = ride(), me = { x: 0, y: 0, z: -90, v: 0 }; t.trams.push(make(20) as never);
  for (let i = 0; i < 40 * 30; i++) t.update(1 / 30, me);
  const [a, b] = t.trams; expect(a.s + 2.5).toBeLessThan(90); expect(a.v).toBe(0); expect(b.v).toBe(0); expect(b.s + 2.5).toBeLessThan(a.s - 29.4);
  const p = { x: 0.5, z: a.parts[1] }; expect(t.push(p, 0.4, 0)).toBeGreaterThan(0); expect(Math.abs(p.x)).toBeGreaterThan(1.5);
});

it('runs only in Poznań', () => { expect(poznan({ lat: 52.408, lon: 16.934 })).toBe(true); expect(poznan({ lat: 47.61, lon: -122.33 })).toBe(false); expect(poznan({} as never)).toBe(false); });
