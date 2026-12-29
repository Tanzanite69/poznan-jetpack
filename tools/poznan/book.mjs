// Joins the lists of fronts in tools/poznan/book into cities/poznan/book.json: node tools/poznan/book.mjs
import fs from 'node:fs';
import { entry } from '../book-rules.mjs';

const dir = new URL('./book/', import.meta.url), out = new URL('../../cities/poznan/book.json', import.meta.url);
const near = ([lat, lon]) => Math.abs(lat - 52.4) < .11 && Math.abs(lon - 16.9) < .18, all = [], seen = new Map();
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) for (const [i, e] of JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8')).entries()) {
  const check = (ok, why) => { if (!ok) throw Error(`${file} #${i + 1} ${e.address ?? e.name ?? ''}: ${why}`); };
  entry(e, near, check);
  // The same house in two lists: the first one keeps it.
  const at = e.at.map(v => v.toFixed(5)).join();
  if (seen.has(at)) { console.warn(`${file} #${i + 1} is already in ${seen.get(at)}`); continue; }
  seen.set(at, file);
  // The game needs neither the address nor the whole link. Both stay in the lists in tools/poznan/book, where each house names its photo.
  const { address: _, source, ...rest } = e;
  all.push({ ...rest, source: /mapillary/.test(source) ? 'Mapillary' : /wikimedia/.test(source) ? 'Commons' : 'OSM' });
}
fs.writeFileSync(out, '[\n' + all.map(e => JSON.stringify(e)).join(',\n') + '\n]\n');
console.log(`${all.length} houses, ${all.reduce((n, e) => n + (e.signs?.length ?? 0), 0)} signs, ${Math.round(fs.statSync(out).size / 1000)} kB of 128`);
