// The day tram lines of Poznań, from OpenStreetMap (ODbL 1.0, © OpenStreetMap contributors), as public/poznan/trams.json.
//   node tools/poznan/trams.mjs [out.json]      asks overpass-api.de once. For a machine with internet, by hand: never on every push.
//   node tools/poznan/trams.mjs out.json --from answer.json      works on an answer that has been saved
// The file: { tracks: [[lon,lat,...]], lines: [{ id, to, on: [1, -2, ...], stops: [lon,lat,...] }] }. A line runs along the tracks in `on`: 1 is the first
// track, -1 the same one backwards. Lines share most of their tracks, so each piece is kept once, and can be fine enough for a tram to stay on its rails.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const BOX = '52.33,16.75,52.50,17.07', URL_ = 'https://overpass-api.de/api/interpreter';
/** One question for everything: the routes with their geometry, and the names of what they stop at. */
export const QUERY = `[out:json][timeout:120][maxsize:268435456];relation[type=route][route=tram](${BOX})->.r;.r out geom;node(r.r:"stop");out tags;`;
const EAST = 67917, NORTH = 111250;
const far = (a, b) => Math.hypot((a[0] - b[0]) * EAST, (a[1] - b[1]) * NORTH);
const at = (p) => p.map((v) => +v.toFixed(6));

/** Day lines have one or two digits; 0 is the museum's, 2xx run at night. */
export function regular(t) {
  const words = [t.name, t.from, t.to, t.note, t.description].join(' ');
  return t.route === 'tram' && /^[1-9]\d?$/.test(t.ref ?? '') && /pozna/i.test(`${t.network ?? ''} ${t.operator ?? ''}`) &&
    !/zajezdni|zjazd|wyjazd|depot|nocn|night|turyst|zast[ęe]pcz|tymczas|temporary/i.test(words) && t.temporary !== 'yes';
}
/** Where it goes: from the tag, or from "Tram 3: Błażeja → Unii Lubelskiej". */
export const target = (t) => (t.to ?? /(?:→|=>|->)\s*([^→]+)$/.exec(t.name ?? '')?.[1] ?? '').trim();

/** Puts the ways of a route in one row, each turned the way the tram goes. Gives the longest run without a gap, in pieces. */
export function chain(ways, near = 1.5) {
  const left = ways.filter((w) => w.length > 1).map((w) => w.slice()), runs = [], same = (a, b) => far(a, b) < near;
  const ring = (w) => w.length > 3 && same(w[0], w.at(-1));
  /** A closed loop is entered and left somewhere along it. */
  const round = (w, i) => [...w.slice(i, -1), ...w.slice(0, i + 1)];
  const touch = (w, p) => (ring(w) ? w.findIndex((q) => same(q, p)) : -1);
  while (left.length) {
    let w = left.shift(); const n = left[0];
    // The first one is turned so that its end meets the second.
    if (n && !ring(w)) { const meets = (p) => same(p, n[0]) || same(p, n.at(-1)) || touch(n, p) >= 0; if (!meets(w.at(-1)) && meets(w[0])) w.reverse(); }
    else if (n) { const i = w.findIndex((p) => same(p, n[0]) || same(p, n.at(-1))); if (i > 0) w = round(w, i); }
    const run = [w];
    for (;;) {
      const end = run.at(-1).at(-1);
      // The next in the list comes first, then whichever fits: some routes are not quite in order.
      let k = left.findIndex((q) => same(q[0], end) || same(q.at(-1), end) || touch(q, end) >= 0);
      if (k < 0) break;
      let [q] = left.splice(k, 1);
      if (ring(q)) {
        q = round(q, Math.max(0, touch(q, end)));
        const next = left[k] ?? left[0], out = next ? q.findIndex((p, i) => i > 0 && (same(p, next[0]) || same(p, next.at(-1)))) : -1;
        if (out > 0) q = q.slice(0, out + 1);
      } else if (!same(q[0], end)) q.reverse();
      run.push(q);
    }
    runs.push(run);
  }
  // A run can also go on where another one ends.
  for (let go = true; go;) { go = false; for (const a of runs) for (const b of runs) if (!go && a !== b && same(a.at(-1).at(-1), b[0][0])) { a.push(...b); runs.splice(runs.indexOf(b), 1); go = true; } }
  return runs.sort((a, b) => long(b.flat()) - long(a.flat()))[0] ?? [];
}
export const long = (p) => p.reduce((s, q, i) => (i ? s + far(p[i - 1], q) : 0), 0);

/** Leaves out what lies closer than so many metres to the line (Douglas and Peucker). The ends stay. */
export function simplify(p, metres) {
  if (p.length < 3) return p;
  let most = 0, k = 0; const [ax, ay] = p[0], dx = (p.at(-1)[0] - ax) * EAST, dy = (p.at(-1)[1] - ay) * NORTH, l2 = dx * dx + dy * dy;
  for (let i = 1; i < p.length - 1; i++) {
    const x = (p[i][0] - ax) * EAST, y = (p[i][1] - ay) * NORTH, t = l2 ? Math.max(0, Math.min(1, (x * dx + y * dy) / l2)) : 0, d = Math.hypot(x - dx * t, y - dy * t);
    if (d > most) { most = d; k = i; }
  }
  return most <= metres ? [p[0], p.at(-1)] : [...simplify(p.slice(0, k + 1), metres).slice(0, -1), ...simplify(p.slice(k), metres)];
}
/** How far along a line a point lies, and how far beside it. */
export function along(p, q) {
  let best = Infinity, s = 0, on = 0;
  for (let i = 1; i < p.length; i++) {
    const dx = (p[i][0] - p[i - 1][0]) * EAST, dy = (p[i][1] - p[i - 1][1]) * NORTH, l = Math.hypot(dx, dy) || 1, x = (q[0] - p[i - 1][0]) * EAST, y = (q[1] - p[i - 1][1]) * NORTH;
    const t = Math.max(0, Math.min(1, (x * dx + y * dy) / (l * l))), d = Math.hypot(x - dx * t, y - dy * t); if (d < best) { best = d; on = s + l * t; } s += l;
  }
  return [on, best];
}

/** Turns the answer of the map into the file. */
export function build(answer, metres = 0.25) {
  const names = new Map(answer.elements.filter((e) => e.type === 'node').map((e) => [e.id, e.tags?.name])), all = [];
  for (const r of answer.elements) {
    if (r.type !== 'relation' || !regular(r.tags ?? {})) continue;
    const m = r.members ?? [], ways = m.filter((w) => w.type === 'way' && !/platform|stop|entrance/.test(w.role ?? '') && w.geometry?.every(Boolean)).map((w) => w.geometry.map((g) => [g.lon, g.lat]));
    let run = chain(ways); const stops = m.filter((n) => n.type === 'node' && /^stop/.test(n.role ?? '') && n.lon !== undefined);
    if (!run.length) continue;
    const spots = stops.map((n) => [n.lon, n.lat]), whole = run.flat(), on = spots.map((q) => along(whole, q)).filter(([, d]) => d < 25).map(([s]) => s);
    // The stops say which way it goes, should the ways be listed backwards.
    const way = on.reduce((a, s, i) => a + (i ? Math.sign(s - on[i - 1]) : 0), 0);
    if (way < 0) run = run.reverse().map((w) => w.slice().reverse());
    all.push({ id: r.tags.ref, to: target(r.tags) || names.get(stops.at(-1)?.ref) || '', run, len: long(whole), stops: spots.filter((q) => along(whole, q)[1] < 25), broken: long(ways.flat()) > 0 && ways.reduce((a, w) => a + long(w), 0) > long(whole) * 1.25 });
  }
  // Of each line the longest way there and the longest way back.
  const kept = []; all.sort((a, b) => a.id - b.id || b.len - a.len);
  for (const l of all) { const of = kept.filter((k) => k.id === l.id); if (l.len > 1500 && of.length < 2 && !of.some((k) => k.to === l.to)) kept.push(l); }
  const tracks = [], known = new Map();
  const lines = kept.map(({ id, to, run, stops }) => ({ id, to, on: run.map((w) => {
    const key = JSON.stringify(w.map(at)), have = known.get(key); if (have) return have;
    const back = known.get(JSON.stringify(w.map(at).reverse())); if (back) return -back;
    tracks.push(simplify(w, metres).map(at).flat()); known.set(key, tracks.length); return tracks.length;
  }), stops: stops.map(at).flat() }));
  return { file: { source: '© OpenStreetMap contributors, ODbL 1.0', date: answer.osm3s?.timestamp_osm_base ?? '', tracks, lines }, broken: kept.filter((k) => k.broken).map((k) => `${k.id} ${k.to}`) };
}
/** What is wrong with it, or nothing. */
export function doubt({ lines, tracks }) {
  const ids = new Set(lines.map((l) => l.id)), both = [...ids].filter((id) => lines.filter((l) => l.id === id).length > 1);
  if (ids.size < 10) return `only ${ids.size} lines, there should be 10 or more: ${[...ids].join(' ')}`;
  if (both.length < ids.size / 2) return `only ${both.length} of ${ids.size} lines run both ways`;
  if (tracks.flat().some((v, i) => (i % 2 ? v < 52.2 || v > 52.6 : v < 16.6 || v > 17.2))) return 'some tracks are not in Poznań';
  if (lines.filter((l) => l.stops.length < 8).length > lines.length / 3) return 'too many lines without stops';
  return '';
}

/** How long to wait before another try, in seconds, or -1: the server has asked for more patience than this job has. */
export function patience(nth, after) {
  const least = [30, 90][nth]; if (least === undefined) return -1;
  const asked = after ? (Number.isFinite(+after) ? +after : (Date.parse(after) - Date.now()) / 1000) : 0;
  return asked > 600 ? -1 : Math.max(least, Math.ceil(asked) || 0);
}
async function ask() {
  for (let nth = 0; ; nth++) {
    let why, after = null, again = true;
    try {
      const r = await fetch(URL_, { method: 'POST', body: new URLSearchParams({ data: QUERY }), signal: AbortSignal.timeout(180000), headers: { 'User-Agent': 'tram-line-file-builder/1.0 (one query, started by hand from CI)', Accept: 'application/json' } });
      if (r.ok) { const d = await r.json(); if (!d.remark) return d; why = `the server stopped early: ${d.remark}`; }
      else { why = `HTTP ${r.status}`; after = r.headers.get('retry-after'); again = r.status === 429 || r.status >= 500; await r.body?.cancel(); }
    } catch (e) { why = `${e.name}: ${e.cause?.code ?? e.message}`; }
    const wait = again ? patience(nth, after) : -1;
    console.error(`Try ${nth + 1}: ${why}.${wait < 0 ? '' : ` Again in ${wait} s.`}`);
    if (wait < 0) throw new Error('No answer from overpass-api.de. Nothing was written; try again in a few hours.');
    await new Promise((ok) => setTimeout(ok, wait * 1000));
  }
}
async function main(args) {
  const from = args.indexOf('--from'), saved = from < 0 ? '' : args.splice(from, 2)[1], out = args[0] ?? 'public/poznan/trams.json';
  const answer = saved ? JSON.parse(readFileSync(saved, 'utf8')) : await ask();
  let text = '', done; for (const m of [0.25, 0.5, 1, 2]) { done = build(answer, m); text = JSON.stringify(done.file); if (text.length < 300e3) break; }
  const why = doubt(done.file) || (text.length >= 300e3 ? `${text.length} bytes is too much` : ''); if (why) throw new Error(`This cannot be right: ${why}. Nothing was written.`);
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, text + '\n');
  for (const l of done.file.lines) console.log(`${l.id.padStart(2)} → ${l.to}: ${(l.on.reduce((a, i) => { const t = done.file.tracks[Math.abs(i) - 1], p = []; for (let k = 0; k < t.length; k += 2) p.push([t[k], t[k + 1]]); return a + long(p); }, 0) / 1000).toFixed(1)} km, ${l.stops.length / 2} stops`);
  if (done.broken.length) console.warn(`With a gap, only the longest part is kept: ${done.broken.join(', ')}`);
  console.log(`${out}: ${done.file.lines.length} lines, ${done.file.tracks.length} tracks, ${Math.round(text.length / 1000)} kB, map of ${done.file.date}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
