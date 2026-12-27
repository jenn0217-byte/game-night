/* Made by tools/one-phone-screens.js from public/games/sled3d.js. Do not edit here. */
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !(window.L && L.onePhone) &&
  !window.GNSH &&
  !window.__gnshL
) {
  window.__gnshL = 1;
  const s = document.createElement('script');
  s.src = './gnshadow.js?v=1';
  document.head.appendChild(s);
}
/*
 * Sled Race in real 3D. The race rules, physics, items, places, phones and HUD stay exactly as they
 * are in sled.js; only the picture of the world changes. Each view (one per racer) is drawn by
 * three.js into one shared WebGL canvas, which sled.js puts on its own 2D canvas before drawing its
 * HUD (item, canes, lap, place, names) on top. - Track: the sled road segments (curve + hill) become
 * a real closed 3D snow road with candy-stripe edges and soft snow banks. - Roadside: every piece
 * sled.js places (pines, cabins, shops, lamps, lollipops, gumdrops, giant canes, snowmen, presents,
 * big tree, rocks, signs, billboards, garland + candy arches) is a real 3D model, many copies drawn
 * at once. - Racers: each player's own 3D character on a wooden sled, in a knit hat in their colour
 * (hair tucked under), leaning into turns, hopping into drifts, spinning out; snow spray from the
 * runners, 3-level drift sparks, boost flames. - Camera: close behind your own sled (you are the
 * racer), swings into drifts, widens a little on boosts, shakes on hits. Built from
 * the Kart Dash 3D view.
 */
(function () {
  'use strict';
  if (window.Sled3D) return;
  const V = (window.Sled3D = { on: true, ok: false, err: '', stats: {} });
  try {
    if (localStorage.getItem('gn-sl3') === '0') V.on = false;
  } catch (error) {
    report(error);
  }
  const K = (V.K = {
    U: 1 / 500,
    wid: 1.15,
    bank: 0.1,
    hill: 0.6,
    bump: 0.32,
    res: 1,
    fovP: 78,
    fovL: 58,
    camD: 3.05,
    camH: 1.5,
    /* halfway back + a little higher: the road ahead shows over the rider */ look: 7,
    lag: 6.5,
    camDp: 3.7,
    camHp: 1.6,
    dof0: 40,
    dof1: 120,
    gfx: null,
    shd: 1,
    sledS: 1.24,
    hill2: 6,
    /* racer 20% bigger on screen */ bankH: 0.55,
    look3: 60,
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
      const cv = document.createElement('canvas');
      ren = new T.WebGLRenderer({
        canvas: cv,
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      ren.outputColorSpace = T.SRGBColorSpace;
      ren.setPixelRatio(1);
      ren.toneMapping = T.ACESFilmicToneMapping;
      ren.toneMappingExposure = 1.0;
      ren.shadowMap.enabled = true;
      ren.localClippingEnabled = true;
      /* hair tucked under the hat */ ren.shadowMap.type = T.PCFSoftShadowMap;
      FIN = mkFin(ren, T);
      scene = Object.assign(new T.Scene(), { __aw: 1 });
      cam = new T.PerspectiveCamera(60, 1, 0.1, 2400);
      lightsUp();
      V.ok = true;
      V._s = () => ({ T, scene, ren, cam, W, RIG });
      return true;
    })().catch(e => {
      dead = true;
      V.dead = true;
      V.err = String((e && e.message) || e);
      console.warn('sl3 off:', V.err);
      return false;
    });
    return boot;
  };
  let HEMI = null,
    SUN = null,
    AMB = null,
    FIN = null;
  function lightsUp() {
    // moonlit snow: bright cool sky light, a soft moon from behind-right that casts light blue shadows, never black
    const dusk = true;
    V.dusk = dusk; /* sunset: warm low sun, long blue shadows */
    HEMI = dusk ? new T.HemisphereLight(0xf4f2f4, 0x5370b8, 1.08) : new T.HemisphereLight(0xdfe8ff, 0x8090c8, 1.7);
    scene.add(HEMI);
    SUN = dusk ? new T.DirectionalLight(0xffd6a6, 3.6) : new T.DirectionalLight(0xf2f5ff, 2.1);
    SUN.position.set(-40, 80, -30);
    scene.add(SUN);
    scene.add(SUN.target);
    SUN.castShadow = true;
    const sc0 = SUN.shadow.camera;
    sc0.left = sc0.bottom = -14;
    sc0.right = sc0.top = 14;
    sc0.near = 1;
    sc0.far = 260;
    SUN.shadow.bias = -0.0006;
    SUN.shadow.normalBias = 0.03;
    SUN.shadow.intensity = V.dusk ? 0.9 : 0.62;
    SUN.shadow.radius = 3;
    SUN.shadow.mapSize.set(1024, 1024);
    AMB = new T.AmbientLight(V.dusk ? 0xffeede : 0xc8d4ff, V.dusk ? 0.12 : 0.25);
    scene.add(AMB);
  }

  /*
   * the approved Mini Golf finish (lavi-3d-finish), sized for racing Same scene, drawn into a 4x
   * multisample picture, then: soft blue-tinted contact shading (TV), a gentle glow on bright spots
   * (item boxes, boost flames), a slightly soft hazy far background, richer colour, soft vignette.
   * Knob window.__slgfx: 0 off, 1 light (phone, 3-4 racers on TV), 2 full (TV 1-2 racers). Rim light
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
        uTx: { value: new T.Vector2() },
        uHz: { value: new T.Color('#eaf4ff') },
        uHa: { value: 0.2 },
        uDof: { value: 0.6 },
        uD0: { value: 30 },
        uD1: { value: 80 },
        uTint: { value: new T.Color('#7d88b8') },
      },
      `
      precision highp float; varying vec2 vUv; uniform sampler2D t, tA, tB, tC, tD; uniform mat4 uPI; uniform vec3 uHz, uTint; uniform float uHa, uDof, uD0, uD1, uAO, uBl, uSat; uniform vec2 uTx;
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, vUv).rgb;
        if (uAO > 0.) { float a = 0., wt = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = 1. / (1. + float(i * i + j * j)); a += texture2D(tA, vUv + vec2(float(i), float(j)) * uTx * .75).r * w; wt += w; } a /= wt; c *= mix(vec3(1.), mix(uTint, vec3(1.), a), uAO); }
        float dz = texture2D(tD, vUv).x;
        if (dz < .9999) { vec4 vv = uPI * vec4(vUv * 2. - 1., dz * 2. - 1., 1.); float dist = length(vv.xyz / vv.w);
          c = mix(c, texture2D(tC, vUv).rgb, uDof * smoothstep(uD0, uD1, dist));
          c = mix(c, uHz, uHa * smoothstep(uD0 * .8, uD1 * 2., dist)); }
        c += texture2D(tB, vUv).rgb * uBl;
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);
        c = max(c, 0.); c = c + (c - .5) * .03; c *= vec3(1.015, 1.0, .985);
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
        u.uSat.value = 1.08;
        u.uTint.value.set(night ? '#5a4f8a' : '#7d88b8');
        pass(coM, null);
      } catch (e) {
        F.err = 1;
        console.warn('sl3 finish off', e);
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
    } catch (error) {
      report(error);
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
    t.anisotropy = ren && ren.capabilities ? Math.min(16, ren.capabilities.getMaxAnisotropy()) : 8;
    /* crisp ground at low angles */ if (rep) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
    }
    return t;
  };
  const std = (col, o) =>
    new T.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.62, metalness: 0 }, o || {}));
  const lam = (col, o) => new T.MeshLambertMaterial(Object.assign({ color: col }, o || {}));
  /* a little figure's plain pieces with the same surface joined into one, colour per point (off window.__sljoin=0) */
  function joinFig(g) {
    if (window.__sljoin === 0) return;
    const by = new Map();
    for (const o of g.children) {
      const m = o.material;
      if (
        !o.isMesh ||
        o.children.length ||
        !m.isMeshStandardMaterial ||
        m.isMeshPhysicalMaterial ||
        m.vertexColors ||
        m.map ||
        m.transparent ||
        m.emissive.getHex()
      )
        continue;
      const k = [m.roughness, m.metalness, m.side, o.castShadow, o.receiveShadow].join();
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(o);
    }
    for (const L of by.values()) {
      if (L.length < 2) continue;
      const G2 = mergeGeos(
        L.map(o => {
          o.updateMatrix();
          return [o.geometry, o.matrix, null, o];
        }).map(([q, m, , o]) => {
          const c = o.material.color,
            h = q.clone(),
            n = h.attributes.position.count,
            a = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) {
            a[i * 3] = c.r;
            a[i * 3 + 1] = c.g;
            a[i * 3 + 2] = c.b;
          }
          h.setAttribute('color', new T.BufferAttribute(a, 3));
          return [h, m, null];
        }),
      );
      const mt = L[0].material.clone();
      mt.color.setRGB(1, 1, 1);
      mt.vertexColors = true;
      const j = new T.Mesh(G2, mt);
      j.castShadow = L[0].castShadow;
      j.receiveShadow = L[0].receiveShadow;
      for (const o of L) g.remove(o);
      g.add(j);
    }
  }
  function mergeGeos(list) {
    // [geometry, matrix, colorHex] -> one non-indexed geometry with vertex colours
    let n = 0;
    const parts = [];
    for (const [g0, m, col] of list) {
      let g = g0.index ? g0.toNonIndexed() : g0.clone();
      g.applyMatrix4(m);
      n += g.attributes.position.count;
      parts.push([g, col == null ? null : C3(col)]); /* geometry may bring its own colours */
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
        if (c) {
          cl[(o + i) * 3] = c.r;
          cl[(o + i) * 3 + 1] = c.g;
          cl[(o + i) * 3 + 2] = c.b;
        } else {
          const ca = g.attributes.color;
          cl[(o + i) * 3] = ca.getX(i);
          cl[(o + i) * 3 + 1] = ca.getY(i);
          cl[(o + i) * 3 + 2] = ca.getZ(i);
        }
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
    {
      const sm = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let q = 0;
        for (let k = -10; k <= 10; k++) q += Math.abs(c[(i + k + N) % N]);
        sm[i] = q / 21;
      } /* moguls */
      for (let i = 0; i < N; i++) {
        const st = clamp(1 - sm[i] / 1.2, 0, 1),
          env = st * st * (3 - 2 * st);
        py[i] += (K.bump || 0) * env * (0.5 - 0.5 * Math.cos((TAU * i) / 26));
      }
      if (K.hill2)
        for (let i = 0; i < N; i++) {
          const u = (TAU * i) / N;
          py[i] += K.hill2 * (0.6 * Math.sin(2 * u + 0.7) + 0.4 * Math.sin(3 * u + 2.1));
        } /* big rolling hills and drops (3D look only) */
      py[N] = py[0];
    }
    // the heading at each point is the mean of the in/out directions; bank follows the (smoothed) curve
    for (let i = 0; i < N; i++) {
      const s = 4;
      let q = 0;
      for (let k = -s; k <= s; k++) q += c[(i + k + N) % N];
      bk[i] = clamp((q / (2 * s + 1)) * K.bank, -0.3, 0.3);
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
    return { N, L, px, pz, py, hd, bk, hw, room };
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
          xe = opt.lim ? Math.sign(x1) * Math.max(Math.abs(x0) + 0.3, Math.min(Math.abs(x1), opt.lim(i))) : x1,
          x = lerp(x0, xe, u);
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
      ii = Math.min(Math.round(i), N) /* fractional index gave NaN */,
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
    o.p.set(TR.px[ii] + Rx * lx, TR.py[ii] - lx * Math.sin(b) + (up || 0), TR.pz[ii] + Rz * lx);
    o.y = TR.py[ii];
    return o;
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
        'attribute float size;varying vec3 vC;uniform float k;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*k/-mv.z,2.,44.);gl_Position=projectionMatrix*mv;}',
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
      g: kind === 'spark' ? -9 : kind === 'dust' ? 0.6 : 1.5,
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

  /* Sled Race world */
  const glowTex = () =>
    TX.glow ||
    (TX.glow = tex(
      mkCanvas(64, 64, c => {
        const g = c.createRadialGradient(32, 32, 1, 32, 32, 31);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.35, 'rgba(255,255,255,.55)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 64);
      }),
    ));
  const blobTex = () =>
    TX.blob ||
    (TX.blob = tex(
      mkCanvas(64, 64, c => {
        const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
        g.addColorStop(0, 'rgba(30,30,80,.72)');
        g.addColorStop(0.55, 'rgba(30,30,80,.42)');
        g.addColorStop(1, 'rgba(30,40,90,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 64);
      }),
    ));
  const TX = {};
  const rnd = seed => {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  // packed snow road: pale blue-white, sled grooves, soft drifts, sparkle
  function roadTex() {
    if (TX.road) return TX.road;
    const W2 = 512,
      H2 = 1024;
    return (TX.road = tex(
      mkCanvas(W2, H2, c => {
        c.fillStyle = '#DCE6F7';
        c.fillRect(0, 0, W2, H2);
        const r = rnd(7);
        for (let i = 0; i < 40; i++) {
          const x = r() * W2,
            y = r() * H2,
            rr = 40 + r() * 120,
            g = c.createRadialGradient(x, y, 1, x, y, rr);
          g.addColorStop(0, r() < 0.5 ? 'rgba(150,170,220,.18)' : 'rgba(255,255,255,.4)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g;
          c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        for (let i = 0; i < 9000; i++) {
          c.fillStyle = r() < 0.5 ? 'rgba(120,140,200,.10)' : 'rgba(255,255,255,.5)';
          const z = 1 + r() * 2;
          c.fillRect(r() * W2, r() * H2, z, z);
        }
        // runner grooves: pairs of soft blue lines, gently wandering
        c.lineCap = 'round';
        for (let k = 0; k < 16; k++) {
          const x0 = W2 * (0.12 + r() * 0.76),
            w = 6 + r() * 4;
          for (const dx of [0, 26 + r() * 6]) {
            c.strokeStyle = 'rgba(110,135,200,.22)';
            c.lineWidth = w;
            c.beginPath();
            let x = x0 + dx;
            c.moveTo(x, 0);
            for (let y = 0; y <= H2; y += 64) {
              x += (r() - 0.5) * 8;
              c.lineTo(x, y);
            }
            c.stroke();
          }
        }
        // edge shading so the road reads as a groomed channel
        const g = c.createLinearGradient(0, 0, W2, 0);
        g.addColorStop(0, 'rgba(90,110,180,.22)');
        g.addColorStop(0.12, 'rgba(0,0,0,0)');
        g.addColorStop(0.88, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(90,110,180,.22)');
        c.fillStyle = g;
        c.fillRect(0, 0, W2, H2);
        for (let i = 0; i < 260; i++) {
          c.fillStyle = 'rgba(255,255,255,.95)';
          const x = r() * W2,
            y = r() * H2;
          c.fillRect(x, y, 2, 2);
        } /* sparkle, no lane dashes */
      }),
      true,
    ));
  }
  function roadBump() {
    if (TX.rbump) return TX.rbump;
    const W2 = 256,
      H2 = 512;
    return (TX.rbump = tex(
      mkCanvas(W2, H2, c => {
        c.fillStyle = '#808080';
        c.fillRect(0, 0, W2, H2);
        const r = rnd(31);
        for (let i = 0; i < 70; i++) {
          const x = r() * W2,
            y = r() * H2,
            rr = 10 + r() * 40,
            g = c.createRadialGradient(x, y, 1, x, y, rr);
          g.addColorStop(0, r() < 0.5 ? 'rgba(170,170,170,.5)' : 'rgba(90,90,90,.5)');
          g.addColorStop(1, 'rgba(128,128,128,0)');
          c.fillStyle = g;
          c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        c.lineCap = 'round';
        for (let k = 0; k < 16; k++) {
          const x0 = W2 * (0.1 + r() * 0.8),
            w = 3 + r() * 2;
          for (const dx of [0, 13 + r() * 3]) {
            c.strokeStyle = 'rgba(40,40,40,.55)';
            c.lineWidth = w;
            c.beginPath();
            let x = x0 + dx;
            c.moveTo(x, 0);
            for (let y = 0; y <= H2; y += 32) {
              x += (r() - 0.5) * 4;
              c.lineTo(x, y);
            }
            c.stroke();
          }
        }
      }),
      true,
    ));
  }
  function iceTex() {
    return (
      TX.ice ||
      (TX.ice = tex(
        mkCanvas(256, 256, (c, w, h) => {
          c.clearRect(0, 0, w, h);
          const r = rnd(41);
          c.fillStyle = '#fff';
          c.beginPath();
          for (let i = 0; i <= 24; i++) {
            const a = (i / 24) * TAU,
              rr = w * (0.36 + r() * 0.1);
            c.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr * 1.15);
          }
          c.fill();
          c.globalCompositeOperation = 'source-atop';
          const g = c.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, '#E8F8FF');
          g.addColorStop(0.5, '#9FD8FF');
          g.addColorStop(1, '#D6F1FF');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.strokeStyle = 'rgba(255,255,255,.85)';
          c.lineWidth = 3;
          for (let i = 0; i < 9; i++) {
            c.beginPath();
            const x = r() * w,
              y = r() * h;
            c.moveTo(x, y);
            c.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90);
            c.stroke();
          }
        }),
      ))
    );
  }
  function curbTex() {
    return (
      TX.curb ||
      (TX.curb = tex(
        mkCanvas(64, 256, (c, w, h) => {
          for (let i = 0; i < 4; i++) {
            c.fillStyle = i % 2 ? '#FFFFFF' : '#E23B4A';
            c.fillRect(0, (i * h) / 4, w, h / 4);
          }
          c.fillStyle = 'rgba(0,0,0,.08)';
          c.fillRect(0, 0, 6, h);
        }),
        true,
      ))
    );
  }
  function snowTex() {
    return (
      TX.snow ||
      (TX.snow = tex(
        mkCanvas(256, 256, (c, w, h) => {
          c.fillStyle = '#f4f7ff';
          c.fillRect(0, 0, w, h);
          const r = rnd(11);
          for (let i = 0; i < 22; i++) {
            const x = r() * w,
              y = r() * h,
              rr = 20 + r() * 60,
              g = c.createRadialGradient(x, y, 1, x, y, rr);
            g.addColorStop(0, r() < 0.55 ? 'rgba(110,135,210,' + '.24' + ')' : 'rgba(255,255,255,.6)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = g;
            c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
          }
          for (let i = 0; i < 2500; i++) {
            c.fillStyle = r() < 0.5 ? 'rgba(130,150,220,.12)' : 'rgba(255,255,255,.9)';
            c.fillRect(r() * w, r() * h, 1.5, 1.5);
          }
        }),
        true,
      ))
    );
  }
  function padTex() {
    return (
      TX.pad ||
      (TX.pad = tex(
        mkCanvas(128, 256, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#FFD24A');
          g.addColorStop(1, '#FF8A1F');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.fillStyle = 'rgba(255,255,255,.95)';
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
      ))
    );
  }
  function checkTex() {
    return (
      TX.chk ||
      (TX.chk = tex(
        mkCanvas(256, 64, (c, w) => {
          const n = 16,
            s = w / n;
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 4; j++) {
              c.fillStyle = (i + j) % 2 ? '#fff' : '#1C1B3A';
              c.fillRect(i * s, j * s, s, s);
            }
        }),
      ))
    );
  }
  function bannerTex() {
    return (
      TX.ban ||
      (TX.ban = tex(
        mkCanvas(1024, 160, (c, w, h) => {
          c.fillStyle = '#1C1B3A';
          c.fillRect(0, 0, w, h);
          const s = 20;
          for (let i = 0; i < w / s; i++)
            for (let j = 0; j < 2; j++)
              if ((i + j) % 2) {
                c.fillStyle = '#fff';
                c.fillRect(i * s, j * s, s, s);
                c.fillRect(i * s, h - 40 + j * s, s, s);
              }
          c.fillStyle = '#F2559A';
          c.fillRect(w * 0.28, 50, w * 0.44, 60);
          c.font = '900 54px Fredoka, ui-rounded,system-ui,sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#fff';
          c.fillText('FINISH', w / 2, 82);
        }),
      ))
    );
  }
  function chevTex() {
    return (
      TX.chev ||
      (TX.chev = tex(
        mkCanvas(256, 128, (c, w, h) => {
          c.fillStyle = '#fff';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#E23B4A';
          c.fillRect(8, 8, w - 16, h - 16);
          c.fillStyle = '#fff';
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
      ))
    );
  }
  function stripeTex(rep) {
    const k = 'str' + (rep || 1);
    if (TX[k]) return TX[k];
    const base =
      TX.str0 ||
      (TX.str0 = mkCanvas(128, 64, (c, w, h) => {
        c.fillStyle = '#FFFFFF';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#E23B4A';
        for (let k2 = -1; k2 < 3; k2++) {
          c.beginPath();
          c.moveTo(k2 * 64, 0);
          c.lineTo(k2 * 64 + 34, 0);
          c.lineTo(k2 * 64 + 34 + 30, h);
          c.lineTo(k2 * 64 + 30, h);
          c.fill();
        }
      }));
    const t2 = tex(base, true);
    t2.repeat.set(rep || 1, 1);
    return (TX[k] = t2);
  }
  function swirlTex(a, b) {
    const k = 'sw' + a + b;
    return (
      TX[k] ||
      (TX[k] = tex(
        mkCanvas(256, 256, (c, w) => {
          c.translate(w / 2, w / 2);
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(0, 0, 126, 0, 7);
          c.fill();
          for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? a : b;
            c.beginPath();
            c.moveTo(0, 0);
            for (let t = 0; t <= 1; t += 0.02) {
              const r = t * 124,
                q = t * 7 + (i * Math.PI) / 3;
              c.lineTo(Math.cos(q) * r, Math.sin(q) * r);
            }
            for (let t = 1; t >= 0; t -= 0.02) {
              const r = t * 124,
                q = t * 7 + (i * Math.PI) / 3 + 0.55;
              c.lineTo(Math.cos(q) * r, Math.sin(q) * r);
            }
            c.fill();
          }
          c.strokeStyle = 'rgba(255,255,255,.6)';
          c.lineWidth = 6;
          c.beginPath();
          c.arc(-30, -40, 60, 3.6, 4.6);
          c.stroke();
        }),
      ))
    );
  }
  function giftTex() {
    return (
      TX.gift ||
      (TX.gift = tex(
        mkCanvas(128, 128, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, '#FF6FB8');
          g.addColorStop(0.5, '#FFD24A');
          g.addColorStop(1, '#5FC8FF');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.fillStyle = 'rgba(255,255,255,.95)';
          c.fillRect(w / 2 - 9, 0, 18, h);
          c.fillRect(0, h / 2 - 9, w, 18);
          c.font = '900 70px Fredoka, ui-rounded,system-ui,sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.lineWidth = 10;
          c.strokeStyle = '#1C1B3A';
          c.strokeText('?', w / 2, h / 2 + 4);
          c.fillStyle = '#fff';
          c.fillText('?', w / 2, h / 2 + 4);
        }),
      ))
    );
  }
  function winTex(seed) {
    const k = 'win' + seed;
    return (
      TX[k] ||
      (TX[k] = tex(
        mkCanvas(128, 128, (c, w, h) => {
          c.fillStyle = '#FFE08A';
          c.fillRect(0, 0, w, h);
          const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.7);
          g.addColorStop(0, '#FFF6C8');
          g.addColorStop(1, '#FFB347');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#5A3A22';
          c.fillRect(w / 2 - 4, 0, 8, h);
          c.fillRect(0, h / 2 - 4, w, 8);
          c.strokeStyle = '#5A3A22';
          c.lineWidth = 10;
          c.strokeRect(0, 0, w, h);
        }),
      ))
    );
  }
  function signTex(txt, bg) {
    const k = 'sg' + txt + bg;
    return (
      TX[k] ||
      (TX[k] = tex(
        mkCanvas(512, 128, (c, w, h) => {
          c.fillStyle = bg;
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#FFD24A';
          c.lineWidth = 10;
          c.strokeRect(5, 5, w - 10, h - 10);
          c.font = '900 76px Fredoka, ui-rounded,system-ui,sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#fff';
          c.fillText(txt, w / 2, h / 2 + 4);
        }),
      ))
    );
  }

  /* roadside models: unit width 1 (x), standing on y = 0, front = +z */
  const PROTO = {};
  const SN = '#F6F9FF',
    SNB = '#DDE6F8';
  function snowCap(L, r, y, h) {
    L.push([new T.ConeGeometry(r, h, 9, 1), M4(0, y, 0, 1), SN]);
  }
  // rounder trees: a cone with soft branch lobes that droop at the hem (smooth shaded, not faceted)
  // rounded, lumpy mountains: radial bumps + soft ridges, smooth shading; sc = how much of the mountain this piece is (1 = whole,.46 = snow cap)
  function mtn(w, h, seed, sc) {
    const g = new T.ConeGeometry(w, h, 22, 8),
      P = g.attributes.position,
      k1 = 2 + (seed % 3),
      k2 = 5 + (seed % 4),
      ph = seed * 1.7;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        rad = Math.hypot(x, z);
      if (rad < 1e-6) continue;
      const a = Math.atan2(z, x),
        t = ((h / 2 - y) / h) * sc,
        f =
          1 +
          0.16 * Math.sin(k1 * a + ph) * t +
          0.07 * Math.sin(k2 * a + ph * 2 + t * 6) +
          0.1 * Math.sqrt(t) * (1 - t);
      P.setXYZ(i, x * f, y + (1 - t) * 0, z * f);
    }
    g.deleteAttribute('normal');
    g.computeVertexNormals();
    return g;
  }
  function mtn2(w, h, seed, rock, snowA) {
    /* soft rounded peaks with ridges and a painted snowline */
    rock =
      {
        '#7A90D0': '#8AA2C8',
        '#5C70B4': '#5E78A6',
        '#6F86CC': '#7590BE',
        '#8194D4': '#8BA2CA',
        '#6A7FC6': '#6C88B4',
        '#8E80C8': '#7F98C2',
        '#5C68A8': '#6480AE',
        '#66589E': '#6A86B2',
        '#4A5696': '#56709E',
      }[rock] || rock;
    snowA = (snowA || 0.56) - 0.17;

    /* more snow, no purple */ const pts = [];
    for (let j = 0; j <= 22; j++) {
      const u = j / 22,
        r = w * Math.pow(1 - Math.pow(u, 1.7), 0.75) * (1 - 0.35 * u);
      pts.push(new T.Vector2(Math.max(r, 0.001), u * h));
    }
    const g = new T.LatheGeometry(pts, 36) /* lighter */,
      P = g.attributes.position,
      ph = seed * 1.7,
      k1 = 3 + (seed % 3),
      k2 = 7 + (seed % 5),
      cR = C3(rock),
      cS = C3('#F4F7FF'),
      cD = C3(rock).multiplyScalar(0.72),
      cl = [];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        a = Math.atan2(z, x),
        u = y / h,
        rid = Math.sin(k2 * a + ph * 2 + u * 3),
        f = 1 + 0.13 * Math.sin(k1 * a + ph) * (1 - u) + 0.07 * rid * Math.sin(u * Math.PI);
      P.setXYZ(i, x * f, y - h / 2 + (rid > 0.6 ? (rid - 0.6) * h * 0.04 : 0), z * f);
      const sl = (snowA || 0.56) + 0.09 * Math.sin(k1 * a * 1.3 + ph) + 0.06 * rid,
        c =
          u > sl
            ? cS
            : u > sl - 0.07
              ? cS.clone().lerp(cR, (sl - u) / 0.07)
              : rid > 0.45
                ? cR.clone().lerp(cS, (rid - 0.45) * 0.9 * Math.max(0, u - 0.15))
                : rid < -0.5
                  ? cD
                  : cR;
      cl.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
  }
  function hill11(w, h, seed) {
    const pts = [];
    for (let j = 0; j <= 12; j++) {
      const u = j / 12;
      pts.push(
        new T.Vector2(
          Math.max(0.001, w * Math.cos((u * Math.PI) / 2) * (1 - 0.15 * u)),
          Math.sin((u * Math.PI) / 2) * h,
        ),
      );
    }
    const g = new T.LatheGeometry(pts, 28),
      P = g.attributes.position,
      ph = seed * 2.3,
      cl = [],
      cS = C3('#EEF3FC'),
      cB = C3('#A9BEE2'),
      cF = C3('#2E5E4A'),
      cF2 = C3('#AFC0DA');
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        a = Math.atan2(z, x),
        u = y / h,
        b = 0.1 * Math.sin(3 * a + ph) + 0.06 * Math.sin(7 * a + ph * 2);
      P.setXYZ(i, x * (1 + b), y * (1 + b * 0.6), z * (1 + b));
      const n = Math.sin(5 * a + ph) * Math.sin(9 * a - ph + u * 4);
      const c = u < 0.55 && n > 0.72 ? cF : u < 0.6 && n > 0.45 ? cF2 : u < 0.2 ? cB.clone().lerp(cS, u * 5) : cS;
      cl.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
  }
  function scal(r, h, lobes, lite) {
    const g = new T.ConeGeometry(r, h, lobes * (lite ? 3 : 4), lite ? 1 : 3),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        rad = Math.hypot(x, z);
      if (rad < 1e-5) continue;
      const a = Math.atan2(z, x),
        lo = Math.cos(lobes * a),
        w = 1 - (y + h / 2) / h,
        f = 1 + 0.14 * lo * w;
      P.setXYZ(i, x * f, y - (w > 0.99 ? h * 0.07 * Math.max(0, lo) : 0), z * f);
    }
    g.deleteAttribute('normal');
    const m = T.BufferGeometryUtils && T.BufferGeometryUtils.mergeVertices ? T.BufferGeometryUtils.mergeVertices(g) : g;
    m.computeVertexNormals();
    return m;
  }
  function proto(k) {
    if (PROTO[k] !== undefined) return PROTO[k];
    const L = [],
      cy = (r, h, seg) => new T.CylinderGeometry(r, r, h, seg || 10),
      sph = (r, a, b) => new T.SphereGeometry(r, a || 12, b || 9),
      box = (x, y, z) => new T.BoxGeometry(x, y, z);
    let emis = null,
      glow = null; // emissive parts get their own mesh; glow = [[x,y,z,size,col]]
    if (/^pine/.test(k)) {
      const v = +k[4] || 1,
        hh = [1.7, 2.1, 1.5][v - 1],
        G1 = ['#1E6E4E', '#24805A', '#1A5F45'][v - 1];
      L.push([cy(0.08, 0.5, 6), M4(0, 0.25, 0, 1), '#6B4226']);
      {
        /* fuller pine: 5 drooping tiers of branch tips, darker inside, snow resting on each tier, a tip */ const GA = [
            '#17603F',
            '#1F7A50',
            '#155A3B',
          ][v - 1],
          GB = ['#2C9462', '#34A66E', '#27885A'][v - 1];
        for (let i = 0; i < 5; i++) {
          const u = i / 4,
            r = 0.58 - u * 0.4,
            y = 0.32 + u * hh * 0.62,
            h = hh * (0.34 - u * 0.08);
          L.push([scal(r, h, 9 - (i >> 1), 1), M4(0, y + h / 2, 0, 1, 1, 1, i * 0.53), i % 2 ? GA : GB]);
          L.push([
            scal(r * 0.62, h * 0.3, 9 - (i >> 1), 1),
            M4(0, y + h * 0.86, 0, 1, 1, 1, i * 0.53 + 0.14),
            i % 2 ? SN : SNB,
          ]);
        }
        L.push([new T.ConeGeometry(0.05, 0.22, 6), M4(0, 0.32 + hh * 0.62 + hh * 0.3, 0, 1), SN]);
      }
    } else if (k === 'bigTree') {
      L.push([cy(0.07, 0.5, 8), M4(0, 0.25, 0, 1), '#6B4226']);
      for (let i = 0; i < 4; i++) {
        const r = 0.5 - i * 0.1,
          y = 0.35 + i * 0.48,
          h = 0.8;
        L.push([scal(r, h, 8), M4(0, y + h / 2, 0, 1, 1, 1, i * 0.3), i % 2 ? '#1E7A50' : '#2A9A64']);
        L.push([scal(r * 0.7, h * 0.35, 8), M4(0, y + h * 0.82, 0, 1, 1, 1, i * 0.3), SN]);
      }
      const st = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          R = i % 2 ? 0.05 : 0.12;
        i ? st.lineTo(Math.cos(a) * R, -Math.sin(a) * R) : st.moveTo(Math.cos(a) * R, -Math.sin(a) * R);
      }
      emis = [[new T.ExtrudeGeometry(st, { depth: 0.04, bevelEnabled: false }), M4(0, 2.45, -0.02, 1), '#FFD24A']];
      glow = [];
      const r2 = rnd(5),
        BL = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
      for (let i = 0; i < 26; i++) {
        const yy = 0.5 + r2() * 1.8,
          rr = (0.5 - ((yy - 0.35) / 2.2) * 0.42) * 0.95,
          a = r2() * TAU;
        glow.push([Math.sin(a) * rr, yy, Math.cos(a) * rr, 0.14, BL[i % 4]]);
      }
      glow.push([0, 2.45, 0, 0.5, '#FFE27A']);
    } else if (/^house|^shop/.test(k)) {
      const shop = k[0] === 's',
        w = 1,
        d = 0.7,
        h = shop ? 0.62 : 0.5,
        wall =
          {
            houseR: '#C8493F',
            houseT: '#3E8E8A',
            houseC: '#E9D8B4',
            houseP: '#E58AA8',
            shopToy: '#4E6FD0',
            shopCocoa: '#7A4A2E',
            shopSweet: '#E06A9A',
          }[k] || '#C8493F';
      L.push([box(w, h, d), M4(0, h / 2, 0, 1), wall]);
      L.push([box(w * 1.02, 0.04, d * 1.02), M4(0, 0.02, 0, 1), '#8A6A50']);
      {
        /* detail: stone base, corner posts, timber beams, window frames + shutters + snowy sills, door frame + wreath, icicles */ const trimC =
            {
              houseR: '#F4E9D8',
              houseT: '#FFF4E0',
              houseC: '#5B2F1B',
              houseP: '#FFF4E0',
              shopToy: '#FFF4E0',
              shopCocoa: '#FFE7C4',
              shopSweet: '#FFF4E0',
            }[k] || '#F4E9D8',
          beam = '#5A3420';
        L.push([box(w * 1.03, 0.08, d * 1.03), M4(0, 0.04, 0, 1), '#8E93A6']);
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            L.push([box(0.05, h, 0.05), M4(sx * (w / 2 - 0.01), h / 2, sz * (d / 2 - 0.01), 1), trimC]);
        L.push([box(w * 1.0, 0.035, 0.02), M4(0, h * 0.56, d / 2 + 0.006, 1), beam]);
        L.push([box(w * 1.0, 0.035, 0.02), M4(0, h - 0.02, d / 2 + 0.006, 1), beam]);
        const wn2 = shop
          ? [[0.12, 0.3, 0.36, 0.22]]
          : [
              [-0.28, 0.26, 0.2, 0.16],
              [0.28, 0.26, 0.2, 0.16],
            ];
        for (const [x, y, ww, hh] of wn2) {
          L.push([box(ww + 0.05, hh + 0.05, 0.015), M4(x, y, d / 2 + 0.004, 1), trimC]);
          L.push([box(ww + 0.08, 0.025, 0.06), M4(x, y - hh / 2 - 0.03, d / 2 + 0.03, 1), trimC]);
          L.push([box(ww + 0.08, 0.02, 0.06), M4(x, y - hh / 2 - 0.012, d / 2 + 0.03, 1), SN]);
          if (!shop)
            for (const sx of [-1, 1])
              L.push([
                box(0.06, hh + 0.02, 0.012),
                M4(x + sx * (ww / 2 + 0.06), y, d / 2 + 0.008, 1),
                ['#2E5A3A', '#7A2E3A', '#3D4A6A', '#2E5A3A'][(x > 0 ? 1 : 0) + (k.length % 3)],
              ]);
        }
        const dx = shop ? -0.32 : 0;
        L.push([box(0.22, 0.34, 0.012), M4(dx, 0.17, d / 2 + 0.003, 1), trimC]);
        L.push([new T.TorusGeometry(0.045, 0.016, 6, 12), M4(dx, 0.25, d / 2 + 0.022, 1), '#2E8A50']);
        L.push([sph(0.014), M4(dx, 0.21, d / 2 + 0.03, 1), '#E23B4A']);
        for (let i = 0; i < 9; i++) {
          const x = -w / 2 + 0.06 + (i * (w - 0.12)) / 8,
            ln = 0.04 + ((i * 37) % 5) * 0.012;
          L.push([
            new T.ConeGeometry(0.012, ln, 5),
            M4(x, h - ln / 2 + 0.005, d / 2 + 0.07, 1, 1, 1, 0, Math.PI),
            '#E8F4FF',
          ]);
        }
      }
      // roof: two slabs + snow
      const rw = d * 0.62,
        ry = h + rw * 0.38;
      for (const sd of [-1, 1]) {
        L.push([box(w * 1.1, 0.05, rw * 1.05), M4(0, ry, sd * d * 0.25, 1, 1, 1, 0, sd * 0.72), '#6A3B2E']);
        L.push([box(w * 1.12, 0.05, rw * 1.02), M4(0, ry + 0.045, sd * d * 0.25, 1, 1, 1, 0, sd * 0.72), SN]);
      }
      L.push([box(0.1, 0.26, 0.1), M4(w * 0.3, h + 0.36, -d * 0.1, 1), '#8A5040']);
      L.push([box(0.12, 0.04, 0.12), M4(w * 0.3, h + 0.5, -d * 0.1, 1), SN]);
      L.push([box(0.16, 0.3, 0.02), M4(shop ? -0.32 : 0, 0.15, d / 2 + 0.005, 1), '#5A3420']);
      if (shop) {
        for (let i = 0; i < 6; i++)
          L.push([
            box(w / 6, 0.03, 0.2),
            M4(-w / 2 + w / 12 + (i * w) / 6, h * 0.78, d / 2 + 0.09, 1, 1, 1, 0, 0.5),
            i % 2 ? '#fff' : { shopToy: '#E23B4A', shopCocoa: '#3DA06A', shopSweet: '#FF5FA8' }[k],
          ]);
      }
      emis = [];
      const wn = shop
        ? [[0.12, 0.3, 0.36, 0.22]]
        : [
            [-0.28, 0.26, 0.2, 0.16],
            [0.28, 0.26, 0.2, 0.16],
          ];
      for (const [x, y, ww, hh] of wn) emis.push([box(ww, hh, 0.02), M4(x, y, d / 2 + 0.006, 1), '#FFD98A']);
      emis.push([box(0.14, 0.12, 0.02), M4(-0.3, h * 0.55, -d / 2 - 0.006, 1), '#FFD98A']);
      if (shop) {
        const tx = { shopToy: 'TOYS', shopCocoa: 'COCOA', shopSweet: 'SWEETS' }[k];
        PROTO[k + 'S'] = { tex: signTex(tx, wall), w: 0.62, h: 0.15, y: h + 0.12, z: d / 2 + 0.06 };
      }
      glow = [[0, h + 0.02, d / 2 + 0.1, 0.5, '#FFD98A']];
    } else if (k === 'lamp') {
      L.push([cy(0.04, 1.0, 8), M4(0, 0.5, 0, 1), '#2C2C44']);
      L.push([cy(0.07, 0.08, 8), M4(0, 0.04, 0, 1), '#2C2C44']);
      L.push([box(0.16, 0.04, 0.16), M4(0, 1.02, 0, 1), '#2C2C44']);
      L.push([new T.ConeGeometry(0.13, 0.1, 4), M4(0, 1.2, 0, 1, 1, 1, Math.PI / 4), '#2C2C44']);
      L.push([new T.ConeGeometry(0.12, 0.06, 4), M4(0, 1.24, 0, 1, 1, 1, Math.PI / 4), SN]);
      L.push([new T.TorusGeometry(0.12, 0.025, 6, 14), M4(0, 0.86, 0, 1, 1, 1, 0, 0, 0), '#2E8A50']);
      L.push([sph(0.035), M4(0, 0.76, 0.02, 1), '#E23B4A']);
      emis = [[box(0.12, 0.14, 0.12), M4(0, 1.1, 0, 1), '#FFE3A0']];
      glow = [[0, 1.1, 0, 1.1, '#FFD98A']];
    } else if (/^lolly/.test(k)) {
      const v = +k[5] || 1;
      L.push([cy(0.02, 0.9, 6), M4(0, 0.45, 0, 1), '#F4F4F4']);
      PROTO[k + 'D'] = {
        tex: swirlTex(['#FF4F7B', '#3DA06A', '#8A5CF0'][v - 1], ['#FFD24A', '#FF8FC8', '#5FC8FF'][v - 1]),
        r: 0.42,
        y: 1.25,
      };
    } else if (k === 'gum') {
      const C = ['#FF4F7B', '#3DD68C', '#FFC83D', '#8A5CF0', '#5FC8FF'];
      const r2 = rnd(3);
      for (let i = 0; i < 5; i++) {
        const g = new T.SphereGeometry(0.2, 14, 10, 0, TAU, 0, Math.PI * 0.55);
        L.push([g, M4((r2() - 0.5) * 0.7, 0, (r2() - 0.5) * 0.5, 1, 1.15, 1), C[i]]);
      }
    } else if (k === 'gcane' || k === 'cane') {
      PROTO[k] = { cane: 1, h: k === 'cane' ? 1.1 : 3.4 };
      return PROTO[k];
    } else if (k === 'rock') {
      L.push([new T.DodecahedronGeometry(0.45, 0), M4(0, 0.2, 0, 1, 0.7, 0.9), '#8E9AB8']);
      L.push([new T.DodecahedronGeometry(0.36, 0), M4(0.05, 0.42, 0, 1, 0.35, 0.8), SN]);
    } else if (k === 'snowman') {
      L.push([sph(0.42, 14, 10), M4(0, 0.38, 0, 1), SN]);
      L.push([sph(0.3, 14, 10), M4(0, 0.95, 0, 1), SN]);
      L.push([sph(0.21, 14, 10), M4(0, 1.38, 0, 1), SN]);
      L.push([new T.ConeGeometry(0.04, 0.2, 8), M4(0, 1.38, 0.27, 1, 1, 1, 0, Math.PI / 2), '#FF8A1F']);
      for (const x of [-0.07, 0.07]) L.push([sph(0.03), M4(x, 1.45, 0.18, 1), '#1C1B3A']);
      for (let i = 0; i < 3; i++)
        L.push([sph(0.035), M4(0, 0.82 + i * 0.12, 0.28 - Math.abs(i - 1) * 0.02, 1), '#1C1B3A']);
      L.push([cy(0.16, 0.04, 14), M4(0, 1.55, 0, 1), '#1C1B3A']);
      L.push([cy(0.11, 0.22, 14), M4(0, 1.68, 0, 1), '#1C1B3A']);
      L.push([cy(0.115, 0.05, 14), M4(0, 1.6, 0, 1), '#E23B4A']);
      L.push([new T.TorusGeometry(0.2, 0.06, 8, 18), M4(0, 1.2, 0, 1, 1, 1, 0, Math.PI / 2), '#E23B4A']);
      L.push([box(0.1, 0.3, 0.04), M4(0.1, 1.05, 0.24, 1, 1, 1, 0, 0.2), '#E23B4A']);
      for (const s of [-1, 1]) L.push([cy(0.02, 0.6, 5), M4(s * 0.45, 1.05, 0, 1, 1, 1, 0, 0, s * 1.0), '#6B4226']);
    } else if (k === 'gifts') {
      const C = [
        ['#E23B4A', '#FFD24A'],
        ['#3DA06A', '#fff'],
        ['#4E6FD0', '#FF8FC8'],
      ];
      [
        [0, 0, 0.5],
        [0.35, 0, 0.36],
        [0.1, 0.5, 0.34],
      ].forEach(([x, y, s], i) => {
        L.push([box(s, s, s), M4(x - 0.15, y + s / 2, 0, 1, 1, 1, i * 0.5), C[i][0]]);
        L.push([box(s * 1.02, s * 1.02, s * 0.2), M4(x - 0.15, y + s / 2, 0, 1, 1, 1, i * 0.5), C[i][1]]);
        L.push([box(s * 0.2, s * 1.02, s * 1.02), M4(x - 0.15, y + s / 2, 0, 1, 1, 1, i * 0.5), C[i][1]]);
      });
    } else if (k === 'chevR' || k === 'chevL') {
      L.push([cy(0.03, 0.5, 6), M4(-0.4, 0.25, 0, 1), '#3A3A50']);
      L.push([cy(0.03, 0.5, 6), M4(0.4, 0.25, 0, 1), '#3A3A50']);
      PROTO[k + 'S'] = { tex: chevTex(), w: 1, h: 0.5, y: 0.72, z: 0.03, flip: k === 'chevL' };
    } else {
      PROTO[k] = null;
      return null;
    }
    const g = mergeGeos(L);
    g.computeBoundingBox();
    const out = { g, emis: emis && emis.length ? mergeGeos(emis) : null, glow };
    PROTO[k] = out;
    return out;
  }
  function caneGeo(h) {
    const k = 'caneG' + h;
    if (TX[k]) return TX[k];
    const r = h * 0.055,
      hook = h * 0.17;
    const path = new T.CurvePath();
    path.add(new T.LineCurve3(new T.Vector3(0, 0, 0), new T.Vector3(0, h - hook, 0)));
    path.add(
      new T.QuadraticBezierCurve3(
        new T.Vector3(0, h - hook, 0),
        new T.Vector3(0, h + hook * 0.9, 0),
        new T.Vector3(hook * 1.6, h - hook * 0.4, 0),
      ),
    );
    const g = new T.TubeGeometry(path, 40, r, 10, false);
    return (TX[k] = g);
  }

  /* build the world for this track */
  let W = null;
  function disposeWorld() {
    if (!W) return;
    scene.remove(W.root);
    W.root.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && !o.material.userData.keep) [].concat(o.material).forEach(m => m.dispose());
    });
    W = null;
  }
  function buildWorld(G, X) {
    disposeWorld();
    const TR = centre(G, X),
      root = new T.Group(),
      N = G.N,
      segs = G.segs;
    W = { key: G.N + ':' + G.LEN, TR, root, sky: null };
    scene.add(root);
    // night sky: deep blue, stars, moon; light fog only far away
    const DK = !!V.dusk,
      SD = new T.Vector3(0.62, 0.1, 0.78).normalize();
    W.sunDir = SD;
    const fogCol = new T.Color(DK ? '#C8D7F1' : '#8FA3D4');
    scene.fog = new T.Fog(fogCol, DK ? 230 : 150, DK ? 700 : 520);
    /* clearer distance */ scene.background = fogCol.clone();
    {
      const g = new T.SphereGeometry(1500, 24, 16),
        c = [],
        p = g.attributes.position,
        a = C3('#0d1640'),
        b = C3('#24387A'),
        d = C3('#8FA3D4');
      const dv = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / 1500,
          q = new T.Color();
        if (DK) {
          dv.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
          const near = Math.max(0, dv.dot(SD)),
            hz = C3('#F6CDBB').lerp(C3('#FF9E5A'), Math.pow(near, 1.6)),
            mid = C3('#66A0E8'),
            top = C3('#2452B4');
          /* deeper sky */ /* bluer */ /* warm horizon, clear blue sky */ if (y < 0.02)
            q.copy(hz).lerp(C3('#D9E3F6'), Math.min(1, (0.02 - y) / 0.1));
          else if (y < 0.25) q.copy(hz).lerp(mid, (y - 0.02) / 0.23);
          else q.copy(mid).lerp(top, Math.min(1, (y - 0.25) / 0.5));
          c.push(q.r, q.g, q.b);
          continue;
        }
        if (y > 0.12) q.copy(b).lerp(a, Math.min(1, (y - 0.12) / 0.5));
        else q.copy(d).lerp(b, Math.max(0, (y + 0.02) / 0.14));
        c.push(q.r, q.g, q.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      const s = new T.Mesh(
        g,
        new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }),
      );
      s.renderOrder = -20;
      s.frustumCulled = false;
      const sg = new T.BufferGeometry(),
        sp = [],
        ss = [];
      const r = rnd(5);
      for (let i = 0; i < 700; i++) {
        const u = r() * TAU,
          v = 0.08 + r() * 0.9,
          R = 1400;
        sp.push(Math.cos(u) * Math.cos(v) * R, Math.sin(v) * R, Math.sin(u) * Math.cos(v) * R);
      }
      sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
      const st = new T.Points(
        sg,
        new T.PointsMaterial({
          color: 0xffffff,
          size: 2.2,
          sizeAttenuation: false,
          fog: false,
          transparent: true,
          opacity: DK ? 0.3 : 0.85,
          depthWrite: false,
        }),
      );
      st.renderOrder = -19;
      st.frustumCulled = false;
      s.add(st);
      const moon = new T.Mesh(
        new T.CircleGeometry(DK ? 85 : 60, 40),
        new T.MeshBasicMaterial({ color: DK ? 0xfff0c8 : 0xfff6d8, fog: false }),
      );
      if (DK) moon.position.copy(SD).multiplyScalar(1350);
      else moon.position.set(500, 620, 1100);
      moon.lookAt(0, 0, 0);
      s.add(moon);
      const mg = new T.Sprite(
        new T.SpriteMaterial({
          map: glowTex(),
          color: DK ? 0xffc27a : 0xfff0c0,
          transparent: true,
          opacity: DK ? 0.8 : 0.55,
          fog: false,
          depthWrite: false,
        }),
      );
      mg.scale.set(DK ? 700 : 420, DK ? 700 : 420, 1);
      mg.position.copy(moon.position).multiplyScalar(0.99);
      s.add(mg);
      W.sky = s;
      root.add(s);
    }
    // mountains far around the course (snowy purple-blue peaks) + a lit castle on a ridge
    {
      let cx = 0,
        cz = 0;
      for (let i = 0; i < N; i++) {
        cx += TR.px[i];
        cz += TR.pz[i];
      }
      cx /= N;
      cz /= N;
      let R0 = 0;
      for (let i = 0; i < N; i++) R0 = Math.max(R0, Math.hypot(TR.px[i] - cx, TR.pz[i] - cz));
      const L = [],
        r = rnd(17);
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 40; i++) {
          const a = ((i + k * 0.5) / 40) * TAU + r() * 0.08,
            R = R0 + 420 + k * 260 + r() * 120,
            h = (k ? 170 : 110) + r() * 120,
            w = h * (0.75 + r() * 0.35),
            x = cx + Math.cos(a) * R,
            z = cz + Math.sin(a) * R,
            ry = r() * 3;
          const sd = i * 7 + k * 3;
          if (i % 5 === 2) {
            const x2 = x + Math.cos(a + 1.6) * w * 0.8,
              z2 = z + Math.sin(a + 1.6) * w * 0.8;
            L.push([
              mtn2(w * 0.7, h * 0.75, sd + 1, DK ? '#7A90D0' : '#5C68A8', 0.5),
              M4(x2, h * 0.375 - 20, z2, 1, 1, 1, ry + 1),
              null,
            ]);
          }
          L.push([
            mtn2(
              w,
              h,
              sd,
              DK
                ? k
                  ? '#5C70B4'
                  : ['#6F86CC', '#8194D4', '#6A7FC6', '#8E80C8'][i % 4]
                : k
                  ? '#4A5696'
                  : i % 3
                    ? '#5C68A8'
                    : '#66589E',
              k ? 0.5 : 0.58,
            ),
            M4(x, h / 2 - 20, z, 1, 1, 1, ry),
            null,
          ]);
        }
      const m = new T.Mesh(mergeGeos(L), new T.MeshLambertMaterial({ vertexColors: true, fog: false }) /* smooth */);
      root.add(m);
      {
        const H2 = [],
          r2 = rnd(29);
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * TAU + r2() * 0.05,
            R = R0 + 170 + r2() * 150,
            h = 28 + r2() * 40,
            w = h * (2.2 + r2() * 1.1);
          H2.push([
            hill11(w, h, i * 5 + 1),
            M4(cx + Math.cos(a) * R, -6, cz + Math.sin(a) * R, 1, 1, 1, r2() * 3),
            null,
          ]);
        }
        const hm = new T.Mesh(mergeGeos(H2), new T.MeshLambertMaterial({ vertexColors: true }));
        root.add(hm);
      } /* foothills in front of the peaks: layered depth */
    }
    const hw = TR.hw,
      lim = i => Math.min(16, Math.max(1.4, TR.room[i] || 16));
    // road
    const road = new T.Mesh(
      ribbon(TR, -1, 1, { cols: 2, vlen: 14, uw: 1 }),
      new T.MeshStandardMaterial({
        map: roadTex(),
        bumpMap: roadBump(),
        bumpScale: 2.6,
        roughness: 0.6,
        color: 0x93aadc,
      }) /* deeper blue lane */ /* deeper */ /* lane stands out from the white banks */,
    );
    road.receiveShadow = true;
    root.add(road);
    // candy-stripe edges
    for (const sd of [-1, 1]) {
      const m = new T.Mesh(
        ribbon(TR, sd * 1.0, sd * 1.12, { cols: 2, vlen: 2.0, up: 0.03 }),
        new T.MeshStandardMaterial({ map: curbTex(), roughness: 0.5 }),
      );
      m.receiveShadow = true;
      root.add(m);
    }
    // soft snow banks: rise to ~.55 m just outside the stripes, then roll down to the open snow
    const bankUp = (i, x) => {
      const ax = Math.abs(x);
      if (ax <= 1.12) return 0.03;
      if (ax <= 1.3) return 0.03 + Math.sin((((ax - 1.12) / 0.18) * Math.PI) / 2) * K.bankH;
      return (
        Math.max(0.12, K.bankH * Math.exp(-(ax - 1.3) * 2.2)) + Math.min(2.4, ax - 1.6 > 0 ? (ax - 1.6) * 0.35 : 0)
      );
    };
    W.groundUp = bankUp;
    {
      const sm = new T.MeshStandardMaterial({ map: snowTex(), roughness: 0.92, color: 0xffffff });
      for (const sd of [-1, 1]) {
        for (const g of [
          ribbon(TR, sd * 1.12, sd * 1.5, { cols: 7, vlen: 6, uw: 1, up: (i, x) => bankUp(i, x) }),
          ribbon(TR, sd * 1.5, sd * 16, { cols: 12, vlen: 10, uw: 6, lim, up: (i, x) => bankUp(i, x) }),
        ]) {
          const m = new T.Mesh(g, sm);
          m.receiveShadow = true;
          root.add(m);
        }
      }
    }
    // a few low drift ridges along the banks: dots of colour lights like the flat picture (every 4 segments)
    {
      const BL = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
      const pos = [],
        col = [];
      const o = tmpAt();
      for (let i = 0; i < N; i += 4)
        for (const sd of [-1, 1]) {
          atI(TR, i, sd * 1.2, o, bankUp(i, 1.2) + 0.14);
          pos.push(o.p.x, o.p.y, o.p.z);
          const c = C3(BL[(i / 4) % 4]);
          col.push(c.r, c.g, c.b);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const p = new T.Points(
        g,
        new T.PointsMaterial({
          size: 0.5,
          map: glowTex(),
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      root.add(p);
    }
    // start line + finish gantry
    const o = tmpAt(),
      o2 = tmpAt();
    for (let i = 0; i < N; i++) {
      const s = segs[i];
      if (!s.line) continue;
      const g = ribbonPart(TR, i, i + 3, -1, 1, 0.035);
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: checkTex(), roughness: 0.6 }));
      root.add(m);
      atI(TR, i, 0, o, 0);
      const grp = new T.Group();
      grp.position.copy(o.p);
      grp.rotation.y = o.h;
      root.add(grp);
      const pw = hw * 1.2,
        hh = hw * 0.95;
      for (const sd of [-1, 1]) {
        const p = new T.Mesh(new T.BoxGeometry(0.35, hh, 0.35), std(C3('#1C1B3A')));
        p.position.set(sd * pw, hh / 2, 0);
        p.castShadow = true;
        grp.add(p);
      }
      const b = new T.Mesh(new T.BoxGeometry(pw * 2 + 0.4, hh * 0.22, 0.3), [
        std(C3('#1C1B3A')),
        std(C3('#1C1B3A')),
        std(C3('#1C1B3A')),
        std(C3('#1C1B3A')),
        new T.MeshStandardMaterial({ map: bannerTex(), roughness: 0.6 }),
        new T.MeshStandardMaterial({ map: bannerTex(), roughness: 0.6 }),
      ]);
      b.position.set(0, hh, 0);
      grp.add(b);
    }
    // garland arches + candy cane arches
    {
      const tube = new T.TubeGeometry(
        new T.CatmullRomCurve3([
          new T.Vector3(-1.2, 0, 0),
          new T.Vector3(-1.22, 0.55, 0),
          new T.Vector3(-0.8, 1.0, 0),
          new T.Vector3(0, 1.12, 0),
          new T.Vector3(0.8, 1.0, 0),
          new T.Vector3(1.22, 0.55, 0),
          new T.Vector3(1.2, 0, 0),
        ]),
        60,
        0.07,
        10,
        false,
      );
      const ca = new T.Mesh(tube, new T.MeshStandardMaterial({ map: stripeTex(18), roughness: 0.35 }));
      const gar = [];
      const curve = new T.QuadraticBezierCurve3(
        new T.Vector3(-1.2, 0.85, 0),
        new T.Vector3(0, 1.08, 0),
        new T.Vector3(1.2, 0.85, 0),
      );
      const gt = new T.TubeGeometry(curve, 30, 0.05, 6, false);
      const BL = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
      for (let i = 0; i < N; i++) {
        const a = segs[i].arch;
        if (!a) continue;
        atI(TR, i, 0, o, 0);
        const grp = new T.Group();
        grp.position.copy(o.p);
        grp.rotation.y = o.h;
        grp.scale.setScalar(hw);
        root.add(grp);
        if (a === 2) {
          const m = ca.clone();
          grp.add(m);
          const bow = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), std(C3('#1F7A4A')));
          bow.position.set(-0.1, 1.14, 0);
          bow.scale.set(1, 0.5, 0.5);
          grp.add(bow);
          const bow2 = bow.clone();
          bow2.position.x = 0.1;
          grp.add(bow2);
          const kn = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), std(C3('#E23B4A')));
          kn.position.set(0, 1.14, 0);
          grp.add(kn);
        } else {
          for (const sd of [-1, 1]) {
            const p = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 0.9, 8), std(C3('#E23B4A')));
            p.position.set(sd * 1.2, 0.45, 0);
            grp.add(p);
            const cap = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), std(C3('#FFD24A')));
            cap.position.set(sd * 1.2, 0.92, 0);
            grp.add(cap);
          }
          grp.add(new T.Mesh(gt, std(C3('#2A8A50'), { roughness: 0.9 })));
          for (let k = 0; k <= 14; k++) {
            const q = curve.getPoint(k / 14);
            gar.push([q.x, q.y - 0.05, q.z, BL[k % 4], grp]);
          }
        }
      }
      if (gar.length) {
        const pos = [],
          col = [],
          v = new T.Vector3();
        for (const [x, y, z, c, grp] of gar) {
          grp.updateMatrixWorld(true);
          v.set(x, y, z).applyMatrix4(grp.matrixWorld);
          pos.push(v.x, v.y, v.z);
          const q = C3(c);
          col.push(q.r, q.g, q.b);
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        root.add(
          new T.Points(
            g,
            new T.PointsMaterial({
              size: 0.55,
              map: glowTex(),
              vertexColors: true,
              transparent: true,
              depthWrite: false,
              blending: T.AdditiveBlending,
            }),
          ),
        );
      }
    }
    // dash pads
    {
      const L = [];
      for (let i = 0; i < N; i++) {
        const s = segs[i];
        if (s.pad === undefined || segs[(i - 1 + N) % N].pad === s.pad) continue;
        L.push(ribbonPart(TR, i, i + 4, s.pad - 0.17, s.pad + 0.17, 0.045));
      }
      for (const g of L) {
        const m = new T.Mesh(
          g,
          new T.MeshStandardMaterial({ map: padTex(), roughness: 0.4, emissive: 0xff8a1f, emissiveIntensity: 0.25 }),
        );
        root.add(m);
      }
    }
    {
      const im = new T.MeshStandardMaterial({
        map: iceTex(),
        transparent: true,
        roughness: 0.06,
        metalness: 0.15,
        emissive: 0x6fb8ff,
        emissiveIntensity: 0.12,
        depthWrite: false,
      });
      W.ice = [];
      for (let i = 30; i < N - 10; i += 97) {
        let ok = true;
        for (let k = 0; k < 8; k++) {
          const q = segs[(i + k) % N];
          if (q.pad !== undefined || q.ramp || q.line) ok = false;
        }
        if (!ok) continue;
        const x = (((i * 7) % 5) - 2) * 0.25;
        const m = new T.Mesh(ribbonPart(TR, i, i + 8, x - 0.42, x + 0.42, 0.04), im);
        m.renderOrder = 1;
        root.add(m);
        W.ice.push({ i, x });
      }
    }
    {
      const rm = new T.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.6 }),
        sm2 = new T.MeshStandardMaterial({ map: stripeTex(6), roughness: 0.4 }),
        ar = new T.MeshStandardMaterial({
          map: chevTex(),
          roughness: 0.5,
          emissive: 0xff4060,
          emissiveIntensity: 0.15,
        }); /* snow kicker ramps */
      for (let i = 0; i < N; i++) {
        if (!segs[i].ramp) continue;
        atI(TR, i, 0, o, 0);
        const grp = new T.Group();
        grp.position.copy(o.p);
        grp.rotation.y = o.h;
        root.add(grp);
        const wd = hw * 1.7,
          ln = 1.8,
          ht = 0.5;
        (W.ramps = W.ramps || []).push({ g: grp, p: o.p.clone(), h: o.h, wd, ln, ht });
        const sh = new T.Shape();
        sh.moveTo(0, 0);
        sh.quadraticCurveTo(ln * 0.7, ht * 0.15, ln, ht);
        sh.lineTo(ln, 0);
        sh.lineTo(0, 0);
        const eg = new T.ExtrudeGeometry(sh, { depth: wd, bevelEnabled: false, curveSegments: 10 });
        eg.rotateY(-Math.PI / 2);
        eg.translate(wd / 2, 0, 0);
        const k = new T.Mesh(eg, rm);
        k.castShadow = k.receiveShadow = true;
        grp.add(k);
        for (const sd of [-1, 1]) {
          const e = new T.Mesh(new T.BoxGeometry(0.12, ht + 0.08, ln), sm2);
          e.position.set(sd * (wd / 2 + 0.02), (ht + 0.08) / 2 - 0.04, ln / 2);
          e.castShadow = true;
          grp.add(e);
        }
        const face = new T.Mesh(new T.PlaneGeometry(wd * 0.7, ht * 0.7), ar);
        face.position.set(0, ht * 0.45, ln + 0.01);
        grp.add(face);
        for (const sd of [-1, 1]) {
          const fl = new T.Mesh(new T.ConeGeometry(0.16, 0.5, 4), std(C3(sd < 0 ? '#FF4F7B' : '#3DD68C')));
          fl.position.set(sd * (wd / 2 + 0.25), 0.3, ln * 0.8);
          grp.add(fl);
        }
      }
    }
    {
      /* a road surface for each part of the course */ const SN11 = true;
      const ZN = [
        [0, 150, 'cob'],
        [150, 420, 'ice'],
        [420, 560, 'candy'],
        [560, 700, 'cob'],
        [700, 990, 'ice'],
        [990, N, 'cob'],
      ];
      for (const [a, b, z] of ZN) {
        if (a >= N) continue;
        const b2 = Math.min(b, N),
          n = b2 - a,
          base = z === 'cob' ? cobbleTex() : z === 'ice' ? snowRoadTex() : candyRoadTex(),
          t2 = base.clone();
        t2.needsUpdate = true;
        t2.repeat.set(z === 'cob' ? 3 : 1, n / (z === 'cob' ? 4 : 14));
        const m = new T.Mesh(
          ribbonPart(TR, a, b2, -1, 1, 0.012),
          new T.MeshStandardMaterial({
            map: t2,
            roughness: z === 'ice' ? (SN11 ? 0.7 : 0.12) : z === 'candy' ? 0.35 : 0.75,
            metalness: z === 'ice' && !SN11 ? 0.15 : 0,
            envMapIntensity: z === 'ice' && !SN11 ? 1.2 : 0.6,
            bumpMap: z === 'cob' ? t2 : null,
            bumpScale: z === 'cob' ? 3 : 0,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            side: T.DoubleSide,
          }),
        );
        m.receiveShadow = true;
        root.add(m);
      }
    }
    buildExtras6(G, X, TR, root); /* sky life, zone curbs, start crowd */
    {
      /* red-and-white marker poles with little flags along both edges: the lane reads far ahead */ const PL = [];
      for (let i = 0; i < N; i += 5) {
        if (segs[i].line || segs[(i + 1) % N].line || segs[i].ramp || (i >= 6 && i <= 44)) continue;
        for (const sd of [-1, 1]) {
          if ((TR.room[i] || 9) < 1.4) continue;
          atI(TR, i, sd * 1.16, o, W.groundUp ? W.groundUp(i, 1.16) - 0.03 : 0);
          PL.push([o.p.clone(), o.h, sd, i]);
        }
      }
      if (PL.length) {
        const L = [];
        for (let k = 0; k < 5; k++)
          L.push([
            new T.CylinderGeometry(0.028, 0.028, 0.2, 8),
            M4(0, 0.1 + k * 0.2, 0, 1),
            k % 2 ? '#FFFFFF' : '#E23B4A',
          ]);
        L.push([new T.SphereGeometry(0.045, 10, 8), M4(0, 1.02, 0, 1), '#FFFFFF']);
        const fg = new T.BufferGeometry();
        fg.setAttribute('position', new T.Float32BufferAttribute([0, 0.98, 0, 0, 0.78, 0, 0.28, 0.88, -0.04], 3));
        fg.computeVertexNormals();
        L.push([fg, new T.Matrix4(), '#FF4F7B']);
        const g = mergeGeos(L),
          m = new T.InstancedMesh(
            g,
            new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide }),
            PL.length,
          ),
          Mx = new T.Matrix4(),
          q = new T.Quaternion(),
          e = new T.Euler(),
          s1 = new T.Vector3(1, 1, 1),
          FC = ['#FF4F7B', '#4FA3FF', '#FFC83D', '#3DD68C'];
        PL.forEach(([p, h, sd, i], n) => {
          e.set(0, h + (sd > 0 ? Math.PI : 0) + 0.4, 0);
          q.setFromEuler(e);
          Mx.compose(p, q, s1);
          m.setMatrixAt(n, Mx);
          m.setColorAt(n, C3('#FFFFFF'));
        });
        m.castShadow = true;
        root.add(m);
      }
    }
    buildMarks(G, X, TR, root); /* landmarks */
    // village sledders: slower riders near the road edges so there is always someone ahead to pass (3D only, no effect on the race)
    W.traffic = [];
    {
      const S = sledGeo(),
        wm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
        rm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5 }),
        CL = ['#E23B4A', '#3DA06A', '#4E6FD0', '#8A5CF0', '#FF8A3D', '#2BB3C0'],
        SKN = ['#F2C3A0', '#C68E62', '#8A5A3C'];
      const NT = 16;
      /* twice as many: always someone ahead */ for (let n = 0; n < NT; n++) {
        const g = new T.Group();
        g.scale.setScalar(K.sledS || 1);
        g.add(new T.Mesh(S.wood, wm));
        g.add(new T.Mesh(S.red, rm));
        const col = CL[n % 6],
          cm = std(C3(col));
        {
          const Y = S.seatY,
            skin = std(C3(SKN[n % 3])),
            hatC = C3(CL[(n + 2 + ((n >> 2) % 3)) % 6]),
            soft = std(hatC),
            hairM = std(C3(['#4A2E22', '#1E1A1C', '#B5622E', '#7A4A2A', '#D9A860'][n % 5])),
            pants = std(C3(['#2F3A56', '#43344F', '#3C4A3E'][n % 3])),
            dark = std(C3('#2A2D3A')),
            white = std(C3('#FFFFFF'));
          const put = (geo, m, x, y, z, rx, ry, rz, sx, sy, sz) => {
            const o = new T.Mesh(geo, m);
            o.position.set(x, Y + y, z);
            o.rotation.set(rx || 0, ry || 0, rz || 0);
            if (sx) o.scale.set(sx, sy, sz);
            g.add(o);
            return o;
          };
          put(new T.CapsuleGeometry(0.15, 0.17, 5, 14), cm, 0, 0.26, -0.12, -0.1, 0, 0, 1.12, 1, 0.92);
          put(new T.TorusGeometry(0.115, 0.05, 8, 18), soft, 0, 0.45, -0.1, Math.PI / 2 - 0.1);
          put(new T.CapsuleGeometry(0.045, 0.2, 4, 8), soft, 0.09, 0.3, -0.27, -0.18, 0, -0.12, 1, 1, 0.6);
          put(new T.SphereGeometry(0.215, 22, 16), skin, 0, 0.68, -0.08, 0, 0, 0, 1, 0.97, 0.97);
          put(new T.SphereGeometry(0.226, 22, 14, 0, TAU, 0, Math.PI * 0.7), hairM, 0, 0.675, -0.095, -0.42);
          if (n % 2) put(new T.CapsuleGeometry(0.07, 0.15, 5, 10), hairM, 0, 0.48, -0.27, 0.25, 0, 0, 1, 1, 0.7);
          put(new T.SphereGeometry(0.236, 22, 12, 0, TAU, 0, Math.PI * 0.46), soft, 0, 0.71, -0.09, -0.12);
          put(new T.TorusGeometry(0.222, 0.034, 8, 26), soft, 0, 0.745, -0.085, Math.PI / 2 - 0.12);
          put(new T.SphereGeometry(0.065, 12, 10), white, 0, 0.965, -0.115);
          for (const sx of [-1, 1]) {
            put(new T.SphereGeometry(0.026, 10, 8), dark, sx * 0.075, 0.67, 0.117, 0, 0, 0, 1, 1.35, 0.5);
            put(new T.CapsuleGeometry(0.052, 0.17, 4, 10), cm, sx * 0.185, 0.31, 0.03, 1.05, 0, sx * -0.12);
            put(new T.SphereGeometry(0.062, 12, 10), soft, sx * 0.165, 0.245, 0.16);
            put(new T.CapsuleGeometry(0.068, 0.27, 4, 10), pants, sx * 0.085, 0.1, 0.14, Math.PI / 2 - 0.12);
            put(new T.CapsuleGeometry(0.066, 0.08, 4, 10), dark, sx * 0.088, 0.13, 0.35, -0.12);
          }
        }
        const sh = new T.Mesh(
          new T.PlaneGeometry(1.1, 1.6),
          new T.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 1.2, depthWrite: false }),
        );
        sh.rotation.x = -Math.PI / 2;
        sh.position.y = 0.03;
        g.add(sh);
        g.traverse(m => {
          if (m.isMesh && m !== sh) m.castShadow = true;
        });
        joinFig(g);
        root.add(g);
        W.traffic.push({
          g,
          z: (G.LEN * (n + 0.5)) / NT,
          x: (n % 2 ? 1 : -1) * (0.42 + (n % 4) * 0.1),
          v: 0.55 + (n % 4) * 0.05,
          w: n * 1.7,
        });
      }
    }
    buildProps(G, X, TR, root);
    buildFill7(G, X, TR, root); /* fill the open snow */
    buildLife9(G, X, TR, root); /* varied scenery + fans along the course */
    // presents (item boxes) and candy canes to collect: one instanced mesh each, shown per racer
    {
      const BX = [];
      for (let i = 0; i < N; i++)
        if (segs[i].boxes)
          for (const b of segs[i].boxes) {
            atI(TR, i, b.x, o, 0);
            BX.push({ b, p: o.p.clone(), h: o.h });
          }
      const gm = new T.MeshStandardMaterial({
        map: giftTex(),
        roughness: 0.35,
        emissive: 0xffffff,
        emissiveMap: giftTex(),
        emissiveIntensity: 0.25,
      });
      W.boxes = new T.InstancedMesh(new T.BoxGeometry(0.75, 0.75, 0.75), gm, Math.max(1, BX.length));
      W.boxes.frustumCulled = false;
      W.boxL = BX;
      W.boxM = gm;
      W.boxes.castShadow = true;
      root.add(W.boxes);
      const CN = [];
      for (let i = 0; i < N; i++)
        if (segs[i].canes)
          for (const cn of segs[i].canes) {
            atI(TR, i, cn.x, o, 0.25);
            CN.push({ c: cn, p: o.p.clone(), h: o.h });
          }
      const cg = caneGeo(0.85).clone();
      cg.translate(-0.12, -0.42, 0);
      W.canes = new T.InstancedMesh(
        cg,
        new T.MeshStandardMaterial({ map: stripeTex(4), roughness: 0.3, emissive: 0xff3355, emissiveIntensity: 0.08 }),
        Math.max(1, CN.length),
      );
      W.canes.frustumCulled = false;
      W.caneL = CN;
      W.canes.castShadow = true;
      root.add(W.canes);
    }
    return W;
  }
  // a short piece of road surface between segments i0..i1 and half-widths x0..x1, a little above the snow
  function ribbonPart(TR, i0, i1, x0, x1, up) {
    const pos = [],
      uv = [],
      idx = [],
      o = tmpAt();
    const n = i1 - i0;
    for (let k = 0; k <= n; k++)
      for (let c = 0; c < 2; c++) {
        atI(TR, (i0 + k) % TR.N, c ? x1 : x0, o, up);
        pos.push(o.p.x, o.p.y, o.p.z);
        uv.push(c, k / n);
      }
    for (let k = 0; k < n; k++) {
      const a = k * 2,
        b = a + 1,
        d = a + 2,
        e = a + 3;
      idx.push(a, d, b, b, d, e);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const KSC = { lamp: 5.2, snowman: 0.8, rock: 0.9 };
  // zone road surfaces: snowy cobbles in town, glassy blue ice in the forest, pink candy ice in Candy Lane
  function cobbleTex() {
    return (
      TX.cob ||
      (TX.cob = tex(
        mkCanvas(512, 512, (c, w, h) => {
          const r = rnd(61);
          c.fillStyle = '#6E7790';
          c.fillRect(0, 0, w, h);
          const rows = 8,
            rh = h / rows;
          for (let y = 0; y < rows; y++) {
            const n = 5,
              off = (y % 2) * 0.5;
            for (let x = -1; x <= n; x++) {
              const bw = w / n,
                x0 = (x + off) * bw + 3,
                y0 = y * rh + 3,
                ww = bw - 6,
                hh = rh - 6,
                col = ['#A3ABC0', '#B4AFB0', '#98A2B8', '#C0BAB4', '#A9B3C6'][Math.floor(r() * 5)];
              c.fillStyle = col;
              c.beginPath();
              c.roundRect ? c.roundRect(x0, y0, ww, hh, 12) : c.rect(x0, y0, ww, hh);
              c.fill();
              const g = c.createLinearGradient(0, y0, 0, y0 + hh);
              g.addColorStop(0, 'rgba(255,255,255,.28)');
              g.addColorStop(1, 'rgba(40,40,70,.18)');
              c.fillStyle = g;
              c.fill();
            }
          }
          for (let i = 0; i < 80; i++) /* snowier streets */ {
            const x = r() * w,
              y = r() * h,
              rr = 30 + r() * 70,
              q = c.createRadialGradient(x, y, 2, x, y, rr);
            q.addColorStop(0, 'rgba(250,252,255,.95)');
            q.addColorStop(0.6, 'rgba(250,252,255,.6)');
            q.addColorStop(1, 'rgba(250,252,255,0)');
            c.fillStyle = q;
            c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
          }
          for (let i = 0; i < 2500; i++) {
            c.fillStyle = 'rgba(255,255,255,.7)';
            c.fillRect(r() * w, r() * h, 2, 2);
          }
        }),
        true,
      ))
    );
  }
  function iceRoadTex() {
    return (
      TX.icr ||
      (TX.icr = tex(
        mkCanvas(512, 1024, (c, w, h) => {
          const r = rnd(67);
          const g = c.createLinearGradient(0, 0, w, 0);
          g.addColorStop(0, '#4A7EC2');
          g.addColorStop(0.5, '#6494D0');
          g.addColorStop(1, '#4A7EC2');
          /* darker ice: the lane stands out from the snow */ /* deeper ice so the lane stands out */ c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 30; i++) {
            const x = r() * w,
              y = r() * h,
              rr = 40 + r() * 130,
              q = c.createRadialGradient(x, y, 1, x, y, rr);
            q.addColorStop(0, r() < 0.5 ? 'rgba(70,130,200,.3)' : 'rgba(255,255,255,.22)');
            q.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = q;
            c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
          }
          c.strokeStyle = 'rgba(255,255,255,.22)';
          c.lineWidth = 1;
          for (let k = 0; k < 7; k++) /* soft hairline cracks, not scribbles */ {
            let x = r() * w,
              y = r() * h;
            c.beginPath();
            c.moveTo(x, y);
            for (let j = 0; j < 5; j++) {
              x += (r() - 0.5) * 90;
              y += (r() - 0.5) * 90;
              c.lineTo(x, y);
            }
            c.stroke();
          }
          for (let k = 0; k < 14; k++) {
            const x0 = w * (0.15 + r() * 0.7);
            c.strokeStyle = 'rgba(255,255,255,.18)';
            c.lineWidth = 4;
            c.beginPath();
            c.moveTo(x0, 0);
            c.lineTo(x0 + (r() - 0.5) * 40, h);
            c.stroke();
          }
        }),
        true,
      ))
    );
  }
  function snowRoadTex() {
    /* groomed packed snow: corduroy, sled tracks, cool shading at the edges */ return (
      TX.snr ||
      (TX.snr = tex(
        mkCanvas(512, 1024, (c, w, h) => {
          const r = rnd(73);
          c.fillStyle = '#D5E0F2';
          c.fillRect(0, 0, w, h); /* a touch bluer than the banks */
          for (let i = 0; i < 40; i++) {
            const x = r() * w,
              y = r() * h,
              rr = 40 + r() * 120,
              q = c.createRadialGradient(x, y, 1, x, y, rr);
            q.addColorStop(0, r() < 0.5 ? 'rgba(150,170,215,.16)' : 'rgba(255,255,255,.55)');
            q.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = q;
            c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
          }
          for (let y = 0; y < h; y += 8) {
            c.fillStyle = 'rgba(140,160,210,.07)';
            c.fillRect(0, y, w, 3);
          }
          c.lineCap = 'round';
          for (let k = 0; k < 9; k++) {
            const x0 = w * (0.14 + r() * 0.72);
            for (const dx of [0, 30]) {
              const SOFT = true;
              c.strokeStyle = SOFT ? 'rgba(105,130,195,.14)' : 'rgba(105,130,195,.3)';
              c.lineWidth = SOFT ? 13 : 7;
              c.beginPath();
              let x = x0 + dx;
              c.moveTo(x, 0);
              for (let y = 0; y <= h; y += 64) {
                x += (r() - 0.5) * 7;
                c.lineTo(x, y);
              }
              c.stroke();
              if (!SOFT) {
                c.strokeStyle = 'rgba(255,255,255,.7)';
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(x0 + dx + 5, 0);
                c.lineTo(x0 + dx + 5, h);
                c.stroke();
              }
            }
          } /* soft wide tracks, no scratch lines */
          const g = c.createLinearGradient(0, 0, w, 0);
          g.addColorStop(0, 'rgba(95,115,185,.32)');
          g.addColorStop(0.14, 'rgba(0,0,0,0)');
          g.addColorStop(0.86, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(95,115,185,.32)');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 5000; i++) {
            c.fillStyle = r() < 0.5 ? 'rgba(120,140,200,.1)' : 'rgba(255,255,255,.8)';
            c.fillRect(r() * w, r() * h, 1.6, 1.6);
          }
        }),
        true,
      ))
    );
  }
  function candyRoadTex() {
    return (
      TX.cdr ||
      (TX.cdr = tex(
        mkCanvas(512, 1024, (c, w, h) => {
          const r = rnd(71);
          c.fillStyle = '#EE9CC0';
          c.fillRect(0, 0, w, h);
          c.save();
          c.translate(w / 2, h / 2);
          c.rotate(-0.5);
          for (let i = -14; i < 14; i++) {
            c.fillStyle = i % 2 ? 'rgba(226,70,140,.5)' : 'rgba(255,255,255,.38)';
            /* deeper candy lane */ c.fillRect(i * 70, -h, 35, h * 2);
          }
          c.restore();
          for (let i = 0; i < 180; i++) {
            c.fillStyle = ['#FF5FA8', '#5FC8FF', '#FFD24A', '#3DD68C', '#FFFFFF'][i % 5];
            c.save();
            c.translate(r() * w, r() * h);
            c.rotate(r() * 3);
            c.fillRect(-5, -1.6, 10, 3.2);
            c.restore();
          }
        }),
        true,
      ))
    );
  }
  function cloudTex() {
    return (
      TX.cld ||
      (TX.cld = tex(
        mkCanvas(256, 128, (c, w, h) => {
          const r = rnd(83);
          for (let i = 0; i < 14; i++) {
            const x = 40 + r() * 176,
              y = 60 + (r() - 0.5) * 30 - Math.sin(((x - 40) / 176) * Math.PI) * 22,
              rr = 22 + r() * 26,
              g = c.createRadialGradient(x, y, 1, x, y, rr);
            g.addColorStop(0, 'rgba(255,255,255,.95)');
            g.addColorStop(0.6, 'rgba(255,250,248,.75)');
            g.addColorStop(1, 'rgba(255,245,240,0)');
            c.fillStyle = g;
            c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
          }
        }),
      ))
    );
  }
  // clouds + birds + hot-air balloons in the sky, a different curb barrier per zone, a cheering crowd + pennants at the start/finish
  function buildFill7(G, X, TR, root) {
    /* pine groves, snowy boulders and bushes in the open snow away from the road */
    const N = G.N,
      segs = G.segs,
      o = tmpAt(),
      hw = TR.hw,
      r = rnd(203),
      KO = W.keepOut || [],
      PN = { pine1: [], pine2: [], pine3: [] },
      RK = [],
      BU = [],
      BT = [];
    const zoneOf = i =>
      i < 150 || i >= 990 ? 'town' : i >= 420 && i < 560 ? 'candy' : i >= 560 && i < 700 ? 'vil' : 'forest';
    for (let i = 0; i < N; i += 2) {
      if (segs[i].line || (i >= 0 && i <= 46)) continue;
      const z = zoneOf(i);
      for (const sd of [-1, 1]) {
        const room = Math.min(15, TR.room[i] || 16) - 0.8;
        if (room < 2.6) continue;
        if (Math.floor(i / 40) % 3 === 1 && sd === (Math.floor(i / 120) % 2 ? 1 : -1)) continue;
        /* clearings: open views every so often */ const n = z === 'forest' ? 2 : z === 'town' ? 1 : 2;
        for (let k = 0; k < n; k++) {
          if (r() < (z === 'forest' ? 0.38 : 0.5)) continue;
          const x = sd * (2.3 + r() * (room - 2.3));
          atI(TR, i + r(), x, o, 0);
          if (KO.some(q => (o.p.x - q.x) ** 2 + (o.p.z - q.z) ** 2 < (q.r + 1.5) ** 2)) continue;
          o.p.y += W.groundUp(i, x) - 0.08;
          const roll = r(),
            ax = Math.abs(x);
          if (z !== 'candy' && roll < 0.2) BT.push([o.p.clone(), r() * 6, (0.55 + r() * 0.4) * hw]);
          else if (roll < (z === 'candy' ? 0.3 : 0.62))
            PN['pine' + (1 + Math.floor(r() * 3))].push([
              o.p.clone(),
              r() * 6,
              (0.5 + r() * 0.45) * hw * (1 + Math.min(1, ax / 8) * 0.5),
            ]);
          else if (roll < 0.82) RK.push([o.p.clone(), r() * 6, (0.25 + r() * 0.5) * hw]);
          else BU.push([o.p.clone(), r() * 6, (0.2 + r() * 0.2) * hw]);
        }
      }
    }
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      sc = new T.Vector3(),
      vm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
    vm.userData.keep = 1;
    const put = (geo, arr0, sy) => {
      if (!arr0.length) return;
      const CH = {};
      for (const a of arr0) {
        const k = Math.floor(a[0].x / 60) + ',' + Math.floor(a[0].z / 60);
        (CH[k] = CH[k] || []).push(a);
      }
      for (const k in CH) put1(geo, CH[k], sy);
    }; /* 60 m chunks: off-screen chunks are not drawn */
    const put1 = (geo, arr, sy) => {
      const m = new T.InstancedMesh(geo, vm, arr.length);
      arr.forEach(([p, ry, s], n) => {
        e.set(0, ry, 0);
        q.setFromEuler(e);
        sc.set(s, s * (sy || 1), s);
        M.compose(p, q, sc);
        m.setMatrixAt(n, M);
        {
          const h = ((n * 7919) % 1000) / 1000;
          m.setColorAt(
            n,
            new T.Color()
              .setHSL(0.0, 0, 1)
              .lerp(new T.Color(h < 0.33 ? '#C8E0B0' : h < 0.66 ? '#FFFFFF' : '#B8CFE0'), 0.6),
          );
        }
      });
      m.castShadow = true;
      m.receiveShadow = true;
      if (m.computeBoundingSphere) m.computeBoundingSphere();
      root.add(m);
    }; /* each tree a slightly different green */
    for (const k in PN) {
      const P0 = proto(k);
      if (P0) put(P0.g, PN[k]);
    }
    {
      const P0 = proto('bigTree');
      if (P0 && BT.length) put(P0.g, BT);
    }
    {
      const L = [];
      const g1 = new T.DodecahedronGeometry(0.6, 1),
        P = g1.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i),
          f = 1 + 0.12 * Math.sin(x * 7 + z * 5);
        P.setXYZ(i, x * f, Math.max(-0.1, y) * 0.7 * f, z * f);
      }
      g1.computeVertexNormals();
      L.push([g1, M4(0, 0.1, 0, 1), '#7D84A0']);
      L.push([new T.SphereGeometry(0.5, 14, 8, 0, TAU, 0, Math.PI * 0.42), M4(0, 0.28, 0, 1.05, 0.55, 1.05), SN]);
      L.push([new T.DodecahedronGeometry(0.32, 1), M4(0.55, 0.02, 0.2, 1, 0.7, 1), '#8E93A6']);
      put(mergeGeos(L), RK);
    }
    {
      const L = [];
      for (const [x, y, z, s] of [
        [0, 0.3, 0, 0.42],
        [0.35, 0.22, 0.1, 0.3],
        [-0.3, 0.2, -0.12, 0.32],
      ]) {
        L.push([new T.SphereGeometry(s, 12, 9), M4(x, y, z, 1), '#2F7A55']);
        L.push([new T.SphereGeometry(s * 0.9, 12, 6, 0, TAU, 0, Math.PI * 0.4), M4(x, y + s * 0.25, z, 1), SN]);
      }
      put(mergeGeos(L), BU);
    }
  }
  function buildLife9(G, X, TR, root) {
    const N = G.N,
      segs = G.segs,
      o = tmpAt(),
      hw = TR.hw,
      r = rnd(331),
      KO = W.keepOut || [],
      zoneOf = i =>
        i < 150 || i >= 990 ? 'town' : i >= 420 && i < 560 ? 'candy' : i >= 560 && i < 700 ? 'vil' : 'forest';
    const free = (x, z, rr) => !KO.some(q => (x - q.x) ** 2 + (z - q.z) ** 2 < (q.r + rr) ** 2);
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      sc = new T.Vector3(),
      vm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    vm.userData.keep = 1;
    const inst = (geo, arr, mat) => {
      if (!arr.length) return null;
      const m = new T.InstancedMesh(geo, mat || vm, arr.length);
      arr.forEach(([p, ry, s], n) => {
        e.set(0, ry, 0);
        q.setFromEuler(e);
        sc.set(s, s, s);
        M.compose(p, q, sc);
        m.setMatrixAt(n, M);
      });
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
      return m;
    };
    // varied landmarks by zone, set back from the road: birches, log cabins, frozen ponds, snowmen, giant lollipops, gift piles
    const BI = [],
      CA = [],
      PO = [],
      SM = [],
      LO = [[], [], []],
      GF = [];
    for (let i = 50; i < N - 4; i += 9) {
      if (segs[i].line) continue;
      const z = zoneOf(i),
        sd = (i / 9) % 2 ? 1 : -1,
        room = Math.min(14, TR.room[i] || 16) - 1;
      if (room < 3) continue;
      const x = sd * (2.4 + r() * Math.min(5, room - 2.4));
      atI(TR, i, x, o, 0);
      if (!free(o.p.x, o.p.z, 2.5)) continue;
      o.p.y += W.groundUp(i, x) - 0.05;
      const P = o.p.clone(),
        ry = r() * 6,
        k = r();
      if (z === 'forest') {
        if (k < 0.45) BI.push([P, ry, (0.7 + r() * 0.5) * hw]);
        else if (k < 0.62 && Math.abs(x) > 3.5) CA.push([P, o.h + (sd * Math.PI) / 2, hw * 1.1]);
        else if (k < 0.78) PO.push([P, ry, hw * (1 + r())]);
        else SM.push([P, ry, hw * 0.55]);
      } else if (z === 'candy') {
        if (k < 0.6) LO[Math.floor(r() * 3)].push([P, ry, hw * (0.7 + r() * 0.5)]);
        else GF.push([P, ry, hw * 0.7]);
      } else if (z === 'vil') {
        if (k < 0.4) BI.push([P, ry, (0.7 + r() * 0.4) * hw]);
        else if (k < 0.7) SM.push([P, ry, hw * 0.55]);
        else GF.push([P, ry, hw * 0.6]);
      } else {
        if (k < 0.5) GF.push([P, ry, hw * 0.6]);
        else SM.push([P, ry, hw * 0.55]);
      }
    }
    {
      const L = [[new T.CylinderGeometry(0.05, 0.07, 1.6, 8), M4(0, 0.8, 0, 1), '#F4F1EA']];
      for (const y of [0.35, 0.7, 1.05, 1.3])
        L.push([new T.CylinderGeometry(0.061, 0.061, 0.03, 8), M4(0, y, 0, 1, 1, 1, 0, 0, 0.2), '#3A3530']);
      for (const [x, y, z, s, c] of [
        [0, 1.75, 0, 0.42, '#D9B84A'],
        [0.22, 1.45, 0.1, 0.32, '#E8C65A'],
        [-0.2, 1.5, -0.12, 0.3, '#CFA83E'],
      ]) {
        L.push([new T.IcosahedronGeometry(s, 1), M4(x, y, z, 1, 0.85, 1), c]);
        L.push([
          new T.SphereGeometry(s * 0.85, 10, 6, 0, TAU, 0, Math.PI * 0.38),
          M4(x, y + s * 0.3, z, 1, 0.7, 1),
          SN,
        ]);
      }
      inst(mergeGeos(L), BI);
    }
    {
      const L = [];
      L.push([new T.BoxGeometry(1.6, 0.9, 1.2), M4(0, 0.45, 0, 1), '#8A5530']);
      for (let j = 0; j < 5; j++)
        L.push([
          new T.CylinderGeometry(0.06, 0.06, 1.66, 6),
          M4(0, 0.1 + j * 0.18, 0.62, 1, 1, 1, 0, 0, Math.PI / 2),
          j % 2 ? '#7A4826' : '#9A6038',
        ]);
      L.push([new T.BoxGeometry(1.9, 0.08, 0.9), M4(0, 1.12, 0.33, 1, 1, 1, 0.62), SN]);
      L.push([new T.BoxGeometry(1.9, 0.08, 0.9), M4(0, 1.12, -0.33, 1, 1, 1, -0.62), SN]);
      L.push([new T.BoxGeometry(0.2, 0.5, 0.2), M4(0.5, 1.35, -0.2, 1), '#8E93A6']);
      L.push([new T.BoxGeometry(0.36, 0.3, 0.03), M4(-0.35, 0.5, 0.62, 1), '#FFC861']);
      L.push([new T.BoxGeometry(0.3, 0.55, 0.03), M4(0.3, 0.28, 0.62, 1), '#5A3418']);
      inst(mergeGeos(L), CA);
    }
    {
      const g = new T.CircleGeometry(1.2, 28);
      g.rotateX(-Math.PI / 2);
      g.scale(1.4, 1, 1);
      inst(
        g,
        PO.map(([p, ry, s]) => [p.clone().setY(p.y + 0.03), ry, s]),
        new T.MeshStandardMaterial({ color: 0x7fb7ea, roughness: 0.08, metalness: 0.2 }),
      );
      const g2 = new T.RingGeometry(1.2, 1.35, 28);
      g2.rotateX(-Math.PI / 2);
      g2.scale(1.4, 1, 1);
      inst(
        g2,
        PO.map(([p, ry, s]) => [p.clone().setY(p.y + 0.05), ry, s]),
        new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
      );
    }
    for (const [k, arr] of [
      ['snowman', SM],
      ['gifts', GF],
      ['lolly1', LO[0]],
      ['lolly2', LO[1]],
      ['lolly3', LO[2]],
    ]) {
      const P0 = proto(k);
      if (P0 && arr.length) inst(P0.g, arr);
    }
    // fans along the course: small groups behind the curb, cheering and waving flags in their colours
    const pp = [];
    for (let i = 60; i < N - 10; i += 70) {
      if (segs[i].line || (W.bridgeI != null && Math.abs(i - W.bridgeI) < 30)) continue;
      const sd = (i / 70) % 2 ? 1 : -1;
      if ((TR.room[i] || 9) < 2.4) continue;
      atI(TR, i, sd * 1.7, o, 0);
      if (!free(o.p.x, o.p.z, 1.2)) continue;
      const n = 4 + Math.floor(r() * 4);
      for (let j = 0; j < n; j++) {
        const xx = sd * (1.55 + (j % 2) * 0.22 + r() * 0.08),
          ii = i + Math.round((j - n / 2) * 1.3);
        atI(TR, ii, xx, o, W.groundUp(Math.floor(ii), xx) + (j % 2) * 0.12);
        pp.push({
          p: o.p.clone(),
          h: o.h - (sd * Math.PI) / 2,
          ph: r() * 6,
          c: ['#E23B4A', '#4E6FD0', '#3DD68C', '#FFC83D', '#8A5CF0', '#FF8A3D', '#FF5FA8'][Math.floor(r() * 7)],
          f: ['#FF5FA8', '#4FA3FF', '#FFD24A', '#3DD68C'][Math.floor(r() * 4)],
        });
      }
    }
    if (pp.length) {
      const bodyG = new T.CapsuleGeometry(0.12, 0.2, 3, 8);
      bodyG.translate(0, 0.22, 0);
      const headG = new T.SphereGeometry(0.1, 10, 8);
      headG.translate(0, 0.5, 0);
      const armG = new T.CapsuleGeometry(0.035, 0.18, 2, 6);
      armG.translate(0, 0.45, 0);
      const hatG = new T.SphereGeometry(0.105, 10, 6, 0, TAU, 0, Math.PI * 0.5);
      hatG.translate(0, 0.53, 0);
      const flG = (() => {
        const L = [
          [new T.CylinderGeometry(0.008, 0.008, 0.4, 5), M4(0, 0.7, 0, 1), '#5A3418'],
          [new T.BoxGeometry(0.004, 0.12, 0.18), M4(0, 0.82, 0.09, 1), '#FFFFFF'],
        ];
        return mergeGeos(L);
      })();
      const ib = new T.InstancedMesh(bodyG, new T.MeshStandardMaterial({ roughness: 0.8 }), pp.length),
        ih = new T.InstancedMesh(headG, new T.MeshStandardMaterial({ color: 0xf2c3a0, roughness: 0.7 }), pp.length),
        ia = new T.InstancedMesh(armG, new T.MeshStandardMaterial({ roughness: 0.8 }), pp.length * 2),
        it = new T.InstancedMesh(hatG, new T.MeshStandardMaterial({ roughness: 0.95 }), pp.length),
        fl = new T.InstancedMesh(
          flG,
          new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: T.DoubleSide }),
          pp.length,
        );
      pp.forEach((q2, n) => {
        ib.setColorAt(n, C3(q2.c));
        ia.setColorAt(n * 2, C3(q2.c));
        ia.setColorAt(n * 2 + 1, C3(q2.c));
        it.setColorAt(n, C3(q2.f));
        fl.setColorAt(n, C3(q2.f));
        ih.setColorAt(n, C3(n % 3 === 0 ? '#C68E62' : n % 5 === 0 ? '#8A5A3C' : '#F2C3A0'));
      });
      for (const m of [ib, ih, ia, it, fl]) {
        m.castShadow = true;
        m.frustumCulled = false;
        root.add(m);
      }
      W.fans = { pp, ib, ih, ia, it, fl };
    }
  }
  function buildExtras6(G, X, TR, root) {
    const N = G.N,
      segs = G.segs,
      o = tmpAt(),
      hw = TR.hw;
    W.birds = [];
    W.balloons = [];
    W.crowd = null;
    if (W.sky) {
      const r = rnd(91),
        cm = new T.SpriteMaterial({
          map: cloudTex(),
          transparent: true,
          fog: false,
          depthWrite: false,
          color: 0xfff4ee,
        });
      for (let i = 0; i < 26; i++) {
        const a = r() * TAU,
          el = 0.05 + r() * 0.22,
          R = 1300,
          sp = new T.Sprite(cm);
        sp.position.set(Math.cos(a) * Math.cos(el) * R, Math.sin(el) * R, Math.sin(a) * Math.cos(el) * R);
        const sc = 260 + r() * 260;
        sp.scale.set(sc, sc * 0.45, 1);
        sp.renderOrder = -18;
        W.sky.add(sp);
      }
      let cx = 0,
        cz = 0;
      for (let i = 0; i < N; i++) {
        cx += TR.px[i];
        cz += TR.pz[i];
      }
      cx /= N;
      cz /= N;
      let R0 = 0;
      for (let i = 0; i < N; i++) R0 = Math.max(R0, Math.hypot(TR.px[i] - cx, TR.pz[i] - cz));
      W.skyC = [cx, cz, R0];
      const BC = [
        ['#FF5FA8', '#FFD24A'],
        ['#4FA3FF', '#FFFFFF'],
        ['#3DD68C', '#FF8A3D'],
        ['#8A5CF0', '#FFD24A'],
        ['#E23B4A', '#FFFFFF'],
      ];
      for (let i = 0; i < 5; i++) {
        const g = new T.Group(),
          [c1, c2] = BC[i],
          sg = new T.SphereGeometry(6, 20, 16);
        sg.scale(1, 1.15, 1);
        const cols = [],
          P = sg.attributes.position;
        for (let j = 0; j < P.count; j++) {
          const a = Math.atan2(P.getZ(j), P.getX(j)),
            q = C3(Math.floor(((a + Math.PI) / TAU) * 12) % 2 ? c1 : c2);
          cols.push(q.r, q.g, q.b);
        }
        sg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
        g.add(new T.Mesh(sg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })));
        const bk = new T.Mesh(new T.BoxGeometry(2, 1.6, 2), std(C3('#8A5A2B')));
        bk.position.y = -10;
        g.add(bk);
        for (const [sx, sz] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          const ln = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 4, 4), std(C3('#3A2A20')));
          ln.position.set(sx * 0.9, -7.6, sz * 0.9);
          g.add(ln);
        }
        const a = (i / 5) * TAU + 0.4;
        W.balloons.push({ g, a, R: R0 + 60 + (i % 3) * 50, y: 70 + ((i * 37) % 90), sp: 0.01 + (i % 2) * 0.006 });
        root.add(g);
      }
      const bm = new T.MeshBasicMaterial({ color: 0x2a2a44, side: T.DoubleSide, fog: false }),
        bg = new T.BufferGeometry();
      bg.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0, 0, 0, -1.2, 0.35, -0.5, -0.25, 0, -0.3, 0, 0, 0, 1.2, 0.35, -0.5, 0.25, 0, -0.3],
          3,
        ),
      );
      for (let f = 0; f < 3; f++) {
        const fl = new T.Group();
        for (let i = 0; i < 6; i++) {
          const b = new T.Mesh(bg, bm);
          b.position.set(((i % 3) - 1) * 2.4, ((i * 7) % 3) * 0.9, -Math.abs((i % 3) - 1) * 2 - (i > 2 ? 3 : 0));
          fl.add(b);
        }
        W.birds.push({ g: fl, a: f * 2.1, R: R0 * 0.7 + f * 30, y: 45 + f * 12 });
        root.add(fl);
      }
    }
    {
      /* forest: log fences; town/village: low snowy stone walls; Candy Lane: gumdrops */ const zoneOf = i =>
          i < 150 || i >= 990 ? 'cob' : i >= 420 && i < 560 ? 'candy' : i >= 560 && i < 700 ? 'cob' : 'ice',
        skip = i =>
          segs[i].line ||
          segs[(i + 1) % N].line ||
          (i >= 6 && i <= 44) ||
          (W.bridgeI != null && i >= W.bridgeI - 2 && i <= W.bridgeI + 18) ||
          (i >= 625 && i <= 655);
      const F = [],
        S = [],
        Gd = [],
        DR = [];
      for (let i = 0; i < N; i += 3) {
        if (skip(i)) continue;
        const z = zoneOf(i);
        for (const sd of [-1, 1]) {
          if ((TR.room[i] || 9) < 1.5) continue;
          const xx = sd * 1.25;
          atI(TR, i, xx, o, W.groundUp ? W.groundUp(i, xx) - 0.02 : 0);
          const on11 = (Math.floor(i / 3) + (sd > 0 ? 9 : 0)) % 17 < 9;
          /* runs of fence with open gaps, staggered per side */ if (!on11) {
            if (z !== 'candy' && Math.floor(i / 3) % 5 === 2) DR.push([o.p.clone(), o.h]);
            continue;
          }
          if (z === 'ice') F.push([o.p.clone(), o.h]);
          else if (z === 'cob') S.push([o.p.clone(), o.h]);
          else Gd.push([o.p.clone(), o.h, i]);
        }
      }
      const L1 = [];
      L1.push([new T.CylinderGeometry(0.07, 0.08, 0.8, 7), M4(0, 0.4, 0, 1), '#7A4A26']);
      L1.push([new T.CylinderGeometry(0.05, 0.05, 1.25, 6), M4(0, 0.55, 0.6, 1, 1, 1, 0, Math.PI / 2), '#8E5A2E']);
      L1.push([new T.CylinderGeometry(0.05, 0.05, 1.25, 6), M4(0, 0.28, 0.6, 1, 1, 1, 0, Math.PI / 2), '#8E5A2E']);
      L1.push([new T.SphereGeometry(0.09, 8, 6), M4(0, 0.82, 0, 1, 0.6, 1), SN]);
      L1.push([new T.BoxGeometry(0.1, 0.05, 1.2), M4(0, 0.6, 0.6, 1), SN]);
      const L2 = [];
      for (let k = 0; k < 4; k++)
        L2.push([
          new T.BoxGeometry(0.32, 0.2, 0.3),
          M4(0, 0.1 + (k % 2) * 0.2, -0.45 + (k >> 1) * 0.6 + (k % 2) * 0.3, 1, 1, 1, 0.1 * k),
          ['#8E93A6', '#A3A8B8', '#7D8296', '#9AA0B2'][k],
        ]);
      L2.push([new T.BoxGeometry(0.36, 0.1, 1.25), M4(0, 0.45, 0, 1), SN]);
      const L3 = [[new T.SphereGeometry(0.26, 14, 10, 0, TAU, 0, Math.PI * 0.55), M4(0, 0, 0, 1, 1.1, 1), '#FFFFFF']];
      const mk = (Lg, arr, col) => {
        if (!arr.length) return;
        const g = mergeGeos(Lg),
          m = new T.InstancedMesh(
            g,
            new T.MeshStandardMaterial({ vertexColors: true, roughness: col ? 0.25 : 0.8 }),
            arr.length,
          ),
          M = new T.Matrix4(),
          q = new T.Quaternion(),
          e = new T.Euler(),
          sc = new T.Vector3(1, 1, 1);
        arr.forEach(([p, h, i], n) => {
          e.set(0, h, 0);
          q.setFromEuler(e);
          M.compose(p, q, sc);
          m.setMatrixAt(n, M);
          if (col) m.setColorAt(n, C3(['#FF5FA8', '#3DD68C', '#FFC83D', '#8A5CF0', '#5FC8FF'][(i + n) % 5]));
        });
        m.castShadow = true;
        m.receiveShadow = true;
        root.add(m);
      };
      mk(L1, F);
      mk(L2, S);
      mk(L3, Gd, 1);
      mk(
        [
          [new T.SphereGeometry(0.5, 14, 8, 0, TAU, 0, Math.PI * 0.5), M4(0, -0.08, 0, 1.5, 0.55, 1), SN],
          [new T.SphereGeometry(0.32, 12, 6, 0, TAU, 0, Math.PI * 0.5), M4(0.35, -0.05, 0.4, 1, 0.6, 1), SN],
        ],
        DR,
      ); /* snow drifts in the gaps */
    }
    {
      let li = -1;
      for (let i = 0; i < N; i++)
        if (segs[i].line) {
          li = i;
          break;
        }
      if (li >= 0) {
        const B = [],
          pp = [],
          r = rnd(97);
        for (const sd of [-1, 1])
          for (let k = 2; k <= 30; k += 2) {
            for (let row = 0; row < 3; row++) {
              const xx = sd * (1.36 + row * 0.2);
              atI(TR, (li + k + N) % N, xx, o, (W.groundUp ? W.groundUp(li, xx) : 0) + row * 0.35);
              B.push([
                new T.BoxGeometry(0.9, 0.35, 0.2),
                M4(o.p.x, o.p.y - 0.17, o.p.z, 1, 1, 1, o.h + Math.PI / 2),
                row % 2 ? '#C8493F' : '#F4E9D8',
              ]);
              for (let j = 0; j < 2; j++) {
                atI(TR, (li + k + N) % N, xx, o, (W.groundUp ? W.groundUp(li, xx) : 0) + row * 0.35);
                const off = (j - 0.5) * 0.42;
                pp.push({
                  p: o.p.clone().add(new T.Vector3(Math.sin(o.h) * off, 0, Math.cos(o.h) * off)),
                  h: o.h - (sd * Math.PI) / 2,
                  ph: r() * 6,
                  c: ['#E23B4A', '#4E6FD0', '#3DD68C', '#FFC83D', '#8A5CF0', '#FF8A3D', '#FF5FA8'][Math.floor(r() * 7)],
                });
              }
            }
          }
        W.crowdKO = [];
        for (const sd of [-1, 1])
          for (let k = 0; k <= 32; k += 3) {
            atI(TR, (li + k + N) % N, sd * 1.6, o, 0);
            W.crowdKO.push({ x: o.p.x, z: o.p.z, r: 1.8 });
          }
        const bl = new T.Mesh(mergeGeos(B), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
        bl.castShadow = bl.receiveShadow = true;
        root.add(bl);
        const bodyG = new T.CapsuleGeometry(0.12, 0.2, 3, 8);
        bodyG.translate(0, 0.22, 0);
        const headG = new T.SphereGeometry(0.1, 10, 8);
        headG.translate(0, 0.5, 0);
        const armG = new T.CapsuleGeometry(0.035, 0.18, 2, 6);
        armG.translate(0, 0.45, 0);
        const ib = new T.InstancedMesh(bodyG, new T.MeshStandardMaterial({ roughness: 0.8 }), pp.length),
          ih = new T.InstancedMesh(headG, new T.MeshStandardMaterial({ color: 0xf2c3a0, roughness: 0.7 }), pp.length),
          ia = new T.InstancedMesh(armG, new T.MeshStandardMaterial({ roughness: 0.8 }), pp.length * 2);
        pp.forEach((q, n) => {
          ib.setColorAt(n, C3(q.c));
          ia.setColorAt(n * 2, C3(q.c));
          ia.setColorAt(n * 2 + 1, C3(q.c));
          if (n % 3 === 0) ih.setColorAt(n, C3('#C68E62'));
          else if (n % 5 === 0) ih.setColorAt(n, C3('#8A5A3C'));
          else ih.setColorAt(n, C3('#F2C3A0'));
        });
        for (const m of [ib, ih, ia]) {
          m.castShadow = true;
          m.frustumCulled = false;
          root.add(m);
        }
        W.crowd = { pp, ib, ih, ia, li };
      }
    }
  }
  function woodTex() {
    return (
      TX.wood ||
      (TX.wood = tex(
        mkCanvas(256, 256, (c, w, h) => {
          const r = rnd(51);
          for (let y = 0; y < h; y += 32) {
            c.fillStyle = ['#9A6234', '#A86E3C', '#8E5A2E'][Math.floor(r() * 3)];
            c.fillRect(0, y, w, 30);
            c.fillStyle = 'rgba(60,30,10,.25)';
            for (let k = 0; k < 6; k++) c.fillRect(r() * w, y + r() * 28, 30 + r() * 60, 2);
            c.fillStyle = '#5A3418';
            c.fillRect(0, y + 30, w, 2);
          }
        }),
        true,
      ))
    );
  }
  // landmarks: a frozen lake with skaters, a big ski lodge, a wooden bridge over a frozen creek
  function buildMarks(G, X, TR, root) {
    const N = G.N,
      segs = G.segs,
      o = tmpAt(),
      hw = TR.hw;
    W.keepOut = (W.crowdKO || []).slice();
    W.skaters = [];
    const roomMin = (i, k) => {
      let m = 99;
      for (let j = -k; j <= k; j++) m = Math.min(m, TR.room[(i + j + N) % N] || 99);
      return m;
    };
    const pick = (a, b, need, k) => {
      let best = -1,
        bv = 0;
      for (let i = a; i < b; i += 2) {
        const v = roomMin(i, k);
        if (v > bv) {
          bv = v;
          best = i;
        }
      }
      return bv >= need ? best : -1;
    };
    const gUp = (i, x) => W.groundUp(i, x);
    // frozen lake: an icy oval laid on the snow, three skaters going round
    {
      const ic = pick(700, 990, 5.5, 22) >= 0 ? pick(700, 990, 5.5, 22) : pick(150, 420, 5.2, 20);
      if (ic >= 0) {
        const sd = ic % 2 ? 1 : -1,
          xc = sd * 2.25,
          rx = 1.05,
          ni = 44; /* right beside the road */
        const pos = [],
          uv = [],
          idx = [];
        const cols = 14;
        for (let k = 0; k <= ni; k++) {
          const i = (ic - ni / 2 + k + N) % N;
          for (let c = 0; c <= cols; c++) {
            const x = xc - rx + (2 * rx * c) / cols;
            atI(TR, i, x, o, gUp(i, x) + 0.06);
            pos.push(o.p.x, o.p.y, o.p.z);
            uv.push(c / cols, k / ni);
          }
        }
        for (let k = 0; k < ni; k++)
          for (let c = 0; c < cols; c++) {
            const a = k * (cols + 1) + c,
              b = a + 1,
              d = a + cols + 1,
              e = d + 1;
            idx.push(a, d, b, b, d, e);
          }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        const lake = new T.Mesh(
          g,
          new T.MeshStandardMaterial({
            map: iceTex(),
            transparent: true,
            roughness: 0.05,
            metalness: 0.2,
            emissive: 0x7fc4ff,
            emissiveIntensity: 0.15,
            side: T.DoubleSide,
          }),
        );
        lake.receiveShadow = true;
        root.add(lake);
        atI(TR, ic, xc, o, gUp(ic, xc) + 0.08);
        const C = o.p.clone(),
          hd = o.h;
        W.lakeI = ic;
        W.keepOut.push({ x: C.x, z: C.z, r: Math.max(rx * hw, ni * TR.L * 0.5) + 1 });
        const SK = ['#FF5FA8', '#4FA3FF', '#3DD68C', '#FFC83D'];
        for (let n = 0; n < 4; n++) {
          const f = new T.Group();
          const body = new T.Mesh(new T.CapsuleGeometry(0.22, 0.5, 4, 10), std(C3(SK[n])));
          body.position.y = 0.62;
          f.add(body);
          const head = new T.Mesh(
            new T.SphereGeometry(0.2, 14, 10),
            std(C3(['#F2C3A0', '#C68E62', '#8A5A3C', '#F2C3A0'][n])),
          );
          head.position.y = 1.18;
          f.add(head);
          const hat = new T.Mesh(
            new T.SphereGeometry(0.21, 14, 10, 0, TAU, 0, Math.PI * 0.55),
            std(C3(SK[(n + 2) % 4]), { roughness: 0.95 }),
          );
          hat.position.y = 1.22;
          f.add(hat);
          const pom = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), std(C3('#ffffff')));
          pom.position.y = 1.44;
          f.add(pom);
          for (const sx of [-1, 1]) {
            const leg = new T.Mesh(new T.CapsuleGeometry(0.07, 0.3, 3, 6), std(C3('#2C2F5A')));
            leg.position.set(sx * 0.1, 0.25, 0);
            f.add(leg);
          }
          f.traverse(m => {
            if (m.isMesh) m.castShadow = true;
          });
          joinFig(f);
          root.add(f);
          W.skaters.push({ f, C, hd, a: (n * TAU) / 4, R1: rx * hw * 0.55, R2: ni * TR.L * 0.3, sp: 0.35 + n * 0.06 });
        }
      }
    }
    // ski lodge: big log cabin with glowing windows and a smoking chimney
    {
      const il = pick(150, 420, 4.5, 10) >= 0 ? pick(150, 420, 4.5, 10) : pick(880, 1000, 4.2, 10);
      if (il >= 0) {
        const sd = il % 2 ? -1 : 1,
          xl = sd * 2.4;
        /* closer */ atI(TR, il, xl, o, gUp(il, xl) - 0.1);
        const grp = new T.Group();
        grp.position.copy(o.p);
        grp.rotation.y = o.h + (sd > 0 ? Math.PI / 2 : -Math.PI / 2);
        root.add(grp);
        const wm = new T.MeshStandardMaterial({ map: woodTex(), roughness: 0.8 }),
          sn = std(C3('#F6F9FF'), { roughness: 0.9 }),
          rf = std(C3('#7A2E3A'), { roughness: 0.7 }),
          win = new T.MeshBasicMaterial({ color: 0xffd27a });
        const body = new T.Mesh(new T.BoxGeometry(9, 4.2, 6), wm);
        body.position.y = 2.1;
        grp.add(body);
        for (const s2 of [-1, 1]) {
          const r = new T.Mesh(new T.BoxGeometry(10, 0.35, 4.3), rf);
          r.position.set(0, 5.3, s2 * 1.55);
          r.rotation.x = s2 * 0.62;
          grp.add(r);
          const sw = new T.Mesh(new T.BoxGeometry(10.1, 0.2, 4.3), sn);
          sw.position.set(0, 5.52, s2 * 1.58);
          sw.rotation.x = s2 * 0.62;
          grp.add(sw);
        }
        const gab = new T.Shape();
        gab.moveTo(-3, 0);
        gab.lineTo(3, 0);
        gab.lineTo(0, 2.3);
        gab.lineTo(-3, 0);
        for (const s3 of [-1, 1]) {
          const ge = new T.Mesh(new T.ShapeGeometry(gab), wm);
          ge.position.set(s3 * 4.5, 4.2, 0);
          ge.rotation.y = (Math.PI / 2) * s3;
          grp.add(ge);
        }
        const ch = new T.Mesh(new T.BoxGeometry(0.9, 2.6, 0.9), std(C3('#8A7A8A')));
        ch.position.set(2.8, 6.2, -1);
        grp.add(ch);
        W.smoke = { p: grp.localToWorld(new T.Vector3(2.8, 7.6, -1)) };
        W.lodgeI = il;
        for (let k = 0; k < 4; k++) {
          const w = new T.Mesh(new T.PlaneGeometry(1.1, 1.2), win);
          w.position.set(-3.3 + k * 2.2 + (k > 1 ? 0.4 : 0), 2.3, 3.02);
          grp.add(w);
          if (k === 1) {
            const d = new T.Mesh(new T.PlaneGeometry(1.3, 2.4), std(C3('#5A2E1A')));
            d.position.set(0.7, 1.2, 3.02);
            grp.add(d);
          }
        }
        const sg = new T.Mesh(
          new T.PlaneGeometry(4.2, 1.05),
          new T.MeshStandardMaterial({ map: signTex('SKI LODGE', '#7A2E3A'), roughness: 0.5 }),
        );
        sg.position.set(0, 3.62, 3.12);
        grp.add(sg);
        grp.updateMatrixWorld(true);
        W.smoke.p = grp.localToWorld(new T.Vector3(2.8, 7.6, -1));
        grp.traverse(m => {
          if (m.isMesh) {
            m.castShadow = true;
            m.receiveShadow = true;
          }
        });
        W.keepOut.push({ x: o.p.x, z: o.p.z, r: 8.5 });
      }
    }
    // wooden bridge over a frozen creek: plank deck on the road, rails with lanterns, ice under both sides
    {
      let ib = -1;
      for (const t0 of [634, 300, 960]) {
        for (let i = t0; i < t0 + 30; i++) {
          let ok = true;
          for (let k = -2; k < 18; k++) {
            const q = segs[(i + k) % N];
            if (Math.abs(q.curve) > 1.5 || q.ramp || q.pad !== undefined || q.boxes || q.line || q.onroad) ok = false;
          }
          if (ok) {
            ib = i;
            break;
          }
        }
        if (ib >= 0) break;
      }
      if (ib >= 0) {
        const n = 16,
          plank = woodTex().clone();
        plank.repeat.set(1, 6);
        plank.needsUpdate = true;
        const deck = new T.Mesh(
          ribbonPart(TR, ib, ib + n, -1.12, 1.12, 0.05),
          new T.MeshStandardMaterial({ map: plank, roughness: 0.75 }),
        );
        deck.receiveShadow = true;
        root.add(deck);
        const wm = new T.MeshStandardMaterial({ map: woodTex(), roughness: 0.8 });
        const L = [];
        for (let k = 0; k <= n; k += 2)
          for (const sd of [-1, 1]) {
            atI(TR, ib + k, sd * 1.2, o, 0);
            L.push([new T.BoxGeometry(0.16, 1.1, 0.16), M4(o.p.x, o.p.y + 0.55, o.p.z, 1, 1, 1, o.h), '#8E5A2E']);
          }
        const rail = [];
        for (const sd of [-1, 1])
          for (const hgt of [0.55, 1.05]) {
            const pts = [];
            for (let k = 0; k <= n; k++) {
              atI(TR, ib + k, sd * 1.2, o, hgt);
              pts.push(o.p.clone());
            }
            rail.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 2, 0.07, 6, false));
          }
        const posts = new T.Mesh(mergeGeos(L), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
        posts.castShadow = true;
        root.add(posts);
        for (const g of rail) {
          const m = new T.Mesh(g, wm);
          m.castShadow = true;
          root.add(m);
        }
        for (const k of [0, n]) {
          /* timber arch over each end of the bridge */ const AL = [];
          for (const sd of [-1, 1]) {
            atI(TR, ib + k, sd * 1.22, o, 0);
            AL.push([new T.BoxGeometry(0.32, 4.2, 0.32), M4(o.p.x, o.p.y + 2.1, o.p.z, 1, 1, 1, o.h), '#7A4A26']);
          }
          atI(TR, ib + k, 0, o, 4.1);
          AL.push([new T.BoxGeometry(hw * 2.7, 0.42, 0.4), M4(o.p.x, o.p.y, o.p.z, 1, 1, 1, o.h), '#8E5A2E']);
          AL.push([new T.BoxGeometry(hw * 2.75, 0.14, 0.5), M4(o.p.x, o.p.y + 0.27, o.p.z, 1, 1, 1, o.h), '#F6F9FF']);
          const am = new T.Mesh(mergeGeos(AL), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
          am.castShadow = true;
          root.add(am);
        }
        for (const k of [0, n])
          for (const sd of [-1, 1]) {
            atI(TR, ib + k, sd * 1.2, o, 1.25);
            const l = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), new T.MeshBasicMaterial({ color: 0xffd27a }));
            l.position.copy(o.p);
            root.add(l);
          }
        const cm = new T.MeshStandardMaterial({
          map: iceTex(),
          transparent: true,
          roughness: 0.05,
          metalness: 0.2,
          emissive: 0x7fc4ff,
          emissiveIntensity: 0.15,
        });
        for (const sd of [-1, 1]) {
          const pos = [],
            idx = [];
          const c0 = ib + n / 2 - 4;
          for (let k = 0; k <= 8; k++)
            for (let c = 0; c <= 8; c++) {
              const x = sd * (1.3 + c * 0.6),
                i = c0 + k;
              atI(TR, i, x, o, gUp(i, x) - 0.02 - (c < 3 ? 0.25 * (1 - c / 3) : 0));
              pos.push(o.p.x, o.p.y + 0.05, o.p.z);
            }
          for (let k = 0; k < 8; k++)
            for (let c = 0; c < 8; c++) {
              const a = k * 9 + c,
                b = a + 1,
                d = a + 9,
                e = d + 1;
              if (sd > 0) idx.push(a, d, b, b, d, e);
              else idx.push(a, b, d, b, e, d);
            }
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
          const uv = [];
          for (let k = 0; k <= 8; k++) for (let c = 0; c <= 8; c++) uv.push((c / 8) * 0.6 + 0.2, k / 8);
          g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
          g.setIndex(idx);
          g.computeVertexNormals();
          root.add(new T.Mesh(g, cm));
        }
        atI(TR, ib + n / 2, 0, o, 0);
        W.bridgeP = o.p.clone();
        W.bridgeI = ib;
        W.keepOut.push({ x: o.p.x, z: o.p.z, r: hw * 1.6 });
      }
    }
  }
  function buildProps(G, X, TR, root) {
    const N = G.N,
      segs = G.segs,
      by = {},
      o = tmpAt(),
      hw = TR.hw;
    W.near = [];
    for (let i = 0; i < N; i++)
      for (let sp of segs[i].sp) {
        if (/^pine/.test(sp.k)) {
          const h1 = ((i * 7919 + Math.round(sp.x * 100) * 104729) % 1000) / 1000,
            h2 = ((i * 3571 + Math.round(sp.x * 100) * 7907) % 1000) / 1000,
            h3 = ((i * 6007 + Math.round(sp.x * 100) * 2333) % 1000) / 1000;
          sp = Object.assign({}, sp, {
            k: 'pine' + (1 + Math.floor(h1 * 3)),
            x: sp.x + Math.sign(sp.x) * h2 * 1.1,
            w: sp.w * (0.65 + h3 * 0.9),
          });
        }
        /* varied pines */ if (sp.k === 'bb') {
          (by.bb = by.bb || []).push([i, sp]);
          continue;
        }
        if (Math.abs(sp.x) > (TR.room[i] || 99) - 0.3) continue;
        if (W.keepOut && W.keepOut.length) {
          atI(TR, i, sp.x, o, 0);
          if (W.keepOut.some(k => (o.p.x - k.x) ** 2 + (o.p.z - k.z) ** 2 < k.r * k.r)) continue;
        }
        (by[sp.k] = by[sp.k] || []).push([i, sp]);
      }
    const vm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
      em = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    vm.userData.keep = 1;
    em.userData.keep = 1;
    const glows = [];
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      s = new T.Vector3();
    const place = (i, sp, sc) => {
      atI(TR, i, sp.x, o, 0);
      o.p.y += W.groundUp(i, sp.x) - 0.05;
      const side = sp.x < 0 ? -1 : 1,
        ry = o.h + (side * Math.PI) / 2 + (((i * 37) % 7) - 3) * 0.03 * (/pine|rock|gum|snow/.test(sp.k) ? 6 : 1);
      return { p: o.p.clone(), ry, side, h: o.h };
    };
    for (const k in by) {
      let L = by[k];
      if (/^chev/.test(k)) L = L.filter((_, n) => n % 2 === 0);
      if (k === 'bb') {
        for (const [i, sp] of L) {
          const P = place(i, sp),
            w = sp.w * hw,
            h = (w * sp.img.height) / sp.img.width;
          const g = new T.Group();
          g.position.copy(P.p);
          g.rotation.y = P.ry;
          root.add(g);
          const t2 = new T.CanvasTexture(sp.img);
          t2.colorSpace = T.SRGBColorSpace;
          const pl = new T.Mesh(
            new T.PlaneGeometry(w, h * 0.66),
            new T.MeshStandardMaterial({ map: t2, roughness: 0.6, side: T.DoubleSide }),
          );
          pl.position.y = h * 0.66;
          g.add(pl);
          for (const sx of [-0.33, 0.33]) {
            const pp = new T.Mesh(new T.BoxGeometry(0.18, h * 0.5, 0.18), std(C3('#4A3322')));
            pp.position.set(sx * w, h * 0.25, -0.05);
            g.add(pp);
          }
        }
        continue;
      }
      const P0 = proto(k);
      if (!P0) continue;
      if (P0.cane) {
        const g = caneGeo(P0.h),
          m = new T.InstancedMesh(
            g,
            new T.MeshStandardMaterial({ map: stripeTex(k === 'cane' ? 5 : 12), roughness: 0.3 }),
            L.length,
          );
        L.forEach(([i, sp], n) => {
          const P = place(i, sp);
          e.set(0, P.ry + Math.PI / 2, 0);
          q.setFromEuler(e);
          s.set(1, 1, 1);
          M.compose(P.p, q, s);
          m.setMatrixAt(n, M);
        });
        m.castShadow = true;
        root.add(m);
        continue;
      }
      const im = new T.InstancedMesh(P0.g, vm, L.length);
      im.castShadow = true;
      im.receiveShadow = false;
      const ie = P0.emis ? new T.InstancedMesh(P0.emis, em, L.length) : null;
      const sgn = PROTO[k + 'S'],
        dsk = PROTO[k + 'D'];
      let sgM = null,
        dkM = null;
      if (sgn)
        sgM = new T.InstancedMesh(
          new T.PlaneGeometry(sgn.w, sgn.h),
          new T.MeshStandardMaterial({ map: sgn.tex, roughness: 0.5, side: T.DoubleSide }),
          L.length,
        );
      if (dsk)
        dkM = new T.InstancedMesh(
          new T.CircleGeometry(dsk.r, 32),
          new T.MeshStandardMaterial({ map: dsk.tex, roughness: 0.3, side: T.DoubleSide }),
          L.length,
        );
      L.forEach(([i, sp], n) => {
        const P = place(i, sp);
        const sc = sp.w * hw * (KSC[k] || 1);
        e.set(0, P.ry, 0);
        q.setFromEuler(e);
        {
          /* varied sizes: houses wider/taller, trees taller/shorter */ const h1 =
              ((i * 7919 + n * 104729) % 1000) / 1000,
            h2 = ((i * 3571 + n * 7907) % 1000) / 1000;
          if (/^house|^shop/.test(k)) s.set(sc * (0.9 + h1 * 0.4), sc * (0.85 + h2 * 0.65), sc * (0.95 + h1 * 0.2));
          else if (/pine|bigTree/.test(k)) {
            const u = 0.8 + h2 * 0.6;
            s.set(sc * (0.85 + h1 * 0.3), sc * u, sc * (0.85 + h1 * 0.3));
          } else s.set(sc, sc, sc);
        }
        M.compose(P.p, q, s);
        im.setMatrixAt(n, M);
        if (ie) ie.setMatrixAt(n, M);
        if (sgM) {
          const m2 = new T.Matrix4().makeTranslation(0, sgn.y, sgn.z);
          if (sgn.flip) m2.multiply(new T.Matrix4().makeRotationZ(Math.PI));
          sgM.setMatrixAt(n, M.clone().multiply(m2));
        }
        if (dkM) {
          dkM.setMatrixAt(n, M.clone().multiply(new T.Matrix4().makeTranslation(0, dsk.y, 0.025)));
        }
        if (Math.abs(sp.x) < 1.8)
          W.near.push({
            p: P.p.clone(),
            r: sc * 0.6 + 0.4,
            ms: [im, ie, sgM, dkM].filter(Boolean),
            n,
            hid: false,
            keep: [],
          }); /* hidden when the camera is inside */
        if (P0.glow)
          for (const [gx, gy, gz, gs, gc] of P0.glow) {
            const v = new T.Vector3(gx, gy, gz).applyMatrix4(M);
            glows.push([v, gs * sc, gc]);
          }
      });
      root.add(im);
      if (ie) root.add(ie);
      if (sgM) root.add(sgM);
      if (dkM) {
        dkM.castShadow = true;
        root.add(dkM);
      }
    }
    // warm glows (lamps, windows, tree lights): additive points, cheap
    if (glows.length) {
      const byS = {};
      for (const g of glows) {
        const key = g[1] > 2 ? 'L' : g[1] > 0.9 ? 'M' : 'S';
        (byS[key] = byS[key] || []).push(g);
      }
      for (const key in byS) {
        const A = byS[key],
          pos = [],
          col = [],
          sz = A.reduce((a, g) => a + g[1], 0) / A.length;
        for (const [v, , c] of A) {
          pos.push(v.x, v.y, v.z);
          const q2 = C3(c);
          col.push(q2.r, q2.g, q2.b);
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        root.add(
          new T.Points(
            g,
            new T.PointsMaterial({
              size: sz,
              map: glowTex(),
              vertexColors: true,
              transparent: true,
              opacity: 0.8,
              depthWrite: false,
              blending: T.AdditiveBlending,
            }),
          ),
        );
      }
    }
  }

  /* racers: own 3D character on a wooden sled, knit hat in their colour */
  let SLED = null,
    SLED_ROPE = null;
  function sledGeo() {
    if (SLED) return SLED;
    const H = 1.6,
      L = [],
      Lr = [];
    const Ls = 0.62 * H,
      W2 = 0.36 * H,
      seatY = 0.02 * H;
    const Lp = [];
    for (let i = -2; i <= 2; i++)
      Lp.push([
        new T.BoxGeometry(W2 * 0.19, 0.022 * H, Ls),
        M4(i * W2 * 0.205, seatY, 0, 1),
        i % 2 ? '#F2F2F2' : '#FFFFFF',
      ]); /* painted */
    for (const z of [-Ls * 0.38, 0, Ls * 0.38])
      L.push([new T.BoxGeometry(W2 * 0.9, 0.02 * H, 0.05 * H), M4(0, seatY - 0.02 * H, z, 1), '#8A5A2B']);
    for (const sx of [-1, 1])
      L.push([
        new T.BoxGeometry(0.03 * H, 0.05 * H, Ls * 0.92),
        M4(sx * W2 * 0.53, seatY + 0.03 * H, -Ls * 0.02, 1),
        '#8A5A2B',
      ]);
    for (const sx of [-1, 1]) {
      const RX = 0.6,
        cu = new T.CatmullRomCurve3(
          [].concat(
            RX > 0.5
              ? [
                  new T.Vector3(sx * W2 * RX, seatY + 0.0 * H, -Ls * 0.64),
                  new T.Vector3(sx * W2 * RX, seatY - 0.055 * H, -Ls * 0.56),
                ]
              : [],
            [
              new T.Vector3(sx * W2 * RX, seatY - 0.07 * H, -Ls * 0.45),
              new T.Vector3(sx * W2 * RX, seatY - 0.07 * H, Ls * 0.4),
              new T.Vector3(sx * W2 * RX, seatY - 0.02 * H, Ls * 0.62),
              new T.Vector3(sx * W2 * RX, seatY + 0.08 * H, Ls * 0.66),
              new T.Vector3(sx * W2 * RX, seatY + 0.1 * H, Ls * 0.54),
            ],
          ),
        );
      /* runners stick out past the sides with a tail behind: they show from the chase camera */ if (RX > 0.5)
        for (const z of [-Ls * 0.32, 0, Ls * 0.3])
          Lr.push([
            new T.BoxGeometry(W2 * 0.12, 0.02 * H, 0.035 * H),
            M4(sx * W2 * 0.55, seatY - 0.055 * H, z, 1),
            '#E8C15A',
          ]);
      Lr.push([new T.TubeGeometry(cu, 40, (RX > 0.5 ? 0.022 : 0.018) * H, 8, false), new T.Matrix4(), '#E8C15A']);
    }
    {
      /* a sled, not a tray: solid side skirts that sit on the runners, a curved nose, no stilts */ for (const sx of [
        -1, 1,
      ]) {
        const sh = new T.Shape();
        sh.moveTo(-Ls * 0.44, -0.048 * H);
        sh.lineTo(Ls * 0.4, -0.048 * H);
        sh.quadraticCurveTo(Ls * 0.58, -0.045 * H, Ls * 0.6, 0.05 * H);
        sh.lineTo(Ls * 0.5, 0.055 * H);
        sh.quadraticCurveTo(Ls * 0.45, 0.022 * H, Ls * 0.3, 0.022 * H);
        sh.lineTo(-Ls * 0.44, 0.022 * H);
        sh.quadraticCurveTo(-Ls * 0.52, 0.022 * H, -Ls * 0.5, -0.01 * H);
        sh.quadraticCurveTo(-Ls * 0.49, -0.048 * H, -Ls * 0.44, -0.048 * H);
        const eg = new T.ExtrudeGeometry(sh, {
          depth: 0.024 * H,
          bevelEnabled: true,
          bevelSize: 0.006 * H,
          bevelThickness: 0.006 * H,
          bevelSegments: 2,
          curveSegments: 8,
        });
        eg.rotateY(-Math.PI / 2);
        Lp.push([eg, M4(sx * W2 * 0.5 + 0.012 * H, seatY, 0, 1), '#FFFFFF']);
      }
      const nc = new T.CatmullRomCurve3([
        new T.Vector3(-W2 * 0.5, seatY + 0.05 * H, Ls * 0.56),
        new T.Vector3(0, seatY + 0.085 * H, Ls * 0.62),
        new T.Vector3(W2 * 0.5, seatY + 0.05 * H, Ls * 0.56),
      ]);
      Lp.push([new T.TubeGeometry(nc, 16, 0.03 * H, 8, false), new T.Matrix4(), '#FFFFFF']);
    }

    /* bold from behind: racer-colour back board + side panels, gold trim, pennant */
    Lp.push([new T.BoxGeometry(W2 * 1.06, 0.075 * H, 0.03 * H), M4(0, seatY + 0.05 * H, -Ls * 0.5, 1), '#FFFFFF']);
    for (const sx of [-1, 1])
      Lp.push([
        new T.BoxGeometry(0.022 * H, 0.05 * H, Ls * 0.86),
        M4(sx * W2 * 0.565, seatY + 0.04 * H, -Ls * 0.03, 1),
        '#FFFFFF',
      ]);
    Lr.push([new T.BoxGeometry(W2 * 1.1, 0.016 * H, 0.034 * H), M4(0, seatY + 0.03 * H, -Ls * 0.5, 1), '#F2C94C']);
    /* one clean shape: no pole/flag, no top strip */
    const rope = new T.CatmullRomCurve3([
      new T.Vector3(-W2 * 0.5, seatY + 0.09 * H, Ls * 0.55),
      new T.Vector3(-W2 * 0.25, seatY + 0.2 * H, Ls * 0.3),
      new T.Vector3(W2 * 0.25, seatY + 0.2 * H, Ls * 0.3),
      new T.Vector3(W2 * 0.5, seatY + 0.09 * H, Ls * 0.55),
    ]);
    SLED_ROPE = {
      a: [-W2 * 0.5, seatY + 0.09 * H + 0.09 * H, Ls * 0.55],
      b: [W2 * 0.5, seatY + 0.09 * H + 0.09 * H, Ls * 0.55],
    }; /* live rope */
    // all sleds sit 0.07 H higher so the runners rest on the snow at y = 0
    const lift = new T.Matrix4().makeTranslation(0, 0.09 * H, 0);
    const g1 = mergeGeos(L.map(([g, m, c]) => [g, lift.clone().multiply(m), c])),
      g2 = mergeGeos(Lr.map(([g, m, c]) => [g, lift.clone().multiply(m), c])),
      g3 = mergeGeos(Lp.map(([g, m, c]) => [g, lift.clone().multiply(m), c]));
    return (SLED = { wood: g1, red: g2, slat: g3, seatY: seatY + 0.09 * H, Ls, H });
  }
  function beanie(p, col) {
    if (!p.head || !p.bones.head) return null;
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
      const r = hw * 0.56 /* smaller hat */,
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
      const rm = new T.MeshStandardMaterial({ color: dark, roughness: 1 });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2,
          rib = new T.Mesh(new T.TorusGeometry(r * 1.005, r * 0.018, 4, 24, Math.PI * 0.5), rm);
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
      const pom = new T.Mesh(new T.IcosahedronGeometry(r * 0.24, 2), wh);
      pom.position.y = r * 1.12;
      g.add(pom);
      g.userData.pom = pom;
      const wp = new T.Vector3(
        (b.min.x + b.max.x) / 2,
        Math.min(top - r * 0.78, b.max.y - hh * 0.18),
        (b.min.z + b.max.z) / 2 - hw * 0.03,
      );
      p.root.worldToLocal(wp);
      g.position.copy(wp);
      g.rotation.x = -0.12; /* box is in world space; the rider is not at the origin here */
      p.root.add(g);
      p.root.updateMatrixWorld(true);
      p.bones.head.attach(g);
      g.traverse(m => {
        if (m.isMesh) m.castShadow = true;
      });
      // tuck the hair under the hat: a clipping plane that follows the hat every frame (hair materials copied for this rider only)
      const pl = new T.Plane(),
        pl2 = new T.Plane(),
        nk = p.bones.neck,
        ch = p.bones.chest;
      const tuckUpd = () => {
        g.updateMatrixWorld(true);
        const up = new T.Vector3(0, 1, 0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())).normalize(),
          pt = g.localToWorld(new T.Vector3(0, -r * 0.27, 0));
        pl.setFromNormalAndCoplanarPoint(up.clone().negate(), pt);
        if (nk && ch) {
          const a = nk.getWorldPosition(new T.Vector3()),
            b = ch.getWorldPosition(new T.Vector3()),
            n2 = a.clone().sub(b).normalize();
          pl2.setFromNormalAndCoplanarPoint(
            n2,
            a.addScaledVector(
              n2,
              -hw * 0.05 /* was -.72 */ /* higher: no hair sheet over the back */ /* short: shoulders + back show */,
            ),
          );
        } else pl2.set(new T.Vector3(0, 1, 0), 1e6);
      }; /* hair cut at the shoulders (into the scarf) */
      for (const m of p.hairM || [])
        if (m && m.material && m.material.side === T.BackSide) m.visible = false; /* no ink copy under the hat */
        else
          m &&
            m.traverse(o => {
              if (!o.material) return;
              const cp = x => {
                const y = x.clone();
                y.clippingPlanes = [pl, pl2];
                return y;
              };
              o.material = Array.isArray(o.material) ? o.material.map(cp) : cp(o.material);
            });
      return { g, r, upd: tuckUpd };
    } catch (e) {
      console.warn('sl3 beanie', e && e.message);
      return null;
    }
  }
  function scarfTex(col) {
    const k = 'sc' + col;
    return (
      TX[k] ||
      (TX[k] = tex(
        mkCanvas(64, 256, (c, w, h) => {
          c.fillStyle = col;
          c.fillRect(0, 0, w, h);
          c.fillStyle = 'rgba(255,255,255,.92)';
          for (let y = 20; y < h; y += 56) c.fillRect(0, y, w, 16);
          c.fillStyle = 'rgba(0,0,0,.1)';
          for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h);
        }),
        true,
      ))
    );
  }
  function scarf(p, col) {
    /* a knitted scarf: a wrap at the neck and a tail that flaps behind */
    const nb = p.bones.neck,
      cb = p.bones.chest || p.bones.spine;
    if (!nb || !cb || !p.head) return null;
    try {
      p.root.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(p.head),
        hw = b.max.x - b.min.x,
        np = nb.getWorldPosition(new T.Vector3());
      p.root.worldToLocal(np);
      const c = new T.Color(col).lerp(new T.Color('#ffffff'), 0.05),
        m = new T.MeshStandardMaterial({ map: scarfTex('#' + c.getHexString()), roughness: 0.95, side: T.DoubleSide });
      const g = new T.Group();
      g.position.copy(np);
      g.position.y -= hw * 0.12;
      const r = hw * 0.3;
      const wrap = new T.Mesh(new T.TorusGeometry(r, r * 0.32, 10, 28), m);
      wrap.rotation.x = Math.PI / 2;
      wrap.scale.set(1, 1.05, 1.15);
      g.add(wrap);
      const bk = new T.Vector3(),
        o0 = new T.Vector3();
      {
        const B0 = p.root.parent;
        if (B0) {
          B0.updateMatrixWorld(true);
          bk.copy(B0.localToWorld(new T.Vector3(0, 0, -1)));
          o0.copy(B0.localToWorld(new T.Vector3(0, 0, 0)));
          p.root.worldToLocal(bk);
          p.root.worldToLocal(o0);
          bk.sub(o0);
        }
        if (bk.lengthSq() < 1e-6) bk.set(0, 0, -1);
        bk.y = 0;
        bk.normalize();
      }
      const dn = new T.Vector3(0, -1, 0),
        ac = new T.Vector3().crossVectors(dn, bk).normalize(),
        n = 10,
        len = hw * 1.15,
        wdt = hw * 0.24;
      const mk = (L2, xo) => {
        const geo = new T.PlaneGeometry(1, 1, 1, n);
        const me = new T.Mesh(geo, m);
        me.frustumCulled = false;
        g.add(me);
        return { me, L2, xo };
      };
      const tails = [mk(len, 0.32), mk(len * 0.72, -0.22)];
      const upd = (t, sp, side) => {
        for (const [j, q] of tails.entries()) {
          const A = q.me.geometry.attributes.position,
            arr = A.array,
            back = 0.35 + Math.min(1.25, sp * 1.1);
          for (let i = 0; i < A.count; i++) {
            const row = Math.floor(i / 2),
              u = row / n,
              cx = (i % 2 ? 0.5 : -0.5) * wdt,
              wav = Math.sin(t * (8 + sp * 10) - u * 6 + j * 1.9) * u * (0.05 + sp * 0.12) * q.L2,
              d = u * q.L2;
            const px = bk.x * r * 0.95 + ac.x * (q.xo * r * 2 + cx + side * u * u * 0.2 * q.L2 + wav * 0.5),
              pz = bk.z * r * 0.95 + ac.z * (q.xo * r * 2 + cx + side * u * u * 0.2 * q.L2 + wav * 0.5);
            arr[i * 3] = px + bk.x * Math.sin(back * u) * d;
            arr[i * 3 + 1] = -Math.cos(back * u) * d + wav * 0.3;
            arr[i * 3 + 2] = pz + bk.z * Math.sin(back * u) * d;
          }
          A.needsUpdate = true;
          q.me.geometry.computeVertexNormals();
        }
      };
      p.root.add(g);
      p.root.updateMatrixWorld(true);
      cb.attach(g);
      g.traverse(o => {
        if (o.isMesh) o.castShadow = true;
      });
      upd(0, 0, 0); /* shape the tails now: before the first race frame they were 1 m sheets */
      return { g, upd };
    } catch (e) {
      console.warn('sl3 scarf', e && e.message);
      return null;
    }
  }
  // pose on top of the sitting clip: lean into turns, tuck on boosts, head stays level; q = world-space turn applied in the bone's parent space
  let qW, qP, qL, axW;
  const qInit = () => {
    if (!qW) {
      qW = new T.Quaternion();
      qP = new T.Quaternion();
      qL = new T.Quaternion();
      axW = new T.Vector3();
    }
  };
  let POSED = [];
  function boneTurn(b, ax, ang) {
    if (!b || !ang) return;
    if (!b.userData.slq) {
      b.userData.slq = b.quaternion.clone();
      POSED.push(b);
    }
    b.parent.getWorldQuaternion(qP);
    qW.setFromAxisAngle(ax, ang);
    qL.copy(qP).invert().multiply(qW).multiply(qP);
    b.quaternion.premultiply(qL);
  }
  function poseRider(R, d, st, h, dt) {
    const P = R.person;
    if (!P || !P.root.visible) return;
    qInit();
    R.grp.updateMatrixWorld(true);
    const F = axW.set(Math.sin(h), 0, Math.cos(h)),
      Rt = new T.Vector3(-Math.cos(h), 0, Math.sin(h));
    const lean = st.lean || 0,
      tuckW = (d.boost > 0 || d.inv > 0 ? 0.42 : 0) + clamp((d.v / (st.MAX || 1) - 0.7) * 0.5, 0, 0.14),
      air = st.airU || 0;
    st.tuck = lerp(st.tuck || 0, tuckW, 1 - Math.exp(-dt * 7));
    const tk = st.tuck;
    const B = P.bones;
    boneTurn(B.spine, F, lean * 0.2);
    boneTurn(B.chest, F, lean * 0.15);
    /* bigger body lean */ boneTurn(B.spine, Rt, -tk * 0.5);
    boneTurn(B.chest, Rt, -tk * 0.35);
    boneTurn(B.neck, F, -lean * 0.3);
    boneTurn(B.neck, Rt, tk * 0.5);
    if (air > 0 && st.trick) {
      const a = Math.sin(air * Math.PI);
      for (const [k, sd] of [
        ['upper_armL', 1],
        ['upper_armR', -1],
      ])
        boneTurn(B[k], F, sd * a * 1.1);
    } /* arms out on a trick */
    // both hands on the sled rope: arms a little out to the sides (sign found once per rider), then the rope runs sled -> hand -> hand -> sled
    if (B.upper_armL && B.upper_armR && B.handL && B.handR) {
      if (R.armSg == null) {
        const c0 = (B.chest || B.spine).getWorldPosition(new T.Vector3()),
          h0 = B.handL.getWorldPosition(new T.Vector3()),
          d0 = h0.distanceTo(c0);
        const q0 = B.upper_armL.quaternion.clone();
        boneTurn(B.upper_armL, F, 0.3);
        B.upper_armL.updateMatrixWorld(true);
        const d1 = B.handL.getWorldPosition(new T.Vector3()).distanceTo(c0);
        B.upper_armL.quaternion.copy(q0);
        B.upper_armL.userData.slq = null;
        R.armSg = d1 >= d0 ? 1 : -1;
      }
      const out = 0.9 * (1 - Math.min(1, air * 2) * (st.trick ? 1 : 0));
      boneTurn(B.upper_armL, F, R.armSg * out);
      boneTurn(B.upper_armR, F, -R.armSg * out);
      if (!R.rope) {
        const m = new T.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.9 }),
          g = new T.CylinderGeometry(0.012, 0.012, 1, 6);
        R.rope = [0, 1, 2].map(() => {
          const c = new T.Mesh(g, m);
          c.castShadow = true;
          R.grp.add(c);
          return c;
        });
      }
      R.grp.updateMatrixWorld(true);
      const pa = R.sled.localToWorld(new T.Vector3(...SLED_ROPE.a)),
        pb = R.sled.localToWorld(new T.Vector3(...SLED_ROPE.b)),
        hl = B.handL.getWorldPosition(new T.Vector3()),
        hr = B.handR.getWorldPosition(new T.Vector3());
      const [l1, r1] = hl.distanceTo(pa) < hr.distanceTo(pa) ? [hl, hr] : [hr, hl];
      for (const v of [pa, pb, hl, hr]) R.grp.worldToLocal(v);
      const seg = (c, a, b) => {
        const d = b.clone().sub(a),
          L2 = d.length();
        c.position.copy(a).addScaledVector(d, 0.5);
        c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
        c.scale.set(1, Math.max(0.01, L2), 1);
      };
      seg(R.rope[0], pa, l1);
      seg(R.rope[1], l1, r1);
      seg(R.rope[2], r1, pb);
    }
    {
      /* look back: neck + head + a little spine twist around world up; throw: right arm swings up and over */ const UPa =
        new T.Vector3(0, 1, 0);
      st.look = lerp(st.look || 0, st.lookW || 0, 1 - Math.exp(-dt * 5));
      const lk = st.look;
      if (Math.abs(lk) > 0.01) {
        boneTurn(B.spine, UPa, lk * 0.25);
        boneTurn(B.chest, UPa, lk * 0.3);
        boneTurn(B.neck, UPa, lk * 0.55);
        boneTurn(B.head, UPa, lk * 0.45);
      }
      const tt = (st.now || 0) - (st.throwT || -9);
      if (tt >= 0 && tt < 0.6 && B.upper_armR) {
        const u = tt / 0.6,
          sw = Math.sin(u * Math.PI);
        boneTurn(B.upper_armR, Rt, -sw * 2.2);
      }
    }
    // hands to the sides of the sled on hard turns (grip): shoulders drop toward the turn
    boneTurn(B.shoulderL, F, Math.max(0, lean) * 0.4);
    boneTurn(B.shoulderR, F, Math.min(0, lean) * 0.4);
  }
  const FACE = {
    boost: ['grin', 'wide'],
    drift: ['straight', 'sleepy'],
    hit: ['oh', 'wide'],
    win: ['happy', ''],
    cheer: ['grin', ''],
    look: ['grin', 'wide'],
  }; /* faces, from Kart */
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
  // stars that circle a racer's head after a hit
  function starRing() {
    const g = new T.Group(),
      st = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        R = i % 2 ? 0.045 : 0.11;
      i ? st.lineTo(Math.cos(a) * R, -Math.sin(a) * R) : st.moveTo(Math.cos(a) * R, -Math.sin(a) * R);
    }
    const sg = new T.ExtrudeGeometry(st, { depth: 0.03, bevelEnabled: false }),
      m = new T.MeshBasicMaterial({ color: 0xffe14a, toneMapped: false });
    for (let i = 0; i < 5; i++) {
      const q = new T.Mesh(sg, m);
      q.userData.a = (i / 5) * TAU;
      g.add(q);
    }
    g.visible = false;
    return g;
  }
  const RIG = new Map();
  let emoP = null;
  const emoMod = () => emoP || (emoP = import((window.GN3D_ROOT || '/') + 'games/gnemote.js?v=1').catch(() => null));
  function racerRig(s, ch, col, chKey) {
    let R = RIG.get(s);
    if (R && R.chKey !== chKey) {
      disposeRig(R);
      RIG.delete(s);
      R = null;
    }
    if (!R) {
      R = { grp: new T.Group(), chKey, col, person: null };
      RIG.set(s, R);
      scene.add(R.grp);
      R.grp.scale.setScalar(K.sledS || 1);
      const sh = new T.Mesh(
        new T.PlaneGeometry(1.3, 1.9),
        new T.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 1.6, depthWrite: false }),
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      R.grp.add(sh);
      R.shadow = sh;
      R.body = new T.Group();
      R.grp.add(R.body);
      const S = sledGeo();
      R.sledM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 });
      if (FIN) FIN.rim(R.sledM);
      const w = new T.Mesh(S.wood, R.sledM),
        r = new T.Mesh(S.red, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.55 }));
      R.paintM = new T.MeshPhysicalMaterial({
        vertexColors: true,
        color: C3(col).lerp(C3('#ffffff'), 0.12),
        roughness: 0.32,
        clearcoat: 0.5,
        clearcoatRoughness: 0.25,
      });
      if (FIN) FIN.rim(R.paintM);
      const pt = new T.Mesh(S.slat, R.paintM);
      w.castShadow = r.castShadow = pt.castShadow = true;
      R.sled = new T.Group();
      R.sled.add(w);
      R.sled.add(r);
      R.sled.add(pt);
      /* sled in the player's colour */ R.body.add(R.sled);
      // stand-in until the character arrives: a round body in their colour + a hat
      const lite = new T.Group();
      const tor = new T.Mesh(new T.CapsuleGeometry(0.2, 0.25, 4, 10), std(C3(col)));
      tor.position.set(0, S.seatY + 0.32, -0.12);
      lite.add(tor);
      const hd = new T.Mesh(new T.SphereGeometry(0.17, 14, 10), std(C3('#F2C3A0')));
      hd.position.set(0, S.seatY + 0.72, -0.12);
      lite.add(hd);
      const ht = new T.Mesh(
        new T.SphereGeometry(0.18, 14, 10, 0, TAU, 0, Math.PI * 0.55),
        std(C3(col), { roughness: 0.95 }),
      );
      ht.position.copy(hd.position);
      ht.position.y += 0.03;
      lite.add(ht);
      lite.traverse(m => {
        if (m.isMesh) m.castShadow = true;
      });
      R.lite = lite;
      R.body.add(lite);
    }
    if (!R.person && ch && !R.pBusy && G3) {
      R.pBusy = 1;
      Promise.all([G3.preload(ch), emoMod()])
        .then(([, em]) => {
          if (RIG.get(s) !== R) return;
          const P = G3.make(ch);
          if (em && !V.emoOk) {
            try {
              em.install(G3, P);
              V.emoOk = 1;
            } catch (error) {
              report(error);
            }
          }
          if (P.shadow) P.shadow.visible = false;
          P.play('drive', { fade: 0 });
          P.update(0.2);
          const S = sledGeo();
          R.body.add(P.root);
          R.body.updateMatrixWorld(true);
          P.root.updateMatrixWorld(true);
          const hp = (P.bones.hips || P.root).getWorldPosition(new T.Vector3());
          R.body.worldToLocal(hp);
          P.root.position.set(-hp.x, S.seatY + 0.085 * S.H - hp.y, -S.Ls * 0.1 - hp.z).add(P.root.position);
          R.hat = beanie(P, R.col);
          R.scarf = scarf(P, R.col);
          try {
            const CB = P.bones.chest || P.bones.spine;
            if (CB) {
              const num = String(+String(s).replace(/\D/g, '') || 1);
              const bt = tex(
                mkCanvas(128, 128, (c, w, h) => {
                  c.fillStyle = '#ffffff';
                  c.beginPath();
                  c.roundRect ? c.roundRect(6, 10, 116, 108, 18) : c.rect(6, 10, 116, 108);
                  c.fill();
                  c.lineWidth = 12;
                  c.strokeStyle = R.col;
                  c.stroke();
                  c.fillStyle = R.col;
                  c.font = '900 78px Fredoka, ui-rounded, system-ui, sans-serif';
                  c.textAlign = 'center';
                  c.textBaseline = 'middle';
                  c.fillText(num, 64, 68);
                }),
              );
              const bib = new T.Mesh(
                new T.PlaneGeometry(0.2 * (K.bibS || 1), 0.18 * (K.bibS || 1)),
                new T.MeshStandardMaterial({ map: bt, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }),
              );
              R.body.updateMatrixWorld(true);
              const cp = CB.getWorldPosition(new T.Vector3());
              R.body.worldToLocal(cp);
              bib.position.set(cp.x, cp.y + (K.bibY != null ? K.bibY : 0.02), cp.z - (K.bibZ || 0.135));
              bib.rotation.set(-0.12, Math.PI, 0);
              R.body.add(bib);
              R.body.updateMatrixWorld(true);
              CB.attach(bib);
              R.bib = bib;
            }
          } catch (error) {
            report(error);
          }
          /* racing bib */ P.root.traverse(m => {
            if (!m.isMesh) return;
            m.castShadow = true;
            if (FIN && !/hair|brow|lash|liner|eye/i.test((m.name || '') + ' ' + ((m.parent && m.parent.name) || '')))
              [].concat(m.material).forEach(q => FIN.rim(q));
          });
          /* lavi-3d-finish soft rim on the rider */ R.person = P;
          R.lite.visible = false;
          V.newP = 1; /* pose them even while the countdown holds the race clock */
        })
        .catch(e => console.warn('sl3 rider', e && e.message))
        .finally(() => {
          R.pBusy = 0;
        });
    }
    return R;
  }
  function disposeRig(R) {
    scene.remove(R.grp);
    try {
      R.person && R.person.dispose();
    } catch (error) {
      report(error);
    }
  }

  /* items on the road: coal + snowballs */
  const POOL = {};
  function itemMesh(k) {
    if (k === 'coal') {
      const g = new T.Group();
      const r = rnd(9);
      for (let i = 0; i < 4; i++) {
        const m = new T.Mesh(
          new T.DodecahedronGeometry(0.16 + r() * 0.08, 0),
          std(C3('#24242E'), { roughness: 0.45, metalness: 0.3 }),
        );
        m.position.set((r() - 0.5) * 0.35, 0.12, (r() - 0.5) * 0.3);
        m.rotation.set(r() * 3, r() * 3, 0);
        m.castShadow = true;
        g.add(m);
      }
      const e = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshBasicMaterial({ color: 0xff6a2a }));
      e.position.y = 0.14;
      g.add(e);
      return g;
    }
    const g = new T.Group();
    const m = new T.Mesh(new T.IcosahedronGeometry(0.32, 2), std(C3('#FFFFFF'), { roughness: 0.9 }));
    m.castShadow = true;
    m.position.y = 0.4;
    g.add(m);
    return g;
  }
  function poolGet(k, n) {
    const P = (POOL[k] = POOL[k] || []);
    while (P.length <= n) {
      const o = itemMesh(k);
      o.visible = false;
      scene.add(o);
      P.push(o);
    }
    return P[n];
  }
  function poolHideAll() {
    for (const k in POOL) for (const o of POOL[k]) o.visible = false;
  }

  /* snow falling around the camera */
  let FLAKE = null;
  function flakes() {
    if (FLAKE) return FLAKE;
    const n = 1700 /* more snowfall */,
      pos = new Float32Array(n * 3),
      r = rnd(23);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (r() - 0.5) * 60;
      pos[i * 3 + 1] = r() * 24;
      pos[i * 3 + 2] = (r() - 0.5) * 60;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const p = new T.Points(
      g,
      new T.PointsMaterial({
        size: 0.11,
        map: glowTex(),
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    p.frustumCulled = false;
    scene.add(p);
    return (FLAKE = p);
  }

  /* soft sled sound: a low snow hiss that follows speed (lowpassed, quiet), off when muted or not racing */
  let SND = null;
  function sound(G, X) {
    if (window.__xwarm) return;
    const L0 = window.L;
    if (!L0 || !L0.ac) return;
    const a = L0.ac();
    if (!a || a.state !== 'running') return;
    if (!SND) {
      const n = a.sampleRate * 2,
        b = a.createBuffer(1, n, a.sampleRate),
        ch = b.getChannelData(0);
      let l = 0;
      for (let i = 0; i < n; i++) {
        l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
        ch[i] = l * 5;
      }
      const src = a.createBufferSource();
      src.buffer = b;
      src.loop = true;
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 700;
      const g = a.createGain();
      g.gain.value = 0;
      src.connect(f).connect(g).connect(a.destination);
      src.start();
      SND = { g, f, a, last: 0 };
      setInterval(() => {
        if (performance.now() - SND.last > 400) SND.g.gain.setTargetAtTime(0, SND.a.currentTime, 0.1);
      }, 300);
    }
    SND.last = performance.now();
    let v = 0,
      off = 0;
    for (const s of G.P) {
      const d = G.sides[s];
      if (d.fin || d.air > 0) continue;
      v = Math.max(v, d.v / X.MAX);
      if (Math.abs(d.x) > 1.02) off = 1;
    }
    const q = L0.muted || G.done ? 0 : clamp(v, 0, 1.3) * 0.05 * (off ? 1.4 : 1);
    SND.g.gain.setTargetAtTime(q, a.currentTime, 0.08);
    SND.f.frequency.setTargetAtTime(420 + v * 800 + (off ? 250 : 0), a.currentTime, 0.1);
  }
  /* the frame */
  const tv3 = (x, y, z) => new T.Vector3(x, y, z);
  let A1, A2, A3, vTmp, vTmp2, pv0, pv1;
  function setupTmp() {
    A1 = tmpAt();
    A2 = tmpAt();
    A3 = tmpAt();
    vTmp = new T.Vector3();
    vTmp2 = new T.Vector3();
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
  const charOf = s => {
    try {
      return window.CH && CH.get ? CH.get(s) : null;
    } catch (_) {
      return null;
    }
  };
  const keyOf = c => {
    try {
      return JSON.stringify(G3.look(c));
    } catch (_) {
      return '';
    }
  };

  // once per frame: put every racer on the track, pose them, make snow spray / sparks / flames
  function frame(G, X, dt) {
    const TR = W.TR,
      SEG = X.SEG,
      now = G.t;
    for (const s of G.P) {
      const d = G.sides[s],
        ch = charOf(s),
        R = racerRig(s, ch, G.col[s], keyOf(ch) + G.col[s]);
      const st = (R.st = R.st || { drift: 0, lean: 0, mood: '', moodT: -9, lastPl: d.place, lastCanes: d.canes });
      st.drift = lerp(st.drift, d.drift ? d.drift.dir : 0, 1 - Math.exp(-dt * 6));
      const z = d.z + X.PZ;
      st.MAX = X.MAX;
      const airU = d.air > 0 && d.airT ? 1 - d.air / d.airT : 0;
      st.airU = airU;
      st.trick = !!d.trick;
      const trickA =
        d.air > 0 && d.trick
          ? clamp((G.t - d.trickT) / Math.max(0.2, d.air + (G.t - d.trickT)), 0, 1) * TAU * (d.trickDir || 1)
          : 0; /* air + trick spin */
      const yaw = clamp((d.steer || 0) * 0.1 + st.drift * 0.38, -0.6, 0.6) + (d.spin > 0 ? d.spinA || 0 : 0) - trickA;
      at(TR, SEG, z, d.x, A1, 0);
      const p = A1.p;
      R.grp.visible = true;
      R.grp.position.copy(p);
      R.grp.rotation.set(0, A1.h + yaw, 0);
      const airH = airU > 0 ? 4 * (0.9 + 0.9 * (d.airT || 0.8)) * airU * (1 - airU) : 0,
        hop = (d.hop > 0 ? Math.sin((1 - d.hop / 0.16) * Math.PI) * 0.28 : 0) + airH;
      st.lean = lerp(st.lean, d.lean || 0, 1 - Math.exp(-dt * 10));
      /* a soft spring under the sled */ {
        const v = d.v || 0,
          h = Math.min(dt, 0.05),
          up = hop > 0.03,
          now = G.t;
        if (st.gsV == null || !(dt > 0) || now < st.gsT || now - st.gsT > 0.5) {
          st.gsP = st.gsW = st.gsA = st.gsS = st.gsY = st.gsZ = 0;
          st.gsU = up;
        } else {
          const a = clamp((v - st.gsV) / (st.MAX || X.MAX || 1) / dt, -3, 3);
          st.gsA += (a - st.gsA) * (1 - Math.exp(-h * 14));
          st.gsS += (st.gsA - st.gsS) * (1 - Math.exp(-h * 1.6));
          const w = d.spin > 0 || up ? 0 : clamp((st.gsA - st.gsS * 0.75) * 0.13, -0.11, 0.09);
          if (st.gsU && !up) {
            st.gsZ = -clamp(0.5 + (st.gsH || 0) * 0.7, 0.5, 1.5);
            st.gsH = 0;
          }
          if (up) st.gsH = Math.max(st.gsH || 0, hop);
          st.gsU = up;
          for (let i = 0; i < 2; i++) {
            st.gsW += (((w - st.gsP) * 120 - st.gsW * 12) * h) / 2;
            st.gsP += (st.gsW * h) / 2;
            st.gsZ += ((-st.gsY * 260 - st.gsZ * 17) * h) / 2;
            st.gsY += (st.gsZ * h) / 2;
          }
          st.gsP = clamp(st.gsP, -0.13, 0.11);
          st.gsY = clamp(st.gsY, -0.07, 0.04);
        }
        st.gsV = v;
        st.gsT = now;
      }
      const gsR = up2 =>
        up2
          ? 0
          : clamp((d.v || 0) / (X.MAX || 1), 0, 1.2) *
            0.006 *
            Math.sin(G.t * 37 + (st.gsF = st.gsF || Math.random() * 6)) *
            Math.sin(G.t * 11.3);
      R.body.position.y = hop + (st.gsY || 0) + gsR(hop > 0.03);
      R.body.rotation.set(
        -(st.gsP || 0) - (d.boost > 0 ? 0.06 : 0) + (airU > 0 ? (airU - 0.45) * 0.5 : hop * 0.3),
        0,
        st.lean * 0.2 - A1.b * 0.8,
      );
      R.shadow.scale.setScalar(1 / (1 + hop * 1.5));
      R.shadow.rotation.z = 0;
      R.pos = p.clone();
      R.th = A1.h;
      R.h = A1.h + yaw;
      R.b = A1.b;
      R.hop = hop - airH;
      R.air = airH;
      R.d = d;
      R.hd = A1.h + yaw + trickA; /* camera + pose ignore the trick spin */
      // moods: cheer when passing someone or finishing top 3, a jolt on a spin-out
      {
        /* look back over the shoulder at a rival close behind, or just after passing someone */ st.now = now;
        let lw = 0;
        for (const o of G.P) {
          if (o === s) continue;
          const e = G.sides[o];
          let dz = d.z - e.z;
          if (dz > G.LEN / 2) dz -= G.LEN;
          if (dz < -G.LEN / 2) dz += G.LEN;
          if (dz > SEG * 1.5 && dz < SEG * 14 && !d.fin) lw = e.x > d.x ? -1 : 1;
        }
        if (d.place < st.lastPl && G.t > 3) st.lookT = now;
        if (now - (st.lookT || -9) < 1.3) lw = lw || 1;
        if (!lw && Math.abs(d.lean || 0) > 0.45) lw = clamp(-(d.lean || 0) * (K.faceT || 0.5), -0.6, 0.6);
        /* glance toward the swung camera on turns so the face shows */ st.lookW = d.spin > 0 || d.air > 0 ? 0 : lw;
      }
      {
        /* throw + hit show */ const th = G.proj.find(q => q.by === s && !q.seen3);
        if (th) {
          th.seen3 = 1;
          st.throwT = now;
          for (let i = 0; i < 14; i++)
            emit(
              G,
              tv3(p.x, p.y + 1.3, p.z),
              tv3((Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3),
              CC('#FFFFFF'),
              0.2,
              0.5,
              'glit',
            );
        }
        const hz = G.haz.find(q => q.by === s && !q.seen3);
        if (hz) {
          hz.seen3 = 1;
          st.throwT = now;
          for (let i = 0; i < 18; i++)
            emit(
              G,
              tv3(p.x, p.y + 0.5, p.z),
              tv3((Math.random() - 0.5) * 2, 0.8 + Math.random() * 1.5, (Math.random() - 0.5) * 2),
              CC('#3A3348'),
              0.35,
              0.9,
              'dust',
            );
        }
        if (d.spin > 0 && !st.spun) {
          st.spun = 1;
          for (let i = 0; i < 60; i++) {
            const a = Math.random() * TAU,
              v = 2 + Math.random() * 5;
            emit(
              G,
              tv3(p.x, p.y + 0.5 + Math.random() * 0.8, p.z),
              tv3(Math.cos(a) * v, 2 + Math.random() * 4, Math.sin(a) * v),
              i % 3 ? 0 : CC('#FFFFFF'),
              0.3 + Math.random() * 0.35,
              0.9,
              i % 3 ? 'dust' : 'glit',
            );
          }
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * TAU;
            emit(
              G,
              tv3(p.x + Math.cos(a) * 0.3, p.y + 1.6, p.z + Math.sin(a) * 0.3),
              tv3(Math.cos(a) * 3.5, 1.2, Math.sin(a) * 3.5),
              CC(i % 2 ? '#FFE14A' : '#FFFFFF'),
              0.22,
              0.6,
              'spark',
            );
          }
        }
        if (!(d.spin > 0)) st.spun = 0;
        if (!R.stars) {
          R.stars = starRing();
          R.grp.add(R.stars);
        }
        R.stars.visible = d.spin > 0 && !!R.person;
        if (R.stars.visible) {
          R.stars.position.set(0, 1.62 + hop, -0.05);
          R.stars.rotation.y = now * 6;
          for (const q of R.stars.children) {
            const a = q.userData.a;
            q.position.set(Math.cos(a) * 0.32, Math.sin(now * 8 + a * 2) * 0.04, Math.sin(a) * 0.32);
            q.rotation.y = -now * 6;
          }
        }
      }
      if (d.place < st.lastPl && G.t > 3) {
        st.mood = 'cheer';
        st.moodT = now;
      }
      st.lastPl = d.place;
      if (d.spin > 0) {
        st.mood = 'hit';
        st.moodT = now;
      }
      if (d.trickOk && G.t - d.trickOk < 0.9) {
        st.mood = 'cheer';
        st.moodT = now;
      }
      if (d.fin && d.place <= 3) st.mood = 'cheer';
      else if (now - st.moodT > 1.6 && !d.fin) st.mood = '';
      if (R.person) {
        const P = R.person,
          want = st.mood || (Math.abs(st.lean) > 0.55 ? (st.lean > 0 ? 'driveR' : 'driveL') : 'drive');
        if (want !== R.anim) {
          R.anim = want;
          try {
            P.play(want === 'cheer' ? 'sitcheer' : want === 'hit' ? 'hit' : want, {
              fade: want === 'hit' ? 0.08 : 0.22,
            });
          } catch (error) {
            report(error);
          }
        }
        P.root.visible = true;
        faceE(
          R,
          d.spin > 0
            ? 'hit'
            : d.fin && d.place <= 3
              ? 'win'
              : st.mood === 'cheer'
                ? 'cheer'
                : d.boost > 0 || d.inv > 0
                  ? 'boost'
                  : st.lookW
                    ? 'look'
                    : d.drift
                      ? 'drift'
                      : '',
          dt,
          now,
        );
      }
      // hot cocoa: the sled glows gold
      if (!!(d.inv > 0) !== !!R.invNow) {
        R.invNow = d.inv > 0;
        for (const m of [R.sledM, R.paintM]) {
          m.emissive.set(R.invNow ? 0xffb030 : 0x000000);
          m.emissiveIntensity = R.invNow ? 0.6 : 0;
        }
      }
      // particles
      const back = vTmp.set(-Math.sin(R.h), 0, -Math.cos(R.h)),
        right = vTmp2.set(-Math.cos(R.h), 0, Math.sin(R.h)),
        pct = d.v / X.MAX,
        off = Math.abs(d.x) > 1.02;
      const runner = (sx, bz) =>
        tv3(p.x + right.x * sx * 0.3 + back.x * bz, p.y + 0.06 + hop, p.z + right.z * sx * 0.3 + back.z * bz);
      if (((pct > 0.15 && !d.fin) || d.drift) && !(d.air > 0)) {
        const n = Math.min(
          10,
          Math.ceil(dt * (d.drift ? 170 : off ? 120 : 85 + Math.abs(st.lean) * 70) * (0.5 + pct) /* more spray */),
        );
        for (let i = 0; i < n; i++) {
          const sx = i % 2 ? 1 : -1,
            q = runner(sx, 0.45);
          const side = d.drift ? -d.drift.dir : 0;
          emit(
            G,
            q,
            tv3(
              back.x * (1.5 + Math.random() * 2) + right.x * (sx * 0.8 + side * 2.2) * Math.random(),
              0.9 + Math.random() * 1.6 * (0.5 + pct),
              back.z * (1.5 + Math.random() * 2) + right.z * (sx * 0.8 + side * 2.2) * Math.random(),
            ),
            0,
            0.32 + Math.random() * 0.3,
            0.55 + Math.random() * 0.3,
            'dust',
          );
        }
      }
      if (d.drift && !d.fin && d.drift.t < 0.8 && Math.random() < dt * 50)
        for (const sx of [-1, 1])
          emit(
            G,
            runner(sx, 0.5),
            tv3(
              back.x * 1.2 + (Math.random() - 0.5) * 2,
              0.8 + Math.random() * 1.2,
              back.z * 1.2 + (Math.random() - 0.5) * 2,
            ),
            CC('#E8F4FF'),
            0.12,
            0.25,
            'spark',
          ); /* drift starts sparkling at once */
      if (pct > 0.55 && !d.fin && !(d.air > 0) && Math.random() < dt * 30 * pct)
        emit(
          G,
          runner(Math.random() < 0.5 ? -1 : 1, 0.2),
          tv3(back.x * 3 + (Math.random() - 0.5), 0.6 + Math.random(), back.z * 3 + (Math.random() - 0.5)),
          CC('#FFFFFF'),
          0.09,
          0.3,
          'glit',
        ); /* ice glints at speed */
      if (d.drift && !d.fin) {
        const tt = d.drift.t;
        let lv = null;
        for (const k of SPK) if (tt >= k[0]) lv = k;
        if (lv) {
          const n = Math.ceil(dt * 120);
          for (let i = 0; i < n; i++)
            for (const sx of [-1, 1]) {
              const q = runner(sx, 0.5);
              emit(
                G,
                q,
                tv3(
                  back.x * 1.5 + (Math.random() - 0.5) * 3 + right.x * sx * 1.2,
                  1 + Math.random() * 2.2,
                  back.z * 1.5 + (Math.random() - 0.5) * 3 + right.z * sx * 1.2,
                ),
                CC(Math.random() < 0.6 ? lv[1] : lv[2]),
                0.14 + Math.random() * 0.1,
                0.3,
                'spark',
              );
            }
        }
      }
      if (d.boost > 0 && !d.fin) {
        for (let i = 0; i < Math.ceil(dt * 120); i++)
          for (const sx of [-0.15, 0.15]) {
            const q = runner(sx, 0.62);
            q.y += 0.12;
            emit(
              G,
              q,
              tv3(back.x * (4 + Math.random() * 3), 0.3 + Math.random(), back.z * (4 + Math.random() * 3)),
              CC(['#FF5FB8', '#FFAE3D', '#FFF2B0'][i % 3]),
              0.26 + Math.random() * 0.16,
              0.2,
              'flame',
            );
          }
      }
      if (d.landT && d.landT !== st.landSeen) {
        st.landSeen = d.landT;
        for (let i = 0; i < 40; i++) {
          const a = Math.random() * TAU,
            v = 2 + Math.random() * 3;
          emit(
            G,
            tv3(p.x + Math.cos(a) * 0.4, p.y + 0.1, p.z + Math.sin(a) * 0.4),
            tv3(Math.cos(a) * v, 1.5 + Math.random() * 2.5, Math.sin(a) * v),
            0,
            0.35 + Math.random() * 0.3,
            0.7,
            'dust',
          );
        }
      } /* landing puff */
      if (d.inv > 0 && Math.random() < dt * 40)
        emit(
          G,
          tv3(p.x + (Math.random() - 0.5) * 1.2, p.y + 0.3 + Math.random() * 1.1, p.z + (Math.random() - 0.5) * 1.2),
          tv3(0, 1.2, 0),
          CC(['#FFE36B', '#FFFFFF', '#FFB070'][Math.floor(Math.random() * 3)]),
          0.2,
          0.5,
          'glit',
        );
      if (d.canes > st.lastCanes)
        for (let i = 0; i < 12; i++)
          emit(
            G,
            tv3(p.x + (Math.random() - 0.5) * 0.6, p.y + 0.7 + Math.random() * 0.5, p.z + (Math.random() - 0.5) * 0.6),
            tv3((Math.random() - 0.5) * 3, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 3),
            CC(i % 2 ? '#FF4F7B' : '#FFFFFF'),
            0.18,
            0.5,
            'glit',
          );
      st.lastCanes = d.canes;
    }
    for (const [s, R] of RIG) if (!G.sides[s]) R.grp.visible = false;
    stepParts(G, dt);
    drawParts(G);
    // coal + snowballs
    poolHideAll();
    const cnt = {};
    const put = (k, z, x, y) => {
      const n = (cnt[k] = cnt[k] || 0);
      cnt[k]++;
      const o = poolGet(k, n);
      at(TR, SEG, z, x, A2, y || 0);
      o.position.copy(A2.p);
      o.rotation.set(0, A2.h, 0);
      o.visible = true;
      return o;
    };
    for (const h of G.haz) put('coal', h.z, h.x);
    for (const q of G.proj) {
      const o = put('ball', q.z, q.x, 0.25 + Math.abs(Math.sin(now * 9)) * 0.3);
      o.scale.setScalar(1.6);
      o.children[0].rotation.x += dt * 12;
      const n = Math.ceil(dt * 70);
      for (let i = 0; i < n; i++)
        emit(
          G,
          o.position.clone().add(tv3((Math.random() - 0.5) * 0.3, 0.5, (Math.random() - 0.5) * 0.3)),
          tv3((Math.random() - 0.5) * 0.6, 0.3 + Math.random() * 0.5, (Math.random() - 0.5) * 0.6),
          i % 2 ? CC('#FFFFFF') : 0,
          0.3,
          0.5,
          i % 2 ? 'glit' : 'dust',
        );
    } /* bigger snowball with a sparkly trail */
    for (const b of POSED) {
      if (b.userData.slq) {
        b.quaternion.copy(b.userData.slq);
        b.userData.slq = null;
      }
    }
    POSED = []; /* undo last frame's offsets */
    const nw = performance.now();
    try {
      G3.tick(Math.min(0.05, dt));
    } catch (error) {
      report(error);
    }
    V.lastTick = nw;
    for (const [s, R] of RIG) {
      if (!G.sides[s] || !R.person) continue;
      const d = G.sides[s];
      try {
        poseRider(R, d, R.st, R.hd != null ? R.hd : R.h, dt);
        if (R.scarf) R.scarf.upd(G.t, clamp(d.v / X.MAX, 0, 1.3), -(R.st.lean || 0));
        if (R.hat) R.hat.upd();
      } catch (error) {
        report(error);
      }
    }
    try {
      sound(G, X);
    } catch (error) {
      report(error);
    }
    if (W.traffic && G.P && G.LEN) {
      /* someone ahead in every view: an unseen village sledder hops to 20-34 segments ahead of a racer with nobody close in front */ V.ahT =
        (V.ahT || 0) + dt;
      if (V.ahT > 0.5) {
        V.ahT = 0;
        const L = G.LEN,
          ahead = (from, to) => {
            let q = to - from;
            q %= L;
            if (q < 0) q += L;
            return q;
          },
          RZ = G.P.filter(x => G.sides[x] && !G.sides[x].fin).map(x => G.sides[x].z);
        for (const rz of RZ) {
          if (
            W.traffic.some(q => {
              const a2 = ahead(rz, q.z);
              return a2 > SEG * 3 && a2 < SEG * 36;
            }) ||
            RZ.some(z2 => {
              const a2 = ahead(rz, z2);
              return a2 > SEG * 3 && a2 < SEG * 36;
            })
          )
            continue;
          const free = W.traffic.find(q =>
            RZ.every(z2 => {
              const a2 = ahead(z2, q.z);
              return a2 > SEG * 90 && a2 < L - SEG * 12;
            }),
          );
          if (free) {
            free.z = (rz + SEG * (20 + Math.random() * 14)) % L;
          }
        }
      }
    }
    if (W.traffic)
      for (const q of W.traffic) {
        q.z = (q.z + dt * X.MAX * q.v) % G.LEN;
        const sx = q.x + Math.sin(G.t * 0.6 + q.w) * 0.08;
        at(W.TR, SEG, q.z, sx, A1, 0);
        q.g.position.copy(A1.p);
        q.g.rotation.set(
          Math.sin(G.t * 2.3 + q.w) * 0.012,
          A1.h + Math.cos(G.t * 0.6 + q.w) * 0.06,
          -A1.b * 0.8 - Math.cos(G.t * 0.6 + q.w) * 0.05,
        );
        q.g.position.y += Math.abs(Math.sin(G.t * 9 + q.w * 3)) * 0.008;
        q.g.visible = true;
        if (Math.random() < dt * 20)
          emit(
            G,
            tv3(A1.p.x - Math.sin(A1.h) * 0.5, A1.p.y + 0.08, A1.p.z - Math.cos(A1.h) * 0.5),
            tv3(
              -Math.sin(A1.h) * 1.5 + (Math.random() - 0.5),
              0.6 + Math.random(),
              -Math.cos(A1.h) * 1.5 + (Math.random() - 0.5),
            ),
            0,
            0.25,
            0.45,
            'dust',
          );
      }
    if (W.balloons && W.skyC) {
      const [cx, cz] = W.skyC;
      for (const b of W.balloons) {
        b.a += dt * b.sp;
        b.g.position.set(cx + Math.cos(b.a) * b.R, b.y + Math.sin(now * 0.4 + b.a * 3) * 3, cz + Math.sin(b.a) * b.R);
      }
      for (const f of W.birds) {
        f.a += dt * 0.07;
        f.g.position.set(cx + Math.cos(f.a) * f.R, f.y + Math.sin(now * 0.7 + f.a) * 4, cz + Math.sin(f.a) * f.R);
        f.g.rotation.y = -f.a;
        f.g.children.forEach((b, i) => {
          b.scale.y = 0.4 + Math.abs(Math.sin(now * 7 + i)) * 0.9;
        });
      }
    }
    if (W.fans) {
      const C = W.fans,
        M = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        sc = new T.Vector3(1.7, 1.7, 1.7),
        v = new T.Vector3(),
        w2 = new T.Vector3();
      C.pp.forEach((p, n) => {
        const j = Math.max(0, Math.sin(now * (5 + (n % 4)) + p.ph)) * 0.09;
        v.copy(p.p);
        v.y += j;
        e.set(0, p.h, 0);
        q.setFromEuler(e);
        M.compose(v, q, sc);
        C.ib.setMatrixAt(n, M);
        C.ih.setMatrixAt(n, M);
        C.it.setMatrixAt(n, M);
        for (const sd of [-1, 1]) {
          const wav = Math.sin(now * 7 + p.ph + sd) * 0.5;
          e.set(0, p.h, sd * (2.5 + wav * sd));
          q.setFromEuler(e);
          w2.copy(v).add(new T.Vector3(Math.cos(p.h) * sd * 0.24, 0, -Math.sin(p.h) * sd * 0.24));
          M.compose(w2, q, sc);
          C.ia.setMatrixAt(n * 2 + (sd > 0 ? 1 : 0), M);
          if (sd > 0) {
            e.set(0, p.h + Math.sin(now * 5 + p.ph) * 0.5, sd * (2.5 + wav * sd) - 2.2);
            q.setFromEuler(e);
            M.compose(w2, q, sc);
            C.fl.setMatrixAt(n, M);
          }
        }
      });
      for (const m of [C.ib, C.ih, C.ia, C.it, C.fl]) m.instanceMatrix.needsUpdate = true;
    } /* fans */
    if (W.crowd) {
      const C = W.crowd,
        M = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        sc = new T.Vector3(1, 1, 1),
        v = new T.Vector3();
      const hype = G.ready || G.t < 4 || G.P.some(x => G.sides[x].fin && G.t - G.sides[x].fin < 6) ? 1 : 0.35;
      C.pp.forEach((p, n) => {
        const j = Math.max(0, Math.sin(now * (6 + (n % 4)) + p.ph)) * 0.12 * hype;
        v.copy(p.p);
        v.y += j;
        e.set(0, p.h, 0);
        q.setFromEuler(e);
        M.compose(v, q, sc);
        C.ib.setMatrixAt(n, M);
        C.ih.setMatrixAt(n, M);
        for (const sd of [-1, 1]) {
          const wav = hype > 0.5 ? Math.sin(now * 9 + p.ph) * 0.6 : 0;
          e.set(0, p.h, sd * (2.6 + wav * sd));
          q.setFromEuler(e);
          const w2 = v.clone().add(new T.Vector3(Math.cos(p.h) * sd * 0.14, 0, -Math.sin(p.h) * sd * 0.14));
          M.compose(w2, q, sc);
          C.ia.setMatrixAt(n * 2 + (sd > 0 ? 1 : 0), M);
        }
      });
      C.ib.instanceMatrix.needsUpdate = C.ih.instanceMatrix.needsUpdate = C.ia.instanceMatrix.needsUpdate = true;
    }
    {
      /* fanfare: confetti over the line at GO, confetti + fireworks when someone finishes */ const go =
        !G.ready && G.t > 0.05 && G.t < 0.5 && !V.goFx;
      if (go && W.crowd) {
        V.goFx = 1;
        atI(TR, W.crowd.li, 0, A2, 2.6);
        for (let i = 0; i < 160; i++)
          emit(
            G,
            tv3(A2.p.x + (Math.random() - 0.5) * 8, A2.p.y + Math.random() * 1.5, A2.p.z + (Math.random() - 0.5) * 3),
            tv3((Math.random() - 0.5) * 4, 1 + Math.random() * 4, (Math.random() - 0.5) * 4),
            CC(['#FF5FA8', '#FFD24A', '#3DD68C', '#4FA3FF', '#FFFFFF'][i % 5]),
            0.16,
            2.2,
            'glit',
          );
      }
      if (G.ready) V.goFx = 0;
      for (const x of G.P) {
        const e2 = G.sides[x],
          R2 = RIG.get(x);
        if (e2.fin && !e2.fx6 && R2 && R2.pos) {
          e2.fx6 = 1;
          V.fwT = now;
          for (let i = 0; i < 120; i++)
            emit(
              G,
              tv3(
                R2.pos.x + (Math.random() - 0.5) * 2,
                R2.pos.y + 2 + Math.random(),
                R2.pos.z + (Math.random() - 0.5) * 2,
              ),
              tv3((Math.random() - 0.5) * 5, 2 + Math.random() * 4, (Math.random() - 0.5) * 5),
              CC(['#FF5FA8', '#FFD24A', '#3DD68C', '#4FA3FF', '#FFFFFF'][i % 5]),
              0.16,
              2,
              'glit',
            );
        }
      }
      if (V.fwT != null && now - V.fwT < 6 && Math.random() < dt * 3) {
        const me0 = RIG.get(G.P[0]);
        if (me0 && me0.pos) {
          const c0 = me0.pos
              .clone()
              .add(tv3((Math.random() - 0.5) * 40, 18 + Math.random() * 10, (Math.random() - 0.5) * 40)),
            col = CC(['#FF5FA8', '#FFD24A', '#3DD68C', '#4FA3FF'][Math.floor(Math.random() * 4)]);
          for (let i = 0; i < 70; i++) {
            const a = Math.random() * TAU,
              b = Math.acos(2 * Math.random() - 1),
              sp = 6 + Math.random() * 3;
            emit(
              G,
              c0.clone(),
              tv3(Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp),
              col,
              0.35,
              1.4,
              'spark',
            );
          }
        }
      }
    }
    if (W.skaters)
      for (const k of W.skaters) {
        k.a += dt * k.sp;
        const cx = Math.cos(k.a) * k.R1,
          cz = Math.sin(k.a) * k.R2,
          ch = Math.cos(k.hd),
          sh = Math.sin(k.hd);
        k.f.position.set(k.C.x + cz * sh - cx * ch, k.C.y, k.C.z + cz * ch + cx * sh);
        k.f.rotation.y = k.hd + Math.atan2(-Math.sin(k.a) * k.R1, Math.cos(k.a) * k.R2) + Math.PI / 2;
        k.f.rotation.z = Math.sin(G.t * 3 + k.sp * 9) * 0.12;
      }
    if (W.smoke && Math.random() < dt * 6)
      emit(
        G,
        W.smoke.p.clone(),
        tv3((Math.random() - 0.5) * 0.4, 1 + Math.random() * 0.5, (Math.random() - 0.5) * 0.4),
        CC('#d8d8e8'),
        0.9 + Math.random() * 0.6,
        3,
        'dust',
      );
  }

  V.draw = function (c, G, s, t, dt, X) {
    if (!V.on || dead) return false;
    if (!V.ok) {
      V.boot();
      return false;
    }
    if (!A1) setupTmp();
    const t0 = performance.now(),
      VW = X.VW,
      VH = X.VH,
      SEG = X.SEG,
      d = G.sides[s];
    try {
      if (!W || W.key !== G.N + ':' + G.LEN) buildWorld(G, X);
      if (V.fT !== G.t || V.fG !== G || V.newP) {
        V.newP = 0;
        V.fT = G.t;
        V.fG = G;
        frame(G, X, Math.min(0.05, Math.max(0, dt)));
      }
      const TR = W.TR,
        me = RIG.get(s);
      if (!me || !me.pos) return false;
      const myPos = me.pos,
        myH = me.hd != null ? me.hd : me.h,
        st = (me.cam = me.cam || { h: null, fov: 0, bump: 0 }),
        pct = d.v / X.MAX,
        off = Math.abs(d.x) > 1.02;
      // presents + candy canes as this racer sees them
      {
        const M = new T.Matrix4(),
          q = new T.Quaternion(),
          e = new T.Euler(),
          sc = new T.Vector3(),
          p = new T.Vector3();
        W.boxM.emissiveIntensity = 0.22 + Math.sin(t * 3) * 0.08;
        const fx = Math.sin(myH),
          fz = Math.cos(myH),
          near = P => {
            const dx = P.x - myPos.x,
              dz = P.z - myPos.z;
            return dx * fx + dz * fz < -0.6 && dx * dx + dz * dz < 36;
          };
        W.boxL.forEach((B, n) => {
          const on = G.t > (B.b.gone[s] || 0) && !near(B.p);
          e.set(0.35 + Math.sin(t * 1.3 + n) * 0.15, t * 1.6 + n, 0.2);
          q.setFromEuler(e);
          const k = on ? 1 + Math.sin(t * 4 + n) * 0.04 : 0;
          sc.set(k, k, k);
          p.copy(B.p);
          p.y += 0.9 + Math.sin(t * 2.4 + n) * 0.12;
          M.compose(p, q, sc);
          W.boxes.setMatrixAt(n, M);
        });
        W.boxes.instanceMatrix.needsUpdate = true;
        W.caneL.forEach((C, n) => {
          const on = !d.got.has(C.c.id) && !near(C.p);
          e.set(0, t * 3 + n * 0.7, 0);
          q.setFromEuler(e);
          const k = on ? 1 : 0;
          sc.set(k, k, k);
          p.copy(C.p);
          p.y += 0.45 + Math.abs(Math.sin(t * 3 + C.c.id)) * 0.12;
          M.compose(p, q, sc);
          W.canes.setMatrixAt(n, M);
        });
        W.canes.instanceMatrix.needsUpdate = true;
      }
      // camera: close behind my sled, swings into drifts, lags a little, widens on boosts
      const dr = me.st ? me.st.drift : 0,
        ahead = A3;
      at(TR, SEG, d.z + X.PZ + SEG * 20, d.x, ahead, 0); /* look straight down my own line */
      const wantH =
        (me.th != null ? me.th : myH) +
        ((me.hd != null ? me.hd : myH) - (me.th != null ? me.th : myH) + (d.spin > 0 ? d.spinA || 0 : 0) * 0) * 0.3 +
        dr * 0.08; /* steady: follow the road, only a little of the sled's own yaw */
      if (st.h == null || Math.abs(wantH - st.h) > 2) st.h = wantH;
      st.h += (wantH - st.h) * (1 - Math.exp(-dt * 9));
      {
        /* swing round on turns so you see your rider's side and face */ const sw = d.fin
          ? 0
          : clamp((d.lean || 0) * (K.side || 0.3), -0.42, 0.42);
        st.side = lerp(st.side || 0, sw, 1 - Math.exp(-dt * 2.6));
      }
      const boostOn = d.boost > 0 || d.inv > 0;
      st.fov = lerp(
        st.fov,
        boostOn ? 1 : pct > 0.45 ? (pct - 0.45) * 1.1 : 0 /* speed feel from 45% */,
        1 - Math.exp(-dt * (boostOn ? 7 : 2.5)),
      );
      const portrait = VW < VH * 0.95,
        dist = (portrait ? K.camDp : K.camD) * (1 + st.fov * 0.12) * (X.many ? 0.86 : 1) /* 4-6 racers: a bit closer */,
        hgt = portrait ? K.camHp : K.camH;
      const cbx = -Math.sin(st.h + (st.side || 0)),
        cbz = -Math.cos(st.h + (st.side || 0));
      cam.position.set(
        myPos.x + cbx * dist,
        myPos.y + hgt + (me.hop || 0) * 0.4 + (me.air || 0) * 0.95,
        myPos.z + cbz * dist,
      );
      {
        at(TR, SEG, d.z + X.PZ - dist / K.U, d.x, A2, 0);
        const gy = A2.p.y + (W.groundUp ? W.groundUp(0, d.x) : 0);
        if (cam.position.y < gy + 0.85) cam.position.y = gy + 0.85;
      } /* bank */
      const look = tv3(
        myPos.x - cbx * K.look * 0.5,
        myPos.y + 1.05 * (K.sledS || 1) + (me.air || 0) * 0.85,
        myPos.z - cbz * K.look * 0.5,
      );
      look.lerp(ahead.p, 0.1 * (1 - Math.min(1, Math.abs(st.side || 0) / 0.3)));
      /* swung = aim at my rider, stays centred */ look.y = lerp(look.y, ahead.p.y + 1.05 + (me.air || 0) * 0.85, 0.2);
      look.y = Math.min(
        look.y,
        myPos.y + 1.6 + (me.air || 0) * 0.85,
      ); /* on climbs don't tilt up so far that my rider drops off the bottom */
      cam.up.set(0, 1, 0);
      cam.lookAt(look);
      cam.rotateZ(-(me.b || 0) * 0.1);
      /* level horizon */
      if (d.shake > 0) {
        cam.position.x += Math.sin(t * 70) * d.shake * 0.25;
        cam.position.y += Math.cos(t * 57) * d.shake * 0.18;
      }
      if (off && pct > 0.2 && !d.fin) {
        cam.position.y += Math.sin(t * 43) * 0.025;
      }
      if (pct > 0.7 && !d.fin) {
        const v = (pct - 0.7) * 0.05;
        cam.position.y += Math.sin(t * 37) * v;
        cam.position.x += Math.sin(t * 29 + 1) * v * 0.6;
      } /* fast = a little rumble */
      // size + field of view (the canvas is drawn at the view's real pixel size)
      const coarse =
        V.coarse != null
          ? V.coarse
          : (V.coarse = !!(
              window.matchMedia && matchMedia('(pointer: coarse)').matches
            )); /* a phone playing alone: lighter picture */
      const tf = c.getTransform ? c.getTransform() : { a: 1, b: 0 },
        sk = Math.hypot(tf.a, tf.b) || 1,
        pr = K.res * sk * (coarse ? 0.62 : 1) * (window.__slQ || 1);
      const w = Math.max(64, Math.round(VW * pr)),
        h = Math.max(64, Math.round(VH * pr));
      if (ren.domElement.width !== w || ren.domElement.height !== h) ren.setSize(w, h, false);
      cam.aspect = w / h;
      cam.fov = (portrait ? K.fovP : K.fovL) + st.fov * 10;
      cam.updateProjectionMatrix();
      W.sky.position.copy(cam.position);
      {
        const f = flakes(),
          a = f.geometry.attributes.position,
          arr = a.array;
        f.position.set(Math.floor(cam.position.x / 60) * 60, cam.position.y - 6, Math.floor(cam.position.z / 60) * 60);
        if (V.flT !== G.t) {
          V.flT = G.t;
          const fsp = -dt * 14 * clamp(pct, 0, 1.4),
            fvx = Math.sin(myH) * fsp,
            fvz = Math.cos(myH) * fsp;
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 1] -= dt * 1.6;
            arr[i] += Math.sin(t + i) * dt * 0.3 + fvx;
            arr[i + 2] += fvz;
            if (arr[i] > 30) arr[i] -= 60;
            if (arr[i] < -30) arr[i] += 60;
            if (arr[i + 2] > 30) arr[i + 2] -= 60;
            if (arr[i + 2] < -30) arr[i + 2] += 60;
            if (arr[i + 1] < 0) arr[i + 1] += 24;
          }
          a.needsUpdate = true;
        }
      }
      {
        const ux = myPos.x - cam.position.x,
          uz = myPos.z - cam.position.z,
          fl = Math.hypot(ux, uz) || 1,
          fx = ux / fl,
          fz = uz / fl;
        if (V.dusk)
          SUN.position.set(
            myPos.x - fz * 50 - fx * 22,
            myPos.y + 30,
            myPos.z + fx * 50 - fz * 22,
          ); /* low warm sun from behind-side: long shadows, lit faces */
        else SUN.position.set(myPos.x - fz * 40 - fx * 20, myPos.y + 80, myPos.z + fx * 40 - fz * 20);
        SUN.target.position.copy(myPos);
      }
      // who is drawn in 3D in this view: me always, close rivals in full, far ones as stand-ins; nobody between the camera and me
      cam.updateMatrixWorld(); /* tags used the last view's camera */
      if (W.near) {
        const Z = new T.Matrix4().makeScale(0, 0, 0);
        for (const q of W.near) {
          const dx = q.p.x - cam.position.x,
            dz = q.p.z - cam.position.z,
            sx = myPos.x - cam.position.x,
            sz = myPos.z - cam.position.z,
            sl = sx * sx + sz * sz || 1,
            u = Math.max(0, Math.min(1, (dx * sx + dz * sz) / sl)),
            ex = dx - sx * u,
            ez = dz - sz * u,
            inside = dx * dx + dz * dz < (q.r + 0.9) * (q.r + 0.9) || (u > 0 && u < 1 && ex * ex + ez * ez < 0.8);
          /* also when it stands between the camera and me */ if (inside !== q.hid) {
            q.hid = inside;
            q.ms.forEach((m, j) => {
              if (inside) {
                q.keep[j] = q.keep[j] || new T.Matrix4();
                m.getMatrixAt(q.n, q.keep[j]);
                m.setMatrixAt(q.n, Z);
              } else m.setMatrixAt(q.n, q.keep[j]);
              m.instanceMatrix.needsUpdate = true;
            });
          }
        }
      }
      const dMe = myPos.distanceTo(cam.position),
        tags = [];
      if (W.traffic) for (const q of W.traffic) q.g.visible = q.g.position.distanceTo(cam.position) > 2.6;
      if (W.ramps)
        for (const q of W.ramps) {
          const dx = cam.position.x - q.p.x,
            dz = cam.position.z - q.p.z,
            lz = dx * Math.sin(q.h) + dz * Math.cos(q.h),
            lx = dx * Math.cos(q.h) - dz * Math.sin(q.h);
          q.g.visible = !(
            Math.abs(lx) < q.wd / 2 + 0.4 &&
            lz > -0.4 &&
            lz < q.ln + 0.4 &&
            cam.position.y < q.p.y + q.ht + 0.5
          );
        } /* never look at a kicker from inside */
      for (const [id, R] of RIG) {
        if (!G.sides[id]) {
          R.grp.visible = false;
          continue;
        }
        R.grp.visible = true;
        if (id === s) {
          if (R.person) {
            R.person.root.visible = true;
            R.lite.visible = false;
          }
          continue;
        }
        const dd = R.pos.distanceTo(myPos),
          dc = R.pos.distanceTo(cam.position);
        const full = dd < 30 && !!R.person;
        if (R.person) R.person.root.visible = full;
        R.lite.visible = !full;
        if (
          dc < 2.2 ||
          (dc < dMe + 0.3 &&
            pv0.copy(R.pos).sub(cam.position).normalize().dot(pv1.copy(myPos).sub(cam.position).normalize()) > 0.86)
        )
          R.grp.visible = false; /* a sled between the camera and me would hide me */
        if (R.grp.visible && dd < 60) {
          pv0.copy(R.pos);
          pv0.y += 1.95;
          /* higher */ pv0.project(cam);
          if (pv0.z < 1 && pv0.z > -1)
            tags.push({ s: id, x: ((pv0.x + 1) / 2) * VW, y: ((1 - pv0.y) / 2) * VH, d: dd });
        }
      }
      const night = false,
        lv = K.gfx != null ? K.gfx : X.many || coarse ? 1 : 2; /* lavi-3d-finish: TV full, phone + 3-6 racers light */
      SUN.castShadow = !!K.shd;
      // one phone shows only your half, so the other half is not drawn
      if (!L.onePhone || s === 'p1' || !document.querySelector('.focus')) {
        if (window.GNSH) window.GNSH(ren, SUN, { len: 60 });
        if (FIN && lv) FIN.render(scene, cam, lv, night);
        else ren.render(scene, cam);
        c.drawImage(ren.domElement, 0, 0, VW, VH);
      }
      // speed rush on boosts: thin streaks from the edges (not on normal driving)
      if (st.fov > 0.1 && !d.fin) {
        /* wind streaks from 45% speed, stronger on boosts */ c.save();
        const cx0 = VW / 2,
          cy0 = VH * 0.45,
          R0 = Math.hypot(VW, VH) * 0.5;
        c.strokeStyle = '#fff';
        c.lineCap = 'round';
        for (let i = 0; i < 18; i++) {
          const a = i * 2.39996 + Math.floor(t * 14) * 0.7,
            r1 = R0 * (0.66 + ((i * 37 + Math.floor(t * 20)) % 10) / 40),
            r2 = r1 + R0 * 0.16;
          c.globalAlpha = Math.min(0.2, (st.fov - 0.1) * 0.25);
          /* lighter */ c.lineWidth = 2 + (i % 2);
          c.beginPath();
          c.moveTo(cx0 + Math.cos(a) * r1, cy0 + Math.sin(a) * r1);
          c.lineTo(cx0 + Math.cos(a) * r2, cy0 + Math.sin(a) * r2);
          c.stroke();
        }
        c.restore();
      }
      {
        const q = myPos.clone();
        q.y += 0.6;
        q.project(cam);
        G.myY3 = ((1 - q.y) / 2) * VH;
        G.myX3 = ((q.x + 1) / 2) * VW;
      }
      {
        const hx = G.myX3,
          hq = myPos.clone();
        hq.y += 2.2 * (K.sledS || 1);
        hq.project(cam);
        const hy = ((1 - hq.y) / 2) * VH;
        for (let i = tags.length - 1; i >= 0; i--) {
          const g = tags[i];
          if (Math.abs(g.x - hx) < VW * 0.14 && g.y > hy - VH * 0.06 && g.y < G.myY3 + VH * 0.05) tags.splice(i, 1);
        }
      } /* no rival tag over my own rider */
      V.stats.ms = performance.now() - t0;
      V.stats.calls = FIN && FIN.calls != null ? FIN.calls : ren.info.render.calls;
      V.stats.tris = FIN && FIN.tris != null ? FIN.tris : ren.info.render.triangles;
      return { tags };
    } catch (e) {
      console.error('sl3 draw', e);
      V.err = String((e && e.stack) || e);
      dead = true;
      V.dead = true;
      return false;
    }
  };
  V.warm = function () {
    if (V.on) V.boot();
  };
  V._dbg = () => ({ W, RIG, K, scene, cam });
})();
