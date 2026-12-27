// Packs the owner's own "Poznań After Hours" market square for the ride.
// usage: node tools/poznan/rynek.cjs <geometry.worker.js>
// Axes agree with the game (x east, z south, metres), so nothing is turned or scaled.
const fs = require('fs'), vm = require('vm'), zlib = require('zlib');
const self = { postMessage(m) { self.out = m; } };
const ctx = vm.createContext({ self, console, Float32Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Math, performance, setTimeout });
vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx); ctx.self.onmessage({ data: 0 });
const world = ctx.self.out;
// Its table of surfaces, and what comes closest in src/landmarks/kit.ts.
const TO = { 0: 'ashlar', 1: 'ashlar', 2: 'stone', 3: 'stone', 4: 'brick', 5: 'tiles', 6: 'wood', 7: 'copper', 8: 'ashlar', 9: 'paint', 11: 'paint', 12: 'glass', 13: 'glass', 14: 'lamp', 15: 'stone', 16: 'glass', 17: 'gold', 18: 'paint', 19: 'glass', 20: 'paint', 21: 'paint', 22: 'paint' };
// Surfaces whose colour came from a picture there, not from the points.
const BASE = { 4: [158, 78, 56], 5: [146, 72, 52], 7: [116, 164, 144] };
const lin = (v) => { v /= 255; return Math.round(255 * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); };
const CORE = /^(ratusz|domki|infill|waga|odwach|dzialynski|museum|arsenal|monuments|fountains)$/;
function pack(pick, file) {
  const by = {}, info = {};
  for (const m of world.meshes.filter(pick)) for (let t = 0; t < m.idx.length; t += 3) {
    const v = [0, 1, 2].map(k => m.idx[t + k]), k = m.mat[v[0] * 4], what = TO[k]; if (!what) continue;
    const b = by[what] ??= { map: new Map(), p: [], n: [], c: [], i: [] };
    const p = v.map(q => [0, 1, 2].map(j => Math.round(m.pos[q * 3 + j] * 100)));
    if (new Set(p.map(String)).size < 3) continue; // too small to see
    v.forEach((q, j) => {
      // Windows carry random numbers in place of a colour.
      const c = what === 'glass' ? [40, 48, 54] : what === 'lamp' ? [255, 190, 110] : [0, 1, 2].map(x => lin(m.tint[q * 4 + x] * (BASE[k]?.[x] ?? 255) / 255));
      const n = [0, 1, 2].map(x => Math.round(m.nrm[q * 4 + x] / 8) * 8), key = [p[j], n, c].join();
      let at = b.map.get(key);
      if (at === undefined) { at = b.map.size; b.map.set(key, at); b.p.push(...p[j]); b.n.push(...n.map(x => Math.max(-127, Math.min(127, x))), 0); b.c.push(...c, 255); }
      b.i.push(at);
    });
  }
  const parts = [], head = [];
  for (const [what, b] of Object.entries(by)) {
    const n = b.map.size; head.push({ what, n, t: b.i.length });
    info[what] = b.i.length / 3;
    // Differences between neighbours squeeze far better than the numbers themselves.
    const delta = (a, k, T) => T.from(a, (x, i) => x - (i >= k ? a[i - k] : 0));
    parts.push(delta(b.p, 3, Int16Array), Int8Array.from(b.n), Uint8Array.from(b.c), delta(b.i, 1, Int32Array));
  }
  const h = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(h.length);
  const raw = Buffer.concat([size, h, ...parts.map(a => Buffer.from(a.buffer, a.byteOffset, a.byteLength))]), gz = zlib.gzipSync(raw, { level: 9 });
  fs.writeFileSync(`public/poznan/${file}`, gz);
  console.log(file, info, 'triangles', Object.values(info).reduce((a, b) => a + b), 'MB', (gz.length / 1e6).toFixed(2));
}
pack(m => CORE.test(m.name), 'rynek.bin');
pack(m => /^house-/.test(m.name), 'kamienice.bin');
const r = v => Math.round(v * 10) / 10;
const spots = world.meshes.filter(m => /^house-/.test(m.name)).map(m => { let a = [1e9, 1e9], b = [-1e9, -1e9]; for (let i = 0; i < m.pos.length; i += 3) for (const [k, j] of [[0, 0], [1, 2]]) { a[k] = Math.min(a[k], m.pos[i + j]); b[k] = Math.max(b[k], m.pos[i + j]); } return [r((a[0] + b[0]) / 2), r((a[1] + b[1]) / 2)]; });
fs.writeFileSync('/home/claude/ah/solids.json', JSON.stringify(world.solids.map(s => s.map(p => [r(p[0]), r(p[1])]))));
fs.writeFileSync('/home/claude/ah/spots.json', JSON.stringify(spots));
console.log('solids', world.solids.length, world.solids.map(s => s.length).join(' '), 'clock', world.clock, world.clockN);
