// A bench for the models, without the map: open /models.html with npm run dev. Used by tools/poznan/shoot.mjs.
import * as THREE from 'three';
const list: any[] = (await Promise.all(Object.values(import.meta.glob('../../src/landmarks/poznan/{stare,nowe,mosty2}.ts')).map((f: any) => f()))).flatMap((m: any) => m.default);
const canvas = document.getElementById('c') as HTMLCanvasElement, r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.5; r.shadowMap.enabled = true;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .5, 3000), sun = new THREE.DirectionalLight(0xfff0d8, 4.2), sky = new THREE.HemisphereLight(0xbcd3ee, 0x9a9083, 1.6);
scene.background = new THREE.Color(0xa9c2dc); scene.add(sun, sun.target, sky);
const ground = new THREE.Mesh(new THREE.CircleGeometry(900, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa39e94, roughness: 1 })); ground.receiveShadow = true; scene.add(ground);
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 900 }); sun.shadow.bias = -.0006;
{ const up = new THREE.Scene(); up.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ float h = normalize(p).y; gl_FragColor = vec4(mix(vec3(.62,.58,.52), mix(vec3(.95,.93,.9), vec3(.35,.55,.85), smoothstep(.0,.7,h)), smoothstep(-.05,.03,h)) * 1.1, 1.); }' }))); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(up).texture; }
let now: THREE.Object3D | null = null;
async function show(names: string[]) {
  if (now) scene.remove(now); now = new THREE.Group(); const info: object[] = [];
  for (const n of names) { const m = list.find((l) => l.name === n)!, k = m.late ? await m.late.load() : m, t = performance.now(), o = k.build(); o.rotation.y = -((m.look ?? 0) * Math.PI) / 180; now.add(o); k.move?.(o, 0, 0); let tris = 0, draws = 0; o.traverse((q) => { const g = (q as THREE.Mesh).geometry; if (g) { tris += (g.index?.count ?? g.attributes.position.count) / 3; draws++; } }); info.push({ n, tris, draws, ms: Math.round(performance.now() - t) }); }
  scene.add(now); return info;
}
/** Eye and target in metres: x east, y up, z south. */
function shot(w: number, h: number, e: number[], t: number[], fov = 45, light = [-160, 200, 190]) {
  r.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(e[0], e[1], e[2]); cam.lookAt(t[0], t[1], t[2]);
  sun.position.set(t[0] + light[0], light[1], t[2] + light[2]); sun.target.position.set(t[0], 0, t[2]); r.render(scene, cam);
}
(window as any).at = (n: string) => { const m = list.find((l) => l.name === n)!; return [m.lat, m.lon]; };
Object.assign(window, { show, shot, ready: true });
/** Where the walls of the shown model are at height y, as segments in world metres. */
(window as any).slice = (y: number) => { const out: number[][] = [], v = new THREE.Vector3(); now!.updateMatrixWorld(true); now!.traverse((q) => { const g = (q as THREE.Mesh).geometry; if (!g) return; const p = g.attributes.position, n = g.index?.count ?? p.count; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map((j) => v.fromBufferAttribute(p, g.index ? g.index.getX(i + j) : i + j).applyMatrix4(q.matrixWorld).toArray()), c: number[] = []; for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if ((a[1] > y) !== (b[1] > y)) { const f = (y - a[1]) / (b[1] - a[1]); c.push(a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f); } } if (c.length === 4) out.push(c); } }); return out; };
