import { describe, expect, it } from 'vitest';
import { regionFor } from '../src/shared/region';
import { buildHouses, readHouses } from '../src/worker/buildings';
import { box as bounds, type Raw } from '../src/worker/facts';
import { Ground, HOUSE, Mask, ROAD, Surf } from '../src/worker/geom';
import { axes, ORNATE, stuccoOf } from '../src/worker/stucco';

const SIZE = 400;
const CITIES: [string, number, number, string][] = [['Berlin', 52.52, 13.4, 'de'], ['Warsaw', 52.23, 21.01, 'pl'], ['Amsterdam', 52.37, 4.9, 'nl'], ['Paris', 48.86, 2.34, 'fr'], ['San Francisco', 37.77, -122.42, 'us'], ['New York', 40.73, -73.99, 'us'], ['Tokyo', 35.68, 139.7, 'jp']];
/** Four rows of town houses, wall to wall, with streets of 14 m between them. */
function town(year = 0) {
  const raw: Raw[] = [];
  for (let row = 0; row < 4; row++) for (let i = 0; i < 18; i++) {
    const x = 30 + i * 18, z = 40 + row * 28, r = [x, z, x + 18, z, x + 18, z + 14, x, z + 14];
    raw.push({ rings: [r], ...bounds(r), lo: 0, hi: 15 + (i % 4), floors: 0, given: '', hidden: false, use: i % 3 ? 'flats' : '', mat: '', shape: '', tile: '', faith: '', year } as Raw);
  }
  return raw;
}
function build(lat: number, lon: number, cc: string, near = true, year = 0) {
  const region = regionFor(lat, lon, cc), houses = readHouses(town(year), SIZE, region, 7, () => false, near), mask = new Mask(SIZE), wall = new Surf(true), roof = new Surf(), bits: number[] = [];
  for (let z = 1; z < SIZE; z += 2) for (let x = 1; x < SIZE; x += 2) mask.disc(x, z, 1.6, ROAD);
  for (const h of houses) mask.fill(h.rings, HOUSE);
  buildHouses(houses, new Ground(1, SIZE, new Float32Array(4)), mask, wall, roof, region, near, () => false, bits);
  return { houses, wall: wall.mesh()!, roof: roof.mesh()!, bits, tris: (wall.idx.n + roof.idx.n) / 3 };
}
const print = (b: ReturnType<typeof build>) => {
  let h = 0x811c9dc5;
  const add = (a: ArrayBufferView) => { for (const v of new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) h = Math.imul(h ^ v, 0x01000193) >>> 0; };
  for (const m of [b.wall, b.roof]) for (const a of [m.pos, m.nor, m.uv, m.col, m.info, m.idx]) if (a) add(a);
  add(new Float64Array(b.bits));
  return h;
};

describe('the dress of the tenements', () => {
  it('leaves every other city as it was, byte for byte', () => {
    // Taken from the commit before the first tenement was dressed.
    const before = { 'Berlin': 3752367966, 'Warsaw': 3936223204, 'Amsterdam': 250285492, 'Paris': 931559800, 'San Francisco': 453817648, 'New York': 1858141564, 'Tokyo': 470637597 };
    expect(Object.fromEntries(CITIES.map(([name, lat, lon, cc]) => [name, print(build(lat, lon, cc))]))).toEqual(before);
    for (const [, lat, lon, cc] of CITIES) expect(regionFor(lat, lon, cc).stucco).toBeUndefined();
  });
  it('dresses the street sides in Poznań and nothing far away', () => {
    const near = build(52.4075, 16.93, 'pl'), far = build(52.4075, 16.93, 'pl', false);
    expect(near.houses.filter(h => h.ornate).length).toBeGreaterThan(near.houses.length * 0.5);
    expect(far.bits.length).toBe(0);
    for (const h of near.houses) if (h.ornate) expect(h.ornate).toBeGreaterThanOrEqual(ORNATE);
  });
  it('goes by the year where the city knows it', () => {
    expect(build(52.4075, 16.93, 'pl', true, 1965).houses.some(h => h.ornate)).toBe(false);
    for (const seed of [0.1, 0.4, 0.8]) {
      expect(stuccoOf(1960, true, false, false, 15, seed, 1)).toBeUndefined();
      expect(stuccoOf(1930, true, false, true, 15, seed, 0.1)).toBe(ORNATE + 2 / 16);
      expect(stuccoOf(1900, true, false, false, 15, seed, 0.1)).toBeGreaterThanOrEqual(ORNATE);
      expect(stuccoOf(0, true, false, false, 29, seed, 1)).toBeUndefined();
    }
  });
  it('stays close to the wall, but for bays, balconies and corner towers above the ground floor', () => {
    const { houses, wall, roof } = build(52.4075, 16.93, 'pl');
    let far = 0;
    for (const m of [wall, roof]) for (let i = 0; i < m.pos.length; i += 3) {
      const [x, y, z] = m.pos.subarray(i, i + 3);
      let d = Infinity, ornate = false;
      for (const h of houses) { const r = h.rings[0], e = Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[5])); if (e < d) { d = e; ornate = !!h.ornate; } }
      if (!ornate) continue;
      far = Math.max(far, d);
      if (y < 2.2) expect(d).toBeLessThan(0.36);
    }
    expect(far).toBeLessThan(1.35);
  });
  it('keeps bays and balconies on different columns', () => {
    for (let n = 1; n < 14; n++) for (let s = 0.01; s < 1; s += 0.037) {
      const { oriels, rails } = axes(n, -1, s, 1, 1);
      for (const c of [...oriels, ...rails]) expect(c >= 0 && c < n && Number.isInteger(c)).toBe(true);
      expect(oriels.some(c => rails.includes(c))).toBe(false);
    }
  });
});
