/* Made by tools/one-phone-screens.js from public/games/rs3d.js. Do not edit here. */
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
 * Retro Soccer on the TV in real 3D (a Mario Strikers / FIFA broadcast look instead of pixel
 * sprites). The match engine (rsengine.js) is untouched: it still runs every player, the ball, the
 * camera and the rules. Here we only draw what it says: a 3D stadium (striped grass, lines, nets,
 * stands with a crowd, ad boards, floodlights), toy footballers in the team kits, and each human
 * player's OWN 3D character as their team's star (fixed shirt: forwards first). Lavi Games HUD on top
 * (score, clock, messages, aim line in 3D, power bar, mini-map). Off switch: ?rs3d=0 (or localStorage
 * gn-rs3d=0).
 */
(function () {
  if (window.RS3D) return;
  const off =
    /[?&]rs3d=0\b/.test(location.search) ||
    /[?&]no3d\b/.test(location.search) ||
    (() => {
      try {
        return localStorage.getItem('gn-rs3d') === '0';
      } catch (_) {
        return false;
      }
    })();
  let W = null,
    loading = null,
    failed = false;
  (window.__glk = window.__glk || []).push({
    k: 'rs3d',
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
  const API = (window.RS3D = {
    on: !off,
    get ready() {
      return !!W;
    },
    get failed() {
      return failed;
    },
    warm() {
      if (API.on && !failed && !W && !loading && window.GN3DG)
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
  const L = 105,
    WD = 68,
    MID = WD / 2,
    GW = 7.32,
    G0 = MID - GW / 2,
    G1 = MID + GW / 2,
    GH = 2.44;
  const VS = 1.45; // heights drawn 1.45x (toy proportions: players, goal and the ball's height all together, so the ball still goes over or under the bar right)
  const PH = 2.55; // player height on screen (m)
  const BALL = 0.27; // the ball's radius: about knee high next to these players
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
          R.shadowMap.autoUpdate = s < 2;
          if (s >= 2) R.shadowMap.needsUpdate = !(GW.no & 1) || !GW.sh;
          GW.sh = 1;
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
  const hsl = (T, c) => new T.Color(c);
  async function build() {
    const G = await window.GN3DG.load();
    if (!G) throw new Error('no 3D');
    const T = G.T;
    const { RoomEnvironment } = await import('./vendor/clue3d/RoomEnvironment.js');
    const cv = document.createElement('canvas');
    cv.className = 'rs3dcv';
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
    shc.left = -38;
    shc.right = 38;
    shc.top = 26;
    shc.bottom = -26;
    shc.near = 1;
    shc.far = 160;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    sun.shadow.intensity = 0.6;
    sc.add(sun);
    sc.add(sun.target);
    const cam = new T.PerspectiveCamera(24, 16 / 9, 0.5, 600);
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
      figs: [],
      t: performance.now(),
      alive: () => cv.isConnected,
      camP: null,
      camL: null,
    };
    stadium(w);
    ballMake(w);
    aimMake(w);
    fxMake(w);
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
        gr.addColorStop(0, '#060a22');
        gr.addColorStop(0.6, '#18214a');
        gr.addColorStop(1, '#2d2c55');
      } else {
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
    // grass with lines painted in (1 px = 4 cm), mowing stripes across the pitch
    const MX = 14,
      MY = 12,
      TW = L + MX * 2,
      TH = WD + MY * 2,
      PX = 28;
    const grass = snow =>
      cvs(T, Math.round(TW * PX), Math.round(TH * PX), (g, Wd, H) => {
        const x = v => (v + MX) * PX,
          y = v => (v + MY) * PX;
        g.fillStyle = snow ? '#4f9147' : '#25752a';
        /* deeper */ /* snow pitch stays green */ g.fillRect(0, 0, Wd, H);
        for (let i = 0; i < 20; i++) {
          g.fillStyle = snow
            ? i % 2
              ? '#5a9d52'
              : '#4f9147'
            : i % 2
              ? '#2f8a32'
              : '#216a27'; /* deeper green, clearer mowing stripes */
          g.fillRect(x((i * L) / 20), y(-2), (L / 20) * PX + 1, (WD + 4) * PX);
        }
        if (snow)
          for (let i = 0; i < 9000; i++) {
            g.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.3})`;
            g.beginPath();
            g.arc(Math.random() * Wd, Math.random() * H, 1 + Math.random() * 2.2, 0, 7);
            g.fill();
          }
        for (let i = 0; i < 9000; i++) {
          g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,40,0'},${0.025 + Math.random() * 0.035})`;
          g.fillRect(Math.random() * Wd, Math.random() * H, 2 + Math.random() * 5, 2 + Math.random() * 5);
        }
        g.strokeStyle = 'rgba(255,255,255,.95)';
        g.lineWidth = 0.14 * PX;
        g.lineCap = 'round';
        const R2 = (a, b, c, d) => g.strokeRect(x(a), y(b), (c - a) * PX, (d - b) * PX);
        R2(0, 0, L, WD);
        g.beginPath();
        g.moveTo(x(L / 2), y(0));
        g.lineTo(x(L / 2), y(WD));
        g.stroke();
        g.beginPath();
        g.arc(x(L / 2), y(MID), 9.15 * PX, 0, 7);
        g.stroke();
        for (const s of [0, 1]) {
          const a = s ? L : 0,
            d = s ? -1 : 1;
          R2(Math.min(a, a + d * 16.5), MID - 20.16, Math.max(a, a + d * 16.5), MID + 20.16);
          R2(Math.min(a, a + d * 5.5), MID - 9.16, Math.max(a, a + d * 5.5), MID + 9.16);
          g.beginPath();
          g.arc(x(a + d * 11), y(MID), 0.25 * PX, 0, 7);
          g.fillStyle = g.strokeStyle;
          g.fill();
          g.beginPath();
          const ang = Math.acos(5.5 / 9.15);
          s
            ? g.arc(x(a - 11), y(MID), 9.15 * PX, Math.PI - ang, Math.PI + ang)
            : g.arc(x(a + 11), y(MID), 9.15 * PX, -ang, ang);
          g.stroke();
          for (const cy of [0, WD]) {
            g.beginPath();
            g.arc(x(a), y(cy), 1 * PX, 0, 7);
            g.stroke();
          }
        }
        g.beginPath();
        g.arc(x(L / 2), y(MID), 0.25 * PX, 0, 7);
        g.fill();
      });
    w.grassDay = grass(0);
    w.grassSnow = null;
    w.mkSnow = () => w.grassSnow || (w.grassSnow = grass(1));
    const pitch = new T.Mesh(
      new T.PlaneGeometry(TW, TH),
      new T.MeshStandardMaterial({
        map: w.grassDay,
        roughness: 0.92,
        color: '#d6e0cf' /* calmer, deeper green from far */,
      }),
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(L / 2, 0, MID);
    pitch.receiveShadow = true;
    sc.add(pitch);
    w.pitch = pitch;
    const apron = new T.Mesh(new T.PlaneGeometry(TW + 60, TH + 60), M('#2f7a2a', { roughness: 1 }));
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(L / 2, -0.02, MID);
    apron.receiveShadow = true;
    sc.add(apron);
    // ad boards (Lavi Games) round the pitch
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
    const board = (len, x, z, ry) => {
      const t = adTex.clone();
      t.repeat.set(len / 20, 1);
      t.needsUpdate = true;
      const m = new T.Mesh(new T.BoxGeometry(len, 1.1, 0.25), [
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
      m.position.set(x, 0.55, z);
      m.rotation.y = ry;
      m.castShadow = true;
      sc.add(m);
    };
    board(L + 10, L / 2, -4, 0);
    board(L + 10, L / 2, WD + 4, Math.PI);
    for (const [x, s] of [
      [-5, 1],
      [L + 5, -1],
    ]) {
      board(22, x, MID - 18, (s * Math.PI) / 2);
      board(22, x, MID + 18, (s * Math.PI) / 2);
    }
    // stands with a crowd (instanced), roofs, floodlights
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
      const roof = new T.Mesh(
        new T.BoxGeometry(len + 2, 0.5, rows * 1.6 * 0.7),
        M('#e8ecf4', { roughness: 0.4, metalness: 0.3 }),
      );
      roof.position.set(0, rows * 0.9 + 4, -rows * 1.6 * 0.62);
      roof.castShadow = true;
      g.add(roof);
      const n = Math.round(len / 0.9) * rows,
        geo = new T.CapsuleGeometry(0.24, 0.38, 3, 8),
        mat = new T.MeshStandardMaterial({ roughness: 0.7 }),
        im = new T.InstancedMesh(geo, mat, n),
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
      im.instanceMatrix.needsUpdate = true;
      g.add(im);
      w.crowd.push({ im, base: [], g });
      return g;
    };
    w.crowd = [];
    w.crowdCols = ['#ff6fae', '#7ec8ff', '#ffd447', '#ffffff', '#9b6bff', '#ff8a3d', '#42c27a', '#f2c6a5', '#2A2D3A'];
    stand(L + 20, 10, L / 2, -9, 0);
    stand(L + 20, 10, L / 2, WD + 9, Math.PI);
    sc.children[sc.children.length - 1].name = 'nearStand';
    stand(WD + 6, 8, -12, MID, Math.PI / 2);
    stand(WD + 6, 8, L + 12, MID, -Math.PI / 2);
    w.lights = [];
    for (const [x, z] of [
      [-14, -12],
      [L + 14, -12],
      [-14, WD + 12],
      [L + 14, WD + 12],
    ]) {
      const g = new T.Group();
      g.position.set(x, 0, z);
      sc.add(g);
      const pole = new T.Mesh(
        new T.CylinderGeometry(0.35, 0.5, 30, 12),
        M('#c9ced8', { metalness: 0.5, roughness: 0.4 }),
      );
      pole.position.y = 15;
      g.add(pole);
      const head = new T.Mesh(
        new T.BoxGeometry(5, 3, 0.6),
        new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6d8, emissiveIntensity: 0.2 }),
      );
      head.position.y = 30.5;
      head.lookAt(new T.Vector3(L / 2 - x, 0, MID - z).multiplyScalar(1).add(new T.Vector3(0, 30.5, 0)));
      g.add(head);
      w.lights.push(head);
    }
    // goals: posts, bar, and a real net (a soft grid texture on the back and sides)
    const netTex = cvs(T, 256, 256, g => {
      g.clearRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.lineWidth = 3;
      for (let i = 0; i <= 256; i += 21.3) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 256);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(256, i);
        g.stroke();
      }
    });
    netTex.wrapS = netTex.wrapT = T.RepeatWrapping;
    const netM = (rx, ry) => {
      const t = netTex.clone();
      t.repeat.set(rx, ry);
      t.needsUpdate = true;
      return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.2, side: 2, roughness: 0.9 });
    };
    const postM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.1 }),
      H = GH * VS,
      D = 2.2;
    w.goals = [];
    for (const s of [0, 1]) {
      const g = new T.Group(),
        gx = s ? L : 0,
        d = s ? 1 : -1;
      g.position.set(gx, 0, 0);
      sc.add(g);
      w.goals.push(g);
      const post = z => {
        const m = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, H, 14), postM);
        m.position.set(0, H / 2, z);
        m.castShadow = true;
        g.add(m);
      };
      post(G0);
      post(G1);
      const bar = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, GW + 0.22, 14), postM);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(0, H, MID);
      bar.castShadow = true;
      g.add(bar);
      const back = new T.Mesh(new T.PlaneGeometry(GW, H * 0.9), netM(GW / 0.9, H / 0.9));
      back.rotation.y = Math.PI / 2;
      back.position.set(d * D, H * 0.45, MID);
      g.add(back);
      const top = new T.Mesh(new T.PlaneGeometry(D, GW), netM(D / 0.9, GW / 0.9));
      top.rotation.x = -Math.PI / 2;
      top.rotation.z = 0;
      top.position.set((d * D) / 2, H * 0.95, MID);
      top.rotation.y = d * 0.05;
      g.add(top);
      for (const z of [G0, G1]) {
        const sd = new T.Mesh(new T.PlaneGeometry(D, H), netM(D / 0.9, H / 0.9));
        sd.position.set((d * D) / 2, H / 2, z);
        g.add(sd);
      }
      for (const z of [G0, G1]) {
        const sp = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, Math.hypot(D, H * 0.1)), postM);
        sp.position.set((d * D) / 2, H * 0.95, z);
        sp.rotation.z = Math.PI / 2;
        g.add(sp);
      }
      // corner flags
      for (const z of [0, WD]) {
        const f = new T.Group();
        f.position.set(gx, 0, z);
        sc.add(f);
        const p = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2), M('#fff'));
        p.position.y = 1;
        f.add(p);
        const fl = new T.Mesh(new T.PlaneGeometry(0.7, 0.45), M('#ffd447', { side: 2 }));
        fl.position.set(0.35, 1.75, 0);
        f.add(fl);
      }
    }
    // soft weather particles (snow flakes / rain drops), hidden on clear days
    const n = 2200,
      pg = new T.BufferGeometry(),
      pp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pp[i * 3] = Math.random() * 80 - 40;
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
  // a toy footballer (big round head, kit shirt + shorts + socks, boots), moved by code
  /*
   * bot players drawn like little versions of our own characters (big head, real face, hair styles,
   * open-face helmet in football), and a name tag + colour ring over each of you, so you can always
   * find yourself.
   */
  const BOT_HAIR = ['#2b1d16', '#5a3825', '#8a5a33', '#c98b4a', '#e6c27a', '#1d1d24', '#a0482a'];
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
  // tag + ring on a player's own character (wrap = GN3DG.fig group). size in world metres.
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
          sd = 'R',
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
    const GN = window.GN3DG;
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
   * window.__fansOff = 1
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
    if (!w.fans || window.__fansOff) return;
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
    if (!w.fans || !w.fansP || window.__fansOff || (!hype && w.fanF % 2)) return;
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

  function footballer(w, kit, sk, hr, gk, num) {
    const { T } = w;
    const g = new T.Group(),
      body = new T.Group();
    g.add(body);
    const M = (c, r) => new T.MeshStandardMaterial({ color: c, roughness: r || 0.55 });
    const shirt = M(gk ? '#2E2E2E' : kit[0], 0.5),
      shorts = M(gk ? '#2E2E2E' : kit[1], 0.55),
      socks = M(gk ? '#444' : kit[2], 0.6),
      skin = M(sk, 0.5),
      hair = M(hr, 0.45),
      boot = M('#1b1b1f', 0.35);
    const P = (geo, mat, x, y, z, par) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      (par || body).add(m);
      return m;
    };
    const s = PH / 2.55;
    const legs = [],
      arms = [];
    for (const sx of [-1, 1]) {
      const hip = new T.Group();
      hip.position.set(sx * 0.17 * s, 0.95 * s, 0);
      body.add(hip);
      P(new T.CapsuleGeometry(0.13 * s, 0.28 * s, 4, 10), shorts, 0, -0.18 * s, 0, hip);
      P(new T.CapsuleGeometry(0.1 * s, 0.42 * s, 4, 10), socks, 0, -0.55 * s, 0, hip);
      P(new T.SphereGeometry(0.14 * s, 12, 8), boot, 0, -0.84 * s, 0.06 * s, hip).scale.set(1, 0.7, 1.5);
      legs.push(hip);
    }
    const torso = P(new T.CapsuleGeometry(0.3 * s, 0.42 * s, 6, 14), shirt, 0, 1.38 * s, 0);
    torso.scale.set(1, 1, 0.72);
    if (num != null && !gk) {
      const t = cvs(T, 128, 128, g2 => {
        g2.font = '84px "Lavi Display", sans-serif';
        g2.textAlign = 'center';
        g2.textBaseline = 'middle';
        g2.fillStyle = kit[1] === kit[0] ? '#fff' : kit[1];
        g2.fillText(String(num), 64, 70);
      });
      const pl = new T.Mesh(
        new T.PlaneGeometry(0.36 * s, 0.36 * s),
        new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
      );
      pl.position.set(0, 1.42 * s, -0.23 * s);
      pl.rotation.y = Math.PI;
      body.add(pl);
    }
    for (const sx of [-1, 1]) {
      const sh = new T.Group();
      sh.position.set(sx * 0.36 * s, 1.62 * s, 0);
      body.add(sh);
      P(new T.CapsuleGeometry(0.09 * s, 0.22 * s, 4, 8), shirt, 0, -0.14 * s, 0, sh);
      P(new T.CapsuleGeometry(0.075 * s, 0.2 * s, 4, 8), gk ? M('#7ed957') : skin, 0, -0.4 * s, 0, sh);
      sh.rotation.z = sx * 0.18;
      arms.push(sh);
    }
    const head = toyHead(T, {
      s,
      skin: sk,
      hair: hr,
      hairStyle: ((num || 0) * 5 + kit[0].length) % 6,
      eye: ['#5a3a22', '#3b6fb6', '#3f8a4f', '#2b2b2b'][(num || 0) % 4],
    });
    head.position.set(0, 2.0 * s, 0);
    body.add(head);
    const sh = new T.Mesh(
      new T.CircleGeometry(0.5 * s, 20),
      new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0 }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    g.add(sh);
    g.userData = { body, legs, arms, head, ph: Math.random() * 6, gk };
    return g;
  }
  function ballMake(w) {
    const { T, sc } = w;
    const tex = cvs(T, 256, 128, g => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#1f2433';
      for (const [x, y] of [
        [32, 30],
        [96, 70],
        [160, 30],
        [224, 70],
        [32, 100],
        [160, 100],
        [96, 8],
        [224, 8],
      ]) {
        g.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
          g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14);
        }
        g.fill();
      }
    });
    w.ball = new T.Mesh(new T.SphereGeometry(BALL, 28, 20), new T.MeshStandardMaterial({ map: tex, roughness: 0.35 }));
    w.ball.castShadow = true;
    sc.add(w.ball);
    w.ballSh = new T.Mesh(
      new T.CircleGeometry(0.32, 24),
      new T.MeshBasicMaterial({ color: 0x0a2a0a, transparent: true, opacity: 0.35, depthWrite: false }),
    );
    w.ballSh.rotation.x = -Math.PI / 2;
    sc.add(w.ballSh);
    // the ring under the player you control (the name over them is made in nameUp)
    w.rings = [0, 1].map(t => {
      const r = new T.Mesh(
        new T.RingGeometry(0.85, 1.1, 40),
        new T.MeshBasicMaterial({
          color: t ? 0xff7ab6 : 0xffe14a,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
        }),
      );
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.04;
      r.visible = false;
      sc.add(r);
      return { r, tag: null, key: '' };
    });
  }
  // the name of whoever holds the pad, over the player they are moving; made again only when it changes
  function nameUp(w, R, seat, name, col) {
    const L = window.L || {},
      nm = (seat && ((L.state && L.state.names) || L.names || {})[seat]) || name || 'You';
    if (R.key === nm + col) return R.tag;
    if (R.tag) {
      R.tag.removeFromParent();
      R.tag.material.map.dispose();
      R.tag.material.dispose();
    }
    R.key = nm + col;
    R.tag = nameTag(w.T, nm, col);
    R.tag.scale.set(1.5 * R.tag.userData.ar * 0.55, 1.5 * 0.55, 1);
    R.r.material.color.set(col);
    w.sc.add(R.tag);
    return R.tag;
  }
  function aimMake(w) {
    const { T, sc } = w;
    const n = 26,
      geo = new T.SphereGeometry(0.17, 10, 8),
      mat = new T.MeshBasicMaterial({ color: 0xffffff });
    w.aimDots = new T.InstancedMesh(geo, mat, n);
    w.aimDots.count = 0;
    w.aimDots.frustumCulled = false;
    sc.add(w.aimDots);
    w.aimRing = new T.Mesh(
      new T.RingGeometry(0.9, 1.15, 36),
      new T.MeshBasicMaterial({ color: 0xffe14a, depthWrite: false }),
    );
    w.aimRing.rotation.x = -Math.PI / 2;
    w.aimRing.position.y = 0.05;
    w.aimRing.visible = false;
    sc.add(w.aimRing);
    w.aimMark = new T.Mesh(new T.SphereGeometry(0.35, 14, 10), new T.MeshBasicMaterial({ color: 0xffe14a }));
    w.aimMark.visible = false;
    sc.add(w.aimMark);
  }
  function fxMake(w) {
    // goal confetti
    const { T, sc } = w;
    const n = 260;
    const geo = new T.PlaneGeometry(0.35, 0.22),
      mat = new T.MeshBasicMaterial({ side: 2 });
    w.conf = new T.InstancedMesh(geo, mat, n);
    w.conf.count = 0;
    w.conf.frustumCulled = false;
    sc.add(w.conf);
    w.confP = [];
  }
  // keep one figure per engine player; the human stars use their own character
  function figsFor(w, S, info) {
    const { T, sc } = w;
    const key = S.P.map(p => KTf(p).join() + p.sk + p.hr + p.r).join('|') + '/' + JSON.stringify(info.seats);
    if (w.figKey === key) return;
    w.figKey = key;
    w.figs.forEach(f => f.g && f.g.removeFromParent());
    w.figs = [];
    // which engine player is each human: forwards first, then midfielders, then defenders
    const star = {};
    [0, 1].forEach(t => {
      const seats = (info.seats && info.seats[t]) || [];
      const pool = S.P.filter(p => p.t === t && p.r !== 'G').sort(
        (a, b) => 'FMD'.indexOf(a.r) - 'FMD'.indexOf(b.r) || a.i - b.i,
      );
      seats.forEach((s, k) => {
        if (pool[k]) star[pool[k].i] = s;
      });
    });
    w.star = star;
    S.P.forEach((p, k) => {
      const f = { i: p.i, seat: star[p.i] || null, g: null, own: null, num: (k % 11) + 1 };
      if (!f.seat) {
        f.g = footballer(w, KTf(p), p.sk, p.hr, p.r === 'G', (k % 11) + 1);
        sc.add(f.g);
      }
      w.figs.push(f);
    });
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* team colours (your team = your colour) + full-character bots near the camera */
  /*
   * soccer kit details: white (or dark on a light shirt) collar, cuffs and side panels, team-colour
   * stripe on the shorts, white sock tops
   */
  const sockKit = (k, num) => {
    const lt = (() => {
        const v = parseInt(String(k[0]).slice(1), 16);
        return (((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255 > 0.78;
      })(),
      tr = lt ? '#2A2D3A' : '#FFFFFF';
    return {
      shirt: k[0],
      shorts: k[1],
      socks: k[2],
      boots: '#1b1b1f',
      num,
      trim: tr,
      collar: tr,
      panels: 1,
      side: k[1] === k[0] ? tr : k[0],
      sockTop: k[2] === '#FFFFFF' || k[2] === '#F2F2EE' ? k[0] : '#FFFFFF',
    };
  };
  let KTV = null;
  const KTf = p => (KTV && KTV[p.t]) || p.kit;
  function teamKits(S, info) {
    KTV = null;
    if (!W) return info;
    const T = W.T,
      K = info.KITS || [],
      M = S.M,
      sd = info.seats || [],
      s0 = (sd[0] || [])[0],
      s1 = (sd[1] || [])[0];
    const a = (s0 && pcolOf(s0)) || null;
    if (!a) return info;
    const k1 = K[M.op.kit] || ['#888', '#fff', '#888'];
    const b = s1
      ? farCol(T, a, pcolOf(s1) || k1[0], ['#E8463C', '#2BB673', '#8A4FE0', '#F28C28', '#1E73BE'])
      : farCol(
          T,
          a,
          k1[0],
          K.map(k => k[0]),
        );
    KTV = [[a, '#F2F2EE', a], b === k1[0] && !s1 ? k1 : [b, '#F2F2EE', b]];
    const K2 = K.slice();
    K2[M.my.kit] = KTV[0];
    K2[M.op.kit] = KTV[1];
    return Object.assign({}, info, { KITS: K2 });
  }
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
  function botsPost(w, S) {
    const items = [],
      cel = S.cel && S.ph === 'after' && S.t - S.cel.t < 3;
    w.figs.forEach(f => {
      if (!f.g || !f.g.visible || !f.p) return;
      const p = f.p,
        k = KTf(p),
        gk = p.r === 'G';
      items.push({
        key: f.i,
        g: f.g,
        kit: gk ? { shirt: '#2E2E2E', shorts: '#2E2E2E', socks: '#444444', boots: '#1b1b1f' } : sockKit(k, f.num),
        yaw: f.g.rotation.y,
        fell: p.sl > 0 || p.rsl || p.dn > 0,
        tilt: p.sl > 0 || p.rsl ? -1.2 : 0,
        mood: cel ? (p.t === S.cel.team ? 'win' : 'sad') : null,
      });
    });
    botSwap(
      w,
      items,
      14 /* 14 nearest are full characters (the rest are off screen in the closer camera) */ /* every bot is a full character */,
      PH * 1.04,
    );
  }
  function animFig(f, p, S, dt, now) {
    const u = f.g.userData,
      sp = Math.hypot(p.vx || 0, p.vy || 0),
      run = Math.min(1, sp / 6);
    u.ph += dt * (4 + sp * 1.6);
    const sw = Math.sin(u.ph) * 0.9 * run;
    u.legs[0].rotation.x = sw;
    u.legs[1].rotation.x = -sw;
    u.arms[0].rotation.x = -sw * 0.8;
    u.arms[1].rotation.x = sw * 0.8;
    u.body.position.y = Math.abs(Math.cos(u.ph)) * 0.08 * run;
    u.body.rotation.x = run * 0.12;
    const sl = p.sl > 0 || p.rsl,
      dn = p.dn > 0 && !sl,
      dive = p.dvT && S.t - p.dvT < 0.7 && p.r === 'G';
    u.body.rotation.z = 0;
    if (sl) {
      u.body.rotation.x = -1.35;
      u.body.position.y = 0.35;
      u.legs[0].rotation.x = 0.3;
      u.legs[1].rotation.x = 0.6;
    } else if (dn) {
      u.body.rotation.x = 1.45;
      u.body.position.y = 0.3;
    } else if (dive) {
      u.body.rotation.z = (p.dive || 1) * -1.25;
      u.body.position.y = 0.7;
    }
    // celebrate: arms up
    if (S.cel && S.ph === 'after' && p.t === S.cel.team && S.t - S.cel.t < 2.6) {
      u.arms[0].rotation.x = -2.6 + Math.sin(now / 120) * 0.3;
      u.arms[1].rotation.x = -2.6 - Math.sin(now / 120) * 0.3;
      u.body.position.y = Math.abs(Math.sin(now / 180)) * 0.4;
    }
  }
  /* in a close-up the star of it turns to the camera */
  /* who struck the ball just now */
  function kickSee(w, S, now) {
    const B = S.ball,
      P = S.P;
    if (!B || B.kt == null || S._rp) {
      if (w.kk9) w.kk9 = null;
      if (B) w.kt9 = B.kt;
      return;
    }
    if (B.kt !== w.kt9) {
      const first = w.kt9 === undefined && S.t - B.kt > 0.3;
      w.kt9 = B.kt;
      const c = P[B.kp],
        v = Math.hypot(B.vx || 0, B.vy || 0);
      if (!first && c && !(B.o >= 0) && !(c.sl > 0) && !(c.dn > 0) && v > 3 && Math.hypot(c.x - B.x, c.y - B.y) < 3.5)
        w.kk9 = {
          k: B.kp,
          t: now,
          head: c.jump === B.kt,
          yaw: Math.atan2(B.vx, B.vy),
          pw: Math.max(0.45, Math.min(1, v / 22)),
        };
    }
    if (w.kk9 && now - w.kk9.t > 520) w.kk9 = null;
  }
  function kickPost(w, S, now) {
    const K = w.kk9;
    if (!K) return;
    const f = w.figs[K.k],
      s = f && (f.seat || 'bt' + f.i),
      r = s && w.figures3D && w.figures3D[s];
    if (!r || !r.wrap || !r.wrap.visible) return;
    const e = (now - K.t) / 1000;
    if (K.head) {
      const u = Math.min(1, e / 0.46);
      r.wrap.position.y += 0.62 * Math.sin(Math.PI * Math.sqrt(u));
    } else act(w, r, 'kick', e + 0.02, K.pw);
  }
  function yawCel(w, S, f, p, k) {
    if (w.kk9 && w.kk9.k === k) return (f.yaw = w.kk9.yaw);
    const cd = k != null && w.celD && w.celD.get(k);
    if (cd) {
      if (cd.run) return cd.yaw;
      if (cd.mate && w.camP) return Math.atan2(w.camP.x - p.x, w.camP.z - p.y);
    }
    const y = yawOf(f, p);
    const celOn = S.cel && S.ph === 'after' && !S.rp && S.t - S.cel.t < 3.2,
      fin = S.final && (S.ph === 'ft' || S.over);
    if ((celOn && k != null && S.cel.i === k) || (fin && w.finP && (w.finP === p || w.finP === S.P[k]))) {
      if (w.camP) return Math.atan2(w.camP.x - p.x, w.camP.z - p.y);
    }
    return y;
  }
  function yawOf(f, p) {
    const vx = p.vx || 0,
      vy = p.vy || 0;
    if (Math.hypot(vx, vy) > 0.4) f.yaw = Math.atan2(vx, vy);
    else if (f.yaw == null) f.yaw = Math.atan2(p.fa || 1, 0);
    return f.yaw;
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
        if (!rain) a.setX(i, a.getX(i) + Math.sin(now / 900 + i) * dt * 0.4);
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
  function wxSet(w, S) {
    const { T } = w;
    const k = S.wx || 'clear';
    if (w.wxK === k) return;
    w.wxK = k;
    const night = k === 'night';
    w.sc.background = night ? w.skyNight : w.skyDay;
    w.hemi.intensity = night ? 0.45 : 1.05;
    w.hemi.color.set(night ? '#9fb3ff' : '#eef6ff');
    w.sun.intensity = night ? 1.6 : 2.5;
    w.sun.color.set(night ? '#e8f0ff' : '#fff0da');
    w.lights.forEach(l => (l.material.emissiveIntensity = night ? 2.2 : 0.2));
    w.pitch.material.map = k === 'snow' ? w.mkSnow() : w.grassDay;
    w.pitch.material.needsUpdate = true;
    w.wxP.visible = k === 'snow' || k === 'rain';
    w.wxP.material.size = k === 'rain' ? 0.09 : 0.24;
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
  const winT = S =>
    S.liveRes
      ? S.liveRes.w
      : S.M.sc[0] > S.M.sc[1]
        ? 0
        : S.M.sc[1] > S.M.sc[0]
          ? 1
          : S.pens
            ? S.pens.k[0] > S.pens.k[1]
              ? 0
              : 1
            : -1;
  /* celebration crowd: team-mates run in beside the scorer/winner, opponents step back */
  function celPos(w, S, now) {
    const celOn = S.cel && S.ph === 'after' && !S.rp && S.t - S.cel.t < 3.2,
      fin = S.final && (S.ph === 'ft' || S.over);
    let C = null,
      tm = -1,
      key = '';

    if (celOn && S.P[S.cel.i]) {
      C = S.P[S.cel.i];
      tm = S.cel.team;
      key = 'g' + S.cel.t;
    } else if (fin && w.finP) {
      C = w.finP;
      tm = winT(S) === -1 ? C.t : winT(S);
      key = 'f';
    }
    if (!C) {
      w.celD = null;
      w.celKey = '';
      return;
    }
    if (w.celKey !== key) {
      w.celKey = key;
      w.celT0 = now;
      w.celS = new Map();
      const cx = w.camP ? w.camP.x : C.x,
        cz = w.camP ? w.camP.z : C.y + 9,
        a0 = Math.atan2(cx - C.x, cz - C.y);
      const mates = S.P.map((p, k) => [p, k])
        .filter(([p]) => p !== C && !p.off && p.t === tm && p.r !== 'G')
        .sort((a, b) => Math.hypot(a[0].x - C.x, a[0].y - C.y) - Math.hypot(b[0].x - C.x, b[0].y - C.y))
        .slice(0, 3);
      mates.forEach(([p, k], j) => {
        const sd = j % 2 ? -1 : 1,
          a = a0 + sd * (1.25 + 0.55 * Math.floor(j / 2)),
          r = 1.75 + 0.35 * Math.floor(j / 2);
        w.celS.set(k, {
          x0: p.x,
          y0: p.y,
          tx: C.x + Math.sin(a) * r,
          ty: C.y + Math.cos(a) * r,
          mate: 1,
          d: 0.12 + j * 0.18,
        });
      });
      S.P.forEach((p, k) => {
        if (p.off || p.t === tm || w.celS.has(k)) return;
        const dx = p.x - C.x,
          dy = p.y - C.y,
          d = Math.hypot(dx, dy),
          R = 5.5;
        if (d < R) {
          const ux = d > 0.01 ? dx / d : 1,
            uy = d > 0.01 ? dy / d : 0;
          w.celS.set(k, { x0: p.x, y0: p.y, tx: C.x + ux * R, ty: C.y + uy * R, d: 0 });
        }
      });
    }
    const e = (now - w.celT0) / 1000;
    w.celD = new Map();
    w.celS.forEach((o, k) => {
      const span = o.mate ? Math.max(0.6, Math.hypot(o.tx - o.x0, o.ty - o.y0) / 7.5) : 0.7,
        f = Math.min(1, Math.max(0, (e - o.d) / span)),
        q = f * f * (3 - 2 * f);
      w.celD.set(k, {
        x: o.x0 + (o.tx - o.x0) * q,
        y: o.y0 + (o.ty - o.y0) * q,
        run: f > 0 && f < 1,
        yaw: Math.atan2(o.tx - o.x0, o.ty - o.y0),
        mate: o.mate,
        done: f >= 1,
      });
    });
  }
  /* bodies never stand inside each other; the one with the ball keeps the spot, the others ease aside */
  function sepTick(w, S, dt) {
    const O = w.sepO || (w.sepO = new Map()),
      P = S.P,
      n = P.length,
      A = w.sepA || (w.sepA = []),
      R = 1.25,
      hold = S.ball && S.ball.o;
    for (let i = 0; i < n; i++) {
      const a = A[i] || (A[i] = { x: 0, y: 0 });
      a.x = a.y = 0;
    }
    if (!(w.celD && w.celD.size))
      for (let i = 0; i < n; i++) {
        const p = P[i];
        if (p.off || p.sl > 0 || p.rsl || p.dn > 0) continue;
        for (let j = i + 1; j < n; j++) {
          const q = P[j];
          if (q.off || q.sl > 0 || q.rsl || q.dn > 0) continue;
          let dx = q.x - p.x,
            dy = q.y - p.y,
            d = Math.hypot(dx, dy);
          if (d >= R) continue;
          if (d < 0.05) {
            const g = i * 2.4 + j;
            dx = Math.cos(g);
            dy = Math.sin(g);
            d = 1;
            var k = R;
          } else k = R - d;
          const pi = p.i === hold || p.r === 'G',
            qi = q.i === hold || q.r === 'G',
            wp = pi ? 0 : qi ? 1 : 0.5,
            wq = qi ? 0 : pi ? 1 : 0.5;
          dx /= d;
          dy /= d;
          A[i].x -= dx * k * wp;
          A[i].y -= dy * k * wp;
          A[j].x += dx * k * wq;
          A[j].y += dy * k * wq;
        }
      }
    const e = 1 - Math.exp(-7 * Math.min(0.1, dt || 0.016));
    for (let i = 0; i < n; i++) {
      let o = O.get(i);
      if (!o) O.set(i, (o = { x: 0, y: 0 }));
      const m = Math.hypot(A[i].x, A[i].y),
        c = m > 1.3 ? 1.3 / m : 1;
      o.x += (A[i].x * c - o.x) * e;
      o.y += (A[i].y * c - o.y) * e;
    }
  }
  const sepOf = (w, k) => (w.sepO && w.sepO.get(k)) || { x: 0, y: 0 };
  function draw(w, S, info, now, dt) {
    (w.youMs || []).forEach(m => {
      m.tag.visible = m.ring.visible = false;
    });
    const { T } = w;
    figsFor(w, S, info);
    wxSet(w, S);
    wxTick(w, now, dt);
    try {
      celPos(w, S, now);
    } catch (e) {
      w.celD = null;
    }
    const GN = window.GN3DG;
    sepTick(w, S, dt);
    kickSee(w, S, now);
    S.P.forEach((p0, k) => {
      const f = w.figs[k];
      if (!f) return;
      const vis = !p0.off;
      const cd = w.celD && w.celD.get(k);
      const p = cd
        ? Object.assign(Object.create(p0), { x: cd.x, y: cd.y, vx: cd.run ? 4 : 0, vy: 0 })
        : Object.assign(Object.create(p0), { x: p0.x + sepOf(w, k).x, y: p0.y + sepOf(w, k).y });
      if (f.seat) {
        let o = null;
        const moving = Math.hypot(p.vx || 0, p.vy || 0) > 0.6;
        let mood = moving ? 'walk' : 'idle';
        if (S.cel && S.ph === 'after' && S.t - S.cel.t < 3) mood = p.t === S.cel.team ? 'win' : 'sad';
        let wm = null;
        if (S.final) {
          const wt = winT(S);
          mood = wt === p.t ? 'win' : wt === -1 ? 'idle' : 'sad';
          if (wt !== -1 && (S.ph === 'ft' || S.over)) {
            wm = { won: wt === p.t, mv: moveOf(f.seat, wt === p.t) };
            mood = wm.won
              ? wm.mv === 'cheer'
                ? 'cheer'
                : wm.mv === 'hop'
                  ? 'win'
                  : 'happy'
              : wm.mv === 'hang'
                ? 'sad'
                : 'happy';
          }
        } /* own win/lose moves */ else if ((p.sl > 0 || p.rsl || p.dn > 0) && mood !== 'win') mood = 'shocked';
        if (cd && cd.run) mood = 'walk';
        try {
          o =
            GN &&
            GN.fig(w, f.seat, mood, {
              h: PH * 1.04,
              yaw: turnTo(f, yawCel(w, S, f, p, k), p.x, p.y),
              kit: sockKit(KTf(p), f.num),
            });
        } catch (e) {
          if (API.err.length < 6) API.err.push('fig ' + e.message);
        }
        if (o) {
          const ym = youMark(T, o, f.seat, w, 1.4);
          if (!(w.youMs || (w.youMs = [])).includes(ym)) w.youMs.push(ym);
          o.visible = vis;
          o.position.set(p.x, 0, p.y);
          youPlace(ym, o, PH * 1.04 + 1.15, vis);
          o.userData.fig = 1;
          const r = GN.rec(w, f.seat);
          if (r && r.p && r.p.mixer) r.p.mixer.timeScale = moving ? clamp(Math.hypot(p.vx, p.vy) / 2.2, 1, 2.6) : 1;
          const rw = r && r.wrap;
          if (wm && rw) {
            const M2 = winMove(w, rw, f.seat, wm.won, performance.now());
            o.position.y = M2.hop;
          } else if (rw && w.poses) w.poses.delete(rw);
          const sl = p.sl > 0 || p.rsl,
            dn = p.dn > 0 && !sl;
          o.rotation.x = 0;
          o.rotation.z = 0;
          const fa9 = fallK(w, 'o' + k, sl ? -1.2 : dn ? 1.3 : 0, p.x, p.y);
          if (fa9) {
            o.rotation.order = 'YXZ';
            o.rotation.x = fa9;
            o.position.y = 0.2 * Math.min(1.25, Math.abs(fa9));
          }
        }
      } else if (f.g) {
        f.p = p;
        f.g.visible = vis;
        if (!vis) return;
        f.g.position.set(p.x, 0, p.y);
        f.g.rotation.y = yawCel(w, S, f, p, k);
        animFig(f, p, S, dt, now);
      }
    });
    // ball
    const B = S.ball;
    w.ball.position.set(B.x, BALL + (B.z || 0) * VS, B.y);
    w.ball.rotation.x += (B.vx || 0) * dt * 0.8;
    w.ball.rotation.z -= (B.vy || 0) * dt * 0.8;
    w.ballSh.position.set(B.x, 0.03, B.y);
    w.ballSh.scale.setScalar(1 / (1 + (B.z || 0) * 0.25));
    // who you control
    [0, 1].forEach(t => {
      const R = w.rings[t],
        at =
          !S.hum[t] || S.rp
            ? -1
            : S.ph === 'play'
              ? S.sel[t]
              : S.ph === 'pen' && S.pen
                ? S.pen.t === t
                  ? S.pen.tk
                  : S.pen.k
                : -1,
        ctl = S.P[at] || null;
      R.r.visible = !!ctl && !ctl.off;
      if (R.tag) R.tag.visible = R.r.visible;
      if (!R.r.visible) return;
      const tag = nameUp(
        w,
        R,
        (info.up || [])[t],
        t ? S.M.op.name : S.M.my.name,
        info.KITS[t ? S.M.op.kit : S.M.my.kit][0],
      );
      const so = sepOf(w, at);
      R.r.position.set(ctl.x + so.x, 0.04, ctl.y + so.y);
      R.r.scale.setScalar(1 + Math.sin(now / 200) * 0.06);
      tag.visible = true;
      tag.position.set(ctl.x + so.x, PH * 1.04 + 1.1 + Math.abs(Math.sin(now / 260)) * 0.12, ctl.y + so.y);
    });
    // while the ball is in play the names stand over the players being moved, so nobody has two
    if ((S.ph === 'play' || S.ph === 'pen') && (S.hum[0] || S.hum[1]))
      (w.youMs || []).forEach(m => {
        m.tag.visible = m.ring.visible = false;
      });
    // aim line in 3D (same maths as the pixel game)
    const Z = info.Z;
    let A = null,
      tm = -1;
    [0, 1].forEach(t => {
      if (!A && S.hum[t] && S.ph === 'play') {
        const a = Z.aimInfo(S, t) || (S.aimN && S.aimN[t]);
        if (a) {
          A = a;
          tm = t;
        }
      }
    });
    const c = A ? S.P[S.ball.o] : null;
    if (A && c) {
      const n = Math.min(26, Math.max(4, Math.round(A.dist / 1.6))),
        m4 = new T.Matrix4();
      for (let i = 1; i <= n; i++) {
        const f2 = i / n,
          x = c.x + A.ux * A.dist * f2,
          y = c.y + A.uy * A.dist * f2,
          z = A.loft ? 4 * f2 * (1 - f2) * Math.min(9, A.dist * 0.35) : 0;
        m4.makeTranslation(x, 0.25 + z * VS, y);
        w.aimDots.setMatrixAt(i - 1, m4);
      }
      w.aimDots.count = n;
      w.aimDots.instanceMatrix.needsUpdate = true;
      w.aimRing.visible = !A.shot;
      if (!A.shot) w.aimRing.position.set(A.tx, 0.05, A.ty);
      w.aimMark.visible = !!A.shot;
      if (A.shot) {
        const gx = (tm === 0) === (S.half === 1) ? L : 0;
        w.aimMark.position.set(gx, 1.2 * VS, clamp(A.cy, G0 - 5, G1 + 5));
      }
    } else {
      w.aimDots.count = 0;
      w.aimRing.visible = false;
      w.aimMark.visible = false;
    }
    // confetti on a goal
    if (S.cel && S.ph === 'after' && S.t - S.cel.t < 0.1 && w.confFor !== S.cel.t) {
      w.confFor = S.cel.t;
      const K = info.KITS,
        M = S.M,
        kit = K[S.cel.team ? M.op.kit : M.my.kit];
      w.confP = [];
      const gx = B.x;
      for (let i = 0; i < 260; i++)
        w.confP.push({
          p: new T.Vector3(gx + (Math.random() - 0.5) * 8, 6 + Math.random() * 6, MID + (Math.random() - 0.5) * 14),
          v: new T.Vector3((Math.random() - 0.5) * 6, Math.random() * 6, (Math.random() - 0.5) * 6),
          r: new T.Euler(Math.random() * 6, Math.random() * 6, 0),
          c: new T.Color([kit[0], kit[1], '#FFE14A'][i % 3]),
        });
    }
    if (w.confP.length) {
      const m4 = new T.Matrix4(),
        q = new T.Quaternion();
      let n = 0;
      w.confP.forEach(o => {
        o.v.y -= 6 * dt;
        o.v.multiplyScalar(1 - 1.4 * dt);
        o.p.addScaledVector(o.v, dt);
        o.r.x += dt * 5;
        o.r.y += dt * 3;
        if (o.p.y < 0) return;
        q.setFromEuler(o.r);
        m4.compose(o.p, q, new T.Vector3(1, 1, 1));
        w.conf.setMatrixAt(n, m4);
        w.conf.setColorAt(n, o.c);
        n++;
      });
      w.conf.count = n;
      w.conf.instanceMatrix.needsUpdate = true;
      if (w.conf.instanceColor) w.conf.instanceColor.needsUpdate = true;
      if (!n) w.confP = [];
    }
    // weather drift around the camera
    // camera: a TV broadcast camera from the main stand, following the engine's own camera
    /*
     * stadium life (fans, banners), kick trail + puffs, net flash, fireworks, close-ups on goals, a
     * low slow-motion replay camera, a win celebration
     */
    if (!w.clouds) {
      w.clouds = [];
      const cm = new T.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 1,
          emissive: '#ffffff',
          emissiveIntensity: 0.25,
        }),
        sg = new T.SphereGeometry(1, 14, 10); /* puffy clouds round the sky */
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3,
          r = 120 + Math.random() * 40,
          g = new T.Group();
        for (let k = 0; k < 6; k++) {
          const m = new T.Mesh(sg, cm);
          const sc = 5 + Math.random() * 4;
          m.scale.set(sc * 1.3, sc * 0.8, sc);
          m.position.set(
            (k - 2.5) * 6 + Math.random() * 3,
            Math.random() * 3 - Math.abs(k - 2.5) * 1.2,
            Math.random() * 4,
          );
          g.add(m);
        }
        g.position.set(L / 2 + Math.cos(a) * r, 34 + Math.random() * 16, WD / 2 + Math.sin(a) * r);
        g.lookAt(L / 2, g.position.y, WD / 2);
        w.sc.add(g);
        w.clouds.push(g);
      }
    }
    if (w.clouds)
      w.clouds.forEach((g, i) => {
        g.visible = w.wxK !== 'night';
        const a = Math.atan2(g.position.z - WD / 2, g.position.x - L / 2) + dt * 0.004,
          r = Math.hypot(g.position.z - WD / 2, g.position.x - L / 2);
        g.position.x = L / 2 + Math.cos(a) * r;
        g.position.z = WD / 2 + Math.sin(a) * r;
      });
    if (!w.fans) {
      try {
        fansUp(w);
        fansPlus(w);
      } catch (e) {
        w.fans = w.fans || [];
        API.err.push('fans ' + e.message);
      }
      try {
        grassDetail(T, w.pitch.material, 0.9, 0.8);
      } catch (error) {
        report(error);
      }
    } /* people-like fans, grass up close */
    {
      const K = info.KITS,
        M = S.M,
        ink = c => (hueOf(T, c).l > 0.62 ? '#2A2D3A' : '#ffffff'),
        tm = [
          [M.my.name, K[M.my.kit][0]],
          [M.op.name, K[M.op.kit][0]],
        ].sort((x, y) => (String(x[0]) < String(y[0]) ? -1 : 1));
      const fz = -9 - 10 * 1.6 + 0.5,
        sx0 = -12 - 8 * 1.6 + 0.5,
        sx1 = L + 12 + 8 * 1.6 - 0.5,
        hy = 10 * 0.9 + 2.6,
        sy = 8 * 0.9 + 2.6;
      try {
        banners(
          w,
          [
            [-4, fz, L + 4, fz, hy, 0],
            [sx0, MID - WD / 2, sx0, MID + WD / 2, sy, Math.PI / 2],
            [sx1, MID - WD / 2, sx1, MID + WD / 2, sy, -Math.PI / 2],
          ],
          tm.map(([name, c1]) => ({ name, c1, c2: ink(c1) })),
        );
      } catch (e) {
        if (API.err.length < 8) API.err.push('ban ' + e.message);
      }
    }
    const celOn = S.cel && S.ph === 'after' && !S.rp && S.t - S.cel.t < 3.2,
      fin = S.final && (S.ph === 'ft' || S.over),
      hype = celOn || fin;
    fansTick(w, now, hype);
    fansPlusTick(w, now, hype);
    bannersTick(w, now);
    if (celOn || S.rp || fin)
      (w.youMs || []).forEach(m => {
        m.tag.visible = m.ring.visible = false;
      }); /* no rings under feet in close-ups either */ /* no name tags over the close-up */
    if (S.cel && w.goalFor !== S.cel.t) {
      w.goalFor = S.cel.t;
      w.goalX = B.x < L / 2 ? 0 : L;
      w.goalY = B.y;
      w.flashT = now;
      w.fwN = 0;
    }
    /* confetti cannons by the scorer / the winners */ if (
      celOn &&
      S.P[S.cel.i] &&
      w.cnT !== S.cel.t &&
      S.t - S.cel.t > 0.5
    ) {
      w.cnT = S.cel.t;
      const C = S.P[S.cel.i],
        kt = info.KITS[S.cel.team ? S.M.op.kit : S.M.my.kit];
      try {
        party(w, { x: C.x, z: C.y }, [kt[0], kt[1], '#ffffff', '#ffd447', '#ff6fae']);
      } catch (error) {
        report(error);
      }
    }
    if (fin && w.finP && w.finT && now - w.finT > 1600 && (!w.cnF || now - w.cnF > 1800)) {
      w.cnF = now;
      try {
        party(w, { x: w.finP.x, z: w.finP.y }, ['#ffffff', '#ffd447', '#ff6fae', '#7ec8ff', '#9be37a'], 60);
      } catch (error) {
        report(error);
      }
    }
    if (!fin) w.cnF = 0;
    if (celOn || fin) {
      const e = celOn ? S.t - S.cel.t : (now - (w.finT || (w.finT = now))) / 1000,
        gx = celOn ? w.goalX : L / 2;
      if (e > (w.fwN || 0) * 0.65 && (w.fwN || 0) < (fin ? 40 : 4)) {
        w.fwN = (w.fwN || 0) + 1;
        const kt = info.KITS[(celOn ? S.cel.team : Math.max(0, winT(S))) ? S.M.op.kit : S.M.my.kit];
        fwBurst(
          w,
          new T.Vector3(gx + (Math.random() - 0.5) * 30, 16 + Math.random() * 6, MID + (Math.random() - 0.5) * 30),
          [kt[0], kt[1], '#ffffff', '#ffd447'],
        );
      }
    } else if (!S.final) w.finT = 0;
    fwTick(w, dt);
    confettiTick(w, dt, now);
    // net flash: a bright ring that grows out of the goal mouth
    if (!w.flash) {
      w.flash = new T.Mesh(
        new T.RingGeometry(0.7, 1, 48),
        new T.MeshBasicMaterial({
          color: 0xffe36a,
          transparent: true,
          side: T.DoubleSide,
          toneMapped: false,
          depthWrite: false,
        }),
      );
      w.flash.rotation.y = Math.PI / 2;
      w.sc.add(w.flash);
    }
    {
      const e = w.flashT ? (now - w.flashT) / 1000 : 9;
      w.flash.visible = e < 0.7;
      if (w.flash.visible) {
        w.flash.position.set(w.goalX, 1.2 * VS, clamp(w.goalY, G0, G1));
        w.flash.scale.setScalar(1 + e * 9);
        w.flash.material.opacity = 1 - e / 0.7;
      }
    }
    // ball trail on hard kicks, and a puff where the ball is struck
    {
      const spd = Math.hypot(B.vx || 0, B.vy || 0);
      if (!w.trail) {
        w.trail = new T.InstancedMesh(
          new T.SphereGeometry(0.22, 10, 8),
          new T.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.55,
            toneMapped: false,
            depthWrite: false,
          }),
          14,
        );
        w.trail.frustumCulled = false;
        w.sc.add(w.trail);
        w.bh = [];
      }
      w.bh.unshift(w.ball.position.clone());
      if (w.bh.length > 14) w.bh.pop();
      const on = spd > 14 && !S.rp;
      const m4 = new T.Matrix4();
      let n = 0;
      if (on)
        for (let i = 1; i < w.bh.length; i++) {
          const s2 = (1 - i / w.bh.length) * 0.9;
          m4.makeScale(s2, s2, s2).setPosition(w.bh[i]);
          w.trail.setMatrixAt(n++, m4);
        }
      w.trail.count = n;
      w.trail.instanceMatrix.needsUpdate = true;
      if (spd - (w.lastSpd || 0) > 9 && !S.rp)
        fwBurst(w, w.ball.position.clone(), ['#ffffff', '#f4f1ea'], 14, 0.22, 0.45);
      w.lastSpd = spd;
    }
    let P,
      Lk,
      kk = 1 - Math.pow(0.004, dt);
    w.closeOn = null;
    if (S.rp) {
      // low camera by the goal, following the ball in slow motion
      const gx = w.goalX != null ? w.goalX : B.x < L / 2 ? 0 : L,
        sd = gx ? 1 : -1;
      P = new T.Vector3(gx - sd * 1.5, 2.3, G1 + 10);
      const far = Math.abs(B.x - gx),
        near = clamp(far / 26, 0.6, 1);
      Lk = new T.Vector3(B.x * near + gx * (1 - near), 1, B.y);
      w.rpFov = clamp((34 * 15) / Math.max(1, far), 13, 34); /* the camera zooms in while the ball is far away */
      kk = 1 - Math.pow(0.02, dt);
    } else if (celOn && S.P[S.cel.i]) {
      const C = S.P[S.cel.i],
        f = w.figs[S.cel.i],
        yw = f ? yawOf(f, C) : 0,
        o = orbitCam(T, { x: C.x, z: C.y }, S.t - S.cel.t, 9, 3.1, -0.45);
      P = o.P;
      Lk = o.L;
      Lk.y = 2.3;
      kk = 1 - Math.pow(0.01, dt);
      w.closeOn = { x: C.x, z: C.y };
    } else if (fin) {
      const wt = winT(S);
      let c = null;
      S.P.forEach((p, k) => {
        const f = w.figs[k];
        if (!c && f && f.seat && (wt === -1 || p.t === wt) && !p.off) c = p;
      });
      w.finP = c;
      if (c) {
        const tt = (now - w.finT) / 1000,
          ac = Math.atan2(L / 2 - c.x, MID - c.y) + Math.sin(tt * 0.45) * 0.55,
          rr = 7.5;
        P = new T.Vector3(c.x + Math.sin(ac) * rr, 2.3, c.y + Math.cos(ac) * rr);
        Lk = new T.Vector3(c.x, 1.75, c.y);
        /* swing on the pitch side of the winner, never squashed against the stand */ kk = 1 - Math.pow(0.01, dt);
        w.closeOn = { x: c.x, z: c.y };
      }
    }
    if (!P) {
      const zoom = 0.63; /* players bigger in play */ /* closer + lower */ /* closer, players bigger */
      const tx = S.cam.x,
        ty = S.cam.y;
      P = new T.Vector3(tx, 14 * zoom, ty + 39 * zoom);
      Lk = new T.Vector3(tx, 2.1, ty + 1.5); /* the crowd in full, less empty grass in front */
    }
    if (S.pen && (S.ph === 'pen' || S.res?.so) && !w.closeOn && !S.rp) {
      // a penalty: the kicker, the ball and the whole goal in one picture, from the same side as in play
      const g = S.pen.t === 0 ? S.half === 1 : S.half !== 1,
        gx = g ? L : 0,
        x = gx - (g ? 1 : -1) * 5.2;
      P = new T.Vector3(x, 11, MID + 21);
      Lk = new T.Vector3(x, 1.5, MID);
      if (w.penFor !== S.pen) {
        w.penFor = S.pen;
        w.camP = null; /* cut there, no flight across the field */
      }
    }
    {
      const to = S.rp ? w.rpFov || 34 : w.closeOn ? 34 : 24,
        fv = S.rp && Math.abs(to - w.cam.fov) < 22 ? w.cam.fov + (to - w.cam.fov) * Math.min(1, dt * 5) : to;
      if (Math.abs(w.cam.fov - fv) > 0.01) {
        w.cam.fov = fv;
        w.cam.updateProjectionMatrix();
      }
    }
    if (!w.camP) {
      w.camP = P.clone();
      w.camL = Lk.clone();
    }
    w.camP.lerp(P, kk);
    w.camL.lerp(Lk, kk);
    w.cam.position.copy(w.camP);
    w.cam.lookAt(w.camL);
    if (w.nearSt === undefined) w.nearSt = w.sc.getObjectByName('nearStand') || null;
    if (w.nearSt)
      w.nearSt.visible =
        w.camP.z < WD + 7; /* the TV camera sits in the main stand: hide it once the camera is inside */
    w.sun.position.set(w.camL.x - 30, 60, w.camL.z + 25);
    w.sun.target.position.copy(w.camL);
    try {
      botsPost(w, S);
    } catch (e) {
      if (API.err.length < 8) API.err.push('bots ' + e.message);
    }
    try {
      kickPost(w, S, now);
    } catch (e) {
      if (API.err.length < 8) API.err.push('kick ' + e.message);
    }
    if (w.closeOn || S.rp)
      try {
        hideNear(
          w,
          S.rp ? 3 : 6.5,
          w.closeOn || { x: S.ball.x, z: S.ball.y },
          w.closeOn ? 0.12 : 0.4,
          w.closeOn ? 0.35 : 0.8,
          w.closeOn ? true : 'edge',
        ); /* replay: near players at the frame edge step out: anyone nearer than the ball steps out, so nobody is cut at the edge */ /* in a close-up anyone nearer the camera than the scorer steps out */
      } catch (error) {
        report(error);
      } /* nobody between the replay camera and the ball */
    /* held upright the phone shows the middle of the picture, so the picture slides to keep the ball in view */ {
      const D9 = document.documentElement,
        on9 = D9.classList.contains('tv3d') && !D9.classList.contains('land') && !D9.classList.contains('big'),
        lim = on9 ? parseFloat(D9.style.getPropertyValue('--vx')) || 0 : 0;
      let x9 = 0;
      if (lim > 40 && w.ball) {
        const v9 = w.ball.position.clone().project(w.cam);
        if (v9.z < 1) x9 = Math.max(-lim, Math.min(lim, -v9.x * 960 * 0.8));
      }
      w.sx9 = w.sx9 == null ? x9 : w.sx9 + (x9 - w.sx9) * 0.06;
      const t9 = Math.abs(w.sx9) > 1 ? `translateX(${w.sx9.toFixed(1)}px)` : '';
      if (w.cv.style.transform !== t9) w.cv.style.transform = t9;
    }
    figCull(w);
    window.GNB && window.GNB(w.T, w.sc);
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
  /* Lavi Games HUD (DOM, Fredoka/Lilita) */
  function hud(host, S, info, now) {
    let h = host.querySelector('.rs3hud');
    if (!h) {
      h = document.createElement('div');
      h.className = 'rs3hud';
      h.innerHTML =
        '<div class="rs3sb"><span class="clk"></span><span class="t0"></span><b class="sc"></b><span class="t1"></span></div><div class="msg"></div><div class="goal"></div><div class="pw"><i></i><b></b></div><canvas class="mm" width="220" height="142"></canvas><div class="tip"></div>';
      host.appendChild(h);
    }
    const M = S.M,
      K = info.KITS,
      k0 = K[M.my.kit],
      k1 = K[M.op.kit],
      set = (sel, html) => {
        const e = h.querySelector(sel);
        if (e.__h !== html) {
          e.__h = html;
          e.innerHTML = html;
        }
        return e;
      };
    set('.clk', S.rp && !S.final ? '<i class="rec"></i>Replay' : `${S.min || 0}'`);
    set('.t0', `<i style="background:${k0[0]};border-color:${k0[1]}"></i>${esc(M.my.name)}`);
    set('.t1', `${esc(M.op.name)}<i style="background:${k1[0]};border-color:${k1[1]}"></i>`);
    set('.sc', `${M.sc[0]}<em>-</em>${M.sc[1]}${S.pens ? `<small>pens ${S.pens.k[0]}-${S.pens.k[1]}</small>` : ''}`);
    let msg = '',
      sub = '';
    if (S.ph === 'intro') {
      msg = `${M.my.name} v ${M.op.name}`;
      sub = M.label || '';
    } else if (S.ph === 'half') {
      msg = S.tk ? S.tk.txt : '';
      sub = (S.tk && S.tk.sub) || '';
    } else if (S.ph === 'pre' || (S.tk && S.t - S.tk.t < 1.8 && S.ph === 'play')) {
      msg = S.tk ? S.tk.txt : '';
    } else if (S.res && !S.rp && (S.ph === 'after' || S.ph === 'ft') && !S.res.goal) {
      msg = S.res.txt;
      sub = S.res.sub || '';
    }
    if (S.ph === 'pen' && S.pen && !S.pen.kick) {
      msg = 'Penalty!';
      sub = 'Shooter aims on the phone, keeper picks X, A or B';
    }
    if (S.paused) {
      msg = 'Paused';
      sub = 'Press START on a phone to keep playing';
    }
    const nice = t => {
      t = String(t || '');
      if (/[a-z]{2}/.test(t)) return t;
      t = t.toLowerCase().replace(/(^|[.!?:]\s*)([a-z])/g, (m, a, b) => a + b.toUpperCase());
      for (const n of [S.M && S.M.my && S.M.my.name, S.M && S.M.op && S.M.op.name])
        if (n && !/^you$/i.test(n))
          t = t.replace(
            new RegExp('(^|[^a-z])' + String(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z])', 'gi'),
            (m, a) => a + n,
          );
      return t;
    };
    const me = set('.msg', msg ? `<b>${esc(nice(msg))}</b>${sub ? `<small>${esc(sub)}</small>` : ''}` : '');
    me.classList.toggle('on', !!msg);
    const g = S.res && S.res.goal && !S.rp && (S.ph === 'after' || S.ph === 'ft') && S.t - S.res.t < 3.2;
    const ge = set('.goal', g ? `<b>GOAL!</b><small>${esc(S.res.sub || '')}</small>` : '');
    ge.classList.toggle('on', !!g);
    const A = info.Z.aimInfo(S, 0) || info.Z.aimInfo(S, 1);
    const pw = h.querySelector('.pw');
    pw.classList.toggle('on', !!(A && S.ph === 'play'));
    if (A) {
      pw.querySelector('i').style.width = Math.round(A.p * 100) + '%';
      pw.querySelector('i').style.background = A.p > 0.86 && A.shot ? '#ff5a6a' : '#5fe09a';
      set('.pw b', A.shot ? 'Shoot' : A.loft ? 'Cross' : 'Pass');
    }
    const tip = S.ph === 'play' && S.tip ? S.tip.txt : S.pop && S.t - S.pop.t < 2.5 ? S.pop.txt : '';
    const te = set('.tip', tip ? esc(nice(tip)) : '');
    te.classList.toggle('on', !!tip);
    // mini-map
    {
      const fin = S.final && (S.ph === 'ft' || S.over),
        M = S.M,
        wt = fin ? winT(S) : -1;
      const t = !fin ? '' : wt === -1 ? "It's a tie!" : (wt ? M.op.name : M.my.name) + ' wins!';
      try {
        winRibbon(
          h,
          !!fin && true,
          t,
          fin
            ? `${M.my.name} ${M.sc[0]} - ${M.sc[1]} ${M.op.name}${S.pens ? ` (pens ${S.pens.k[0]}-${S.pens.k[1]})` : ''}`
            : '',
        );
      } catch (error) {
        report(error);
      }
      h.classList.toggle('won', !!fin);
    } /* shared win ribbon */
    {
      const W3 = API.W || W;
      let ub = false;
      if (W3 && W3.ball && W3.cam) {
        const v = W3.ball.position.clone().project(W3.cam);
        ub =
          v.z < 1 &&
          v.x > (h.classList.contains('cls') ? 0.58 : 0.64) &&
          v.y > (h.classList.contains('cls') ? 0.12 : 0.22);
      }
      /* the small map steps aside when the ball (a corner kick) is under it */ h.classList.toggle(
        'cls',
        !!(ub || S.rp || (W3 && W3.closeOn) || S.ph === 'ft'),
      );
    } /* no mini map over close-ups and the replay */
    const mm = h.querySelector('.mm'),
      c = mm.getContext('2d'),
      mw = 220,
      mh = 142;
    c.clearRect(0, 0, mw, mh);
    c.fillStyle = 'rgba(42,45,58,.72)';
    c.beginPath();
    c.roundRect(0, 0, mw, mh, 14);
    c.fill();
    const X = x => 10 + (x / L) * (mw - 20),
      Y = y => 10 + (y / WD) * (mh - 20);
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 2;
    c.strokeRect(10, 10, mw - 20, mh - 20);
    c.beginPath();
    c.moveTo(mw / 2, 10);
    c.lineTo(mw / 2, mh - 10);
    c.stroke();
    S.P.forEach(p => {
      if (p.off) return;
      c.fillStyle = K[p.t ? M.op.kit : M.my.kit][0];
      c.beginPath();
      c.arc(X(p.x), Y(p.y), 4, 0, 7);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 1.2;
      c.stroke();
    });
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(X(S.ball.x), Y(S.ball.y), 4.5, 0, 7);
    c.fill();
    c.strokeStyle = '#2A2D3A';
    c.stroke();
    mm.style.display = S.ph === 'play' || S.ph === 'pre' || S.ph === 'after' ? 'block' : 'none';
  }
  const esc = s =>
    String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  try {
    const st = document.createElement('style');
    st.textContent = `
.rs3dcv{position:absolute;inset:0;width:100%;height:100%;display:block}.rbtv.rs3 #arccv{visibility:hidden}.rbtv.rs3{background:#2f7a2a}
.rs3hud{position:absolute;inset:0;pointer-events:none;font-family:Fredoka,"Lavi Text",system-ui,sans-serif;color:#fff}
.rs3hud .rs3sb{position:absolute;left:28px;top:24px;display:flex;align-items:center;gap:0;height:58px;border-radius:999px;background:#2A2D3A;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;font-weight:600;font-size:26px}
.rs3hud .clk{padding:0 18px;height:100%;display:flex;align-items:center;background:#ff6fae;font-family:"Lavi Display",sans-serif;font-size:28px;gap:8px}.rs3hud .clk .rec{width:12px;height:12px;border-radius:50%;background:#fff;animation:rs3b .8s infinite alternate}@keyframes rs3b{to{opacity:.2}}
.rs3hud .t0,.rs3hud .t1{display:flex;align-items:center;gap:10px;padding:0 16px;max-width:400px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rs3hud .t0 i,.rs3hud .t1 i{width:20px;height:20px;border-radius:50%;border:4px solid #fff;flex:none}
.rs3hud .sc{font-family:"Lavi Display",sans-serif;font-weight:400;font-size:38px;color:#FFC1DA;padding:0 8px;display:flex;align-items:center;gap:8px}.rs3hud .sc em{font-style:normal;opacity:.6;font-size:28px}.rs3hud .sc small{font-family:Fredoka,sans-serif;font-size:18px;color:#fff;opacity:.85;margin-left:6px}
.rs3hud.won .msg{display:none!important}.rs3hud .msg{position:absolute;left:50%;top:150px;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:transform .25s cubic-bezier(.2,1.5,.4,1),opacity .2s;background:#fff;color:#2A2D3A;border-radius:28px;padding:10px 34px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3);border:5px solid #ff6fae;max-width:1000px;white-space:nowrap}
.rs3hud .msg.on{transform:translate(-50%,-50%) scale(1);opacity:1}.rs3hud .msg b{display:block;font-family:"Lavi Display",sans-serif;font-weight:400;font-size:42px;line-height:1.1}.rs3hud .msg small{display:block;font-size:22px;font-weight:600;opacity:.8;margin-top:6px}
.rs3hud .goal.on{animation:rs3gout .5s 1.5s forwards}@keyframes rs3gout{to{opacity:0;transform:translate(-50%,-90%) scale(.8)}}.rs3hud .goal{position:absolute;left:50%;top:17%;transform:translate(-50%,-50%) scale(.3);opacity:0;text-align:center;transition:transform .35s cubic-bezier(.2,1.7,.4,1),opacity .2s}.rs3hud .goal.on{transform:translate(-50%,-50%) scale(1);opacity:1}
.rs3hud .goal b{display:block;font-family:"Lavi Display",sans-serif;font-weight:400;font-size:130px;line-height:1;color:#FFC1DA;-webkit-text-stroke:8px #2A2D3A;paint-order:stroke fill;text-shadow:0 12px 0 rgba(0,0,0,.25)}.rs3hud .goal small{display:inline-block;margin-top:10px;font-size:32px;font-weight:600;background:#2A2D3A;border-radius:999px;padding:8px 26px}
.rs3hud .pw{position:absolute;right:40px;bottom:96px;width:300px;height:26px;border-radius:999px;background:#2A2D3A;box-shadow:0 4px 12px rgba(0,0,0,.3);opacity:0;transition:opacity .15s}.rs3hud .pw.on{opacity:1}.rs3hud .pw i{position:absolute;left:4px;top:4px;bottom:4px;border-radius:999px;max-width:292px}.rs3hud .pw b{position:absolute;right:0;bottom:32px;font-family:"Lavi Display",sans-serif;font-weight:400;font-size:30px;text-shadow:0 2px 0 #2A2D3A}
.rs3hud .mm{position:absolute;right:28px;top:24px;width:220px;height:142px;transition:opacity .3s}.rs3hud.cls .mm{opacity:0}
.rs3hud .tip{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);background:rgba(42,45,58,.9);border-radius:999px;padding:10px 28px;font-size:26px;font-weight:600;opacity:0;transition:opacity .2s;white-space:nowrap}.rs3hud .tip.on{opacity:1}`;
    document.head.appendChild(st);
  } catch (error) {
    report(error);
  }
  API.frame = function (el, S, now, info) {
    if (!API.on || failed) return false;
    if (S.final && S.ph === 'ft' && S.rp) S.rp = null; /* the win takes over from a running replay */
    if (!W) {
      if (!loading && window.GN3DG)
        loading = build()
          .then(w => {
            W = w;
          })
          .catch(e => {
            failed = true;
            API.err.push(String((e && e.message) || e));
            console.warn('rs3d off', e);
          });
      return false;
    }
    const host = el.querySelector('.rbtv');
    if (!host || !S || !S.P || !S.M) return false;
    if (S.ph === 'lobby' || S.ph === 'count') return false;
    if (W.cv.parentNode !== host) {
      host.insertBefore(W.cv, host.firstChild);
      host.classList.add('rs3');
      W.figKey = null;
      W.camP = null;
    }
    const dt = Math.min(0.05, (now - W.t) / 1000);
    W.t = now;
    try {
      info = teamKits(S, info);
    } catch (error) {
      report(error);
    }
    try {
      if (hitStop(W, host, now, S.cel && S.cel.t)) {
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
