/* Made by tools/one-phone-screens.js from public/games/tvarch.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvarch. Change it there. */
(() => {
// Archery: points and names
/*
 * TV: an open range with a real 10-ring target (three.js), seen from behind your bow; hold to draw
 * and the view zooms in like a scope, the sight sways a little, let go and the arrow flies away from
 * you up the middle and sticks. Wind flags show the wind. Phones: hold the big button to draw, slide
 * your finger (or tilt the phone) to move the sight, let go to shoot. The server scores every arrow.
 */
const { esc } = L;
const K = SwingKit;
const { paint, clamp, colOf } = K;
const { playerName } = L;
const RING = 0.061,
  FACE = 0.61,
  TY = 1.3,
  EYE = [0, 1.55, 0];
const say = a => (!a ? '' : a.X ? 'X! 10' : a.v === 0 ? 'Miss' : String(a.v));

addStyles(`
/* Archery: how the TV and the phones look */
.artv {
  position: absolute;
  inset: 0;
  background: #8fd3ff;
  overflow: hidden;
  font-family: inherit;
}
.artv canvas.arcv {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.arhud {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.arload {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 44px;
  font-weight: 900;
  color: #13301a;
}
.arban {
  position: absolute;
  left: 0;
  top: 40px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 70px 12px 36px;
  background: linear-gradient(#3f8f3a, #1d5a22);
  color: #fff;
  clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
  box-shadow: 0 6px 0 rgba(0, 0, 0, 0.25);
  animation: arin 0.35s both;
}
.arban .av {
  width: 70px;
  height: 70px;
  flex: none;
  overflow: hidden;
  display: grid;
}
.arban .av > * {
  width: 100% !important;
  height: 100% !important;
}
.arban b {
  font-size: 44px;
  font-weight: 900;
}
.arban span {
  font-size: 24px;
  font-weight: 700;
  opacity: 0.88;
  display: block;
}
.arqv {
  display: flex;
  gap: 8px;
  margin-left: 10px;
}
.arqv i {
  width: 10px;
  height: 62px;
  border-radius: 5px;
  background: linear-gradient(#fff 0 18%, var(--pc) 18% 30%, #c9a36b 30%);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.25);
}
.arqv i.used {
  opacity: 0.18;
}
.arboard {
  position: absolute;
  right: 28px;
  top: 30px;
  min-width: 330px;
  background: rgba(250, 255, 244, 0.95);
  border-radius: 22px;
  padding: 12px 16px;
  color: #13301a;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}
.arboard h3 {
  margin: 0 0 6px;
  font-size: 20px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #2f7a2c;
}
.arboard div {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 8px;
  border-radius: 12px;
  font-size: 26px;
  font-weight: 900;
}
.arboard div.cur {
  background: color-mix(in srgb, var(--pc) 25%, transparent);
}
.arboard .av {
  width: 42px !important;
  height: 42px !important;
  flex: none;
  overflow: hidden;
  display: grid;
}
.arboard .av > * {
  width: 100% !important;
  height: 100% !important;
}
.arboard div b {
  margin-left: auto;
  font-size: 32px;
}
.arwind {
  position: absolute;
  left: 50%;
  top: 30px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 26px;
  border-radius: 999px;
  background: rgba(19, 48, 26, 0.88);
  color: #fff;
  font-size: 30px;
  font-weight: 900;
  box-shadow: 0 6px 0 rgba(0, 0, 0, 0.2);
}
.arwind small {
  font-size: 18px;
  opacity: 0.75;
  letter-spacing: 0.1em;
}
.arwind em {
  font-style: normal;
  font-size: 40px;
  line-height: 1;
  display: inline-block;
  color: #9be37a;
}
.arfig {
  position: absolute;
  left: 30px;
  bottom: 0;
  width: 330px;
  height: 470px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  filter: drop-shadow(0 14px 14px rgba(0, 0, 0, 0.35));
}
.arfig .fig {
  width: 100%;
  height: 100%;
}
.arprompt {
  position: absolute;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px 36px 14px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.95);
  color: #13301a;
  font-size: 30px;
  font-weight: 900;
  box-shadow: 0 8px 0 rgba(0, 0, 0, 0.25);
  white-space: nowrap;
}
.arprompt .ph {
  width: 50px;
  height: 76px;
  border-radius: 12px;
  background: #13301a;
  position: relative;
  flex: none;
}
.arprompt .ph:after {
  content: '';
  position: absolute;
  inset: 8px 6px 16px;
  border-radius: 5px;
  background: #7bc74d;
}
.arprompt.go {
  background: #ffc1da;
}
.ardraw {
  width: 220px;
  height: 18px;
  border-radius: 9px;
  background: #e3eadf;
  overflow: hidden;
}
.ardraw i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #7bc74d, #2f7a2c);
  border-radius: 9px;
}
.arpop {
  position: absolute;
  left: 50%;
  top: 82%;
  transform: translate(-50%, -50%);
  font-size: 170px;
  font-weight: 900;
  color: #ffc1da;
  -webkit-text-stroke: 9px #13301a;
  paint-order: stroke fill;
  text-shadow: 0 10px 0 rgba(0, 0, 0, 0.3);
  white-space: nowrap;
  animation: arpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.arpop.small {
  font-size: 120px;
  color: #fff;
}
.arpop.miss {
  color: #c7cfd6;
  font-size: 110px;
}
.arpop.x {
  color: #ff5f6d;
}
.artally {
  position: absolute;
  left: 50%;
  bottom: 36px;
  transform: translateX(-50%);
  display: flex;
  gap: 14px;
  align-items: stretch;
  background: rgba(250, 255, 244, 0.96);
  border-radius: 24px;
  padding: 14px 18px;
  color: #13301a;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
  animation: arup 0.4s both;
}
.artally span {
  min-width: 120px;
  text-align: center;
  border-radius: 14px;
  background: #e3eadf;
  padding: 8px 10px;
  font-size: 40px;
  font-weight: 900;
}
.artally span small {
  display: block;
  font-size: 16px;
  opacity: 0.7;
}
.artally b {
  min-width: 150px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #13301a;
  color: #fff;
  font-size: 46px;
  font-weight: 900;
}
.arsetup {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 36px 70px;
  border-radius: 40px;
  background: rgba(250, 255, 244, 0.95);
  color: #13301a;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
  animation: arup2 0.45s both;
}
.arsetup h1 {
  font-size: 96px;
  margin: 0;
  font-weight: 900;
  color: #2f7a2c;
  -webkit-text-stroke: 3px #fff;
}
.arsetup p {
  font-size: 30px;
  font-weight: 700;
  margin: 0;
  text-align: center;
}
.arsetup .ppl {
  display: flex;
  gap: 16px;
}
.arsetup .ppl .fig {
  width: 110px;
  height: 150px;
}
.arsetup .ppl div {
  text-align: center;
  font-weight: 900;
  font-size: 22px;
}
@keyframes arin {
  from {
    transform: translateX(-110%);
  }
}
@keyframes arup {
  from {
    transform: translate(-50%, 60px);
    opacity: 0;
  }
}
@keyframes arup2 {
  from {
    transform: translate(-50%, -40%);
    opacity: 0;
  }
}
@keyframes arpop {
  from {
    transform: translate(-50%, -50%) scale(0.3);
    opacity: 0;
  }
}

.arc {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  user-select: none;
  -webkit-user-select: none;
}
.arhd {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.arhd b {
  font-size: 24px;
  font-weight: 900;
}
.arhd span {
  font-size: 15px;
  font-weight: 800;
  opacity: 0.7;
}
.arsight {
  position: relative;
  flex: 1.15;
  min-height: 190px;
  border-radius: 20px;
  overflow: hidden;
  background: #bfe6a8;
}
.arsight canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.arsight small {
  position: absolute;
  left: 0;
  right: 0;
  top: 6px;
  text-align: center;
  color: #13301a;
  font-size: 14px;
  font-weight: 900;
}
.arpad {
  position: relative;
  flex: 1;
  min-height: 200px;
  border-radius: 26px;
  background: linear-gradient(#7bc74d, #2f7a2c);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  touch-action: none;
  box-shadow: 0 7px 0 #1d5a22;
  text-align: center;
}
.arpad b {
  font-size: 34px;
  font-weight: 900;
  letter-spacing: 1px;
}
.arpad span {
  font-size: 15px;
  font-weight: 800;
  opacity: 0.92;
  padding: 0 14px;
}
.arpad.dn {
  background: linear-gradient(#ffd84a, #f5b800);
  color: #3a2a00;
  box-shadow: 0 3px 0 #a87d00;
  transform: translateY(4px);
}
.arpad .meter {
  --d: 0;
  position: relative;
  width: min(46%, 150px);
  aspect-ratio: 1;
  border-radius: 50%;
  margin-bottom: 12px;
  background: conic-gradient(#fff calc(var(--d) * 360deg), rgba(255, 255, 255, 0.28) 0);
  display: grid;
  place-items: center;
}
.arpad .meter svg {
  width: 80%;
  height: 80%;
  border-radius: 50%;
  background: #d63c82;
}
.arpad .meter .string,
.arpad .meter .bolt {
  transition: none;
}
.arpad.full .meter {
  animation: arfull 0.5s ease-in-out infinite alternate;
}
@keyframes arfull {
  to {
    transform: scale(1.07);
  }
}
.arres {
  width: 150px;
  margin: 0 auto 6px;
}
.arlist {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 340px;
  margin-top: 8px;
}
.arlist div {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 17px;
}
.arlist div b {
  margin-left: auto;
}
.arlist .av {
  width: 30px;
  height: 30px;
}
`);
// Archery: the target
/* the target face */
function faceCanvas(n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d'),
    k = n / 2 / FACE;
  x.translate(n / 2, n / 2);
  const cols = [
    '#f4f4f0',
    '#f4f4f0',
    '#1d1d1f',
    '#1d1d1f',
    '#2a9ad8',
    '#2a9ad8',
    '#e5322b',
    '#e5322b',
    '#ffd23a',
    '#ffd23a',
  ];
  for (let i = 0; i < 10; i++) {
    x.fillStyle = cols[i];
    x.beginPath();
    x.arc(0, 0, (10 - i) * RING * k, 0, 7);
    x.fill();
    x.strokeStyle = i === 2 || i === 3 ? 'rgba(255,255,255,.65)' : 'rgba(0,0,0,.45)';
    x.lineWidth = Math.max(1, n / 500);
    x.stroke();
  }
  x.strokeStyle = 'rgba(0,0,0,.5)';
  x.beginPath();
  x.arc(0, 0, (RING / 2) * k, 0, 7);
  x.stroke();
  x.beginPath();
  x.moveTo(-6, 0);
  x.lineTo(6, 0);
  x.moveTo(0, -6);
  x.lineTo(0, 6);
  x.stroke();
  return c;
}

// Archery: the grass, the straw and the stands
/* the TV */
let W = null;

if (!window.CrowdReactions && !document.getElementById('gncrjs')) {
  const q = document.createElement('script');
  q.id = 'gncrjs';
  q.src =
    ((document.currentScript && document.currentScript.src) || './').replace(/[^/]*$/, '') + 'gncrowd.js?v=1';
  document.head.appendChild(q);
}
function build(el, T) {
  const cv = el.querySelector('canvas.arcv');
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.05;
  const scene = Object.assign(new T.Scene(), { skipUnready: true }),
    C = K.canvasTex;
  scene.background = C(T, 4, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#4aa8ff');
    g.addColorStop(0.6, '#a9ddff');
    g.addColorStop(1, '#e8f7ff');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  });
  scene.fog = new T.Fog('#cdeeff', 40, 160);
  const SCN1 = window.SceneryPainter ? SceneryPainter : null;
  if (SCN1) {
    SCN1.sky(T, scene, { r: 260, seed: 5, clouds: 10, turn: 0.5 });
    scene.fog.near = 90;
    scene.fog.far = 420;
  }
  const cam = new T.PerspectiveCamera(30, 16 / 9, 0.05, 300);
  scene.add(new T.HemisphereLight('#ffffff', '#4a7a3a', 1.4));
  {
    const fl = new T.PointLight('#fff1e0', 0, 3.2, 1);
    scene.add(fl);
    scene.userData.fill = fl;
  } // light on the archer's face beside the target
  const sun = new T.DirectionalLight('#fff4dc', 2.2);
  sun.position.set(-8, 20, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 80 });
  scene.add(sun, sun.target);
  if (!L.onePhone) {
    try {
      window.finishLook?.(T, R, scene, { ds: 1.4, env: 0.16, hm: 1, cast: 1 });
    } catch (e) {
      console.warn('gfin', e);
    }
  }
  const grass = C(
    T,
    256,
    256,
    (x, w, h) => {
      x.fillStyle = '#5fb04a';
      x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,.07)';
      x.fillRect(0, 0, w / 2, h);
      for (let i = 0; i < 900; i++) {
        x.fillStyle = `rgba(${Math.random() < 0.5 ? '30,80,20' : '170,230,120'},.12)`;
        x.fillRect(Math.random() * w, Math.random() * h, 2, 3);
      }
    },
    true,
  );
  grass.repeat.set(30, 60);
  const ground = new T.Mesh(new T.PlaneGeometry(120, 240), new T.MeshStandardMaterial({ map: grass, roughness: 1 }));
  groundLight(T, groundPicture(T), ground.material, 19, 0.75);
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -60;
  ground.receiveShadow = true;
  scene.add(ground);
  // shooting line, distance markers
  const line = new T.Mesh(new T.PlaneGeometry(6, 0.08), new T.MeshBasicMaterial({ color: '#ffffff' }));
  line.rotation.x = -Math.PI / 2;
  line.position.set(0, 0.01, -0.3);
  scene.add(line);
  // trees and hills either side
  const trunkM = new T.MeshStandardMaterial({ color: '#7a5230', roughness: 0.9 }),
    leafM = [
      new T.MeshStandardMaterial({ color: '#2f8a3a', roughness: 0.9 }),
      new T.MeshStandardMaterial({ color: '#3ea04a', roughness: 0.9 }),
      new T.MeshStandardMaterial({ color: '#26743a', roughness: 0.9 }),
    ];
  const rnd = L.randomFrom(7);
  const scT = [];
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1,
      x = side * (7 + rnd() * 22),
      z = -2 - rnd() * 90,
      h = 3 + rnd() * 4;
    if (SCN1) {
      const pine = rnd() < 0.34;
      rnd();
      scT.push({ x, z, h: h * (pine ? 1.35 : 1.12), k: pine ? 2 : i % 5 === 1 ? 1 : 0 });
      (scene.userData.gfB || (scene.userData.gfB = [])).push([x, z, h * 0.42]);
      continue;
    }
    const tr = new T.Group();
    const t = new T.Mesh(new T.CylinderGeometry(0.15, 0.22, h * 0.4, 8), trunkM);
    t.position.y = h * 0.2;
    tr.add(t);
    const l = new T.Mesh(
      rnd() < 0.5 ? new T.ConeGeometry(h * 0.32, h * 0.8, 10) : new T.SphereGeometry(h * 0.3, 12, 10),
      leafM[i % 3],
    );
    l.position.y = h * 0.62;
    l.castShadow = true;
    tr.add(l);
    tr.position.set(x, 0, z);
    scene.add(tr);
    (scene.userData.gfB || (scene.userData.gfB = [])).push([x, z, h * 0.42]);
  }
  if (!L.onePhone) {
    attempt(() => window.finishLook?.blobs(T, scene, scene.userData.gfB, [0.8, -0.6], 0.5));
  }
  if (SCN1) {
    for (let i = 0; i < 46; i++) {
      const a = (i / 45) * 2 - 1;
      scT.push({
        x: a * 62 + rnd() * 2,
        z: -96 - rnd() * 14 - Math.abs(a) * 4,
        h: 6 + rnd() * 4,
        k: i % 4 === 1 ? 2 : i % 7 === 3 ? 1 : 0,
      });
    }
    SCN1.trees(T, scene, scT, { near: 30 });
    const bs = [],
      fl = [];
    for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1;
      bs.push([s * (5.4 + rnd() * 5), -5 - rnd() * 66, 0.5 + rnd() * 0.7]);
    }
    SCN1.bushes(T, scene, bs);
    for (let i = 0; i < 620; i++) {
      const s = rnd() < 0.5 ? 1 : -1;
      fl.push([s * (2.3 + rnd() * rnd() * 9), -1 - rnd() * 42, 0.8 + rnd() * 0.9]);
    }
    SCN1.flora(T, scene, fl, { flowers: 0.22 });
  }
  for (let i = 0; i < (SCN1 ? 0 : 6); i++) {
    const hill = new T.Mesh(
      new T.SphereGeometry(20 + i * 4, 24, 12),
      new T.MeshStandardMaterial({ color: i % 2 ? '#4f9a44' : '#5aa84c', roughness: 1 }),
    );
    hill.scale.y = 0.35;
    hill.position.set(-70 + i * 28, -4, -130 - (i % 3) * 10);
    scene.add(hill);
  }
  // the target: an A-frame stand, a straw boss and the face
  const tgt = new T.Group();
  scene.add(tgt);
  const straw = C(
    T,
    128,
    128,
    (x, w, h) => {
      x.fillStyle = '#d9b86a';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) {
        x.strokeStyle = `rgba(${Math.random() < 0.5 ? '140,100,40' : '250,230,160'},.5)`;
        x.beginPath();
        const a = Math.random() * w,
          b = Math.random() * h;
        x.moveTo(a, b);
        x.lineTo(a + Math.random() * 10 - 5, b + Math.random() * 10 - 5);
        x.stroke();
      }
    },
    true,
  );
  const boss = new T.Mesh(
    new T.CylinderGeometry(0.75, 0.75, 0.3, 48),
    new T.MeshStandardMaterial({ map: straw, roughness: 1 }),
  );
  boss.rotation.x = Math.PI / 2;
  boss.position.set(0, TY, 0);
  boss.castShadow = true;
  tgt.add(boss);
  const ftex = new T.CanvasTexture(faceCanvas(1024));
  ftex.colorSpace = T.SRGBColorSpace;
  ftex.anisotropy = R.capabilities.getMaxAnisotropy();
  const face = new T.Mesh(
    new T.CircleGeometry(FACE, 96),
    new T.MeshStandardMaterial({ map: ftex, roughness: 0.8, toneMapped: false }),
  );
  face.position.set(0, TY, 0.152);
  tgt.add(face);
  const legM = new T.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.8 });
  for (const s of [-1, 1]) {
    const leg = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.3, 8), legM);
    leg.position.set(s * 0.55, 1.05, -0.25);
    leg.rotation.z = s * 0.2;
    leg.rotation.x = 0.12;
    leg.castShadow = true;
    tgt.add(leg);
  }
  const back = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.2, 8), legM);
  back.position.set(0, 1.0, -0.75);
  back.rotation.x = -0.45;
  tgt.add(back);
  // wind flags
  const flags = [];
  for (const s of [-1, 1]) {
    const pole = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 4, 8), new T.MeshStandardMaterial({ color: '#f2f2f2' }));
    pole.position.y = 2;
    const fl = new T.Mesh(
      new T.PlaneGeometry(1, 0.6, 8, 1),
      new T.MeshStandardMaterial({ color: '#ff5f3a', side: T.DoubleSide, roughness: 0.7 }),
    );
    fl.geometry.translate(0.5, 0, 0);
    {
      const pa = fl.geometry.attributes.position;
      for (let v = 0; v < pa.count; v++) pa.setY(v, pa.getY(v) * (1 - pa.getX(v) * 0.9) + 0.3 * pa.getX(v) * 0.0);
      pa.needsUpdate = true;
      fl.userData.y0 = Float32Array.from(pa.array);
    }
    // pennant
    fl.position.y = 3.6;
    const g = new T.Group();
    g.add(pole, fl);
    scene.add(g);
    flags.push({ g, fl, s });
  }
  // the reticle on the target plane
  const ret = new T.Group(),
    flat = (color, order) =>
      Object.assign(new T.MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false }), {
        order,
      });
  const sightRim = flat('#ffffff', 6),
    sightM = flat('#F2559A', 7);
  const part = (geo, m, x, y, turn) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x || 0, y || 0, 0);
    o.rotation.z = turn || 0;
    o.renderOrder = m.order;
    ret.add(o);
  };
  part(new T.RingGeometry(0.066, 0.104, 48), sightRim);
  part(new T.RingGeometry(0.074, 0.096, 48), sightM);
  part(new T.CircleGeometry(0.02, 24), sightRim);
  part(new T.CircleGeometry(0.013, 24), sightM);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      x = Math.cos(a) * 0.15,
      y = Math.sin(a) * 0.15;
    part(new T.PlaneGeometry(0.1, 0.034), sightRim, x, y, a);
    part(new T.PlaneGeometry(0.086, 0.02), sightM, x, y, a);
  }
  scene.add(ret);
  // the bow, seen from behind at the bottom, and the nocked arrow
  const bow = new T.Group();
  const limbM = new T.MeshStandardMaterial({ color: '#5a3418', roughness: 0.5 }),
    gripM = new T.MeshStandardMaterial({ color: '#4FA3FF', roughness: 0.6 });
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(0, -0.5, -0.07),
    new T.Vector3(0, -0.42, 0.05),
    new T.Vector3(0, -0.24, -0.14),
    new T.Vector3(0, 0, -0.2),
    new T.Vector3(0, 0.24, -0.14),
    new T.Vector3(0, 0.42, 0.05),
    new T.Vector3(0, 0.5, -0.07),
  ]); // recurve
  limbM.color.set('#9a6233');
  limbM.roughness = 0.35;
  gripM.color.set('#F2559A');
  bow.add(new T.Mesh(new T.TubeGeometry(curve, 48, 0.019, 10), limbM));
  const grip = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.15, 14), gripM);
  grip.position.z = -0.2;
  bow.add(grip);
  for (const sy of [-1, 1]) {
    const tip = new T.Mesh(
      new T.SphereGeometry(0.024, 10, 8),
      new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3 }),
    );
    tip.position.set(0, 0.5 * sy, -0.07);
    bow.add(tip);
  }
  const strG = new T.BufferGeometry().setFromPoints([
    new T.Vector3(0, -0.42, 0.05),
    new T.Vector3(0, 0, 0.05),
    new T.Vector3(0, 0.42, 0.05),
  ]);
  const str = new T.Line(strG, new T.LineBasicMaterial({ color: '#f4f0e6' }));
  bow.add(str);
  scene.add(bow);
  W = {
    T,
    R,
    trail: K.ribbon(T, scene, { width: 0.05, points: 20, ref: 9 }),
    scene,
    cam,
    el,
    cv,
    tgt,
    face,
    ret,
    bow,
    str,
    sightM,
    gripM,
    flags,
    arrows: [],
    fly: null,
    seenK: 0,
    aim: { x: 0, y: 0 },
    aimV: { x: 0, y: 0 },
    draw: 0,
    drawOn: false,
    D: 20,
    wind: 0,
    fov: 30,
    fovT: 30,
    camP: new T.Vector3(0, 1.6, 0.35),
    camL: new T.Vector3(0, TY, -20),
    camT: null,
  };
  W.nock = arrowMesh(T, '#4FA3FF');
  scene.add(W.nock);
  W.F = K.figs(W);
  W.raf = requestAnimationFrame(loop);
  return W;
}

/*
 * Makes a repeated ground picture look like one big lawn (or one big dirt field): soft lighter, warmer places
 * and darker, cooler ones that never repeat with the picture, and fine blades close to the camera.
 * One small picture is laid over the ground twice, so it costs two look-ups and nothing else.
 */
function groundPicture(T) {
  const size = 256,
    c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = c.height = size;
  let seed = 9176;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  // red = the big soft places
  for (let i = 0; i < 70; i++) {
    const x = r() * size,
      y = r() * size,
      wide = 16 + r() * 38,
      light = i % 2;
    for (const dx of [-size, 0, size])
      for (const dy of [-size, 0, size]) {
        const soft = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, wide);
        soft.addColorStop(0, light ? 'rgba(255,128,128,.2)' : 'rgba(0,128,128,.2)');
        soft.addColorStop(1, light ? 'rgba(255,128,128,0)' : 'rgba(0,128,128,0)');
        g.fillStyle = soft;
        g.fillRect(x + dx - wide, y + dy - wide, wide * 2, wide * 2);
      }
  }
  // green = the blades
  const places = g.getImageData(0, 0, size, size);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 2400; i++) {
    const x = r() * size,
      y = r() * size,
      tall = 5 + r() * 10,
      v = (90 + r() * 80) | 0;
    g.strokeStyle = `rgb(${v},${v},${v})`;
    g.lineWidth = 1 + r() * 1.3;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 7, y - tall);
    g.stroke();
  }
  const blades = g.getImageData(0, 0, size, size);
  for (let i = 0; i < blades.data.length; i += 4) blades.data[i] = places.data[i];
  g.putImageData(blades, 0, 0);
  const picture = new T.CanvasTexture(c);
  picture.wrapS = picture.wrapT = T.RepeatWrapping;
  picture.anisotropy = 8;
  return picture;
}
// metres = how wide the soft places repeat, blades = how strong the fine blades are (0 for dirt)
function groundLight(T, picture, material, metres, blades) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = function (shader, renderer) {
    before?.call(this, shader, renderer);
    Object.assign(shader.uniforms, {
      groundPicture: { value: picture },
      groundWide: { value: 1 / metres },
      groundBlades: { value: blades },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 groundAt;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ngroundAt = (modelMatrix * vec4(transformed, 1.0)).xyz;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 groundAt; uniform sampler2D groundPicture; uniform float groundWide; uniform float groundBlades;',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          float place = texture2D(groundPicture, groundAt.xz * groundWide).r;
          float blade = texture2D(groundPicture, groundAt.xz * 0.55).g;
          diffuseColor.rgb *= mix(vec3(0.66, 0.78, 0.8), vec3(1.34, 1.2, 0.98), smoothstep(0.2, 0.8, place));
          diffuseColor.rgb *= 1.0 + (blade - 0.5) * groundBlades;
        }`,
      );
  };
  const key = material.customProgramCacheKey;
  material.customProgramCacheKey = function () {
    return `${key.call(this)}ground`;
  };
  material.needsUpdate = true;
}

// Archery: an arrow
function arrowMesh(T, col) {
  const g = new T.Group(),
    shaftM = new T.MeshStandardMaterial({ color: '#d8c39a', roughness: 0.5 }),
    fm = new T.MeshStandardMaterial({ color: col, side: T.DoubleSide, roughness: 0.6 });
  const shaft = new T.Mesh(new T.CylinderGeometry(0.0085, 0.0085, 0.72, 8), shaftM);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.36;
  g.add(shaft);
  const tip = new T.Mesh(
    new T.ConeGeometry(0.014, 0.05, 10),
    new T.MeshStandardMaterial({ color: '#b8bcc6', metalness: 0.8, roughness: 0.3 }),
  );
  tip.rotation.x = -Math.PI / 2;
  tip.position.z = -0.012;
  g.add(tip);
  for (let i = 0; i < 3; i++) {
    const f = new T.Mesh(new T.PlaneGeometry(0.13, 0.05), fm);
    f.rotation.set(0, Math.PI / 2, 0);
    f.position.set(0, 0.03, 0.62);
    const w = new T.Group();
    w.rotation.z = (i * Math.PI * 2) / 3;
    w.add(f);
    g.add(w);
  }
  const nock = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.024, 8), fm);
  nock.rotation.x = Math.PI / 2;
  nock.position.z = 0.725;
  g.add(nock);
  g.userData.fm = fm;
  return g; // the tip is at the group origin, the shaft runs back along +z
}

// Archery: one frame, and where the camera is
/* aiming before the bow is drawn: the target fills about a third of the picture at 20 m, less when it is farther */
const restFov = () => (2 * Math.atan((1.6 + W.D * 0.05) / W.D) * 180) / Math.PI;
const tpos = (T, x, y, D, z) => new T.Vector3(x, TY + y, -D + (z == null ? 0.16 : z));
function loop(now) {
  if (!W) return;
  if (W.cv.isConnected) W.offAt = 0;
  else {
    const t0 = performance.now();
    if (!W.offAt) W.offAt = t0;
    if (t0 - W.offAt > 1500) {
      dispose();
      return;
    }
  }
  W.raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - (W.last || now)) / 1000);
  W.last = now;
  const T = W.T,
    t = now / 1000;
  const r = W.cv.getBoundingClientRect();
  if (
    r.width &&
    (W.cv.width !== Math.round(r.width * W.R.getPixelRatio()) ||
      W.cv.height !== Math.round(r.height * W.R.getPixelRatio()))
  ) {
    W.R.setSize(r.width, r.height, false);
    W.cam.aspect = r.width / r.height;
    W.cam.updateProjectionMatrix();
  }
  W.tgt.position.z = -W.D;
  W.flags.forEach((f, i) => {
    f.g.position.set(f.s * (2 + W.D * 0.012), 0, -W.D * (0.7 + i * 0.2));
    f.g.scale.setScalar(0.72);
    // whole flag in view
    const w = W.wind || 0,
      a = clamp(Math.abs(w) / 3.5, 0.05, 1);
    f.fl.rotation.y = w >= 0 ? 0 : Math.PI;
    f.fl.rotation.z = -(1 - a) * 1.2 + Math.sin(t * (4 + a * 6) + i) * 0.08;
    f.fl.scale.x = 0.6 + a * 0.4;
    {
      const pa = f.fl.geometry.attributes.position,
        y0 = f.fl.userData.y0;
      if (y0) {
        for (let v = 0; v < pa.count; v++) {
          const x = y0[v * 3];
          pa.setZ(v, Math.sin(x * 7 - t * (5 + a * 7) + i) * 0.09 * x);
        }
        pa.needsUpdate = true;
      }
      f.fl.rotation.z = -(1 - a) * 0.3 + Math.sin(t * (4 + a * 6) + i) * 0.05;
    } // ripple, pennant flies near level (a drooping square read as a diamond)
  });
  W.aimV.x += (W.aim.x - W.aimV.x) * Math.min(1, dt * 14);
  W.aimV.y += (W.aim.y - W.aimV.y) * Math.min(1, dt * 14);
  const sc = W.D / 20;
  W.ret.position.copy(tpos(T, W.aimV.x, W.aimV.y, W.D, 0.2));
  // the sight closes in as the bow is drawn
  W.ret.scale.setScalar(sc * (W.drawOn ? 1.35 - 0.5 * W.draw : 1.35));
  W.ret.visible = W.mode === 'aim';
  // zoom while drawing, like looking down the sight
  W.fovT =
    W.mode === 'aim' && W.drawOn
      ? clamp((2 * Math.atan(1.05 / W.D) * 180) / Math.PI, 4, 30)
      : W.mode === 'aim'
        ? restFov()
        : W.fovT;
  W.fov += (W.fovT - W.fov) * Math.min(1, dt * 4);
  if (Math.abs(W.cam.fov - W.fov) > 0.01) {
    W.cam.fov = W.fov;
    W.cam.updateProjectionMatrix();
  }
  // the bow at the bottom, string pulled back as you draw, the arrow on it pointing at the sight
  const showBow = W.mode === 'aim' || (W.fly && now - W.fly.t0 < 220);
  W.bow.visible = !!showBow;
  // null kept the aiming bow drawn at its old spot
  W.nock.visible = W.mode === 'aim';
  if (W.bow.visible) {
    // held low on the right and tipped over, clear of the target, and the same size however far the view zooms in
    const zoom = Math.tan((W.fov * Math.PI) / 360) / Math.tan((26 * Math.PI) / 360),
      eye = new T.Vector3(...EYE).add(new T.Vector3(0.08, 0.06, 0.3)),
      ahead = new T.Vector3(0, TY, -W.D).sub(eye).normalize();
    W.bow.position
      .copy(eye)
      .addScaledVector(ahead, 1.8)
      .add(new T.Vector3((W.cam.aspect < 1 ? 0.13 : 0.3) * zoom, -0.27 * zoom, 0));
    W.bow.scale.setScalar(zoom * 0.8);
    W.bow.lookAt(tpos(T, W.aimV.x, W.aimV.y, W.D));
    W.bow.rotateY(Math.PI - 0.35);
    W.bow.rotateZ(-0.62);
    const pull = W.drawOn ? W.draw : 0,
      pts = W.str.geometry.attributes.position;
    pts.setXYZ(1, 0, 0, 0.05 + pull * 0.32);
    pts.needsUpdate = true;
    const nk = W.bow.localToWorld(new T.Vector3(0, 0, 0.05 + pull * 0.32));
    const dir = tpos(T, W.aimV.x, W.aimV.y, W.D).sub(nk).normalize();
    W.nock.scale.setScalar(zoom * 0.8);
    W.nock.position.copy(nk).addScaledVector(dir, 0.72 * zoom * 0.8);
    W.nock.lookAt(nk.clone().addScaledVector(dir, -5));
  }
  const f = W.fly;
  if (f) {
    const k = clamp((now - f.t0) / f.dur, 0, 1),
      p = f.a.clone().lerp(f.b, k);
    p.y += Math.sin(k * Math.PI) * f.arc;
    const k2 = Math.min(1, k + 0.01),
      p2 = f.a.clone().lerp(f.b, k2);
    p2.y += Math.sin(k2 * Math.PI) * f.arc;
    if (k < 1) {
      f.m.position.copy(p);
      f.m.lookAt(p.clone().multiplyScalar(2).sub(p2));
      W.trail.push(p.x, p.y, p.z, W.cam);
    } else W.trail.clear();
    if (k >= 1 && !f.hit) {
      f.hit = true;
      f.m.position.copy(f.b);
      f.wob = now;
      thud(f.ar);
    }
    if (f.wob) {
      const w = (now - f.wob) / 1000;
      if (f.q0 == null) f.q0 = f.m.rotation.x;
      f.m.rotation.x = f.q0 + Math.sin(w * 70) * 0.09 * Math.exp(-w * 6);
    }
    // chase the arrow from behind, then look at the target
    if (!f.hit) {
      // ease off the aim
      if (!f.c0) f.c0 = [W.camP.clone(), W.camL.clone(), W.fov];
      const back = new T.Vector3().subVectors(p, p2).normalize();
      W.camP
        .copy(p)
        .addScaledVector(back, 1.6 + 2.5 * (1 - k))
        .add(new T.Vector3(0.12, 0.14, 0));
      if (!(f.ar.v > 0) && W.camP.z < -W.D + 2.6) W.camP.z = -W.D + 2.6;
      W.camL.copy(p2).add(new T.Vector3(0, 0.04, 0));
      const uEase = clamp((now - f.t0) / 480, 0, 1),
        eEase = uEase * uEase * (3 - 2 * uEase);
      if (eEase < 1) {
        W.camP.lerpVectors(f.c0[0], W.camP.clone(), eEase);
        W.camL.lerpVectors(f.c0[1], W.camL.clone(), eEase);
      }
      W.fovT = W.fov = f.c0[2] + (34 - f.c0[2]) * Math.sqrt(eEase);
      W.cam.fov = W.fov;
      W.cam.updateProjectionMatrix();
      W.camT = null;
    } else if (!f.cut) {
      f.cut = true;
      {
        const S9 = L.state && L.state.pub;
        if (window.CrowdReactions && S9 && S9.phase === 'fly')
          CrowdReactions.cue(W, f.ar.v >= 9 ? 'win' : f.ar.v >= 4 ? 'clap' : 'sad', S9.P[S9.cur], S9.P, 1500);
      }
      if (f.ar.v > 0 && window.CrowdReactions)
        camTo(
          [f.ar.x * 0.9 + 0.16, TY + f.ar.y * 0.9 + 0.2, -W.D + 1.55],
          [f.ar.x * 0.9 - 0.16, TY + f.ar.y * 0.9 - 0.06, -W.D + 0.1],
        ); // close-up on the arrow
      else if (f.ar.v > 0)
        camTo([f.ar.x * 0.3 + 0.35, TY + 0.25, -W.D + 2.6], [f.ar.x * 0.4, TY + Math.max(-0.4, f.ar.y * 0.4), -W.D]);
      else camTo([0.5, TY + 0.5, -W.D + 5], [0, TY - 0.6, -W.D]);
      W.fovT = 34;
    }
    if (f.hit && now - f.wob > 1400) W.fly = null;
  }
  if (W.camT) {
    W.camP.lerp(W.camT[0], Math.min(1, dt * 3));
    W.camL.lerp(W.camT[1], Math.min(1, dt * 3));
  }
  W.cam.position.copy(W.camP);
  W.cam.lookAt(W.camL);
  attempt(() => {
    if (window.GamePlayers3d && W.nrBow) nrBowFrame();
  });
  (window.batchDrawing && window.batchDrawing(W.T, W.scene), W.R.render(W.scene, W.cam));
  if (window.CrowdReactions) CrowdReactions.frame(W, performance.now());
}
function camTo(p, l, snap) {
  const T = W.T;
  W.camT = [new T.Vector3(...p), new T.Vector3(...l)];
  if (snap) {
    W.camP.copy(W.camT[0]);
    W.camL.copy(W.camT[1]);
  }
}

// Archery: an arrow flies and hits
function thud(ar) {
  attempt(() => {
    const a = L.ac && L.ac();
    if (a && !L.muted) {
      const now = a.currentTime,
        b = a.createBuffer(1, Math.floor(a.sampleRate * 0.09), a.sampleRate),
        ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 5);
      const s = a.createBufferSource();
      s.buffer = b;
      const fl = a.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = 700;
      const g = a.createGain();
      g.gain.value = 0.7;
      s.connect(fl).connect(g).connect(a.destination);
      s.start(now);
    }
  });
  if (ar && ar.v >= 10) L.sfx('win');
  else if (ar && ar.v >= 8) L.sfx('ding');
  else if (ar && ar.v === 0) L.sfx('wrong');
}
function clearArrows() {
  for (const m of W.arrows) W.scene.remove(m);
  W.arrows = [];
}
function hitPoint(T, ar, D) {
  const r = Math.hypot(ar.x, ar.y);
  if (r <= 0.75) return tpos(T, ar.x, ar.y, D);
  if (ar.y < -0.6) return new T.Vector3(ar.x, 0.03, -D + Math.min(D * 0.4, 1.2 + (-ar.y - 0.75) * 3));
  return new T.Vector3(ar.x * 1.3, 0.03, -D - 5);
} // short = in the grass in front, wide/high = in the grass behind
function shootArrow(S, ar) {
  const T = W.T,
    s = S.pub.P[S.pub.cur],
    m = arrowMesh(T, colOf(S, s));
  W.scene.add(m);
  W.arrows.push(m);
  const a = W.nock.visible ? W.nock.position.clone() : new T.Vector3(EYE[0] + 0.06, EYE[1] - 0.16, EYE[2] - 1.2),
    b = hitPoint(T, ar, W.D);
  W.fly = { m, a, b, ar, t0: performance.now(), dur: 900 + W.D * 18, arc: (0.25 * W.D) / 20 };
  W.drawOn = false;
  W.trail.clear();
  W.trail.color(colOf(S, s));
  L.sfx('whoosh');
}

// Archery: the bow and the arms that draw it
/*
 * on the "your turn" view the archer is your own 3D character at the shooting line, side-on, bow up
 * and string drawn; only the archer is on the line. Aiming stays your own view through the sight
 */
const NRBOW = {
  upper_armL: [['z', 86]],
  forearmL: [['z', 4]],
  upper_armR: [
    ['x', -88],
    ['y', 62],
  ],
  forearmR: [['x', -128]],
  spine: [['y', 8]],
};
function nrBowMesh(T, col) {
  const b = new T.Group(),
    cv = new T.CatmullRomCurve3(
      [
        [0, -0.5, -0.07],
        [0, -0.42, 0.05],
        [0, -0.24, -0.14],
        [0, 0, -0.2],
        [0, 0.24, -0.14],
        [0, 0.42, 0.05],
        [0, 0.5, -0.07],
      ].map(v => new T.Vector3(...v)),
    );
  b.add(
    new T.Mesh(new T.TubeGeometry(cv, 40, 0.019, 8), new T.MeshStandardMaterial({ color: '#9a6233', roughness: 0.35 })),
  );
  const g = new T.Mesh(
    new T.CylinderGeometry(0.03, 0.03, 0.15, 12),
    new T.MeshStandardMaterial({ color: col, roughness: 0.5 }),
  );
  g.position.z = -0.2;
  b.add(g);
  b.add(
    new T.Line(
      new T.BufferGeometry().setFromPoints([new T.Vector3(0, -0.42, 0.05), new T.Vector3(0, 0.42, 0.05)]),
      new T.LineBasicMaterial({ color: '#f4f0e6' }),
    ),
  );
  return b;
}
function nrArch(S) {
  if (!window.GamePlayers3d || !GamePlayers3d.fig || !W) return;
  const p = S.pub,
    cur = p.P[p.cur],
    T = W.T;
  if (p.phase !== 'turn') {
    GamePlayers3d.hideAll(W);
    if (W.nrBow) W.nrBow.visible = false;
    if (p.phase === 'tally' && GamePlayers3d.ready && cur) {
      const tt = p.arrows.reduce((a, b) => a + b.v, 0),
        r1 = GamePlayers3d.rec(W, cur);
      if (r1 && r1.p.over === NRBOW) r1.p.over = null;
      const g = GamePlayers3d.fig(W, cur, tt < 9 ? 'sad' : tt >= 26 ? 'win' : 'cheer', { h: 1.62, yaw: 0 });
      if (g) {
        g.position.set(W.cam.aspect < 1 ? 1.12 : 1.45, 0, -W.D + 0.45);
        const fl = W.scene.userData.fill;
        if (fl) {
          fl.position.set(g.position.x - 0.25, 1.25, g.position.z + 1.3);
          fl.intensity = 3.2;
        }
      }
    } else if (W.scene.userData.fill) W.scene.userData.fill.intensity = 0;
    return;
  }
  let any = false;
  p.P.forEach((s, i) => {
    const me = s === cur;
    if (!me) {
      const r0 = GamePlayers3d.rec(W, s);
      if (r0) r0.wrap.visible = false;
      return;
    }
    const g = GamePlayers3d.fig(W, s, 'idle', { h: 1.62, yaw: me ? Math.PI / 2 : Math.PI * 0.9 });
    if (!g) return;
    any = true;
    const r = GamePlayers3d.rec(W, s);
    if (me) {
      g.position.set(0, 0, 0.15);
      r.p.over = NRBOW;
      if (!W.nrBow) {
        const o = new T.Group(),
          b = nrBowMesh(T, colOf(S, s));
        b.position.set(0, 0, 0.17);
        b.scale.setScalar(0.85);
        o.add(b);
        W.scene.add(o);
        W.nrBow = o;
        W.nrBowQ = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0));
      }
      W.nrBow.children[0].children[1].material.color.set(colOf(S, s));
      W.nrBowS = s;
      W.nrBowG = g;
      W.nrBow.visible = true;
    } else {
      g.visible = false;
      if (r.p.over === NRBOW) r.p.over = null;
    }
  });
  if (any) {
    camTo(
      ...(W.cam.aspect < 1
        ? [
            [-1.3, 1.9, 4.2],
            [0.95, 1.1, -6],
          ] // upright phone: the archer and the target both in the picture
        : [
            [-4.0, 1.8, 3.0],
            [1.5, 1.0, -6],
          ]),
    );
    W.fovT = 40;
  } // over the archer's shoulder, down the range
}
function nrBowFrame() {
  /* the bow follows the archer's left hand every frame */
  if (!W || !W.nrBow || !W.nrBow.visible || !W.nrBowG || !W.nrBowG.visible) {
    if (W && W.nrBow) W.nrBow.visible = false;
    return;
  }
  const hp = GamePlayers3d.hand(W, W.nrBowS, 'L');
  if (!hp) return;
  W.nrBow.position.copy(hp);
  W.nrBow.quaternion.copy(W.nrBowG.quaternion).multiply(W.nrBowQ);
}

// Archery: follows the game
function sync(S) {
  window.resultDelay = () =>
    !!(L.state && L.state.key === 'tvarch' && W && W.fly && (!W.fly.hit || performance.now() - (W.fly.wob || 0) < 420));
  const p = S.pub,
    cur = p.P[p.cur],
    ph = p.phase; // test hook
  W.D = p.dist || 20;
  W.wind = p.wind || 0;
  W.gripM.color.set(colOf(S, cur));
  W.sightM.color.set(colOf(S, cur));
  W.nock.userData.fm.color.set(colOf(S, cur));
  if (W.turnKey !== p.round + ':' + p.cur) {
    W.turnKey = p.round + ':' + p.cur;
    clearArrows();
    W.seenK = p.k - p.arrows.length;
  }
  if (W.seenK < p.k) {
    const fresh = p.arrows.filter(a => a.k > W.seenK);
    fresh.forEach((a, i) => {
      if (i === fresh.length - 1 && ph === 'fly') shootArrow(S, a);
      else {
        const m = arrowMesh(W.T, colOf(S, cur)),
          hp = hitPoint(W.T, a, W.D);
        m.position.copy(hp);
        m.lookAt(hp.clone().add(new W.T.Vector3(0, 0, 1)));
        W.scene.add(m);
        W.arrows.push(m);
      }
    });
    W.seenK = p.k;
  }
  W.mode = ph;
  if (ph !== 'fly' && window.CrowdReactions) CrowdReactions.stop(W);
  if (p.aim && !W.liveAim) W.aim = { x: p.aim.x, y: p.aim.y };
  if (ph !== 'aim') {
    W.liveAim = false;
    W.drawOn = false;
    W.draw = 0;
  }
  if (ph === 'setup') camTo([4, 2.6, 6], [0, 1.4, -W.D * 0.5], !W.camT);
  else if (ph === 'tally' && window.GamePlayers3d && GamePlayers3d.ready) {
    {
      const up = W.cam.aspect < 1;
      camTo(
        up ? [0.5, TY + 0.1, -W.D + 3.85 / Math.max(0.5, W.cam.aspect)] : [0.62, TY + 0.12, -W.D + 3.9],
        up ? [0.5, TY - 0.22, -W.D] : [0.62, TY - 0.2, -W.D],
      );
    }
    W.fovT = 34;
  } // the archer stands beside the target
  else if (ph === 'tally' || ph === 'end') {
    camTo([0.2, TY + 0.1, -W.D + 2.1], [0, TY, -W.D]);
    W.fovT = 34;
  } else if (ph === 'turn') {
    camTo([1.6, 1.9, 2.4], [0, 1.3, -W.D * 0.6]);
    W.fovT = 34;
  } else if (ph === 'aim') {
    const cut = W.lastPh !== 'aim';
    camTo([EYE[0] + 0.08, EYE[1] + 0.06, EYE[2] + 0.3], [0, TY, -W.D], cut);
    if (cut) {
      W.cam.fov = W.fov = W.fovT = restFov();
      W.cam.updateProjectionMatrix();
    }
  }
  W.lastPh = ph;
  W.F.hideAll();
  try {
    nrArch(S);
  } catch (e) {
    console.warn('nrfig', e);
  }
}
function dispose() {
  attempt(() => {
    cancelAnimationFrame(W.raf);
    W.R.dispose();
    W.R.forceContextLoss?.();
  });
  W = null;
}
const windTxt = w =>
  `<div class="arwind"><small>Wind</small><em>${w < -0.05 ? '◀' : w > 0.05 ? '▶' : '·'}</em>${Math.abs(w).toFixed(1)} m/s</div>`;
function hud(S) {
  const p = S.pub,
    cur = p.P[p.cur];
  if (p.phase === 'setup')
    return `<div class="arsetup"><h1>Archery</h1><p>3 rounds of 3 arrows: 20&nbsp;m, 30&nbsp;m, then 40&nbsp;m. The wind gets stronger each round.</p>
      <div class="ppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}${playerName(S, s)}</div>`).join('')}</div><p class="pill y">${playerName(S, p.P[0])} presses Start</p></div>`;
  const board = `<div class="arboard"><h3>${p.dist} m · Round ${Math.min(p.round + 1, p.rounds)} of ${p.rounds}</h3>${[...p.P].map(s => `<div class="${s === cur ? 'cur' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<span>${playerName(S, s)}</span><b>${p.scores[s]}</b></div>`).join('')}</div>`;
  const q = `<span class="arqv" style="--pc:${colOf(S, cur)}">${[0, 1, 2].map(i => `<i class="${i < p.arrows.length ? 'used' : ''}"></i>`).join('')}</span>`;
  const ban = `<div class="arban">${L.av(cur)}<div><b>${playerName(S, cur)}</b><span>${p.scores[cur]} points</span></div>${q}</div>`;
  const SB = window.ScorePanel
    ? ScorePanel.turn(S, {
        title: 'Archery',
        goal: `${p.dist} m · Round ${Math.min(p.round + 1, p.rounds)} of ${p.rounds}`,
        score: s => p.scores[s],
        sub: (s, on) =>
          on
            ? p.arrows.length < 3
              ? `${3 - p.arrows.length} ${3 - p.arrows.length === 1 ? 'arrow' : 'arrows'} left`
              : 'Turn done'
            : 'points',
        tag: 'Shooting',
      })
    : ''; // shared score panel
  const last = p.arrows.length ? p.arrows[p.arrows.length - 1] : null,
    hit = !W || !W.fly || W.fly.hit;

  const fig = ''; // the player is the character: nobody stands beside the lane
  if (p.phase === 'turn') return (SB || ban + board) + windTxt(p.wind) + fig;
  if (p.phase === 'aim') {
    const on = W && W.drawOn;
    return (
      (SB || ban + board) +
      windTxt(p.wind) +
      (on ? '' : fig) +
      `<div class="arprompt ${on ? 'go' : ''}"><span class="ph"></span>${on ? `Steady… let go to shoot <span class="ardraw"><i style="width:${Math.round((W.draw || 0) * 100)}%"></i></span>` : 'Hold the button to draw your bow'}</div>`
    );
  }
  if (p.phase === 'fly' && last)
    return (
      (SB || ban + board) +
      windTxt(p.wind) +
      (hit && !(window.TurnBanner && last.v > 0 && !last.X)
        ? fig +
          `<div class="arpop ${last.X ? 'x' : last.v === 0 ? 'miss' : last.v < 8 ? 'small' : ''}">${esc(say(last))}</div>`
        : '')
    );
  if (p.phase === 'tally') {
    const tot = p.arrows.reduce((a, b) => a + b.v, 0);
    return (
      (SB || ban + board) +
      fig +
      `<div class="artally">${p.arrows.map((a, i) => `<span><small>arrow ${i + 1}</small>${a.X ? 'X' : a.v === 0 ? 'M' : a.v}</span>`).join('')}<b>${tot}</b></div>`
    );
  }
  return board;
}

// Archery: the game itself
L.game('tvarch', {
  title: 'Archery',
  hideHost: true,
  noBubble: true,
  noLeadBan: true,
  tv(el, S) {
    if (!el.querySelector('.artv')) {
      el.innerHTML = `<div class="artv"><canvas class="arcv"></canvas><div class="arhud"></div></div>`;
      el.drawnPage = null;
      if (W) dispose();
    }
    const h = el.querySelector('.arhud');
    if (!W) {
      if (!el.isLoading) {
        el.isLoading = 1;
        paint(h, '<div class="arload">Setting up the range…</div>');
        K.libs()
          .then(({ T }) => {
            el.isLoading = 0;
            if (!el.isConnected) return;
            build(el.querySelector('.artv'), T);
            const S2 = L.state;
            if (S2 && S2.key === 'tvarch') {
              sync(S2);
              h.drawnPage = null;
              paint(h, hud(S2));
            }
          })
          .catch(e => {
            el.isLoading = 0;
            console.error(e);
            paint(h, '<div class="arload">The 3D picture could not start</div>');
          });
      }
      return;
    }
    sync(S);
    paint(h, hud(S));
    clearInterval(el.readyTimer);
    if (S.pub.phase === 'fly') {
      let n = 0;
      el.readyTimer = setInterval(() => {
        if (!L.state || L.state.key !== 'tvarch' || !W || ++n > 25) return clearInterval(el.readyTimer);
        paint(h, hud(L.state));
        if (!W.fly || W.fly.hit) clearInterval(el.readyTimer);
      }, 150);
    }
  },
  tvMsg(m, S) {
    if (m.t !== 'arin' || !W || !S || !S.pub || S.pub.phase !== 'aim') return;
    if (m.a === 'aim') {
      W.aim = { x: clamp(+m.x || 0, -3, 3), y: clamp(+m.y || 0, -3, 3) };
      W.liveAim = true;
    }
    if (m.a === 'draw') {
      const was = W.drawOn;
      W.drawOn = !!m.on;
      W.draw = clamp(+m.d || 0, 0, 1);
      const h = document.querySelector('.arhud');
      if (h && (was !== W.drawOn || W.drawOn)) paint(h, hud(S));
    }
  },
  ph(el, S) {
    const p = S.pub,
      me = L.seat,
      cur = p.P[p.cur],
      mine = me === cur;
    if (p.over) {
      el.dataset.ar = '';
      return paint(
        el,
        `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
      );
    }
    if (!p.P.includes(me)) {
      el.dataset.ar = '';
      return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Archery is on</span></div>`);
    }
    if (p.phase === 'setup') {
      el.dataset.ar = '';
      if (me !== p.P[0])
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>Archery</b><span>${playerName(S, p.P[0])} starts the game.</span>${K.motionRow('aim', 'Slide your finger on the button to aim.')}</div>`,
        );
      return paint(
        el,
        `<h1 class="h">Archery</h1><p class="hs">3 rounds of 3 arrows: 20 m, 30 m, 40 m. The gold middle is 10.</p>
          <p class="hs" style="margin-top:12px">Hold the big button to draw the bow. Keep holding and slide your finger ${L.onePhone ? 'to' : '(or tilt your phone) to'} put the sight on the gold. Aim a little into the wind. Let go to shoot.</p>${K.motionRow('aim', 'Slide your finger on the button to aim.')}<button class="btn pink" data-a="ar-go" style="margin-top:auto">Start</button>`,
      );
    }
    if (mine && p.phase === 'aim') return controller(el, S);
    el.dataset.ar = '';
    const last = p.arrows.length ? p.arrows[p.arrows.length - 1] : null;
    const rank = [...p.P]
      .sort((a, b) => p.scores[b] - p.scores[a])
      .map(s => `<div>${L.av(s)}<span>${playerName(S, s)}</span><b>${p.scores[s]}</b></div>`)
      .join('');
    if (mine && p.phase === 'turn')
      return paint(
        el,
        `<div class="waitbox">${L.fig(me, 'happy')}<b>You're up!</b><span>3 arrows at ${p.dist} m</span><button class="btn pink" data-a="ar-skip">Ready</button>${K.motionRow('aim', 'Slide your finger on the button to aim.')}</div>`,
      );
    if (p.phase === 'fly' && last && el.lastShown !== last.k) {
      el.lastShown = last.k;
      el.callShownAt = Date.now();
      clearTimeout(el.hideTimer);
      el.hideTimer = setTimeout(
        () => {
          if (L.state && L.state.key === 'tvarch' && el.isConnected) this.ph(el, L.state);
        },
        980 + (p.dist || 20) * 18,
      );
    }
    if (p.phase === 'fly' && last && Date.now() - el.callShownAt < 980 + (p.dist || 20) * 18 - 15)
      return paint(el, `<div class="waitbox"><b>Arrow away…</b><span>Watch the TV</span></div>`);
    if (mine && (p.phase === 'fly' || p.phase === 'tally')) {
      if (last && el.shotSeen !== last.k) {
        el.shotSeen = last.k;
        if (last.v >= 10) L.buzz?.([40, 50, 40, 50, 120]);
      }
      const mood = !last ? 'happy' : last.v <= 4 ? 'sad' : last.v >= 9 ? 'cheer' : 'happy';
      return paint(
        el,
        `<div class="waitbox"><div class="arres">${L.fig(me, mood)}</div><b>${esc(last ? (last.X ? 'X! Dead center' : last.v === 0 ? 'Missed the target' : last.v + (last.v === 1 ? ' point' : ' points')) : '')}</b><span>${esc(last && last.th && last.th.auto ? 'Time ran out, so it shot for you' : feel(last))}</span><span>${p.scores[me]} total</span></div>`,
      );
    }
    return paint(
      el,
      `<div class="waitbox"><b>${playerName(S, cur)} is shooting</b><span>${p.dist} m · Round ${Math.min(p.round + 1, p.rounds)} of ${p.rounds}</span><div class="arlist">${rank}</div></div>`,
    );
  },
  act(a) {
    if (a === 'ar-go') {
      K.askMotion();
      L.g('go');
    }
    if (a === 'ar-skip') {
      K.askMotion();
      L.g('skip');
    }
  },
});

// Archery: the phone is the bow
const feel = a => {
  if (!a || !a.th || a.th.auto) return '';
  if (a.th.draw < 0.9) return 'Not fully drawn, so it dropped';
  const dx = a.x - a.th.ax;
  return Math.abs(a.wind) > 1 && Math.abs(dx) > 0.08
    ? `The wind pushed it ${dx > 0 ? 'right' : 'left'}`
    : a.v < 7
      ? Math.abs(a.y) > Math.abs(a.x)
        ? a.y > 0
          ? 'A bit high'
          : 'A bit low'
        : a.x > 0
          ? 'A bit right'
          : 'A bit left'
      : 'Clean shot';
};
K.on(() => {
  attempt(() => {
    const S = L.state;
    if (S && S.key === 'tvarch') {
      const gm = document.getElementById('gm');
      if (gm) {
        gm.drawnPage = null;
        GameViews.tvarch.ph(gm, S);
      }
    }
  });
});

/* the phone: hold to draw, slide or tilt to aim, let go */
function controller(el, S) {
  const p = S.pub,
    me = L.seat,
    key = p.round + ':' + p.cur + ':' + p.arrow;
  if (el.dataset.ar !== key || !el.querySelector('.arc')) {
    el.dataset.ar = key;
    el.drawnPage = null;
    el.innerHTML = `<div class="arc"><div class="arhd"><b>Arrow ${p.arrow + 1} of 3 · ${p.dist} m</b><span>${p.scores[me]} points</span></div>
        <div class="arsight"><canvas></canvas><small>Wind ${p.wind < -0.05 ? '◀' : p.wind > 0.05 ? '▶' : ''} ${Math.abs(p.wind).toFixed(1)} m/s</small></div>
        <div class="arpad"><div class="meter"><svg viewBox="-50 -50 100 100"><path d="M-12-38C4-44 8-40 14-26 24-8 24 8 14 26 8 40 4 44-12 38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><polyline class="string" fill="none" stroke="#fff" stroke-width="2.5"/><g class="bolt"><path d="M-6 0H36" stroke="#FFC1DA" stroke-width="5" stroke-linecap="round"/><path d="M44 0 32-7V7Z" fill="#fff"/></g></svg></div><b></b><span></span></div><div class="skfeel"></div><div class="armoh"></div></div>`;
    bind(el, S, me);
  }
  const tip = el.querySelector('.arpad span'),
    t = K.MO.ok ? 'Tilt your phone or slide your finger to aim' : 'Slide your finger to aim';
  if (tip.textContent !== t) tip.textContent = t;
  const mh = el.querySelector('.armoh'),
    mr = K.motionRow('aim', 'Slide your finger on the button to aim.');
  if (mh.drawnHtml !== mr) {
    mh.drawnHtml = mr;
    mh.innerHTML = mr;
  }
}
function bind(el, S, me) {
  const p = S.pub,
    D = p.dist || 20,
    sc = D / 20,
    aim = { x: 0, y: 0 },
    cv = el.querySelector('.arsight canvas'),
    pad = el.querySelector('.arpad'),
    ring = pad.querySelector('.meter'),
    string = pad.querySelector('.string'),
    bolt = pad.querySelector('.bolt'),
    word = pad.querySelector('b'),
    fb = el.querySelector('.skfeel');
  let img = null,
    hold = null,
    sentAt = 0,
    raf = 0,
    turn = K.turner && K.turner(),
    lastMo = performance.now(),
    sw = { x: 0, y: 0 };
  // the little bow on the button bends with your finger
  const showDraw = (d, held) => {
    const back = -12 - 24 * d;
    ring.style.setProperty('--d', d);
    string.setAttribute('points', `-12,-38 ${back},0 -12,38`);
    bolt.setAttribute('transform', `translate(${back + 8} 0)`);
    pad.classList.toggle('full', d >= 1);
    const text = d >= 1 ? 'Let go!' : held ? 'Pull…' : 'Hold to draw';
    if (word.textContent !== text) word.textContent = text;
  };
  showDraw(0);
  const view = 1.5 * Math.max(1, sc * 0.8); // metres shown across the little sight window
  const draw = () => {
    const r = cv.getBoundingClientRect(),
      dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    if (cv.width !== Math.round(r.width * dpr)) {
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
    }
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = r.width,
      h = r.height,
      k = h / view;
    c.fillStyle = '#bfe6a8';
    c.fillRect(0, 0, w, h);
    if (!img) img = faceCanvas(400);
    c.fillStyle = '#d9b86a';
    c.beginPath();
    c.arc(w / 2, h / 2, 0.75 * k, 0, 7);
    c.fill();
    c.drawImage(img, w / 2 - FACE * k, h / 2 - FACE * k, FACE * 2 * k, FACE * 2 * k);
    // where your other arrows of this turn landed
    for (const a of p.arrows) {
      c.fillStyle = '#fff';
      c.strokeStyle = '#2A2D3A';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(w / 2 + a.x * k, h / 2 - a.y * k, 5, 0, 7);
      c.fill();
      c.stroke();
    }
    const X = w / 2 + (aim.x + sw.x) * k,
      Y = h / 2 - (aim.y + sw.y) * k,
      col = colOf(S, me);
    c.strokeStyle = '#fff';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(X, Y, 12, 0, 7);
    c.stroke();
    c.strokeStyle = col;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(X, Y, 12, 0, 7);
    c.stroke();
    c.beginPath();
    c.moveTo(X - 20, Y);
    c.lineTo(X - 7, Y);
    c.moveTo(X + 7, Y);
    c.lineTo(X + 20, Y);
    c.moveTo(X, Y - 20);
    c.lineTo(X, Y - 7);
    c.moveTo(X, Y + 7);
    c.lineTo(X, Y + 20);
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.stroke();
  };
  const send = force => {
    const t = performance.now();
    if (!force && t - sentAt < 70) return;
    sentAt = t;
    L.g('aim', { x: Math.round((aim.x + sw.x) * 1000) / 1000, y: Math.round((aim.y + sw.y) * 1000) / 1000 });
  };
  const tick = () => {
    if (!cv.isConnected) return;
    raf = requestAnimationFrame(tick);
    const now = performance.now();
    if (hold) {
      const held = (now - hold.t0) / 1000,
        d = Math.min(1, held / 0.9);
      hold.d = d;
      if (d >= 1 && !hold.full) {
        hold.full = true;
        L.buzz?.(25);
      }
      showDraw(d, true);
      // tilt to aim: turn the phone left/right or up/down (gyro), gentle so the sight is easy to steady
      if (K.MO.ok) {
        for (const s of K.MO.s)
          if (s.t > lastMo) {
            const dt = Math.min(0.05, (s.t - lastMo) / 1000);
            lastMo = s.t;
            const tn = turn ? turn(s) : { yaw: s.g, pitch: s.b };
            // any grip
            aim.x = clamp(aim.x - ((tn.yaw * dt * Math.PI) / 180) * D * 0.2, -2.5, 2.5);
            aim.y = clamp(aim.y + ((tn.pitch * dt * Math.PI) / 180) * D * 0.2, -2.5, 2.5);
          }
      }
      // a little sway that grows with distance and if you hold too long
      const amp = 0.018 * sc * (1 + Math.max(0, held - 4) / 2);
      sw = {
        x: Math.sin(now / 430) * amp + Math.sin(now / 170) * amp * 0.3,
        y: Math.cos(now / 520) * amp + Math.sin(now / 210) * amp * 0.3,
      };
      if (now - (hold.ds || 0) > 120) {
        hold.ds = now;
        L.g('draw', { on: 1, d: Math.round(d * 100) / 100 });
      }
      hold.seen.push([now, aim.x, aim.y, sw]);
      if (hold.seen.length > 60) hold.seen.shift();
      send();
    } else lastMo = now;
    draw();
  };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (hold) return;
    L.holdPointer(pad, e.pointerId);
    if (K.needPerm() && !K.MO.ok && !K.MO.asked) K.askMotion();
    hold = { id: e.pointerId, t0: performance.now(), x: e.clientX, y: e.clientY, d: 0, seen: [] };
    pad.classList.add('dn');
    L.buzz?.(15);
    L.g('draw', { on: 1, d: 0 });
  });
  pad.addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const k = 0.0032 * sc;
    aim.x = clamp(aim.x + (e.clientX - hold.x) * k, -2.5, 2.5);
    aim.y = clamp(aim.y - (e.clientY - hold.y) * k, -2.5, 2.5);
    hold.x = e.clientX;
    hold.y = e.clientY;
    hold.moved = true;
  });
  const end = (e, cancel) => {
    if (!hold || e.pointerId !== hold.id) return;
    const H = hold;
    hold = null;
    pad.classList.remove('dn');
    showDraw(0);
    if (cancel || H.d < 0.25) {
      L.g('draw', { on: 0, d: 0 });
      sw = { x: 0, y: 0 };
      if (!cancel) {
        fb.textContent = 'Hold a little longer to draw the bow';
        L.toast?.('Hold to draw, then let go', 1800);
      }
      return;
    }
    // lifting the thumb jerks the phone: shoot where the sight stood just before, which is what the big screen showed
    const then = performance.now() - 90,
      was = H.seen.filter(q => q[0] <= then).pop();
    if (was) {
      aim.x = was[1];
      aim.y = was[2];
      sw = was[3];
    }
    send(true);
    L.buzz?.([20, 30, 60]);
    fb.textContent = `Draw ${Math.round(H.d * 100)}%`;
    L.g('shoot', { draw: Math.round(H.d * 100) / 100, how: K.MO.ok && !H.moved ? 'tilt' : 'drag' });
    cancelAnimationFrame(raf);
  };
  pad.addEventListener('pointerup', e => end(e));
  pad.addEventListener('pointercancel', e => end(e, true));
  send(true);
  raf = requestAnimationFrame(tick);
}

})();
