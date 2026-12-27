/*
 * Kart Dash in real 3D. The race rules, physics, items, AI, modes, tracks and HUD stay exactly as
 * they are; only the picture of the world changes. Each frame the kart engine hands its state here;
 * the road, roadside, karts, drivers, items, sky and camera are drawn by three.js into one shared
 * WebGL canvas, which the engine puts on its own 2D canvas before drawing the HUD on top. - Track:
 * the engine's road segments (curve + hill) become a real closed 3D road: the turns are the engine's
 * own curves, a gentle extra bend is spread over the straights so every lap closes, corners are
 * banked, hills are real hills. - Roadside: every scenery piece the engine places (trees, palms,
 * pines, fences, cones, signs, stands, buildings, lamps, cactus, mesas, ruins, rocks, crystals...) is
 * a real 3D model, many copies drawn at once. Unknown pieces fall back to their own picture. - Karts:
 * the shop's 3D vehicles (kart, car, truck, moto, buggy, hotdog, scooter) in each racer's colour,
 * with each racer's own 3D character driving (hands on the wheel, leaning into turns, cheering),
 * wheels that spin and steer, lean, hop, squash and spin-outs. - Camera: chases behind, swings into
 * turns and drifts, lags a little, widens on boosts, shakes on hits.
 */
(function () {
  'use strict';
  if (window.Kart3D) return;
  const V = (window.Kart3D = { on: true, ok: false, err: '', stats: {} });
  try {
    if (/[?&]kv3=0/.test(location.search) || localStorage.getItem('gn-kv3') === '0') V.on = false;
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
      const g = window.GN3DM
        ? await window.GN3DM()
        : await import((window.GN3D_ROOT || '/') + 'games/gn3d.js').then(m => (m.canWebGL() ? m.init() : null));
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
   * (window.__lzHold) while Kart loads and races. 3 lighter rival hair (char/hair/lite/) and rides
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
      const id = localStorage.getItem('gn2-me');
      let m = id && window.GNGL ? String(GNGL(id, 'kart') || '').replace(/^\|/, '') : '';
      if (VKS.includes(m)) o.add(m);
      return VKS.filter(v => o.has(v));
    } catch (_) {
      return VKS;
    }
  }
  function pfUrls(w) {
    const R0 = window.GN3D_ROOT || '/';
    const a = [R0 + 'char/body12.glb?v=1', R0 + 'char/body12_head.glb?v=1'],
      v = vks().map(v => R0 + 'veh/' + (K.liteV ? 'lite/' : '') + v + '.glb?v=1');
    return w === 1 ? a : w === 2 ? v : a.concat(v);
  }
  function pfChars() {
    const out = [];
    try {
      const CHg = window.GNCH || (typeof CH !== 'undefined' ? CH : null);
      const id = localStorage.getItem('gn2-me');
      if (CHg && id) {
        const c = CHg.get(id);
        if (c) out.push(c);
      }
    } catch (e) {
      report(e);
    }
    /* the seven rivals: the same characters every race (KX.NS seeds through the maker's own npc) */
    try {
      const CHg = window.GNCH || (typeof CH !== 'undefined' ? CH : null);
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
    window.__lzHold = 1;
    V.kartOn = 1;
    V.pfT = performance.now();
    if (V.hIv) return;
    V.hIv = setInterval(() => {
      let on = false;
      try {
        on = typeof ARS !== 'undefined' && ARS && ARS.key === 'kart' && !!document.getElementById('arccv');
      } catch (e) {
        report(e);
      }
      const n = performance.now();
      if (on) V.kSeen = n;
      if (n - Math.max(V.kSeen || 0, V.pfT) > (V.kSeen ? 4000 : 40000)) {
        clearInterval(V.hIv);
        V.hIv = 0;
        V.kSeen = 0;
        window.__lzHold = 0;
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
    const gm = window.GN3DM
      ? later
          .then(() => window.GN3DM())
          .then(g => {
            if (!g) return;
            liteLoader(g);
            return Promise.all(pfChars().map(c => Promise.resolve(g.preload(c)).catch(() => {})));
          })
          .catch(() => {})
      : null;
    later.then(() =>
      setTimeout(() => {
        /* rivals' little faces (place list) drawn now, not when the race starts */ try {
          const CHg = window.GNCH || (typeof CH !== 'undefined' ? CH : null);
          const id = localStorage.getItem('gn2-me');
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
        } catch (e) {
          report(e);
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
      try {
        const t = e.target;
        if (t && t.closest && t.closest('[data-k="kart"],[data-act="kart-play"],[data-act="kart-mode"]')) V.prefetch();
      } catch (e) {
        report(e);
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'click',
    e => {
      try {
        const t = e.target;
        if (t && t.closest && t.closest('[data-k="kart"],[data-act="kart-play"]')) V.prefetch();
      } catch (e) {
        report(e);
      }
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
    try {
      if (localStorage.getItem(KEY)) return;
    } catch (_) {
      return;
    }
    const iv = setInterval(() => {
      try {
        if (V.pfP || V.kartOn) {
          clearInterval(iv);
          return;
        }
        const n = performance.now();
        if (n < 15000 || n - lastTap < 4000 || document.hidden) return;
        if (document.getElementById('arccv') || (typeof ARS !== 'undefined' && ARS && ARS.key)) return;
        const c = navigator.connection;
        if (c && (c.saveData || c.type === 'cellular' || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) {
          clearInterval(iv);
          return;
        }
        clearInterval(iv);
        V.idleT = n;
        Promise.all(pfUrls(1).map(pfGet).concat(pfUrls(2).map(idleGet)))
          .then(() => (window.GN3DM ? window.GN3DM() : null))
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
            try {
              localStorage.setItem(KEY, '1');
            } catch (e) {
              report(e);
            }
          })
          .catch(() => {});
      } catch (e) {
        report(e);
      }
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

  /*
   * the approved Mini Golf finish (lavi-3d-finish), sized for racing Same scene, drawn into a 4x
   * multisample picture, then: soft blue-tinted contact shading (TV), a gentle glow on bright spots
   * (item boxes, boost flames), a slightly soft hazy far background, richer colour, soft vignette.
   * Knob window.__kvgfx: 0 off, 1 light (phone, 3-4 racers on TV), 2 full (TV 1-2 racers). Rim light
   * on drivers + karts, shiny toy karts.
   */
  function mkFin(R, T) {
    if (!R.capabilities.isWebGL2) return null;
    const HF = T.HalfFloatType,
      sz = new T.Vector2(),
      F = { err: 0 };
    const mk = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ type: HF, depthBuffer: false }, o || {}));
    let main = null,
      aoT = null,
      b1 = null,
      b2 = null,
      b3 = null,
      c1 = null,
      c2 = null,
      W0 = 0,
      H0 = 0;
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2)),
      qs = new T.Scene(),
      qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad.frustumCulled = false;
    qs.add(quad);
    const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const sh = (u, f) =>
      new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false });
    const aoM = sh(
      {
        tD: { value: null },
        uPI: { value: new T.Matrix4() },
        uP: { value: new T.Matrix4() },
        uTx: { value: new T.Vector2() },
        uR: { value: 0.3 },
        uK: { value: 1.0 },
      },
      `
      precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform mat4 uPI, uP; uniform vec2 uTx; uniform float uR, uK;
      vec3 vp(vec2 uv){ ivec2 ip = ivec2(floor(uv / uTx + .25)); float d = texelFetch(tD, ip, 0).x; uv = (vec2(ip) + .5) * uTx; vec4 c = vec4(uv * 2. - 1., d * 2. - 1., 1.); vec4 v = uPI * c; return v.xyz / v.w; }
      void main(){
        float d = texture2D(tD, vUv).x; if (d >= .9999) { gl_FragColor = vec4(1.); return; }
        vec3 P = vp(vUv); vec3 px = vp(vUv + vec2(uTx.x, 0.)) - P, py = vp(vUv + vec2(0., uTx.y)) - P;
        vec3 px2 = P - vp(vUv - vec2(uTx.x, 0.)), py2 = P - vp(vUv - vec2(0., uTx.y));
        if (dot(px2, px2) < dot(px, px)) px = px2; if (dot(py2, py2) < dot(py, py)) py = py2;
        vec3 N = normalize(cross(px, py));
        float rs = uR * uP[1][1] / max(.05, -P.z) * .5; rs = clamp(rs, 3. * uTx.y, .12);
        float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831, occ = 0.;
        for (int i = 0; i < 10; i++) { float fi = (float(i) + .5) / 10.; float a = a0 + fi * 6.2831 * 2.75; vec2 o = vec2(cos(a), sin(a)) * rs * fi;
          vec3 Q = vp(vUv + o * vec2(uTx.y / uTx.x, 1.)) - P; float q2 = dot(Q, Q);
          occ += max(0., dot(N, Q) - .012 * -P.z - .004) / (q2 + .002) * max(0., 1. - q2 / (uR * uR * 4.)); }
        occ = clamp(1. - occ * uK * 1.2 / 10., 0., 1.); occ = mix(1., occ, smoothstep(40., 14., -P.z)); gl_FragColor = vec4(occ, occ, occ, 1.); }`,
    );
    const brM = sh(
      { t: { value: null }, uTh: { value: 0.72 } },
      `varying vec2 vUv; uniform sampler2D t; uniform float uTh;
      void main(){ vec3 c = texture2D(t, vUv).rgb; float l = dot(c, vec3(.2126, .7152, .0722)); gl_FragColor = vec4(c * smoothstep(uTh, 1., l), 1.); }`,
    );
    const cpM = sh(
      { t: { value: null } },
      `varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.); }`,
    );
    const blM = sh(
      { t: { value: null }, uD: { value: new T.Vector2() } },
      `varying vec2 vUv; uniform sampler2D t; uniform vec2 uD;
      void main(){ vec3 c = texture2D(t, vUv).rgb * .2270270;
        c += (texture2D(t, vUv + uD * 1.3846153).rgb + texture2D(t, vUv - uD * 1.3846153).rgb) * .3162162;
        c += (texture2D(t, vUv + uD * 3.2307692).rgb + texture2D(t, vUv - uD * 3.2307692).rgb) * .0702703; gl_FragColor = vec4(c, 1.); }`,
    );
    const coM = sh(
      {
        t: { value: null },
        tA: { value: null },
        tB: { value: null },
        tC: { value: null },
        tD: { value: null },
        uPI: { value: new T.Matrix4() },
        uAO: { value: 0 },
        uBl: { value: 0.3 },
        uSat: { value: 1.08 },
        uWm: { value: new T.Vector3(1.015, 1, 0.985) },
        uTx: { value: new T.Vector2() },
        uHz: { value: new T.Color('#eaf4ff') },
        uHa: { value: 0.2 },
        uDof: { value: 0.6 },
        uD0: { value: 30 },
        uD1: { value: 80 },
        uTint: { value: new T.Color('#7d88b8') },
      },
      `
      precision highp float; varying vec2 vUv; uniform sampler2D t, tA, tB, tC, tD; uniform mat4 uPI; uniform vec3 uHz, uTint; uniform float uHa, uDof, uD0, uD1, uAO, uBl, uSat; uniform vec3 uWm; uniform vec2 uTx;
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, vUv).rgb;
        if (uAO > 0.) { float a = 0., wt = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = 1. / (1. + float(i * i + j * j)); a += texture2D(tA, vUv + vec2(float(i), float(j)) * uTx * .75).r * w; wt += w; } a /= wt; c *= mix(vec3(1.), mix(uTint, vec3(1.), a), uAO); }
        float dz = texture2D(tD, vUv).x;
        if (dz < .9999) { vec4 vv = uPI * vec4(vUv * 2. - 1., dz * 2. - 1., 1.); float dist = length(vv.xyz / vv.w);
          c = mix(c, texture2D(tC, vUv).rgb, uDof * smoothstep(uD0, uD1, dist));
          c = mix(c, uHz, uHa * smoothstep(uD0 * .8, uD1 * 2., dist)); }
        c += texture2D(tB, vUv).rgb * uBl;
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);
        c = max(c, 0.); c = c + (c - .5) * .03; c *= uWm;
        vec2 q = vUv - .5; c *= mix(1., smoothstep(.95, .25, length(q * vec2(1.1, 1.))), .2);
        c += (h12(gl_FragCoord.xy) - .5) / 255.;
        gl_FragColor = vec4(c, 1.); }`,
    );
    const pass = (m, tgt) => {
      quad.material = m;
      R.setRenderTarget(tgt);
      R.render(qs, qc);
    };
    const size = () => {
      R.getDrawingBufferSize(sz);
      const w = sz.x | 0,
        h = sz.y | 0;
      if (w === W0 && h === H0 && main) return;
      W0 = w;
      H0 = h;
      [main, aoT, b1, b2, b3, c1, c2].forEach(x => x && x.dispose());
      main = new T.WebGLRenderTarget(w, h, { type: HF, samples: 4, depthBuffer: true });
      main.depthTexture = new T.DepthTexture(w, h);
      main.depthTexture.type = T.FloatType;
      main.isXRRenderTarget = true;
      main.texture.colorSpace = T.SRGBColorSpace;
      aoT = mk(w >> 1, h >> 1, { type: T.UnsignedByteType });
      b1 = mk(w >> 2, h >> 2);
      b2 = mk(w >> 2, h >> 2);
      b3 = mk(w >> 3, h >> 3);
      c1 = mk(w >> 2, h >> 2);
      c2 = mk(w >> 2, h >> 2);
    };
    // soft rim of light on drivers + karts; skips hair, brows, lashes, eyes, see-through parts
    const RIM = '#include <opaque_fragment>';
    F.rim = m => {
      if (
        !m ||
        m.userData.kfRim ||
        /hair|brow|lash|eye|liner/i.test(m.name || '') ||
        m.side === T.BackSide ||
        m.transparent ||
        m.alphaTest > 0 ||
        m.alphaMap ||
        !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)
      )
        return;
      m.userData.kfRim = 1;
      const ob = m.onBeforeCompile;
      m.onBeforeCompile = function (p, r) {
        if (ob) ob.call(this, p, r);
        if (p.fragmentShader.indexOf(RIM) < 0) return;
        p.fragmentShader = p.fragmentShader.replace(
          RIM,
          'outgoingLight += vec3(1., .96, .9) * pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.2) * .3;\n' +
            RIM,
        );
      };
      const ck = m.customProgramCacheKey;
      m.customProgramCacheKey = function () {
        return (ck ? ck.call(this) : '') + 'kfrim1';
      };
      m.needsUpdate = true;
    };
    F.render = function (sc, cam, L, night) {
      if (!L || F.err) return R.render(sc, cam);
      try {
        size();
        R.setRenderTarget(main);
        R.render(sc, cam);
        F.calls = R.info.render.calls;
        F.tris = R.info.render.triangles;
        if (L >= 2) {
          aoM.uniforms.tD.value = main.depthTexture;
          aoM.uniforms.uPI.value.copy(cam.projectionMatrixInverse);
          aoM.uniforms.uP.value.copy(cam.projectionMatrix);
          aoM.uniforms.uTx.value.set(1 / W0, 1 / H0);
          pass(aoM, aoT);
        }
        brM.uniforms.t.value = main.texture;
        pass(brM, b1);
        blM.uniforms.t.value = b1.texture;
        blM.uniforms.uD.value.set(4 / W0, 0);
        pass(blM, b2);
        blM.uniforms.t.value = b2.texture;
        blM.uniforms.uD.value.set(0, 4 / H0);
        pass(blM, b1);
        blM.uniforms.t.value = b1.texture;
        blM.uniforms.uD.value.set(8 / W0, 0);
        pass(blM, b3);
        blM.uniforms.t.value = b3.texture;
        blM.uniforms.uD.value.set(0, 8 / H0);
        pass(blM, b2);
        cpM.uniforms.t.value = main.texture;
        pass(cpM, c1);
        blM.uniforms.t.value = c1.texture;
        blM.uniforms.uD.value.set(3 / W0, 0);
        pass(blM, c2);
        blM.uniforms.t.value = c2.texture;
        blM.uniforms.uD.value.set(0, 3 / H0);
        pass(blM, c1);
        const u = coM.uniforms;
        u.t.value = main.texture;
        u.tA.value = aoT.texture;
        u.tB.value = b2.texture;
        u.tC.value = c1.texture;
        u.tD.value = main.depthTexture;
        u.uPI.value.copy(cam.projectionMatrixInverse);
        u.uTx.value.set(2 / W0, 2 / H0);
        u.uAO.value = L >= 2 ? 0.5 : 0;
        u.uHa.value = 0;
        if (sc.fog && sc.fog.color)
          u.uHz.value.copy(sc.fog.color).lerp(new T.Color(night ? '#000' : '#fff'), night ? 0 : 0.35);
        u.uDof.value = 0;
        u.uD0.value = K.dof0;
        u.uD1.value = K.dof1;
        u.uBl.value = night ? 0.3 : 0.14;
        u.uSat.value = K.warm && !night ? 1.14 : 1.08;
        {
          const w = K.warm && !night ? [1.045, 1, 0.93] : [1.015, 1, 0.985],
            lw = 0.2126 * w[0] + 0.7152 * w[1] + 0.0722 * w[2];
          u.uWm.value.set(w[0] / lw, w[1] / lw, w[2] / lw);
        }
        /* warmer, richer, same brightness */ u.uTint.value.set(night ? '#5a4f8a' : '#7d88b8');
        pass(coM, null);
      } catch (e) {
        F.err = 1;
        console.warn('kv3 finish off', e);
        R.setRenderTarget(null);
        R.render(sc, cam);
      }
    };
    return F;
  }

  /* small helpers */
  const colOf = h => {
    try {
      if (window.KartTracks && KartTracks.col) return KartTracks.col(h);
    } catch (e) {
      report(e);
    }
    return h;
  };
  const C3 = h => {
    const c = new T.Color();
    try {
      c.set(h);
    } catch (_) {
      c.set('#888');
    }
    return c;
  };
  const mkCanvas = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    return c;
  };
  const tex = (cv, rep) => {
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (rep) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
    }
    return t;
  };
  const std = (col, o) =>
    new T.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.62, metalness: 0 }, o || {}));
  const lam = (col, o) => new T.MeshLambertMaterial(Object.assign({ color: col }, o || {}));
  function mergeGeos(list) {
    // [geometry, matrix, colorHex] -> one non-indexed geometry with vertex colours
    let n = 0;
    const parts = [];
    for (const [g0, m, col] of list) {
      let g = g0.index ? g0.toNonIndexed() : g0.clone();
      g.applyMatrix4(m);
      n += g.attributes.position.count;
      parts.push([g, C3(col)]);
    }
    const pos = new Float32Array(n * 3),
      nor = new Float32Array(n * 3),
      cl = new Float32Array(n * 3);
    let o = 0;
    for (const [g, c] of parts) {
      const p = g.attributes.position,
        q = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        pos[(o + i) * 3] = p.getX(i);
        pos[(o + i) * 3 + 1] = p.getY(i);
        pos[(o + i) * 3 + 2] = p.getZ(i);
        nor[(o + i) * 3] = q.getX(i);
        nor[(o + i) * 3 + 1] = q.getY(i);
        nor[(o + i) * 3 + 2] = q.getZ(i);
        cl[(o + i) * 3] = c.r;
        cl[(o + i) * 3 + 1] = c.g;
        cl[(o + i) * 3 + 2] = c.b;
      }
      o += p.count;
      g.dispose();
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('color', new T.BufferAttribute(cl, 3));
    out.computeBoundingSphere();
    return out;
  }
  const M4 = (x, y, z, sx, sy, sz, ry, rx, rz) => {
    const m = new T.Matrix4();
    m.compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)),
      new T.Vector3(sx, sy == null ? sx : sy, sz == null ? sx : sz),
    );
    return m;
  };

  /* the track: centre line */
  // engine: z in units along the road, x in road half-widths; SEG units per segment; curve>0 turns right.
  function centre(G, X) {
    const segs = G.segs,
      N = G.N,
      SEG = X.SEG,
      U = K.U,
      L = SEG * U;
    const c = new Float64Array(N);
    for (let i = 0; i < N; i++) c[i] = segs[i].curve || 0;
    // natural turn per segment = curve/SEG radians (what the flat picture showed); close the lap with a gentle bend on the straights
    const nat = new Float64Array(N);
    let H0 = 0;
    for (let i = 0; i < N; i++) {
      nat[i] = -c[i] / SEG;
      H0 += nat[i];
    }
    const tgt = H0 >= 0 ? TAU : -TAU,
      w = new Float64Array(N);
    let sw = 0;
    for (let i = 0; i < N; i++) {
      w[i] = 1 / (1 + Math.abs(c[i]) * 3);
      sw += w[i];
    }
    // smooth the extra bend so it never kinks
    const ex = new Float64Array(N);
    for (let i = 0; i < N; i++) ex[i] = ((tgt - H0) * w[i]) / sw;
    const sm = new Float64Array(N);
    const R = 30;
    for (let i = 0; i < N; i++) {
      let a = 0;
      for (let k = -R; k <= R; k++) a += ex[(i + k + N) % N];
      sm[i] = a / (2 * R + 1);
    }
    const dh = new Float64Array(N);
    for (let i = 0; i < N; i++) dh[i] = nat[i] + sm[i];
    // close the position: add a*cos + b*sin of the lap (keeps the total turn), solve for a, b with Newton steps
    const walk = (a, b) => {
      let h = 0,
        x = 0,
        z = 0;
      for (let i = 0; i < N; i++) {
        const u = (TAU * i) / N;
        h += dh[i] + a * Math.cos(u) + b * Math.sin(u);
        x += Math.sin(h) * L;
        z += Math.cos(h) * L;
      }
      return [x, z];
    };
    let a = 0,
      b = 0;
    for (let it = 0; it < 8; it++) {
      const e = walk(a, b),
        d = 1e-5,
        ea = walk(a + d, b),
        eb = walk(a, b + d);
      const j11 = (ea[0] - e[0]) / d,
        j21 = (ea[1] - e[1]) / d,
        j12 = (eb[0] - e[0]) / d,
        j22 = (eb[1] - e[1]) / d,
        det = j11 * j22 - j12 * j21;
      if (Math.abs(det) < 1e-12) break;
      a -= (j22 * e[0] - j12 * e[1]) / det;
      b -= (-j21 * e[0] + j11 * e[1]) / det;
      if (Math.hypot(e[0], e[1]) < 0.01) break;
    }
    const px = new Float32Array(N + 1),
      pz = new Float32Array(N + 1),
      py = new Float32Array(N + 1),
      hd = new Float32Array(N + 1),
      bk = new Float32Array(N + 1);
    let h = 0,
      x = 0,
      z = 0;
    const err = walk(a, b);
    for (let i = 0; i <= N; i++) {
      const s = segs[i % N];
      px[i] = x - (err[0] * i) / N;
      pz[i] = z - (err[1] * i) / N;
      py[i] = (s.p1.w.y || 0) * U * K.hill;
      hd[i] = h;
      if (i < N) {
        const u = (TAU * i) / N;
        h += dh[i] + a * Math.cos(u) + b * Math.sin(u);
        x += Math.sin(h) * L;
        z += Math.cos(h) * L;
      }
    }
    // the heading at each point is the mean of the in/out directions; bank follows the (smoothed) curve
    for (let i = 0; i < N; i++) {
      const s = 4;
      let q = 0;
      for (let k = -s; k <= s; k++) q += c[(i + k + N) % N];
      bk[i] = clamp((q / (2 * s + 1)) * K.bank, -0.22, 0.22);
    }
    bk[N] = bk[0];
    // keep heading continuous across the wrap for interpolation
    const hw = X.RW * U * K.wid,
      room = new Float32Array(N + 1),
      gap = Math.max(12, N >> 3);
    // room beside the road before it meets another part of the lap (in road half-widths): the slopes stop there, so close loops don't make walls
    for (let i = 0; i < N; i++) {
      let m = 1e9;
      for (let j = 0; j < N; j += 2) {
        const di = Math.abs(i - j),
          dd = Math.min(di, N - di);
        if (dd < gap) continue;
        const q = (px[i] - px[j]) ** 2 + (pz[i] - pz[j]) ** 2;
        if (q < m) m = q;
      }
      room[i] = (Math.sqrt(m) * 0.5) / hw;
    }
    for (let p = 0; p < 2; p++)
      for (let i = 0; i < N; i++) room[i] = Math.min(room[i], room[(i + 1) % N] + 0.6, room[(i + N - 1) % N] + 0.6);
    room[N] = room[0];
    // on a tight turn the grass beyond the turn's radius folds back over the road (it stood up inside tunnels as a green wall): limit each side to the turn radius
    const fold = [new Float32Array(N + 1), new Float32Array(N + 1)];
    {
      const raw = [new Float32Array(N), new Float32Array(N)];
      for (let i = 0; i < N; i++) {
        const a = (i + N - 2) % N,
          b = (i + 2) % N;
        let dh = hd[b] - hd[a];
        while (dh > Math.PI) dh -= TAU;
        while (dh < -Math.PI) dh += TAU;
        dh /= 4;
        const L1 = Math.hypot(px[(i + 1) % N] - px[i], pz[(i + 1) % N] - pz[i]) || 1e-3;
        const X = Math.abs(dh) > 1e-6 ? L1 / (hw * Math.abs(dh)) : 1e9;
        raw[0][i] = dh > 0 ? X : 1e9;
        raw[1][i] = dh < 0 ? X : 1e9;
      }
      for (let s2 = 0; s2 < 2; s2++) {
        for (let i = 0; i < N; i++) {
          let m = 1e9;
          for (let k = -8; k <= 8; k++) m = Math.min(m, raw[s2][(i + k + N) % N]);
          fold[s2][i] = m * 0.8;
        }
        fold[s2][N] = fold[s2][0];
      }
    }
    return { N, L, px, pz, py, hd, bk, hw, room, fold };
  }
  // world position of engine (z, x) on the track; o = {p, F, R, h, b, y}
  function at(TR, SEG, z, x, o, up) {
    const N = TR.N,
      LEN = N * SEG;
    let zz = ((z % LEN) + LEN) % LEN;
    const f0 = zz / SEG;
    let i = Math.floor(f0);
    const f = f0 - i;
    i = i % N;
    const j = i + 1;
    const cx = lerp(TR.px[i], TR.px[j], f),
      cz = lerp(TR.pz[i], TR.pz[j], f),
      cy = lerp(TR.py[i], TR.py[j], f);
    const h0 = TR.hd[i],
      h1 = TR.hd[j],
      h = h0 + (h1 - h0) * f,
      b = lerp(TR.bk[i], TR.bk[j % N === 0 ? 0 : j], f);
    const sx = Math.sin(h),
      cz2 = Math.cos(h);
    const Rx = -cz2,
      Rz = sx; // right of forward (sin h, 0, cos h)
    const lx = (x || 0) * TR.hw;
    o.h = h;
    o.b = b;
    o.F.set(sx, 0, cz2);
    o.R.set(Rx, 0, Rz);
    o.p.set(cx + Rx * lx, cy - lx * Math.sin(b) + (up || 0), cz + Rz * lx);
    o.y = cy;
    return o;
  }
  const tmpAt = () => ({ p: new T.Vector3(), F: new T.Vector3(), R: new T.Vector3(), h: 0, b: 0, y: 0 });

  /* road + ground geometry */
  function ribbon(TR, x0, x1, opt) {
    // a strip along the whole lap between half-width positions x0..x1
    const N = TR.N,
      step = opt.step || 1,
      n = Math.ceil(N / step) + 1,
      cols = opt.cols || 2;
    const pos = [],
      uv = [],
      col = [],
      idx = [];
    const o = tmpAt(),
      SEG = 1;
    let dist = 0,
      lp = null;
    for (let k = 0; k < n; k++) {
      const i = Math.min(N, k * step);
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1),
          lm = opt.lim ? opt.lim(i) : 0,
          xs = opt.lim0 ? Math.sign(x0) * Math.min(Math.abs(x0), Math.max(0, lm)) : x0,
          xe = opt.lim ? Math.sign(x1) * Math.max(Math.abs(xs) + (opt.lim0 ? 0 : 0.3), Math.min(Math.abs(x1), lm)) : x1,
          x = lerp(
            xs,
            xe,
            u,
          ); /* lim0: where there is no room the slope shrinks to nothing at the limit (its inner edge used to stay 7 wide and poke into nearby tunnels) */
        atI(TR, i, x, o, typeof opt.up === 'function' ? opt.up(i, x, u) : opt.up || 0);
        pos.push(o.p.x, o.p.y, o.p.z);
        if (c === 0) {
          if (lp) dist += Math.hypot(o.p.x - lp[0], o.p.z - lp[2]);
          lp = [o.p.x, o.p.y, o.p.z];
        }
        uv.push(u * (opt.uw || 1), dist / (opt.vlen || 1));
        if (opt.col) {
          const q = opt.col(i, u, x);
          col.push(q.r, q.g, q.b);
        }
      }
      if (k > 0)
        for (let c = 0; c < cols - 1; c++) {
          const a = (k - 1) * cols + c,
            b = a + 1,
            d = k * cols + c,
            e = d + 1;
          if (x1 > x0) idx.push(a, b, d, b, e, d);
          else idx.push(a, d, b, b, d, e);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (opt.col) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function atI(TR, i, x, o, up) {
    const N = TR.N,
      ii = Math.min(i, N),
      h = TR.hd[ii],
      b = TR.bk[ii % N],
      sx = Math.sin(h),
      cz = Math.cos(h),
      Rx = -cz,
      Rz = sx,
      lx = x * TR.hw;
    o.h = h;
    o.b = b;
    o.F.set(sx, 0, cz);
    o.R.set(Rx, 0, Rz);
    o.p.set(
      TR.px[ii] + Rx * lx,
      TR.py[ii] - (K.bankC ? Math.max(-K.bankC, Math.min(K.bankC, x)) * TR.hw : lx) * Math.sin(b) + (up || 0),
      TR.pz[ii] + Rz * lx,
    ); /* the bank tilts the road + shoulders only: tilting the 26-wide grass slope with it stood it up as a green wall through tunnels on turns */
    o.y = TR.py[ii];
    return o;
  }

  /* textures */
  const TX = {};
  function roadTex(theme) {
    const k = 'road|' + theme.id;
    if (TX[k]) return TX[k];
    const W = 512,
      H = 1024,
      cv = mkCanvas(W, H, c => {
        const a = colOf('#565C72'),
          b = colOf('#4B5066'),
          mid = colOf('#5E6580');
        c.fillStyle = a;
        c.fillRect(0, 0, W, H);
        c.globalAlpha = 0.35;
        c.fillStyle = b;
        c.fillRect(0, 0, W, H / 2);
        c.globalAlpha = 1;
        const g = c.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'rgba(0,0,0,.14)');
        g.addColorStop(0.3, 'rgba(0,0,0,0)');
        g.addColorStop(0.5, 'rgba(255,255,255,.04)');
        g.addColorStop(0.7, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,.14)');
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
        let s = 7;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 26; i++) {
          const x = r() * W,
            y = r() * H,
            rr = 30 + r() * 90,
            g2 = c.createRadialGradient(x, y, 1, x, y, rr);
          const dk = r() < 0.55;
          g2.addColorStop(0, dk ? 'rgba(20,22,34,.16)' : 'rgba(255,255,255,.06)');
          g2.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g2;
          c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        for (let i = 0; i < 14000; i++) {
          c.fillStyle = r() < 0.55 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.11)';
          const z = 1 + r() * 1.6;
          c.fillRect(r() * W, r() * H, z, z);
        }
        for (let i = 0; i < 1400; i++) {
          c.fillStyle = r() < 0.5 ? 'rgba(10,10,20,.18)' : 'rgba(230,235,255,.12)';
          const z = 2 + r() * 3;
          c.fillRect(r() * W, r() * H, z, z * (0.6 + r() * 0.6));
        }
        c.strokeStyle = 'rgba(25,25,35,.35)';
        c.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          let x = W * (0.15 + r() * 0.7),
            y = r() * H;
          c.beginPath();
          c.moveTo(x, y);
          for (let k = 0; k < 6; k++) {
            x += (r() - 0.5) * 40;
            y += 20 + r() * 30;
            c.lineTo(x, y);
          }
          c.stroke();
        }
        c.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const x0 = W * (0.2 + r() * 0.6),
            y0 = r() * H * 0.8,
            bend = (r() - 0.5) * 60;
          c.strokeStyle = 'rgba(20,20,28,.14)';
          c.lineWidth = 9;
          for (const dx of [0, 34]) {
            c.beginPath();
            c.moveTo(x0 + dx, y0);
            c.quadraticCurveTo(x0 + dx + bend, y0 + 120, x0 + dx + bend * 1.6, y0 + 260);
            c.stroke();
          }
        }
        c.globalAlpha = 0.18;
        c.fillStyle = mid;
        c.fillRect(W * 0.3, 0, W * 0.4, H);
        c.globalAlpha = 1;
        // tyre polish lines
        c.fillStyle = 'rgba(30,30,40,.08)';
        for (const u of [0.24, 0.3, 0.7, 0.76]) c.fillRect(W * u, 0, W * 0.025, H);
        const ed = colOf('#3A3D4E');
        c.fillStyle = ed;
        c.fillRect(0, 0, W * 0.018, H);
        c.fillRect(W * 0.982, 0, W * 0.018, H);
        const wl = colOf('#F4F4F4');
        c.fillStyle = wl;
        c.fillRect(W * 0.03, 0, W * 0.02, H);
        c.fillRect(W * 0.95, 0, W * 0.02, H);
        if (K.roadT) roadTheme(c, W, H, theme.id || 'sunny', 0);
        if (K.road7 && /^(sunny|jungle)$/.test(theme.id || 'sunny')) {
          for (let i = 0; i < 7; i++) {
            const w = W * (0.12 + r() * 0.22),
              h = H * (0.04 + r() * 0.08),
              x = W * (0.08 + r() * 0.7),
              y = r() * H;
            c.fillStyle = r() < 0.5 ? 'rgba(25,27,40,.22)' : 'rgba(120,124,140,.16)';
            c.fillRect(x, y, w, h);
            c.strokeStyle = 'rgba(15,15,22,.45)';
            c.lineWidth = 2;
            c.strokeRect(x, y, w, h);
          }
          c.lineCap = 'round';
          for (let i = 0; i < 9; i++) {
            const x0 = W * (0.15 + r() * 0.7),
              y0 = r() * H,
              len = H * (0.06 + r() * 0.12),
              bend = (r() - 0.5) * W * 0.25;
            for (const dx of [0, W * 0.085]) {
              c.strokeStyle = 'rgba(12,12,18,' + (0.22 + r() * 0.18) + ')';
              c.lineWidth = 7 + r() * 4;
              c.beginPath();
              c.moveTo(x0 + dx, y0);
              c.quadraticCurveTo(x0 + dx + bend, y0 + len / 2, x0 + dx + bend * 0.4, y0 + len);
              c.stroke();
            }
          }
          c.fillStyle = 'rgba(15,15,22,.10)';
          c.fillRect(W * 0.36, 0, W * 0.1, H);
          c.fillRect(W * 0.54, 0, W * 0.1, H);
        }
        /* no lane dashes: a race track, not a highway */
      });
    return (TX[k] = tex(cv, true));
  }
  // each track's own road: dust on the beach, sand drifts in the desert, ice on snow, moss in the jungle, wet neon city, glowing cracks on the volcano, glitter on Starlight
  function roadTheme(c, W, H, id, glow) {
    let s = 31;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blob = (x, y, rr, col) => {
      const g = c.createRadialGradient(x, y, 1, x, y, rr);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    };
    if (glow) {
      c.fillStyle = '#000';
      c.fillRect(0, 0, W, H);
    }
    if (id === 'beach' || id === 'desert') {
      if (!glow) {
        if (id === 'desert') {
          c.fillStyle = 'rgba(205,150,90,.14)';
          c.fillRect(0, 0, W, H);
        }
        for (let i = 0; i < 30; i++) {
          const e = r() < 0.5,
            x = e ? W * (r() * 0.2) : W * (0.8 + r() * 0.2),
            y = r() * H;
          blob(x, y, 40 + r() * 70, 'rgba(226,196,140,.55)');
        }
        for (let i = 0; i < 12; i++) blob(r() * W, r() * H, 20 + r() * 40, 'rgba(226,196,140,.3)');
      }
    } else if (id === 'snow') {
      if (!glow) {
        for (let i = 0; i < 16; i++) blob(W * (0.15 + r() * 0.7), r() * H, 40 + r() * 80, 'rgba(210,235,255,.45)');
        for (let i = 0; i < 40; i++)
          blob(r() < 0.5 ? r() * W * 0.12 : W * (0.88 + r() * 0.12), r() * H, 30 + r() * 40, 'rgba(255,255,255,.7)');
      }
    } else if (id === 'jungle') {
      if (!glow) {
        for (let i = 0; i < 22; i++)
          blob(r() * W, r() * H, 30 + r() * 60, r() < 0.5 ? 'rgba(80,130,50,.28)' : 'rgba(120,90,50,.25)');
      }
    } else if (id === 'volcano') {
      c.strokeStyle = glow ? 'rgba(255,120,40,1)' : 'rgba(20,8,8,.7)';
      c.lineWidth = glow ? 3 : 6;
      c.lineCap = 'round';
      let s2 = 77;
      const q = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 9; i++) {
        let x = W * (0.1 + q() * 0.8),
          y = q() * H;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 7; k++) {
          x += (q() - 0.5) * 70;
          y += 25 + q() * 40;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    } else if (id === 'city') {
      if (glow) {
        for (const [x, col] of [
          [0.012, '#FF4FD8'],
          [0.988, '#3FE6FF'],
        ]) {
          c.fillStyle = col;
          c.fillRect(W * x - 4, 0, 8, H);
        }
      } else {
        c.fillStyle = 'rgba(10,10,30,.18)';
        c.fillRect(0, 0, W, H);
        for (let i = 0; i < 10; i++) blob(W * (0.2 + r() * 0.6), r() * H, 50 + r() * 80, 'rgba(120,140,220,.18)');
      }
    } else if (id === 'star') {
      if (glow) {
        let s3 = 5;
        const q = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 260; i++) {
          c.fillStyle = ['#FFFFFF', '#FFE36B', '#B98CFF', '#7FD8FF'][i % 4];
          const z = 1 + q() * 2.5;
          c.fillRect(q() * W, q() * H, z, z);
        }
      } else {
        c.fillStyle = 'rgba(40,20,80,.25)';
        c.fillRect(0, 0, W, H);
      }
    }
  }
  function roadGlow(theme) {
    const id = theme.id || 'sunny';
    if (!K.roadT || !/volcano|city|star/.test(id)) return null;
    const k = 'rglow|' + id;
    if (TX[k]) return TX[k];
    return (TX[k] = tex(
      mkCanvas(512, 1024, (c, w, h) => roadTheme(c, w, h, id, 1)),
      true,
    ));
  }
  // grass grain for the verges (multiplies the mown-band colours): blades + clumps, nearly white so colours stay
  function grassTex() {
    if (TX.grass) return TX.grass;
    return (TX.grass = tex(
      mkCanvas(256, 256, (c, w, h) => {
        c.fillStyle = '#f2f2f2';
        c.fillRect(0, 0, w, h);
        let s = 11;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 18; i++) {
          const x = r() * w,
            y = r() * h,
            rr = 20 + r() * 50,
            g = c.createRadialGradient(x, y, 1, x, y, rr);
          g.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.25)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g;
          c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
        }
        for (let i = 0; i < 5000; i++) {
          const x = r() * w,
            y = r() * h,
            l = 2 + r() * 5;
          c.strokeStyle = r() < 0.6 ? 'rgba(0,30,0,.16)' : 'rgba(255,255,230,.35)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (r() - 0.5) * 2, y - l);
          c.stroke();
        }
      }),
      true,
    ));
  }
  function checkTex() {
    if (TX.chk) return TX.chk;
    return (TX.chk = tex(
      mkCanvas(256, 64, (c, w, h) => {
        const n = 16,
          s = w / n;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 4; j++) {
            c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
            c.fillRect(i * s, j * s, s, s);
          }
      }),
    ));
  }
  function padTex() {
    if (TX.pad) return TX.pad;
    return (TX.pad = tex(
      mkCanvas(128, 256, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#FFD24A');
        g.addColorStop(1, '#FF8A1F');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,.92)';
        for (let k = 0; k < 3; k++) {
          const y = 30 + k * 80;
          c.beginPath();
          c.moveTo(16, y + 50);
          c.lineTo(w / 2, y);
          c.lineTo(w - 16, y + 50);
          c.lineTo(w - 16, y + 72);
          c.lineTo(w / 2, y + 24);
          c.lineTo(16, y + 72);
          c.closePath();
          c.fill();
        }
        c.strokeStyle = '#fff';
        c.lineWidth = 8;
        c.strokeRect(4, 4, w - 8, h - 8);
      }),
      true,
    ));
  }
  function rampTex() {
    if (TX.ramp) return TX.ramp;
    return (TX.ramp = tex(
      mkCanvas(256, 128, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#7FD3FF');
        g.addColorStop(1, '#2F8FFF');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff';
        for (let k = 0; k < 4; k++) {
          const x = 32 + k * 64;
          c.beginPath();
          c.moveTo(x - 20, 90);
          c.lineTo(x, 40);
          c.lineTo(x + 20, 90);
          c.lineTo(x, 74);
          c.closePath();
          c.fill();
        }
        c.fillStyle = '#FFD24A';
        c.fillRect(0, 0, w, 10);
        c.fillRect(0, h - 10, w, 10);
      }),
    ));
  }
  // a worn white turn arrow (points right; mirrored for left turns)
  function dashTex() {
    if (TX.dash) return TX.dash;
    return (TX.dash = tex(
      mkCanvas(32, 128, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.25, 'rgba(255,255,255,1)');
        g.addColorStop(0.6, 'rgba(255,255,255,1)');
        g.addColorStop(0.85, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }),
      true,
    ));
  }
  function arrowTex() {
    if (TX.arw) return TX.arw;
    return (TX.arw = tex(
      mkCanvas(128, 256, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,.78)';
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.strokeStyle = 'rgba(255,255,255,.78)';
        c.lineWidth = 22;
        c.beginPath();
        c.moveTo(w * 0.3, h * 0.95);
        c.lineTo(w * 0.3, h * 0.45);
        c.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.55, h * 0.3);
        c.stroke();
        c.beginPath();
        c.moveTo(w * 0.5, h * 0.14);
        c.lineTo(w * 0.92, h * 0.3);
        c.lineTo(w * 0.5, h * 0.46);
        c.closePath();
        c.fill();
        c.globalCompositeOperation = 'destination-out';
        let s = 5;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 900; i++) {
          c.fillStyle = 'rgba(0,0,0,' + (0.2 + r() * 0.5) + ')';
          c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
        }
      }),
    ));
  }
  // see-through box: clear glassy middle, thick rainbow frame (conic so every edge has every colour)
  // contact shadow: four tight dark pads where the tyres touch + a soft core (the sun shadow alone left karts floating)
  function wheelShTex() {
    if (TX.wsh) return TX.wsh;
    return (TX.wsh = tex(
      mkCanvas(128, 180, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        const g0 = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.5);
        g0.addColorStop(0, 'rgba(0,0,0,.35)');
        g0.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g0;
        c.fillRect(0, 0, w, h);
        for (const [x, y] of [
          [0.2, 0.2],
          [0.8, 0.2],
          [0.2, 0.8],
          [0.8, 0.8],
        ]) {
          const g = c.createRadialGradient(x * w, y * h, 1, x * w, y * h, 22);
          g.addColorStop(0, 'rgba(0,0,0,.75)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g;
          c.save();
          c.translate(x * w, y * h);
          c.scale(0.8, 1.3);
          c.translate(-x * w, -y * h);
          c.fillRect(x * w - 30, y * h - 30, 60, 60);
          c.restore();
        }
      }),
    ));
  }
  function boxShellTex() {
    if (TX.boxS) return TX.boxS;
    return (TX.boxS = tex(
      mkCanvas(256, 256, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        const g = c.createConicGradient ? c.createConicGradient(0, w / 2, h / 2) : c.createLinearGradient(0, 0, w, h);
        ['#FF4F8B', '#FFB13D', '#FFE45C', '#4FE07A', '#4FC3FF', '#9B6BFF', '#FF4F8B'].forEach((col, i, a) =>
          g.addColorStop(i / (a.length - 1), col),
        );
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = 'rgba(0,0,0,.82)';
        const b = 34;
        c.beginPath();
        c.roundRect ? c.roundRect(b, b, w - 2 * b, h - 2 * b, 22) : c.rect(b, b, w - 2 * b, h - 2 * b);
        c.fill();
        c.globalCompositeOperation = 'source-over';
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.lineWidth = 6;
        c.strokeRect(3, 3, w - 6, h - 6);
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath();
        c.ellipse(w * 0.3, h * 0.26, 34, 12, -0.6, 0, TAU);
        c.fill();
      }),
    ));
  }
  function boxQTex() {
    if (TX.boxQ) return TX.boxQ;
    return (TX.boxQ = tex(
      mkCanvas(128, 128, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.font = '900 118px ui-rounded,Nunito,system-ui,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.lineWidth = 14;
        c.strokeStyle = '#E8397E';
        c.strokeText('?', w / 2, h / 2 + 8);
        c.fillStyle = '#fff';
        c.fillText('?', w / 2, h / 2 + 8);
      }),
    ));
  }
  function boxTex() {
    if (TX.box) return TX.box;
    return (TX.box = tex(
      mkCanvas(128, 128, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, 'rgba(255,120,220,.95)');
        g.addColorStop(0.5, 'rgba(255,220,90,.95)');
        g.addColorStop(1, 'rgba(90,200,255,.95)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fff';
        c.lineWidth = 10;
        c.strokeRect(5, 5, w - 10, h - 10);
        c.font = '900 92px ui-rounded,Nunito,system-ui,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 12;
        c.strokeStyle = '#1C1B3A';
        c.strokeText('?', w / 2, h / 2 + 6);
        c.fillStyle = '#fff';
        c.fillText('?', w / 2, h / 2 + 6);
      }),
    ));
  }
  function chevTex() {
    if (TX.chev) return TX.chev;
    return (TX.chev = tex(
      mkCanvas(256, 128, (c, w, h) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#FFB703';
        c.fillRect(8, 8, w - 16, h - 16);
        c.fillStyle = '#1C1B3A';
        for (let i = 0; i < 3; i++) {
          const x = 46 + i * 64;
          c.beginPath();
          c.moveTo(x, 22);
          c.lineTo(x + 38, 64);
          c.lineTo(x, 106);
          c.lineTo(x + 20, 106);
          c.lineTo(x + 58, 64);
          c.lineTo(x + 20, 22);
          c.closePath();
          c.fill();
        }
      }),
    ));
  }
  function crowdTex() {
    if (TX.crowd) return TX.crowd;
    return (TX.crowd = tex(
      mkCanvas(256, 128, (c, w, h) => {
        c.fillStyle = '#3A4A6A';
        c.fillRect(0, 0, w, h);
        let s = 3;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let row = 0; row < 6; row++)
          for (let i = 0; i < 26; i++) {
            c.fillStyle = ['#FF4F7B', '#FFD24A', '#4FA3FF', '#3DD68C', '#fff', '#FF9A3D'][Math.floor(r() * 6)];
            c.beginPath();
            c.arc(6 + i * 9.6 + (row % 2) * 4, 14 + row * 19, 4.2, 0, 7);
            c.fill();
            c.fillStyle = '#F2C9A0';
            c.beginPath();
            c.arc(6 + i * 9.6 + (row % 2) * 4, 8 + row * 19, 3, 0, 7);
            c.fill();
          }
      }),
      true,
    ));
  }
  function winTex(seed, night) {
    const k = 'win' + seed + night;
    if (TX[k]) return TX[k];
    return (TX[k] = tex(
      mkCanvas(128, 256, (c, w, h) => {
        c.fillStyle = ['#3B3F78', '#4B3A72', '#2F4A6E'][seed % 3];
        c.fillRect(0, 0, w, h);
        let s = seed * 7 + 3;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let y = 12; y < h - 10; y += 22)
          for (let x = 10; x < w - 12; x += 20) {
            c.fillStyle = r() < (night ? 0.6 : 0.3) ? '#FFD66B' : '#22244A';
            c.fillRect(x, y, 12, 14);
          }
      }),
      true,
    ));
  }
  function glowTex() {
    if (TX.glow) return TX.glow;
    return (TX.glow = tex(
      mkCanvas(64, 64, (c, w, h) => {
        const g = c.createRadialGradient(32, 32, 1, 32, 32, 31);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.35, 'rgba(255,255,255,.55)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }),
    ));
  }
  function blobTex() {
    if (TX.blob) return TX.blob;
    return (TX.blob = tex(
      mkCanvas(64, 64, (c, w, h) => {
        const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
        g.addColorStop(0, 'rgba(0,0,0,.55)');
        g.addColorStop(0.6, 'rgba(0,0,0,.28)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }),
    ));
  }

  /* roadside models (unit size, scaled by the engine's width) */
  const PROTO = {};
  function proto(k, theme) {
    const key = k + '|' + (theme.night ? 'n' : 'd');
    if (PROTO[key] !== undefined) return PROTO[key];
    const B = T.BoxGeometry,
      S = T.SphereGeometry,
      Cy = T.CylinderGeometry,
      Co = T.ConeGeometry,
      I = T.IcosahedronGeometry,
      O = T.OctahedronGeometry,
      list = [];
    const add = (g, m, c) => list.push([g, m, c]);
    let h = 1; // height in "w" units (w = the engine's width for this piece)
    if (/^tree[123]$/.test(k)) {
      const v = +k[4];
      add(new Cy(0.07, 0.1, 0.55, 7), M4(0, 0.27, 0, 1), '#7A4A26');
      const cs = [
        ['#3FA43A', '#58BE45', '#2E8F34'],
        ['#47AE3C', '#69C94E', '#2F9338'],
        ['#3A9E45', '#5CC25A', '#2B8A3E'],
      ][v - 1];
      const B5 =
        v === 1
          ? [
              [0, 0.78, 0, 0.36],
              [-0.2, 0.62, 0.06, 0.26],
              [0.21, 0.64, -0.04, 0.27],
              [0, 1.02, 0.02, 0.24],
            ]
          : v === 2
            ? [
                [0, 0.74, 0, 0.4],
                [0, 1.05, 0, 0.28],
              ]
            : [
                [0, 0.7, 0, 0.33],
                [-0.17, 0.86, 0, 0.25],
                [0.16, 0.9, 0.05, 0.24],
                [0.02, 1.06, -0.03, 0.2],
              ];
      B5.forEach(([x, y, z, r], i) => add(new I(r, 1), M4(x, y, z, 1), cs[i % 3]));
      h = 1.2;
    } else if (k === 'palm') {
      for (let i = 0; i < 6; i++)
        add(
          new Cy(0.045, 0.06, 0.2, 6),
          M4(Math.sin(i * 0.35) * 0.05 + i * 0.012, 0.1 + i * 0.19, 0, 1, 1, 1, 0, 0, -0.05 - i * 0.02),
          i % 2 ? '#A06A35' : '#8A5A2B',
        );
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        add(
          new B(0.55, 0.02, 0.12),
          M4(0.1 + Math.cos(a) * 0.26, 1.16 - 0.06, Math.sin(a) * 0.26, 1, 1, 1, -a, 0, -0.45),
          i % 2 ? '#2E9A3E' : '#3DB24C',
        );
      }
      add(new S(0.05, 6, 5), M4(0.13, 1.12, 0.04, 1), '#6B3E1A');
      add(new S(0.05, 6, 5), M4(0.06, 1.1, -0.05, 1), '#6B3E1A');
      h = 1.25;
    } else if (/^pine[01]$/.test(k)) {
      add(new Cy(0.05, 0.07, 0.3, 6), M4(0, 0.15, 0, 1), '#6B4426');
      const g = k === 'pine1' ? '#2E7D5A' : '#2F8F4E';
      [
        [0.3, 0.42, 0.38],
        [0.6, 0.34, 0.32],
        [0.86, 0.25, 0.26],
      ].forEach(([y, r, hh]) => {
        add(new Co(r, hh, 8), M4(0, y + hh / 2, 0, 1), g);
        add(new Co(r * 0.62, hh * 0.45, 8), M4(0, y + hh * 0.82, 0, 1), '#FFFFFF');
      });
      h = 1.2;
    } else if (k === 'cone') {
      add(new Co(0.22, 0.7, 10), M4(0, 0.4, 0, 1), '#FF7A1A');
      add(new Cy(0.13, 0.16, 0.1, 10), M4(0, 0.42, 0, 1), '#FFFFFF');
      add(new B(0.5, 0.06, 0.5), M4(0, 0.03, 0, 1), '#E8661A');
      h = 0.8;
    } else if (k === 'flw') {
      add(new S(0.5, 10, 6), M4(0, 0, 0, 1, 0.22, 0.4), '#2F8F3A');
      let s = 5;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 14; i++)
        add(
          new S(0.05, 6, 4),
          M4((r() - 0.5) * 0.8, 0.1 + r() * 0.03, (r() - 0.5) * 0.3, 1),
          ['#FF4F7B', '#FFD24A', '#fff', '#B07CFF'][i % 4],
        );
      h = 0.2;
    } else if (k === 'pipe') {
      add(new Cy(0.34, 0.34, 0.9, 18, 1, true), M4(0, 0.45, 0, 1), '#2FA84A');
      add(new Cy(0.42, 0.42, 0.22, 18), M4(0, 0.96, 0, 1), '#3DC25A');
      add(new Cy(0.33, 0.33, 0.02, 18), M4(0, 1.075, 0, 1), '#0A3315');
      h = 1.1;
    } else if (k === 'snowman') {
      add(new S(0.3, 12, 9), M4(0, 0.3, 0, 1), '#FFFFFF');
      add(new S(0.22, 12, 9), M4(0, 0.74, 0, 1), '#FFFFFF');
      add(new S(0.16, 12, 9), M4(0, 1.06, 0, 1), '#FFFFFF');
      add(new Co(0.035, 0.18, 6), M4(0, 1.06, -0.22, 1, 1, 1, 0, -Math.PI / 2), '#FF8A3D');
      add(new Cy(0.17, 0.17, 0.06, 10), M4(0, 0.9, 0, 1), '#E8394B');
      for (const x of [-0.06, 0.06]) add(new S(0.025, 5, 4), M4(x, 1.12, -0.14, 1), '#1C1B3A');
      h = 1.2;
    } else if (k === 'cactus') {
      add(new Cy(0.11, 0.12, 0.9, 8), M4(0, 0.45, 0, 1), '#3E9A44');
      add(new S(0.11, 8, 6), M4(0, 0.9, 0, 1), '#3E9A44');
      add(new Cy(0.07, 0.07, 0.3, 7), M4(-0.2, 0.45, 0, 1), '#47A84C');
      add(new Cy(0.07, 0.07, 0.18, 7), M4(-0.14, 0.33, 0, 1, 1, 1, 0, 0, Math.PI / 2), '#47A84C');
      add(new S(0.07, 7, 5), M4(-0.2, 0.6, 0, 1), '#47A84C');
      add(new Cy(0.07, 0.07, 0.26, 7), M4(0.2, 0.58, 0, 1), '#47A84C');
      add(new Cy(0.07, 0.07, 0.18, 7), M4(0.14, 0.45, 0, 1, 1, 1, 0, 0, Math.PI / 2), '#47A84C');
      add(new S(0.07, 7, 5), M4(0.2, 0.71, 0, 1), '#47A84C');
      add(new S(0.05, 6, 4), M4(0, 1.0, 0, 1), '#FF6FA8');
      h = 1;
    } else if (/^mesa[01]$/.test(k)) {
      const c = k === 'mesa0' ? '#C9784A' : '#B8683E';
      add(new Cy(0.42, 0.5, 0.5, 9), M4(0, 0.25, 0, 1), c);
      add(new Cy(0.36, 0.42, 0.32, 9), M4(0.06, 0.66, 0, 1), '#D98A55');
      add(new Cy(0.4, 0.4, 0.04, 9), M4(0.06, 0.84, 0, 1), '#E8A06A');
      h = 0.9;
    } else if (k === 'jtree') {
      add(new Cy(0.07, 0.11, 1.0, 7), M4(0, 0.5, 0, 1), '#5E4128');
      for (const [x, y, z, r, c] of [
        [0, 1.05, 0, 0.38, '#1F7A33'],
        [-0.25, 0.9, 0.05, 0.28, '#268A3A'],
        [0.25, 0.92, -0.05, 0.3, '#2B9440'],
        [0, 1.3, 0, 0.26, '#2F9E45'],
      ])
        add(new I(r, 1), M4(x, y, z, 1, 0.8, 1), c);
      add(new B(0.03, 0.5, 0.03), M4(0.12, 0.55, 0.05, 1), '#3F8F2E');
      h = 1.5;
    } else if (k === 'ruin') {
      add(new B(0.8, 0.22, 0.5), M4(0, 0.11, 0, 1), '#8E9A7A');
      add(new B(0.22, 0.7, 0.22), M4(-0.25, 0.55, 0, 1), '#A2AC8C');
      add(new B(0.22, 0.5, 0.22), M4(0.25, 0.45, 0, 1), '#97A282');
      add(new B(0.7, 0.14, 0.26), M4(-0.05, 0.95, 0, 1, 1, 1, 0, 0, 0.1), '#8E9A7A');
      add(new S(0.18, 6, 4), M4(0.3, 0.75, 0.1, 1, 0.5, 1), '#3A8F3A');
      h = 1;
    } else if (k === 'lrock') {
      add(new I(0.42, 0), M4(0, 0.3, 0, 1, 0.8, 1), '#3B2E33');
      add(new I(0.24, 0), M4(0.3, 0.2, 0.1, 1), '#45363B');
      add(new I(0.12, 0), M4(-0.05, 0.62, 0, 1), '#FF6A1A');
      h = 0.7;
    } else if (k === 'vent') {
      add(new Co(0.5, 0.6, 9, 1, true), M4(0, 0.3, 0, 1), '#3A2A2E');
      add(new Cy(0.18, 0.18, 0.04, 9), M4(0, 0.58, 0, 1), '#FF7A1A');
      add(new S(0.16, 7, 5), M4(0, 0.64, 0, 1, 0.6, 1), '#FFB23D');
      h = 0.7;
    } else if (/^crys[01]$/.test(k)) {
      const c = k === 'crys0' ? '#7A5FE0' : '#3DE0FF';
      add(new O(0.3, 0), M4(0, 0.55, 0, 1, 2.2, 1), c);
      add(new O(0.18, 0), M4(-0.26, 0.32, 0.05, 1, 2, 1, 0, 0, 0.35), c);
      add(new O(0.15, 0), M4(0.24, 0.26, -0.05, 1, 1.8, 1, 0, 0, -0.4), '#FF5FD2');
      h = 1.2;
    } else if (k === 'bush') {
      for (const [x, y, r] of [
        [0, 0.22, 0.3],
        [-0.24, 0.16, 0.22],
        [0.24, 0.17, 0.23],
      ])
        add(new I(r, 1), M4(x, y, 0, 1, 0.85, 1), '#2E8A3E');
      h = 0.5;
    } else if (k === 'starp') {
      add(new Cy(0.02, 0.03, 0.35, 5), M4(0, 0.17, 0, 1), '#5FF0FF');
      add(new O(0.13, 0), M4(0, 0.4, 0, 1), '#FFF07A');
      h = 0.5;
    } else if (k === 'lamp') {
      add(new Cy(0.035, 0.05, 2.2, 7), M4(0, 1.1, 0, 1), '#2A2D44');
      add(new B(0.5, 0.06, 0.08), M4(0.2, 2.2, 0, 1), '#3A3E5C');
      add(new S(0.09, 8, 6), M4(0.4, 2.13, 0, 1, 0.6, 1), '#FFF3B0');
      h = 2.3;
    } else if (/^umb\d$/.test(k)) {
      const cs = [
        ['#FF5F7E', '#fff'],
        ['#3DB7FF', '#fff'],
        ['#FFC93C', '#FF7A3D'],
      ][+k[3] % 3];
      add(new Cy(0.02, 0.02, 1.0, 6), M4(0, 0.5, 0, 1), '#8C6A45');
      for (let i = 0; i < 8; i++)
        add(new Co(0.55, 0.26, 3, 1, true, (i / 8) * TAU, TAU / 8), M4(0, 1.1, 0, 1), cs[i % 2]);
      add(new B(0.5, 0.06, 0.24), M4(0.4, 0.03, 0.1, 1), '#FFF2D6');
      h = 1.25;
    } else {
      h = window.__ktrk ? __ktrk.proto(k, add, T, M4) : 0;
      if (!h) return (PROTO[key] = null);
    }
    const g = mergeGeos(list);
    for (const [q] of list) q.dispose();
    return (PROTO[key] = { g, h, mat: 'vc' });
  }

  /* per-track world (built once per track) */
  let W = null;
  function trackKey(G) {
    const th = (window.KartTracks && KartTracks.cur) || { id: 'sunny' };
    return th.id + '|' + G.N + '|' + (G.segs[7] && G.segs[7].sp.length) + '|' + G.segs[G.N >> 1].curve;
  }
  function disposeWorld() {
    if (!W) return;
    scene.remove(W.root);
    W.root.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          if (m.map && !m.map.__keep) m.map.dispose();
          m.dispose();
        }
      }
    });
    W = null;
  }
  function buildWorld(G, X) {
    disposeWorld();
    const theme = (window.KartTracks && KartTracks.cur) || { id: 'sunny' },
      TR = centre(G, X),
      root = new T.Group(),
      N = G.N,
      segs = G.segs,
      SEG = X.SEG;
    W = { key: trackKey(G), TR, root, theme, boxes: [], coins: [], dyn: {} };
    const night = !!theme.night;
    // sky + fog
    const fogC = theme.fog || [205, 232, 250];
    const fogCol = new T.Color(fogC[0] / 255, fogC[1] / 255, fogC[2] / 255);
    scene.fog = new T.Fog(fogCol, 60, night ? 260 : 340);
    scene.background = fogCol.clone();
    const sky = theme.sky || ['#2E8BFF', '#7FC8FF', '#D8F1FF'];
    {
      const g = new T.SphereGeometry(1500, 24, 16),
        c = [],
        p = g.attributes.position,
        a = C3(sky[0]),
        b = C3(sky[1]),
        d = C3(sky[2]);
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / 1500,
          q = new T.Color();
        if (y > 0.25) q.copy(b).lerp(a, Math.min(1, (y - 0.25) / 0.6));
        else q.copy(d).lerp(b, Math.max(0, (y + 0.05) / 0.3));
        c.push(q.r, q.g, q.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false });
      const s = new T.Mesh(g, m);
      s.renderOrder = -20;
      s.frustumCulled = false;
      W.sky = s;
      root.add(s);
    }
    // backdrop panorama (the Blender-rendered strip of this track) on a far ring that follows the camera
    {
      const P = window.GNK3D && GNK3D.panos && GNK3D.panos[theme.id];
      const R = 900,
        H = ((R * Math.PI) / 1600) * 400;
      const g = new T.CylinderGeometry(R, R, H, 64, 1, true);
      const im = new Image();
      const t = new T.Texture(im);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = T.RepeatWrapping;
      t.repeat.set(-2, 1);
      im.onload = () => {
        t.needsUpdate = true;
      };
      if (P) im.src = P;
      else if (X.ART && X.ART.sky) {
        t.image = X.ART.sky;
        t.needsUpdate = true;
      }
      const m = new T.MeshBasicMaterial({
        map: t,
        transparent: true,
        side: T.BackSide,
        fog: false,
        depthWrite: false,
        alphaTest: 0.02,
      });
      const s = new T.Mesh(g, m);
      s.renderOrder = -19;
      s.frustumCulled = false;
      W.pano = s;
      W.panoH = H;
      W.panoD = Math.max(
        70,
        ({ sunny: 0.5, beach: 0.5, city: 0.1, desert: 0.34, jungle: 0.5, snow: 0.5, volcano: 0.42 }[theme.id] || 0) *
          H +
          20,
      );
      root.add(s);
    }
    // ground far below everything, the track's grass colour
    {
      const ymin = Math.min(...TR.py) - 3;
      const g = new T.PlaneGeometry(6000, 6000);
      g.rotateX(-Math.PI / 2);
      const m = lam(C3(colOf('#4FB847')));
      if (K.grassT) {
        const gt = grassTex().clone();
        gt.wrapS = gt.wrapT = T.RepeatWrapping;
        gt.repeat.set(900, 900);
        gt.needsUpdate = true;
        m.map = gt;
      }
      const s = new T.Mesh(g, m);
      s.position.y = ymin - 0.5;
      W.ground = s;
      root.add(s);
      W.ymin = ymin;
    }
    // grass verges and slopes following the road (lighter / darker bands like a mown lawn), sand on the beach stretch
    const gA = C3(colOf('#4FB847')),
      gB = C3(colOf('#6CD25C')),
      vA = C3(colOf('#46A940')),
      vB = C3(colOf('#5EC352')),
      tA = C3(colOf('#3E3552')),
      sand = C3('#F1D597'),
      sea = C3('#36A3F0'),
      sh = C3(colOf('#E9D49A')),
      sh2 = C3(colOf('#F0DDA8'));
    const isB = i => segs[i % N].beach,
      isT = i => segs[i % N].tun,
      alt = i => Math.floor((i % N) / 3) % 2;
    const ymin = W.ymin;
    for (const side of [-1, 1]) {
      // shoulder
      root.add(
        new T.Mesh(
          ribbon(TR, side * 1.2, side * 1.45, {
            step: 1,
            cols: 2,
            up: 0.015,
            col: i => (isT(i) ? tA : alt(i) ? sh : sh2),
          }),
          lam(0xffffff, { vertexColors: true }),
        ),
      );
      // verge (flat) then slope down to the ground, 3 bands
      root.add(
        new T.Mesh(
          ribbon(TR, side * 1.45, side * 7, {
            step: 2,
            cols: 3,
            uw: 4,
            vlen: 2.2,
            lim: i =>
              Math.min(
                TR.room[Math.min(i, TR.N)],
                K.foldC ? Math.max(1.75, TR.fold[side > 0 ? 1 : 0][Math.min(i, TR.N)]) : 1e9,
              ),
            up: 0,
            col: (i, u, x) =>
              isB(i) && side < 0 ? sand : isT(i) ? tA : alt(i) ? (u < 0.4 ? vA : gA) : u < 0.4 ? vB : gB,
          }),
          lam(0xffffff, { vertexColors: true, map: grassTex() }),
        ),
      );
      root.add(
        new T.Mesh(
          ribbon(TR, side * 7, side * 26, {
            step: 4,
            cols: 3,
            lim0: !!K.foldC,
            lim: i =>
              Math.min(TR.room[Math.min(i, TR.N)] - 0.4, K.foldC ? TR.fold[side > 0 ? 1 : 0][Math.min(i, TR.N)] : 1e9),
            up: (i, x, u) => -u * u * Math.max(0, TR.py[Math.min(i, N)] - ymin + 1.2),
            uw: 6,
            vlen: 3,
            col: (i, u) => (isB(i) && side < 0 ? (u > 0.3 ? sea : sand) : alt(i) ? gA : gB),
          }),
          lam(0xffffff, K.grassT ? { vertexColors: true, map: grassTex() } : { vertexColors: true }),
        ),
      );
    }
    // the road itself
    const rt = roadTex(theme);
    rt.repeat.set(1, 1);
    const road = new T.Mesh(
      ribbon(TR, -1.03, 1.03, { step: 1, cols: 2, up: 0.03, vlen: 6 * SEG * K.U * 1.0 }),
      std(
        0xffffff,
        Object.assign(
          { map: rt, roughness: theme.id === 'city' ? 0.5 : 0.85 },
          roadGlow(theme)
            ? {
                emissive: 0xffffff,
                emissiveMap: (() => {
                  const g = roadGlow(theme);
                  g.repeat.copy(rt.repeat);
                  return g;
                })(),
                emissiveIntensity: 0.9,
              }
            : {},
        ),
      ),
    );
    W.road = road;
    root.add(road);
    // kerbs: red / white every 2 segments (themed), a little raised
    const ra = C3(colOf('#E8394B')),
      rb = C3(colOf('#FFFFFF'));
    for (const side of [-1, 1])
      root.add(
        new T.Mesh(
          ribbon(TR, side * 1.03, side * 1.2, {
            step: 1,
            cols: 2,
            up: (i, x, u) => 0.03 + (side > 0 ? u : 1 - u) * 0.05,
            col: i => (isT(i) ? tA : Math.floor((i % N) / 2) % 2 ? ra : rb),
          }),
          std(0xffffff, { vertexColors: true, roughness: 0.5 }),
        ),
      );
    if (K.walls) {
      const wR = C3(colOf('#E8394B')),
        wW = C3('#FFFFFF'),
        wC = C3(colOf('#D7DCE6')),
        wC2 = C3(colOf('#C6CCD8')),
        cap = C3(colOf('#3F6FD8')),
        wallH = i => {
          const q = segs[i % N];
          return q.tun || Math.min((i - X.LINE + N) % N, (X.LINE - i + N) % N) < 3 ? 0 : 0.55;
        };
      const wcol = i => {
        const q = segs[i % N];
        return Math.abs(q.curve || 0) >= 2 ? (Math.floor(i / 2) % 2 ? wR : wW) : Math.floor(i / 6) % 2 ? wC : wC2;
      };
      for (const side of [-1, 1]) {
        root.add(
          new T.Mesh(
            ribbon(TR, side * 1.5, side * 1.5004, {
              step: 1,
              cols: 2,
              up: (i, x, u) => 0.02 + u * wallH(i),
              col: i => wcol(i),
            }),
            std(0xffffff, { vertexColors: true, roughness: 0.55, side: T.DoubleSide }),
          ),
        );
        root.add(
          new T.Mesh(
            ribbon(TR, side * 1.49, side * 1.55, {
              step: 1,
              cols: 2,
              up: i => (wallH(i) ? wallH(i) + 0.03 : -0.3),
              col: i => (Math.abs(segs[i % N].curve || 0) >= 2 ? wW : cap),
            }),
            std(0xffffff, { vertexColors: true, roughness: 0.45 }),
          ),
        );
      }
    }
    // more jumps: up to 2 extra ramps on long straights (the race itself jumps on them too), and a boost pad on the inside line of the 2 tightest turns
    if (K.jumps && !G.__kvJ) {
      G.__kvJ = 1;
      const has = i => {
        for (let k = -70; k <= 70; k++) {
          const q = segs[(i + k + N) % N];
          if (q.ramp || q.line) return true;
        }
        return false;
      };
      let add = 0;
      for (let i = 30; i < N - 50 && add < 2; i += 5) {
        let ok = true;
        for (let k = -25; k <= 30; k++) {
          const q = segs[(i + k + N) % N];
          if (Math.abs(q.curve || 0) > 0.6 || q.tun || q.pad !== undefined || q.boxes || q.surf) {
            ok = false;
            break;
          }
        }
        if (!ok || has(i)) continue;
        for (let k = 0; k < 3; k++) segs[i + k].ramp = 1;
        add++;
        i += 120;
      }
      const turns = [];
      for (let i = 0; i < N; i++) {
        const c = segs[i].curve || 0;
        if (Math.abs(c) >= 4 && !segs[i].tun) turns.push([Math.abs(c), i]);
      }
      turns.sort((a, b) => b[0] - a[0]);
      const used = [];
      for (const [, i] of turns) {
        if (used.length >= 2 || used.some(j => Math.abs(j - i) < 80)) continue;
        let ok = true;
        for (let k = 0; k < 4; k++) {
          const q = segs[(i + k) % N];
          if (q.pad !== undefined || q.ramp || q.boxes) ok = false;
        }
        if (!ok) continue;
        for (let k = 0; k < 4; k++) segs[(i + k) % N].pad = Math.sign(segs[i].curve) * 0.74;
        used.push(i);
      }
    }
    // road decals: start line, boost pads, ramps, sand / mud / ice
    const decal = (i0, n, x0, x1, mat, up) => {
      const o = tmpAt(),
        pos = [],
        uv = [],
        idx = [];
      for (let k = 0; k <= n; k++) {
        for (const [x, u] of [
          [x0, 0],
          [x1, 1],
        ]) {
          atI(TR, Math.min(N, i0 + k), x, o, up || 0.045);
          pos.push(o.p.x, o.p.y, o.p.z);
          uv.push(u, k / n);
        }
        if (k) {
          const a = (k - 1) * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new T.Mesh(g, mat);
      root.add(m);
      return m;
    };
    const LINE = X.LINE;
    if (K.edge2) {
      const am = std(0xffffff, {
        map: arrowTex(),
        transparent: true,
        roughness: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        depthWrite: false,
      });
      const amL = am.clone();
      const tl = arrowTex().clone();
      tl.repeat.set(-1, 1);
      tl.wrapS = T.RepeatWrapping;
      tl.offset.set(1, 0);
      tl.needsUpdate = true;
      amL.map = tl;
      let last = -99;
      for (let i = 12; i < N - 12; i++) {
        const c0 = segs[i].curve || 0,
          c1 = segs[i + 10] ? segs[i + 10].curve || 0 : 0;
        if (
          Math.abs(c0) >= 2 ||
          Math.abs(c1) < 3 ||
          i - last < 40 ||
          segs[i].tun ||
          segs[i].pad !== undefined ||
          Math.abs(i - LINE) < 8
        )
          continue;
        last = i;
        const sd = Math.sign(c1);
        decal(i, 8, sd > 0 ? -0.75 : 0.05, sd > 0 ? -0.05 : 0.75, sd > 0 ? am : amL, 0.046);
      }
    }
    {
      const m = std(0xffffff, { map: checkTex(), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
      decal(LINE, 3, -1.0, 1.0, m, 0.05);
    }
    const padM = std(0xffffff, {
        map: padTex(),
        emissive: 0xff8a1f,
        emissiveIntensity: 0.35,
        roughness: 0.4,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      rampM = std(0xffffff, {
        map: rampTex(),
        emissive: 0x2f8fff,
        emissiveIntensity: 0.25,
        roughness: 0.4,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
    const SURF = { sand: ['#E0BC76', 0.95], mud: ['#6E4E30', 0.97], ice: ['#C6ECFF', 0.8] };
    for (let i = 0; i < N; i++) {
      const s = segs[i];
      if (s.pad !== undefined && (i === 0 || segs[i - 1].pad === undefined)) {
        let n = 1;
        while (segs[i + n] && segs[i + n].pad !== undefined) n++;
        decal(i, n, s.pad - 0.17, s.pad + 0.17, padM, 0.05);
      }
      if (s.ramp && (i === 0 || !segs[i - 1].ramp)) {
        let n = 1;
        while (segs[i + n] && segs[i + n].ramp) n++;
        if (K.jumps) rampWedge(TR, i, n, root, rampM);
        else decal(i, n, -0.9, 0.9, rampM, 0.05);
      }
      if (s.surf && (i === 0 || segs[i - 1].surf !== s.surf)) {
        let n = 1;
        while (segs[i + n] && segs[i + n].surf === s.surf) n++;
        const q = SURF[s.surf];
        if (q)
          decal(
            i,
            n,
            -0.98,
            0.98,
            std(C3(q[0]), {
              transparent: q[1] < 1,
              opacity: q[1],
              roughness: s.surf === 'ice' ? 0.15 : 0.95,
              polygonOffset: true,
              polygonOffsetFactor: -1,
            }),
            0.04,
          );
      }
    }
    // tunnels: an arch over the road with warm lamps, a portal at each end
    buildTunnels(G, X, TR, root, theme);
    // arches over the road + the start gantry
    buildArches(G, X, TR, root, theme);
    // roadside pieces
    buildProps(G, X, TR, root, theme);
    try {
      if (window.__ktrk)
        __ktrk.deco(theme.id, {
          T,
          root,
          TR,
          atI,
          M4,
          std,
          lam,
          mergeGeos,
          C3,
          segs,
          N,
          hw: TR.hw,
          LINE: X.LINE || 0,
          o: tmpAt(),
        });
    } catch (e) {
      console.warn('ktrk deco', e);
    }
    try {
      buildEdge(G, X, TR, root, theme);
    } catch (e) {
      console.warn('kv3 edge', e);
    }
    // item boxes + coins (dynamic visibility)
    buildPickups(G, X, TR, root);
    // lights for the theme
    HEMI.color.set(night ? 0x8090ff : 0xeef6ff);
    HEMI.groundColor.set(night ? 0x302040 : 0x8fae6a);
    HEMI.intensity = night ? 0.9 : 1.45;
    SUN.intensity = night ? 0.9 : 2.45;
    SUN.color.set(theme.id === 'beach' || theme.id === 'volcano' ? 0xffc89a : 0xfff0d8);
    SUN.shadow.intensity = night ? 0.55 : 0.8;
    root.traverse(o => {
      if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) o.receiveShadow = true;
    });
    scene.add(root);
  }

  // busier track edges: tyre walls on the outside of tight turns, flags on poles
  // flower + grass tufts on the verges, a low rumble strip of bollards in towns. All instanced; off with K.edge = 0
  function buildEdge(G, X, TR, root, theme) {
    if (!K.edge) return;
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      id = theme.id || 'sunny',
      night = !!theme.night;
    const grassy = /sunny|jungle|beach|volcano/.test(id),
      snowy = id === 'snow',
      sandy = id === 'desert';
    let sd = 99;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const room = i => TR.room[Math.min(i, TR.N)] || 9;
    // tyre walls
    const tyreG = new T.TorusGeometry(0.32, 0.14, 8, 16).rotateX(Math.PI / 2),
      tw = [];
    for (let i = 0; i < N; i += 2) {
      const c = segs[i].curve || 0;
      if (Math.abs(c) < 3 || segs[i].tun) continue;
      const side = c > 0 ? -1 : 1,
        x = side * 1.62;
      if (room(i) < 1.9) continue;
      tw.push([i, x]);
    }
    if (tw.length) {
      const mt = new T.InstancedMesh(tyreG, std(C3('#26262E'), { roughness: 0.7 }), tw.length * 3),
        rim = new T.InstancedMesh(
          new T.TorusGeometry(0.32, 0.05, 6, 16).rotateX(Math.PI / 2),
          std(C3('#FFFFFF'), { roughness: 0.5 }),
          tw.length * 3,
        ),
        rim2 = new T.InstancedMesh(rim.geometry, std(C3(colOf('#E8394B')), { roughness: 0.5 }), tw.length * 3);
      let a = 0,
        b = 0,
        cc = 0;
      tw.forEach(([i, x], n) => {
        atI(TR, i, x, o, 0);
        for (let h = 0; h < 3; h++) {
          mt.setMatrixAt(a++, M4(o.p.x, o.p.y + 0.14 + h * 0.27, o.p.z, 1, 1, 1, 0));
          const m = M4(o.p.x, o.p.y + 0.29 + h * 0.27, o.p.z, 1, 1, 1, 0);
          if ((n + h) % 2) rim.setMatrixAt(b++, m);
          else rim2.setMatrixAt(cc++, m);
        }
      });
      mt.count = a;
      rim.count = b;
      rim2.count = cc;
      for (const m of [mt, rim, rim2]) {
        m.instanceMatrix.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
    }
    // flags on poles every ~14 segments, both sides, theme colours
    const fl = [];
    for (let i = 7; i < N; i += 14) {
      if (segs[i].tun) continue;
      for (const side of [-1, 1]) if (room(i) > 2.4) fl.push([i, side * 1.95]);
    }
    if (fl.length) {
      const pole = new T.InstancedMesh(
        new T.CylinderGeometry(0.04, 0.05, 2.6, 6).translate(0, 1.3, 0),
        std(C3('#E8EDF5'), { roughness: 0.4, metalness: 0.3 }),
        fl.length,
      );
      const cols = ['#FF4F8B', '#FFD24A', '#3FA9FF', '#3DD68C', '#A66BFF', '#FF8A3D'];
      const flag = new T.InstancedMesh(
        new T.PlaneGeometry(0.9, 0.55).translate(0.45, 2.3, 0),
        std(0xffffff, { side: T.DoubleSide, roughness: 0.6, emissive: night ? 0x222222 : 0 }),
        fl.length,
      );
      fl.forEach(([i, x], n) => {
        atI(TR, i, x, o, 0);
        pole.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1));
        flag.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h + Math.PI / 2 + (x > 0 ? Math.PI : 0) + 0.4));
        flag.setColorAt(n, C3(cols[n % cols.length]));
      });
      if (K.life)
        flag.material.onBeforeCompile = sh => {
          sh.uniforms.uT = V.crowdT = V.crowdT || { value: 0 };
          sh.vertexShader =
            'uniform float uT;\n' +
            sh.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\nfloat fx = clamp(position.x / .9, 0., 1.);\n#ifdef USE_INSTANCING\nfloat ph = float(gl_InstanceID) * 1.7;\n#else\nfloat ph = 0.;\n#endif\ntransformed.z += sin(uT * 7. - position.x * 7. + ph) * .1 * fx; transformed.y += sin(uT * 5. - position.x * 5. + ph) * .03 * fx;',
            );
        };
      for (const m of [pole, flag]) {
        m.instanceMatrix.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
      if (flag.instanceColor) flag.instanceColor.needsUpdate = true;
      W.flags = flag;
      W.flagL = fl;
    }
    // flower + grass tufts on the verges
    if (grassy || snowy || sandy) {
      const tufts = [],
        flw = [];
      for (let i = 0; i < N; i++) {
        if (segs[i].tun || segs[i].beach) continue;
        for (const side of [-1, 1]) {
          const lim = Math.min(room(i), 6);
          if (lim < 1.7) continue;
          const k = grassy ? 3 : 1;
          for (let j = 0; j < k; j++) {
            const x = side * (1.55 + r() * (lim - 1.6));
            if (r() < (grassy ? 0.35 : 0.5)) tufts.push([i, x, 0.7 + r() * 0.7]);
            else if (grassy && r() < 0.5) flw.push([i, x, 0.8 + r() * 0.5]);
          }
        }
      }
      const tg = new T.ConeGeometry(0.09, 0.42, 4).translate(0, 0.2, 0),
        tufG = mergeGeos([
          [tg, new T.Matrix4(), '#ffffff'],
          [tg, new T.Matrix4().makeRotationZ(0.4).setPosition(0.06, 0, 0), '#ffffff'],
          [tg, new T.Matrix4().makeRotationZ(-0.4).setPosition(-0.06, 0, 0.03), '#ffffff'],
          [tg, new T.Matrix4().makeRotationX(0.4).setPosition(0, 0, 0.06), '#ffffff'],
        ]);
      const tc = snowy ? '#EAF4FF' : sandy ? '#B9A26A' : '#5DAE3E';
      if (tufts.length) {
        const m = new T.InstancedMesh(tufG, lam(C3(tc), { vertexColors: true }), tufts.length);
        tufts.forEach(([f, x, sc], n) => {
          atI(TR, Math.min(N, f), x, o, 0);
          m.setMatrixAt(n, M4(o.p.x, o.p.y - 0.02, o.p.z, sc, sc * (0.8 + (n % 5) * 0.1), sc, n * 1.7));
        });
        m.instanceMatrix.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
      if (flw.length) {
        const pet = new T.SphereGeometry(0.07, 6, 4),
          fG = mergeGeos([
            [new T.CylinderGeometry(0.012, 0.012, 0.3, 4).translate(0, 0.15, 0), new T.Matrix4(), '#3F8E35'],
            ...[0, 1, 2, 3, 4].map(k => [
              pet,
              new T.Matrix4().makeTranslation(Math.cos(k * 1.256) * 0.08, 0.31, Math.sin(k * 1.256) * 0.08),
              '#ffffff',
            ]),
            [new T.SphereGeometry(0.05, 6, 4), new T.Matrix4().makeTranslation(0, 0.32, 0), '#FFD24A'],
          ]);
        const m = new T.InstancedMesh(fG, lam(0xffffff, { vertexColors: true }), flw.length),
          fc = ['#FF7FB0', '#FFFFFF', '#B58CFF', '#FF6B6B', '#FFE066'];
        flw.forEach(([f, x, sc], n) => {
          atI(TR, Math.min(N, f), x, o, 0);
          m.setMatrixAt(n, M4(o.p.x, o.p.y - 0.02, o.p.z, sc, sc, sc, n));
          m.setColorAt(n, C3(fc[n % fc.length]));
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
    }
    try {
      if (K.edge2) buildEdge2(G, X, TR, root, theme, room, r);
    } catch (e) {
      console.warn('kv3 edge2', e);
    }
  }
  function buildEdge2(G, X, TR, root, theme, room, r) {
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      LINE = X.LINE || 0,
      night = !!theme.night,
      hw = TR.hw;
    // crowds: little cheering people (body + raised arms, head) that bounce
    const ppl = [];
    for (let i = 0; i < N; i++) {
      if (segs[i].tun) continue;
      const nearL = Math.min((i - LINE + N) % N, (LINE - i + N) % N) < 22,
        c = segs[i].curve || 0;
      for (const side of [-1, 1]) {
        const lim = room(i);
        if (lim < 3.2) continue;
        let k = 0;
        if (nearL) k = K.crowd2 ? 4 : 3;
        else if (Math.abs(c) >= 3 && (c > 0 ? -1 : 1) === side && i % 2 === 0)
          k = r() < (K.crowd2 ? 0.8 : 0.55) ? (K.crowd2 ? 3 : 2) : 0;
        for (let j = 0; j < k; j++)
          ppl.push([i, side * ((K.crowd2 ? 1.95 : 2.35) + r() * Math.min(K.crowd2 ? 1.0 : 1.4, lim - 2.6))]);
      }
    }
    if (ppl.length) {
      const tops = ['#FF4F8B', '#3FA9FF', '#FFD24A', '#3DD68C', '#A66BFF', '#FF8A3D', '#FFFFFF', '#E8394B'],
        skins = ['#F6D2B8', '#E8B48F', '#C98E63', '#8A5A3C', '#F2C3A0'];
      const bodyG = mergeGeos([
        [new T.CylinderGeometry(0.13, 0.17, 0.5, 8).translate(0, 0.45, 0), new T.Matrix4(), '#ffffff'],
        [
          new T.CylinderGeometry(0.045, 0.045, 0.36, 6).translate(0, 0.18, 0),
          new T.Matrix4().makeRotationZ(0.5).setPosition(0.15, 0.62, 0),
          '#ffffff',
        ],
        [
          new T.CylinderGeometry(0.045, 0.045, 0.36, 6).translate(0, 0.18, 0),
          new T.Matrix4().makeRotationZ(-0.5).setPosition(-0.15, 0.62, 0),
          '#ffffff',
        ],
        [
          new T.CylinderGeometry(0.07, 0.07, 0.24, 6).translate(0, 0.12, 0),
          new T.Matrix4().setPosition(0.07, 0, 0),
          '#3A3F55',
        ],
        [
          new T.CylinderGeometry(0.07, 0.07, 0.24, 6).translate(0, 0.12, 0),
          new T.Matrix4().setPosition(-0.07, 0, 0),
          '#3A3F55',
        ],
      ]);
      const headG = new T.SphereGeometry(0.13, 10, 8).translate(0, 0.86, 0);
      const bob = m => {
        m.onBeforeCompile = sh => {
          sh.uniforms.uT = V.crowdT = V.crowdT || { value: 0 };
          sh.uniforms.uPp = V.crowdP = V.crowdP || { value: new T.Vector3(0, -1e5, 0) };
          sh.vertexShader =
            'uniform float uT;\nuniform vec3 uPp;\n' +
            sh.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat cn = smoothstep(26., 6., distance(instanceMatrix[3].xz, uPp.xz));\ntransformed.y += abs(sin(uT * (5.5 + cn * 3.) + float(gl_InstanceID) * 1.93)) * (.16 + cn * .38);\ntransformed.x += sin(uT * 9. + float(gl_InstanceID)) * .06 * cn;\n#endif',
            );
        };
        return m;
      };
      const bm = bob(lam(0xffffff, { vertexColors: true })),
        hm = bob(lam(0xffffff));
      const B = new T.InstancedMesh(bodyG, bm, ppl.length),
        H = new T.InstancedMesh(headG, hm, ppl.length);
      ppl.forEach(([i, x], n) => {
        atI(TR, i, x, o, 0);
        const cs = K.crowd2 ? 1.3 + r() * 0.2 : 1.15;
        const m = M4(
          o.p.x,
          o.p.y - 0.02,
          o.p.z,
          cs,
          cs,
          cs,
          o.h + (x > 0 ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 0.6,
        );
        B.setMatrixAt(n, m);
        H.setMatrixAt(n, m);
        B.setColorAt(n, C3(tops[Math.floor(r() * tops.length)]));
        H.setColorAt(n, C3(skins[Math.floor(r() * skins.length)]));
      });
      for (const m of [B, H]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        m.castShadow = true;
        root.add(m);
      }
    }
    // bunting: posts every 6 segments on the straights, coloured triangles hanging between them
    const bp = [],
      bf = [];
    const bc = ['#FF4F8B', '#FFFFFF', '#3FA9FF', '#FFD24A', '#3DD68C'];
    for (let i = 0; i < N - 6; i += 6) {
      let ok = true;
      for (let k = 0; k <= 6; k++) {
        const q = segs[i + k];
        if (!q || q.tun || Math.abs(q.curve || 0) >= 2 || room(i + k) < 2.7) ok = false;
      }
      if (!ok || Math.min((i - LINE + N) % N, (LINE - i + N) % N) < 8) continue;
      for (const side of [-1, 1]) {
        const x = side * 2.25;
        bp.push([i, x], [i + 6, x]);
        for (let k = 0; k < 6; k++) bf.push([i + k, x, 2.05 - Math.sin((Math.PI * (k + 0.5)) / 6) * 0.35, bf.length]);
      }
    }
    if (bf.length) {
      const P = new T.InstancedMesh(
        new T.CylinderGeometry(0.04, 0.05, 2.3, 6).translate(0, 1.15, 0),
        std(C3('#E8EDF5'), { roughness: 0.4 }),
        bp.length,
      );
      bp.forEach(([i, x], n) => {
        atI(TR, Math.min(i, N), x, o, 0);
        P.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1));
      });
      const tri = new T.BufferGeometry();
      tri.setAttribute('position', new T.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.42, 0], 3));
      tri.computeVertexNormals();
      const F = new T.InstancedMesh(
        tri,
        std(0xffffff, { side: T.DoubleSide, roughness: 0.6, emissive: night ? 0x333333 : 0 }),
        bf.length,
      );
      bf.forEach(([i, x, y, k], n) => {
        atI(TR, i, x, o, 0);
        F.setMatrixAt(n, M4(o.p.x, o.p.y + y, o.p.z, 1, 1, 1, o.h + Math.PI / 2));
        F.setColorAt(n, C3(bc[k % bc.length]));
      });
      for (const m of [P, F]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
    }
    // balloon arches over the road at three spots on the lap (pink and white, a little shiny)
    let made = 0;
    for (const f of [0.22, 0.47, 0.72]) {
      let i = Math.round(N * f);
      let tries = 0;
      while (
        tries++ < 30 &&
        (segs[i].tun || segs[i].line || segs[i].arch || Math.abs(segs[i].curve || 0) >= 3 || Math.abs(i - LINE) < 10)
      )
        i = (i + 3) % N;
      if (tries >= 30) continue;
      atI(TR, i, 0, o, 0);
      const W2 = hw * 1.28,
        pts = [];
      for (let k = 0; k <= 24; k++) {
        const a = (Math.PI * k) / 24;
        pts.push(new T.Vector3(-Math.cos(a) * W2, Math.sin(a) * 4.6, 0));
      }
      const tg = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.5, 10),
        cols = [];
      const pc = C3(colOf('#FF5FA2')),
        wc = C3('#FFFFFF'),
        rs = 11;
      for (let a = 0; a < tg.attributes.position.count; a++) {
        const q = Math.floor(a / rs) % 4 < 2 ? pc : wc;
        cols.push(q.r, q.g, q.b);
      }
      tg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      const m = new T.Mesh(tg, std(0xffffff, { vertexColors: true, roughness: 0.3 }));
      m.position.copy(o.p);
      m.rotation.y = o.h;
      m.castShadow = true;
      root.add(m);
      made++;
    }
    if (K.scen) buildScenery(G, X, TR, root, theme, room, r);
    try {
      buildLamps(G, TR, root, theme.id || 'sunny', room, r);
    } catch (e) {
      console.warn('kv3 lamps', e);
    }
    try {
      buildSnow(G, TR, root, theme.id || 'sunny', room, r);
    } catch (e) {
      console.warn('kv3 snow', e);
    }
    if (K.life)
      try {
        buildLife(G, X, TR, root, theme);
      } catch (e) {
        console.warn('kv3 life', e);
      }
    if (K.far)
      try {
        buildFar(G, X, TR, root, theme);
      } catch (e) {
        console.warn('kv3 far', e);
      }
  }
  // a living background: a flock of birds circling over the course (day tracks) and a little train running round the outside (sunny, snow, city)
  function buildLife(G, X, TR, root, theme) {
    const id = theme.id || 'sunny',
      night = !!theme.night;
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9,
      y1 = -1e9,
      y0 = 1e9;
    for (let i = 0; i < TR.N; i++) {
      x0 = Math.min(x0, TR.px[i]);
      x1 = Math.max(x1, TR.px[i]);
      z0 = Math.min(z0, TR.pz[i]);
      z1 = Math.max(z1, TR.pz[i]);
      y1 = Math.max(y1, TR.py[i]);
      y0 = Math.min(y0, TR.py[i]);
    }
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      ext = Math.max(x1 - x0, z1 - z0);
    W.life = { cx, cz, ext, y1, y0 };
    if (!night) {
      const bg = new T.BufferGeometry();
      bg.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0, 0, 0.1, -0.9, 0.25, -0.2, 0, 0.05, -0.15, 0, 0, 0.1, 0.9, 0.25, -0.2, 0, 0.05, -0.15],
          3,
        ),
      );
      bg.computeVertexNormals();
      const n = 14,
        m = new T.InstancedMesh(
          bg,
          new T.MeshBasicMaterial({ color: id === 'snow' ? 0x3a3f52 : 0x2a2a38, side: T.DoubleSide }),
          n,
        );
      m.frustumCulled = false;
      root.add(m);
      W.birds = { m, n };
    }
    if (/sunny|snow|city/.test(id)) {
      const cars = new T.Group(),
        body = id === 'city' ? 0x3a6ff0 : 0xe8394b,
        roofC = id === 'city' ? 0xdfe8ff : 0x2a2a38,
        win = id === 'city' ? std(0xfff2b0, { emissive: 0xffe08a, emissiveIntensity: 0.8 }) : std(0xffe9a8);
      for (let k = 0; k < 5; k++) {
        const g = new T.Group();
        const b = new T.Mesh(
          new T.BoxGeometry(2.4, 1.6, 5.2).translate(0, 1.2, 0),
          std(k === 0 ? body : [0xffd24a, 0x3dd68c, 0x3fa9ff, 0xff8fc4][k % 4], { roughness: 0.4 }),
        );
        g.add(b);
        const rf = new T.Mesh(new T.BoxGeometry(2.6, 0.25, 5.4).translate(0, 2.1, 0), std(roofC));
        g.add(rf);
        for (const sx of [-1.21, 1.21]) {
          const w = new T.Mesh(new T.PlaneGeometry(4, 0.6), win);
          w.position.set(sx, 1.4, 0);
          w.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          g.add(w);
        }
        if (k === 0 && id !== 'city') {
          const ch = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 1.2, 10).translate(0, 2.6, 1.6), std(0x2a2a38));
          g.add(ch);
        }
        for (const sx of [-1, 1])
          for (const sz of [-1.6, 1.6]) {
            const wh = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.3, 12).rotateZ(Math.PI / 2), std(0x222228));
            wh.position.set(sx * 1.1, 0.45, sz);
            g.add(wh);
          }
        g.traverse(o => {
          if (o.isMesh) o.castShadow = true;
        });
        cars.add(g);
      }
      root.add(cars);
      const m = ext * 0.2 + 30;
      W.train = { cars, x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m, y: y0 - 0.2 };
    }
  }

  /* mountains with rocky ridges, a darker foot and a jagged snow cap instead of one plain 8-sided cone */
  function mtnGeo(cols, snow) {
    const g = new T.ConeGeometry(1, 1, 18, 7).translate(0, 0.5, 0),
      p = g.attributes.position,
      c = [];
    const n2 = (a, y) => Math.sin(a * 5 + y * 3) * 0.5 + Math.sin(a * 11 - y * 7) * 0.3 + Math.sin(a * 3 + 1.7) * 0.4;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.atan2(z, x),
        rr = Math.hypot(x, z);
      if (rr > 1e-4 && y < 0.999) {
        const k = 1 + n2(a, y) * 0.13 * (1 - y);
        p.setX(i, x * k);
        p.setZ(i, z * k);
        p.setY(i, y + n2(a * 1.3, y) * 0.025 * (1 - y));
      }
    }
    g.computeVertexNormals();
    g.computeBoundingBox();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.atan2(z, x);
      const cap = 0.76 + 0.07 * Math.sin(a * 6) + 0.06 * Math.sin(a * 13 + 1);
      const ridge = 0.5 + 0.5 * Math.sin(a * 9 + y * 4);
      let q;
      if (snow && y > cap) q = C3('#FFFFFF').lerp(C3('#B9C8E4'), ridge * 0.55);
      else {
        q = C3(cols[0]).lerp(C3(cols[1] || cols[0]), ridge);
        q.multiplyScalar(0.5 + 0.5 * y + 0.14 * ridge);
        if (snow && y > cap - 0.07) q.lerp(C3('#EEF3FB'), 0.5);
      }
      c.push(q.r, q.g, q.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return g;
  }

  /*
   * city towers get depth: a pastel tint each, a wide cornice + roof ledge, a rooftop box and
   * antenna, and a lit shop band with an awning at street level
   */
  const TWC = ['#FFFFFF', '#FFE1EC', '#DDEBFF', '#FFF0CF', '#E2F6EA', '#EFE3FF'];
  let TRIMG = {};
  function trimGeo(night) {
    const k = night ? 1 : 0;
    if (TRIMG[k]) return TRIMG[k];
    return (TRIMG[k] = mergeGeos([
      [new T.BoxGeometry(1.08, 0.025, 1.08), new T.Matrix4().makeTranslation(0, 1.0, 0), '#D9DCE6'],
      [new T.BoxGeometry(1.03, 0.012, 1.03), new T.Matrix4().makeTranslation(0, 0.62, 0), '#C9CDD8'],
      [new T.BoxGeometry(0.38, 0.06, 0.32), new T.Matrix4().makeTranslation(0.15, 1.04, -0.1), '#8A90A0'],
      [new T.CylinderGeometry(0.08, 0.08, 0.07, 10), new T.Matrix4().makeTranslation(-0.25, 1.045, 0.2), '#B07A55'],
      [new T.CylinderGeometry(0.006, 0.006, 0.16, 5), new T.Matrix4().makeTranslation(-0.3, 1.09, -0.3), '#5A5F6E'],
      [
        new T.BoxGeometry(1.012, 0.07, 1.012),
        new T.Matrix4().makeTranslation(0, 0.035, 0),
        night ? '#FFD98A' : '#3B4256',
      ],
      ...[0.2, 0.4, 0.8].map(y => [
        new T.BoxGeometry(1.035, 0.01, 1.035),
        new T.Matrix4().makeTranslation(0, y, 0),
        '#C8C2F0',
      ]),
      ...[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([x, z]) => [
        new T.BoxGeometry(0.07, 1, 0.07),
        new T.Matrix4().makeTranslation(x * 0.5, 0.5, z * 0.5),
        '#D7D2F6',
      ]),
      ...[
        [0, 0.512],
        [0, -0.512],
      ].map(([x, z]) => [
        new T.BoxGeometry(0.035, 0.93, 0.02),
        new T.Matrix4().makeTranslation(x, 0.535, z),
        '#B6AEE8',
      ]),
      ...[
        [0.512, 0],
        [-0.512, 0],
      ].map(([x, z]) => [
        new T.BoxGeometry(0.02, 0.93, 0.035),
        new T.Matrix4().makeTranslation(x, 0.535, z),
        '#B6AEE8',
      ]),
      [new T.BoxGeometry(1.1, 0.012, 1.1), new T.Matrix4().makeTranslation(0, 0.078, 0), '#F2559A'],
    ]));
  }
  // real 3D layers behind the track: rolling hills close in, mountains / mesas / towers further out, so the backdrop slides past instead of being one flat painting
  function buildFar(G, X, TR, root, theme) {
    const id = theme.id || 'sunny',
      night = !!theme.night;
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9,
      y0 = 1e9;
    for (let i = 0; i < TR.N; i++) {
      x0 = Math.min(x0, TR.px[i]);
      x1 = Math.max(x1, TR.px[i]);
      z0 = Math.min(z0, TR.pz[i]);
      z1 = Math.max(z1, TR.pz[i]);
      y0 = Math.min(y0, TR.py[i]);
    }
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      hx = (x1 - x0) / 2,
      hz = (z1 - z0) / 2;
    let sd = 77;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const gy = W.ymin != null ? W.ymin : y0 - 3;
    const ring = (m, k) => {
      const a = k * TAU + (r() - 0.5) * 0.08,
        c = Math.cos(a),
        sn = Math.sin(a);
      const f =
        Math.min((hx + m) / Math.max(0.01, Math.abs(c)), (hz + m) / Math.max(0.01, Math.abs(sn))) * (0.95 + r() * 0.1);
      return [cx + c * f, cz + sn * f];
    };
    const P = {
      sunny: [['#5DBB4F', '#4AA645', '#78C95E'], ['#8E9DC0', '#7D8DB2'], 1],
      jungle: [['#2F9A47', '#3BAA50', '#25803C'], ['#3E7A55', '#356A4A'], 0],
      snow: [['#F4F7FF', '#E4ECFA', '#FFFFFF'], K.mtn2 ? ['#7D8BB0', '#66749C'] : ['#9AA8C8', '#8796BA'], 1],
      beach: [['#F1D597', '#E8C77E', '#F6DFA8'], ['#C9A27A', '#B88F68'], 0],
      desert: [['#E8B26A', '#DFA35A', '#F0C07D'], ['#C9774A', '#B86A40'], 0],
      volcano: [['#4A3A46', '#3D3040', '#57434F'], ['#2E2430', '#3A2C38'], 0],
      city: [null, null, 0],
      star: [null, null, 0],
      ...(window.__ktrk ? __ktrk.FAR : {}),
    }[id] || [['#5DBB4F', '#4AA645', '#78C95E'], ['#8E9DC0', '#7D8DB2'], 1];
    const vc = (g, cols, top, topC) => {
      const p = g.attributes.position,
        c = [];
      g.computeBoundingBox();
      const h = g.boundingBox.max.y;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / h;
        const q = C3(cols[i % cols.length]).lerp(C3(cols[0]), 0.5);
        if (top && y > top) q.copy(C3(topC));
        else q.multiplyScalar(0.82 + 0.25 * y);
        c.push(q.r, q.g, q.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      return g;
    };
    const mat = lam(0xffffff, { vertexColors: true, flatShading: false });
    if (P[0]) {
      // near hills / dunes
      const n = 34,
        hg = vc(new T.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2), P[0]),
        m = new T.InstancedMesh(hg, mat, n);
      for (let k = 0; k < n; k++) {
        const [x, z] = ring(45 + r() * 50, k / n),
          w = 28 + r() * 40,
          h = 9 + r() * 16;
        m.setMatrixAt(k, M4(x, gy - 1, z, w, h, w * (0.7 + r() * 0.5), r() * TAU));
      }
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      m.receiveShadow = true;
      root.add(m);
    }
    if (P[1]) {
      // far mountains (snow caps on sunny / snow), mesas in the desert / beach, cones on the volcano
      const n = 22,
        mesa = /desert|beach/.test(id);
      const g = mesa
        ? vc(new T.CylinderGeometry(0.75, 1, 1, 9).translate(0, 0.5, 0), P[1])
        : K.mtn2
          ? mtnGeo(P[1], P[2])
          : vc(new T.ConeGeometry(1, 1, 8, 4).translate(0, 0.5, 0), P[1], P[2] ? 0.68 : 0, '#FFFFFF');
      const m = new T.InstancedMesh(
        g,
        K.mtn2 && !mesa ? lam(0xffffff, { vertexColors: true, flatShading: true }) : mat,
        n,
      );
      for (let k = 0; k < n; k++) {
        const [x, z] = ring(120 + r() * 70, (k + 0.5) / n),
          w = mesa ? 30 + r() * 30 : 45 + r() * 40,
          h = mesa ? 22 + r() * 26 : 55 + r() * 55;
        m.setMatrixAt(k, M4(x, gy - 2, z, w, h, w * (0.8 + r() * 0.4), r() * TAU));
      }
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
      if (id === 'volcano') {
        const lm = std(0xff5a1f, { emissive: 0xff4a10, emissiveIntensity: 1.2 });
        for (let k = 0; k < 3; k++) {
          const [x, z] = ring(150, (k * 7 + 2) / 22);
          const c = new T.Mesh(new T.CylinderGeometry(6, 9, 3, 10), lm);
          c.position.set(x, gy + 60, z);
          root.add(c);
        }
      }
    }
    if (id === 'city' || id === 'star') {
      // a far skyline of towers with lit windows
      const n = 60,
        t = winTex(3, night ? 1 : 0),
        bm = std(0xffffff, {
          map: t,
          roughness: 0.7,
          emissive: night ? 0xffd66b : 0,
          emissiveMap: night ? t : null,
          emissiveIntensity: night ? 0.5 : 0,
        }),
        m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bm, n);
      const tr = K.city2
        ? new T.InstancedMesh(trimGeo(night), lam(0xffffff, { vertexColors: true, emissive: night ? 0x2a2440 : 0 }), n)
        : null;
      for (let k = 0; k < n; k++) {
        const [x, z] = ring(60 + r() * 90, k / n),
          w = 10 + r() * 14,
          h = 25 + r() * 70,
          mm = M4(x, gy - 1, z, w, h, w, r() * TAU);
        m.setMatrixAt(k, mm);
        if (tr) {
          tr.setMatrixAt(k, mm);
          m.setColorAt(k, C3(TWC[k % TWC.length]));
        }
      }
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
      if (tr) {
        tr.instanceMatrix.needsUpdate = true;
        tr.computeBoundingSphere();
        root.add(tr);
      }
    }
  }
  // scenery right beside the road: cottages / huts / cabins, rocks, city towers, glowing crystals by theme
  function buildScenery(G, X, TR, root, theme, room, r) {
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      id = theme.id || 'sunny',
      night = !!theme.night,
      hw = TR.hw,
      LINE = X.LINE || 0,
      spots = [];
    const free = (i, side) => {
      for (let k = -4; k <= 4; k++) {
        const q = segs[(i + k + N) % N];
        if (q.tun || q.line || q.arch || q.ramp) return false;
      }
      return Math.min((i - LINE + N) % N, (LINE - i + N) % N) > 16 && room(i) > 4.4;
    };
    let side = 1;
    for (let i = 10; i < N; i += 17) {
      side = -side;
      const c = segs[i].curve || 0;
      const sd = Math.abs(c) >= 3 ? -Math.sign(c) : side;
      if (free(i, sd)) spots.push([i, sd]);
    }
    const houses = /sunny|beach|snow|jungle/.test(id),
      towers = /city|star/.test(id),
      rocky = /desert|volcano|jungle|beach|snow|sunny/.test(id);
    if (houses && spots.length) {
      const L = spots.filter((_, k) => k % 2 === 0);
      const wallG = new T.BoxGeometry(1, 0.8, 0.9).translate(0, 0.4, 0),
        roofG = new T.CylinderGeometry(0.62, 0.62, 1.06, 3, 1)
          .rotateZ(Math.PI / 2)
          .rotateX(Math.PI / 2)
          .scale(1, 0.75, 1)
          .rotateY(Math.PI / 2)
          .translate(0, 1.02, 0);
      const detG = mergeGeos([
        [new T.BoxGeometry(0.22, 0.4, 0.02), new T.Matrix4().makeTranslation(0, 0.2, 0.46), '#6B4A2E'],
        [
          new T.BoxGeometry(0.2, 0.18, 0.02),
          new T.Matrix4().makeTranslation(-0.3, 0.5, 0.46),
          id === 'snow' ? '#FFE9A8' : '#9FD8FF',
        ],
        [
          new T.BoxGeometry(0.2, 0.18, 0.02),
          new T.Matrix4().makeTranslation(0.3, 0.5, 0.46),
          id === 'snow' ? '#FFE9A8' : '#9FD8FF',
        ],
        [new T.BoxGeometry(0.12, 0.4, 0.12), new T.Matrix4().makeTranslation(0.28, 1.25, -0.15), '#8A8F9C'],
      ]);
      const walls = ['#FFF4E0', '#FFE1EC', '#E3F4FF', '#E8FFE6', '#FFF8C8'],
        roofs = id === 'snow' ? ['#FFFFFF'] : ['#E8394B', '#3F6FD8', '#F2559A', '#2FA36B', '#F59B1D'];
      const mW = new T.InstancedMesh(wallG, std(0xffffff, { roughness: 0.7 }), L.length),
        mR = new T.InstancedMesh(roofG, std(0xffffff, { roughness: 0.45 }), L.length),
        mD = new T.InstancedMesh(detG, lam(0xffffff, { vertexColors: true, emissive: night ? 0x332200 : 0 }), L.length);
      L.forEach(([i, sd], n) => {
        const x = sd * (2.9 + r() * 0.6);
        atI(TR, i, x, o, 0);
        const sc = hw * (0.7 + r() * 0.25),
          m = M4(o.p.x, o.p.y - 0.05, o.p.z, sc, sc, sc, o.h + (sd > 0 ? -Math.PI / 2 : Math.PI / 2));
        mW.setMatrixAt(n, m);
        mR.setMatrixAt(n, m);
        mD.setMatrixAt(n, m);
        mW.setColorAt(n, C3(walls[n % walls.length]));
        mR.setColorAt(n, C3(roofs[n % roofs.length]));
      });
      for (const m of [mW, mR, mD]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        m.castShadow = true;
        root.add(m);
      }
    }
    if (towers && spots.length) {
      const t = winTex(1, 1);
      const mat = std(0xffffff, { map: t, roughness: 0.6, emissive: 0xffd66b, emissiveMap: t, emissiveIntensity: 0.5 });
      const L = spots;
      const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length);
      const tr = K.city2
        ? new T.InstancedMesh(
            trimGeo(night),
            lam(0xffffff, { vertexColors: true, emissive: night ? 0x2a2440 : 0 }),
            L.length,
          )
        : null;
      L.forEach(([i, sd], n) => {
        atI(TR, i, sd * (3.2 + r() * 0.8), o, 0);
        const w = hw * (0.9 + r() * 0.4),
          h = hw * (2.2 + r() * 2.5),
          mm = M4(o.p.x, o.p.y - 0.1, o.p.z, w, h, w, o.h);
        m.setMatrixAt(n, mm);
        if (tr) {
          tr.setMatrixAt(n, mm);
          m.setColorAt(n, C3(TWC[n % TWC.length]));
        }
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
      if (tr) {
        tr.instanceMatrix.needsUpdate = true;
        tr.computeBoundingSphere();
        tr.castShadow = true;
        root.add(tr);
      }
    }
    if (/star|volcano|city/.test(id)) {
      const cr = [];
      for (let i = 6; i < N; i += 9)
        for (const sd of [-1, 1]) if (r() < 0.5 && room(i) > 2.6 && !segs[i].tun) cr.push([i, sd * (1.85 + r() * 0.6)]);
      if (cr.length) {
        const col = id === 'volcano' ? 0xff5a2a : id === 'city' ? 0x5fd0ff : 0xb98cff;
        const m = new T.InstancedMesh(
          new T.ConeGeometry(0.18, 0.9, 5).translate(0, 0.4, 0),
          std(col, { emissive: col, emissiveIntensity: 0.7, roughness: 0.3 }),
          cr.length,
        );
        cr.forEach(([i, x], n) => {
          atI(TR, i, x, o, 0);
          const sc = 0.7 + r() * 0.8;
          m.setMatrixAt(n, M4(o.p.x, o.p.y - 0.05, o.p.z, sc, sc * (0.8 + r()), sc, r() * 6));
        });
        m.instanceMatrix.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
    }
    if (rocky) {
      const rk = [];
      for (let i = 4; i < N; i += 7)
        for (const sd of [-1, 1]) {
          if (r() > 0.45 || segs[i].tun || room(i) < 2.4) continue;
          rk.push([i, sd * (1.7 + r() * Math.min(1.4, room(i) - 2))]);
        }
      const rc = {
        desert: ['#C98A52', '#B5743F', '#DDA36A'],
        volcano: ['#3A2A2E', '#4A3438', '#2E2226'],
        snow: ['#E8EEF6', '#B9C3D2', '#9AA6B8'],
        beach: ['#CDBB95', '#B9A57E', '#E0D2AE'],
      }[id] || ['#8E949E', '#7C838E', '#A3A9B2'];
      if (rk.length) {
        const m = new T.InstancedMesh(
          new T.DodecahedronGeometry(0.5, 0),
          std(0xffffff, { roughness: 0.9, flatShading: true }),
          rk.length,
        );
        rk.forEach(([i, x], n) => {
          atI(TR, i, x, o, 0);
          const sc = 0.6 + r() * 1.1;
          m.setMatrixAt(
            n,
            M4(o.p.x, o.p.y + sc * 0.12, o.p.z, sc * (1 + r() * 0.5), sc * (0.6 + r() * 0.5), sc, r() * 6),
          );
          m.setColorAt(n, C3(rc[n % rc.length]));
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        m.castShadow = true;
        root.add(m);
      }
    }
  }
  /* close trackside on the city (street lamps) and volcano (stone torches) so those roads don't feel empty */
  function buildLamps(G, TR, root, id, room, r) {
    if (!K.lamps || !/city|volcano/.test(id)) return;
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      L = [];
    for (let i = 3; i < N; i += 6)
      for (const sd of [-1, 1]) {
        const q = segs[i];
        if (q.tun || q.line || q.arch || q.ramp || room(i) < 2.1) continue;
        L.push([i, sd * 1.62]);
      }
    if (!L.length) return;
    const city = id === 'city';
    const poleG = city
      ? new T.CylinderGeometry(0.035, 0.05, 1.6, 8).translate(0, 0.8, 0)
      : new T.CylinderGeometry(0.13, 0.17, 0.75, 6).translate(0, 0.375, 0);
    const topG = city
      ? new T.SphereGeometry(0.12, 12, 8).translate(0, 1.66, 0)
      : new T.ConeGeometry(0.13, 0.38, 7).translate(0, 0.93, 0);
    const capG = city
      ? new T.CylinderGeometry(0.16, 0.05, 0.09, 10).translate(0, 1.76, 0)
      : new T.CylinderGeometry(0.19, 0.15, 0.12, 6).translate(0, 0.78, 0);
    const col = city ? 0xbff2ff : 0xff7a1f;
    const mP = new T.InstancedMesh(
        poleG,
        std(city ? 0x2b2f45 : 0x4a3a3c, {
          roughness: city ? 0.35 : 0.9,
          metalness: city ? 0.6 : 0,
          flatShading: !city,
        }),
        L.length,
      ),
      mT = new T.InstancedMesh(topG, new T.MeshBasicMaterial({ color: col, toneMapped: false }), L.length),
      mC = new T.InstancedMesh(capG, std(city ? 0x2b2f45 : 0x3a2c2e, { roughness: 0.5 }), L.length);
    const glow = new T.InstancedMesh(
      new T.PlaneGeometry(1.1, 1.1).translate(0, city ? 1.66 : 0.95, 0),
      new T.MeshBasicMaterial({
        map: glowTex(),
        color: col,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0.55,
      }),
      L.length,
    );
    L.forEach(([i, x], n) => {
      atI(TR, i, x, o, 0);
      const m = M4(o.p.x, o.p.y - 0.02, o.p.z, 1, 1, 1, o.h);
      mP.setMatrixAt(n, m);
      mT.setMatrixAt(n, m);
      mC.setMatrixAt(n, m);
      glow.setMatrixAt(n, m);
    });
    for (const m of [mP, mT, mC, glow]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
    mP.castShadow = true;
    V.lampG = glow;
  }
  /* the snow track gets soft snow banks along both road edges and snow falling around the camera */
  function buildSnow(G, TR, root, id, room, r) {
    if (!K.snow2 || id !== 'snow') return;
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      L = [];
    for (let i = 0; i < N; i += 2)
      for (const sd of [-1, 1]) {
        const q = segs[i];
        if (q.tun || q.line || q.arch || q.ramp || room(i) < 1.9) continue;
        L.push([i, sd * (1.5 + r() * 0.35)]);
      }
    if (L.length) {
      const m = new T.InstancedMesh(
        new T.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2),
        std(0xffffff, { roughness: 0.85, color: 0xf6f9ff }),
        L.length,
      );
      L.forEach(([i, x], n) => {
        atI(TR, i, x, o, 0);
        m.setMatrixAt(
          n,
          M4(o.p.x, o.p.y - 0.06, o.p.z, 0.45 + r() * 0.4, 0.16 + r() * 0.18, 0.9 + r() * 0.7, o.h + (r() - 0.5) * 0.5),
        );
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      m.receiveShadow = true;
      root.add(m);
      W.snowBank = m;
    }
    const n = K.snowN,
      pos = new Float32Array(n * 3),
      sp = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      pos[k * 3] = (Math.random() - 0.5) * 36;
      pos[k * 3 + 1] = Math.random() * 16;
      pos[k * 3 + 2] = (Math.random() - 0.5) * 36;
      sp[k] = 0.6 + Math.random() * 0.8;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const cx = cv.getContext('2d'),
      gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.85)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = gr;
    cx.fillRect(0, 0, 32, 32);
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    const pm = new T.Points(
      g,
      new T.PointsMaterial({
        size: 0.2,
        map: tx,
        transparent: true,
        depthWrite: false,
        color: 0xffffff,
        sizeAttenuation: true,
      }),
    );
    pm.frustumCulled = false;
    pm.userData = { sp, c: null };
    root.add(pm);
    W.snowP = pm;
  }
  function updSnow(P, cam, dt, t) {
    const a = P.geometry.attributes.position,
      p = a.array,
      sp = P.userData.sp,
      n = sp.length,
      cx = cam.position.x,
      cy = cam.position.y,
      cz = cam.position.z;
    for (let k = 0; k < n; k++) {
      const j = k * 3;
      p[j + 1] -= sp[k] * dt * 1.6;
      p[j] += Math.sin(t * 0.8 + k) * dt * 0.25;
      if (p[j + 1] < -4) p[j + 1] += 16;
    }
    if (!P.userData.c) P.userData.c = [cx, cz];
    const c0 = P.userData.c;
    const dx = cx - c0[0],
      dz = cz - c0[1];
    for (let k = 0; k < n; k++) {
      const j = k * 3;
      let x = p[j] - dx,
        z = p[j + 2] - dz;
      if (x < -18) x += 36;
      else if (x > 18) x -= 36;
      if (z < -18) z += 36;
      else if (z > 18) z -= 36;
      p[j] = x + dx;
      p[j + 2] = z + dz;
    }
    P.position.set(c0[0], cy - 5, c0[1]);
    a.needsUpdate = true;
  }
  // a real 3D jump: a blue striped wedge rising over the ramp segments, yellow sides
  function rampWedge(TR, i0, n, root, topM) {
    const o = tmpAt(),
      pos = [],
      uv = [],
      idx = [],
      H = 0.42,
      x0 = -0.9,
      x1 = 0.9,
      L = n + 2;
    for (let k = 0; k <= L; k++) {
      const h = (H * k) / L;
      for (const [x, u] of [
        [x0, 0],
        [x1, 1],
      ]) {
        atI(TR, (i0 - 1 + k) % TR.N, x, o, 0.05 + h);
        pos.push(o.p.x, o.p.y, o.p.z);
        uv.push(u, k / L);
      }
      if (k) {
        const a = (k - 1) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const top = new T.Mesh(g, topM);
    top.castShadow = true;
    root.add(top);
    const sp = [],
      si = [];
    for (const x of [x0, x1]) {
      const b = sp.length / 3;
      for (let k = 0; k <= L; k++) {
        const h = (H * k) / L;
        atI(TR, (i0 - 1 + k) % TR.N, x, o, 0.03);
        sp.push(o.p.x, o.p.y, o.p.z);
        atI(TR, (i0 - 1 + k) % TR.N, x, o, 0.05 + h);
        sp.push(o.p.x, o.p.y, o.p.z);
        if (k) {
          const a = b + (k - 1) * 2;
          si.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
    }
    {
      const b = sp.length / 3;
      for (const x of [x0, x1]) {
        atI(TR, (i0 - 1 + L) % TR.N, x, o, 0.03);
        sp.push(o.p.x, o.p.y, o.p.z);
        atI(TR, (i0 - 1 + L) % TR.N, x, o, 0.05 + H);
        sp.push(o.p.x, o.p.y, o.p.z);
      }
      si.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    const g2 = new T.BufferGeometry();
    g2.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    g2.setIndex(si);
    g2.computeVertexNormals();
    root.add(new T.Mesh(g2, std(C3('#FFC83D'), { roughness: 0.5, side: T.DoubleSide })));
  }
  function buildTunnels(G, X, TR, root, theme) {
    const segs = G.segs,
      N = G.N,
      runs = [];
    for (let i = 0; i < N; i++)
      if (segs[i].tun && !segs[(i - 1 + N) % N].tun) {
        let n = 0;
        while (segs[(i + n) % N].tun && n < N) n++;
        runs.push([i, n]);
      }
    const wall = C3(colOf('#5E5280')),
      wall2 = C3(colOf('#54497A')),
      lampM = new T.MeshBasicMaterial({ color: 0xffe08a, fog: false }),
      portalC = C3(colOf('#7D6B55')),
      hill = C3(colOf('#3E9A44'));
    for (const [i0, n] of runs) {
      const prof = 14,
        pos = [],
        col = [],
        idx = [],
        o = tmpAt();
      for (let k = 0; k <= n; k++) {
        const i = i0 + k;
        for (let j = 0; j <= prof; j++) {
          const a = (Math.PI * j) / prof,
            x = -Math.cos(a) * 1.55,
            up = Math.sin(a) * 4.6;
          atI(TR, i % N, x, o, up);
          pos.push(o.p.x, o.p.y, o.p.z);
          const q = Math.floor(i / 3) % 2 ? wall : wall2;
          col.push(q.r, q.g, q.b);
        }
        if (k)
          for (let j = 0; j < prof; j++) {
            const a = (k - 1) * (prof + 1) + j,
              b = a + prof + 1;
            idx.push(a, a + 1, b, a + 1, b + 1, b);
          }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      root.add(new T.Mesh(g, lam(0xffffff, { vertexColors: true, side: T.DoubleSide })));
      const lg = new T.BoxGeometry(0.5, 0.12, 0.9);
      const lm = new T.InstancedMesh(lg, lampM, Math.ceil(n / 6) * 2 + 2);
      let c = 0;
      for (let k = 2; k < n; k += 6)
        for (const x of [-0.75, 0.75]) {
          atI(TR, (i0 + k) % N, x, o, 4.25);
          lm.setMatrixAt(c++, M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h));
        }
      lm.count = c;
      root.add(lm);
      // glowing light strips along both tunnel walls (dashes rush past) + lit arrows on the outside of tunnel bends
      if (K.tunL) {
        for (const side of [-1, 1]) {
          const sp = [],
            su = [],
            si = [],
            o2 = tmpAt();
          for (let k = 0; k <= n; k++) {
            for (const [up, v] of [
              [1.15, 0],
              [1.4, 1],
            ]) {
              atI(TR, (i0 + k) % N, side * 1.43, o2, up);
              sp.push(o2.p.x, o2.p.y, o2.p.z);
              su.push(v, k / 3);
            }
            if (k) {
              const a = (k - 1) * 2;
              si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            }
          }
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
          g.setAttribute('uv', new T.Float32BufferAttribute(su, 2));
          g.setIndex(si);
          root.add(
            new T.Mesh(
              g,
              new T.MeshBasicMaterial({
                map: dashTex(),
                color: side < 0 ? 0xff6fd8 : 0x5fe8ff,
                side: T.DoubleSide,
                fog: false,
                transparent: true,
              }),
            ),
          );
        }
        const ct = chevTex(),
          cm = new T.MeshBasicMaterial({ map: ct, side: T.DoubleSide, fog: false, color: 0xffe9a0 });
        for (let k = 4; k < n - 4; k += 9) {
          const cv = segs[(i0 + k) % N].curve || 0;
          if (Math.abs(cv) < 2) continue;
          const sd = cv > 0 ? -1 : 1;
          atI(TR, (i0 + k) % N, sd * 1.38, o, 1.9);
          const b = new T.Mesh(new T.PlaneGeometry(1.4, 0.7), cm);
          b.position.copy(o.p);
          b.rotation.y = o.h + Math.PI;
          if (sd > 0) b.scale.x = -1;
          root.add(b);
        }
      }
      // portals: a rounded hillside face with a stone frame at both ends
      for (const [ii, dir] of [
        [i0, -1],
        [i0 + n, 1],
      ]) {
        atI(TR, ii % N, 0, o, 0);
        const grp = new T.Group();
        grp.position.copy(o.p);
        grp.rotation.y = o.h;
        const hw = TR.hw;
        const fr = new T.Mesh(new T.TorusGeometry(hw * 1.62, 0.45, 8, 18, Math.PI), std(portalC, { roughness: 0.9 }));
        fr.position.set(0, 0, 0);
        grp.add(fr);
        const shp = new T.Shape();
        shp.moveTo(-hw * 2.6, -1);
        shp.lineTo(hw * 2.6, -1);
        shp.lineTo(hw * 2.6, 3.4);
        shp.quadraticCurveTo(0, 7.2, -hw * 2.6, 3.4);
        shp.closePath(); /* smaller hill face: the wide one became a green wall on curves */
        const hole = new T.Path();
        hole.absarc(0, 0, hw * 1.6, 0, Math.PI, false);
        hole.lineTo(-hw * 1.6, -1);
        hole.lineTo(hw * 1.6, -1);
        shp.holes.push(hole);
        const face = new T.Mesh(new T.ShapeGeometry(shp, 16), lam(hill, { side: T.DoubleSide }));
        face.position.z = dir * 0.05;
        grp.add(face);
        root.add(grp);
        (root.userData.portals = root.userData.portals || []).push({ face, i0, i1: i0 + n, N });
      }
    }
  }

  function buildArches(G, X, TR, root, theme) {
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      hw = TR.hw;
    const pillar = std(C3('#2E6BFF'), { roughness: 0.4 }),
      red = std(C3('#E23B4A'), { roughness: 0.45 }),
      dark = std(C3('#1C1B3A'), { roughness: 0.5 });
    const banner = (() => {
      const cv = mkCanvas(1024, 160, (c, w, h) => {
        c.fillStyle = '#1B2A55';
        c.fillRect(0, 0, w, h);
        const n = 32,
          s = w / n;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 2; j++) {
            c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
            c.fillRect(i * s, j * 18, s, 18);
            c.fillRect(i * s, h - 36 + j * 18, s, 18);
          }
        c.font = '900 76px ui-rounded,Nunito,system-ui,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#FFD24A';
        c.strokeStyle = '#1C1B3A';
        c.lineWidth = 10;
        const tn = (theme.n || 'Lavi Grand Prix').toUpperCase();
        c.strokeText(tn, w / 2, h / 2 + 2);
        c.fillText(tn, w / 2, h / 2 + 2);
      });
      return tex(cv);
    })();
    const bannerM = std(0xffffff, { map: banner, roughness: 0.5, emissive: 0x111122, emissiveIntensity: 0.2 });
    for (let i = 0; i < N; i++) {
      const s = segs[i];
      if (!(s.line || s.arch)) continue;
      atI(TR, i, 0, o, 0);
      const g = new T.Group();
      g.position.copy(o.p);
      g.rotation.y = o.h;
      g.rotation.z = 0;
      const W2 = hw * 1.32,
        Hh = s.line ? 5.2 : 4.4;
      for (const sx of [-1, 1]) {
        const p = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, Hh, 12), s.line ? pillar : red);
        p.position.set(sx * W2, Hh / 2, 0);
        g.add(p);
        const cap = new T.Mesh(new T.SphereGeometry(0.42, 12, 8), s.line ? std(C3('#FFD24A')) : std(C3('#FFC83D')));
        cap.position.set(sx * W2, Hh + 0.3, 0);
        g.add(cap);
      }
      if (s.line) {
        const b = new T.Mesh(new T.BoxGeometry(W2 * 2, 1.1, 0.3), [dark, dark, dark, dark, bannerM, bannerM]);
        b.position.set(0, Hh - 0.55, 0);
        g.add(b);
        // start lights hanging under the banner: red, red, red, then all green on GO
        if (!W.lights) {
          const bd = new T.Mesh(new T.BoxGeometry(3.2, 1.05, 0.34), dark);
          bd.position.set(0, Hh - 1.75, -0.02);
          g.add(bd);
          W.lights = [];
          for (let k = 0; k < 3; k++) {
            const m = new T.MeshStandardMaterial({ color: 0x3a2a30, emissive: 0x000000, roughness: 0.3 });
            const l = new T.Mesh(new T.SphereGeometry(0.34, 16, 12), m);
            l.position.set((k - 1) * 1.0, Hh - 1.75, -0.22);
            l.scale.z = 0.5;
            g.add(l);
            W.lights.push(m);
          }
        }
      } else {
        const pts = [];
        for (let k = 0; k <= 20; k++) {
          const u = k / 20;
          pts.push(new T.Vector3(lerp(-W2, W2, u), Hh + Math.sin(u * Math.PI) * 1.2, 0));
        }
        const cur = new T.CatmullRomCurve3(pts);
        g.add(new T.Mesh(new T.TubeGeometry(cur, 24, 0.18, 8), red));
        for (let k = 0; k <= 14; k++) {
          const u = k / 14,
            b = new T.Mesh(
              new T.SphereGeometry(0.28, 10, 8),
              std(C3(['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'][k % 4]), { roughness: 0.3 }),
            );
          b.position.set(lerp(-W2, W2, u), Hh + Math.sin(u * Math.PI) * 1.2 + 0.1, 0);
          g.add(b);
        }
      }
      root.add(g);
    }
  }

  function buildProps(G, X, TR, root, theme) {
    const segs = G.segs,
      N = G.N,
      o = tmpAt(),
      groups = {},
      bills = {},
      special = {},
      hw = TR.hw;
    for (let i = 0; i < N; i++)
      for (const sp of segs[i].sp) {
        const k = sp.k;
        if (/^fence/.test(k)) {
          (special.fence = special.fence || []).push([i, sp]);
          continue;
        }
        if (/^chev/.test(k)) {
          (special.chev = special.chev || []).push([i, sp]);
          continue;
        }
        if (/^bb\d/.test(k) || k === 'stand' || /^bld\d/.test(k)) {
          (special[k] = special[k] || []).push([i, sp]);
          continue;
        }
        const P = proto(k, theme);
        if (P) (groups[k] = groups[k] || []).push([i, sp]);
        else (bills[k] = bills[k] || []).push([i, sp]);
      }
    const vc = lam(0xffffff, { vertexColors: true }),
      vcs = std(0xffffff, { vertexColors: true, roughness: 0.55 });
    const glowK = /^(crys|starp|vent|lamp|lrock)/;
    for (const k in groups) {
      const P = proto(k, theme),
        L = groups[k],
        m = new T.InstancedMesh(
          P.g,
          glowK.test(k)
            ? (k === 'lamp'
                ? x => x
                : x => {
                    x.emissiveIntensity = 0.8;
                    x.onBeforeCompile = s => {
                      s.fragmentShader = s.fragmentShader.replace(
                        '#include <emissivemap_fragment>',
                        '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif',
                      );
                    };
                    return x;
                  })(
                std(0xffffff, {
                  vertexColors: true,
                  emissive: 0xffffff,
                  emissiveIntensity: k === 'lamp' ? 0.15 : 0.35,
                  roughness: 0.35,
                }),
              )
            : /^(cone|pipe|umb|snowman)/.test(k)
              ? vcs
              : vc,
          L.length,
        );
      L.forEach(([i, sp], n) => {
        atI(TR, i, sp.x * 1.0, o, 0);
        const s = sp.w * hw * 1.0;
        const yaw = (((i * 2654435761) % 1000) / 1000) * TAU;
        m.setMatrixAt(
          n,
          M4(
            o.p.x,
            o.p.y - 0.05,
            o.p.z,
            s,
            s,
            s,
            /^(lamp)$/.test(k) ? o.h + (sp.x > 0 ? Math.PI / 2 : -Math.PI / 2) : yaw,
          ),
        );
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
      if (K.propSh && !/^(lamp|cone|chev|flag|bal)/.test(k)) {
        if (!P.g.boundingBox) P.g.computeBoundingBox();
        const bb = P.g.boundingBox,
          fw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) * 1.25;
        if (fw > 0.05) {
          const sm = new T.InstancedMesh(
            new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
            new T.MeshBasicMaterial({
              map: blobTex(),
              transparent: true,
              depthWrite: false,
              opacity: 0.8,
              polygonOffset: true,
              polygonOffsetFactor: -2,
            }),
            L.length,
          );
          L.forEach(([i, sp], n) => {
            atI(TR, i, sp.x, o, 0);
            const s2 = sp.w * hw * fw;
            sm.setMatrixAt(n, M4(o.p.x, o.p.y + 0.03, o.p.z, s2, 1, s2, 0));
          });
          sm.instanceMatrix.needsUpdate = true;
          sm.computeBoundingSphere();
          sm.renderOrder = 1;
          root.add(sm);
        }
      } /* soft shadow under each prop */
    }
    // pictures we have no model for: upright cards facing the drivers
    for (const k in bills) {
      const img = X.SPR && X.SPR[k];
      if (!img || !img.width) continue;
      const t = tex(img);
      const L = bills[k],
        ar = img.height / img.width;
      const m = new T.InstancedMesh(
        new T.PlaneGeometry(1, ar).translate(0, ar / 2, 0),
        new T.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: T.DoubleSide }),
        L.length,
      );
      L.forEach(([i, sp], n) => {
        atI(TR, i, sp.x, o, 0);
        const s = sp.w * hw;
        m.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, s, s, s, o.h + Math.PI));
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      root.add(m);
    }
    // fences: barrier panels that follow the road
    if (special.fence) {
      const L = special.fence,
        pan = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
      const mA = new T.InstancedMesh(pan, std(C3(colOf('#2E6BFF')), { roughness: 0.45 }), L.length),
        mB = new T.InstancedMesh(pan, std(C3('#FFFFFF'), { roughness: 0.45 }), L.length),
        post = new T.InstancedMesh(
          new T.CylinderGeometry(0.04, 0.04, 0.95, 6).translate(0, 0.47, 0),
          std(C3('#8A93A8')),
          L.length,
        );
      let a = 0,
        b = 0;
      L.forEach(([i, sp], n) => {
        atI(TR, i, sp.x * 1.02, o, 0);
        const len = 2 * X.SEG * K.U * 1.02;
        const m = M4(o.p.x, o.p.y, o.p.z, len, 0.62, 0.14, o.h + Math.PI / 2, 0, 0);
        if ((i >> 1) % 2) mA.setMatrixAt(a++, m);
        else mB.setMatrixAt(b++, m);
        post.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1));
      });
      mA.count = a;
      mB.count = b;
      for (const m of [mA, mB, post]) {
        m.instanceMatrix.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
    }
    if (special.chev) {
      const L = special.chev,
        ct = chevTex();
      const board = new T.PlaneGeometry(1.6, 0.8).translate(0, 1.15, 0);
      const mR = new T.MeshStandardMaterial({
        map: ct,
        roughness: 0.5,
        side: T.DoubleSide,
        emissive: 0x332200,
        emissiveIntensity: 0.3,
      });
      const ctL = ct.clone();
      ctL.repeat.set(-1, 1);
      ctL.wrapS = T.RepeatWrapping;
      ctL.offset.set(1, 0);
      ctL.needsUpdate = true;
      const mL = mR.clone();
      mL.map = ctL;
      const R = L.filter(q => q[1].k === 'chevR'),
        Lf = L.filter(q => q[1].k !== 'chevR');
      for (const [arr, mat] of [
        [R, mR],
        [Lf, mL],
      ]) {
        if (!arr.length) continue;
        const m = new T.InstancedMesh(board, mat, arr.length),
          ps = new T.InstancedMesh(
            new T.BoxGeometry(0.08, 0.9, 0.08).translate(0, 0.45, 0),
            std(C3('#4A3322')),
            arr.length * 2,
          );
        let c = 0;
        arr.forEach(([i, sp], n) => {
          atI(TR, i, sp.x * 1.05, o, 0);
          m.setMatrixAt(n, M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h + Math.PI));
          for (const dx of [-0.6, 0.6]) ps.setMatrixAt(c++, M4(o.p.x + o.R.x * dx, o.p.y, o.p.z + o.R.z * dx, 1));
        });
        for (const q of [m, ps]) {
          q.instanceMatrix.needsUpdate = true;
          q.computeBoundingSphere();
          root.add(q);
        }
      }
    }
    for (const k of ['bb1', 'bb2'])
      if (special[k]) {
        const img = X.SPR && X.SPR[k];
        const mat = img
          ? new T.MeshStandardMaterial({
              map: tex(img),
              transparent: true,
              alphaTest: 0.3,
              side: T.DoubleSide,
              roughness: 0.6,
            })
          : std(C3('#1B2A55'));
        for (const [i, sp] of special[k]) {
          atI(TR, i, sp.x, o, 0);
          const s = sp.w * hw * 1.1,
            ar = img ? img.height / img.width : 0.6;
          const p = new T.Mesh(new T.PlaneGeometry(s, s * ar).translate(0, (s * ar) / 2, 0), mat);
          p.position.copy(o.p);
          p.rotation.y = o.h + Math.PI + (sp.x > 0 ? -0.45 : 0.45);
          root.add(p);
        }
      }
    if (special.stand) {
      const ct = crowdTex();
      for (const [i, sp] of special.stand) {
        atI(TR, i, sp.x * 1.05, o, 0);
        const g = new T.Group();
        g.position.copy(o.p);
        g.rotation.y = o.h + (sp.x > 0 ? -Math.PI / 2 : Math.PI / 2);
        const w = sp.w * hw * 0.9;
        for (let r = 0; r < 4; r++) {
          const st = new T.Mesh(new T.BoxGeometry(w, 0.5, 0.9), std(C3('#2A3550')));
          st.position.set(0, 0.25 + r * 0.5, r * 0.9);
          g.add(st);
        }
        const crowd = new T.Mesh(new T.PlaneGeometry(w, 2.2), std(0xffffff, { map: ct, roughness: 0.8 }));
        crowd.position.set(0, 1.6, 1.0);
        crowd.rotation.x = -0.55;
        g.add(crowd);
        const roof = new T.Mesh(new T.BoxGeometry(w * 1.04, 0.12, 4.0), std(C3('#E23B4A')));
        roof.position.set(0, 3.6, 1.6);
        roof.rotation.x = -0.08;
        g.add(roof);
        for (const sx of [-1, 1]) {
          const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3.6, 6), std(C3('#DDE3EE')));
          p.position.set((sx * w) / 2, 1.8, 3.4);
          g.add(p);
        }
        root.add(g);
      }
    }
    for (const k of ['bld0', 'bld1', 'bld2'])
      if (special[k]) {
        const sd = +k[3],
          t = winTex(sd, theme.night ? 1 : 0);
        const mat = std(0xffffff, {
          map: t,
          roughness: 0.7,
          emissive: theme.night ? 0xffd66b : 0x000000,
          emissiveMap: theme.night ? t : null,
          emissiveIntensity: theme.night ? 0.55 : 0,
        });
        const L = special[k],
          m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length);
        L.forEach(([i, sp], n) => {
          atI(TR, i, sp.x, o, 0);
          const s = sp.w * hw * 0.8,
            hh = s * [1.6, 1.3, 2.0][sd] * 1.6;
          m.setMatrixAt(
            n,
            M4(
              o.p.x + o.R.x * Math.sign(sp.x) * s * 0.5,
              o.p.y - 0.2,
              o.p.z + o.R.z * Math.sign(sp.x) * s * 0.5,
              s,
              hh,
              s,
              o.h,
            ),
          );
        });
        m.instanceMatrix.needsUpdate = true;
        m.computeBoundingSphere();
        root.add(m);
      }
  }

  function buildPickups(G, X, TR, root) {
    const segs = G.segs,
      N = G.N,
      o = tmpAt();
    const bl = [],
      cl = [];
    for (let i = 0; i < N; i++) {
      const s = segs[i];
      if (s.boxes) for (const b of s.boxes) bl.push([i, b]);
      if (s.coins) for (const c of s.coins) cl.push([i, c]);
    }
    let bm = new T.MeshStandardMaterial({
      map: boxTex(),
      transparent: true,
      opacity: 0.88,
      roughness: 0.12,
      metalness: 0.05,
      color: 0xdddddd,
      emissive: 0xffffff,
      emissiveMap: boxTex(),
      emissiveIntensity: 0.2,
    }); // glowing rainbow, not pale
    if (K.boxR) {
      const rt = boxShellTex();
      bm = new T.MeshPhysicalMaterial({
        map: rt,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        roughness: 0.08,
        metalness: 0,
        iridescence: 1,
        iridescenceIOR: 1.45,
        emissive: 0xffffff,
        emissiveMap: rt,
        emissiveIntensity: 0.45,
        envMap: kartEnv(),
        envMapIntensity: 0.8,
      });
      bm.userData.kfToy = 1;
    }
    W.boxM = bm;
    const boxes = new T.InstancedMesh(
      new T.BoxGeometry(0.85 * K.boxS, 0.85 * K.boxS, 0.85 * K.boxS),
      bm,
      Math.max(1, bl.length),
    );
    if (K.boxR) {
      const qm = new T.MeshBasicMaterial({ map: boxQTex(), transparent: true, alphaTest: 0.2, side: T.DoubleSide });
      const inner = new T.InstancedMesh(
        new T.BoxGeometry(0.4 * K.boxS, 0.4 * K.boxS, 0.4 * K.boxS),
        qm,
        Math.max(1, bl.length),
      );
      inner.frustumCulled = false;
      W.boxQ = inner;
      root.add(inner);
      boxes.renderOrder = 3;
    }
    const cm = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.22,
      metalness: 0.55,
      emissive: 0x7a5200,
      emissiveIntensity: 0.45,
    });
    // a real coin, not a puck: smaller, raised gold rim + deeper face + a stamped bar
    const cg = mergeGeos([
      [new T.TorusGeometry(0.2, 0.04, 8, 28), new T.Matrix4(), '#FFD84A'],
      [new T.CylinderGeometry(0.19, 0.19, 0.045, 28).rotateX(Math.PI / 2), new T.Matrix4(), '#F2A81C'],
      [new T.BoxGeometry(0.06, 0.22, 0.07), new T.Matrix4(), '#FFE680'],
    ]);
    const coins = new T.InstancedMesh(cg, cm, Math.max(1, cl.length));
    W.boxL = bl.map(([i, b]) => {
      atI(TR, i, b.x, o, K.boxUp);
      return { b, p: o.p.clone(), h: o.h };
    });
    W.coinL = cl.map(([i, c]) => {
      atI(TR, i, c.x, o, K.coinUp);
      return { c, p: o.p.clone(), h: o.h };
    });
    boxes.frustumCulled = coins.frustumCulled = false;
    W.boxes = boxes;
    W.coins = coins;
    root.add(boxes);
    root.add(coins);
  }

  /* vehicles + drivers */
  const VEH = {
    kart: { seat: [0.4, -0.5] },
    car: { seat: [0.45, -0.2] },
    truck: { seat: [0.63, -0.05] },
    moto: { seat: [1.08, -0.15], clip: 'drive_moto' },
    buggy: { seat: [0.51, -0.3] },
    hotdog: { seat: [0.65, -0.42] },
    scooter: { seat: [1.0, -0.2], clip: 'drive_scooter' },
  };
  const vglb = {};
  function vehicleProto(k) {
    if (!vglb[k]) {
      vglb[k] = { o: null };
      G3.Loader.loadAsync((window.GN3D_ROOT || '/') + 'veh/' + (K.liteV ? 'lite/' : '') + k + '.glb?v=1')
        .then(g => {
          if (K.lowSeat)
            try {
              lowSeat(k, g.scene);
            } catch (e) {
              console.warn('kv3 lowseat', e);
            }
          vglb[k].o = g.scene;
        })
        .catch(e => {
          console.warn('kv3 veh', k, e && e.message);
          vglb[k].bad = 1;
        });
    }
    return vglb[k].o;
  }

  /* the tall dark seat back hid the driver from the chase camera (only hair showed above it). */
  function lowSeat(k, sc) {
    if (k === 'moto' || k === 'scooter') return;
    const near = (c, r, g, b) => c && Math.abs(c.r - r) < 0.02 && Math.abs(c.g - g) < 0.02 && Math.abs(c.b - b) < 0.03;
    let back = null,
      rims = [];
    sc.traverse(m => {
      if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
      const c = m.material.color;
      if (!c) return;
      const L = new T.Color().copy(c).convertLinearToSRGB();
      if (near(L, 0.03, 0.03, 0.07) || near(c, 0.03, 0.03, 0.07)) back = back || m;
      if (near(L, 1, 0.11, 0.36) || near(c, 1, 0.11, 0.36)) rims.push(m);
    });
    if (!back) return;
    const g = (back.geometry = back.geometry.clone());
    g.computeBoundingBox();
    const bb = g.boundingBox,
      y0 = bb.min.y,
      h = bb.max.y - y0,
      f = K.lowSeat,
      drop = h * (1 - f);
    const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) pa.setY(i, y0 + (pa.getY(i) - y0) * f);
    pa.needsUpdate = true;
    const na = g.attributes.normal;
    if (na) {
      const v = new T.Vector3();
      for (let i = 0; i < na.count; i++) {
        v.set(na.getX(i), na.getY(i) / f, na.getZ(i)).normalize();
        na.setXYZ(i, v.x, v.y, v.z);
      }
      na.needsUpdate = true;
    }
    g.computeBoundingBox();
    g.computeBoundingSphere();
    for (const r of rims) {
      const rg = r.geometry;
      rg.computeBoundingBox();
      const rb = rg.boundingBox;
      if (rb.min.y < y0 + h * 0.6 || rb.max.z < bb.min.z - 0.05 || rb.min.z > bb.max.z + 0.05) continue;
      const ng = (r.geometry = rg.clone());
      ng.translate(0, -drop, 0);
      ng.computeBoundingBox();
      ng.computeBoundingSphere();
    }
  }
  const RIG = new Map();
  /* Each racer's own 3D head is drawn once into a small picture (own lights, no clipping), cached per rig */
  const FACEI = new Map();
  let faceRT = null,
    faceSc = null,
    faceCam = null;
  V.face = C => {
    try {
      if (!V.ok || !K.mapFace || (K.noR && TC && !V.pcD)) return null;
      const id = C === 'me' ? V._meKey : (V._pre || '') + 'c' + C.nid + (C.rem ? 'r' + C.hj : '');
      if (!id) return null;
      const R = RIG.get(id);
      if (!R || !R.person || !R.person.bones || !R.person.bones.head) return FACEI.get(id) || null;
      const key = id + '|' + (R.want || '');
      if (FACEI.has(key)) return FACEI.get(key);
      if ((V._faceT || 0) > performance.now() - 120) return null;
      V._faceT = performance.now();
      const S = 96;
      if (!faceRT) {
        faceRT = new T.WebGLRenderTarget(S, S, { samples: 4 });
        faceRT.texture.colorSpace = T.SRGBColorSpace;
        faceSc = new T.Scene();
        faceSc.add(new T.HemisphereLight(0xffffff, 0xb8a6c8, 2.5));
        const dl = new T.DirectionalLight(0xfff2e0, 1.6);
        dl.position.set(0.6, 1, 1.4);
        faceSc.add(dl, dl.target);
        faceCam = new T.PerspectiveCamera(26, 1, 0.02, 10);
      }
      const root = R.person.root,
        par = root.parent,
        vis = root.visible;
      root.visible = true;
      par.updateMatrixWorld(true);
      const hp = R.person.bones.head.getWorldPosition(new T.Vector3()),
        q = R.body.getWorldQuaternion(new T.Quaternion()),
        fw = new T.Vector3(0, 0, 1).applyQuaternion(q),
        up = new T.Vector3(0, 1, 0).applyQuaternion(q);
      const c0 = hp.clone().addScaledVector(up, K.faceUp);
      faceCam.position.copy(c0).addScaledVector(fw, K.faceD);
      faceCam.up.copy(up);
      faceCam.lookAt(c0);
      faceCam.updateMatrixWorld();
      const lc = ren.localClippingEnabled,
        tm = ren.toneMapping,
        bg = scene.background;
      ren.localClippingEnabled = false;
      const kids = scene.children.slice();
      const hidden = [];
      for (const k of kids)
        if (k !== R.grp && k.visible && !k.isLight) {
          k.visible = false;
          hidden.push(k);
        }
      const others = [];
      R.grp.traverse(o => {
        if (o.isMesh && o.visible && !isUnder(o, root)) {
          o.visible = false;
          others.push(o);
        }
      });
      scene.background = null;
      const cc = new T.Color();
      ren.getClearColor(cc);
      const ca = ren.getClearAlpha();
      ren.setClearColor(0x000000, 0);
      ren.setRenderTarget(faceRT);
      ren.clear();
      ren.render(scene, faceCam);
      ren.setRenderTarget(null);
      ren.setClearColor(cc, ca);
      scene.background = bg;
      for (const k of hidden) k.visible = true;
      for (const o of others) o.visible = true;
      ren.localClippingEnabled = lc;
      ren.toneMapping = tm;
      root.visible = vis;
      const px = new Uint8Array(S * S * 4);
      ren.readRenderTargetPixels(faceRT, 0, 0, S, S, px);
      const cv = document.createElement('canvas');
      cv.width = cv.height = S;
      const cx = cv.getContext('2d'),
        im = cx.createImageData(S, S);
      for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
      cx.putImageData(im, 0, 0);
      FACEI.set(key, cv);
      FACEI.set(id, cv);
      return cv;
    } catch (e) {
      console.warn('kv3 face', e);
      return null;
    }
  };
  V.faceClr = () => FACEI.clear();
  function isUnder(o, root) {
    for (let p = o; p; p = p.parent) if (p === root) return true;
    return false;
  }
  // id -> {grp, veh, vk, person, ch key, col}
  V.RIG = RIG;
  /* drivers made on the Kart menu, handed to the race */
  const KPOOL = new Map();
  V.POOL = KPOOL;
  V.PQ = [];
  function pkey(ch) {
    try {
      return JSON.stringify(ch);
    } catch (_) {
      return '';
    }
  }
  function liteLv(l) {
    if (V.res0 == null) {
      V.res0 = K.res;
      V.lodP0 = K.lodP;
    }
    K.lodP = l >= 3 ? 1 : l >= 2 ? Math.min(2, V.lodP0) : V.lodP0;
    K.res = V.res0 * (l >= 3 ? 0.65 : l >= 2 ? 0.8 : 1);
    V.alShd = l >= 1;
  }
  function autoLite(skip) {
    /* phone only: lighter when under 25 fps; colours never change */ const n = performance.now();
    let A = V.AL;
    if (!A) {
      let l0 = 0;
      try {
        l0 = +(sessionStorage.getItem('gn-kvlite') || 0) || 0;
      } catch (e) {
        report(e);
      }
      A = V.AL = { l: l0, f: [], t0: 0, p: 0, lt: 0 };
      liteLv(l0);
      if (l0 >= 1) V.shdOff = 1;
    }
    if (V.alShd && !V.shdOff && !V.shdP) {
      V.shdP = 1;
      const sw = () => {
        V.shdOff = 1;
      };
      setTimeout(sw, 6000);
      try {
        SUN.castShadow = false;
        const p = ren.compileAsync ? ren.compileAsync(scene, cam) : null;
        if (p && p.then) p.then(sw, sw);
        else sw();
      } catch (_) {
        sw();
      }
    }
    if (skip || document.hidden) {
      A.p = 0;
      A.t0 = 0;
      return;
    }
    if (!A.t0) A.t0 = n;
    if (A.p) {
      A.f.push(n - A.p);
      if (A.f.length > 90) A.f.shift();
    }
    A.p = n;
    if (A.l >= 3 || n - A.t0 < 3000 || n - A.lt < 2500 || A.f.length < 45) return;
    const q = A.f.slice(-45).sort((a, b) => a - b),
      med = q[22];
    if (med > (K.autoMs || 40)) {
      A.l++;
      A.lt = n;
      A.f = [];
      liteLv(A.l);
      try {
        sessionStorage.setItem('gn-kvlite', A.l);
      } catch (e) {
        report(e);
      }
      console.log('[kv] lighter', A.l, Math.round(med));
    }
  }
  V.fillPool = function () {
    if (!G3 || !K.pool || V.poolS || RIG.size) return;
    V.poolS = 1;
    const list = pfChars();
    let i = 0;
    const step = () => {
      if (i >= list.length || RIG.size) return;
      const ch = list[i++],
        k = pkey(ch);
      if (k && !KPOOL.has(k))
        try {
          const P = G3.make(ch),
            u0 = P.update;
          P.__pool = 1;
          P.update = function (dt) {
            if (P.__pool) return;
            return u0.call(this, dt);
          };
          KPOOL.set(k, P);
        } catch (e) {
          console.warn('kv pool', e);
        }
      setTimeout(step, 250);
    };
    Promise.all(list.map(c => Promise.resolve(G3.preload(c)).catch(() => {}))).then(() => setTimeout(step, 50));
    setTimeout(() => {
      for (const P of KPOOL.values())
        try {
          P.dispose();
        } catch (e) {
          report(e);
        }
      KPOOL.clear();
    }, 180000);
  };
  V.takeP = function (ch) {
    const k = pkey(ch),
      P = k && KPOOL.get(k);
    if (!P) {
      V.poolMiss = (V.poolMiss || 0) + 1;
      return null;
    }
    KPOOL.delete(k);
    P.__pool = 0;
    V.poolHit = (V.poolHit || 0) + 1;
    return P;
  };
  function racerRig(id, vk, ch, col, chKey, hair, fin, paint) {
    let R = RIG.get(id);
    if (R && (R.vk !== vk || R.chKey !== chKey || (R.paint || '') !== (paint || ''))) {
      disposeRig(R);
      RIG.delete(id);
      R = null;
    }
    if (!R) {
      R = {
        key: id,
        grp: new T.Group(),
        vk,
        chKey,
        paint: paint || '',
        col: '',
        person: null,
        veh: null,
        wheels: [],
        want: ch,
      };
      RIG.set(id, R);
      scene.add(R.grp);
      const sh = new T.Mesh(
        new T.PlaneGeometry(1.7, 2.5),
        new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }),
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.02;
      R.grp.add(sh);
      R.shadow = sh;
      R.body = new T.Group();
      R.grp.add(R.body);
      const lite = new T.Group(),
        sc = K.kart;
      const tor = new T.Mesh(
        new T.CapsuleGeometry(0.36 * sc, 0.5 * sc, 4, 8),
        std(C3(col || '#888'), { roughness: 0.6 }),
      );
      tor.position.set(0, 1.05 * sc, -0.3 * sc);
      lite.add(tor);
      const hd = new T.Mesh(new T.SphereGeometry(0.42 * sc, 12, 9), std(C3('#F2C3A0'), { roughness: 0.7 }));
      hd.position.set(0, 1.75 * sc, -0.32 * sc);
      lite.add(hd);
      const hr = new T.Mesh(
        new T.SphereGeometry(0.47 * sc, 12, 9, 0, TAU, 0, Math.PI * 0.62),
        std(C3(hair || '#3A2418'), { roughness: 0.8 }),
      );
      hr.position.copy(hd.position);
      hr.position.y += 0.03;
      hr.rotation.x = -0.35;
      lite.add(hr);
      if (K.lite2) {
        /*
         * far rivals: a little racer (shoulders, arms on a wheel, smaller head, full hair with a
         * ponytail) instead of a ball-on-a-tube doll
         */
        lite.clear();
        const shirt = std(C3(col || '#888'), { roughness: 0.55 }),
          skin = std(C3('#F2C3A0'), { roughness: 0.7 }),
          hm = std(C3(hair || '#3A2418'), { roughness: 0.75 });
        const t2 = new T.Mesh(new T.CapsuleGeometry(0.3 * sc, 0.34 * sc, 4, 10).scale(1.18, 1, 0.85), shirt);
        t2.position.set(0, 0.98 * sc, -0.32 * sc);
        t2.rotation.x = 0.18;
        lite.add(t2);
        for (const sx of [-1, 1]) {
          const a = new T.Mesh(new T.CapsuleGeometry(0.085 * sc, 0.42 * sc, 3, 8), shirt);
          a.position.set(sx * 0.3 * sc, 1.08 * sc, -0.08 * sc);
          a.rotation.set(1.15, 0, -sx * 0.25);
          lite.add(a);
          const h = new T.Mesh(new T.SphereGeometry(0.08 * sc, 8, 6), skin);
          h.position.set(sx * 0.2 * sc, 1.0 * sc, 0.18 * sc);
          lite.add(h);
        }
        const wh = new T.Mesh(new T.TorusGeometry(0.2 * sc, 0.035 * sc, 6, 16), std(C3('#2B2B35')));
        wh.position.set(0, 1.0 * sc, 0.2 * sc);
        wh.rotation.x = -0.9;
        lite.add(wh);
        const nk = new T.Mesh(new T.CylinderGeometry(0.09 * sc, 0.1 * sc, 0.14 * sc, 8), skin);
        nk.position.set(0, 1.36 * sc, -0.33 * sc);
        lite.add(nk);
        const h2 = new T.Mesh(new T.SphereGeometry(0.32 * sc, 14, 10), skin);
        h2.position.set(0, 1.62 * sc, -0.3 * sc);
        lite.add(h2);
        const hr2 = new T.Mesh(new T.SphereGeometry(0.355 * sc, 14, 10, 0, TAU, 0, Math.PI * 0.7), hm);
        hr2.position.copy(h2.position);
        hr2.position.y += 0.02 * sc;
        hr2.rotation.x = -0.5;
        lite.add(hr2);
        const pt = new T.Mesh(new T.CapsuleGeometry(0.11 * sc, 0.3 * sc, 3, 8), hm);
        pt.position.set(0, 1.45 * sc, -0.66 * sc);
        pt.rotation.x = 0.5;
        lite.add(pt);
        for (const sx of [-1, 1]) {
          const e = new T.Mesh(new T.SphereGeometry(0.04 * sc, 6, 5), std(C3('#1C1B2A')));
          e.position.set(sx * 0.11 * sc, 1.65 * sc, -0.01 * sc);
          lite.add(e);
        }
      }
      R.lite = lite;
      R.body.add(lite);
      if (K.cshd) {
        const cs = new T.Mesh(
          new T.PlaneGeometry(1.5, 2.1),
          new T.MeshBasicMaterial({
            map: wheelShTex(),
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -3,
          }),
        );
        cs.rotation.x = -Math.PI / 2;
        cs.position.y = 0.025;
        R.grp.add(cs);
        R.cshad = cs;
      }
    }
    if (!R.veh) {
      const P = vehicleProto(vk);
      if (P) {
        const v = P.clone(true);
        if (K.shine) v.userData.kshine = 1;
        v.scale.setScalar(K.kart);
        v.rotation.y = Math.PI;
        R.mats = [];
        v.traverse(m => {
          if (!m.isMesh) return;
          m.material = Array.isArray(m.material) ? m.material.map(q => q.clone()) : m.material.clone();
          const ms = Array.isArray(m.material) ? m.material : [m.material];
          for (const q of ms) {
            if (q.name === (TINT[vk] || 'p15')) R.mats.push(q);
          }
          if (/^tyre/.test(m.name) || /^tyre/.test((m.parent && m.parent.name) || '')) R.wheels.push(m);
        });
        v.traverse(n => {
          if (/^tyre/.test(n.name) && !R.wheels.includes(n)) R.wheels.push(n);
        });
        R.body.add(v);
        R.veh = v;
        R.col = '';
        if (K.shine)
          try {
            shineKart(R, vk);
          } catch (e) {
            console.warn('kv3 shine', e);
          }
        try {
          detailVeh(R, vk, P);
        } catch (e) {
          console.warn('kv3 det', e);
        }
        if (vk === 'kart' && paint && K.paint)
          try {
            paintKart(R, paint);
          } catch (e) {
            console.warn('kv3 paint', e);
          }
        R.fin = '';
        if (K.wLift)
          try {
            wheelLift(R);
          } catch (e) {
            console.warn('kv3 lift', e);
          }
      }
    }
    if (R.veh && K.fin && R.fin !== (fin || 'glossy')) {
      R.fin = fin || 'glossy';
      try {
        finKart(R, R.fin);
      } catch (e) {
        console.warn('kv3 fin', e);
      }
    }
    if (R.veh && R.fixCol) R.col = col;
    if (R.veh && R.col !== col) {
      for (const q of R.mats) {
        q.color.set(col);
        if (R.fin === 'glow' && q.emissive) q.emissive.set(col);
      }
      R.col = col;
      if (R.helmM) R.helmM.color.set(col);
    }
    if (!R.person && ch && !R.pBusy && G3) {
      R.pBusy = 1;
      Promise.all([G3.preload(ch), emoMod()])
        .then(a => (K.pq ? new Promise(r => V.PQ.push(() => r(a))) : a))
        .then(([, em]) => {
          if (!RIG.has(id) || RIG.get(id) !== R) return;
          const P = (K.pool && V.takeP(ch)) || G3.make(ch);
          if (K.tickVis) {
            /* a driver hidden right now (another screen's racer, or a far stand-in) is not animated; the skipped time catches up when it shows again */ const up0 =
              P.update;
            P.update = function (dt) {
              if (performance.now() - (R.fullT || 0) > 250) {
                P.__acc = Math.min(0.25, (P.__acc || 0) + dt);
                return;
              }
              const a = P.__acc || 0;
              P.__acc = 0;
              return up0.call(P, dt + a);
            };
          }
          if (em && !V.emoOk) {
            try {
              em.install(G3, P);
              V.emoOk = 1;
            } catch (e) {
              console.warn('kv3 emotes', e);
            }
          }
          if (P.shadow) P.shadow.visible = false;
          const cfg = VEH[vk] || VEH.kart;
          P.play(cfg.clip || 'drive_kart', { fade: 0 });
          P.update(0.4);
          R.body.add(P.root);
          R.body.updateMatrixWorld(true);
          P.root.updateMatrixWorld(true);
          const hp = P.bones.hips.getWorldPosition(new T.Vector3());
          R.body.worldToLocal(hp);
          P.root.position
            .set(0, K.kart * cfg.seat[0] + 0.06, K.kart * cfg.seat[1] * K.seatZ)
            .sub(new T.Vector3(hp.x, hp.y, hp.z))
            .add(P.root.position);
          R.pyH = P.root.position.y;
          R.pzH = P.root.position.z - K.kart * cfg.seat[1] * K.seatZ;
          R.pS1 = K.kart * cfg.seat[1];
          if (K.helm)
            try {
              addHelmet(R, P, col);
            } catch (e) {
              console.warn('kv3 helmet', e);
            }
          R.person = P;
        })
        .catch(e => {
          console.warn('kv3 rider', e && e.message);
        })
        .finally(() => {
          R.pBusy = 0;
        });
    }
    return R;
  }
  const wheelGeo = () => {
    if (TX.wg) return TX.wg;
    const L = [];
    const M = new T.Matrix4();
    L.push([new T.TorusGeometry(0.13, 0.022, 8, 24), new T.Matrix4(), '#2B2B35']);
    for (const a of [0, 2.2, -2.2])
      L.push([new T.BoxGeometry(0.02, 0.12, 0.02).translate(0, 0.06, 0), new T.Matrix4().makeRotationZ(a), '#3A3A48']);
    L.push([new T.CylinderGeometry(0.04, 0.04, 0.03, 12).rotateX(Math.PI / 2), new T.Matrix4(), '#E8E8EE']);
    L.push([new T.CylinderGeometry(0.018, 0.018, 0.22, 8).translate(0, -0.11, 0).rotateX(Math.PI / 2), M, '#2B2B35']);
    return (TX.wg = mergeGeos(L));
  };
  function armsPose(R, o) {
    if (R.pzH != null) {
      const pr = R.person.root;
      const va = (K.vAdj && K.vAdj[R.vk]) || [0, 0];
      pr.position.z = R.pzH + R.pS1 * K.seatZ + va[1];
      pr.position.y = R.pyH + K.pUp + va[0];
      if (pr.scale.x !== R.pSc0 * K.pSc) {
        R.pSc0 = R.pSc0 || pr.scale.x;
        pr.scale.setScalar(R.pSc0 * K.pSc);
      }
    }
    const P = R.person,
      on = K.arms && !/moto|scoot/.test(R.vk || '') && !R.moodNow;
    const s = clamp((o.lean || 0) * 1.2, -1, 1);
    const ov = Object.assign({}, R.lookOv || {});
    const rx = K.react ? 1 : 0,
      trick = o.trick >= 0 && o.trick < 1 && rx ? Math.sin(Math.PI * o.trick) : 0;
    const th = o.thr != null && o.thr < 0.5 && rx ? Math.sin((Math.PI * o.thr) / 0.5) : 0;
    if (on && th > 0.05) {
      ov.upper_armR = [
        ['x', -40 - 120 * th],
        ['z', -20],
      ];
      ov.forearmR = [['x', -30 * th]];
      ov.upper_armL = [
        ['x', K.aUx],
        ['z', K.aUz],
      ];
      ov.forearmL = [
        ['x', K.aFx],
        ['y', -K.aFy],
      ];
      ov.spine = [['y', -18 * th]];
    } else if (on && trick > 0.25) {
      ov.upper_armL = [
        ['x', -150],
        ['z', 25],
      ];
      ov.upper_armR = [
        ['x', -150],
        ['z', -25],
      ];
      ov.forearmL = [['x', -20]];
      ov.forearmR = [['x', -20]];
      ov.spine = [['x', 10]];
    } else if (on) {
      const tw = s * 22,
        aX = K.vArm && K.vArm[R.vk] != null ? K.vArm[R.vk] : K.aUx,
        aZ = K.w93 ? K.aUz93 : K.aUz;
      ov.upper_armL = [
        ['x', aX],
        ['z', aZ],
        ['y', -tw * 0.3],
      ];
      ov.upper_armR = [
        ['x', aX],
        ['z', -aZ],
        ['y', -tw * 0.3],
      ];
      ov.forearmL = [
        ['x', K.aFx + tw],
        ['y', -K.aFy],
      ];
      ov.forearmR = [
        ['x', K.aFx - tw],
        ['y', K.aFy],
      ];
      ov.spine = [
        ['x', -6 - (!rx ? (o.boost ? 8 * rx : 0) : (R.gkP || 0) * 150)],
        ['z', -s * (6 + 8 * rx)],
      ];
      if (rx) {
        ov.neck = [
          ['z', -s * 8],
          ['y', s * 10],
        ].concat((R.lookOv && R.lookOv.neck) || []);
        ov.head = [
          ['z', -s * 8],
          ['y', s * 24],
        ].concat((R.lookOv && R.lookOv.head) || []);
      }
    }
    /* riders sit astride the Motorcycle / Scooter, hands on the grips, feet on the rests, lean into turns */
    if (K.bike && /moto|scoot/.test(R.vk || '') && !R.moodNow && !(trick > 0.25)) {
      const B = K.bikeP[R.vk] || K.bikeP.moto,
        ln = s * B.lean;
      ov.thighL = [
        ['x', B.th],
        ['z', B.tz],
      ];
      ov.thighR = [
        ['x', B.th],
        ['z', -B.tz],
      ];
      ov.shinL = [['x', B.sh]];
      ov.shinR = [['x', B.sh]];
      ov.footL = [['x', B.ft]];
      ov.footR = [['x', B.ft]];
      ov.upper_armL = [
        ['x', B.ux],
        ['z', B.uz],
      ];
      ov.upper_armR = [
        ['x', B.ux],
        ['z', -B.uz],
      ];
      ov.forearmL = [
        ['x', B.fx],
        ['y', -B.fy],
      ];
      ov.forearmR = [
        ['x', B.fx],
        ['y', B.fy],
      ];
      ov.spine = [
        ['x', B.sp],
        ['z', -ln],
      ];
      ov.chest = [['x', B.ch]];
      if (rx) {
        ov.neck = [
          ['x', -B.sp * 0.6],
          ['z', -s * 6],
        ];
        ov.head = [
          ['x', -B.sp * 0.5],
          ['y', s * 20],
        ];
      }
    }
    P.over = Object.keys(ov).length ? ov : null;
    if (!R.wheelM && on) {
      R.wheelM = new T.Mesh(wheelGeo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
      R.body.add(R.wheelM);
    }
    if (R.wheelM) {
      R.wheelM.visible = !!on && P.root.visible && !(trick > 0.25);
      if (on) {
        const a = P.bones.handL,
          b = P.bones.handR;
        if (a && b) {
          R.body.updateMatrixWorld(true);
          const va = a.getWorldPosition(tv3()),
            vb = b.getWorldPosition(tv3());
          R.body.worldToLocal(va);
          R.body.worldToLocal(vb);
          R.wheelM.position.copy(va).add(vb).multiplyScalar(0.5);
          R.wheelM.scale.setScalar(K.w93 ? clamp(((va.distanceTo(vb) * 0.5) / 0.13) * K.w93r, 0.9, 1.9) : K.wR);
          if (K.w93) R.wheelM.position.y += K.w93y;
          R.wheelM.rotation.set(K.wTilt, 0, 0);
          R.wheelM.rotateZ(-s * 0.9);
        }
      }
    }
  }
  let KENV = null;
  function kartEnv() {
    if (KENV) return KENV;
    const cv = mkCanvas(512, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#9FCBFF');
      g.addColorStop(0.46, '#F4FAFF');
      g.addColorStop(0.52, '#8EA27A');
      g.addColorStop(1, '#3E4A36');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.95)';
      for (const [x, y, ww, hh] of [
        [60, 40, 90, 26],
        [260, 30, 140, 22],
        [420, 70, 60, 30],
      ])
        c.fillRect(x, y, ww, hh);
      const sg = c.createRadialGradient(330, 60, 2, 330, 60, 40);
      sg.addColorStop(0, 'rgba(255,250,230,1)');
      sg.addColorStop(1, 'rgba(255,250,230,0)');
      c.fillStyle = sg;
      c.fillRect(280, 10, 100, 100);
    });
    const t = new T.CanvasTexture(cv);
    t.mapping = T.EquirectangularReflectionMapping;
    t.colorSpace = T.SRGBColorSpace;
    const pm = new T.PMREMGenerator(ren);
    KENV = pm.fromEquirectangular(t).texture;
    pm.dispose();
    t.dispose();
    return KENV;
  }
  // driver faces react: grin on boost, gritted in a drift, shocked when hit, happy at the finish
  const FACE = { boost: ['grin', 'wide'], drift: ['straight', 'sleepy'], hit: ['oh', 'wide'], win: ['happy', ''] };
  function faceE(R, e, dt, now) {
    const P = R.person,
      h = P && P.head;
    if (!h || !h.geometry || !h.morphTargetDictionary) return;
    if (!R.fB) {
      const g = h.geometry,
        A = {};
      for (const k of ['mk_lips', 'mk_line', 'mk_fill', 'mk_teeth']) A[k] = g.attributes[k];
      const eyes = [];
      for (const s2 of ['L', 'R'])
        for (const q of ['jen_eye', 'jen_liner', 'jen_lashes']) {
          const m = P.meshes && P.meshes[q + s2];
          if (m && m.morphTargetInfluences) eyes.push([m, m.morphTargetInfluences.slice()]);
        }
      R.fB = { A, inf: h.morphTargetInfluences.slice(), eyes };
      R.fCur = '';
      R.fT = -9;
    }
    if (!FACE[e]) e = '';
    if (e === R.fCur || (now - R.fT < 0.45 && e === '')) return;
    R.fCur = e;
    R.fT = now;
    const g = h.geometry,
      B = R.fB,
      d = h.morphTargetDictionary,
      inf = h.morphTargetInfluences;
    for (const k in d) if (/^(MOUTH|EYES)_/.test(k)) inf[d[k]] = B.inf[d[k]];
    for (const [m, b] of B.eyes) for (let i = 0; i < b.length; i++) m.morphTargetInfluences[i] = b[i];
    for (const k in B.A) if (B.A[k]) g.setAttribute(k, B.A[k]);
    if (!e) return;
    const [mt, ey] = FACE[e];
    if (d['MOUTH_' + mt] != null) {
      for (const k in d) if (/^MOUTH_/.test(k)) inf[d[k]] = 0;
      inf[d['MOUTH_' + mt]] = 1;
      for (const [dst, src] of [
        ['mk_lips', '_lips_'],
        ['mk_line', '_mline_'],
        ['mk_fill', '_mfill_'],
        ['mk_teeth', '_teeth_'],
      ]) {
        const a = g.attributes[src + mt];
        if (a) g.setAttribute(dst, a);
      }
    }
    if (ey) {
      for (const [m] of B.eyes) {
        const dd = m.morphTargetDictionary;
        if (!dd || dd['EYE_' + ey] == null) continue;
        for (const k in dd) if (/^EYE_/.test(k)) m.morphTargetInfluences[dd[k]] = 0;
        m.morphTargetInfluences[dd['EYE_' + ey]] = 1;
      }
      if (d['EYES_' + ey] != null) {
        for (const k in d) if (/^EYES_/.test(k)) inf[d[k]] = 0;
        inf[d['EYES_' + ey]] = 1;
      }
    }
  }
  // wheel blur: a soft streaky disc on the outside of each tyre that shows at speed
  function blurTex() {
    if (TX.wbl) return TX.wbl;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.translate(64, 64);
    for (let r = 20; r < 62; r += 3) {
      g.strokeStyle = `rgba(${r > 46 ? '30,30,38' : '150,150,160'},${0.35 + Math.random() * 0.4})`;
      g.lineWidth = 2.2;
      const a = Math.random() * TAU;
      g.beginPath();
      g.arc(0, 0, r, a, a + 1.4 + Math.random() * 2.2);
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return (TX.wbl = t);
  }
  /* lift the kart (and its driver) so the lowest tyre point sits on the road */
  function wheelLift(R) {
    R.body.position.y = 0;
    R.body.rotation.set(0, 0, 0);
    R.body.scale.set(1, 1, 1);
    R.grp.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(R.body.matrixWorld).invert(),
      M = new T.Matrix4(),
      p = new T.Vector3();
    let minY = Infinity;
    const scan = o =>
      o.traverse(m => {
        if (!m.isMesh || !m.geometry || /blur|shadow/i.test(m.name)) return;
        const g = m.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const b = g.boundingBox;
        M.multiplyMatrices(inv, m.matrixWorld);
        for (let i = 0; i < 8; i++) {
          p.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(M);
          if (p.y < minY) minY = p.y;
        }
      });
    if (R.wheels.length) for (const w of R.wheels) scan(w);
    else scan(R.veh);
    R.lift = isFinite(minY) ? Math.min(0.35, Math.max(0, -minY + (K.wGap || 0.005))) : 0;
  }
  function addBlur(R) {
    R.blurD = [];
    if (!R.wheels.length) return;
    R.body.updateMatrixWorld(true);
    const bx = new T.Box3();
    for (const w of R.wheels) {
      if (!w.isMesh && !w.children.length) continue;
      let up = w.parent,
        dup = 0;
      while (up) {
        if (R.wheels.includes(up)) dup = 1;
        up = up.parent;
      }
      if (dup) continue;
      bx.setFromObject(w);
      if (bx.isEmpty()) continue;
      const c = bx.getCenter(tv3()),
        sz = bx.getSize(tv3());
      R.body.worldToLocal(c);
      const sc = R.body.getWorldScale(tv3()).x || 1,
        rad = Math.max(sz.y, sz.z) / 2 / sc,
        wid = sz.x / 2 / sc;
      if (!(rad > 0.02)) continue;
      const m = new T.Mesh(
        new T.CircleGeometry(rad * 1.02, 28).rotateY(Math.PI / 2),
        new T.MeshBasicMaterial({
          map: blurTex(),
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      const sd = Math.sign(c.x) || 1;
      m.position.set(c.x + sd * (wid + 0.004), c.y, c.z);
      m.renderOrder = 3;
      R.body.add(m);
      R.blurD.push(m);
    }
  }
  /* every ride is white and takes the colour picked in the shop; the tint part of each model */
  const TINT = { kart: 'p15', car: 'p16', truck: 'p16', buggy: 'p16', hotdog: 'p18', moto: 'p14', scooter: 'p14' };
  let glitTex = null;
  const glitterTex = () => {
    if (glitTex) return glitTex;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#c9c9c9';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const v = (150 + Math.random() * 105) | 0;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = '#fff';
      g.fillRect(Math.random() * 256, Math.random() * 256, 2.2, 2.2);
    }
    glitTex = new T.CanvasTexture(c);
    glitTex.wrapS = glitTex.wrapT = T.RepeatWrapping;
    glitTex.repeat.set(3, 3);
    glitTex.colorSpace = T.SRGBColorSpace;
    return glitTex;
  };
  // the finish picked in the shop: glossy (toy shine, as before), matte, metallic, glitter, glow
  function finKart(R, f) {
    for (const q of R.mats) {
      if (!q) continue;
      if (!q.userData.fin0)
        q.userData.fin0 = {
          r: q.roughness,
          m: q.metalness,
          cc: q.clearcoat || 0,
          e: q.envMapIntensity == null ? 1 : q.envMapIntensity,
          map: q.map || null,
        };
      const b = q.userData.fin0;
      q.roughness = b.r;
      q.metalness = b.m;
      if ('clearcoat' in q) q.clearcoat = b.cc;
      q.envMapIntensity = b.e;
      q.map = b.map;
      if (q.emissive) q.emissive.set(0);
      q.emissiveIntensity = 1;
      if (f === 'matte') {
        q.roughness = 0.82;
        q.metalness = 0;
        if ('clearcoat' in q) q.clearcoat = 0;
        q.envMapIntensity = 0.25;
      } else if (f === 'metallic') {
        q.roughness = 0.24;
        q.metalness = 0.85;
        if ('clearcoat' in q) q.clearcoat = 0.6;
        q.envMapIntensity = 1.3;
      } else if (f === 'glitter') {
        q.roughness = 0.3;
        q.metalness = 0.6;
        if ('clearcoat' in q) q.clearcoat = 1;
        q.envMapIntensity = 1.3;
        q.map = glitterTex();
      } else if (f === 'glow') {
        if (q.emissive) q.emissive.copy(q.color);
        q.emissiveIntensity = 0.55;
      }
      q.needsUpdate = true;
    }
  }
  /*
   * every shop ride gets the main kart's kind of detail: chrome exhausts, red tail lights, glowing
   * headlights, plus a few parts of its own (car spoiler + mirrors, truck roof lights + mud flaps,
   * buggy spare tyre, bike mirrors). Placed by casting rays onto the model, so each part sits on the
   * body. Model front = -z.
   */
  const DETC = {};
  const DETS = {
    car: [
      ['pipe', -0.24, 0.42, 1],
      ['pipe', 0.24, 0.42, 1],
      ['tail', -0.68, 0.62, 1],
      ['tail', 0.68, 0.62, 1],
      ['wing', 0, 0.95, 1],
      ['mirror', -0.86, 0.85, -1],
      ['mirror', 0.86, 0.85, -1],
    ],
    truck: [
      ['stack', -0.62, 1.1, 0],
      ['stack', 0.62, 1.1, 0],
      ['tail', -0.7, 0.95, 1],
      ['tail', 0.7, 0.95, 1],
      ['head', -0.55, 0.95, -1],
      ['head', 0.55, 0.95, -1],
      ['roof', 0, 0, 0],
      ['flap', -0.82, 0.62, 1],
      ['flap', 0.82, 0.62, 1],
    ],
    buggy: [
      ['pipe', -0.26, 0.62, 1],
      ['pipe', 0.26, 0.62, 1],
      ['tail', -0.62, 0.7, 1],
      ['tail', 0.62, 0.7, 1],
      ['head', -0.5, 0.52, -1],
      ['head', 0.5, 0.52, -1],
      ['spare', 0, 0.95, 1],
    ],
    hotdog: [
      ['pipe', -0.24, 0.36, 1],
      ['pipe', 0.24, 0.36, 1],
      ['tail', -0.6, 0.42, 1],
      ['tail', 0.6, 0.42, 1],
      ['head', -0.52, 0.38, -1],
      ['head', 0.52, 0.38, -1],
    ],
    moto: [
      ['pipeS', 0.3, 0.45, 1],
      ['tail', 0, 0.9, 1],
      ['headB', 0, 1.0, -1],
      ['mirror', -0.34, 1.42, -1],
      ['mirror', 0.34, 1.42, -1],
    ],
    scooter: [
      ['pipeS', 0.3, 0.3, 1],
      ['tail', 0, 0.85, 1],
      ['headB', 0, 1.15, -1],
      ['mirror', -0.3, 1.55, -1],
      ['mirror', 0.3, 1.55, -1],
    ],
  };
  function detailVeh(R, vk, P) {
    const list = DETS[vk];
    if (!list || !K.det) return;
    if (!DETC[vk]) {
      P.updateMatrixWorld(true);
      const ms = [];
      P.traverse(m => {
        if (m.isMesh) ms.push(m);
      });
      const rc = new T.Raycaster(),
        box = new T.Box3().setFromObject(P),
        out = [];
      for (const [k, x, y, dz] of list) {
        let hit = null;
        if (dz) {
          rc.set(tv3(x, y, dz * 6), tv3(0, 0, -dz));
          const h = rc.intersectObjects(ms, false)[0];
          if (h) hit = h.point.clone();
        } else if (k === 'roof') {
          rc.set(tv3(0, 6, -0.2), tv3(0, -1, 0));
          const h = rc.intersectObjects(ms, false)[0];
          if (h) hit = h.point.clone();
        } else if (k === 'stack') {
          rc.set(tv3(x * 3, y, 0.55), tv3(-Math.sign(x), 0, 0));
          const h = rc.intersectObjects(ms, false)[0];
          if (h) hit = h.point.clone();
        }
        if (hit) out.push([k, hit, dz, x]);
      }
      DETC[vk] = { out, box };
    }
    const env = kartEnv(),
      D = DETC[vk],
      g = new T.Group();
    g.name = 'kdet';
    const chrome = new T.MeshStandardMaterial({
        color: 0xeef2f8,
        metalness: 1,
        roughness: 0.14,
        envMap: env,
        envMapIntensity: 1.2,
      }),
      dark = new T.MeshStandardMaterial({ color: 0x15151c, roughness: 0.6 }),
      red = new T.MeshStandardMaterial({
        color: 0xff2a3a,
        emissive: 0xff1a2a,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      }),
      lamp = new T.MeshStandardMaterial({
        color: 0xfffbe8,
        emissive: 0xfff1c4,
        emissiveIntensity: 1.1,
        roughness: 0.2,
      }),
      amber = new T.MeshStandardMaterial({
        color: 0xffb02a,
        emissive: 0xff9a10,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      }),
      rubber = new T.MeshStandardMaterial({ color: 0x1c1c22, roughness: 0.85 });
    for (const m of [chrome, dark, red, lamp, amber, rubber]) m.userData.kfToy = 1;
    const paint = R.mats[0] || chrome,
      add = (geo, mat, pos, rot) => {
        const m = new T.Mesh(geo, mat);
        m.position.copy(pos);
        if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
        m.castShadow = true;
        g.add(m);
        return m;
      };
    for (const [k, h, dz, x0] of D.out) {
      const p = h.clone();
      if (k === 'pipe' || k === 'pipeS') {
        const r = k === 'pipeS' ? 0.07 : 0.075,
          L = k === 'pipeS' ? 0.5 : 0.32;
        const c = p.clone();
        c.z += dz * (L / 2 - 0.1);
        if (k === 'pipeS') c.x += 0.06;
        add(new T.CylinderGeometry(r, r * 1.1, L, 16).rotateX(Math.PI / 2), chrome, c);
        const e = p.clone();
        e.z += dz * (L - 0.1) + dz * 0.002;
        if (k === 'pipeS') e.x += 0.06;
        add(new T.CircleGeometry(r * 0.7, 16), dark, e, [0, dz > 0 ? 0 : Math.PI, 0]);
        (g.userData.ex = g.userData.ex || []).push(e.clone());
      } else if (k === 'tail') {
        p.z += dz * 0.03;
        add(new T.BoxGeometry(0.22, 0.1, 0.06, 1, 1, 1), red, p);
      } else if (k === 'head') {
        p.z += dz * 0.04;
        const m = add(new T.CylinderGeometry(0.11, 0.12, 0.08, 20).rotateX(Math.PI / 2), chrome, p);
        const l = add(new T.CircleGeometry(0.09, 20), lamp, p.clone().add(tv3(0, 0, dz * 0.041)), [0, Math.PI, 0]);
      } else if (k === 'headB') {
        p.z += dz * 0.05;
        add(new T.SphereGeometry(0.13, 18, 12, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2), chrome, p);
        add(new T.CircleGeometry(0.1, 20), lamp, p.clone().add(tv3(0, 0, -0.135)), [0, Math.PI, 0]);
      } else if (k === 'wing') {
        p.z += 0.05;
        const y = D.box.max.y * 0.0 + p.y + 0.22;
        for (const sx of [-0.45, 0.45]) add(new T.BoxGeometry(0.06, 0.26, 0.08), dark, tv3(sx, p.y + 0.1, p.z));
        add(new T.BoxGeometry(1.35, 0.06, 0.32), paint, tv3(0, y, p.z + 0.02));
        for (const sx of [-0.69, 0.69]) add(new T.BoxGeometry(0.04, 0.18, 0.36), paint, tv3(sx, y + 0.05, p.z + 0.02));
      } else if (k === 'mirror') {
        const sx = Math.sign(x0);
        add(
          new T.CylinderGeometry(0.015, 0.015, 0.18, 8).rotateZ(sx * 0.9),
          dark,
          p.clone().add(tv3(sx * 0.06, 0.05, 0)),
        );
        add(new T.BoxGeometry(0.16, 0.1, 0.04), paint, p.clone().add(tv3(sx * 0.14, 0.11, 0)));
        add(new T.PlaneGeometry(0.13, 0.07), chrome, p.clone().add(tv3(sx * 0.14, 0.11, 0.022)));
      } else if (k === 'roof') {
        const y = p.y + 0.06;
        add(new T.BoxGeometry(1.15, 0.07, 0.14), dark, tv3(0, y, p.z));
        for (let i = 0; i < 4; i++) {
          const lx = -0.42 + i * 0.28;
          add(
            new T.CylinderGeometry(0.065, 0.07, 0.09, 14).rotateX(Math.PI / 2),
            chrome,
            tv3(lx, y + 0.08, p.z - 0.02),
          );
          add(new T.CircleGeometry(0.052, 14), i % 3 ? lamp : amber, tv3(lx, y + 0.08, p.z - 0.068), [0, Math.PI, 0]);
        }
      } else if (k === 'stack') {
        const sx = Math.sign(x0);
        const base = tv3(p.x + sx * 0.07, p.y - 0.15, p.z);
        add(new T.CylinderGeometry(0.055, 0.055, 0.5, 14), chrome, base.clone().add(tv3(0, 0.2, 0)));
        add(new T.CylinderGeometry(0.07, 0.055, 0.08, 14), chrome, base.clone().add(tv3(0, 0.48, 0)));
      } else if (k === 'flap') {
        p.z += 0.05;
        add(new T.BoxGeometry(0.36, 0.34, 0.03), rubber, p.clone().add(tv3(0, -0.24, 0)));
        add(new T.BoxGeometry(0.2, 0.05, 0.032), chrome, p.clone().add(tv3(0, -0.12, 0.002)));
      } else if (k === 'spare') {
        if (!K.spare) continue;
        p.z += 0.2;
        const t = add(new T.TorusGeometry(0.26, 0.12, 10, 24), rubber, p);
        const hub = add(new T.CylinderGeometry(0.14, 0.14, 0.1, 18).rotateX(Math.PI / 2), chrome, p);
      }
    }
    R.veh.add(g);
    R.det = g;
    R.exM = g.userData.ex || null;
  }
  /* boost flames: short orange flame cones out of each exhaust, not big white balls between the camera and the kart */
  let flameTx = null;
  const flameTex = () =>
    flameTx ||
    (flameTx = tex(
      mkCanvas(32, 128, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(1, 'rgba(255,250,210,1)');
        g.addColorStop(0.75, 'rgba(255,190,60,1)');
        g.addColorStop(0.4, 'rgba(255,90,30,.85)');
        g.addColorStop(0, 'rgba(255,40,20,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }),
    ));
  function exhaustPts(R) {
    if (R.exP) return R.exP;
    const v = R.veh,
      out = [];
    R.body.updateMatrixWorld(true);
    if (R.exM && R.exM.length)
      for (const e of R.exM) {
        const w = v.localToWorld(e.clone());
        out.push(R.body.worldToLocal(w));
      }
    else
      v.traverse(n => {
        if (/^tip/.test(n.name)) {
          const w = n.getWorldPosition(tv3());
          const l = R.body.worldToLocal(w);
          l.z -= 0.06;
          out.push(l);
        }
      });
    if (!out.length) out.push(tv3(-0.12, 0.37, -0.8), tv3(0.12, 0.37, -0.8));
    return (R.exP = out);
  }
  function boostFlames(R, on, now) {
    if (!K.flame2) return;
    if (!R.flm && !on) return;
    if (!R.flm) {
      R.flm = [];
      const m = new T.MeshBasicMaterial({
        map: flameTex(),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        toneMapped: false,
      });
      for (const p of exhaustPts(R)) {
        const c = new T.Mesh(
          new T.ConeGeometry(0.075, 0.5, 12, 1, true).translate(0, 0.25, 0).rotateX(-Math.PI / 2),
          m,
        );
        c.position.copy(p);
        c.renderOrder = 3;
        const inner = new T.Mesh(
          new T.ConeGeometry(0.04, 0.3, 10, 1, true).translate(0, 0.15, 0).rotateX(-Math.PI / 2),
          m,
        );
        c.add(inner);
        R.body.add(c);
        R.flm.push(c);
      }
    }
    for (let i = 0; i < R.flm.length; i++) {
      const c = R.flm[i];
      c.visible = on;
      if (on) {
        const f = 0.85 + 0.3 * Math.sin(now * 47 + i * 2.1) + 0.15 * Math.sin(now * 83 + i);
        c.scale.set(1 + 0.15 * Math.sin(now * 61 + i), 1 + 0.15 * Math.sin(now * 61 + i), f * K.flameL);
      }
    }
  }
  /*
   * shop kart paints in the 3D race (Flames, Racing Stripes, Checkers, Stars, Gold): the same
   * projections the shop pictures were rendered with in Blender (body object coords: X width, Y = -z
   * length, Z = y height), done in the paint material's shader
   */
  const PTX = {};
  const paintTex = n =>
    PTX[n] ||
    (PTX[n] = (() => {
      const t = new T.TextureLoader().load((window.GN3D_ROOT || '/') + 'veh/paint/' + n + '.png?v=1');
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    })());
  const PMODE = { flame: 1, stripe: 2, check: 3, star: 4, gold: 5 };
  function paintKart(R, pn) {
    const m = PMODE[pn];
    if (!m || !R.mats.length) return;
    const A =
        m === 1 ? paintTex('flame_side') : m === 4 ? paintTex('star_side') : m === 5 ? paintTex('gold_side') : null,
      B = m === 1 ? paintTex('flame_top') : m === 4 ? paintTex('star_top') : null;
    for (const q of R.mats) {
      const prev = q.onBeforeCompile,
        pk = q.customProgramCacheKey;
      if (m === 5) {
        q.color.setRGB(0.8, 0.5, 0.1, T.LinearSRGBColorSpace);
        q.metalness = 1;
        q.roughness = 0.24;
        R.fixCol = 1;
      }
      q.onBeforeCompile = (sh, rr) => {
        if (prev) prev.call(q, sh, rr);
        sh.uniforms.kpA = { value: A };
        sh.uniforms.kpB = { value: B };
        sh.vertexShader =
          'varying vec3 kpP; varying vec3 kpN;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkpP = position; kpN = normal;');
        sh.fragmentShader =
          `varying vec3 kpP; varying vec3 kpN; uniform sampler2D kpA; uniform sampler2D kpB;
float kmr(float v, float a, float b, float c, float d) { return c + (d - c) * clamp((v - a) / (b - a), 0., 1.); }
float kmu(float v, float a, float b, float c, float d) { return c + (d - c) * (v - a) / (b - a); }
vec4 kclip(sampler2D t, vec2 u) { if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec4(0.); return texture2D(t, u); }
` +
          sh.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
{ vec3 N = normalize(kpN); float X = kpP.x, Y = -kpP.z, Z = kpP.y, nx = N.x, nY = -N.z, nZ = N.y, ax = abs(X), anx = abs(nx);
  float side = kmr(anx, .3, .55, 0., 1.), top = kmr(nZ, .35, .6, 0., 1.), rear = kmr(nY, -.35, -.6, 0., 1.);
  float u1 = kmr(Y, -1.02, 1.48, 0., 1.), z1 = kmr(Z, .142, .709, 0., 1.), x1 = kmr(ax, 0., .84, 0., 1.), xr = kmr(X, -.84, .84, 0., 1.);
  vec3 c = diffuseColor.rgb;
  #if ${m} == 1
  vec4 a = kclip(kpA, vec2(u1, z1)), b = kclip(kpB, vec2(u1, x1)); c = mix(c, a.rgb, a.a * side); c = mix(c, b.rgb, b.a * top);
  #elif ${m} == 2
  float axs = ax * kmr(Y, .15, .55, 1., 2.1), ck = kmr(Y, -.62, -.56, 0., 1.) * kmr(Y, .12, .18, 1., 0.);
  float band = kmr(axs, .075, .085, 0., 1.) * kmr(axs, .215, .205, 0., 1.) * (1. - ck);
  float pin = kmr(Z, .36, .375, 0., 1.) * kmr(Z, .43, .415, 0., 1.) * kmr(anx, .75, .9, 0., 1.) * kmr(ax, .72, .76, 0., 1.);
  c = mix(c, vec3(1.), max(band * max(max(top, rear), kmr(nY, .35, .6, 0., 1.)), pin));
  #elif ${m} == 3
  vec3 cp = vec3(X, Y, Z) / .095; float par = mod(floor(cp.x) + floor(cp.y) + floor(cp.z), 2.);
  vec3 cc = par < .5 ? vec3(1.) : vec3(.0242, .0203, .0331);
  float zone = kmr(Y, -.30, -.40, 0., 1.), strip = kmr(Z, .285, .295, 0., 1.) * kmr(Z, .48, .47, 0., 1.) * side;
  c = mix(c, cc, max(zone * max(max(top, rear), side), strip));
  #elif ${m} == 4
  vec4 a = kclip(kpA, vec2(u1, z1)), b = kclip(kpB, vec2(u1, x1)), r2 = kclip(kpA, vec2(xr, z1)); c = mix(c, a.rgb, a.a * side); c = mix(c, b.rgb, b.a * top); c = mix(c, r2.rgb, r2.a * rear);
  #elif ${m} == 5
  float u = kmu(Y, -1.02, 1.48, .103, .935), vz = kmu(Z, .142, .709, .227, .882), vx = kmu(ax, 0., .84, .227, .882);
  vec4 a = kclip(kpA, vec2(u, vz)), b = kclip(kpA, vec2(u, vx)); c = mix(c, vec3(1., .9, .6), max(a.a * side, b.a * top));
  #endif
  diffuseColor.rgb = c; }`,
          );
      };
      q.customProgramCacheKey = () => (pk ? pk.call(q) : '') + '|kpaint' + m;
      q.needsUpdate = true;
    }
  }
  /*
   * each ride feels a little different (looks only, same speed and handling): bikes lean into turns,
   * the truck and buggy bounce
   */
  function rideFeel(R, o, now) {
    const F = K.feel && K.vFeel[R.vk];
    if (!F) return;
    R.ph = R.ph || Math.random() * 9;
    R.body.rotation.z += (o.lean || 0) * F.lean;
    const b = Math.sin(now * F.f + R.ph);
    R.body.position.y += F.bob * (b * 0.5 + 0.5);
    R.body.rotation.x += F.pit * Math.sin(now * F.f * 0.63 + R.ph);
  }
  function shineKart(R, vk) {
    const env = kartEnv(),
      swap = new Map();
    R.veh.traverse(m => {
      if (!m.isMesh) return;
      const ms = [].concat(m.material).map(q => {
        if (!q || !q.isMeshStandardMaterial) return q;
        if (swap.has(q)) return swap.get(q);
        let n = q;
        const hsl = q.color.getHSL({});
        const paint = R.mats.includes(q);
        if (paint) {
          n = new T.MeshPhysicalMaterial({
            color: q.color.clone(),
            map: q.map,
            roughness: 0.26,
            metalness: 0.12,
            clearcoat: 1,
            clearcoatRoughness: 0.06,
            envMap: env,
            envMapIntensity: 1.0,
          });
          R.mats[R.mats.indexOf(q)] = n;
        } else if (hsl.s < 0.2 && hsl.l > 0.32) {
          q.metalness = 0.92;
          q.roughness = 0.16;
          q.envMap = env;
          q.envMapIntensity = 1.1;
          q.color.multiplyScalar(1.15);
        } else {
          q.envMap = env;
          q.envMapIntensity = hsl.l < 0.08 ? 0.25 : 0.55;
          q.roughness = Math.min(q.roughness, hsl.l < 0.08 ? 0.55 : 0.35);
        }
        n.userData.kfToy = 1;
        swap.set(q, n);
        return n;
      });
      m.material = Array.isArray(m.material) ? ms : ms[0];
    });
    const chrome = new T.MeshStandardMaterial({
      color: 0xeef2f8,
      metalness: 1,
      roughness: 0.14,
      envMap: env,
      envMapIntensity: 1.2,
    });
    chrome.userData.kfToy = 1;
    const paintM = R.mats[0] || chrome,
      dark = new T.MeshStandardMaterial({ color: 0x15151c, roughness: 0.6 });
    // hubcaps: both faces of every tyre mesh (they roll with it)
    R.veh.traverse(n => {
      if (!/^tyre/.test(n.name) || !n.isMesh || !n.geometry) return;
      const g = n.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const sz = new T.Vector3();
      g.boundingBox.getSize(sz);
      const ctr = new T.Vector3();
      g.boundingBox.getCenter(ctr);
      const ax = sz.x <= sz.y && sz.x <= sz.z ? 'x' : sz.y <= sz.z ? 'y' : 'z',
        rad = Math.min(...['x', 'y', 'z'].filter(k => k !== ax).map(k => sz[k])) / 2,
        half = sz[ax] / 2;
      for (const sd of [-1, 1]) {
        for (const [rr, th, mat, off] of [
          [rad * 0.56, 0.03 * rad, chrome, 0.01],
          [rad * 0.22, 0.05 * rad, paintM, 0.03 * rad],
        ]) {
          const c = new T.Mesh(new T.CylinderGeometry(rr, rr, th, 20), mat);
          if (ax === 'x') c.rotation.z = Math.PI / 2;
          else if (ax === 'z') c.rotation.x = Math.PI / 2;
          c.position.copy(ctr);
          c.position[ax] += sd * (half + off);
          n.add(c);
        }
      }
    });
    // twin exhausts at the back: off (K.exh) - the kart models already have chrome pipes
    if (K.exh && /^(kart|buggy)$/.test(vk))
      for (const sx of [-1, 1]) {
        const g = new T.Group();
        const pipe = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.34, 14).rotateX(Math.PI / 2), chrome);
        g.add(pipe);
        const hole = new T.Mesh(new T.CircleGeometry(0.045, 14), dark);
        hole.position.z = -0.171;
        hole.rotation.y = Math.PI;
        g.add(hole);
        g.position.set(sx * 0.13, 0.37, -0.84);
        R.body.add(g);
        (R.exh = R.exh || []).push(g);
      }
  }
  // a racing helmet in the racer's colour: glossy shell, white stripe, dark visor brim; hair hidden while racing
  function addHelmet(R, P, col) {
    const hb = P.bones && P.bones.head;
    if (!hb) return;
    P.root.updateMatrixWorld(true);
    const hp = hb.getWorldPosition(new T.Vector3()),
      qr = P.root.getWorldQuaternion(new T.Quaternion()),
      up = new T.Vector3(0, 1, 0).applyQuaternion(qr),
      fw = new T.Vector3(0, 0, 1).applyQuaternion(qr);
    const qb = hb.getWorldQuaternion(new T.Quaternion()).invert(),
      ul = up.clone().applyQuaternion(qb).normalize(),
      fl = fw.clone().applyQuaternion(qb).normalize(),
      xl = new T.Vector3().crossVectors(ul, fl).normalize();
    fl.crossVectors(xl, ul).normalize();
    const g = new T.Group();
    g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xl, ul, fl));
    const ws = hb.getWorldScale(new T.Vector3());
    g.scale.setScalar(K.hR / ws.x);
    const c = hp.clone().addScaledVector(up, K.hUp).addScaledVector(fw, K.hFw);
    hb.add(g);
    g.position.copy(hb.worldToLocal(c));
    const shellM = new T.MeshPhysicalMaterial({
      color: C3(col || '#E8394B'),
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMap: kartEnv(),
      envMapIntensity: 1,
    });
    shellM.userData.kfToy = 1;
    R.helmM = shellM;
    const PI = Math.PI,
      fwPhi = PI / 2; // three's sphere: phi = PI/2 points along +z (forward)
    /*
     * open-face helmet: no dark visor band, the shell stops above the brows, sides + back come down
     * over the ears, a white rim frames the face
     */
    const E0 = PI * K.hEdge,
      E1 = PI * 0.74,
      OW = K.hOpen,
      SC = [1, 1.02, 1.08];
    g.add(new T.Mesh(new T.SphereGeometry(1, 32, 14, 0, TAU, 0, E0).scale(...SC), shellM));
    g.add(new T.Mesh(new T.SphereGeometry(1, 32, 8, fwPhi + OW, TAU - 2 * OW, E0, E1 - E0).scale(...SC), shellM));
    const wM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    wM.userData.kfToy = 1;
    g.add(new T.Mesh(new T.SphereGeometry(1.012, 4, 14, fwPhi - 0.13, 0.26, 0, E0).scale(...SC), wM));
    g.add(new T.Mesh(new T.SphereGeometry(1.012, 4, 16, fwPhi + PI - 0.13, 0.26, 0, E1).scale(...SC), wM));
    const sp = (az, th) =>
      new T.Vector3(
        -Math.cos(az) * Math.sin(th) * SC[0],
        Math.cos(th) * SC[1],
        Math.sin(az) * Math.sin(th) * SC[2],
      ).multiplyScalar(1.01);
    const pts = [];
    for (let k = 0; k <= 6; k++) pts.push(sp(fwPhi - OW, E1 - ((E1 - E0) * k) / 6));
    for (let k = 1; k < 16; k++) pts.push(sp(fwPhi - OW + (2 * OW * k) / 16, E0));
    for (let k = 0; k <= 6; k++) pts.push(sp(fwPhi + OW, E0 + ((E1 - E0) * k) / 6));
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 64, 0.075, 8, false), wM));
    R.helm = g;
    R.hairHide = () => {
      try {
        for (const m of P.hairM || []) m.visible = false;
        const cap = P.meshes && P.meshes['mk_hair_short'];
        if (cap) cap.visible = false;
        for (const o of P.outl || [])
          if (o.userData && o.userData.src && /hair/i.test(o.userData.src.name || '')) o.visible = false;
      } catch (e) {
        report(e);
      }
    };
    R.hairHide();
  }
  // the seated driving clips live in gnemote.js: without it the driver played 'idle' (standing in front of the seat, only hair showed)
  let emoP = null;
  const emoMod = () =>
    emoP ||
    (emoP = import((window.GN3D_ROOT || '/') + 'games/gnemote.js?v=1').catch(e => {
      console.warn('kv3 gnemote', e && e.message);
      return null;
    }));
  function disposeRig(R) {
    scene.remove(R.grp);
    try {
      R.person && R.person.dispose();
    } catch (e) {
      report(e);
    }
    R.grp.traverse(o => {
      if (o.isMesh && o !== R.shadow && o.material && !o.isSkinnedMesh) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) m.dispose();
      }
    });
  }

  /* items on the road */
  let ITEM = null;
  function itemProtos() {
    if (ITEM) return ITEM;
    ITEM = {};
    const shell = top => {
      const g = new T.Group(),
        S = K.shellS || 1,
        env = kartEnv();
      const tc = C3(top),
        lt = tc.clone().lerp(new T.Color(1, 1, 1), 0.35);
      const sm = new T.MeshPhysicalMaterial({
          color: tc,
          roughness: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          envMap: env,
          envMapIntensity: 0.8,
        }),
        pm = new T.MeshPhysicalMaterial({
          color: lt,
          roughness: 0.25,
          clearcoat: 1,
          envMap: env,
          envMapIntensity: 0.8,
        });
      sm.userData.kfToy = pm.userData.kfToy = 1;
      const d = new T.Mesh(new T.SphereGeometry(0.34, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.82, 1), sm);
      d.position.y = 0.14;
      g.add(d);
      /* hexagon plates on the dome, a thick white rim and a cream belly: reads as a shell, not a red button */
      const hx = new T.CylinderGeometry(0.1, 0.1, 0.05, 6);
      const plates = [[0, Math.PI / 2]];
      for (let k = 0; k < 6; k++) plates.push([(k * Math.PI) / 3, Math.PI * 0.2]);
      for (const [a, el] of plates) {
        const m = new T.Mesh(hx, pm);
        const v = new T.Vector3(
          Math.cos(el) * Math.cos(a),
          Math.sin(el) * 0.82,
          Math.cos(el) * Math.sin(a),
        ).normalize();
        m.position.set(
          Math.cos(el) * Math.cos(a) * 0.33,
          0.14 + Math.sin(el) * 0.82 * 0.33,
          Math.cos(el) * Math.sin(a) * 0.33,
        );
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v);
        if (el > 1.5) m.scale.setScalar(1.15);
        g.add(m);
      }
      const r = new T.Mesh(new T.TorusGeometry(0.34, 0.085, 10, 24), std(C3('#ffffff'), { roughness: 0.3 }));
      r.rotation.x = Math.PI / 2;
      r.position.y = 0.13;
      g.add(r);
      const b = new T.Mesh(new T.CylinderGeometry(0.31, 0.24, 0.13, 20), std(C3('#FFF0C8'), { roughness: 0.5 }));
      b.position.y = 0.06;
      g.add(b);
      g.scale.setScalar(S);
      return g;
    };
    ITEM.shell = () => shell('#2EBE5A');
    ITEM.red = () => shell('#E83A3A');
    ITEM.banana = () => {
      const g = new T.Group();
      const c = new T.TorusGeometry(0.28, 0.085, 8, 16, Math.PI * 0.9);
      const m = new T.Mesh(c, std(C3('#FFD24A'), { roughness: 0.5 }));
      m.rotation.z = Math.PI * 1.05;
      m.position.y = 0.32;
      g.add(m);
      const t = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.1, 6), std(C3('#5A3A1A')));
      t.position.set(-0.28, 0.38, 0);
      g.add(t);
      return g;
    };
    ITEM.mush = () => {
      const g = new T.Group();
      const s = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.24, 12), std(C3('#F5E6C8')));
      s.position.y = 0.12;
      g.add(s);
      const c = new T.Mesh(
        new T.SphereGeometry(0.3, 16, 10, 0, TAU, 0, Math.PI / 2),
        std(C3('#E23B4A'), { roughness: 0.35 }),
      );
      c.position.y = 0.22;
      g.add(c);
      return g;
    };
    ITEM.star = () => {
      const sh = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          R = i % 2 ? 0.14 : 0.32;
        i ? sh.lineTo(Math.cos(a) * R, Math.sin(a) * R) : sh.moveTo(Math.cos(a) * R, Math.sin(a) * R);
      }
      const g = new T.ExtrudeGeometry(sh, {
        depth: 0.1,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 2,
      });
      const m = new T.Mesh(g, std(C3('#FFD24A'), { emissive: 0xffaa00, emissiveIntensity: 0.5, roughness: 0.2 }));
      const o = new T.Group();
      m.position.y = 0.4;
      o.add(m);
      return o;
    };
    return ITEM;
  }
  const POOL = {};
  function poolGet(k, n) {
    const P = (POOL[k] = POOL[k] || []);
    while (P.length <= n) {
      const f = itemProtos()[k] || itemProtos().shell;
      const o = f();
      o.visible = false;
      scene.add(o);
      P.push(o);
    }
    return P[n];
  }
  function poolHideAll() {
    for (const k in POOL) for (const o of POOL[k]) o.visible = false;
  }

  /* particles (sparks, dust, flames, star glitter) */
  let PT = null;
  function particles() {
    if (PT) return PT;
    const n = 900,
      g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('size', new T.BufferAttribute(new Float32Array(n), 1));
    const m = new T.ShaderMaterial({
      uniforms: { map: { value: glowTex() }, k: { value: 400 } },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'attribute float size;varying vec3 vC;uniform float k;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*k/-mv.z,2.,90.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'uniform sampler2D map;varying vec3 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC*t.a,t.a);}',
    });
    const p = new T.Points(g, m);
    p.frustumCulled = false;
    p.renderOrder = 5;
    scene.add(p);
    PT = { p, g, n, list: [], dust: [] };
    // dust is a normal (not glowing) puff
    const g2 = new T.BufferGeometry();
    g2.setAttribute('position', new T.BufferAttribute(new Float32Array(400 * 3), 3));
    g2.setAttribute('size', new T.BufferAttribute(new Float32Array(400), 1));
    g2.setAttribute('alpha', new T.BufferAttribute(new Float32Array(400), 1));
    const m2 = new T.ShaderMaterial({
      uniforms: { map: { value: glowTex() }, k: { value: 400 }, col: { value: new T.Color(0xe8ecf4) } },
      transparent: true,
      depthWrite: false,
      vertexShader:
        'attribute float size;attribute float alpha;varying float vA;uniform float k;void main(){vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*k/-mv.z,2.,44.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'uniform sampler2D map;uniform vec3 col;varying float vA;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(col,t.a*vA);}',
    });
    const p2 = new T.Points(g2, m2);
    p2.frustumCulled = false;
    p2.renderOrder = 4;
    scene.add(p2);
    PT.p2 = p2;
    PT.g2 = g2;
    PT.m2 = m2;
    return PT;
  }
  // particles live per view (each racer's view has its own sparks), stored on the race state
  function emit(G, p, v, col, size, life, kind) {
    const L = kind === 'dust' ? (G.__kvD = G.__kvD || []) : (G.__kvP = G.__kvP || []);
    if (L.length > (kind === 'dust' ? 380 : 850)) L.shift();
    L.push({
      x: p.x,
      y: p.y,
      z: p.z,
      vx: v.x,
      vy: v.y,
      vz: v.z,
      c: col,
      s: size,
      t: 0,
      l: life,
      g: kind === 'spark' ? -9 : kind === 'dust' ? 0.6 : kind === 'glow' ? 0 : 1.5,
    });
  }
  function stepParts(G, dt) {
    for (const key of ['__kvP', '__kvD']) {
      const L = G[key];
      if (!L) continue;
      for (const q of L) {
        q.t += dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        q.vy += q.g * dt;
        q.vx *= 0.96;
        q.vz *= 0.96;
      }
      G[key] = L.filter(q => q.t < q.l);
    }
  }
  function drawParts(G) {
    const P = particles(),
      L = G.__kvP || [],
      pos = P.g.attributes.position.array,
      cl = P.g.attributes.color.array,
      sz = P.g.attributes.size.array;
    let n = 0;
    for (const q of L) {
      if (n >= P.n) break;
      const u = q.t / q.l,
        a = 1 - u;
      pos[n * 3] = q.x;
      pos[n * 3 + 1] = q.y;
      pos[n * 3 + 2] = q.z;
      cl[n * 3] = q.c.r * a;
      cl[n * 3 + 1] = q.c.g * a;
      cl[n * 3 + 2] = q.c.b * a;
      sz[n] = q.s * (1 - u * 0.5);
      n++;
    }
    P.g.setDrawRange(0, n);
    P.g.attributes.position.needsUpdate = P.g.attributes.color.needsUpdate = P.g.attributes.size.needsUpdate = true;
    const D = G.__kvD || [],
      p2 = P.g2.attributes.position.array,
      s2 = P.g2.attributes.size.array,
      a2 = P.g2.attributes.alpha.array;
    let m = 0;
    for (const q of D) {
      if (m >= 400) break;
      const u = q.t / q.l;
      p2[m * 3] = q.x;
      p2[m * 3 + 1] = q.y;
      p2[m * 3 + 2] = q.z;
      s2[m] = q.s * (1 + u * 2.2);
      a2[m] = (1 - u) * (q.c === 1 ? 0.5 : 0.34);
      m++;
    }
    P.g2.setDrawRange(0, m);
    P.g2.attributes.position.needsUpdate = P.g2.attributes.size.needsUpdate = P.g2.attributes.alpha.needsUpdate = true;
  }

  /* the frame */
  const O1 = { p: null },
    tv3 = (x, y, z) => new T.Vector3(x, y, z);
  let A1, A2, A3, vTmp, vTmp2, qTmp, pv0, pv1;
  function setupTmp() {
    A1 = tmpAt();
    A2 = tmpAt();
    A3 = tmpAt();
    vTmp = new T.Vector3();
    vTmp2 = new T.Vector3();
    qTmp = new T.Quaternion();
    pv0 = new T.Vector3();
    pv1 = new T.Vector3();
  }
  const SPK = [
    [0.8, '#4FB8FF', '#D2F0FF'],
    [1.5, '#FFAE3D', '#FFE3A0'],
    [2.4, '#FF5FB8', '#FFD1F0'],
  ];
  const colC = {};
  const CC = h => colC[h] || (colC[h] = C3(h));

  /*
   * a soft spring under every kart: nose up when it speeds up, nose down when it slows, then it
   * settles; a light engine hum while it stands
   */
  function kpit(R, o, now, dt) {
    const v = o.v || 0,
      sp = !!o.spinA;
    if (R.gkV == null || !(dt > 0) || now - R.gkT > 0.5) {
      if (R.gkV == null || now - R.gkT > 0.5) {
        R.gkP = R.gkW = R.gkA = R.gkS = 0;
      }
      R.gkV = v;
      R.gkT = now;
      return R.gkP || 0;
    }
    const h = Math.min(dt, 0.05),
      a = clamp((v - R.gkV) / dt, -60, 60);
    R.gkV = v;
    R.gkT = now;
    R.gkA += (a - R.gkA) * (1 - Math.exp(-h * 14));
    R.gkS += (R.gkA - R.gkS) * (1 - Math.exp(-h * 1.6));
    const w = sp ? 0 : clamp((R.gkA - R.gkS * 0.75) * 0.015, -0.08, 0.08) + (o.boost ? 0.045 : 0);
    for (let i = 0; i < 2; i++) {
      R.gkW += (((w - R.gkP) * 130 - R.gkW * 13) * h) / 2;
      R.gkP += (R.gkW * h) / 2;
    }
    R.gkP = clamp(R.gkP, -0.12, 0.11);
    const q = clamp(1 - v / 5, 0, 1);
    if (q > 0 && !(o.hop > 0)) R.body.position.y += 0.007 * q * Math.sin(now * 46 + (R.ph || 0));
    return R.gkP;
  }
  function placeRacer(R, X, TR, z, x, o, now, dt, view) {
    const SEG = X.SEG;
    at(TR, SEG, z, x, A1, 0);
    const p = A1.p,
      hop = o.hop || 0,
      sq = o.sq || 0;
    R.grp.visible = true;
    R.grp.position.copy(p);
    R.grp.rotation.set(0, 0, 0);
    // face along the road + a little yaw from steering / drifting; spin-outs turn the whole kart
    const yaw = A1.h + (o.yaw || 0) + (o.spinA || 0);
    R.grp.rotation.y = yaw;
    R.grp.rotation.z = 0;
    R.body.position.y = hop * 0.9 + (R.lift || 0);
    R.body.rotation.set(0, 0, 0);
    R.body.rotation.z = -(o.lean || 0) * 0.07 - A1.b * 0.9; // lean out of the turn + the bank
    if (K.react) {
      R.grp.rotation.order = 'YXZ';
      R.grp.rotation.y = A1.h;
      R.grp.rotation.z = -A1.b * 0.9;
      R.body.rotation.y = yaw - A1.h;
      R.body.rotation.z = -(o.lean || 0) * 0.07;
    } /* bank about the ROAD's axis: drifting sideways no longer tips the kart over */
    R.body.rotation.x = -hop * 0.25 - kpit(R, o, now, dt);
    if (K.react && o.trick >= 0 && o.trick < 1) {
      const e = Math.sin(Math.PI * o.trick);
      R.body.rotation.z += Math.sin(o.trick * TAU) * 0.35 * (R.trD || 1);
      R.body.rotation.x -= e * 0.25;
    } else R.trD = Math.random() < 0.5 ? -1 : 1; /* a little trick off big ramps */
    R.body.scale.set(1 + sq * 0.2, 1 - sq * 0.26, 1 + sq * 0.1);
    if (o.shr) R.body.scale.multiplyScalar(0.55);
    try {
      rideFeel(R, o, now);
    } catch (e) {
      report(e);
    }
    R.shadow.scale.setScalar(1 / (1 + hop * 0.8));
    R.shadow.material.opacity = (SUN.castShadow ? 0.7 : 0.9) / (1 + hop * 1.5);
    // wheels roll with speed and the front ones steer
    const roll = K.rollMax ? Math.min((o.v || 0) * dt * 3.2, K.rollMax) : (o.v || 0) * dt * 3.2;
    /* at most ~24 degrees a frame, so the eye sees the wheels turn forward (faster strobes and looks still) */ for (const w of R.wheels) {
      w.rotation.x -= roll;
      if (/F[LR]$/.test(w.name)) w.rotation.y = -(o.steer || 0) * 0.45;
    }
    if (R.hairHide && R.person) R.hairHide();
    if (K.wblur && R.veh) {
      if (!R.blurD) addBlur(R);
      const op = clamp(((o.v || 0) - 9) / 12, 0, 1) * 0.62;
      for (const m of R.blurD) {
        m.visible = op > 0.02;
        m.material.opacity = op;
        m.rotation.x -= (o.v || 0) * dt * 1.3;
      }
    }
    if (K.faces && R.person) faceE(R, K.faceDbg || o.face || '', dt, now);
    if (K.hits) {
      const sp = !!o.spinA;
      if (sp && !R.spinOn) R.hitT = now;
      R.spinOn = sp;
      const k = (now - (R.hitT || -9)) / 0.75;
      if (k >= 0 && k < 1) {
        const e = Math.sin(Math.PI * k);
        R.body.position.y += e * 0.85;
        R.body.rotation.x += -k * TAU * (o.flip === false ? 0 : 1);
      }
      const sk = (now - (R.hitT || -9)) / 1.6;
      if (sk >= 0 && sk < 1) {
        if (!R.stars) {
          R.stars = new T.Group();
          const sh = new T.Shape();
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5,
              rr = i % 2 ? 0.05 : 0.12;
            i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          const sg = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
          const sm = new T.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xffaa00, emissiveIntensity: 0.8 });
          for (let i = 0; i < 4; i++) R.stars.add(new T.Mesh(sg, sm));
          R.body.add(R.stars);
        }
        R.stars.visible = true;
        const hy = (R.pyH || 0.6) + 1.15 * K.kart * 1.6;
        R.stars.children.forEach((m, i) => {
          const a = now * 7 + (i * TAU) / 4;
          m.position.set(Math.cos(a) * 0.42, hy + Math.sin(now * 9 + i) * 0.05, Math.sin(a) * 0.42);
          m.rotation.y = -a;
        });
      } else if (R.stars) R.stars.visible = false;
    }
    if (R.person) armsPose(R, Object.assign(o, { thr: now - (R.throwT || -9) }));
    if (R.person) {
      R.person.steer = clamp((o.lean || 0) * 1.2, -1, 1);
      const want = o.mood || '';
      if (want !== R.moodNow) {
        R.moodNow = want;
        try {
          if (want === 'cheer')
            R.person.play('sitcheer', {
              fade: 0.15,
              done: p2 => {
                p2.play('drive_kart', { fade: 0.25 });
                R.moodNow = '';
              },
            });
          else if (want === 'hit')
            R.person.play('hit', {
              fade: 0.08,
              done: p2 => {
                p2.play('drive_kart', { fade: 0.25 });
                R.moodNow = '';
              },
            });
        } catch (e) {
          report(e);
        }
      }
    }
    if (K.clipLegs && R.person) {
      /* drivers sit IN the kart: the body below the cockpit rim is cut away, so legs never poke through the kart */ if (
        !R.clipP
      ) {
        R.clipP = new T.Plane();
        R.person.root.traverse(m => {
          if (!m.isMesh || !m.material) return;
          const cl = q => {
            if (!q || !q.isMaterial) return q;
            const c = q.clone();
            c.onBeforeCompile = q.onBeforeCompile;
            c.customProgramCacheKey = q.customProgramCacheKey;
            c.userData = Object.assign({}, q.userData);
            c.clippingPlanes = [R.clipP];
            c.clipShadows = true;
            return c;
          };
          m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material);
        });
      }
      R.body.updateMatrixWorld(true);
      const cq = R.body.getWorldQuaternion(new T.Quaternion());
      R.clipP.setFromNormalAndCoplanarPoint(
        tv3(0, 1, 0).applyQuaternion(cq),
        R.body.localToWorld(tv3(0, K.vClip && K.vClip[R.vk] != null ? K.vClip[R.vk] : K.clipY, 0)),
      );
    }
    // star: rainbow; ghost: see-through
    if (R.veh)
      try {
        boostFlames(R, !!o.boost && !o.fin, now);
      } catch (e) {
        report(e);
      }
    if (R.mats && R.mats.length) {
      if (o.inv) {
        for (const q of R.mats) {
          q.color.setHSL((now * 1.6) % 1, 0.9, 0.6);
          q.emissive && q.emissive.setHSL((now * 1.6 + 0.5) % 1, 1, 0.35);
        }
        R.col = '';
      } else if (R.emOn) {
        for (const q of R.mats) q.emissive && (R.fin === 'glow' ? q.emissive.set(R.col || 0) : q.emissive.set(0));
        R.col = '';
      }
      R.emOn = !!o.inv;
    }
    if (!!o.gh !== !!R.ghNow) {
      R.ghNow = !!o.gh;
      R.grp.traverse(m => {
        if (m.material && m.isMesh && m !== R.shadow) {
          const ms = Array.isArray(m.material) ? m.material : [m.material];
          for (const q of ms) {
            const want = o.gh ? 0.45 : 1;
            q.transparent = want < 1;
            q.opacity = want;
          }
        }
      });
    }
    return A1;
  }

  // karts read as shiny toys, drivers + karts get the soft rim, karts/drivers/boxes cast the sun shadow
  function toyLook() {
    for (const [, R] of RIG) {
      R.grp.traverse(o => {
        if (!o.isMesh || o === R.shadow) return;
        o.castShadow = true;
        let inP = false,
          f = o;
        while (f && f !== R.grp) {
          if (R.person && f === R.person.root) {
            inP = true;
            break;
          }
          f = f.parent;
        }
        [].concat(o.material).forEach(m => {
          if (!m) return;
          if (!inP && m.isMeshStandardMaterial && !m.userData.kfToy && !m.transparent) {
            m.userData.kfToy = 1;
            const hsl = m.color ? m.color.getHSL({}) : { l: 0.5 };
            if (hsl.l < 0.8) {
              m.roughness = Math.min(m.roughness, 0.38);
              m.envMapIntensity = 0.6;
            }
          }
          if (FIN && !/hair|brow|lash|liner|eye/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || '')))
            FIN.rim(m);
        });
      });
    }
    if (W && W.boxes) W.boxes.castShadow = true;
    if (W && W.coins) W.coins.castShadow = true;
  }
  /*
   * before the start lights the phone shows a card that asks to turn the phone sideways and holds the
   * race until the phone is sideways (or Ready is tapped, for a phone with rotation lock) AND the 3D
   * world, karts and drivers have loaded (max K.holdMax s), so nothing pops in after the start.
   */
  V.busy = function () {
    if (!V.ok || !W) return true;
    for (const R of RIG.values()) if (R.pBusy) return true;
    for (const k in vglb) if (!vglb[k].o && !vglb[k].bad) return true;
    return false;
  };
  let TC = null;
  function turnCard(G) {
    const land = innerWidth > innerHeight,
      busy = V.busy();
    if (!TC) {
      if (!document.getElementById('kvturnCss')) {
        const st = document.createElement('style');
        st.id = 'kvturnCss';
        st.textContent = `#kvturn{position:fixed;inset:0;z-index:2147483000;background:#FFF0F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:Fredoka,system-ui,sans-serif;color:#2A2D3A;text-align:center;padding:24px;touch-action:none}
#kvturn .ph{width:74px;height:128px;border:7px solid #2A2D3A;border-radius:18px;background:#fff;position:relative;animation:kvtr 2.4s ease-in-out infinite;box-sizing:border-box}
#kvturn .ph:after{content:'';position:absolute;left:50%;bottom:6px;width:18px;height:4px;margin-left:-9px;border-radius:3px;background:#2A2D3A}
#kvturn .ph i{position:absolute;inset:12px 8px 20px;border-radius:6px;background:linear-gradient(#7CC8FF,#5BBE6A)}
@keyframes kvtr{0%,25%{transform:rotate(0)}55%,100%{transform:rotate(-90deg)}}
#kvturn h2{margin:10px 0 0;font-size:28px;font-weight:700;line-height:1.15}
#kvturn p{margin:0;font-size:17px;opacity:.75}
#kvturn .bar{width:min(240px,60vw);height:10px;border-radius:6px;background:#F6CFDD;overflow:hidden}
#kvturn .bar b{display:block;height:100%;width:0;background:#DE4288;border-radius:6px;transition:width .3s}
#kvturn .bar{position:relative}#kvturn .bar:after{content:'';position:absolute;top:0;bottom:0;left:0;width:38%;border-radius:6px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.7),rgba(255,255,255,0));animation:kvsh 1.2s linear infinite;will-change:transform}@keyframes kvsh{from{transform:translateX(-100%)}to{transform:translateX(265%)}}
#kvturn button{font:700 20px Fredoka,system-ui,sans-serif;color:#fff;background:#2A2D3A;border:0;border-radius:999px;padding:14px 44px;margin-top:4px}
#kvturn.land .ph,#kvturn.land h2.t,#kvturn.land p.t,#kvturn.land button{display:none}
#kvturn .tk{position:relative;width:min(400px,82vw);height:96px;border-radius:20px;background:#9FD6FF center 42%/cover no-repeat;box-shadow:0 6px 0 rgba(42,45,58,.12);margin-bottom:12px}
#kvturn .tk b{position:absolute;left:50%;bottom:-15px;transform:translateX(-50%);background:#2A2D3A;color:#fff;border-radius:999px;padding:6px 18px;font-size:17px;font-weight:700;white-space:nowrap;letter-spacing:.02em}
#kvturn .mp{width:92px;height:92px;border-radius:50%;background:#fff;border:5px solid #DE4288;object-fit:cover;box-sizing:border-box;display:none}#kvturn .mp.on{display:block}
#kvturn p.s{font-size:15px;opacity:.7;display:none}#kvturn p.s.on{display:block}
#kvturn.land{gap:10px;padding:14px}#kvturn.land .tk{height:84px}#kvturn.land .mp{width:84px;height:84px}`;
        document.head.appendChild(st);
      }
      const el = document.createElement('div');
      el.id = 'kvturn';
      el.innerHTML =
        (K.card2 ? '<div class="tk"><b></b></div><img class="mp" alt="">' : '') +
        '<div class="ph"><i></i></div><h2 class="t">Turn your phone sideways</h2><p class="t">Hold it like a steering wheel</p><h2 class="l" style="display:none">Getting the karts ready</h2><p class="s">Slow internet: still loading your kart</p><div class="bar"><b></b></div><button type="button">Ready</button>';
      if (K.card2)
        try {
          const cur = window.KartTracks && KartTracks.cur,
            P = cur && window.GNK3D && GNK3D.panos && GNK3D.panos[cur.id];
          const tk = el.querySelector('.tk');
          if (P) {
            tk.style.backgroundImage = 'url("' + P + '")';
            tk.style.backgroundColor =
              { star: '#1B1748', city: '#2B2766', volcano: '#D9532F', beach: '#FFCF94' }[cur.id] || '';
          }
          tk.querySelector('b').textContent = cur && cur.n ? cur.n : 'Kart Dash';
        } catch (e) {
          report(e);
        }
      const stop = e => {
        e.stopPropagation();
      };
      for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'])
        el.addEventListener(ev, stop, { passive: true });
      el.querySelector('button').addEventListener('click', e => {
        e.stopPropagation();
        TC.ack = 1;
        if (TC.G) TC.G.__kvAck = 1;
        el.querySelector('button').textContent = 'Loading…';
      });
      document.body.appendChild(el);
      TC = { el, ack: 0, t0: performance.now(), seen: 0, n0: 0 };
      TC.iv = setInterval(() => {
        if (TC && performance.now() - TC.seen > 3000) closeTurn();
      }, 300);
    }
    TC.seen = performance.now();
    TC.G = G;
    if (G.__kvAck) TC.ack = 1;
    if (K.card2 && !TC.mpT && V.ok && G3) {
      TC.mpT = 1;
      try {
        const CHg = window.GNCH || (typeof CH !== 'undefined' ? CH : null),
          id = localStorage.getItem('gn2-me'),
          ch = CHg && id && CHg.get(id);
        if (ch) {
          const el = TC.el,
            mp = el.querySelector('.mp');
          try {
            mp.style.borderColor = (typeof PCOL !== 'undefined' && PCOL[id]) || '#DE4288';
          } catch (e) {
            report(e);
          }
          Promise.resolve(G3.portrait(ch, 184))
            .then(u => {
              if (u && mp.isConnected) {
                mp.src = u;
                mp.classList.add('on');
              }
            })
            .catch(() => {});
        }
      } catch (e) {
        report(e);
      }
    }
    TC.el.classList.toggle('land', land);
    TC.el.querySelector('h2.l').style.display = land ? '' : 'none';
    let tot = 0,
      done = 0;
    for (const R of RIG.values()) {
      tot++;
      if (!R.pBusy) done++;
    }
    for (const k in vglb) {
      tot++;
      if (vglb[k].o || vglb[k].bad) done++;
    }
    const pct = !V.ok ? 8 : !W ? 20 : Math.round(25 + 75 * (tot ? done / tot : 0));
    TC.el.querySelector('.bar b').style.width = Math.min(100, pct) + '%';
    const waited = (performance.now() - TC.t0) / 1000;
    let meOk = false;
    try {
      const R = RIG.get(V._meKey);
      meOk = !!(R && R.person);
    } catch (e) {
      report(e);
    }
    let ready = !busy || (waited > (K.holdMax || 14) && meOk) || waited > (K.hold2 || 45);
    TC.el.querySelector('p.s') && TC.el.querySelector('p.s').classList.toggle('on', busy && waited > 8);
    let side = false;
    try {
      side = typeof KT !== 'undefined' && KT && (KT.hold === 'L' || KT.hold === 'R') && KT.ev > 0;
    } catch (e) {
      report(e);
    }
    if (ready && K.pc && !busy && scene && cam) {
      /* compile the race with its drivers behind the card, then draw it twice */ if (!V.pcS) {
        V.pcS = 1;
        V.pcN = 0;
        V.pcD = 0;
        const fin = () => {
          V.pcD = 1;
        };
        setTimeout(fin, 8000);
        try {
          const p = ren.compileAsync ? ren.compileAsync(scene, cam) : null;
          if (p && p.then) p.then(fin, fin);
          else fin();
        } catch (_) {
          fin();
        }
      }
      if (!V.pcD || (V.pcN = V.pcN + 1) < 3) ready = false;
    }
    if ((land || side || TC.ack) && ready) {
      closeTurn();
      return false;
    }
    return true;
  }
  function closeTurn() {
    if (!TC) return;
    clearInterval(TC.iv);
    try {
      TC.el.remove();
    } catch (e) {
      report(e);
    }
    TC = null;
  }
  V.turnOff = closeTurn;
  V.draw = function (c, S, X) {
    if (!V.on || dead) return false;
    if (!X.tvk && K.pf && !V.pfP) V.prefetch();
    if (!X.tvk) V.kSeen = performance.now();
    if (K.turn && !X.tvk && X.G && !X.G.__kvGo) {
      if (X.G.intro > 0 && turnCard(X.G)) {
        X.G.intro = Math.max(X.G.intro, 2.5);
        if (!V.ok) V.boot();
        if (TC && (!V.ok || (TC.fr = (TC.fr || 0) + 1) < 3))
          return true; /* the card shows at once and covers the race; the 3D world is built behind it (no flat 2D picture is made meanwhile) */
      } else {
        X.G.__kvGo = 1;
        closeTurn();
      }
    }
    if (!V.ok) {
      V.boot();
      return false;
    }
    if (V.PQ.length) V.PQ.shift()();
    if (K.pc && X.G && X.G.__kvGo) window.__kvRace = performance.now();
    if (!A1) setupTmp();
    const G = X.G,
      d = G.me,
      VW = X.VW,
      VH = X.VH,
      Z = X.Z,
      t = X.t,
      dt = X.dt,
      SEG = X.SEG;
    const t0 = performance.now();
    try {
      if (!W || W.key !== trackKey(G)) buildWorld(G, X);
      const TR = W.TR,
        theme = W.theme;
      // my kart
      const pz = d.z + X.PZ,
        myX = d.x;
      const st = (G.__kv = G.__kv || {
        h: null,
        sx: 0,
        fov: 0,
        bump: 0,
        drift: 0,
        lastPl: G.place,
        mood: '',
        moodT: 0,
        hopB: 0,
      });
      // mood: cheer on a place gained / boost, a jolt on a hit
      if (G.place < st.lastPl && !(G.cd > 0)) {
        st.mood = 'cheer';
        st.moodT = t;
      }
      st.lastPl = G.place;
      if (d.spin > 0 && st.mood !== 'hit') {
        st.mood = 'hit';
        st.moodT = t;
      }
      if (d.hopBig > 0 && st.mood !== 'cheer' && t - st.moodT > 1.2) {
        st.mood = 'cheer';
        st.moodT = t;
      }
      if (G.fin) {
        if (G.place <= 3) {
          st.mood = 'cheer';
          st.moodT = t;
        }
      } else if (t - st.moodT > 1.6) st.mood = '';
      // rivals
      const cpuL = G.cpu;
      /*
       * each TV screen runs its own race with its own rivals: give each screen its own rival rigs
       * (one shared set was rebuilt every frame with 2+ screens = 10 fps)
       */
      const VPRE = X.tvk ? (X.meId || '') + ':' : '';
      V._pre = VPRE;
      const nowV = performance.now();
      (V.vseen = V.vseen || new Map()).set(VPRE, nowV);
      let NV = 0;
      for (const [k, tt] of V.vseen)
        if (nowV - tt < 1000) NV++;
        else V.vseen.delete(k);
      V.nv = NV; /* how many TV screens are racing */
      const live = new Set();
      const myCh = X.charOf(null),
        myVeh = X.vehOf(null);
      const myVc = K.fin ? (X.vcol ? X.vcol() : null) : null;
      const myPaint = X.paintOf ? X.paintOf() : '';
      const me = racerRig(
        'me:' + X.meId,
        myVeh,
        myCh,
        (myVc && myVc.c) || X.myCol,
        X.charKey(null),
        '#5A3A22',
        myVc && myVc.f,
        myPaint,
      );
      live.add('me:' + X.meId);
      V._meKey = 'me:' + X.meId;
      if (me.person) {
        me.person.root.visible = true;
        me.lite.visible = false;
      } else me.lite.visible = true;
      const driftDir = d.drift ? d.drift.dir : 0;
      st.drift = lerp(st.drift, driftDir, 1 - Math.exp(-dt * 6));
      const myYaw = clamp((d.steer || 0) * 0.12 + st.drift * 0.42, -0.6, 0.6);
      const hopH = X.hopH(d) * (K.jumps && d.hopBig ? K.air : 1);
      placeRacer(
        me,
        X,
        TR,
        pz,
        myX,
        {
          lean: d.lean || 0,
          steer: d.steer || 0,
          yaw: myYaw,
          spinA: d.spin > 0 ? d.spinA || 0 : 0,
          hop: hopH,
          sq: d.sq,
          inv: d.inv > 0,
          v: (d.v / X.MAX) * 24,
          mood: st.mood,
          face:
            d.spin > 0
              ? 'hit'
              : G.fin
                ? G.place <= 3
                  ? 'win'
                  : ''
                : d.boost > 0 || d.mush > 0
                  ? 'boost'
                  : d.drift
                    ? 'drift'
                    : '',
          boost: d.boost > 0,
          trick: d.hopBig && d.hop > 0 && d.hop0 ? 1 - d.hop / d.hop0 : -1,
        },
        t,
        dt,
      );
      if (st.itPrev && !d.item && !(d.roul > 0) && !G.fin) me.throwT = t;
      st.itPrev = d.item && !(d.roul > 0) ? d.item : null;
      const myPos = A1.p.clone(),
        myH = A1.h,
        myB = A1.b;
      me.grp.visible = true;
      for (const C of cpuL) {
        if (C.hide) continue;
        const id = VPRE + 'c' + C.nid + (C.rem ? 'r' + C.hj : '');
        const R = racerRig(id, X.vehOf(C), X.charOf(C), C.col, X.charKey(C), C.hair);
        live.add(id);
        const yawC = clamp(
          (C.lean || 0) * 0.1 +
            (Math.abs(G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N].curve) >= 3
              ? Math.sign(G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N].curve) * 0.3
              : 0),
          -0.6,
          0.6,
        );
        placeRacer(
          R,
          X,
          TR,
          C.z,
          C.x,
          {
            lean: C.lean || 0,
            steer: C.lean || 0,
            yaw: yawC,
            spinA: C.spinA || 0,
            hop: 0,
            inv: C.inv > 0,
            shr: C.shr > 0,
            gh: C.gh,
            v: ((C.v || 0) / X.MAX) * 24,
            mood: C.spin > 0 ? 'hit' : '',
            face: C.spin > 0 || C.spinA ? 'hit' : C.bo > 0 ? 'boost' : '',
          },
          t,
          dt,
        );
        {
          const LEN = G.LEN,
            dz = ((((C.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2;
          if (
            dz < -600 &&
            dz > -4200 &&
            Math.abs(C.x - d.x) < 1.6 &&
            t - (st.lookT || -9) > 5 &&
            !(G.cd > 0) &&
            !G.fin
          ) {
            st.lookT = t;
            st.lookDir = C.x < d.x ? 1 : -1;
          }
        }
        R.lastPos = A1.p.clone();
        R.name = C.name;
        R.colr = C.col;
        R.rem = !!C.rem;
      }
      for (const [id, R] of RIG) if (!live.has(id)) R.grp.visible = false;
      if (!X.tvk && !(G.cd > 0) && !G.fin) {
        const pb = (st.pb = st.pb || {}),
          LEN = G.LEN;
        for (const C of cpuL) {
          if (C.hide) continue;
          const dz = ((((C.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2,
            sg = dz > 0 ? 1 : -1,
            k = C.nid;
          if (Math.abs(dz) < 1500 && Math.abs(C.x - d.x) < 1.2 && pb[k] && pb[k] !== sg && t - (st.wT || 0) > 0.7) {
            st.wT = t;
            whoosh(sg < 0);
          }
          pb[k] = Math.abs(dz) < 2500 ? sg : 0;
        }
      }
      // level of detail: full 3D drivers for me and the 3 closest rivals within 24 m, a simple stand-in for the rest
      {
        const near = [];
        for (const [id, R] of RIG)
          if (live.has(id) && id !== 'me:' + X.meId && R.lastPos) near.push([R.lastPos.distanceTo(myPos), R]);
        near.sort((a, b) => a[0] - b[0]);
        near.forEach(([dd, R], k) => {
          const full =
            dd < (X.tvk ? (NV > 1 ? K.lodD2 : 24) : 16) &&
            k < (X.tvk ? (NV > 2 ? K.lodT3 : NV > 1 ? K.lodT2 : K.lodT) : K.lodP) &&
            !!R.person;
          /* split screen: fewer full drivers per screen */ if (R.person) R.person.root.visible = full;
          if (full) R.fullT = nowV;
          if (R.lite) R.lite.visible = !full;
        });
        for (const [id, R] of RIG)
          if (/^me:/.test(id) && R.person) {
            R.person.root.visible = true;
            if (id === 'me:' + X.meId) R.fullT = nowV;
            if (R.lite) R.lite.visible = false;
          }
      } /* your own driver is always the full 3D one (2 players: the other view's LOD pass could leave it as the stand-in) */
      // items on the road
      poolHideAll();
      const cnt = {};
      const put = (k, z, x, fy, spin) => {
        const n = (cnt[k] = cnt[k] || 0);
        cnt[k]++;
        const o = poolGet(k, n);
        at(TR, SEG, z, x, A2, (fy || 0) * 2.4);
        o.position.copy(A2.p);
        o.rotation.set(0, A2.h + (spin || 0), 0);
        o.scale.setScalar(1);
        o.visible = true;
        return o;
      };
      for (const h of G.haz)
        put(h.k === 'mush' ? 'mush' : 'banana', h.z, h.x, h.fly > 0 ? Math.sin(Math.PI * (1 - h.fly / h.fly0)) : 0, 0);
      for (const p of G.shells) put(p.k === 'red' ? 'red' : 'shell', p.z, p.x, 0, t * 9);
      // trailing item behind my kart
      if (d.item && d.roul <= 0 && X.trail(d.item) && !G.fin) {
        const k = /^mush/.test(d.item)
          ? 'mush'
          : d.item === 'red'
            ? 'red'
            : d.item === 'banana'
              ? 'banana'
              : d.item === 'shell'
                ? 'shell'
                : 'star';
        const o = put(k, pz - SEG * 3.0, myX, 0, 0);
        o.position.y += 0.02;
        o.scale.setScalar(0.48);
        o.userData.trail = 1;
      }
      // boxes + coins
      {
        const M = new T.Matrix4(),
          q = new T.Quaternion(),
          e = new T.Euler(),
          s = new T.Vector3(),
          p = new T.Vector3();
        const fx = Math.sin(myH),
          fz = Math.cos(myH),
          behind = P => {
            const dx = P.x - myPos.x,
              dz = P.z - myPos.z;
            return dx * fx + dz * fz < -1.2 && dx * dx + dz * dz < 64;
          };
        if (W.boxM) W.boxM.emissiveIntensity = (K.boxR ? 0.45 : 0.2) + Math.sin(t * 3) * 0.08;
        W.boxL.forEach((B, n) => {
          const on = G.t > B.b.gone && !behind(B.p);
          if (K.pop) {
            const gone = !(G.t > B.b.gone);
            if (gone && B.was === 0 && B.p.distanceToSquared(myPos) < 400) {
              const RB = ['#FF5F8F', '#FFD24A', '#3DD68C', '#3FA9FF', '#A66BFF', '#FFFFFF'];
              for (let j = 0; j < 36; j++) {
                const a = Math.random() * TAU,
                  u = 0.5 + Math.random();
                emit(
                  G,
                  tv3(B.p.x, B.p.y, B.p.z),
                  tv3(Math.cos(a) * 4 * u, 1 + Math.random() * 4, Math.sin(a) * 4 * u),
                  CC(RB[j % RB.length]),
                  0.18 + Math.random() * 0.12,
                  0.6,
                  'spark',
                );
              }
              emit(
                G,
                tv3(B.p.x, B.p.y, B.p.z),
                tv3(0, 0, 0),
                CC('#FFFFFF').clone().multiplyScalar(0.6),
                1.1,
                0.15,
                'glow',
              );
            }
            B.was = gone ? 1 : 0;
          }
          e.set(0.5 + Math.sin(t * 1.3 + n) * 0.2, t * 1.6 + n, 0.3);
          q.setFromEuler(e);
          const k = on ? 1 + Math.sin(t * 4 + n) * 0.04 : 0;
          s.set(k, k, k);
          if (W.boxQ) {
            const q2 = new T.Quaternion().setFromEuler(new T.Euler(0, -t * 2.2 - n, 0));
            const p2 = B.p.clone();
            p2.y += Math.sin(t * 2.4 + n) * 0.12;
            W.boxQ.setMatrixAt(n, new T.Matrix4().compose(p2, q2, new T.Vector3(k, k, k)));
            if (n === W.boxL.length - 1) W.boxQ.instanceMatrix.needsUpdate = true;
          }
          p.copy(B.p);
          p.y += Math.sin(t * 2.4 + n) * 0.12;
          M.compose(p, q, s);
          W.boxes.setMatrixAt(n, M);
        });
        W.boxes.instanceMatrix.needsUpdate = true;
        W.coinL.forEach((C, n) => {
          const on = !d.got.has(C.c.id) && !behind(C.p);
          if (K.pop) {
            const got = d.got.has(C.c.id);
            if (got && C.was === 0) {
              for (let j = 0; j < 22; j++) {
                const a = Math.random() * TAU,
                  u = Math.random();
                emit(
                  G,
                  tv3(C.p.x, C.p.y, C.p.z),
                  tv3(Math.cos(a) * 3 * u, 1.5 + Math.random() * 3, Math.sin(a) * 3 * u),
                  CC(j % 3 ? '#FFD84A' : '#FFFFFF'),
                  0.14 + Math.random() * 0.1,
                  0.45,
                  'glit',
                );
              }
              emit(
                G,
                tv3(C.p.x, C.p.y, C.p.z),
                tv3(0, 0.5, 0),
                CC('#FFC83A').clone().multiplyScalar(0.7),
                0.9,
                0.18,
                'glow',
              );
            }
            C.was = got ? 1 : 0;
            if (on && Math.random() < dt * 1.2 && C.p.distanceToSquared(myPos) < 900)
              emit(
                G,
                tv3(C.p.x + (Math.random() - 0.5) * 0.3, C.p.y + 0.15, C.p.z),
                tv3(0, 0.3, 0),
                CC('#FFFFFF'),
                0.16,
                0.35,
                'glit',
              );
          }
          e.set(0, t * 4 + n * 1.1, 0);
          q.setFromEuler(e);
          const k = on ? K.coinS : 0;
          s.set(k, k, k);
          M.compose(C.p, q, s);
          W.coins.setMatrixAt(n, M);
        });
        W.coins.instanceMatrix.needsUpdate = true;
      }
      // particles: drift sparks (3 levels), boost flames, dust, star glitter
      stepParts(G, dt);
      const back = vTmp.set(-Math.sin(myH + myYaw), 0, -Math.cos(myH + myYaw)),
        right = vTmp2.set(-Math.cos(myH + myYaw), 0, Math.sin(myH + myYaw));
      const wheelPos = (sx, bz) =>
        tv3(
          myPos.x + right.x * sx * 0.62 + back.x * bz,
          myPos.y + 0.12 + hopH * 0.9,
          myPos.z + right.z * sx * 0.62 + back.z * bz,
        );
      const pct = d.v / X.MAX,
        off = Math.abs(d.x) > 1.02;
      if (d.drift && !G.fin) {
        const tt = d.drift.t;
        let lv = null;
        for (const s of SPK) if (tt >= s[0]) lv = s;
        const big = K.fx3 ? 1.6 : 1,
          n = Math.ceil(dt * (lv ? 160 : 40) * big);
        st.dLv = lv ? SPK.indexOf(lv) + 1 : 0;
        for (let i = 0; i < n; i++)
          for (const sx of [-1, 1]) {
            const p = wheelPos(sx, 0.55);
            const v = tv3(
              back.x * 2 + (Math.random() - 0.5) * 3 + right.x * sx * 1.5,
              1 + Math.random() * 2.5,
              back.z * 2 + (Math.random() - 0.5) * 3 + right.z * sx * 1.5,
            );
            emit(
              G,
              p,
              v,
              lv ? CC(Math.random() < 0.6 ? lv[1] : lv[2]) : CC('#C8CCD8'),
              (lv ? 0.16 + Math.random() * 0.12 : 0.1) * (K.fx3 ? 1.35 : 1),
              lv ? 0.36 : 0.25,
              'spark',
            );
          }
        if (K.fx3) {
          for (const sx of [-1, 1]) {
            const p = wheelPos(sx, 0.6);
            p.y += 0.05;
            emit(
              G,
              p,
              tv3(0, 0, 0),
              lv ? CC(lv[1]).clone().multiplyScalar(0.75) : CC('#5C6378'),
              lv ? 0.34 + Math.random() * 0.1 : 0.16,
              0.05,
              'glow',
            );
          }
          if (Math.random() < dt * 26)
            for (const sx of [-1, 1]) {
              const p = wheelPos(sx, 0.8);
              p.y -= 0.05;
              emit(
                G,
                p,
                tv3(back.x * 1.2 + right.x * sx * 0.8, 0.7, back.z * 1.2 + right.z * sx * 0.8),
                0,
                0.75,
                1.0,
                'dust',
              );
            }
        }
      } else if (K.fx3 && st.dLv && !G.fin) {
        const lv = SPK[st.dLv - 1];
        for (let i = 0; i < 40; i++) {
          const sx = i % 2 ? 1 : -1,
            p = wheelPos(sx, 0.6),
            a = Math.random() * TAU;
          emit(
            G,
            p,
            tv3(Math.cos(a) * 3 + back.x * 2, 1 + Math.random() * 3, Math.sin(a) * 3 + back.z * 2),
            CC(i % 3 ? lv[1] : lv[2]),
            0.3,
            0.45,
            'spark',
          );
        }
        st.dLv = 0;
      }
      if (d.boost > 0 && !G.fin && !(d.spin > 0)) {
        const fb = K.fx3 ? 1.3 : 1;
        for (let i = 0; i < Math.ceil(dt * 140 * fb); i++)
          for (const sx of [-0.2, 0.2]) {
            const p = wheelPos(sx, 0.95);
            p.y += 0.25;
            const v = tv3(back.x * (4 + Math.random() * 3), 0.4 + Math.random(), back.z * (4 + Math.random() * 3));
            if (K.flame2) {
              if (i % 3) continue;
              p.y -= 0.12;
              emit(G, p, v, CC(['#FF5F3C', '#FF9A2A', '#FFBE3D'][i % 3]), 0.1 + Math.random() * 0.07, 0.18, 'flame');
              continue;
            }
            emit(
              G,
              p,
              v,
              CC(['#FF5F3C', '#FFBE3D', '#FFF2B0', '#7FD8FF'][i % (K.fx3 ? 4 : 3)]),
              (0.32 + Math.random() * 0.2) * (K.fx3 ? 1.15 : 1),
              K.fx3 ? 0.26 : 0.22,
              'flame',
            );
          }
        if (K.fx3 && !K.flame2)
          for (const sx of [-0.2, 0.2]) {
            const p = wheelPos(sx, 0.98);
            p.y += 0.27;
            emit(G, p, tv3(0, 0, 0), CC('#FF7A20').clone().multiplyScalar(0.6), 0.3, 0.05, 'glow');
          }
      }
      if (pct > 0.1 && !G.fin) {
        const n = Math.random() < dt * (off ? 40 : 10) ? 1 : 0;
        for (let i = 0; i < n; i++)
          for (const sx of [-1, 1]) {
            const p = wheelPos(sx, 0.7);
            p.y -= 0.08;
            emit(G, p, tv3(back.x * 2 + right.x * sx, 0.5, back.z * 2 + right.z * sx), off ? 1 : 0, 0.5, 0.7, 'dust');
          }
      }
      if (K.walls && Math.abs(d.x) > 1.2 && pct > 0.3 && !G.fin) {
        const sx = Math.sign(d.x);
        for (let i = 0; i < Math.ceil(dt * 90); i++) {
          const p = wheelPos(sx, 0.3 + Math.random() * 0.6);
          p.addScaledVector(right, sx * 0.25);
          emit(
            G,
            p,
            tv3(
              back.x * 5 + right.x * -sx * 1.5 + (Math.random() - 0.5),
              1 + Math.random() * 2.5,
              back.z * 5 + right.z * -sx * 1.5 + (Math.random() - 0.5),
            ),
            CC(Math.random() < 0.5 ? '#FFD45A' : '#FF8A2A'),
            0.13 + Math.random() * 0.08,
            0.32,
            'spark',
          );
        }
      } /* sparks when scraping the wall */
      if (d.inv > 0 && Math.random() < dt * 40) {
        const p = tv3(
          myPos.x + (Math.random() - 0.5) * 1.6,
          myPos.y + 0.4 + Math.random() * 1.4,
          myPos.z + (Math.random() - 0.5) * 1.6,
        );
        emit(
          G,
          p,
          tv3(0, 1.2, 0),
          CC(['#FFE36B', '#FFFFFF', '#FF9AE0', '#9BE8FF'][Math.floor(Math.random() * 4)]),
          0.22,
          0.5,
          'glit',
        );
      }
      // rival drift sparks on hard corners
      for (const C of cpuL) {
        if (C.hide || C.spinA) continue;
        const R = RIG.get(VPRE + 'c' + C.nid + (C.rem ? 'r' + C.hj : ''));
        if (!R || !R.lastPos) continue;
        const sg = G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N];
        if (Math.abs(sg.curve) < 3 || R.lastPos.distanceTo(myPos) > 40) continue;
        if (Math.random() < dt * 30)
          emit(
            G,
            tv3(R.lastPos.x, R.lastPos.y + 0.15, R.lastPos.z),
            tv3((Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2),
            CC(C.wob > 3 ? '#FFAE3D' : '#4FB8FF'),
            0.14,
            0.28,
            'spark',
          );
      }
      if ((d.coins || 0) > (st.coins0 == null ? (st.coins0 = d.coins || 0) : st.coins0)) {
        for (let i = 0; i < 14; i++)
          emit(
            G,
            tv3(
              myPos.x + (Math.random() - 0.5) * 0.8,
              myPos.y + 0.9 + Math.random() * 0.6,
              myPos.z + (Math.random() - 0.5) * 0.8,
            ),
            tv3((Math.random() - 0.5) * 3, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 3),
            CC(i % 2 ? '#FFD24A' : '#FFF2B0'),
            0.2,
            0.5,
            'glit',
          );
      }
      st.coins0 = d.coins || 0;
      try {
        if (window.__ktrk) __ktrk.fx(G, { emit, tv3, CC, at, TR, SEG, A: A2, pos: myPos, back, right, t, dt, st });
      } catch (e) {
        if (!V.ktE) {
          V.ktE = 1;
          console.warn('ktrk fx', e);
        }
      }
      drawParts(G);
      if (W.lights) {
        const cd = G.cd || 0,
          go = !(cd > 0) && G.t - (st.goT == null ? (st.goT = cd > 0 ? null : G.t) : st.goT) < 1.6;
        if (cd > 0) st.goT = null;
        const n = G.intro > 0 ? 0 : cd > 2 ? 1 : cd > 1 ? 2 : cd > 0 ? 3 : 0;
        W.lights.forEach((m, k) => {
          const on = go || k < n;
          m.color.set(on ? (go ? 0x1fcf55 : 0xff3b3b) : 0x3a2a30);
          m.emissive.set(on ? (go ? 0x0fbf40 : 0xff2222) : 0x000000);
          m.emissiveIntensity = on ? (go ? 1.1 : 1.6) : 0;
        });
      }
      // camera: behind, swings into drifts and turns, lags, widens on boost
      const camN = X.camH ? X.camH() : 1000,
        camK = X.camK ? X.camK() : 1,
        far = camN / 1000;
      const ahead = tmpAt();
      at(TR, SEG, pz + SEG * 18, myX * 0.6, ahead, 0);
      let wantH = myH + st.drift * 0.22 + (d.steer || 0) * 0.05;
      if (st.h == null || Math.abs(wantH - st.h) > 2) st.h = wantH;
      {
        const mi = Math.floor((((d.z % G.LEN) + G.LEN) % G.LEN) / SEG);
        let inT = 0;
        for (let k = 0; k <= 12; k += 3) if (G.segs[(mi - k + G.N) % G.N].tun) inT = 1;
        st.inT = lerp(st.inT || 0, inT, 1 - Math.exp(-dt * 4));
      }
      st.h +=
        (wantH - st.h) *
        (1 -
          Math.exp(
            -dt * K.lag * (1 + (st.inT || 0) * 3),
          )); /* in a tunnel the camera follows tighter + closer so it never swings outside the tube */
      const boostOn = d.boost > 0 || d.inv > 0 || d.mush > 0;
      st.fov = lerp(
        st.fov,
        boostOn ? 1 : pct > 0.75 ? 0.35 + (pct - 0.75) * 0.8 : 0,
        1 - Math.exp(-dt * (boostOn ? 7 : 2.5)),
      );
      const intro = G.intro > 0,
        FZ = X.FZ || 0,
        FH = X.FH || 0;
      const pl = !X.tvk && VW > VH * 1.05;
      let dist =
          (((X.tvk ? K.camD : pl ? K.camDl : K.camDp) * (1 - (st.inT || 0) * 0.25) * far * (1 + st.fov * 0.12)) /
            (camK || 1)) *
          (X.tvHud ? 1.06 : 1),
        hgt = (X.tvk ? K.camH : pl ? K.camHl : K.camHp) * far * (1 + (FH || 0) / 1000);
      if (intro) {
        dist += Math.max(0, -FZ * K.U) * 1.0;
        hgt += (FH || 0) * K.U;
      }
      const ch = st.h,
        cbx = -Math.sin(ch),
        cbz = -Math.cos(ch);
      const base = myPos.clone();
      base.y = A1.y != null ? myPos.y : myPos.y;
      cam.position.set(myPos.x + cbx * dist, myPos.y + hgt, myPos.z + cbz * dist);
      // never under the road on a crest
      {
        at(TR, SEG, pz - dist / K.U, myX, A3, 0);
        if (cam.position.y < A3.p.y + 1.0) cam.position.y = A3.p.y + 1.0;
      }
      const look = tv3(myPos.x - cbx * K.look * 0.5, myPos.y + 0.9, myPos.z - cbz * K.look * 0.5);
      look.lerp(ahead.p, 0.25);
      look.y = lerp(look.y, ahead.p.y + 0.9, 0.4);
      cam.up.set(0, 1, 0);
      cam.lookAt(look);
      cam.rotateZ(-myB * 0.35 - st.drift * 0.02);
      if (K.dbgCam) {
        const q = K.dbgCam,
          sn = Math.sin(ch),
          cs = Math.cos(ch);
        cam.position.set(myPos.x + q[0] * cs + q[2] * sn, myPos.y + q[1], myPos.z - q[0] * sn + q[2] * cs);
        cam.up.set(0, 1, 0);
        cam.lookAt(myPos.x, myPos.y + 0.6, myPos.z);
      }
      if (W && W.snowP)
        try {
          updSnow(W.snowP, cam, Math.min(dt, 0.1), t);
        } catch (e) {
          report(e);
        }
      // landing from a hop / ramp dips the camera; off-road rumbles it
      if ((st.hopB || 0) > 0.25 && hopH < 0.05) st.bump = Math.min(1, st.hopB * 1.4);
      st.hopB = hopH;
      st.bump = (st.bump || 0) * Math.exp(-dt * 6);
      cam.position.y -= st.bump * 0.35 * far;
      if (off && pct > 0.2 && !G.fin) {
        cam.position.y += Math.sin(t * 43) * 0.035;
        cam.position.x += Math.cos(t * 51) * 0.025;
      }
      if (d.shake > 0) {
        cam.position.x += Math.sin(t * 70) * d.shake * 0.35;
        cam.position.y += Math.cos(t * 57) * d.shake * 0.25;
      }
      // size + field of view
      const pr = K.res * Math.min(2, Z || 1),
        w = Math.max(64, Math.round(VW * pr)),
        h = Math.max(64, Math.round(VH * pr));
      if (ren.domElement.width !== w || ren.domElement.height !== h) ren.setSize(w, h, false);
      cam.aspect = w / h;
      const baseF = cam.aspect < 1 ? K.fovP : X.tvk ? K.fovL : K.fovPL;
      cam.fov = baseF + st.fov * 12;
      cam.updateProjectionMatrix();
      // sky + backdrop follow the camera
      W.sky.position.copy(cam.position);
      W.pano.position.set(cam.position.x, cam.position.y + W.panoH * 0.5 - (W.panoD || 70), cam.position.z);
      {
        const fx = myPos.x - cam.position.x,
          fz = myPos.z - cam.position.z,
          fl = Math.hypot(fx, fz) || 1,
          ux = fx / fl,
          uz = fz / fl;
        /* sun a little behind + to the right: the kart's shadow falls beside it where you see it */ SUN.position.set(
          myPos.x - uz * 55 * K.sunS - ux * 25 * K.sunS,
          myPos.y + 95,
          myPos.z + ux * 55 * K.sunS - uz * 25 * K.sunS,
        );
      }
      SUN.target.position.copy(myPos);
      // people
      if (me.person) {
        const k = t - (st.lookT || -9),
          e = K.forceLook ? K.forceLook : k < 1.1 ? Math.sin(Math.min(1, k / 1.1) * Math.PI) : 0;
        if (e > 0.01) {
          const a = (st.lookDir || 1) * K.look3 * e;
          me.lookOv = { neck: [['y', a * 0.35]], head: [['y', a * 0.65]] };
        } else me.lookOv = { neck: [['y', 0]], head: [['y', 0]] };
      }
      {
        const nw = performance.now();
        if (nw - (V.lastTick || 0) > 6) {
          try {
            G3.tick(Math.min(0.05, (nw - (V.lastTick || nw - 16)) / 1000));
          } catch (e) {
            report(e);
          }
          V.lastTick = nw;
        }
      }
      // a rival right on top of the camera would fill the screen with hair: hide it for that moment
      {
        const dMe = myPos.distanceTo(cam.position);
        for (const [id, R] of RIG) {
          if (id.startsWith('me:') || !R.grp.visible) continue;
          const dc = R.grp.position.distanceTo(cam.position);
          // also any kart sitting between the camera and my own kart (it would hide me)
          if (
            dc < 2.4 ||
            (dc < dMe + 0.6 &&
              R.grp.position.distanceTo(myPos) < dMe * 0.9 + 1.2 &&
              pv0
                .copy(R.grp.position)
                .sub(cam.position)
                .normalize()
                .dot(pv1.copy(myPos).sub(cam.position).normalize()) > 0.93)
          )
            R.grp.visible = false;
        }
      }
      // the hillside face round a tunnel mouth is hidden while the camera is inside that tunnel (it filled the view on curves)
      if (W.root && W.root.userData.portals) {
        const mi = Math.floor((((d.z % G.LEN) + G.LEN) % G.LEN) / SEG);
        for (const P of W.root.userData.portals) {
          let hide = false;
          for (let k = 3; k <= 14 && !hide; k++) {
            const ci = (mi - k + P.N) % P.N,
              rel = (ci - P.i0 + P.N) % P.N;
            if (rel >= 1 && rel <= P.i1 - P.i0 - 1) hide = true;
          }
          if (!hide && P.face.parent) {
            P.face.parent.getWorldPosition(pv0);
            if (pv0.distanceTo(cam.position) < 18 || pv0.distanceTo(myPos) < 18) hide = true;
          }
          /* near a tunnel mouth the hill face is never drawn: seen up close it cut through the karts as a green wall */ P.face.visible =
            !hide;
        }
      }
      // shadows follow my kart; finish level by screen (phone light, TV full for 1-2 racers)
      if (X.tvk && SUN.shadow.mapSize.x < 2048) {
        SUN.shadow.mapSize.set(2048, 2048);
        if (SUN.shadow.map) {
          SUN.shadow.map.dispose();
          SUN.shadow.map = null;
        }
      }
      if (V.crowdT) V.crowdT.value = t;
      if (V.crowdP && myPos) V.crowdP.value.copy(myPos);
      if (K.life && W.birds && W.life) {
        const B = W.birds,
          L = W.life,
          M = new T.Matrix4(),
          q = new T.Quaternion(),
          e = new T.Euler(),
          sv = new T.Vector3(),
          pv = new T.Vector3();
        for (let k = 0; k < B.n; k++) {
          const a = t * 0.07 + k * 0.21 + Math.sin(k * 3.1) * 0.08,
            rr = L.ext * (0.32 + (k % 3) * 0.02),
            h = L.y1 + 26 + Math.sin(t * 0.5 + k) * 1.5 + (k % 4) * 1.2;
          pv.set(L.cx + Math.cos(a) * rr + Math.sin(k * 7.3) * 3, h, L.cz + Math.sin(a) * rr + Math.cos(k * 5.1) * 3);
          e.set(0, -a, 0);
          q.setFromEuler(e);
          const f = 0.6 + 0.4 * Math.sin(t * 10 + k * 1.7);
          sv.set(1.3, f * 1.3, 1.3);
          M.compose(pv, q, sv);
          B.m.setMatrixAt(k, M);
        }
        B.m.instanceMatrix.needsUpdate = true;
      }
      if (K.life && W.train) {
        const Tn = W.train,
          w = Tn.x1 - Tn.x0,
          hh = Tn.z1 - Tn.z0,
          per = 2 * (w + hh);
        Tn.cars.children.forEach((g, k) => {
          let dd = (((t * 16 - k * 6) % per) + per) % per,
            px,
            pz,
            yaw;
          if (dd < w) {
            px = Tn.x0 + dd;
            pz = Tn.z0;
            yaw = Math.PI / 2;
          } else if ((dd -= w) < hh) {
            px = Tn.x1;
            pz = Tn.z0 + dd;
            yaw = 0;
          } else if ((dd -= hh) < w) {
            px = Tn.x1 - dd;
            pz = Tn.z1;
            yaw = -Math.PI / 2;
          } else {
            dd -= w;
            px = Tn.x0;
            pz = Tn.z1 - dd;
            yaw = Math.PI;
          }
          g.position.set(px, Tn.y, pz);
          g.rotation.y = yaw;
        });
      }
      if (K.auto && !X.tvk) autoLite(intro || G.fin);
      SUN.castShadow = !!(K.shd && !V.shdOff);
      {
        const nw = performance.now();
        if (!(nw - (V.lookT || 0) < 1500)) {
          V.lookT = nw;
          toyLook();
          for (const R of RIG.values()) R.pSh = null;
        }
      }
      (V.cvs = V.cvs || new Set()).add(c.canvas);
      if (V.cvs.size > 8) V.cvs.clear();
      {
        const night = !!(scene.fog && scene.fog.color && scene.fog.color.getHSL({}).l < 0.3),
          lv = K.gfx != null ? K.gfx : X.tvk ? (V.cvs.size > 2 ? 1 : 2) : 1;
        if (K.mwSkip)
          for (const R of RIG.values()) {
            /* racers hidden on this screen (other screens' rivals, far stand-ins) skip the per-render matrix update */ R.grp.matrixWorldAutoUpdate =
              R.grp.visible;
            if (R.person) {
              R.person.root.matrixWorldAutoUpdate = R.person.root.visible;
              const ws = !(NV > 2 && !/^me:/.test(R.key || ''));
              if (R.pSh !== ws) {
                R.pSh = ws;
                R.person.root.traverse(m => {
                  if (m.isMesh) m.castShadow = ws;
                });
              }
            }
          }
        if (K.noR && !X.tvk && TC && !V.pcD) {
          /* card up, race not compiled yet: draw nothing */
        } else if (FIN && lv) FIN.render(scene, cam, lv, night);
        else ren.render(scene, cam);
      }
      c.drawImage(ren.domElement, 0, 0, VW, VH);
      if (X.tvk && K.hud5) {
        if (!V.qcss5) {
          V.qcss5 = 1;
          try {
            const st5 = document.createElement('style');
            st5.textContent =
              '/* kmk4 hud */ .tvkh .it{border-radius:50%!important;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.96),rgba(214,224,244,.93) 62%,rgba(150,162,196,.95))!important;box-shadow:0 0 0 .6vh #fff,0 0 0 1.15vh #1C1B3A,0 .7vh 1.4vh rgba(0,0,0,.35)!important} .tvkh .it.on{box-shadow:0 0 0 .6vh #FFD24A,0 0 0 1.15vh #1C1B3A,0 0 2.6vh #FFE36B!important} .tvkh .lap{display:none!important} .tvkh .kcl{position:absolute;left:1.6vh;bottom:6.4vh;display:flex;align-items:center;gap:1.6vh;background:rgba(28,27,84,.72);border-radius:99px;padding:.55vh 2vh .55vh 1.1vh;font-size:3.2vh;color:#fff;text-shadow:0 .3vh 0 #0E0C22;white-space:nowrap;font-family:inherit} .tvkh .kcl i{display:inline-block;width:3vh;height:3vh;border-radius:50%;background:radial-gradient(circle at 38% 32%,#FFF6B8,#FFD24A 55%,#E2950F);box-shadow:inset 0 0 0 .38vh #C27A0A;margin-right:.7vh;vertical-align:-.5vh} .tvkh .kcl b{font-weight:inherit} .tvkh .kcl b.last{color:#FF9AD0} .tvkh .pl.p4{color:#7FE3CF}.tvkh .pl.p5{color:#6FBBFF}.tvkh .pl.p6{color:#AE92FF}.tvkh .pl.p7{color:#FF94C8}.tvkh .pl.p8{color:#FF7A7A} .tvkh .pl.p1{color:#FFD447;text-shadow:0 .7vh 0 #1C1B3A,0 0 2.4vh rgba(255,214,70,.7)} /* r8-p1 bigger HUD for 1-2 racers */ .tvkcols.gw1 .tvkh .it,.tvkcols.gw2 .tvkh .it{width:15vh;height:15vh;left:2.4vh;top:2.4vh} .tvkcols.gw1 .tvkh .kcl,.tvkcols.gw2 .tvkh .kcl{font-size:5.2vh;bottom:8vh;left:2.4vh;padding:.7vh 2.6vh .7vh 1.4vh;gap:2.2vh} .tvkcols.gw1 .tvkh .kcl i,.tvkcols.gw2 .tvkh .kcl i{width:4.8vh;height:4.8vh} .tvkcols.gw1 .tvkh .pl,.tvkcols.gw2 .tvkh .pl{font-size:16vh;-webkit-text-stroke:1vh #1C1B3A;right:3vh} .tvkcols.gw1 .tvkh .pl small,.tvkcols.gw2 .tvkh .pl small{font-size:7vh} .tvkcols.gw1 .tvkh .mm,.tvkcols.gw2 .tvkh .mm{width:22vh;height:22vh} .tvkcols.gw1 .tvkname,.tvkcols.gw2 .tvkname{font-size:3.2vh!important;left:2.4vh!important;bottom:2.4vh!important}';
            document.head.appendChild(st5);
          } catch (e) {
            report(e);
          }
        }
        try {
          const TT = window.__tvkT && __tvkT();
          const k = TT && TT.R ? TT.R.inst.findIndex(q => q.G === G) : -1,
            H = k >= 0 && TT.hud ? TT.hud[k] : null;
          if (H && H.h) {
            if (!H.kcl) {
              H.kcl = document.createElement('div');
              H.kcl.className = 'kcl';
              H.h.appendChild(H.kcl);
            }
            const lp = `LAP ${Math.max(1, Math.min(G.laps, G.lap + 1))}/${G.laps}`,
              key = (d.coins || 0) + '|' + lp;
            if (H.kcK !== key) {
              H.kcK = key;
              H.kcl.innerHTML = `<span><i></i>${d.coins || 0}</span><b class="${G.lap >= G.laps - 1 ? 'last' : ''}">${lp}</b>`;
            }
            H.kcl.style.display = G.fin || G.intro > 0 ? 'none' : '';
          }
        } catch (e) {
          report(e);
        }
      }
      if (X.tvk && K.wide && !V.qcss) {
        V.qcss = 1;
        try {
          const st2 = document.createElement('style');
          st2.textContent =
            '/* kv3 wide: 1 racer = whole TV, 2 = halves, like Mario Kart */ .tvkcols.gw1{grid-template-columns:1fr!important;grid-template-rows:1fr!important} .tvkcols.gw2{grid-template-columns:1fr 1fr!important;grid-template-rows:1fr!important} .tvkroot:has(.gw1) .tvkside,.tvkroot:has(.gw2) .tvkside{display:none!important}';
          document.head.appendChild(st2);
        } catch (e) {
          report(e);
        }
      }
      // speed rush: streaks from the edges toward the middle while boosting
      if (st.fov > 0.3 && !G.fin) {
        c.save();
        const cx0 = VW / 2,
          cy0 = VH * 0.5,
          R0 = Math.hypot(VW, VH) * 0.5;
        c.lineCap = 'round';
        const A = Math.min(1, (st.fov - 0.3) * 1.6);
        for (let i = 0; i < 16; i++) {
          const a = i * 2.39996 + Math.floor(t * 12) * 1.3,
            ca = Math.cos(a),
            sa = Math.sin(a);
          if (sa > 0.55 && Math.abs(ca) < 0.5) continue;
          const r1 = R0 * (0.84 + ((i * 37 + Math.floor(t * 18)) % 10) / 70),
            r2 = r1 + R0 * 0.2;
          const x1 = cx0 + ca * r1,
            y1 = cy0 + sa * r1,
            x2 = cx0 + ca * r2,
            y2 = cy0 + sa * r2,
            gr = c.createLinearGradient(x1, y1, x2, y2);
          gr.addColorStop(0, 'rgba(255,255,255,0)');
          gr.addColorStop(1, 'rgba(255,255,255,' + (0.42 * A).toFixed(3) + ')');
          c.strokeStyle = gr;
          c.lineWidth = 1.5 + (i % 3) * 0.8;
          c.beginPath();
          c.moveTo(x1, y1);
          c.lineTo(x2, y2);
          c.stroke();
        }
        c.restore();
      }
      // names over close rivals, where the flat picture had them
      if (G.cd <= 0 || 1) {
        const pv = new T.Vector3();
        c.save();
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        for (const [id, R] of RIG) {
          if (id.startsWith('me:') || !R.grp.visible || !R.lastPos || !R.name || (!K.names && !R.rem)) continue;
          const dd = R.lastPos.distanceTo(myPos);
          if (dd > 18 || dd < 2.5) continue;
          pv.copy(R.lastPos);
          pv.y += 2.1;
          pv.project(cam);
          if (pv.z > 1 || pv.z < -1) continue;
          const sx = ((pv.x + 1) / 2) * VW,
            sy = ((1 - pv.y) / 2) * VH;
          if (sx < VW * 0.24 && sy > VH * 0.2 && sy < VH * 0.62) continue;
          const fs = clamp(30 - dd, 14, 22);
          c.globalAlpha = clamp((18 - dd) / 5, 0, 1);
          c.font = `900 ${fs}px ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif`;
          c.lineWidth = fs * 0.22;
          c.strokeStyle = R.colr || '#1C1B3A';
          c.strokeText(R.name, sx, sy);
          c.fillStyle = '#fff';
          c.fillText(R.name, sx, sy);
        }
        c.restore();
        c.globalAlpha = 1;
      }
      // where my kart sits on screen (the engine's own particles and pop-ups use it)
      {
        const pv = myPos.clone().project(cam);
        G.myY = ((1 - pv.y) / 2) * VH;
        G.myX = ((pv.x + 1) / 2) * VW;
      }
      V.stats.ms = performance.now() - t0;
      V.stats.calls = FIN && FIN.calls != null ? FIN.calls : ren.info.render.calls;
      V.stats.tris = FIN && FIN.tris != null ? FIN.tris : ren.info.render.triangles;
      return true;
    } catch (e) {
      console.error('kv3 draw', e);
      V.err = String((e && e.stack) || e);
      dead = true;
      return false;
    }
  };
  // engine note with gears: pitch climbs through 3 gears, dips on each shift, whines higher on a boost
  V.eng = function (G, d, pct, off, dt) {
    const s = (G.__kvE = G.__kvE || { g: 0, sh: 0 }),
      GE = [0, 0.34, 0.64, 1.02];
    let g = 0;
    while (g < 2 && pct >= GE[g + 1]) g++;
    if (g > s.g && !off) s.sh = 0.16;
    s.g = g;
    s.sh = Math.max(0, s.sh - dt);
    const loc = clamp((pct - GE[g]) / (GE[g + 1] - GE[g]), 0, 1);
    let f = 50 + g * 15 + loc * (64 - g * 10);
    if (s.sh > 0) f *= 1 - 0.2 * (s.sh / 0.16);
    if (d.boost > 0) f += 30;
    if (off) f -= 10;
    if (d.spin > 0) f -= 20;
    return [f, 560 + pct * 1300 + (d.boost > 0 ? 650 : 0) + (s.sh > 0 ? -250 : 0)];
  };
  // a soft whoosh when a kart passes close by (or I pass it)
  function whoosh(up) {
    try {
      if (typeof GN_SND !== 'undefined' && GN_SND.muted) return;
      const A = window.__gnAC;
      if (!A || A.state !== 'running') return;
      const t = A.currentTime,
        n = (A.sampleRate * 0.6) | 0,
        b = A.createBuffer(1, n, A.sampleRate),
        ch = b.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      const src = A.createBufferSource();
      src.buffer = b;
      const f = A.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.4;
      f.frequency.setValueAtTime(up ? 500 : 1500, t);
      f.frequency.exponentialRampToValueAtTime(up ? 1500 : 450, t + 0.5);
      const g = A.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
      src.connect(f).connect(g).connect(A.destination);
      src.start(t);
      src.stop(t + 0.6);
    } catch (e) {
      report(e);
    }
  }
  // HUD scale for a short, wide race view (phone landscape): keep the HUD as if the view were ~620 tall
  V.hudK = function (VW, VH, S) {
    if (!V.ok || dead || (S && S.tvk)) return 1;
    return VH < K.hudH ? Math.max(0.45, VH / K.hudH) : 1;
  };
  // warm up early: the 3D module + this track while the intro plays
  V.warm = function () {
    if (V.on) V.boot();
  };
  // words off the race screen while the 3D view runs
  window.__kvq = () => !!(V.on && V.ok && !dead && K.quiet);
})();
