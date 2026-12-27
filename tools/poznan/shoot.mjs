// node tools/poznan/shoot.mjs out.jpg '[["Ratusz"],[ex,ey,ez],[tx,ty,tz],fov]' ...   needs npm run dev -- --port 5199
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [dir, ...jobs] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: 960, height: 720 } });
p.on('console', m => { if (m.type() === 'error') console.log('page:', m.text().slice(0, 600)); }); p.on('pageerror', e => console.log('error:', e.message.slice(0, 600)));
await p.goto('http://localhost:5199/models.html'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
let last = ''; for (const [i, j] of jobs.entries()) { const [names, eye, to, fov, light] = JSON.parse(j); if (names.join() !== last) console.log(JSON.stringify(await p.evaluate(n => window.show(n), names))); last = names.join(); const t = Date.now(), url = await p.evaluate(([e, t, f, l]) => { window.shot(960, 720, e, t, f, l); window.shot(960, 720, e, t, f, l); return document.getElementById('c').toDataURL('image/jpeg', .9); }, [eye, to, fov ?? 45, light]); fs.writeFileSync(`${dir}/${String(i).padStart(2, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(i, Date.now() - t, 'ms'); }
await b.close();
