/* Made by tools/one-phone-screens.js from public/games/rb3d.js. Do not edit here. */
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !window.batchDrawing &&
  !window.batchLoading
) {
  window.batchLoading = 1;
  const s = document.createElement('script');
  s.src = './gnbatch.js?v=1';
  document.head.appendChild(s);
}
/*
 * Retro Bowl on the TV in real 3D (a broadcast American football look instead of pixel sprites). The
 * game engine (rbengine.js) is untouched: it still runs every play, the players, the ball, the clock
 * and the rules. rbengine draws nothing in 3D mode except collecting its messages (bands, boxes,
 * 4th-down questions); here we draw a 3D stadium (striped field, yard numbers, end zones in team
 * colours, goal posts, stands with a crowd, floodlights), toy players with helmets in the team
 * colours, and the people playing as their OWN 3D characters: the offense person is the quarterback,
 * the defense person is the defender they control. Lavi Games HUD on top. Off switch: ?rb3d=0 (or
 * localStorage gn-rb3d=0).
 */
(function () {
  if (window.RetroBowl3d) return;
  const off =
    /[?&]rb3d=0\b/.test(location.search) ||
    /[?&]no3d\b/.test(location.search) ||
    (() => {
      return Saved.get('gn-rb3d') === '0';
    })();
  let W = null,
    loading = null,
    failed = false;
  (window.lookQueue = window.lookQueue || []).push({
    k: 'rb3d',
    cv: () => W && W.cv,
    drop() {
      const R = W.R;
      W = null;
      loading = null;
      window.helmetModels && window.helmetModels.clear();
      try {
        R.dispose();
        R.forceContextLoss();
      } catch (error) {
        report(error);
      }
    },
  });
  window.lookTimer =
    window.lookTimer ||
    setInterval(() => {
      const n = performance.now(),
        a = [];
      for (const e of window.lookQueue) {
        let c = null;
        try {
          c = e.cv();
        } catch (error) {
          report(error);
        }
        if (!c) {
          e.t = 0;
          continue;
        }
        if (c.isConnected || !e.t) e.t = n;
        a.push(e);
      }
      if (a.length < 3) return;
      a.sort((x, y) => x.t - y.t);
      const o = a[0];
      if (n - o.t < 2e4 || o.cv().isConnected) return;
      o.t = 0;
      (window.lookLoading = window.lookLoading || []).push(o.k);
      o.drop();
    }, 3000);
  const API = (window.RetroBowl3d = {
    on: !off,
    get ready() {
      return !!W;
    },
    get failed() {
      return failed;
    },
    warm() {
      if (API.on && !failed && !W && !loading && window.GamePlayers3d)
        loading = build()
          .then(w => {
            W = w;
          })
          .catch(e => {
            failed = true;
            API.err.push(String((e && e.message) || e));
            console.warn('3d off', e);
          });
      return !!(W || loading || failed || !API.on);
    },
    get W() {
      return W;
    },
    err: [],
  });
  API.hit = (x, z) => {
    if (W) {
      hitFx(W, x, z, PH);
      return 1;
    }
  }; /* test hook */
  const FH = 53.3,
    MID = FH / 2,
    POST = 3.08,
    YP = 2.89,
    VS = 1.35,
    PH = 2.5;
  function gfxBlock(GA) {
    /*
     * a screen finish on top of the same 3D scene, nothing in the course changes. Soft contact
     * shading in corners and under things (screen-space ambient occlusion), a gentle glow on the
     * brightest spots, smoother edges (4x multisample), and a richer colour grade (filmic tone, a
     * touch more colour, soft vignette). Knob window.sceneLook: 0 = off (old look), 1 = light (no shading
     * pass), 2 = full. Default: 2 on the TV, 1 on the phone.
     */
    GA.gfx = function (R, T, scene) {
      if (!R.capabilities.isWebGL2) return;
      const GW = {
        s: 0,
        t0: 0,
        n: 0,
        b: 0,
        f: -1,
        no: 0,
        k: 'gfw-' + ((window.L && L.state && L.state.key) || '' || location.search.slice(0, 24)),
        pr: 0,
      };
      {
        const ph = innerWidth < 900 && innerHeight > innerWidth;
        GW.s = ph ? 1 : 0;
        GW.s = Math.max(GW.s, +(Visit.get(GW.k) || 0));
        const tk = () => {
          if (R.__gone) return;
          GW.no++;
          requestAnimationFrame(tk);
        };
        requestAnimationFrame(tk);
      }
      window.lookWarmWidth = GW;
      const gwOn = () => true,
        gwFrame = () => {
          if (GW.f === GW.no) return;
          GW.f = GW.no;
          GW.n++;
          const nw = performance.now();
          if (!GW.b) GW.b = nw;
          if (nw - GW.b < 7000 || document.hidden) {
            GW.t0 = nw;
            GW.n = 0;
          } else if (nw - GW.t0 > 3000) {
            const f = (GW.n * 1000) / (nw - GW.t0);
            if (nw - GW.t0 < 5000 && f < 40 && gwOn() && (GW.s < 3 || (GW.s < 4 && f < 24))) {
              GW.s++;
              GW.b = nw - 5500;
              Visit.set(GW.k, GW.s);
            }
            GW.t0 = nw;
            GW.n = 0;
          }
          const s = gwOn() ? GW.s : 0;
          if (s >= 3 && !GW.pr) {
            GW.pr = R.getPixelRatio();
            R.setPixelRatio(Math.max(0.5, GW.pr * 0.82));
          } else if (s < 3 && GW.pr) {
            R.setPixelRatio(GW.pr);
            GW.pr = 0;
          }
          R.shadowMap.autoUpdate = s < 2;
          if (s >= 2) R.shadowMap.needsUpdate = !(GW.no & 1) || !GW.sh;
          GW.sh = 1;
        };
      const lvl = () => {
        const v = window.sceneLook;
        return v != null
          ? +v
          : GA.gfxLvl != null
            ? gwOn()
              ? GW.s >= 4
                ? 0
                : GW.s >= 1
                  ? Math.min(1, GA.gfxLvl)
                  : GA.gfxLvl
              : GA.gfxLvl
            : document.documentElement.classList.contains('g3d')
              ? 1
              : 2;
      };
      const HF = T.HalfFloatType,
        sz = new T.Vector2();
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
      const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
      const sh = (u, f) =>
        new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
      // ambient occlusion from the depth buffer (normals rebuilt from depth), half size
      const aoM = sh(
        {
          tD: { value: null },
          uPI: { value: new T.Matrix4() },
          uP: { value: new T.Matrix4() },
          uTx: { value: new T.Vector2() },
          uR: { value: 0.16 },
          uK: { value: 1.0 },
        },
        `
      precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform mat4 uPI, uP; uniform vec2 uTx; uniform float uR, uK;
      vec3 vp(vec2 uv){ ivec2 ip = ivec2(floor(uv / uTx + .25)); float d = texelFetch(tD, ip, 0).x; uv = (vec2(ip) + .5) * uTx; vec4 c = vec4(uv * 2. - 1., d * 2. - 1., 1.); vec4 v = uPI * c; return v.xyz / v.w; }
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        float d = texture2D(tD, vUv).x; if (d >= .9999) { gl_FragColor = vec4(1.); return; }
        vec3 P = vp(vUv); vec3 px = vp(vUv + vec2(uTx.x, 0.)) - P, py = vp(vUv + vec2(0., uTx.y)) - P;
        vec3 px2 = P - vp(vUv - vec2(uTx.x, 0.)), py2 = P - vp(vUv - vec2(0., uTx.y));
        if (dot(px2, px2) < dot(px, px)) px = px2; if (dot(py2, py2) < dot(py, py)) py = py2;
        vec3 N = normalize(cross(px, py));
        float rs = uR * uP[1][1] / max(.05, -P.z) * .5; rs = clamp(rs, 3. * uTx.y, .12);
        float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831, occ = 0.;
        for (int i = 0; i < 12; i++) { float fi = (float(i) + .5) / 12.; float a = a0 + fi * 6.2831 * 2.75; vec2 o = vec2(cos(a), sin(a)) * rs * fi;
          vec3 Q = vp(vUv + o * vec2(uTx.y / uTx.x, 1.)) - P; float q2 = dot(Q, Q);
          occ += max(0., dot(N, Q) - .012 * -P.z - .004) / (q2 + .002) * max(0., 1. - q2 / (uR * uR * 4.)); }
        occ = clamp(1. - occ * uK * 1.2 / 12., 0., 1.); occ = mix(1., occ, smoothstep(30., 12., -P.z)); gl_FragColor = vec4(occ, occ, occ, 1.); }`,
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
          uDs: { value: 1 },
          t: { value: null },
          tA: { value: null },
          tB: { value: null },
          uAO: { value: 1 },
          uBl: { value: 0.35 },
          uEx: { value: 1.05 },
          uSat: { value: 1.12 },
          uTx: { value: new T.Vector2() },
          uDim: { value: 1 },
          uDbg: { value: 0 },
          tC: { value: null },
          tD: { value: null },
          uPI: { value: new T.Matrix4() },
          uHz: { value: new T.Color('#eaf4ff') },
          uHa: { value: 0.3 },
          uDof: { value: 0.8 },
          uTint: { value: new T.Color('#7d88b8') },
        },
        `
      precision highp float; varying vec2 vUv; uniform sampler2D t, tA, tB, tC, tD; uniform mat4 uPI; uniform vec3 uHz, uTint; uniform float uHa, uDof, uDs; uniform float uAO, uBl, uEx, uSat; uniform vec2 uTx; uniform float uDim, uDbg;
      vec3 aces(vec3 c){ const mat3 I = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777);
        const mat3 O = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
        c = I * c; vec3 a = c * (c + .0245786) - .000090537; vec3 b = c * (.983729 * c + .4329510) + .238081; return clamp(O * (a / b), 0., 1.); }
      vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, vUv).rgb;
        if (uAO > 0.) { float a = 0., wt = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = 1. / (1. + float(i * i + j * j)); a += texture2D(tA, vUv + vec2(float(i), float(j)) * uTx * .75).r * w; wt += w; } a /= wt; c *= mix(vec3(1.), mix(uTint, vec3(1.), a), uAO); if (uDbg > 0.) { gl_FragColor = vec4(vec3(a), 1.); return; } }
        float dz = texture2D(tD, vUv).x;
        if (dz < .9999) { vec4 vv = uPI * vec4(vUv * 2. - 1., dz * 2. - 1., 1.); float dist = length(vv.xyz / vv.w);
          c = mix(c, texture2D(tC, vUv).rgb, uDof * smoothstep(9. * uDs, 26. * uDs, dist));      // soft background, like a camera lens
          c = mix(c, uHz, uHa * smoothstep(8. * uDs, 45. * uDs, dist)); }                          // airy haze into the distance

        c += texture2D(tB, vUv).rgb * uBl;
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);
        c = max(c, 0.); c = c + (c - .5) * .06; // crisp, no brightening
        c *= vec3(1.015, 1.0, .985);                            // a touch warm
        vec2 q = vUv - .5; c *= mix(1., smoothstep(.95, .25, length(q * vec2(1.1, 1.))), .22 * uDim); // soft vignette
        c += (h12(gl_FragCoord.xy) - .5) / 255.;               // no banding in the sky
        gl_FragColor = vec4(c, 1.); }`,
      );
      const pass = (m, tgt) => {
        quad.material = m;
        R.setRenderTarget(tgt);
        R.render(qs, qc);
      };
      const pfQ = { k: '', L: [], t: 0 },
        pfQL = (sc, cam) => {
          const nw = performance.now();
          if (nw - pfQ.t < 500) return;
          pfQ.t = nw;
          const c = [0, 0, 0, 0, 0, 0, 0];
          sc.traverseVisible(o => {
            if (!o.isLight || !o.layers.test(cam.layers)) return;
            if (o.isDirectionalLight) {
              c[0]++;
              if (o.castShadow) c[1]++;
            } else if (o.isPointLight) {
              c[2]++;
              if (o.castShadow) c[3]++;
            } else if (o.isSpotLight) {
              c[4]++;
              if (o.castShadow) c[5]++;
            } else if (o.isHemisphereLight) c[6]++;
          });
          const k = c.join();
          if (k === pfQ.k) return;
          pfQ.k = k;
          pfQ.L.forEach(l => {
            qs.remove(l);
            if (l.shadow && l.shadow.map) l.shadow.map.dispose();
          });
          pfQ.L = [];
          const add = (n, sh, mk) => {
            for (let i = 0; i < n; i++) {
              const l = mk();
              l.intensity = 0;
              if (i < sh) {
                l.castShadow = true;
                l.shadow.mapSize.set(1, 1);
              }
              pfQ.L.push(l);
              qs.add(l);
            }
          };
          add(c[0], c[1], () => new T.DirectionalLight(0, 0));
          add(c[2], c[3], () => new T.PointLight(0, 0));
          add(c[4], c[5], () => new T.SpotLight(0, 0));
          add(c[6], 0, () => new T.HemisphereLight(0, 0, 0));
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
        main.texture.colorSpace =
          T.SRGBColorSpace; /* three then draws exactly as on screen (same tone + colour, glows blend the same), just into our picture */
        aoT = mk(w >> 1, h >> 1, { type: T.UnsignedByteType });
        b1 = mk(w >> 2, h >> 2);
        b2 = mk(w >> 2, h >> 2);
        b3 = mk(w >> 3, h >> 3);
        c1 = mk(w >> 2, h >> 2);
        c2 = mk(w >> 2, h >> 2);
      };
      // a soft rim of light around characters, and optional no-outline look (window.outlineAmount = 0)
      const RIM = '#include <opaque_fragment>';
      const rimify = m => {
        if (
          m.userData.gfRim ||
          /hair|brow|lash/i.test(m.name || '') ||
          m.side === T.BackSide ||
          m.transparent ||
          m.alphaTest > 0 ||
          m.alphaMap ||
          !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)
        )
          return;
        m.userData.gfRim = 1;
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
          return (ck ? ck.call(this) : '') + 'gfrim1';
        };
        m.needsUpdate = true;
      };
      GA.gfxLook = scn => {
        const night = !!(scn.fog && scn.fog.color && scn.fog.color.getHSL({}).l < 0.3),
          ink = night ? 1 : window.outlineAmount != null ? +window.outlineAmount : 0;
        scn.traverse(o => {
          if (!o.isMesh) return;
          let f = o;
          while (f && !f.userData.fig) f = f.parent;
          if (f && !/hair|brow|lash|liner|eye/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || '')))
            [].concat(o.material).forEach(m => m && rimify(m));
          const isInk =
            o.userData.ink ||
            (o.material &&
              !Array.isArray(o.material) &&
              o.material.side === T.BackSide &&
              o.material.color &&
              o.material.color.getHSL({}).l < 0.3);
          if (isInk) {
            if (!ink && o.visible) {
              o.visible = false;
              o.userData.gfInkHid = 1;
            } else if (ink && o.userData.gfInkHid) {
              o.visible = true;
              o.userData.gfInkHid = 0;
            }
          }
        });
      };
      const r0 = R.render.bind(R);
      R.render = function (sc, cam) {
        if (sc === scene && R.getRenderTarget() === null) gwFrame();
        const L = lvl();
        if (sc !== scene || R.getRenderTarget() !== null || !L || (R.getScissorTest && R.getScissorTest()))
          return r0(sc, cam); /* split screens keep the plain look */
        try {
          if (!GA._g3 && GA.gfx3 && window.currentWorld) {
            GA._g3 = 1;
            try {
              GA.gfx3(R, T, sc, window.currentWorld());
            } catch (e) {
              console.warn('gfx3', e);
            }
          }
          if (GA.gfx3Frame)
            try {
              GA.gfx3Frame(sc, cam);
            } catch (e) {
              if (!GA.g3Err) {
                GA.g3Err = 1;
                console.warn('gfx3f', e);
              }
            }

          {
            const nw = performance.now();
            if (!(nw - (GA._gfxLT || 0) < 1500)) {
              GA._gfxLT = nw;
              GA.gfxLook(sc);
            }
          }
          size();
          R.setRenderTarget(main);
          r0(sc, cam);
          pfQL(sc, cam);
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
          u.tC.value = c1.texture;
          u.tD.value = main.depthTexture;
          u.uPI.value.copy(cam.projectionMatrixInverse);
          const day = !(sc.fog && sc.fog.color && sc.fog.color.getHSL({}).l < 0.3);
          u.uHa.value = GA.gfxHz != null ? GA.gfxHz : 0;
          if (sc.fog && sc.fog.color)
            u.uHz.value.copy(sc.fog.color).lerp(new T.Color(day ? '#ffffff' : '#000000'), day ? 0.35 : 0);
          u.uDs.value = GA.gfxDs || 1;
          u.uDof.value = GA.gfxDof != null ? GA.gfxDof : 0;
          if (!day && GA.gfxBl == null) u.uBl.value = 0.18;
          u.uTint.value.set(day ? '#7d88b8' : '#5a4f8a');
          u.t.value = main.texture;
          u.tA.value = aoT.texture;
          u.tB.value = b2.texture;
          u.uAO.value = L >= 2 ? 0.55 : 0;
          u.uBl.value = GA.gfxBl != null ? GA.gfxBl : 0.15;
          u.uEx.value = R.toneMappingExposure;
          u.uSat.value = 1.08;
          u.uTx.value.set(2 / W0, 2 / H0);
          u.uDbg.value = 0;
          pass(coM, null);
        } catch (e) {
          if (!GA.gfxErr) {
            GA.gfxErr = 1;
            console.warn('gfx', e);
          }
          window.sceneLook = 0;
          R.setRenderTarget(null);
          r0(sc, cam);
        }
      };
      // light to match: cooler sky fill, warmer sun, so shapes read rounder (once, on the first finished frame)
      GA.gfxLit = () =>
        scene.traverse(o => {
          if (o.isHemisphereLight) {
            o.color.set('#eef6ff');
            o.groundColor.set('#8fae6a');
            o.intensity = 1.45;
          }
          if (o.isDirectionalLight && o.castShadow) {
            o.color.set('#fff0d8');
            o.intensity = 2.45;
            o.shadow.intensity = 0.62;
          }
        });
    };
  }
  async function build() {
    const G = await window.GamePlayers3d.load();
    if (!G) throw new Error('no 3D');
    const T = G.T;
    const { RoomEnvironment } = await import('./vendor/clue3d/RoomEnvironment.js');
    const cv = document.createElement('canvas');
    cv.className = 'rb3dcv';
    cv.width = 1920;
    cv.height = 1080;
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(
      (e => {
        if (!e) return 1;
        const r = e.getBoundingClientRect();
        return Math.max(0.5, Math.min(1, (Math.max(r.width, r.height) * Math.min(2, devicePixelRatio || 1)) / 1920));
      })(document.getElementById('tvstage')),
    );
    R.setSize(1920, 1080, false);
    R.outputColorSpace = T.SRGBColorSpace;
    R.toneMapping = T.NeutralToneMapping;
    R.toneMappingExposure = 1;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = Object.assign(new T.Scene(), { __aw: 1 });
    const pm = new T.PMREMGenerator(R);
    sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    sc.environmentIntensity = 0.5;
    const hemi = new T.HemisphereLight(0xeef6ff, 0x5d7a45, 1.05);
    sc.add(hemi);
    const sun = new T.DirectionalLight(0xfff0da, 2.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const shc = sun.shadow.camera;
    shc.left = -40;
    shc.right = 40;
    shc.top = 30;
    shc.bottom = -30;
    shc.near = 1;
    shc.far = 180;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    sun.shadow.intensity = 0.6;
    sc.add(sun);
    sc.add(sun.target);
    const cam = new T.PerspectiveCamera(24, 16 / 9, 0.5, 700);
    const w = {
      G,
      T,
      R,
      sc,
      scene: sc,
      cv,
      cam,
      sun,
      hemi,
      figs: new Map(),
      t: performance.now(),
      alive: () => cv.isConnected,
      camP: null,
      camL: null,
    };
    stadium(w);
    marks(w);
    try {
      const GA = { gfxDs: 4, gfxLvl: 2, gfxBl: 0.12 };
      gfxBlock(GA);
      GA.gfx(R, T, sc);
      w.GA = GA; /* gfnow */
    } catch (e) {
      API.err.push('gfx ' + e.message);
    }
    return w;
  }
  function cvs(T, w, h, f) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function sky(T, night) {
    return cvs(T, 16, 512, g => {
      const gr = g.createLinearGradient(0, 0, 0, 512);
      if (night) {
        gr.addColorStop(0, '#1a2352');
        gr.addColorStop(0.5, '#3a4688');
        gr.addColorStop(1, '#7c6aa8');
      } /* stadium glow on the night sky */ else {
        gr.addColorStop(0, '#5aa8f0');
        gr.addColorStop(0.55, '#a9d4ff');
        gr.addColorStop(1, '#e6f3ff');
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, 16, 512);
    });
  }
  function stadium(w) {
    const { T, sc } = w;
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {}));
    w.skyDay = sky(T, 0);
    w.skyNight = sky(T, 1);
    sc.background = w.skyDay;
    w.apron = new T.Mesh(new T.PlaneGeometry(220, 140), M('#2f7a2a', { roughness: 1 }));
    w.apron.rotation.x = -Math.PI / 2;
    w.apron.position.set(60, -0.03, MID);
    w.apron.receiveShadow = true;
    sc.add(w.apron);
    w.field = new T.Mesh(new T.PlaneGeometry(132, FH + 12), new T.MeshStandardMaterial({ roughness: 0.92 }));
    w.field.rotation.x = -Math.PI / 2;
    w.field.position.set(60, 0, MID);
    w.field.receiveShadow = true;
    sc.add(w.field);
    // stands + crowd + floodlights (same family as Retro Soccer)
    w.crowdCols = ['#ff6fae', '#7ec8ff', '#ffd447', '#ffffff', '#9b6bff', '#ff8a3d', '#42c27a', '#f2c6a5', '#2A2D3A'];
    const stand = (len, rows, cx, cz, ry) => {
      const g = new T.Group();
      g.position.set(cx, 0, cz);
      g.rotation.y = ry;
      sc.add(g);
      for (let r = 0; r < rows; r++) {
        const step = new T.Mesh(new T.BoxGeometry(len, 0.9, 1.6), M(r % 2 ? '#3a4a6a' : '#34435f', { roughness: 0.8 }));
        step.position.set(0, 0.45 + r * 0.9, -r * 1.6);
        step.receiveShadow = true;
        g.add(step);
      }
      const back = new T.Mesh(new T.BoxGeometry(len, rows * 0.9 + 4, 0.8), M('#2A2D3A', { roughness: 0.7 }));
      back.position.set(0, (rows * 0.9 + 4) / 2, -rows * 1.6);
      g.add(back);
      const n = Math.round(len / 0.9) * rows,
        im = new T.InstancedMesh(
          new T.CapsuleGeometry(0.24, 0.38, 3, 8),
          new T.MeshStandardMaterial({ roughness: 0.7 }),
          n,
        ),
        m4 = new T.Matrix4(),
        col = new T.Color();
      let k = 0;
      for (let r = 0; r < rows; r++)
        for (let i = 0; i < Math.round(len / 0.9); i++) {
          if (Math.random() < 0.06) continue;
          m4.makeTranslation(
            -len / 2 + 0.45 + i * 0.9 + (Math.random() - 0.5) * 0.2,
            0.9 + r * 0.9 + 0.45,
            -r * 1.6 - 0.3,
          );
          im.setMatrixAt(k, m4);
          col.set(w.crowdCols[(Math.random() * w.crowdCols.length) | 0]);
          im.setColorAt(k, col);
          k++;
        }
      im.count = k;
      g.add(im);
    };
    stand(150, 12, 60, -12, 0);
    stand(150, 12, 60, FH + 12, Math.PI);
    stand(FH + 10, 9, -16, MID, Math.PI / 2);
    stand(FH + 10, 9, 136, MID, -Math.PI / 2);
    w.lights = [];
    for (const [x, z] of [
      [-16, -14],
      [136, -14],
      [-16, FH + 14],
      [136, FH + 14],
    ]) {
      const g = new T.Group();
      g.position.set(x, 0, z);
      sc.add(g);
      const pole = new T.Mesh(
        new T.CylinderGeometry(0.35, 0.5, 32, 12),
        M('#c9ced8', { metalness: 0.5, roughness: 0.4 }),
      );
      pole.position.y = 16;
      g.add(pole);
      const head = new T.Mesh(
        new T.BoxGeometry(6, 3, 0.6),
        new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6d8, emissiveIntensity: 0.2 }),
      );
      head.position.y = 32.5;
      head.lookAt(new T.Vector3(60, 32.5, MID));
      g.add(head);
      w.lights.push(head);
    }
    // sideline benches + a wall with Lavi Games boards
    const adTex = cvs(T, 2048, 128, (g, Wd, H) => {
      const cols = ['#ff6fae', '#2A2D3A', '#7ec8ff', '#ffd447', '#9b6bff'];
      for (let i = 0; i < 4; i++) {
        g.fillStyle = cols[i % 5];
        g.fillRect((i * Wd) / 4, 0, Wd / 4, H);
        g.fillStyle = i % 5 === 3 ? '#2A2D3A' : '#fff';
        g.font = '66px "Lavi Display", Fredoka, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('LAVI GAMES', ((i + 0.5) * Wd) / 4, H / 2 + 4);
      }
    });
    adTex.wrapS = T.RepeatWrapping;
    for (const [z, ry] of [
      [-5.5, 0],
      [FH + 5.5, Math.PI],
    ]) {
      const t = adTex.clone();
      t.repeat.set(7, 1);
      t.needsUpdate = true;
      const m = new T.Mesh(new T.BoxGeometry(140, 1.2, 0.3), [
        M('#222'),
        M('#222'),
        M('#222'),
        M('#222'),
        new T.MeshStandardMaterial({
          map: t,
          roughness: 0.5,
          emissive: 0xffffff,
          emissiveMap: t,
          emissiveIntensity: 0.25,
        }),
        M('#222'),
      ]);
      m.position.set(60, 0.6, z);
      m.rotation.y = ry;
      m.castShadow = true;
      sc.add(m);
    }
    for (const bx of [36, 60, 84]) {
      const b = new T.Mesh(new T.BoxGeometry(14, 0.6, 0.9), M('#e8701a', { roughness: 0.5 }));
      b.position.set(bx, 0.7, -3.8);
      b.castShadow = true;
      sc.add(b);
    }
    // goal posts (yellow, at the back of each end zone)
    w.posts = [];
    const pm = new T.MeshStandardMaterial({ color: 0xf2d21b, roughness: 0.3, metalness: 0.2 });
    for (const x0 of [0, 120]) {
      const g = new T.Group();
      g.position.set(x0 + (x0 ? 1 : -1), 0, MID);
      sc.add(g);
      const bar = 3.33 * VS,
        up = 8 * VS;
      const P = (geo, x, y, z, rz, rx) => {
        const m = new T.Mesh(geo, pm);
        m.position.set(x, y, z);
        if (rz) m.rotation.z = rz;
        if (rx) m.rotation.x = rx;
        m.castShadow = true;
        g.add(m);
        return m;
      };
      P(new T.CylinderGeometry(0.22, 0.26, bar, 12), 0, bar / 2, 0);
      const pad = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 2, 14), M('#1E4FB0'));
      pad.position.y = 1;
      g.add(pad);
      P(new T.CylinderGeometry(0.14, 0.14, POST * 2 + 0.3, 12), 0, bar, 0, 0, Math.PI / 2);
      for (const s of [-1, 1]) P(new T.CylinderGeometry(0.11, 0.11, up, 10), 0, bar + up / 2, s * POST);
      w.posts.push(g);
    }
    // weather particles
    const n = 2200,
      pg = new T.BufferGeometry(),
      pp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pp[i * 3] = Math.random() * 90 - 45;
      pp[i * 3 + 1] = Math.random() * 30;
      pp[i * 3 + 2] = Math.random() * 60 - 30;
    }
    pg.setAttribute('position', new T.BufferAttribute(pp, 3));
    w.wxP = new T.Points(
      pg,
      new T.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    w.wxP.visible = false;
    w.wxP.frustumCulled = false;
    sc.add(w.wxP);
  }
  // the field texture: stripes every 5 yards, lines, hash marks, numbers, end zones with team colours and names
  function fieldTex(w, pal, PALS, names, snow) {
    const { T } = w;
    const PX = 22,
      MXx = 6,
      MZ = 6,
      TW = 132,
      TH = FH + 12;
    return cvs(T, Math.round(TW * PX), Math.round(TH * PX), (g, Wd, H) => {
      const X = x => (x + MXx) * PX,
        Y = y => (y + MZ) * PX;
      g.fillStyle = snow ? '#5f9e57' : '#2f8a2a';
      g.fillRect(0, 0, Wd, H);
      for (let x = 10; x < 110; x += 5) {
        g.fillStyle = snow ? (((x - 10) / 5) % 2 ? '#6aa862' : '#5f9e57') : ((x - 10) / 5) % 2 ? '#3a9a33' : '#2f8a2b';
        g.fillRect(X(x), Y(0), 5 * PX + 1, FH * PX);
      }
      if (snow)
        for (let i = 0; i < 9000; i++) {
          g.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.3})`;
          g.beginPath();
          g.arc(Math.random() * Wd, Math.random() * H, 1 + Math.random() * 2.2, 0, 7);
          g.fill();
        }
      for (let i = 0; i < 8000; i++) {
        g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,40,0'},${0.025 + Math.random() * 0.035})`;
        g.fillRect(Math.random() * Wd, Math.random() * H, 2 + Math.random() * 5, 2 + Math.random() * 5);
      }
      [
        [0, pal[0], names[0]],
        [110, pal[1], names[1]],
      ].forEach(([x0, pl, nm]) => {
        const P = PALS[pl];
        g.fillStyle = P.J;
        g.fillRect(X(x0), Y(0), 10 * PX, FH * PX);
        g.save();
        g.translate(X(x0 + 5), Y(MID));
        g.rotate(x0 ? Math.PI / 2 : -Math.PI / 2);
        g.font = `${6.2 * PX}px "Lavi Display", sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillText(String(nm).toUpperCase().slice(0, 12), 6, 6);
        g.fillStyle = '#fff';
        g.fillText(String(nm).toUpperCase().slice(0, 12), 0, 0);
        g.restore();
      });
      g.fillStyle = '#fff';
      const ln = (x, wd) => g.fillRect(X(x) - (wd * PX) / 2, Y(0), wd * PX, FH * PX);
      g.fillRect(X(0), Y(0) - 0.16 * PX, 120 * PX, 0.32 * PX);
      g.fillRect(X(0), Y(FH) - 0.16 * PX, 120 * PX, 0.32 * PX);
      ln(0, 0.32);
      ln(120, 0.32);
      for (let x = 10; x <= 110; x += 5) ln(x, 0.2);
      for (let x = 11; x < 110; x++) {
        if (x % 5 === 0) continue;
        for (const y of [0.6, FH * 0.41, FH * 0.59 - 0.8, FH - 1.4])
          g.fillRect(X(x) - 0.08 * PX, Y(y), 0.16 * PX, 0.8 * PX);
      }
      g.font = `${3.2 * PX}px "Lavi Display", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let x = 20; x <= 100; x += 10) {
        const s = String(x <= 60 ? x - 10 : 110 - x);
        for (const [yy, fl] of [
          [FH * 0.15, 1],
          [FH * 0.85, 0],
        ]) {
          g.save();
          g.translate(X(x), Y(yy));
          if (fl) g.rotate(Math.PI);
          g.fillStyle = 'rgba(255,255,255,.92)';
          g.fillText(s.split('').join(' '), 0, 0);
          g.restore();
        }
      }
      // midfield Lavi Games logo
      g.save();
      g.translate(X(60), Y(MID));
      g.fillStyle = 'rgba(255,255,255,.9)';
      g.beginPath();
      g.arc(0, 0, 5 * PX, 0, 7);
      g.fill();
      g.fillStyle = '#ff6fae';
      g.beginPath();
      g.arc(0, 0, 4.4 * PX, 0, 7);
      g.fill();
      g.fillStyle = '#fff';
      g.font = `${2.1 * PX}px "Lavi Display", sans-serif`;
      g.fillText('LAVI', 0, -0.9 * PX);
      g.fillText('GAMES', 0, 1.3 * PX);
      g.restore();
    });
  }
  function marks(w) {
    const { T, sc } = w;
    const line = c => {
      const m = new T.Mesh(
        new T.PlaneGeometry(0.35, FH),
        new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.03, MID);
      m.visible = false;
      m.renderOrder = 2;
      sc.add(m);
      return m;
    };
    w.los = line(0x2f5fe0);
    w.fd = line(0xf2e21b);
    const ring = c => {
      const r = new T.Mesh(
        new T.RingGeometry(0.85, 1.1, 40),
        new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthWrite: false }),
      );
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.04;
      r.visible = false;
      sc.add(r);
      return r;
    };
    w.uRing = ring(0xffe14a);
    w.cRing = ring(0xffffff);
    w.rbRing = ring(0x5b8cff);
    w.uArrow = new T.Mesh(
      new T.ConeGeometry(0.45, 0.8, 4),
      new T.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffe14a, emissiveIntensity: 0.4 }),
    );
    w.uArrow.rotation.x = Math.PI;
    w.uArrow.visible = false;
    sc.add(w.uArrow);
    // the football
    const ft = cvs(T, 128, 64, g => {
      g.fillStyle = '#7a3e14';
      g.fillRect(0, 0, 128, 64);
      g.fillStyle = '#fff';
      g.fillRect(58, 14, 12, 36);
      for (let i = 0; i < 4; i++) g.fillRect(50, 18 + i * 8, 28, 3);
    });
    w.ball = new T.Mesh(new T.SphereGeometry(0.34, 22, 14), new T.MeshStandardMaterial({ map: ft, roughness: 0.45 }));
    w.ball.scale.set(1.6, 1, 1);
    w.ball.castShadow = true;
    w.ball.visible = false;
    sc.add(w.ball);
    w.ballSh = new T.Mesh(
      new T.CircleGeometry(0.4, 20),
      new T.MeshBasicMaterial({ color: 0x0a2a0a, transparent: true, opacity: 0.35, depthWrite: false }),
    );
    w.ballSh.rotation.x = -Math.PI / 2;
    w.ballSh.visible = false;
    sc.add(w.ballSh);
    // route lines (pre-snap) and the throw aim
    w.routes = new T.Group();
    sc.add(w.routes);
    w.aimDots = new T.InstancedMesh(
      new T.SphereGeometry(0.16, 10, 8),
      new T.MeshBasicMaterial({ color: 0xffffff }),
      30,
    );
    w.aimDots.count = 0;
    w.aimDots.frustumCulled = false;
    sc.add(w.aimDots);
    w.aimRing = ring(0xffffff);
  }
  // toy football player: helmet + facemask, jersey with number, pants, socks
  /*
   * bot players drawn like little versions of our own characters (big head, real face, hair styles,
   * open-face helmet in football), and a name tag + colour ring over each of you, so you can always
   * find yourself.
   */

  function toyHead(T, o) {
    const s = o.s,
      head = new T.Group(),
      M = (c, r, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.5 : r }, x || {}));
    const skin = M(o.skin, 0.55),
      R = 0.44 * s;
    const add = (geo, mat, x, y, z, sx, sy, sz) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (sx) m.scale.set(sx, sy, sz);
      m.castShadow = true;
      head.add(m);
      return m;
    };
    add(new T.SphereGeometry(R, 28, 20), skin, 0, 0, 0, 1, 0.96, 0.95);
    for (const sx of [-1, 1])
      add(new T.SphereGeometry(R * 0.2, 12, 8), skin, sx * R * 0.97, -R * 0.05, -R * 0.05, 0.6, 1, 0.8); // ears
    // eyes: white, coloured iris, dark pupil, shine
    const white = M('#ffffff', 0.25),
      iris = M(o.eye || '#5a3a22', 0.3),
      dark = M('#141018', 0.2),
      shine = new T.MeshBasicMaterial({ color: '#ffffff' });
    for (const sx of [-1, 1]) {
      const ex = sx * R * 0.36,
        ey = -R * 0.02,
        ez = R * 0.86;
      add(new T.SphereGeometry(R * 0.17, 16, 12), white, ex, ey, ez, 1, 1.25, 0.45);
      add(new T.SphereGeometry(R * 0.12, 14, 10), iris, ex, ey - R * 0.02, ez + R * 0.05, 1, 1.25, 0.4);
      add(new T.SphereGeometry(R * 0.065, 10, 8), dark, ex, ey - R * 0.02, ez + R * 0.085, 1, 1.25, 0.4);
      add(new T.SphereGeometry(R * 0.035, 8, 6), shine, ex + R * 0.045, ey + R * 0.06, ez + R * 0.11);
      const br = add(
        new T.CapsuleGeometry(R * 0.025, R * 0.16, 3, 6),
        M(o.hair || '#3a2618', 0.6),
        ex,
        ey + R * 0.3,
        ez - R * 0.02,
      );
      br.rotation.z = Math.PI / 2 + sx * 0.12;
      add(
        new T.SphereGeometry(R * 0.09, 10, 8),
        new T.MeshStandardMaterial({ color: '#ff8fa0', roughness: 0.9, transparent: true, opacity: 0.35 }),
        sx * R * 0.55,
        -R * 0.3,
        R * 0.74,
        1,
        0.6,
        0.3,
      ); // cheeks
    }
    const sm = add(new T.TorusGeometry(R * 0.13, R * 0.025, 6, 16, Math.PI), M('#7a2f2a', 0.5), 0, -R * 0.36, R * 0.86);
    sm.rotation.z = Math.PI; // smile
    add(new T.SphereGeometry(R * 0.05, 8, 6), M(o.skin, 0.6), 0, -R * 0.14, R * 0.95, 1, 0.8, 0.7); // nose
    if (o.helmet) {
      helmetToy(T, head, R, o.helmet);
      return head;
    }
    const hm = M(o.hair || '#3a2618', 0.45),
      st = o.hairStyle || 0;
    const cap = add(
      new T.SphereGeometry(R * 1.06, 26, 16, 0, Math.PI * 2, 0, Math.PI * (st === 2 ? 0.5 : 0.55)),
      hm,
      0,
      R * 0.04,
      -R * 0.06,
    );
    cap.rotation.x = -0.32;
    if (st === 1) add(new T.SphereGeometry(R * 0.34, 14, 10), hm, 0, R * 0.62, -R * 0.72); // bun
    if (st === 3) {
      const pt = add(new T.CapsuleGeometry(R * 0.2, R * 0.7, 4, 10), hm, 0, -R * 0.25, -R * 1.05);
      pt.rotation.x = 0.35;
    } // ponytail
    if (st === 4)
      for (const sx of [-1, 1]) {
        const l = add(new T.CapsuleGeometry(R * 0.28, R * 0.7, 4, 10), hm, sx * R * 0.72, -R * 0.35, -R * 0.25);
        l.rotation.z = sx * 0.12;
      } // long hair
    if (st === 5)
      for (let i = 0; i < 7; i++) {
        const a = (i / 6 - 0.5) * 2.2,
          sp = add(
            new T.ConeGeometry(R * 0.2, R * 0.45, 8),
            hm,
            Math.sin(a) * R * 0.55,
            R * 0.9,
            Math.cos(a) * R * 0.2 - R * 0.1,
          );
        sp.rotation.set(-0.3, 0, -a * 0.5);
      } // spiky
    return head;
  }
  function helmetToy(T, head, R, h) {
    const r = R * 1.12,
      shell = new T.MeshPhysicalMaterial({ color: h.col, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      bar = new T.MeshStandardMaterial({ color: h.mask || '#e9e9ee', roughness: 0.35, metalness: 0.3 });
    const g = new T.Group();
    g.position.set(0, R * 0.12, -R * 0.04);
    head.add(g);
    const dome = new T.Mesh(new T.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), shell);
    dome.scale.set(1, 1.02, 1.06);
    dome.castShadow = true;
    g.add(dome);
    const band = new T.Mesh(
      new T.SphereGeometry(r, 32, 10, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.45, Math.PI * 0.32),
      shell,
    );
    band.scale.set(1, 1.02, 1.06);
    band.material.side = T.DoubleSide;
    band.castShadow = true;
    g.add(band);
    if (h.stripe) {
      const st = new T.Mesh(
        new T.SphereGeometry(r * 1.012, 6, 16, -0.1, 0.2, 0, Math.PI * 0.62),
        new T.MeshStandardMaterial({ color: h.stripe, roughness: 0.3 }),
      );
      st.scale.set(1, 1.02, 1.06);
      g.add(st);
    }
    for (const [y, k] of [
      [-r * 0.92, 0.9],
      [-r * 0.66, 1.0],
    ]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const th = (-1 + i / 8) * 1.15;
        pts.push(new T.Vector3(Math.sin(th) * r * k, y, Math.cos(th) * r * k * 1.25));
      }
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, r * 0.045, 6, false), bar));
    }
    const mid = new T.Mesh(new T.CylinderGeometry(r * 0.045, r * 0.045, r * 0.32, 6), bar);
    mid.position.set(0, -r * 0.79, r * 1.22);
    g.add(mid);
  }
  // a name tag over your own character: your name in your colour, with a little arrow down
  function nameTag(T, name, col) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 176;
    const g = c.getContext('2d');
    g.font = '700 88px "Lavi Display", Fredoka, sans-serif';
    const tw = Math.min(440, g.measureText(name).width + 70),
      x0 = 256 - tw / 2;
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x0, 8, tw, 118, 59);
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.beginPath();
    g.moveTo(256 - 26, 122);
    g.lineTo(256 + 26, 122);
    g.lineTo(256, 166);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(name, 256, 70, 420);
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, depthWrite: false, transparent: true }));
    sp.renderOrder = 999;
    sp.userData.ar = 512 / 176;
    return sp;
  }
  // tag + ring on a player's own character (wrap = GamePlayers3d.fig group). size in world metres.
  function youMark(T, wrap, seat, w, size) {
    const L = window.L || {},
      nm = ((L.state && L.state.names) || L.names || {})[seat] || '',
      col = (L.pcol && L.pcol[seat]) || '#ff5fa8';
    let m = wrap.userData.youM;
    if (m && m.k === nm + col) return m;
    if (m) {
      m.tag.removeFromParent();
      m.ring.removeFromParent();
    }
    const tag = nameTag(T, nm || 'You', col),
      ring = new T.Mesh(
        new T.RingGeometry(0.7, 0.95, 40),
        new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false }),
      );
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = 2;
    w.sc.add(tag);
    w.sc.add(ring);
    m = wrap.userData.youM = { k: nm + col, tag, ring, size: size || 1.7 };
    return m;
  }
  function youPlace(m, wrap, top, on) {
    m.tag.visible = m.ring.visible = !!on;
    if (!on) return;
    const p = wrap.position;
    m.tag.position.set(p.x, top, p.z);
    m.tag.scale.set(m.size * m.tag.userData.ar * 0.55, m.size * 0.55, 1);
    m.ring.position.set(p.x, 0.045, p.z);
  }
  /*
   * bots near the camera are full 3D characters made in the same maker as yours, with a random face,
   * skin and hair (light hair styles only, to keep the frame fast), in the team kit, at the same
   * height as you. Far bots keep the small toy stand-in (tiny on screen anyway).
   */
  const LIGHT_HB = [0, 2, 4, 5, 6];
  function botChar(key) {
    let base = {};
    try {
      base = window.CH && window.CH.get ? window.CH.get('p3') : {};
    } catch (error) {
      report(error);
    }
    let h = 2166136261;
    for (const ch of String(key)) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const r = n => {
      h ^= h << 13;
      h >>>= 0;
      h ^= h >>> 17;
      h ^= h << 5;
      h >>>= 0;
      return h % n;
    };
    return Object.assign({}, base, {
      skin: r(10),
      hb: LIGHT_HB[r(5)],
      hf: r(12),
      hc: r(11),
      eye: r(8),
      ec: r(5),
      nose: r(6),
      mouth: r(8),
      brow: r(6),
      lash: r(2),
      freck: r(4) === 0 ? 1 : 0,
      c3: null,
      wear: [],
    });
  }
  // items: [{ key, g (toy group), kit, yaw, fell, mood }]; n = how many full characters
  const LITE = () => !!/[?&]lite=1/.test(location.search); /* ?lite=1 for the PC speed check: 8 full bots, plain fans */
  /* falls take a moment, legs kick, the passer's arm throws (picture only) */
  function fallK(w, key, tgt, x, y) {
    const M = w.fallM || (w.fallM = new Map()),
      n = performance.now();
    let o = M.get(key);
    if (!o) M.set(key, (o = { u: 0, g: 0, x, y, t: n }));
    const dt = Math.max(0, Math.min(0.1, (n - o.t) / 1000));
    o.t = n;
    if (Math.hypot(x - o.x, y - o.y) > 2.5) o.u = tgt ? 1 : 0;
    o.x = x;
    o.y = y;
    if (tgt) {
      if (o.u < 0.3 || tgt * o.g > 0) o.g = tgt;
      o.u = Math.min(1, o.u + dt / 0.2);
    } else o.u = Math.max(0, o.u - dt / 0.34);
    return o.u <= 0 ? 0 : o.g * (tgt ? o.u * o.u : o.u * o.u * (3 - 2 * o.u));
  }
  const KCK = [
      [-0.12, 0, 0.1],
      [-0.02, -0.75, 1.45],
      [0.05, 0.3, 0.55],
      [0.13, 1.2, 0.1],
      [0.24, 0.95, 0.3],
      [0.46, 0, 0.15],
    ],
    THR = [
      [-0.02, 0.1, 0.75, -0.75, -0.1, 0.9, -0.5],
      [0.06, 0.3, 0.9, 0.25, 0.1, 0.8, 0.75],
      [0.15, 0.1, 0.1, 1, 0, -0.1, 1],
      [0.28, -0.1, -0.6, 0.75, -0.2, -0.6, 0.7],
      [0.5, 0.1, -1, 0.15, 0, -1, 0.2],
    ];
  const keyAt = (A, e) => {
    if (e <= A[0][0]) return A[0].slice(1);
    for (let i = 1; i < A.length; i++)
      if (e <= A[i][0]) {
        const a = A[i - 1],
          b = A[i],
          u = (e - a[0]) / (b[0] - a[0]),
          s = u * u * (3 - 2 * u);
        return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s);
      }
    return A[A.length - 1].slice(1);
  };
  /* act(w, rec, kind, e, pw): e = seconds from the moment the ball leaves; call each picture, before it is drawn */
  function act(w, r, kind, e, pw) {
    if (!r || !r.wrap || !r.p || !r.p.bones) return;
    actHook(w);
    w.acts9.set(r, { kind, e, pw });
  }
  function actHook(w) {
    if (w.acts9) return;
    w.acts9 = new Map();
    const T = w.T,
      prev = w.sc.onBeforeRender,
      prevA = w.sc.onAfterRender,
      qg = new T.Quaternion(),
      qw = new T.Quaternion(),
      qb = new T.Quaternion(),
      qp = new T.Quaternion(),
      a = new T.Vector3(),
      b = new T.Vector3(),
      d = new T.Vector3(),
      ax = new T.Vector3();
    let saved = [];
    const keep = o => saved.push([o, o.quaternion.clone()]);
    const turn = (bone, q) => {
      bone.getWorldQuaternion(qb);
      if (bone.parent) bone.parent.getWorldQuaternion(qp);
      else qp.identity();
      bone.quaternion.copy(qp.invert().multiply(q.multiply(qb)));
      bone.updateMatrixWorld(true);
    };
    const aim = (bone, child, x, y, z, k) => {
      if (!bone || !child) return;
      keep(bone);
      bone.getWorldPosition(a);
      child.getWorldPosition(b);
      b.sub(a).normalize();
      d.set(x, y, z).normalize().applyQuaternion(qg);
      qw.setFromUnitVectors(b, d);
      if (k < 1) qw.slerp(new T.Quaternion(), 1 - k);
      turn(bone, qw);
    };
    const lean = (bone, an) => {
      if (!bone) return;
      keep(bone);
      ax.set(1, 0, 0).applyQuaternion(qg);
      qw.setFromAxisAngle(ax, an);
      turn(bone, qw);
    };
    w.sc.onBeforeRender = function () {
      if (prev) prev.apply(this, arguments);
      saved = [];
      w.acts9.forEach((A, r) => {
        const g = r.wrap,
          B = r.p.bones;
        if (!g.visible || !g.parent) return;
        g.getWorldQuaternion(qg);
        const e = A.e,
          out = (() => {
            const u = B.upper_armR || B.thighR;
            if (!u) return 1;
            u.getWorldPosition(a);
            g.worldToLocal(a);
            return Math.sign(a.x) || 1;
          })();
        if (A.kind === 'kick') {
          const [t, kn] = keyAt(KCK, e),
            k = Math.min(1, Math.max(0, (e + 0.12) / 0.06)) * Math.min(1, Math.max(0, (0.46 - e) / 0.16)),
            th = t * (t > 0 ? A.pw : 0.6 + 0.4 * A.pw),
            s2 = th - kn;
          if (k <= 0) return;
          lean(B.spine, -0.22 * A.pw * k * Math.max(0, Math.min(1, th + 0.2)));
          aim(B.thighR, B.shinR, out * 0.06, -Math.cos(th), Math.sin(th), k);
          aim(B.shinR, B.footR, out * 0.03, -Math.cos(s2), Math.sin(s2), k);
          aim(B.upper_armL, B.forearmL, -out * 0.75, -0.55, 0.5 * A.pw, k * 0.8);
          aim(B.upper_armR, B.forearmR, out * 0.6, -0.7, -0.45 * A.pw, k * 0.8);
        } else if (A.kind === 'throw') {
          const K = keyAt(THR, e),
            k = Math.min(1, Math.max(0, (e + 0.08) / 0.06)) * Math.min(1, Math.max(0, (0.5 - e) / 0.16));
          if (k <= 0) return;
          lean(B.spine, 0.2 * k * Math.max(0, Math.min(1, e / 0.12)));
          aim(B.upper_armR, B.forearmR, out * (0.35 + K[0]), K[1], K[2], k);
          aim(B.forearmR, B.handR, out * K[3], K[4], K[5], k);
          aim(B.upper_armL, B.forearmL, -out * 0.6, -0.35, 0.6 - 1.6 * Math.max(0, Math.min(1, e / 0.2)), k * 0.7);
        }
      });
    };
    w.sc.onAfterRender = function () {
      for (let i = saved.length - 1; i >= 0; i--) saved[i][0].quaternion.copy(saved[i][1]);
      saved = [];
      w.acts9.clear();
      if (prevA) prevA.apply(this, arguments);
    };
  }
  /*
   * a body turns to where it wants to face (about a sixth of a second); a cut or a new spot is not
   * eased
   */
  function turnTo(u, y, x, z) {
    const n = performance.now(),
      dt = (n - (u.fcT || 0)) / 1000;
    if (u.fcY != null && dt < 0.4 && Math.hypot(x - u.fcX, z - u.fcZ) < 2) {
      let d = y - u.fcY;
      d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
      const m = 13 * dt;
      y = u.fcY + Math.max(-m, Math.min(m, d * (1 - Math.exp(-15 * dt))));
    }
    u.fcY = y;
    u.fcT = n;
    u.fcX = x;
    u.fcZ = z;
    return y;
  }
  function botSwap(w, items, n, h) {
    for (const it of items) {
      const p = it.g.position;
      it.yaw = it.g.rotation.y = turnTo(it.g.userData, it.yaw, p.x, p.z);
    }
    if (LITE()) n = Math.min(n, 8);
    const GN = window.GamePlayers3d;
    if (!GN || !GN.ready) {
      for (const s of w.botSeen || []) {
        const r = GN && GN.rec(w, s);
        if (r) r.wrap.visible = false;
      }
      w.botSeen = new Set();
      return;
    }
    const cp = w.cam.position,
      prev = w.botSeen || new Set();
    for (const it of items) {
      it.seat = 'bt' + it.key;
      it.d = it.g.position.distanceToSquared(cp) * (prev.has(it.seat) ? 0.7 : 1);
    } // a little stickiness so no one flickers between the two
    items.sort((a, b) => a.d - b.d);
    const used = new Set();
    let b1 = 1;
    const has = it => w.figures3D && w.figures3D[it.seat],
      pend =
        b1 === 1 &&
        items
          .slice(0, n)
          .some(it => !has(it)); /* one new character per picture, the simple figure stands in until then */
    if (!w.botPre && w.fxT0 && performance.now() - w.fxT0 > 1200) {
      const t0 = performance.now(),
        wait = items.slice(0, 40).some(it => !has(it));
      if (!wait)
        w.botPre = 1; /* botpre: build every bot's full character once near kick-off (hidden), so none is built mid-goal */
      for (let i = n; i < items.length && i < 40; i++) {
        const it = items[i];
        if (!has(it) && (pend || b1-- <= 0)) break;
        if (has(it)) continue;
        try {
          const o = GN.fig(w, it.seat, 'idle', { h, yaw: it.yaw, kit: it.kit, char: botChar(it.seat) });
          if (!o) continue;
          o.userData.gfNow = 1;
          o.userData.fig = 1;
          if (w.GA && w.GA.gfxLook)
            try {
              w.GA.gfxLook({ fog: w.sc.fog, traverse: fn => o.traverse(fn) });
            } catch (error) {
              report(error);
            }
          const r = GN.rec(w, it.seat);
          if (r && r.wrap) r.wrap.visible = false;
          else o.visible = false;
        } catch (error) {
          report(error);
        }
      }
      w.botPreMs = Math.round(performance.now() - t0);
    }
    for (let i = 0; i < items.length && i < n; i++) {
      const it = items[i],
        gp = it.g.position,
        u = it.g.userData;
      if (!has(it) && b1-- <= 0) continue;
      const tn = performance.now();
      if (u.bp && Math.hypot(gp.x - u.bp.x, gp.z - u.bp.z) > 0.015) u.mvT = tn;
      const mv = tn - (u.mvT || -999) < 140;
      u.bp = { x: gp.x, z: gp.z };
      let o = null;
      try {
        o = GN.fig(
          w,
          it.seat,
          it.mv
            ? it.mv === 'cheer'
              ? 'cheer'
              : it.mv === 'hop'
                ? 'win'
                : 'happy'
            : it.mood && it.mood !== 'set'
              ? it.mood
              : mv
                ? 'walk'
                : 'idle',
          { h, yaw: it.yaw, kit: it.kit, char: botChar(it.seat) },
        );
      } catch (error) {
        report(error);
      }
      if (!o) continue;
      if (!o.userData.gfNow) {
        o.userData.gfNow = 1;
        o.userData.fig = 1;
        if (w.GA && w.GA.gfxLook)
          try {
            w.GA.gfxLook({ fog: w.sc.fog, traverse: fn => o.traverse(fn) });
          } catch (error) {
            report(error);
          }
      }
      /* gfnow: rim look on a new bot at once, no second shader build */ used.add(it.seat);
      it.g.visible = false;
      o.visible = true;
      const st = it.mood === 'set' && !mv;
      o.rotation.order = 'YXZ';
      const fa9 = fallK(w, it.seat, it.fell ? it.tilt || 1.3 : 0, gp.x, gp.z);
      o.position.set(gp.x, fa9 ? 0.2 * Math.min(1.25, Math.abs(fa9)) : st ? -0.08 : 0, gp.z);
      o.rotation.x = fa9 || (st ? 0.26 : 0);
      const r = GN.rec(w, it.seat);
      if (r && r.wrap) {
        if (it.mv) {
          poseHook(w);
          w.poses.set(r.wrap, it.mv === 'cheer' ? null : it.mv);
          if (it.mv === 'hop' || it.mv === 'up')
            o.position.y += Math.abs(Math.sin(performance.now() / 230 + it.key * 1.7)) * (it.mv === 'hop' ? 0.4 : 0.16);
          (w.botMv || (w.botMv = new Set())).add(r.wrap);
        } else if (w.botMv && w.botMv.has(r.wrap)) {
          w.botMv.delete(r.wrap);
          if (w.poses) w.poses.delete(r.wrap);
        }
      } /* bots can do their own win move too */
      if (r && r.p && r.p.mixer) {
        r.p.mixer.timeScale = mv ? 1.8 : 1;
        if (!r.__ofs) {
          r.__ofs = 1;
          try {
            r.p.mixer.update(Math.random() * 3);
          } catch (error) {
            report(error);
          }
        }
      }
    } /* idles out of step, so the team doesn't move as one */
    for (const s of prev)
      if (!used.has(s)) {
        const r = GN.rec(w, s);
        if (r) r.wrap.visible = false;
      }
    w.botSeen = used;
  }
  // team colours: your team wears your colour; the other team gets its own colour, or a clearly different one if it is too close to yours
  function hueOf(T, c) {
    const o = {};
    new T.Color(c).getHSL(o);
    return o;
  }
  function farCol(T, a, b, alts) {
    const A = hueOf(T, a),
      d = c => {
        const B = hueOf(T, c),
          dh = Math.min(Math.abs(A.h - B.h), 1 - Math.abs(A.h - B.h));
        return dh + Math.abs(A.l - B.l) * 0.5;
      };
    if (d(b) > 0.14) return b;
    let best = b,
      bd = -1;
    for (const c of alts) {
      const v = d(c);
      if (v > bd) {
        bd = v;
        best = c;
      }
    }
    return best;
  }
  function pcolOf(seat) {
    const L = window.L || {};
    return (L.pcol && L.pcol[seat]) || null;
  }
  /*
   * brighter stands, fans with heads who bob and jump, team banners on the stand fronts, fireworks,
   * and an orbiting close-up camera helper. Shared by Retro Soccer and Retro Bowl. Off:
   * window.fansStill = 1
   */
  const FAN_SKIN = ['#F6D2B8', '#EFB88C', '#D69A62', '#B47A4E', '#8D5A3B', '#6B3F26'];
  function fansUp(w) {
    const T = w.T;
    if (w.fans) return;
    w.fans = [];
    const seatA = new T.Color('#3a4a6a').getHex(),
      seatB = new T.Color('#34435f').getHex(),
      wall = new T.Color('#2A2D3A').getHex();
    const SEAT = ['#7d93d6', '#8fa4e0'],
      m4 = new T.Matrix4(),
      v = new T.Vector3(),
      q = new T.Quaternion(),
      s = new T.Vector3(),
      col = new T.Color();
    w.sc.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.material || !o.material.color) return;
      const h = o.material.color.getHex();
      if ((h === seatA || h === seatB) && o.geometry && o.geometry.parameters && o.geometry.parameters.depth === 1.6) {
        o.material = o.material.clone();
        o.material.color.set(h === seatA ? SEAT[0] : SEAT[1]);
      } else if (
        h === wall &&
        o.geometry &&
        o.geometry.parameters &&
        o.geometry.parameters.depth === 0.8 &&
        o.parent &&
        o.parent.children.some(c => c.isInstancedMesh)
      ) {
        o.material = o.material.clone();
        o.material.color.set('#ff7fb8');
      }
    });
    const list = [];
    w.sc.traverse(o => {
      if (o.isInstancedMesh && o.geometry && o.geometry.type === 'CapsuleGeometry') list.push(o);
    });
    for (const im of list) {
      try {
        const gp = im.geometry.parameters;
        if (gp && gp.capSegments > 2)
          im.geometry = new T.CapsuleGeometry(gp.radius, gp.length, 2, 6); /* lighter crowd */
      } catch (error) {
        report(error);
      }
      const n = im.count,
        base = new Float32Array(n * 3),
        ph = new Float32Array(n);
      const heads = new T.InstancedMesh(
        new T.SphereGeometry(0.21, 8, 6) /* lighter */,
        new T.MeshStandardMaterial({ roughness: 0.6 }),
        n,
      );
      for (let i = 0; i < n; i++) {
        im.getMatrixAt(i, m4);
        m4.decompose(v, q, s);
        base[i * 3] = v.x;
        base[i * 3 + 1] = v.y;
        base[i * 3 + 2] = v.z;
        ph[i] = Math.random() * 6.28;
        m4.makeTranslation(v.x, v.y + 0.52, v.z);
        heads.setMatrixAt(i, m4);
        heads.setColorAt(i, col.set(FAN_SKIN[(Math.random() * FAN_SKIN.length) | 0]));
      }
      heads.count = n;
      heads.instanceMatrix.needsUpdate = true;
      im.parent.add(heads);
      const sz = new Float32Array(n).map(() => 0.8 + Math.random() * 0.38);
      /* grown-ups and kids */ w.fans.push({ im, heads, base, ph, n, sz });
    }
  }
  /*
   * make the confetti cannons and firework sparks once, 2 s in, and build their shaders then, so the
   * first goal/touchdown does not stutter (the PC showed a 150-320 ms hitch when they were first
   * made)
   */
  /* the same shaders, a few per picture instead of all in one */
  function warmList(w) {
    const seen = new Set(),
      q = [];
    w.sc.traverse(o => {
      if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      const g = o.geometry || {},
        a = g.attributes || {},
        mp = (g.morphAttributes || {}).position;
      const k =
        []
          .concat(o.material)
          .map(m => m.uuid)
          .join() +
        '|' +
        [
          o.isSkinnedMesh,
          o.isInstancedMesh,
          !!o.instanceColor,
          o.receiveShadow,
          !!a.color,
          !!a.tangent,
          mp ? mp.length : 0,
          o.type,
        ].join();
      if (seen.has(k)) return;
      seen.add(k);
      q.push(o);
    });
    w.fxQ = q;
  }
  function warmStep(w) {
    const t0 = performance.now();
    try {
      do {
        const b = w.fxQ.splice(0, 3).filter(o => {
          while (o.parent) o = o.parent;
          return o === w.sc;
        });
        if (b.length)
          w.R.compile(
            {
              traverse(f) {
                b.forEach(f);
              },
              traverseVisible() {},
            },
            w.cam,
            w.sc,
          );
      } while (w.fxQ.length && performance.now() - t0 < 5);
    } catch (e) {
      w.fxQ = [];
    }
    if (!w.fxQ.length) {
      w.fxQ = null;
      w.fxProg = w.R.info.programs.length;
    }
  }
  function warmFx(w) {
    if (w.fxQ) return warmStep(w);
    if (w.fxWarm) return;
    if (!w.fxT0) {
      w.fxT0 = performance.now();
      return;
    }
    if (performance.now() - w.fxT0 < 2000) return;
    w.fxWarm = 1;
    const T = w.T;
    try {
      cfPool(w, 'cf', new T.PlaneGeometry(0.32, 0.2), 1600);
      cfPool(w, 'cs', new T.PlaneGeometry(0.09, 1.1), 300);
      fwBurst(w, new T.Vector3(0, -400, 0), ['#ffffff'], 1, 0.01, 0.05);
      const C = [w.cf.im, w.cs.im];
      C.forEach(m => {
        m.count = 1;
        m.setMatrixAt(0, new T.Matrix4().makeTranslation(0, -400, 0));
        m.setColorAt(0, new T.Color('#ffffff'));
      });
      const hid = [];
      w.sc.traverse(o => {
        if (!o.visible) {
          hid.push(o);
          o.visible = true;
        }
      });
      /* hidden things (net flash, fireworks, spare characters) too: compile skips hidden objects */ try {
        warmList(w);
      } finally {
        hid.forEach(o => {
          o.visible = false;
        });
      }
      C.forEach(m => {
        m.count = 0;
      });
      w.fxProg = w.R.info.programs.length;
    } catch (error) {
      report(error);
    }
  }
  function fansTick(w, now, hype) {
    try {
      warmFx(w);
    } catch (error) {
      report(error);
    }
    if (!w.fans || window.fansStill) return;
    w.fanF = (w.fanF || 0) + 1;
    if (!hype && w.fanF % 2) return;
    const m4 = w.fanM || (w.fanM = new w.T.Matrix4());
    const t = now / 1000,
      amp = hype ? 0.55 : 0.07,
      sp = hype ? 9 : 3.2;
    for (const F of w.fans) {
      const { im, heads, base, ph, n } = F;
      for (let i = 0; i < n; i++) {
        const j = hype ? 1 : i % 7 === 0 ? 2.2 : 1,
          y = base[i * 3 + 1] + Math.max(0, Math.sin(t * sp + ph[i])) * amp * j;
        const z = F.sz ? F.sz[i] : 1;
        m4.makeScale(z, z, z).setPosition(base[i * 3], y, base[i * 3 + 2]);
        im.setMatrixAt(i, m4);
        m4.makeScale(z, z, z).setPosition(base[i * 3], y + 0.52 * z, base[i * 3 + 2]);
        heads.setMatrixAt(i, m4);
      }
      im.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
    }
  }
  // team banners hung along the front of the long stands: alternate the two teams' colours with their names
  function bannerTex(T, name, c1, c2) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = c1;
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = c2;
    g.fillRect(0, 0, 512, 14);
    g.fillRect(0, 114, 512, 14);
    g.font = '64px "Lavi Display", Fredoka, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 8;
    g.strokeStyle = 'rgba(0,0,0,.25)';
    const t = String(name || '')
      .toUpperCase()
      .slice(0, 14);
    g.strokeText(t, 256, 68);
    g.fillStyle = c2;
    g.fillText(t, 256, 68);
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    return tx;
  }
  function banners(w, rows, teams) {
    // rows: [[ax, az, bx, bz, y, ry]] (a line of banners from a to b), teams: [{name, c1, c2}, {...}]
    const T = w.T,
      key = JSON.stringify(teams);
    if (w.banK === key) return;
    w.banK = key;
    if (w.banG) {
      w.banG.traverse(o => {
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
      w.sc.remove(w.banG);
    }
    const g = (w.banG = new T.Group());
    w.sc.add(g);
    const tx = teams.map(t => bannerTex(T, t.name, t.c1, t.c2));
    w.banners = [];
    for (const [ax, az, bx, bz, y, ry] of rows) {
      const n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 13));
      for (let i = 0; i < n; i++) {
        const k = i % 2,
          f = (i + 0.5) / n;
        const m = new T.Mesh(
          new T.PlaneGeometry(9, 2.25, 12, 1),
          new T.MeshStandardMaterial({ map: tx[k], roughness: 0.7, side: T.DoubleSide }),
        );
        m.position.set(ax + (bx - ax) * f, y, az + (bz - az) * f);
        m.rotation.y = ry;
        g.add(m);
        w.banners.push(m);
      }
    }
  }
  function bannersTick(w, now) {
    if (!w.banners) return;
    const t = now / 1000;
    w.banners.forEach((m, i) => {
      m.rotation.x = Math.sin(t * 1.7 + i) * 0.05;
    });
  }
  // fireworks: bursts of glowing sparks that fall and fade
  function fwBurst(w, at, cols, n, spd, life) {
    const T = w.T;
    if (!w.fw) {
      const im = new T.InstancedMesh(
        new T.SphereGeometry(0.16, 8, 6),
        new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
        900,
      );
      im.count = 0;
      im.frustumCulled = false;
      w.sc.add(im);
      w.fw = { im, P: [] };
    }
    for (let i = 0; i < (n || 120); i++) {
      const a = Math.random() * 6.28,
        b = Math.acos(Math.random() * 2 - 1),
        sp = (spd || 1) * (7 + Math.random() * 5);
      w.fw.P.push({
        p: at.clone(),
        v: new T.Vector3(Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp),
        l: (life || 1.6) + Math.random() * (life || 1.6) * 0.5,
        c: new T.Color(cols[i % cols.length]),
      });
    }
    if (w.fw.P.length > 900) w.fw.P.splice(0, w.fw.P.length - 900);
  }
  function fwTick(w, dt) {
    if (!w.fw) return;
    const m4 = w.fwM || (w.fwM = new w.T.Matrix4());
    let n = 0;
    for (const o of w.fw.P) {
      o.l -= dt;
      if (o.l <= 0) continue;
      o.v.y -= 7 * dt;
      o.v.multiplyScalar(1 - 1.6 * dt);
      o.p.addScaledVector(o.v, dt);
      const s = Math.min(1, o.l * 1.4);
      m4.makeScale(s, s, s).setPosition(o.p);
      w.fw.im.setMatrixAt(n, m4);
      w.fw.im.setColorAt(n, o.c);
      n++;
    }
    w.fw.P = w.fw.P.filter(o => o.l > 0);
    w.fw.im.count = n;
    w.fw.im.instanceMatrix.needsUpdate = true;
    if (w.fw.im.instanceColor) w.fw.im.instanceColor.needsUpdate = true;
  }
  // close-up: a camera that circles slowly round a spot at chest height (goals, touchdowns, wins)
  function orbitCam(T, c, t, r, h, a0) {
    const a = (a0 || 0) + t * 0.55;
    return { P: new T.Vector3(c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r), L: new T.Vector3(c.x, 1.15, c.z) };
  }
  // during a close-up, anyone standing right in front of the camera steps out of the picture
  function hideNear(w, R, keep, skip, mg, wide) {
    const cp = w.cam.position,
      list = [];
    let pv = null;
    if (wide === 'edge') {
      w.cam.updateMatrixWorld();
      pv = new w.T.Vector3();
      wide = false;
    }
    /* edge mode: near players cut by the frame edge step out */ Object.values(w.figures3D || {}).forEach(
      r => r && r.wrap && list.push(r.wrap),
    );
    const F = w.figs;
    if (F) (F.forEach ? F : []).forEach(f => f && f.g && list.push(f.g));
    const kd = keep ? Math.hypot(keep.x - cp.x, keep.z - cp.z) : 0,
      ka = keep ? Math.atan2(keep.x - cp.x, keep.z - cp.z) : 0;
    for (const o of list) {
      if (!o.visible) continue;
      const p = o.position;
      if (keep && Math.hypot(p.x - keep.x, p.z - keep.z) < (skip || 0.4)) continue;
      const d = Math.hypot(p.x - cp.x, p.z - cp.z);
      if (d < R) {
        o.visible = false;
        continue;
      }
      if (pv && d < 16) {
        pv.set(p.x, 1.2, p.z).project(w.cam);
        if (Math.abs(pv.x) > 0.8 && pv.z < 1) {
          o.visible = false;
          continue;
        }
      }
      if (keep && d < kd - (mg || 0.8)) {
        let da = Math.abs(Math.atan2(p.x - cp.x, p.z - cp.z) - ka);
        if (da > Math.PI) da = 2 * Math.PI - da;
        if (da < (wide ? 0.75 : Math.atan2(1.6, d) + 0.12)) o.visible = false;
      }
    }
  }
  /*
   * fans that look like people (hair, arms that go up), close-up grass texture, tackle hits (dust,
   * stars, a little shake), confetti and a trophy for the winner
   */
  function mergeGeo(T, list) {
    const parts = list.map(g => (g.index ? g.toNonIndexed() : g));
    const n = parts.reduce((a, g) => a + g.attributes.position.count, 0),
      out = new T.BufferGeometry();
    for (const k of ['position', 'normal']) {
      const arr = new Float32Array(n * 3);
      let o = 0;
      parts.forEach(g => {
        arr.set(g.attributes[k].array, o);
        o += g.attributes[k].array.length;
      });
      out.setAttribute(k, new T.BufferAttribute(arr, 3));
    }
    return out;
  }
  const FAN_HAIR = ['#2b1d16', '#5a3825', '#8a5a33', '#c98b4a', '#e6c27a', '#1d1d24', '#a0482a', '#d9d4cc'];
  function fansPlus(w) {
    if (LITE()) return; // call after fansUp: hair on every head, arms at the sides or up in the air
    const T = w.T;
    if (!w.fans || w.fansP) return;
    w.fansP = 1;
    const m4 = new T.Matrix4(),
      col = new T.Color();
    const hairG = new T.SphereGeometry(0.225, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.55); /* lighter */
    const arm = a => {
      const c = new T.CapsuleGeometry(0.065, 0.34, 1, 5);
      c.translate(0, 0.2, 0);
      const l = c.clone().rotateZ(a).translate(-0.2, 0.16, 0),
        r = c.clone().rotateZ(-a).translate(0.2, 0.16, 0);
      return mergeGeo(T, [l, r]);
    };
    const downG = arm(Math.PI * 0.92),
      upG = arm(0.38),
      oneG = (() => {
        const c = new T.CapsuleGeometry(0.065, 0.34, 1, 5);
        c.translate(0, 0.2, 0);
        return mergeGeo(T, [
          c
            .clone()
            .rotateZ(Math.PI * 0.92)
            .translate(-0.2, 0.16, 0),
          c.clone().rotateZ(-0.15).translate(0.2, 0.16, 0),
        ]);
      })(); /* a third pose, one arm waving */
    for (const F of w.fans) {
      const n = F.n,
        hair = new T.InstancedMesh(hairG, new T.MeshStandardMaterial({ roughness: 0.6 }), n),
        dn = new T.InstancedMesh(downG, new T.MeshStandardMaterial({ roughness: 0.7 }), n),
        up = new T.InstancedMesh(upG, dn.material, n),
        one = new T.InstancedMesh(oneG, dn.material, n);
      for (let i = 0; i < n; i++) {
        const b = F.base;
        m4.makeTranslation(b[i * 3], b[i * 3 + 1] + 0.56, b[i * 3 + 2]);
        hair.setMatrixAt(i, m4);
        hair.setColorAt(i, col.set(FAN_HAIR[(Math.random() * FAN_HAIR.length) | 0]));
        F.im.getColorAt(i, col);
        dn.setColorAt(i, col);
        up.setColorAt(i, col);
        one.setColorAt(i, col);
        (F.cols || (F.cols = new Float32Array(n * 3))).set([col.r, col.g, col.b], i * 3);
        m4.makeTranslation(b[i * 3], b[i * 3 + 1], b[i * 3 + 2]);
        dn.setMatrixAt(i, m4);
        up.setMatrixAt(i, m4);
        one.setMatrixAt(i, m4);
      }
      hair.count = dn.count = up.count = one.count = n;
      up.visible = one.visible = false;
      F.im.parent.add(hair, dn, up, one);
      F.hair = hair;
      F.dn = dn;
      F.up = up;
      F.one = one;
      F.up0 = new Uint8Array(n).map(() => (Math.random() < 0.3 ? (Math.random() < 0.5 ? 1 : 2) : 0));
    }
  }
  function fansPlusTick(w, now, hype) {
    if (!w.fans || !w.fansP || window.fansStill || (!hype && w.fanF % 2)) return;
    const m4 = w.fanM2 || (w.fanM2 = new w.T.Matrix4()),
      v = new w.T.Vector3();
    for (const F of w.fans) {
      if (!F.hair) continue;
      F.up.visible = true;
      F.dn.visible = true;
      F.one.visible = true;
      const n = F.n,
        cn = [0, 0, 0];
      for (let i = 0; i < n; i++) {
        F.im.getMatrixAt(i, m4);
        v.setFromMatrixPosition(m4);
        const pz = hype ? (i % 3 === 0 ? 2 : 1) : F.up0[i] && Math.sin(now / 900 + i) > 0.3 ? F.up0[i] : 0,
          z = F.sz ? F.sz[i] : 1;
        m4.makeScale(z, z, z).setPosition(v.x, v.y + 0.56 * z, v.z);
        F.hair.setMatrixAt(i, m4);
        m4.makeScale(z, z, z).setPosition(v.x, v.y, v.z);
        {
          const M = pz === 0 ? F.dn : pz === 1 ? F.up : F.one,
            j = pz === 0 ? cn[0]++ : pz === 1 ? cn[1]++ : cn[2]++;
          M.setMatrixAt(j, m4);
          M.instanceColor.array.set(F.cols.subarray(i * 3, i * 3 + 3), j * 3);
        }
      } /* each arm pose draws only its own fans (was all fans x3, hidden ones at scale 0) */
      F.dn.count = cn[0];
      F.up.count = cn[1];
      F.one.count = cn[2];
      F.hair.instanceMatrix.needsUpdate =
        F.dn.instanceMatrix.needsUpdate =
        F.up.instanceMatrix.needsUpdate =
        F.one.instanceMatrix.needsUpdate =
          true;
      F.dn.instanceColor.needsUpdate = F.up.instanceColor.needsUpdate = F.one.instanceColor.needsUpdate = true;
    }
  }
  // grass you can see up close: a tiled blade texture multiplied over the field (world space, so it never stretches)
  function grassTex(T) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * 256,
        y = Math.random() * 256,
        l = 4 + Math.random() * 9,
        a = -Math.PI / 2 + (Math.random() - 0.5) * 0.9,
        v = (95 + Math.random() * 75) | 0;
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.lineWidth = 1 + Math.random() * 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  function grassDetail(T, mat, perM, k) {
    if (!mat || mat.userData.gd) return;
    mat.userData.gd = 1;
    const tx = grassTex(T);
    mat.onBeforeCompile = sh => {
      sh.uniforms.gD = { value: tx };
      sh.uniforms.gS = { value: perM || 0.9 };
      sh.uniforms.gK = { value: k == null ? 0.55 : k };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGW;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vGW; uniform sampler2D gD; uniform float gS; uniform float gK;',
        )
        .replace(
          '#include <map_fragment>',
          '#include <map_fragment>\n{ float gr = step(diffuseColor.r * 1.25, diffuseColor.g); vec3 gt = texture2D(gD, vGW.xz * gS).rgb * 2.0; vec3 gt2 = texture2D(gD, vGW.xz * gS * .23 + .37).rgb * 2.0; diffuseColor.rgb *= mix(vec3(1.0), gt * mix(vec3(1.0), gt2, .5), gK * gr); }',
        );
    };
    mat.customProgramCacheKey = () => 'gd1';
    mat.needsUpdate = true;
  }
  // tackle: a puff of dust, a ring of stars over the head, a small camera shake
  function hitFx(w, x, z, h) {
    const cp = w.cam.position,
      k = Math.min(3, Math.max(1, Math.hypot(cp.x - x, cp.z - z) / 9)); /* far hits pop bigger + a white ring */
    const T = w.T,
      R = (w.hitR = w.hitR || []);
    const m = new T.Mesh(
      new T.RingGeometry(0.55, 0.8, 40),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false, side: 2 }),
    );
    m.position.set(x, (h || 2.6) * 0.55, z);
    m.userData = { t: performance.now(), k };
    w.sc.add(m);
    R.push(m);
    for (let j = 1; j < k; j++) {
      fwBurst(w, new T.Vector3(x, 0.3, z), ['#e9dcc4', '#d7c4a2', '#ffffff'], 20, 0.9 * k, 0.7);
      fwBurst(w, new T.Vector3(x, (h || 2.6) * 0.95, z), ['#ffd447', '#ffffff', '#ffe98a'], 14, 0.8 * k, 0.9);
    }
    fwBurst(w, new w.T.Vector3(x, 0.3, z), ['#e9dcc4', '#d7c4a2', '#ffffff'], 34, 0.9, 0.7);
    fwBurst(w, new w.T.Vector3(x, (h || 2.6) * 0.95, z), ['#ffd447', '#ffffff', '#ffe98a'], 22, 0.8, 0.9);
    w.shakeT = performance.now();
  }
  function shakeCam(w) {
    if (w.hitR && w.hitR.length) {
      const now = performance.now();
      w.hitR = w.hitR.filter(m => {
        const e = (now - m.userData.t) / 380;
        if (e >= 1) {
          w.sc.remove(m);
          m.geometry.dispose();
          m.material.dispose();
          return false;
        }
        m.lookAt(w.cam.position);
        m.scale.setScalar((1 + e * 3) * m.userData.k);
        m.material.opacity = 1 - e;
        return true;
      });
    }
    if (!w.shakeT) return;
    const e = (performance.now() - w.shakeT) / 1000;
    if (e > 0.35) {
      w.shakeT = 0;
      return;
    }
    const a = (1 - e / 0.35) * 0.14;
    w.cam.position.x += Math.sin(e * 90) * a;
    w.cam.position.y += Math.cos(e * 77) * a * 0.7;
  }
  // confetti: flat paper squares that flutter down
  function cfPool(w, key, geo, max) {
    const T = w.T;
    if (!w[key]) {
      const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.6 }), max);
      im.count = 0;
      im.frustumCulled = false;
      w.sc.add(im);
      w[key] = { im, P: [], max };
    }
    return w[key];
  }
  function confetti(w, at, cols, n) {
    const T = w.T,
      C = cfPool(w, 'cf', new T.PlaneGeometry(0.32, 0.2), 1600);
    for (let i = 0; i < n; i++)
      C.P.push({
        p: new T.Vector3(
          at.x + (Math.random() - 0.5) * 14,
          at.y + Math.random() * 5,
          at.z + (Math.random() - 0.5) * 14,
        ),
        v: new T.Vector3((Math.random() - 0.5) * 1.2, -1 - Math.random(), (Math.random() - 0.5) * 1.2),
        r: new T.Euler(Math.random() * 6, Math.random() * 6, 0),
        c: new T.Color(cols[i % cols.length]),
        l: 6,
      });
    if (C.P.length > C.max) C.P.splice(0, C.P.length - C.max);
  }
  /* confetti cannons + streamers */
  function cannon(w, from, dir, cols, n) {
    const T = w.T,
      C = cfPool(w, 'cf', new T.PlaneGeometry(0.32, 0.2), 1600),
      S = cfPool(w, 'cs', new T.PlaneGeometry(0.09, 1.1), 300);
    for (let i = 0; i < n; i++) {
      const st = i % 6 === 0,
        Q = st ? S : C,
        sp = 7 + Math.random() * 7,
        sd = (Math.random() - 0.5) * 0.5;
      Q.P.push({
        p: new T.Vector3(from.x, from.y, from.z),
        v: new T.Vector3((dir.x + sd * dir.z) * sp, 11 + Math.random() * 7, (dir.z - sd * dir.x) * sp),
        g: 1,
        r: new T.Euler(Math.random() * 6, Math.random() * 6, 0),
        c: new T.Color(cols[i % cols.length]),
        l: 7,
      });
    }
    [C, S].forEach(Q => {
      if (Q.P.length > Q.max) Q.P.splice(0, Q.P.length - Q.max);
    });
  }
  function party(w, c, cols, n) {
    const cp = w.cam.position;
    let vx = c.x - cp.x,
      vz = c.z - cp.z;
    const L = Math.hypot(vx, vz) || 1;
    vx /= L;
    vz /= L; /* two cannons either side of the subject, a little behind, firing in over them */
    for (const sg of [-1, 1]) {
      const BKc = 4.2,
        SDc = 3.6;
      const ox = c.x + vz * sg * SDc + vx * BKc,
        oz = c.z - vx * sg * SDc + vz * BKc,
        dx = c.x + vx * (BKc + 3) - ox,
        dz = c.z + vz * (BKc + 3) - oz,
        /* further back and firing away from the camera */ dl = Math.hypot(dx, dz) || 1;
      cannon(
        w,
        { x: ox, y: 0.4, z: oz },
        { x: (dx / dl) * 0.35, z: (dz / dl) * 0.35 },
        cols,
        n || 70,
      ); /* behind the subject, mostly up, so it never covers a face */
    }
  }
  function confettiTick(w, dt, now) {
    const T = w.T,
      m4 = new T.Matrix4(),
      q = new T.Quaternion(),
      one = new T.Vector3(1, 1, 1);
    for (const Q of [w.cf, w.cs]) {
      if (!Q) continue;
      let n = 0;
      for (const o of Q.P) {
        o.l -= dt;
        if (o.l <= 0 || o.p.y < 0.02) continue;
        if (o.g) {
          o.v.y -= 9 * dt;
          o.v.multiplyScalar(Math.max(0, 1 - 1.8 * dt));
          if (o.v.y < -1.6) o.v.y = -1.6;
        }
        o.p.addScaledVector(o.v, dt);
        o.p.x += Math.sin(now / 300 + n) * dt * 0.6;
        o.r.x += dt * 4;
        o.r.y += dt * 3;
        q.setFromEuler(o.r);
        m4.compose(o.p, q, one);
        Q.im.setMatrixAt(n, m4);
        Q.im.setColorAt(n, o.c);
        n++;
      }
      Q.P = Q.P.filter(o => o.l > 0 && o.p.y >= 0.02);
      Q.im.count = n;
      Q.im.instanceMatrix.needsUpdate = true;
      if (Q.im.instanceColor) Q.im.instanceColor.needsUpdate = true;
    }
  }
  // a gold trophy
  function trophy(T) {
    const g = new T.Group(),
      gold = new T.MeshStandardMaterial({
        color: '#f2c641',
        metalness: 0.85,
        roughness: 0.22,
        emissive: '#5a3c00',
        emissiveIntensity: 0.25,
      });
    const prof = [
      [0, 0],
      [0.42, 0],
      [0.42, 0.1],
      [0.2, 0.16],
      [0.1, 0.3],
      [0.08, 0.6],
      [0.16, 0.7],
      [0.44, 0.9],
      [0.52, 1.35],
      [0.48, 1.38],
      [0.38, 1.0],
      [0, 0.86],
    ].map(([x, y]) => new T.Vector2(x, y));
    g.add(new T.Mesh(new T.LatheGeometry(prof, 40), gold));
    for (const sx of [-1, 1]) {
      const h = new T.Mesh(new T.TorusGeometry(0.2, 0.045, 10, 24, Math.PI * 1.2), gold);
      h.position.set(sx * 0.5, 1.12, 0);
      h.rotation.z = sx > 0 ? -Math.PI * 0.6 : Math.PI * 1.6;
      g.add(h);
    }
    const st = new T.Mesh(
      new T.BoxGeometry(0.7, 0.26, 0.7),
      new T.MeshStandardMaterial({ color: '#2A2D3A', roughness: 0.5 }),
    );
    st.position.y = -0.13;
    g.add(st);
    g.traverse(o => {
      if (o.isMesh) o.castShadow = true;
    });
    return g;
  }
  /*
   * win and lose moves. Each player gets their own: winners cheer, fist-pump, arms up or hop; losers
   * clap, hands on hips or hang their head. Arms are aimed in world space before each draw and put
   * back after, so it never adds up (same as the Bowl trophy hold).
   */
  const MOVES = { win: ['up', 'pump', 'hop', 'cheer'], lose: ['clap', 'hips', 'clap', 'hang'] };
  function moveOf(seat, won) {
    const L2 = MOVES[won ? 'win' : 'lose'],
      k =
        0 +
        String(seat || '')
          .split('')
          .reduce((a, c) => a + c.charCodeAt(0), 0);
    return L2[k % L2.length];
  }
  function poseHook(w) {
    if (w.poseHk) return;
    w.poseHk = 1;
    w.poses = new Map();
    const T = w.T,
      prev = w.sc.onBeforeRender,
      prevA = w.sc.onAfterRender;
    const bones = g => {
      if (g.userData.armB2 === undefined) {
        const B = {};
        g.traverse(o => {
          if (o.isBone) {
            const m = /^(upper_arm|forearm|hand|spine|head|neck)[._]?(L|R)?(\.\d+)?$/.exec(o.name);
            if (m && !B[m[1] + '.' + (m[2] || '')]) B[m[1] + '.' + (m[2] || '')] = o;
          }
        });
        g.userData.armB2 = B['upper_arm.L'] ? B : null;
      }
      return g.userData.armB2;
    };
    w.sc.onBeforeRender = function () {
      if (prev) prev.apply(this, arguments);
      w.poseSaved = [];

      const now = performance.now();
      w.poses.forEach((kind, g) => {
        if (!g || !g.visible || !g.parent) return;
        const B = bones(g);
        if (!B) return;
        const gq = new T.Quaternion();
        g.getWorldQuaternion(gq);
        const aim = (b, child, dirL) => {
          if (!b || !child) return;
          w.poseSaved.push([b, b.quaternion.clone()]);
          const p0 = new T.Vector3(),
            p1 = new T.Vector3();
          b.getWorldPosition(p0);
          child.getWorldPosition(p1);
          const d = p1.sub(p0).normalize(),
            t = dirL.clone().applyQuaternion(gq).normalize();
          const qw = new T.Quaternion().setFromUnitVectors(d, t),
            bq = new T.Quaternion(),
            pq = new T.Quaternion();
          b.getWorldQuaternion(bq);
          if (b.parent) b.parent.getWorldQuaternion(pq);
          b.quaternion.copy(pq.invert().multiply(qw.multiply(bq)));
          b.updateMatrixWorld(true);
        };
        const k = Math.sin(now / 95) * 0.5 + 0.5,
          s2 = Math.sin(now / 260);
        for (const sd of ['L', 'R']) {
          const u = B['upper_arm.' + sd],
            f = B['forearm.' + sd],
            h = B['hand.' + sd];
          let out = (sd === 'L' ? -1 : 1) * 1;
          if (u) {
            const pu = new T.Vector3();
            u.getWorldPosition(pu);
            g.worldToLocal(pu);
            if (Math.abs(pu.x) > 0.01) out = Math.sign(pu.x);
          } /* which side each arm is on, read from the shoulder itself (Candy figures are mirrored vs the football kit) */
          if (kind === 'clap') {
            aim(u, f, new T.Vector3(out * 0.15, -0.8, 0.55));
            aim(f, h, new T.Vector3(-out * (0.24 + 0.2 * k), 0.55, 1));
          } else if (kind === 'hips') {
            aim(u, f, new T.Vector3(out * 0.95, -0.6, -0.12));
            aim(f, h, new T.Vector3(-out * 0.75, -0.6, 0.05));
          } else if (kind === 'hang') {
            aim(u, f, new T.Vector3(out * 0.12, -1, 0.05));
            aim(f, h, new T.Vector3(out * 0.05, -1, 0.1));
          } else if (kind === 'up') {
            const wv = 0.12 * s2 * out;
            aim(u, f, new T.Vector3(out * (0.75 + wv), 0.7, 0.25));
            aim(f, h, new T.Vector3(out * (0.35 + wv), 1, 0.15));
          } else if (kind === 'pump') {
            if (sd === 'R') {
              const p = Math.max(0, Math.sin(now / 210));
              aim(u, f, new T.Vector3(out * 0.55, 0.35 + 0.45 * p, 0.45));
              aim(f, h, new T.Vector3(out * 0.2, 1, 0.2));
            } else {
              aim(u, f, new T.Vector3(0.2, -0.9, 0.2));
              aim(f, h, new T.Vector3(0.05, -0.6, 0.8));
            }
          }
        }
        if (kind === 'hips') {
          const sw = Math.sin(now / 650),
            sp = B['spine.'],
            hd = B['head.'] || B['neck.'];
          if (sp) {
            w.poseSaved.push([sp, sp.quaternion.clone()]);
            sp.rotateZ(0.09 * sw);
            sp.rotateY(0.12 * Math.sin(now / 1300));
            sp.updateMatrixWorld(true);
          }
          if (hd) {
            w.poseSaved.push([hd, hd.quaternion.clone()]);
            hd.rotateZ(-0.16 * sw);
            hd.rotateX(-0.06);
            hd.updateMatrixWorld(true);
          }
        } /* hands on hips with a weight shift and a head tilt, not a statue */
        if (kind === 'hang') {
          const hd = B['head.'] || B['neck.'];
          if (hd) {
            w.poseSaved.push([hd, hd.quaternion.clone()]);
            hd.rotateX(0.35);
            hd.updateMatrixWorld(true);
          }
        }
        g.updateMatrixWorld(true);
      });
    };
    w.sc.onAfterRender = function () {
      if (prevA) prevA.apply(this, arguments);
      if (w.poseSaved) {
        for (let i = w.poseSaved.length - 1; i >= 0; i--) w.poseSaved[i][0].quaternion.copy(w.poseSaved[i][1]);
        w.poseSaved = null;
      }
    };
  }
  /* set a player's move for this frame: g = their GN wrap; returns the mood clip to play under it and a hop height */
  function winMove(w, g, seat, won, now) {
    poseHook(w);
    const mv = moveOf(seat, won);
    if (g) w.poses.set(g, mv === 'cheer' ? null : mv);
    return {
      mood: won ? (mv === 'cheer' ? 'cheer' : mv === 'hop' ? 'win' : 'happy') : mv === 'hang' ? 'sad' : 'happy',
      hop:
        won && (mv === 'hop' || mv === 'up')
          ? Math.abs(Math.sin(now / 230 + (seat || '').length)) * (mv === 'hop' ? 0.45 : 0.18)
          : 0,
      mv,
    };
  }
  function movesClear(w) {
    if (w.poses) w.poses.clear();
  }
  /*
   * hit-pause: on a goal or touchdown the picture holds still for a split second with a white flash,
   * then a short shake (like Strikers)
   */
  function hitStop(w, host, now, key) {
    if (!w.hsInit) {
      w.hsInit = 1;
      w.hsKey = key;
    }
    if (key && key !== w.hsKey) {
      w.hsKey = key;
      {
        w.hsT = now + 260;
        w.hsShake = 1;
        try {
          let fl = host.querySelector(':scope>.lvflash');
          if (!fl) {
            fl = document.createElement('div');
            fl.className = 'lvflash';
            fl.style.cssText = 'position:absolute;inset:0;z-index:25;pointer-events:none;background:#fff;opacity:0';
            host.appendChild(fl);
          }
          fl.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
        } catch (error) {
          report(error);
        }
      }
    }
    if (w.hsT && now < w.hsT) return true;
    if (w.hsShake) {
      w.hsShake = 0;
      w.shakeT = now;
    }
    return false;
  }

  /*
   * one shared win look for Soccer, Bowl and Candy Land: a Blush ribbon with the winner's name, a
   * small white score pill under it
   */
  function winRibbon(host, on, title, sub, col) {
    if (!host) return;
    let r = host.querySelector(':scope>.lvwin');
    if (!document.getElementById('lvwin-css')) {
      const st = document.createElement('style');
      st.id = 'lvwin-css';
      st.textContent =
        '.lvwin{position:absolute;left:50%;top:6%;z-index:30;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;transform:translate(-50%,0) scale(.4);opacity:0;transition:transform .45s cubic-bezier(.2,1.6,.4,1),opacity .25s;font-family:"Lavi Display",ui-rounded,sans-serif}.lvwin.on{transform:translate(-50%,0) scale(1);opacity:1}.lvwin .rb{position:relative;display:flex;align-items:center;gap:20px;padding:12px 56px 14px;border-radius:22px;background:linear-gradient(#FF8CC2,#E8559C);color:#fff;font-size:62px;line-height:1;white-space:nowrap;text-shadow:0 4px 0 rgba(150,30,90,.35);box-shadow:0 10px 0 #B8397A,0 16px 30px rgba(42,45,58,.3)}.lvwin .rb::before,.lvwin .rb::after{content:"";position:absolute;top:22px;width:56px;height:100%;background:#C9447F;z-index:-1}.lvwin .rb::before{left:-38px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,22px 50%)}.lvwin .rb::after{right:-38px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,calc(100% - 22px) 50%);transform:scaleX(-1)}.lvwin .rb i{font-style:normal;font-size:40px;color:#fff;opacity:.95}.lvwin .rb .dot{width:30px;height:30px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 3px rgba(42,45,58,.45);flex:none}.lvwin small{font-family:Fredoka,"Lavi Text",ui-rounded,sans-serif;font-weight:600;font-size:26px;color:#2A2D3A;background:#fff;border-radius:999px;padding:6px 26px;box-shadow:0 6px 16px rgba(42,45,58,.2);margin-top:8px}';
      document.head.appendChild(st);
    }
    if (!on) {
      if (r) r.classList.remove('on');
      return;
    }
    if (!r) {
      r = document.createElement('div');
      r.className = 'lvwin';
      host.appendChild(r);
    }
    const k = title + '|' + (sub || '') + '|' + (col || '');
    if (r.__k !== k) {
      r.__k = k;
      const e = s =>
        String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
      r.innerHTML = `<div class="rb"><i>★</i>${col ? `<span class="dot" style="background:${e(col)}"></span>` : ''}${e(title)}<i>★</i></div>${sub ? `<small>${e(sub)}</small>` : ''}`;
    }
    if (!r.classList.contains('on')) requestAnimationFrame(() => r.classList.add('on'));
  }

  function player(w, P, sk, num) {
    const { T } = w;
    const g = new T.Group(),
      body = new T.Group();
    g.add(body);
    const M = (c, r, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r || 0.55 }, o || {}));
    const jer = M(P.J, 0.5),
      pants = M(P.W, 0.5),
      sock = M(P.K || P.J, 0.6),
      skin = M(sk, 0.5),
      boot = M('#1b1b1f', 0.35);
    const Pm = (geo, mat, x, y, z, par) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      (par || body).add(m);
      return m;
    };
    const s = PH / 2.55,
      legs = [],
      arms = [];
    for (const sx of [-1, 1]) {
      const hip = new T.Group();
      hip.position.set(sx * 0.18 * s, 0.95 * s, 0);
      body.add(hip);
      Pm(new T.CapsuleGeometry(0.14 * s, 0.3 * s, 4, 10), pants, 0, -0.2 * s, 0, hip);
      Pm(new T.CapsuleGeometry(0.1 * s, 0.4 * s, 4, 10), sock, 0, -0.56 * s, 0, hip);
      Pm(new T.SphereGeometry(0.14 * s, 12, 8), boot, 0, -0.84 * s, 0.06 * s, hip).scale.set(1, 0.7, 1.5);
      legs.push(hip);
    }
    const torso = Pm(new T.CapsuleGeometry(0.33 * s, 0.4 * s, 6, 14), jer, 0, 1.38 * s, 0);
    torso.scale.set(1.1, 1, 0.75);
    for (const sx of [-1, 1])
      Pm(new T.SphereGeometry(0.2 * s, 14, 10), jer, sx * 0.34 * s, 1.68 * s, 0).scale.set(1.2, 0.8, 1); // shoulder pads
    if (num != null) {
      const t = cvs(T, 128, 128, g2 => {
        g2.font = '80px "Lavi Display", sans-serif';
        g2.textAlign = 'center';
        g2.textBaseline = 'middle';
        g2.fillStyle = P.j || '#fff';
        g2.fillText(String(num), 64, 70);
      });
      for (const z of [-1, 1]) {
        const pl = new T.Mesh(
          new T.PlaneGeometry(0.4 * s, 0.4 * s),
          new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
        );
        pl.position.set(0, 1.42 * s, z * 0.26 * s);
        if (z < 0) pl.rotation.y = Math.PI;
        body.add(pl);
      }
    }
    for (const sx of [-1, 1]) {
      const sh = new T.Group();
      sh.position.set(sx * 0.4 * s, 1.6 * s, 0);
      body.add(sh);
      Pm(new T.CapsuleGeometry(0.095 * s, 0.22 * s, 4, 8), jer, 0, -0.14 * s, 0, sh);
      Pm(new T.CapsuleGeometry(0.08 * s, 0.2 * s, 4, 8), skin, 0, -0.4 * s, 0, sh);
      sh.rotation.z = sx * 0.2;
      arms.push(sh);
    }
    const head = toyHead(T, {
      s,
      skin: sk,
      eye: ['#5a3a22', '#3b6fb6', '#3f8a4f', '#2b2b2b'][(num || 0) % 4],
      helmet: { col: P.H, mask: P.M || '#e9e9ee', stripe: P.j || '#fff' },
    });
    head.position.set(0, 2.0 * s, 0);
    body.add(head);
    g.userData = { body, legs, arms, head, ph: Math.random() * 6 };
    return g;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function anim(f, p, dt, now, pose, celebrate) {
    const u = f.g.userData,
      sp = Math.hypot(p.vx || 0, p.vy || 0),
      run = Math.min(1, sp / 6);
    u.cel = !!celebrate;
    u.pose = pose;
    u.ph += dt * (4 + sp * 1.6);
    const sw = Math.sin(u.ph) * 0.9 * run;
    u.legs[0].rotation.x = sw;
    u.legs[1].rotation.x = -sw;
    u.arms[0].rotation.x = -sw * 0.8;
    u.arms[1].rotation.x = sw * 0.8;
    u.body.position.y = Math.abs(Math.cos(u.ph)) * 0.08 * run;
    u.body.rotation.x = run * 0.15;
    u.body.rotation.z = 0;
    if (pose === 'cr') {
      u.body.rotation.x = 0.75;
      u.body.position.y = -0.35;
      u.legs[0].rotation.x = -0.9;
      u.legs[1].rotation.x = -0.9;
      u.arms[0].rotation.x = -1.1;
      u.arms[1].rotation.x = -0.6;
    }
    if (pose === 'dn') {
      u.body.rotation.x = 1.45;
      u.body.position.y = 0.3;
    }
    if (celebrate) {
      u.arms[0].rotation.x = -2.6 + Math.sin(now / 120) * 0.3;
      u.arms[1].rotation.x = -2.6 - Math.sin(now / 120) * 0.3;
      u.body.position.y = Math.abs(Math.sin(now / 180 + u.ph)) * 0.4;
    }
  }
  function armsHook(w) {
    if (w.armsHk) return;
    w.armsHk = 1;
    const prev = w.sc.onBeforeRender;
    w.sc.onBeforeRender = function () {
      if (prev) prev.apply(this, arguments);
      w.armsSaved = [];
      [
        [w.armsUp, 0],
        [w.armsClap, 1],
      ].forEach(([g, clap]) => {
        if (!g || !g.visible) return;
        if (g.userData.armB === undefined) {
          const B = {};
          g.traverse(o => {
            if (o.isBone) {
              const m = /^(upper_arm|forearm|hand)[._]?(L|R)$/.exec(o.name);
              if (m) B[m[1] + '.' + m[2]] = o;
            }
          });
          g.userData.armB = B['upper_arm.L'] ? B : null;
        }
        const B = g.userData.armB;
        if (!B) return;
        const T = w.T,
          gq = new T.Quaternion();
        g.getWorldQuaternion(gq); /* aim each arm bone along a world direction: up and a little out */
        const aim = (b, child, dirL) => {
          if (!b || !child) return;
          w.armsSaved.push([b, b.quaternion.clone()]);
          const p0 = new T.Vector3(),
            p1 = new T.Vector3();
          b.getWorldPosition(p0);
          child.getWorldPosition(p1);
          const d = p1.sub(p0).normalize(),
            t = dirL.clone().applyQuaternion(gq).normalize();
          const qw = new T.Quaternion().setFromUnitVectors(d, t),
            bq = new T.Quaternion(),
            pq = new T.Quaternion();
          b.getWorldQuaternion(bq);
          if (b.parent) b.parent.getWorldQuaternion(pq);
          b.quaternion.copy(pq.invert().multiply(qw.multiply(bq)));
          b.updateMatrixWorld(true);
        };
        for (const sd of ['L', 'R']) {
          const u = B['upper_arm.' + sd],
            f = B['forearm.' + sd],
            h = B['hand.' + sd];
          const out = (sd === 'L' ? 1 : -1) * 0.22;
          if (clap) {
            const k = Math.sin(performance.now() / 95) * 0.5 + 0.5;
            aim(u, f, new T.Vector3(out * 0.7, -0.8, 0.55));
            aim(f, h, new T.Vector3(-out * (1.1 + 0.9 * k), 0.55, 1));
          } /* the loser claps for the winner */ else {
            aim(u, f, new T.Vector3(out, -0.55, 1));
            aim(f, h, new T.Vector3(-out * 0.9, 0.45, 1));
          }
        } /* hold the cup out in front with both hands */
        g.updateMatrixWorld(true);
      });
    };
    const prevA = w.sc.onAfterRender;
    w.sc.onAfterRender = function () {
      if (prevA) prevA.apply(this, arguments);
      if (w.armsSaved) {
        w.armsSaved.forEach(([b, q0]) => b.quaternion.copy(q0));
        w.armsSaved = null;
      }
    };
  } /* undo after drawing so it never adds up */
  const kitM = (P, n) =>
    P
      ? {
          shirt: P.J,
          shorts: P.W,
          socks: P.W,
          boots: '#1b1b1f',
          num: n,
          numCol: P.j || '#fff',
          helmet: P.H,
          mask: P.M || '#e9e9ee',
          stripe: P.W,
          knee: 1,
          pads: 1,
          side: P.J,
          stripes: 1,
          trim: '#FFFFFF',
        }
      : null;
  /* a toy player whose body and shadow are both outside the picture is not drawn */ const fcF = {};
  function figCull(w) {
    if (!w.figs) return;
    const { T, cam } = w,
      F =
        fcF.f ||
        ((fcF.f = new T.Frustum()), (fcF.m = new T.Matrix4()), (fcF.s = new T.Sphere(new T.Vector3(), 6)), fcF.f);
    cam.updateMatrixWorld();
    F.setFromProjectionMatrix(fcF.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    w.figs.forEach(f => {
      if (!f.g) return;
      if (!f.g.userData.fcU) {
        f.g.userData.fcU = 1;
        const g = f.g,
          U = g.updateMatrixWorld;
        g.updateMatrixWorld = function (x) {
          if (g.visible) U.call(g, x);
        };
      }
      if (!f.g.visible) return;
      fcF.s.center.copy(f.g.position);
      fcF.s.center.y += 1.5;
      if (!F.intersectsSphere(fcF.s)) f.g.visible = false;
    });
  }
  function botsPost(w) {
    const items = [];
    w.figs.forEach((f, k) => {
      if (!f.g.visible || f.seen !== w.frameN) return;
      const u = f.g.userData;
      items.push({
        key: k,
        g: f.g,
        kit: kitM(f.P, f.num),
        yaw: f.g.rotation.y,
        fell: !!(u.body && u.body.rotation.x > 1.3),
        mood: u.cel ? 'win' : u.pose === 'cr' ? 'set' : null,
        mv: u.mateMv || null,
      }); /* linemen lean into a set stance */
    });
    botSwap(w, items, 24, PH * 1.04);
  }
  function figOf(w, key, P, sk, num) {
    let f = w.figs.get(key);
    const pk = P.J + P.H + P.W;
    if (f && f.pk !== pk) {
      f.g.removeFromParent();
      f = null;
    }
    if (!f) {
      f = { g: player(w, P, sk, num), pk, yaw: null };
      w.sc.add(f.g);
      w.figs.set(key, f);
    }
    f.P = P;
    f.num = num;
    f.seen = w.frameN;
    return f;
  }
  function wxTick(w, now, dt) {
    /* every frame, kick-offs too (it stood still and far away there) */
    if (w.wxL && w.wxL.visible) {
      const a = w.wxL.geometry.attributes.position,
        A = a.array,
        dy = dt * 26;
      for (let i = 0; i < A.length; i += 6) {
        let y = A[i + 1] - dy;
        if (y < -1) y += 30;
        A[i + 1] = y;
        A[i + 4] = y + 1.1;
      }
      a.needsUpdate = true;
      wxAt(w, w.wxL);
    }
    if (w.wxP.visible) {
      const a = w.wxP.geometry.attributes.position,
        rain = w.wxK === 'rain';
      for (let i = 0; i < a.count; i++) {
        let y = a.getY(i) - dt * (rain ? 22 : 2.2);
        if (y < 0) y += 30;
        a.setY(i, y);
      }
      a.needsUpdate = true;
      wxAt(w, w.wxP);
    }
  }
  const wxAt = (w, o) => {
    const p = w.cam.position,
      e = w.cam.matrixWorld.elements,
      x = -e[8],
      z = -e[10],
      d = Math.hypot(x, z) || 1;
    o.position.set(p.x + (x / d) * 22, 0, p.z + (z / d) * 22);
  }; /* the weather is right in front of the camera */
  function wxSet(w, k) {
    const T = w.T;
    k = k || 'clear';
    if (w.wxK === k) return;
    w.wxK = k;
    const night = k === 'night';
    w.sc.background = night ? w.skyNight : w.skyDay;
    w.hemi.intensity = night ? 0.45 : 1.05;
    w.hemi.color.set(night ? '#9fb3ff' : '#eef6ff');
    w.sun.intensity = night ? 1.6 : 2.5;
    w.lights.forEach(l => (l.material.emissiveIntensity = night ? 2.2 : 0.2));
    w.fieldK = null;
    /* the far end at night: a soft glow round each floodlight and a fill light from the far stands */
    if (!w.glows) {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d'),
        gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,248,220,1)');
      gr.addColorStop(0.25, 'rgba(255,240,200,.55)');
      gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
      const tx = new T.CanvasTexture(c);
      tx.colorSpace = T.SRGBColorSpace;
      w.glows = w.lights.map(l => {
        const sp = new T.Sprite(
          new T.SpriteMaterial({
            map: tx,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            toneMapped: false,
          }),
        );
        sp.scale.setScalar(22);
        l.add(sp);
        sp.position.set(0, 0, 0.6);
        return sp;
      });
      w.fill = new T.DirectionalLight(0xdfe6ff, 0);
      w.fill.castShadow = false;
      w.sc.add(w.fill);
      w.sc.add(w.fill.target);
    }
    w.glows.forEach(g => {
      g.visible = night && true;
    });
    w.fill.intensity = night ? 1.1 : 0;
    w.hemi.intensity = night ? 0.7 : 1.05;
    w.wxP.visible = k === 'snow' || k === 'rain';
    w.wxP.material.size = k === 'rain' ? 0.11 : 0.24;
    w.wxP.material.color.set(k === 'rain' ? '#cfe0ff' : '#ffffff');
    w.wxP.material.opacity = k === 'rain' ? 0.55 : 0.9;
    /* rain falls in streaks under a grey sky, snow under a pale one */
    if ((k === 'rain' || k === 'snow') && !w['sky_' + k])
      w['sky_' + k] = cvs(T, 16, 512, g => {
        const q = g.createLinearGradient(0, 0, 0, 512),
          C = k === 'rain' ? ['#5d6b80', '#8d9bb0', '#b9c4d3'] : ['#9fb4cf', '#c9d7e8', '#eef3f9'];
        q.addColorStop(0, C[0]);
        q.addColorStop(0.55, C[1]);
        q.addColorStop(1, C[2]);
        g.fillStyle = q;
        g.fillRect(0, 0, 16, 512);
      });
    if (k === 'rain' && !w.wxL) {
      const n = 1600,
        a = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) {
        const x = Math.random() * 90 - 45,
          y = Math.random() * 30,
          z = Math.random() * 60 - 30;
        a.set([x, y, z, x + 0.07, y + 1.1, z], i * 6);
      }
      const G9 = new T.BufferGeometry();
      G9.setAttribute('position', new T.BufferAttribute(a, 3));
      w.wxL = new T.LineSegments(
        G9,
        new T.LineBasicMaterial({ color: 0xe3edff, transparent: true, opacity: 0.6, depthWrite: false }),
      );
      w.wxL.frustumCulled = false;
      w.sc.add(w.wxL);
    }
    if (!w.wxP.material.map) {
      w.wxP.material.map = cvs(T, 32, 32, g => {
        const q = g.createRadialGradient(16, 16, 2, 16, 16, 15);
        q.addColorStop(0, '#fff');
        q.addColorStop(0.6, 'rgba(255,255,255,.95)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, 32, 32);
      });
      w.wxP.material.sizeAttenuation = false;
      w.wxP.material.needsUpdate = true;
    }
    w.wxP.material.size = Math.max(
      3,
      Math.min(9, (w.cv.height || 1080) * 0.0076),
    ); /* the same small flake near and far: a close one looked like a second ball */
    w.wxP.renderOrder = 60;
    if (w.wxL) w.wxL.renderOrder = 60;
    if (w.wxL) w.wxL.visible = k === 'rain';
    if (k === 'rain') w.wxP.visible = false;
    if (w['sky_' + k]) {
      w.sc.background = w['sky_' + k];
      w.sun.intensity = k === 'rain' ? 1.2 : 1.7;
      w.hemi.intensity = k === 'rain' ? 0.95 : 1.1;
    }
  }
  function draw(w, S, info, now, dt) {
    (w.youMs || []).forEach(m => {
      m.tag.visible = m.ring.visible = false;
    });
    const { T } = w,
      R = info,
      PAL = R.PAL,
      CUR = R.CUR,
      GN = window.GamePlayers3d;
    w.frameN = (w.frameN || 0) + 1;
    wxSet(w, info.wx);
    wxTick(w, now, dt);
    // the field picture follows the end zone teams (redrawn only when they change)
    const ez = [CUR.d, CUR.o],
      ezn = [S.dpos ? S.M.my.name : S.M.op.name, S.dpos ? S.M.op.name : S.M.my.name],
      fk = ez.join() + ezn.join() + w.wxK + PAL[CUR.d].J + PAL[CUR.o].J;
    if (w.fieldK !== fk) {
      w.fieldK = fk;
      const old = w.field.material.map;
      w.field.material.map = fieldTex(w, ez, PAL, ezn, w.wxK === 'snow');
      w.field.material.needsUpdate = true;
      if (old) old.dispose();
    }
    const PO = PAL[CUR.o],
      PD = PAL[CUR.d],
      lv = S.ph === 'live',
      mv = p => Math.abs(p.vx || 0) > 0.1 || Math.abs(p.vy || 0) > 0.1;
    const kick =
      S.kk &&
      S.kk.kind !== 'punt' &&
      S.kk.kind !== 'ko' &&
      (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes && !S.afterKR));
    const td = S.res && /TOUCHDOWN/.test(S.res.txt || '') && S.t - S.res.t < 3;
    const finE = !!(S.final && S.res && S.res.fin),
      faceIf = (p, y) =>
        td && w.tdC && w.camP && Math.hypot(p.x - w.tdC.x, p.y - w.tdC.z) < 1.6
          ? Math.atan2(w.camP.x - p.x, w.camP.z - p.y)
          : y; /* the scorer turns to the camera */
    const finMood =
      S.final && S.res && S.res.fin ? (S.res.ok ? 'win' : /TIE/.test(S.res.txt || '') ? 'idle' : 'sad') : null;
    const kitOf = (P, n) =>
      P
        ? {
            shirt: P.J,
            shorts: P.W,
            socks: P.W,
            boots: '#1b1b1f',
            num: n,
            numCol: P.j || '#fff',
            helmet: P.H,
            mask: P.M || '#e9e9ee',
            stripe: P.W,
            knee: 1,
            pads: 1,
            side: P.J,
            stripes: 1,
            trim: '#FFFFFF',
          }
        : null;
    const own = (seat, x, y, yaw, moving, mood, fell, P, n) => {
      let o = null;
      try {
        o =
          GN &&
          GN.fig(w, seat, mood || (moving ? 'walk' : 'idle'), {
            h: PH * 1.04,
            yaw: turnTo((w.fcO || (w.fcO = {}))[seat] || (w.fcO[seat] = {}), yaw, x, y),
            kit: kitOf(P, n),
          });
      } catch (e) {
        if (API.err.length < 6) API.err.push('fig ' + e.message);
      }
      if (o) {
        const ym = youMark(T, o, seat, w, 1.0);
        if (!(w.youMs || (w.youMs = [])).includes(ym)) w.youMs.push(ym);
        o.visible = true;
        o.position.set(x, 0, y);
        youPlace(ym, o, PH * 1.04 + 1.25, true);
        o.userData.fig = 1;
        const fa9 = fallK(w, 'o' + seat, fell ? 1.3 : 0, x, y);
        o.rotation.order = 'YXZ';
        o.rotation.x = fa9;
        if (fa9) o.position.y = 0.2 * Math.min(1.25, fa9);
        const r = GN.rec(w, seat);
        if (r && r.p && r.p.mixer) r.p.mixer.timeScale = moving ? 1.8 : 1;
      }
      return o;
    };
    const hideOwn = seat => {
      try {
        const r = GN && GN.rec(w, seat);
        if (r) r.wrap.visible = false;
      } catch (error) {
        report(error);
      }
    };
    const oSeat = info.roles.o,
      dSeat = info.roles.d;
    let oUsed = false,
      dUsed = false;
    const yaw = (f, p, def) => {
      if (Math.hypot(p.vx || 0, p.vy || 0) > 0.3) f.yaw = Math.atan2(p.vx || 0, p.vy || 0);
      else if (f.yaw == null || !lv) f.yaw = def;
      return f.yaw;
    };
    if (kick && !finE) {
      // field goal / extra point: holder + kicker, seen from behind
      const K = S.kk;
      w.figs.forEach(f => (f.g.visible = false));
      const kf = figOf(w, 'kick', PO, '#d9a07a', 3),
        hf = figOf(w, 'hold', PO, '#a86b45', 12);
      hf.g.visible = kf.g.visible = true;
      hf.g.position.set(K.x - 0.3, 0, MID - 0.9);
      hf.g.rotation.y = -Math.PI / 2;
      anim(hf, { vx: 0, vy: 0 }, dt, now, 'cr');
      const fly = K.st === 'fly';
      w.act9 = { s: 'btkick', e: fly ? S.t - K.t2 - 0.14 : -9, t: 'kick' };
      {
        const ru = fly || K.st === 'pow' ? Math.min(1, (S.t - (K.t1 || S.t)) / 0.5) : 0,
          st9 = fly ? Math.min(1, (S.t - K.t2) / 0.14) : 0;
        kf.g.position.set(K.x + 2.6 - ru * 1.3 - st9 * 0.7, 0, MID - 0.2);
      }
      kf.g.rotation.y = -Math.PI / 2;
      anim(kf, { vx: fly ? 0 : 0, vy: 0 }, dt, now, 'st');
      if (oSeat && own(oSeat, kf.g.position.x, MID - 0.2, -Math.PI / 2, K.st === 'pow', null, false, PO, 3)) {
        kf.g.visible = false; /* the player with the ball kicks it */
        w.act9.s = oSeat;
      }
      if (fly) {
        const e = Math.max(0, Math.min(1, (S.t - K.t2 - 0.14) / 1.26)),
          reach = K.short ? 0.72 : 1.05,
          x = K.x - K.x * reach * e,
          y = MID + K.fin * e,
          zz = (Math.sin(Math.min(1, e / reach) * Math.PI * (K.short ? 1 : 0.62)) * (30 + K.dist * 0.6)) / YP;
        w.ball.position.set(x, 0.35 + zz * VS * 0.8, y);
      } else w.ball.position.set(K.x - 0.3, 0.5, MID - 0.2);
      w.ball.visible = w.ballSh.visible = true;
      w.ballSh.position.set(w.ball.position.x, 0.03, w.ball.position.z);
      if (dSeat) hideOwn(dSeat);
      w.los.visible =
        w.fd.visible =
        w.uRing.visible =
        w.cRing.visible =
        w.rbRing.visible =
        w.uArrow.visible =
        w.aimRing.visible =
          false;
      {
        const off = kickOff(S, info);
        kickAim(w, S, info, [K.x - 0.3, 0.6, MID - 0.2], [0, 5, MID + off, 2.4], Math.abs(off) <= 3.08);
      }
      w.routes.clear();
      if (w.cam.fov !== 40) {
        w.cam.fov = 40;
        w.cam.updateProjectionMatrix();
      }
      cam(w, new T.Vector3(K.x + 12, 4.5, MID + 2), new T.Vector3(0, 3, MID), dt);
      return;
    }
    const pose = (p, def) => (p.fell ? 'dn' : def);
    const KICK_DRIFT = 1.4; /* yards to the side for each step the kick is off the middle */
    const KK =
      S.kk ||
      (S.ph === 'krpre' && S.live
        ? { kind: 'ko', x: S.los, st: 'aim' }
        : null); /* both teams stand ready while the TV says who kicks off (the field was empty) */
    if (KK && (S.ph === 'kick' || S.ph === 'krpre') && (KK.kind === 'ko' || KK.kind === 'punt') && !finE) {
      // kickoff / punt: kicker, team on the line, returners deep
      const K = KK,
        pu = K.kind === 'punt',
        kx = (K.x != null ? K.x : S.los) + (pu ? 12 : 0);
      w.figs.forEach(f => (f.g.visible = false));
      w.frameN++;
      const KP = pu ? PO : PD,
        RP = pu ? PD : PO;
      const kf = figOf(w, 'kick', KP, '#d9a07a', 3);
      kf.g.visible = true;
      const fly = K.st === 'fly',
        run = fly ? 0 : Math.min(1, (S.t - (K.t1 || S.t)) / 0.5);
      kf.g.position.set(
        kx + (fly ? 1.2 - 0.5 * Math.min(1, (S.t - K.t2) / 0.14) : 3.2 - (K.st === 'pow' ? run * 2 : 0)),
        0,
        MID - 0.4,
      );
      w.act9 = { s: kSeat0(pu, oSeat, dSeat) || 'btkick', e: fly ? S.t - K.t2 - 0.14 : -9, t: 'kick' };
      kf.g.rotation.y = -Math.PI / 2;
      anim(kf, { vx: K.st === 'pow' ? -1 : 0, vy: 0 }, dt, now, 'st');
      kf.seen = w.frameN;
      const kSeat = pu ? oSeat : dSeat;
      let kOwn = null;
      if (kSeat) {
        kOwn = own(kSeat, kf.g.position.x, MID - 0.4, -Math.PI / 2, K.st === 'pow', null, false, KP, 3);
        if (kOwn) kf.g.visible = false;
      }
      for (let i = 0; i < 10; i++) {
        const f = figOf(
          w,
          'KT' + i,
          KP,
          ['#F1C7A0', '#C68A5E', '#8D5A3B', '#6B3F26', '#E0AC80'][i % 5],
          [20, 33, 41, 55, 26, 38, 47, 58, 29, 84][i],
        );
        f.g.visible = true;
        f.seen = w.frameN;
        f.g.position.set(kx + (pu ? -12 : 1.5), 0, 4 + i * 5.1 + (i >= 5 ? 1.5 : 0));
        f.g.rotation.y = -Math.PI / 2;
        anim(f, { vx: 0, vy: 0 }, dt, now, pu ? 'cr' : 'st');
      }
      for (let i = 0; i < 4; i++) {
        const f = figOf(w, 'KR' + i, RP, ['#8D5A3B', '#F1C7A0', '#6B3F26', '#E0AC80'][i], [22, 81, 14, 27][i]);
        f.g.visible = true;
        f.seen = w.frameN;
        f.g.position.set(kx - (pu ? 38 : 48) + (i % 2) * 6, 0, MID + [-14, 14, -4, 6][i]);
        f.g.rotation.y = Math.PI / 2;
        anim(f, { vx: 0, vy: 0 }, dt, now, 'st');
      }
      w.figs.forEach(f => {
        if (f.seen !== w.frameN) f.g.visible = false;
      });
      let bx = kx,
        by = pu ? 1.3 : 0.42;
      if (fly) {
        const e = Math.max(0, Math.min(1, (S.t - K.t2 - 0.14) / 1.46)),
          d = 18 + 42 * (K.p || 0.6);
        bx = kx - d * e;
        by = 0.42 + Math.sin(e * Math.PI) * d * 0.32;
      } else if (pu) bx = kx - 0.4;
      w.ball.visible = w.ballSh.visible = true;
      w.ball.position.set(
        bx,
        by,
        MID - 0.4 + (fly ? (K.off || 0) * KICK_DRIFT * Math.max(0, Math.min(1, (S.t - K.t2 - 0.14) / 1.46)) : 0),
      );
      w.ball.rotation.y = -Math.PI / 2;
      if (fly) w.ball.rotation.z += dt * 12;
      w.ballSh.position.set(w.ball.position.x, 0.03, w.ball.position.z);
      [oSeat, dSeat].forEach(q => {
        if (q && q !== kSeat) hideOwn(q);
      });
      w.los.visible =
        w.fd.visible =
        w.uRing.visible =
        w.cRing.visible =
        w.rbRing.visible =
        w.uArrow.visible =
        w.aimRing.visible =
          false;
      kickAim(w, S, info, [bx, by + 0.3, MID - 0.4], [kx - 34, 1, MID - 0.4 + kickOff(S, info) * KICK_DRIFT, 5], false);
      w.routes.clear();
      if (w.cam.fov !== 40) {
        w.cam.fov = 40;
        w.cam.updateProjectionMatrix();
      }
      const fx = fly ? Math.min(kx, bx + 10) : kx;
      cam(w, new T.Vector3(fx + 14, 8.5, MID), new T.Vector3(fx - 12, 0, MID), dt);
      return;
    }
    /* on a touchdown the 4 nearest teammates run in and celebrate round the scorer (facing the close-up camera) */
    if (td && w.tdC) {
      if (w.tdMK !== w.tdT) {
        w.tdMK = w.tdT;
        const c0 = w.tdC,
          L2 = (S.O || [])
            .map(p => ({ p, d: Math.hypot(p.x - c0.x, p.y - c0.z) }))
            .filter(o => o.d > 0.6)
            .sort((a, b) => a.d - b.d)
            .slice(0, 4);
        w.tdM = new Map(L2.map((o, k) => [o.p, { x0: o.p.x, y0: o.p.y, k }]));
      }
    } else w.tdM = null;
    const mate = p => {
      const m = w.tdM && w.tdM.get(p);
      if (!m) return null;
      const a0 = (-Math.PI / 2) * (!S.live && S.dpos ? -1 : 1) + 0.9 + Math.PI + [-0.45, 0.45, -0.95, 0.95][m.k],
        e = Math.min(1, (S.t - w.tdT) / 1.1),
        ee = e * e * (3 - 2 * e),
        sx = w.tdC.x + Math.sin(a0) * 2.1,
        sy = w.tdC.z + Math.cos(a0) * 2.1;
      return { x: m.x0 + (sx - m.x0) * ee, y: m.y0 + (sy - m.y0) * ee, vx: e < 1 ? 6 : 0, vy: 0, k: m.k };
    };
    (S.O || []).forEach((p, i) => {
      const f = figOf(
        w,
        'O' + i,
        PO,
        ['#F1C7A0', '#C68A5E', '#8D5A3B', '#6B3F26', '#E0AC80'][(p.sk || i) % 5],
        [72, 65, 55, 60, 76, 88, 81, 22, 11, 85, 1][i % 11],
      );
      const mp = mate(p);
      f.g.userData.mateMv = mp && !mp.vx ? ['pump', 'hop', 'up', 'cheer'][mp.k % 4] : null;
      /* each mate has its own move */ if (mp) {
        f.g.visible = true;
        f.g.position.set(mp.x, 0, mp.y);
        f.g.rotation.y = mp.vx ? Math.atan2(w.tdC.x - mp.x, w.tdC.z - mp.y) : faceIf(mp, 0);
        anim(f, mp, dt, now, 'st', !mp.vx);
        return;
      }
      f.g.visible = true;
      f.g.position.set(p.x, 0, p.y);
      f.g.rotation.y = faceIf(
        p,
        p.r === 'OL' && lv && !S.kr && S.car !== p && (p.vx || 0) > -0.3
          ? (f.yaw = -Math.PI / 2)
          : yaw(f, p, -Math.PI / 2),
      );
      anim(f, p, dt, now, pose(p, p.r === 'OL' && !S.kr ? 'cr' : 'st'), td && S.res.ok);
    });
    (S.D || []).forEach((p, i) => {
      const f = figOf(
        w,
        'D' + i,
        PD,
        ['#F1C7A0', '#C68A5E', '#8D5A3B', '#6B3F26', '#E0AC80'][(p.sk || i + 2) % 5],
        [91, 97, 54, 50, 24, 31, 21, 29, 44, 42, 98][i % 11],
      );
      if (dSeat && p === S.uD && !S.kr && (S.dpos || S.live)) {
        f.g.visible = false;
        own(
          dSeat,
          p.x,
          p.y,
          yaw(f, p, Math.PI / 2),
          mv(p) && lv,
          finMood || (td ? 'sad' : p.fell ? 'shocked' : null),
          p.fell,
          PD,
          24,
        );
        dUsed = true;
        return;
      }
      f.g.visible = true;
      f.g.position.set(p.x, 0, p.y);
      f.g.rotation.y = yaw(f, p, Math.PI / 2);
      anim(f, p, dt, now, pose(p, S.ph === 'pre' && p.r === 'DL' ? 'cr' : 'st'));
    });
    // the quarterback: the offense person's own character
    w.act9 =
      S.thrown && S.ball && !S.ball.kr && !S.kr && S.t - S.thrown < 0.52
        ? { s: oSeat || 'btQB', e: S.t - S.thrown, t: 'throw' }
        : null;
    const qbYaw = (f, q) => {
      if (f.yaw != null && (q.fell || (S.ph === 'res' && !S.car))) return f.yaw;
      if (!lv || S.kr || S.car === q) return yaw(f, q, -Math.PI / 2);
      const tg = S.ball && !S.ball.kr ? [S.ball.tx, S.ball.ty] : S.aim ? info.Q.tgt(S) : null,
        d0 = (q.vx || 0) < -0.3 ? Math.atan2(q.vx, q.vy || 0) : -Math.PI / 2,
        gl = tg ? Math.atan2(tg[0] - q.x, tg[1] - q.y) : d0;
      let y = f.yaw == null ? gl : f.yaw,
        dd = gl - y;
      dd -= Math.round(dd / (Math.PI * 2)) * Math.PI * 2;
      return (f.yaw = y + dd * (1 - Math.exp(-12 * Math.min(0.1, dt))));
    }; /* the passer drops back facing the field and turns to the target */
    {
      const q = S.qb,
        f = figOf(w, 'QB', PO, '#F1C7A0', 7);
      if (!q || q.hide) {
        f.g.visible = false;
      } else if (oSeat) {
        f.g.visible = false;
        own(
          oSeat,
          q.x,
          q.y,
          faceIf(q, qbYaw(f, q)),
          mv(q) && lv,
          finMood || (td && S.res.ok ? 'win' : q.fell ? 'shocked' : null),
          q.fell,
          PO,
          7,
        );
        oUsed = true;
        if (S.aim) {
          try {
            const r = GN.rec(w, oSeat);
            if (r && r.p && r.p.play) r.p.play('throw');
          } catch (error) {
            report(error);
          }
        }
      } else {
        f.g.visible = true;
        f.g.position.set(q.x, 0, q.y);
        f.g.rotation.y = qbYaw(f, q);
        anim(f, q, dt, now, q.fell ? 'dn' : 'st');
      }
    }
    if (oSeat && !oUsed) hideOwn(oSeat);
    if (dSeat && !dUsed) hideOwn(dSeat);
    /* a tackle lands with dust, stars and a little shake */ {
      const FS = w.fellS || (w.fellS = new WeakSet());
      [...(S.O || []), ...(S.D || []), S.qb].forEach(p => {
        if (!p) return;
        if (p.fell) {
          if (!FS.has(p)) {
            FS.add(p);
            if (lv || S.ph === 'res')
              try {
                hitFx(w, p.x, p.y, PH);
              } catch (error) {
                report(error);
              }
          }
        } else FS.delete(p);
      });
    }
    w.figs.forEach((f, k) => {
      if (f.seen !== w.frameN) f.g.visible = false;
    });
    // ball: in the air, or in the carrier's / QB's hands
    const B = S.ball;
    let bp = null;
    if (B) {
      const e = Math.min(1, B.t / B.dur),
        x = B.x0 + (B.tx - B.x0) * e,
        y = B.y0 + (B.ty - B.y0) * e,
        zz = (Math.sin(e * Math.PI) * (B.kr ? 70 : 10 + Math.hypot(B.tx - B.x0, B.ty - B.y0) * 0.9)) / YP;
      bp = [x, 1.3 + zz * VS * 0.55, y];
    } else if (S.car && lv) bp = [S.car.x - 0.35, 1.35, S.car.y + 0.3];
    else if (S.qb && !S.qb.hide && (S.ph === 'pre' || lv)) bp = [S.qb.x - 0.3, 1.55, S.qb.y + 0.35];
    w.ball.visible = w.ballSh.visible = !!bp;
    if (bp) {
      w.ball.position.set(bp[0], bp[1], bp[2]);
      w.ball.rotation.y = -Math.PI / 2;
      if (B) w.ball.rotation.x += dt * 14;
      w.ballSh.position.set(bp[0], 0.03, bp[2]);
    }
    // lines, rings, routes, aim
    const pl =
      !S.kr &&
      !['krpre', 'cpu', 'toss', 'kick'].includes(S.ph) &&
      !S.cpuRes &&
      !(S.kk && S.kk.kind === 'xp') &&
      !S.final;
    w.los.visible = pl;
    w.los.position.x = S.los;
    w.fd.visible = pl && S.fd > 10;
    w.fd.position.x = S.fd;
    const uD = (S.dpos || S.live) && S.uD && !S.res && !S.kr && (S.D || []).includes(S.uD) ? S.uD : null;
    w.uRing.visible = w.uArrow.visible = !!uD;
    if (uD) {
      w.uRing.position.set(uD.x, 0.04, uD.y);
      w.uRing.scale.setScalar(1 + Math.sin(now / 200) * 0.06);
      w.uArrow.position.set(uD.x, PH * 1.25 + 0.4 + Math.abs(Math.sin(now / 180)) * 0.3, uD.y);
      w.uArrow.rotation.y = now / 400;
    }
    w.cRing.visible = !!(S.car && lv);
    if (S.car && lv) w.cRing.position.set(S.car.x, 0.04, S.car.y);
    w.rbRing.visible = !!(S.RB && !S.kr && (S.ph === 'pre' || (lv && S.hoff && !S.car)));
    if (w.rbRing.visible) {
      w.rbRing.position.set(S.RB.x, 0.04, S.RB.y);
      w.rbRing.scale.setScalar(1 + Math.sin(now / 160) * 0.08);
    }
    const rk =
      S.ph === 'pre' && S.E && !S.dpos
        ? S.E.map(E => E.r + E.x.toFixed(1) + E.y.toFixed(1)).join() + (S.pk ? S.pk.s : '')
        : '';
    if (w.routeK !== rk) {
      w.routeK = rk;
      w.routes.clear();
      if (rk)
        S.E.forEach(E => {
          const pts = info.pathOf(E).map(([x, y]) => new T.Vector3(x, 0.06, y));
          if (pts.length < 2) return;
          const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
          const m = new T.Mesh(
            new T.TubeGeometry(c, 40, 0.14, 6),
            new T.MeshBasicMaterial({ color: E.r === 'RB' ? 0x5b8cff : 0x4cdb5a }),
          );
          w.routes.add(m);
          const a = new T.Mesh(new T.ConeGeometry(0.45, 0.9, 12), m.material);
          const n = pts.length,
            d = pts[n - 1]
              .clone()
              .sub(pts[n - 2])
              .normalize();
          a.position.copy(pts[n - 1]);
          a.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
          w.routes.add(a);
        });
    }
    const tg = S.aim ? info.Q.tgt(S) : null;
    if (tg && S.qb) {
      w.aimDots.material.color.set(0xffffff);
      const n = 24,
        m4 = new T.Matrix4(),
        q = S.qb,
        D = Math.hypot(tg[0] - q.x, tg[1] - q.y);
      for (let i = 1; i <= n; i++) {
        const e = i / n;
        m4.makeTranslation(
          q.x + (tg[0] - q.x) * e,
          1.6 + Math.sin(e * Math.PI) * Math.min(9, D * 0.22),
          q.y + (tg[1] - q.y) * e,
        );
        w.aimDots.setMatrixAt(i - 1, m4);
      }
      w.aimDots.count = n;
      w.aimDots.instanceMatrix.needsUpdate = true;
      w.aimRing.visible = true;
      w.aimRing.position.set(tg[0], 0.05, tg[1]);
    } else {
      w.aimDots.count = 0;
      w.aimRing.visible = false;
    }
    // weather around the camera
    // broadcast camera from the home stand, following the play left-right (the engine's own camera)
    // camera behind your own player (QB on offense, your defender on defense), Madden-style, following the ball
    const coopD = !S.live && S.dpos,
      dir = coopD ? -1 : 1,
      F0 = bp ? { x: bp[0], y: bp[2] } : S.car || S.qb || { x: S.los || 60, y: MID },
      mD = coopD && S.uD && (S.D || []).includes(S.uD),
      F = mD ? { x: (F0.x + S.uD.x) / 2, y: (F0.y + S.uD.y) / 2 } : F0;
    /*
     * a closer camera, a touchdown moment (camera circles the scorer, fireworks, crowd on its feet),
     * brighter stands with team banners, a win celebration
     */
    if (!w.fans) {
      try {
        fansUp(w);
        fansPlus(w);
      } catch (e) {
        w.fans = w.fans || [];
        API.err.push('fans ' + e.message);
      }
      try {
        grassDetail(T, w.field.material, 0.9, 0.5);
        grassDetail(T, w.apron.material, 0.9, 0.5);
      } catch (error) {
        report(error);
      }
    }
    {
      const myP = S.dpos ? PD : PO,
        opP = S.dpos ? PO : PD,
        ink = c => (hueOf(T, c).l > 0.62 ? '#2A2D3A' : '#ffffff'),
        tm = [
          [S.M.my.name, myP.J],
          [S.M.op.name, opP.J],
        ].sort((x, y) => (String(x[0]) < String(y[0]) ? -1 : 1));
      const fz2 = -12 - 12 * 1.6 + 0.5,
        sx0 = -16 - 9 * 1.6 + 0.5,
        sx1 = 136 + 9 * 1.6 - 0.5;
      try {
        banners(
          w,
          [
            [-8, fz2, 128, fz2, 12 * 0.9 + 2.6, 0],
            [sx0, MID - FH / 2, sx0, MID + FH / 2, 9 * 0.9 + 2.6, Math.PI / 2],
            [sx1, MID - FH / 2, sx1, MID + FH / 2, 9 * 0.9 + 2.6, -Math.PI / 2],
          ],
          tm.map(([name, c1]) => ({ name, c1, c2: ink(c1) })),
        );
      } catch (e) {
        if (API.err.length < 8) API.err.push('ban ' + e.message);
      }
    }
    const fin = !!(S.final && S.res && S.res.fin),
      hype = td || (fin && S.res.ok);
    if (!fin) movesClear(w);
    fansTick(w, now, hype);
    fansPlusTick(w, now, hype);
    bannersTick(w, now);
    confettiTick(w, dt, now);
    if (td && w.tdFor !== S.res.t) {
      w.tdFor = S.res.t;
      w.tdC = { x: F.x, z: F.y };
      w.fwN = 0;
      w.tdT = S.t;
    }
    if (fin && !w.finT) {
      w.finT = now;
      w.fwN = 0;
    }
    if (!fin) {
      w.finT = 0;
      if (w.trophy) w.trophy.visible = false;
    }
    /* confetti cannons */ if (td && w.tdC && w.cnT !== w.tdT && S.t - w.tdT > 0.5) {
      w.cnT = w.tdT;
      try {
        party(w, w.tdC, [PO.J, '#ffffff', '#ffd447', '#ff6fae', '#7ec8ff']);
      } catch (error) {
        report(error);
      }
    }
    if (fin && w.finT && now - w.finT > 1200 && (w.cnC || 0) < 2 && (!w.cnF || now - w.cnF > 2600)) {
      w.cnF = now;
      w.cnC = (w.cnC || 0) + 1;
      try {
        party(w, { x: 60, z: MID }, [(S.dpos ? PD : PO).J, '#ffffff', '#ffd447', '#ff6fae', '#7ec8ff'], 28);
      } catch (error) {
        report(error);
      }
    }
    if (!fin) {
      w.cnF = 0;
      w.cnC = 0;
    }
    if (hype) {
      const e = td ? S.t - w.tdT : (now - w.finT) / 1000,
        ex = td ? (w.tdC.x < 60 ? -5 : 125) : 60;
      if (e > (w.fwN || 0) * 0.6 && (w.fwN || 0) < (td ? 5 : 40)) {
        w.fwN = (w.fwN || 0) + 1;
        fwBurst(
          w,
          new T.Vector3(
            ex + (Math.random() - 0.5) * (td ? 10 : 90),
            17 + Math.random() * 6,
            MID + (Math.random() - 0.5) * 40,
          ),
          [(td ? PO : S.dpos ? PD : PO).J, '#ffffff', '#ffd447'],
        );
      }
    }
    fwTick(w, dt);
    w.closeOn = null;
    if (td && w.tdC) {
      const o = orbitCam(T, w.tdC, S.t - w.tdT, 8, 2.8, (-Math.PI / 2) * dir + 0.9);
      o.L.y = 0.9;
      if (w.cam.fov !== 40) {
        w.cam.fov = 40;
        w.cam.updateProjectionMatrix();
      }
      w.closeOn = w.tdC;
      cam(w, o.P, o.L, dt, 0.01);
      return;
    }
    if (fin) {
      // win celebration: everyone playing walks out to midfield; winners cheer, the others are sad (a tie: both smile)
      const nm = (window.L && L.state && L.state.names) || {},
        seats = [...new Set([oSeat, dSeat].filter(Boolean))];
      if (!seats.length)
        Object.keys(nm)
          .filter(k => /^p\d$/.test(k))
          .slice(0, 2)
          .forEach(k => seats.push(k));
      const myP = S.dpos ? PD : PO,
        opP = S.dpos ? PO : PD,
        tie = /TIE/.test(S.res.txt || ''),
        vsm = !!(
          S.live ||
          S.M.mode === 'vs' ||
          (seats.length > 1 &&
            nm[seats[0]] &&
            nm[seats[1]] &&
            (S.M.op.name === nm[seats[0]] || S.M.op.name === nm[seats[1]]))
        );
      w.figs.forEach(f => (f.g.visible = false));
      let wp = null;
      const c = { x: 60, z: MID },
        fa0 = (-Math.PI / 2) * dir + 0.7,
        cpx = c.x + Math.sin(fa0) * 9,
        cpz = c.z + Math.cos(fa0) * 9; /* everyone faces the front of the camera sway */
      const wonOf = s2 =>
          tie
            ? null
            : vsm
              ? String(S.res.txt || '')
                  .toUpperCase()
                  .includes(String(nm[s2] || '#').toUpperCase())
              : !!S.res.ok,
        wi = seats.findIndex(wonOf);
      seats.forEach((s2, i) => {
        const mine = !vsm || nm[s2] === S.M.my.name,
          won = tie
            ? null
            : vsm
              ? String(S.res.txt || '')
                  .toUpperCase()
                  .includes(String(nm[s2] || '#').toUpperCase())
              : !!S.res.ok;
        const x = c.x + (i - (seats.length - 1) / 2) * 2.6 * Math.cos(fa0),
          z = c.z + (i - (seats.length - 1) / 2) * 2.6 * -Math.sin(fa0); /* side by side, facing the camera */
        if (won && !wp) wp = { x, z };
        own(
          s2,
          x,
          z,
          Math.atan2(cpx - x, cpz - z) + (!tie && !won && wi >= 0 ? (wi > i ? -1 : 1) * 0.55 : 0),
          false,
          tie ? 'happy' : won ? 'cheer' : moveOf(s2, false) === 'hang' ? 'sad' : 'happy',
          false,
          mine ? myP : opP,
          mine ? 7 : 24,
        );
      });
      {
        const GN2 = window.GamePlayers3d,
          wsd =
            wp &&
            seats.find((s2, i) => {
              const x = c.x + (i - (seats.length - 1) / 2) * 2.6 * Math.cos(fa0),
                z = c.z + (i - (seats.length - 1) / 2) * 2.6 * -Math.sin(fa0);
              return Math.hypot(x - wp.x, z - wp.z) < 0.1;
            }),
          rr = wsd && GN2 && GN2.rec && GN2.rec(w, wsd);
        w.armsUp = rr ? rr.wrap : null;
        const lsd = wp && seats.find(s2 => s2 !== wsd),
          lr = lsd && GN2 && GN2.rec && GN2.rec(w, lsd);
        w.armsClap = null;
        if (lr && lr.wrap) winMove(w, lr.wrap, lsd, false, now);
        armsHook(w);
      } /* the loser's own move (clap, hands on hips, head down) */ /* the winner holds the trophy up */
      (w.youMs || []).forEach(m => {
        m.tag.visible = false;
      }); /* no name pills poking out behind the win card */
      /* confetti and a gold trophy for the winner */ if (!w.trophy) {
        w.trophy = trophy(T);
        w.trophy.scale.setScalar(0.85);
        w.sc.add(w.trophy);
      }
      const tp = wp || c,
        fdx = Math.sin(fa0),
        fdz = Math.cos(fa0),
        sg = Math.sign((tp.x - c.x) * fdz - (tp.z - c.z) * fdx) || 1;
      w.trophy.visible = !tie;
      if (wp) {
        w.trophy.scale.setScalar(0.5);
        w.trophy.position.set(wp.x + fdx * 0.42, 0.95 + Math.abs(Math.sin(now / 300)) * 0.05, wp.z + fdz * 0.42);
        w.trophy.rotation.y = fa0;
      } else {
        w.trophy.scale.setScalar(0.85);
        w.trophy.position.set(
          tp.x - fdx * 0.9 + fdz * 1.15 * sg,
          1.75 + Math.sin(now / 400) * 0.08,
          tp.z - fdz * 0.9 - fdx * 1.15 * sg,
        );
      } /* the winner lifts the trophy over their head */ /* beside and just behind the winner's head, never in front of a face */
      if (!w.cfT || now - w.cfT > 1100) {
        w.cfT = now;
        confetti(w, { x: c.x, y: 5.5, z: c.z }, [myP.J, '#ffffff', '#ff6fae', '#7ec8ff'], 34);
      } /* lighter: the crowd shows */
      const fa = fa0 + Math.sin(((now - w.finT) / 1000) * 0.45) * 0.32,
        o = {
          P: new T.Vector3(c.x + Math.sin(fa) * 7.2, 2.3, c.z + Math.cos(fa) * 7.2),
          L: new T.Vector3(c.x, 2.05, c.z),
        };
      /* closer + level, winners big, crowd behind, less ground */ w.closeSkip = 3.2;
      if (w.cam.fov !== 40) {
        w.cam.fov = 40;
        w.cam.updateProjectionMatrix();
      }
      w.closeOn = c;
      cam(w, o.P, o.L, dt, 0.01);
      return;
    }
    const BK = 0.72; /* closer, players bigger */
    const fx = clamp(F.x, -2, 122),
      fz = MID + clamp(F.y - MID, -14, 14) * 0.55,
      air = B ? Math.min(1, B.t / B.dur) : 0,
      back = ((S.ph === 'pre' ? 15 : 17) + (B ? 4 * Math.sin(air * Math.PI) : 0)) * BK;
    if (w.cam.fov !== 40) {
      w.cam.fov = 40;
      w.cam.updateProjectionMatrix();
    }
    const pre = S.ph === 'pre' && true;
    cam(
      w,
      new T.Vector3(fx + dir * back * (pre ? 0.86 : 1), pre ? 4.4 : 9.5 * (BK * 0.5 + 0.5), fz),
      new T.Vector3(fx - dir * 9, pre ? 1.1 : 0, fz * 0.8 + MID * 0.2),
      dt,
    ); /* lower at the snap so the set stance shows */
  }
  const kSeat0 = (pu, o, d) => (pu ? o : d);
  function cam(w, P, Lk, dt, kb) {
    try {
      botsPost(w);
    } catch (e) {
      if (API.err.length < 8) API.err.push('bots ' + e.message);
    }
    try {
      const A = w.act9,
        r = A && A.e > -0.13 && w.figures3D && w.figures3D[A.s];
      if (r) act(w, r, A.t, A.e, 1);
      w.act9 = null;
    } catch (e) {
      if (API.err.length < 8) API.err.push('act ' + e.message);
    }
    if (w.closeOn)
      try {
        hideNear(w, 3.2, w.closeOn, w.closeSkip);
      } catch (error) {
        report(error);
      }
    w.closeSkip = 0;
    if (!w.camP) {
      w.camP = P.clone();
      w.camL = Lk.clone();
    }
    const k = 1 - Math.pow(kb || 0.004, dt);
    w.camP.lerp(P, k);
    w.camL.lerp(Lk, k);
    w.cam.position.copy(w.camP);
    w.cam.lookAt(w.camL);
    try {
      shakeCam(w);
    } catch (error) {
      report(error);
    }
    w.sun.position.set(w.camL.x - 30, 60, w.camL.z + 25);
    if (w.fill && w.fill.intensity) {
      const d = w.camL.clone().sub(w.camP);
      d.y = 0;
      w.fill.position.copy(w.camP);
      w.fill.position.y += 30;
      w.fill.target.position.copy(w.camL).addScaledVector(d, 1.2);
    }
    w.sun.target.position.copy(w.camL);
    figCull(w);
    window.batchDrawing && window.batchDrawing(w.T, w.sc);
    /* a long phone held sideways gets a wider picture, no dark strips */ if (
      document.documentElement.classList.contains('tv3d')
    ) {
      const a9 = w.cv.clientHeight ? Math.max(16 / 9, w.cv.clientWidth / w.cv.clientHeight) : 0;
      if (a9 && Math.abs(a9 - w.cam.aspect) > 0.01) {
        w.R.setSize(Math.round(1080 * a9), 1080, false);
        w.cam.aspect = a9;
        w.cam.updateProjectionMatrix();
      }
    }
    w.R.render(w.sc, w.cam);
  }
  /* Lavi Games HUD */
  const esc = s =>
    String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nice = t => {
    t = String(t || '');
    if (/[a-z]{2}/.test(t)) return t;
    t = t
      .toLowerCase()
      .replace(/(^|[.!?:·]\s*)([a-z])/g, (m, a, b) => a + b.toUpperCase())
      .replace(/\b(qb|td|kr|ot)\b/gi, x => x.toUpperCase());
    for (const n of nice.n || [])
      if (n && !/^you$/i.test(n))
        t = t.replace(
          new RegExp('(^|[^a-z])' + String(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z])', 'gi'),
          (m, a) => a + n,
        );
    return t;
  };
  const qn = ['1st', '2nd', '3rd', '4th'],
    mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  /*
   * the kick's aim: a line of dots from the ball that swings until the kicker taps.
   * Green while the kick would go through the posts (kickoffs and punts have no posts, so white).
   */
  const kickDot = {};
  function kickAim(w, S, info, from, to, good) {
    const K = S.kk;
    if (!K || K.st === 'fly' || S.ph !== 'kick') {
      w.aimDots.count = 0;
      return;
    }
    const T = w.T,
      n = 22,
      m = kickDot.m || (kickDot.m = new T.Matrix4()),
      at = kickDot.at || (kickDot.at = new T.Vector3()),
      size = kickDot.size || (kickDot.size = new T.Vector3()),
      turn = kickDot.turn || (kickDot.turn = new T.Quaternion()),
      march = K.st === 'aim' ? (S.t * 1.4) % 1 : 0;
    for (let i = 0; i < n; i++) {
      const e = (i + 0.6 + march) / n;
      at.set(
        from[0] + (to[0] - from[0]) * e,
        from[1] + (to[1] - from[1]) * e + Math.sin(Math.min(1, e) * Math.PI) * to[3],
        from[2] + (to[2] - from[2]) * e,
      );
      m.compose(at, turn, size.setScalar(0.8 + e * 1.5));
      w.aimDots.setMatrixAt(i, m);
    }
    w.aimDots.material.color.set(good ? 0x7dffa8 : 0xffffff);
    w.aimDots.count = n;
    w.aimDots.instanceMatrix.needsUpdate = true;
  }
  const kickOff = (S, info) =>
    S.kk && S.kk.st === 'aim' && S.ph === 'kick' ? info.Q.kOff(S) : (S.kk && S.kk.off) || 0;
  /* under the scoreboard while somebody kicks: what to press, or that the computer is kicking */
  function kickHint(K, kicker) {
    const { names = {}, seats = {} } = L.state || {},
      seat = Object.keys(names).find(s => names[s] === kicker);
    if (seat && seats[seat] && seats[seat].bot) return `${esc(kicker)} is kicking`;
    return K.st === 'aim' ? 'Tap A when the line looks right' : 'Tap A in the green';
  }
  function hud(host, S, info, now) {
    let h = host.querySelector('.rb3hud');
    if (!h) {
      h = document.createElement('div');
      h.className = 'rb3hud';
      h.innerHTML =
        '<div class="rb3sb"><span class="t0"></span><b class="s0"></b><span class="clk"></span><b class="s1"></b><span class="t1"></span><span class="dn"></span></div><div class="band"></div><div class="boxes"></div><div class="dlg"></div><div class="km"><i class="g"></i><i class="m"></i></div><div class="kt"></div><div class="pop"></div>';
      host.appendChild(h);
    }
    const set = (sel, html) => {
        const e = h.querySelector(sel);
        if (e.__h !== html) {
          e.__h = html;
          e.innerHTML = html;
        }
        return e;
      },
      R = info,
      PAL = R.PAL;
    let a,
      b,
      n0 = S.M.my.name,
      n1 = S.M.op.name,
      p0 = S.M.my.pal,
      p1 = S.M.op.pal;
    if (S.live) {
      [a, b] = R.hostPts(S);
      if (S.persp) {
        n0 = S.M.op.name;
        n1 = S.M.my.name;
        p0 = S.M.op.pal;
        p1 = S.M.my.pal;
      }
    } else {
      a = R.myPts(S);
      b = R.opPts(S);
    }
    const q = S.M.pi < 8 ? Math.floor(S.M.pi / 2) + 1 : 5;
    set('.t0', `<i style="background:${PAL[p0].J}"></i>${esc(n0)}`);
    set('.t1', `${esc(n1)}<i style="background:${PAL[p1].J}"></i>`);
    set('.s0', a);
    set('.s1', b);
    set('.clk', info.rp ? '<i class="rec"></i>Replay' : `${q > 4 ? 'OT' : qn[q - 1]} · ${mmss(S.clk || 0)}`);
    const pl =
      !S.kr &&
      !['krpre', 'cpu', 'toss', 'kick'].includes(S.ph) &&
      !S.cpuRes &&
      !(S.kk && S.kk.kind === 'xp') &&
      !S.final;
    set(
      '.dn',
      pl ? `${qn[Math.min(3, S.down - 1)]} &amp; ${S.fd <= 10 ? 'Goal' : Math.max(1, Math.round(S.los - S.fd))}` : '',
    ).style.display = pl ? '' : 'none';
    const msgs = (S.__msgs || []).slice();
    if (info.ban && performance.now() - info.ban.t < 1400) msgs.push({ k: 'box', s: info.ban.txt, col: '#FFE14A' });
    const bd = msgs.find(m => m.k === 'band'),
      dl = msgs.find(m => m.k === 'dlg'),
      bx = msgs.filter(m => m.k === 'box');
    nice.n = [S.M && S.M.my && S.M.my.name, S.M && S.M.op && S.M.op.name];
    const be = set(
      '.band',
      bd ? `<b>${esc(nice(bd.s))}</b>${bd.sub ? `<small>${esc(nice(bd.sub))}</small>` : ''}` : '',
    );
    be.classList.toggle('on', !!bd);
    be.classList.toggle('fin', !!S.final);
    be.classList.toggle('td', !!(bd && /TOUCHDOWN/.test(bd.s)));
    {
      const R = S.final && S.res && S.res.fin ? S.res : null;
      let t = '';
      if (R) {
        const x = String(R.txt || ''),
          M = S.M || {};
        t = /TIE/.test(x)
          ? "It's a tie!"
          : /WINS!$/.test(x)
            ? nice(x.replace(/\s*WINS!$/, '')) + ' wins!'
            : /YOU WIN/.test(x)
              ? ((M.my && M.my.name) || 'You') + ' win!'
              : ((M.op && M.op.name) || 'They') + ' win!';
      }
      h.classList.toggle('won', !!R);
      try {
        winRibbon(h, !!R && true, t, R ? R.sub : '');
      } catch (error) {
        report(error);
      }
    } /* shared win ribbon */
    set('.boxes', bx.map(m => `<span class="${m.col ? 'y' : ''}">${esc(nice(m.s))}</span>`).join(''));
    const de = set(
      '.dlg',
      dl
        ? `<b>${esc(dl.s)}</b><div><span>${esc(nice(dl.b0 || ''))}</span><span>${esc(nice(dl.b1 || ''))}</span></div><small>Pick on the phone</small>`
        : '',
    );
    de.classList.toggle('on', !!dl);
    const K = S.kk,
      km = h.querySelector('.km'),
      kon = !!(K && !S.res && S.ph === 'kick' && !K.done);
    km.classList.toggle('on', kon && K.st !== 'aim');
    set('.kt', kon && K.st !== 'fly' ? kickHint(K, S.M[K.kind === 'ko' ? 'op' : 'my'].name) : '').classList.toggle(
      'on',
      kon && K.st !== 'fly',
    );
    if (kon) {
      const z = info.Q.kZone(S),
        p = K.st === 'pow' ? info.Q.kPow(S) : K.p;
      const g = km.querySelector('.g');
      g.style.left = z[0] * 100 + '%';
      g.style.width = (z[1] - z[0]) * 100 + '%';
      const m = km.querySelector('.m');
      m.style.display = K.st === 'aim' ? 'none' : '';
      m.style.left = (p || 0) * 100 + '%';
    }
    const pe = set('.pop', S.pop ? `<b>${esc(nice(S.pop.head || 'New record!'))}</b>${esc(S.pop.txt)}` : '');
    pe.classList.toggle('on', !!S.pop);
  }
  {
    const st = document.createElement('style');
    st.textContent = `
.rb3dcv{position:absolute;inset:0;width:100%;height:100%;display:block}.rbtv.rb3 #arccv{visibility:hidden}.rbtv.rb3{background:#2f7a2a}
.rb3hud{position:absolute;inset:0;pointer-events:none;font-family:Fredoka,"Lavi Text",system-ui,sans-serif;color:#fff}
.rb3hud .rb3sb{position:absolute;left:50%;top:22px;transform:translateX(-50%);display:flex;align-items:center;height:60px;border-radius:999px;background:#2A2D3A;box-shadow:0 6px 18px rgba(0,0,0,.35);font-weight:600;font-size:26px;white-space:nowrap}
.rb3hud .t0,.rb3hud .t1{display:flex;align-items:center;gap:10px;padding:0 18px;max-width:280px;overflow:hidden;text-overflow:ellipsis}.rb3hud .t0 i,.rb3hud .t1 i{width:20px;height:20px;border-radius:50%;border:4px solid #fff;flex:none}
.rb3hud .s0,.rb3hud .s1{font-family:"Lavi Display",sans-serif;font-weight:400;font-size:40px;color:#FFC1DA;min-width:44px;text-align:center}
.rb3hud .clk{margin:0 12px;padding:6px 18px;border-radius:999px;background:#ff6fae;font-family:"Lavi Display",sans-serif;font-size:26px;display:flex;align-items:center;gap:8px}.rb3hud .clk .rec{width:12px;height:12px;border-radius:50%;background:#fff;animation:rb3b .8s infinite alternate}@keyframes rb3b{to{opacity:.2}}
.rb3hud .dn{margin:0 8px 0 4px;padding:6px 16px;border-radius:999px;background:#fff;color:#2A2D3A;font-family:"Lavi Display",sans-serif;font-size:24px}
.rb3hud .band.td{top:auto!important;bottom:20px}.rb3hud .band.td.on{animation:rb3tdout .5s 1.3s forwards}@keyframes rb3tdout{to{opacity:0;transform:translate(-50%,-20%) scale(.8)}}.rb3hud.won .band.fin{display:none!important}.rb3hud .band.fin{top:10%!important;padding:8px 34px}.rb3hud .band.fin b{font-size:44px}.rb3hud .band.fin small{font-size:20px}.rb3hud:has(.band.fin.on) .rb3sb{opacity:0;transition:opacity .4s}.rb3hud .band{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:transform .25s cubic-bezier(.2,1.5,.4,1),opacity .2s;background:#fff;color:#2A2D3A;border-radius:32px;padding:14px 46px;text-align:center;box-shadow:0 12px 36px rgba(0,0,0,.35);border:6px solid #ff6fae;white-space:nowrap}
.rb3hud .band.on{transform:translate(-50%,-50%) scale(1);opacity:1}.rb3hud .band b{display:block;font-family:"Lavi Display",sans-serif;font-weight:400;font-size:58px;line-height:1.1}.rb3hud .band small{display:block;font-size:24px;font-weight:600;opacity:.8;margin-top:4px}
.rb3hud .band.td{background:none;border:0;box-shadow:none}.rb3hud .band.td b{font-size:150px;color:#FFC1DA;-webkit-text-stroke:9px #2A2D3A;paint-order:stroke fill;text-shadow:0 10px 0 rgba(0,0,0,.25)}.rb3hud .band.td small{display:inline-block;background:#2A2D3A;color:#fff;border-radius:999px;padding:6px 24px;opacity:1;font-size:28px}
.rb3hud .boxes{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px}.rb3hud .boxes span{background:rgba(42,45,58,.92);border-radius:999px;padding:8px 26px;font-size:26px;font-weight:600;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.25)}.rb3hud .boxes span.y{color:#FFC1DA}
.rb3hud .dlg{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:transform .25s cubic-bezier(.2,1.5,.4,1),opacity .2s;background:#2A2D3A;border-radius:32px;padding:20px 40px;text-align:center;border:5px solid #F2559A}.rb3hud .dlg.on{transform:translate(-50%,-50%) scale(1);opacity:1}
.rb3hud .dlg b{display:block;font-family:"Lavi Display",sans-serif;font-weight:400;font-size:44px}.rb3hud .dlg div{display:flex;gap:18px;justify-content:center;margin-top:14px}.rb3hud .dlg span{background:#3d8bfd;border-radius:999px;padding:10px 28px;font-size:28px;font-weight:700}.rb3hud .dlg small{display:block;margin-top:10px;font-size:20px;opacity:.75}
.rb3hud .km{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:520px;height:30px;border-radius:999px;background:#ff5a6a;border:5px solid #2A2D3A;opacity:0;overflow:visible;box-shadow:0 6px 16px rgba(0,0,0,.3)}.rb3hud .km.on{opacity:1}.rb3hud .km .g{position:absolute;top:0;bottom:0;background:#5fe09a}.rb3hud .km .m{position:absolute;top:-12px;width:8px;height:44px;margin-left:-4px;border-radius:4px;background:#fff;box-shadow:0 0 0 3px #2A2D3A}
.rb3hud .kt{position:absolute;left:50%;top:98px;transform:translateX(-50%);background:#fff;color:#2A2D3A;border:4px solid #ff6fae;border-radius:999px;padding:8px 28px;font-size:28px;font-weight:700;white-space:nowrap;opacity:0}.rb3hud .kt.on{opacity:1}
.rb3hud .pop{position:absolute;left:28px;bottom:100px;background:#fff;color:#2A2D3A;border-radius:20px;padding:10px 20px;font-size:22px;font-weight:600;opacity:0;transition:opacity .2s;border:4px solid #5fe09a}.rb3hud .pop.on{opacity:1}.rb3hud .pop b{display:block;font-family:"Lavi Display",sans-serif;font-weight:400;color:#2f9a55}`;
    document.head.appendChild(st);
  }
  // tvdraw: is 3D ready to draw this frame? (loads it the first time)
  API.want = function () {
    if (!API.on || failed) return false;
    if (!W) {
      if (!loading && window.GamePlayers3d)
        loading = build()
          .then(w => {
            W = w;
          })
          .catch(e => {
            failed = true;
            API.err.push(String((e && e.message) || e));
            console.warn('rb3d off', e);
          });
      return false;
    }
    return true;
  };
  /* your team plays in your colour; in a head-to-head game each team is its player's colour */
  const PFX = new Map();
  function palOf(T, c, base) {
    const C = new T.Color(c),
      d = C.clone().multiplyScalar(0.68),
      l = C.clone().lerp(new T.Color('#fff'), 0.35);
    return Object.assign({}, base, {
      n: 'You',
      H: c,
      h: '#' + d.getHexString(),
      L: '#' + l.getHexString(),
      M: '#E9E9EE',
      J: c,
      D: '#' + d.getHexString(),
      j: '#FFFFFF',
      W: '#F2F2EE',
      w: '#B9B9B9',
      K: c,
    });
  }
  function palFix(PAL, S) {
    if (!PAL || !S.M || !S.M.my || !S.M.op || !W) return PAL;
    const T = W.T;
    const vs = !!S.live,
      a = pcolOf('p1'),
      b = vs ? pcolOf('p2') : null;
    if (!a) return PAL;
    const L = window.L || {},
      nm = (L.state && L.state.names) || L.names || {},
      sw =
        vs &&
        nm.p1 &&
        S.M.op.name === nm.p1 &&
        S.M.my.name !== nm.p1; /* in a head-to-head game the engine swaps my/op with the ball */
    const mi = sw ? S.M.op.pal : S.M.my.pal,
      oi = sw ? S.M.my.pal : S.M.op.pal,
      k = [mi, oi, a, b, vs].join();
    let r = PFX.get(k);
    if (r) return r;
    r = PAL.slice();
    r[mi] = palOf(T, a, PAL[mi]);
    if (b) r[oi] = palOf(T, farCol(T, a, b, ['#E8463C', '#2BB673', '#8A4FE0', '#F28C28', '#1E73BE']), PAL[oi]);
    else {
      const oc = PAL[oi].J,
        fc = farCol(
          T,
          a,
          oc,
          PAL.map(p => p.J),
        );
      if (fc !== oc) {
        const j = PAL.findIndex(p => p.J === fc);
        if (j >= 0) r[oi] = PAL[j];
      }
    }
    PFX.set(k, r);
    return r;
  }
  API.frame = function (host, S, now, info) {
    if (!W || !host || !S || !S.M) return false;
    if (W.cv.parentNode !== host) {
      host.insertBefore(W.cv, host.firstChild);
      host.classList.add('rb3');
      W.camP = null;
      W.fieldK = null;
    }
    const dt = Math.min(0.05, (now - W.t) / 1000);
    W.t = now;
    try {
      info = Object.assign({}, info, { PAL: palFix(info.PAL, S) });
      API.pal = info.PAL; /* the phones use the same colours */
    } catch (error) {
      report(error);
    }
    try {
      if (hitStop(W, host, now, W.tdT)) {
        W.R.render(W.sc, W.cam);
        return true;
      }
    } catch (error) {
      report(error);
    } /* hit-pause */
    try {
      draw(W, S, info, now, dt);
      hud(host, S, info, now);
    } catch (e) {
      if (API.err.length < 8) API.err.push('draw ' + ((e && e.stack) || e).toString().slice(0, 300));
      return false;
    }
    return true;
  };
})();
