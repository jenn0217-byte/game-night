'use strict';
if (window.Kart3D) return;
const V = (window.Kart3D = { on: true, ok: false, err: '', stats: {} });
try {
  if (/[?&]kv3=0/.test(location.search) || Saved.get('gn-kv3') === '0') V.on = false;
} catch (e) {
  report(e);
}
const K = (V.K = {
  turn: 1,
  holdMax: 14,
  liteV: 1,
  liteH: 1,
  hold2: 45,
  pc: 1,
  pool: 1,
  pq: 1,
  noR: 1,
  auto: 1,
  pf: 1,
  idle: 1,
  card2: 1,
  pack4: 1,
  wLift: 1,
  rollMax: 0.42,
  mwSkip: 0,
  lodT2: 3,
  lodT3: 1,
  lodD2: 18,
  tickVis: 1,
  snow2: 1,
  snowN: 2200,
  bump2: 1,
  mapFace: 1,
  faceUp: 0.22,
  faceD: 1.25,
  mtn2: 1,
  city2: 1,
  coinS: 0.72,
  coinUp: 0.5,
  lowSeat: 0.5,
  pack3: 1,
  lamps: 1,
  shellS: 1.25,
  sunS: 0.5,
  lite2: 1,
  lodT: 5,
  lodP: 3,
  paint: 1,
  pack2: 1,
  feel: 1,
  vFeel: {
    moto: { lean: 0.34, bob: 0.012, f: 9, pit: 0.004 },
    scooter: { lean: 0.26, bob: 0.014, f: 11, pit: 0.005 },
    truck: { lean: -0.05, bob: 0.05, f: 6, pit: 0.02 },
    buggy: { lean: -0.03, bob: 0.035, f: 8, pit: 0.015 },
    hotdog: { lean: -0.04, bob: 0.02, f: 5, pit: 0.012 },
    car: { lean: -0.02, bob: 0.008, f: 10, pit: 0.004 },
  },
  spare: 0,
  flame2: 1,
  flameL: 1,
  bike: 1,
  bikeP: {
    moto: { th: -78, tz: 22, sh: 70, ft: -20, ux: -62, uz: 22, fx: -18, fy: 8, sp: 22, ch: 8, lean: 16 },
    scooter: { th: -82, tz: 12, sh: 80, ft: -10, ux: -58, uz: 18, fx: -20, fy: 8, sp: 8, ch: 4, lean: 12 },
  },
  vAdj: { moto: [-0.36, 0], scooter: [-0.41, 0], hotdog: [-0.1, 0] },
  vClip: { hotdog: 0.5, moto: -9, scooter: -9 },
  vArm: { car: -50 },
  w93: 1,
  w93r: 1.0,
  w93y: 0,
  aUz93: 40,
  det: 1,
  fin: 1,
  clipLegs: 1,
  clipY: 0.42,
  far: 1,
  crowd2: 1,
  pop: 1,
  road7: 1,
  propSh: 1,
  grassT: 1,
  boxS: 0.58,
  boxUp: 0.62,
  faces: 1,
  roadT: 1,
  tunL: 1,
  life: 1,
  pack: 1,
  wblur: 1,
  warm: 1,
  helm: 0,
  hEdge: 0.4,
  hOpen: 1.15,
  hR: 0.2,
  hUp: 0.2,
  hFw: 0.0,
  walls: 1,
  scen: 1,
  jumps: 1,
  air: 1.7,
  hud5: 1,
  names: 0,
  hits: 1,
  cshd: 1,
  foldC: 1,
  bankC: 1.6,
  fx3: 1,
  shine: 1,
  boxR: 1,
  edge2: 1,
  react: 1,
  U: 1 / 500,
  wid: 0.96,
  bank: 0.045,
  hill: 0.45,
  look3: 70,
  kart: 0.62,
  res: 1,
  fovP: 82,
  fovL: 54,
  camD: 3.15,
  camH: 1.62,
  look: 6,
  lag: 7,
  quiet: 1,
  wide: 1,
  camDp: 3.7,
  camHp: 2.0,
  dof0: 34,
  dof1: 95,
  gfx: null,
  shd: 1,
  edge: 1,
  arms: 1,
  seatZ: -0.2,
  pUp: 0,
  pSc: 1.06,
  wTilt: 0.55,
  aUx: -55,
  aUz: 68,
  aFx: -35,
  aFy: 45,
  wR: 1.3,
  land: 1,
  hudH: 600,
  camDl: 3.15,
  camHl: 1.65,
  fovPL: 60,
});
let T = null,
  G3 = null,
  ren = null,
  scene = null,
  cam = null,
  boot = null,
  dead = false;
const TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, p) => a + (b - a) * p;

/* boot */
V.boot = function () {
  if (boot || dead || !V.on) return boot;
  boot = (async () => {
    const g = window.Models3d
      ? await window.Models3d()
      : await import((window.models3dRoot || '/') + 'games/gn3d.js').then(m => (m.canWebGL() ? m.init() : null));
    if (!g) throw new Error('no 3D');
    G3 = g;
    T = g.T;
    liteLoader(g);
    const cv = document.createElement('canvas');
    ren = new T.WebGLRenderer({
      canvas: cv,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (K.pc) ren.debug.checkShaderErrors = false;
    ren.outputColorSpace = T.SRGBColorSpace;
    ren.setPixelRatio(1);
    ren.toneMapping = T.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.0;
    ren.localClippingEnabled = true;
    ren.shadowMap.enabled = true;
    ren.shadowMap.type = T.PCFSoftShadowMap;
    FIN = mkFin(ren, T);
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(60, 1, 0.1, 2400);
    V.dbg = () => ({ T, scene, cam, W });
    lightsUp();
    V.ok = true;
    V._s = () => ({ T, scene, ren, cam, W, RIG });
    return true;
  })().catch(e => {
    dead = true;
    V.err = String((e && e.message) || e);
    console.warn('kv3 off:', V.err);
    return false;
  });
  return boot;
};

/*
 * 1 the Kart files start downloading the moment the Kart sheet is opened, all at once (body, head
 * and the 7 rides in parallel, not one after another), then the 3D starts and every racer's
 * character + hair is prepared before Play is even tapped. 2 other games' pictures wait
 * (window.holdLazyPictures) while Kart loads and races. 3 lighter rival hair (char/hair/lite/) and rides
 * (veh/lite/): same look, about half the download. 4 on the home screen, after a quiet moment, the
 * Kart files are fetched once in the background (not on saver / slow data). Off: K.pf / K.idle /
 * K.liteV / K.liteH = 0.
 */
const PFM = new Map();
let F0 = null;
const absU = u => {
  try {
    return new URL(u, location.href).href;
  } catch (_) {
    return u;
  }
};
const IDL =
  new Map(); /* background downloads still on their way (a request for one waits, then comes from the cache) */
function idleGet(u) {
  broker();
  const k = absU(u);
  if (SEEN.has(k)) return Promise.resolve();
  SEEN.add(k);
  const p = F0.call(window, u)
    .then(r => r.arrayBuffer())
    .catch(() => null)
    .then(() => {
      IDL.delete(k);
    });
  IDL.set(k, p);
  return p;
}
const SEEN = new Set(); /* every 3D file this page already asked for (a second copy is never downloaded) */
function broker() {
  if (F0 || !window.fetch) return;
  F0 = window.fetch;
  window.fetch = function (u, o) {
    const k = absU(typeof u === 'string' ? u : (u && u.url) || '');
    if (/\/c3d\//.test(k)) SEEN.add(k);
    if (PFM.size) {
      const p = PFM.get(k);
      if (p) {
        PFM.delete(k);
        const a = arguments,
          th = this;
        return p
          .then(b => new Response(b, { status: 200, headers: { 'Content-Type': 'application/octet-stream' } }))
          .catch(() => F0.apply(th, a));
      }
    }
    const w = IDL.get(k);
    if (w) {
      const a = arguments,
        th = this;
      return w.then(() => F0.apply(th, a));
    }
    return F0.apply(this, arguments);
  };
}
broker();
function pfGet(u) {
  broker();
  const k = absU(u);
  if (SEEN.has(k)) return Promise.resolve();
  if (!PFM.has(k)) {
    SEEN.add(k);
    PFM.set(
      k,
      F0.call(window, u).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }),
    );
  }
  return PFM.get(k).then(
    () => {},
    () => {},
  );
}
function liteLoader(g) {
  const L = g && g.Loader;
  if (!L || L.KartLive) return;
  L.KartLive = 1;
  const la = L.loadAsync.bind(L);
  L.loadAsync = function (u, p) {
    if (K.liteH && V.kartOn && typeof u === 'string')
      u = u.replace(/\/char\/hair\/([\w.-]+\.glb)\?v=\d+/, '/char/hair/lite/$1?v=2');
    return la(u, p);
  };
}
const VKS = ['kart', 'car', 'truck', 'moto', 'buggy', 'hotdog', 'scooter'];
function vks() {
  /* only the rides this race uses */ try {
    const E = window.KartPictures;
    if (!E || !E.npcVeh) return VKS;
    const o = new Set(['kart']);
    for (let i = 0; i < 8; i++) {
      const v = E.npcVeh(i);
      if (v) o.add(v);
    }
    const id = Saved.get('gn2-me');
    let m = id && window.wornGlove ? String(wornGlove(id, 'kart') || '').replace(/^\|/, '') : '';
    if (VKS.includes(m)) o.add(m);
    return VKS.filter(v => o.has(v));
  } catch (_) {
    return VKS;
  }
}
function pfUrls(w) {
  const R0 = window.models3dRoot || '/';
  const a = [R0 + 'char/body12.glb?v=1', R0 + 'char/body12_head.glb?v=1'],
    v = vks().map(v => R0 + 'veh/' + (K.liteV ? 'lite/' : '') + v + '.glb?v=1');
  return w === 1 ? a : w === 2 ? v : a.concat(v);
}
function pfChars() {
  const out = [];
  try {
    const CHg = window.GNCH;
    const id = Saved.get('gn2-me');
    if (CHg && id) {
      const c = CHg.get(id);
      if (c) out.push(c);
    }
  } catch (e) {
    report(e);
  }
  /* the seven rivals: the same characters every race (KX.NS seeds through the maker's own npc) */
  try {
    const CHg = window.GNCH;
    if (CHg && CHg.npc)
      for (const n of [11, 29, 47, 83, 131, 197, 263]) {
        const c = CHg.npc(n);
        if (c) out.push(c);
      }
  } catch (e) {
    report(e);
  }
  return out;
}
function holdImgs() {
  window.holdLazyPictures = 1;
  V.kartOn = 1;
  V.pfT = performance.now();
  if (V.hIv) return;
  V.hIv = setInterval(() => {
    const on = window.arcadePlaying?.() === 'kart' && !!document.getElementById('arccv');
    const n = performance.now();
    if (on) V.kSeen = n;
    if (n - Math.max(V.kSeen || 0, V.pfT) > (V.kSeen ? 4000 : 40000)) {
      clearInterval(V.hIv);
      V.hIv = 0;
      V.kSeen = 0;
      window.holdLazyPictures = 0;
      V.kartOn = 0;
    }
  }, 1000);
}
V.prefetch = function () {
  if (!V.on || dead || !K.pf) return null;
  holdImgs();
  if (V.pfP) return V.pfP;
  /* the driver's body + head first (the 3D waits for them), then the 7 rides together while the 3D starts up */
  if (!V.ok)
    Promise.all(pfUrls(1).map(pfGet)).then(() => {
      if (!V.ok) pfUrls(2).forEach(pfGet);
    });
  else for (const v of vks()) vehicleProto(v);
  /* characters + hair as soon as the 3D module is up (before the race renderer is made) */
  const later = new Promise(r =>
    setTimeout(r, 400),
  ); /* downloads start now; the heavier 3D start-up waits for the sheet to show first */
  const gm = window.Models3d
    ? later
        .then(() => window.Models3d())
        .then(g => {
          if (!g) return;
          liteLoader(g);
          return Promise.all(pfChars().map(c => Promise.resolve(g.preload(c)).catch(() => {})));
        })
        .catch(() => {})
    : null;
  later.then(() =>
    setTimeout(() => {
      /* rivals' little faces (place list) drawn now, not when the race starts */ const CHg = window.GNCH;
      const id = Saved.get('gn2-me');
      if (CHg && CHg.img && id)
        for (const m of ['', 'shocked', 'cheer', 'pout'])
          try {
            CHg.img(id, m);
          } catch (e) {
            report(e);
          }
      if (CHg && CHg.svgBust && CHg.npc)
        for (const n of [11, 29, 47, 83, 131, 197, 263]) {
          const c = CHg.npc(n);
          if (c) CHg.svgBust(c, '');
        }
    }, 1500),
  );
  V.pfP = later
    .then(() => V.boot())
    .then(ok => {
      if (!ok || !G3) return;
      for (const v of vks()) vehicleProto(v);
      return gm || Promise.all(pfChars().map(c => Promise.resolve(G3.preload(c)).catch(() => {})));
    })
    .catch(() => {});
  if (K.pool) V.pfP.then(() => setTimeout(() => V.fillPool(), 300));
  return V.pfP;
};
// the Kart tile / Kart sheet / Play: start at the first touch
document.addEventListener(
  'pointerdown',
  e => {
    const t = e.target;
    if (t && t.closest && t.closest('[data-k="kart"],[data-act="kart-play"],[data-act="kart-mode"]')) V.prefetch();
  },
  { capture: true, passive: true },
);
document.addEventListener(
  'click',
  e => {
    const t = e.target;
    if (t && t.closest && t.closest('[data-k="kart"],[data-act="kart-play"]')) V.prefetch();
  },
  { capture: true, passive: true },
);
// 4: quiet background download on the home screen, once per device
(function idle() {
  if (!V.on || !K.idle) return;
  let lastTap = performance.now();
  addEventListener(
    'pointerdown',
    () => {
      lastTap = performance.now();
    },
    { capture: true, passive: true },
  );
  const KEY = 'gn-kpf1';
  if (Saved.get(KEY)) return;
  const iv = setInterval(() => {
    if (V.pfP || V.kartOn) {
      clearInterval(iv);
      return;
    }
    const n = performance.now();
    if (n < 15000 || n - lastTap < 4000 || document.hidden) return;
    if (document.getElementById('arccv') || window.arcadePlaying?.()) return;
    const c = navigator.connection;
    if (c && (c.saveData || c.type === 'cellular' || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) {
      clearInterval(iv);
      return;
    }
    clearInterval(iv);
    V.idleT = n;
    Promise.all(pfUrls(1).map(pfGet).concat(pfUrls(2).map(idleGet)))
      .then(() => (window.Models3d ? window.Models3d() : null))
      .then(g => {
        if (!g) return;
        liteLoader(g);
        V.kartOn = 1;
        const ps = pfChars()
          .slice(1)
          .map(ch => Promise.resolve(g.preload(ch)).catch(() => {}));
        return Promise.all(ps).finally(() => {
          if (!V.hIv) V.kartOn = 0;
        });
      })
      .then(() => {
        V.idleDone = performance.now();
        Saved.set(KEY, '1');
      })
      .catch(() => {});
  }, 1000);
})();
let HEMI = null,
  SUN = null,
  AMB = null,
  FIN = null;
function lightsUp() {
  HEMI = new T.HemisphereLight(0xffffff, 0x6a7a5a, 1.5);
  scene.add(HEMI);
  SUN = new T.DirectionalLight(0xfff0d8, 2.45);
  SUN.position.set(-40, 80, -30);
  scene.add(SUN);
  scene.add(SUN.target);
  // real sun shadows near my kart: light, airy, blue-tinted (never black), like the Mini Golf finish
  SUN.castShadow = true;
  const sc0 = SUN.shadow.camera;
  sc0.left = sc0.bottom = -13;
  sc0.right = sc0.top = 13;
  sc0.near = 1;
  sc0.far = 320;
  SUN.shadow.bias = -0.0006;
  SUN.shadow.normalBias = 0.03;
  SUN.shadow.intensity = 0.8;
  SUN.shadow.radius = 3;
  SUN.shadow.mapSize.set(1024, 1024);
  AMB = new T.AmbientLight(0xffffff, 0.12);
  scene.add(AMB);
}
