// The models on their own, to turn around in any browser: npx vite build --config tools/poznan/show/vite.config.ts
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import list from '../../../cities/poznan/landmarks';
import { shine } from '../../../src/landmarks/kit';
import { world } from '../../../src/scene/materials';
import { loadMaterials, sendLayers, SLATE, TILES, want } from '../../../src/scene/textures';
type V = [number, number, number];
const PLACES: { id: string; names: string[]; text: string; eye: V; to: V }[] = [
  { id: 'Старый Рынок', names: ['Ratusz', 'Stary Rynek'], text: 'Ратуша, домики, Весы, Одвах, 55 домов вокруг и четыре фонтана. Перенесены из «Poznań After Hours».', eye: [92, 34, 34], to: [22, 12, -14] },
  { id: 'Фара', names: ['Fara Poznańska'], text: 'Фасад к улице Свентославской: красные стены, белые пилястры, золотые лучи.', eye: [-14, 6, -78], to: [0, 18, -10] },
  { id: 'Собор', names: ['Katedra'], text: 'Две западные башни по 62 м, три купола над хором и Золотая капелла.', eye: [74, 16, 46], to: [0, 22, 0] },
  { id: 'Императорский замок', names: ['Zamek Cesarski'], text: 'Часовая башня на углу, крылья из песчаника и два двора.', eye: [-120, 16, 92], to: [-14, 20, 6] },
  { id: 'Опера', names: ['Teatr Wielki'], text: 'Шесть ионических колонн, широкая лестница, Пегас на фронтоне.', eye: [-34, 9, 92], to: [-6, 11, 14] },
  { id: 'Стадион', names: ['Stadion Poznań'], text: 'Белая мембранная крыша, трибуны и поле. Внутрь можно влететь.', eye: [190, 120, 170], to: [0, 6, 0] },
  { id: 'Старый Бровар', names: ['Stary Browar'], text: 'Кирпичные корпуса, стальные своды и труба со стеклянным верхом.', eye: [-104, 46, 74], to: [0, 10, 0] },
  { id: 'Окронгляк', names: ['Okrąglak'], text: 'Круглый универмаг: бетонная сетка и ажурный венец.', eye: [-42, 14, 40], to: [0, 20, 0] },
  { id: 'Bałtyk', names: ['Bałtyk'], text: 'Башня, у которой каждый этаж своей формы. Контуры этажей из OpenStreetMap.', eye: [92, 22, -72], to: [0, 30, 0] },
  { id: 'Иглица', names: ['Targi Poznańskie'], text: 'Павильон 11 и стальная игла на основании старой Верхнесилезской башни.', eye: [70, 14, 104], to: [0, 34, 0] },
  { id: 'Библиотека Рачинских', names: ['Biblioteka Raczyńskich'], text: 'Двенадцать пар колонн на площадь Вольности.', eye: [-22, 7, 46], to: [0, 8, 0] },
  { id: 'Королевский замок', names: ['Zamek Królewski'], text: 'Кирпичная башня и крутые фронтоны на холме Пшемысла.', eye: [-64, 24, 52], to: [0, 16, 2] },
  { id: 'Цитадель', names: ['Cytadela'], text: 'Обелиск высотой 23 м.', eye: [22, 5, 34], to: [0, 10, 0] },
];
const $ = (id: string) => document.getElementById(id)!, canvas = $('c') as HTMLCanvasElement;
const r = new THREE.WebGLRenderer({ canvas, antialias: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, 1, 6000), turn = new OrbitControls(cam, canvas);
r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.setPixelRatio(Math.min(devicePixelRatio, 2));
turn.enableDamping = true; turn.maxPolarAngle = Math.PI * .497; turn.autoRotate = !matchMedia('(prefers-reduced-motion:reduce)').matches; turn.autoRotateSpeed = .5; turn.addEventListener('start', () => { turn.autoRotate = false; });
const sun = new THREE.DirectionalLight(0xfff0da, 4), hemi = new THREE.HemisphereLight(0xc6daf2, 0x9a9083, 1.6), sky = { top: new THREE.Color(), low: new THREE.Color() };
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .06; scene.add(sun, sun.target, hemi);
const ground = new THREE.Mesh(new THREE.CircleGeometry(4000, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb1aca2, roughness: 1 })); ground.receiveShadow = true; ground.position.y = -.05; scene.add(ground);
const dome = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: sky.top }, b: { value: sky.low } }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.02, .5, normalize(p).y)), 1.); }' })); scene.add(dome);
const pm = new THREE.PMREMGenerator(r); let night = false, now: THREE.Group | null = null, place = PLACES[0], turnNo = 0;
const built = new Map<string, Promise<{ o: THREE.Object3D; mark: (typeof list)[number] }>>();
const get = (n: string) => { let p = built.get(n); if (!p) { p = (async () => { const m = list.find((l) => l.name === n)!, mark = m.late ? await m.late.load() : m, o = mark.build(); o.rotation.y = -((m.look ?? 0) * Math.PI) / 180; return { o, mark }; })(); p.catch(() => built.delete(n)); built.set(n, p); } return p; };
function light() {
  sky.top.set(night ? 0x0a1428 : 0x5b8fce); sky.low.set(night ? 0x26314a : 0xdfe6ea); sun.color.set(night ? 0x8fa8d8 : 0xfff0da); sun.intensity = night ? .7 : 4; hemi.intensity = night ? .55 : 1.6; r.toneMappingExposure = night ? 1.5 : 1.35;
  world.night.value = night ? 1 : 0; world.old.value = 1; world.sun.value.copy(sun.position).sub(sun.target.position).normalize(); world.sunColour.value.copy(sun.color); world.top.value.copy(sky.top); world.low.value.copy(sky.low);
  const only = new THREE.Scene(); only.add(dome.clone()); scene.environment?.dispose(); scene.environment = pm.fromScene(only, 0, 1, 9000).texture; scene.fog = new THREE.Fog(sky.low, 1500, 4200);
  $('light').textContent = night ? 'День' : 'Ночь'; $('light').setAttribute('aria-pressed', String(night));
}
async function show(p: typeof place) {
  place = p; const mine = ++turnNo; for (const b of $('list').children) b.setAttribute('aria-pressed', String(b.textContent === p.id)); $('name').textContent = p.id; $('text').textContent = p.text; $('wait').hidden = false; $('wait').textContent = 'Загружаю…';
  try {
    const all = await Promise.all(p.names.map(get)); if (mine !== turnNo) return;
    if (now) scene.remove(now); now = new THREE.Group(); const many = p.names.length > 2, o0 = { lat: 52.408274, lon: 16.933602 };
    for (const { o, mark } of all) { o.position.set(many ? (mark.lon - o0.lon) * 67917 : 0, 0, many ? -(mark.lat - o0.lat) * 111250 : 0); now.add(o); mark.move?.(o, 0, night ? 1 : 0); if (!mark.move) shine(o, night ? 1 : 0); }
    scene.add(now); cam.position.set(...p.eye); turn.target.set(...p.to); turn.minDistance = 8; turn.maxDistance = many ? 2600 : 520; const R = many ? 900 : p.names[0].startsWith('Stadion') ? 170 : 130;
    Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 8 }); sun.shadow.camera.updateProjectionMatrix(); { const a = Math.atan2(p.eye[2] - p.to[2], p.eye[0] - p.to[0]) + .7; sun.position.set(p.to[0] + Math.cos(a) * R * 1.7, R * 1.9, p.to[2] + Math.sin(a) * R * 1.7); } sun.target.position.set(p.to[0], 0, p.to[2]); light(); $('wait').hidden = true;
  } catch (e) { console.error(e); if (mine === turnNo) $('wait').textContent = 'Модель не загрузилась. Обновите страницу.'; }
}
$('list').append(...PLACES.map((p) => { const b = document.createElement('button'); b.textContent = p.id; b.onclick = () => void show(p); return b; }));
$('light').onclick = () => { night = !night; light(); void show2(); };
async function show2() { for (const { o, mark } of await Promise.all(place.names.map(get))) mark.move?.(o, 0, night ? 1 : 0); }
function size() { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 66 : 48; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); want(TILES, SLATE); void loadMaterials().catch((e) => console.warn(e)); void show(PLACES[0]);
r.setAnimationLoop(() => { sendLayers(r); turn.update(); cam.position.y = Math.max(cam.position.y, 1.2); r.render(scene, cam); });
Object.assign(window, { go: (i: number) => show(PLACES[i]), still: () => { turn.autoRotate = false; } });
