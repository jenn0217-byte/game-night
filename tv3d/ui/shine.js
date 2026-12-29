/* Made by tools/one-phone-screens.js from public/ui/shine.js. Do not edit here. */
/*
 * A finish over the whole 3D picture; nothing in the scene changes. Soft shadows in corners and under
 * things, a gentle glow on the brightest spots, smoother edges, and richer colour.
 *   look.level()        0 = plain, 1 = without corner shadows, 2 = everything
 *   look.far            how big the scene is: 1 = a few metres
 *   look.glow, look.haze, look.sharp, look.softBackground, look.corners   how much of each
 *   look.cornerSize, look.cornerDepth, look.smoothCorners                 the corner shadows
 *   look.dressPlain     rims and no ink outlines on the plain picture too
 *   look.matchLights    for scenes with many lights
 *   look.eachFrame()    runs before every picture
 */
'use strict';
function addShine(R, T, scene, look) {
  if (!R.capabilities.isWebGL2) return null;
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
    broken = false,
    lookedAt = 0,
    W0 = 0,
    H0 = 0;
  const isNight = scn => !!(scn.fog && scn.fog.color && scn.fog.color.getHSL({}).l < 0.3);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)),
    qs = new T.Scene(),
    qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false;
  qs.add(quad);
  const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const sh = (u, f) =>
    new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
  // two ways to spread the samples round a point
  const NOISE = 'float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831;',
    EVEN =
      'vec2 q4 = mod(floor(gl_FragCoord.xy), 4.); float a0 = mod(q4.x * 4. + q4.y * 5. + floor(q4.x * .5) * 2., 16.) / 16. * 6.2831;';
  // ambient occlusion from the depth buffer (normals rebuilt from depth), half size
  const aoM = sh(
    {
      tD: { value: null },
      uPI: { value: new T.Matrix4() },
      uP: { value: new T.Matrix4() },
      uTx: { value: new T.Vector2() },
      uR: { value: look.cornerSize || 0.14 },
      uK: { value: look.cornerDepth || 2.2 },
      uW: { value: look.smoothCorners ? look.far : 1 },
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
      ${look.smoothCorners ? EVEN : NOISE}
      float occ = 0.;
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
  // the corner shadows are drawn small; two ways to blur them back to full size
  const PLAIN =
      'for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = 1. / (1. + float(i * i + j * j)); a += texture2D(tA, vUv + vec2(float(i), float(j)) * uTx * .75).r * w; wt += w; }',
    SMOOTH =
      'vec2 hp = vUv / uTx - .5, hf = fract(hp); ivec2 hi = ivec2(floor(hp)), hm = textureSize(tA, 0) - 1; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = (i == -2 ? 1. - hf.x : i == 2 ? hf.x : 1.) * (j == -2 ? 1. - hf.y : j == 2 ? hf.y : 1.); a += texelFetch(tA, clamp(hi + ivec2(i, j), ivec2(0), hm), 0).r * w; wt += w; }';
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
    precision highp float; varying vec2 vUv; uniform sampler2D t, tA, tB, tC, tD; uniform mat4 uPI; uniform vec3 uHz, uTint; uniform float uHa, uDof, uDs; uniform float uAO, uBl, uEx, uSat; uniform vec2 uTx; uniform float uDim, uSh;
    vec3 aces(vec3 c){ const mat3 I = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777);
      const mat3 O = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
      c = I * c; vec3 a = c * (c + .0245786) - .000090537; vec3 b = c * (.983729 * c + .4329510) + .238081; return clamp(O * (a / b), 0., 1.); }
    vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
    float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(t, vUv).rgb;
      { vec2 px = uTx * .5; vec3 n4 = texture2D(t, vUv + vec2(px.x, 0.)).rgb + texture2D(t, vUv - vec2(px.x, 0.)).rgb + texture2D(t, vUv + vec2(0., px.y)).rgb + texture2D(t, vUv - vec2(0., px.y)).rgb; c = max(c + (c * 4. - n4) * uSh * .25, 0.); } // crisp edges
      if (uAO > 0.) { float a = 0., wt = 0.;
        ${look.smoothCorners ? SMOOTH : PLAIN}
        a /= wt; c *= mix(vec3(1.), mix(uTint, vec3(1.), a), uAO); }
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
  // the same number of lights as the game's picture, switched off: the graphics card then keeps its programs
  const same = { key: '', lights: [], at: 0 },
    matchLights = (sc, cam) => {
      const nw = performance.now();
      if (nw - same.at < 500) return;
      same.at = nw;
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
      if (k === same.key) return;
      same.key = k;
      same.lights.forEach(l => {
        qs.remove(l);
        if (l.shadow && l.shadow.map) l.shadow.map.dispose();
      });
      same.lights = [];
      const add = (n, sh, mk) => {
        for (let i = 0; i < n; i++) {
          const l = mk();
          l.intensity = 0;
          if (i < sh) {
            l.castShadow = true;
            l.shadow.mapSize.set(1, 1);
          }
          same.lights.push(l);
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
    main.texture.colorSpace = T.SRGBColorSpace; // three then draws exactly as on screen (same tone + colour, glows blend the same), just into our picture
    aoT = mk(w >> 1, h >> 1, { type: T.UnsignedByteType });
    b1 = mk(w >> 2, h >> 2);
    b2 = mk(w >> 2, h >> 2);
    b3 = mk(w >> 3, h >> 3);
    c1 = mk(w >> 2, h >> 2);
    c2 = mk(w >> 2, h >> 2);
  };
  // a soft rim of light around characters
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
    if (!Object.hasOwn(m, 'onBeforeCompile')) m.userData.gfRimF = rimify; // gn3d.js puts it on again after joining shapes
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
  /* rims on characters, and no ink outlines by day */
  const dress = scn => {
    const night = isNight(scn);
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
        if (!night && o.visible) {
          o.visible = false;
          o.userData.gfInkHid = 1;
        } else if (night && o.userData.gfInkHid) {
          o.visible = true;
          o.userData.gfInkHid = 0;
        }
      }
    });
  };
  const r0 = R.render.bind(R);
  R.render = function (sc, cam) {
    if (sc !== scene || R.getRenderTarget() !== null) return r0(sc, cam);
    if (look.eachFrame) look.eachFrame(sc, cam);
    const L = look.level();
    if (broken || (R.getScissorTest && R.getScissorTest())) return r0(sc, cam); // split screens keep the plain look
    if (!L && !look.dressPlain) return r0(sc, cam);
    try {
      const now = performance.now();
      if (now - lookedAt > 1500) {
        lookedAt = now;
        dress(sc);
      }
      if (!L) return r0(sc, cam);
      size();
      R.setRenderTarget(main);
      if (!R.autoClear) R.clear();
      r0(sc, cam);
      if (look.matchLights) matchLights(sc, cam);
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
      const day = !isNight(sc);
      u.uHa.value = look.haze || 0;
      if (sc.fog && sc.fog.color)
        u.uHz.value.copy(sc.fog.color).lerp(new T.Color(day ? '#ffffff' : '#000000'), day ? 0.35 : 0);
      u.uSh.value = look.sharp ?? (L >= 2 ? 0.45 : 0.25);
      u.uDs.value = look.far || 1;
      u.uDof.value = look.softBackground || 0;
      u.uTint.value.set(day ? '#7d88b8' : '#5a4f8a');
      u.t.value = main.texture;
      u.tA.value = aoT.texture;
      u.tB.value = b2.texture;
      u.uAO.value = L >= 2 ? (look.corners ?? 0.55) : 0;
      u.uBl.value = look.glow ?? 0.15;
      u.uEx.value = R.toneMappingExposure;
      u.uSat.value = 1.08;
      u.uTx.value.set(2 / W0, 2 / H0);
      pass(coM, null);
    } catch (e) {
      broken = true;
      console.warn('shine', e);
      R.setRenderTarget(null);
      r0(sc, cam);
    }
  };
  return { dress };
}
