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
