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
  // ---- Old sights around the Old Market. Outlines after OpenStreetMap, see stare.ts.
  ...from(() => import('./stare'), 1800,
    { name: 'Kolegium Jezuickie', lat: 52.40603, lon: 16.935158, look: 0, clear: 18, body: [[[10.4, -43.4], [43.6, -55.2], [48, -40.6], [23.2, -30.4]], [[5.4, -41], [10.4, -43.4], [23.2, -30.4], [31.6, 6], [13.7, -6.8]], [[-38, 15.6], [2.2, 3.2], [8.3, 18.6], [-28.5, 29.2]], [[5.1, 2.3], [9.6, .9], [31.6, 6], [33.1, 11.4], [12.8, 17.3]], [[-62.2, 12.4], [-45.5, 8.2], [-44.5, 12.4], [-39.4, 10.7], [-38, 15.6], [-28.5, 29.2], [-54.8, 39.5]], [[-62.8, 6.7], [-47.1, 2.7], [-45.4, 8.4], [-62, 12.6]], [[-24.9, -.6], [-10.7, -5], [-6.7, 6], [-21.2, 10.6]], [[8.4, -4.8], [13.4, -6.4], [14.6, -1.4], [9.6, .2]], [[34, -35], [48, -40.6], [55.4, -13.3], [58.8, -2.8], [60.2, 10.8], [49.6, 11], [50.5, .1], [31.6, 6], [29.4, -5.3], [41.8, -9]], [[46.5, 11.8], [60.4, 10.7], [63.3, 54], [52.4, 54.8], [51.6, 46.7], [53.1, 46.7], [52.7, 41.6], [47.3, 41.6], [46.2, 24.9], [51.3, 24.5], [50.9, 19.8], [47.3, 19.8]]], frontage: { width: 0, noParking: 14, free: [[-10, -20, 13], [48, -62, 13], [30, -64, 12]] } },
    { name: 'Kościół Bernardynów', lat: 52.403528, lon: 16.937488, look: 29.08, high: true, clear: 12, body: [[[-33.4, -18.9], [-26.1, -18.9], [-26.1, 5.9], [-33.4, 5.9]], [[-26.9, -16.4], [11.2, -16.4], [11.2, 3.9], [-26.9, 3.9]], [[11, -12.4], [45.6, -12.4], [45.6, .8], [11, .8]], [[-26, 3], [-13.7, 3], [-13.7, 20], [-26, 20.1]]], frontage: { width: 0, noParking: 14, free: [[-42, -6.5, 10], [-54, -6.5, 13], [-70, -4, 13]] } },
    { name: 'Muzeum Narodowe', lat: 52.408589, lon: 16.929938, look: 1.55, clear: 28, spots: [[.8, 48.6, 9]], body: [[[-29.9, 24.6], [-4, 24.6], [-4, 30.4], [32.8, 30.2], [32.5, 71], [-29.9, 70.1]], [[-22.6, -61.2], [13.6, -61.1], [13.6, -72.7], [26.4, -72.7], [26.4, -29.8], [20.2, -29.9], [20.2, 30.4], [-22.6, 24.6]]], frontage: { width: 0, noParking: 12, free: [[-40, 47, 11], [-52, 47, 12]] } },
    { name: 'Arkadia', lat: 52.408232, lon: 16.92569, look: 6.62, clear: 14, body: [[[-26.8, -17], [-7, -17.3], [-7, 12.4], [-18.4, 12.4], [-18.4, 15.6], [-26.6, 15.6]], [[-13, -11.9], [2, -11.9], [2, 6.3], [-13, 6.3]], [[1, -17.4], [22.3, -17.6], [22.4, 12], [1, 12]], [[22.3, -2.7], [26, -2.7], [26, 6.6], [22.3, 6.6]], [[22, -17.6], [25.1, -18.3], [26.6, -17.6], [26.5, -13.2], [22, -12.6]]], frontage: { width: 0, noParking: 12, free: [[34, 2, 10], [-34, 4, 9], [-10, 24, 9]] } },
    { name: 'Pałac Górków', lat: 52.407285, lon: 16.93477, look: 11.53, spots: [[0, 0, 7], [-19.7, -.9, 6]], body: [[[-14.8, -16.1], [14.5, -16.7], [14.1, 16], [-5.1, 16.6], [-5.3, 14], [-14.9, 14.1]], [[-24.5, -16], [-14.8, -16], [-14.9, 14.2], [-24.5, 14.2]]], frontage: { width: 0, noParking: 8 } },
    { name: 'Kościół św. Wojciecha', lat: 52.413629, lon: 16.932415, look: -6.49, clear: 9, spots: [[-28.5, 4.2, 6]], body: [[[-12.2, -8.9], [15.8, -9.4], [15.2, 9.8], [-12.2, 9.8]], [[15.5, -3.6], [22, -3.1], [21.7, 3], [15.5, 2.8]], [[1.5, 9.5], [9.2, 9.5], [9.3, 15.2], [1.6, 15.4]], [[-32.1, 1.3], [-25.3, .6], [-25, 7.2], [-31.3, 7.6]]], frontage: { width: 0, noParking: 12, free: [[-40, 0, 11], [-54, 0, 13]] } }),
  // ---- New and post-war places: outlines after OpenStreetMap, see nowe.ts.
  ...from(() => import('./nowe'), 3000,
    { name: 'Andersia Tower', lat: 52.400999, lon: 16.925866, look: 30, high: true, clear: 12, body: [[[-19, -32.9], [15.4, -32.9], [15.5, -31], [27.5, -31], [28, -12.1], [30.3, -7.1], [30.3, 12.7], [-21.6, 12.7], [-22.7, -22]], [[-28.4, -3.1], [-21, -3.2], [-21, 12], [27.4, 12], [27.4, 27.9], [.8, 29.7], [-28.4, 29.4]]], frontage: { width: 0, noParking: 14 } },
    { name: 'Poznańskie Centrum Finansowe', lat: 52.400714, lon: 16.926635, look: 30, high: true, clear: 12, body: [[[-7.5, -29.6], [23.3, -29.4], [27.4, -24.1], [27.2, 18.3], [19.6, 17], [-7.7, 18.3]], [[-30.8, -8.7], [-7, -8.5], [-7, 13.8], [-18.7, 15.2], [-30.2, 18.3]], [[-16.7, -24.4], [-7, -24.4], [-7, -15], [-16.8, -15]]], frontage: { width: 0, noParking: 14 } },
    { name: 'Andersia Business Centre', lat: 52.400539, lon: 16.925827, look: 30, clear: 19, body: [[[-53.7, 34.2], [-53.4, -2.7], [9.4, -2.3], [6.8, 18], [-17.6, 26.5]], [[9.4, -2.3], [63.9, -3.4], [38.8, 6], [6.8, 18]], [[11.3, -16.6], [63.9, -16.5], [63.9, -3.2], [11.3, -2]]], frontage: { width: 0, noParking: 14 } },
    { name: 'Novotel', lat: 52.401642, lon: 16.924133, look: 32, high: true, clear: 13, body: [[[-34.7, -43.1], [29.5, -43.6], [30.3, 33], [-33.7, 36.9]], [[-2.7, 32], [38.4, 32], [38.4, 40.6], [13.5, 40.9], [13.5, 55.6], [-2.3, 57.6]]], frontage: { width: 0, noParking: 14 } },
    { name: 'AND2', lat: 52.401263, lon: 16.925089, look: 30, high: true, clear: 12, body: [[[-20.5, -28], [-8.7, -27.8], [-8.7, -35.4], [18.7, -35.5], [18.2, 2.2], [14.6, 2.2], [14.6, 32], [-20.7, 31.9]]], frontage: { width: 0, noParking: 14 } },
    { name: 'Dworzec Główny', lat: 52.402725, lon: 16.912854, look: 11.2, high: true, clear: 12, spots: [[0, 0, 12], [80, 0, 30], [46, 0, 12]], body: [], frontage: { width: 0, noParking: 20 } },
    { name: 'Avenida', lat: 52.400742, lon: 16.913441, look: 11.2, high: true, clear: 20, spots: [[0, 0, 20], [-80, -85.6, 14]], body: [[[-46.7, -186.5], [48.6, -186.2], [48.5, -142.3], [48.1, 11.5], [-47.2, 11.5]], [[-47.2, 11.5], [48.1, 11.5], [39.9, 44], [12, 140.4], [-5.3, 193], [-16.3, 198.9], [-42.8, 198.3], [-47.1, 193.3]]], frontage: { width: 0, noParking: 14 } },
    { name: 'Brama Poznania', lat: 52.412324, lon: 16.951665, look: 4, clear: 7, spots: [[0, 0, 7], [-91.1, -5.7, 7]], body: [[[-10.4, -16.4], [10.5, -16.4], [10.5, -5.1], [-10.5, 5.4]], [[10.4, -2.7], [10.4, 16.4], [-10.5, 16.3], [-10.5, 7.8]], [[-97.4, -18.9], [-84.8, -18.9], [-84.8, 7.6], [-97.4, 7.6]]], frontage: { width: 0, noParking: 12 } },
    { name: 'Palmiarnia', lat: 52.401899, lon: 16.901251, look: -9.7, clear: 8, body: [rect(22, 18, -77.5, 1.4), rect(18.9, 36.9, -57, .8), rect(16.1, 17.4, -39.5, -7.7), rect(22.6, 30.6, -20.2, -2.4), rect(16.9, 17.4, -.5, -7.9), rect(18.2, 37.2, 17.1, .8), rect(22.4, 18.7, 37.4, 1.3), rect(18.3, 37.3, 57.7, 9.2), rect(21.7, 18.6, 77.7, -2.3), rect(12, 6, -20.2, 15.6)], frontage: { width: 0, noParking: 10 } },
    { name: 'Hala Arena', lat: 52.397712, lon: 16.892078, high: true, clear: 20, body: [ring(45, 24)], frontage: { width: 0, noParking: 24 } }),
  ...from(() => import('./mosty2'), 1500, { name: 'Most Bolesława Chrobrego', lat: 52.409916, lon: 16.945056, look: -6.2 }, { name: 'Most Teatralny', lat: 52.410267, lon: 16.914932, look: 19.7 }, { name: 'Most Uniwersytecki', lat: 52.407631, lon: 16.914228, look: 102.5 }),
] satisfies Landmark[];
