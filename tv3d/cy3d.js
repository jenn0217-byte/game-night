/* Made by tools/one-phone-screens.js from public/games/cy3d.js. Do not edit here. */
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !window.GNSH &&
  !window.__gnshL
) {
  window.__gnshL = 1;
  const s = document.createElement('script');
  s.src = './gnshadow.js?v=1';
  document.head.appendChild(s);
}
if (
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('tv') &&
  !window.GNB &&
  !window.__gnbL
) {
  window.__gnbL = 1;
  const s = document.createElement('script');
  s.src = './gnbatch.js?v=1';
  document.head.appendChild(s);
}
/*
 * Candy Land on the TV as a real 3D candy world. The game, its rules and the right-hand panel are
 * untouched: tvcandy.js still works out where every pawn is (board units, 0..360 x 0..432) and hands
 * that to CY3D.frame each frame. Here the board is built in three.js: raised glossy candy squares on
 * an icing path, 3D landmarks (gummy bears, sour straws, cotton candy mountains, cookie cottage,
 * lollipop woods, ice cream sea, the Candy Castle), and each player's own 3D character walking and
 * hopping square to square. The camera follows whoever is moving. Off switch: ?cy3d=0 (or
 * localStorage gn-cy3d=0) keeps the flat board. Lavi Games finish (gfx_block) on top, no blur, no
 * haze.
 */
(function () {
  if (window.CY3D) return;
  const off =
    /[?&]cy3d=0\b/.test(location.search) ||
    /[?&]no3d\b/.test(location.search) ||
    (() => {
      try {
        return localStorage.getItem('gn-cy3d') === '0';
      } catch (_) {
        return false;
      }
    })();
  let W = null,
    loading = null,
    failed = false;
  (window.__glk = window.__glk || []).push({
    k: 'cy3d',
    cv: () => W && W.cv,
    drop() {
      const R = W.R;
      W = null;
      loading = null;
      try {
        R.dispose();
        R.forceContextLoss();
      } catch (error) {
        report(error);
      }
    },
  });
  window.__glkT =
    window.__glkT ||
    setInterval(() => {
      const n = performance.now(),
        a = [];
      for (const e of window.__glk) {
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
      (window.__glkL = window.__glkL || []).push(o.k);
      try {
        o.drop();
      } catch (error) {
        report(error);
      }
    }, 3000);
  const API = (window.CY3D = {
    on: !off,
    get ready() {
      return !!W;
    },
    /* nothing to wait for: 3D is switched off or could not start */
    get off() {
      return off || failed;
    },
    get W() {
      return W;
    },
    err: [],
  });
  const BK = 0.1; // board unit -> metres (board 36 x 43 m, a square ~1.5 m)
  const X = x => (x - 180) * BK,
    Z = y => (y - 216) * BK;
  function gfxBlock(GA) {
    /*
     * a screen finish on top of the same 3D scene, nothing in the course changes. Soft contact
     * shading in corners and under things (screen-space ambient occlusion), a gentle glow on the
     * brightest spots, smoother edges (4x multisample), and a richer colour grade (filmic tone, a
     * touch more colour, soft vignette). Knob window.__gfx: 0 = off (old look), 1 = light (no shading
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
        try {
          GW.s = Math.max(GW.s, +(sessionStorage.getItem(GW.k) || 0));
        } catch (error) {
          report(error);
        }
        const tk = () => {
          if (R.__gone) return;
          GW.no++;
          requestAnimationFrame(tk);
        };
        requestAnimationFrame(tk);
      }
      window.__gfwS = GW;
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
              try {
                sessionStorage.setItem(GW.k, GW.s);
              } catch (error) {
                report(error);
              }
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
          /* cy3d halves its own shadows */
        };
      const lvl = () => {
        const v = window.__gfx;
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
      // a soft rim of light around characters, and optional no-outline look (window.__gfxInk = 0)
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
        if (!Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) m.userData.gfRimF = rimify;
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
          ink = night ? 1 : window.__gfxInk != null ? +window.__gfxInk : 0;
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
          if (!GA._g3 && GA.gfx3 && window.__gf) {
            GA._g3 = 1;
            try {
              GA.gfx3(R, T, sc, window.__gf());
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
          {
            const nw2 = performance.now();
            GA.__fd = GA.__fd == null ? 16 : GA.__fd * 0.95 + Math.min(120, nw2 - (GA.__ft || nw2)) * 0.05;
            GA.__ft = nw2;
            GA.__sf = (GA.__sf || 0) + 1;
            R.shadowMap.autoUpdate = false;
            R.shadowMap.needsUpdate = GA.__fd < 21 || GA.__sf % 3 === 1;
          }
          R.setRenderTarget(main);
          r0(sc, cam);
          R.shadowMap.autoUpdate = true;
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
          window.__gfx = 0;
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

  async function build(CDL) {
    const G = await window.GN3DG.load();
    if (!G) throw new Error('no 3D');
    const T = G.T;
    const { RoomEnvironment } = await import('./vendor/clue3d/RoomEnvironment.js');
    try {
      await Promise.all([document.fonts.load('80px "Lavi Display"'), document.fonts.load('40px "Lavi Text"')]);
    } catch (error) {
      report(error);
    }
    const cv = document.createElement('canvas');
    cv.className = 'cy3dcv';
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
    R.toneMappingExposure = 0.95;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = Object.assign(new T.Scene(), { __aw: 1 });
    const pm = new T.PMREMGenerator(R);
    sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    sc.environmentIntensity = 0.55;
    sc.background = skyTex(T);
    sc.add(new T.HemisphereLight(0xfff2fa, 0x9a7a9a, 0.85));
    const sun = new T.DirectionalLight(0xfff1de, 2.3);
    sun.position.set(-9, 20, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sh = sun.shadow.camera;
    sh.left = -13;
    sh.right = 13;
    sh.top = 13;
    sh.bottom = -13;
    sh.near = 1;
    sh.far = 60;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    const cbo = /[?&]cb=0\b/.test(location.search);
    sun.shadow.radius = cbo ? 5 : 3.2;
    sun.shadow.intensity = cbo ? 0.62 : 0.8;
    sc.add(sun);
    sc.add(sun.target);
    const fill = new T.DirectionalLight(0xd8c8ff, 0.55);
    fill.position.set(10, 8, -6);
    sc.add(fill);
    const cam = new T.PerspectiveCamera(36, 16 / 9, 0.1, 260);
    const w = {
      G,
      T,
      R,
      sc,
      cv,
      cam,
      scene: sc,
      sun,
      people: {},
      camP: new T.Vector3(0, 40, 40),
      camL: new T.Vector3(0, 0, -2),
      t: performance.now(),
      CDL,
      alive: () => cv.isConnected,
    };
    world(w);
    try {
      const GA = { gfxDs: 3, gfxLvl: 2, gfxBl: 0.12 };
      window.__CY_GA = GA;
      gfxBlock(GA);
      GA.gfx(R, T, sc);
      if (!cbo) {
        const f0 = GA.gfxLit;
        if (f0)
          GA.gfxLit = () => {
            f0();
            sun.shadow.intensity = 0.8;
          };
        sun.shadow.intensity = 0.8;
      }
    } catch (e) {
      API.err.push('gfx ' + e.message);
    }
    return w;
  }
  function skyTex(T) {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 512;
    const g = c.getContext('2d'),
      gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#8fc8ff');
    gr.addColorStop(0.45, '#cfe6ff');
    gr.addColorStop(0.7, '#ffe0f0');
    gr.addColorStop(1, '#ffc9e3');
    g.fillStyle = gr;
    g.fillRect(0, 0, 16, 512);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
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
  function rbox(T, wd, h, d, r) {
    // rounded box
    const g = new T.BoxGeometry(wd, h, d, 5, 3, 5),
      p = g.attributes.position,
      v = new T.Vector3(),
      hw = wd / 2 - r,
      hh = h / 2 - r,
      hd = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const c = new T.Vector3(
        Math.max(-hw, Math.min(hw, v.x)),
        Math.max(-hh, Math.min(hh, v.y)),
        Math.max(-hd, Math.min(hd, v.z)),
      );
      const n = v.clone().sub(c);
      if (n.lengthSq() > 1e-9) n.normalize().multiplyScalar(r);
      p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z);
    }
    g.computeVertexNormals();
    return g;
  }
  function world(w) {
    const { T, sc, CDL } = w;
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42 }, o || {}));
    const toy = (c, o) =>
      new T.MeshPhysicalMaterial(
        Object.assign(
          { color: c, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.55 },
          o || {},
        ),
      );
    const mats = {};
    const tm = c => mats[c] || (mats[c] = toy(c));
    const add = (o, x, y, z) => {
      o.position.set(x, y || 0, z);
      o.castShadow = true;
      o.receiveShadow = true;
      sc.add(o);
      return o;
    };
    const grp = (x, z, s, r) => {
      const g = new T.Group();
      g.position.set(X(x), 0, Z(z));
      g.scale.setScalar(s || 1);
      g.rotation.y = r || 0;
      sc.add(g);
      return g;
    };
    const put = (g, mesh, x, y, z) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      return mesh;
    };
    // ground: a big frosted cake board on a soft candy meadow
    const ground = cvs(T, 2048, 2048, (g, S) => {
      const gr = g.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.7);
      const cbo = /[?&]cb=0\b/.test(location.search);
      gr.addColorStop(0, cbo ? '#9be27a' : '#8ad86b');
      gr.addColorStop(1, cbo ? '#74cf6a' : '#5fbf58');
      g.fillStyle = gr;
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 2600; i++) {
        const x = Math.random() * S,
          y = Math.random() * S,
          r = 4 + Math.random() * 16;
        g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '40,120,40'},${0.03 + Math.random() * 0.05})`;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
      for (let i = 0; i < 420; i++) {
        const x = Math.random() * S,
          y = Math.random() * S;
        g.fillStyle = ['#ff8fc4', '#ffffff', '#ffd447', '#b98cff', '#7ec8ff'][i % 5];
        g.globalAlpha = 0.7;
        g.beginPath();
        g.arc(x, y, 3 + Math.random() * 3, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    });
    const gm = new T.Mesh(new T.CircleGeometry(80, 96), M(0xffffff, { map: ground, roughness: 0.9 }));
    gm.rotation.x = -Math.PI / 2;
    gm.receiveShadow = true;
    sc.add(gm);
    // board slab (a pink-and-cream cake with frosting drips on its rim)
    const bw = 39,
      bd = 46;
    const slab = new T.Mesh(rbox(T, bw, 0.7, bd, 0.3), M('#fff3e6', { roughness: 0.55 }));
    slab.position.set(0, -0.2, 0);
    slab.receiveShadow = true;
    sc.add(slab);
    const rim = new T.Mesh(rbox(T, bw + 0.5, 0.5, bd + 0.5, 0.25), M('#ff9cc9', { roughness: 0.5 }));
    rim.position.set(0, -0.42, 0);
    sc.add(rim);
    const lawn = cvs(T, 1024, 1200, (g, Wd, H) => {
      const cbo = /[?&]cb=0\b/.test(location.search);
      g.fillStyle = cbo ? '#a9e58a' : '#94da75';
      g.fillRect(0, 0, Wd, H);
      if (!cbo) {
        for (let i = 0; i < 140; i++) {
          const x = Math.random() * Wd,
            y = Math.random() * H,
            r = 30 + Math.random() * 90,
            gg = g.createRadialGradient(x, y, 0, x, y, r);
          gg.addColorStop(0, i % 3 ? 'rgba(40,130,40,.10)' : 'rgba(255,255,210,.10)');
          gg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gg;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      for (let i = 0; i < 26; i++) {
        g.fillStyle = i % 2 ? `rgba(255,255,255,${cbo ? 0.05 : 0.07})` : `rgba(0,90,0,${cbo ? 0.04 : 0.07})`;
        g.fillRect(0, (i * H) / 26, Wd, H / 26);
      } // soft mowing stripes
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.06})`;
        g.beginPath();
        g.arc(Math.random() * Wd, Math.random() * H, 2 + Math.random() * 8, 0, 7);
        g.fill();
      }
    });
    const lm = new T.Mesh(new T.PlaneGeometry(bw - 1, bd - 1), M(0xffffff, { map: lawn, roughness: 0.85 }));
    lm.rotation.x = -Math.PI / 2;
    lm.position.y = 0.151;
    lm.receiveShadow = true;
    sc.add(lm);
    w.lawnMat = lm.material;
    // icing path under the squares (a soft white ribbon) + candy squares
    const SQ = CDL.SQ,
      N = CDL.N,
      C = CDL.C,
      COL = CDL.COL;
    const pts = SQ.map(([x, y]) => new T.Vector3(X(x), 0, Z(y)));
    pts.unshift(new T.Vector3(X(CDL.START[0]) - 0.6, 0, Z(CDL.START[1])));
    const icing = ribbon(T, pts, 1.95, 0.16);
    const im = new T.Mesh(icing, M('#fffaf3', { roughness: 0.45 }));
    im.receiveShadow = true;
    im.castShadow = true;
    sc.add(im);
    const PH = 0.28,
      TY = 0.16 + 0.16; // square height, top of the icing
    w.TOP = TY + PH;
    const tiles = [];
    w.tiles = tiles;
    const picTex = {};
    const cbo2 = /[?&]cb=0\b/.test(location.search);
    let sqT = null,
      sqB = null;
    const sqMs = {};
    const sqM = c =>
      sqMs[c] ||
      (sqMs[c] = (() => {
        if (!sqT) {
          sqT = cvs(T, 256, 256, (q, S) => {
            const gg = q.createRadialGradient(S * 0.42, S * 0.4, S * 0.05, S / 2, S / 2, S * 0.72);
            gg.addColorStop(0, '#ffffff');
            gg.addColorStop(0.55, '#f2f2f2');
            gg.addColorStop(1, '#b9b9b9');
            q.fillStyle = gg;
            q.fillRect(0, 0, S, S);
          });
          sqB = cvs(T, 256, 256, (q, S) => {
            q.fillStyle = '#808080';
            q.fillRect(0, 0, S, S);
            let sd = 3;
            const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            for (let i = 0; i < 900; i++) {
              const v = rn() < 0.5 ? 210 : 60;
              q.fillStyle = `rgb(${v},${v},${v})`;
              q.fillRect(rn() * S, rn() * S, 2, 2);
            }
          });
          sqB.colorSpace = T.NoColorSpace;
        }
        return new T.MeshPhysicalMaterial({
          color: c,
          map: sqT,
          roughness: 0.2,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          bumpMap: sqB,
          bumpScale: 0.35,
          sheen: 0.35,
          sheenColor: new T.Color('#ffffff'),
          envMapIntensity: 0.7,
        });
      })());
    for (let i = 0; i < N; i++) {
      const [x, y, a] = SQ[i];
      const pic = CDL.PIC[i],
        gum = (CDL.LIC || []).includes(i),
        last = i === N - 1;
      let mat,
        size = 1.28;
      if (last) mat = new T.MeshPhysicalMaterial({ map: rainbowTex(T), roughness: 0.3, clearcoat: 0.35 });
      else if (pic) {
        size = 1.5;
        mat = [
          tm('#ff8dc1'),
          tm('#ff8dc1'),
          new T.MeshPhysicalMaterial({
            map: picTex[pic[0]] || (picTex[pic[0]] = iconTex(T, pic[0])),
            roughness: 0.35,
            clearcoat: 0.35,
          }),
          tm('#ff8dc1'),
          tm('#ff8dc1'),
          tm('#ff8dc1'),
        ];
      } else if (gum)
        mat = [
          tm('#ff9fd0'),
          tm('#ff9fd0'),
          new T.MeshPhysicalMaterial({ map: gumTex(T), roughness: 0.35, clearcoat: 0.35 }),
          tm('#ff9fd0'),
          tm('#ff9fd0'),
          tm('#ff9fd0'),
        ];
      else mat = cbo2 ? tm(COL[C[i]]) : sqM(COL[C[i]]);
      const m = new T.Mesh(rbox(T, size, PH, size, 0.11), mat);
      m.position.set(X(x), TY + PH / 2, Z(y));
      m.rotation.y = -a;
      m.castShadow = true;
      m.receiveShadow = true;
      sc.add(m);
      tiles.push(m);
      {
        const wf = new T.Mesh(
          rbox(T, size + 0.2, 0.16, size + 0.2, 0.06),
          w.wafer || (w.wafer = new T.MeshStandardMaterial({ map: waferTex(T), roughness: 0.75 })),
        );
        wf.position.y = -PH / 2 + 0.02;
        wf.receiveShadow = true;
        wf.castShadow = true;
        m.add(wf);
      } /* a wafer under every candy square */
      if (!pic && !gum && !last) {
        const sh = new T.Mesh(
          rbox(T, size * 0.62, 0.04, size * 0.3, 0.02),
          new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: cbo2 ? 0.32 : 0.2 }),
        );
        sh.position.set(-0.08, PH / 2 + 0.005, -0.22);
        m.add(sh);
      }
    }
    // START pad
    {
      const st = new T.Mesh(rbox(T, 3.2, 0.3, 2.4, 0.2), toy('#ffd3e8'));
      /* pink start pad under a candy arch */ st.position.set(X(CDL.START[0]) - 0.4, 0.3, Z(CDL.START[1]) + 0.1);
      st.receiveShadow = true;
      sc.add(st);
      if (!cbo2) {
        const bm = toy('#ffffff', { roughness: 0.2, clearcoat: 0.9 }),
          bg = new T.SphereGeometry(0.085, 12, 8);
        for (let k = 0; k < 64; k++) {
          const t = (k / 64) * 2 * (3 + 2.2),
            u =
              t < 3
                ? [t - 1.5, -1.1]
                : t < 5.2
                  ? [1.5, t - 3 - 1.1]
                  : t < 8.2
                    ? [1.5 - (t - 5.2), 1.1]
                    : [-1.5, 1.1 - (t - 8.2)];
          const b = new T.Mesh(bg, bm);
          b.position.set(u[0], 0.16, u[1]);
          b.castShadow = true;
          st.add(b);
        }
        const ck = new T.Mesh(rbox(T, 3.4, 0.14, 2.6, 0.12), toy('#d99a5b', { roughness: 0.7, clearcoat: 0 }));
        ck.position.y = -0.19;
        ck.receiveShadow = true;
        st.add(ck);
      } /* cookie under the pink icing, piped bead border */
      const lbl = new T.Mesh(
        new T.PlaneGeometry(2.8, 0.9),
        new T.MeshBasicMaterial({ map: textTex(T, 'START', '#e0559a'), transparent: true }),
      );
      lbl.rotation.x = -Math.PI / 2;
      lbl.position.set(0, 0.16, 0.6);
      st.add(lbl);
      for (const [dx, c] of [
        [-1.7, '#E8333C'],
        [1.7, '#2EA94E'],
      ]) {
        const cn = cane(T, 1.6, c);
        cn.position.set(st.position.x + dx, 0.4, st.position.z - 0.9);
        sc.add(cn);
        (w.gc = w.gc || []).push(cn);
      }
      {
        const ag = new T.Group();
        ag.position.set(st.position.x, 0.4, st.position.z - 0.9);
        sc.add(ag);
        ag.userData.arc = 1;
        (w.gc = w.gc || []).push(ag);
        const cv = document.createElement('canvas');
        cv.width = 256;
        cv.height = 32;
        const g2 = cv.getContext('2d');
        for (let i = 0; i < 16; i++) {
          g2.fillStyle = i % 2 ? '#ffffff' : '#ff5fa2';
          g2.fillRect(i * 16, 0, 16, 32);
        }
        const tx = new T.CanvasTexture(cv);
        tx.colorSpace = T.SRGBColorSpace;
        tx.wrapS = T.RepeatWrapping;
        tx.repeat.set(3, 1);
        const arch = new T.Mesh(
          new T.TorusGeometry(1.7, 0.14, 14, 48, Math.PI),
          new T.MeshStandardMaterial({ map: tx, roughness: 0.3 }),
        );
        arch.position.y = 1.55;
        arch.castShadow = true;
        ag.add(arch);
        const bd = new T.Mesh(rbox(T, 2.3, 0.8, 0.16, 0.14), toy('#ffffff'));
        bd.position.set(0, 3.35, 0);
        ag.add(bd);
        const lb = new T.Mesh(
          new T.PlaneGeometry(2.1, 0.68),
          new T.MeshBasicMaterial({ map: textTex(T, 'START', '#e0559a'), transparent: true }),
        );
        lb.position.set(0, 3.35, 0.3);
        lb.renderOrder = 2;
        lb.material.depthWrite = false;
        ag.add(lb);
        w.stSign = [bd, lb];
        for (const dx of [-1, 1]) {
          const b = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), toy(dx < 0 ? '#ffd447' : '#7ec8ff'));
          b.position.set(dx * 1.32, 3.35, 0.05);
          ag.add(b);
        }
      }
    }
    // shortcuts: Rainbow Trail (4 -> 58) and Cotton Candy Pass (34 -> 44)
    for (const a of Object.keys(CDL.SHORT).map(Number)) {
      const b = CDL.SHORT[a][0],
        [x0, y0] = SQ[a],
        [x1, y1] = SQ[b],
        [cx, cy] = CDL.ctl(a);
      const curve = new T.QuadraticBezierCurve3(
        new T.Vector3(X(x0), w.TOP, Z(y0)),
        new T.Vector3(X(cx), 2.6, Z(cy)),
        new T.Vector3(X(x1), w.TOP, Z(y1)),
      );
      if (a === 4) {
        ['#E8333C', '#F48A1F', '#F7C52A', '#2EA94E', '#2F7FDB', '#8E4CC9'].forEach((c, k) => {
          const off = (k - 2.5) * 0.16;
          const cc = new T.CatmullRomCurve3(
            curve.getPoints(40).map(p => p.clone().add(new T.Vector3(0, off * 1.2 + 0.2, 0))),
          );
          const tb = new T.Mesh(new T.TubeGeometry(cc, 80, 0.1, 8), toy(c));
          tb.castShadow = true;
          sc.add(tb);
          ((w.scM = w.scM || {})[a] = w.scM[a] || []).push(tb);
        });
      } else {
        const pp = curve.getPoints(26);
        pp.forEach((p, k) => {
          if (k < 2 || k > pp.length - 3) return;
          /* the end puffs buried whoever landed there */ const s = new T.Mesh(
            new T.SphereGeometry(0.42 + (k % 3) * 0.08, 14, 10),
            M(['#ffc9e6', '#d9c8ff', '#bfe8ff'][k % 3], { roughness: 0.8 }),
          );
          s.position.copy(p).add(new T.Vector3(0, 0.1, 0));
          s.castShadow = true;
          sc.add(s);
          ((w.scM = w.scM || {})[a] = w.scM[a] || []).push(s);
        });
      }
      w.short = w.short || {};
      w.short[a] = curve;
    }
    // the Candy Castle at the end
    w.castle = castle2(T, sc, X(CDL.CASTLE[0]) - 0.2, Z(CDL.CASTLE[1]) - 1.2, toy, M);
    // landmarks (same places as the 2D board)
    const P = props(T, toy, M, tm);
    const lms = (w.lms = (w.gc || []).slice());
    const L = (x, y, s, f, r) => {
      const g = grp(x, y, s, r);
      f(g);
      lms.push(g);
      g.userData.lm = 1;
      return g;
    };
    L(64, 374, 1.1, g => P.cupcake(g, '#FFF4DE', '#F4A3C5'));
    L(90, 372, 0.95, g => P.cupcake(g, '#C9F2D6', '#9FD8F5'));
    L(110, 380, 1, g => P.flowers(g));
    L(46, 382, 1, g => P.flowers(g));
    L(176, 376, 1.1, g => P.donut(g));
    L(212, 368, 1.2, g => P.bears(g));
    L(290, 372, 1.1, g => P.straws(g));
    L(86, 314, 0.8, g => {
      P.cottonMts(g);
      g.scale.y = 0.55;
    });
    L(258, 314, 1, g => P.fondue(g));
    L(318, 320, 1, g => P.flowers(g));
    L(214, 322, 1, g => P.gumdrops(g));
    L(70, 252, 1.15, g => P.gumball(g));
    [
      [94, 256, 0.9],
      [108, 251, 0.7],
      [120, 258, 0.55],
      [50, 262, 0.6],
    ].forEach(([x, y, s]) => L(x, y, s, g => P.bubble(g)));
    L(290, 252, 1.25, g => P.cookieHouse(g));
    [
      [66, 202, 0.7, '#8E4CC9'],
      [80, 197, 1.1, '#FF5FA2'],
      [97, 191, 0.9, '#F7C52A'],
      [112, 198, 1, '#2F7FDB'],
      [128, 192, 0.85, '#2EA94E'],
      [143, 199, 0.95, '#F48A1F'],
      [156, 193, 0.7, '#E8333C'],
    ].forEach(([x, y, s, c]) => L(x, y, s, g => P.lolly(g, c)));
    [
      [194, 198, 1, '#FFC2D9', '#BFE8FF'],
      [216, 195, 0.85, '#FFF4DE', '#F7C52A'],
      [236, 201, 0.72, '#D9C8FF', '#FF8DC1'],
    ].forEach(([x, y, s, a, b]) => L(x, y, s, g => P.cupcake(g, a, b)));
    L(266, 199, 1, g => P.mallows(g));
    L(300, 200, 1, g => P.gumdrops(g));
    L(316, 194, 1, g => P.flowers(g));
    [
      [70, 140, 1, '#FFC2D9'],
      [88, 143, 0.85, '#BFE8FF'],
      [106, 139, 0.95, '#D9C8FF'],
      [124, 144, 0.8, '#FFF4DE'],
    ].forEach(([x, y, s, c]) => L(x, y, s, g => P.cottonTree(g, c)));
    L(226, 138, 1, g => P.iceSea(g));
    L(306, 140, 1, g => P.worms(g));
    L(176, 92, 0.9, g => P.cottonTree(g, '#FFC2D9'));
    L(300, 92, 1, g => P.mallows(g));
    L(334, 92, 1, g => P.lolly(g, '#2EA94E'));
    [
      [14, 250],
      [348, 300],
      [14, 140],
      [350, 212],
      [120, 424],
      [230, 424],
    ].forEach(([x, y], i) =>
      L(x, y, 1, g => P.wrap(g, ['#F7C52A', '#8E4CC9', '#2F7FDB', '#E8333C', '#F48A1F', '#2F7FDB'][i])),
    );
    [30, 70, 165, 200, 265, 300, 336].forEach(x => L(x, 424, 0.8, g => P.flowers(g)));
    [
      [16, 300],
      [346, 160],
      [346, 380],
      [16, 410],
      [200, 60],
      [270, 50],
    ].forEach(([x, y], i) => L(x, y, 0.9, g => P.cane(g, ['#E8333C', '#2EA94E', '#2F7FDB'][i % 3])));
    try {
      clearPath(w);
    } catch (e) {
      API.err.push('clear ' + e.message);
    }
    // the world around the board: cotton candy hills, giant lollipops, floating clouds and balloons
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2,
        r = 34 + (i % 3) * 5;
      const g = new T.Group();
      g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 4);
      sc.add(g);
      lms.push(g);
      i % 4 === 0
        ? P.lolly(g, ['#FF5FA2', '#2F7FDB', '#F7C52A', '#8E4CC9'][i % 4])
        : P.cottonHill(g, ['#ffc9e6', '#d9c8ff', '#bfe8ff', '#fff0c9'][i % 4]);
      g.scale.setScalar(2.2 + (i % 5) * 0.5);
    }
    w.clouds = [];
    for (let i = 0; i < 9; i++) {
      const g = new T.Group();
      for (let k = 0; k < 5; k++) {
        const s = new T.Mesh(new T.SphereGeometry(1 + Math.random() * 0.7, 16, 12), M('#ffffff', { roughness: 0.95 }));
        s.position.set(k * 1.3 - 2.6, Math.sin(k) * 0.3, Math.random() * 0.6);
        g.add(s);
      }
      g.position.set(-40 + i * 10, 14 + (i % 3) * 3, -38 - (i % 2) * 8);
      g.scale.setScalar(1.3);
      sc.add(g);
      w.clouds.push(g);
    }
    w.balloons = [];
    [
      [-22, -8, '#FF5FA2'],
      [24, 6, '#7ec8ff'],
      [-18, 20, '#ffd447'],
      [22, -20, '#b98cff'],
    ].forEach(([x, z, c]) => {
      const g = new T.Group();
      P.balloon(g, c);
      g.position.set(x, 8, z);
      g.scale.setScalar(1.6);
      sc.add(g);
      w.balloons.push(g);
    });
    /* blade texture on the grass + tufts, flowers and gumdrops on the empty lawn and meadow */
    if (!/[?&]lite=1/.test(location.search)) {
      grassDetail(T, gm.material, 1.1, 0.5);
      grassDetail(T, lm.material, 1.3, 0.45);
      decor(w, T, M, toy, bw, bd);
    }
    // gum traps and the turn marker
    w.trapG = new T.Group();
    sc.add(w.trapG);
    w.ring = new T.Mesh(
      new T.RingGeometry(0.62, 0.72, 48),
      new T.MeshBasicMaterial({ color: 0xffd447, transparent: true, opacity: 0.9, side: 2 }),
    );
    w.ring.rotation.x = -Math.PI / 2;
    sc.add(w.ring);
    w.star = star(T);
    sc.add(w.star);
  }
  function ribbon(T, pts, wd, h) {
    // a flat rounded strip following the path
    const c = new T.CatmullRomCurve3(pts, false, 'centripetal'),
      n = pts.length * 6,
      P = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        p = c.getPointAt(u),
        t = c.getTangentAt(u),
        s = new T.Vector3(-t.z, 0, t.x).normalize();
      for (const [k, y] of [
        [-1, h * 0.4],
        [-0.82, h],
        [0.82, h],
        [1, h * 0.4],
      ])
        P.push(p.x + (s.x * k * wd) / 2, 0.16 + y - h, p.z + (s.z * k * wd) / 2);
    }
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        const a = i * 4 + k,
          b = a + 4;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  }
  function waferTex(T) {
    return cvs(T, 128, 128, g => {
      g.fillStyle = '#e9b874';
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = '#c98f4a';
      g.lineWidth = 5;
      for (let i = -128; i < 256; i += 22) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 128, 128);
        g.stroke();
        g.beginPath();
        g.moveTo(i + 128, 0);
        g.lineTo(i, 128);
        g.stroke();
      }
    });
  }
  function rainbowTex(T) {
    return cvs(T, 256, 256, g => {
      ['#E8333C', '#F48A1F', '#F7C52A', '#2EA94E', '#2F7FDB', '#8E4CC9'].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(0, (i * 256) / 6, 256, 256 / 6 + 1);
      });
    });
  }
  function gumTex(T) {
    return cvs(T, 256, 256, g => {
      g.fillStyle = '#ff9fd0';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#ff6fb5';
      for (const [x, y, r] of [
        [128, 128, 62],
        [60, 70, 22],
        [196, 80, 18],
        [70, 190, 16],
        [190, 186, 26],
      ]) {
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.55)';
      g.beginPath();
      g.arc(108, 106, 18, 0, 7);
      g.fill();
    });
  }
  function textTex(T, t, col) {
    return cvs(T, 512, 160, g => {
      g.font = '120px "Lavi Display", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = col;
      g.fillText(t, 256, 86);
    });
  }
  function iconTex(T, k) {
    // pink picture square: a big simple candy picture
    return cvs(T, 256, 256, g => {
      g.fillStyle = '#ff8dc1';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#ffe3f1';
      g.beginPath();
      g.arc(128, 128, 104, 0, 7);
      g.fill();
      g.translate(128, 128);
      const C = (x, y, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      };
      if (k === 'bear') {
        C(-28, -40, 16, '#E8333C');
        C(28, -40, 16, '#E8333C');
        C(0, -16, 38, '#E8333C');
        g.fillStyle = '#E8333C';
        g.beginPath();
        g.ellipse(0, 36, 40, 46, 0, 0, 7);
        g.fill();
        C(-12, -20, 5, '#5a0d12');
        C(12, -20, 5, '#5a0d12');
      } else if (k === 'straw') {
        ['#E8333C', '#F7C52A', '#2EA94E', '#2F7FDB'].forEach((c, i) => {
          g.fillStyle = c;
          g.save();
          g.rotate((i - 1.5) * 0.25);
          g.fillRect(-10, -80, 20, 150);
          g.restore();
        });
      } else if (k === 'cotton') {
        C(-30, 10, 40, '#ffb3d9');
        C(30, 10, 40, '#a9d8ff');
        C(0, -24, 46, '#d3b8ff');
      } else if (k === 'cookie') {
        g.fillStyle = '#c98a4b';
        g.fillRect(-56, -10, 112, 76);
        g.fillStyle = '#E8333C';
        g.beginPath();
        g.moveTo(-72, -6);
        g.lineTo(0, -74);
        g.lineTo(72, -6);
        g.fill();
        g.fillStyle = '#fff';
        g.fillRect(-16, 20, 32, 46);
      } else if (k === 'lolly') {
        g.fillStyle = '#fff';
        g.fillRect(-6, 0, 12, 100);
        C(0, -26, 60, '#FF5FA2');
        g.strokeStyle = '#fff';
        g.lineWidth = 10;
        g.beginPath();
        for (let a = 0; a < 18; a += 0.2) {
          const r = a * 3.2;
          g.lineTo(Math.cos(a) * r, -26 + Math.sin(a) * r);
        }
        g.stroke();
      } else if (k === 'ice') {
        g.fillStyle = '#e2a24c';
        g.beginPath();
        g.moveTo(-34, 0);
        g.lineTo(0, 90);
        g.lineTo(34, 0);
        g.fill();
        C(-18, -10, 30, '#fff4de');
        C(18, -10, 30, '#ffc2d9');
        C(0, -42, 30, '#a9d8ff');
      }
    });
  }
  function cane(T, h, c) {
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push(new T.Vector3(0, (i / 10) * h, 0));
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      pts.push(new T.Vector3(0.32 - Math.cos(a) * 0.32, h + Math.sin(a) * 0.32, 0));
    }
    const cur = new T.CatmullRomCurve3(pts);
    const tex = cvs(T, 64, 512, g => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, 64, 512);
      g.fillStyle = c;
      for (let i = -2; i < 20; i++) {
        g.save();
        g.translate(0, i * 32);
        g.transform(1, 0.6, 0, 1, 0, 0);
        g.fillRect(0, 0, 64, 14);
        g.fillRect(0, 20, 64, 4);
        g.restore();
      }
    });
    /* thin second stripe */ tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(1, 3);
    tex.rotation = Math.PI / 2;
    const m = new T.Mesh(
      new T.TubeGeometry(cur, 60, 0.11, 10),
      new T.MeshPhysicalMaterial({ map: tex, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.08 }),
    );
    m.castShadow = true;
    return m;
  }
  function star(T) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2,
        r = i % 2 ? 0.17 : 0.4;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const m = new T.Mesh(
      new T.ExtrudeGeometry(s, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSize: 0.05,
        bevelThickness: 0.05,
        bevelSegments: 3,
      }),
      new T.MeshStandardMaterial({
        color: 0xffd447,
        metalness: 0.4,
        roughness: 0.25,
        emissive: 0x6a4a00,
        emissiveIntensity: 0.5,
      }),
    );
    m.geometry.center();
    return m;
  }
  function clearPath(w) {
    // landmark pieces (gummy bears, sour straws...) that stand on or right beside a square move off the path
    const T = w.T,
      TL = w.tiles.map(t => [t.position.x, t.position.z]),
      CL = 1.05;
    let moved = 0,
      hid = 0;
    for (const g of w.lms) {
      if (!g.userData.lm) continue;
      g.updateMatrixWorld(true);
      const ch = g.children.filter(c => c.isMesh || c.isGroup);
      if (!ch.length) continue;
      const bx = ch.map(c => new T.Box3().setFromObject(c)),
        par = ch.map((_, i) => i),
        fd = i => (par[i] === i ? i : (par[i] = fd(par[i])));
      for (let i = 0; i < ch.length; i++)
        for (let j = i + 1; j < ch.length; j++)
          if (bx[i].clone().expandByScalar(0.04).intersectsBox(bx[j])) par[fd(i)] = fd(j);
      const cl = {};
      ch.forEach((c, i) => (cl[fd(i)] = cl[fd(i)] || []).push(i));
      for (const k in cl) {
        const I = cl[k],
          B = new T.Box3();
        I.forEach(i => B.union(bx[i]));
        const c = B.getCenter(new T.Vector3()),
          sz = B.getSize(new T.Vector3()),
          r = (Math.max(sz.x, sz.z) / 2) * 0.8;
        if (r > 2.4) continue;
        let dx = 0,
          dz = 0;
        for (let it = 0; it < 8; it++) {
          let px = 0,
            pz = 0,
            any = 0;
          for (const [tx, tz] of TL) {
            const ex = c.x + dx - tx,
              ez = c.z + dz - tz,
              d = Math.hypot(ex, ez),
              need = r + CL - d;
            if (need > 0) {
              any = 1;
              const L = d || 1;
              px += (d ? ex / L : c.x - g.position.x || 1) * need;
              pz += (d ? ez / L : c.z - g.position.z) * need;
            }
          }
          if (!any) break;
          dx += px * 0.6;
          dz += pz * 0.6;
        }
        const ok = TL.every(([tx, tz]) => Math.hypot(c.x + dx - tx, c.z + dz - tz) >= r + CL - 0.05);
        if (!dx && !dz) continue;
        if (!ok || Math.hypot(dx, dz) > 2.2) {
          I.forEach(i => {
            ch[i].visible = false;
          });
          hid++;
          continue;
        }
        I.forEach(i => {
          const o = ch[i],
            wp = o.getWorldPosition(new T.Vector3());
          wp.x += dx;
          wp.z += dz;
          o.position.copy(g.worldToLocal(wp));
        });
        moved++;
      }
    }
    API.clear = { moved, hid };
  }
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
  function decor(w, T, M, toy, bw, bd) {
    // fill the empty grass, kept clear of squares, path, landmarks and the castle
    const SQ = w.CDL.SQ.map(([x, y]) => [X(x), Z(y)]),
      LM = (w.lms || []).filter(g => g.userData.lm).map(g => [g.position.x, g.position.z]),
      C = w.castle ? [w.castle.position.x, w.castle.position.z] : [1e3, 1e3];
    const free = (x, z, r) => {
      for (const q of SQ) if (Math.hypot(q[0] - x, q[1] - z) < 1.7 + r) return false;
      for (const q of LM) if (Math.hypot(q[0] - x, q[1] - z) < 2.6 + r) return false;
      return Math.hypot(C[0] - x, C[1] - z) > 5.5 + r;
    };
    const pick = (n, onLawn, r) => {
      const out = [];
      let t = 0;
      while (out.length < n && t++ < n * 40) {
        let x, z, y;
        if (onLawn) {
          x = (Math.random() - 0.5) * (bw - 2.4);
          z = (Math.random() - 0.5) * (bd - 2.4);
          y = 0.151;
        } else {
          const a = Math.random() * Math.PI * 2,
            rr = 25 + Math.random() * 20;
          x = Math.cos(a) * rr;
          z = Math.sin(a) * rr - 4;
          y = 0;
          if (Math.abs(x) < bw / 2 + 1 && Math.abs(z) < bd / 2 + 1) continue;
        }
        if (onLawn && !free(x, z, r)) continue;
        out.push([x, y, z]);
      }
      return out;
    };
    const m4 = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      v = new T.Vector3(),
      sv = new T.Vector3();
    const inst = (geo, mat, pts, sc, shadow) => {
      const im = new T.InstancedMesh(geo, mat, pts.length);
      pts.forEach((p, i) => {
        const k = sc[0] + Math.random() * (sc[1] - sc[0]);
        e.set(0, Math.random() * 6.28, 0);
        q.setFromEuler(e);
        m4.compose(v.set(p[0], p[1], p[2]), q, sv.set(k, k, k));
        im.setMatrixAt(i, m4);
      });
      im.castShadow = !!shadow;
      im.receiveShadow = true;
      w.sc.add(im);
      return im;
    };
    if (w.lawnMat) {
      /* soft grass mounds so the lawn isn't flat */ const md = new T.SphereGeometry(
        1,
        24,
        10,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2,
      );
      {
        const pa = md.attributes.position,
          ua = md.attributes.uv;
        for (let i = 0; i < pa.count; i++) ua.setXY(i, 0.5 + pa.getX(i) * 0.012, 0.5 - pa.getZ(i) * 0.012);
        ua.needsUpdate = true;
      }
      /* flat lawn map on the mounds, no white rings */ pick(22, true, 1.3).forEach(p => {
        const m = new T.Mesh(md, w.lawnMat),
          r = 1 + Math.random() * 1.1;
        m.position.set(p[0], 0.1, p[2]);
        m.scale.set(r, 0.32 + Math.random() * 0.22, r * (0.75 + Math.random() * 0.4));
        m.receiveShadow = true;
        w.sc.add(m);
      });
      pick(14, false, 0).forEach(p => {
        const m = new T.Mesh(md, M('#7fd36e', { roughness: 0.9 })),
          r = 2 + Math.random() * 2.5;
        m.position.set(p[0], -0.05, p[2]);
        m.scale.set(r, 0.5 + Math.random() * 0.5, r);
        m.receiveShadow = true;
        w.sc.add(m);
      });
    }
    // grass tufts: three bent blades
    const tg = [];
    for (let k = 0; k < 5; k++) {
      const g = new T.ConeGeometry(0.07, 0.5 + (k % 2) * 0.18, 4, 1);
      g.translate(0, 0.27, 0);
      g.rotateZ((k - 2) * 0.28);
      g.rotateY(k * 1.3);
      g.translate((k - 2) * 0.07, 0, ((k % 2) - 0.5) * 0.1);
      tg.push(g);
    }
    const tuft = mergeGeo(T, tg),
      tm = M('#5fbf52', { roughness: 0.8 });
    const clus = (pts, per, rad) => {
      const out = [];
      pts.forEach(c => {
        const n = per[0] + Math.floor(Math.random() * (per[1] - per[0] + 1));
        for (let j = 0; j < n; j++) {
          const a = Math.random() * 6.28,
            r = Math.sqrt(Math.random()) * rad,
            x = c[0] + Math.cos(a) * r,
            z = c[2] + Math.sin(a) * r;
          if (c[1] > 0.1 && !free(x, z, 0.1)) continue;
          out.push([x, c[1], z]);
        }
      });
      return out;
    }; /* clumps instead of an even sprinkle */
    inst(tuft, tm, clus(pick(55, true, 0.6), [2, 5], 0.7), [0.7, 1.25]);
    inst(tuft, M('#62c456', { roughness: 0.8 }), clus(pick(80, false, 0), [3, 6], 1.2), [1, 1.8]);
    // flowers: stem + candy-coloured head with a white centre
    const FC = ['#ff5fa2', '#ffd447', '#b98cff', '#7ec8ff', '#ffffff', '#ff8a3d'];
    const stem = new T.CylinderGeometry(0.025, 0.03, 0.42, 5);
    stem.translate(0, 0.21, 0);
    const head = new T.SphereGeometry(0.13, 10, 8);
    head.scale(1, 0.55, 1);
    head.translate(0, 0.45, 0);
    const fl = clus(pick(16, true, 0.8), [4, 7], 0.8),
      fo = clus(pick(24, false, 0), [5, 9], 1.4);
    inst(stem, M('#4aa84a', { roughness: 0.7 }), fl.concat(fo), [0.9, 1.4]);
    {
      const all = fl.concat(fo),
        byC = FC.map(() => []);
      let ci = 0,
        last = null;
      all.forEach(p => {
        if (!last || Math.hypot(p[0] - last[0], p[2] - last[2]) > 2) ci = Math.floor(Math.random() * FC.length);
        last = p;
        byC[ci].push(p);
      });
      FC.forEach((c, i) => {
        if (byC[i].length) inst(head, toy(c), byC[i], [0.9, 1.4]);
      });
    } /* each clump one colour, like a flower bed */
    // a few big candy plants: tall swirl-top lollipop flowers and spotted candy mushrooms around the board
    {
      const sw = c1 => {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 128;
        const g = cv.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, 128, 128);
        g.strokeStyle = c1;
        g.lineWidth = 11;
        g.beginPath();
        for (let t = 0; t < 26; t += 0.1) {
          const r = t * 2.4;
          g.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r);
        }
        g.stroke();
        const tx = new T.CanvasTexture(cv);
        tx.colorSpace = T.SRGBColorSpace;
        return tx;
      };
      const spots = pick(14, false, 0).concat(pick(4, true, 1.6));
      spots.forEach((p, i) => {
        const g = new T.Group();
        g.position.set(p[0], p[1], p[2]);
        g.rotation.y = Math.random() * 6.28;
        const k = 0.9 + Math.random() * 0.6;
        g.scale.setScalar(k);
        w.sc.add(g);
        if (i % 2) {
          const st = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 2.2, 10), M('#ffffff', { roughness: 0.4 }));
          st.position.y = 1.1;
          st.castShadow = true;
          g.add(st);
          const c = FC[i % 4];
          const hd = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.22, 40), [
            M(c, { roughness: 0.35 }),
            new T.MeshStandardMaterial({ map: sw(c), roughness: 0.3 }),
            new T.MeshStandardMaterial({ map: sw(c), roughness: 0.3 }),
          ]);
          hd.rotation.x = Math.PI / 2;
          hd.position.y = 2.6;
          hd.castShadow = true;
          g.add(hd);
          const lf = new T.Mesh(new T.SphereGeometry(0.4, 14, 8), M('#5fbf52', { roughness: 0.6 }));
          lf.scale.set(1, 0.18, 0.45);
          lf.position.set(0.35, 0.9, 0);
          lf.rotation.z = -0.5;
          g.add(lf);
        } else {
          const st = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 0.9, 18), M('#fff3e6', { roughness: 0.5 }));
          st.position.y = 0.45;
          g.add(st);
          const cp = new T.Mesh(
            new T.SphereGeometry(0.95, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
            toy(['#ff5fa2', '#8e4cc9', '#2f7fdb'][i % 3]),
          );
          cp.scale.y = 0.7;
          cp.position.y = 0.82;
          cp.castShadow = true;
          g.add(cp);
          for (let d = 0; d < 7; d++) {
            const a = (d / 7) * 6.28,
              e = 0.6 + (d % 2) * 0.25,
              dt2 = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), M('#ffffff', { roughness: 0.4 }));
            dt2.position.set(
              Math.cos(a) * 0.95 * Math.sin(e),
              0.82 + Math.cos(e) * 0.95 * 0.7,
              Math.sin(a) * 0.95 * Math.sin(e),
            );
            g.add(dt2);
          }
        }
      });
    }
    // little gumdrops sugared and shiny
    const gdOff = /[?&]candy=0\b/.test(location.search);
    const gd = gdOff
      ? new T.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)
      : new T.LatheGeometry(
          [
            [0, 0],
            [0.27, 0],
            [0.29, 0.03],
            [0.28, 0.1],
            [0.25, 0.2],
            [0.19, 0.31],
            [0.11, 0.38],
            [0, 0.41],
          ].map(([x, y]) => new T.Vector2(x, y)),
          24,
        );
    if (gdOff) gd.scale(1, 1.15, 1); /* gumdrop shape */
    const GC = ['#ff5fa2', '#2ea94e', '#ffd447', '#8e4cc9', '#2f7fdb', '#e8333c'];
    const gp = clus(pick(10, true, 0.6), [2, 4], 0.6).concat(clus(pick(14, false, 0), [2, 4], 0.9));
    GC.forEach((c, i) =>
      inst(
        gd,
        toy(c, gdOff ? {} : { roughness: 0.5, sheen: 0.7, sheenColor: new T.Color('#ffffff') }),
        gp.filter((_, j) => j % GC.length === i),
        [0.8, 1.5],
        true,
      ),
    );
  }
  function mergeGeo(T, list) {
    let n = 0,
      ni = 0;
    list.forEach(g => {
      g = g.index ? g.toNonIndexed() : g;
      n += g.attributes.position.count;
    });
    const P = new Float32Array(n * 3),
      N = new Float32Array(n * 3);
    let o = 0;
    list.forEach(g => {
      g = g.index ? g.toNonIndexed() : g;
      P.set(g.attributes.position.array, o * 3);
      N.set(g.attributes.normal.array, o * 3);
      o += g.attributes.position.count;
    });
    const r = new T.BufferGeometry();
    r.setAttribute('position', new T.BufferAttribute(P, 3));
    r.setAttribute('normal', new T.BufferAttribute(N, 3));
    return r;
  }
  /*
   * a real candy palace. Pink brick walls, cream icing trim with drips, one roof colour family with
   * icing rims and gold tips, arched door + windows with frames, heart window, steps, candy-cane
   * gate, peppermint shields.
   */
  function brickTex(T, base, line, w, h) {
    // soft candy bricks
    return cvs(T, 256, 256, g => {
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 256);
      const bh = 32,
        bw = 64;
      for (let r = 0; r < 8; r++)
        for (let c = -1; c < 5; c++) {
          const x = c * bw + (r % 2 ? bw / 2 : 0),
            y = r * bh,
            t = ((r * 7 + c * 13) % 5) / 5;
          g.fillStyle = `rgba(255,255,255,${0.08 + t * 0.1})`;
          g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
          g.fillStyle = 'rgba(180,60,110,.06)';
          g.fillRect(x + 3, y + bh - 8, bw - 6, 5);
        }
      g.strokeStyle = line;
      g.lineWidth = 3;
      for (let r = 0; r <= 8; r++) {
        g.beginPath();
        g.moveTo(0, r * bh);
        g.lineTo(256, r * bh);
        g.stroke();
      }
      for (let r = 0; r < 8; r++)
        for (let c = 0; c < 5; c++) {
          const x = c * bw + (r % 2 ? bw / 2 : 0);
          g.beginPath();
          g.moveTo(x, r * bh);
          g.lineTo(x, r * bh + bh);
          g.stroke();
        }
    });
  }
  /* raised textures + more modelled detail */
  const RAW = (T, t) => {
    t.colorSpace = T.NoColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };
  function brickBump(T) {
    return RAW(
      T,
      cvs(T, 256, 256, g => {
        g.fillStyle = '#383838';
        g.fillRect(0, 0, 256, 256);
        const bh = 32,
          bw = 64;
        for (let r = 0; r < 8; r++)
          for (let c = -1; c < 5; c++) {
            const x = c * bw + (r % 2 ? bw / 2 : 0),
              y = r * bh;
            const gr = g.createLinearGradient(0, y, 0, y + bh);
            gr.addColorStop(0, '#d8d8d8');
            gr.addColorStop(0.25, '#f4f4f4');
            gr.addColorStop(0.8, '#e6e6e6');
            gr.addColorStop(1, '#a8a8a8');
            g.fillStyle = gr;
            g.beginPath();
            g.roundRect(x + 3, y + 3, bw - 6, bh - 6, 6);
            g.fill();
          }
      }),
    );
  }
  function sugarRough(T) {
    return RAW(
      T,
      cvs(T, 256, 256, g => {
        g.fillStyle = '#8a8a8a';
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 2600; i++) {
          const v = 60 + ((i * 97) % 170);
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect((i * 53) % 256, (i * 131 + (i >> 3)) % 256, 2, 2);
        }
      }),
    );
  }
  function scaleTex(T, base, dark, bump) {
    // candy roof tiles: rows of scallops, light top, darker rim
    const t = cvs(T, 256, 256, g => {
      g.fillStyle = bump ? '#202020' : dark;
      g.fillRect(0, 0, 256, 256);
      const R = 32;
      for (let r = -1; r < 6; r++)
        for (let c = -1; c < 5; c++) {
          const x = c * 64 + (r % 2 ? 32 : 0) + 32,
            y = r * 48;
          const gr = g.createRadialGradient(x, y + 10, 4, x, y + 14, R + 6);
          if (bump) {
            gr.addColorStop(0, '#ffffff');
            gr.addColorStop(0.75, '#c8c8c8');
            gr.addColorStop(1, '#404040');
          } else {
            gr.addColorStop(0, '#ffffff');
            gr.addColorStop(0.18, base);
            gr.addColorStop(0.85, base);
            gr.addColorStop(1, dark);
          }
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(x - R, y);
          g.lineTo(x - R, y + 18);
          g.arc(x, y + 18, R, Math.PI, 0, true);
          g.lineTo(x + R, y);
          g.closePath();
          g.fill();
        }
    });
    return bump ? RAW(T, t) : ((t.wrapS = t.wrapT = T.RepeatWrapping), t);
  }
  function stainTex(T, round) {
    return cvs(T, 256, 256, g => {
      const C = ['#ff8fc4', '#8fd3ff', '#ffe27a', '#b98cff', '#9be37a'];
      if (round) {
        for (let k = 0; k < 12; k++) {
          g.fillStyle = C[k % 5];
          g.beginPath();
          g.moveTo(128, 128);
          g.arc(128, 128, 128, (k / 12) * 6.283, ((k + 1) / 12) * 6.283);
          g.fill();
        }
        g.fillStyle = '#ffd447';
        g.beginPath();
        g.arc(128, 128, 34, 0, 7);
        g.fill();
        g.strokeStyle = '#fff4ea';
        g.lineWidth = 7;
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * 6.283;
          g.beginPath();
          g.moveTo(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34);
          g.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128);
          g.stroke();
        }
        g.beginPath();
        g.arc(128, 128, 34, 0, 7);
        g.stroke();
        g.beginPath();
        g.arc(128, 128, 84, 0, 7);
        g.stroke();
      } else {
        for (let r = 0; r < 4; r++)
          for (let c = 0; c < 2; c++) {
            g.fillStyle = C[(r * 2 + c + r) % 5];
            g.fillRect(c * 128, r * 64, 128, 64);
          }
        const sh = g.createLinearGradient(0, 0, 256, 256);
        sh.addColorStop(0, 'rgba(255,255,255,.45)');
        sh.addColorStop(0.5, 'rgba(255,255,255,0)');
        g.fillStyle = sh;
        g.fillRect(0, 0, 256, 256);
        g.strokeStyle = '#fff4ea';
        g.lineWidth = 8;
        for (let r = 1; r < 4; r++) {
          g.beginPath();
          g.moveTo(0, r * 64);
          g.lineTo(256, r * 64);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(128, 0);
        g.lineTo(128, 256);
        g.stroke();
      }
    });
  }
  function woodTex(T) {
    return cvs(T, 256, 256, g => {
      g.fillStyle = '#7a4a2e';
      g.fillRect(0, 0, 256, 256);
      for (let p = 0; p < 4; p++) {
        const x = p * 64;
        g.fillStyle = p % 2 ? '#835034' : '#74462b';
        g.fillRect(x + 2, 0, 60, 256);
        g.strokeStyle = 'rgba(40,20,10,.35)';
        g.lineWidth = 1.5;
        for (let k = 0; k < 7; k++) {
          g.beginPath();
          let xx = x + 6 + k * 8;
          g.moveTo(xx, 0);
          for (let y = 0; y <= 256; y += 16) g.lineTo(xx + Math.sin(y / 30 + k + p) * 2.5, y);
          g.stroke();
        }
        g.fillStyle = '#3e2414';
        g.fillRect(x, 0, 3, 256);
      }
      g.fillStyle = '#d9a640';
      for (const y of [50, 200]) {
        g.fillRect(0, y, 256, 14);
        for (let k = 0; k < 8; k++) {
          g.beginPath();
          g.arc(16 + k * 32, y + 7, 4, 0, 7);
          g.fillStyle = '#f2cc6a';
          g.fill();
          g.fillStyle = '#d9a640';
        }
      }
    });
  }
  function castle2(T, sc, x, z, toy, M) {
    const g = new T.Group();
    g.position.set(x, 0.15, z);
    sc.add(g);
    const S = (m, px, py, pz) => {
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const B0 = brickTex(T, '#ffcfe2', 'rgba(255,240,247,.95)'),
      BB = brickBump(T),
      SR = sugarRough(T),
      wallM = (rx, ry) => {
        const t = B0.clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(rx, ry);
        const b = BB.clone();
        b.needsUpdate = true;
        b.repeat.set(rx, ry);
        return toy('#ffffff', {
          map: t,
          bumpMap: b,
          bumpScale: 2.2,
          roughnessMap: SR,
          roughness: 0.7,
          clearcoat: 0.12,
        });
      }; /* raised bricks */
    const cream = toy('#fff4ea', { roughness: 0.45 }),
      icing = toy('#ffffff', { roughness: 0.28, clearcoat: 0.6 }),
      gold = toy('#ffcf4a', { metalness: 0.55, roughness: 0.25, clearcoat: 0.6 });
    const roofA = ['#e8457f', '#a8285a'],
      roofB = ['#b88ae8', '#7550b0'],
      RB = scaleTex(T, 0, 0, 1),
      rm = (c, r) => {
        const t = scaleTex(T, c[0], c[1]),
          b = RB.clone();
        b.needsUpdate = true;
        const n = Math.max(5, Math.round(r * 8));
        t.repeat.set(n, 3.2);
        b.repeat.set(n, 3.2);
        return toy('#ffffff', { map: t, bumpMap: b, bumpScale: 2.5, roughness: 0.32, clearcoat: 0.6 });
      },
      choc = toy('#7a4a2e', { roughness: 0.45 }),
      glass = toy('#8fd3ff', { roughness: 0.12, clearcoat: 1, emissive: '#000000' });
    const P = 0.28; // everything sits on a frosting plinth
    // frosting plinth with a scalloped edge and steps
    S(new T.Mesh(rbox(T, 7.6, P, 5.6, 0.12), cream), 0, P / 2, 0.2);
    for (let i = 0; i < 30; i++) {
      const a = i / 30,
        px = -3.8 + a * 7.6;
      S(
        new T.Mesh(new T.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), icing),
        px,
        P - 0.02,
        3.0,
      ).rotation.x = Math.PI / 2;
    }
    for (let k = 0; k < 3; k++)
      S(new T.Mesh(rbox(T, 2.2 - k * 0.25, 0.14, 0.55, 0.06), cream), 0, 0.07 + k * 0.12, 3.35 - k * 0.42);
    const Y = P; // base of the walls
    // the keep
    S(new T.Mesh(rbox(T, 5.2, 2.6, 3.4, 0.1), wallM(4.3, 4.3)), 0, Y + 1.3, 0);
    S(new T.Mesh(rbox(T, 5.5, 0.2, 3.7, 0.08), cream), 0, Y + 2.64, 0);
    S(new T.Mesh(rbox(T, 5.4, 0.18, 3.6, 0.07), cream), 0, Y + 0.09, 0);
    // icing drips under the cornice (front + sides)
    const drip = (px, pz, len, ry) => {
      const d = S(new T.Mesh(new T.CapsuleGeometry(0.075, len, 4, 10), icing), px, Y + 2.56 - len / 2, pz);
      d.rotation.y = ry || 0;
      return d;
    };
    for (let i = 0; i < 22; i++) drip(-2.6 + i * (5.2 / 21), 1.74, 0.12 + (((i * 37) % 7) / 7) * 0.38);
    for (const sx of [-1, 1])
      for (let i = 0; i < 12; i++) drip(sx * 2.64, -1.6 + i * (3.2 / 11), 0.1 + (((i * 29) % 5) / 5) * 0.3);
    // merlons with icing caps
    for (let i = -2; i <= 2; i++) {
      S(new T.Mesh(rbox(T, 0.62, 0.5, 0.5, 0.08), wallM(0.6, 0.5)), i * 1.12, Y + 2.98, 1.52);
      S(new T.Mesh(rbox(T, 0.7, 0.1, 0.58, 0.05), icing), i * 1.12, Y + 3.25, 1.52);
    }
    // arched door: chocolate door, cream frame, gold knob, heart window above
    const arch = (w, h) => {
      const s = new T.Shape();
      s.moveTo(-w / 2, 0);
      s.lineTo(-w / 2, h - w / 2);
      s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true);
      s.lineTo(w / 2, 0);
      s.lineTo(-w / 2, 0);
      return s;
    };
    const ex = (sh, d, bev) =>
      new T.ExtrudeGeometry(sh, {
        depth: d,
        bevelEnabled: true,
        bevelSize: bev,
        bevelThickness: bev,
        bevelSegments: 3,
        curveSegments: 24,
      });
    S(new T.Mesh(ex(arch(1.6, 2.0), 0.08, 0.06), cream), 0, Y, 1.66);
    {
      const wt = woodTex(T);
      wt.wrapS = wt.wrapT = T.RepeatWrapping;
      wt.repeat.set(0.8, 0.57);
      wt.offset.set(0.5, 0);
      S(
        new T.Mesh(ex(arch(1.25, 1.75), 0.1, 0.03), [
          toy('#ffffff', { map: wt, roughness: 0.55, clearcoat: 0.1 }),
          choc,
        ]),
        0,
        Y,
        1.72,
      );
    }
    for (const sx of [-1, 1]) {
      S(
        new T.Mesh(
          new T.SphereGeometry(0.16, 14, 10),
          toy('#ffd447', { roughness: 0.1, clearcoat: 1, emissive: '#ffb84a', emissiveIntensity: 0.35 }),
        ),
        sx * 1.0,
        Y + 1.85,
        1.86,
      );
      S(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.3), gold), sx * 1.0, Y + 1.62, 1.86);
    }
    for (let k = 1; k < 4; k++)
      S(new T.Mesh(new T.BoxGeometry(0.035, 1.3, 0.02), toy('#5e3520')), -0.62 + k * 0.31, Y + 0.7, 1.86);
    S(new T.Mesh(new T.SphereGeometry(0.07, 12, 10), gold), 0.36, Y + 0.8, 1.88);
    const heart = new T.Shape();
    heart.moveTo(0, -0.32);
    heart.bezierCurveTo(-0.5, 0.02, -0.36, 0.38, 0, 0.18);
    heart.bezierCurveTo(0.36, 0.38, 0.5, 0.02, 0, -0.32);
    S(new T.Mesh(ex(heart, 0.06, 0.04), cream), 0, Y + 2.25, 1.68).scale.setScalar(1.25);
    const hw = S(
      new T.Mesh(ex(heart, 0.05, 0.02), toy('#ff8fc4', { roughness: 0.15, clearcoat: 1, emissive: '#000000' })),
      0,
      Y + 2.25,
      1.73,
    );
    (g.userData.win = g.userData.win || []).push(hw);
    // two arched windows with frames and sills
    for (const sx of [-1, 1]) {
      S(new T.Mesh(ex(arch(0.82, 1.15), 0.06, 0.05), cream), sx * 1.55, Y + 1.0, 1.66);
      const st = stainTex(T);
      st.wrapS = st.wrapT = T.RepeatWrapping;
      st.repeat.set(1 / 0.62, 1 / 0.95);
      st.offset.set(0.5, 0);
      const wm = S(
        new T.Mesh(
          ex(arch(0.62, 0.95), 0.06, 0.02),
          toy('#ffffff', { map: st, emissiveMap: st, emissive: '#000000', roughness: 0.1, clearcoat: 1 }),
        ),
        sx * 1.55,
        Y + 1.1,
        1.7,
      );
      S(new T.Mesh(rbox(T, 0.92, 0.2, 0.28, 0.05), toy('#ff8dc1')), sx * 1.55, Y + 0.8, 1.86);
      for (let k = 0; k < 6; k++)
        S(
          new T.Mesh(
            new T.SphereGeometry(0.08, 10, 8),
            toy(['#ffffff', '#ffd447', '#ff5fa2', '#9be37a', '#c58cff', '#7ec8ff'][k]),
          ),
          sx * 1.55 - 0.36 + k * 0.145,
          Y + 0.94,
          1.88 + (k % 2) * 0.04,
        );
      g.userData.win.push(wm);
      S(new T.Mesh(new T.BoxGeometry(0.04, 0.9, 0.03), cream), sx * 1.55, Y + 1.5, 1.8);
      S(new T.Mesh(rbox(T, 0.95, 0.09, 0.22, 0.04), cream), sx * 1.55, Y + 0.98, 1.78);
    }
    // gumdrop + candy trim string along the cornice
    for (let i = 0; i < 16; i++)
      S(
        new T.Mesh(
          new T.SphereGeometry(0.1, 10, 8),
          toy(['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff'][i % 5]),
        ),
        -2.5 + i * (5 / 15),
        Y + 2.38 - Math.sin((i / 15) * Math.PI) * 0.06,
        1.76,
      );
    // towers: brick body, cream rings, overhanging gallery, flared roof with an icing rim + drips, gold tip and pennant
    const flare = (r, h) => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16,
          rr = r * (1 - t) * (1 - 0.32 * Math.sin(t * Math.PI) * (1 - t)) + 0.02;
        pts.push(new T.Vector2(Math.max(0.02, rr), t * h));
      }
      return new T.LatheGeometry(pts, 32);
    };
    const tower = (px, pz, h, r, roof) => {
      S(
        new T.Mesh(new T.CylinderGeometry(r, r * 1.06, h, 32), wallM(Math.max(2, Math.round(r * 5)), h * 1.6)),
        px,
        Y + h / 2,
        pz,
      );
      S(new T.Mesh(new T.TorusGeometry(r * 1.05, 0.07, 8, 32), cream), px, Y + 0.1, pz).rotation.x = Math.PI / 2;
      S(new T.Mesh(new T.CylinderGeometry(r * 1.2, r * 1.04, 0.32, 32), cream), px, Y + h + 0.08, pz);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2,
          d = S(
            new T.Mesh(new T.CapsuleGeometry(0.06, 0.06 + (((i * 31) % 5) / 5) * 0.22, 4, 8), icing),
            px + Math.cos(a) * r * 1.16,
            Y + h - 0.14,
            pz + Math.sin(a) * r * 1.16,
          );
      }
      S(new T.Mesh(flare(r * 1.42, r * 2.7), rm(roof, r)), px, Y + h + 0.24, pz);
      S(new T.Mesh(new T.TorusGeometry(r * 1.005, 0.035, 8, 40), gold), px, Y + h * 0.4, pz).rotation.x = Math.PI / 2;
      S(new T.Mesh(new T.TorusGeometry(r * 1.005, 0.035, 8, 40), gold), px, Y + h * 0.4 + 0.12, pz).rotation.x =
        Math.PI / 2;
      S(new T.Mesh(new T.TorusGeometry(r * 1.38, 0.1, 10, 36), icing), px, Y + h + 0.26, pz).rotation.x = Math.PI / 2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2;
        S(
          new T.Mesh(new T.CapsuleGeometry(0.07, 0.08 + (((i * 17) % 4) / 4) * 0.16, 4, 8), icing),
          px + Math.cos(a) * r * 1.38,
          Y + h + 0.14,
          pz + Math.sin(a) * r * 1.38,
        );
      }
      S(new T.Mesh(new T.SphereGeometry(0.14, 14, 10), gold), px, Y + h + 0.24 + r * 2.7, pz);
      S(new T.Mesh(new T.ConeGeometry(0.06, 0.3, 12), gold), px, Y + h + 0.4 + r * 2.7, pz);
      S(new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.7), M('#ffffff')), px, Y + h + 0.55 + r * 2.7, pz);
      const pg = new T.PlaneGeometry(0.62, 0.3, 8, 1),
        pp = pg.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const u = (pp.getX(i) + 0.31) / 0.62;
        pp.setY(i, pp.getY(i) * (1 - u * 0.7));
        pp.setZ(i, Math.sin(u * 3.2) * 0.06);
      }
      pg.computeVertexNormals();
      S(new T.Mesh(pg, toy('#ff5fa2', { side: 2 })), px + 0.32, Y + h + 0.78 + r * 2.7, pz);
      // a narrow arched window slit facing the front
      const s2 = stainTex(T);
      s2.wrapS = s2.wrapT = T.RepeatWrapping;
      s2.repeat.set(1 / 0.24, 1 / 0.55);
      s2.offset.set(0.5, 0);
      const sl = S(
        new T.Mesh(
          ex(arch(0.24, 0.55), 0.04, 0.02),
          toy('#ffffff', { map: s2, emissiveMap: s2, emissive: '#000000', roughness: 0.1, clearcoat: 1 }),
        ),
        px,
        Y + h * 0.62,
        pz + r * 1.0,
      );
      g.userData.win.push(sl);
      S(new T.Mesh(ex(arch(0.36, 0.66), 0.03, 0.03), cream), px, Y + h * 0.62 - 0.06, pz + r * 0.97);
    };
    // rose window on the tall tower, gumball lamps on the plinth corners, cotton-candy bushes
    {
      const rw = S(
        new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.06, 40), [
          cream,
          toy('#ffffff', {
            map: stainTex(T, 1),
            emissiveMap: stainTex(T, 1),
            emissive: '#000000',
            roughness: 0.1,
            clearcoat: 1,
          }),
          cream,
        ]),
        0,
        Y + 4.15,
        -1.2 + 1.03,
      );
      rw.rotation.x = Math.PI / 2;
      g.userData.win.push(rw);
      S(new T.Mesh(new T.TorusGeometry(0.53, 0.07, 10, 40), cream), 0, Y + 4.15, -1.2 + 1.06);
    }
    for (const [lx, lz] of [
      [-3.5, 2.75],
      [3.5, 2.75],
      [-3.5, -1.9],
      [3.5, -1.9],
    ]) {
      S(new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 1.3, 12), cream), lx, P + 0.65, lz);
      S(new T.Mesh(new T.TorusGeometry(0.12, 0.035, 8, 20), gold), lx, P + 1.3, lz).rotation.x = Math.PI / 2;
      const bl = S(
        new T.Mesh(
          new T.SphereGeometry(0.24, 18, 14),
          toy('#ffe9f4', { roughness: 0.08, clearcoat: 1, emissive: '#ffb3d6', emissiveIntensity: 0.5 }),
        ),
        lx,
        P + 1.52,
        lz,
      );
      bl.castShadow = false;
    }
    for (const [bx, bz, c] of [
      [-3.45, 0.5, '#ffb3d9'],
      [-3.4, -0.6, '#d9c8ff'],
      [3.45, 0.5, '#bfe8ff'],
      [3.4, -0.6, '#ffb3d9'],
    ])
      for (let k = 0; k < 4; k++)
        S(
          new T.Mesh(new T.SphereGeometry(0.26 + (k % 2) * 0.06, 14, 10), toy(c, { roughness: 0.9, clearcoat: 0 })),
          bx + (k % 2) * 0.12,
          P + 0.22 + (k > 1 ? 0.2 : 0),
          bz + (k - 1.5) * 0.22,
        );
    tower(-2.6, -0.8, 4.2, 0.85, roofA);
    tower(2.6, -0.8, 4.2, 0.85, roofA);
    tower(0, -1.2, 5.6, 1.05, roofA);
    tower(-2.6, 1.4, 3.2, 0.65, roofB);
    tower(2.6, 1.4, 3.2, 0.65, roofB);
    // peppermint shields on the front towers + candy-cane gate posts by the steps
    for (const sx of [-1, 1]) {
      const pm = cvs(T, 128, 128, q => {
        q.fillStyle = '#fff';
        q.beginPath();
        q.arc(64, 64, 62, 0, 7);
        q.fill();
        q.fillStyle = '#ef3d5a';
        for (let k = 0; k < 8; k++) {
          q.beginPath();
          q.moveTo(64, 64);
          q.arc(64, 64, 62, (k * Math.PI) / 4, (k * Math.PI) / 4 + Math.PI / 8);
          q.fill();
        }
      });
      const pd = S(
        new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.08, 32), [
          toy('#ffffff'),
          toy('#ffffff', { map: pm }),
          toy('#ffffff', { map: pm }),
        ]),
        sx * 2.6,
        Y + 2.1,
        1.4 + 0.66,
      );
      pd.rotation.x = Math.PI / 2;
      const cn = cane(T, 1.5, '#ef3d5a');
      cn.position.set(sx * 1.25, 0.2, 3.15);
      cn.rotation.y = sx > 0 ? Math.PI : 0;
      g.add(cn);
    }
    /* party lights for the winner (same as /p4, raised onto the plinth) */
    const bulbs = [];
    for (let i = 0; i < 22; i++) {
      const a = i / 22,
        m = new T.Mesh(
          new T.SphereGeometry(0.2, 12, 10),
          new T.MeshBasicMaterial({
            color: ['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff'][i % 5],
            toneMapped: false,
          }),
        );
      m.position.set(-2.6 + a * 5.2, Y + 2.72 + Math.sin(a * Math.PI) * 0.25, 1.86);
      m.visible = false;
      g.add(m);
      bulbs.push(m);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2,
        m = new T.Mesh(
          new T.SphereGeometry(0.17, 10, 8),
          new T.MeshBasicMaterial({
            color: ['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff'][i % 5],
            toneMapped: false,
          }),
        );
      m.position.set(Math.cos(a) * 1.3, Y + 5.6 + 0.1, -1.2 + Math.sin(a) * 1.3);
      m.visible = false;
      g.add(m);
      bulbs.push(m);
    }
    const beams = [];
    [
      ['#ff7fc0', -0.5],
      ['#ffe27a', 0],
      ['#9fd8ff', 0.5],
    ].forEach(([c, a], i) => {
      const geo = new T.CylinderGeometry(0.5, 2.2, 22, 24, 1, true);
      geo.translate(0, 11, 0);
      const m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.26,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: 2,
          toneMapped: false,
        }),
      );
      m.position.set((i - 1) * 2.6, 3, -0.8);
      m.rotation.z = a;
      m.userData.a0 = a;
      m.visible = false;
      g.add(m);
      beams.push(m);
    });
    const glowS = new T.Mesh(
      new T.SphereGeometry(0.55, 20, 16),
      new T.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.9, toneMapped: false }),
    );
    glowS.position.set(0, Y + 5.6 + 0.24 + 1.05 * 2.7 + 0.9, -1.2);
    glowS.visible = false;
    g.add(glowS);
    const halo = new T.Mesh(
      new T.SphereGeometry(1.1, 20, 16),
      new T.MeshBasicMaterial({
        color: '#ffd447',
        transparent: true,
        opacity: 0.3,
        blending: T.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    halo.position.copy(glowS.position);
    halo.visible = false;
    g.add(halo);
    g.userData.beams = beams;
    g.userData.glow = [glowS, halo];
    g.userData.bulbs = bulbs;
    return g;
  }
  function castle(T, sc, x, z, toy, M) {
    const g = new T.Group();
    g.position.set(x, 0.15, z);
    sc.add(g);
    const S = (m, px, py, pz) => {
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    S(new T.Mesh(rbox(T, 5.2, 2.6, 3.4, 0.2), toy('#ffd3e8')), 0, 1.3, 0);
    for (let i = -2; i <= 2; i++) S(new T.Mesh(rbox(T, 0.7, 0.5, 0.7, 0.08), toy('#ffd3e8')), i * 1.1, 2.85, 1.35);
    const tower = (px, pz, h, r, roof) => {
      S(new T.Mesh(new T.CylinderGeometry(r, r * 1.05, h, 28), toy('#ffc2dd')), px, h / 2, pz);
      S(new T.Mesh(new T.ConeGeometry(r * 1.35, r * 2.6, 28), toy(roof)), px, h + r * 1.3, pz);
      S(new T.Mesh(new T.SphereGeometry(0.16, 12, 10), toy('#ffd447')), px, h + r * 2.65, pz);
      const flag = new T.Mesh(new T.PlaneGeometry(0.6, 0.36), M('#ff5fa2', { side: 2 }));
      S(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.8), M('#ffffff')), px, h + r * 2.9, pz);
      S(flag, px + 0.3, h + r * 2.9 + 0.22, pz);
    };
    tower(-2.6, -0.8, 4.2, 0.85, '#8E4CC9');
    tower(2.6, -0.8, 4.2, 0.85, '#2F7FDB');
    tower(0, -1.2, 5.6, 1.05, '#E8333C');
    tower(-2.6, 1.4, 3.2, 0.65, '#F48A1F');
    tower(2.6, 1.4, 3.2, 0.65, '#2EA94E');
    S(new T.Mesh(rbox(T, 1.3, 1.7, 0.2, 0.5), toy('#c98a4b')), 0, 0.85, 1.72);
    for (let i = 0; i < 14; i++)
      S(
        new T.Mesh(
          new T.SphereGeometry(0.13, 10, 8),
          toy(['#E8333C', '#2F7FDB', '#F7C52A', '#2EA94E', '#8E4CC9'][i % 5]),
        ),
        -2.4 + i * 0.37,
        2.35,
        1.72,
      );
    for (let k = 0; k < 2; k++) {
      const w = new T.Mesh(rbox(T, 0.8, 1, 0.1, 0.35), M('#7ec8ff', { roughness: 0.2, metalness: 0.1 }));
      S(w, (k ? 1 : -1) * 1.5, 1.6, 1.72);
      (g.userData.win = g.userData.win || []).push(w);
    }
    /* party lights that switch on for the winner */
    const bulbs = [];
    for (let i = 0; i < 22; i++) {
      const a = i / 22,
        m = new T.Mesh(
          new T.SphereGeometry(0.12, 10, 8),
          new T.MeshBasicMaterial({
            color: ['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff'][i % 5],
            toneMapped: false,
          }),
        );
      m.position.set(-2.6 + a * 5.2, 2.72 + Math.sin(a * Math.PI) * 0.25, 1.8);
      m.visible = false;
      g.add(m);
      bulbs.push(m);
    }
    /* bigger bulbs, a ring of lights round the tall tower, light beams and a glowing star so the win shows in daylight */
    bulbs.forEach(m => (m.geometry = new T.SphereGeometry(0.2, 12, 10)));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2,
        m = new T.Mesh(
          new T.SphereGeometry(0.17, 10, 8),
          new T.MeshBasicMaterial({
            color: ['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff'][i % 5],
            toneMapped: false,
          }),
        );
      m.position.set(Math.cos(a) * 1.12, 5.6, -1.2 + Math.sin(a) * 1.12);
      m.visible = false;
      g.add(m);
      bulbs.push(m);
    }
    const beams = [];
    [
      ['#ff7fc0', -0.5],
      ['#ffe27a', 0],
      ['#9fd8ff', 0.5],
    ].forEach(([c, a], i) => {
      const geo = new T.CylinderGeometry(0.5, 2.2, 22, 24, 1, true);
      geo.translate(0, 11, 0);
      const m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.26,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: 2,
          toneMapped: false,
        }),
      );
      m.position.set((i - 1) * 2.6, 3, -0.8);
      m.rotation.z = a;
      m.userData.a0 = a;
      m.visible = false;
      g.add(m);
      beams.push(m);
    });
    const glowS = new T.Mesh(
      new T.SphereGeometry(0.55, 20, 16),
      new T.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.9, toneMapped: false }),
    );
    glowS.position.set(0, 5.6 + 1.05 * 2.65 + 0.25, -1.2);
    glowS.visible = false;
    g.add(glowS);
    const halo = new T.Mesh(
      new T.SphereGeometry(1.1, 20, 16),
      new T.MeshBasicMaterial({
        color: '#ffd447',
        transparent: true,
        opacity: 0.3,
        blending: T.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    halo.position.copy(glowS.position);
    halo.visible = false;
    g.add(halo);
    g.userData.beams = beams;
    g.userData.glow = [glowS, halo];
    g.userData.bulbs = bulbs;
    return g;
  }
  function props(T, toy, M, tm) {
    const put = (g, m, x, y, z) => {
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const sph = r => new T.SphereGeometry(r, 18, 14);
    /*
     * every candy piece built like the real candy, cartoon style (sugar coat, pleated liners, piped
     * swirls, fluffy floss, twisted wrappers)
     */
    const CO = !/[?&]candy=0\b/.test(location.search);
    let sugarB0 = null;
    const sugarBump = () =>
      sugarB0 ||
      (sugarB0 = (() => {
        let sd = 7;
        const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const x = cvs(T, 256, 256, q => {
          q.fillStyle = '#7a7a7a';
          q.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 1400; i++) {
            const v = rn() < 0.55 ? 235 : 40,
              s = 1.5 + rn() * 2.5,
              px = rn() * 256,
              py = rn() * 256;
            q.fillStyle = `rgb(${v},${v},${v})`;
            q.save();
            q.translate(px, py);
            q.rotate(rn() * 3);
            q.fillRect(-s / 2, -s / 2, s, s);
            q.restore();
          }
        });
        x.colorSpace = T.NoColorSpace;
        x.wrapS = x.wrapT = T.RepeatWrapping;
        x.repeat.set(2, 2);
        return x;
      })());
    const sugar = (c, o) =>
      toy(
        c,
        Object.assign(
          {
            roughness: 0.5,
            clearcoat: 0.25,
            clearcoatRoughness: 0.5,
            bumpMap: sugarBump(),
            bumpScale: 1.1,
            sheen: 0.7,
            sheenColor: new T.Color('#ffffff'),
            sheenRoughness: 0.35,
          },
          o || {},
        ),
      );
    const gummy = (c, o) =>
      toy(
        c,
        Object.assign(
          {
            roughness: 0.12,
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            emissive: c,
            emissiveIntensity: 0.16,
            sheen: 0.4,
            sheenColor: new T.Color('#ffffff'),
          },
          o || {},
        ),
      );
    const floss = c =>
      new T.MeshPhysicalMaterial({
        color: c,
        roughness: 0.95,
        sheen: 1,
        sheenColor: new T.Color('#ffffff'),
        sheenRoughness: 0.6,
        envMapIntensity: 0.4,
      });
    const lathe = (pts, seg) =>
      new T.LatheGeometry(
        pts.map(([x, y]) => new T.Vector2(x, y)),
        seg || 36,
      );
    const fluff = (r, seed, det) => {
      const g = new T.SphereGeometry(r, det || 34, Math.round((det || 34) * 0.7)),
        p = g.attributes.position,
        v = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).normalize();
        const n =
          Math.sin(v.x * 6 + seed) * Math.sin(v.y * 7 + seed * 2.1) * Math.sin(v.z * 6 + seed * 3.3) * 0.55 +
          Math.sin(v.x * 15 + seed) * Math.sin(v.y * 13 + seed) * Math.sin(v.z * 16 + seed * 1.7) * 0.28;
        const k = r * (1 + 0.17 * n);
        p.setXYZ(i, v.x * k, v.y * k, v.z * k);
      }
      g.computeVertexNormals();
      return g;
    };
    const taperTube = (pts, seg, rad, f, closed) => {
      const cur = new T.CatmullRomCurve3(pts, !!closed),
        RS = 14,
        g = new T.TubeGeometry(cur, seg, rad, RS, !!closed),
        p = g.attributes.position,
        v = new T.Vector3(),
        c = new T.Vector3();
      for (let i = 0; i <= seg; i++) {
        cur.getPointAt(Math.min(1, i / seg), c);
        const k = f(i / seg);
        for (let j = 0; j <= RS; j++) {
          const ix = i * (RS + 1) + j;
          v.fromBufferAttribute(p, ix).sub(c).multiplyScalar(k).add(c);
          p.setXYZ(ix, v.x, v.y, v.z);
        }
      }
      g.computeVertexNormals();
      return g;
    };
    const stripeTex = (cols, n, diag) =>
      cvs(T, 256, 256, q => {
        const h = 256 / n;
        for (let i = -n; i < n * 2; i++) {
          q.fillStyle = cols[((i % cols.length) + cols.length) % cols.length];
          q.save();
          q.translate(0, i * h);
          if (diag) q.transform(1, diag, 0, 1, 0, 0);
          q.fillRect(-256, 0, 768, h + 1);
          q.restore();
        }
      });
    const sprinkles = (g, pts, cols, len) => {
      const geo = new T.CapsuleGeometry(0.028, len || 0.1, 3, 6);
      pts.forEach((p, i) => {
        const s = put(g, new T.Mesh(geo, toy(cols[i % cols.length], { roughness: 0.25 })), p[0], p[1], p[2]);
        s.rotation.set(Math.PI / 2 + (((i * 1.7) % 1) - 0.5), i * 2.3, i * 0.9);
      });
    };
    return {
      bears2(g) {
        /* real gummy bears: glossy see-through look, round tummy, little paws, snout, shiny eyes */
        [
          [-1.7, 0.6, 0.7, '#2EA94E'],
          [1.7, 0.6, 0.72, '#F7C52A'],
          [-0.8, 0.9, 0.6, '#F48A1F'],
          [0.9, 1, 0.58, '#f4f4f4'],
          [0, 0, 1.12, '#E8333C'],
          [-2.5, 1, 0.5, '#8E4CC9'],
          [2.5, 1, 0.5, '#FF5FA2'],
        ].forEach(([x, z, s, c]) => {
          const b = new T.Group();
          b.position.set(x, 0, z);
          b.scale.setScalar(s * 1.1);
          b.rotation.y = -x * 0.15;
          g.add(b);
          const m = gummy(c, { emissiveIntensity: 0.22, roughness: 0.08 }),
            lt = gummy(new T.Color(c).lerp(new T.Color('#ffffff'), 0.35).getStyle(), {
              emissiveIntensity: 0.25,
              roughness: 0.08,
            });
          put(b, new T.Mesh(sph(0.55), m), 0, 0.62, 0).scale.set(1, 1.15, 0.85);
          put(b, new T.Mesh(sph(0.33), lt), 0, 0.6, 0.3).scale.set(1, 1.15, 0.4);
          put(b, new T.Mesh(sph(0.42), m), 0, 1.42, 0);
          put(b, new T.Mesh(sph(0.15), lt), 0, 1.33, 0.36).scale.set(1.2, 0.9, 0.8);
          put(b, new T.Mesh(sph(0.045), M('#2a1010')), 0, 1.37, 0.48);
          for (const sx of [-1, 1]) {
            put(b, new T.Mesh(sph(0.16), m), sx * 0.3, 1.78, 0);
            put(b, new T.Mesh(sph(0.08), lt), sx * 0.3, 1.78, 0.1).scale.z = 0.5;
            const ar = put(b, new T.Mesh(sph(0.2), m), sx * 0.52, 0.9, 0.12);
            ar.scale.set(0.85, 1.25, 0.85);
            ar.rotation.z = sx * 0.5;
            put(b, new T.Mesh(sph(0.24), m), sx * 0.3, 0.18, 0.12).scale.set(1, 0.8, 1.2);
            put(b, new T.Mesh(sph(0.1), lt), sx * 0.3, 0.16, 0.38).scale.z = 0.4;
            put(b, new T.Mesh(sph(0.055), M('#1a0a0a', { roughness: 0.1 })), sx * 0.14, 1.52, 0.36);
            put(
              b,
              new T.Mesh(sph(0.018), M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 })),
              sx * 0.14 + 0.02,
              1.55,
              0.41,
            );
          }
        });
      },
      cupcake2(g, top, cup) {
        /* pleated paper liner, piped swirl of frosting, sprinkles and a cherry */
        const liner = new T.CylinderGeometry(0.74, 0.54, 0.82, 72, 1, true),
          lp = liner.attributes.position;
        for (let i = 0; i < lp.count; i++) {
          const x = lp.getX(i),
            z = lp.getZ(i),
            a = Math.atan2(z, x),
            k = 1 + 0.045 * Math.cos(a * 28);
          lp.setX(i, x * k);
          lp.setZ(i, z * k);
        }
        liner.computeVertexNormals();
        put(g, new T.Mesh(liner, toy(cup, { side: 2, roughness: 0.55, clearcoat: 0.1 })), 0, 0.41, 0);
        put(g, new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.05, 28), toy(cup)), 0, 0.03, 0);
        put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.72, 0.74, 0.14, 40), toy('#b77a45', { roughness: 0.7, clearcoat: 0 })),
          0,
          0.84,
          0,
        );
        const sw = [];
        for (let i = 0; i <= 90; i++) {
          const t = i / 90,
            a = t * Math.PI * 2 * 3.1,
            r = 0.6 * (1 - t) + 0.04;
          sw.push(new T.Vector3(Math.cos(a) * r, 0.98 + t * 0.95 + Math.sin(t * Math.PI) * 0.04, Math.sin(a) * r));
        }
        put(
          g,
          new T.Mesh(
            taperTube(sw, 150, 0.25, t => (1 - t * 0.62) * (1 + 0.1 * Math.sin(t * 160))),
            toy(top, { roughness: 0.28, clearcoat: 0.55 }),
          ),
          0,
          0,
          0,
        );
        const sp = [];
        for (let i = 0; i < 26; i++) {
          const t = ((i * 0.37) % 0.8) + 0.05,
            a = t * Math.PI * 2 * 3.1 + (i % 2) * 0.5,
            r = 0.6 * (1 - t) + 0.04 + 0.2 * (1 - t * 0.6);
          sp.push([Math.cos(a) * r, 0.98 + t * 0.95 + 0.12, Math.sin(a) * r]);
        }
        sprinkles(g, sp, ['#2F7FDB', '#F7C52A', '#2EA94E', '#E8333C', '#ffffff', '#FF5FA2']);
        put(g, new T.Mesh(sph(0.19), gummy('#E8333C')), 0, 2.08, 0);
        const st = put(
          g,
          new T.Mesh(
            taperTube(
              [new T.Vector3(0, 2.2, 0), new T.Vector3(0.05, 2.4, 0), new T.Vector3(0.16, 2.52, 0)],
              10,
              0.022,
              t => 1,
            ),
            M('#5a8a2e'),
          ),
          0,
          0,
          0,
        );
      },
      donut2(g) {
        /* golden ring, drippy pink icing on top, sprinkles all over the icing */
        const dough = new T.TorusGeometry(0.75, 0.38, 28, 56);
        dough.rotateX(-Math.PI / 2);
        const dtx = cvs(T, 32, 256, (q, Wd, H) => {
          const gg = q.createLinearGradient(0, 0, 0, H);
          gg.addColorStop(0, '#f6dca6');
          gg.addColorStop(0.1, '#e2a24c');
          gg.addColorStop(0.5, '#c98232');
          gg.addColorStop(0.9, '#e2a24c');
          gg.addColorStop(1, '#f6dca6');
          q.fillStyle = gg;
          q.fillRect(0, 0, Wd, H);
        });
        put(
          g,
          new T.Mesh(dough, toy('#ffffff', { map: dtx, roughness: 0.6, clearcoat: 0.05 })),
          0,
          0.38,
          0,
        ); /* pale fried band */
        const ic = new T.TorusGeometry(0.75, 0.395, 28, 96);
        ic.rotateX(-Math.PI / 2);
        const p = ic.attributes.position,
          v = new T.Vector3();
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          const a = Math.atan2(v.z, v.x),
            rr = Math.hypot(v.x, v.z),
            outer = rr > 0.75,
            thr = outer
              ? -0.02 + 0.09 * Math.sin(a * 7) + 0.05 * Math.sin(a * 13 + 1) - Math.max(0, Math.sin(a * 5 + 0.3)) * 0.14
              : 0.12 + 0.04 * Math.sin(a * 9);
          if (v.y < thr) {
            const cx = Math.cos(a) * 0.75,
              cz = Math.sin(a) * 0.75,
              ox = v.x - cx,
              oz = v.z - cz;
            p.setXYZ(i, cx + ox * 0.85, Math.max(v.y, thr - 0.05) * 0.9, cz + oz * 0.85);
          }
        }
        ic.computeVertexNormals();
        put(g, new T.Mesh(ic, toy('#ff8dc1', { roughness: 0.18, clearcoat: 0.8 })), 0, 0.38, 0);
        const sp = [];
        for (let i = 0; i < 46; i++) {
          const a = i * 2.39996,
            r = 0.75 + (((i * 37) % 23) / 23 - 0.5) * 0.5,
            h = Math.sqrt(Math.max(0, 1 - ((r - 0.75) / 0.4) ** 2)) * 0.4;
          sp.push([Math.cos(a) * r, 0.38 + h + 0.015, Math.sin(a) * r]);
        }
        sprinkles(g, sp, ['#ffffff', '#2F7FDB', '#F7C52A', '#2EA94E', '#8E4CC9'], 0.09);
      },
      straws2(g) {
        /* sour straws: round tubes in rainbow bands, sanded with sour sugar, leaning in a bundle */
        [
          [-3.2, 2.4, -8],
          [-2.2, 3, 4],
          [-1.1, 2.2, -4],
          [0, 3.2, 6],
          [1.1, 2.6, -6],
          [2.2, 2.9, 3],
          [3.3, 2.1, -5],
        ].forEach(([x, h0, a], k) => {
          const h = h0 * 0.6,
            sets = [
              ['#E8333C', '#F7C52A', '#2EA94E', '#2F7FDB'],
              ['#FF5FA2', '#F48A1F', '#F7C52A', '#8E4CC9'],
              ['#2EA94E', '#2F7FDB', '#8E4CC9', '#E8333C'],
            ][k % 3];
          const s = new T.Group();
          s.position.set(x, 0, (k % 2) * 0.5);
          s.rotation.z = (a * Math.PI) / 180;
          g.add(s);
          for (let j = 0; j < 3; j++) {
            const tx = cvs(T, 64, 256, q =>
              sets.forEach((c, i) => {
                q.fillStyle = c;
                q.fillRect(i * 16, 0, 16, 256);
              }),
            );
            tx.wrapS = T.RepeatWrapping;
            tx.offset.x = j * 0.25;
            const tb = put(
              s,
              new T.Mesh(new T.CylinderGeometry(0.21, 0.21, h - j * 0.25, 28, 1), [
                sugar('#ffffff', { map: tx }),
                toy(sets[j], { roughness: 0.4 }),
                toy(sets[j], { roughness: 0.4 }),
              ]),
              (j - 1) * 0.4,
              (h - j * 0.25) / 2,
              (j % 2) * 0.18,
            );
            tb.rotation.z = (j - 1) * 0.08;
            const end = put(
              s,
              new T.Mesh(new T.RingGeometry(0.08, 0.2, 24), M('#ffffff')),
              (j - 1) * 0.4 - (Math.sin((j - 1) * 0.08) * (h - j * 0.25)) / 2,
              h - j * 0.25 + 0.002,
              (j % 2) * 0.18,
            );
            end.rotation.x = -Math.PI / 2;
          }
        });
      },
      gumdrops2(g) {
        /* real gumdrop shape: flat bottom, tapered dome, coarse sugar */
        const geo = lathe(
          [
            [0, 0],
            [0.33, 0],
            [0.355, 0.03],
            [0.35, 0.1],
            [0.31, 0.24],
            [0.24, 0.38],
            [0.15, 0.48],
            [0.06, 0.53],
            [0, 0.54],
          ],
          40,
        );
        [
          [-0.6, 0, '#E8333C'],
          [0.3, -0.3, '#F7C52A'],
          [0.8, 0.4, '#8E4CC9'],
          [-0.2, 0.6, '#2F7FDB'],
          [0.2, 0.1, '#F48A1F'],
        ].forEach(([x, z, c], i) => {
          const m = put(g, new T.Mesh(geo, sugar(c, { emissive: c, emissiveIntensity: 0.1 })), x, 0, z);
          m.scale.setScalar(1.25);
          m.rotation.y = i;
        });
      },
      gumball2(g) {
        /* machine: red base with a silver coin plate, glass globe of gumballs, chrome cap */
        put(
          g,
          new T.Mesh(
            lathe(
              [
                [0, 0],
                [0.72, 0],
                [0.74, 0.08],
                [0.6, 0.2],
                [0.52, 1.2],
                [0.6, 1.32],
                [0.66, 1.4],
                [0, 1.4],
              ],
              40,
            ),
            toy('#E8333C', { roughness: 0.2, clearcoat: 0.8 }),
          ),
          0,
          0,
          0,
        );
        put(
          g,
          new T.Mesh(rbox(T, 0.5, 0.5, 0.1, 0.06), toy('#d9dde6', { metalness: 0.9, roughness: 0.2 })),
          0,
          0.8,
          0.56,
        );
        put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.08, 20), toy('#b8bec9', { metalness: 0.9, roughness: 0.25 })),
          0,
          0.8,
          0.64,
        ).rotation.x = Math.PI / 2;
        put(g, new T.Mesh(rbox(T, 0.2, 0.1, 0.12, 0.03), M('#30343c')), 0, 0.45, 0.6);
        put(
          g,
          new T.Mesh(
            sph(1.05),
            new T.MeshPhysicalMaterial({
              color: 0xffffff,
              roughness: 0.05,
              transparent: true,
              opacity: 0.28,
              clearcoat: 1,
              depthWrite: false,
            }),
          ),
          0,
          2.4,
          0,
        );
        for (let i = 0; i < 30; i++) {
          const a = i * 2.4,
            r = 0.2 + (i % 4) * 0.19,
            y = 1.62 + Math.floor(i / 6) * 0.19;
          if (Math.hypot(r, y - 2.4) > 0.86) continue;
          put(
            g,
            new T.Mesh(
              sph(0.2),
              toy(['#E8333C', '#2F7FDB', '#F7C52A', '#2EA94E', '#FF5FA2', '#8E4CC9'][i % 6], {
                roughness: 0.15,
                clearcoat: 0.9,
              }),
            ),
            Math.cos(a) * r,
            y,
            Math.sin(a) * r,
          );
        }
        put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.42, 0.5, 0.18, 30), toy('#d9dde6', { metalness: 0.9, roughness: 0.2 })),
          0,
          3.42,
          0,
        );
        put(g, new T.Mesh(sph(0.16), toy('#E8333C', { roughness: 0.15, clearcoat: 0.9 })), 0, 3.58, 0);
      },
      bubble2(g) {
        /* ball lollipop with candy stripes swirling round it */
        const tx = stripeTex(['#ff6fb5', '#ffffff', '#ffd1e8', '#ffffff'], 10, 0.9);
        put(g, new T.Mesh(sph(0.6), toy('#ffffff', { map: tx, roughness: 0.12, clearcoat: 1 })), 0, 1.1, 0).rotation.z =
          0.3;
        put(g, new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.9, 10), M('#ffffff', { roughness: 0.6 })), 0, 0.45, 0);
      },
      lolly2(g, c) {
        /* swirl lollipop: raised white rope spiral on both faces, glossy, ribbon bow on the stick */
        put(g, new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 10), M('#ffffff', { roughness: 0.6 })), 0, 1.2, 0);
        const d = put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.22, 48), toy(c, { roughness: 0.12, clearcoat: 1 })),
          0,
          2.9,
          0,
        );
        d.rotation.x = Math.PI / 2;
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const t = i / 120,
            a = t * Math.PI * 2 * 3.6,
            r = 0.05 + t * 0.74;
          pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
        }
        const sg = taperTube(pts, 160, 0.085, t => 0.7 + t * 0.3);
        for (const sz of [1, -1]) {
          const m = put(g, new T.Mesh(sg, toy('#ffffff', { roughness: 0.1, clearcoat: 1 })), 0, 2.9, sz * 0.1);
          m.scale.z = 0.6;
        }
        put(
          g,
          new T.Mesh(new T.TorusGeometry(0.85, 0.06, 10, 60), toy('#ffffff', { roughness: 0.1, clearcoat: 1 })),
          0,
          2.9,
          0,
        );
        for (const sx of [-1, 1]) {
          const b = put(
            g,
            new T.Mesh(new T.ConeGeometry(0.14, 0.3, 12), toy('#FF5FA2', { roughness: 0.5 })),
            sx * 0.17,
            1.98,
            0.06,
          );
          b.rotation.z = (sx * Math.PI) / 2;
          b.scale.z = 0.35;
        }
        put(g, new T.Mesh(sph(0.07), toy('#FF5FA2', { roughness: 0.5 })), 0, 1.98, 0.07);
      },
      mallows2(g) {
        /* puffy marshmallows: soft rounded edges, a little barrel, dusted with powdered sugar */
        const geo = lathe(
          [
            [0, 0],
            [0.33, 0],
            [0.39, 0.015],
            [0.425, 0.06],
            [0.44, 0.16],
            [0.445, 0.31],
            [0.44, 0.46],
            [0.425, 0.56],
            [0.39, 0.605],
            [0.33, 0.62],
            [0, 0.62],
          ],
          44,
        );
        const pw = c =>
          new T.MeshPhysicalMaterial({
            color: c,
            roughness: 0.92,
            sheen: 1,
            sheenColor: new T.Color('#ffffff'),
            sheenRoughness: 0.5,
            bumpMap: sugarBump(),
            bumpScale: 0.15,
            envMapIntensity: 0.5,
          });
        [
          [-0.5, 0, 0],
          [0.4, 0.2, 0],
          [0, -0.5, 0.3],
          [0.1, 0.6, 0],
        ].forEach(([x, z, tilt], i) => {
          const m = put(g, new T.Mesh(geo, pw(i % 2 ? '#ffe3f1' : '#ffffff')), x, i === 3 ? 0.6 : 0, z);
          m.rotation.set(0, i, tilt);
        });
      },
      cottonTree2(g, c) {
        /* cotton candy on a paper stick: big fluffy floss cloud */
        put(g, new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.7, 10), M('#fff7ea', { roughness: 0.7 })), 0, 0.85, 0);
        {
          const ptx = stripeTex(['#ffffff', '#ff8dc1'], 8, 1.2);
          put(
            g,
            new T.Mesh(
              new T.CylinderGeometry(0.34, 0.06, 0.9, 24, 1, true),
              M('#ffffff', { map: ptx, roughness: 0.7, side: 2 }),
            ),
            0,
            1.05,
            0,
          );
        } /* paper cone */
        const mt = floss(c);
        [
          [0, 2.05, 0, 0.72],
          [-0.36, 1.8, 0.18, 0.5],
          [0.4, 1.85, -0.12, 0.52],
          [0.05, 2.5, -0.05, 0.5],
          [0.12, 1.6, 0.38, 0.42],
        ].forEach(([x, y, z, r], i) => put(g, new T.Mesh(fluff(r, i * 1.9 + c.length, 30), mt), x, y, z));
      },
      cottonHill2(g, c) {
        const mt = floss(c);
        for (let i = 0; i < 6; i++)
          put(
            g,
            new T.Mesh(fluff(1 - i * 0.1, i * 2.3, 26), mt),
            Math.sin(i * 2.1) * 0.8,
            0.3 + i * 0.35,
            Math.cos(i * 1.7) * 0.6,
          );
      },
      cottonMts2(g) {
        const peak = (cx, h, wd, cs, sd) => {
          for (let r = 0; r < 5; r++) {
            const n = Math.max(1, 5 - r),
              span = wd * (1 - r / 5);
            for (let i = 0; i < n; i++) {
              const x = cx - span / 2 + (n === 1 ? span / 2 : (i * span) / (n - 1));
              put(
                g,
                new T.Mesh(fluff(wd / 6.5 + 0.2 - r * 0.05, sd + r * 3 + i, 22), floss(cs[(i + r) % cs.length])),
                x,
                0.3 + (r * h) / 5,
                (i % 2) * 0.4 - 0.2,
              );
            }
          }
        };
        peak(-3.4, 2.6, 3.4, ['#FFB3D9', '#FFC9E6', '#FF9ECF'], 1);
        peak(2.6, 2.8, 3.6, ['#A9D8FF', '#C2E4FF', '#94CCF7'], 7);
        peak(-0.4, 3.8, 4.4, ['#FFC9E6', '#D3B8FF', '#FFB3D9', '#E3D3FF'], 13);
      },
      fondue2(g) {
        /* chocolate pool with dipped strawberries and a marshmallow on sticks */
        const pool = put(
          g,
          new T.Mesh(new T.CylinderGeometry(3.4, 3.6, 0.14, 48), M('#5e2c12', { roughness: 0.12, metalness: 0.05 })),
          0,
          0.2,
          0,
        );
        pool.scale.z = 0.55;
        const rim = put(g, new T.Mesh(new T.TorusGeometry(3.45, 0.16, 10, 60), toy('#c98a4b')), 0, 0.22, 0);
        rim.rotation.x = Math.PI / 2;
        rim.scale.y = 0.55;
        const seeds = cvs(T, 128, 128, q => {
          q.fillStyle = '#e0303a';
          q.fillRect(0, 0, 128, 128);
          q.fillStyle = '#ffe9a6';
          for (let i = 0; i < 60; i++) {
            q.beginPath();
            q.ellipse((i * 37 + (i >> 3) * 11) % 128, (i * 23) % 128, 2, 3.2, 0, 0, 7);
            q.fill();
          }
        });
        const berry = lathe(
          [
            [0, -0.42],
            [0.12, -0.36],
            [0.24, -0.2],
            [0.32, 0.0],
            [0.33, 0.12],
            [0.27, 0.24],
            [0.12, 0.3],
            [0, 0.3],
          ],
          28,
        );
        for (const [x, z, s] of [
          [-1.5, -0.2, 1],
          [1.8, -0.3, 0.9],
          [-0.4, 0.5, 0.85],
        ]) {
          const b = new T.Group();
          b.position.set(x, 0.58, z);
          b.rotation.z = 0.35;
          g.add(b);
          put(
            b,
            new T.Mesh(berry, toy('#ffffff', { map: seeds, roughness: 0.3, clearcoat: 0.7 })),
            0,
            0,
            0,
          ).scale.setScalar(s);
          const dip = put(
            b,
            new T.Mesh(
              lathe(
                [
                  [0, -0.43],
                  [0.125, -0.37],
                  [0.25, -0.2],
                  [0.335, -0.02],
                  [0.0, -0.02],
                ],
                28,
              ),
              M('#5e2c12', { roughness: 0.12 }),
            ),
            0,
            0,
            0,
          );
          dip.scale.setScalar(s * 1.02);
          for (let k = 0; k < 5; k++) {
            const lf = put(
              b,
              new T.Mesh(new T.ConeGeometry(0.08, 0.3, 6), M('#3faa4a', { roughness: 0.5 })),
              Math.cos(k * 1.26) * 0.12 * s,
              0.32 * s,
              Math.sin(k * 1.26) * 0.12 * s,
            );
            lf.rotation.set(Math.sin(k * 1.26) * 1.2, 0, -Math.cos(k * 1.26) * 1.2);
          }
          put(b, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2), M('#e2c08a')), 0, 0.85 * s, 0);
        }
        const mm = put(
          g,
          new T.Mesh(
            lathe(
              [
                [0, -0.25],
                [0.22, -0.25],
                [0.27, -0.2],
                [0.28, 0.2],
                [0.22, 0.25],
                [0, 0.25],
              ],
              28,
            ),
            new T.MeshPhysicalMaterial({
              color: '#fff7f0',
              roughness: 0.92,
              sheen: 1,
              sheenColor: new T.Color('#ffffff'),
            }),
          ),
          0.6,
          0.5,
          0.4,
        );
        mm.rotation.z = -0.4;
        put(g, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2), M('#e2c08a')), 0.85, 1, 0.4).rotation.z = -0.4;
      },
      iceSea2(g) {
        /* ice cream sea: scoops with the frilly scooped edge, sprinkles, a cherry, a waffle-cone boat */
        const sea = put(
          g,
          new T.Mesh(
            new T.CylinderGeometry(4.2, 4.4, 0.12, 56),
            new T.MeshPhysicalMaterial({ color: 0x8fd3ff, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }),
          ),
          0,
          0.2,
          0,
        );
        sea.scale.z = 0.5;
        sea.receiveShadow = true;
        const top = fluff(0.55, 3, 32),
          fr = new T.TorusGeometry(0.5, 0.12, 10, 72),
          fp = fr.attributes.position;
        for (let i = 0; i < fp.count; i++) {
          const x = fp.getX(i),
            y = fp.getY(i),
            a = Math.atan2(y, x),
            k = 1 + 0.09 * Math.sin(a * 16);
          fp.setX(i, x * k);
          fp.setY(i, y * k);
          fp.setZ(i, fp.getZ(i) + Math.sin(a * 16) * 0.05);
        }
        fr.computeVertexNormals();
        fr.rotateX(Math.PI / 2);
        for (const [x, z, c, i] of [
          [-2.2, 0, '#fff4de', 0],
          [-1.1, 0.5, '#ffc2d9', 1],
          [0, -0.3, '#a9d8ff', 2],
          [1.3, 0.3, '#c9f2d6', 3],
          [2.4, -0.2, '#ffc2d9', 4],
        ]) {
          const mt = toy(c, { roughness: 0.55, clearcoat: 0.15 });
          const s = put(g, new T.Mesh(top, mt), x, 0.45, z);
          s.scale.y = 0.82;
          put(g, new T.Mesh(fr, mt), x, 0.25, z);
          if (i === 1) put(g, new T.Mesh(sph(0.14), gummy('#E8333C')), x, 1.02, z);
          if (i === 3) {
            const sp = [];
            for (let k = 0; k < 14; k++) {
              const a = k * 2.4,
                r = 0.1 + (k % 4) * 0.1;
              sp.push([
                x + Math.cos(a) * r,
                0.45 + Math.sqrt(Math.max(0, 0.3 - r * r)) * 0.82 + 0.05,
                z + Math.sin(a) * r,
              ]);
            }
            sprinkles(g, sp, ['#E8333C', '#F7C52A', '#2F7FDB', '#ffffff']);
          }
          if (i === 4) {
            const dr = put(
              g,
              new T.Mesh(fluff(0.3, 9, 20), toy('#6b3216', { roughness: 0.15, clearcoat: 0.8 })),
              x,
              0.86,
              z,
            );
            dr.scale.set(1.3, 0.35, 1.3);
          }
        }
        const wf = waferTex(T);
        wf.wrapS = wf.wrapT = T.RepeatWrapping;
        wf.repeat.set(2, 2);
        const boat = new T.Group();
        boat.position.set(0.6, 0.3, -0.1);
        g.add(boat);
        put(
          boat,
          new T.Mesh(new T.ConeGeometry(0.5, 1.6, 24), toy('#ffffff', { map: wf, roughness: 0.6, clearcoat: 0 })),
          0,
          0.3,
          0,
        ).rotation.z = Math.PI / 2;
        put(boat, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.4), M('#fff')), 0, 1, 0);
        put(boat, new T.Mesh(new T.PlaneGeometry(0.7, 0.8), M('#ff8dc1', { side: 2 })), 0.35, 1.1, 0);
      },
      worms2(g) {
        /* gummy worms: two-tone, ribbed, sour sugar coat */
        [
          [-1, 0, '#F7C52A', '#E8333C'],
          [0.4, 0.6, '#2EA94E', '#F48A1F'],
          [1.4, -0.4, '#2F7FDB', '#FF5FA2'],
        ].forEach(([x, z, a, b], k) => {
          const pts = [];
          for (let i = 0; i <= 8; i++)
            pts.push(
              new T.Vector3(
                x + i * 0.22 - 0.9,
                0.2 + Math.abs(Math.sin(i * 0.8 + k)) * 0.25,
                z + Math.sin(i * 0.9 + k) * 0.3,
              ),
            );
          const tex = cvs(T, 256, 32, q => {
            const gr = q.createLinearGradient(0, 0, 256, 0);
            gr.addColorStop(0, a);
            gr.addColorStop(0.42, a);
            gr.addColorStop(0.58, b);
            gr.addColorStop(1, b);
            q.fillStyle = gr;
            q.fillRect(0, 0, 256, 32);
          });
          put(
            g,
            new T.Mesh(
              taperTube(
                pts,
                90,
                0.17,
                t =>
                  (t < 0.06 ? 0.55 + (t / 0.06) * 0.45 : t > 0.94 ? 0.55 + ((1 - t) / 0.06) * 0.45 : 1) *
                  (1 + 0.07 * Math.cos(t * 90)),
              ),
              gummy('#ffffff', { map: tex, emissive: '#000000', bumpMap: sugarBump(), bumpScale: 0.8, roughness: 0.3 }),
            ),
            0,
            0,
            0,
          );
        });
      },
      wrap2(g, c) {
        /* wrapped candy: striped glossy body, pinched twists, fanned crinkly wrapper ends */
        const tx = stripeTex([c, '#ffffff'], 8, 0);
        const b = put(g, new T.Mesh(sph(0.42), toy('#ffffff', { map: tx, roughness: 0.08, clearcoat: 1 })), 0, 0.42, 0);
        b.scale.set(0.9, 1.3, 0.9);
        b.rotation.z = Math.PI / 2;
        const fan = new T.CylinderGeometry(0.3, 0.06, 0.3, 64, 4, true),
          fp = fan.attributes.position;
        for (let i = 0; i < fp.count; i++) {
          const x = fp.getX(i),
            z = fp.getZ(i),
            y = fp.getY(i),
            a = Math.atan2(z, x),
            k = 1 + (0.1 * Math.sin(a * 9) * (y + 0.15)) / 0.3;
          fp.setX(i, x * k);
          fp.setZ(i, z * k);
        }
        fan.computeVertexNormals();
        for (const sx of [-1, 1]) {
          put(
            g,
            new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 0.14, 16), toy(c, { roughness: 0.1, clearcoat: 1 })),
            sx * 0.58,
            0.42,
            0,
          ).rotation.z = Math.PI / 2;
          const f = put(
            g,
            new T.Mesh(fan, toy(c, { side: 2, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.88 })),
            sx * 0.78,
            0.42,
            0,
          );
          f.rotation.z = (-sx * Math.PI) / 2;
        }
      },
      cupcake(g, top, cup) {
        if (CO) return this.cupcake2(g, top, cup);
        put(g, new T.Mesh(new T.CylinderGeometry(0.75, 0.55, 0.8, 20, 1, true), toy(cup, { side: 2 })), 0, 0.4, 0);
        put(g, new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.05, 20), toy(cup)), 0, 0.03, 0);
        [
          [0.82, 0.95],
          [0.64, 1.28],
          [0.42, 1.55],
        ].forEach(
          ([r, y]) =>
            (put(g, new T.Mesh(new T.TorusGeometry(r * 0.78, r * 0.32, 12, 26), toy(top)), 0, y, 0).rotation.x =
              Math.PI / 2),
        );
        put(g, new T.Mesh(sph(0.2), toy('#E8333C')), 0, 1.85, 0);
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4;
          put(
            g,
            new T.Mesh(
              new T.CapsuleGeometry(0.03, 0.1, 3, 6),
              toy(['#2F7FDB', '#F7C52A', '#2EA94E', '#E8333C'][i % 4]),
            ),
            Math.cos(a) * 0.5,
            1.2 + (i % 3) * 0.1,
            Math.sin(a) * 0.5,
          ).rotation.z = a;
        }
      },
      flowers(g) {
        for (let k = 0; k < 4; k++) {
          const x = (k % 2) * 0.9 - 0.45 + Math.sin(k * 3) * 0.2,
            z = k > 1 ? 0.6 : -0.3,
            c = ['#FF5FA2', '#8E4CC9', '#2F7FDB', '#F48A1F'][k];
          put(g, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.5), M('#3FAE5A')), x, 0.25, z);
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            put(g, new T.Mesh(sph(0.12), toy(c)), x + Math.cos(a) * 0.14, 0.52, z + Math.sin(a) * 0.14);
          }
          put(g, new T.Mesh(sph(0.09), toy('#ffd447')), x, 0.56, z);
        }
      },
      donut(g) {
        if (CO) return this.donut2(g);
        put(g, new T.Mesh(new T.TorusGeometry(0.75, 0.38, 20, 36), toy('#e2a24c')), 0, 0.4, 0).rotation.x = Math.PI / 2;
        const ic = put(g, new T.Mesh(new T.TorusGeometry(0.75, 0.34, 20, 36, Math.PI * 2), toy('#ff8dc1')), 0, 0.52, 0);
        ic.rotation.x = Math.PI / 2;
        ic.scale.z = 0.7;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 7;
          put(
            g,
            new T.Mesh(new T.CapsuleGeometry(0.03, 0.1, 3, 6), toy(['#fff', '#2F7FDB', '#F7C52A'][i % 3])),
            Math.cos(a) * 0.75,
            0.78,
            Math.sin(a) * 0.75,
          ).rotation.set(Math.PI / 2, 0, a);
        }
      },
      bears(g) {
        if (CO) return this.bears2(g);
        [
          [-1.7, 0.6, 0.7, '#2EA94E'],
          [1.7, 0.6, 0.72, '#F7C52A'],
          [-0.8, 0.9, 0.6, '#F48A1F'],
          [0.9, 1, 0.58, '#f4f4f4'],
          [0, 0, 1.12, '#E8333C'],
          [-2.5, 1, 0.5, '#8E4CC9'],
          [2.5, 1, 0.5, '#FF5FA2'],
        ].forEach(([x, z, s, c]) => {
          const b = new T.Group();
          b.position.set(x, 0, z);
          b.scale.setScalar(s * 1.1);
          b.rotation.y = -x * 0.15;
          g.add(b);
          const m = new T.MeshPhysicalMaterial({
            color: c,
            roughness: 0.15,
            transmission: 0,
            clearcoat: 0.8,
            clearcoatRoughness: 0.1,
            sheen: 0.3,
          });
          put(b, new T.Mesh(sph(0.55), m), 0, 0.62, 0).scale.set(1, 1.15, 0.85);
          put(b, new T.Mesh(sph(0.42), m), 0, 1.42, 0);
          for (const sx of [-1, 1]) {
            put(b, new T.Mesh(sph(0.16), m), sx * 0.3, 1.78, 0);
            put(b, new T.Mesh(sph(0.2), m), sx * 0.52, 0.85, 0.1);
            put(b, new T.Mesh(sph(0.24), m), sx * 0.3, 0.18, 0.12);
            put(b, new T.Mesh(sph(0.05), M('#2a1010')), sx * 0.13, 1.5, 0.37);
          }
          put(b, new T.Mesh(sph(0.12), m), 0, 1.35, 0.38);
        });
      },
      straws(g) {
        if (CO) return this.straws2(g);
        [
          [-3.2, 2.4, -8],
          [-2.2, 3, 4],
          [-1.1, 2.2, -4],
          [0, 3.2, 6],
          [1.1, 2.6, -6],
          [2.2, 2.9, 3],
          [3.3, 2.1, -5],
        ].forEach(([x, h0, a], k) => {
          const h = h0 * 0.6;
          const cols = [
            ['#E8333C', '#F7C52A', '#2EA94E', '#2F7FDB'],
            ['#FF5FA2', '#F48A1F', '#F7C52A', '#8E4CC9'],
            ['#2EA94E', '#2F7FDB', '#8E4CC9', '#E8333C'],
          ][k % 3];
          const s = new T.Group();
          s.position.set(x, 0, (k % 2) * 0.5);
          s.rotation.z = (a * Math.PI) / 180;
          g.add(s);
          cols.forEach((c, i) => {
            const m = put(s, new T.Mesh(new T.BoxGeometry(0.13, h, 0.5), toy(c)), -0.2 + i * 0.13, h / 2, 0);
          });
          put(s, new T.Mesh(new T.BoxGeometry(0.54, 0.05, 0.52), M('#ffffff', { roughness: 0.9 })), 0, h + 0.02, 0);
        });
      },
      cottonMts(g) {
        if (CO) return this.cottonMts2(g);
        const peak = (cx, h, wd, cs) => {
          for (let r = 0; r < 5; r++) {
            const n = Math.max(1, 5 - r),
              span = wd * (1 - r / 5);
            for (let i = 0; i < n; i++) {
              const x = cx - span / 2 + (n === 1 ? span / 2 : (i * span) / (n - 1));
              put(
                g,
                new T.Mesh(sph(wd / 6.5 + 0.2 - r * 0.05), M(cs[(i + r) % cs.length], { roughness: 0.9 })),
                x,
                0.3 + (r * h) / 5,
                (i % 2) * 0.4 - 0.2,
              );
            }
          }
        };
        peak(-3.4, 2.6, 3.4, ['#FFB3D9', '#FFC9E6', '#FF9ECF']);
        peak(2.6, 2.8, 3.6, ['#A9D8FF', '#C2E4FF', '#94CCF7']);
        peak(-0.4, 3.8, 4.4, ['#FFC9E6', '#D3B8FF', '#FFB3D9', '#E3D3FF']);
      },
      cottonHill(g, c) {
        if (CO) return this.cottonHill2(g, c);
        for (let i = 0; i < 6; i++)
          put(
            g,
            new T.Mesh(sph(1 - i * 0.1), M(c, { roughness: 0.95 })),
            Math.sin(i * 2.1) * 0.8,
            0.3 + i * 0.35,
            Math.cos(i * 1.7) * 0.6,
          );
      },
      fondue(g) {
        if (CO) return this.fondue2(g);
        const pool = put(
          g,
          new T.Mesh(new T.CylinderGeometry(3.4, 3.6, 0.14, 40), M('#6b3216', { roughness: 0.15, metalness: 0.05 })),
          0,
          0.2,
          0,
        );
        pool.scale.z = 0.55;
        put(g, new T.Mesh(new T.TorusGeometry(3.45, 0.16, 10, 50), toy('#c98a4b')), 0, 0.22, 0).rotation.x =
          Math.PI / 2;
        g.children[g.children.length - 1].scale.y = 0.55;
        for (const [x, z, c] of [
          [-1.5, -0.2, '#E8333C'],
          [0.6, 0.4, '#fff4de'],
          [1.8, -0.3, '#E8333C'],
        ]) {
          put(g, new T.Mesh(sph(0.38), toy(c)), x, 0.42, z);
          put(g, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2), M('#e2c08a')), x + 0.3, 0.9, z).rotation.z = -0.5;
        }
      },
      gumdrops(g) {
        if (CO) return this.gumdrops2(g);
        [
          [-0.6, 0, '#E8333C'],
          [0.3, -0.3, '#F7C52A'],
          [0.8, 0.4, '#8E4CC9'],
          [-0.2, 0.6, '#2F7FDB'],
          [0.2, 0.1, '#F48A1F'],
        ].forEach(([x, z, c]) => {
          const m = put(
            g,
            new T.Mesh(new T.SphereGeometry(0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), toy(c)),
            x,
            0,
            z,
          );
          m.scale.y = 1.3;
        });
      },
      gumball(g) {
        if (CO) return this.gumball2(g);
        put(g, new T.Mesh(new T.CylinderGeometry(0.5, 0.7, 1.4, 24), toy('#E8333C')), 0, 0.7, 0);
        put(
          g,
          new T.Mesh(
            sph(1.05),
            new T.MeshPhysicalMaterial({
              color: 0xffffff,
              roughness: 0.05,
              transmission: 0,
              clearcoat: 1,
              clearcoatRoughness: 0.04,
              transparent: true,
              opacity: 0.38,
              depthWrite: false,
            }),
          ),
          0,
          2.4,
          0,
        );
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4,
            r = 0.25 + (i % 4) * 0.17;
          put(
            g,
            new T.Mesh(sph(0.2), toy(['#E8333C', '#2F7FDB', '#F7C52A', '#2EA94E', '#FF5FA2', '#8E4CC9'][i % 6])),
            Math.cos(a) * r,
            1.75 + (i % 5) * 0.2,
            Math.sin(a) * r,
          );
        }
        put(g, new T.Mesh(sph(0.25), toy('#E8333C')), 0, 3.5, 0);
      },
      bubble(g) {
        if (CO) return this.bubble2(g);
        put(g, new T.Mesh(sph(0.6), toy('#ff8dc1', { roughness: 0.1 })), 0, 0.9, 0);
        put(g, new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.6), M('#ff6fb5')), 0, 0.3, 0);
      },
      cookieHouse(g) {
        /* a proper gingerbread cottage */ window.__cyCH = g;
        const gtex = cvs(T, 128, 128, q => {
          q.fillStyle = '#c47f43';
          q.fillRect(0, 0, 128, 128);
          for (let k = 0; k < 90; k++) {
            q.fillStyle = `rgba(${k % 2 ? 120 : 230},${k % 2 ? 70 : 170},${k % 2 ? 30 : 110},.25)`;
            q.beginPath();
            q.arc((k * 53) % 128, (k * 97) % 128, 1.5 + (k % 3), 0, 7);
            q.fill();
          }
        });
        gtex.wrapS = gtex.wrapT = T.RepeatWrapping;
        gtex.repeat.set(2, 2);
        const gbm = cvs(T, 128, 128, q => {
          q.fillStyle = '#b0b0b0';
          q.fillRect(0, 0, 128, 128);
          for (let k = 0; k < 160; k++) {
            q.fillStyle = k % 3 ? '#6a6a6a' : '#e8e8e8';
            q.beginPath();
            q.arc((k * 53 + (k >> 2)) % 128, (k * 97) % 128, 1 + (k % 3), 0, 7);
            q.fill();
          }
        });
        gbm.colorSpace = T.NoColorSpace;
        gbm.wrapS = gbm.wrapT = T.RepeatWrapping;
        gbm.repeat.set(2, 2);
        const gb = toy('#ffffff', { map: gtex, bumpMap: gbm, bumpScale: 3, roughness: 0.7, clearcoat: 0.05 }),
          /* baked dough */ ic = toy('#ffffff', { roughness: 0.28, clearcoat: 0.6 }),
          cr = toy('#fff4ea');
        put(g, new T.Mesh(rbox(T, 2.8, 1.7, 2.2, 0.1), gb), 0, 0.85, 0);
        const roof = new T.Shape();
        roof.moveTo(-1.85, 0);
        roof.lineTo(0, 1.45);
        roof.lineTo(1.85, 0);
        roof.lineTo(-1.85, 0);
        put(
          g,
          new T.Mesh(
            new T.ExtrudeGeometry(roof, {
              depth: 2.7,
              bevelEnabled: true,
              bevelSize: 0.06,
              bevelThickness: 0.06,
              bevelSegments: 2,
            }),
            gb,
          ),
          0,
          1.7,
          -1.35,
        );
        // thick icing snow on the roof slopes, with drips at the eaves
        {
          const th = Math.atan2(1.45, 1.85),
            N = 2 * 6 * 9,
            im = new T.InstancedMesh(
              new T.CylinderGeometry(0.13, 0.13, 0.05, 18),
              toy('#ffffff', { roughness: 0.2, clearcoat: 0.9 }),
              N,
            ),
            m4 = new T.Matrix4(),
            q4 = new T.Quaternion(),
            e = new T.Euler(),
            cl = new T.Color();
          let n = 0; /* candy-button roof tiles */
          for (const sx of [-1, 1])
            for (let r = 0; r < 6; r++)
              for (let c = 0; c < 9; c++) {
                const t = 0.14 + r * 0.13,
                  xx = sx * 1.85 * (1 - t),
                  yy = 1.7 + 1.45 * t + 0.1;
                e.set(0, 0, -sx * th);
                q4.setFromEuler(e);
                m4.compose(new T.Vector3(xx, yy, -1.2 + c * 0.3 + (r % 2) * 0.15 - 0.07), q4, new T.Vector3(1, 1, 1));
                im.setMatrixAt(n, m4);
                im.setColorAt(n, cl.set(['#ffc2d9', '#bfe8ff', '#fff0a8', '#d9c8ff', '#c9f2d6'][(r + c) % 5]));
                n++;
              }
          im.count = n;
          im.castShadow = true;
          g.add(im);
          put(g, new T.Mesh(new T.CapsuleGeometry(0.14, 2.7, 6, 12), ic), 0, 3.15, 0).rotation.x = Math.PI / 2;
          for (const zz of [1.38, -1.38])
            for (const sx of [-1, 1]) {
              const tb = put(g, new T.Mesh(new T.CapsuleGeometry(0.07, 2.3, 4, 10), ic), sx * 0.93, 2.44, zz);
              tb.rotation.z = sx * (Math.PI / 2 - th);
            }
          for (const zz of [1.12, -1.12])
            for (const xx of [1.4, -1.4]) put(g, new T.Mesh(new T.CapsuleGeometry(0.055, 1.5, 4, 8), ic), xx, 0.88, zz);
          for (const sx of [-1, 1])
            for (let k = 0; k < 2; k++)
              put(
                g,
                new T.Mesh(rbox(T, 0.16, 0.6, 0.05, 0.03), toy('#ff8dc1')),
                sx * (0.92 + (k ? 0.4 : -0.4)),
                1.05,
                1.15,
              );
          for (const sx of [-1, 1]) {
            put(g, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.1), M('#ffffff')), sx * 1.75, 0.55, 1.6);
            const lp = put(
              g,
              new T.Mesh(
                new T.SphereGeometry(0.26, 18, 14),
                toy(sx < 0 ? '#ff8dc1' : '#8fd3ff', { roughness: 0.15, clearcoat: 0.9 }),
              ),
              sx * 1.75,
              1.2,
              1.6,
            );
            lp.scale.z = 0.45;
          }
          for (let k = 0; k < 4; k++)
            put(
              g,
              new T.Mesh(
                new T.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
                toy(['#ff5fa2', '#9be37a', '#ffd447', '#c58cff'][k], { roughness: 0.15, clearcoat: 0.9 }),
              ),
              k % 2 ? 0.12 : -0.12,
              0,
              1.85 + k * 0.32,
            );
        }
        for (const sx of [-1, 1]) {
          const sl = put(g, new T.Mesh(rbox(T, 2.45, 0.1, 2.95, 0.05), ic), sx * 0.93, 2.4, 0);
          sl.rotation.z = -sx * Math.atan2(1.45, 1.85);
          for (let k = 0; k < 12; k++) {
            const ln = (((k * 31) % 5) / 5) * 0.22;
            put(
              g,
              new T.Mesh(new T.CapsuleGeometry(0.07, ln, 4, 8), ic),
              sx * 1.86,
              1.68 - ln / 2,
              -1.36 + k * (2.72 / 11),
            );
          }
        }
        // gumdrops along the ridge, a peppermint in the gable, door + windows with icing frames
        for (let k = 0; k < 7; k++) {
          const d = put(
            g,
            new T.Mesh(
              new T.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
              toy(['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff'][k % 5], { roughness: 0.15, clearcoat: 0.9 }),
            ),
            0,
            3.2,
            -1.3 + k * 0.43,
          );
        }
        const pm = cvs(T, 128, 128, q => {
          q.fillStyle = '#fff';
          q.beginPath();
          q.arc(64, 64, 62, 0, 7);
          q.fill();
          q.fillStyle = '#ef3d5a';
          for (let k = 0; k < 8; k++) {
            q.beginPath();
            q.moveTo(64, 64);
            q.arc(64, 64, 62, (k * Math.PI) / 4, (k * Math.PI) / 4 + Math.PI / 8);
            q.fill();
          }
        });
        put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.07, 28), [
            toy('#ffffff'),
            toy('#ffffff', { map: pm }),
            toy('#ffffff', { map: pm }),
          ]),
          0,
          2.25,
          1.42,
        ).rotation.x = Math.PI / 2;
        const ar = (w, h) => {
          const s = new T.Shape();
          s.moveTo(-w / 2, 0);
          s.lineTo(-w / 2, h - w / 2);
          s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true);
          s.lineTo(w / 2, 0);
          s.lineTo(-w / 2, 0);
          return s;
        };
        put(
          g,
          new T.Mesh(
            new T.ExtrudeGeometry(ar(0.86, 1.25), {
              depth: 0.06,
              bevelEnabled: true,
              bevelSize: 0.05,
              bevelThickness: 0.04,
              curveSegments: 20,
            }),
            ic,
          ),
          0,
          0,
          1.1,
        );
        put(
          g,
          new T.Mesh(
            new T.ExtrudeGeometry(ar(0.66, 1.1), { depth: 0.08, bevelEnabled: false, curveSegments: 20 }),
            toy('#ff8dc1'),
          ),
          0,
          0,
          1.14,
        );
        put(g, new T.Mesh(new T.SphereGeometry(0.06, 10, 8), toy('#ffcf4a', { metalness: 0.5 })), 0.2, 0.55, 1.24);
        for (const sx of [-1, 1]) {
          put(g, new T.Mesh(rbox(T, 0.66, 0.66, 0.08, 0.08), ic), sx * 0.92, 1.05, 1.11);
          put(
            g,
            new T.Mesh(
              rbox(T, 0.5, 0.5, 0.08, 0.05),
              toy('#ffe27a', { roughness: 0.2, emissive: '#ffb84a', emissiveIntensity: 0.25 }),
            ),
            sx * 0.92,
            1.05,
            1.15,
          );
          put(g, new T.Mesh(new T.BoxGeometry(0.04, 0.5, 0.02), ic), sx * 0.92, 1.05, 1.2);
          put(g, new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.02), ic), sx * 0.92, 1.05, 1.2);
        }
        // icing zig-zag along the wall top and candy buttons along the base
        for (let k = 0; k < 14; k++)
          put(g, new T.Mesh(new T.SphereGeometry(0.07, 10, 8), ic), -1.3 + k * 0.2, 1.62 - (k % 2) * 0.1, 1.12);
        for (let k = 0; k < 9; k++)
          put(
            g,
            new T.Mesh(
              new T.CylinderGeometry(0.13, 0.13, 0.06, 14),
              toy(['#E8333C', '#2EA94E', '#F7C52A'][k % 3], { roughness: 0.2, clearcoat: 0.8 }),
            ),
            -1.6 + k * 0.4,
            0.14,
            1.5,
          ).rotation.x = Math.PI / 2;
        // chimney with an icing cap
        put(g, new T.Mesh(rbox(T, 0.4, 0.8, 0.4, 0.05), gb), 0.85, 2.75, -0.6);
        put(g, new T.Mesh(rbox(T, 0.5, 0.12, 0.5, 0.05), ic), 0.85, 3.18, -0.6);
        // candy-cane posts by the door
        for (const sx of [-1, 1]) {
          const cn = cane(T, 0.9, '#ef3d5a');
          cn.position.set(sx * 0.62, 0, 1.45);
          cn.rotation.y = sx < 0 ? Math.PI : 0;
          g.add(cn);
        }
      },
      cookieHouse0(g) {
        const ck = toy('#c98a4b', { roughness: 0.6, clearcoat: 0 });
        put(g, new T.Mesh(rbox(T, 2.8, 1.9, 2.2, 0.12), ck), 0, 0.95, 0);
        const roof = new T.Shape();
        roof.moveTo(-1.8, 0);
        roof.lineTo(0, 1.5);
        roof.lineTo(1.8, 0);
        roof.lineTo(-1.8, 0);
        const rm = put(
          g,
          new T.Mesh(
            new T.ExtrudeGeometry(roof, { depth: 2.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 }),
            toy('#E8333C'),
          ),
          0,
          1.9,
          -1.3,
        );
        put(g, new T.Mesh(rbox(T, 3.9, 0.14, 2.8, 0.06), toy('#ffffff')), 0, 1.92, 0);
        put(g, new T.Mesh(rbox(T, 0.7, 1.1, 0.1, 0.3), toy('#ffffff')), 0, 0.55, 1.12);
        for (const sx of [-1, 1])
          put(g, new T.Mesh(rbox(T, 0.55, 0.55, 0.1, 0.06), toy('#7ec8ff')), sx * 0.9, 1.2, 1.12);
        for (let i = 0; i < 9; i++)
          put(
            g,
            new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.06, 14), toy('#a3622c')),
            -1.6 + i * 0.4,
            0.15,
            1.5,
          ).rotation.x = Math.PI / 2;
        put(g, new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.9, 12), toy('#ff8dc1')), 0.9, 2.8, -0.6);
      },
      lolly(g, c) {
        if (CO) return this.lolly2(g, c);
        put(g, new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4), M('#ffffff')), 0, 1.2, 0);
        const tex = cvs(T, 256, 256, q => {
          q.fillStyle = c;
          q.fillRect(0, 0, 256, 256);
          q.strokeStyle = '#fff';
          q.lineWidth = 16;
          q.beginPath();
          for (let a = 0; a < 22; a += 0.15) {
            const r = a * 5.4;
            q.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
          }
          q.stroke();
        });
        put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.22, 36), [
            toy(c),
            new T.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 0.5 }),
            new T.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 0.5 }),
          ]),
          0,
          2.9,
          0,
        ).rotation.x = Math.PI / 2;
      },
      mallows(g) {
        if (CO) return this.mallows2(g);
        [
          [-0.5, 0],
          [0.4, 0.2],
          [0, -0.5],
          [0.1, 0.6],
        ].forEach(([x, z], i) =>
          put(
            g,
            new T.Mesh(
              new T.CylinderGeometry(0.42, 0.42, 0.62, 24),
              M(i % 2 ? '#ffe3f1' : '#ffffff', { roughness: 0.85 }),
            ),
            x,
            0.31 + (i === 3 ? 0.62 : 0),
            z,
          ),
        );
      },
      cottonTree(g, c) {
        if (CO) return this.cottonTree2(g, c);
        put(g, new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.6), M('#fff7ea')), 0, 0.8, 0);
        for (let i = 0; i < 5; i++)
          put(
            g,
            new T.Mesh(sph(0.55 - i * 0.04), M(c, { roughness: 0.95 })),
            Math.sin(i * 2) * 0.35,
            1.9 + (i % 3) * 0.2,
            Math.cos(i * 2) * 0.3,
          );
      },
      iceSea(g) {
        if (CO) return this.iceSea2(g);
        const sea = put(
          g,
          new T.Mesh(
            new T.CylinderGeometry(4.2, 4.4, 0.12, 48),
            new T.MeshPhysicalMaterial({ color: 0x8fd3ff, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }),
          ),
          0,
          0.2,
          0,
        );
        sea.scale.z = 0.5;
        sea.receiveShadow = true;
        for (const [x, z, c] of [
          [-2.2, 0, '#fff4de'],
          [-1.1, 0.5, '#ffc2d9'],
          [0, -0.3, '#a9d8ff'],
          [1.3, 0.3, '#c9f2d6'],
          [2.4, -0.2, '#ffc2d9'],
        ]) {
          put(g, new T.Mesh(sph(0.55), M(c, { roughness: 0.6 })), x, 0.35, z);
        }
        const boat = new T.Group();
        boat.position.set(0.6, 0.3, -0.1);
        g.add(boat);
        put(boat, new T.Mesh(new T.ConeGeometry(0.5, 1.6, 20), toy('#e2a24c')), 0, 0.3, 0).rotation.z = Math.PI / 2;
        put(boat, new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.4), M('#fff')), 0, 1, 0);
        const sail = put(boat, new T.Mesh(new T.PlaneGeometry(0.7, 0.8), M('#ff8dc1', { side: 2 })), 0.35, 1.1, 0);
      },
      worms(g) {
        if (CO) return this.worms2(g);
        [
          [-1, 0, '#F7C52A', '#E8333C'],
          [0.4, 0.6, '#2EA94E', '#F48A1F'],
          [1.4, -0.4, '#2F7FDB', '#FF5FA2'],
        ].forEach(([x, z, a, b], k) => {
          const pts = [];
          for (let i = 0; i <= 8; i++)
            pts.push(
              new T.Vector3(
                x + i * 0.22 - 0.9,
                0.22 + Math.abs(Math.sin(i * 0.8 + k)) * 0.25,
                z + Math.sin(i * 0.9 + k) * 0.3,
              ),
            );
          const cur = new T.CatmullRomCurve3(pts);
          const tex = cvs(T, 256, 32, q => {
            q.fillStyle = a;
            q.fillRect(0, 0, 128, 32);
            q.fillStyle = b;
            q.fillRect(128, 0, 128, 32);
          });
          put(
            g,
            new T.Mesh(
              new T.TubeGeometry(cur, 40, 0.17, 10),
              new T.MeshPhysicalMaterial({ map: tex, roughness: 0.2, clearcoat: 0.6 }),
            ),
            0,
            0,
            0,
          );
        });
      },
      wrap(g, c) {
        if (CO) return this.wrap2(g, c);
        put(g, new T.Mesh(sph(0.42), toy(c)), 0, 0.4, 0).scale.set(1.3, 0.9, 0.9);
        for (const sx of [-1, 1])
          put(g, new T.Mesh(new T.ConeGeometry(0.32, 0.5, 14), toy(c)), sx * 0.72, 0.4, 0).rotation.z =
            (sx * Math.PI) / 2;
      },
      cane(g, c) {
        const m = cane(T, 2.2, c);
        g.add(m);
      },
      balloon(g, c) {
        put(g, new T.Mesh(sph(1), toy(c, { roughness: 0.2 })), 0, 1.2, 0).scale.y = 1.15;
        put(
          g,
          new T.Mesh(new T.CylinderGeometry(0.35, 0.25, 0.4, 14), toy('#c98a4b', { clearcoat: 0, roughness: 0.8 })),
          0,
          -0.6,
          0,
        );
        for (const [x, z] of [
          [-0.25, -0.25],
          [0.25, -0.25],
          [-0.25, 0.25],
          [0.25, 0.25],
        ])
          put(g, new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1), M('#8a5a2e')), x * 0.9, -0.05, z * 0.9);
      },
    };
  }
  function headTop(w, f) {
    const u = f.userData;
    if (!u.htop || performance.now() - u.htT > (u.htN || 3000)) {
      const b = new w.T.Box3(),
        v3 = new w.T.Vector3(),
        h0 = u.htop;
      f.updateMatrixWorld(true);
      f.traverse(m => {
        const P = m.geometry && m.geometry.attributes.position;
        if (!P) return;
        if (!m.isMesh || m.isInstancedMesh || P.count < 300) {
          b.expandByObject(m);
          return;
        }
        let q = m.userData.hBox;
        if (!q || q.g !== m.geometry) {
          q = m.userData.hBox = { g: m.geometry, b: new w.T.Box3() };
          for (let i = 0, st = P.count > 2000 ? 7 : 3; i < P.count; i += st)
            q.b.expandByPoint(m.getVertexPosition(i, v3));
        }
        b.union(q.b.clone().applyMatrix4(m.matrixWorld));
      });
      u.htop = b.max.y - f.position.y;
      u.htN = h0 && Math.abs(h0 - u.htop) < 0.12 ? Math.min(60000, (u.htN || 3000) * 3) : 3000;
      /* measured less often once it stays the same */ u.htT = performance.now();
    }
    return f.position.y + Math.min(2.4, u.htop);
  }
  /* the card is drawn over the player's head: they jump and tap it, it flips to show the colour, then bursts into sugar stars */
  function cardTex(w, code) {
    const T = w.T,
      C = w.CDL,
      cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 358;
    const g = cv.getContext('2d'),
      tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    const rr = (x, y, ww, hh, r) => {
        g.beginPath();
        g.roundRect(x, y, ww, hh, r);
      },
      F = s => `700 ${s}px Fredoka, sans-serif`;
    const draw = img => {
      g.clearRect(0, 0, 256, 358);
      if (!code) {
        g.fillStyle = '#fff';
        rr(4, 4, 248, 350, 28);
        g.fill();
        g.save();
        rr(18, 18, 220, 322, 20);
        g.clip();
        g.fillStyle = '#ffd3e8';
        g.fillRect(0, 0, 256, 358);
        g.strokeStyle = '#ff7fbf';
        g.lineWidth = 16;
        for (let i = -400; i < 400; i += 42) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + 358, 358);
          g.stroke();
        }
        g.restore();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(128, 179, 70, 0, 7);
        g.fill();
        g.fillStyle = '#C2337A';
        g.textAlign = 'center';
        g.font = F(34);
        g.fillText('Candy', 128, 172);
        g.fillText('Land', 128, 208);
        tx.needsUpdate = true;
        return;
      }
      const t = code[0],
        v = +code.slice(1);
      g.textAlign = 'center';
      if (t === 'w' || t === 'p') {
        g.fillStyle = t === 'p' ? '#FFE3F1' : '#fff';
        rr(4, 4, 248, 350, 28);
        g.fill();
        g.lineWidth = 8;
        g.strokeStyle = t === 'p' ? '#FF8DC1' : '#E0559A';
        g.stroke();
        if (img) g.drawImage(img, 38, 40, 180, 180);
        const nm = t === 'w' ? 'Sweet Swap' : C.PIC[v][1],
          wd = nm.split(' ');
        g.fillStyle = '#C2337A';
        g.font = F(30);
        if (wd.length > 2) {
          g.fillText(wd.slice(0, 2).join(' '), 128, 282);
          g.fillText(wd.slice(2).join(' '), 128, 318);
        } else g.fillText(nm, 128, 300);
        tx.needsUpdate = true;
        return;
      }
      const c = C.COL[v],
        k = C.DARK[v];
      g.fillStyle = '#fff';
      rr(4, 4, 248, 350, 28);
      g.fill();
      g.lineWidth = 8;
      g.strokeStyle = k;
      g.stroke();
      const sq = (y, hh) => {
        g.fillStyle = c;
        rr(52, y, 152, hh, 22);
        g.fill();
        g.lineWidth = 7;
        g.strokeStyle = k;
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,.3)';
        rr(66, y + 12, 124, hh * 0.28, 14);
        g.fill();
      };
      if (t === 'd') {
        sq(36, 118);
        sq(172, 118);
      } else sq(80, 170);
      g.fillStyle = k;
      g.font = F(t === 'd' ? 28 : 34);
      g.fillText((t === 'd' ? 'Double ' : '') + C.NAME[v], 128, t === 'd' ? 334 : 318);
      tx.needsUpdate = true;
    };
    draw(null);
    const t = code && code[0];
    if ((t === 'w' || t === 'p') && C.ICON) {
      const ic = t === 'w' ? C.ICON.swap : C.ICON[C.PIC[+code.slice(1)][0]];
      if (ic) {
        const im = new Image();
        im.onload = () => draw(im);
        im.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-17 -17 34 34">${ic}</svg>`);
      }
    }
    return tx;
  }
  function card3(w, mv, fp, now) {
    const T = w.T;
    let c = w.card3;
    if (!c) {
      const g = new T.Group(),
        geo = new T.PlaneGeometry(1.5, 2.1);
      const back = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map: cardTex(w, null), transparent: true, toneMapped: false }),
      );
      const face = new T.Mesh(geo, new T.MeshBasicMaterial({ transparent: true, toneMapped: false }));
      back.rotation.y = Math.PI;
      g.add(back);
      g.add(face);
      g.visible = false;
      w.sc.add(g);
      c = w.card3 = { g, face, n: null, t0: 0, on: false, out: 0 };
    }
    const on = mv && mv.st === 'card' && fp && fp.wx != null;
    if (on && c.n !== mv.n) {
      c.n = mv.n;
      c.t0 = now;
      if (c.face.material.map) c.face.material.map.dispose();
      c.face.material.map = cardTex(w, mv.card);
      c.face.material.needsUpdate = true;
      c.out = 0;
    }
    if (on) {
      c.on = true;
      c.by = mv.by;
      const e = (now - c.t0) / 1000,
        hh = fp.f ? headTop(w, fp.f) : fp.wy + 1.9,
        rise = Math.min(1, e / 0.35),
        ri = 1 - Math.pow(1 - rise, 3);
      c.g.visible = true;
      c.g.position.set(fp.wx, hh + 0.35 + ri * 1.25 + Math.sin(now / 260) * 0.04 * (e > 0.8 ? 1 : 0), fp.wz);
      c.g.lookAt(w.cam.position);
      {
        w.cam.updateMatrixWorld();
        const v = new T.Vector3();
        for (let it = 0; it < 14; it++) {
          v.copy(c.g.position);
          v.y += 1.05 * Math.max(0.2, ri);
          v.project(w.cam);
          if (v.y < 0.8 || c.g.position.y < hh + 0.2) break;
          c.g.position.y -= 0.12;
        }
      } /* keep the whole card in view on close cameras */
      const fl = Math.min(1, Math.max(0, (e - 0.45) / 0.3));
      c.g.rotateY(Math.PI * (1 - fl) + (fl >= 1 ? 0 : 0));
      const pop = e > 0.45 && e < 0.6 ? 1 + Math.sin(((e - 0.45) / 0.15) * Math.PI) * 0.18 : 1;
      c.g.scale.setScalar(Math.max(0.2, ri) * pop);
      if (e > 0.45 && !c.hit) {
        c.hit = 1;
        sparks(w, c.g.position.clone(), ['#ffffff', '#ffd447', '#ff8dc1'], 12, 2.2, 0.5, 0.7);
      }
      if (e < 0.3) c.hit = 0;
      return;
    }
    if (c.on) {
      c.on = false;
      c.out = now;
      sparks(w, c.g.position.clone(), CANDY, 18, 2.6, 0.7, 0.8);
    }
    if (c.out && now - c.out < 220) {
      const k = 1 - (now - c.out) / 220;
      c.g.scale.setScalar(Math.max(0.01, k));
      c.g.position.y += 0.01;
    } else {
      c.g.visible = false;
      c.out = 0;
    }
  }
  function cardJump(w, o, mvI, now) {
    const c = w.card3;
    if (!c || !c.on || c.by !== o.s) return 0;
    const e = (now - c.t0) / 1000;
    return e > 0.18 && e < 0.62 ? Math.sin(((e - 0.18) / 0.44) * Math.PI) * 0.55 : 0;
  }
  // where everyone is: list of { s, xy:[x,y], lift, col, turn, stuck, mood, moving }
  function place(w, list, focus, phase, traps, dt, mvI) {
    const { T, G } = w,
      GN = window.GN3DG;
    const now = performance.now();
    const SPR = {};
    {
      const grp = {};
      list.forEach(o => {
        if (o.moving || o.home) return;
        const x0 = X(o.xy[0]),
          z0 = Z(o.xy[1]);
        let k = Math.round(x0 * 2) + ',' + Math.round(z0 * 2),
          bd = 0.8;
        w.tiles.forEach((t, i) => {
          const d = Math.hypot(t.position.x - x0, t.position.z - z0);
          if (d < bd) {
            bd = d;
            k = 't' + i;
          }
        });
        (grp[k] = grp[k] || []).push(o);
      });
      const cr = new T.Vector3().setFromMatrixColumn(w.cam.matrixWorld, 0);
      cr.y = 0;
      cr.normalize();
      Object.values(grp).forEach(g => {
        if (g.length < 2) return;
        const cx = g.reduce((a, o) => a + X(o.xy[0]), 0) / g.length,
          cz = g.reduce((a, o) => a + Z(o.xy[1]), 0) / g.length;
        g.forEach((o, i) => {
          const d = (i - (g.length - 1) / 2) * (g.length > 3 ? 0.62 : 0.86);
          SPR[o.s] = [cx + cr.x * d, cz + cr.z * d];
        });
      });
      if (mvI && mvI.to != null && mvI.st !== 'swap' && mvI.st !== 'card') {
        const ti = Math.min(w.tiles.length - 1, mvI.to),
          t = w.tiles[ti],
          g = t && grp['t' + ti];
        if (g && g.length)
          g.filter(o => o.s !== mvI.by).forEach((o, i) => {
            const d = (i % 2 ? -1 : 1) * (0.9 + Math.floor(i / 2) * 0.62);
            SPR[o.s] = [t.position.x + cr.x * d, t.position.z + cr.z * d];
          });
      } /* make room for whoever is landing */
    } /* players sharing a square stand side by side */
    for (const o of list) {
      const p = w.people[o.s] || (w.people[o.s] = { x: X(o.xy[0]), z: Z(o.xy[1]), yaw: 0, pad: null });
      let nx = SPR[o.s] ? SPR[o.s][0] : X(o.xy[0]),
        nz = SPR[o.s] ? SPR[o.s][1] : Z(o.xy[1]);
      const dx = nx - p.x,
        dz = nz - p.z,
        mv = Math.hypot(dx, dz);
      if (mv > 0.004) p.yaw = Math.atan2(dx, dz);
      p.x = nx;
      p.z = nz;
      p.moving = o.moving;
      let y = (o.home ? 0.55 : w.TOP) + (o.lift || 0) * BK * 1.3;
      /* hop from square to square instead of sliding */
      if (!w.SQD) {
        const Q = w.CDL.SQ;
        let t = 0;
        for (let i = 1; i < Q.length; i++) t += Math.hypot(X(Q[i][0]) - X(Q[i - 1][0]), Z(Q[i][1]) - Z(Q[i - 1][1]));
        w.SQD = t / (Q.length - 1) || 1.2;
      }
      const MI = mvI && o.moving && (mvI.by === o.s || (mvI.st === 'swap' && mvI.with === o.s)) ? mvI : null;
      let SQ = 1;
      if (MI) {
        p.hopD = 0;
        const r = mvPose(w, o, p, MI, MI.by !== o.s, nx, nz, dt);
        nx = r.x;
        nz = r.z;
        y = r.y;
        SQ = r.sq || 1;
        if (MI.by === o.s) w.mvYaw = p.yaw;
      } else if (o.moving && mv < 3) {
        p.hopD = (p.hopD || 0) + mv;
        y += Math.abs(Math.sin((p.hopD / w.SQD) * Math.PI)) * 0.55;
      } else p.hopD = 0;
      const cj = cardJump(w, o, mvI, now);
      y += cj;
      let mood = o.mood || (o.moving ? 'walk' : o.stuck ? 'sad' : 'happy');
      let yawW = null;
      if (o.s === focus && !o.moving && !cj && phase !== 'setup' && !w.winOn)
        yawW = Math.atan2(w.cam.position.x - nx, w.cam.position.z - nz) + Math.sin(now / 1100) * 0.12;
      if (!o.moving && !cj && o.s !== focus && phase !== 'setup' && !w.winOn) {
        const ph = (o.s.charCodeAt(o.s.length - 1) * 1.7) % 6.28,
          q = w.people[focus],
          cyc = (now / 1000 + ph) % 7;
        if (q && q.wx != null)
          yawW =
            towardTV(w, nx, nz, Math.atan2(q.wx - nx, q.wz - nz), cyc > 5.2 ? 0.15 : 0.85) +
            Math.sin(now / 900 + ph) * 0.12;
        if (cyc > 3.4 && cyc < 3.9) y += Math.sin(((cyc - 3.4) / 0.5) * Math.PI) * 0.16;
      } /* waiting players watch whoever is up, glance at the TV, a little bounce */
      if (mvI && mvI.by !== o.s && !o.moving && !o.mood) {
        const q = w.people[mvI.by];
        if (q && q.wx != null) yawW = towardTV(w, nx, nz, Math.atan2(q.wx - nx, q.wz - nz), 0.85);
        if (mvI.st === 'done' && mvI.call) mood = mvI.with === o.s ? 'sad' : mvI.call === 'bad' ? 'happy' : 'cheer';
      }
      /* everyone watches the move */ let M2 = null;
      const rec0 = GN && GN.rec && GN.rec(w, o.s),
        rw = rec0 && rec0.wrap;
      if (rw) {
        if (w.winOn && o.s === focus) {
          M2 = winMove(w, rw, o.s, true, performance.now());
          const mv2 = M2.mv === 'pump' ? 'pump' : 'up';
          w.poses.set(rw, mv2);
          mood = 'happy';
          M2.hop = Math.abs(Math.sin(performance.now() / 230)) * (M2.mv === 'hop' ? 0.32 : 0.14);
        } else if (w.poses) {
          if (cj > 0.05) w.poses.set(rw, 'up');
          else w.poses.delete(rw);
        }
      } /* the winner does their own win move */
      let f = null;
      try {
        f = GN && GN.fig(w, o.s, mood, { h: 1.45, yaw: o.moving ? p.yaw : yawW != null ? yawW : faceCam(w, nx, nz) });
      } catch (e) {
        if (API.err.length < 5) API.err.push('fig ' + e.message);
      }
      if (f) {
        f.position.set(nx, y, nz);
        f.userData.fig = 1;
        p.f = f;
        if (M2) f.position.y += M2.hop;
        if (!f.userData.bs) f.userData.bs = f.scale.clone();
        const bs = f.userData.bs;
        if (SQ !== 1 || f.userData.sq) {
          f.scale.set(bs.x / Math.sqrt(SQ), bs.y * SQ, bs.z / Math.sqrt(SQ));
          f.userData.sq = SQ !== 1;
        }
      }
      p.wx = nx;
      p.wz = nz;
      p.wy = y;
      if (!p.pad) {
        p.pad = new T.Mesh(
          new T.CircleGeometry(0.3, 28),
          new T.MeshStandardMaterial({ color: o.col, roughness: 0.4, emissive: o.col, emissiveIntensity: 0.25 }),
        );
        p.pad.rotation.x = -Math.PI / 2;
        w.sc.add(p.pad);
      }
      p.pad.position.set(nx, (o.home ? 0.55 : w.TOP) + 0.012, nz);
      p.pad.material.color.set(o.col);
      p.pad.visible = !(o.lift > 0.5);
      if (o.s === focus && phase !== 'setup') {
        w.ring.position.set(nx, (o.home ? 0.55 : w.TOP) + 0.02, nz);
        w.ring.material.color.set(o.col);
        const k = 1 + Math.sin(now / 260) * 0.1;
        w.ring.scale.setScalar(k);
        w.ring.visible = true;
        {
          const hh = p.f ? headTop(w, p.f) : y + 1.9;
          w.star.position.set(nx, hh + 0.55 + Math.sin(now / 300) * 0.08, nz);
          w.star.lookAt(w.cam.position);
          w.star.rotateY(Math.sin(now / 520) * 0.45);
        }
        /* above the hair, always facing the TV */ w.star.visible = !o.moving && !(w.card3 && w.card3.on);
      }
    }
    if (!list.some(o => o.s === focus) || phase === 'setup') {
      w.ring.visible = false;
      w.star.visible = false;
    }
    // gum traps
    const tk = JSON.stringify(traps || {});
    if (w.trapK !== tk) {
      w.trapK = tk;
      w.trapG.clear();
      for (const k of Object.keys(traps || {})) {
        const [x, y] = w.CDL.SQ[+k];
        const g = new T.Group();
        g.position.set(X(x), w.TOP + 0.01, Z(y));
        w.trapG.add(g);
        const blob = new T.Mesh(
          new T.SphereGeometry(0.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          new T.MeshPhysicalMaterial({ color: 0xff6fb5, roughness: 0.15, clearcoat: 1 }),
        );
        blob.scale.y = 0.35;
        g.add(blob);
        const ring = new T.Mesh(
          new T.RingGeometry(0.5, 0.62, 32),
          new T.MeshBasicMaterial({ color: traps[k].col || '#fff', side: 2 }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.01;
        g.add(ring);
      }
    }
  }
  /*
   * how the mover travels. hop = low quick hop with squash and sugar dust, the square dips and glows;
   * Rainbow Trail = slide along the rainbow; Cotton Candy Pass = bounce over the puffs; picture card
   * = sparkle whirl, fly, bounce; Sweet Swap = both lift and swirl past each other
   */
  function tileAt(w, i) {
    if (i == null || i < 0) return new w.T.Vector3(X(w.CDL.START[0]), w.TOP, Z(w.CDL.START[1]));
    const t = w.tiles[Math.min(i, w.tiles.length - 1)];
    return new w.T.Vector3(t.position.x, w.TOP, t.position.z);
  }
  const ioE = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  function dust(w, x, y, z, c) {
    sparks(w, new w.T.Vector3(x, y + 0.05, z), ['#ffffff', '#ffe3f1', c || '#ffd1e8'], 7, 1.1, 0.38, 0.45);
  }
  function dip(w, i) {
    const t = w.tiles[i];
    if (!t) return;
    if (t.userData.y0 == null) t.userData.y0 = t.position.y;
    (w.dips = w.dips || []).push({ m: t, t: performance.now() });
    if (!w.flash) {
      w.flash = [];
      for (let k = 0; k < 4; k++) {
        const m = new w.T.Mesh(
          new w.T.CircleGeometry(0.9, 32),
          new w.T.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false,
            toneMapped: false,
            blending: w.T.AdditiveBlending,
          }),
        );
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        w.sc.add(m);
        w.flash.push(m);
      }
    }
    const fm = w.flash[(w.flashI = ((w.flashI || 0) + 1) % 4)];
    const c = Array.isArray(t.material) ? t.material[0].color : t.material.color;
    fm.material.color.copy(c).lerp(new w.T.Color('#ffffff'), 0.35);
    fm.position.set(t.position.x, w.TOP + 0.03, t.position.z);
    fm.userData.t = performance.now();
    fm.visible = true;
  }
  function mvTick(w, now) {
    (w.dips || []).forEach(d => {
      const e = (now - d.t) / 320;
      d.m.position.y = d.m.userData.y0 - (e < 1 ? Math.sin(e * Math.PI) * 0.11 : 0);
      d.done = e >= 1;
    });
    if (w.dips) w.dips = w.dips.filter(d => !d.done);
    (w.flash || []).forEach(m => {
      if (!m.visible) return;
      const e = (now - m.userData.t) / 520;
      if (e >= 1) {
        m.visible = false;
        return;
      }
      m.material.opacity = 0.55 * (1 - e);
      m.scale.setScalar(0.8 + e * 0.5);
    });
  }
  function mvPose(w, o, p, m, other, nx, nz, dt) {
    const T = w.T,
      TOP = w.TOP,
      u = Math.max(0, Math.min(1, m.u || 0)),
      key = m.n + ':' + m.st + (other ? 'o' : '');
    const seg = p.mvK !== key;
    p.mvK = key;
    let x = nx,
      z = nz,
      y = TOP,
      sq = 1;
    if (m.st.startsWith('hop')) {
      y = TOP + Math.sin(u * Math.PI) * 0.42;
      sq =
        u < 0.14
          ? 1 - 0.2 * (1 - u / 0.14)
          : u > 0.86
            ? 1 - 0.2 * ((u - 0.86) / 0.14)
            : 1 + 0.06 * Math.sin(((u - 0.14) / 0.72) * Math.PI);
      if (seg) {
        const at = m.at;
        if (at != null && at >= 0) dip(w, at);
        if (at != null && at > m.from) dust(w, nx, TOP, nz);
      }
    } else if (m.st === 'cut') {
      const c = w.short && w.short[m.via];
      if (c) {
        const pt = c.getPoint(u),
          tg = c.getTangent(u);
        x = pt.x;
        z = pt.z;
        const e = Math.min(1, Math.sin(u * Math.PI) * 5);
        if (m.via === 4) {
          y = pt.y * e + TOP * (1 - e) + 0.78 * e;
          if (Math.random() < 0.5)
            sparks(
              w,
              new T.Vector3(x, y, z),
              ['#E8333C', '#F7C52A', '#2EA94E', '#2F7FDB', '#8E4CC9'],
              1,
              0.5,
              0.45,
              0.5,
            );
        } else {
          const b = Math.abs(Math.sin(u * Math.PI * 5));
          y = pt.y * e + TOP * (1 - e) + (0.55 + b * 0.4) * e;
          sq = b < 0.2 ? 0.86 + b * 0.7 : 1.04;
          if (b < 0.12 && !p.puffK) {
            p.puffK = 1;
            dust(w, x, y - 0.1, z, '#d9c8ff');
          } else if (b > 0.3) p.puffK = 0;
        }
        p.yaw = Math.atan2(tg.x, tg.z);
      }
    } else if (m.st === 'glide') {
      const A = tileAt(w, m.from),
        B = tileAt(w, m.to);
      if (u < 0.18) {
        const v = u / 0.18;
        x = A.x;
        z = A.z;
        y = TOP + v * 0.9;
        p.yaw = (p.yaw || 0) + dt * 14;
        if (Math.random() < 0.8)
          sparks(
            w,
            new T.Vector3(x + Math.cos(u * 60) * 0.6, y + 0.5, z + Math.sin(u * 60) * 0.6),
            CANDY,
            1,
            0.6,
            0.5,
            0.6,
          );
      } else if (u < 0.86) {
        const v = ioE((u - 0.18) / 0.68);
        x = A.x + (B.x - A.x) * v;
        z = A.z + (B.z - A.z) * v;
        y = TOP + 0.9 + Math.sin(v * Math.PI) * 3.4;
        p.yaw = Math.atan2(B.x - A.x, B.z - A.z);
        sparks(w, new T.Vector3(x, y + 0.6, z), CANDY, 1, 0.3, 0.7, 0.6);
      } else {
        const v = (u - 0.86) / 0.14;
        x = B.x;
        z = B.z;
        y = TOP + Math.abs(Math.cos(v * Math.PI * 1.5)) * 0.9 * (1 - v);
        sq = v > 0.5 && v < 0.8 ? 0.84 : 1;
        if (seg) dust(w, x, TOP, z);
      }
    } else if (m.st === 'swap') {
      const A = tileAt(w, other ? m.to : m.from),
        B = tileAt(w, other ? m.from : m.to),
        v = u,
        d = new T.Vector3(B.x - A.x, 0, B.z - A.z),
        L = d.length() || 1,
        sd = other ? -1 : 1;
      x = A.x + d.x * v + (-d.z / L) * Math.sin(v * Math.PI) * 1.6 * sd;
      z = A.z + d.z * v + (d.x / L) * Math.sin(v * Math.PI) * 1.6 * sd;
      y = TOP + Math.sin(v * Math.PI) * 2.4;
      p.yaw = (p.yaw || 0) + dt * 9;
      sparks(w, new T.Vector3(x, y + 0.7, z), [o.col, '#ffffff'], 1, 0.3, 0.6, 0.6);
    }
    return { x, z, y, sq };
  }
  function fadeBlock(w, f, dt) {
    // rainbow / cotton candy between the camera and the mover go see-through while they walk
    const L = w.scM;
    if (!L) return;
    const T = w.T,
      rc = w.rc || ((w.rc = new T.Raycaster()), w.rc.layers.enableAll(), w.rc),
      hit = new Set(),
      c = w.cam.position;
    if (f) {
      const ride = f.mv && f.mv.st === 'cut' ? f.mv.via : null;
      const all = [];
      Object.keys(L).forEach(a => {
        if (+a !== ride) all.push(...L[a]);
      });
      for (const hy of [0.6, 1.4]) {
        const t = new T.Vector3(f.x, f.y + hy, f.z),
          d = t.clone().sub(c),
          n = d.length();
        rc.set(c, d.normalize());
        rc.far = n - 0.2;
        rc.intersectObjects(all, false).forEach(h => hit.add(h.object));
      }
    }
    const k = 1 - Math.pow(0.002, dt);
    Object.values(L).forEach(A =>
      A.forEach(m => {
        const tg = hit.has(m) ? 0.2 : 1,
          op = m.material.opacity + (tg - m.material.opacity) * k;
        m.material.opacity = op;
        const tr = op < 0.985;
        if (m.material.transparent !== tr) {
          m.material.transparent = tr;
          m.material.needsUpdate = true;
        }
        m.material.depthWrite = !tr;
      }),
    );
  }
  function stepsLeft(w, host, mv, p) {
    let el = host.querySelector('.cy3left');
    const on = mv && p && p.wx != null && mv.st && mv.st.startsWith('hop') && mv.left > 0 && true;
    if (!on) {
      if (el) el.style.display = 'none';
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.className = 'cy3left';
      host.appendChild(el);
    }
    const v = new w.T.Vector3(p.wx, p.wy + 1.9, p.wz).project(w.cam);
    el.style.display = 'flex';
    el.style.left = (((v.x + 1) / 2) * 100).toFixed(2) + '%';
    el.style.top = (((1 - v.y) / 2) * 100).toFixed(2) + '%';
    const t = String(mv.left);
    if (el.textContent !== t) {
      el.textContent = t;
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    }
    el.style.borderColor = p.col || '#E0559A';
  }
  function tgtRing(w, mv, f, now) {
    // the square they are heading for pulses
    if (!w.tgtR) {
      const m = new w.T.Mesh(
        new w.T.TorusGeometry(0.78, 0.075, 10, 44),
        new w.T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, toneMapped: false }),
      );
      m.rotation.x = -Math.PI / 2;
      w.sc.add(m);
      w.tgtR = m;
    }
    const on = mv && f && f.moving && (mv.st.startsWith('hop') || mv.st === 'cut');
    w.tgtR.visible = !!on;
    if (!on) return;
    const i = Math.min(w.tiles.length - 1, mv.st === 'cut' ? mv.to : mv.via != null ? mv.via : mv.to),
      t = w.tiles[i];
    if (!t) {
      w.tgtR.visible = false;
      return;
    }
    const c = Array.isArray(t.material) ? t.material[0].color : t.material.color;
    w.tgtR.material.color.copy(c).lerp(new w.T.Color('#ffffff'), 0.25);
    w.tgtR.position.set(t.position.x, w.TOP + 0.05, t.position.z);
    w.tgtR.scale.setScalar(1 + Math.sin(now / 140) * 0.12);
  }
  function towardTV(w, x, z, aim, k) {
    const c = Math.atan2(w.cam.position.x - x, w.cam.position.z - z);
    let d = aim - c;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return c + Math.max(-0.9, Math.min(0.9, d)) * k;
  } /* front to the TV, turned toward the action */
  function faceCam(w, x, z) {
    return Math.atan2(w.cam.position.x - x, w.cam.position.z - z) * 0.6;
  }
  // camera: a board view at setup, otherwise follow the player who is up
  /*
   * anything big standing between the camera and the player who is up (or right on top of the camera)
   * is hidden for that moment
   */
  function unblock(w, tgt) {
    /* screen-space test against every player on the board, not just a ray to the one whose turn it is */
    const T = w.T,
      cam = w.cam,
      c = cam.position,
      L = w.lms || [];
    if (!w.lmS)
      w.lmS = L.map(g => {
        const b = new T.Box3().setFromObject(g),
          sp = new T.Sphere();
        b.getBoundingSphere(sp);
        sp.top = b.max.y;
        return sp;
      });
    cam.updateMatrixWorld();
    const k = 1 / Math.tan((cam.fov * Math.PI) / 360),
      asp = cam.aspect || 16 / 9,
      v = new T.Vector3();
    const figs = Object.values(w.people)
      .filter(p => p.f && p.f.visible !== false)
      .map(p => {
        const y = p.f.position.y,
          a = v
            .set(p.x, y + 0.05, p.z)
            .clone()
            .project(cam),
          h = v
            .set(p.x, y + 1.55, p.z)
            .clone()
            .project(cam);
        return { a, h, z: p.z, d: c.distanceTo(v.set(p.x, y + 0.8, p.z)) };
      });
    let hid = 0;
    L.forEach((g, i) => {
      const sp = w.lmS[i],
        dc = sp.center.distanceTo(c);
      let hide = dc < sp.radius + 1.5;
      if (!hide && figs.length) {
        const sc = v.copy(sp.center).project(cam),
          rr = ((sp.radius * k) / Math.max(0.5, dc)) * 0.9;
        for (const f of figs) {
          if (dc > f.d - 0.25 || (g.userData.arc && f.z > g.position.z && c.z > g.position.z)) continue;
          /* the START arch stands behind them: it can stay */ const x0 = (f.a.x + f.h.x) / 2,
            dx = (sc.x - x0) * asp,
            y0 = Math.min(f.a.y, f.h.y),
            y1 = Math.max(f.a.y, f.h.y),
            dy = sc.y < y0 ? y0 - sc.y : sc.y > y1 ? sc.y - y1 : 0;
          if (Math.hypot(Math.max(0, Math.abs(dx) - 0.06), dy) < rr) {
            hide = true;
            break;
          }
        }
      }
      if (!hide && !w.winOn && dc < 18) {
        const sc2 = v.copy(sp.center).project(cam),
          top = v.set(sp.center.x, sp.top != null ? sp.top : sp.center.y + sp.radius, sp.center.z).project(cam);
        if (sc2.z < 1 && top.y < -0.12) hide = true;
      } /* big pieces in the near foreground (bottom of the picture) step aside */
      g.visible = !hide;
      if (hide) hid++;
    });
    if (window.__cyUBdbg) window.__cyUBdbg = { n: L.length, hid, figs: figs.length };
  }
  function camera(w, target, mode, dt, aspect) {
    const { T, cam } = w;
    let P, Lk;
    if (mode !== 'win') w.winT0 = 0;
    if (mode === 'board') {
      // before the race: a slow look over the whole land, castle at the back
      const u = performance.now() / 9000;
      P = new T.Vector3(Math.sin(u) * 7, 21, 27);
      Lk = new T.Vector3(Math.sin(u) * 2, 0, -5);
    } else if (mode === 'win') {
      const nw = performance.now();
      if (!w.winT0) w.winT0 = nw;
      const a = -0.35 + Math.sin(nw / 2600) * 0.45,
        e0 = Math.min(1, Math.max(0, (nw - w.winT0 - 4000) / 2600)),
        e = e0 * e0 * (3 - 2 * e0),
        r = 5.2 + 1.6 * e;
      /* wide shot nearer, winner bigger */ /* longer close-up, the wide shot stays nearer */ const fx = 0.45;
      P = new T.Vector3(target.x + Math.sin(a) * r, target.y + 1.5 + 2.2 * e * fx, target.z + Math.cos(a) * r);
      Lk = new T.Vector3(
        target.x,
        target.y + 0.55 + 2.2 * e * fx,
        /* winner in the middle of the close-up */ target.z - e * fx,
      );
    } else if (mode === 'land') {
      P = new T.Vector3(target.x + 0.4, target.y + 2.7, target.z + 4.6);
      Lk = new T.Vector3(target.x, target.y + 1.05, target.z);
    } else if (mode === 'ride') {
      const a0 = w.mvYaw || 0;
      const RA = 0.55,
        ad = (x, y) => {
          let d = x - y;
          while (d > Math.PI) d -= 2 * Math.PI;
          while (d < -Math.PI) d += 2 * Math.PI;
          return d;
        };
      if (w.camAz == null) w.camAz = Math.atan2(w.camP.x - target.x, w.camP.z - target.z);
      const s = Math.abs(ad(a0 + RA, w.camAz)) <= Math.abs(ad(a0 - RA, w.camAz)) ? 1 : -1;
      w.rideS = s;
      const az = a0 + RA * s;
      /* the front-side angle nearest the camera now, so it never swings across */ let da = az - w.camAz;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      w.camAz += da * (1 - Math.pow(0.003, dt));
      if (window.__mvDbg) {
        const q = w.people && Object.values(w.people).find(p => p.f && w.mvYaw === p.yaw);
        window.__mvDbg = {
          a0,
          az,
          camAz: w.camAz,
          s,
          cam: [w.camP.x - target.x, w.camP.z - target.z],
          fr: q && q.f.rotation.y,
          fr2: q && q.f.parent && q.f.parent.rotation && q.f.parent.rotation.y,
        };
      }
      const ty = w.TOP + (target.y - w.TOP) * 0.45;
      P = new T.Vector3(target.x + Math.sin(w.camAz) * 5.0, ty + 2.7, target.z + Math.cos(w.camAz) * 5.0);
      Lk = new T.Vector3(target.x + Math.sin(a0) * 0.9, ty + 0.95, target.z + Math.cos(a0) * 0.9);
    } else if (mode === 'swap') {
      const sp = w.swapD || 4;
      P = new T.Vector3(target.x + 0.3, target.y + 2.5 + sp * 0.26, target.z + 4.1 + sp * 0.42);
      /* closer */ Lk = new T.Vector3(target.x, target.y + 1.2, target.z);
    } else if (mode === 'ride') {
      P = new T.Vector3(target.x + 0.45, target.y + 4.2, target.z + 6.2);
      Lk = new T.Vector3(target.x, target.y + 0.8, target.z - 0.8);
    } /* ride along while walking */
    else {
      // the player stands low in the picture, the land ahead fills the rest
      P = new T.Vector3(target.x + 0.5, target.y + 5.4, target.z + 7.6);
      Lk = new T.Vector3(target.x, target.y + 0.9, target.z - 1.7);
    }
    if (w.castle && P && Lk && (mode === 'follow' || !/^(board|win|land|ride|swap)$/.test(mode))) {
      const cp =
        w.CDL && w.CDL.CASTLE
          ? new T.Vector3(X(w.CDL.CASTLE[0]), 0, Z(w.CDL.CASTLE[1]))
          : w.castle.getWorldPosition(new T.Vector3());
      const d = Math.hypot(cp.x - target.x, cp.z - target.z);
      if (d < 16) {
        const e = 1 - d / 16,
          f = e * 0.4;
        Lk.x += (cp.x - Lk.x) * f;
        Lk.z += (cp.z - Lk.z) * f;
        Lk.y += 1.3 * e;
        P.y += 1.2 * e;
        P.z += 1.0 * e;
      }
    } /* castle in view on the last stretch */
    if (mode !== 'ride') w.camAz = null;
    const k =
      1 -
      Math.pow(
        mode === 'ride' || mode === 'swap'
          ? 0.006
          : mode === 'win' && performance.now() - w.winT0 < 1600
            ? 0.00002
            : 0.02,
        dt,
      );
    w.camP.lerp(P, k);
    w.camL.lerp(Lk, k);
    if (mode !== 'board' && mode !== 'win') {
      const d = w.camL.distanceTo(Lk),
        mx = 1.1 * (mode === 'swap' ? 2 : 1);
      if (d > mx) {
        const f = (d - mx) / d;
        w.camL.lerp(Lk, f);
        w.camP.lerp(P, f);
      }
    }
    /* the camera never trails far, so the walker can't slip under the side panel on a slow PC */ cam.position.copy(
      w.camP,
    );
    cam.lookAt(w.camL);
    // the play area is the left half of the TV (the cards and names are on the right): shift the picture so the action sits there
    const full = 1920,
      sx = mode === 'board' ? 0 : 0;
    /* corner HUD, the board fills the TV */ cam.setViewOffset(full, 1080, sx, 0, full, 1080);
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    w.sun.position.set(w.camL.x - 9, 20, w.camL.z + 12);
    w.sun.target.position.copy(w.camL);
  }
  function sparks(w, at, cols, n, sp, life, star) {
    const T = w.T;
    if (!w.sp) {
      const sh = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2,
          r = i % 2 ? 0.07 : 0.17;
        i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      const im = new T.InstancedMesh(
        new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }),
        new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
        700,
      );
      im.count = 0;
      im.frustumCulled = false;
      w.sc.add(im);
      w.sp = { im, P: [] };
    }
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        b = Math.acos(Math.random() * 1.6 - 0.6),
        v = sp * (0.6 + Math.random() * 0.6);
      w.sp.P.push({
        p: at.clone(),
        v: new T.Vector3(Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v),
        l: life * (0.7 + Math.random() * 0.5),
        l0: life,
        c: new T.Color(cols[i % cols.length]),
        r: Math.random() * 6,
        sz: typeof star === 'number' ? star : 1,
      });
    }
    if (w.sp.P.length > 700) w.sp.P.splice(0, w.sp.P.length - 700);
  }
  function sparkTick(w, dt) {
    if (!w.sp) return;
    const T = w.T,
      m4 = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      sv = new T.Vector3();
    let n = 0;
    for (const o of w.sp.P) {
      o.l -= dt;
      if (o.l <= 0) continue;
      o.v.y -= 4.5 * dt;
      o.v.multiplyScalar(1 - 1.2 * dt);
      o.p.addScaledVector(o.v, dt);
      o.r += dt * 4;
      const s = Math.min(1, (o.l / o.l0) * 2.2) * (o.sz || 1);
      q.setFromEuler(e.set(0, o.r, o.r * 0.5));
      m4.compose(o.p, q, sv.set(s, s, s));
      w.sp.im.setMatrixAt(n, m4);
      w.sp.im.setColorAt(n, o.c);
      n++;
    }
    w.sp.P = w.sp.P.filter(o => o.l > 0);
    w.sp.im.count = n;
    w.sp.im.instanceMatrix.needsUpdate = true;
    if (w.sp.im.instanceColor) w.sp.im.instanceColor.needsUpdate = true;
    (w.pops || []).forEach(P => {
      const e2 = (performance.now() - P.t) / 1000;
      if (e2 > 1) {
        P.g.scale.copy(P.s0);
        P.done = 1;
        return;
      }
      const k = 1 + Math.sin(e2 * Math.PI * 3) * 0.18 * (1 - e2);
      P.g.scale.set(P.s0.x * k, P.s0.y * (2 - k), P.s0.z * k);
    });
    w.pops = (w.pops || []).filter(P => !P.done);
  }
  const CANDY = ['#ff5fa2', '#ffd447', '#7ec8ff', '#9be37a', '#c58cff', '#ffffff'];
  function landMoment(w, at) {
    // the nearest candy place to where they landed gives a little jump and a burst of stars
    let best = null,
      bd = 6.5;
    (w.lms || []).forEach(g => {
      if (!g.userData.lm || !g.visible) return;
      const d = Math.hypot(g.position.x - at.x, g.position.z - at.z);
      if (d < bd) {
        bd = d;
        best = g;
      }
    });
    sparks(w, at.clone().add(new w.T.Vector3(0, 0.12, 0)), CANDY, 14, 1.6, 0.6, 0.7); /* smaller, at the feet */
    if (best) {
      w.pops = (w.pops || []).filter(P => P.g !== best);
      w.pops.push({ g: best, t: performance.now(), s0: best.scale.clone() });
      const b = new w.T.Box3().setFromObject(best);
      sparks(w, new w.T.Vector3(best.position.x, b.max.y + 0.2, best.position.z), CANDY, 46, 4.2, 1.3);
    }
  }
  function winLights(w, win, tgt, now) {
    const C = w.castle;
    if (!C) return;
    const B = C.userData.bulbs || [];
    B.forEach((m, i) => {
      m.visible = !!win;
      if (win) m.scale.setScalar(0.8 + 0.5 * Math.max(0, Math.sin(now / 160 + i)));
    });
    (C.userData.win || []).forEach(m => {
      if (!m.material.emissive) return;
      m.material.emissive.set(win ? '#ffe9a8' : '#000000');
      m.material.emissiveIntensity = win ? 1.8 + 0.5 * Math.sin(now / 200) : 0;
    });
    (C.userData.beams || []).forEach((m, i) => {
      m.visible = !!win && false;
      /* off: they washed the sky white */ if (win) {
        m.rotation.z = m.userData.a0 + Math.sin(now / 900 + i * 2) * 0.35;
        m.material.opacity = 0.2 + 0.1 * Math.sin(now / 300 + i);
      }
    });
    (C.userData.glow || []).forEach((m, i) => {
      m.visible = !!win;
      if (win && i) m.scale.setScalar(1 + 0.25 * Math.sin(now / 220));
    });
    if (win) {
      if ((w.fwN || 0) < 5 && (!w.fwT || now - w.fwT > 1100)) {
        w.fwT = now;
        w.fwN = (w.fwN || 0) + 1;
        sparks(
          w,
          new w.T.Vector3(
            C.position.x + (Math.random() - 0.5) * 9,
            5.5 + Math.random() * 2.5,
            C.position.z + 1 + (Math.random() - 0.5) * 4,
          ),
          CANDY,
          10,
          3.4,
          1.5,
          1.8,
        );
      } /* fewer, bigger stars; only the first few */
    } else {
      w.fwT = 0;
      w.fwN = 0;
    }
  }
  // the card that was just drawn flips big in the middle of the board, then flies into its place in the side panel
  function bigCard(el, now) {
    const side = el.querySelector('.cyside'),
      fl = side && side.querySelector('.cyflip.go[data-n]');
    if (!fl) return;
    const n = fl.getAttribute('data-n');
    if (W.cardN === n) return;
    const first = W.cardN === undefined;
    W.cardN = n;
    if (first && fl.closest('.cyset')) return;
    const host = el.querySelector('.cytv');
    if (!host) return;
    host.querySelectorAll('.cy3big').forEach(x => x.remove());
    window.__cyBigN = (window.__cyBigN || 0) + 1;
    const box = document.createElement('div');
    box.className = 'cy3big';
    box.innerHTML = `<div class="cyflip go">${fl.innerHTML}</div>`;
    host.appendChild(box);
    const hr = host.getBoundingClientRect(),
      k = hr.width / (host.offsetWidth || hr.width),
      tr = fl.getBoundingClientRect(),
      br = box.getBoundingClientRect();
    const dx = (tr.left + tr.width / 2 - (br.left + br.width / 2)) / k,
      dy = (tr.top + tr.height / 2 - (br.top + br.height / 2)) / k,
      sc = tr.width / (br.width * 1.7);
    box.style.setProperty('--dx', dx.toFixed(1) + 'px');
    box.style.setProperty('--dy', dy.toFixed(1) + 'px');
    box.style.setProperty('--sc', sc.toFixed(3));
    box.classList.add('go');
    setTimeout(() => box.remove(), 2450);
  }
  try {
    {
      const st = document.createElement('style');
      st.textContent = `/* corner HUD like the Switch party games; the board fills the TV */
.cytv.cy3 .cyside{left:0!important;right:0!important;top:0!important;bottom:0!important;display:block!important;pointer-events:none}.cytv.cy3 .cyside::before{display:none}
.cytv.cy3 .cyside .cyban{position:absolute;left:26px;top:20px;padding:8px 22px 9px;border-left-width:10px;border-radius:22px}.cytv.cy3 .cyside .cyban b{font-size:32px}.cytv.cy3 .cyside .cyban span{font-size:17px;margin-top:2px}
.cytv.cy3 .cyside .cymid{position:absolute;right:26px;top:20px;min-height:0;gap:14px;max-width:600px;align-items:center}
.cytv.cy3 .cyside .cyflip,.cytv.cy3 .cyside .cycard.big{width:104px!important;height:146px!important}
.cytv.cy3 .cyside .cymsg{font-size:36px;padding:12px 22px;border-radius:24px;flex:0 1 auto}.cytv.cy3 .cyside .cymsg small{font-size:21px;margin-top:4px}
.cytv.cy3 .cyside .cylist{position:absolute;left:26px;top:100px;flex-direction:column;gap:8px;width:max-content;max-width:420px}
.cytv.cy3 .cyside .cyrow{padding:4px 18px 4px 5px;gap:10px;min-width:250px}:root .cytv.cy3 .cyside .cyrow .av{width:46px!important;height:46px!important}.cytv.cy3 .cyside .cyrow b{font-size:27px}.cytv.cy3 .cyside .cyrow .sq{font-size:27px;min-width:0;margin-left:4px}.cytv.cy3 .cyside .cyrow .tag{font-size:15px}
.cytv.cy3 .cyside.many .cyrow b{font-size:24px}.cytv.cy3 .cyside.many .cyrow .sq{font-size:24px}
.cytv.cy3won .cyside .cylist{display:none}.cytv .lvwin{left:50%!important;top:5%!important}${`
/* bigger corner HUD */.cytv.cy3 .cyside .cyban{padding:10px 28px 12px}.cytv.cy3 .cyside .cyban b{font-size:44px}.cytv.cy3 .cyside .cyban span{font-size:24px}
.cytv.cy3 .cyside .cyflip,.cytv.cy3 .cyside .cycard.big{width:132px!important;height:184px!important}
.cytv.cy3 .cyside .cymsg{font-size:48px;padding:14px 28px}.cytv.cy3 .cyside .cymsg small{font-size:28px}.cytv.cy3 .cyside .cymid{max-width:760px}
.cytv.cy3 .cyside .cylist{top:134px;gap:10px}.cytv.cy3 .cyside .cyrow{min-width:320px;padding:5px 22px 5px 6px}:root .cytv.cy3 .cyside .cyrow .av{width:62px!important;height:62px!important}.cytv.cy3 .cyside .cyrow b,.cytv.cy3 .cyside .cyrow .sq{font-size:36px}.cytv.cy3 .cyside .cyrow .tag{font-size:20px}
.cytv.cy3 .cyside.many .cyrow b,.cytv.cy3 .cyside.many .cyrow .sq{font-size:32px}:root .cytv.cy3 .cyside.many .cyrow .av{width:54px!important;height:54px!important}`}`;
      document.head.appendChild(st);
    }
  } catch (error) {
    report(error);
  }
  try {
    const st = document.createElement('style');
    st.textContent =
      '.cy3left{position:absolute;z-index:6;transform:translate(-50%,-100%);min-width:58px;height:58px;padding:0 10px;border-radius:29px;background:#fff;border:5px solid #E0559A;color:#2A2D3A;font:700 34px Fredoka,sans-serif;display:none;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(120,20,70,.22);pointer-events:none}.cy3left.pop{animation:cy3lp .28s ease-out}@keyframes cy3lp{0%{transform:translate(-50%,-100%) scale(1.35)}100%{transform:translate(-50%,-100%) scale(1)}}.cytv.cy3won .cycalls{display:none!important}html:has(.cy3won) .rxc{display:none!important}.cytv .lvwin{left:73.5%;top:16.5%;zoom:1.12}.cytv.cy3won .cymid{visibility:hidden}/* ribbon in the turn card place */.cy3big{position:absolute;left:31%;top:50%;width:200px;height:280px;z-index:7;pointer-events:none;transform:translate(-50%,-50%) scale(1)}.cy3big.go{animation:cy3bg 2.3s ease-in-out both}@keyframes cy3bg{0%{transform:translate(-50%,-50%) scale(.35) rotate(-8deg);opacity:0}12%{transform:translate(-50%,-50%) scale(1.08) rotate(2deg);opacity:1}20%{transform:translate(-50%,-50%) scale(1);opacity:1}78%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(var(--sc));opacity:.9}}.cy3big .cyflip{width:200px!important;height:280px!important;transform:scale(1.7);transform-origin:50% 50%;filter:drop-shadow(0 18px 30px rgba(42,45,58,.35))}.cy3big .cyflip>.cycard{transition:none}';
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }
  API.frame = function (el, S, list, info) {
    if (!API.on || failed) return false;
    if (!W) {
      if (!loading && window.GN3DG)
        loading = build(info.CDL)
          .then(w => {
            W = w;
          })
          .catch(e => {
            failed = true;
            API.err.push(String((e && e.message) || e));
            console.warn('cy3d off', e);
          });
      return false;
    }
    const host = el.querySelector('.cytv');
    if (!host) return false;
    if (W.cv.parentNode !== host) {
      host.insertBefore(W.cv, host.firstChild);
      host.classList.add('cy3');
      W.people = {};
      W.camP.set(0, 21, 27);
      W.camL.set(0, 0, -5);
    }
    const now = performance.now(),
      dt = Math.min(0.05, (now - W.t) / 1000);
    W.t = now;
    if (!W.__pb) W.__pb = { f: 0 };
    try {
      const PB = W.__pb,
        T3 = W.T,
        SC = W.sc;
      PB.f++;
      const pbT = performance.now();
      if (!PB.t0) PB.t0 = pbT;
      const pbE = pbT - PB.t0;
      const mk = m =>
        [
          m.type,
          m.color && m.color.getHex(),
          m.emissive && m.emissive.getHex(),
          m.emissiveIntensity,
          m.roughness,
          m.metalness,
          m.map && m.map.uuid,
          m.normalMap && m.normalMap.uuid,
          m.roughnessMap && m.roughnessMap.uuid,
          m.bumpMap && m.bumpMap.uuid,
          m.side,
          m.flatShading,
          m.vertexColors,
          m.opacity,
          m.transparent,
          m.alphaTest,
          m.clearcoat,
          m.clearcoatRoughness,
          m.sheen,
          m.sheenColor && m.sheenColor.getHex(),
          m.specularIntensity,
          m.ior,
          m.envMapIntensity,
          m.toneMapped,
          m.fog,
          m.depthWrite,
          m.polygonOffset,
          m.onBeforeCompile && String(m.onBeforeCompile).length,
          m.customProgramCacheKey && m.customProgramCacheKey(),
        ].join('|');
      const cand = () => {
        const out = [];
        SC.children.forEach(c => {
          if (!c.isGroup && c.type !== 'Object3D') return;
          let dyn = false;
          c.traverse(o => {
            if (o.isSkinnedMesh || o.isBone || o.isLight || o.isCamera || o.isSprite || o.isPoints || o.isLine)
              dyn = true;
          });
          if (dyn) return;
          c.traverse(o => {
            if (
              !o.isMesh ||
              o.isInstancedMesh ||
              Array.isArray(o.material) ||
              !o.material ||
              o.material.transparent ||
              o.morphTargetInfluences ||
              !o.geometry ||
              !o.geometry.attributes.position ||
              !o.geometry.attributes.normal ||
              o.geometry.morphAttributes.position ||
              !o.visible
            )
              return;
            let v = true;
            for (let q = o.parent; q && q !== SC; q = q.parent) if (!q.visible) v = false;
            if (v) out.push(o);
          });
        });
        return out;
      };
      const snap = o => o.matrixWorld.elements.map(x => x.toFixed(4)).join(',') + '#' + mk(o.material);
      if (!window.GNB && window.__pfBatch !== 0 && !PB.d1 && pbE > 1500 && PB.f >= 8) {
        PB.d1 = 1;
        PB.f1 = PB.f;
        PB.s = new Map();
        for (const o of cand()) PB.s.set(o, snap(o));
      }
      if (window.__pfBatch !== 0 && PB.s && pbE > 4000 && PB.f >= PB.f1 + 8) {
        const ok = cand().filter(o => PB.s.get(o) === snap(o));
        PB.s = null;
        const B = new Map();
        for (const o of ok) {
          const g = o.geometry,
            an = Object.keys(g.attributes)
              .filter(a => a === 'position' || a === 'normal' || a === 'uv')
              .sort()
              .join(',');
          const k = mk(o.material) + '~' + an + '~' + o.castShadow + o.receiveShadow + '~' + o.renderOrder;
          (B.get(k) || B.set(k, []).get(k)).push(o);
        }
        PB.m = [];
        const v3 = new T3.Vector3(),
          nm = new T3.Matrix3();
        for (const [k, L] of B) {
          if (L.length < 3) continue;
          const an = k.split('~')[1].split(',');
          let nv = 0;
          for (const o of L) nv += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count;
          if (nv > 3e6) continue;
          const P = new Float32Array(nv * 3),
            N = new Float32Array(nv * 3),
            U = an.includes('uv') ? new Float32Array(nv * 2) : null;
          let w = 0;
          for (const o of L) {
            const g = o.geometry,
              pa = g.attributes.position,
              na = g.attributes.normal,
              ua = g.attributes.uv,
              ix = g.index,
              n = ix ? ix.count : pa.count;
            nm.getNormalMatrix(o.matrixWorld);
            for (let i = 0; i < n; i++) {
              const j = ix ? ix.getX(i) : i;
              v3.fromBufferAttribute(pa, j).applyMatrix4(o.matrixWorld);
              P[w * 3] = v3.x;
              P[w * 3 + 1] = v3.y;
              P[w * 3 + 2] = v3.z;
              v3.fromBufferAttribute(na, j).applyMatrix3(nm).normalize();
              N[w * 3] = v3.x;
              N[w * 3 + 1] = v3.y;
              N[w * 3 + 2] = v3.z;
              if (U) {
                U[w * 2] = ua.getX(j);
                U[w * 2 + 1] = ua.getY(j);
              }
              w++;
            }
          }
          const G = new T3.BufferGeometry();
          G.setAttribute('position', new T3.BufferAttribute(P, 3));
          G.setAttribute('normal', new T3.BufferAttribute(N, 3));
          if (U) G.setAttribute('uv', new T3.BufferAttribute(U, 2));
          G.computeBoundingSphere();
          G.computeBoundingBox();
          const M = new T3.Mesh(G, L[0].material);
          M.castShadow = L[0].castShadow;
          M.receiveShadow = L[0].receiveShadow;
          M.renderOrder = L[0].renderOrder;
          M.matrixAutoUpdate = false;
          M.name = 'pfBatch';
          SC.add(M);
          for (const o of L) o.visible = false;
          PB.m.push({ M, L, s: L.map(snap) });
        }
        window.__pfBatchN = PB.m.reduce((a, b) => a + b.L.length, 0) + ' meshes -> ' + PB.m.length;
      }
      if (PB.m && PB.f % 60 === 0)
        PB.m = PB.m.filter(b => {
          if (b.L.every((o, i) => snap(o) === b.s[i])) return true;
          SC.remove(b.M);
          b.M.geometry.dispose();
          for (const o of b.L) o.visible = true;
          return false;
        });
    } catch (e) {
      window.__pfBatchErr = String((e && e.stack) || e).slice(0, 300);
      window.__pfBatch = 0;
    }
    API.W = W; /* debug hook */
    W.winOn = !!info.win;
    place(W, list, info.focus, info.phase, info.traps, dt, info.mv);
    mvTick(W, now);
    const f = list.find(o => o.s === info.focus);
    const fp = f && W.people[f.s];
    const tgt = f
      ? fp && fp.wx != null
        ? new W.T.Vector3(fp.wx, fp.wy, fp.wz)
        : new W.T.Vector3(X(f.xy[0]), W.TOP, Z(f.xy[1]))
      : new W.T.Vector3();
    let swapM = false;
    if (info.mv && info.mv.st === 'swap' && f && f.moving && W.people[info.mv.with]) {
      const q = W.people[info.mv.with];
      if (q.wx != null) {
        W.swapD = Math.hypot(q.wx - tgt.x, q.wz - tgt.z);
        tgt.set((tgt.x + q.wx) / 2, W.TOP + ((fp.wy + q.wy) / 2 - W.TOP) * 0.5, (tgt.z + q.wz) / 2);
        swapM = true;
      }
    }
    /*
     * ride along while walking, zoom in when they land, a moment at the candy place they land by,
     * lights + fireworks at the castle for the winner, a big card flip
     */
    let mode = info.phase === 'setup' || info.phase === 'first' || !f ? 'board' : info.win ? 'win' : 'follow';
    if (mode === 'follow') {
      if (f.moving) {
        W.wasMv = info.focus;
        mode = swapM ? 'swap' : 'ride';
      } else if (W.wasMv === info.focus) {
        W.wasMv = null;
        W.landT = now;
        landMoment(W, tgt);
        if (info.mv && info.mv.to != null)
          try {
            dip(W, Math.min(info.mv.to, W.tiles.length - 1));
          } catch (error) {
            report(error);
          }
      } else if (W.wasMv) W.wasMv = null;
      if (!f.moving && W.landT && now - W.landT < 2400) mode = 'land';
    }
    camera(W, tgt, mode, dt, 16 / 9);
    winLights(W, info.win, tgt, now);
    sparkTick(W, dt, now);

    try {
      fadeBlock(
        W,
        f && fp && fp.wx != null && (f.moving || true) ? { x: fp.wx, y: fp.wy, z: fp.wz, mv: info.mv } : null,
        dt,
      );
      /* the Rainbow Trail and cotton candy also go see-through in front of whoever is up, not only while walking */ W.tgtR =
        W.tgtR || null;
      tgtRing(W, info.mv, f, now);
    } catch (e) {
      if (API.err.length < 6) API.err.push('mv ' + e.message);
    }

    try {
      card3(W, info.mv, fp, now);
    } catch (e) {
      if (API.err.length < 6) API.err.push('card3 ' + e.message);
    }
    el.querySelectorAll('.cy3big').forEach(x => x.remove()); /* no card flip over the win */
    host.classList.toggle('cy3won', !!info.win);
    try {
      winRibbon(host, !!info.win && true, (info.wn || 'Winner') + ' wins!', 'Reached the Candy Castle', info.wc);
    } catch (error) {
      report(error);
    }
    W.clouds.forEach((c, i) => {
      c.position.x += dt * (0.4 + (i % 3) * 0.15);
      if (c.position.x > 50) c.position.x = -50;
    });
    W.balloons.forEach((b, i) => {
      b.position.y = 8 + Math.sin(now / 1400 + i * 2) * 0.8;
    });
    try {
      unblock(W, tgt);
    } catch (e) {
      API.err.push('ub ' + e.message);
    }
    if (W.stSign)
      try {
        const v = new W.T.Vector3();
        W.stSign[1].getWorldPosition(v);
        v.project(W.cam);
        const under = v.z < 1 && v.x < -0.35 && v.y > 0.62;
        W.stSign.forEach(m => {
          m.visible = !under;
        });
      } catch (error) {
        report(error);
      } /* START sign never under the banner */
    try {
      stepsLeft(W, host, info.mv, fp && Object.assign({ col: f.col }, fp));
    } catch (error) {
      report(error);
    }
    if (window.GNSH) window.GNSH(W.R, W.sun, { len: 30, m: 0.1 });
    if (window.GNB) window.GNB(W.T, W.sc);
    W.R.render(W.sc, W.cam);
    return true;
  };
})();
