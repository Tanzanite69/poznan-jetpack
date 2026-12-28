import * as THREE from 'three';
import type { Landmark } from '../index';
import { group, made, prism, rect } from '../kit';
import { HOUSES, SOLIDS } from './rynek-plan';

type P2 = [number, number];
type Place = Omit<Landmark, 'build' | 'late'>;
const later = (load: () => Promise<Landmark>, near: number, place: Place): Landmark => ({ ...place, build: () => new THREE.Group(), late: { near, load } });
/** The ground falls away under wide buildings: carry their outlines six metres down. */
const footing = (p: Place, build: () => THREE.Object3D) => () => { const under = (p.body ?? []).filter((r) => r.length > 2).map((r) => prism(r, -6, .06, 0x8d877b)); return under.length ? group(build(), made(under, 'stone')) : build(); };
const from = (load: () => Promise<{ default: Landmark[] }>, near: number, ...places: Place[]) => places.map((p) => later(() => load().then((m) => { const k = m.default.find((q) => q.name === p.name)!; return { ...p, ...k, lat: p.lat, lon: p.lon, look: p.look, build: footing(p, p.name === 'Kościół św. Marcina' ? () => { const o = k.build(); o.scale.z = .78; return group(o); } : k.build) }; }), near, p));
const ring = (r: number, n: number): P2[] => Array.from({ length: n }, (_, i): P2 => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
/** The rounded rectangle of the stadium: t from 0 to 1 around it, r its size. */
const bowl = (t: number, r: number): P2 => { const c = Math.cos(t * Math.PI * 2), s = Math.sin(t * Math.PI * 2), q = 2 / 3.2; return [Math.sign(c) * Math.abs(c) ** q * 96 * r, Math.sign(s) * Math.abs(s) ** q * 104 * r]; };
const square = { lat: 52.408274, lon: 16.933602 }, quiet = { width: 0, noParking: 60 };

export default [
  // The square is one model in two files: the block in the middle, then the houses around it.
  later(async () => { const m = await import('./rynek'), o = await m.square(); return { ...m.default[0], build: () => o }; }, 2600,
    { name: 'Ratusz', ...square, high: true, clear: 60, body: SOLIDS, frontage: quiet }),
  later(async () => { const m = await import('./rynek'), o = await m.houses(); return { ...m.default[1], build: () => o }; }, 1300,
    { name: 'Stary Rynek', ...square, spots: HOUSES.map(([x, z]): [number, number, number] => [x, z, 6]) }),
  ...from(() => import('./fara'), 1800, { name: 'Fara Poznańska', lat: 52.406248, lon: 16.934051, look: 8, clear: 14, body: [[[-16.3, -29.4], [16.3, -29.4], [16.3, 28.3], [-16.3, 28.3]]], frontage: { width: 0, noParking: 14 } }),
  ...from(() => import('./centrum'), 2400,
    { name: 'Biblioteka Raczyńskich', lat: 52.408441, lon: 16.928647, look: 7.7, clear: 8, body: [rect(39.4, 16.4), rect(2.4, 2.4, 9.8, 19)], frontage: { width: 0, noParking: 20, free: [[0, 22, 13], [-13, 22, 12], [13, 22, 12], [0, 36, 12]] } },
    { name: 'Okrąglak', lat: 52.408413, lon: 16.922247, clear: 8, body: [ring(14.2, 20)] },
    { name: 'Bałtyk', lat: 52.407095, lon: 16.911679, clear: 47, body: [[[-3.6, -34], [17, -19.8], [4.5, 37.5], [-16.4, 38.4], [-13.6, 5.6]]] },
    { name: 'Targi Poznańskie', lat: 52.403697, lon: 16.909154, high: true, clear: 20, body: [ring(28.9, 28)] },
    { name: 'Teatr Wielki', lat: 52.410225, lon: 16.917659, look: 19.7, clear: 38, body: [[[-22.8, -35], [13.4, -35], [13.4, -21], [25.7, -21], [25.7, 14.6], [36, 14.6], [36, 30], [13.4, 30], [13.4, 35], [-22.8, 35], [-25, 15]]], frontage: { width: 0, noParking: 16, free: [[-4.6, 46, 16], [-4.6, 66, 15], [-5, 86, 13]] } }),
  ...from(() => import('./wielkie'), 3000,
    { name: 'Katedra', lat: 52.411569, lon: 16.948696, look: -21, high: true, clear: 42, body: [[[-37, -15], [-27, -19], [21.6, -20.6], [33.5, -8], [42.6, -2.8], [42.6, 2.8], [33.5, 6.5], [21, 17.6], [-27, 19], [-37, 15]]], frontage: { width: 0, noParking: 16, free: [[-48, 0, 13], [-62, 0, 13], [-76, 0, 13], [-90, 2, 12], [52, 0, 12], [66, 4, 12]] } },
    { name: 'Zamek Cesarski', lat: 52.408025, lon: 16.918711, look: 7.1, high: true, clear: 42, body: [rect(16.8, 27, -44.2, 27), rect(16.1, 54, -44.5, -13), rect(69, 14.6, -1.5, -31.7), rect(22.6, 45, 44.3, -9.6), rect(71.4, 15.6, -2.7, 4.8), rect(36.6, 27, 36.3, 26.3), rect(5, 14, -53.6, 20.4)], frontage: { width: 0, noParking: 14, free: [[-62, 46, 14], [-74, 58, 14], [-86, 70, 13], [-44, 54, 12]] } },
    { name: 'Stary Browar', lat: 52.401433, lon: 16.927924, look: 27, high: true, clear: 45, body: [[[-39, -46], [0, -46], [2, -57], [36, -57], [36, -26], [38, -8], [38, 44], [15, 44], [15, 47], [-38, 47], [-38, -8]]] },
    { name: 'Stary Browar · Pasaż', lat: 52.402437, lon: 16.925476, look: 28.3, high: true, clear: 25, body: [rect(204, 66, 6, 0), rect(9.4, 8.8, -105, -28.6), rect(9.4, 8.8, -105, 28.6), rect(16, 48, -100, 0)] },
    { name: 'Stadion Poznań', lat: 52.397671, lon: 16.858181, look: 34.9, high: true, clear: 95, stadium: { outline: Array.from({ length: 40 }, (_, i): P2 => bowl(i / 40, 1.12)), floor: [42, 57] }, body: Array.from({ length: 32 }, (_, i): P2[] => { const p = (k: number, r: number) => bowl(k / 32, r); return [p(i, .55), p(i + 1, .55), p(i + 1, .99), p(i, .99)]; }) },
    { name: 'Cytadela', lat: 52.418917, lon: 16.932269, clear: 8, body: [rect(13, 13)], frontage: { width: 0, noParking: 0, free: [[0, 10, 16], [0, 40, 12], [0, 65, 12], [0, 90, 10]] } },
    { name: 'Zamek Królewski', lat: 52.409157, lon: 16.931007, look: 43, high: true, clear: 23, body: [rect(17.6, 30.8, .45, -1.3), rect(2.6, 10, 10.4, -2.4), rect(9.8, 9.8, -1.2, 19.4)] }),
  // ---- Bridges over the Warta and the Cybina. They look for the deck themselves, see mosty.ts.
  ...from(() => import('./mosty'), 1500, { name: 'Most Biskupa Jordana', lat: 52.411577, lon: 16.950876, look: 8.9 }, { name: 'Most św. Rocha', lat: 52.402027, lon: 16.944798, look: 29 }),
  // ---- Streets of the centre. Places after OpenStreetMap, but the June 1956 crosses are placed from memory.
  ...from(() => import('./ulice'), 1600,
    { name: 'Fontanna Wolności', lat: 52.40804, lon: 16.9282, look: 7.7, body: [ring(7.4, 16).map(([x, z]): P2 => [x * 1.35, z])] },
    { name: 'Poznańskie Krzyże', lat: 52.40828, lon: 16.91722, look: 7.1, body: [rect(14, 2.2, 2.2, 0)] },
    { name: 'Collegium Minus', lat: 52.407883, lon: 16.915716, look: -79.9, clear: 42, body: [rect(40.6, 34, 0, 1), rect(68, 17, 54, 6)], frontage: { width: 0, noParking: 14 } },
    { name: 'Teatr Polski', lat: 52.408602, lon: 16.92372, look: 7.9, clear: 13, body: [rect(17, 40, 0, 0)], frontage: { width: 0, noParking: 14 } },
    { name: 'Hotel Bazar', lat: 52.407625, lon: 16.929781, look: 97.7, clear: 27, body: [rect(26, 26), rect(12.8, 24, -6.4, -24.4)] },
    { name: 'Kościół św. Marcina', lat: 52.405768, lon: 16.928356, look: 97.7, clear: 14, body: [rect(23, 36)] },
    { name: 'Alfa', lat: 52.40707, lon: 16.923203, look: 14.9, spots: [[6.4, 2.4, 14], [95.8, 1.6, 10], [47.9, 0.6, 10], [0.0, -0.0, 10], [-45.7, 0.9, 14], [-96.5, 1.5, 16], [57.3, 1.8, 12], [101.2, 3.2, 12]], body: [rect(180, 15.4, 0, -2.8), ...[-96, -48, 0, 48, 96].map((x) => rect(13, 26, x, 0))] }),
] satisfies Landmark[];
