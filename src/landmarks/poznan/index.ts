import * as THREE from 'three';
import type { Landmark } from '../index';
import { rect } from '../kit';
import { HOUSES, SOLIDS } from './rynek-plan';

type P2 = [number, number];
type Place = Omit<Landmark, 'build' | 'late'>;
const later = (load: () => Promise<Landmark>, near: number, place: Place): Landmark => ({ ...place, build: () => new THREE.Group(), late: { near, load } });
const from = (load: () => Promise<{ default: Landmark[] }>, near: number, ...places: Place[]) => places.map((p) => later(() => load().then((m) => ({ ...p, ...m.default.find((k) => k.name === p.name)! })), near, p));
const ring = (r: number, n: number): P2[] => Array.from({ length: n }, (_, i): P2 => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
const square = { lat: 52.408274, lon: 16.933602 }, quiet = { width: 0, noParking: 60 };

export default [
  // The square is one model in two files: the block in the middle, then the houses around it.
  later(async () => { const m = await import('./rynek'), o = await m.square(); return { ...m.default[0], build: () => o }; }, 2600,
    { name: 'Ratusz', ...square, high: true, clear: 60, body: SOLIDS, frontage: quiet }),
  later(async () => { const m = await import('./rynek'), o = await m.houses(); return { ...m.default[1], build: () => o }; }, 1300,
    { name: 'Stary Rynek', ...square, spots: HOUSES.map(([x, z]): [number, number, number] => [x, z, 6]) }),
  ...from(() => import('./fara'), 1800, { name: 'Fara Poznańska', lat: 52.406248, lon: 16.934051, look: 8, clear: 14, body: [[[-16.3, -29.4], [16.3, -29.4], [16.3, 28.3], [-16.3, 28.3]]], frontage: { width: 0, noParking: 14 } }),
  ...from(() => import('./centrum'), 2400,
    { name: 'Biblioteka Raczyńskich', lat: 52.408441, lon: 16.928647, look: 7.7, clear: 8, body: [rect(39.4, 16.4), rect(2.4, 2.4, 9.8, 19)], frontage: { width: 0, noParking: 20 } },
    { name: 'Okrąglak', lat: 52.408413, lon: 16.922247, clear: 8, body: [ring(14.2, 20)] },
    { name: 'Bałtyk', lat: 52.407095, lon: 16.911679, clear: 47, body: [[[-3.6, -34], [17, -19.8], [4.5, 37.5], [-16.4, 38.4], [-13.6, 5.6]]] },
    { name: 'Targi Poznańskie', lat: 52.403697, lon: 16.909154, high: true, clear: 20, body: [ring(28.9, 28)] },
    { name: 'Teatr Wielki', lat: 52.410225, lon: 16.917659, look: 19.7, clear: 38, body: [[[-22.8, -35], [13.4, -35], [13.4, -21], [25.7, -21], [25.7, 14.6], [36, 14.6], [36, 30], [13.4, 30], [13.4, 35], [-22.8, 35], [-25, 15]]], frontage: { width: 0, noParking: 16, free: [[-4.6, 48, 14]] } }),
  ...from(() => import('./wielkie'), 3000,
    { name: 'Katedra', lat: 52.411569, lon: 16.948696, look: -21, high: true, clear: 42, body: [[[-37, -15], [-27, -19], [21.6, -20.6], [33.5, -8], [42.6, -2.8], [42.6, 2.8], [33.5, 6.5], [21, 17.6], [-27, 19], [-37, 15]]], frontage: { width: 0, noParking: 16 } },
    { name: 'Zamek Cesarski', lat: 52.408025, lon: 16.918711, look: 7.1, high: true, clear: 42, body: [rect(16.8, 27, -44.2, 27), rect(16.1, 54, -44.5, -13), rect(69, 14.6, -1.5, -31.7), rect(22.6, 45, 44.3, -9.6), rect(71.4, 15.6, -2.7, 4.8), rect(36.6, 27, 36.3, 26.3), rect(5, 14, -53.6, 20.4)], frontage: { width: 0, noParking: 14 } },
    { name: 'Stary Browar', lat: 52.401433, lon: 16.927924, look: 27, clear: 45, body: [[[-39, -46], [0, -46], [2, -57], [36, -57], [36, -22], [38, -8], [38, 46], [-38, 47], [-38, -8]]] },
    { name: 'Stadion Poznań', lat: 52.397671, lon: 16.858181, look: 34.9, high: true, clear: 95, body: Array.from({ length: 32 }, (_, i): P2[] => { const p = (k: number, r: number): P2 => { const t = k / 32 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = 2 / 3.2; return [Math.sign(c) * Math.abs(c) ** q * 96 * r, Math.sign(s) * Math.abs(s) ** q * 104 * r]; }; return [p(i, .55), p(i + 1, .55), p(i + 1, .99), p(i, .99)]; }) },
    { name: 'Cytadela', lat: 52.418917, lon: 16.932269, clear: 8, body: [rect(13, 13)], frontage: { width: 0, noParking: 0, free: [[0, 10, 16], [0, 40, 12], [0, 65, 12], [0, 90, 10]] } },
    { name: 'Zamek Królewski', lat: 52.409157, lon: 16.931007, look: 43, clear: 18, body: [rect(17.6, 30.8, .45, -1.3), rect(10.8, 10.8, -1.2, 19.4)] }),
  // ---- Bridges over the Warta and the Cybina. They look for the deck themselves, see mosty.ts.
  ...from(() => import('./mosty'), 1500, { name: 'Most Biskupa Jordana', lat: 52.41173, lon: 16.95031, look: 12 }, { name: 'Most św. Rocha', lat: 52.402, lon: 16.9448, look: 38 }),
  // ---- Streets of the centre. ESTIMATED: footprints and bearings, and the pins of all but Fontanna, Collegium, Teatr Polski and św. Marcin.
  ...from(() => import('./ulice'), 1600,
    { name: 'Fontanna Wolności', lat: 52.40804, lon: 16.9282, look: 7.7, body: [ring(7.4, 16).map(([x, z]): P2 => [x * 1.35, z])] },
    { name: 'Poznańskie Krzyże', lat: 52.40828, lon: 16.91722, look: 7.1, body: [rect(14, 2.2, 2.2, 0)] },
    { name: 'Collegium Minus', lat: 52.40816, lon: 16.91565, look: -82.9, clear: 24, spots: [[26, 5, 9], [40.5, 6, 10], [58, 5, 11], [78, 5, 11]], body: [rect(40.6, 34, 0, 1), rect(68, 17, 54, 6)], frontage: { width: 0, noParking: 14 } },
    { name: 'Teatr Polski', lat: 52.4086, lon: 16.92372, look: 7.7, clear: 13, body: [rect(17, 40, 0, 0)], frontage: { width: 0, noParking: 14 } },
    { name: 'Hotel Bazar', lat: 52.40787, lon: 16.92992, look: 97.7, clear: 13, spots: [[-6.4, -24.4, 9]], body: [rect(26, 26), rect(12.8, 24, -6.4, -24.4)] },
    { name: 'Muzeum Narodowe', lat: 52.40833, lon: 16.92998, look: 97.7, clear: 18, body: [rect(45.6, 27)] },
    { name: 'Kościół św. Marcina', lat: 52.4059, lon: 16.9286, look: 97.7, clear: 18, body: [rect(23, 46, 0, 0.6)] },
    { name: 'Alfa', lat: 52.4061, lon: 16.92645, look: 16, spots: [-75, -50, -25, 0, 25, 50, 75].map((x): [number, number, number] => [x, 0, 13]), body: [rect(166, 15.4, 0, -2.8), ...[-75, -25, 25, 75].map(x => rect(15, 21, x, 0))] }),
] satisfies Landmark[];
