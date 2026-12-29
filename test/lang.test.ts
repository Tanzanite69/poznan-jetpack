// @ts-expect-error the project does not carry the types of node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { POLISH, t } from '../src/lang';

it('has different Polish words for different English ones, so that the page can go back', () => {
  const words = Object.values(POLISH); expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  for (const [en, pl] of Object.entries(POLISH)) if (en !== pl) expect(POLISH[pl], pl).toBeUndefined();
  expect(t(' Museum ')).toBe(' Museum '); expect(t('Muzeum')).toBe('Museum');
});
it('knows every word on the page', () => {
  const page = readFileSync('index.html', 'utf8').replace(/<(script|style|noscript|svg width)[\s\S]*?<\/(script|style|noscript|svg)>/g, '').replace(/^[\s\S]*<body>/, '');
  const said = [...page.matchAll(/(?:aria-label|data-tip|placeholder)="([^"]+)"/g), ...page.matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()).filter((w) => /[A-Za-z]{2}/.test(w));
  const names = /^(Poznań|EN|PL|English|Polski|Esc|Shift|Space|km\/h|mph|GEOPOZ|©? ?(OpenStreetMap|OpenMapTiles|Overture|OpenFreeMap|Mapterhorn|USGS)|Jetpack City|Danno|Wikipedia|From|and|Winter|Try full detail)$/;
  expect(said.filter((w) => !(w in POLISH) && !names.test(w))).toEqual([]);
});
it('has no other city on the page', () => { expect(readFileSync('index.html', 'utf8')).not.toMatch(/Seattle|Detroit|Steamboat|Portland/); });
