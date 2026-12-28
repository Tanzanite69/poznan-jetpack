import earcut from 'earcut';
import type { Form } from './facts';
import { GRAVEL, SHINGLE, type Surf } from './geom';

// The real roof of a house, where the city has published one (see tools/poznan/geopoz-pack.mjs). It comes as faces over the same plan as the walls.
// Each wall of the house ends where the roof above it begins, and what is left between the two, such as a gable, is closed here.

type Tri = [number, number, number];
interface Edge { ax: number; az: number; bx: number; bz: number; nx: number; nz: number; len: number; top?: number; level?: boolean }
/** Slopes gentler than this are covered with felt, steeper ones with tiles. */
const TILED = 0.27;

export class CityRoof {
  private tris: Tri[] = [];
  private faces: { rings: number[][]; tris: Tri[]; n: [number, number, number] }[] = [];
  constructor(private f: Form) {
    for (const rings of f.faces) {
      const all = rings.flat(), holes: number[] = [];
      for (let i = 1, at = rings[0].length; i < rings.length; i++) { holes.push(at); at += rings[i].length; }
      const cut = earcut(all.flatMap(v => [this.x(v), this.z(v)]), holes), tris: Tri[] = [], n: [number, number, number] = [0, 0, 0], r = rings[0];
      // Newell: the mean direction of a face, even if its corners do not lie in one plane.
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length], ax = this.x(a), ay = f.h[a], az = this.z(a), bx = this.x(b), by = f.h[b], bz = this.z(b);
        n[0] += (ay - by) * (az + bz); n[1] += (az - bz) * (ax + bx); n[2] += (ax - bx) * (ay + by);
      }
      const l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1);
      if (!l || !cut.length) continue;
      for (let i = 0; i < 3; i++) n[i] /= l;
      for (let i = 0; i < cut.length; i += 3) {
        const [a, b, c] = [all[cut[i]], all[cut[i + 1]], all[cut[i + 2]]], up = (this.z(b) - this.z(a)) * (this.x(c) - this.x(a)) - (this.x(b) - this.x(a)) * (this.z(c) - this.z(a)) > 0;
        tris.push(up ? [a, b, c] : [a, c, b]);
      }
      this.tris.push(...tris);
      this.faces.push({ rings, tris, n });
    }
  }
  private x(v: number) { return this.f.spots[this.f.at[v] * 2]; }
  private z(v: number) { return this.f.spots[this.f.at[v] * 2 + 1]; }
  /** The roof above a point, in metres above the ground, or NaN beside the house. */
  over(x: number, z: number): number {
    let best = NaN;
    for (const [a, b, c] of this.tris) {
      const ax = this.x(a), az = this.z(a), bx = this.x(b) - ax, bz = this.z(b) - az, cx = this.x(c) - ax, cz = this.z(c) - az, d = bx * cz - cx * bz;
      if (Math.abs(d) < 1e-6) continue;
      const u = ((x - ax) * cz - cx * (z - az)) / d, v = (bx * (z - az) - (x - ax) * bz) / d;
      if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
      const h = this.f.h[a] + (this.f.h[b] - this.f.h[a]) * u + (this.f.h[c] - this.f.h[a]) * v;
      if (!(h <= best)) best = h;
    }
    return best;
  }
  /** Lets each wall end below the roof. ref: the level the heights count from. */
  fit(walls: Edge[], ref: number, eave: number) {
    for (const w of walls) {
      let low = Infinity, high = -Infinity;
      const n = Math.max(2, Math.min(24, Math.ceil(w.len / 0.8)));
      for (let i = 0; i <= n; i++) {
        const t = Math.min(w.len - 0.05, Math.max(0.05, (w.len * i) / n)), h = this.over(w.ax - w.nz * t - w.nx * 0.12, w.az + w.nx * t - w.nz * 0.12);
        if (h < low) low = h;
        if (h > high) high = h;
      }
      if (low === Infinity) low = high = eave;
      w.top = ref + Math.max(1.6, low); w.level = high - low < 0.45;
    }
  }
  /** steep, flat: the colours of tiles and of felt. least: steps lower than this stay open. close: draws a piece of blank wall, from below up, given left to right as seen from outside. */
  draw(walls: Edge[], ref: number, steep: number, flat: number, least: number, roof: Surf, close: (ax: number, az: number, bx: number, bz: number, nx: number, nz: number, lowA: number, lowB: number, highA: number, highB: number) => void) {
    const { h } = this.f, shared = new Set<string>();
    for (const { rings, n, tris } of this.faces) {
      const slope = Math.hypot(n[0], n[2]) / n[1], tiled = slope > TILED, k = Math.hypot(n[0], n[2]) || 1, dx = tiled ? -n[2] / k : 1, dz = tiled ? n[0] / k : 0, first = new Map<number, number>();
      const vert = (v: number) => {
        let i = first.get(v);
        if (i === undefined) { const x = this.x(v), z = this.z(v); first.set(v, (i = roof.vert(x, ref + h[v], z, n[0], n[1], n[2], x * dx + z * dz, tiled ? h[v] / Math.max(0.3, k) : z, tiled ? steep : flat, tiled ? SHINGLE : GRAVEL))); }
        return i;
      };
      for (const [a, b, c] of tris) roof.tri(vert(a), vert(b), vert(c));
      for (const r of rings) for (let i = 0; i < r.length; i++) shared.add(r[i] + '|' + r[(i + 1) % r.length]);
    }
    for (const { rings } of this.faces) for (const r of rings) for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      if (shared.has(b + '|' + a)) continue;
      const ax = this.x(a), az = this.z(a), dx = this.x(b) - ax, dz = this.z(b) - az, l = Math.hypot(dx, dz);
      if (l < 0.05) continue;
      let nx = dz / l, nz = -dx / l;
      const mx = ax + dx / 2, mz = az + dz / 2, mine = (h[a] + h[b]) / 2;
      // Out of this face: where a point just inside does not lie on it, the other side is inside.
      if (Math.abs(this.over(mx - nx * 0.06, mz - nz * 0.06) - mine) > Math.abs(this.over(mx + nx * 0.06, mz + nz * 0.06) - mine) || Number.isNaN(this.over(mx - nx * 0.06, mz - nz * 0.06))) { nx = -nx; nz = -nz; }
      const at = (t: number) => this.over(ax + dx * t + nx * 0.1, az + dz * t + nz * 0.1), m = at(0.5);
      let lowA: number, lowB: number;
      if (Number.isNaN(m)) {
        let near = 0.7, top = -Infinity;
        for (const w of walls) {
          if (Math.abs(w.nx * nx + w.nz * nz) < 0.9) continue;
          const t = (mz - w.az) * w.nx - (mx - w.ax) * w.nz, off = Math.abs((mx - w.ax) * w.nx + (mz - w.az) * w.nz);
          if (t > -0.3 && t < w.len + 0.3 && off < near) { near = off; top = w.top! - ref; }
        }
        // A side that belongs to no wall still has to be closed down to the lowest one.
        lowA = lowB = top > -Infinity ? top : Math.min(...walls.map(w => w.top! - ref));
      } else {
        const p = at(0.04), q = at(0.96);
        lowA = (Number.isNaN(p) ? m : p) - 0.04; lowB = (Number.isNaN(q) ? m : q) - 0.04;
      }
      if (h[a] - lowA < least && h[b] - lowB < least) continue;
      lowA = Math.min(lowA, h[a]); lowB = Math.min(lowB, h[b]);
      close(ax, az, ax + dx, az + dz, nx, nz, ref + lowA, ref + lowB, ref + h[a], ref + h[b]);
    }
  }
  /** The longest side that two high faces share, for the chimneys. */
  ridge(eave: number) {
    const { h } = this.f, high = Math.max(...h), seen = new Set<string>();
    let best: { x: number; z: number; ux: number; uz: number; l: number; h: number } | undefined;
    for (const { rings } of this.faces) for (const r of rings) for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      if (!seen.has(b + '|' + a)) { seen.add(a + '|' + b); continue; }
      const dx = this.x(b) - this.x(a), dz = this.z(b) - this.z(a), l = Math.hypot(dx, dz);
      if (l > 2.5 && Math.abs(h[a] - h[b]) < 0.4 && h[a] > eave + (high - eave) * 0.6 && l > (best?.l ?? 0) * 2) best = { x: this.x(a) + dx / 2, z: this.z(a) + dz / 2, ux: dx / l, uz: dz / l, l: l / 2, h: Math.min(h[a], h[b]) };
    }
    return best;
  }
}
