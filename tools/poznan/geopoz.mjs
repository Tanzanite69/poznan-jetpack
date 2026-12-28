// The official 3D model of the city: every house with its real roof, its storeys and its year, and every tree the city knows.
// "3D MODEL OF THE CITY OF POZNAŃ", Zarząd Geodezji i Katastru Miejskiego GEOPOZ, CC BY 4.0, https://dane.gov.pl/en/dataset/9156
// This file only reads the open 3D tiles of the city's own viewer and boils them down to small records in geopoz/. tools/poznan/geopoz-pack.mjs makes files for the
// game out of them. They are apart because the city is asked once: what is kept stays valid until this file changes.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

export const HOST = 'https://sip.poznan.pl/model3d/dane/', HOUSES = '7e33f7d8-1e49-4e91-84d0-d6be67b3b1de/', TREES = 'f049b31c-41e7-4f82-bc46-4385a480863c/';
/** The inner city: south, west, north, east. */
export const AREA = [52.36, 16.85, 52.45, 17.0], MIDDLE = [52.4083, 16.9342];
const DEG = 180 / Math.PI, text = b => new TextDecoder().decode(b);

/** Latitude and longitude in degrees and the height in metres, from metres around the middle of the earth (WGS 84). */
export function geodetic(x, y, z) {
  const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), e2 = f * (2 - f), p = Math.hypot(x, y), t = Math.atan2(z * a, p * b);
  const lat = Math.atan2(z + ((a * a - b * b) / b) * Math.sin(t) ** 3, p - e2 * a * Math.cos(t) ** 3);
  return [lat * DEG, Math.atan2(y, x) * DEG, p / Math.cos(lat) - a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2)];
}

/** Every file a tileset names that touches the area, those nearest to the middle first, with how far they are in degrees. */
export function contents(tileset, [s, w, n, e], [lat, lon] = [(s + n) / 2, (w + e) / 2]) {
  const out = [], walk = tile => {
    const c = tile.content, uri = c?.uri ?? c?.url, r = (c?.boundingVolume ?? tile.boundingVolume)?.region;
    if (uri && /^[\w/.-]+\.(b3dm|i3dm|cmpt)$/.test(uri) && !uri.includes('..') && r?.length === 6) {
      const [x0, y0, x1, y1] = r.map(v => v * DEG);
      if (y1 > s && y0 < n && x1 > w && x0 < e) out.push({ uri, far: Math.hypot((x0 + x1) / 2 - lon, ((y0 + y1) / 2 - lat) * 1.64) });
    }
    for (const t of tile.children ?? []) walk(t);
  };
  walk(tileset.root);
  return out.sort((a, b) => a.far - b.far);
}

const view = b => new DataView(b.buffer, b.byteOffset, b.byteLength);
/** The tiles inside a composite one, or the tile itself. */
export function tiles(b) {
  const v = view(b), kind = text(b.subarray(0, 4));
  if (kind !== 'cmpt') return [{ kind, b }];
  const out = [];
  for (let i = 0, at = 16; i < v.getUint32(12, true); i++) {
    const n = v.getUint32(at + 8, true);
    if (n < 16 || at + n > b.length) throw Error('A broken composite tile');
    out.push(...tiles(b.subarray(at, at + n)));
    at += n;
  }
  return out;
}
/** Both tables in front of the model. */
function tables(b, head) {
  const v = view(b), n = [12, 16, 20, 24].map(i => v.getUint32(i, true)), json = (at, long) => (long ? JSON.parse(text(b.subarray(at, at + long))) : {});
  return { feature: json(head, n[0]), binary: b.subarray(head + n[0], head + n[0] + n[1]), batch: json(head + n[0] + n[1], n[2]), rest: b.subarray(head + n[0] + n[1] + n[2] + n[3]) };
}

const SIZES = { 5121: [1, 'getUint8'], 5123: [2, 'getUint16'], 5125: [4, 'getUint32'], 5126: [4, 'getFloat32'] };
const times = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i & 3)] * b[(i & ~3) + k], 0));
/** The triangles of each thing in a b3dm, as nine numbers in metres around the middle of the earth, with the attributes of the thing. */
export function solids(b) {
  const { feature, batch, rest } = tables(b, 28), v = view(rest), [cx, cy, cz] = feature.RTC_CENTER ?? [0, 0, 0];
  if (text(rest.subarray(0, 4)) !== 'glTF' || v.getUint32(4, true) !== 2) throw Error('Expected binary glTF 2');
  const n = v.getUint32(12, true), g = JSON.parse(text(rest.subarray(20, 20 + n))), bin = 28 + n;
  const read = i => {
    const a = g.accessors[i], w = g.bufferViews[a.bufferView], [size, get] = SIZES[a.componentType], wide = { SCALAR: 1, VEC3: 3 }[a.type], step = w.byteStride || size * wide, from = bin + (w.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new Float64Array(a.count * wide);
    for (let k = 0; k < a.count; k++) for (let j = 0; j < wide; j++) out[k * wide + j] = v[get](from + k * step + j * size, true);
    return out;
  };
  const out = (batch.attributes ?? []).map((a, i) => ({ a, id: batch.id?.[i], tris: [] }));
  const walk = (i, m) => {
    const node = g.nodes[i], own = node.matrix ? times(m, node.matrix) : m;
    if (node.mesh !== undefined) for (const { attributes: a, indices, mode = 4 } of g.meshes[node.mesh].primitives) {
      if (mode !== 4 || a._BATCHID === undefined) continue;
      const p = read(a.POSITION), id = read(a._BATCHID), ix = indices === undefined ? id.map((_, k) => k) : read(indices);
      for (let k = 0; k + 2 < ix.length; k += 3) {
        const o = out[id[ix[k]]];
        if (!o) continue;
        for (let j = 0; j < 3; j++) {
          const q = ix[k + j] * 3, [x, y, z] = [0, 1, 2].map(r => own[r] * p[q] + own[4 + r] * p[q + 1] + own[8 + r] * p[q + 2] + own[12 + r]);
          // glTF has y up, 3D Tiles have z up.
          o.tris.push(x + cx, cy - z, y + cz);
        }
      }
    }
    for (const c of node.children ?? []) walk(c, own);
  };
  for (const i of g.scenes[g.scene ?? 0].nodes) walk(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  return out;
}

/** Where the things of an i3dm stand, in metres around the middle of the earth, with their attributes. */
export function stands(b) {
  const { feature: f, binary, batch } = tables(b, 32), v = view(binary), c = f.RTC_CENTER ?? [0, 0, 0], out = [];
  for (let i = 0; i < f.INSTANCES_LENGTH; i++) {
    const p = [0, 1, 2].map(k => c[k] + (f.POSITION ? v.getFloat32(f.POSITION.byteOffset + i * 12 + k * 4, true) : f.QUANTIZED_VOLUME_OFFSET[k] + (v.getUint16(f.POSITION_QUANTIZED.byteOffset + i * 6 + k * 2, true) / 65535) * f.QUANTIZED_VOLUME_SCALE[k]));
    const id = f.BATCH_ID ? v[{ UNSIGNED_BYTE: 'getUint8', UNSIGNED_INT: 'getUint32' }[f.BATCH_ID.componentType] ?? 'getUint16'](f.BATCH_ID.byteOffset + i * ({ UNSIGNED_BYTE: 1, UNSIGNED_INT: 4 }[f.BATCH_ID.componentType] ?? 2), true) : i;
    out.push({ p, a: batch.attributes?.[id] ?? {} });
  }
  return out;
}

const number = v => { const n = typeof v === 'string' && !v.trim() ? NaN : Number(v); return Number.isFinite(n) ? n : 0; };
/** The year in the register, or 0. It writes 9999 where nobody knows. */
export function yearOf(v) { const y = +/^(\d{4})-/.exec(v ?? '')?.[1]; return y >= 1200 && y <= new Date().getUTCFullYear() + 1 ? y : 0; }

const area2 = r => r.reduce((s, [x, z], i) => { const [u, w] = r[(i + 1) % r.length]; return s + x * w - u * z; }, 0);
/** Joins triangles that lie in one plane and share a side. Each face is a list of closed rings of points [x, z, h], the outer one first. off, turn: how far
 * a point may lie off that plane, in metres, and the least cosine between two of them. Of small triangles only the distance counts. */
export function faces(tris, off = 0.08, turn = 0.999) {
  const key = p => p.map(v => Math.round(v * 50)).join(), all = [], sides = new Map();
  for (const t of tris) {
    const [a, b, c] = t, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n), k = t.map(key);
    // Slivers would only confuse the planes.
    if (l < 1e-4 || k[0] === k[1] || k[1] === k[2] || k[2] === k[0]) continue;
    const o = { t, k, n: n.map(v => v / l), l, group: -1 };
    all.push(o);
    for (let i = 0; i < 3; i++) sides.set(k[i] + '|' + k[(i + 1) % 3], o);
  }
  const out = [];
  // The largest triangle knows its plane best.
  for (const first of [...all].sort((a, b) => b.l - a.l)) {
    if (first.group >= 0) continue;
    const g = out.length, open = [first], edges = new Map(), d = first.n.reduce((s, v, i) => s + v * first.t[0][i], 0);
    first.group = g;
    while (open.length) {
      const o = open.pop();
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, q = sides.get(o.k[j] + '|' + o.k[i]);
        if (q?.group === g) continue;
        if (q && q.group < 0 && q.n.reduce((s, v, m) => s + v * first.n[m], 0) > (q.l < off * 8 ? 0.7 : turn) && q.t.every(p => Math.abs(p.reduce((s, v, m) => s + v * first.n[m], 0) - d) < off)) { q.group = g; open.push(q); continue; }
        edges.set(o.k[i] + '|' + o.k[j], [o.k[i], o.k[j], o.t[i]]);
      }
    }
    // What has a triangle of this group on the other side after all is no edge.
    for (const [k, [a, b]] of [...edges]) if (edges.has(k) && edges.has(b + '|' + a)) { edges.delete(k); edges.delete(b + '|' + a); }
    const next = new Map(), rings = [];
    for (const [a, b, p] of edges.values()) { if (!next.has(a)) next.set(a, []); next.get(a).push([b, p]); }
    for (;;) {
      const start = [...next.keys()][0];
      if (start === undefined) break;
      const ring = [];
      for (let at = start; ;) {
        const list = next.get(at);
        if (!list) { ring.length = 0; break; }
        const [to, p] = list.pop();
        if (!list.length) next.delete(at);
        ring.push(p);
        if ((at = to) === start) break;
      }
      if (ring.length > 2) rings.push(ring);
    }
    if (rings.length) out.push({ n: first.n, rings: rings.sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a))) });
  }
  return out;
}
/** Leaves out points that lie on a straight line between their neighbours. */
export function straight(ring, by = 0.03) {
  let r = ring;
  for (let i = 0; i < r.length && r.length > 3;) {
    const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], p = r[i], u = b.map((v, k) => v - a[k]), w = p.map((v, k) => v - a[k]), l = Math.hypot(...u), t = l ? u.reduce((s, v, k) => s + v * w[k], 0) / (l * l) : 0;
    if (t >= 0 && t <= 1 && Math.hypot(...w.map((v, k) => v - u[k] * t)) < by) { r = r.filter((_, k) => k !== i); if (i) i--; } else i++;
  }
  return r;
}

/** Metres to the east and south of a corner, near Poznań. Only for shapes the size of a house. */
const flat = ([lat, lon], [la, lo]) => { const k = Math.cos(la / DEG), q = Math.sqrt(1 - 0.00669438 * Math.sin(la / DEG) ** 2), east = (6378137 / q) * k / DEG, south = (6378137 * (1 - 0.00669438) / q ** 3) / DEG; return [(lon - lo) * east, (la - lat) * south]; };
const cm = v => Math.round(v * 100) / 100;
/** One small record for a house, or nothing if it makes no sense. Points are metres to the east and south of `at`, heights metres above `ground`. */
export function house({ a, tris }) {
  if (tris.length < 36) return;
  const geo = [];
  for (let i = 0; i < tris.length; i += 3) geo.push(geodetic(tris[i], tris[i + 1], tris[i + 2]));
  const at = [0, 1].map(k => +(geo.reduce((s, p) => s + p[k], 0) / geo.length).toFixed(7));
  if (!at.every(Number.isFinite)) return;
  const pts = geo.map(p => [...flat(p, at), p[2]]), low = pts.reduce((s, p) => Math.min(s, p[2]), Infinity), ground = low;
  const roof = [], floor = [];
  for (let i = 0; i < pts.length; i += 3) {
    const t = [pts[i], pts[i + 1], pts[i + 2]].map(([x, z, h]) => [x, z, h - ground]), [p, q, r] = t, up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]);
    const slope = Math.abs(up) / (Math.hypot((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), (q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])) || 1);
    // x is east, z south, h up: turn them so that a roof looks up.
    if (slope > 0.08) (up > 0 ? roof : floor).push([p, r, q]);
  }
  const top = faces(roof), all = faces(floor.map(t => t.map(([x, z]) => [x, z, 0]))), most = Math.max(...all.map(f => Math.abs(area2(f.rings[0]))));
  // Ground plans come with splinters along their sides.
  const plan = all.filter(f => Math.abs(area2(f.rings[0])) > Math.max(2, most * 0.01));
  if (!top.length || !plan.length) return;
  const heights = top.flatMap(f => f.rings[0].map(p => p[2])), round = r => straight(r).map(p => p.map(cm));
  return {
    at, ground: cm(ground), high: cm(Math.max(...heights)), low: cm(Math.min(...heights)), floors: Math.round(number(a.E_LKON_N)), year: yearOf(a.E_ROK_BUD), use: String(a.E_RFUN_OZN ?? ''), gone: a.E_STATUS_OP && !/wybudowany|rozbi/.test(a.E_STATUS_OP) ? 1 : undefined,
    plan: plan.map(f => f.rings.map(r => straight(r.map(p => [p[0], p[1], 0])).map(p => p.slice(0, 2).map(cm)))), roof: top.map(f => f.rings.map(round)),
  };
}

/** One small record for a tree: latitude, longitude, height and Latin name. Trees that are gone, or higher than any here, are left out. */
export function tree({ p, a }) {
  const [lat, lon] = geodetic(...p), h = number(String(a.wysokosc ?? '').replace(',', '.'));
  if (!(lat > 52 && lat < 53) || /usuni|wyci|brak|martw/i.test(a.status ?? '') || h > 45 || h < 0) return;
  return [+lat.toFixed(7), +lon.toFixed(7), Math.round(h * 10) / 10, /^[A-Z][a-z]+/.test(a.gatunek_l ?? '') ? a.gatunek_l.trim() : ''];
}

// ---------------------------------------------------------------------------------------------------------------------

const PAUSE = 250, UA = 'open-source-city-game/1.0 (reads open data once for a cached build, one request at a time)';
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
/** One file, asked for politely: two more tries when the server is busy, none when it says no. Null if there is no such file. */
export async function ask(url, { get = fetch, wait = sleep } = {}) {
  for (let turn = 0; ; turn++) {
    let why;
    try {
      const r = await get(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000) });
      if (r.ok) return { body: new Uint8Array(await r.arrayBuffer()), date: r.headers.get('last-modified') };
      await r.body?.cancel?.();
      if (r.status === 404) return null;
      why = Object.assign(Error(`${r.status} for ${url}`), { final: ![429, 500, 502, 503, 504].includes(r.status) });
    } catch (e) { why = e; }
    if (why.final || turn > 1) throw why;
    await wait([5000, 20000][turn]);
  }
}
const slug = uri => uri.replace(/\.\w+$/, '').replace(/[^\w-]/g, '-');
/**
 * Reads what is still missing into a folder: h-*.json.gz for houses, t-*.json.gz for trees, state.json. It stops after `minutes`, or when the server fails five times
 * in a row, and goes on from there the next time. What it has by then is whole and can be used. The middle of the city comes first.
 */
export async function collect(dir, { minutes = 14, area = AREA, ...how } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const file = dir + '/state.json', state = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { got: [] }, got = new Set(state.got), end = Date.now() + minutes * 60000;
  if (state.complete) return state;
  const save = () => fs.writeFileSync(file, JSON.stringify(Object.assign(state, { got: [...got] })));
  save();
  const jobs = [], put = (name, list) => fs.writeFileSync(`${dir}/${name}.json.gz`, gzipSync(JSON.stringify(list), { level: 9 }));
  for (const [kind, base] of [['h', HOUSES], ['t', TREES]]) {
    const r = await ask(HOST + base + 'tileset.json', how);
    if (!r) throw Error('The city no longer has ' + base);
    if (r.date) state[kind === 'h' ? 'houses' : 'trees'] = new Date(r.date).toISOString().slice(0, 10);
    for (const c of contents(JSON.parse(text(r.body)), area, MIDDLE)) jobs.push({ ...c, kind, base });
  }
  jobs.sort((a, b) => a.far - b.far);
  let missed = 0, bytes = 0, n = 0;
  for (const { uri, kind, base } of jobs) {
    if (got.has(kind + uri)) continue;
    if (Date.now() > end || missed > 4) break;
    try {
      await (how.wait ?? sleep)(PAUSE);
      const r = await ask(HOST + base + uri, how);
      // A tile that cannot be read is left out for good. The map's own houses stand there.
      let list = [];
      if (r) try { list = tiles(r.body).flatMap(t => (kind === 'h' ? (t.kind === 'b3dm' ? solids(t.b).map(house) : []) : t.kind === 'i3dm' ? stands(t.b).map(tree) : [])).filter(Boolean); } catch (e) { console.warn(`${uri}: ${e.message}`); }
      if (list.length) put(`${kind}-${slug(uri)}`, list);
      got.add(kind + uri); missed = 0; n++; bytes += r?.body.length ?? 0;
      // A step that is cut off loses little.
      if (!(n % 25)) save();
    } catch (e) { missed++; console.warn(e.message); }
  }
  Object.assign(state, { read: new Date().toISOString().slice(0, 10), complete: jobs.every(j => got.has(j.kind + j.uri)) });
  save();
  console.log(`${n} tiles read, ${Math.round(bytes / 1e6)} MB, ${jobs.filter(j => !got.has(j.kind + j.uri)).length} of ${jobs.length} still to come`);
  return state;
}
/** All records of a folder. A file that cannot be read counts for nothing. */
export function records(dir, kind) {
  return fs.readdirSync(dir).filter(f => f.startsWith(kind + '-') && f.endsWith('.json.gz')).sort().flatMap(f => { try { return JSON.parse(gunzipSync(fs.readFileSync(`${dir}/${f}`))); } catch (e) { console.warn(`${f}: ${e.message}`); return []; } });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await collect(process.argv[2] ?? 'geopoz', { minutes: Number(process.env.GEOPOZ_MINUTES) || 14 });
