// A small island with the places Minh has worked. The page sets window.view, this draws it.
// If WebGL or the library is missing, the page still works on its plain sea colour.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const canvas = document.querySelector('.scene canvas'), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const gl = new T.WebGLRenderer({canvas, antialias: true, alpha: true});
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
gl.shadowMap.autoUpdate = false;

const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 120);
const sky = new T.HemisphereLight(), sun = new T.DirectionalLight();
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40});
scene.add(sky, sun);

const mat = (color, more) => new T.MeshStandardMaterial({color, roughness: .95, flatShading: true, ...more});
const M = {
  shallow: new T.MeshBasicMaterial(), sand: mat('#e6dcc4'), grass: mat('#7fa883'), rock: mat('#8b9a95'), snow: mat('#f7faf9'),
  wall: mat('#f4f6f4'), road: mat('#d9d6c8'), pine: mat('#3f7058'), pine2: mat('#558668'), trunk: mat('#7b5d47'),
  health: mat('#0f7a63'), learn: mat('#2f5fb3'), roof: mat('#cf8a45'), pick: mat('#f08a24', {emissive: '#f08a24', emissiveIntensity: .35}),
  glass: mat('#8fb4bd', {emissive: '#ffc46b', emissiveIntensity: 0}), link: new T.MeshBasicMaterial({color: '#ffffff', transparent: true}),
};
function add(geo, m, x = 0, y = 0, z = 0, to = scene) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  to.add(o); return o;
}
const box = (w, h, d, m, x, y, z, to) => add(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z, to);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ground
const edge = a => 1 + .07 * Math.sin(a * 2 + .6) + .05 * Math.sin(a * 3 + 2) + .03 * Math.sin(a * 5);
const RX = 5.5, RZ = 4.3;
function land(k, h, y, m) {
  const pts = Array.from({length: 44}, (_, i) => {
    const a = i / 44 * Math.PI * 2, r = edge(a) * k;
    return new T.Vector2(Math.cos(a) * RX * r, Math.sin(a) * RZ * r);
  });
  const g = new T.ExtrudeGeometry(new T.Shape(pts), {depth: h, bevelEnabled: h > .1, bevelSize: .1, bevelThickness: .08, bevelSegments: 2});
  g.rotateX(-Math.PI / 2);
  return add(g, m, 0, y, 0);
}
const shallow = land(1.17, .01, -.5, M.shallow); shallow.castShadow = false; shallow.receiveShadow = false;
land(1.05, .16, -.46, M.sand);
land(.97, .3, -.38, M.grass);
const inside = (x, z, k = .86) => Math.hypot(x / RX, z / RZ) < edge(Math.atan2(-z / RZ, x / RX)) * k;

// mountains at the back
for (const [x, z, r, h] of [[-2.5, -2.4, 1.25, 2.1], [-3.5, -1.5, .95, 1.35], [-1.35, -2.9, .85, 1.2]]) {
  const g = new T.ConeGeometry(r, h, 7), o = add(g, M.rock, x, h / 2 - .05, z); o.rotation.y = x;
  const c = add(new T.ConeGeometry(r * .36, h * .36, 7), M.snow, x, h * .83 - .03, z); c.rotation.y = x;
}

// a prism with a pitched roof, running along z
function gable(w, h, d) {
  const g = new T.ExtrudeGeometry(new T.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(p => new T.Vector2(...p))), {depth: d, bevelEnabled: false});
  g.translate(0, 0, -d / 2); return g;
}

// hospital
const H = new T.Group(); H.position.set(-2.6, 0, 1.15); H.rotation.y = .22; scene.add(H);
box(1.9, 1.15, .8, M.wall, 0, 0, -.25, H); box(1.96, .09, .86, M.health, 0, 1.15, -.25, H);
box(.8, .62, .9, M.wall, .62, 0, .45, H); box(.86, .08, .96, M.health, .62, .62, .45, H);
box(.62, 1.6, .62, M.wall, -.7, 0, -.35, H); box(.68, .09, .68, M.health, -.7, 1.6, -.35, H);
for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) box(.17, .17, .02, M.glass, -.22 + c * .25, .2 + r * .32, .16, H);
for (let r = 0; r < 4; r++) for (const x of [-.84, -.58]) box(.15, .17, .02, M.glass, x, .22 + r * .34, r < 3 ? .16 : -.03, H);
for (const x of [.4, .62, .84]) box(.14, .24, .02, M.glass, x, .16, .91, H);
add(new T.CylinderGeometry(.3, .3, .03, 24), M.wall, .42, 1.26, -.25, H);
for (const [w, d, x] of [[.05, .28, -.09], [.05, .28, .09], [.18, .05, 0]]) box(w, .02, d, M.health, .42 + x, 1.27, -.25, H);

// campus
const U = new T.Group(); U.position.set(.75, 0, -1.75); U.rotation.y = -.12; scene.add(U);
box(2.1, .62, .8, M.wall, 0, 0, 0, U);
const hall = add(gable(.98, .42, 2.24), M.learn, 0, .62, 0, U); hall.rotation.y = Math.PI / 2;
for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) box(.16, .28, .02, M.glass, -.85 + i * .34, .17, .41, U);
box(.5, .06, .3, M.wall, 0, 0, .55, U); for (const x of [-.2, 0, .2]) add(new T.CylinderGeometry(.035, .035, .58, 8), M.wall, x, .32, .6, U);
box(.52, .06, .32, M.learn, 0, .6, .56, U);
box(.4, 1.5, .4, M.wall, 1.3, 0, -.05, U); const cap = add(new T.ConeGeometry(.36, .5, 4), M.learn, 1.3, 1.75, -.05, U); cap.rotation.y = Math.PI / 4;
const face = add(new T.CylinderGeometry(.12, .12, .02, 20), M.glass, 1.3, 1.22, .16, U); face.rotation.x = Math.PI / 2;

// twenty barns
const F = new T.Group(); F.position.set(2.25, 0, 1.2); F.rotation.y = -.16; scene.add(F);
const barns = Array.from({length: 20}, (_, i) => {
  const b = new T.Group(); b.position.set((i % 10 - 4.5) * .37, 0, i < 10 ? -.62 : .62); F.add(b);
  box(.24, .15, .98, M.wall, 0, 0, 0, b); b.top = add(gable(.3, .14, 1.04), M.roof, 0, .15, 0, b);
  return b;
});

// roads between them
function strip(pts, w, m, y) {
  const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), g = new T.TubeGeometry(c, 40, w, 6);
  g.scale(1, .06, 1); const o = add(g, m, 0, y, 0); o.castShadow = false; return c;
}
const roads = [strip([[-1.7, 1.9], [-.6, 1.5], [-.1, .4], [.6, -.9]], .1, M.road, .005), strip([[-.6, 1.5], [.1, 1.1], [.35, 1.15]], .1, M.road, .005), strip([[-.1, .4], [2, .05], [4, .2]], .08, M.road, .005)];
const roadPts = roads.flatMap(c => c.getPoints(24));

// firs, kept clear of buildings and roads
const spots = [];
for (let n = 0; spots.length < 95 && n < 4000; n++) {
  const x = (rnd() * 2 - 1) * RX, z = (rnd() * 2 - 1) * RZ;
  if (!inside(x, z) || Math.hypot(x + 2.5, z - 1.1) < 1.55 || Math.hypot((x - .95) / 1.8, (z + 1.65) / .95) < 1 || Math.hypot((x - 2.25) / 2.35, (z - 1.2) / 1.5) < 1) continue;
  if (roadPts.some(p => Math.hypot(p.x - x, p.z - z) < .28) || spots.some(p => Math.hypot(p[0] - x, p[1] - z) < .24)) continue;
  spots.push([x, z, .7 + rnd() * .65]);
}
const at = new T.Object3D();
for (const [geo, m, y] of [[new T.CylinderGeometry(.025, .035, .16, 5), M.trunk, .08], [new T.ConeGeometry(.17, .34, 6), M.pine, .28], [new T.ConeGeometry(.125, .3, 6), M.pine2, .45]]) {
  const t = new T.InstancedMesh(geo, m, spots.length); t.castShadow = t.receiveShadow = true;
  spots.forEach(([x, z, k], i) => { at.position.set(x, y * k, z); at.scale.setScalar(k); at.rotation.y = i; at.updateMatrix(); t.setMatrixAt(i, at.matrix); });
  scene.add(t);
}

// a ferry on its way round
const ferry = new T.Group(); scene.add(ferry);
box(.9, .14, .3, M.wall, 0, 0, 0, ferry); box(.92, .04, .32, M.learn, 0, .03, 0, ferry);
box(.6, .13, .22, M.wall, 0, .14, 0, ferry); box(.2, .1, .16, M.wall, .1, .27, 0, ferry); box(.5, .05, .23, M.glass, 0, .18, 0, ferry);
ferry.traverse(o => { o.castShadow = false; });

// Skills: the lines that join the places up
const ends = [[-2.5, 1.8, .9], [.9, 1.3, -1.7], [2.3, .5, 1.2]].map(p => new T.Vector3(...p));
const arcs = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => {
  const mid = ends[a].clone().lerp(ends[b], .5); mid.y += 1.9;
  const c = new T.QuadraticBezierCurve3(ends[a], mid, ends[b]), g = new T.TubeGeometry(c, 48, .022, 6);
  const tube = add(g, M.link); tube.castShadow = false;
  const dot = add(new T.SphereGeometry(.075, 12, 10), M.link); dot.castShadow = false;
  return {c, g, dot};
});

// light by the hour in Victoria
const LIGHT = {
  day: {sky: ['#ffffff', '#9fc2b4', 1.75], sun: ['#fff4e0', 2.5, [-6, 11, 7]], shallow: '#c3e1de', glass: 0, link: '#ffffff'},
  dusk: {sky: ['#ffe3d6', '#a07f86', 1.35], sun: ['#ffb27a', 2.7, [-10, 5, 5]], shallow: '#f3c9b4', glass: .55, link: '#ffffff'},
  night: {sky: ['#7f9cc8', '#22344c', 1.25], sun: ['#a9c4ee', 1.1, [5, 10, 5]], shallow: '#203a55', glass: 1, link: '#ffd899'},
};
function relight() {
  const l = LIGHT[root.dataset.light] || LIGHT.day;
  sky.color.set(l.sky[0]); sky.groundColor.set(l.sky[1]); sky.intensity = l.sky[2];
  sun.color.set(l.sun[0]); sun.intensity = l.sun[1]; sun.position.set(...l.sun[2]);
  M.shallow.color.set(l.shallow); M.glass.emissiveIntensity = l.glass; M.link.color.set(l.link);
  gl.shadowMap.needsUpdate = true; wake();
}
new MutationObserver(relight).observe(root, {attributeFilter: ['data-light']});

// camera: look-at x y z, turn, tilt, distance, link strength
const VIEWS = {home: [.1, 1.75, 0, .32, .62, 31], hospital: [-2.4, 2.1, .9, -.25, .42, 14], campus: [.95, 1.8, -1.6, .35, .4, 14], barns: [2.25, 2.15, 1.1, .5, .66, 15.5]};
const aim = () => [...(VIEWS[view.place] || VIEWS.home), view.links ? 1 : 0];
let x = still.matches ? aim() : [0, 1.6, 0, -.75, .95, 36, 0], v = x.map(() => 0);
let turn = 0, spin = 0, held = null, place = view.place, lift = barns.map(() => 0);
const wideEnough = () => Math.max(1, .92 / cam.aspect);

canvas.addEventListener('pointerdown', e => { held = {id: e.pointerId, x: e.clientX, t: e.timeStamp}; spin = 0; canvas.setPointerCapture(e.pointerId); wake(); });
canvas.addEventListener('pointermove', e => {
  if (!held || e.pointerId !== held.id) return;
  const dx = (e.clientX - held.x) * -.007, dt = Math.max(1, e.timeStamp - held.t) / 1000;
  turn += dx; spin = spin * .4 + dx / dt * .6; held.x = e.clientX; held.t = e.timeStamp; wake();
});
const drop = e => { if (held && e.timeStamp - held.t > 80 || still.matches) spin = 0; held = null; };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);

const pins = document.querySelector('.pins');
const tags = [...pins.children].map(el => ({el, at: {hospital: [-2.75, 1.85, .95], campus: [1.95, 2.1, -1.9], barns: [3.7, .3, 1]}[el.dataset.pin]}));
const V = new T.Vector3();
let W = 0, HH = 0, last = 0, seen = true, idle = 0;
function size() {
  W = canvas.clientWidth; HH = canvas.clientHeight;
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, HH, false);
  cam.aspect = W / HH; cam.updateProjectionMatrix(); wake();
}
const wake = () => { idle = 0; };

function frame(now) {
  requestAnimationFrame(frame);
  if (!seen || document.hidden) { last = now; return; }
  const dt = Math.min((now - last) / 1000, 1 / 20);
  // once the camera rests only the ferry moves, so half the frames are enough
  if (idle > 20 && (still.matches || now - last < 30)) { if (still.matches) { last = now; check(); } return; }
  last = now;

  const to = aim();
  if (view.place !== place) { place = view.place; idle = 0; }
  if (place !== 'home' && !held) { turn += -turn * Math.min(1, dt * 5); spin = 0; }
  let far = 0;
  for (let s = 0; s < 4; s++) for (let i = 0; i < x.length; i++) {
    // critically damped, so a new place takes over from the current speed
    const w = still.matches ? 0 : 5.2, h = dt / 4;
    if (!w) { x[i] = to[i]; continue; }
    v[i] += (w * w * (to[i] - x[i]) - 2 * w * v[i]) * h; x[i] += v[i] * h;
  }
  for (let i = 0; i < x.length; i++) far = Math.max(far, Math.abs(to[i] - x[i]));
  if (!held) { turn += spin * dt; spin *= Math.exp(-3.2 * dt); }

  barns.forEach((b, i) => {
    const up = view.place === 'barns' && i + 1 === view.barn ? 1 : 0, d = up - lift[i];
    if (Math.abs(d) > .002) { lift[i] = still.matches ? up : lift[i] + d * Math.min(1, dt * 14); b.position.y = lift[i] * .34; b.top.material = up ? M.pick : M.roof; gl.shadowMap.needsUpdate = true; far = 1; }
  });

  const a = x[3] + turn, r = x[5] * wideEnough();
  cam.position.set(x[0] + Math.sin(a) * Math.cos(x[4]) * r, x[1] + Math.sin(x[4]) * r, x[2] + Math.cos(a) * Math.cos(x[4]) * r);
  cam.lookAt(x[0], x[1], x[2]);

  const f = still.matches ? 2.2 : now / 26000 + 1.2;
  ferry.position.set(Math.cos(f) * 7.3, -.5, Math.sin(f) * 6); ferry.rotation.y = -Math.atan2(Math.cos(f) * 6, -Math.sin(f) * 7.3);

  M.link.opacity = x[6];
  arcs.forEach(({c, g, dot}, i) => {
    g.setDrawRange(0, Math.floor(g.index.count / 36 * Math.min(1, Math.max(0, x[6])) ) * 36);
    c.getPoint(still.matches ? .5 : (now / 2600 + i / 3) % 1, dot.position); dot.visible = x[6] > .6;
  });

  gl.render(scene, cam);
  const show = view.place === 'home' && !view.links && far < 1.2;
  pins.classList.toggle('on', show);
  if (show) tags.forEach(({el, at}) => {
    V.set(...at).project(cam);
    el.style.transform = `translate(${((V.x + 1) / 2 * W - el.offsetWidth / 2).toFixed(1)}px,${((1 - V.y) / 2 * HH - 56).toFixed(1)}px)`;
  });
  idle = far < .01 && Math.abs(spin) < .01 && !held ? idle + 1 : 0;
}
let was = '';
function check() { const k = view.place + view.links + view.barn; if (k !== was) { was = k; wake(); } }

new ResizeObserver(size).observe(canvas);
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(canvas);
size(); relight(); sun.target.position.set(0, 0, 0); gl.shadowMap.needsUpdate = true;
requestAnimationFrame(t => { last = t; canvas.classList.add('on'); frame(t); });
