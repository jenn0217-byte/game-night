/* Made by tools/one-phone-screens.js from public/ui/finish.js. Do not edit here. */
/*
 * one shared graphics finish for the 3D TV games, so they look like one set. GFIN(T, R, scene, opt):
 * call once, right after the scene's lights are made. It gives a game - real sun shadows where it had
 * none (opt.sun) and characters that cast them; - soft see-through shadows instead of black ones
 * (opt.inten, default.62); - a small sky-and-ground reflection so plastic, wood and gloves shine a
 * little (opt.env, 0 = none); - soft contact shading, a light glow and smooth edges (gfx_block, the
 * Mini Golf finish; opt.fin 0 = none). opt: { ds: scale of the world against metres, env, night, fin,
 * inten, bl, ao, cast: 1 = everything solid casts and receives, maxR: biggest thing that casts,
 * people: 0 = characters keep only their round shadow, once: 1 = shadows drawn once per frame for
 * split screens, sun: { light, w, h, at:[x,y,z], map, bias, nb } } Watches the speed: under ~42 fps
 * the contact shading goes, then the whole screen pass. __gfin = 0. Nothing about play, cameras or
 * layout changes.
 */
(() => {
  const PHONE = () => (innerWidth < 900 && innerHeight > innerWidth) || innerHeight < 500;
  let slow = 0;
  const KEY = n => n + '-' + ((window.L && L.state && L.state.key) || ''); /* each game remembers its own speed */
  let fno = 0;
  const tick = () => {
    fno++;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  function envOf(T, R, night) {
    const s = new T.Scene(),
      g = new T.SphereGeometry(10, 24, 16),
      n = g.attributes.position.count,
      c = new Float32Array(n * 3),
      top = new T.Color(night ? '#4a3a78' : '#bcdcff'),
      mid = new T.Color(night ? '#2a2044' : '#f4f1ea'),
      low = new T.Color(night ? '#1a1226' : '#7f8a6c'),
      k = new T.Color();
    for (let i = 0; i < n; i++) {
      const y = g.attributes.position.getY(i) / 10;
      if (y > 0) k.copy(mid).lerp(top, Math.min(1, y * 1.6));
      else k.copy(mid).lerp(low, Math.min(1, -y * 3));
      c[i * 3] = k.r;
      c[i * 3 + 1] = k.g;
      c[i * 3 + 2] = k.b;
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pan = (x, y, z, w, h, v) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 0.94), side: T.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    pan(-4, 7, 4, 4, 3, night ? 6 : 9);
    pan(6, 4, 2, 2, 4, night ? 3 : 4);
    pan(0, 3, -8, 6, 1.2, night ? 2 : 3);
    const pm = new T.PMREMGenerator(R),
      t = pm.fromScene(s, 0.03).texture;
    pm.dispose();
    s.traverse(o => {
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    return t;
  }
  /*
   * soft round shadows on the ground for far scenery the sun's own shadow does not reach (one cheap
   * draw): list = [[x, z, radius],...]
   */
  let sdT = null; /* soft edge for the round shadow under a character */
  function softDisc(T) {
    if (sdT) return sdT;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.45, '#ccc');
    g.addColorStop(0.8, '#444');
    g.addColorStop(1, '#000');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return (sdT = new T.CanvasTexture(c));
  }
  function blobs(T, scene, list, dir, op) {
    if (!list.length) return null;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(24,44,60,.85)');
    g.addColorStop(0.55, 'rgba(24,44,60,.6)');
    g.addColorStop(1, 'rgba(24,44,60,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const geo = new T.PlaneGeometry(2, 2);
    geo.rotateX(-Math.PI / 2);
    const im = new T.InstancedMesh(
        geo,
        new T.MeshBasicMaterial({
          map: t,
          transparent: true,
          opacity: op || 0.55,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
        list.length,
      ),
      m = new T.Matrix4(),
      q = new T.Quaternion(),
      a = Math.atan2(-dir[1], dir[0]);
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), a);
    list.forEach((b, i) =>
      im.setMatrixAt(
        i,
        m.compose(
          new T.Vector3(b[0] + dir[0] * b[2] * 0.7, b[3] || 0.014, b[1] + dir[1] * b[2] * 0.7),
          q,
          new T.Vector3(b[2] * 1.45, 1, b[2]),
        ),
      ),
    );
    im.frustumCulled = false;
    im.userData.gfinS = 1;
    im.renderOrder = -1;
    im.name = 'gfin-blobs';
    scene.add(im);
    return im;
  }
  window.GFIN = function (T, R, scene, opt) {
    if (!T || !R || !scene) return;
    const O = Object.assign(
        { ds: 1, env: 0.16, hm: 0.82, bl: 0.06, ao: 0.42, fin: 1, inten: 0.62, people: 1, maxR: 7, bb: 0.75 },
        opt || {},
      ),
      GA = {},
      phone = PHONE();
    slow = 0;
    try {
      slow = +(sessionStorage.getItem(KEY('gfin-slow')) || 0);
    } catch (error) {
      report(error);
    }
    const S = { on: true, saved: [], blobs: [] },
      isOn = () => window.__gfin == null || +window.__gfin !== 0;
    try {
      if (O.sun && O.sun.light) {
        const s = O.sun,
          l = s.light,
          c = l.shadow.camera,
          at = new T.Vector3(...(s.at || [0, 0, 0])),
          d = l.position.clone().sub(l.target.position);
        if (s.dist) d.setLength(s.dist);
        l.target.position.copy(at);
        l.position.copy(at).add(d);
        if (!l.target.parent) scene.add(l.target);
        R.shadowMap.enabled = true;
        R.shadowMap.type = T.PCFSoftShadowMap;
        l.castShadow = true;
        const m = phone ? 1024 : s.map || 2048;
        l.shadow.mapSize.set(m, m);
        if (c.isOrthographicCamera) {
          c.left = -s.w;
          c.right = s.w;
          c.top = s.h || s.w;
          c.bottom = -(s.h || s.w);
          c.near = Math.max(0.1, d.length() - (s.deep || 40));
          c.far = d.length() + (s.deep || 40);
          c.updateProjectionMatrix();
        }
        l.shadow.bias = s.bias == null ? -0.0004 : s.bias;
        l.shadow.normalBias = s.nb == null ? 0.03 : s.nb;
        S.sun = l;
      }
      if (O.env && !scene.environment) {
        S.env = envOf(T, R, O.night);
        scene.environment = S.env;
        S.ei0 = scene.environmentIntensity;
        scene.environmentIntensity = O.env;
      }
    } catch (e) {
      console.warn('gfin', e);
    }
    const lights = [];
    scene.traverse(o => {
      if (o.isLight && o.shadow) lights.push([o, o.shadow.intensity]);
    });
    const shadowed = !!(R.shadowMap.enabled && lights.some(l => l[0].castShadow));
    const v3 = new T.Vector3(),
      hemis = [];
    scene.traverse(o => {
      if (o.isHemisphereLight || o.isAmbientLight) hemis.push([o, o.intensity]);
    });
    const look = () => {
      scene.traverse(o => {
        if (!o.isMesh || o.userData.gfinS) return;
        const m = o.material;
        if (!m) return;
        o.userData.gfinS = 1;
        if (m.transparent && m.opacity < 0.02 && m.depthWrite && !Array.isArray(m)) m.depthWrite = false;
        /* see-through helper planes left dark edges in the contact shading */ if (!shadowed) return;
        if (o.customDepthMaterial && O.people) {
          if (!o.castShadow) {
            o.castShadow = true;
            S.ppl = 1;
          }
          return;
        }
        if (
          m.isMeshBasicMaterial &&
          m.transparent &&
          o.geometry.type === 'CircleGeometry' &&
          m.color.getHSL({}).l < 0.3 &&
          m.opacity > 0.1 &&
          m.opacity < 0.5 &&
          !m.userData.gfinB &&
          (O.cast || O.people)
        ) {
          m.userData.gfinB = m.opacity;
          S.blobs.push(m);
          m.opacity *= O.bb;
          if (!m.alphaMap && !m.map) {
            m.userData.gfinA = 1;
            m.alphaMap = softDisc(T);
            m.needsUpdate = true;
          }
          return;
        }
        if (
          !O.cast ||
          o.isSkinnedMesh ||
          Array.isArray(m) ||
          m.isMeshBasicMaterial ||
          m.isShaderMaterial ||
          m.side === T.BackSide ||
          o.userData.ink ||
          o.userData.gnbNo
        )
          return;
        o.receiveShadow = true;
        if (
          m.transparent ||
          o.geometry.type === 'PlaneGeometry' ||
          o.geometry.type === 'CircleGeometry' ||
          o.geometry.type === 'RingGeometry'
        )
          return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        o.getWorldScale(v3);
        if (o.geometry.boundingSphere.radius * Math.max(v3.x, v3.y, v3.z) <= O.maxR * O.ds) o.castShadow = true;
      });
    };
    /* before/after switch: puts the old light back while window.__gfin = 0 */
    const flip = on => {
      S.on = on;
      lights.forEach(([l, i0]) => {
        l.shadow.intensity = on ? Math.min(i0, O.inten) : i0;
        if (l === S.sun) {
          if (!S.drawn) l.castShadow = !S.nosh;
          if (!on || S.nosh) l.shadow.intensity = 0;
        }
      });
      /* once drawn, the light keeps its shadow slot (turning that off mid-game rebuilds every shader: a 3 second freeze); the map just stops being drawn */ if (
        S.env
      )
        hemis.forEach(([l, i0]) => {
          l.intensity = i0 * (on ? O.hm : 1);
        });
      S.blobs.forEach(m => {
        m.opacity = m.userData.gfinB * (on ? (S.nosh ? 1 : O.bb) : 1);
        if (m.userData.gfinA && !!m.alphaMap !== on) {
          m.alphaMap = on ? softDisc(T) : null;
          m.needsUpdate = true;
        }
      });
      if (S.env) scene.environment = on ? S.env : null;
    };
    /* slow device: the shadows this kit added go off again, the soft round ones stay */
    try {
      S.nosh = !!sessionStorage.getItem(KEY('gfin-nosh'));
    } catch (error) {
      report(error);
    }
    flip(true);
    let lastF = -1,
      t0 = 0,
      n = 0,
      lt = 0;
    const r1 = R.render.bind(R);
    R.render = function (sc, cam) {
      if (sc !== scene) return r1(sc, cam);
      const on = isOn();
      if (on !== S.on) flip(on);
      if (on) {
        const nw = performance.now();
        if (nw - lt > 900 || !lt) {
          lt = nw;
          try {
            look();
          } catch (e) {
            console.warn('gfin look', e);
          }
        }
        if (fno !== lastF) {
          n++;
          if (!S.born) S.born = nw;
          if (nw - S.born < 7000) {
            t0 = nw;
            n = 0;
          } else if (nw - t0 > 3000) {
            const f = (n * 1000) / (nw - t0);
            if (t0 && nw - t0 < 4500 && n > 12 && f < 42 && slow < 2 && GA.gfxLvl > 0 && !document.hidden) {
              slow++;
              try {
                sessionStorage.setItem(KEY('gfin-slow'), slow);
              } catch (error) {
                report(error);
              }
            }
            if (t0 && nw - t0 < 6000 && n > 2 && S.sun && !S.nosh && !document.hidden && GA.gfxLvl === 0) {
              S.low = f < 34 ? (S.low || 0) + 1 : 0;
              if (S.low > 1) {
                S.nosh = true;
                try {
                  sessionStorage.setItem(KEY('gfin-nosh'), 1);
                } catch (error) {
                  report(error);
                }
                flip(true);
              }
            }
            t0 = nw;
            n = 0;
          }
        }
      }
      const hold = !!S.sun && S.drawn && (S.nosh || !on);
      if (O.once || hold) {
        R.shadowMap.autoUpdate = false;
        if (hold) R.shadowMap.needsUpdate = false;
        else if (fno !== lastF) R.shadowMap.needsUpdate = true;
      } else if (S.sun) R.shadowMap.autoUpdate = true;
      lastF = fno;
      S.drawn = true;
      GA.gfxLvl = !on || !O.fin || phone ? 0 : 2 - slow;
      return r2(sc, cam);
    };
    GA.gfxDs = O.ds;
    if (O.bl != null) GA.gfxBl = O.bl;
    GA.gfxAO = O.ao;
    /*
     * a screen finish on top of the same 3D scene, nothing in the course changes. Soft contact
     * shading in corners and under things (screen-space ambient occlusion), a gentle glow on the
     * brightest spots, smoother edges (4x multisample), and a richer colour grade (filmic tone, a
     * touch more colour, soft vignette). Knob window.__gfx: 0 = off (old look), 1 = light (no shading
     * pass), 2 = full. Default: 2 on the TV, 1 on the phone.
     */
    GA.gfx = function (R, T, scene) {
      if (!R.capabilities.isWebGL2) return;
      const lvl = () => {
        const v = window.__gfx;
        if (GA.gfxLvl === 0) return 0;
        return v != null
          ? +v
          : GA.gfxLvl != null
            ? GA.gfxLvl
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
          uR: { value: 0.14 },
          uW: { value: 1 },
          uK: { value: 2.2 },
        },
        `
      precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform mat4 uPI, uP; uniform vec2 uTx; uniform float uR, uK, uW;
      vec3 vp(vec2 uv){ ivec2 ip = ivec2(floor(uv / uTx + .25)); float d = texelFetch(tD, ip, 0).x; uv = (vec2(ip) + .5) * uTx; vec4 c = vec4(uv * 2. - 1., d * 2. - 1., 1.); vec4 v = uPI * c; return v.xyz / v.w / uW; }
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        float d = texture2D(tD, vUv).x; if (d >= .9999) { gl_FragColor = vec4(1.); return; }
        vec3 P = vp(vUv); vec3 px = vp(vUv + vec2(uTx.x, 0.)) - P, py = vp(vUv + vec2(0., uTx.y)) - P;
        vec3 px2 = P - vp(vUv - vec2(uTx.x, 0.)), py2 = P - vp(vUv - vec2(0., uTx.y));
        if (dot(px2, px2) < dot(px, px)) px = px2; if (dot(py2, py2) < dot(py, py)) py = py2;
        vec3 N = normalize(cross(px, py));
        float rs = uR * uP[1][1] / max(.05, -P.z) * .5; rs = clamp(rs, 3. * uTx.y, .12);
        vec2 q4 = mod(floor(gl_FragCoord.xy), 4.); float a0 = mod(q4.x * 4. + q4.y * 5. + floor(q4.x * .5) * 2., 16.) / 16. * 6.2831, occ = 0.;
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
          uSh: { value: 0.3 },
          tC: { value: null },
          tD: { value: null },
          uPI: { value: new T.Matrix4() },
          uHz: { value: new T.Color('#eaf4ff') },
          uHa: { value: 0.3 },
          uDof: { value: 0.8 },
          uTint: { value: new T.Color('#7d88b8') },
        },
        `
      precision highp float; varying vec2 vUv; uniform sampler2D t, tA, tB, tC, tD; uniform mat4 uPI; uniform vec3 uHz, uTint; uniform float uHa, uDof, uDs; uniform float uAO, uBl, uEx, uSat; uniform vec2 uTx; uniform float uDim, uDbg, uSh;
      vec3 aces(vec3 c){ const mat3 I = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777);
        const mat3 O = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
        c = I * c; vec3 a = c * (c + .0245786) - .000090537; vec3 b = c * (.983729 * c + .4329510) + .238081; return clamp(O * (a / b), 0., 1.); }
      vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, vUv).rgb;
        { vec2 px = uTx * .5; vec3 n4 = texture2D(t, vUv + vec2(px.x, 0.)).rgb + texture2D(t, vUv - vec2(px.x, 0.)).rgb + texture2D(t, vUv + vec2(0., px.y)).rgb + texture2D(t, vUv - vec2(0., px.y)).rgb; c = max(c + (c * 4. - n4) * uSh * .25, 0.); } // crisp edges (round 4)
        if (uAO > 0.) { float a = 0., wt = 0.; vec2 hp = vUv / uTx - .5, hf = fract(hp); ivec2 hi = ivec2(floor(hp)), hm = textureSize(tA, 0) - 1; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = (i == -2 ? 1. - hf.x : i == 2 ? hf.x : 1.) * (j == -2 ? 1. - hf.y : j == 2 ? hf.y : 1.); a += texelFetch(tA, clamp(hi + ivec2(i, j), ivec2(0), hm), 0).r * w; wt += w; } a /= wt; c *= mix(vec3(1.), mix(uTint, vec3(1.), a), uAO); if (uDbg > 0.) { gl_FragColor = vec4(vec3(a), 1.); return; } }
        float dz = texture2D(tD, vUv).x;
        if (dz < .9999) { vec4 vv = uPI * vec4(vUv * 2. - 1., dz * 2. - 1., 1.); float dist = length(vv.xyz / vv.w);
          c = mix(c, texture2D(tC, vUv).rgb, uDof * smoothstep(9. * uDs, 26. * uDs, dist));      // soft background, like a camera lens
          c = mix(c, uHz, uHa * smoothstep(8. * uDs, 45. * uDs, dist)); }                          // airy haze into the distance

        c += texture2D(tB, vUv).rgb * uBl;
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);
        c = max(c, 0.); c = c + (c - .5) * .06; // crisp: no brightening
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
        main.texture.generateMipmaps = false;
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
        const L = lvl();
        if (sc !== scene || R.getRenderTarget() !== null || !L || GA.gfxBad || (R.getScissorTest && R.getScissorTest()))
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
          if (!GA._g4 && GA.gfx4 && window.__gf) {
            GA._g4 = 1;
            try {
              GA.gfx4(R, T, sc, window.__gf());
            } catch (e) {
              console.warn('gfx4', e);
            }
          }
          if (GA.gfx4Frame)
            try {
              GA.gfx4Frame(sc, cam);
            } catch (e) {
              if (!GA.g4Err) {
                GA.g4Err = 1;
                console.warn('gfx4f', e);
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
          if (!R.autoClear) R.clear();
          r0(sc, cam);
          if (L >= 2) {
            aoM.uniforms.tD.value = main.depthTexture;
            aoM.uniforms.uPI.value.copy(cam.projectionMatrixInverse);
            aoM.uniforms.uP.value.copy(cam.projectionMatrix);
            aoM.uniforms.uTx.value.set(1 / W0, 1 / H0);
            aoM.uniforms.uW.value = GA.gfxDs || 1;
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
          u.uSh.value = GA.gfxSh != null ? GA.gfxSh : L >= 2 ? 0.45 : 0.25;
          u.uDs.value = GA.gfxDs || 1;
          u.uDof.value = GA.gfxDof != null ? GA.gfxDof : 0;
          if (!day && GA.gfxBl == null) u.uBl.value = 0.18;
          u.uTint.value.set(day ? '#7d88b8' : '#5a4f8a');
          u.t.value = main.texture;
          u.tA.value = aoT.texture;
          u.tB.value = b2.texture;
          u.uAO.value = L >= 2 ? (GA.gfxAO != null ? GA.gfxAO : 0.55) : 0;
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
          GA.gfxBad = 1;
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

    const outer = R.render;
    let r2 = r1;
    R.render = r1;
    if (O.fin && !phone)
      try {
        GA.gfx(R, T, scene);
      } catch (e) {
        console.warn('gfin fin', e);
      }
    r2 = R.render;
    R.render = outer;
    if (window.GFINS && window.GFINS.length > 4) window.GFINS.shift();
  };
  window.GFIN.blobs = blobs;
})();
