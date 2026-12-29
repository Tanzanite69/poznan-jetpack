// Puts the pieces of Overture's map that Poznań needs next to the game: node tools/poznan/near.mjs
// The big file lies in America. From Europe every piece takes one to three seconds, and a start needs a dozen of them.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createServer } from 'vite';

/** South, west, north, east: the city and what one sees from above it. */
const AREA = [52.325, 16.79, 52.475, 17.05], out = new URL('../../public/poznan/', import.meta.url);
const tile = (z, lat, lon) => { const n = 2 ** z, r = lat * Math.PI / 180; return [Math.floor((lon + 180) / 360 * n), Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n)]; };

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { Overture, nearName } = await vite.ssrLoadModule('/src/worker/overture.ts'), names = [];
  let bytes = 0;
  fs.mkdirSync(out, { recursive: true });
  for (const [theme, z] of [['buildings', 14], ['base', 12]]) {
    const map = new Overture(theme, 30000), [x0, y1] = tile(z, AREA[0], AREA[1]), [x1, y0] = tile(z, AREA[2], AREA[3]), all = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) all.push([x, y]);
    const work = async () => {
      for (let t; (t = all.pop());) {
        const b = await map.raw(z, ...t);
        if (!b) continue;
        const name = nearName(theme, z, ...t), body = gzipSync(b, { level: 9 });
        fs.writeFileSync(new URL(name + '.bin', out), body); names.push(name); bytes += body.length;
      }
    };
    await Promise.all([work(), work(), work(), work()]);
  }
  // The list comes last: without it the game does not look for any of the pieces.
  fs.writeFileSync(new URL('o-index.json', out), JSON.stringify(names.sort()));
  console.log(`${names.length} pieces of the map, ${(bytes / 1e6).toFixed(1)} MB`);
} finally { await vite.close(); }
