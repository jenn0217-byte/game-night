/* Made by tools/one-phone-screens.js from public/games/gn3dgames.js. Do not edit here. */
/*
 * Until the 3D files are loaded (or if a TV can't do 3D, or
 * ?no3d), every call here returns null and the game draws its usual 2D character picture. Loaded
 * after swingkit.js (LAVI_FILES). GamePlayers3d.fig(W, seat, mood, opt) -> a three.js Group standing at its
 * position (feet at y=0), or null. opt: { h, ghost, yaw, lite } GamePlayers3d.arm(W, seat, deg) -> world
 * position of the right hand after posing the throwing arm (deg > 0 back, < 0 forward), or null
 * GamePlayers3d.act(W, seat, name, o) -> plays 'bowl' | 'toss' | 'dart' | 'cheer' | 'sad'...; o.release(p)
 * fires when the hand lets go GamePlayers3d.kart(seat) -> { back: canvas, face(mood): canvas } pictures of
 * the driver for the 2D Kart engine, or null GamePlayers3d.sled(seat) -> { pose: [straight, left, right] }
 * pictures of the rider on a sled (each null until made), or null
 */
(function () {
  if (window.GamePlayers3d) return;
  const off = /[?&]no3d\b/.test(location.search);
  let G = null,
    loading = null;
  const live = new Set();
  function load() {
    if (off || loading) return loading;
    loading = import('../c3d/games/gn3d.js')
      .then(m => (m.canWebGL() ? m.init() : null))
      .then(g => {
        G = g;
        if (g) tick();
        return g;
      })
      .catch(e => {
        console.warn('3D characters off:', e && e.message);
        return null;
      });
    return loading;
  }
  if (/[?&]tv\b/.test(location.search) || document.documentElement.classList.contains('tv')) load(); // the TV gets them ready early
  function tick() {
    let last = performance.now();
    const f = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const r of live) {
        if (!r.wrap.parent || (r.W.alive && !r.W.alive()) || (r.W.R || r.W.renderer || r).isDisposed) {
          live.delete(r);
          G.people.delete(r.p);
          r.p.slp = 0;
          continue;
        }
        if (!r.wrap.visible) continue;
        {
          const R2 = r.W.R || r.W.renderer,
            d = R2 && R2.domElement;
          if (d && d.wasOnPage) {
            if (!(now - (d.lookedAt || -1e9) < 300)) {
              d.lookedAt = now;
              d.isOnPage = d.isConnected && d.getClientRects().length > 0;
            }
            if (!d.isOnPage) continue;
          }
        }
        {
          const z = r.W.gaze;
          r.p.gazeAt = z ? (typeof z === 'function' ? z(r) : z) : null;
        }
        r.p.update(dt);
        const cam = r.W.cam || r.W.camera;
        {
          const R3 = r.W.R || r.W.renderer || r.W.Rf;
          let w = false;
          if (cam && cam.isPerspectiveCamera && R3 && R3.domElement && !r.W.cams) {
            const c = cam.position,
              p = r.wrap.position,
              h =
                ((1.05 * r.wrap.scale.y * R3.domElement.height) /
                  (2 *
                    Math.max(0.1, Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z)) *
                    Math.tan((cam.fov * Math.PI) / 360))) *
                cam.zoom;
            w = h < (r.p.farWant ? 114 : 100);
          }
          r.p.farWant = w;
        }
        if (r.yaw != null) r.wrap.rotation.y = r.yaw;
        else if (cam) {
          const p = r.wrap.position;
          r.wrap.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
        }
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  const charOf = s => {
    try {
      return window.CH && window.CH.get ? window.CH.get(s) : {};
    } catch (_) {
      return {};
    }
  };
  const MOOD = {
    happy: 'idle',
    cheer: 'cheer',
    win: 'celebrate',
    proud: 'cheer',
    smug: 'cheer',
    sad: 'sulk',
    pout: 'sulk',
    cry: 'sulk',
    angry: 'sulk',
    clap: 'cheer',
    groove: 'groove',
    pump: 'pump',
    applaud: 'applaud',
    hips: 'hips',
    lift: 'lift',
    wave: 'wave',
    walk: 'walk',
    leap: 'leap',
    sit: 'sit',
    ride: 'ride',
    sitcheer: 'sitcheer',
    drive: 'drive',
    hold: 'bowlhold',
    shocked: 'sulk',
    guard: 'guard',
    batready: 'batready',
    darthold: 'darthold',
    idle: 'idle',
  };
  function rec(W, s, opt) {
    if (!G || !W || !W.scene) return null;
    const m = W.figures3D || (W.figures3D = {});
    let r = m[s];
    const ch0 = opt && opt.char ? opt.char : charOf(s); // bots pass their own character
    const kit = opt && opt.kit,
      L0 = G.look(ch0),
      LK = kit ? kitLook(L0, kit) : L0;
    const key = JSON.stringify(LK) + (kit ? JSON.stringify(kit) : '');
    if (r && r.key !== key) {
      r.p.setLook(LK);
      r.key = key;
    }
    if (!r) {
      const p = G.make(ch0, { lite: !!(opt && opt.lite), look: kit ? LK : null /* dressed once */ }),
        wrap = new G.T.Group();
      wrap.add(p.root);
      W.scene.add(wrap);
      if (kit) p.setLook(LK);
      r = m[s] = { p, wrap, W, yaw: null, key, act: null };
      live.add(r);
    }
    const hm = r.p.hairM || [],
      kd = r.kitD;
    if (
      kit &&
      kd &&
      kd.k === key &&
      kd.l === r.p.lk &&
      kd.h === r.p.hairM &&
      kd.n === hm.length &&
      kd.m === (hm[0] && hm[0].material)
    ) {
      if (kit.helmet) for (const m of hm) m.visible = false;
    } else if (kit) {
      const w0 = r.wrap,
        P0 = w0.position.clone(),
        S0 = w0.scale.clone(),
        R0 = w0.rotation.clone(),
        V0 = w0.visible;
      w0.position.set(0, 0, 0);
      w0.scale.set(1, 1, 1);
      w0.rotation.set(0, 0, 0);
      w0.updateMatrixWorld(true);
      try {
        kitApply(r, kit);
        if (kit.helmet) helmHair(r);
      } finally {
        w0.position.copy(P0);
        w0.scale.copy(S0);
        w0.rotation.copy(R0);
        w0.visible = V0;
        w0.updateMatrixWorld(true);
      }
      const h2 = r.p.hairM || [];
      r.kitD = { k: key, l: r.p.lk, h: r.p.hairM, n: h2.length, m: h2[0] && h2[0].material };
    }
    return r;
  }
  /*
   * game outfits. opt.kit = { shirt, shorts, socks, boots, num, helmet, mask, stripe, pants } -> your
   * own character in the team kit (tee in the team colour, shorts cut from the jeans, socks,
   * boots/cleats, number on the back, football helmet). Face, hair and skin stay yours, and so do
   * your glasses, freckles and face gems. A helmet covers the rest; without one your hat, hair pieces,
   * earrings and necklace stay on too.
   */
  const ON_FACE = /^(glasses_|freckles|face_gems)/,
    ON_HEAD =
      /(^cap|^hoops|_earrings|_hat|_ears|_band|^beanie|^beret|crown|^tiara|^antlers|^headphones|^bow|^bow_tie|_clips|necklace|locket|scarf|^bandana)$/,
    KM = new WeakMap(),
    KS = new WeakMap();
  function kitLook(L, k) {
    const o = Object.assign({}, L, {
      top: 'tshirt',
      topHex: k.shirt || '#2A62E8',
      pattern: k.sleeve ? 'two_tone' : 'plain',
      bottom: 'jeans',
      pants: k.shorts || k.pants || '#F2F2EE',
      shoes: 'sneakers',
      shoecol: String(k.boots || '#2A2A30').replace('#', ''),
    });
    if (k.sleeve) o.topcol2 = null;
    o.wear = wearWithKit(L, k.helmet);
    return o;
  }
  const wearWithKit = (L, helmet) =>
    (L.wear || []).filter(({ id }) => ON_FACE.test(id) || (!helmet && ON_HEAD.test(id)));
  function kitMat(m, k, part, H) {
    const kk = part + JSON.stringify(k);
    if (!m || KM.get(m) === kk) return m;
    const src = KS.get(m) || m,
      c = src.clone();
    KS.set(c, src);
    KM.set(c, kk);
    const T = G.T;
    const knee = !!k.knee,
      cut = H.y0 + H.h * (k.pants ? 0.17 : knee ? 0.225 : 0.335),
      sock = H.y0 + H.h * (knee ? 0.232 : 0.215),
      top = sock - H.h * 0.028,
      wb = H.y0 + H.h * 0.5;
    const U = {
      uCut: { value: cut },
      uSock: { value: sock },
      uTop: { value: top },
      uWb: { value: wb },
      uSockC: { value: new T.Color(k.socks || '#F2F2EE') },
      uTopC: { value: new T.Color(k.sockTop || k.socks || '#F2F2EE') },
      uSideC: { value: new T.Color(k.side || '#F2F2EE') },
      uTrimC: { value: new T.Color(k.trim || '#FFFFFF') },
      uCx: { value: H.cx || 0 },
      uEx: { value: H.ex || 1 },
      uCz: { value: H.cz || 0 },
      uHh: { value: H.h || 1 },
      uY0: { value: H.y0 || 0 },
      uSdOn: { value: k.side ? 1 : 0 },
      uTpOn: { value: k.sockTop ? 1 : 0 },
      uSlv: { value: k.stripes ? 2 : k.trim ? 1 : 0 },
      uPan: { value: k.panels ? 1 : 0 },
    };
    const padOn = k.pads && (part === 'shirt' || part === 'sleeve' || part === 'trim') ? 1 : 0;

    let frag = '';
    if (part === 'cut')
      frag = ' if (vKY < uCut) discard; if (uSdOn > 0.5 && vKN > 0.955 && vKY < uWb) diffuseColor.rgb = uSideC;';
    else if (part === 'sock')
      frag = ' if (vKY < uSock) diffuseColor.rgb = (uTpOn > 0.5 && vKY > uTop) ? uTopC : uSockC;';
    else if (part === 'sleeve')
      frag =
        ' { float q = abs(vKX) / uEx; if (uSlv > 1.5 ? ((q > 0.80 && q < 0.855) || (q > 0.895 && q < 0.95)) : (uSlv > 0.5 && q > 0.93)) diffuseColor.rgb = uTrimC; }';
    else if (part === 'shirt') frag = ' if (uPan > 0.5 && vKN > 0.84) diffuseColor.rgb = uTrimC;';
    else if (part === 'trim') frag = ' diffuseColor.rgb = uTrimC;';
    c.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      if (padOn)
        sh.vertexShader = sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n { float hy = (transformed.y - uY0) / uHh, ax = abs(transformed.x - uCx) / uHh; float up = smoothstep(.70, .83, hy) * (1.0 - smoothstep(.86, .9, hy)), out1 = smoothstep(.03, .11, ax); float k = up * out1; transformed.x += sign(transformed.x - uCx) * k * .062 * uHh; transformed.y += k * .03 * uHh * smoothstep(.04, .14, ax); transformed.z += (transformed.z - uCz) * k * .22; }',
        );
      sh.vertexShader = 'uniform float uCz, uHh, uY0;\n' + sh.vertexShader;
      sh.vertexShader =
        'varying float vKY; varying float vKX; varying float vKN; uniform float uCx;\n' +
        sh.vertexShader.replace(
          '#include <skinning_vertex>',
          '#include <skinning_vertex>\n vKY = transformed.y; vKX = transformed.x - uCx; vKN = normalize(objectNormal).x * sign(vKX);',
        );
      sh.fragmentShader =
        'varying float vKY; varying float vKX; varying float vKN; uniform float uCut, uSock, uTop, uWb, uEx, uSdOn, uTpOn, uSlv, uPan; uniform vec3 uSockC, uTopC, uSideC, uTrimC;\n' +
        sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + frag);
    };
    c.customProgramCacheKey = () => 'gnkit5-' + padOn + part + frag.length;
    c.needsUpdate = true;
    return c;
  }
  function kitApply(r, k) {
    const p = r.p,
      T = G.T;
    if (r.kitLk === p.lk + '|' + JSON.stringify(k)) return;
    r.kitLk = p.lk + '|' + JSON.stringify(k);
    const sk = p.meshes.mk_body;
    if (!sk) return;
    if (!sk.geometry.boundingBox) sk.geometry.computeBoundingBox();
    const bb = sk.geometry.boundingBox,
      H = {
        y0: bb.min.y,
        h: bb.max.y - bb.min.y,
        cx: (bb.min.x + bb.max.x) / 2,
        cz: (bb.min.z + bb.max.z) / 2,
        y1: bb.max.y,
        ex: 1,
      };
    for (const n of ['body_jeans_pockets', 'body_jeans_seams']) {
      const m = p.meshes[n];
      if (m) m.visible = false;
    } // no jeans pockets/stitching on sports kit
    {
      const sl = p.meshes.mk_tee_sleeves;
      if (sl) {
        if (!sl.geometry.boundingBox) sl.geometry.computeBoundingBox();
        const sb = sl.geometry.boundingBox;
        const H2 = Object.assign({}, H, { ex: Math.max(sb.max.x - H.cx, H.cx - sb.min.x) });
        sl.material = kitMat(sl.material, k, 'sleeve', H2);
      }
      const tb0 = p.meshes.mk_tee_body;
      if (tb0) tb0.material = kitMat(tb0.material, k, 'shirt', H);
      const co = p.meshes.mk_tee_collar;
      if (co && (k.trim || k.collar))
        co.material = kitMat(co.material, Object.assign({}, k, { trim: k.collar || k.trim }), 'trim', H);
    }
    if (!k.pants)
      for (const n of ['body_jeans', 'body_jeans_cuffs', 'body_jeans_pockets', 'body_jeans_seams']) {
        const m = p.meshes[n];
        if (m) m.material = kitMat(m.material, k, 'cut', H);
      }
    for (const n of ['body_jeans_cuffs']) {
      const m = p.meshes[n];
      if (m && !k.pants) m.visible = false;
    }
    sk.material = kitMat(sk.material, k, 'sock', H);
    {
      const J = new Set(
        ['body_jeans', 'body_jeans_cuffs', 'body_jeans_pockets', 'body_jeans_seams']
          .map(n => p.meshes[n])
          .filter(Boolean),
      );
      if (!k.pants)
        for (const o of p.outl || []) if (J.has(o.userData.src)) o.material = kitMat(o.material, k, 'cut', H);
    }
    const kk = JSON.stringify(k);
    if (r.kitK !== kk) {
      r.kitK = kk;
      for (const n in r.kitG || {}) {
        const o = r.kitG[n];
        if (o) o.removeFromParent();
      }
      r.kitG = {};
    }
    // number on the back
    if (k.num != null && p.bones.chest && !r.kitG.num) {
      try {
        const cv = document.createElement('canvas');
        cv.width = 128;
        cv.height = 128;
        const g = cv.getContext('2d');
        g.font = '900 96px "Lavi Display", Fredoka, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 10;
        g.strokeStyle = k.numLine || 'rgba(0,0,0,.35)';
        g.strokeText(String(k.num), 64, 70);
        g.fillStyle = k.numCol || '#fff';
        g.fillText(String(k.num), 64, 70);
        const tx = new T.CanvasTexture(cv);
        tx.colorSpace = T.SRGBColorSpace;
        const tb = p.meshes.mk_tee_body;
        if (!tb.geometry.boundingBox) tb.geometry.computeBoundingBox();
        p.root.updateMatrixWorld(true);
        const wb = fastBox(T, tb),
          w = wb.max.x - wb.min.x,
          pl = new T.Mesh(
            new T.PlaneGeometry(w * 0.5, w * 0.5),
            new T.MeshStandardMaterial({
              map: tx,
              transparent: true,
              roughness: 0.6,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -2,
            }),
          );
        pl.position.set((wb.min.x + wb.max.x) / 2, wb.min.y + (wb.max.y - wb.min.y) * 0.55, wb.min.z - 0.004);
        pl.rotation.y = Math.PI;
        p.root.add(pl);
        const fr = new T.Mesh(new T.PlaneGeometry(w * 0.42, w * 0.42), pl.material);
        fr.position.set((wb.min.x + wb.max.x) / 2, wb.min.y + (wb.max.y - wb.min.y) * 0.58, wb.max.z + 0.004);
        p.root.add(fr);
        p.root.updateMatrixWorld(true);
        p.bones.chest.attach(pl);
        p.bones.chest.attach(fr);
        r.kitG.num = pl;
        r.kitG.numF = fr;
      } catch (e) {
        console.warn('kit num', e && e.message);
      }
    }
    if (k.helmet && !r.kitG.helmet) r.kitG.helmet = helmet(p, k);
    /* pads are shaped into the jersey (kitMat), no separate ring */
  }
  /* the helmet replaces the hair: hair under the helmet is not drawn (only very long hair below the shoulders would show) */
  function helmHair(r) {
    const g = r.kitG && r.kitG.helmet,
      p = r.p;
    if (!g) return;
    const T = G.T;
    if (!r.hU) r.hU = { uHInv: { value: new T.Matrix4() }, uHR: { value: g.userData.hr || 0.1 } };
    const U = r.hU,
      upd = () => {
        g.updateWorldMatrix(true, false);
        U.uHInv.value.copy(g.matrixWorld).invert();
      };
    {
      const hm = g.userData.napeM,
        h0 = (p.hairM || [])[0],
        src = h0 && h0.material && (Array.isArray(h0.material) ? h0.material[0] : h0.material);
      if (hm && src && !hm.color.equals(src.color)) hm.color.copy(src.color);
    }
    // the ears are under it too, with their outlines
    const ears = [p.meshes.jen_earL, p.meshes.jen_earR].filter(Boolean);
    for (const m of [...ears, ...(p.outl || []).filter(o => ears.includes(o.userData.src))]) m.visible = false;
    for (const m of p.hairM || []) m.visible = false; // hair under a helmet is not drawn at all (faster with many players)
    for (const m of p.hairM || []) {
      if (!m.material || m.userData.helm === g) continue;
      m.userData.helm = g;
      const one = mt => {
        const c = mt.clone(),
          ob = mt.onBeforeCompile,
          ok = mt.customProgramCacheKey ? mt.customProgramCacheKey() : '';
        c.onBeforeCompile = (sh, ren) => {
          if (ob) ob.call(mt, sh, ren);
          Object.assign(sh.uniforms, U);
          sh.vertexShader =
            'varying vec3 vHW;\n' +
            sh.vertexShader.replace(
              '#include <project_vertex>',
              '#include <project_vertex>\n vHW = (modelMatrix * vec4(transformed, 1.0)).xyz;',
            );
          sh.fragmentShader =
            'varying vec3 vHW; uniform mat4 uHInv; uniform float uHR;\n' +
            sh.fragmentShader.replace(
              'void main() {',
              'void main() {\n vec3 hq = (uHInv * vec4(vHW, 1.0)).xyz / uHR; if (hq.y > -1000.0) discard;',
            );
        };
        c.customProgramCacheKey = () => 'gnhelm' + ok;
        return c;
      };
      m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
      m.onBeforeRender = upd;
    }
  }
  /* the helmet's fixed pieces joined per material */
  function helmJoin(T, g) {
    const by = new Map();
    for (const o of g.children) {
      const m = o.material;
      if (
        !o.isMesh ||
        o.children.length ||
        Array.isArray(m) ||
        !o.geometry.attributes.normal ||
        !o.geometry.attributes.uv
      )
        continue;
      const k =
        m === g.userData.napeM
          ? 'nape'
          : [
              m.type,
              m.color.getHex(),
              m.roughness,
              m.metalness,
              m.clearcoat || 0,
              m.side,
              m.map ? m.map.uuid : '',
              m.transparent,
            ].join();
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(o);
    }
    for (const L of by.values()) {
      if (L.length < 2) continue;
      const P = [],
        N = [],
        U = [],
        I = [],
        v = new T.Vector3(),
        nm = new T.Matrix3();
      let b = 0;
      for (const o of L) {
        o.updateMatrix();
        nm.getNormalMatrix(o.matrix);
        const a = o.geometry.attributes,
          n = a.position.count,
          ix = o.geometry.index;
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrix);
          P.push(v.x, v.y, v.z);
          v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize();
          N.push(v.x, v.y, v.z);
          U.push(a.uv.getX(i), a.uv.getY(i));
        }
        if (ix) for (let i = 0; i < ix.count; i++) I.push(ix.getX(i) + b);
        else for (let i = 0; i < n; i++) I.push(i + b);
        b += n;
      }
      const G2 = new T.BufferGeometry();
      G2.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      G2.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      G2.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      G2.setIndex(I);
      const j = new T.Mesh(G2, L[0].material);
      j.renderOrder = L[0].renderOrder;
      j.castShadow = L[0].castShadow;
      j.receiveShadow = L[0].receiveShadow;
      for (const o of L) {
        g.remove(o);
        o.geometry.dispose();
      }
      g.add(j);
    }
  }
  /* smallest box round a character piece, from every 3rd point */
  function fastBox(T, m) {
    const P = m.geometry && m.geometry.attributes.position;
    if (!P || !m.isMesh || P.count < 900) return new T.Box3().setFromObject(m);
    const b = new T.Box3(),
      v = new T.Vector3();
    for (let i = 0; i < P.count; i += 3) b.expandByPoint(m.getVertexPosition(i, v));
    return b.applyMatrix4(m.matrixWorld);
  }
  const HELMS = new Map();
  window.helmetModels =
    HELMS; /* helmets remember the stage they were made for */ /* one helmet model per team, copied for each player */
  function helmet(p, k) {
    const T = G.T;
    if (!p.head || !p.bones.head) return null;
    try {
      const hk = [k.helmet, k.mask, k.stripe].join('|');
      let t = HELMS.get(hk);
      if (!t) {
        t = helmet0(p, k, 1);
        if (!t) return null;
        HELMS.set(hk, t);
      }
      p.root.updateMatrixWorld(true);
      const b = fastBox(T, p.head),
        hw = b.max.x - b.min.x,
        hh = b.max.y - b.min.y,
        r = hw * 0.74,
        nm = t.userData.napeM.clone(),
        g = new T.Group();
      for (const o of t.children) {
        const c = o.clone();
        if (o.material === t.userData.napeM) c.material = nm;
        g.add(c);
      }
      g.userData.napeM = nm;
      g.userData.hr = 1;
      g.position.set((b.min.x + b.max.x) / 2, b.min.y + hh * 0.6, (b.min.z + b.max.z) / 2 - hw * 0.04);
      g.rotation.x = -0.04;
      g.scale.setScalar(r);
      p.root.add(g);
      p.root.updateMatrixWorld(true);
      p.bones.head.attach(g);
      return g;
    } catch (e) {
      console.warn('helmet1', e && e.message);
      return helmet0(p, k);
    }
  }
  /* football helmet modelled on real ones */
  function helmet0(p, k, unit) {
    const T = G.T;
    if (!p.head || !p.bones.head) return null;
    try {
      p.root.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(p.head);
      const hw = b.max.x - b.min.x,
        hh = b.max.y - b.min.y,
        cx = (b.min.x + b.max.x) / 2,
        cz = (b.min.z + b.max.z) / 2;
      const r = unit ? 1 : hw * 0.74,
        SX = [1, 1.02, 1.16],
        g = new T.Group(),
        A0 = 0.9,
        BROW = 0.12;
      const sm = (e0, e1, x) => {
        const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      };
      const bottom = a => -0.98 + 0.38 * sm(1.8, 2.7, Math.abs(a)); // jaw guards at the sides, higher at the back of the neck
      const sp = (a, y, s) => {
        const c = Math.sqrt(Math.max(0, 1 - y * y));
        return new T.Vector3(
          Math.sin(a) * c * r * (s || 1) * SX[0],
          y * r * SX[1],
          Math.cos(a) * c * r * (s || 1) * SX[2],
        );
      };
      const col = new T.Color(k.helmet),
        dk = '#' + col.clone().multiplyScalar(0.55).getHexString();
      const shellM = new T.MeshPhysicalMaterial({
          color: k.helmet,
          roughness: 0.2,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          side: T.DoubleSide,
        }),
        cage = new T.MeshStandardMaterial({ color: k.mask || '#e9e9ee', roughness: 0.32, metalness: 0.35 }),
        rub = new T.MeshStandardMaterial({ color: '#23252d', roughness: 0.7 }),
        white = new T.MeshStandardMaterial({ color: k.stripe || '#ffffff', roughness: 0.3 }),
        strapM = new T.MeshStandardMaterial({ color: '#f4f4f6', roughness: 0.5 });
      // shell: a sphere with the face opening and the bottom edge cut away
      {
        const sg = new T.SphereGeometry(1, 72, 48, 0, Math.PI * 2, 0, Math.PI * 0.9),
          P = sg.attributes.position,
          v = new T.Vector3();
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i);
          const a = Math.atan2(v.x, v.z);
          if (Math.abs(a) > 2.2 && v.y < -0.3) {
            const f = 1 + 0.07 * sm(-0.3, -0.62, v.y);
            v.x *= f;
            v.z *= f;
          }
          P.setXYZ(i, v.x * r * SX[0], v.y * r * SX[1], v.z * r * SX[2]);
        }
        const idx = sg.index.array,
          keep = [],
          c = new T.Vector3(),
          q = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
        for (let t = 0; t < idx.length; t += 3) {
          c.set(0, 0, 0);
          for (let j = 0; j < 3; j++) {
            q[j].fromBufferAttribute(P, idx[t + j]);
            c.add(q[j]);
          }
          c.multiplyScalar(1 / 3);
          const u = new T.Vector3(c.x / (r * SX[0]), c.y / (r * SX[1]), c.z / (r * SX[2])),
            a = Math.atan2(u.x, u.z),
            y = u.y / Math.max(0.3, u.length());
          if (Math.abs(a) < A0 && y < BROW) continue;
          if (y < bottom(a)) continue;
          keep.push(idx[t], idx[t + 1], idx[t + 2]);
        }
        sg.setIndex(keep);
        sg.computeVertexNormals();
        g.add(new T.Mesh(sg, shellM));
      }
      const tube = (pts, rad, m, closed) => {
        const o = new T.Mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(pts, !!closed), Math.max(12, pts.length * 4), rad, 8, !!closed),
          m,
        );
        g.add(o);
        return o;
      };
      // rubber trim round the face opening + a front bumper over the brow
      {
        const pts = [];
        for (let i = 0; i <= 12; i++) pts.push(sp(-A0, bottom(-A0) + ((BROW - bottom(-A0)) * i) / 12, 1.0));
        for (let i = 1; i < 18; i++) pts.push(sp(-A0 + (2 * A0 * i) / 18, BROW, 1.0));
        for (let i = 0; i <= 12; i++) pts.push(sp(A0, BROW - ((BROW - bottom(A0)) * i) / 12, 1.0));
        tube(pts, r * 0.045, rub);
      }
      {
        const pts = [];
        for (let i = 0; i <= 16; i++) pts.push(sp(-0.62 + (1.24 * i) / 16, BROW + 0.07, 1.03));
        tube(pts, r * 0.075, new T.MeshStandardMaterial({ color: dk, roughness: 0.4 }));
      }
      // bottom edge trim
      {
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const a = A0 + ((Math.PI * 2 - 2 * A0) * i) / 40;
          const aa = a > Math.PI ? a - Math.PI * 2 : a;
          const y = bottom(aa) + 0.02;
          const f = Math.abs(aa) > 2.2 ? 1 + 0.07 * sm(-0.3, -0.62, y) : 1;
          pts.push(sp(aa, y, f * 1.0));
        }
        tube(pts, r * 0.035, rub);
      }
      // centre stripe front to back, vent slots, ear holes, star on each side
      for (const [ph, tl] of [
        [Math.PI / 2, Math.acos(BROW + 0.1)],
        [Math.PI * 1.5, Math.PI * 0.66],
      ] /* stops above the back edge */) {
        const sg = new T.SphereGeometry(1.012, 4, 40, ph - 0.085, 0.17, 0, tl),
          P = sg.attributes.position;
        for (let i = 0; i < P.count; i++) {
          let x = P.getX(i),
            y = P.getY(i),
            z = P.getZ(i);
          if (ph > 3 && y < -0.3) {
            const f = 1 + 0.07 * sm(-0.3, -0.62, y);
            x *= f;
            z *= f;
          }
          P.setXYZ(i, x * r * SX[0], y * r * SX[1], z * r * SX[2]);
        }
        sg.computeVertexNormals();
        g.add(new T.Mesh(sg, white));
      }
      for (const sx of [-1, 1]) {
        const eh = new T.Mesh(new T.CircleGeometry(r * 0.1, 18), rub),
          ring = new T.Mesh(new T.RingGeometry(r * 0.1, r * 0.14, 18), new T.MeshStandardMaterial({ color: dk }));
        const ep = sp((sx * Math.PI) / 2, -0.28, 1.012);
        eh.position.copy(ep);
        ring.position.copy(ep);
        eh.lookAt(ep.clone().multiplyScalar(2));
        ring.lookAt(ep.clone().multiplyScalar(2));
        g.add(eh, ring);
      }
      const decal = (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const x = c.getContext('2d');
        x.translate(64, 64);
        x.fillStyle = '#fff';
        x.strokeStyle = 'rgba(0,0,0,.3)';
        x.lineWidth = 6;
        x.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = i % 2 ? 24 : 56;
          x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        x.closePath();
        x.stroke();
        x.fill();
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        return t;
      })();
      for (const sx of [-1, 1]) {
        const dp = sp(sx * (Math.PI / 2 + 0.3), 0.22, 1.02),
          dc = new T.Mesh(
            new T.PlaneGeometry(r * 0.62, r * 0.62),
            new T.MeshStandardMaterial({
              map: decal,
              transparent: true,
              roughness: 0.3,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -3,
            }),
          );
        dc.position.copy(dp);
        dc.lookAt(dp.clone().multiplyScalar(2));
        g.add(dc);
      }
      // face cage, out in front of the face
      const R0 = r * 0.046,
        fm = (a, y, s) => sp(a, Math.max(-1.2, Math.min(0.9, y)), s);
      const hb = (y, a1, s0, s1) => {
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const a = -a1 + (2 * a1 * i) / 20,
            f = 1 - Math.pow(Math.abs(a) / a1, 2);
          pts.push(fm(a, y, s0 + (s1 - s0) * f));
        }
        return tube(pts, R0, cage);
      };
      hb(-0.5, 0.98, 1.02, 1.22);
      hb(-0.8, 0.98, 1.02, 1.24);
      hb(-1.06, 0.8, 1.02, 1.16);
      for (const sx of [-1, 1]) {
        tube([fm(sx * 0.66, -0.5, 1.12), fm(sx * 0.64, -0.8, 1.14), fm(sx * 0.55, -1.06, 1.1)], R0, cage); // cheek bar (the eye slot stays open)
        tube(
          [fm(sx * 0.97, -0.38, 1.02), fm(sx * 0.98, -0.5, 1.02), fm(sx * 0.98, -0.8, 1.02), fm(sx * 0.8, -1.06, 1.02)],
          R0,
          cage,
        ); // side frame to the jaw
        for (const [a, y] of [[0.97, -0.55]]) {
          const cl = new T.Mesh(new T.BoxGeometry(r * 0.14, r * 0.1, r * 0.1), rub);
          cl.position.copy(sp(sx * a, y, 1.03));
          cl.lookAt(cl.position.clone().multiplyScalar(2));
          g.add(cl);
        }
      }
      tube([fm(0, -0.5, 1.22), fm(0, -0.8, 1.24), fm(0, -1.06, 1.16)], R0, cage); // centre bar
      // chin strap + cup under the chin
      {
        const cup = new T.Vector3(0, -r * 0.98, r * 0.8);
        for (const sx of [-1, 1])
          tube(
            [
              sp(sx * 1.05, -0.72, 1.0),
              sp(sx * 0.85, -0.98, 0.95),
              cup.clone().add(new T.Vector3(sx * r * 0.16, 0, 0)),
            ],
            r * 0.03,
            strapM,
          );
        const cg = new T.Mesh(
          new T.SphereGeometry(r * 0.17, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
          strapM,
        );
        cg.scale.set(1.0, 0.7, 0.75);
        cg.position.copy(cup);
        g.add(cg);
      }
      /* hair at the nape, below the back of the helmet */
      {
        const hm = new T.MeshStandardMaterial({ color: '#4A2E1E', roughness: 0.55 });
        g.userData.napeM = hm;
        for (let i = -4; i <= 4; i++) {
          const a = Math.PI + i * 0.24,
            y = bottom(Math.PI) - 0.02 - Math.abs(i) * 0.025 + (i % 2 ? 0.03 : 0),
            tu = new T.Mesh(new T.SphereGeometry(r * 0.19, 12, 10), hm);
          tu.position.copy(sp(a, y, 0.9));
          tu.scale.set(1.0, 1.55, 0.55);
          tu.lookAt(new T.Vector3(0, tu.position.y, 0));
          tu.rotateX(-0.25);
          g.add(tu);
        }
      }
      helmJoin(T, g);
      g.position.set(cx, b.min.y + hh * 0.6, cz - hw * 0.04);
      g.rotation.x = -0.04;
      if (unit) return g;
      p.root.add(g);
      p.root.updateMatrixWorld(true);
      p.bones.head.attach(g);
      g.userData.hr = r;
      return g;
    } catch (e) {
      console.warn('helmet', e && e.message);
      return null;
    }
  }
  /*
   * football shoulder pads under the jersey: a rounded yoke over both shoulders with a neck hole, in
   * the jersey colour, number on each pad
   */

  /* face for a mood: [mouth, eyes, brows] ('' = the player's own) */
  const FACEM = {
    win: ['grin', 'wide', ''],
    cheer: ['grin', 'wide', ''],
    clap: ['happy', '', ''],
    dance: ['happy', '', 'arched'],
    groove: ['grin', '', 'arched'],
    pump: ['grin', 'wide', ''],
    lift: ['grin', 'wide', ''],
    proud: ['grin', '', ''],
    smug: ['smirk', '', ''],
    sitcheer: ['grin', 'wide', ''],
    sad: ['oh', 'droopy', 'worried'],
    pout: ['straight', 'droopy', 'worried'],
    cry: ['oh', 'droopy', 'worried'],
    shocked: ['oh', 'wide', 'worried'],
    angry: ['straight', '', 'angry'],
  };
  function react(P, mood) {
    const h = P && P.head;
    if (!h || !h.geometry || !h.morphTargetDictionary) return;
    const want = FACEM[mood] ? mood : '';
    if (P.faceNow === want) return;
    const mm = P.meshes || {};
    const g = h.geometry,
      d = h.morphTargetDictionary,
      inf = h.morphTargetInfluences,
      side = q => ['L', 'R'].map(x => mm[q + x]).filter(m => m && m.morphTargetInfluences);
    const eyes = [...side('jen_eye'), ...side('jen_liner'), ...side('jen_lashes')],
      brows = side('jen_brow');
    if (!P.faceBefore || P.faceBefore.g !== g) {
      const A = {};
      for (const k of ['mk_lips', 'mk_line', 'mk_fill', 'mk_teeth']) A[k] = g.attributes[k];
      P.faceBefore = { g, A, inf: inf.slice(), m: [...eyes, ...brows].map(m => [m, m.morphTargetInfluences.slice()]) };
    }
    const B = P.faceBefore;
    P.faceNow = want;
    for (const k in d) if (/^(MOUTH|EYES)_/.test(k)) inf[d[k]] = B.inf[d[k]];
    for (const [m, b] of B.m) for (let i = 0; i < b.length; i++) m.morphTargetInfluences[i] = b[i];
    for (const k in B.A) if (B.A[k]) g.setAttribute(k, B.A[k]);
    if (!want) return;
    const [mt, ey, br] = FACEM[want];
    if (mt && d['MOUTH_' + mt] != null) {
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
    const one = (m, pre, v) => {
      const dd = m.morphTargetDictionary;
      if (!dd || dd[pre + v] == null) return;
      for (const k in dd) if (k.startsWith(pre)) m.morphTargetInfluences[dd[k]] = 0;
      m.morphTargetInfluences[dd[pre + v]] = 1;
    };
    if (ey) {
      eyes.forEach(m => one(m, 'EYE_', ey));
      one(h, 'EYES_', ey);
    }
    if (br) brows.forEach(m => one(m, 'BROW_', br));
  }
  function fig(W, s, mood, opt) {
    const r = rec(W, s, opt);
    if (!r) return null;
    const h = (opt && opt.h) || 1.25;
    r.wrap.scale.setScalar(h / (G.height || 1.62)); // games size their figures by h
    r.yaw = opt && opt.yaw != null ? opt.yaw : null;
    r.p.ghost(opt && opt.ghost);
    if (opt && 'prop' in opt) r.p.prop(opt.prop);
    if (opt && 'gloves' in opt) r.p.gloves(opt.gloves);
    if (!r.act) {
      r.p.play(MOOD[mood] || 'idle');
      if (opt && opt.part != null) r.p.seek(opt.part); // the game drives this move
    }
    attempt(() => react(r.p, mood));
    r.wrap.visible = true;
    return r.wrap;
  }
  /* everyone has their own way to win or lose, the same one every time */
  const END_MOVES = { win: ['groove', 'pump', 'win', 'cheer'], lose: ['applaud', 'hips', 'applaud', 'sad'] };
  function endMove(seat, won) {
    const list = END_MOVES[won ? 'win' : 'lose'],
      sum = [...String(seat || '')].reduce((n, c) => n + c.charCodeAt(0), 0);
    return list[sum % list.length];
  }
  function arm(W, s, deg) {
    const r = W && W.figures3D && W.figures3D[s];
    if (!r || !r.wrap.visible) return null;
    const d = Math.max(-150, Math.min(110, deg)),
      b = Math.max(0, d) / 90,
      ov = { upper_armR: [['x', d]], forearmR: [['x', d < 0 ? -10 : -4]] };
    if (b > 0 && !r.act) {
      ov.spine = [['x', 11 * b]];
      ov.chest = [['x', 8 * b]];
      ov.head = [['x', -14 * b]];
      ov.upper_armL = [['x', -38 * b]];
      ov.forearmL = [['x', -20 * b]];
    } // the body leans in and the other arm reaches out for balance, so the backswing reads from behind
    r.p.over = ov;
    if (!r.act) r.p.play(r.step ? 'walk' : r.p.anim && r.p.anim.startsWith('bowl') ? r.p.anim : 'idle');
    r.yaw = Math.PI;
    r.wrap.rotation.y = Math.PI; // the thrower faces down the lane / toward the board (turn now, so the hand position is right this frame)
    r.p.update(0);
    r.wrap.updateMatrixWorld(true);
    const hp = r.p.handPos('R');
    if (hp) hp.y -= 0.06 * r.wrap.scale.y * 1.62;
    return hp;
  }
  function hand(W, s, side) {
    const r = W && W.figures3D && W.figures3D[s];
    if (!r || !r.wrap.visible) return null;
    r.wrap.updateMatrixWorld(true);
    return r.p.handPos(side || 'R');
  }
  function stop(W, s) {
    const r = W && W.figures3D && W.figures3D[s];
    if (r) r.act = null;
  }
  function freeArm(W, s) {
    const r = W && W.figures3D && W.figures3D[s];
    if (r && r.p.over) {
      r.p.over = null;
      r.yaw = null;
    }
  }
  function act(W, s, name, o) {
    const r = W && W.figures3D && W.figures3D[s];
    if (!r) return false;
    r.p.over = null;
    r.act = name;
    r.yaw = o && o.yaw != null ? o.yaw : r.yaw;
    r.p.play(name, {
      from: o && o.from,
      release: o && o.release,
      done: p => {
        r.act = null;
        if (o && o.then === 'stay') return;
        p.play((o && o.then) || 'idle');
      },
    });
    return true;
  }
  function hideAll(W, keep) {
    const m = W && W.figures3D;
    if (!m) return;
    for (const s in m) if (!keep || !keep.includes(s)) m[s].wrap.visible = false;
  }
  /* Kart: the 2D race engine draws pictures, so it gets pictures of the 3D driver (made once per look) */
  const KC = new Map(),
    img = cv => {
      const i = new Image();
      i.src = cv.toDataURL('image/png');
      return i;
    }; // the engine waits for.complete like its SVG pictures
  function kart(seat) {
    if (!G) return null;
    const c = charOf(seat),
      k = JSON.stringify(G.look(c));
    if (KC.has(k)) return KC.get(k);
    const v = {
      back: img(G.snapshot(c, { w: 172, h: 194, anim: 'drive', yaw: Math.PI, el: 0.35, frame: 'back', bot: 0.06 })),
      faces: {},
      face(m) {
        return (
          this.faces[m] ||
          (this.faces[m] = img(
            G.snapshot(c, {
              w: 132,
              h: 132,
              frame: 'head',
              anim: /cheer|celebrate/.test(MOOD[m]) ? 'cheer' : MOOD[m] === 'sulk' ? 'sulk' : 'idle',
              t: 0.3,
            }),
          ))
        );
      },
    };
    KC.set(k, v);
    return v;
  }
  /*
   * Sled Race draws pictures too, so it gets the rider's own 3D character on a sled, seen from behind
   * (3 lean poses, made once per look)
   */
  function sledPic(G, c, lean, o) {
    o = o || {};
    const T = G.T,
      w = o.w || 240,
      h = o.h || 240;
    const R =
      sledPic.R || (sledPic.R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }));
    R.outputColorSpace = T.SRGBColorSpace;
    R.setSize(w, h, false);
    R.setClearColor(0, 0);
    const sc = new T.Scene();
    G.lights(sc);
    const p = G.make(c);
    G.people.delete(p);
    p.shadow && (p.shadow.visible = false);
    p.play(o.anim || 'drive', { fade: 0 });
    p.update(0.001);
    p.mixer.update(o.t != null ? o.t : 0.2);
    if (p.over) p.applyOver();
    const bh = o.col ? beanie(G, p, o.col) : null; // knit hat in the player's colour
    const H = G.height,
      rig = new T.Group();
    rig.add(p.root);
    sc.add(rig);
    p.root.updateMatrixWorld(true);

    const seatY = (o.seat != null ? o.seat : 0.02) * H;
    const L0 = 0.62 * H,
      hp = (p.bones.hips || p.root).getWorldPosition(new T.Vector3());
    p.root.position.set(
      -hp.x,
      seatY + (o.hipUp != null ? o.hipUp : 0.085) * H - hp.y,
      -L0 * (o.back != null ? o.back : 0.1) - hp.z,
    );
    // the sled
    const wood = new T.MeshStandardMaterial({ color: 0xc98a4a, roughness: 0.7 }),
      dark = new T.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.8 }),
      red = new T.MeshStandardMaterial({ color: 0xd8333f, roughness: 0.45, metalness: 0.1 });
    const L = 0.62 * H,
      W2 = 0.36 * H,
      sled = new T.Group();
    rig.add(sled);
    for (let i = -2; i <= 2; i++) {
      const s = new T.Mesh(new T.BoxGeometry(W2 * 0.19, 0.022 * H, L), wood);
      s.position.set(i * W2 * 0.205, seatY, 0);
      sled.add(s);
    }
    for (const z of [-L * 0.38, 0, L * 0.38]) {
      const s = new T.Mesh(new T.BoxGeometry(W2 * 0.9, 0.02 * H, 0.05 * H), dark);
      s.position.set(0, seatY - 0.02 * H, z);
      sled.add(s);
    }
    for (const sx of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const z = -L * 0.52 + t * L * 1.0;
        pts.push(new T.Vector3(sx * W2 * 0.5, seatY - 0.07 * H, z));
      }
      const cu = new T.CatmullRomCurve3([
        new T.Vector3(sx * W2 * 0.5, seatY - 0.07 * H, -L * 0.5),
        new T.Vector3(sx * W2 * 0.5, seatY - 0.07 * H, L * 0.4),
        new T.Vector3(sx * W2 * 0.5, seatY - 0.02 * H, L * 0.62),
        new T.Vector3(sx * W2 * 0.5, seatY + 0.08 * H, L * 0.66),
        new T.Vector3(sx * W2 * 0.5, seatY + 0.1 * H, L * 0.54),
      ]);
      sled.add(new T.Mesh(new T.TubeGeometry(cu, 40, 0.018 * H, 10, false), red));
      for (const z of [-L * 0.3, L * 0.3]) {
        const s = new T.Mesh(new T.CylinderGeometry(0.012 * H, 0.012 * H, 0.06 * H, 8), red);
        s.position.set(sx * W2 * 0.5, seatY - 0.045 * H, z);
        sled.add(s);
      }
    }
    for (const sx of [-1, 1]) {
      const r = new T.Mesh(new T.BoxGeometry(0.03 * H, 0.05 * H, L * 0.92), dark);
      r.position.set(sx * W2 * 0.53, seatY + 0.03 * H, -L * 0.02);
      sled.add(r);
    }
    const rope = new T.CatmullRomCurve3([
      new T.Vector3(-W2 * 0.5, seatY + 0.09 * H, L * 0.55),
      new T.Vector3(-W2 * 0.25, seatY + 0.2 * H, L * 0.3),
      new T.Vector3(W2 * 0.25, seatY + 0.2 * H, L * 0.3),
      new T.Vector3(W2 * 0.5, seatY + 0.09 * H, L * 0.55),
    ]);
    sled.add(
      new T.Mesh(
        new T.TubeGeometry(rope, 24, 0.008 * H, 6, false),
        new T.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.9 }),
      ),
    );
    rig.rotation.z = (lean || 0) * 0.22;
    rig.rotation.y = (lean || 0) * 0.12;
    rig.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(rig);
    const cam = new T.PerspectiveCamera(30, w / h, 0.05, 50),
      cy = (box.min.y + box.max.y) / 2,
      tn = Math.tan((15 * Math.PI) / 180),
      hh = ((box.max.y - box.min.y) / 2) * 0.9,
      d = (hh / tn) * Math.max(1, h / w),
      el = o.el != null ? o.el : 0.62;
    cam.position.set(0, cy + d * el, box.min.z - d);
    cam.lookAt(0, cy, 0);
    if (bh) tuck(G, p, bh, R); // hair tucked under the hat
    const take = () => {
      R.setSize(w, h, false);
      R.render(sc, cam);
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      out.getContext('2d').drawImage(R.domElement, 0, 0);
      p.dispose();
      return out;
    };
    return o.soon && G.madeReady ? G.madeReady(R, sc, cam).then(take) : take();
  }

  function beanie(G, p, col) {
    const T = G.T;
    if (!p.head || !p.bones.head) return;
    try {
      p.root.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(p.head),
        hb = new T.Box3();
      for (const m of p.hairM || []) {
        if (m && m.visible !== false) hb.expandByObject(m);
      }
      const hw = b.max.x - b.min.x,
        hh = b.max.y - b.min.y,
        top = Math.max(b.max.y, hb.isEmpty() ? -1e9 : hb.max.y);
      const r = hw * 0.63,
        g = new T.Group(),
        c = new T.Color(col),
        cuff = c.clone().lerp(new T.Color('#ffffff'), 0.25),
        dark = c.clone().multiplyScalar(0.8);
      const knit = new T.MeshStandardMaterial({ color: c, roughness: 0.95 }),
        km = new T.MeshStandardMaterial({ color: cuff, roughness: 0.95 }),
        wh = new T.MeshStandardMaterial({ color: '#fbf8f2', roughness: 1 });
      const dome = new T.Mesh(new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), knit);
      dome.scale.set(1, 1.08, 1.05);
      g.add(dome);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2,
          rib = new T.Mesh(
            new T.TorusGeometry(r * 1.005, r * 0.018, 4, 24, Math.PI * 0.5),
            new T.MeshStandardMaterial({ color: dark, roughness: 1 }),
          );
        rib.rotation.set(0, a, Math.PI * 0.02);
        rib.scale.set(1, 1.08, 1.05);
        g.add(rib);
      }
      const cf = new T.Mesh(new T.CylinderGeometry(r * 1.07, r * 1.08, r * 0.44, 36, 1, true), km);
      cf.position.y = -r * 0.02;
      cf.material.side = T.DoubleSide;
      g.add(cf);
      const lip = new T.Mesh(new T.TorusGeometry(r * 1.08, r * 0.075, 8, 36), km);
      lip.rotation.x = Math.PI / 2;
      lip.position.y = -r * 0.23;
      g.add(lip);
      const lip2 = lip.clone();
      lip2.position.y = r * 0.19;
      g.add(lip2);
      const pom = new T.Mesh(new T.IcosahedronGeometry(r * 0.3, 2), wh);
      pom.position.y = r * 1.12;
      g.add(pom);
      g.position.set(
        (b.min.x + b.max.x) / 2,
        Math.min(top - r * 0.78, b.max.y - hh * 0.18),
        (b.min.z + b.max.z) / 2 - hw * 0.03,
      );
      g.rotation.x = -0.12;
      p.root.add(g);
      p.root.updateMatrixWorld(true);
      p.bones.head.attach(g);
      return { g, r };
    } catch (e) {
      console.warn('beanie', e && e.message);
    }
  }
  /*
   * cut away the hair above the hat's cuff, so ponytails and buns tuck under the hat (this picture
   * only: materials are copied)
   */
  function tuck(G, p, bh, R) {
    const T = G.T;
    R.localClippingEnabled = true;
    bh.g.updateMatrixWorld(true);
    const up = new T.Vector3(0, 1, 0).applyQuaternion(bh.g.getWorldQuaternion(new T.Quaternion())).normalize(),
      pt = bh.g.localToWorld(new T.Vector3(0, -bh.r * 0.27, 0));
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(up.clone().negate(), pt);
    for (const m of p.hairM || [])
      m?.traverse(o => {
        if (!o.material) return;
        const cp = x => {
          const y = x.clone();
          y.clippingPlanes = [pl];
          return y;
        };
        o.material = Array.isArray(o.material) ? o.material.map(cp) : cp(o.material);
      });
  }
  function crop(cv) {
    const x = cv.getContext('2d'),
      w = cv.width,
      h = cv.height,
      d = x.getImageData(0, 0, w, h).data;
    let a = w,
      b = h,
      e = 0,
      f = 0;
    for (let y = 0; y < h; y++)
      for (let i = 0; i < w; i++)
        if (d[(y * w + i) * 4 + 3] > 8) {
          if (i < a) a = i;
          if (i > e) e = i;
          if (y < b) b = y;
          if (y > f) f = y;
        }
    if (e <= a) return null;
    const o = document.createElement('canvas');
    o.width = e - a + 1;
    o.height = f - b + 1;
    o.getContext('2d').drawImage(cv, -a, -b);
    return o;
  }
  const SC = new Map();
  function sled(seat, col) {
    if (!G) return null;
    const c = charOf(seat),
      k = JSON.stringify(G.look(c)) + (col || '');
    let v = SC.get(k);
    if (v) return v;
    v = { pose: [null, null, null] };
    SC.set(k, v);
    G.preload(c).then(() => {
      let i = 0;
      const one = async () => {
        const i0 = i;
        try {
          const cv = crop(await sledPic(G, c, [0, -1, 1][i], { w: 320, h: 320, col, soon: true }));
          if (cv) {
            v.pose[i] = cv;
            if (window.createImageBitmap)
              createImageBitmap(cv)
                .then(b => (v.pose[i0] = b))
                .catch(() => {});
          }
        } catch (e) {
          console.warn('sled 3D', e && e.message);
        }
        if (++i < 3) setTimeout(one, 30);
      };
      one();
    });
    return v;
  }
  /* darts, skee-ball and archery use SwingKit.figs: same calls, 3D when ready */
  function wrapSWK() {
    const K = window.SwingKit;
    if (!K || K.figures3D) return;
    K.figures3D = 1;
    const f2 = K.figs;
    K.figs = W => {
      const F = f2(W);
      const set2 = F.setFig;
      F.setFig = (s, mood, opt) => {
        const g = fig(W, s, mood, opt);
        if (g) {
          const sp = F.spr[s];
          if (sp) sp.visible = false;
          return g;
        }
        return set2(s, mood, opt);
      };
      const h2 = F.hideAll;
      F.hideAll = keep => {
        h2(keep);
        hideAll(W, keep);
      };
      return F;
    };
  }
  wrapSWK();
  if (!window.SwingKit) document.addEventListener('DOMContentLoaded', wrapSWK);
  /*
   * the players' own 3D characters standing beside a 2D game (8 Ball, Air Hockey, Cup Pong). A
   * see-through 3D layer over the game's canvas; figures are placed by screen fraction. O =
   * GamePlayers3d.overlay(hostEl) -> { place(seat, fx, fy, mood, opt) (fx,fy = where the feet go, 0..1 of the
   * host), act(seat, name, o), hide(keep), on }
   */
  function overlay(host) {
    if (off || !host) return null;
    if (host.overlayCanvas) return host.overlayCanvas;
    const O = (host.overlayCanvas = {
      on: false,
      q: [],
      place() {
        O.q.push(['p', ...arguments]);
      },
      act() {},
      hide() {},
    });
    load() &&
      load().then(g => {
        if (!g || !host.isConnected) return;
        const T = g.T;
        const cv = document.createElement('canvas');
        cv.className = 'nrfig';
        cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
        host.appendChild(cv);
        const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
        R.warmUpAlways = true; // made ready bit by bit
        R.setClearColor(0, 0);
        R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
        R.outputColorSpace = T.SRGBColorSpace;
        R.toneMapping = T.ACESFilmicToneMapping;
        R.toneMappingExposure = 1.05;
        const scene = new T.Scene(),
          cam = new T.PerspectiveCamera(22, 16 / 9, 0.1, 100);
        cam.position.set(0, 1.6, 14);
        cam.lookAt(0, 0.8, 0);
        scene.add(new T.HemisphereLight('#ffffff', '#5a4a3a', 1.6));
        const sun = new T.DirectionalLight('#fff4e0', 2.2);
        sun.position.set(3, 6, 8);
        scene.add(sun);
        const W = (O.W = { scene, cam, R, alive: () => cv.isConnected });
        R.domElement.wasOnPage = true;
        const pl = new T.Plane(new T.Vector3(0, 0, 1), 0),
          rc = new T.Raycaster(),
          v = new T.Vector3();
        let w0 = 0,
          h0 = 0;
        let sizeAt = -1e9;
        const size = now => {
          if (now && now - sizeAt < 250) return !!w0; /* asking for the size makes the phone lay the page out */
          sizeAt = performance.now();
          const r = host.getBoundingClientRect();
          if (r.width && (r.width !== w0 || r.height !== h0)) {
            w0 = r.width;
            h0 = r.height;
            R.setSize(w0, h0, false);
            cam.aspect = w0 / h0;
            cam.updateProjectionMatrix();
          }
          return !!r.width;
        };
        /* the first figures appear together and complete: no bald heads or black clothes while their pictures load */
        let shown = false,
          showing = null;
        cv.style.opacity = 0;
        const show = async () => {
          const late = performance.now() + 6000,
            inTime = () => cv.isConnected && performance.now() < late;
          await new Promise(requestAnimationFrame);
          const people = Object.values(W.figures3D || {});
          while (inTime() && people.some(r => r.p.busy)) await new Promise(requestAnimationFrame);
          if (g.madeReady)
            await Promise.race([
              g.madeReady(R, scene, cam),
              new Promise(ok => setTimeout(ok, late - performance.now())),
            ]);
          for (const { p } of people) {
            const move = p.acts[p.anim];
            if (move && move.timeScale) move.time = 0; // the dance starts now, not while nobody saw it
          }
          shown = true;
          cv.style.opacity = '';
        };
        O.place = (s, fx, fy, mood, opt) => {
          showing ||= show().catch(error => {
            report(error);
            shown = true;
            cv.style.opacity = '';
          });
          if (!size()) return null;
          const o = Object.assign({ h: 1.25 }, opt || {});
          const f = fig(W, s, mood, o);
          if (!f) return null;
          cam.updateMatrixWorld();
          rc.setFromCamera({ x: fx * 2 - 1, y: 1 - fy * 2 }, cam);
          if (rc.ray.intersectPlane(pl, v)) f.position.set(v.x, v.y, 0);
          f.userData.nrs = s;
          return f;
        };
        O.act = (s, name, o) => act(W, s, name, o);
        O.look = (fx, fy, hy) => {
          if (fx == null || !w0) {
            W.gaze = null;
            return;
          }
          rc.setFromCamera({ x: fx * 2 - 1, y: 1 - fy * 2 }, cam);
          if (rc.ray.intersectPlane(pl, v)) W.gaze = { x: v.x, y: hy == null ? v.y : hy, z: 1.3 };
        }; // everyone looks at a point of the picture
        O.hide = keep => hideAll(W, keep);
        O.stop = s => stop(W, s);
        O.on = true;
        let before = 0,
          pace = 16,
          odd = false;
        const loop = now => {
          if (!cv.isConnected) {
            R.dispose();
            attempt(() => R.forceContextLoss());
            // overlay
            return;
          }
          requestAnimationFrame(loop);
          if (before && now - before < 400) pace = pace * 0.95 + (now - before) * 0.05;
          before = now;
          if (!size(now)) return;
          odd = !odd;
          if (!shown || (pace > 28 && odd)) return;
          R.render(scene, cam);
        };
        requestAnimationFrame(loop);
        for (const a of O.q.splice(0)) if (a[0] === 'p') O.place(...a.slice(1));
      });
    return O;
  }
  window.GamePlayers3d = {
    wearWithKit,
    overlay,
    load,
    fig,
    endMove,
    arm,
    freeArm,
    act,
    hideAll,
    kart,
    sled,
    hand,
    stop,
    rec: (W, s) => W && W.figures3D && W.figures3D[s],
    get G() {
      return G;
    },
    dbg: () =>
      [...live].map(r => {
        const c = r.W.cam || r.W.camera,
          w = r.wrap.getWorldPosition(new G.T.Vector3());
        return {
          vis: r.wrap.visible,
          p: [w.x, w.y, w.z].map(v => +v.toFixed(2)),
          cam: c && [c.position.x, c.position.y, c.position.z].map(v => +v.toFixed(2)),
          anim: r.p.anim,
          act: r.act,
          sc: +r.wrap.scale.x.toFixed(3),
          mode: r.W.mode,
          scr: (() => {
            try {
              if (!c) return null;
              const b = new G.T.Box3().setFromObject(r.wrap),
                ys = [],
                xs = [];
              for (const x of [b.min.x, b.max.x])
                for (const y of [b.min.y, b.max.y])
                  for (const z of [b.min.z, b.max.z]) {
                    const v = new G.T.Vector3(x, y, z).project(c);
                    ys.push(v.y);
                    xs.push(v.x);
                  }
              return [
                +((Math.max(...ys) - Math.min(...ys)) / 2).toFixed(2),
                +((Math.min(...xs) + 1) / 2).toFixed(2),
                +((1 - Math.max(...ys)) / 2).toFixed(2),
              ];
            } catch (_) {
              return null;
            }
          })(),
        };
      }),
    /* the face of any character made by gn3d.js, for games that build their own */
    face: react,
    get ready() {
      return !!G;
    },
    get on() {
      return !off;
    },
  };
})();
