import * as THREE from 'three';
import { contact, type Probe } from '../shared/cars';
import { clamp, hash, type Origin, toLocal } from '../shared/geo';
import type { World } from '../world';
import { Coaches, POZNAN } from './coach';
import type { Other } from './flow';
import { beams, bridge } from './lamps';
import { type Eye, Many } from './many';
import { dye, join, rod } from './models';
import type { Props } from './props';
import { turnTo, yawTo } from './streets';
import { Wires } from './wires';

// The trams of Poznań. They keep to the real track, wherever it runs: in the street, on its own bed or over a bridge. tools/poznan/trams.mjs makes the list
// of lines from OpenStreetMap. The rails themselves are drawn with the streets, from the map; here are the vehicles, the wires and the masts.

export const poznan = (o: { lat: number; lon: number }) => o.lat > 52.29 && o.lat < 52.51 && o.lon > 16.73 && o.lon < 17.08;

export interface File { tracks: number[][]; lines: { id: string; to: string; on: number[]; stops: number[] }[] }
/** A piece of track that lines share. y: its height every STEP metres, once the streets there have loaded. */
export interface Track { x: number[]; z: number[]; s: number[]; len: number; y: Float32Array | null }
const STEP = 4;
/** A place on a track: which piece of its line, and how far along that piece itself. */
export class Route {
  readonly from: number[] = []; readonly len: number; stops: number[] = [];
  constructor(readonly id: string, readonly to: string, readonly pieces: { t: Track; dir: number }[]) { let s = 0; for (const p of pieces) { this.from.push(s); s += p.t.len; } this.len = s; }
  piece(s: number) { let a = 0, b = this.from.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.from[m] <= s) a = m; else b = m - 1; } return a; }
  /** Beyond both ends it goes straight on. */
  at(s: number, out: number[] = []): number[] {
    const i = this.piece(s), { t, dir } = this.pieces[i], u = dir > 0 ? s - this.from[i] : this.from[i] + t.len - s;
    let a = 1, b = t.s.length - 1; while (a < b) { const m = (a + b) >> 1; if (t.s[m] < u) a = m + 1; else b = m; }
    const k = (u - t.s[a - 1]) / (t.s[a] - t.s[a - 1] || 1); out[0] = t.x[a - 1] + (t.x[a] - t.x[a - 1]) * k; out[2] = t.z[a - 1] + (t.z[a] - t.z[a - 1]) * k;
    if (t.y) { const n = t.y.length - 1, v = clamp((u / t.len) * n, 0, n), j = Math.min(n - 1, Math.floor(v)); out[1] = t.y[j] + (t.y[j + 1] - t.y[j]) * (v - j); } else out[1] = NaN;
    return out;
  }
  /** How far along the line comes closest to a point. */
  near(x: number, z: number): [number, number] {
    let best = Infinity, on = 0;
    this.pieces.forEach(({ t, dir }, n) => { for (let i = 1; i < t.x.length; i++) {
      const dx = t.x[i] - t.x[i - 1], dz = t.z[i] - t.z[i - 1], l = dx * dx + dz * dz || 1, k = clamp(((x - t.x[i - 1]) * dx + (z - t.z[i - 1]) * dz) / l, 0, 1), d = Math.hypot(t.x[i - 1] + dx * k - x, t.z[i - 1] + dz * k - z);
      if (d < best) { best = d; const u = t.s[i - 1] + Math.sqrt(l) * k; on = this.from[n] + (dir > 0 ? u : t.len - u); }
    } });
    return [on, best];
  }
}
export function decode(f: File, local: (lat: number, lon: number) => [number, number]): { tracks: Track[]; routes: Route[] } {
  const tracks = f.tracks.map((p): Track => { const x: number[] = [], z: number[] = [], s: number[] = []; for (let i = 0; i < p.length; i += 2) { const [a, b] = local(p[i + 1], p[i]), n = x.length; s.push(n ? s[n - 1] + Math.hypot(a - x[n - 1], b - z[n - 1]) : 0); x.push(a); z.push(b); } return { x, z, s, len: s[s.length - 1], y: null }; });
  const routes = f.lines.map((l) => { const r = new Route(l.id, l.to, l.on.map((i) => ({ t: tracks[Math.abs(i) - 1], dir: Math.sign(i) }))); for (let i = 0; i < l.stops.length; i += 2) { const [s, d] = r.near(...local(l.stops[i + 1], l.stops[i])); if (d < 25) r.stops.push(s); } r.stops.sort((a, b) => a - b); return r; });
  return { tracks, routes };
}

/** One tram. s: how far its leading axle has come. parts: x, z, yaw and half the length of each section. */
interface Tram { r: Route; s: number; v: number; model: number; colour: THREE.Color; row: number; seed: number; near: boolean; next: number; rest: number; stuck: number; rolled: number; brake: number; y: number; light: number; parts: number[] }
/** SEEN: they are only drawn this near. APART: from one tram of a line to the next, some eight minutes. */
const SEEN = 600, APART = 2400, CRUISE = 5.5, FAST = 12.5, NOSE = 2.5, WIDE = 2.4, WIRE = 5.55, HUNG = 280, PACE = 34;
const GREENS = [0x46b838, 0x177a3b], A: number[] = [], B: number[] = [];

export class PoznanTrams {
  readonly group = new THREE.Group(); /** The sections close by, for the cars in the street. */ readonly bodies: Other[] = []; /** The cars, for the trams. */ cars: (fn: (x: number, z: number, y: number, yaw: number, half: number, v: number) => void) => void = () => {};
  tracks: Track[] = []; trams: Tram[] = []; private coaches: Coaches | null = null; private wires = new Wires(1500, true); private masts: Many;
  private gone = false; private wait = 0; private tick = 0; private key = ''; private hung = ''; private jobs: { t: Track; dir: number; first: boolean }[] = []; private work: { y: Float32Array; i: number } | null = null; private hint = NaN; private fresh = false; private spots = new WeakMap<Track, { y: Float32Array | null; at: number[][] }>();
  constructor(private world: World, private props: Props, private eye: Eye, file?: File) {
    const iron = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.3 });
    // The slim masts of the city are painted a dark blue-green.
    this.masts = new Many(join([dye(rod(0.12, 0.085, 7.6, 0, 0, 0, 9), 0x1f4a48), dye(rod(0.19, 0.16, 0.4, 0, 0, 0, 9), 0x1b3f3e), dye(rod(0.1, 0.1, 0.05, 0, 6.2, 0, 9), 0x66706f)]), iron, 170, true);
    this.group.add(this.wires.mesh, this.masts.mesh); this.wires.done(); this.masts.done();
    if (file) this.start(file);
    else void fetch(import.meta.env.BASE_URL + 'poznan/trams.json').then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<File>; }).then((f) => { if (!this.gone) this.start(f); }).catch((e) => console.info('No trams today:', e instanceof Error ? e.message : e));
  }
  private start(f: File) {
    const { tracks, routes } = decode(f, (lat, lon) => toLocal(this.world.origin as Origin, lat, lon));
    this.tracks = tracks; let slot = 0;
    routes.forEach((r, row) => { const n = Math.max(1, Math.round(r.len / APART)); for (let i = 0; i < n; i++) {
      const seed = hash(slot++, 7), model = seed < 0.5 ? 0 : 1; this.trams.push({ r, s: ((i + hash(row, 3)) / n) * r.len, v: CRUISE, model, colour: new THREE.Color(GREENS[model]), row, seed, near: false, next: -1, rest: 0, stuck: 0, rolled: 0, brake: 0, y: 0, light: 0, parts: [] });
    } });
    // "#" sets the number apart: it stands in the disc on the roof.
    this.coaches = new Coaches(Object.values(POZNAN), routes.map((r) => `#${r.id}|${r.to}`), this.eye); this.group.add(this.coaches.group);
  }
  /** Heights are found one after the other along each line, so that a track stays on the bridge that it has come up to. */
  private survey(x: number, z: number) {
    const key = `${this.world.version}:${Math.round(x / 120)},${Math.round(z / 120)}`; if (key === this.key || this.jobs.length) return; this.key = key; this.fresh = true;
    const seen = new Set<Track>(), lines = new Set(this.trams.map((t) => t.r));
    for (const r of lines) { let on = false; for (const { t, dir } of r.pieces) { if (!close(t, x, z, SEEN + 80)) { on = false; continue; } if (seen.has(t)) { on = false; continue; } seen.add(t); this.jobs.push({ t, dir, first: !on }); on = true; } }
  }
  private measure(most: number) {
    const { world } = this;
    while (this.jobs.length && most > 0) {
      const { t, dir, first } = this.jobs[0], n = Math.max(1, Math.ceil(t.len / STEP)), w = (this.work ??= { y: new Float32Array(n + 1), i: 0 }); if (!w.i && first) this.hint = this.before(t, dir);
      for (; w.i <= n && most > 0; w.i++, most--) {
        const k = dir > 0 ? w.i : n - w.i, u = (k / n) * t.len; let a = 1; while (a < t.s.length - 1 && t.s[a] < u) a++;
        const f = (u - t.s[a - 1]) / (t.s[a] - t.s[a - 1] || 1), x = t.x[a - 1] + (t.x[a] - t.x[a - 1]) * f, z = t.z[a - 1] + (t.z[a] - t.z[a - 1]) * f;
        if (!world.tile(x, z)) { w.y[k] = NaN; this.hint = NaN; continue; }
        w.y[k] = this.hint = world.floor(x, z, (Number.isNaN(this.hint) ? world.land(x, z) : this.hint) + 1.8).y;
      }
      if (w.i > n) { // Kerbs and crossings must not shake a tram: take the middle of three, then a mean.
        const m = w.y.map((v, i, l) => (i && i < n ? Math.max(Math.min(l[i - 1], v), Math.min(Math.max(l[i - 1], v), l[i + 1])) : v)); t.y = m.map((v, i, l) => (i && i < n ? (l[i - 1] + 2 * v + l[i + 1]) / 4 : v)); this.work = null; this.jobs.shift();
      }
    }
  }
  /** The height at which a line arrives from a track that another one has measured already. */
  private before(t: Track, dir: number) {
    const e = dir > 0 ? 0 : t.x.length - 1;
    for (const o of this.tracks) if (o !== t && o.y) for (const k of [0, o.x.length - 1]) if (Math.abs(o.x[k] - t.x[e]) + Math.abs(o.z[k] - t.z[e]) < 0.5) return o.y[k ? o.y.length - 1 : 0];
    return NaN;
  }
  /** The wires over the tracks around the rider, and the masts beside them. */
  private hang(x: number, z: number) {
    const key = `${this.key}|${Math.round(x / 60)},${Math.round(z / 60)}`; if (key === this.hung) return; this.hung = key;
    this.wires.n = this.masts.n = 0; const piece = new Float32Array(7), wire = (a: number[], b: number[], kind: number) => { piece.set(a); piece.set(b, 3); piece[6] = kind; this.wires.add(piece, 0); };
    const near = this.tracks.filter((t) => t.y && close(t, x, z, HUNG)), done = new Set<Track>(), feet: number[] = [];
    for (const { r } of this.trams) for (const { t, dir } of r.pieces) if (!done.has(t) && near.includes(t)) {
      done.add(t); const one = new Route('', '', [{ t, dir }]), n = Math.max(1, Math.round(t.len / 17)); let last: number[] | null = null;
      for (let i = 0; i <= n; i++) { const q = one.at((t.len * i) / n); q[1] += WIRE; const ok = !Number.isNaN(q[1]) && Math.hypot(q[0] - x, q[2] - z) < HUNG; if (ok && last) wire(last, q, 2); last = ok ? q : null; }
      for (const [a, y, b, yaw, X, Y, Z] of this.sites(t, one)) {
        if (Math.hypot(X - x, Z - z) > HUNG || this.masts.full || feet.some((v, i) => !(i % 2) && Math.hypot(v - a, feet[i + 1] - b) < 18)) continue;
        feet.push(a, b); this.masts.add(a, y - 0.05, b, yaw); wire([a, y + 6.25, b], [X, Y + WIRE + 0.35, Z], 4); wire([X, Y + WIRE + 0.35, Z], [X, Y + WIRE, Z], 4);
      }
    }
    this.wires.done(); this.masts.done();
  }
  /** Where masts can stand along a track: on the right, where nobody drives. Looked up once for each state of the map. */
  private sites(t: Track, one: Route) {
    const have = this.spots.get(t); if (have?.y === t.y) return have!.at;
    const at: number[][] = [], near = this.tracks.filter((o) => o.x.some((v, i) => Math.abs(v - t.x[0]) < t.len + 60 && Math.abs(o.z[i] - t.z[0]) < t.len + 60));
    for (let s = Math.min(6, t.len / 2); s < t.len; s += PACE) {
      const q = one.at(s), p = one.at(Math.min(t.len, s + 1)), g = one.at(Math.max(0, s - 1)), l = Math.hypot(p[0] - g[0], p[2] - g[2]) || 1, dx = (p[0] - g[0]) / l, dz = (p[2] - g[2]) / l; if (Number.isNaN(q[1])) continue;
      for (const off of [2.4, 3.2, 4.2, 5.4, 6.8, 8.4]) { const a = q[0] - dz * off, b = q[2] + dx * off; if (this.free(a, b, q[1], near)) { at.push([a, this.world.floor(a, b, q[1] + 0.8).y, b, yawTo(dx, dz), ...q]); break; } }
    }
    this.spots.set(t, { y: t.y, at }); return at;
  }
  private free(x: number, z: number, y: number, near: Track[]) {
    const { world } = this, on = world.surface(x, z); if (on === 'road' || on === 'setts' || on === 'deck' || world.wet(x, z) || Math.abs(world.floor(x, z, y + 0.8).y - y) > 0.8 || world.push({ x, z }, 0.35, 0, -Infinity, true)) return false;
    for (const t of near) for (let i = 1; i < t.x.length; i++) { const dx = t.x[i] - t.x[i - 1], dz = t.z[i] - t.z[i - 1], k = clamp(((x - t.x[i - 1]) * dx + (z - t.z[i - 1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(t.x[i - 1] + dx * k - x, t.z[i - 1] + dz * k - z) < 1.75) return false; }
    return true;
  }
  update(dt: number, me: { x: number; y: number; z: number; v: number }) {
    const { coaches } = this; if (!coaches) return;
    this.tick++; if ((this.wait -= dt) <= 0) { this.wait = 0.5; this.survey(me.x, me.z); if (!this.jobs.length) { if (this.fresh) { this.fresh = false; this.hung = ''; } this.hang(me.x, me.z); } }
    this.measure(260);
    const cars: number[] = []; this.cars((x, z, y, yaw, half, v) => cars.push(x, z, y, yaw, half, v));
    for (const t of this.trams) {
      if (t.near) this.drive(t, dt, me, cars); else t.s += CRUISE * dt;
      const long = sizes[t.model].long; if (t.s > t.r.len - 1) { t.s = long; t.near = false; t.rest = 0; }
      t.r.at(t.s, A); const away = Math.hypot(A[0] - me.x, A[2] - me.z), was = t.near;
      t.near = away < (was ? SEEN + 40 : SEEN) && !Number.isNaN(A[1]) && !Number.isNaN(t.r.at(t.s - long, B)[1]);
      if (!t.near) { t.parts.length = 0; continue; }
      t.y = A[1]; if (!this.lay(t)) { t.near = false; t.parts.length = 0; continue; }
      // It joins only where no other stands on the same track, and out of nowhere only far away.
      if (!was) { if (this.trams.some((o) => o !== t && o.near && o.parts.length && Math.abs(o.y - t.y) < 3 && meets(o.parts, t.parts))) { t.near = false; t.parts.length = 0; continue; } t.v = CRUISE; t.next = t.r.stops.findIndex((s) => s > t.s + 12); if (t.next < 0) t.next = t.r.stops.length; }
    }
    this.show();
  }
  /** Where each section stands. Not while the ground under one of them is still unknown. */
  private lay(t: Tram) {
    t.parts.length = 0; let ok = true;
    for (const m of sizes[t.model].sections) { t.r.at(t.s - m.from, A); t.r.at(t.s - m.to, B); const dx = A[0] - B[0], dz = A[2] - B[2], l = Math.hypot(dx, dz) || 1, mid = (m.ends[0] + m.ends[1]) / 2; t.parts.push(A[0] - (dx / l) * mid, A[2] - (dz / l) * mid, yawTo(dx, dz), (m.ends[1] - m.ends[0]) / 2); ok &&= !Number.isNaN(A[1] + B[1]); }
    return ok;
  }
  private drive(t: Tram, dt: number, me: { x: number; y: number; z: number; v: number }, cars: number[]) {
    const { r } = t, p = t.parts, look = Math.min(60, 14 + t.v * 4), dx = Math.sin(p[2]), dz = -Math.cos(p[2]); let gap = 200, lead = 0;
    // What lies on the track ahead. Only the path counts: on the next track one can pass.
    const path: number[] = []; for (let d = NOSE; d <= look + 3; d += 3) { r.at(t.s + d, A); path.push(A[0], A[2]); }
    const ahead = (x: number, z: number, y: number, yaw: number, half: number, side: number, v: number) => {
      if (Math.abs(y - t.y) > 3 || Math.abs(x - p[0]) > look + 25 || Math.abs(z - p[1]) > look + 25) return; const fx = Math.sin(yaw), fz = -Math.cos(yaw);
      for (let i = 0; i < path.length; i += 2) { const a = path[i] - x, b = path[i + 1] - z; if (Math.abs(a * fx + b * fz) < half + 1.2 && Math.abs(b * fx - a * fz) < side) { const g = Math.max(0.01, (i / 2) * 3 - 1.5); if (g < gap) { gap = g; lead = v; } return; } }
    };
    for (const o of this.trams) if (o !== t && o.near) for (let i = 0; i < o.parts.length; i += 4) ahead(o.parts[i], o.parts[i + 1], o.y, o.parts[i + 2], o.parts[i + 3], WIDE / 2 + 0.75, o.v * Math.max(0, Math.cos(o.parts[i + 2] - p[2])));
    if (t.stuck < 12) for (let i = 0; i < cars.length; i += 6) if (Math.cos(cars[i + 3] - p[2]) > -0.7) ahead(cars[i], cars[i + 1], cars[i + 2], cars[i + 3], cars[i + 4], 2.05, cars[i + 5] * Math.max(0, Math.cos(cars[i + 3] - p[2])));
    ahead(me.x, me.z, me.y, p[2], 1, WIDE / 2 + 0.5, 0);
    if (this.tick % 4 === Math.floor(t.seed * 4)) { t.light = 0; this.props.signalsNear(p[0], p[1], 60, (x, z, yaw, back) => { const a = (x - p[0]) * dx + (z - p[1]) * dz, stop = a - back - 0.6 - p[3]; if (Math.cos(yaw - p[2]) < -0.8 && Math.abs((x - p[0]) * dz - (z - p[1]) * dx) < 11 && stop > -2 && stop < (t.light || 45) && !this.props.go(p[2]) && (stop > (t.v * t.v) / 3 || t.v < 1)) t.light = Math.max(0.05, stop); }); }
    if (t.light) { if (t.light < gap) { gap = t.light; lead = 0; } t.light = Math.max(0.05, t.light - t.v * dt); }
    // Bends are taken slowly: by how much the track turns over the next metres.
    let want = FAST; for (const d of [0, 10, 22]) { r.at(t.s + d - 4, A); r.at(t.s + d, B); const a = yawTo(B[0] - A[0], B[2] - A[2]); r.at(t.s + d + 5, A); r.at(t.s + d + 9, B); const turn = Math.abs(turnTo(a, yawTo(B[0] - A[0], B[2] - A[2]))), slow = Math.max(4, Math.min(FAST, Math.sqrt(9 / Math.max(0.01, turn)))); want = Math.min(want, Math.sqrt(slow * slow + 1.6 * d)); }
    if (t.rest > 0) { t.rest -= dt; want = 0; }
    else if (t.next < r.stops.length) { const to = Math.min(r.stops[t.next] + 2, r.len - 2) - t.s; if (to < 0.6 && t.v < 1.2) { t.rest = 13 + t.seed * 8; t.next++; } else if (to < -3) t.next++; else want = Math.min(want, Math.max(0.5, Math.sqrt(1.7 * Math.max(0, to - 0.3)))); }
    const need = 2.5 + Math.max(0, t.v * 1.2 + (t.v * (t.v - lead)) / 2.6), a = clamp(want < t.v || !want ? (want - t.v) * 2.5 : 1.1 * (1 - (t.v / Math.max(0.1, want)) ** 4), -1.6, 1.1) - (gap < 190 ? 1.1 * (need / gap) ** 2 : 0), was = t.v;
    t.v = Math.min(Math.max(0, gap - 0.6) / Math.max(dt, 1e-3), Math.max(0, t.v + clamp(a, -5, 1.1) * dt)); if (t.v < 0.08 && a < 0.02) t.v = 0;
    t.stuck = t.v < 0.1 && t.rest <= 0 && !t.light ? t.stuck + dt : 0;
    // Two that wait for each other at a crossing: one goes on elsewhere, unseen.
    if (t.stuck > 30 + t.seed * 20 && Math.hypot(p[0] - this.eye.at.x, p[1] - this.eye.at.z) > 60 && !p.some((_, i) => !(i % 4) && this.eye.in(p[i], t.y + 1.5, p[i + 1], 6))) { t.s = (t.s + 1500) % r.len; t.near = false; t.stuck = 0; t.v = CRUISE; return; }
    // It never runs over the rider, however late they turn in.
    const step = t.v * dt; r.at(t.s + step, A); if (step > 0 && Math.abs(me.y - t.y) < 3) { const e = (me.x - p[0]) * dx + (me.z - p[1]) * dz, b = Math.abs((me.x - p[0]) * dz - (me.z - p[1]) * dx); if (e > 0 && e < p[3] + 1.1 + step && b < WIDE / 2 + 0.45) { t.v = 0; t.brake = 1; return; } }
    t.s += step; t.rolled = (t.rolled + step) % 1e3; t.brake = clamp(t.brake + ((t.v - was) / Math.max(dt, 1e-3) < -0.5 || t.v < 0.1 ? 6 : -5) * dt, 0, 1);
  }
  private show() {
    const c = this.coaches!, { eye } = this; c.begin(); this.bodies.length = 0;
    for (const t of this.trams) if (t.near && t.parts.length) {
      const p = t.parts, { sections } = sizes[t.model];
      for (let i = 0; i < p.length; i += 4) if (Math.hypot(p[i] - eye.at.x, p[i + 1] - eye.at.z) < 330) this.bodies.push({ x: p[i], y: t.y, z: p[i + 1], yaw: p[i + 2], v: t.v, long: p[i + 3] * 2 + 0.5, wide: sections[i / 4].wide });
      if (Math.hypot(p[0] - eye.at.x, p[1] - eye.at.z) < 80 && !(Math.abs(t.y - bridge.y) > 3)) beams.push(p[0], p[1], p[2], 1);
      c.put({ who: t, model: t.model, colour: t.colour, at: (d) => { const q = t.r.at(t.s - d); return [q[0], q[1], q[2]]; }, rolled: t.rolled, brake: t.brake > 0.5, blink: 0, row: t.row });
    }
    c.done();
  }
  /** Keeps the rider and the camera out of them. */
  push(p: Probe, r: number, y: number): number {
    let hit = 0;
    for (const o of this.bodies) { if (Math.abs(o.y - y) > 3.6) continue; const h = contact(p, r, o.x, o.z, o.yaw, o.long / 2, o.wide); if (h) { p.x += h.x * h.depth; p.z += h.z * h.depth; hit = Math.max(hit, h.depth); } }
    return hit;
  }
  close() { this.gone = true; this.group.removeFromParent(); this.wires.close(); this.coaches?.close(); this.masts.mesh.geometry.dispose(); (this.masts.mesh.material as THREE.Material).dispose(); this.masts.mesh.dispose(); }
}
const sizes = Object.values(POZNAN).map((sections) => { const z = sections[sections.length - 1]; return { sections, long: z.from + z.ends[1] }; });
const close = (t: Track, x: number, z: number, r: number) => { for (let i = 1; i < t.x.length; i++) { const dx = t.x[i] - t.x[i - 1], dz = t.z[i] - t.z[i - 1], k = clamp(((x - t.x[i - 1]) * dx + (z - t.z[i - 1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(t.x[i - 1] + dx * k - x, t.z[i - 1] + dz * k - z) < r) return true; } return false; };
/** Whether two trams would overlap, with a little room to spare. */
const meets = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i += 4) for (let j = 0; j < b.length; j += 4) { const x = a[i] - b[j], z = a[i + 1] - b[j + 1]; if (Math.hypot(x, z) > a[i + 3] + b[j + 3] + 4) continue; const fx = Math.sin(b[j + 2]), fz = -Math.cos(b[j + 2]); if (Math.abs(z * fx - x * fz) < WIDE + 0.2 || Math.abs(Math.sin(a[i + 2] - b[j + 2])) > 0.4) return true; } return false; };
