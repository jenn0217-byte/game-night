/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/finish.js. Do not edit here. */
// Kart Dash in 3D: the soft shine and shadows over the whole picture
/*
 * the approved Mini Golf finish (lavi-3d-finish), sized for racing Same scene, drawn into a 4x
 * multisample picture, then: soft blue-tinted contact shading (TV), a gentle glow on bright spots
 * (item boxes, boost flames), a slightly soft hazy far background, richer colour, soft vignette.
 * Levels: 0 off, 1 light (phone, 3-4 racers on TV), 2 full (TV 1-2 racers). Rim light
 * on drivers + karts, shiny toy karts.
 */
function mkFin(renderer, THREE) {
  if (!renderer.capabilities.isWebGL2) return null;
  const halfFloatType = THREE.HalfFloatType,
    sz = new THREE.Vector2(),
    finish = { err: 0 };
  const makeTarget = (w, h, o) =>
    new THREE.WebGLRenderTarget(w, h, Object.assign({ type: halfFloatType, depthBuffer: false }, o || {}));
  let main = null,
    aoT = null,
    blurA = null,
    blurB = null,
    b3 = null,
    composed = null,
    c2 = null,
    lastWidth = 0,
    lastHeight = 0;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)),
    scene = new THREE.Scene(),
    orthographicCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false;
  scene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const makeShader = (u, f) =>
    new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false });
  const aoM = makeShader(
    {
      tD: { value: null },
      uPI: { value: new THREE.Matrix4() },
      uP: { value: new THREE.Matrix4() },
      uTx: { value: new THREE.Vector2() },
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
  const brM = makeShader(
    { t: { value: null }, uTh: { value: 0.72 } },
    `varying vec2 vUv; uniform sampler2D t; uniform float uTh;
      void main(){ vec3 c = texture2D(t, vUv).rgb; float l = dot(c, vec3(.2126, .7152, .0722)); gl_FragColor = vec4(c * smoothstep(uTh, 1., l), 1.); }`,
  );
  const cpM = makeShader(
    { t: { value: null } },
    `varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.); }`,
  );
  const blM = makeShader(
    { t: { value: null }, uD: { value: new THREE.Vector2() } },
    `varying vec2 vUv; uniform sampler2D t; uniform vec2 uD;
      void main(){ vec3 c = texture2D(t, vUv).rgb * .2270270;
        c += (texture2D(t, vUv + uD * 1.3846153).rgb + texture2D(t, vUv - uD * 1.3846153).rgb) * .3162162;
        c += (texture2D(t, vUv + uD * 3.2307692).rgb + texture2D(t, vUv - uD * 3.2307692).rgb) * .0702703; gl_FragColor = vec4(c, 1.); }`,
  );
  const coM = makeShader(
    {
      t: { value: null },
      tA: { value: null },
      tB: { value: null },
      tC: { value: null },
      tD: { value: null },
      uPI: { value: new THREE.Matrix4() },
      uAO: { value: 0 },
      uBl: { value: 0.3 },
      uSat: { value: 1.08 },
      uWm: { value: new THREE.Vector3(1.015, 1, 0.985) },
      uTx: { value: new THREE.Vector2() },
      uHz: { value: new THREE.Color('#eaf4ff') },
      uHa: { value: 0.2 },
      uDof: { value: 0.6 },
      uD0: { value: 30 },
      uD1: { value: 80 },
      uTint: { value: new THREE.Color('#7d88b8') },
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
    renderer.setRenderTarget(tgt);
    renderer.render(scene, orthographicCamera);
  };
  const size = () => {
    renderer.getDrawingBufferSize(sz);
    const w = sz.x | 0,
      h = sz.y | 0;
    if (w === lastWidth && h === lastHeight && main) return;
    lastWidth = w;
    lastHeight = h;
    [main, aoT, blurA, blurB, b3, composed, c2].forEach(x => x && x.dispose());
    main = new THREE.WebGLRenderTarget(w, h, { type: halfFloatType, samples: 4, depthBuffer: true });
    main.depthTexture = new THREE.DepthTexture(w, h);
    main.depthTexture.type = THREE.FloatType;
    main.isXRRenderTarget = true;
    main.texture.colorSpace = THREE.SRGBColorSpace;
    aoT = makeTarget(w >> 1, h >> 1, { type: THREE.UnsignedByteType });
    blurA = makeTarget(w >> 2, h >> 2);
    blurB = makeTarget(w >> 2, h >> 2);
    b3 = makeTarget(w >> 3, h >> 3);
    composed = makeTarget(w >> 2, h >> 2);
    c2 = makeTarget(w >> 2, h >> 2);
  };
  // soft rim of light on drivers + karts; skips hair, brows, lashes, eyes, see-through parts
  const RIM = '#include <opaque_fragment>';
  finish.rim = m => {
    if (
      !m ||
      m.userData.kfRim ||
      /hair|brow|lash|eye|liner/i.test(m.name || '') ||
      m.side === THREE.BackSide ||
      m.transparent ||
      m.alphaTest > 0 ||
      m.alphaMap ||
      !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)
    )
      return;
    m.userData.kfRim = 1;
    const compileBefore = m.onBeforeCompile;
    m.onBeforeCompile = function (p, r) {
      if (compileBefore) compileBefore.call(this, p, r);
      if (p.fragmentShader.indexOf(RIM) < 0) return;
      p.fragmentShader = p.fragmentShader.replace(
        RIM,
        'outgoingLight += vec3(1., .96, .9) * pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.2) * .3;\n' +
          RIM,
      );
    };
    const cacheKey = m.customProgramCacheKey;
    m.customProgramCacheKey = function () {
      return (cacheKey ? cacheKey.call(this) : '') + 'kfrim1';
    };
    m.needsUpdate = true;
  };
  finish.render = function (scene, cam, L, night) {
    if (!L || finish.err) return renderer.render(scene, cam);
    try {
      size();
      renderer.setRenderTarget(main);
      renderer.render(scene, cam);
      finish.calls = renderer.info.render.calls;
      finish.tris = renderer.info.render.triangles;
      if (L >= 2) {
        aoM.uniforms.tD.value = main.depthTexture;
        aoM.uniforms.uPI.value.copy(cam.projectionMatrixInverse);
        aoM.uniforms.uP.value.copy(cam.projectionMatrix);
        aoM.uniforms.uTx.value.set(1 / lastWidth, 1 / lastHeight);
        pass(aoM, aoT);
      }
      brM.uniforms.t.value = main.texture;
      pass(brM, blurA);
      blM.uniforms.t.value = blurA.texture;
      blM.uniforms.uD.value.set(4 / lastWidth, 0);
      pass(blM, blurB);
      blM.uniforms.t.value = blurB.texture;
      blM.uniforms.uD.value.set(0, 4 / lastHeight);
      pass(blM, blurA);
      blM.uniforms.t.value = blurA.texture;
      blM.uniforms.uD.value.set(8 / lastWidth, 0);
      pass(blM, b3);
      blM.uniforms.t.value = b3.texture;
      blM.uniforms.uD.value.set(0, 8 / lastHeight);
      pass(blM, blurB);
      cpM.uniforms.t.value = main.texture;
      pass(cpM, composed);
      blM.uniforms.t.value = composed.texture;
      blM.uniforms.uD.value.set(3 / lastWidth, 0);
      pass(blM, c2);
      blM.uniforms.t.value = c2.texture;
      blM.uniforms.uD.value.set(0, 3 / lastHeight);
      pass(blM, composed);
      const uniforms = coM.uniforms;
      uniforms.t.value = main.texture;
      uniforms.tA.value = aoT.texture;
      uniforms.tB.value = blurB.texture;
      uniforms.tC.value = composed.texture;
      uniforms.tD.value = main.depthTexture;
      uniforms.uPI.value.copy(cam.projectionMatrixInverse);
      uniforms.uTx.value.set(2 / lastWidth, 2 / lastHeight);
      uniforms.uAO.value = L >= 2 ? 0.5 : 0;
      uniforms.uHa.value = 0;
      if (scene.fog && scene.fog.color)
        uniforms.uHz.value.copy(scene.fog.color).lerp(new THREE.Color(night ? '#000' : '#fff'), night ? 0 : 0.35);
      uniforms.uDof.value = 0;
      uniforms.uD0.value = LOOK.blurFrom;
      uniforms.uD1.value = LOOK.blurFull;
      uniforms.uBl.value = night ? 0.3 : 0.14;
      uniforms.uSat.value = night ? 1.08 : 1.14;
      {
        const w = night ? [1.015, 1, 0.985] : [1.045, 1, 0.93],
          lw = 0.2126 * w[0] + 0.7152 * w[1] + 0.0722 * w[2];
        uniforms.uWm.value.set(w[0] / lw, w[1] / lw, w[2] / lw);
      }
      // warmer, richer, same brightness
      uniforms.uTint.value.set(night ? '#5a4f8a' : '#7d88b8');
      pass(coM, null);
    } catch (error) {
      finish.err = 1;
      console.warn('kv3 finish off', error);
      renderer.setRenderTarget(null);
      renderer.render(scene, cam);
    }
  };
  return finish;
}
