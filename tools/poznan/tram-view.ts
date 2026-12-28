// A bench for the trams, without the map: open /tools/poznan/tram.html with npm run dev. The tracks are made up: two straight ones side by side and a bend.
import * as THREE from 'three';
import '../../src/style.css';
import { beams } from '../../src/scene/lamps';
import { Eye } from '../../src/scene/many';
import { world as shared } from '../../src/scene/materials';
import { type File, PoznanTrams } from '../../src/scene/poznan-trams';
import { originAt, toLatLon } from '../../src/shared/geo';
const canvas = document.getElementById('c') as HTMLCanvasElement, r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.9; r.shadowMap.enabled = true;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .3, 3000), sun = new THREE.DirectionalLight(0xfff0d8, 3.6), sky = new THREE.HemisphereLight(0xbcd3ee, 0x9a9083, 1.6), eye = new Eye();
scene.background = new THREE.Color(0xa9c2dc); scene.add(sun, sun.target, sky); sun.position.set(150, 190, 120);
const ground = new THREE.Mesh(new THREE.CircleGeometry(1500, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8f8b83, roughness: 1 })); scene.add(ground);
{ const pm = new THREE.PMREMGenerator(r), up = new THREE.Scene(); up.background = new THREE.Color(0xb9cbdd); scene.environment = pm.fromScene(up).texture; }
const origin = originAt(52.408, 16.934), points = (l: number[][]) => l.flatMap(([x, z]) => toLatLon(origin, x, z).reverse());
const bend = (cx: number, cz: number, rad: number, a: number, b: number) => Array.from({ length: 13 }, (_, i) => { const t = a + (b - a) * i / 12; return [cx + rad * Math.cos(t), cz + rad * Math.sin(t)]; });
const file: File = { tracks: [points([[0, 900], [0, 0]]), points([...bend(28, 0, 28, Math.PI, Math.PI * 1.5), [900, -28]]), points([[-3.2, -900], [-3.2, 900]])], lines: [{ id: '16', to: 'Os. Sobieskiego', on: [1, 2], stops: points([[0, 200]]) }, { id: '3', to: 'Błażeja', on: [3], stops: points([[-3.2, 40]]) }] };
const world = { origin, version: 1, tile: () => ({}), land: () => 0, floor: () => ({ y: 0 }), surface: () => 'walk', wet: () => false, push: () => 0 };
const props = { signalsNear() {}, go: () => true }, trams = new PoznanTrams(world as never, props as never, eye, file); scene.add(trams.group);
const rail = new THREE.MeshStandardMaterial({ color: 0x6b6d6f, roughness: .4, metalness: .7 });
for (const t of trams.tracks) for (const e of [-.7175, .7175]) for (let i = 1; i < t.x.length; i++) { const dx = t.x[i] - t.x[i - 1], dz = t.z[i] - t.z[i - 1], l = Math.hypot(dx, dz), m = new THREE.Mesh(new THREE.BoxGeometry(.07, .03, l), rail); m.position.set((t.x[i] + t.x[i - 1]) / 2 - dz / l * e, .015, (t.z[i] + t.z[i - 1]) / 2 + dx / l * e); m.rotation.y = Math.atan2(dx, dz); scene.add(m); }
const [first, second] = [trams.trams.find((t) => t.r.id === '16')!, trams.trams.find((t) => t.r.id === '3')!]; trams.trams = [first, second];
/** What the tram looks like: where each one is, and which make. */
function put(a: number, b: number, make = 0) { for (const [t, s, m] of [[first, a, make], [second, b, 1 - make]] as const) { t.s = s; t.v = 0; t.near = false; t.model = m; t.colour.set(m ? 0x146b35 : 0x35a432); } }
function step(n: number, dt: number, me = { x: 40, y: 0, z: 40, v: 0 }) { for (let i = 0; i < n; i++) { beams.length = 0; trams.update(dt, me); } return trams.trams.map((t) => ({ id: t.r.id, s: +t.s.toFixed(1), v: +t.v.toFixed(2), rest: +t.rest.toFixed(1), near: t.near })); }
function shot(w: number, h: number, e: number[], t: number[], fov = 45, night = 0) {
  r.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(e[0], e[1], e[2]); cam.lookAt(t[0], t[1], t[2]); shared.night.value = night; sun.intensity = night ? .05 : 3.6; sky.intensity = night ? .2 : 1.6; scene.background = new THREE.Color(night ? 0x0b1220 : 0xa9c2dc); scene.environmentIntensity = night ? .06 : 1;
  eye.look(cam); step(1, 1e-4); r.info.reset(); r.render(scene, cam); return { draws: r.info.render.calls, triangles: r.info.render.triangles };
}
Object.assign(window, { put, step, shot, ready: true });
