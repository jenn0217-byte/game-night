// Lavi Island game engine. One engine for the TV (both of you, phones as controllers) and the phone (one of you).
// The caller owns the save: it gives st (the folded island state) and send(op) (a change entry to save).
import { buildWorld } from './world.js';
import { softFurn, SOFT, TEX } from './soft.js';
import { initPlay } from './play.js'; // playability
import { initIX } from './interact.js'; // the body uses the furniture
import { initBuild, outModel, TROOM } from './build.js'; // building together
import { itemIcon } from './ui.js';
import { initIsle } from './isle.js'; // Sunset Isle, the boat, the waterfall cave
const R = window.ISLR;
// procedural furniture for Lavi things (also used for the shop pictures)
export function makeSpecial(T, kind, col) {
  const g = new T.Group(),
    c = new T.Color(col || '#f08bb4'),
    M = x => new T.MeshStandardMaterial({ color: x, roughness: 0.85 });
  if (kind === '@catbed') {
    const r = new T.Mesh(new T.TorusGeometry(0.34, 0.11, 12, 32), M(c));
    r.rotation.x = Math.PI / 2;
    r.position.y = 0.11;
    g.add(r);
    const cu = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.08, 32), M(0xffe7f0));
    cu.position.y = 0.05;
    g.add(cu);
  }
  if (kind === '@scratch') {
    const b = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.5), M(c));
    b.position.y = 0.03;
    g.add(b);
    const p = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.85, 12), M(0xd9b98a));
    p.position.y = 0.48;
    g.add(p);
    const t = new T.Mesh(new T.BoxGeometry(0.4, 0.06, 0.4), M(c));
    t.position.y = 0.92;
    g.add(t);
    const ball = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), M(0xffd447));
    ball.position.set(0.15, 0.7, 0);
    g.add(ball);
  }
  if (kind === '@cattower') {
    for (const [y, s] of [
      [0.03, 0.7],
      [0.62, 0.55],
      [1.22, 0.45],
    ]) {
      const t = new T.Mesh(new T.BoxGeometry(s, 0.07, s), M(c));
      t.position.y = y;
      g.add(t);
    }
    for (const [x, h] of [
      [-0.2, 1.2],
      [0.2, 0.6],
    ]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, h, 12), M(0xd9b98a));
      p.position.set(x, h / 2, 0);
      g.add(p);
    }
    const cu = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.1, 20), M(0xffe7f0));
    cu.position.set(0, 1.3, 0);
    g.add(cu);
  }
  if (kind === '@tank') {
    const st = new T.Mesh(new T.BoxGeometry(0.9, 0.45, 0.45), M(0x9a6a44));
    st.position.y = 0.22;
    g.add(st);
    const gl = new T.Mesh(
      new T.BoxGeometry(0.85, 0.42, 0.4),
      new T.MeshStandardMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.55, roughness: 0.05 }),
    );
    gl.position.y = 0.66;
    g.add(gl);
    for (let i = 0; i < 3; i++) {
      const f = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), M([0xffa62e, 0xf08bb4, 0xffe27a][i]));
      f.scale.x = 1.6;
      f.position.set(-0.25 + i * 0.25, 0.6 + (i % 2) * 0.1, 0);
      g.add(f);
    }
  }
  if (kind === '@jar') {
    const j = new T.Mesh(
      new T.CylinderGeometry(0.1, 0.1, 0.22, 16),
      new T.MeshStandardMaterial({ color: 0xdff7ff, transparent: true, opacity: 0.5 }),
    );
    j.position.y = 0.11;
    g.add(j);
    const l = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.04, 16), M(0xc8955e));
    l.position.y = 0.24;
    g.add(l);
    for (let i = 0; i < 4; i++) {
      const f = new T.Mesh(new T.SphereGeometry(0.02, 6, 5), new T.MeshBasicMaterial({ color: 0xfff27a }));
      f.position.set(((i % 2) - 0.5) * 0.08, 0.06 + i * 0.04, i > 1 ? 0.03 : -0.03);
      g.add(f);
    }
    const pl = new T.PointLight(0xfff27a, 0.6, 1.5);
    pl.position.y = 0.15;
    g.add(pl);
  }
  if (kind === '@kite') {
    const k = new T.Mesh(new T.CircleGeometry(0.4, 4), new T.MeshStandardMaterial({ color: c, side: T.DoubleSide }));
    k.position.y = 0.6;
    k.scale.y = 1.3;
    g.add(k);
    const s = new T.Mesh(new T.BoxGeometry(0.02, 0.6, 0.02), M(0xffffff));
    s.position.y = 0.3;
    g.add(s);
  }
  return g;
}

const HERE = new URL('./', import.meta.url).href; // the island folder (TV /island/, phone app island/)
export async function startIsland(o) {
  const ROOT = o.root || '/',
    TV = o.mode === 'tv';
  const G = o.G || (await (await import(ROOT + 'games/gn3d.js')).init());
  const T = G.T;
  {
    const TL = new T.TextureLoader();
    const ld = (f, srgb) => {
      const t = TL.load(HERE + 'tex/' + f);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      return t;
    };
    TEX.fab = ld('fabric_n.jpg');
    TEX.wood = ld('woodgrain.jpg', 1);
    TEX.woodN = ld('wood_n.jpg');
    TEX.carpet = ld('carpet_n.jpg');
  } // textures from the adventure game
  const { RoomEnvironment } = await import(o.reURL || ROOT + 'vendor/clue3d/RoomEnvironment.js');
  const { GLTFLoader } = await import(ROOT + 'vendor/clue3d/GLTFLoader.js');
  const BGU = await import(ROOT + 'vendor/clue3d/BufferGeometryUtils.js');
  const GA = { gfxDs: 1.6, gfxLvl: TV ? 2 : 1, gfxBl: 0.08 };
  /*
   * a screen finish on top of the same 3D scene, nothing in the course changes. Soft contact shading
   * in corners and under things (screen-space ambient occlusion), a gentle glow on the brightest
   * spots, smoother edges (4x multisample), and a richer colour grade (filmic tone, a touch more
   * colour, soft vignette). Knob window.__gfx: 0 = off (old look), 1 = light (no shading pass), 2 =
   * full. Default: 2 on the TV, 1 on the phone.
   */
  GA.gfx = function (R, T, scene) {
    if (!R.capabilities.isWebGL2) return;
    const lvl = () => {
      const v = window.__gfx;
      return v != null
        ? +v
        : GA.gfxLvl != null
          ? GA.gfxLvl
          : document.documentElement.classList.contains('g3d') && !window.__gfxTV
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
        uK: { value: 2.2 },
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
        if (
          f &&
          window.__gfxRim !== 0 &&
          !/hair|brow|lash|liner|eye/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || ''))
        )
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
        if (!GA._gfxLit && window.__gfxLite === 1 && GA.gfxLite !== 0) {
          GA._gfxLit = 1;
          GA.gfxLit();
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
        u.uHa.value = window.__gfxHz != null ? +window.__gfxHz : GA.gfxHz != null ? GA.gfxHz : 0;
        if (sc.fog && sc.fog.color)
          u.uHz.value.copy(sc.fog.color).lerp(new T.Color(day ? '#ffffff' : '#000000'), day ? 0.35 : 0);
        u.uSh.value = window.__gfxSh != null ? +window.__gfxSh : GA.gfxSh != null ? GA.gfxSh : L >= 2 ? 0.45 : 0.25;
        u.uDs.value = window.__gfxDs != null ? +window.__gfxDs : GA.gfxDs || 1;
        u.uDof.value = window.__gfxDof != null ? +window.__gfxDof : GA.gfxDof != null ? GA.gfxDof : 0;
        if (!day && window.__gfxBl == null && GA.gfxBl == null) u.uBl.value = 0.18;
        u.uTint.value.set(day ? '#7d88b8' : '#5a4f8a');
        u.t.value = main.texture;
        u.tA.value = aoT.texture;
        u.tB.value = b2.texture;
        u.uAO.value = L >= 2 ? (window.__gfxAO != null ? +window.__gfxAO : 0.55) : 0;
        u.uBl.value = window.__gfxBl != null ? +window.__gfxBl : GA.gfxBl != null ? GA.gfxBl : 0.15;
        u.uEx.value = R.toneMappingExposure;
        u.uSat.value = window.__gfxSat != null ? +window.__gfxSat : 1.08;
        u.uTx.value.set(2 / W0, 2 / H0);
        u.uDbg.value = window.__gfxDbg ? 1 : 0;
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

  const cv = o.canvas;
  const SOLO = /[?&]solo\b/.test(location.search);
  let _cw = 0,
    _ch = 0,
    _cs = -1e9;
  const _sz = () => {
      const n = performance.now();
      if (n - _cs > 500) {
        _cs = n;
        _cw = cv.clientWidth || cv.width;
        _ch = cv.clientHeight || cv.height;
      }
    },
    W = () => (_sz(), _cw),
    H = () => (_sz(), _ch);
  const rend = new T.WebGLRenderer({ canvas: cv, antialias: !SOLO, preserveDrawingBuffer: !!o.keep });
  rend.setPixelRatio(TV ? 1 : Math.min(1.5, window.devicePixelRatio || 1));
  rend.setSize(W(), H(), false);
  rend.outputColorSpace = T.SRGBColorSpace;
  rend.toneMapping = T.NeutralToneMapping;
  rend.shadowMap.enabled = true;
  rend.shadowMap.type = T.PCFSoftShadowMap;
  rend.shadowMap.autoUpdate = false;
  let shN = 0; /* shadows every other frame */
  const sc = new T.Scene();
  try {
    GA.gfx(rend, T, sc);
  } catch (e) {
    console.warn('gfx', e);
  }
  const pm = new T.PMREMGenerator(rend);
  sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  sc.environmentIntensity = 0.5;
  const SKY = new T.Color(0x9fd8f0);
  sc.background = SKY.clone();
  sc.fog = new T.Fog(0x9fd8f0, 34, 80);
  const hemi = new T.HemisphereLight(0xfff6ea, 0x6a8a6a, 0.8);
  sc.add(hemi);
  const sun = new T.DirectionalLight(0xfff0d8, 2.3);
  sun.castShadow = true;
  const SM = TV ? 2048 : 1024;
  sun.shadow.mapSize.set(SM, SM);
  const shc = sun.shadow.camera;
  shc.left = -14;
  shc.right = 14;
  shc.top = 14;
  shc.bottom = -14;
  shc.near = 1;
  shc.far = 70;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sc.add(sun);
  sc.add(sun.target);
  const fill = new T.DirectionalLight(0xc8b8ff, 0.5);
  fill.position.set(10, 6, -6);
  sc.add(fill);
  const Wd = await buildWorld({ T, sc, BGU, GLTFLoader, KP: o.KP, lite: !TV });
  const { hAt, isl, rd, put, inkify, cvt, PLAZA, HOUSE, SHOP, GARDEN, PIER, CAMP, POND, POND2, LV, C_H, river } = Wd;
  let WATERM = null;
  sc.traverse(x => {
    if (
      !WATERM &&
      x.isMesh &&
      x.material &&
      x.material.transparent &&
      x.material.map &&
      x.material.color &&
      x.material.color.getHex() === 0x52c6dc
    )
      WATERM = x.material;
  });

  /* HUD */
  const hud = o.hud;
  hud.classList.add('ihud');
  const el = (cls, html, parent) => {
    const d = document.createElement('div');
    d.className = cls;
    if (html != null) d.innerHTML = html;
    (parent || hud).appendChild(d);
    return d;
  };
  const topL = el('ipill itime'),
    topR = el('ipill itok'),
    toast = el('itoast'),
    lab = {};
  toast.style.opacity = 0;
  let toastT = 0;
  function say(html, ms, col) {
    toast.innerHTML = html;
    toast.style.opacity = 1;
    toast.style.borderColor = col || '#e7478f';
    toastT = performance.now() + (ms || 2600);
  }
  const cam = new T.PerspectiveCamera(TV ? 34 : 46, W() / H(), 0.1, 300);
  /* split screen on the TV: when you two walk apart each gets half the screen (no more zooming far out) */
  const cam2 = new T.PerspectiveCamera(cam.fov, W() / H(), 0.1, 300);
  let split = false,
    sideA = null;
  const VT = [new T.Vector3(), new T.Vector3()];
  function nearView(v) {
    if (!split) return 0;
    return v.distanceToSquared(VT[0]) <= v.distanceToSquared(VT[1]) ? 0 : 1;
  }
  function scr(v, vi) {
    if (vi == null) vi = nearView(v);
    const c = vi ? cam2 : cam,
      w = split ? W() / 2 : W(),
      ox = split ? vi * w : 0;
    const p = v.clone().project(c);
    const x = ((p.x + 1) / 2) * w;
    return [ox + x, ((1 - p.y) / 2) * H(), p.z < 1 && x > -40 && x < w + 40];
  }
  const splitBar = el('isplit');
  splitBar.style.display = 'none';

  /* colliders + walking */
  const SOLID = []; // circles [x,z,r] and boxes [x0,z0,x1,z1]
  const BOX = [];
  const WALK = []; // walkable over water: bridges + pier boxes in a rotated frame [cx,cz,ang,hw,hd,y]
  sc.updateMatrixWorld(true);
  for (const g of sc.children) {
    const id = g.userData && g.userData.id;
    if (!id) continue;
    if (/flower|lily|grass|plant_flat|path|rug|crops|mushroom|bridge|canoe|pillow|books/.test(id)) continue;
    const b = new T.Box3().setFromObject(g),
      sx = b.max.x - b.min.x,
      sz = b.max.z - b.min.z,
      cx = (b.min.x + b.max.x) / 2,
      cz = (b.min.z + b.max.z) / 2;
    if (/building|stall|fountain|tent/.test(id)) {
      BOX.push([b.min.x + 0.05, b.min.z + 0.05, b.max.x - 0.05, b.max.z - 0.05]);
      continue;
    }
    if (/fence/.test(id)) {
      const n = Math.max(1, Math.round(Math.max(sx, sz) / 0.35));
      for (let k = 0; k <= n; k++)
        SOLID.push(sx > sz ? [b.min.x + (sx * k) / n, cz, 0.16] : [cx, b.min.z + (sz * k) / n, 0.16]);
      continue;
    }
    if (/tree|pine|palm/.test(id)) {
      SOLID.push([g.position.x, g.position.z, 0.42]);
      continue;
    }
    if (/bench|log|stump|rock|lantern|campfire|sign/.test(id) || Math.max(sx, sz) < 2.2)
      SOLID.push([cx, cz, Math.max(0.18, Math.min(sx, sz) * 0.45)]);
  }
  if (Wd.HOUSEX && Wd.HOUSEX.box) {
    BOX.push(Wd.HOUSEX.box);
    if (Wd.HOUSEX.shopBox) BOX.push(Wd.HOUSEX.shopBox);
    for (const c of Wd.HOUSEX.solid) SOLID.push(c);
  } // cottage walls + porch posts
  // the bridges and the pier
  WALK.push(
    [-10.3, 6.6, Math.PI / 2 + 0.35, 1.5, 0.75, 0.05],
    [-13.0, -2.0, Math.PI / 2 - 0.2, 1.4, 0.75, 0.05],
    [PIER[0] + 3 * Math.cos(0.5), PIER[1] + 3 * Math.sin(0.5), -0.5, 3.9, 0.6, -0.02],
  );
  function onWalk(x, z) {
    for (const [cx, cz, a, hw, hd, y] of WALK) {
      const dx = x - cx,
        dz = z - cz,
        c = Math.cos(a),
        s = Math.sin(a);
      const u = dx * c - dz * s,
        v = dx * s + dz * c;
      if (Math.abs(u) < hw && Math.abs(v) < hd) return y;
    }
    return null;
  }
  const groundY = (x, z) => {
    const w = onWalk(x, z);
    const h = hAt(x, z);
    return w != null ? Math.max(w, h) : h;
  };
  let IX = null; // furniture you really use
  let IS = null; // Sunset Isle
  let PL = null; // playability
  let XB = null; // the building game (placed things, projects, decks)
  function hitWorld(x, z, r) {
    for (const [cx, cz, cr] of SOLID) if ((x - cx) ** 2 + (z - cz) ** 2 < (cr + r) ** 2) return true;
    for (const [a, b, c, d] of BOX) if (x > a - r && x < c + r && z > b - r && z < d + r) return true;
    return false;
  }
  function free(x, z, y0, r) {
    r = r || 0.22;
    const w = onWalk(x, z);
    const h = hAt(x, z);
    if (w == null && h < -0.12) return false; // water
    if (isl(x, z) > 0.975) return false;
    if (w == null && y0 != null && Math.abs(h - y0) > 0.42) return false; // cliffs
    for (const [cx, cz, cr] of SOLID) if ((x - cx) ** 2 + (z - cz) ** 2 < (cr + r) ** 2) return false;
    for (const [a, b, c, d] of BOX) if (x > a - r && x < c + r && z > b - r && z < d + r) return false;
    if (XB && XB.blocks(x, z, r)) return false;
    return true;
  }

  /* the house inside (a room far away, same scene) */
  const IN = new T.Group();
  IN.position.set(300, 0, 0);
  sc.add(IN);
  IN.visible = false;
  IN.matrixWorldAutoUpdate = false;
  /* rooms skipped while outside */ const RW = 7,
    RD = 5.6;
  const HOUSEB = new T.Box3().setFromObject(Wd.HOUSEG);
  const DOOR = (Wd.HOUSEX && Wd.HOUSEX.door) || [HOUSE[0], HOUSEB.max.z + 0.35];
  const room = { wallM: null, floorM: null, items: new Map(), ver: '' };
  function stripeTex(a, b, dots) {
    return cvt(512, 512, (g, w, h) => {
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
      g.fillStyle = b;
      if (a !== b)
        for (let i = 0; i < 8; i++) {
          g.fillRect(i * 64, 0, 26, h);
          g.fillStyle = '#ffffff55';
          g.fillRect(i * 64 + 30, 0, 3, h);
          g.fillRect(i * 64 + 58, 0, 3, h);
          g.fillStyle = b;
        }
      /* isl-r5t pin stripes + paper fibre so walls read as wallpaper */ {
        const r = (() => {
          let s = 3;
          return () => (s = (s * 16807) % 2147483647) / 2147483647;
        })();
        for (let k = 0; k < 2600; k++) {
          g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.035)';
          g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 3);
        }
      }
      if (dots) {
        g.fillStyle = '#fff6';
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 8; x++) {
            g.beginPath();
            g.arc(x * 64 + 45, y * 64 + 32, 5, 0, 7);
            g.fill();
          }
      }
    });
  }
  function tileTex(a, b) {
    return cvt(512, 512, g => {
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          g.fillStyle = (x + y) % 2 ? b : a;
          g.fillRect(x * 64, y * 64, 64, 64);
          g.fillStyle = '#fff8';
          g.fillRect(x * 64, y * 64, 64, 3);
          g.fillRect(x * 64, y * 64, 3, 64);
        }
    });
  }
  function nightTex() {
    return cvt(512, 512, (g, w, h) => {
      g.fillStyle = '#3b3f72';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        g.fillStyle = ['#fff4c2', '#ffffff', '#ffd6e8'][i % 3];
        const x = (i * 197) % w,
          y = (i * 113) % h,
          r = 2 + (i % 3) * 1.5;
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5,
            rr = k % 2 ? r * 0.45 : r * 1.4;
          g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        g.fill();
      }
    });
  }
  function plankTex(a, b) {
    return cvt(512, 512, g => {
      const r = (() => {
        let s = 5;
        return () => (s = (s * 16807) % 2147483647) / 2147483647;
      })(); /* isl-r5t real floorboards: dark seams, staggered ends, wood grain, light sheen */
      for (let i = 0; i < 8; i++) {
        const y = i * 64;
        g.fillStyle = [a, b][i % 2];
        g.fillRect(0, y, 512, 64);
        for (let k = 0; k < 18; k++) {
          g.strokeStyle = `rgba(${r() < 0.5 ? '90,55,25' : '255,240,210'},${0.08 + r() * 0.1})`;
          g.lineWidth = 1 + r() * 1.5;
          g.beginPath();
          const yy = y + 6 + r() * 52;
          g.moveTo(0, yy);
          g.bezierCurveTo(170, yy + (r() - 0.5) * 8, 340, yy + (r() - 0.5) * 8, 512, yy + (r() - 0.5) * 4);
          g.stroke();
        }
        if (r() < 0.6) {
          g.fillStyle = 'rgba(90,55,25,.25)';
          g.beginPath();
          g.ellipse(r() * 512, y + 20 + r() * 24, 6, 3, 0, 0, 7);
          g.fill();
        }
        g.fillStyle = 'rgba(70,40,18,.55)';
        g.fillRect(0, y, 512, 3);
        g.fillStyle = 'rgba(255,240,215,.25)';
        g.fillRect(0, y + 3, 512, 2);
        const e = (i * 197) % 512;
        g.fillStyle = 'rgba(70,40,18,.5)';
        g.fillRect(e, y, 3, 64);
        g.fillRect((e + 256) % 512, y, 3, 64);
      }
    });
  }
  {
    room.floorM = new T.MeshStandardMaterial({ roughness: 0.7 });
    room.wallM = new T.MeshStandardMaterial({ roughness: 0.85 });
    room.floorM2 = new T.MeshStandardMaterial({ roughness: 0.7 });
    room.wallM2 = new T.MeshStandardMaterial({ roughness: 0.85 }); // the bedroom has its own walls and floor
    const fl = new T.Mesh(new T.BoxGeometry(RW, 0.2, RD), room.floorM);
    fl.position.y = -0.1;
    fl.receiveShadow = true;
    IN.add(fl);
    const back = new T.Mesh(new T.BoxGeometry(RW, 3.4, 0.2), room.wallM);
    back.position.set(0, 1.7, -RD / 2 - 0.1);
    back.receiveShadow = true;
    IN.add(back);
    const left = new T.Mesh(new T.BoxGeometry(0.2, 3.4, RD), room.wallM);
    left.position.set(-RW / 2 - 0.1, 1.7, 0);
    IN.add(left);
    const right = new T.Mesh(new T.BoxGeometry(0.2, 3.4, RD), room.wallM);
    right.position.set(RW / 2 + 0.1, 1.7, 0);
    IN.add(right);
    room.r2off = [right];
    const trim = new T.MeshStandardMaterial({ color: 0xffffff });
    for (const [len, px, pz, ry] of [
      [RW, 0, -RD / 2 + 0.03, 0],
      [RD, -RW / 2 + 0.03, 0, Math.PI / 2],
      [RD, RW / 2 - 0.03, 0, -Math.PI / 2],
    ])
      for (const [y, h, d] of [
        [1.02, 0.07, 0.09],
        [0.09, 0.18, 0.07],
      ]) {
        const b = new T.Mesh(new T.BoxGeometry(len, h, d), trim);
        b.position.set(px, y, pz);
        b.rotation.y = ry;
        IN.add(b);
        if (px > 1) room.r2off.push(b);
      }
    const win = new T.Group();
    const skyT = cvt(256, 192, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#8fd3ff');
      g.addColorStop(1, '#d8f3ff');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      for (const [x, y, r] of [
        [60, 50, 18],
        [82, 44, 22],
        [104, 52, 16],
      ]) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      c.fillStyle = '#4fae55';
      c.beginPath();
      c.ellipse(70, 200, 110, 46, 0, 0, 7);
      c.fill();
    });
    const sky = new T.Mesh(new T.PlaneGeometry(1.6, 1.2), new T.MeshBasicMaterial({ map: skyT }));
    sky.position.z = 0.01;
    win.add(sky);
    for (const [w, h, x, y] of [
      [1.75, 1.35, 0, 0],
      [0.06, 1.2, 0, 0],
      [1.6, 0.06, 0, 0],
    ]) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, 0.07), trim);
      m.position.set(x, y, -0.02);
      win.add(m);
    }
    win.position.set(0.9, 1.9, -RD / 2 + 0.01);
    IN.add(win);
    const curT = cvt(128, 64, c => {
      for (let i = 0; i < 8; i++) {
        const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0);
        g.addColorStop(0, '#f59cc0');
        g.addColorStop(0.5, '#ffd1e3');
        g.addColorStop(1, '#f59cc0');
        c.fillStyle = g;
        c.fillRect(i * 16, 0, 16, 64);
      }
    });
    for (const s of [-1, 1]) {
      const cu = new T.Mesh(new T.BoxGeometry(0.42, 1.75, 0.05), new T.MeshStandardMaterial({ map: curT }));
      cu.position.set(0.9 + s * 1.0, 1.85, -RD / 2 + 0.12);
      IN.add(cu);
    }
    const rod = new T.Mesh(
      new T.CylinderGeometry(0.025, 0.025, 2.7, 8),
      new T.MeshStandardMaterial({ color: 0xb98a5a }),
    );
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0.9, 2.74, -RD / 2 + 0.12);
    IN.add(rod);
    const frame = (tex, w, h, x, y, z, ry) => {
      const g = new T.Group();
      g.add(new T.Mesh(new T.BoxGeometry(w + 0.1, h + 0.1, 0.05), new T.MeshStandardMaterial({ color: 0xb98a5a })));
      const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex }));
      p.position.z = 0.03;
      g.add(p);
      g.position.set(x, y, z);
      g.rotation.y = ry || 0;
      IN.add(g);
      inkify(g, 0.008);
    };
    frame(
      cvt(256, 200, (c, w, h) => {
        c.fillStyle = '#9fdcff';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#4aa8e0';
        c.fillRect(0, 120, w, 80);
        c.fillStyle = '#7cc35a';
        c.beginPath();
        c.ellipse(128, 128, 90, 34, 0, 0, 7);
        c.fill();
        c.fillStyle = '#ffd447';
        c.beginPath();
        c.arc(210, 40, 18, 0, 7);
        c.fill();
      }),
      0.7,
      0.55,
      -1.0,
      2.05,
      -RD / 2 + 0.03,
    );
    const ck = new T.Group();
    const rim = new T.Mesh(
      new T.CylinderGeometry(0.26, 0.26, 0.06, 32),
      new T.MeshStandardMaterial({ color: 0xe7478f }),
    );
    rim.rotation.x = Math.PI / 2;
    ck.add(rim);
    const face = new T.Mesh(
      new T.CircleGeometry(0.22, 32),
      new T.MeshStandardMaterial({
        map: cvt(128, 128, c => {
          c.fillStyle = '#fffaf0';
          c.fillRect(0, 0, 128, 128);
          c.strokeStyle = '#5a3a6a';
          c.lineWidth = 7;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(64, 64);
          c.lineTo(64, 30);
          c.moveTo(64, 64);
          c.lineTo(88, 74);
          c.stroke();
        }),
      }),
    );
    face.position.z = 0.035;
    ck.add(face);
    ck.position.set(-RW / 2 + 0.04, 2.25, 0.9);
    ck.rotation.y = Math.PI / 2;
    IN.add(ck);
    const pl = new T.PointLight(0xffd59a, 2.0, 10, 1.4);
    pl.position.set(0, 2.6, 0);
    IN.add(pl);
    room.light = pl;
    room.sky = sky;
    room.skyD = skyT;
    room.skyN = cvt(256, 192, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1b2350');
      g.addColorStop(1, '#3a3f7a');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) {
        c.globalAlpha = 0.4 + Math.random() * 0.6;
        c.fillRect(Math.random() * w, Math.random() * h * 0.75, 2, 2);
      }
      c.globalAlpha = 1;
      c.fillStyle = '#fff4d6';
      c.beginPath();
      c.arc(190, 50, 20, 0, 7);
      c.fill();
      c.fillStyle = '#2c4a3a';
      c.beginPath();
      c.ellipse(70, 200, 110, 46, 0, 0, 7);
      c.fill();
    });
    const mat = new T.Mesh(new T.PlaneGeometry(1.1, 0.6), new T.MeshStandardMaterial({ color: 0xffd6e8 }));
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(0, 0.012, RD / 2 - 0.35);
    IN.add(mat);
    /*
     *  the house is no longer a box in the dark: thick outside walls, a garden round it, a
     * built-in kitchen and a few homey things
     */
    const sid = new T.MeshStandardMaterial({ color: 0xf6e6cf, roughness: 0.9 }),
      cap = new T.MeshStandardMaterial({ color: 0xc9a27a, roughness: 0.7 }),
      wood = new T.MeshStandardMaterial({ color: 0xb98a5a, roughness: 0.75 });
    const box = (w, h, d, x, y, z, m) => {
      const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.castShadow = true;
      b.receiveShadow = true;
      IN.add(b);
      return b;
    };
    box(RW + 0.9, 3.4, 0.25, 0, 1.7, -RD / 2 - 0.32, sid);
    box(0.25, 3.4, RD + 0.65, -RW / 2 - 0.32, 1.7, 0.1, sid);
    room.r2off.push(box(0.25, 3.4, RD + 0.65, RW / 2 + 0.32, 1.7, 0.1, sid));
    box(RW + 1.1, 0.14, 0.7, 0, 3.47, -RD / 2 - 0.2, cap);
    box(0.7, 0.14, RD + 0.8, -RW / 2 - 0.2, 3.47, 0.1, cap);
    room.r2off.push(box(0.7, 0.14, RD + 0.8, RW / 2 + 0.2, 3.47, 0.1, cap));
    box(RW + 0.9, 0.26, 0.5, 0, -0.08, RD / 2 + 0.2, wood); // front sill: the cutaway edge reads as a real floor
    for (const s2 of [-1, 1]) box(0.35, 3.6, 0.35, s2 * (RW / 2 + 0.3), 1.8, RD / 2 + 0.2, cap);
    const gr = new T.Mesh(new T.CircleGeometry(60, 48), new T.MeshStandardMaterial({ color: 0x74b957, roughness: 1 }));
    gr.rotation.x = -Math.PI / 2;
    gr.position.y = -0.2;
    gr.receiveShadow = true;
    IN.add(gr);
    const pathM = new T.MeshStandardMaterial({ color: 0xe9d3a8, roughness: 1 });
    for (let i = 0; i < 6; i++) {
      const st0 = new T.Mesh(new T.CylinderGeometry(0.42 - i * 0.02, 0.42 - i * 0.02, 0.06, 10), pathM);
      st0.position.set(i % 2 ? 0.15 : -0.15, -0.17, RD / 2 + 1.0 + i * 0.95);
      st0.receiveShadow = true;
      IN.add(st0);
    }
    const N = (id, h, x, z, ry, o2) =>
      put('n:' + id, Object.assign({ h, x, z, y: -0.2, ry: ry || 0, parent: IN }, o2 || {})).catch(() => {});
    const F2 = (id, h, x, z, ry) => put('f:' + id, { h, x, z, y: 0, ry: ry || 0, parent: IN }).catch(() => {});
    N('tree_fat', 3.4, -RW / 2 - 2.6, -RD / 2 - 1.6, 1);
    N('tree_default', 3.6, RW / 2 + 2.4, -RD / 2 - 2.2, 2);
    N('tree_pineRoundC', 3.4, -RW / 2 - 4.2, RD / 2 - 0.5, 0);
    N('tree_fat', 3.0, RW / 2 + 4.0, RD / 2 + 0.8, 3);
    for (const [x, z, k] of [
      [-RW / 2 - 0.9, -1.6, 0],
      [-RW / 2 - 0.9, 0.9, 1],
      [RW / 2 + 0.9, -1.2, 1],
      [RW / 2 + 0.9, 1.4, 0],
      [-2.2, -RD / 2 - 1.0, 1],
      [2.4, -RD / 2 - 1.0, 0],
      [-3.4, RD / 2 + 1.6, 0],
      [3.6, RD / 2 + 1.8, 1],
    ])
      N(k ? 'plant_bushLarge' : 'plant_bush', k ? 0.85 : 0.7, x, z, x * 3, { ink: false });
    for (const [x, z, f] of [
      [-RW / 2 - 1.5, RD / 2 + 0.9, 'flower_redA'],
      [-RW / 2 - 1.1, RD / 2 + 1.5, 'flower_yellowB'],
      [RW / 2 + 1.4, RD / 2 + 1.1, 'flower_purpleA'],
      [RW / 2 + 1.8, RD / 2 + 1.7, 'flower_redB'],
      [-0.9, RD / 2 + 2.6, 'flower_purpleB'],
      [1.1, RD / 2 + 3.2, 'flower_yellowA'],
      [-3.0, -RD / 2 - 1.4, 'flower_yellowA'],
      [3.2, -RD / 2 - 1.5, 'flower_redA'],
    ])
      N(f, 0.32, x, z, x, { ink: false });
    // built-in kitchen along the back wall on the left, a coat rack by the door, a plant in the corner
    const KZ = -RD / 2 + 0.36;
    F2('kitchenFridge', 1.75, -RW / 2 + 0.42, KZ + 0.02);
    F2('kitchenCabinet', 0.82, -RW / 2 + 1.2, KZ);
    F2('kitchenSink', 0.82, -RW / 2 + 1.95, KZ);
    F2('kitchenStove', 0.82, -RW / 2 + 2.7, KZ);
    box(2.4, 0.04, 0.62, -RW / 2 + 1.95, 1.55, KZ - 0.05, wood).castShadow = false; // shelf over the counter
    for (const [x, c] of [
      [-RW / 2 + 1.2, 0xe7478f],
      [-RW / 2 + 1.5, 0x42c99a],
      [-RW / 2 + 2.3, 0xffd447],
      [-RW / 2 + 2.6, 0x8fc8ff],
    ]) {
      const j = new T.Mesh(
        new T.CylinderGeometry(0.08, 0.08, 0.2, 12),
        new T.MeshStandardMaterial({ color: c, roughness: 0.4 }),
      );
      j.position.set(x, 1.67, KZ - 0.05);
      IN.add(j);
    }
    F2('coatRackStanding', 1.35, RW / 2 - 0.38, RD / 2 - 0.55, 0);
    const lampG = new T.Mesh(
      new T.SphereGeometry(0.22, 16, 10, 0, 6.3, 0, 1.7),
      new T.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd59a, emissiveIntensity: 0.9 }),
    );
    lampG.position.set(-RW / 2 + 1.95, 1.95, KZ - 0.02);
    lampG.rotation.x = Math.PI;
    lampG.scale.set(1, 0.5, 1);
    IN.add(lampG);
    room.lamp = lampG;
    fairy(IN, -RW / 2 + 0.2, RW / 2 - 0.2, -RD / 2 + 0.12, 3.05); // cosier living room: fairy lights and a little shelf with books and a plant by the window
    box(1.2, 0.05, 0.26, 1.9, 1.95, -RD / 2 + 0.14, wood).castShadow = false;
    for (let k = 0; k < 5; k++)
      box(
        0.08,
        0.26 + (k % 2) * 0.05,
        0.2,
        1.5 + k * 0.09,
        2.12,
        -RD / 2 + 0.15,
        new T.MeshStandardMaterial({ color: [0x7cc3ee, 0xe7478f, 0xffd447, 0x42c99a, 0x8e63d2][k], roughness: 0.7 }),
      ).castShadow = false;
    {
      const pt = new T.Mesh(
        new T.CylinderGeometry(0.09, 0.07, 0.15, 12),
        new T.MeshStandardMaterial({ color: 0xd9825b }),
      );
      pt.position.set(2.3, 2.05, -RD / 2 + 0.15);
      IN.add(pt);
      for (let k = 0; k < 5; k++) {
        const lf = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), new T.MeshStandardMaterial({ color: 0x5fae48 }));
        lf.scale.set(0.7, 1.8, 0.5);
        lf.position.set(2.3 + (k - 2) * 0.05, 2.0 - Math.abs(k - 2) * 0.12, -RD / 2 + 0.2);
        lf.rotation.z = (k - 2) * 0.5;
        IN.add(lf);
      }
    }
  }
  /* bigger house: a bedroom through a door in the right wall (Lavi Shop unlock 'room2') */
  const OX = R.ROOM2X,
    RW2 = R.RW2,
    DZ0 = 0.25,
    DZ1 = 1.55;
  const R2 = new T.Group();
  R2.visible = false;
  IN.add(R2);
  {
    const trim = new T.MeshStandardMaterial({ color: 0xffffff }),
      sid = new T.MeshStandardMaterial({ color: 0xf6e6cf, roughness: 0.9 }),
      cap = new T.MeshStandardMaterial({ color: 0xc9a27a, roughness: 0.7 }),
      wood = new T.MeshStandardMaterial({ color: 0xb98a5a, roughness: 0.75 });
    const bx = (w, h, d, x, y, z, m, sh) => {
      const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.castShadow = sh !== false;
      b.receiveShadow = true;
      R2.add(b);
      return b;
    };
    const XL = RW / 2 + 0.2,
      XR = OX + RW2 / 2;
    bx(RW2 + 0.2, 0.2, RD, OX, -0.1, 0, room.floorM2, false);
    bx(RW2 + 0.2, 3.4, 0.2, OX, 1.7, -RD / 2 - 0.1, room.wallM2);
    bx(0.2, 3.4, RD, XR + 0.1, 1.7, 0, room.wallM2);
    // the shared wall with a doorway
    const pz0 = (-RD / 2 + DZ0) / 2,
      pz1 = (DZ1 + RD / 2) / 2;
    for (const sx of [RW / 2 + 0.02, RW / 2 + 0.18]) {
      void sx;
    }
    bx(0.2, 3.4, DZ0 + RD / 2, RW / 2 + 0.1, 1.7, pz0, room.wallM2);
    bx(0.2, 3.4, RD / 2 - DZ1, RW / 2 + 0.1, 1.7, pz1, room.wallM2);
    for (const z of [DZ0, DZ1]) bx(0.32, 3.42, 0.1, RW / 2 + 0.1, 1.71, z, trim);
    bx(0.5, 0.14, DZ0 + RD / 2 + 0.4, RW / 2 + 0.1, 3.47, (-RD / 2 - 0.4 + DZ0) / 2, cap);
    bx(0.5, 0.14, RD / 2 + 0.4 - DZ1, RW / 2 + 0.1, 3.47, (DZ1 + RD / 2 + 0.4) / 2, cap);
    // baseboards + chair rails: living room side (split by the door) and the bedroom walls
    for (const [y, h, d] of [
      [1.02, 0.07, 0.09],
      [0.09, 0.18, 0.07],
    ]) {
      for (const [len, z] of [
        [DZ0 + RD / 2, pz0],
        [RD / 2 - DZ1, pz1],
      ])
        for (const x of [RW / 2 - 0.03, XL + 0.03]) {
          const b = bx(d, h, len, x, y, z, trim, false);
          void b;
        }
      bx(RW2, h, d, OX, y, -RD / 2 + 0.03, trim, false);
      bx(d, h, RD, XR - 0.03, y, 0, trim, false);
    }
    // outside shell, caps, sill, corner post
    bx(RW2 + 0.9, 3.4, 0.25, OX, 1.7, -RD / 2 - 0.32, sid);
    bx(0.25, 3.4, RD + 0.65, XR + 0.32, 1.7, 0.1, sid);
    bx(RW2 + 1.1, 0.14, 0.7, OX, 3.47, -RD / 2 - 0.2, cap);
    bx(0.7, 0.14, RD + 0.8, XR + 0.2, 3.47, 0.1, cap);
    bx(RW2 + 0.5, 0.26, 0.5, OX, -0.08, RD / 2 + 0.2, wood);
    bx(0.35, 3.6, 0.35, XR + 0.3, 1.8, RD / 2 + 0.2, cap);
    // window with the same sky as the living room, soft blue curtains, a star lamp
    const win = new T.Group();
    const sk = new T.Mesh(new T.PlaneGeometry(1.4, 1.1), room.sky.material);
    sk.position.z = 0.01;
    win.add(sk);
    for (const [w, h] of [
      [1.55, 1.25],
      [0.06, 1.1],
      [1.4, 0.06],
    ]) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, 0.07), trim);
      m.position.z = -0.02;
      win.add(m);
    }
    win.position.set(OX - 0.6, 1.9, -RD / 2 + 0.01);
    R2.add(win);
    for (const s2 of [-1, 1])
      bx(
        0.4,
        1.6,
        0.05,
        OX - 0.6 + s2 * 0.92,
        1.85,
        -RD / 2 + 0.12,
        new T.MeshStandardMaterial({ color: 0xa9d8f5, roughness: 0.9 }),
        false,
      );
    const rod = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 2.4, 8), wood);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(OX - 0.6, 2.7, -RD / 2 + 0.12);
    R2.add(rod);
    const fr = new T.Group();
    fr.add(new T.Mesh(new T.BoxGeometry(0.66, 0.52, 0.05), wood));
    const pic = new T.Mesh(
      new T.PlaneGeometry(0.56, 0.42),
      new T.MeshStandardMaterial({
        map: cvt(200, 150, (c, w, h) => {
          c.fillStyle = '#ffe3ef';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#b98be0';
          c.beginPath();
          c.arc(100, 80, 34, 0, 7);
          c.fill();
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(88, 72, 7, 0, 7);
          c.arc(112, 72, 7, 0, 7);
          c.fill();
          c.fillStyle = '#ffd447';
          for (const [x, y] of [
            [30, 30],
            [170, 40],
            [150, 120],
            [40, 115],
          ]) {
            c.beginPath();
            c.arc(x, y, 6, 0, 7);
            c.fill();
          }
        }),
      }),
    );
    pic.position.z = 0.03;
    fr.add(pic);
    fr.position.set(XR - 0.04, 2.0, -0.6);
    fr.rotation.y = -Math.PI / 2;
    R2.add(fr);
    inkify(fr, 0.008);
    const mat = new T.Mesh(
      new T.CircleGeometry(0.9, 40),
      new T.MeshStandardMaterial({ color: 0xcfe9fb, roughness: 1 }),
    );
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(OX - 0.3, 0.012, 0.4);
    mat.visible = false; /* the lone blue mat read as an empty room: the bedroom now comes with a real rug */
    const l2 = new T.PointLight(0xffd59a, 2.0, 9, 1.4);
    l2.position.set(OX, 2.6, 0);
    R2.add(l2);
    room.light2 = l2;
    fairy(R2, OX - RW2 / 2 + 0.2, OX + RW2 / 2 - 0.2, -RD / 2 + 0.14, 3.0); // cosy bedroom: fairy lights, a wall shelf with books and a plant, a little star lamp
    bx(1.3, 0.05, 0.26, OX + 1.6, 1.75, -RD / 2 + 0.14, wood, false);
    for (let k = 0; k < 6; k++)
      bx(
        0.07,
        0.26 + (k % 3) * 0.04,
        0.2,
        OX + 1.15 + k * 0.085,
        1.9 + (k % 3) * 0.02,
        -RD / 2 + 0.15,
        new T.MeshStandardMaterial({
          color: [0xe7478f, 0x7cc3ee, 0xffd447, 0x8e63d2, 0x42c99a, 0xff8a5c][k],
          roughness: 0.7,
        }),
        false,
      );
    {
      const pt = new T.Mesh(
        new T.CylinderGeometry(0.09, 0.07, 0.14, 12),
        new T.MeshStandardMaterial({ color: 0xd9825b }),
      );
      pt.position.set(OX + 2.05, 1.85, -RD / 2 + 0.15);
      R2.add(pt);
      const lf = new T.Mesh(
        new T.SphereGeometry(0.13, 12, 10),
        new T.MeshStandardMaterial({ color: 0x5fae48, roughness: 0.9 }),
      );
      lf.position.set(OX + 2.05, 2.0, -RD / 2 + 0.15);
      R2.add(lf);
    }
  }
  function fairy(par, x0, x1, z, y) {
    const pts = [];
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push(new T.Vector3(x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI * 3) ** 2 * 0.22, z));
    }
    const crv = new T.CatmullRomCurve3(pts);
    par.add(new T.Mesh(new T.TubeGeometry(crv, 60, 0.008, 4), new T.MeshBasicMaterial({ color: 0x5a4a3a })));
    const cols = [0xffe08a, 0xffb3d1, 0xbfe6ff, 0xfff4c2];
    for (let i = 0; i < 26; i++) {
      const p = crv.getPoint((i + 0.5) / 26);
      const b = new T.Mesh(
        new T.SphereGeometry(0.035, 8, 6),
        new T.MeshStandardMaterial({ color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: 0.9 }),
      );
      b.position.copy(p);
      b.position.y -= 0.04;
      par.add(b);
    }
  }
  function hideR2(on) {
    R2.visible = on;
    for (const m of room.r2off) m.visible = !on;
    for (const g of IN.children) {
      const u = g.userData && g.userData.id;
      if (!u || !/^n:/.test(u)) continue;
      const x = g.position.x,
        z = g.position.z;
      if (x > RW / 2 + 0.5 && x < OX + RW2 / 2 + 1.2 && z > -RD / 2 - 0.6 && z < RD / 2 + 1.4) g.visible = !on;
    }
  }
  let inTree = false; // inside the treehouse room instead of the house
  function inHouse(lx, z) {
    // where you can walk inside (local x)
    if (inTree) {
      const tx = lx - TROOM.x;
      return (
        Math.abs(tx) < TROOM.w / 2 - 0.3 &&
        Math.abs(z) < TROOM.d / 2 - 0.3 &&
        Math.hypot(tx - 0.9, z + TROOM.d / 2 - 0.1) > 0.62
      );
    }
    if (Math.abs(z) > RD / 2 - 0.3) return false;
    if (lx > -RW / 2 + 0.3 && lx < RW / 2 - 0.3) return !kitchenAt(lx, z);
    if (!room.r2) return false;
    if (lx >= RW / 2 - 0.3 && lx <= RW / 2 + 0.5) return z > DZ0 + 0.3 && z < DZ1 - 0.3;
    return lx > RW / 2 + 0.5 && lx < OX + RW2 / 2 - 0.3;
  }
  function setRoomLook(st) {
    if (Wd.houseColors) {
      const ek = JSON.stringify(st.ext || {});
      if (room.extK !== ek) {
        room.extK = ek;
        Wd.houseColors(st.ext);
      }
    } // house outside colours
    const look = (wid, fid, wm, fm, key) => {
      const w = R.byId(R.WALLS, wid) || R.WALLS[0],
        f = R.byId(R.FLOORS, fid) || R.FLOORS[0];
      const k = w[0] + f[0];
      if (room[key] === k) return;
      room[key] = k;
      const dots = /wpink|wsky|wrose|wlemon/.test(w[0]);
      const wt = w[0] === 'wnight' ? nightTex() : stripeTex(w[2], w[3], dots);
      wt.wrapS = wt.wrapT = T.RepeatWrapping;
      wt.repeat.set(4, 2);
      wm.map = wt;
      wm.needsUpdate = true;
      const ft = /tiles/.test(f[1]) ? tileTex(f[2], f[3]) : plankTex(f[2], f[3]);
      ft.wrapS = ft.wrapT = T.RepeatWrapping;
      ft.repeat.set(2, 2);
      fm.map = ft;
      fm.needsUpdate = true;
    };
    look(st.wall, st.floor, room.wallM, room.floorM, 'look');
    look(st.wall2 || st.wall, st.floor2 || st.floor, room.wallM2, room.floorM2, 'look2');
    if (XB && XB.troomMats)
      look(st.wall3 || 'wlog', st.floor3 || 'fhoney', XB.troomMats.wallM, XB.troomMats.floorM, 'look3'); // the treehouse room
  }
  function special(kind, col) {
    const g = makeSpecial(T, kind, col);
    g.traverse(m => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    inkify(g, 0.01);
    return g;
  }
  /* soft cushions and a throw on sofas, chairs and beds so the furniture reads cosy, not blocky */
  function soften(g, it, col) {
    if (!/^(sofa|sofalong|sofacorner|armchair|loungechair|relax|designsofa|bed|bedsingle|bunk)$/.test(it)) return;
    g.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(g),
      sz = b.getSize(new T.Vector3());
    const bed = /bed|bunk/.test(it);
    const H0 = new T.Group();
    H0.scale.set(1 / g.scale.x, 1 / g.scale.y, 1 / g.scale.z);
    g.add(H0);
    const pc = [0xfff4e8, 0xffd447, 0xe7478f, 0x7cc3ee][(it.length + (col || '').length) % 4];
    const pm = new T.MeshStandardMaterial({ color: pc, roughness: 0.95 });
    const n = bed ? (it === 'bed' ? 2 : 1) : sz.x > 1.6 ? 3 : sz.x > 0.9 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const p = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), pm);
      const x = (i - (n - 1) / 2) * Math.min(0.5, sz.x / (n + 0.4));
      if (bed) {
        p.scale.set(1.5, 0.55, 1.0);
        p.position.set(x, sz.y * 0.92, b.min.z + 0.28);
      } else {
        p.scale.set(1.15, 1.05, 0.45).multiplyScalar(n === 1 ? 0.72 : 1);
        p.position.set(x, sz.y * 0.72, b.min.z + sz.z * 0.32);
        p.rotation.x = -0.25;
      }
      p.castShadow = true;
      H0.add(p);
    }
    if (bed) {
      const bl = new T.Mesh(
        new T.BoxGeometry(sz.x * 0.97, 0.05, sz.z * 0.42),
        new T.MeshStandardMaterial({ color: [0xb98be0, 0x7cc3ee, 0xffd447][it.length % 3], roughness: 0.95 }),
      );
      bl.position.set(0, sz.y * (it === 'bunk' ? 0.3 : 0.6), b.max.z - sz.z * 0.24);
      H0.add(bl);
    } else if (sz.x > 1.2) {
      const th = new T.Mesh(
        new T.BoxGeometry(0.32, 0.05, sz.z * 0.7),
        new T.MeshStandardMaterial({ color: 0xfff4e8, roughness: 0.95 }),
      );
      th.position.set(b.max.x - 0.3, sz.y * 0.5, 0);
      th.rotation.z = -0.08;
      H0.add(th);
    }
  }
  async function furnModel(it, col) {
    const F = R.byId(R.FURN, it);
    if (!F) return new T.Group();
    if (/^@o:/.test(F[2])) {
      const g = outModel(T, it, col);
      inkify(g, 0.01);
      return g;
    } // outdoor things
    if (F[2][0] === '@') return special(F[2], col);
    if (SOFT.has(it)) {
      const r = softFurn(T, it, col, F[5]);
      const g = new T.Group();
      g.add(r);
      const b = new T.Box3().setFromObject(r);
      const sc0 = /^bed/.test(it) ? 0.82 : Math.max(0.15, F[4] * C_H) / Math.max(0.01, b.max.y - b.min.y);
      r.position.y = -b.min.y;
      g.scale.setScalar(sc0);
      g.userData.id = 'soft:' + it;
      inkify(g, 0.012);
      return g;
    } // soft furniture
    const TK = {
      floorlamp: 'lamp',
      sqlamp: 'lamp',
      tablelamp: 'lamp',
      fan: 'wood',
      plant: 'woodDark',
      plantsmall: 'wood',
      plantsmall2: 'wood',
      tv: 'metal',
      radio: 'metalMedium',
      speaker: 'wood',
      coffeeglass: 'metal',
      laptop: 'metal',
      fridge: 'metalLight',
      stove: 'metal',
      kitchen: 'wood',
      sink: 'wood',
      bath: 'metalLight',
      washer: 'metalLight',
      armchair: 'carpetBlue',
      designsofa: 'carpetBlue',
    };
    const tint = !col ? null : F[6] ? { carpet: col, carpetDarker: col } : { [TK[it] || 'wood']: col }; // paint for things without fabric
    const opt = { parent: null, x: 0, z: 0, y: 0, tint };
    if (F[7] === 'rug') opt.w = it === 'ruground' ? 2.4 : 2.0;
    else opt.h = Math.max(0.15, F[4] * C_H);
    const g = await put('f:' + F[2], Object.assign(opt, { ink: F[7] !== 'rug' }));
    g.parent && g.parent.remove(g);
    soften(g, it, col);
    if (F[7] === 'rug' && TEX.carpet)
      g.traverse(q => {
        if (q.isMesh && q.material && !q.material.normalMap) {
          q.material = q.material.clone();
          q.material.normalMap = TEX.carpet;
          q.material.normalScale = new T.Vector2(0.7, 0.7);
          q.material.roughness = Math.max(0.85, q.material.roughness || 0);
        }
      }); /* soft pile on rugs */
    return g;
  }
  let roomBusy = false,
    roomAgain = null; // one room sync at a time (two at once built doubles of every piece)
  async function syncRoom(st) {
    if (roomBusy) {
      roomAgain = st;
      return;
    }
    roomBusy = true;
    try {
      await syncRoom0(st);
    } finally {
      roomBusy = false;
    }
    if (roomAgain) {
      const a = roomAgain;
      roomAgain = null;
      syncRoom(a);
    }
  }
  const rotOf = p => (p.a != null ? (p.a * Math.PI) / 4 : ((p.r || 0) * Math.PI) / 2); // eighth turns
  async function syncRoom0(st) {
    setRoomLook(st);
    const r2 = !!st.unl.room2;
    if (room.r2 !== r2 || !room.r2t) {
      room.r2 = r2;
      room.r2t = 1;
      hideR2(r2);
      if (r2) setTimeout(() => hideR2(true), 2500);
    }
    const want = new Map(st.placed.map(p => [p.u, p]));
    for (const [u, m] of room.items)
      if (!want.has(u)) {
        IN.remove(m.g);
        room.items.delete(u);
      }
    for (const p of st.placed) {
      let m = room.items.get(p.u);
      if (!m || m.col !== p.col || m.it !== p.it) {
        if (m) IN.remove(m.g);
        m = { g: await furnModel(p.it, p.col), col: p.col, it: p.it };
        room.items.set(p.u, m);
        IN.add(m.g);
      }
      if (!(deco && deco.u === p.u)) {
        m.g.position.set(p.x, p.y || 0, p.z);
        m.g.rotation.y = -rotOf(p);
      }
    }
  }

  /* players */
  const P = new Map(); // id -> player
  const toon = c => c; // characters come in as {c3} or a saved maker look
  async function addPlayer(id, info) {
    const ch = info.ch || { c3: info.c3 };
    await G.preload(ch);
    const p = G.make(ch);
    p.root.traverse(x => {
      if (x.isMesh) x.castShadow = true;
    });
    if (p.shadow) p.shadow.visible = false;
    sc.add(p.root);
    p.play('idle');
    const n = P.size;
    const x = PLAZA[0] - 1 + n * 1.6,
      z = PLAZA[1] + 3.2;
    const pl = {
      id,
      name: info.name || id,
      col: info.col || '#8e63d2',
      p,
      x,
      z,
      y: hAt(x, z),
      ry: Math.PI,
      vx: 0,
      vz: 0,
      in: { x: 0, z: 0 },
      busy: null,
      anim: 'idle',
      inside: false,
      hint: '',
    };
    p.root.position.set(x, pl.y, z);
    P.set(id, pl);
    pl.tag = el('itag', `<b style="color:${pl.col}">${pl.name}</b><span></span>`);
    if (!TV) pl.tag.style.display = 'none';
    return pl;
  }
  function removePlayer(id) {
    const pl = P.get(id);
    if (!pl) return;
    sc.remove(pl.p.root);
    pl.tag.remove();
    P.delete(id);
  }
  function anim(pl, a, opt) {
    if (pl.anim === a && !opt) return;
    pl.anim = a;
    pl.p.play(a, opt);
  }

  /* Lavi (sprite flipbook from the Blender rig) */
  const LA = { ok: false };
  try {
    const meta = await (await fetch(HERE + 'lavi/atlas.json?v=2')).json();
    const tex = await new T.TextureLoader().loadAsync(HERE + 'lavi/atlas.webp?v=2');
    tex.colorSpace = T.SRGBColorSpace;
    tex.magFilter = T.LinearFilter;
    LA.meta = meta;
    LA.tex = tex;
    LA.ok = true;
  } catch (e) {
    console.warn('lavi sprites', e);
  }
  const lavi = {
    x: PLAZA[0] + 0.6,
    z: PLAZA[1] + 3.8,
    y: 0,
    h: 0,
    st: 'follow',
    t: 0,
    f: 0,
    tgt: null,
    mood: 0,
    inside: false,
    sit: true,
    zoomT: 0,
  };
  let laviM = null;
  if (LA.ok) {
    const geo = new T.PlaneGeometry(1, 1);
    geo.translate(0, 0.5, 0);
    const mat = new T.MeshBasicMaterial({
      map: LA.tex.clone(),
      transparent: true,
      alphaTest: 0.4,
      toneMapped: false,
      side: T.DoubleSide,
    });
    mat.map.needsUpdate = true;
    laviM = new T.Mesh(geo, mat);
    laviM.castShadow = false;
    sc.add(laviM);
    const sh = new T.Mesh(
      new T.CircleGeometry(0.24, 20),
      new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    sh.rotation.x = -Math.PI / 2;
    sc.add(sh);
    lavi.sh = sh;
  }
  const laviBub = el('ibub');
  laviBub.style.display = 'none';
  let bubT = 0;
  function laviSay(html, ms) {
    laviBub.innerHTML = html;
    laviBub.style.display = 'flex';
    bubT = performance.now() + (ms || 2200);
  }
  function setLaviFrame(clip, view, i, mirror) {
    if (!laviM) return;
    const M = LA.meta,
      key = clip + '_' + view,
      F = M.frames[key];
    if (!F) return;
    const f = F[i % F.length];
    const t = laviM.material.map;
    t.repeat.set(f[2] / M.w, f[3] / M.h);
    t.offset.set(f[0] / M.w, 1 - (f[1] + f[3]) / M.h);
    const s = M.ppu;
    laviM.scale.set((f[2] / s) * (mirror ? -1 : 1), f[3] / s, 1);
    laviM.userData.ax = f[4] / s; // foot anchor offset
  }

  /* day and night */
  let clockOff = 0,
    lastDay = R.dayKey();
  const now = () => new Date(Date.now() + clockOff);
  const lamps = [];
  for (const [dx, dz] of [
    [-3.0, -1.8],
    [3.0, -1.8],
    [-3.0, 2.2],
    [3.0, 2.2],
  ]) {
    const l = new T.PointLight(0xffc870, 0, 7, 1.6);
    l.position.set(PLAZA[0] + dx, 1.9, PLAZA[1] + dz);
    sc.add(l);
    lamps.push(l);
  }
  const SKYS = {
    m: [0xbfe6f7, 0xfff0d8, 2.2, 0.85],
    d: [0x9fd8f0, 0xfff0d8, 2.4, 0.8],
    e: [0xf7b98a, 0xffb27a, 1.6, 0.7],
    n: [0x26336b, 0xb4c2ff, 1.05, 0.95],
  }; /* moonlight you can see by */
  let sunsetBoost = 0;
  /* night: stars, a moon, glowing lamps + windows, a living campfire */
  const glowT = cvt(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,240,200,.75)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const flameT = cvt(64, 128, (c, w, h) => {
    const g = c.createRadialGradient(32, 92, 2, 32, 80, 60);
    g.addColorStop(0, 'rgba(255,250,210,1)');
    g.addColorStop(0.35, 'rgba(255,200,60,.95)');
    g.addColorStop(0.7, 'rgba(255,110,30,.6)');
    g.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(32, 2);
    c.bezierCurveTo(60, 60, 64, 96, 32, 126);
    c.bezierCurveTo(0, 96, 4, 60, 32, 2);
    c.fill();
  });
  const glowS = (col, size, x, y, z, par) => {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: glowT,
        color: col,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
      }),
    );
    m.scale.setScalar(size);
    m.position.set(x, y, z);
    (par || sc).add(m);
    return m;
  };
  const starG = new T.BufferGeometry();
  {
    const a = [];
    for (let i = 0; i < 900; i++) {
      const u = Math.random() * Math.PI * 2,
        v = 0.12 + Math.random() * 0.85;
      a.push(Math.cos(u) * Math.cos(v) * 140, Math.sin(v) * 140, Math.sin(u) * Math.cos(v) * 140);
    }
    starG.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  }
  const stars = new T.Points(
    starG,
    new T.PointsMaterial({
      map: glowT,
      size: 2.4,
      sizeAttenuation: true,
      color: 0xfff6dc,
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
    }),
  );
  stars.renderOrder = -1;
  sc.add(stars);
  const moon = new T.Mesh(
    new T.CircleGeometry(4.5, 40),
    new T.MeshBasicMaterial({ color: 0xfff4d6, fog: false, transparent: true }),
  );
  sc.add(moon);
  const moonGlow = glowS(0xbcd6ff, 26, 0, 0, 0);
  const lampT = cvt(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,245,1)');
    g.addColorStop(0.12, 'rgba(255,236,190,.85)');
    g.addColorStop(0.38, 'rgba(255,210,140,.16)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }); // a small bright bulb, not a yellow blob
  const poolT = cvt(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,214,150,.9)');
    g.addColorStop(0.6, 'rgba(255,200,130,.35)');
    g.addColorStop(1, 'rgba(255,190,120,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const lampPool = [];
  const lampGlow = [
    [-3.0, -1.8],
    [3.0, -1.8],
    [-3.0, 2.2],
    [3.0, 2.2],
  ].map(([dx, dz]) => {
    const x = PLAZA[0] + dx,
      z = PLAZA[1] + dz,
      gy0 = hAt(x, z);
    const m = glowS(0xffe0a8, 0.85, x, gy0 + Wd.SZ.lamp * C_H * 0.92, z);
    m.material.map = lampT;
    const pool = new T.Mesh(
      new T.CircleGeometry(1.7, 32),
      new T.MeshBasicMaterial({
        map: poolT,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
        fog: false,
      }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, gy0 + 0.03, z);
    sc.add(pool);
    lampPool.push(pool);
    return m;
  });
  const houseL = new T.PointLight(0xffb85a, 0, 7, 1.4);
  houseL.position.set(HOUSE[0], hAt(HOUSE[0], HOUSE[1]) + 1.4, HOUSE[1] + 2.6);
  sc.add(houseL);
  const winGlow = [];
  if (Wd.HOUSEX && Wd.HOUSEX.wins) {
    for (const w of Wd.HOUSEX.wins) winGlow.push(glowS(0xffc46a, 1.3, w[0], w[1], w[2]));
  } else {
    const hb = new T.Box3().setFromObject(Wd.HOUSEG);
    for (const dx of [-0.32, 0.32])
      winGlow.push(
        glowS(
          0xffc46a,
          1.6,
          HOUSE[0] + (hb.max.x - hb.min.x) * dx,
          hb.min.y + (hb.max.y - hb.min.y) * 0.42,
          hb.max.z + 0.05,
        ),
      );
  }
  const FIRE = [CAMP[0] + 2.4, hAt(CAMP[0], CAMP[1]), CAMP[1] + 0.8];
  const fireL = new T.PointLight(0xff9a3a, 1.2, 9, 1.3);
  fireL.position.set(FIRE[0], FIRE[1] + 0.9, FIRE[2]);
  sc.add(fireL);
  const flames = [0, 1, 2, 3, 4].map(i => {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: flameT,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
      }),
    );
    m.userData = {
      ph: i * 1.7,
      ox: Math.cos(i * 1.26) * 0.12,
      oz: Math.sin(i * 1.26) * 0.12,
      s: i ? 0.45 + (i % 2) * 0.1 : 0.7,
    };
    sc.add(m);
    return m;
  });
  const fireGlow = glowS(0xff8a3a, 2.6, FIRE[0], FIRE[1] + 0.35, FIRE[2]);
  /* isl-r5t a real-looking fire by day: crossed logs and solid layered flames (the glow sprites only take over at night) */
  const fireS = [];
  {
    const fpt = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      fpt.push(new T.Vector2(Math.sin(t * Math.PI) ** 0.8 * (1 - t) * 0.5 + 0.001, t));
    }
    const fg = new T.LatheGeometry(fpt, 12);
    for (const [s, c, e, ox, oz] of [
      [0.42, 0xff7a2a, 0xff5a10, 0, 0],
      [0.3, 0xffb43a, 0xff9020, 0.06, 0.04],
      [0.18, 0xfff0a0, 0xffd860, -0.03, -0.02],
      [0.26, 0xff9a3a, 0xff7020, -0.1, 0.07],
    ]) {
      const m = new T.Mesh(
        fg,
        new T.MeshStandardMaterial({
          color: c,
          emissive: e,
          emissiveIntensity: 0.9,
          roughness: 1,
          transparent: true,
          opacity: 0.95,
        }),
      );
      m.userData = { s, ox, oz, ph: s * 17 };
      m.position.set(FIRE[0] + ox, FIRE[1] + 0.1, FIRE[2] + oz);
      sc.add(m);
      fireS.push(m);
    }
    const lm = new T.MeshStandardMaterial({ color: 0x7a4a2c, roughness: 0.9 }),
      em = new T.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff6a10, emissiveIntensity: 1 });
    for (let i = 0; i < 4; i++) {
      const lg = new T.Mesh(new T.CylinderGeometry(0.045, 0.05, 0.6, 8), lm);
      lg.rotation.set(Math.PI / 2 - 0.35, (i * Math.PI) / 2 + 0.4, 0, 'YXZ');
      lg.position.set(FIRE[0], FIRE[1] + 0.1, FIRE[2]);
      sc.add(lg);
      const tip = new T.Mesh(new T.CircleGeometry(0.045, 8), em);
      tip.position.set(0, 0.301, 0);
      tip.rotation.x = -Math.PI / 2;
      lg.add(tip);
    }
    inkify && 0;
  }
  const embers = [];
  for (let i = 0; i < 10; i++) {
    const e = glowS(0xffb050, 0.12, FIRE[0], FIRE[1], FIRE[2]);
    e.userData = { t: Math.random() * 2 };
    embers.push(e);
  }
  function nightTick(dt, night) {
    const t = performance.now() / 1000;
    stars.position.copy(cam.position);
    stars.material.opacity = Math.max(0, night - 0.15) * 1.1;
    stars.visible = night > 0.15;
    moon.position.set(cam.position.x - 60, cam.position.y + 70, cam.position.z - 90);
    moon.lookAt(cam.position);
    moon.visible = moonGlow.visible = night > 0.2;
    moon.material.opacity = night;
    moonGlow.position.copy(moon.position);
    moonGlow.material.opacity = night * 0.5;
    for (const g of lampGlow) g.material.opacity = night * 0.95;
    for (const g of lampPool) g.material.opacity = night * 0.32;
    for (const g of winGlow) g.material.opacity = night * 0.85;
    houseL.intensity = night * 2.2;
    const fl = 0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17.3) * 0.06;
    fireL.intensity = (1 + night * 3.5) * fl;
    fireGlow.material.opacity = (0.35 + night * 0.55) * fl;
    fireGlow.scale.setScalar(2.4 + night * 1.2);
    for (const f of fireS) {
      const u = f.userData,
        k = 1 + Math.sin(t * 8 + u.ph) * 0.12 + Math.sin(t * 13.7 + u.ph) * 0.06;
      f.scale.set(u.s * (2 - k), u.s * 1.9 * k, u.s * (2 - k));
      f.rotation.y = t * 1.5 + u.ph;
      f.rotation.z = Math.sin(t * 5 + u.ph) * 0.08;
    } /* isl-r5t */
    for (const f of flames) {
      f.material.opacity = 0.35 + night * 0.65;
      const u = f.userData,
        k = 1 + Math.sin(t * 9 + u.ph) * 0.18;
      f.scale.set(u.s * 0.6 * k, u.s * 1.25 * k, 1);
      f.position.set(FIRE[0] + u.ox, FIRE[1] + 0.14 + u.s * 0.55 * k, FIRE[2] + u.oz);
    }
    for (const e of embers) {
      const u = e.userData;
      u.t += dt;
      if (u.t > 1.8) {
        u.t = 0;
        u.x = (Math.random() - 0.5) * 0.3;
        u.z = (Math.random() - 0.5) * 0.3;
      }
      e.position.set(FIRE[0] + (u.x || 0) + Math.sin(u.t * 3) * 0.08, FIRE[1] + 0.3 + u.t * 0.9, FIRE[2] + (u.z || 0));
      e.material.opacity = Math.max(0, 1 - u.t / 1.8);
    }
    if (room.light2) room.light2.intensity = 2 + night * 4.5;
    if (room.light) {
      room.light.intensity = 2 + night * 4.5;
      room.lamp.material.emissiveIntensity = 0.4 + night * 1.4;
      room.sky.material.map = night > 0.5 ? room.skyN : room.skyD;
    }
  }
  const NIGHTC = new T.Color(0x7e8ed8),
    NIGHTG = new T.Color(0x34466a); /* softer night shadows so the edges are not black */
  function sky(dt) {
    const d = now(),
      h = d.getHours() + d.getMinutes() / 60;
    let k;
    // blend between morning, day, evening, night
    const key =
      h < 5
        ? ['n', 'n', 0]
        : h < 7
          ? ['n', 'm', (h - 5) / 2]
          : h < 11
            ? ['m', 'd', (h - 7) / 4]
            : h < 16
              ? ['d', 'd', 0]
              : h < 18.5
                ? ['d', 'e', (h - 16) / 2.5]
                : h < 20.5
                  ? ['e', 'n', (h - 18.5) / 2]
                  : ['n', 'n', 0];
    const A = SKYS[key[0]],
      B = SKYS[key[1]];
    let t = key[2];
    const c = new T.Color(A[0]).lerp(new T.Color(B[0]), t);
    const sc2 = new T.Color(A[1]).lerp(new T.Color(B[1]), t);
    if (sunsetBoost > 0) {
      c.lerp(new T.Color(0xff9a6a), sunsetBoost * 0.8);
      sc2.lerp(new T.Color(0xffa060), sunsetBoost);
    }
    sc.background.copy(c);
    sc.fog.color.copy(c);
    sun.color.copy(sc2);
    sun.intensity = A[2] + (B[2] - A[2]) * t;
    hemi.intensity = A[3] + (B[3] - A[3]) * t;
    const night = key[0] === 'n' && key[1] === 'n' ? 1 : key[1] === 'n' ? t : key[0] === 'n' ? 1 - t : 0;
    for (const l of lamps) l.intensity = night * 3;
    hemi.color.setHex(0xfff6ea).lerp(NIGHTC, night * 0.8);
    hemi.groundColor.setHex(0x6a8a6a).lerp(NIGHTG, night * 0.8);
    sc.environmentIntensity = 0.5 - 0.24 * night;
    rend.toneMappingExposure = 1 + 0.06 * night;
    if (cam.position.x > 70 && cam.position.x < 450) {
      const w = 1 - night;
      sun.color.lerp(new T.Color(0xffd29a), 0.4 * w);
      hemi.color.lerp(new T.Color(0xffe6c8), 0.3 * w);
      hemi.groundColor.lerp(new T.Color(0x9a7a52), 0.35 * w);
      hemi.intensity *= 1 - 0.14 * w;
      sun.intensity *= 1 + 0.06 * w;
    } // Sunset Isle: warm late-afternoon light, deeper soft shade
    return night;
  }

  /* orchard trees */
  const trees = Wd.TREES.map((p, i) => ({ i, x: p[0], z: p[1], kind: R.ORCH_FRUIT[i], g: null, fruit: [], built: '' }));
  const fruitGeo = (() => {
    const s = new T.SphereGeometry(0.15, 18, 14);
    const p = s.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 0.15,
        rr = Math.hypot(p.getX(i), p.getZ(i)) / 0.15;
      const dip = Math.exp(-rr * rr * 18) * (y > 0 ? 0.28 : 0.14);
      p.setY(i, p.getY(i) * (1 - dip));
    }
    s.computeVertexNormals();
    return s;
  })(); /* isl-r5t fruit: dimpled top, stem, leaf and a shine spot */
  const fStemG = new T.CylinderGeometry(0.012, 0.016, 0.08, 6),
    fStemM = new T.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.8 }),
    fLeafG = (() => {
      const l = new T.SphereGeometry(0.05, 10, 6);
      l.scale(1.6, 0.25, 0.8);
      l.translate(0.06, 0, 0);
      return l;
    })(),
    fLeafM = new T.MeshStandardMaterial({ color: 0x5fae48, roughness: 0.6 }),
    fShG = new T.SphereGeometry(0.035, 8, 6),
    fShM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
  function fruitDeco(f, k) {
    const s = new T.Mesh(fStemG, fStemM);
    s.position.y = 0.15;
    s.rotation.z = 0.2;
    f.add(s);
    const l = new T.Mesh(fLeafG, fLeafM);
    l.position.y = 0.17;
    l.rotation.set(0, k * 1.3, 0.5);
    f.add(l);
    const h = new T.Mesh(fShG, fShM);
    h.scale.set(1, 0.6, 0.4);
    h.position.set(-0.06, 0.07, 0.1);
    f.add(h);
  }
  async function syncTrees(st, day) {
    for (const tr of trees) {
      const unlocked = tr.kind === 'apple' || st.unl[tr.kind];
      const want = unlocked ? 'tree' : 'sign';
      if (tr.built !== want) {
        if (tr.g) sc.remove(tr.g);
        tr.fruit = [];
        tr.built = want;
        if (want === 'tree') {
          tr.g = await put(tr.i % 2 ? 'n:tree_fat' : 'n:tree_default', {
            h: Wd.SZ.tree * C_H * (0.9 + (tr.i % 3) * 0.06),
            x: tr.x,
            z: tr.z,
            ry: tr.i,
          });
          const b = new T.Box3().setFromObject(tr.g),
            c = b.getCenter(new T.Vector3());
          const F = R.byId(R.FRUIT, tr.kind);
          const m = new T.MeshStandardMaterial({ color: F[3], roughness: 0.35 });
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * 6.28 + tr.i;
            const f = new T.Mesh(fruitGeo, m);
            fruitDeco(f, k);
            f.lookAt(cam.position.x, f.position.y, cam.position.z);
            f.position.set(
              c.x + Math.cos(a) * (b.max.x - b.min.x) * 0.34,
              c.y + (b.max.y - c.y) * (0.05 + (k % 3) * 0.16),
              c.z + Math.sin(a) * (b.max.z - b.min.z) * 0.34,
            );
            f.rotation.y = a + Math.PI / 2;
            f.castShadow = true;
            sc.add(f);
            tr.fruit.push(f);
          }
          if (!SOLID.find(s => s[0] === tr.x && s[1] === tr.z)) SOLID.push([tr.x, tr.z, 0.42]);
        } else {
          // a little dirt mound and a sign: unlock in the Lavi Shop
          const g = new T.Group();
          const mound = new T.Mesh(
            new T.SphereGeometry(0.4, 16, 8, 0, 6.3, 0, Math.PI / 2),
            new T.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 1 }),
          );
          mound.scale.y = 0.35;
          g.add(mound);
          const sprM = new T.MeshStandardMaterial({ color: 0x6fbf4a, roughness: 0.7 });
          {
            const st0 = new T.Mesh(new T.CylinderGeometry(0.015, 0.02, 0.26, 6), sprM);
            st0.position.y = 0.2;
            g.add(st0);
            for (const sd of [-1, 1]) {
              const lf = new T.Mesh(new T.SphereGeometry(0.07, 10, 6), sprM);
              lf.scale.set(1.4, 0.35, 0.8);
              lf.position.set(sd * 0.07, 0.32, 0);
              lf.rotation.z = sd * 0.4;
              g.add(lf);
            }
          } // a little sprout waits for the tree
          const firstOfKind = trees.find(t => t.kind === tr.kind) === tr; // one sign per fruit kind, not one per tree
          const post = new T.Mesh(new T.BoxGeometry(0.06, 0.6, 0.06), new T.MeshStandardMaterial({ color: 0x9a6a44 }));
          post.position.set(0.45, 0.3, 0);
          post.visible = firstOfKind;
          g.add(post);
          const F = R.byId(R.FRUIT, tr.kind);
          const bd = new T.Mesh(
            new T.BoxGeometry(0.55, 0.3, 0.04),
            new T.MeshStandardMaterial({
              map: cvt(256, 140, (c, w, h) => {
                c.fillStyle = '#fff4dc';
                c.fillRect(0, 0, w, h);
                c.fillStyle = '#4a3560';
                c.font = '600 40px Fredoka, sans-serif';
                c.textAlign = 'center';
                c.fillText(F[1], w / 2, 58);
                c.font = '500 28px Fredoka, sans-serif';
                c.fillText('Lavi Shop', w / 2, 108);
              }),
            }),
          );
          bd.position.set(0.45, 0.6, 0);
          bd.visible = firstOfKind;
          g.add(bd);
          mound.scale.set(0.75, 0.3, 0.75);
          {
            /* isl-r5t the sprout bed: raked soil rings, pebbles and grass tufts */ const rk =
              new T.MeshStandardMaterial({ color: 0x6e4630, roughness: 1 });
            for (const r of [0.16, 0.24]) {
              const t = new T.Mesh(new T.TorusGeometry(r, 0.012, 5, 28), rk);
              t.rotation.x = -Math.PI / 2;
              t.position.y = 0.1 - r * 0.25;
              g.add(t);
            }
            const pm = new T.MeshStandardMaterial({ color: 0xcfc6b8, roughness: 0.8 });
            for (let k = 0; k < 4; k++) {
              const a = k * 1.7 + tr.i;
              const p = new T.Mesh(new T.SphereGeometry(0.035 + (k % 2) * 0.015, 8, 6), pm);
              p.scale.y = 0.6;
              p.position.set(Math.cos(a) * 0.31, 0.02, Math.sin(a) * 0.31);
              g.add(p);
            }
            const gm = new T.MeshStandardMaterial({ color: 0x5fae48, roughness: 0.8, side: T.DoubleSide });
            for (let k = 0; k < 6; k++) {
              const a = k * 1.05 + 0.3;
              const bl = new T.Mesh(new T.ConeGeometry(0.02, 0.14, 4), gm);
              bl.position.set(Math.cos(a) * 0.36, 0.06, Math.sin(a) * 0.36);
              bl.rotation.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3);
              g.add(bl);
            }
          }
          g.position.set(tr.x, hAt(tr.x, tr.z), tr.z);
          sc.add(g);
          inkify(g, 0.01);
          tr.g = g;
        }
      }
      if (want === 'tree') {
        const picked = st.trees[tr.i] === day;
        tr.fruit.forEach(f => (f.visible = !picked && !tr.shaken));
      }
    }
  }

  /* garden plots */
  const plots = Wd.PLOTS.map((p, i) => ({ i, x: p[0], z: p[1], g: null, k: '' }));
  const flowerCache = {};
  const MOUND = {
    geo: new T.SphereGeometry(0.2, 14, 8, 0, 6.3, 0, Math.PI / 2),
    mat: new T.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 1 }),
    hole: new T.CircleGeometry(0.035, 10),
    dark: new T.MeshBasicMaterial({ color: 0x3e2618 }),
  };
  async function syncPlots(st, day) {
    for (const pl of plots) {
      const S = st.plots[pl.i],
        stg = S ? R.plotStage(S, day) : -1,
        wet = S && S.w.includes(day);
      const k = S ? S.f + S.col + stg + (wet ? 'w' : '') : 'e';
      if (k === pl.k) continue;
      pl.k = k;
      if (pl.g) {
        sc.remove(pl.g);
        pl.g = null;
      }
      if (!S) {
        const g0 = new T.Group();
        const m = new T.Mesh(MOUND.geo, MOUND.mat);
        m.scale.set(1, 0.32, 0.8);
        g0.add(m);
        const h = new T.Mesh(MOUND.hole, MOUND.dark);
        h.rotation.x = -Math.PI / 2;
        h.position.y = 0.052;
        g0.add(h);
        g0.rotation.y = pl.i * 1.7;
        g0.position.set(pl.x, hAt(pl.x, pl.z) + 0.01, pl.z);
        sc.add(g0);
        pl.g = g0;
        continue;
      } /* empty plots are raked soil mounds with a seed hole, ready to plant */
      const g = new T.Group();
      const y = hAt(pl.x, pl.z);
      if (wet) {
        const d = new T.Mesh(
          new T.CircleGeometry(0.24, 16),
          new T.MeshBasicMaterial({ color: 0x4a2f20, transparent: true, opacity: 0.35, depthWrite: false }),
        );
        d.rotation.x = -Math.PI / 2;
        d.position.y = 0.02;
        g.add(d);
      }
      if (stg <= 1) {
        const n = stg === 0 ? 1 : 3;
        for (let i = 0; i < n; i++) {
          const s = new T.Mesh(
            new T.ConeGeometry(0.04, stg ? 0.2 : 0.08, 5),
            new T.MeshStandardMaterial({ color: 0x6fbf5e }),
          );
          s.position.set((i - 1) * 0.06 * (n > 1), stg ? 0.1 : 0.04, 0);
          s.rotation.z = (i - 1) * 0.3;
          g.add(s);
        }
        if (stg === 0) {
          const m = new T.Mesh(
            new T.SphereGeometry(0.09, 10, 6, 0, 6.3, 0, Math.PI / 2),
            new T.MeshStandardMaterial({ color: 0x7a4e30 }),
          );
          m.scale.y = 0.5;
          g.add(m);
        }
      } else {
        const F = R.byId(R.FLOWERS, S.f);
        const fg = await put('n:' + F[2], {
          h: Wd.SZ.flower * C_H * (stg === 2 ? 0.6 : 1),
          x: 0,
          z: 0,
          y: 0,
          ink: false,
          tint: null,
        });
        fg.parent && fg.parent.remove(fg);
        const col = new T.Color(R.FCOL[S.col] || 0xffffff);
        fg.traverse(m => {
          if (m.isMesh && !/stem|leaf|green/i.test(m.material.name || '')) {
            const c = m.material.color;
            const hsl = {};
            c.getHSL(hsl);
            if (hsl.s > 0.25 || hsl.l > 0.8) m.material.color = col.clone();
          }
        });
        if (stg === 2) fg.scale.multiplyScalar(0.85);
        g.add(fg);
      }
      g.position.set(pl.x, y, pl.z);
      sc.add(g);
      pl.g = g;
    }
  }

  /* pickups: fruit on the ground, beach shells, Lavi's gift */
  const picks = []; // {t,id,x,z,g,si,tree,col}
  const shellSpots = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.283 + 0.07;
    const c = Math.cos(a),
      s = Math.sin(a);
    const k = Math.pow(Math.pow(Math.abs(c), 2.4) + Math.pow(Math.abs(s), 2.4), -1 / 2.4) * 0.915;
    const x = c * Wd.IW * k,
      z = s * Wd.ID * k;
    if (hAt(x, z) > -0.2 && Math.abs(x - PIER[0]) + Math.abs(z - PIER[1]) > 3) shellSpots.push([x, z]);
  }
  function pickMesh(t, id, col) {
    const g = new T.Group();
    if (t === 'fruit') {
      const F = R.byId(R.FRUIT, id);
      const m = new T.Mesh(fruitGeo, new T.MeshStandardMaterial({ color: F[3], roughness: 0.35 }));
      m.position.y = 0.15;
      g.add(m);
      const st = new T.Mesh(
        new T.CylinderGeometry(0.015, 0.015, 0.08, 5),
        new T.MeshStandardMaterial({ color: 0x6a4a2a }),
      );
      st.position.y = 0.32;
      g.add(st);
    } else if (t === 'shell') {
      const S = R.byId(R.SHELLS, id);
      const m =
        id === 'star'
          ? new T.Mesh(
              new T.ExtrudeGeometry(
                new T.Shape(
                  Array.from({ length: 10 }, (_, i) => {
                    const r = i % 2 ? 0.07 : 0.16,
                      a = (i / 10) * 6.283;
                    return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r);
                  }),
                ),
                { depth: 0.04, bevelEnabled: false },
              ),
              new T.MeshStandardMaterial({ color: S[3] }),
            )
          : new T.Mesh(
              id === 'pearl' ? new T.SphereGeometry(0.07, 14, 10) : new T.ConeGeometry(0.12, 0.14, 9),
              new T.MeshStandardMaterial({ color: S[3], roughness: 0.4, metalness: id === 'pearl' ? 0.3 : 0 }),
            );
      if (id === 'star') m.rotation.x = -Math.PI / 2;
      m.position.y = 0.05;
      g.add(m);
    } else if (t === 'star') {
      const m = new T.Mesh(
        new T.ExtrudeGeometry(
          new T.Shape(
            Array.from({ length: 10 }, (_, i) => {
              const r = i % 2 ? 0.07 : 0.17,
                a = (i / 10) * 6.283 + Math.PI / 2;
              return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r);
            }),
          ),
          { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 },
        ),
        new T.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffc83a, emissiveIntensity: 0.6, roughness: 0.3 }),
      );
      m.rotation.x = -Math.PI / 2 + 0.5;
      m.position.y = 0.2;
      g.add(m);
    } else if (t === 'gift') {
      const b = new T.Mesh(new T.BoxGeometry(0.22, 0.18, 0.22), new T.MeshStandardMaterial({ color: 0xb98be0 }));
      b.position.y = 0.09;
      g.add(b);
      const r = new T.Mesh(new T.BoxGeometry(0.24, 0.19, 0.05), new T.MeshStandardMaterial({ color: 0xffd447 }));
      r.position.y = 0.095;
      g.add(r);
      const r2 = r.clone();
      r2.rotation.y = Math.PI / 2;
      g.add(r2);
    }
    const sp = new T.Mesh(
      new T.RingGeometry(0.2, 0.26, 20),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    sp.rotation.x = -Math.PI / 2;
    sp.position.y = 0.02;
    g.add(sp);
    g.userData.ring = sp;
    inkify(g, 0.008);
    return g;
  }
  function addPick(t, id, x, z, extra) {
    const g = pickMesh(t, id);
    g.position.set(x, groundY(x, z), z);
    sc.add(g);
    const k = Object.assign({ t, id, x, z, g }, extra || {});
    picks.push(k);
    return k;
  }
  function syncShells(st, day) {
    if (syncShells.day === day) {
      picks.filter(p => p.t === 'shell' && (st.shells[day] || []).includes(p.si)).forEach(p => dropPick(p));
      return;
    }
    syncShells.day = day;
    picks.filter(p => p.t === 'shell').forEach(p => dropPick(p));
    const taken = st.shells[day] || [];
    for (const s of R.shellsFor(day, shellSpots))
      if (!taken.includes(s.i)) addPick('shell', s.id, shellSpots[s.i][0], shellSpots[s.i][1], { si: s.i });
  }
  /* digging, the message bottle and star pieces */
  const digSpots = [];
  {
    const r = R.seeded('digspots');
    for (let n = 0; n < 400 && digSpots.length < 28; n++) {
      const x = (r() - 0.5) * Wd.IW * 1.7,
        z = (r() - 0.5) * Wd.ID * 1.7;
      if (
        hAt(x, z) < 0.05 ||
        rd(x, z) < 1.6 ||
        !free(x, z, hAt(x, z)) ||
        isl(x, z) > 0.86 ||
        Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 5.5 ||
        Math.hypot(x - HOUSE[0], z - HOUSE[1]) < 4 ||
        Math.hypot(x - SHOP[0], z - SHOP[1]) < 3.5 ||
        (Math.abs(x - GARDEN[0]) < 5 && Math.abs(z - GARDEN[1]) < 4)
      )
        continue;
      if (digSpots.some(d => Math.hypot(d[0] - x, d[1] - z) < 4)) continue;
      digSpots.push([x, z]);
    }
  }
  const digs = []; // {i, id, n, g}
  const crackM = new T.MeshStandardMaterial({ color: 0x5a3a24, roughness: 1 });
  function digMesh() {
    const g = new T.Group();
    for (const a of [0.7, -0.7]) {
      const b = new T.Mesh(new T.BoxGeometry(0.5, 0.03, 0.09), crackM);
      b.rotation.y = a;
      b.position.y = 0.015;
      g.add(b);
    }
    const sp = new T.Mesh(
      new T.CircleGeometry(0.36, 20),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false }),
    );
    sp.rotation.x = -Math.PI / 2;
    sp.position.y = 0.01;
    g.add(sp);
    g.userData.ring = sp;
    return g;
  }
  function syncDigs(st, day) {
    const done = (st.dug && st.dug[day]) || [];
    if (syncDigs.day !== day) {
      syncDigs.day = day;
      digs.splice(0).forEach(d => sc.remove(d.g));
      for (const d of R.digsFor(day, digSpots)) {
        const [x, z] = digSpots[d.i];
        const g = digMesh();
        g.position.set(x, groundY(x, z), z);
        sc.add(g);
        digs.push(Object.assign({ g }, d));
      }
    }
    for (const d of digs.slice())
      if (done.includes(d.i)) {
        sc.remove(d.g);
        digs.splice(digs.indexOf(d), 1);
      }
  }
  function dig(pl, d) {
    if (d.id !== 'pouch' && bagFull()) return;
    pl.busy = { k: 'dig', t: 0 };
    anim(pl, 'idle');
    useTool(pl, 'shovel', 1.1);
    sfx('pick');
    hint(pl, '');
    setTimeout(() => {
      pl.busy = null;
      anim(pl, 'cheer', {});
      pl.cheerT = 1.2;
      sc.remove(d.g);
      const i = digs.indexOf(d);
      if (i >= 0) digs.splice(i, 1);
      if (XB) XB.bonusMat(pl, 'stone', 'd' + d.i); // a stone for building
      if (d.id === 'pouch') {
        send(pl, { k: 'pouch', di: d.i, ns: digSpots.length });
        say(`${pl.name} dug up a pouch: <b>+${d.n} tokens</b>!`, 2600, '#42c99a');
        sfx('buy');
      } else {
        const F = R.byId(R.FOSSILS, d.id);
        const fresh = !(st().book.fossil || {})[d.id];
        send(pl, { k: 'catch', t: 'fossil', it: d.id, di: d.i });
        holdUp(pl, F[3], 'fossil');
        zoomOn(pl, 2200);
        catchCard(pl, { t: 'fossil', id: d.id }, fresh ? '<em>NEW!</em> For the book' : 'Sell it at the shop');
        sfx('catch');
      }
    }, 900);
  }
  let bottle = null;
  function syncBottle(st, day) {
    const got = st.bottle && st.bottle[day];
    if (bottle && (bottle.day !== day || got)) {
      sc.remove(bottle.g);
      bottle = null;
    }
    if (bottle || got || !shellSpots.length) return;
    const b = R.bottleFor(day, shellSpots.length);
    const [x, z] = shellSpots[b.i];
    const g = new T.Group();
    const gl = new T.Mesh(
      new T.CylinderGeometry(0.07, 0.08, 0.26, 14),
      new T.MeshStandardMaterial({ color: 0x8fe0c8, roughness: 0.1, transparent: true, opacity: 0.75 }),
    );
    gl.position.y = 0.13;
    const nk = new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.09, 10), gl.material);
    nk.position.y = 0.3;
    const ck = new T.Mesh(
      new T.CylinderGeometry(0.033, 0.03, 0.05, 8),
      new T.MeshStandardMaterial({ color: 0xb98a5a }),
    );
    ck.position.y = 0.36;
    const pp = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.16, 8), new T.MeshStandardMaterial({ color: 0xfff4dc }));
    pp.position.y = 0.13;
    g.add(gl, nk, ck, pp);
    g.rotation.z = 1.3;
    g.position.set(x, groundY(x, z) + 0.07, z);
    inkify(g, 0.006);
    sc.add(g);
    bottle = { g, x, z, day, b };
  }
  function readBottle(pl) {
    if (!bottle) return;
    const b = bottle.b;
    send(pl, { k: 'bottle' });
    sc.remove(bottle.g);
    bottle = null;
    anim(pl, 'cheer', {});
    pl.cheerT = 1.2;
    sfx('catch');
    say(
      `💌 <b>A message in a bottle</b>: “${b.note}” · ${(R.byId(R.FURN, b.gift) || [0, b.gift])[1]} went to storage`,
      5200,
      '#7cc3ee',
    );
  }
  function syncStars(st, day) {
    const taken = (st.stars && st.stars[day]) || [];
    const want = R.starsFor(st, day, shellSpots.length).filter(i => !taken.includes(i));
    const have = picks.filter(p => p.t === 'star');
    for (const p of have) if (!want.includes(p.si)) dropPick(p);
    for (const i of want)
      if (!have.some(p => p.si === i)) addPick('star', 'starbit', shellSpots[i][0], shellSpots[i][1], { si: i });
  }
  // shooting stars at night: press A while one flies to make a wish
  let shoot = null,
    shootT = 20;
  const shootM = new T.Mesh(
    new T.PlaneGeometry(3.2, 0.09),
    new T.MeshBasicMaterial({
      map: cvt(256, 16, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.85, 'rgba(255,246,210,.9)');
        g.addColorStop(1, 'rgba(255,255,255,1)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
    }),
  );
  shootM.visible = false;
  shootM.renderOrder = 9;
  shootM.material.depthTest = false;
  sc.add(shootM);
  const shootHead = glowS(0xfff6d0, 0.7, 0, 0, 0);
  shootHead.visible = false;
  shootHead.renderOrder = 9;
  shootHead.material.depthTest = false;
  let wishT = 0;
  function shootTick(dt, night) {
    if (inside || night < 0.6) {
      shootM.visible = shootHead.visible = false;
      shoot = null;
      return;
    }
    if (wishT > 0) {
      wishT -= dt;
      if (wishT <= 0) for (const pl of P.values()) if (!pl.busy && /wish/.test(pl.hint || '')) hint(pl, '');
    }
    if (!shoot) {
      shootT -= dt;
      if (shootT < 0) {
        shootT = 25 + Math.random() * 35;
        shoot = { t: 0, s: Math.random() < 0.5 ? 1 : -1 };
        wishT = 4;
        for (const pl of P.values()) {
          hint(pl, '<i>A</i> Make a wish!');
          o.buzz && o.buzz(pl.id, 12);
        }
        say('✨ A shooting star! Press <i>A</i> to make a wish', 3000, '#ffd447');
      }
      return;
    }
    shoot.t += dt;
    const u = shoot.t / 1.4;
    if (u > 1) {
      shoot = null;
      shootM.visible = shootHead.visible = false;
      return;
    }
    cam.updateMatrixWorld();
    const a = new T.Vector3(-6 * shoot.s, 3.0, -12).applyMatrix4(cam.matrixWorld),
      b = new T.Vector3(5 * shoot.s, 1.7, -12).applyMatrix4(cam.matrixWorld);
    const p2 = a.clone().lerp(b, u),
      dir = b.clone().sub(a).normalize();
    shootHead.position.copy(p2);
    shootM.position.copy(p2.clone().addScaledVector(dir, -1.5));
    shootM.quaternion.copy(cam.quaternion);
    const sa = p2.clone().project(cam),
      sb = p2.clone().addScaledVector(dir, 0.5).project(cam);
    shootM.rotateZ(Math.atan2((sb.y - sa.y) / cam.aspect, sb.x - sa.x));
    shootM.visible = shootHead.visible = true;
    shootM.material.opacity = shootHead.material.opacity = Math.sin(u * Math.PI);
  }
  function wish(pl) {
    wishT = 0;
    send(pl, { k: 'wish' });
    anim(pl, 'cheer', {});
    pl.cheerT = 1.4;
    hint(pl, '');
    say(`${pl.name} made a wish ✨ Look on the beach tomorrow`, 3200, '#ffd447');
    for (let k = 0; k < 4; k++)
      fx.push({ d: el('iheart', '✦'), x: pl.x + (k - 1.5) * 0.3, y: 1.2, z: pl.z, t: -k * 0.12 });
  }
  function dropPick(p) {
    sc.remove(p.g);
    const i = picks.indexOf(p);
    if (i >= 0) picks.splice(i, 1);
  }

  /* bugs and butterflies */
  const bugs = [];
  const BUGZ = [
    [GARDEN[0], GARDEN[1], 3.5],
    [14, 14, 4.5],
    [PLAZA[0], PLAZA[1], 3],
    [-11, 4, 3],
    [POND2[0], POND2[1] + 3, 3],
    [-6, 13, 3],
  ];
  function bugMesh(B) {
    const g = new T.Group();
    const col = B[5];
    if (B[2] === 'fly') {
      for (const s of [1, -1]) {
        const w = new T.Mesh(
          new T.CircleGeometry(B[0] === 'dragon' ? 0.06 : 0.09, 10),
          new T.MeshStandardMaterial({
            color: col,
            side: T.DoubleSide,
            roughness: 0.5,
            emissive: B[0] === 'moth' ? 0x224422 : 0,
          }),
        );
        w.scale.set(B[0] === 'dragon' ? 2.2 : 1, 0.75, 1);
        w.position.x = s * 0.07;
        w.userData.wing = s;
        g.add(w);
      }
      const b = new T.Mesh(new T.CapsuleGeometry(0.018, 0.1, 4, 6), new T.MeshStandardMaterial({ color: 0x3a2a3a }));
      b.rotation.x = Math.PI / 2;
      g.add(b);
    } else if (B[2] === 'night') {
      const m = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), new T.MeshBasicMaterial({ color: 0xfff27a }));
      g.add(m);
      const h = new T.Mesh(
        new T.SphereGeometry(0.14, 10, 8),
        new T.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0.25, depthWrite: false }),
      );
      g.add(h);
    } else {
      const m = new T.Mesh(
        new T.SphereGeometry(0.06, 10, 8, 0, 6.3, 0, Math.PI / 2),
        new T.MeshStandardMaterial({ color: col }),
      );
      g.add(m);
    }
    inkify(g, 0.006);
    return g;
  }
  function spawnBug(st) {
    const L0 = R.bugsNow(now(), st);
    if (!L0.length) return;
    const bp = IS ? IS.bugPick(L0) : { B: L0[Math.floor(Math.random() * L0.length)] };
    if (!bp) return;
    const B = bp.B; // Sunset bugs only over there
    const zone = bp.zone
      ? bp.zone
      : B[2] === 'night'
        ? [
            [-12, 2, 3],
            [POND2[0], POND2[1], 3.5],
            [-10, 9, 3],
          ][Math.floor(Math.random() * 3)]
        : B[0] === 'dragon'
          ? [-11, 4, 3]
          : BUGZ[Math.floor(Math.random() * BUGZ.length)];
    const x = zone[0] + (Math.random() - 0.5) * 2 * zone[2],
      z = zone[1] + (Math.random() - 0.5) * 2 * zone[2];
    if (hAt(x, z) < -0.1) return;
    const g = bugMesh(B);
    sc.add(g);
    bugs.push({
      B,
      g,
      cx: x,
      cz: z,
      r: zone[2] * 0.5,
      ph: Math.random() * 6,
      y0: hAt(x, z),
      life: 60 + Math.random() * 60,
      flee: 0,
    });
  }

  /* fishing */
  function waterAt(x, z) {
    const w = onWalk(x, z);
    if (w != null) return null;
    const h = hAt(x, z);
    if (h > -0.12) return null;
    if (x > 70 && IS) return IS.waterKind(x, z);
    const kind =
      Math.hypot(x - POND[0], z - POND[1]) < 3 || Math.hypot(x - POND2[0], z - POND2[1]) < 3.4
        ? 'pond'
        : rd(x, z) < 1.4
          ? 'river'
          : 'sea';
    return kind;
  }
  function fishSpot(pl) {
    // water in front of the player, within reach
    const fx = Math.sin(pl.ry),
      fz = Math.cos(pl.ry);
    for (const d of [1.2, 1.8, 2.4]) {
      const x = pl.x + fx * d,
        z = pl.z + fz * d;
      const k = waterAt(x, z);
      if (k) {
        const onPier = onWalk(pl.x, pl.z) != null && Math.abs(pl.z - PIER[1]) < 6 && pl.x > PIER[0] - 1;
        return { x, z, kind: onPier ? 'pier' : k };
      }
    }
    return null;
  }
  const bobGeo = new T.SphereGeometry(0.08, 12, 8);
  function startFish(pl, spot) {
    const bob = new T.Group();
    const t = new T.Mesh(bobGeo, new T.MeshStandardMaterial({ color: 0xff4a5a, roughness: 0.3 }));
    t.position.y = 0.03;
    bob.add(t);
    const b = new T.Mesh(
      new T.SphereGeometry(0.08, 12, 8, 0, 6.3, Math.PI / 2, Math.PI / 2),
      new T.MeshStandardMaterial({ color: 0xffffff }),
    );
    bob.add(b);
    const wy =
      spot.kind === 'pond' && Math.hypot(spot.x - POND[0], spot.z - POND[1]) < 3
        ? 2 * LV - 0.28
        : spot.kind === 'river' && spot.z < Wd.MIDZ
          ? LV - 0.28
          : -0.28;
    bob.position.set(spot.x, wy + 1.2, spot.z);
    sc.add(bob);
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
      new T.LineBasicMaterial({ color: 0xffffff }),
    );
    sc.add(line);
    const rod = new T.Mesh(
      new T.CylinderGeometry(0.015, 0.025, 1.3, 6),
      new T.MeshStandardMaterial({ color: 0x8a5a3a }),
    );
    rod.geometry.translate(0, 0.65, 0);
    sc.add(rod);
    pl.busy = {
      k: 'fish',
      spot,
      bob,
      line,
      rod,
      wy,
      t: 0,
      wait: 2.5 + Math.random() * 5,
      nib: 0,
      bite: 0,
      gold: !!st().unl.rod,
    };
    anim(pl, 'toss', {});
    hint(pl, 'Wait for the splash…');
    o.buzz && o.buzz(pl.id, 10);
  }
  function endFish(pl) {
    const b = pl.busy;
    sc.remove(b.bob);
    sc.remove(b.line);
    sc.remove(b.rod);
    pl.busy = null;
    hint(pl, '');
    anim(pl, 'idle');
  }
  function fishTick(pl, dt) {
    const b = pl.busy;
    b.t += dt;
    const land = Math.min(1, b.t / 0.45);
    const hand = handOf(pl);
    b.rod.position.copy(hand);
    b.rod.rotation.set(-0.9, pl.ry, 0, 'YXZ');
    const tip = new T.Vector3(0, 1.3, 0).applyEuler(b.rod.rotation).add(hand);
    const by =
      b.wy +
      (1 - land) * 1.2 * Math.sin(land * Math.PI) +
      (b.bite ? -0.06 : b.nibT > 0 ? -0.03 : Math.sin(b.t * 2) * 0.01);
    b.bob.position.y = by;
    b.line.geometry.setFromPoints([tip, b.bob.position.clone().add(new T.Vector3(0, 0.05, 0))]);
    if (b.t > 0.45 && !b.splashed) {
      b.splashed = 1;
      ring(b.spot.x, b.wy + 0.01, b.spot.z);
    }
    if (b.nibT > 0) b.nibT -= dt;
    if (!b.bite && b.t > b.wait) {
      b.bite = b.t;
      ring(b.spot.x, b.wy + 0.01, b.spot.z, 1);
      o.buzz && o.buzz(pl.id, [60, 40, 120]);
      hint(pl, '<i>A</i> NOW!');
      sfx('bite');
    } else if (!b.bite && b.t > b.nib + 1.2 && b.t > 1.2 && Math.random() < dt * 0.6) {
      b.nib = b.t;
      b.nibT = 0.18;
      ring(b.spot.x, b.wy + 0.01, b.spot.z, 0, 0.5);
      o.buzz && o.buzz(pl.id, 8);
    }
    if (b.bite && b.t - b.bite > (b.gold ? 1.0 : 0.75)) {
      say(`${pl.name}: it got away…`, 1800, '#7cc3ee');
      endFish(pl);
      hint(pl, '');
    }
  }
  function reelIn(pl) {
    const b = pl.busy;
    if (!b.bite) {
      say(`${pl.name}: too soon!`, 1400, '#7cc3ee');
      endFish(pl);
      return;
    }
    const f = R.rollFish(b.spot.kind, now(), Math.random, b.gold);
    endFish(pl);
    if (!f) {
      say('Nothing here at this hour', 1800);
      return;
    }
    if (bagFull()) return;
    const F = R.byId(R.FISH, f.id);
    const fresh = !st().book.fish[f.id];
    send(pl, { k: 'catch', t: 'fish', it: f.id, size: f.size });
    anim(pl, 'cheer', {});
    pl.cheerT = 1.4;
    sfx('catch');
    holdUp(pl, F[7]);
    zoomOn(pl);
    catchCard(pl, { t: 'fish', id: f.id }, `${f.size} cm${fresh ? ' · <em>NEW!</em>' : ''}`);
  }
  const rings = [];
  function ring(x, y, z, big, sc0) {
    const m = new T.Mesh(
      new T.RingGeometry(0.12, 0.16, 32),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    sc.add(m);
    rings.push({ m, t: 0, s: (sc0 || 1) * (big ? 2.2 : 1.2) });
  }
  const fishIcon = col => {
    const c = '#' + col.toString(16).padStart(6, '0');
    return `<svg viewBox="0 0 64 40" width="64"><ellipse cx="30" cy="20" rx="22" ry="13" fill="${c}" stroke="#2a1c38" stroke-width="3"/><path d="M50 20 L62 8 L62 32 Z" fill="${c}" stroke="#2a1c38" stroke-width="3"/><circle cx="18" cy="17" r="3.5" fill="#2a1c38"/></svg>`;
  };
  function holdUp(pl, col, kind) {
    // the catch is held up over the head, Animal Crossing style
    if (pl.held) sc.remove(pl.held.g);
    const g = new T.Group(),
      m = new T.MeshStandardMaterial({ color: col, roughness: 0.45 });
    if (kind === 'gem') {
      const gm = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4, roughness: 0.15 });
      for (let i = 0; i < 5; i++) {
        const h = 0.26 + (i % 2) * 0.12;
        const c = new T.Mesh(new T.CylinderGeometry(0, 0.07, h, 6), gm);
        c.position.set((i - 2) * 0.06, h / 2 - 0.1, 0);
        c.rotation.z = (i - 2) * 0.25;
        g.add(c);
      }
      inkify(g, 0.008);
      sc.add(g);
      pl.held = { g, t: 0 };
      return;
    }
    if (kind === 'fossil') {
      const st0 = new T.Mesh(
        new T.DodecahedronGeometry(0.24, 1),
        new T.MeshStandardMaterial({ color: 0xcdbb9a, roughness: 0.9 }),
      );
      st0.scale.set(1.2, 0.9, 0.6);
      g.add(st0);
      const sp = new T.Mesh(new T.TorusGeometry(0.11, 0.035, 8, 18, 5.5), m);
      sp.position.z = 0.14;
      g.add(sp);
      inkify(g, 0.008);
      sc.add(g);
      pl.held = { g, t: 0 };
      return;
    }
    const body = new T.Mesh(new T.SphereGeometry(0.2, 18, 12), m);
    body.scale.set(1.5, 0.8, 0.45);
    g.add(body);
    const tail = new T.Mesh(new T.ConeGeometry(0.15, 0.22, 4), m);
    tail.rotation.z = Math.PI / 2;
    tail.position.x = -0.36;
    tail.scale.z = 0.3;
    g.add(tail);
    const fin = new T.Mesh(new T.ConeGeometry(0.08, 0.14, 3), m);
    fin.position.set(0.02, 0.17, 0);
    fin.scale.z = 0.3;
    g.add(fin);
    const eye = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshStandardMaterial({ color: 0x1a1226 }));
    eye.position.set(0.2, 0.04, 0.08);
    g.add(eye);
    const e2 = eye.clone();
    e2.position.z = -0.08;
    g.add(e2);
    const sh = new T.Mesh(new T.SphereGeometry(0.012, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff }));
    sh.position.set(0.215, 0.055, 0.11);
    g.add(sh);
    inkify(g, 0.008);
    sc.add(g);
    pl.held = { g, t: 0 };
  }
  function heldTick(pl, dt) {
    const h = pl.held;
    if (!h) return;
    h.t += dt;
    const up = Math.min(1, h.t / 0.25);
    h.g.position.set(pl.x, pl.y + 1.05 + 0.45 * up + Math.sin(h.t * 6) * 0.03, pl.z);
    h.g.rotation.y = -cam.rotation.y * 0 + Math.sin(h.t * 2) * 0.25;
    h.g.rotation.z = Math.sin(h.t * 9) * 0.12 * Math.max(0, 1 - h.t);
    if (h.t > 2.4) {
      sc.remove(h.g);
      pl.held = null;
    }
  }
  /* the big catch card: picture, name, size, who */
  const card = el('icard');
  card.style.display = 'none';
  let cardT = 0;
  /* first-time help card (once per screen) */
  let helpEl = null,
    helpT = 0;
  function showHelp(force) {
    try {
      if (!force && localStorage.getItem('isl-help1')) return;
    } catch (_) {}
    if (helpEl) return;
    helpEl = el(
      'ihelp',
      `<h3>Welcome to Lavi Island!</h3><div class="ihg"><div><b>🕹️</b>Walk with the stick</div><div><b class="ia">A</b>Do what the bubble says: fish, shake trees, dig, sit, pet Lavi</div><div><b class="ib">B</b>Wave, or stop what you are doing</div><div><b>📒</b>Your phone has the basket, book, tasks and mail</div><div><b>🪙</b>Sell at the Lavi Shop for island tokens. Buy furniture and a bigger house</div><div><b>💜</b>Teach Lavi a trick every day</div></div><p>Press <b class="ia">A</b> to play</p>`,
    );
    helpT = performance.now() + 45000;
    helpEl.onclick = hideHelp;
  }
  function hideHelp() {
    if (!helpEl) return;
    helpEl.remove();
    helpEl = null;
    try {
      localStorage.setItem('isl-help1', '1');
    } catch (_) {}
  }
  if (!(document.documentElement.classList.contains('tv') && window.L && L.state))
    setTimeout(() => showHelp(), 1500); /* the TV has just shown its how-to card */
  function catchCard(pl, it, line) {
    bigCatch(pl, it, line);
    card.innerHTML = `<div class="icpic">${itemIcon(it)}</div><div class="ictx"><small>${esc(pl.name)} ${it.t === 'fossil' ? 'dug up a' : it.t === 'gem' ? 'found a' : 'caught'}</small><b>${esc(R.nameOf(it))}</b><span>${line || ''}</span></div>`;
    card.style.display = '';
    card.classList.remove('go');
    void card.offsetWidth;
    card.classList.add('go');
    cardT = performance.now() + 2800;
  }
  function bigCatch(pl, it, line) {
    if (!PL) return;
    PL.onCatch(pl, it);
    const fresh = /NEW!/.test(line || '');
    const L = it.t === 'fish' ? R.FISH : it.t === 'bug' ? R.BUGS : R.FOSSILS;
    const D = R.byId(L, it.id);
    const pr = D ? (it.t === 'fish' ? D[6] : it.t === 'bug' ? D[4] : 999) : 0;
    const rare = it.t === 'fish' ? pr >= 30 : it.t === 'bug' ? pr >= 22 : true; // big moments
    setTimeout(() => {
      const bk = (st().book || {})[it.t] || {};
      const have = Object.keys(bk).length;
      const nm0 = { fish: 'fish', bug: 'bug', fossil: 'fossil' }[it.t];
      if (fresh && have >= L.length)
        PL.bigMoment(
          `Every ${nm0} found!`,
          `The ${nm0} page of the book is full. ${pl.name} found the last one: ${R.nameOf(it)}`,
          it.t === 'fish' ? '🐟' : it.t === 'bug' ? '🦋' : '🦴',
        );
      else if (fresh && rare)
        PL.bigMoment(
          `A rare ${R.nameOf(it)}!`,
          `${pl.name} found one for the first time · ${have}/${L.length} in the book`,
          '🌟',
        );
    }, 2900);
  }
  const esc = x =>
    String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function showOver(pl, html) {
    pl.over = el('iover', html);
    pl.overT = performance.now() + 1800;
  }

  /* sounds (the app's soft kit when there is one) */
  /*
   *  island sounds: soft waves (louder by the shore), birds by day, crickets at night, the
   * campfire crackles near it. Quiet indoors. Follows the app's Sound on/off.
   */
  const AMB = { on: false, t: 0, nb: 0, nc: 0, nf: 0 };
  function ambStart() {
    if (AMB.on) return;
    let A = null;
    try {
      A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    } catch (_) {}
    if (!A) return;
    try {
      A.resume && A.resume();
    } catch (_) {}
    AMB.on = true;
    AMB.A = A;
    const out = A.createGain();
    out.gain.value = 0;
    out.connect(A.destination);
    AMB.out = out;
    const nb = A.createBuffer(1, A.sampleRate * 3, A.sampleRate),
      d = nb.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = b * 3.5;
    }
    const src = A.createBufferSource();
    src.buffer = nb;
    src.loop = true;
    const lp = A.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    const wg = A.createGain();
    wg.gain.value = 0;
    src.connect(lp);
    lp.connect(wg);
    wg.connect(out);
    src.start();
    AMB.wave = wg;
    AMB.lp = lp;
    const wb = A.createBuffer(1, A.sampleRate / 2, A.sampleRate),
      e = wb.getChannelData(0);
    for (let i = 0; i < e.length; i++) e[i] = Math.random() * 2 - 1;
    AMB.white = wb;
    for (const k of ['fire', 'bird', 'crk']) {
      const g = A.createGain();
      g.gain.value = 1;
      g.connect(out);
      AMB[k] = g;
    }
  }
  function blip(dest, f0, f1, t0, dur, vol, type) {
    const A = AMB.A,
      o = A.createOscillator(),
      g = A.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.012, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  function ambTick(dt, night) {
    if (!AMB.on) return;
    const A = AMB.A;
    AMB.t += dt;
    if (A.state !== 'running') return;
    const now = A.currentTime;
    let muted = false;
    try {
      muted = !!(window.LSK && LSK.muted && LSK.muted());
    } catch (_) {}
    const vol = muted ? 0 : 0.55 * ((window.LSK && LSK.vol) || 1);
    const pls = [...P.values()];
    let shore = 0,
      fire = 0;
    for (const p of pls) {
      if (p.inside) continue;
      shore = Math.max(shore, Math.min(1, Math.max(0, (Wd.isl(p.x, p.z) - 0.62) / 0.3)));
      fire = Math.max(fire, Math.max(0, 1 - Math.hypot(p.x - FIRE[0], p.z - FIRE[2]) / 7));
    }
    const out = inside ? 0.35 : 1;
    if ((AMB.k = (AMB.k || 0) - dt) < 0) {
      AMB.k = 0.2;
      AMB.out.gain.setTargetAtTime(vol, now, 0.4);
      AMB.wave.gain.setTargetAtTime(out * (0.1 + 0.32 * shore) * (0.7 + 0.3 * Math.sin(AMB.t * 0.55)), now, 0.5);
      AMB.lp.frequency.setTargetAtTime(380 + 260 * shore + 160 * Math.sin(AMB.t * 0.55), now, 0.5);
    }
    if (inside) return;
    if (night < 0.35 && (AMB.nb -= dt) < 0) {
      AMB.nb = 1.8 + Math.random() * 4.5;
      const f = 2300 + Math.random() * 1500,
        n = 2 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) blip(AMB.bird, f * (1 + i * 0.06), f * (1.25 + i * 0.05), now + i * 0.11, 0.08, 0.05);
    }
    if (night > 0.55 && (AMB.nc -= dt) < 0) {
      AMB.nc = 0.7 + Math.random() * 1.1;
      const f = 4300 + Math.random() * 300;
      for (let i = 0; i < 3; i++) blip(AMB.crk, f, f * 0.98, now + i * 0.065, 0.035, 0.025);
    }
    if (fire > 0.02 && (AMB.nf -= dt) < 0) {
      AMB.nf = 0.04 + Math.random() * 0.22;
      const s = A.createBufferSource();
      s.buffer = AMB.white;
      const hp = A.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1200 + Math.random() * 2500;
      const g = A.createGain();
      const v = fire * (0.08 + Math.random() * 0.12) * (night > 0.5 ? 1.3 : 0.8);
      g.gain.setValueAtTime(v, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02 + Math.random() * 0.05);
      s.connect(hp);
      hp.connect(g);
      g.connect(AMB.fire);
      s.start(now, Math.random() * 0.4, 0.08);
    }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, ambStart, { once: true, passive: true }),
  );
  if (window.__gnAC) setTimeout(ambStart, 500);
  function sfx(n) {
    try {
      if (window.LSK && LSK.play)
        LSK.play({ catch: 'win', bite: 'tick', pick: 'pop', buy: 'coin', pet: 'pop', step: '' }[n] || 'pop');
    } catch (_) {}
  }

  /* actions */
  const st = () => o.st();
  const day = () => R.dayKey(now());
  function send(pl, op) {
    op.id = R.uid(pl.id);
    op.by = pl.id;
    op.at = Date.now();
    op.day = day();
    o.send(op);
  }
  function bagFull() {
    if (st().bag.length >= R.BAGMAX) {
      say('Our basket is full! Sell at the Lavi Shop.', 2600);
      return true;
    }
    return false;
  }
  function hint(pl, h) {
    pl.hint = h;
  }
  const SEATS = [
    [PLAZA[0] - 4.2, PLAZA[1] + 0.4, Math.PI / 2, 'bench'],
    [PLAZA[0] + 4.2, PLAZA[1] + 0.4, -Math.PI / 2, 'bench'],
    [-11.2, -17.0, -Math.PI / 2, 'look'],
    [CAMP[0] + 3.6, CAMP[1] + 1.8, 0.5, 'fire'],
    [PIER[0] + 6 * Math.cos(0.5), PIER[1] + 6 * Math.sin(0.5), Math.PI / 2 - 0.5, 'pier'],
    [PIER[0] + 3.2, PIER[1] + 3.4, -0.4, 'canoe'],
  ];
  function nearest(pl) {
    // what A would do here
    const S = st(),
      dd = (x, z) => Math.hypot(pl.x - x, pl.z - z);
    if (pl.inside) {
      const cn = PL && PL.carryNear(pl);
      if (cn) return cn;
      if (inTree ? dd(300 + TROOM.x, TROOM.d / 2 - 0.2) < 0.9 : dd(300, RD / 2 - 0.2) < 0.9)
        return { k: 'exit', txt: inTree ? 'Go out' : 'Go outside' };
      if (pl.pick) {
        const pk = pickTarget(pl);
        return pk ? { k: 'pickup', u: pk.u, txt: 'Pick up ' + pk.name } : { k: 'none', txt: '' };
      }
      const fs = IX && IX.nearest(pl);
      const ld = lavi.inside ? dd(lavi.x, lavi.z) : 9;
      const lf = ld < 1.2 && ((lavi.x - pl.x) * Math.sin(pl.ry) + (lavi.z - pl.z) * Math.cos(pl.ry)) / (ld || 1) > 0.6;
      if (fs && !(lf && ld < 0.9)) return fs;
      if (ld < 1.3) return { k: 'lavi', txt: 'Lavi' };
      if (fs) return fs;
      return { k: 'decorate', txt: 'Decorate' };
    } // furniture first unless Lavi is right in front of you
    if (pl.pick && !pl.deck) {
      const pk = pickTarget(pl);
      return pk ? { k: 'pickup', u: pk.u, txt: 'Pick up ' + pk.name } : { k: 'none', txt: 'Walk to a thing · B done' };
    }
    if (pl.deck) return XB.deckActs(pl); // up on the treehouse deck
    {
      const ia = IS && IS.acts(pl);
      if (ia) return ia;
    } // boat, cave, hot spring, juice bar
    if (dd(DOOR[0], DOOR[1]) < 1.1) return { k: 'enter', txt: 'Go inside' };
    if (dd(SHOP[0], SHOP[1] + 1.6) < 2.0) return { k: 'shop', txt: 'Lavi Shop' };
    if (Wd.MAILBOX && dd(Wd.MAILBOX[0], Wd.MAILBOX[1]) < 1.2) return { k: 'mail', txt: 'Mailbox' };
    if (Wd.BOARD.pos && dd(Wd.BOARD.pos[0], Wd.BOARD.pos[1]) < 1.5) return { k: 'tasks', txt: "Today's tasks" };
    const pa = PL && PL.acts(pl);
    if (pa) return pa; // sell box, visitor, race, story places
    const xa = XB && XB.groundActs(pl);
    if (xa) return xa; // placed seats, picnics, wood + stone, projects
    for (const b of bugs)
      if (Math.hypot(pl.x - b.g.position.x, pl.z - b.g.position.z) < 1.6) return { k: 'bug', b, txt: 'Net' };
    for (const tr of trees) if (tr.built === 'tree' && dd(tr.x, tr.z) < 1.25) return { k: 'shake', tr, txt: 'Shake' };
    for (const d of digs) if (dd(d.g.position.x, d.g.position.z) < 0.9) return { k: 'dig', d, txt: 'Dig' };
    if (bottle && dd(bottle.x, bottle.z) < 1.0) return { k: 'bottle', txt: 'Read the bottle' };
    let bp = null,
      bd = 0.62;
    for (const p of plots) {
      const d = dd(p.x, p.z);
      if (d < bd) {
        bd = d;
        bp = p;
      }
    }
    if (bp) {
      const P0 = S.plots[bp.i];
      if (!P0) return { k: 'plant', p: bp, txt: 'Plant' };
      const s = R.plotStage(P0, day());
      if (s >= 3) return { k: 'pickflower', p: bp, txt: 'Pick' };
      if (!P0.w.includes(day())) return { k: 'water', p: bp, txt: 'Water' };
      return { k: 'none', txt: '' };
    }
    for (const s of SEATS)
      if (dd(s[0], s[1]) < 1.1)
        return {
          k: 'sit',
          s,
          txt:
            s[3] === 'fire'
              ? 'Sit by the fire'
              : s[3] === 'pier'
                ? 'Watch the sea'
                : s[3] === 'canoe'
                  ? 'Sit in the canoe'
                  : 'Sit',
        };
    if (S.unl.kite && Math.hypot(pl.x + 11, pl.z + 15.5) < 4) return { k: 'kite', txt: 'Fly the kite' };
    const fs = fishSpot(pl);
    if (fs) return { k: 'fish', fs, txt: 'Fish' };
    if (laviM && !lavi.inside && dd(lavi.x, lavi.z) < 1.3) return { k: 'lavi', txt: 'Lavi' };
    return null;
  }
  /* sit on your own sofas, chairs and beds */
  function furnSeat(pl) {
    let best = null,
      bd = 0.8;
    for (const [u, m] of room.items) {
      const F = R.byId(R.FURN, m.it);
      if (!F || F[8] !== 1 || !m.g.visible || (deco && deco.u === u)) continue;
      const b = new T.Box3().setFromObject(m.g);
      const ex = Math.max(b.min.x - pl.x, 0, pl.x - b.max.x),
        ez = Math.max(b.min.z - pl.z, 0, pl.z - b.max.z),
        d = Math.hypot(ex, ez);
      if (d < bd) {
        bd = d;
        best = { m, F, b };
      }
    }
    if (!best) return null;
    const { m, F, b } = best,
      ry = m.g.rotation.y,
      c = b.getCenter(new T.Vector3()),
      sz = b.getSize(new T.Vector3());
    const bed = /^bed/.test(F[0]);
    const sxv = Math.cos(ry),
      szv = -Math.sin(ry),
      half = Math.max(0, (Math.abs(sxv) > 0.5 ? sz.x : sz.z) / 2 - 0.38);
    let along = (pl.x - c.x) * sxv + (pl.z - c.z) * szv;
    along = Math.max(-half, Math.min(half, along));
    const fwd = bed ? 0 : 0.1;
    return {
      k: 'sit',
      s: [c.x + sxv * along + Math.sin(ry) * fwd, c.z + szv * along + Math.cos(ry) * fwd, ry, bed ? 'bed' : 'furn'],
      txt: bed ? 'Sit on the bed' : 'Sit',
    };
  }
  function pressA(id) {
    const pl = P.get(id);
    if (!pl) return;
    if (helpEl) return hideHelp();
    if (pl.busy) {
      const b = pl.busy;
      if (b.k === 'fish') return reelIn(pl);
      if (b.k === 'sit' || b.k === 'kite') return standUp(pl);
      if (b.k === 'fire') return roast(pl);
      if (b.k === 'deco') return b.out ? XB.place() : decoPlace(pl);
      if (b.k === 'view') {
        b.t = b.dur;
        return;
      }
      if (b.k === 'use') return IX.useEnd(pl);
      if (b.k === 'carry') return PL.carryLeave(pl);
      return;
    }
    if (pl.panel) return;
    if (wishT > 0) return wish(pl);
    const n = nearest(pl);
    if (!n) {
      emote(pl, 'wave');
      return;
    }
    switch (n.k) {
      case 'fish':
        startFish(pl, n.fs);
        break;
      case 'enter':
        doorGo(true);
        break;
      case 'exit':
        doorGo(false);
        break;
      case 'shop':
        openPanel(pl, 'shop');
        break;
      case 'mail':
        openPanel(pl, 'mail');
        break;
      case 'tasks':
        openPanel(pl, 'tasks');
        break;
      case 'decorate':
        startDeco(pl);
        break;
      case 'pickup':
        decoPick(pl.id, n.u);
        break;
      case 'outuse':
        XB.outUse(pl, n);
        break;
      case 'none':
        break;
      case 'dig':
        dig(pl, n.d);
        break;
      case 'bottle':
        readBottle(pl);
        break;
      case 'lavi':
        openPanel(pl, 'lavi');
        break;
      case 'pl':
        PL.act(pl, n);
        break;
      case 'bug':
        netSwing(pl, n.b);
        break;
      case 'shake':
        shake(pl, n.tr);
        break;
      case 'plant':
        if (!Object.values(st().seeds).some(v => v > 0)) {
          say('No seeds yet. Buy some at the Lavi Shop.', 2400);
          break;
        }
        openPanel(pl, 'seeds', { p: n.p.i });
        break;
      case 'water':
        send(pl, { k: 'water', p: n.p.i });
        anim(pl, 'idle');
        useTool(pl, 'can', 1.3);
        pl.cheerT = 1.2;
        drops(n.p.x, n.p.z);
        sfx('pick');
        break;
      case 'pickflower': {
        const S0 = st().plots[n.p.i];
        if (bagFull()) break;
        send(pl, { k: 'catch', t: 'flower', it: S0.f, col: S0.col });
        send(pl, { k: 'unplant', p: n.p.i });
        say(`${pl.name} picked a ${S0.col} ${R.byId(R.FLOWERS, S0.f)[1].toLowerCase()}`, 2000, '#7cd35a');
        sfx('pick');
        break;
      }
      case 'sit':
        sitDown(pl, n.s);
        break;
      case 'kite':
        flyKite(pl);
        break;
      case 'climbup':
        XB.climb(pl, true);
        break;
      case 'climbdown':
        XB.climb(pl, false);
        break;
      case 'treein':
        doorGo(true, true);
        break;
      case 'slide':
        XB.slide(pl);
        break;
      case 'view':
        XB.view(pl, n.v);
        break;
      case 'isl':
        IS.act(pl, n);
        break;
      case 'proj':
        openPanel(pl, 'project', { p: n.p });
        break;
      case 'mat':
        XB.pickMat(pl, n.o);
        break;
      case 'picnic':
        XB.picnic(pl, n);
        break;
      case 'ghflower':
        XB.ghFlower(pl);
        break;
    }
  }
  function pressB(id) {
    const pl = P.get(id);
    if (!pl) return;
    if (pl.busy) {
      const b = pl.busy;
      if (b.k === 'fish') {
        endFish(pl);
        hint(pl, '');
        return;
      }
      if (b.k === 'deco') return b.out ? XB.placeTurn() : decoTurn(pl);
      if (b.k === 'view') {
        b.t = b.dur;
        return;
      }
      if (b.k === 'sit' || b.k === 'kite' || b.k === 'fire') return standUp(pl);
      if (b.k === 'use') return IX.useEnd(pl);
      if (b.k === 'carry') return PL.carryLeave(pl);
      return;
    }
    if (pl.pick) {
      pl.pick = false;
      hint(pl, '');
      say('Done moving things', 1200, '#b98be0');
      return;
    }
    emote(pl, pl.lastEm === 'wave' ? 'cheer' : pl.lastEm === 'cheer' ? 'celebrate' : 'wave');
  }
  function emote(pl, e) {
    pl.lastEm = e;
    anim(pl, e, {});
    pl.cheerT = e === 'celebrate' ? 2.2 : 1.4;
    if (e === 'celebrate' && Math.hypot(pl.x - lavi.x, pl.z - lavi.z) < 3) laviHop();
  }
  function openPanel(pl, name, data) {
    pl.panel = name;
    o.panel && o.panel(pl.id, name, data || {});
  }
  function closePanel(id) {
    const pl = P.get(id);
    if (pl) pl.panel = null;
  }
  function drops(x, z) {
    for (let i = 0; i < 6; i++)
      setTimeout(
        () => ring(x + (Math.random() - 0.5) * 0.3, hAt(x, z) + 0.03, z + (Math.random() - 0.5) * 0.3, 0, 0.4),
        i * 90,
      );
  }
  /* real tools in the hand: bug net, shovel, watering can (and the rod) */
  const TM = c => new T.MeshStandardMaterial({ color: c, roughness: 0.6 });
  function makeTool(kind) {
    const g = new T.Group(),
      wood = TM(0xb98a5a);
    if (kind === 'hands') {
      sc.add(g);
      return g;
    }
    const handle = len => {
      const h = new T.Mesh(new T.CylinderGeometry(0.02, 0.024, len, 8), wood);
      h.position.y = len / 2;
      g.add(h);
    };
    if (kind === 'net') {
      handle(0.95);
      const hoop = new T.Mesh(new T.TorusGeometry(0.17, 0.016, 8, 24), TM(0x8e63d2));
      hoop.position.y = 1.1;
      g.add(hoop);
      const bag = new T.Mesh(
        new T.ConeGeometry(0.16, 0.3, 16, 1, true),
        new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: T.DoubleSide }),
      );
      bag.position.set(0, 1.1, -0.14);
      bag.rotation.x = -Math.PI / 2;
      g.add(bag);
    } else if (kind === 'shovel') {
      const hm = TM(0xe7478f);
      const h = new T.Mesh(new T.CylinderGeometry(0.028, 0.032, 0.85, 10), hm);
      h.position.y = 0.45;
      g.add(h);
      const grip = new T.Mesh(new T.TorusGeometry(0.07, 0.025, 8, 16), hm);
      grip.position.y = 0.92;
      g.add(grip);
      const col = new T.Mesh(new T.CylinderGeometry(0.045, 0.035, 0.1, 10), TM(0xb9c3d2));
      col.position.y = 0.02;
      g.add(col);
      const bl = new T.Mesh(
        new T.SphereGeometry(0.15, 16, 10, 0, 6.3, 0, 1.7),
        new T.MeshStandardMaterial({ color: 0xdfe7f2, roughness: 0.3, metalness: 0.35 }),
      );
      bl.scale.set(1.05, 1.55, 0.38);
      bl.position.y = -0.02;
      bl.rotation.x = Math.PI;
      g.add(bl);
      g.scale.setScalar(1.25);
    } // bigger, pink handle, shiny blade
    else if (kind === 'can') {
      g.scale.setScalar(1.6);
      const b = new T.Mesh(new T.CylinderGeometry(0.11, 0.12, 0.2, 16), TM(0x42c99a));
      b.position.y = 0.1;
      g.add(b);
      const sp = new T.Mesh(new T.CylinderGeometry(0.015, 0.025, 0.26, 8), TM(0x42c99a));
      sp.position.set(0, 0.16, 0.15);
      sp.rotation.x = 1.0;
      g.add(sp);
      const rose = new T.Mesh(new T.CylinderGeometry(0.04, 0.02, 0.04, 10), TM(0x2f9a76));
      rose.position.set(0, 0.26, 0.26);
      rose.rotation.x = 1.0;
      g.add(rose);
      const hd = new T.Mesh(new T.TorusGeometry(0.08, 0.014, 6, 14, Math.PI), TM(0x2f9a76));
      hd.position.set(0, 0.2, -0.02);
      hd.rotation.y = Math.PI / 2;
      g.add(hd);
    }
    g.traverse(m => {
      if (m.isMesh) m.castShadow = true;
    });
    inkify(g, 0.006);
    sc.add(g);
    return g;
  }
  const handOf = pl => {
    if (pl.hand === undefined) pl.hand = pl.p.root.getObjectByName('hand.R') || null;
    const v = new T.Vector3();
    if (pl.hand) {
      pl.hand.getWorldPosition(v);
      return v;
    }
    return v.set(
      pl.x + Math.sin(pl.ry) * 0.3 + Math.cos(pl.ry) * 0.2,
      pl.y + 0.7,
      pl.z + Math.cos(pl.ry) * 0.3 - Math.sin(pl.ry) * 0.2,
    );
  };
  function useTool(pl, kind, dur) {
    if (pl.tool) sc.remove(pl.tool.g);
    const g0 = makeTool(kind);
    const s0 = g0.scale.x;
    if (kind !== 'net' && !pl.inside) zoomOn(pl, (dur || 1) * 1000 + 900);
    pl.tool = { kind, g: g0, s0, t: 0, dur: dur || 1 };
    g0.scale.setScalar(0.01);
  }
  /*
   * the arms hold the tool for real. Each frame after the character's own clip, the right
   * arm (and the left for the shovel) is aimed at a target, and the tool sits in the hand.
   */
  const _v = new T.Vector3(),
    _q = new T.Quaternion(),
    _q2 = new T.Quaternion(),
    _Y = new T.Vector3(0, 1, 0);
  function boneOf(pl, n) {
    pl.bones = pl.bones || {};
    if (pl.bones[n] === undefined) {
      const n2 = n.replace('.', '');
      pl.bones[n] =
        (pl.p.bones && (pl.p.bones[n2] || pl.p.bones[n])) ||
        pl.p.root.getObjectByName(n2) ||
        pl.p.root.getObjectByName(n) ||
        null;
    }
    return pl.bones[n];
  } // three.js drops the dot from bone names (the arms never moved before)
  function aimBone(b, dir, w) {
    if (!b || !b.parent) return;
    b.updateWorldMatrix(true, false);
    const wq = b.getWorldQuaternion(_q);
    const cur = _v.copy(_Y).applyQuaternion(wq);
    const rot = _q2.setFromUnitVectors(cur, dir.clone().normalize());
    const tgt = rot.multiply(wq);
    const pq = b.parent.getWorldQuaternion(new T.Quaternion()).invert();
    b.quaternion.slerp(pq.multiply(tgt), w);
    b.updateWorldMatrix(false, true);
  }
  function reach(pl, side, target, w, bend) {
    const ua = boneOf(pl, 'upper_arm.' + side),
      fa = boneOf(pl, 'forearm.' + side);
    if (!ua || !fa) return;
    const sh = ua.getWorldPosition(new T.Vector3());
    const d = target.clone().sub(sh);
    const L = d.length();
    const up = new T.Vector3(0, 1, 0);
    const side0 = new T.Vector3()
      .crossVectors(d, up)
      .normalize()
      .multiplyScalar(side === 'R' ? -1 : 1);
    const el = sh
      .clone()
      .add(d.clone().multiplyScalar(0.5))
      .add(side0.multiplyScalar(bend == null ? 0.06 : bend))
      .add(new T.Vector3(0, -0.05, 0));
    aimBone(ua, el.clone().sub(sh), w);
    const ep = fa.getWorldPosition(new T.Vector3());
    aimBone(fa, target.clone().sub(ep), w);
  }
  function toolTick(pl, dt) {
    const k = pl.tool;
    if (!k) return;
    k.t += dt;
    if (k.t > k.dur + 0.3) {
      sc.remove(k.g);
      pl.tool = null;
      if (pl.anim === 'idle' && !pl.busy) anim(pl, 'idle');
    }
  }
  const ease = x => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  function toolPose(pl) {
    const k = pl.tool;
    if (!k || !pl.p.root.visible) return;
    const u = Math.min(1, k.t / k.dur);
    const f = new T.Vector3(Math.sin(pl.ry), 0, Math.cos(pl.ry)),
      r = new T.Vector3(-Math.cos(pl.ry), 0, Math.sin(pl.ry));
    const base = new T.Vector3(pl.x, pl.p.root.position.y, pl.z);
    const w = Math.min(1, k.t / 0.12, (k.dur + 0.3 - k.t) / 0.2);
    const pop = ease(Math.min(k.t / 0.15, (k.dur + 0.3 - k.t) / 0.18));
    k.g.scale.setScalar(k.s0 * Math.max(0.01, pop)); // tool pops in and out of her hand with a little grow
    const hand = boneOf(pl, 'hand.R');
    if (k.kind === 'net') {
      // raise up and back, then sweep forward and down
      const a = u < 0.35 ? -1.0 * ease(u / 0.35) : -1.0 + 2.3 * ease((u - 0.35) / 0.3);
      const tgt = base
        .clone()
        .add(new T.Vector3(0, 0.95 + Math.cos(a) * 0.25 + Math.sin(-a) * 0.1, 0))
        .add(f.clone().multiplyScalar(0.15 + Math.sin(a) * 0.35))
        .add(r.clone().multiplyScalar(0.18 - (u > 0.35 ? ease((u - 0.35) / 0.3) * 0.25 : 0)));
      reach(pl, 'R', tgt, w);
      const hp = hand ? hand.getWorldPosition(new T.Vector3()) : tgt;
      const dir = f
        .clone()
        .multiplyScalar(Math.sin(a + 0.6))
        .add(new T.Vector3(0, Math.cos(a + 0.6), 0))
        .add(r.clone().multiplyScalar(0.15))
        .normalize();
      k.g.position.copy(hp).add(dir.clone().multiplyScalar(-0.15));
      k.g.quaternion.setFromUnitVectors(_Y, dir);
    } else if (k.kind === 'shovel') {
      // both hands on the handle, push the blade into the ground twice
      const st0 = Math.max(0, Math.sin(u * Math.PI * 2.5));
      const spot = base.clone().add(f.clone().multiplyScalar(0.62));
      spot.y += 0.02 + st0 * 0.18;
      const top = base
        .clone()
        .add(f.clone().multiplyScalar(0.28))
        .add(new T.Vector3(0, 0.82 + st0 * 0.12, 0));
      const ax = top.clone().sub(spot).normalize();
      reach(pl, 'R', spot.clone().add(ax.clone().multiplyScalar(0.52)).add(r.clone().multiplyScalar(0.04)), w, 0.1);
      reach(pl, 'L', spot.clone().add(ax.clone().multiplyScalar(0.82)).add(r.clone().multiplyScalar(-0.04)), w, 0.1);
      k.g.position.copy(spot);
      k.g.quaternion.setFromUnitVectors(_Y, ax);
      if (!k.puffed && u > 0.35) {
        k.puffed = 1;
        for (let i = 0; i < 5; i++)
          setTimeout(
            () =>
              ring(spot.x + (Math.random() - 0.5) * 0.3, pl.y + 0.04, spot.z + (Math.random() - 0.5) * 0.3, 0, 0.35),
            i * 110,
          );
      }
    } else if (k.kind === 'hands' && k.tr) {
      // both hands on the trunk, push and pull
      const ph = Math.sin(k.t * 22) * 0.06 * (1 - u);
      const to = new T.Vector3(k.tr.x - pl.x, 0, k.tr.z - pl.z);
      const L = Math.max(0.3, to.length());
      to.normalize();
      const sd = new T.Vector3(-to.z, 0, to.x);
      const c = base.clone().add(to.clone().multiplyScalar(Math.min(L - 0.22, 0.55) + ph));
      c.y += 0.78;
      reach(pl, 'R', c.clone().add(sd.clone().multiplyScalar(-0.13)), w, 0.12);
      reach(pl, 'L', c.clone().add(sd.clone().multiplyScalar(0.13)), w, 0.12);
    } else if (k.kind === 'can') {
      // hold it out and tip it forward
      const tip = ease(u / 0.3) * (1 - ease((u - 0.8) / 0.2));
      const tgt = base
        .clone()
        .add(f.clone().multiplyScalar(0.42))
        .add(new T.Vector3(0, 0.78, 0))
        .add(r.clone().multiplyScalar(0.12));
      reach(pl, 'R', tgt, w, 0.12);
      const hp = hand ? hand.getWorldPosition(new T.Vector3()) : tgt;
      k.g.position.copy(hp).add(new T.Vector3(0, -0.2, 0));
      k.g.quaternion.setFromAxisAngle(r, -tip * 0.85).multiply(new T.Quaternion().setFromAxisAngle(_Y, pl.ry));
      if (tip > 0.5 && Math.random() < 0.45) {
        const sp = hp.clone().add(f.clone().multiplyScalar(0.45));
        ring(sp.x + (Math.random() - 0.5) * 0.15, pl.y + 0.03, sp.z + (Math.random() - 0.5) * 0.15, 0, 0.25);
      }
    }
  }
  function netSwing(pl, b) {
    useTool(pl, 'net', 0.9);
    anim(pl, 'idle');
    pl.cheerT = 0.9;
    const chance = st().unl.net ? 0.95 : 0.72;
    setTimeout(() => {
      if (!bugs.includes(b)) return;
      if (Math.random() < chance) {
        if (bagFull()) return;
        const fresh = !st().book.bug[b.B[0]];
        send(pl, { k: 'catch', t: 'bug', it: b.B[0] });
        sc.remove(b.g);
        bugs.splice(bugs.indexOf(b), 1);
        catchCard(pl, { t: 'bug', id: b.B[0] }, fresh ? '<em>NEW!</em>' : '');
        sfx('catch');
      } else {
        b.flee = 1.5;
        say('It flew away!', 1400, '#7cc3ee');
      }
    }, 280);
  }
  const leaves = [];
  const LG = new T.PlaneGeometry(0.12, 0.08);
  function leafFall(tr) {
    const col = [0x5fae48, 0x77c45a, 0x93d36c, 0x3f9a4c];
    for (let i = 0; i < 14; i++) {
      const m = new T.Mesh(LG, new T.MeshStandardMaterial({ color: col[i % 4], side: T.DoubleSide, roughness: 0.8 }));
      const a = Math.random() * 6.28,
        r = 0.3 + Math.random() * 0.9;
      m.position.set(tr.x + Math.cos(a) * r, hAt(tr.x, tr.z) + 1.7 + Math.random() * 1.1, tr.z + Math.sin(a) * r);
      m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      sc.add(m);
      leaves.push({ m, t: -Math.random() * 0.4, ph: Math.random() * 6, g: hAt(m.position.x, m.position.z) + 0.02 });
    }
  }
  function leafTick(dt) {
    for (let i = leaves.length - 1; i >= 0; i--) {
      const l = leaves[i];
      l.t += dt;
      if (l.t < 0) continue;
      const p = l.m.position;
      if (p.y > l.g) {
        p.y -= dt * 0.75;
        p.x += Math.sin(l.t * 3 + l.ph) * dt * 0.5;
        l.m.rotation.x += dt * 2.2;
        l.m.rotation.z = Math.sin(l.t * 3 + l.ph) * 0.8;
      } else {
        p.y = l.g;
        l.m.rotation.x = -Math.PI / 2;
        if (l.t > 5) {
          l.m.material.opacity = Math.max(0, 1 - (l.t - 5));
          l.m.material.transparent = true;
          if (l.t > 6) {
            sc.remove(l.m);
            leaves.splice(i, 1);
          }
        }
      }
    }
  }
  function shake(pl, tr) {
    anim(pl, 'idle');
    useTool(pl, 'hands', 0.95);
    pl.tool.tr = tr;
    pl.cheerT = 0.95;
    tr.wob = 0.95;
    leafFall(tr);
    if (tr.shaken || st().trees[tr.i] === day()) {
      say('No more fruit today. It grows back tomorrow.', 2200);
      return;
    }
    tr.shaken = 1;
    tr.fruit.forEach(f => (f.visible = false));
    if (XB) XB.bonusMat(pl, 'wood', 't' + tr.i); // a stick of wood falls too
    for (let k = 0; k < 3; k++) {
      const a = Math.atan2(pl.x - tr.x, pl.z - tr.z) + (k - 1) * 0.7;
      const kp = addPick('fruit', tr.kind, tr.x + Math.sin(a) * 0.85, tr.z + Math.cos(a) * 0.85, { tree: tr.i });
      kp.fy = kp.g.position.y;
      kp.g.position.y += 1.9 + k * 0.25;
      kp.vy = 0;
      kp.delay = 0.15 + k * 0.12;
    }
    sfx('pick');
  }
  function sitDown(pl, s) {
    if (pl.busy && pl.busy.k === 'go') return;
    pl.busy = { k: 'go', s, t: 0, x0: pl.x, z0: pl.z, r0: pl.ry };
    anim(pl, 'walk');
  } // walk over first
  function sitDown2(pl, s) {
    pl.x = s[0];
    pl.z = s[1];
    pl.ry = s[2];
    pl.busy = { k: s[3] === 'fire' ? 'fire' : 'sit', s, t: 0 };
    anim(pl, 'sit');
    if (s[3] === 'fire') {
      hint(pl, '<i>A</i> Roast a marshmallow');
    } else hint(pl, '<i>A</i> Stand up');
    lavi.curl = pl.id; // Lavi comes and curls up next to you
    if (s[3] === 'pier') say('The sun is going down… 🌅', 2600, '#ff9a6a');
  }
  function standUp(pl) {
    const b = pl.busy;
    if (b && (b.k === 'go' || b.k === 'rise')) return;
    if (b && b.s && b.s.ix) return IX.standUp(pl);
    const sx0 = pl.x,
      sz0 = pl.z;
    if (b && b.kite) {
      sc.remove(b.kite);
      sc.remove(b.str);
    }
    if (b && b.mm) sc.remove(b.mm);
    pl.busy = null;
    anim(pl, 'idle');
    hint(pl, '');
    if (lavi.curl === pl.id) lavi.curl = null;
    const a = pl.ry;
    if (pl.inside) {
      for (const dd of [0.75, 0.5, 0.3, 0, -0.5]) {
        const x = pl.x + Math.sin(a) * dd,
          z = pl.z + Math.cos(a) * dd;
        if (inHouse(x - 300, z) || dd === -0.5) {
          pl.x = x;
          pl.z = z;
          break;
        }
      }
    } else {
      pl.x += Math.sin(a) * 0.7;
      pl.z += Math.cos(a) * 0.7;
    }
    const ex = pl.x,
      ez = pl.z;
    pl.x = sx0;
    pl.z = sz0;
    pl.busy = { k: 'rise', t: 0, x0: sx0, z0: sz0, x1: ex, z1: ez };
    anim(pl, 'walk');
  }
  function roast(pl) {
    // tap once to hold out the stick, again when it is golden
    const b = pl.busy;
    if (!b.mm) {
      const g = new T.Group();
      const stick = new T.Mesh(
        new T.CylinderGeometry(0.01, 0.01, 1.0, 5),
        new T.MeshStandardMaterial({ color: 0x8a5a3a }),
      );
      stick.rotation.x = Math.PI / 2;
      stick.position.z = 0.5;
      g.add(stick);
      const m = new T.Mesh(
        new T.CylinderGeometry(0.06, 0.06, 0.1, 12),
        new T.MeshStandardMaterial({ color: 0xfffaf0 }),
      );
      m.rotation.x = Math.PI / 2;
      m.position.z = 1.0;
      g.add(m);
      g.userData.m = m;
      g.position.set(pl.x, pl.y + 0.6, pl.z);
      g.rotation.y = pl.ry;
      sc.add(g);
      b.mm = g;
      b.rt = 0;
      hint(pl, '<i>A</i> when it is golden');
      return;
    }
    const t = b.rt;
    sc.remove(b.mm);
    b.mm = null;
    const res =
      t < 2.2
        ? ['Still white. Try again!', '#fffaf0']
        : t < 3.6
          ? ['Perfectly golden! Yum 😋', '#ffb347']
          : ['Oops, toasty black!', '#5a3a2a'];
    say(`${pl.name}: ${res[0]}`, 2200, res[1]);
    if (t >= 2.2 && t < 3.6) {
      anim(pl, 'sitcheer');
      setTimeout(() => pl.busy && anim(pl, 'sit'), 1200);
    }
    hint(pl, '<i>A</i> Roast another · <i>B</i> Stand up');
  }
  function flyKite(pl) {
    const g = new T.Group();
    const k = new T.Mesh(
      new T.CircleGeometry(0.5, 4),
      new T.MeshStandardMaterial({ color: 0xe7478f, side: T.DoubleSide }),
    );
    k.scale.y = 1.35;
    g.add(k);
    const k2 = new T.Mesh(
      new T.CircleGeometry(0.25, 4),
      new T.MeshStandardMaterial({ color: 0xffd447, side: T.DoubleSide }),
    );
    k2.position.z = 0.01;
    g.add(k2);
    for (let i = 0; i < 4; i++) {
      const bw = new T.Mesh(
        new T.ConeGeometry(0.08, 0.16, 3),
        new T.MeshStandardMaterial({ color: [0x7cc3ee, 0xffd447, 0x7cd35a, 0xb98be0][i] }),
      );
      bw.position.y = -0.75 - i * 0.25;
      g.add(bw);
    }
    sc.add(g);
    inkify(g, 0.01);
    const str = new T.Line(
      new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
      new T.LineBasicMaterial({ color: 0xffffff }),
    );
    sc.add(str);
    pl.busy = { k: 'kite', kite: g, str, t: 0 };
    anim(pl, 'wave');
    hint(pl, '<i>A</i> Bring it down');
    laviSay('👀', 2000);
  }
  function kiteTick(pl, dt) {
    const b = pl.busy;
    b.t += dt;
    const h = new T.Vector3(pl.x, pl.y + 1.0, pl.z);
    const up = Math.min(1, b.t / 2.5);
    b.kite.position.set(
      pl.x - 3 * up + Math.sin(b.t * 0.7) * 0.6,
      pl.y + 1 + 6 * up + Math.sin(b.t * 1.3) * 0.4,
      pl.z - 4 * up,
    );
    b.kite.rotation.z = Math.sin(b.t * 1.1) * 0.3;
    b.kite.lookAt(cam.position);
    b.str.geometry.setFromPoints([h, b.kite.position]);
    if (pl.anim === 'wave' && b.t > 1.2) anim(pl, 'idle');
  }

  /* house: in and out, decorating */
  let inside = false;
  function goInside(v, tree) {
    const wasTree = inTree;
    if (v) inTree = !!tree;
    const toDeck = !v && wasTree; // the treehouse room opens onto the deck
    inside = v;
    IN.visible = v;
    IN.matrixWorldAutoUpdate = v;
    if (v) IN.updateMatrixWorld(true);
    for (const pl of P.values()) {
      if (pl.busy && pl.busy.k !== 'deco') {
        if (pl.busy.k === 'use' && IX) IX.useEnd(pl);
        pl.busy = null;
      }
      pl.p.root.rotation.set(0, pl.ry, 0);
      pl.pick = false;
      pl.inside = v;
      const n = [...P.keys()].indexOf(pl.id);
      pl.y = 0;
      pl.deck = null;
      if (v && inTree) {
        pl.x = 300 + TROOM.x - 0.4 + n * 0.8;
        pl.z = TROOM.d / 2 - 1.0;
        pl.ry = Math.PI;
      } else if (v) {
        pl.x = 300 - 0.5 + n * 1.0;
        pl.z = RD / 2 - 1.5;
        pl.ry = Math.PI;
      } else if (toDeck) {
        pl.x = XB.DOOR3[0] - 0.4 + n * 0.8;
        pl.z = XB.DOOR3[1] + 0.25;
        pl.ry = 0;
        pl.deck = 'tree';
        pl.y = XB.deckY(pl.x, pl.z) || 0;
      } else {
        pl.x = DOOR[0] - 0.5 + n * 1.0;
        pl.z = DOOR[1] + 0.6;
        pl.ry = 0;
      }
      anim(pl, 'idle');
    }
    lavi.inside = v;
    lavi.x = v ? (inTree ? 300 + TROOM.x + 0.9 : 300 + 1.2) : toDeck ? XB.DOOR3[0] + 0.9 : DOOR[0] + 1.2;
    lavi.z = v ? (inTree ? TROOM.d / 2 - 0.9 : RD / 2 - 1.2) : toDeck ? XB.DOOR3[1] + 0.2 : DOOR[1] + 0.9;
    const ex = toDeck ? XB.DOOR3 : [DOOR[0], DOOR[1]];
    camT.x = v ? 300 + (inTree ? TROOM.x : 0) : ex[0];
    camT.z = v ? -0.2 : ex[1] + 0.6;
    camT.y = toDeck ? XB.deckY(ex[0], ex[1] + 0.25) || 0 : 0;
    camD = v ? (inTree ? (TV ? 10 : 8) : TV ? 12.5 : 9.6) : TV ? 10 : 7.4; // cut, no swoop across the sea
    if (!v) inTree = false;
    say(
      v
        ? inTree
          ? 'Our treehouse · <i>A</i> Decorate'
          : 'Our house · <i>A</i> Decorate'
        : toDeck
          ? 'Up in the treehouse'
          : 'Back outside',
      1800,
      '#b98be0',
    );
    syncRoom(st());
  }
  /* the front door swings open and the screen fades softly instead of a hard cut */
  const fade = el('ifade');
  let doorBusy = false;
  function doorGo(v, tree) {
    if (doorBusy) return;
    doorBusy = true;
    const house = !tree && !(inTree && !v);
    if (v && Wd.DOORG && house) Wd.DOORG.userData.open = 1;
    fade.classList.add('on');
    sfx('pick');
    setTimeout(
      () => {
        goInside(v, tree);
        if (Wd.DOORG && house) Wd.DOORG.userData.open = v ? 0 : 1;
        setTimeout(() => {
          fade.classList.remove('on');
          doorBusy = false;
          if (!v && Wd.DOORG && house) setTimeout(() => (Wd.DOORG.userData.open = 0), 900);
        }, 120);
      },
      v ? 420 : 260,
    );
  }
  let deco = null; // {pl, u, x, z, r, ring}
  function startDeco(pl) {
    openPanel(pl, 'decorate');
  }
  /* move things by walking up to them: A picks up what is in front of you */
  function pickTarget(pl) {
    let best = null,
      bd = 1e9;
    const fx0 = Math.sin(pl.ry),
      fz0 = Math.cos(pl.ry);
    if (pl.inside) {
      for (const [u, m] of room.items) {
        if (!m.g.visible) continue;
        const b = new T.Box3().setFromObject(m.g);
        const ex = Math.max(b.min.x - pl.x, 0, pl.x - b.max.x),
          ez = Math.max(b.min.z - pl.z, 0, pl.z - b.max.z);
        const d = Math.hypot(ex, ez);
        if (d > 1.0) continue;
        const cx = (b.min.x + b.max.x) / 2,
          cz = (b.min.z + b.max.z) / 2;
        const dot = ((cx - pl.x) * fx0 + (cz - pl.z) * fz0) / (Math.hypot(cx - pl.x, cz - pl.z) || 1);
        const sc0 = d - dot * 0.4;
        if (sc0 < bd) {
          bd = sc0;
          best = { u, it: m.it, x: cx, z: cz, y: b.max.y };
        }
      }
    } else
      for (const q of st().out || []) {
        const d = Math.hypot(q.x - pl.x, q.z - pl.z);
        if (d > 1.6) continue;
        const dot = ((q.x - pl.x) * fx0 + (q.z - pl.z) * fz0) / (d || 1);
        const sc0 = d - dot * 0.5;
        if (sc0 < bd) {
          bd = sc0;
          best = { u: q.u, it: q.it, x: q.x, z: q.z, y: groundY(q.x, q.z) + 0.6 };
        }
      }
    if (best) {
      const F = R.byId(R.FURN, best.it);
      best.name = F ? F[1].replace(/^(?!Lavi)\w/, c => c.toLowerCase()) : 'it';
    }
    return best;
  }
  function pickMode(id) {
    const pl = P.get(id);
    if (!pl) return;
    closePanel(id);
    o.unpanel && o.unpanel(id);
    pl.pick = true;
    say('Walk up to something and press A to pick it up · B when done', 2600, '#b98be0');
  }
  let pickRing = null;
  function pickTick(t) {
    let tgt = null;
    for (const pl of P.values())
      if (pl.pick && !pl.busy) {
        tgt = pickTarget(pl);
        break;
      }
    if (!pickRing) {
      pickRing = new T.Mesh(new T.ConeGeometry(0.09, 0.2, 4), new T.MeshBasicMaterial({ color: 0xe7478f }));
      pickRing.rotation.x = Math.PI;
      sc.add(pickRing);
    }
    pickRing.visible = !!tgt;
    if (tgt) {
      pickRing.position.set(tgt.x, tgt.y + 0.25 + Math.sin(t * 6) * 0.06, tgt.z);
      pickRing.rotation.y = t * 2;
    }
  }
  function decoPick(id, u) {
    // from the panel: pick something to move or place
    const pl = P.get(id);
    if (!pl) return;
    const S = st();
    {
      const o = (S.out || []).find(x => x.u === u) || S.store.find(x => x.u === u);
      const F0 = o && R.byId(R.FURN, o.it);
      if (F0 && F0[7] === 'out') {
        closePanel(id);
        XB.startPlace(pl, u);
        return;
      }
    } // outdoor things are placed on the island
    if (!inside) {
      say('Go inside to place it', 1800, '#e7478f');
      o.unpanel && o.unpanel(id);
      return;
    }
    let it = S.placed.find(x => x.u === u) || S.store.find(x => x.u === u);
    if (!it) return;
    closePanel(id);
    const ringM = new T.Mesh(
      new T.RingGeometry(0.5, 0.58, 40),
      new T.MeshBasicMaterial({ color: 0xe7478f, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    ringM.rotation.x = -Math.PI / 2;
    ringM.position.y = 0.02;
    IN.add(ringM);
    deco = {
      pl,
      u,
      x: it.x != null && S.placed.includes(it) ? it.x : inTree ? TROOM.x : 0,
      z: it.z != null && S.placed.includes(it) ? it.z : 0,
      r: it.a != null ? it.a : (it.r || 0) * 2,
      ring: ringM,
      it: it.it,
      col: it.col,
      fresh: !S.placed.includes(it),
    };
    if (IX) IX.dirty();
    if (deco.fresh) {
      furnModel(it.it, it.col).then(g => {
        if (!deco || deco.u !== u) return;
        deco.g = g;
        IN.add(g);
      });
    } else deco.g = room.items.get(u) && room.items.get(u).g;
    pl.panel = 'moving';
    pl.busy = { k: 'deco' };
    hint(pl, '<i>A</i> Put it here · <i>B</i> Turn');
  }
  function kitchenAt(x, z) {
    return x < -RW / 2 + 3.15 && z < -RD / 2 + 0.8;
  } // built-in kitchen
  function decoExt() {
    if (!deco || !deco.g) return [0.35, 0.35];
    deco.g.rotation.y = (-deco.r * Math.PI) / 4;
    deco.g.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(deco.g);
    return [Math.max(0.15, (b.max.x - b.min.x) / 2), Math.max(0.15, (b.max.z - b.min.z) / 2)];
  }
  function decoMove(pl, dx, dz, dt) {
    if (!deco) return;
    const F = R.byId(R.FURN, deco.it);
    const wall = F && F[7] === 'wall';
    const sp0 = deco.helper ? 3.3 : 2.2;
    let x = deco.x + dx * dt * sp0,
      z = deco.z + dz * dt * sp0;
    /* faster with a helper */ const [hx, hz] = wall ? [0.3, 0.05] : decoExt(); // the whole thing stays inside the room
    const X0 = inTree ? TROOM.x - TROOM.w / 2 : -RW / 2,
      X1 = inTree ? TROOM.x + TROOM.w / 2 : room.r2 ? OX + RW2 / 2 : RW / 2,
      Z0 = inTree ? -TROOM.d / 2 : -RD / 2,
      Z1 = inTree ? TROOM.d / 2 : RD / 2;
    if (wall) {
      // wall things slide along the back and side walls
      const cand = [
        [Math.max(X0 + 0.4, Math.min(X1 - 0.4, x)), Z0 + 0.06, 0],
        [X0 + 0.06, Math.max(Z0 + 0.4, Math.min(Z1 - 0.8, z)), 6],
        [X1 - 0.06, Math.max(Z0 + 0.4, Math.min(Z1 - 0.8, z)), 2],
      ];
      let best = cand[0],
        bd = 1e9;
      for (const c of cand) {
        const d = Math.hypot(c[0] - x, c[1] - z) - (c[2] === deco.r ? 0.25 : 0);
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      deco.x = best[0];
      deco.z = best[1];
      deco.r = best[2];
      return;
    }
    x = Math.max(X0 + hx + 0.04, Math.min(X1 - hx - 0.04, x));
    z = Math.max(Z0 + hz + 0.04, Math.min(Z1 - hz - 0.12, z));
    if (!inTree && room.r2 && x - hx < RW / 2 + 0.1 && x + hx > RW / 2 - 0.1 && !(z - hz >= DZ0 && z + hz <= DZ1))
      x = dx > 0 ? RW / 2 + 0.12 + hx : RW / 2 - 0.12 - hx;
    if (!inTree && !(F && /rug|ceiling/.test(F[7])) && x - hx < -RW / 2 + 3.15 && z - hz < -RD / 2 + 0.8)
      z = -RD / 2 + 0.82 + hz;
    deco.x = x;
    deco.z = z;
  }
  function decoColor(id, u, col) {
    const pl = P.get(id);
    if (!pl) return;
    if (XB && XB.placing() && XB.placing().u === u) return XB.recolor(u, col);
    send(pl, { k: 'recolor', u, col: col || null });
    sfx('pick'); // repaint while moving it
    if (deco && deco.u === u) {
      deco.col = col;
      if (deco.fresh) {
        const old = deco.g;
        furnModel(deco.it, col).then(g => {
          if (!deco || deco.u !== u) return;
          if (old) IN.remove(old);
          deco.g = g;
          IN.add(g);
        });
      } else
        setTimeout(() => {
          if (deco && deco.u === u && room.items.get(u)) deco.g = room.items.get(u).g;
        }, 600);
    }
  }
  function decoTurn() {
    if (deco) {
      const F = R.byId(R.FURN, deco.it);
      if (F && F[7] === 'wall') return;
      deco.r = (deco.r + 1) & 7;
      decoMove(deco.pl, 0, 0, 0);
    }
  } // eighth turns
  function decoHit(sx, sz) {
    // floor furniture may not overlap: returns what it bumps into
    const F = R.byId(R.FURN, deco.it);
    if (!deco.g || !F || /rug|ceiling|top|wall/.test(F[7])) return null;
    const b = new T.Box3().setFromObject(deco.g);
    b.translate(new T.Vector3(sx - deco.x, 0, sz - deco.z));
    b.expandByVector(new T.Vector3(-0.07, 0, -0.07));
    {
      const dx0 = 300 + (inTree ? TROOM.x : 0),
        dz1 = (inTree ? TROOM.d : RD) / 2;
      if (b.min.x < dx0 + 0.55 && b.max.x > dx0 - 0.55 && b.max.z > dz1 - 1.05) return 'door';
    } // keep the way out free
    for (const [u, m] of room.items) {
      if (u === deco.u || !m.g.visible) continue;
      const F2 = R.byId(R.FURN, m.it);
      if (!F2 || /rug|ceiling|top|wall/.test(F2[7])) continue;
      const b2 = new T.Box3().setFromObject(m.g);
      if (b.min.x < b2.max.x && b.max.x > b2.min.x && b.min.z < b2.max.z && b.max.z > b2.min.z)
        return F2[1].toLowerCase();
    }
    return null;
  }
  function decoY(sx, sz) {
    const F = R.byId(R.FURN, deco.it);
    let y = 0; // the height it will really have (shown while moving too)
    if (F && F[7] === 'top') {
      for (const [u, m] of room.items) {
        if (u === deco.u) continue;
        const b = new T.Box3().setFromObject(m.g);
        if (
          sx + 300 > b.min.x + 0.04 &&
          sx + 300 < b.max.x - 0.04 &&
          sz > b.min.z + 0.04 &&
          sz < b.max.z - 0.04 &&
          b.max.y < 1.2
        )
          y = Math.max(y, b.max.y);
      }
    }
    if (F && F[7] === 'ceiling') y = inTree ? 2.5 : 3.0;
    if (F && F[7] === 'wall') y = 0.95;
    return y;
  }
  function decoPlace(pl) {
    if (!deco) return;
    const F = R.byId(R.FURN, deco.it);
    const wall = F && F[7] === 'wall';
    const sx = wall ? Math.round(deco.x * 20) / 20 : Math.round(deco.x * 4) / 4,
      sz = wall ? Math.round(deco.z * 20) / 20 : Math.round(deco.z * 4) / 4;
    const hit = decoHit(sx, sz);
    if (hit) {
      say(
        hit === 'door'
          ? 'That would block the door. Try another spot.'
          : `That bumps into the ${hit}. Try another spot.`,
        2000,
        '#e7478f',
      );
      sfx('bite');
      return;
    }
    if (F && F[7] === 'top' && decoY(sx, sz) === 0) say('Tip: put it on a table or shelf', 1600, '#b98be0');
    send(pl, { k: 'place', u: deco.u, x: sx, z: sz, r: (deco.r >> 1) & 3, a: deco.r, y: decoY(sx, sz) });
    endDeco(pl);
    sfx('pick');
    if (IX) {
      IX.forget();
      IX.dirty();
    }
  }
  function decoStore(id) {
    if (XB && XB.placing()) return XB.store();
    if (!deco) return;
    const pl = deco.pl;
    if (!deco.fresh) send(pl, { k: 'putaway', u: deco.u });
    endDeco(pl);
  }
  function endDeco(pl) {
    if (deco) {
      IN.remove(deco.ring);
      if (deco.fresh && deco.g) IN.remove(deco.g);
    }
    deco = null;
    if (pl) {
      pl.busy = null;
      hint(pl, '');
      if (pl.panel === 'moving' || pl.panel === 'decorate') {
        pl.panel = null;
        o.unpanel && o.unpanel(pl.id);
      }
    }
  }

  /* Lavi */
  function laviHop() {
    lavi.hop = 0.5;
  }
  function laviAct(id, a) {
    const pl = P.get(id);
    if (!pl) return;
    closePanel(id);
    const day0 = day(),
      S = st();
    if (/^trick:/.test(a)) return teachTrick(pl, a.slice(6));
    if (a === 'seek') return PL && PL.seekStart(pl); // hide and seek
    const n = (S.lavi[a] || {})[day0] || 0;
    if (a === 'pet') {
      send(pl, { k: 'lavi', a: 'pet' });
      laviSay('💜 purr…', 2200);
      hearts();
      o.buzz && o.buzz(id, [20, 30, 20, 30, 20, 30, 20]);
      lavi.st = 'sit';
      lavi.t = 0;
      lavi.face = pl.id;
      sfx('pet');
      anim(pl, 'wave', {});
      pl.cheerT = 1;
    } else if (a === 'brush') {
      if (n >= 1) {
        laviSay('😺✨', 1600);
        say('Lavi is already brushed and fluffy today!', 2200);
        return;
      }
      send(pl, { k: 'lavi', a: 'brush' });
      laviSay('✨ so fluffy ✨', 2600);
      hearts();
      sparkle(lavi.x, lavi.z);
    } else if (a === 'yarn') {
      send(pl, { k: 'lavi', a: 'yarn' });
      throwYarn(pl);
    } else if (a === 'treat') {
      const f = S.bag.find(x => x.t === 'fish');
      if (!f) {
        say('No fish in our basket for a treat.', 2200);
        return;
      }
      send(pl, { k: 'lavi', a: 'treat', u: f.u });
      laviSay('🐟 nom nom', 2200);
      hearts();
      giveGiftMaybe(pl);
    }
    if (!S.lavi.gift[day0] && (a === 'pet' || a === 'brush')) setTimeout(() => giveGiftMaybe(pl), 2600);
  }
  /* Lavi tricks: 3 lessons, one a day per trick */
  function teachTrick(pl, t) {
    const T0 = R.byId(R.TRICKS, t);
    if (!T0) return;
    const e = R.trickOf(st(), t);
    if (e.n >= R.TRICK_N) {
      send(pl, { k: 'trick', a: t });
      doTrick(pl, t, true);
      return;
    }
    if (e.d.includes(day())) {
      say('Lavi practised that one today. Try again tomorrow!', 2200, '#b98be0');
      return;
    }
    send(pl, { k: 'trick', a: t });
    const n2 = e.n + 1,
      ok = n2 >= R.TRICK_N;
    doTrick(pl, t, ok);
    setTimeout(() => {
      say(
        ok
          ? `Lavi learned <b>${T0[1]}</b>! 🎉`
          : `${pl.name} is teaching Lavi <b>${T0[1]}</b> · lesson ${n2} of ${R.TRICK_N}`,
        2800,
        '#b98be0',
      );
      if (ok) {
        hearts();
        sparkle(lavi.x, lavi.z);
        sfx('catch');
      } else laviSay(['😹', '❓', '😺'][n2 % 3], 1500);
    }, 1300);
  }
  const TDUR = { sit: 1.4, spin: 1.3, five: 1.2, roll: 1.4, jump: 1.1, zoom: 4 };
  function doTrick(pl, t, ok) {
    if (laviM && !lavi.hidden && !!lavi.inside === !!pl.inside && Math.hypot(pl.x - lavi.x, pl.z - lavi.z) > 2) {
      const fa = pl.ry || 0;
      let nx = pl.x + Math.sin(fa) * 1.1,
        nz = pl.z + Math.cos(fa) * 1.1;
      if (pl.inside ? !inHouse(nx - 300, nz) : !free(nx, nz, pl.y, 0.15)) {
        nx = pl.x;
        nz = pl.z + (pl.inside ? -0.8 : 0.9);
      }
      sparkle(lavi.x, lavi.z);
      lavi.x = nx;
      lavi.z = nz;
      lavi.hop = 0.5;
    }
    lavi.trick = { id: t, ok, t: 0, dur: ok ? TDUR[t] : 1.4, pl: pl.id };
    lavi.camG = Math.max(lavi.camG || 0, (ok ? TDUR[t] : 1.4) + 2.2);
    lavi.camP = pl.id;
    lavi.camT = Math.max(lavi.camT || 0, performance.now() + ((ok ? TDUR[t] : 1.4) + 1.6) * 1000);
    lavi.st = 'follow';
    lavi.napT = 0;
    lavi.h = Math.atan2(pl.x - lavi.x, pl.z - lavi.z);
    anim(pl, t === 'five' ? 'wave' : 'cheer', {});
    pl.cheerT = 1;
    if (t === 'zoom' && ok) {
      lavi.trick.dur = 0.1;
      lavi.zoomT = 4;
      lavi.zx = lavi.x;
      lavi.zz = lavi.z;
      laviSay('💨', 1200);
    }
    if (ok && t === 'sit') hearts();
  }
  function trickTick(dt) {
    const tr = lavi.trick;
    if (!tr) return null;
    tr.t += dt;
    const u = tr.t,
      o = { roll: 0, hop: 0, mode: 'sit', view: null };
    if (tr.id === 'spin') {
      if (tr.ok || u < 0.7) {
        lavi.h += dt * (tr.ok ? 10.5 : 5);
        o.mode = 'walk';
        lavi.f += dt * 14;
      } else o.roll = Math.sin((u - 0.7) * 9) * 0.25;
    } else if (tr.id === 'roll') {
      o.roll = tr.ok
        ? Math.min(1, u / 1.1) * Math.PI * 2
        : u < 1.1
          ? (Math.min(1, u / 0.3) * Math.PI) / 2
          : (Math.PI / 2) * (1 - Math.min(1, (u - 1.1) / 0.3));
      o.hop = Math.sin(Math.min(1, u / 1.1) * Math.PI) * 0.18;
    } else if (tr.id === 'jump')
      o.hop = Math.sin(Math.min(1, u / (tr.ok ? 0.8 : 0.5)) * Math.PI) * (tr.ok ? 0.9 : 0.14);
    else if (tr.id === 'five') {
      o.hop = tr.ok ? Math.sin(Math.min(1, u / 0.5) * Math.PI) * 0.3 : 0;
      if (tr.ok && !tr.fx && u > 0.25) {
        tr.fx = 1;
        const p = P.get(tr.pl);
        const d = el('iheart', '✋');
        d.style.color = '#ffd447';
        fx.push({ d, t: 0, x: (lavi.x + (p ? p.x : lavi.x)) / 2, z: (lavi.z + (p ? p.z : lavi.z)) / 2, y: 0.5 });
        sparkle(lavi.x, lavi.z);
      }
      if (!tr.ok) o.roll = u < 1 ? -0.35 * Math.min(1, u / 0.3) : 0;
    } else if (tr.id === 'sit') {
      if (tr.ok) {
        o.hop = Math.abs(Math.sin(u * 7)) * 0.06 * (1 - u / 1.4);
        o.view = 'a0';
      } else o.mode = 'nap';
    } else if (tr.id === 'zoom' && !tr.ok) {
      const a = u * 7;
      lavi.x += Math.cos(a) * dt * 1.6;
      lavi.z += Math.sin(a) * dt * 1.6;
      lavi.h = a + Math.PI / 2;
      o.mode = 'walk';
      lavi.f += dt * 14;
    }
    if (u > tr.dur) lavi.trick = null;
    return o;
  }
  function giveGiftMaybe(pl) {
    // once a day Lavi brings a little gift
    const S = st(),
      d = day();
    if (S.lavi.gift[d] || lavi.giftOut) return;
    lavi.giftOut = 1;
    const a = Math.random() * 6.28;
    const k = addPick('gift', R.giftFor(d)[0], lavi.x + Math.cos(a) * 0.7, lavi.z + Math.sin(a) * 0.7, { gift: 1 });
    if (lavi.inside) {
      k.g.position.x = lavi.x + Math.cos(a) * 0.7;
    }
    laviSay('🎁', 2200);
    say('Lavi brought you something!', 2400, '#b98be0');
  }
  let yarn = null;
  function throwYarn(pl) {
    if (yarn) sc.remove(yarn.g);
    const g = new T.Mesh(
      new T.SphereGeometry(0.1, 14, 10),
      new T.MeshStandardMaterial({ color: 0x8e63d2, roughness: 0.9 }),
    );
    inkify(g, 0.006);
    sc.add(g);
    const a = pl.ry + (Math.random() - 0.5);
    yarn = { g, x: pl.x, z: pl.z, vx: Math.sin(a) * 4.5, vz: Math.cos(a) * 4.5, t: 0 };
    lavi.st = 'yarn';
    lavi.t = 0;
    anim(pl, 'bowl', {});
    pl.cheerT = 1;
  }
  let nightNow = 0;
  const fx = [];
  function hearts() {
    for (let i = 0; i < 5; i++) {
      const d = el('iheart', '♥');
      fx.push({ d, t: -i * 0.12, x: lavi.x + (Math.random() - 0.5) * 0.4, z: lavi.z, y: 0.7 });
    }
  }
  function sparkle(x, z) {
    for (let i = 0; i < 6; i++) {
      const d = el('iheart', '✦');
      d.style.color = '#ffd447';
      fx.push({ d, t: -i * 0.1, x: x + (Math.random() - 0.5) * 0.6, z, y: 0.4 });
    }
  }
  function laviTick(dt, night) {
    if (!laviM) return;
    lavi.t += dt;
    if (lavi.camG > 0) lavi.camG -= dt;
    /* trick close-up counts game time */ const pls = [...P.values()];
    if (!pls.length) return;
    const near = pls.reduce((a, b) =>
      Math.hypot(b.x - lavi.x, b.z - lavi.z) < Math.hypot(a.x - lavi.x, a.z - lavi.z) ? b : a,
    );
    let tx = lavi.x,
      tz = lavi.z,
      spd = 0,
      mode = 'sit',
      yo = 0,
      free0 = 0,
      fsp = null,
      gl = null;
    const curl = lavi.curl && P.get(lavi.curl);
    if (lavi.st === 'yarn' && yarn) {
      tx = yarn.x;
      tz = yarn.z;
      spd = 3.6;
      mode = 'walk';
      if (Math.hypot(tx - lavi.x, tz - lavi.z) < 0.3 && Math.hypot(yarn.vx, yarn.vz) < 0.3) {
        yarn.vx = (Math.random() - 0.5) * 3;
        yarn.vz = (Math.random() - 0.5) * 3;
        lavi.bats = (lavi.bats || 0) + 1;
        if (lavi.bats > 3) {
          lavi.st = 'follow';
          lavi.bats = 0;
          sc.remove(yarn.g);
          yarn = null;
          laviSay('😸', 1500);
        }
      }
    } else if (lavi.zoomT > 0) {
      lavi.zoomT -= dt;
      const a = lavi.t * 3.2;
      tx = lavi.zx + Math.cos(a) * 2.2;
      tz = lavi.zz + Math.sin(a) * 2.2;
      spd = 5.5;
      mode = 'walk';
    } else if (curl && curl.busy && curl.busy.s && curl.busy.s.ix && IX && lavi.inside) {
      const cs = IX.curlSpot(curl);
      free0 = 1;
      if (cs) {
        tx = cs.x;
        tz = cs.z;
        const dl = Math.hypot(tx - lavi.x, tz - lavi.z);
        if (dl < 0.7 && curl.busy.k === 'sit' && curl.busy.t > 0.5) {
          if (lavi.yo !== cs.y) lavi.hop = 0.5;
          lavi.x = tx;
          lavi.z = tz;
          yo = cs.y;
          mode = curl.busy.s.ix.kind === 'lie' || curl.busy.t > 6 ? 'nap' : 'sit';
        } else {
          spd = 2.2;
          mode = 'walk';
        }
      } else {
        const s = curl.busy.s;
        tx = s.ix.stand[0] + Math.cos(s[2]) * 0.4;
        tz = s.ix.stand[1] - Math.sin(s[2]) * 0.4;
        spd = 2.2;
        mode = Math.hypot(tx - lavi.x, tz - lavi.z) > 0.15 ? 'walk' : 'sit';
      }
    } else if (curl && curl.busy) {
      const s = curl.busy.s;
      const side = s ? [Math.cos(s[2]) * 0.55, -Math.sin(s[2]) * 0.55] : [0.5, 0];
      tx = curl.x + side[0];
      tz = curl.z + side[1];
      spd = 2.2;
      mode = Math.hypot(tx - lavi.x, tz - lavi.z) > 0.15 ? 'walk' : 'sit';
    } else if (lavi.inside && lavi.fur && IX && (fsp = IX.catSpot(lavi.fur.u, lavi.fur.it))) {
      free0 = 1;
      lavi.fur.t += dt;
      const da = Math.hypot(fsp.ax - lavi.x, fsp.az - lavi.z); // her cat bed, cat tower, scratching post
      if (!lavi.fur.on && da > 0.2) {
        tx = fsp.ax;
        tz = fsp.az;
        spd = 2.6;
        mode = 'walk';
      } else {
        if (!lavi.fur.on) {
          lavi.fur.on = 1;
          lavi.hop = 0.5;
          laviSay(fsp.mode === 'nap' ? '😴' : fsp.mode === 'scratch' ? '🐾' : '😸', 1400);
        }
        lavi.x = fsp.x;
        lavi.z = fsp.z;
        yo = fsp.y;
        mode = fsp.mode === 'scratch' ? 'sit' : fsp.mode;
        if (fsp.mode === 'scratch') lavi.hop = Math.max(lavi.hop || 0, 0.08 * Math.abs(Math.sin(lavi.t * 9)));
      }
      const far = pls.every(p => Math.hypot(p.x - lavi.x, p.z - lavi.z) > 6);
      if (lavi.fur.t > lavi.fur.dur || far) {
        lavi.fur = null;
        lavi.hop = 0.5;
      }
    } else if (PL && (gl = PL.laviGoal(lavi, near, pls))) {
      tx = gl.x;
      tz = gl.z;
      spd = gl.spd;
      mode = gl.mode;
      if (gl.stay) free0 = 1;
    } // first day, hide and seek
    else {
      const d = Math.hypot(near.x - lavi.x, near.z - lavi.z);
      const idle = pls.every(p => Math.hypot(p.vx, p.vz) < 0.05);
      if (d > 1.6) {
        const a = Math.atan2(lavi.x - near.x, lavi.z - near.z);
        tx = near.x + Math.sin(a) * 1.1;
        tz = near.z + Math.cos(a) * 1.1;
        spd = d > 5 ? 4.2 : 2.6;
        mode = 'walk';
        lavi.napT = 0;
      } else {
        lavi.napT = (lavi.napT || 0) + (idle ? dt : 0);
        mode = lavi.napT > 25 ? 'nap' : 'sit';
        if (lavi.inside && IX && lavi.napT > 10 && Math.random() < dt / 8) {
          const cats = [...room.items].filter(([u, m]) => /^(catbed|cattower|scratch)$/.test(m.it));
          if (cats.length) {
            const [u, m] = cats[(Math.random() * cats.length) | 0];
            lavi.fur = { u, it: m.it, t: 0, dur: m.it === 'catbed' ? 40 : 15 };
            lavi.napT = 0;
          }
        }
      }
      if (!lavi.inside && night < 0.5 && Math.random() < dt / 90 && mode === 'sit') {
        lavi.zoomT = 5;
        lavi.zx = lavi.x;
        lavi.zz = lavi.z;
        laviSay('💨', 1200);
      }
    }
    if (d2(lavi, near) > 14 && !lavi.zoomT && !(gl && gl.stay)) {
      lavi.x = near.x + 0.8;
      lavi.z = near.z + 0.8;
    } // never lost
    const dx = tx - lavi.x,
      dz = tz - lavi.z,
      dist = Math.hypot(dx, dz);
    if (spd && dist > 0.08) {
      const s = Math.min(dist, spd * dt);
      const nx = lavi.x + (dx / dist) * s,
        nz = lavi.z + (dz / dist) * s;
      if (
        lavi.inside
          ? inHouse(nx - 300, nz) && (free0 || !IX || !IX.blocks(nx, nz, 0.1) || IX.blocks(lavi.x, lavi.z, 0.1))
          : (near.deck && XB && XB.deckY(nx, nz) != null) ||
            free(nx, nz, lavi.y, 0.15) ||
            (lavi.zoomT > 0 && hAt(nx, nz) > -0.1)
      ) {
        lavi.x = nx;
        lavi.z = nz;
      } else {
        lavi.x += (dz / dist) * s * 0.6;
        lavi.z -= (dx / dist) * s * 0.6;
      }
      lavi.h = Math.atan2(dx, dz);
    } else if (mode === 'walk') mode = 'sit';
    {
      const ly0 = lavi.y;
      const dy = !lavi.inside && near.deck && XB ? XB.deckY(lavi.x, lavi.z) : null;
      lavi.y = lavi.inside ? yo : dy != null ? dy : groundY(lavi.x, lavi.z);
      lavi.yo = yo;
      if (Math.abs(lavi.y - ly0) > 1) lavi.hop = 0.5;
    } // Math.min(2.2, Math.max(1, spd / 2.6)) * 12: 0)
    if (lavi.hop > 0) lavi.hop -= dt;
    const TR = lavi.zoomT > 0 ? null : trickTick(dt);
    if (TR) mode = TR.mode;
    let rel = lavi.h - Math.atan2(cam.position.x - lavi.x, cam.position.z - lavi.z);
    rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const ar = Math.abs(rel);
    const view = 'a' + ((((Math.round(rel / (Math.PI / 4)) * (LA.meta.sgn || 1)) % 8) + 8) % 8);
    const mirror = false;
    if (TR && TR.view) setLaviFrame('sit', TR.view, 0, false);
    else if (mode === 'walk') setLaviFrame('walk', view, Math.floor(lavi.f), mirror);
    else if (mode === 'nap') {
      setLaviFrame('sit', 'a0', 0, false);
      if (Math.random() < dt * 0.5) {
        const d = el('iheart', 'z');
        d.style.color = '#7cc3ee';
        fx.push({ d, t: 0, x: lavi.x, z: lavi.z, y: 0.55 });
      }
    } else setLaviFrame('sit', view, 0, false);
    lavi.mode = mode;
    laviM.position.set(
      lavi.x,
      lavi.y + (lavi.hop > 0 ? Math.sin((lavi.hop / 0.5) * Math.PI) * 0.25 : 0) + (TR ? TR.hop : 0),
      lavi.z,
    );
    laviM.quaternion.copy(cam.quaternion);
    if (TR && TR.roll) laviM.rotateZ(TR.roll);
    if (lavi.sh) {
      lavi.sh.position.set(lavi.x, lavi.y + 0.02, lavi.z);
      lavi.sh.visible = !lavi.hidden;
    }
    laviM.visible = !lavi.hidden;
  }
  const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  /* the plaza board shows today's tasks */
  function drawBoard(S) {
    const t = Wd.BOARD.tex;
    if (!t) return;
    const d = day(),
      T1 = S.tasks[d] || {},
      ids = [...P.keys()],
      T0 = {
        p: [0, 1, 2].map(i => Math.max(0, ...ids.map(x => (T1[x] || { p: [0, 0, 0] }).p[i]))),
        c: [0, 1, 2].map(i => (ids.length && ids.every(x => (T1[x] || { c: [] }).c[i]) ? 1 : 0)),
      },
      L = R.tasksFor(d);
    const k = d + JSON.stringify(T0);
    if (drawBoard.k === k) return;
    drawBoard.k = k;
    const c = t.image.getContext('2d');
    c.fillStyle = '#fff4dc';
    c.fillRect(0, 0, 512, 360);
    c.fillStyle = '#e7478f';
    c.font = '400 44px Lilita, sans-serif';
    c.textAlign = 'center';
    c.fillText("Today's tasks", 256, 54);
    L.forEach((x, i) => {
      const y = 120 + i * 82;
      c.textAlign = 'left';
      c.fillStyle = T0.c[i] ? '#42c99a' : '#4a3560';
      c.font = '600 32px Fredoka, sans-serif';
      c.fillText((T0.c[i] ? '✓ ' : '') + x.txt, 30, y);
      c.fillStyle = '#b87400';
      c.font = '600 26px Fredoka, sans-serif';
      c.fillText(`${Math.min(T0.p[i], x.n)}/${x.n}  ·  ${x.pay} tokens each`, 30, y + 34);
    });
    t.needsUpdate = true;
  }

  /* camera */
  const camT = new T.Vector3(PLAZA[0], 0, PLAZA[1]);
  let camD = TV ? 15 : 11;
  const camT2 = new T.Vector3();
  let camD2 = 12;
  const zoomOn = (pl, ms) => {
    pl.zoomT = performance.now() + (ms || 2600);
  }; // close-up on a catch
  let camYaw = 0,
    camYawW = 0,
    camManT = 0; /* the view can turn (buttons / Q E) and swings behind a lone walker */
  const yawNow = () => (inside ? 0 : camYaw);
  function aim(c, t, d, el0, ins) {
    const y = ins ? 0 : camYaw,
      h = Math.cos(el0) * d;
    c.position.set(t.x + Math.sin(y) * h, t.y + 0.9 + Math.sin(el0) * d, t.z + Math.cos(y) * h);
    c.lookAt(t.x - (ins ? 0 : Math.sin(y) * 0.8), t.y + 0.7, t.z - (ins ? 0 : Math.cos(y) * 0.8));
  }
  function turnView(dir) {
    if (inside) return;
    camYawW += (dir * Math.PI) / 4;
    camManT = performance.now() + 7000;
    sfx('pick');
  }
  /* trees between the camera and you fade out, so they never hide the players */
  let OCC = [],
    occT = 0;
  function occTick(dt) {
    fruitOcc();
    if ((occT -= dt) < 0) {
      occT = 2;
      OCC = sc.children.filter(
        g =>
          g.userData &&
          /tree|pine|palm|bushLarge|cottage|lavishop|proj_(treehouse|lighthouse|gazebo|greenhouse)|story_|psign/.test(
            g.userData.id || '',
          ),
      );
      /* story buildings fade too */ for (const tr of trees)
        if (tr.g && tr.built === 'tree' && !OCC.includes(tr.g)) {
          tr.g.userData.id = tr.g.userData.id || 'tree';
          OCC.push(tr.g);
        }
    }
    const segs = [];
    if (!inside)
      for (const pl of P.values()) {
        const vi = split ? (pl.id === sideA ? 0 : 1) : 0;
        segs.push([(vi ? cam2 : cam).position, pl]);
      }
    for (const g of OCC) {
      let want = 1;
      const gx = g.userData.cx != null ? g.userData.cx : g.position.x,
        gz = g.userData.cz != null ? g.userData.cz : g.position.z;
      const RR =
        g.userData.id === 'cottage'
          ? 3.0
          : g.userData.id === 'lavishop'
            ? 2.1
            : /^proj_/.test(g.userData.id)
              ? 2.4
              : /^story_/.test(g.userData.id)
                ? 2.8
                : g.userData.id === 'tree_big'
                  ? 2.6
                  : g.userData.id === 'psign'
                    ? 0.9
                    : 1.9;
      const isTree = /tree|pine|palm|bushLarge/.test(g.userData.id);
      const pr = /^proj_/.test(g.userData.id)
        ? g.userData.id === 'proj_treehouse'
          ? 2.6
          : 1.6
        : 0; /* big builds fade by their edge, not their middle */
      for (const [c, pl] of segs) {
        const ax = c.x,
          az = c.z,
          bx = pl.x,
          bz = pl.z,
          dx = bx - ax,
          dz = bz - az,
          L2 = dx * dx + dz * dz || 1;
        const t = ((gx - ax) * dx + (gz - az) * dz) / L2;
        if (t < (/^story_/.test(g.userData.id) ? 0.05 : 0.3) || t > 1.02) continue;
        const px = ax + dx * t,
          pz = az + dz * t;
        const d = Math.hypot(gx - px, gz - pz);
        if (d < RR)
          want = Math.min(
            want,
            (t < 0.72 && !/cottage|lavishop|story_/.test(g.userData.id) ? 0.04 : 0.2) +
              Math.max(0, d - (RR - 0.8)) * 0.5,
          );
      } /* trees close to the camera almost vanish: no stack of see-through trees */
      for (const [c] of segs) {
        const dc = Math.max(0, Math.hypot(gx - c.x, gz - c.z) - pr);
        if (dc < 4.2)
          want = Math.min(
            want,
            /^story_/.test(g.userData.id)
              ? 0.12 + Math.max(0, dc - 3.2) * 0.5
              : (/cottage|lavishop/.test(g.userData.id) ? 0.25 : 0.02) + Math.max(0, dc - 2.6) * 0.45,
          );
      } /* trees right in front of the camera fade too */
      if (isTree && want < 0.6) want = 0.02; /* a tree in the way goes away cleanly: no half see-through blobs */
      const u = g.userData;
      const cur = u.fade == null ? 1 : u.fade;
      if (Math.abs(want - cur) < 0.01 && (cur === 1 || u.faded)) continue;
      const nv = cur + (want - cur) * Math.min(1, dt * 8);
      u.fade = Math.abs(nv - 1) < 0.01 ? 1 : nv;
      if (!u.faded) {
        u.faded = 1;
        const own = /cottage|lavishop/.test(u.id);
        g.traverse(m => {
          if (m.isMesh) {
            if (!own) m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone();
            const m0 = Array.isArray(m.material) ? m.material[0] : m.material;
            m.userData.op0 = m0.opacity;
            m.userData.tr0 = m0.transparent;
          }
        });
      }
      g.traverse(m => {
        if (m.isMesh) {
          const f = u.fade;
          for (const mt of Array.isArray(m.material) ? m.material : [m.material]) {
            mt.transparent = f < 1 || !!m.userData.tr0;
            mt.opacity = (m.userData.op0 == null ? 1 : m.userData.op0) * f;
            mt.depthWrite = !m.userData.tr0;
          }
          /* keep depth while faded: one clean see-through shape, not a ghost of every puff inside */ const m0 =
            Array.isArray(m.material) ? m.material[0] : m.material;
          if (m0.side === T.BackSide) m.visible = f >= 1;
          else if (f <= 0.1 && m.visible) {
            m.visible = false;
            m.userData.ocH = 1;
          } else if (f > 0.1 && m.userData.ocH) {
            m.visible = true;
            m.userData.ocH = 0;
          }
          if (m.userData.trunk) m.visible = f > 0.6;
          if (m.userData.cs0 == null) m.userData.cs0 = m.castShadow;
          m.castShadow = m.userData.cs0 && f > 0.6;
        }
      }); /* a faded tree drops its shadow too: no dark ghost ovals on the path */
    }
  }
  function fruitOcc() {
    const S = st(),
      d = day();
    for (const tr of trees) {
      if (!tr.g || !tr.fruit.length) continue;
      const hid = (tr.g.userData.fade == null ? 1 : tr.g.userData.fade) < 0.5;
      for (const f of tr.fruit) {
        if (hid && f.visible) {
          f.visible = false;
          f.userData.ocF = 1;
        } else if (!hid && f.userData.ocF) {
          f.userData.ocF = 0;
          f.visible = !tr.shaken && S.trees[tr.i] !== d;
        }
      }
    }
  } // fruit goes with its tree when the tree fades
  const _cv = new T.Vector3(),
    _ct = new T.Vector3();
  function caveClamp(c, t) {
    const S = Wd.SUN;
    _ct.set(t.x, t.y + 0.9, t.z - 1.3); /* look a bit past you, towards the crystals */ // keep the cave camera inside the room and under the ceiling, and hide stalactites in front of it
    for (let i = 0; i < 24; i++) {
      const p = c.position;
      const e = S.caveIn(p.x, p.z),
        top = S.caveCeil(p.x, p.z);
      if (e < 0.8 && p.y < top - 1.1) break;
      _cv.subVectors(_ct, p).multiplyScalar(0.1);
      p.add(_cv);
      if (p.y > top - 1.1 && e < 0.8) p.y = Math.max(_ct.y + 0.6, top - 1.1);
    }
    c.lookAt(_ct);
    for (const s of S.stal) {
      const d = _cv.copy(s.position).add(S.caveG.position).sub(c.position);
      const along = d.dot(_ct.clone().sub(c.position).normalize());
      s.visible = !(along < 3 && Math.hypot(d.x, d.z) < 2.6);
    }
  }
  let camOv = null; // test hook: a fixed camera for map pictures
  function camTick(dt) {
    const cov = camOv || (XB && XB.camView());
    if (cov) {
      if (camOv || cov.tele) cam.position.set(...cov.p);
      else cam.position.lerp(new T.Vector3(...cov.p), Math.min(1, dt * 2.5));
      cam.lookAt(...cov.t);
      sun.position.set(cov.t[0] - 9, 18, cov.t[2] + 10);
      sun.target.position.set(cov.t[0], 0, cov.t[2]);
      return;
    } // the view from the lighthouse / telescope
    const pls = [...P.values()];
    if (!pls.length) return;
    const nowT = performance.now();
    const k = Math.min(1, dt * 4),
      kd = Math.min(1, dt * 2.2);
    if (!inside && !split && pls.length === 1 && nowT > camManT && !camOv) {
      const p0 = pls[0],
        v = Math.hypot(p0.vx || 0, p0.vz || 0);
      if (v > 1.2 && !p0.busy) {
        const tg = Math.atan2(p0.vx, p0.vz) + Math.PI;
        let dy = tg - camYawW;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        if (Math.abs(dy) < 2.3) camYawW += dy * Math.min(1, dt * 0.55);
      }
    }
    {
      let dy = camYawW - camYaw;
      camYaw += dy * Math.min(1, dt * 3.2);
    }
    if (TV && pls.length === 2 && !inside) {
      const sp = Math.hypot(pls[0].x - pls[1].x, pls[0].z - pls[1].z);
      if (!split && sp > 9) {
        split = true;
        sideA = (pls[0].x <= pls[1].x ? pls[0] : pls[1]).id;
        camT2.copy(camT);
        camD2 = camD;
        resize();
      } else if (split && sp < 5.5) {
        split = false;
        resize();
      }
    } else if (split) {
      split = false;
      resize();
    }
    splitBar.style.display = split ? '' : 'none';
    if (split) {
      const A = P.get(sideA) || pls[0],
        B = pls.find(p => p !== A) || A;
      for (const [pl, t, i] of [
        [A, camT, 0],
        [B, camT2, 1],
      ]) {
        t.x += (pl.x - t.x) * k;
        t.z += (pl.z - t.z) * k;
        t.y += (pl.y - t.y) * k;
        const want = pl.zoomT > nowT ? 7.5 : 11.5;
        if (i) {
          camD2 += (want - camD2) * kd;
          aim(cam2, t, camD2, 0.56);
        } else {
          camD += (want - camD) * kd;
          aim(cam, t, camD, 0.56);
        }
        VT[i].copy(t);
      }
      return;
    }
    let cx = 0,
      cz = 0;
    pls.forEach(p => {
      cx += p.x + (p.busy ? 0 : (p.vx || 0) * 0.4);
      cz += p.z + (p.busy ? 0 : (p.vz || 0) * 0.4);
    });
    cx /= pls.length;
    cz /= pls.length; /* look a little ahead of where you walk */
    let spread = 0;
    pls.forEach(p => (spread = Math.max(spread, Math.hypot(p.x - cx, p.z - cz))));
    const zp = pls.find(p => p.zoomT > nowT && !p.inside);
    let want = inside
      ? (TV ? 12.5 : 9.6) + (room.r2 ? Math.max(0, spread - 2.5) * 0.7 : 0)
      : Math.max(TV ? 11.5 : 6.4, (TV ? 9.8 : 5.4) + spread * 1.2);
    if (zp) {
      want = TV ? 9 : 5.8;
      /* phone camera closer */ cx = zp.x;
      cz = zp.z;
    }
    const lf = (lavi.camG > 0 || lavi.trick) && laviM && !lavi.hidden ? lavi : null;
    if (lf) {
      want = TV ? 5.6 : 4.4;
      const lp = P.get(lavi.camP);
      cx = lp ? lf.x * 0.65 + lp.x * 0.35 : lf.x;
      cz = lp ? lf.z * 0.65 + lp.z * 0.35 : lf.z;
    } // isl-fix3 close-up on Lavi's tricks
    {
      const cf = XB && XB.camFocus();
      if (cf) {
        cx = (cx + cf[0]) / 2;
        cz = (cz + cf[1]) / 2;
      }
    }
    if (inTree) want = TV ? 10 : 8;
    const inCave = !inside && camT.x > 450 && Wd.SUN && Wd.SUN.caveCeil;
    if (inCave && !lf) want = TV ? 7.6 + spread * 0.5 : 5.4; // the cave camera fits under the dome
    camD += (want - camD) * kd;
    const ty = inside ? 0 : zp ? zp.y : pls.reduce((a, p) => a + p.y, 0) / pls.length;
    camT.x +=
      ((lf
        ? cx
        : inside && inTree
          ? 300 + TROOM.x
          : inside
            ? 300 + (room.r2 ? Math.max(0, Math.min(OX, cx - 300)) : 0)
            : cx) -
        camT.x) *
      k;
    camT.z += ((lf ? cz : inside ? -0.2 : cz) - camT.z) * k;
    camT.y += (ty - camT.y) * k;
    aim(cam, camT, camD, inside ? 0.78 : inCave ? 0.5 : 0.56, inside);
    if (inCave) caveClamp(cam, camT);
    VT[0].copy(camT);
    sun.position.set(camT.x - 9, camT.y + 18, camT.z + 10);
    sun.target.position.set(camT.x, camT.y, camT.z);
  }

  /* building together */
  const teleEl = el('itele'); // the round telescope view
  XB = initBuild({
    T,
    sc,
    R,
    Wd,
    hAt,
    P,
    st,
    send,
    say,
    sfx,
    anim,
    hint,
    openPanel,
    lavi,
    TV,
    el,
    fx,
    inkify,
    cvt,
    WALK,
    onWalk,
    hitWorld,
    day,
    bagFull,
    sitDown,
    useTool,
    reach,
    boneOf,
    reachOnce: (pl, p, d) => {
      pl.rch = { p: new T.Vector3(...p), t: 0, dur: d || 0.8 };
    },
    unpanel: id => o.unpanel && o.unpanel(id),
    sparkle: (x, z) => sparkle(x, z),
    teleView: on => teleEl.classList.toggle('on', !!on),
    buzzAll: p => {
      for (const q of P.values()) o.buzz && o.buzz(q.id, p);
    },
  });
  XB.buildRoom(IN, fairy);
  IX = initIX({
    T,
    IN,
    room,
    P,
    R,
    say,
    sfx,
    anim,
    el,
    fx,
    hint,
    lavi,
    sc,
    inkify,
    boneOf,
    reach,
    aimBone,
    useTool,
    inHouse: (x, z) => inHouse(x - 300, z),
    night: () => nightNow,
    hearts: () => hearts(),
    decoU: () => deco && deco.u,
    callLavi: (u, it) => {
      lavi.fur = { u, it, t: 0, dur: it === 'catbed' ? 30 : 14 };
      laviSay(it === 'catbed' ? '😴' : '😺', 1500);
    },
  });
  if (XB && !XB.reserve) {
    XB.reserve = () => {};
  }
  PL = initPlay({
    isle: () => IS,
    T,
    sc,
    R,
    P,
    st,
    send,
    say,
    sfx,
    anim,
    hint,
    openPanel,
    closePanel,
    unpanel: id => o.unpanel && o.unpanel(id),
    lavi,
    el,
    fx,
    inkify,
    TV,
    Wd,
    hAt,
    groundY,
    day,
    trees,
    cvt,
    rend,
    boneOf,
    reach,
    IN,
    room,
    picks: () => picks,
    digs: () => digs,
    bottle: () => bottle,
    inside: () => inside,
    deco: () => deco,
    roomX: () => (room.r2 ? OX / 2 : 0),
    night: () => nightNow,
    clockH: () => clockOff / 3.6e6,
    camOv: v => {
      camOv = v || null;
    },
    addSolid: (x, z, r) => SOLID.push([x, z, r]),
    solids: () => SOLID,
    reserve: L => XB && XB.reserve(L),
    projSign: id => XB && XB.SIGN && XB.SIGN[id],
    toScreen: (x, y, z) => scr(new T.Vector3(x, y, z)),
    laviM: () => laviM,
    laviHop,
    laviSay,
  });
  IS = initIsle({
    T,
    sc,
    R,
    Wd,
    P,
    st,
    send,
    say,
    sfx,
    anim,
    hint,
    lavi,
    TV,
    hAt,
    WALK,
    SOLID,
    XB,
    inkify,
    groundY,
    day,
    sitDown,
    bagFull,
    addPick,
    holdUp,
    catchCard,
    zoomOn,
    hearts: () => hearts(),
    sparkle: (x, z) => sparkle(x, z),
    fade: v => fade.classList.toggle('on', !!v),
    fog: (n, f) => {
      sc.fog.near = n;
      sc.fog.far = f;
    },
    camOv: v => {
      camOv = v || null;
    },
    laviM: () => laviM,
    camCut: (x, z) => {
      camT.set(x, groundY(x, z), z);
    },
  });
  hud.classList.toggle('itv', !!TV);

  /* main loop */
  let last = performance.now(),
    ver = -1,
    coinT = 0,
    raf = 0,
    bugT = 0,
    dead = false,
    lastSt = null;
  function sync(force) {
    const S = st();
    const v = o.ver ? o.ver() : 0;
    if (!force && v === ver) return;
    ver = v;
    lastSt = S;
    const d = day();
    if (d !== lastDay) {
      lastDay = d;
      trees.forEach(t => (t.shaken = 0));
      lavi.giftOut = 0;
    }
    syncTrees(S, d);
    syncPlots(S, d);
    syncShells(S, d);
    syncDigs(S, d);
    syncBottle(S, d);
    syncStars(S, d);
    drawBoard(S);
    syncRoom(S);
    if (PL) PL.sync(S, d);
    if (IS) IS.sync(S, d);
    const rt = XB ? XB.sync(S, d) : R.rating(S),
      mt = S.mats || { wood: 0, stone: 0 };
    topR.innerHTML = `<span class="icoins"><span><span class="ico"></span><b>${R.coinsLeft(S).toLocaleString('en-US')}</b> tokens</span><span>🧺 ${S.bag.length}/${R.BAGMAX}</span><span class="istar" title="Island stars">${'★'.repeat(rt.n)}<em>${'★'.repeat(5 - rt.n)}</em></span><span>🪵 ${mt.wood} 🪨 ${mt.stone}</span></span>`;
  }
  /*
   * scenery that never moves is joined into a few big pieces per area once the island has settled
   * (same look, far fewer things to draw)
   */
  const MRG = { st: 0, t0: 0, snap: null, info: null };
  const MRG_ID =
    /^(n:(flower_|rock_|grass_|plant_flatTall|plant_bush$|mushroom_|stump_|log$|fence_|path_|lily_|campfire_stones)|f:bench|t:lantern|spring_stones|cave_mouth)/;
  const MRG_UD = /^(id|noink|trunk|merged|frond|name)$/;
  function mrgItems() {
    const L = [Wd.WORLD];
    for (const g of sc.children) {
      const id = g.userData && g.userData.id;
      if (
        id
          ? MRG_ID.test(id)
          : g.isGroup &&
            !Object.keys(g.userData || {}).length &&
            [
              [-10.3, 6.6],
              [-13.0, -2.0],
            ].some(([x, z]) => Math.abs(g.position.x - x) < 0.05 && Math.abs(g.position.z - z) < 0.05)
      )
        L.push(g);
    }
    return L;
  }
  const mrgInk = o =>
    o.isMesh &&
    !!o.userData.noink &&
    !o.isSkinnedMesh &&
    !o.isInstancedMesh &&
    !Array.isArray(o.material) &&
    o.material.type === 'MeshBasicMaterial' &&
    o.material.side === T.BackSide &&
    !o.children.length &&
    !!o.geometry.index &&
    !!o.geometry.attributes.normal;
  const MRG_OBC = T.Material.prototype.onBeforeCompile;
  function mrgBase(o) {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.renderOrder || !o.visible || Array.isArray(o.material))
      return false;
    const g = o.geometry;
    if (
      !g ||
      !g.attributes.position ||
      Object.keys(g.morphAttributes || {}).length ||
      g.drawRange.start ||
      (g.drawRange.count !== Infinity && g.drawRange.count < (g.index ? g.index.count : g.attributes.position.count))
    )
      return false;
    const m = o.material;
    return (
      m.type === 'MeshStandardMaterial' &&
      !m.transparent &&
      m.opacity >= 1 &&
      m.blending === T.NormalBlending &&
      m.onBeforeCompile === MRG_OBC &&
      !m.alphaMap &&
      !m.emissiveMap &&
      !m.lightMap &&
      !m.wireframe &&
      !(m.emissive.getHex() && m.emissiveIntensity > 0)
    );
  }
  function mrgSnap() {
    const s = new Map();
    for (const it of mrgItems())
      it.traverse(o => {
        if (o.isMesh)
          s.set(
            o,
            o.matrixWorld.elements.map(v => v.toFixed(5)).join(',') +
              '|' +
              o.visible +
              '|' +
              (o.material && !Array.isArray(o.material)
                ? o.material.opacity + '|' + (o.material.color ? o.material.color.getHex() : '')
                : ''),
          );
      });
    return s;
  }
  function mrgProgW(m) {
    try {
      const p = rend.properties.get(m).currentProgram;
      if (!p || !p.program) return null;
      const gl = rend.getContext();
      for (const sh of gl.getAttachedShaders(p.program) || []) {
        const s = gl.getShaderSource(sh) || '';
        const k = s.match(/transformed=position\+normal\*([0-9.]+)/);
        if (k) return +k[1];
      }
    } catch (e) {}
    return null;
  }
  function* mrgRun(keep) {
    const t0 = performance.now();
    let tb = t0,
      busy = 0;
    const lap = () => {
      const n = performance.now();
      MRG.mx = Math.max(MRG.mx || 0, n - tb);
      if (n - tb > 20) {
        busy += n - tb;
        return true;
      }
      return false;
    };
    sc.updateMatrixWorld(true);
    const items = mrgItems();
    const CH = 12,
      B = new Map(),
      kill = [];
    let WP = null;
    for (const it of items)
      it.traverse(o => {
        if (WP == null && mrgInk(o)) WP = mrgProgW(o.material);
      });
    const okUp = (o, it) => {
      for (let q = o; q; q = q.parent) {
        if (keep.has(q)) return false;
        for (const k of Object.keys(q.userData || {})) if (!MRG_UD.test(k)) return false;
        if (q === it) return true;
        if (!q.visible) return false;
      }
      return false;
    };
    const chunk = o => {
      const g = o.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const c = g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
      return Math.floor(c.x / CH) + ',' + Math.floor(c.z / CH);
    };
    const f32 = (a, n, k) => {
      const r = new Float32Array(n * k);
      for (let i = 0; i < n; i++) {
        r[i * k] = a.getX(i);
        if (k > 1) r[i * k + 1] = a.getY(i);
        if (k > 2) r[i * k + 2] = a.getZ(i);
      }
      return r;
    };
    const idx = (g, n) => {
      const ix = g.index,
        a = new Uint32Array(ix ? ix.count : n);
      if (ix) for (let i = 0; i < a.length; i++) a[i] = ix.getX(i);
      else for (let i = 0; i < n; i++) a[i] = i;
      return new T.BufferAttribute(a, 1);
    };
    const add = (k, geo, mk) => {
      let b = B.get(k);
      if (!b) {
        b = { L: [], mk };
        B.set(k, b);
      }
      b.L.push(geo);
    };
    for (const it of items) {
      const cand = [];
      it.traverse(o => {
        if (mrgBase(o)) cand.push(o);
      });
      for (const o of cand) {
        if (keep.has(o) || !okUp(o, it)) continue;
        const inks = o.children;
        if (!inks.every(c => mrgInk(c) && !keep.has(c))) continue;
        if (inks.length && WP == null) continue;
        const m = o.material,
          g = o.geometry,
          n = g.attributes.position.count,
          hasMap = !!(m.map || m.normalMap || m.roughnessMap || m.metalnessMap || m.aoMap || m.bumpMap);
        const ng = new T.BufferGeometry();
        ng.setAttribute('position', new T.BufferAttribute(f32(g.attributes.position, n, 3), 3));
        ng.setIndex(idx(g, n));
        if (g.attributes.normal) ng.setAttribute('normal', new T.BufferAttribute(f32(g.attributes.normal, n, 3), 3));
        else ng.computeVertexNormals();
        if (hasMap)
          ng.setAttribute(
            'uv',
            g.attributes.uv
              ? new T.BufferAttribute(f32(g.attributes.uv, n, 2), 2)
              : new T.BufferAttribute(new Float32Array(n * 2), 2),
          );
        const c = new Float32Array(n * 3),
          mc = m.color,
          vc = m.vertexColors && g.attributes.color;
        for (let i = 0; i < n; i++) {
          c[i * 3] = mc.r * (vc ? vc.getX(i) : 1);
          c[i * 3 + 1] = mc.g * (vc ? vc.getY(i) : 1);
          c[i * 3 + 2] = mc.b * (vc ? vc.getZ(i) : 1);
        }
        ng.setAttribute('color', new T.BufferAttribute(c, 3));
        ng.applyMatrix4(o.matrixWorld);
        if (o.matrixWorld.determinant() < 0) {
          const a = ng.index.array;
          for (let i = 0; i < a.length; i += 3) {
            const t = a[i + 1];
            a[i + 1] = a[i + 2];
            a[i + 2] = t;
          }
        }
        const key = [
          'b',
          chunk(o),
          m.side,
          m.roughness.toFixed(3),
          m.metalness.toFixed(3),
          m.flatShading,
          m.alphaTest,
          m.depthWrite,
          m.depthTest,
          m.fog,
          m.toneMapped,
          m.envMapIntensity,
          m.polygonOffset,
          m.shadowSide,
          hasMap,
          [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap, m.bumpMap]
            .map(x => (x ? x.uuid : ''))
            .join(':'),
          o.castShadow,
          o.receiveShadow,
        ].join('|');
        add(key, ng, () => {
          const m2 = m.clone();
          m2.color.set(0xffffff);
          m2.vertexColors = true;
          return [m2, o.castShadow, o.receiveShadow];
        });
        for (const h of inks) {
          const w0 = mrgProgW(h.material) || WP;
          const s = new T.Vector3();
          h.getWorldScale(s);
          const W = (w0 * (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.z))) / 3;
          const q = Math.round(Math.log(W) / Math.log(1.08)),
            ws = Math.pow(1.08, q).toFixed(5);
          const hg = h.geometry,
            hn = hg.attributes.position.count,
            ig = new T.BufferGeometry();
          ig.setAttribute('position', new T.BufferAttribute(f32(hg.attributes.position, hn, 3), 3));
          ig.setAttribute('normal', new T.BufferAttribute(f32(hg.attributes.normal, hn, 3), 3));
          ig.setIndex(idx(hg, hn));
          ig.applyMatrix4(h.matrixWorld);
          if (h.matrixWorld.determinant() < 0) {
            const a = ig.index.array;
            for (let i = 0; i < a.length; i += 3) {
              const t = a[i + 1];
              a[i + 1] = a[i + 2];
              a[i + 2] = t;
            }
          }
          const hm = h.material;
          add(['i', chunk(h), hm.color.getHex(), ws, h.castShadow, h.receiveShadow].join('|'), ig, () => {
            const m2 = hm.clone();
            m2.onBeforeCompile = sh => {
              sh.vertexShader = sh.vertexShader.replace(
                '#include <begin_vertex>',
                'vec3 transformed=position+normal*' + ws + ';',
              );
            };
            m2.customProgramCacheKey = () => 'islm' + ws;
            return [m2, h.castShadow, h.receiveShadow];
          });
        }
        kill.push(o);
        if (lap()) {
          yield;
          tb = performance.now();
        }
      }
    }
    const H = new T.Group();
    H.name = 'islmerge';
    let pieces = 0,
      parts = 0;
    for (const b of B.values()) {
      const geo = b.L.length > 1 ? BGU.mergeGeometries(b.L, false) : b.L[0];
      if (!geo) {
        console.warn('islmerge: merge failed');
        return null;
      }
      geo.computeBoundingSphere();
      geo.computeBoundingBox();
      const [m2, cs, rs] = b.mk();
      const me = new T.Mesh(geo, m2);
      me.castShadow = cs;
      me.receiveShadow = rs;
      me.userData.noink = 1;
      me.userData.merged = 1;
      me.matrixAutoUpdate = false;
      H.add(me);
      pieces++;
      parts += b.L.length;
      if (lap()) {
        yield;
        tb = performance.now();
      }
    }
    busy += performance.now() - tb;
    const swap = () => {
      const ts = performance.now();
      for (const o of kill) o.removeFromParent();
      let pruned = 0;
      for (const it of items) {
        let again = true;
        while (again) {
          again = false;
          const em = [];
          it.traverse(o => {
            if (
              o !== it &&
              !o.isMesh &&
              !o.isLight &&
              !o.isSprite &&
              !o.isPoints &&
              !o.isLine &&
              !o.children.length &&
              !Object.keys(o.userData || {}).length &&
              o.type !== 'Bone'
            )
              em.push(o);
          });
          for (const o of em) {
            o.removeFromParent();
            pruned++;
            again = true;
          }
        }
      }
      H.matrixAutoUpdate = false;
      sc.add(H);
      H.updateMatrixWorld(true);
      const why = {};
      if (SOLO) {
        const W = k => (why[k] = (why[k] || 0) + 1);
        for (const it of items)
          it.traverse(o => {
            if (!o.isMesh || o.parent === H) return;
            if (mrgInk(o)) return W('ink-left');
            const m = o.material;
            if (Array.isArray(m)) return W('array');
            if (o.isSkinnedMesh || o.isInstancedMesh) return W('inst');
            if (o.renderOrder) return W('ro');
            if (m.type !== 'MeshStandardMaterial') return W('t:' + m.type);
            if (m.transparent || m.opacity < 1) return W('transp');
            if (m.onBeforeCompile !== MRG_OBC) return W('obc');
            if (m.emissive.getHex() && m.emissiveIntensity > 0) return W('emis');
            if (m.alphaMap || m.emissiveMap || m.lightMap) return W('maps');
            if (keep.has(o)) return W('keep');
            for (let q = o; q && q !== it; q = q.parent) {
              for (const k of Object.keys(q.userData || {})) if (!MRG_UD.test(k)) return W('ud:' + k);
              if (!q.visible) return W('hidden');
            }
            if (!o.children.every(c => mrgInk(c))) return W('kids');
            const g = o.geometry;
            if (Object.keys(g.morphAttributes || {}).length) return W('morph');
            if (g.drawRange.start || g.drawRange.count !== Infinity) return W('dr');
            W('other');
          });
        why.items = items.length;
      }
      MRG.info = {
        meshes: kill.length,
        parts,
        pieces,
        pruned,
        ms: Math.round(busy),
        swapMs: Math.round(performance.now() - ts),
        maxStep: Math.round(MRG.mx || 0),
        wall: Math.round(performance.now() - t0),
        inkW: WP,
        why,
      };
      return MRG.info;
    };
    return { H, swap };
  }
  function mrgTick(t) {
    if (MRG.st > 2) return;
    if (!MRG.t0) {
      MRG.t0 = t;
      return;
    }
    if (MRG.st === 0 && t - MRG.t0 > 3000) {
      MRG.snap = mrgSnap();
      MRG.st = 1;
      MRG.t1 = t;
      return;
    }
    if (MRG.st === 1 && t - MRG.t1 > 2500) {
      MRG.st = 3;
      let keep = new Set();
      try {
        const now = mrgSnap();
        for (const [o, v] of now) if (MRG.snap.get(o) !== v) keep.add(o);
        MRG.snap = null;
        MRG.keep = keep.size;
        if (/[?&]nomerge\b/.test(location.search)) {
          if (SOLO) window.__ISLM = { off: 1 };
        } else {
          MRG.gen = mrgRun(keep);
          MRG.st = 2;
        }
      } catch (e) {
        console.warn('islmerge', e);
        MRG.st = 3;
        if (SOLO) window.__ISLM = { err: String(e) };
      }
      return;
    }
    if (MRG.st === 2) {
      try {
        const r = MRG.gen.next();
        if (r.done) {
          MRG.gen = null;
          const v = r.value;
          if (!v) {
            MRG.st = 3;
            if (SOLO) window.__ISLM = { fail: 1 };
            return;
          }
          MRG.st = 4;
          const fin = () => {
            if (dead) return;
            const i = v.swap();
            i.kept = MRG.keep;
            MRG.st = 3;
            if (SOLO) window.__ISLM = i;
          };
          let p = null;
          try {
            p = rend.compileAsync ? rend.compileAsync(v.H, cam, sc) : null;
          } catch (e) {}
          if (p && p.then) p.then(fin, fin);
          else fin();
        }
      } catch (e) {
        console.warn('islmerge', e);
        MRG.st = 3;
        MRG.gen = null;
        if (SOLO) window.__ISLM = { err: String(e) };
      }
    }
  }
  function caveOnOff() {
    const S = Wd.SUN;
    if (!S || !S.caveG) return;
    const on = cam.position.x > 400 || (split && cam2.position.x > 400);
    if (on !== S.caveG.visible) {
      S.caveG.visible = on;
      S.caveG.matrixWorldAutoUpdate = on;
      if (on) S.caveG.updateMatrixWorld(true);
    }
  }
  function frame() {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    const t = performance.now(),
      dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (t > coinT) {
      coinT = t + 1000;
      ver = -1;
    }
    sync();
    const S = lastSt || st();
    const night = sky(dt);
    const d = now(),
      _tk = (night > 0.5) + '|' + d.getDay() + '|' + d.getHours() + '|' + d.getMinutes();
    if (_tk !== frame.tk) {
      frame.tk = _tk;
      topL.innerHTML = `${night > 0.5 ? '🌙' : '☀'} <b>${d.toLocaleDateString('en-US', { weekday: 'long' })}</b> ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    }
    for (const pl of P.values()) {
      stepPlayer(pl, dt, S);
      heldTick(pl, dt);
      toolTick(pl, dt);
    }
    // pickups: walk over them
    for (const k of picks.slice()) {
      if (k.fy != null) {
        if ((k.delay -= dt) < 0) {
          k.vy -= 14 * dt;
          k.g.position.y += k.vy * dt;
          if (k.g.position.y < k.fy) {
            k.g.position.y = k.fy;
            k.vy = -k.vy * 0.35;
            if (Math.abs(k.vy) < 0.6) {
              k.fy = null;
            }
          }
        }
        continue;
      }
      k.g.userData.ring.material.opacity = 0.35 + Math.sin(t / 300) * 0.25;
      k.g.rotation.y += dt;
      for (const pl of P.values())
        if (!pl.inside && Math.hypot(pl.x - k.x, pl.z - k.z) < 0.55) {
          collect(pl, k);
          break;
        }
    }
    for (const d of digs) d.g.userData.ring.material.opacity = 0.18 + Math.sin(t / 300) * 0.12;
    // bugs
    bugT -= dt;
    if (bugT < 0 && !inside) {
      bugT = 3;
      if (bugs.length < (TV ? 9 : 6)) spawnBug(S);
    }
    for (const b of bugs.slice()) {
      b.life -= dt;
      b.ph += dt;
      const fly = b.B[2] !== 'ground';
      const r = b.r + (b.flee > 0 ? 3 : 0);
      if (b.flee > 0) b.flee -= dt;
      const sd = b.sd || (b.sd = Math.random() * 9);
      b.g.position.set(
        b.cx + (Math.cos(b.ph * (fly ? 0.7 : 0.2)) * 0.7 + Math.sin(b.ph * (fly ? 1.9 : 0.5) + sd) * 0.45) * r,
        b.y0 + (fly ? 0.5 + Math.sin(b.ph * 1.7) * 0.25 + (b.flee > 0 ? (1.5 - b.flee) * 2 : 0) : 0.02),
        b.cz +
          (Math.sin(b.ph * (fly ? 0.9 : 0.25)) * 0.7 + Math.cos(b.ph * (fly ? 1.3 : 0.4) + sd * 1.7) * 0.4) * r * 0.8,
      );
      b.g.children.forEach(w => {
        if (w.userData.wing) w.rotation.y = w.userData.wing * (0.3 + Math.abs(Math.sin(b.ph * 14)) * 1.1);
      });
      b.g.rotation.y = -b.ph * 0.8;
      if (b.life < 0 || (b.B[2] === 'night' && night < 0.4)) {
        sc.remove(b.g);
        bugs.splice(bugs.indexOf(b), 1);
      }
    }
    if (WATERM && WATERM.map) {
      WATERM.map.offset.x += dt * 0.01;
      WATERM.map.offset.y += dt * 0.006;
    }
    for (const r of rings.slice()) {
      r.t += dt;
      r.m.scale.setScalar(1 + r.t * r.s * 2);
      r.m.material.opacity = Math.max(0, 0.9 - r.t * 1.2);
      if (r.t > 0.8) {
        sc.remove(r.m);
        rings.splice(rings.indexOf(r), 1);
      }
    }
    if (yarn) {
      yarn.t += dt;
      yarn.x += yarn.vx * dt;
      yarn.z += yarn.vz * dt;
      yarn.vx *= Math.pow(0.25, dt);
      yarn.vz *= Math.pow(0.25, dt);
      if (!inside && !free(yarn.x, yarn.z, null, 0.1)) {
        yarn.vx *= -0.5;
        yarn.vz *= -0.5;
        yarn.x += yarn.vx * dt * 2;
        yarn.z += yarn.vz * dt * 2;
      }
      if (inside) {
        yarn.x = Math.max(300 - RW / 2 + 0.3, Math.min(300 + (room.r2 ? OX + RW2 / 2 : RW / 2) - 0.3, yarn.x));
        yarn.z = Math.max(-RD / 2 + 0.3, Math.min(RD / 2 - 0.3, yarn.z));
      }
      yarn.g.position.set(yarn.x, (inside ? 0 : groundY(yarn.x, yarn.z)) + 0.1, yarn.z);
      yarn.g.rotation.x += Math.hypot(yarn.vx, yarn.vz) * dt * 4;
    }
    for (const tr of trees)
      if (tr.wob > 0 && tr.g) {
        tr.wob -= dt;
        tr.g.rotation.z = Math.sin(tr.wob * 30) * 0.04 * tr.wob;
      }
    // the pier sunset: everyone sitting on the pier warms the sky
    const onPier = [...P.values()].filter(p => p.busy && p.busy.s && p.busy.s[3] === 'pier').length;
    sunsetBoost += ((onPier ? Math.min(1, 0.55 + onPier * 0.25) : 0) - sunsetBoost) * Math.min(1, dt * 0.8);
    laviTick(dt, night);
    if (IS) IS.tick(dt, t, night);
    mrgTick(t);
    if (PL) PL.tick(dt, t);
    camTick(dt);
    ambTick(dt, night);
    Wd.tick && Wd.tick(dt, night);
    occTick(dt);
    nightTick(dt, night);
    shootTick(dt, night);
    if (deco) {
      const p = deco.pl;
      const gx = deco.x,
        gz = deco.z;
      deco.ring.position.set(gx, 0.02, gz);
      if ((deco.hT = (deco.hT || 0) - dt) < 0) {
        deco.hT = 0.15;
        deco.ring.material.color.set(decoHit(Math.round(gx * 4) / 4, Math.round(gz * 4) / 4) ? 0xff4040 : 0xe7478f);
      }
      if (deco.g) {
        if (deco.yT == null || (deco.yT -= dt) < 0) {
          deco.yT = 0.12;
          deco.y = decoY(Math.round(gx * 4) / 4, Math.round(gz * 4) / 4);
        }
        deco.g.position.set(gx, deco.y || 0, gz);
        deco.g.rotation.y = (-deco.r * Math.PI) / 4;
        deco.ring.position.y = (deco.y || 0) + 0.02;
      }
    }
    if (XB) XB.tick(dt, night, t); // placing ring, glows, swings, birds, the lighthouse beam
    G.tick(dt);
    for (const pl of P.values()) {
      toolPose(pl);
      if (IX) IX.poseTick(pl);
      if (XB && XB.poseTick) XB.poseTick(pl);
      if (PL) PL.poseTick(pl);
      if (pl.rch) {
        const r0 = pl.rch;
        r0.t += dt;
        reach(pl, 'R', r0.p, Math.min(1, r0.t / 0.15, Math.max(0, (r0.dur - r0.t) / 0.2)));
        if (r0.t > r0.dur) pl.rch = null;
      }
    }
    if (IX) IX.tick(dt, t / 1000);
    nightNow = night;
    pickTick(t / 1000);
    leafTick(dt);
    // labels
    for (const pl of P.values()) {
      const vi = split ? (pl.id === sideA ? 0 : 1) : 0;
      const [x, y, vis] = scr(new T.Vector3(pl.x, pl.y + (pl.held ? 1.95 : 1.25), pl.z), vi);
      const n = nearest0(pl);
      pl.tag.style.transform = `translate(${x}px,${y}px)`;
      pl.tag.style.display = vis && TV ? '' : 'none';
      const h = pl.hint || (n && n.txt ? `<i>A</i>${n.txt}` : '');
      const sp = pl.tag.querySelector('span');
      if (sp.__h !== h) {
        sp.__h = h;
        sp.innerHTML = h;
      }
      pl.near = n;
      if (pl.over) {
        const [ox, oy] = scr(new T.Vector3(pl.x, pl.y + 1.55, pl.z), vi);
        pl.over.style.transform = `translate(${ox}px,${oy}px)`;
        if (t > pl.overT) {
          pl.over.remove();
          pl.over = null;
        }
      }
    }
    if (laviBub.style.display !== 'none') {
      const [bx, by] = scr(new T.Vector3(lavi.x, lavi.y + 0.75, lavi.z));
      laviBub.style.transform = `translate(${bx}px,${by}px)`;
      if (t > bubT) laviBub.style.display = 'none';
    }
    for (const f of fx.slice()) {
      f.t += dt;
      const [x, y] = scr(new T.Vector3(f.x, (f.abs ? 0 : lavi.y) + f.y + Math.max(0, f.t) * 0.6, f.z));
      f.d.style.transform = `translate(${x}px,${y}px)`;
      f.d.style.opacity = f.t < 0 ? 0 : Math.max(0, 1 - f.t / 1.2);
      if (f.t > 1.2) {
        f.d.remove();
        fx.splice(fx.indexOf(f), 1);
      }
    }
    if (toastT && t > toastT) {
      toast.style.opacity = 0;
      toastT = 0;
    }
    if (helpEl && t > helpT) hideHelp();
    if (cardT && t > cardT) {
      card.style.display = 'none';
      cardT = 0;
    }
    caveOnOff();
    if (split) {
      const w = W() / 2,
        h = H();
      rend.setScissorTest(true);
      [
        [cam, camT],
        [cam2, camT2],
      ].forEach(([c, t], i) => {
        sun.position.set(t.x - 9, t.y + 18, t.z + 10);
        sun.target.position.set(t.x, t.y, t.z);
        sun.target.updateMatrixWorld();
        rend.setViewport(i * w, 0, w, h);
        rend.setScissor(i * w, 0, w, h);
        rend.shadowMap.needsUpdate = true;
        rend.render(sc, c);
      });
      rend.setScissorTest(false);
      rend.setViewport(0, 0, W(), H());
    } else {
      rend.shadowMap.needsUpdate = !(shN++ & (SOLO ? 3 : 1));
      rend.render(sc, cam);
    }
  }
  function nearest0(pl) {
    if (pl.busy) return null;
    if ((pl.nT = (pl.nT || 0) + 1) % 6 && pl.nc !== undefined) return pl.nc;
    pl.nc = nearest(pl);
    return pl.nc;
  }
  function collect(pl, k) {
    if (k.t === 'gift') {
      send(pl, { k: 'gift' });
      lavi.giftOut = 0;
      say(`${pl.name} found Lavi's gift: <b>${R.giftFor(day())[1]}</b>! 💜`, 3000, '#b98be0');
      dropPick(k);
      sfx('catch');
      return;
    }
    if (bagFull()) return;
    send(pl, { k: 'catch', t: k.t, it: k.id, si: k.si, tree: k.tree });
    dropPick(k);
    sfx(k.t === 'star' ? 'catch' : 'pick');
    const nm = R.nameOf({ t: k.t, id: k.id });
    say(`${pl.name} found ${/^[AEIOU]/.test(nm) ? 'an' : 'a'} ${nm}`, 1600, '#ffd447');
  }
  function stepPlayer(pl, dt, S) {
    if (pl.cheerT > 0) {
      pl.cheerT -= dt;
      if (pl.cheerT <= 0 && !pl.busy) anim(pl, 'idle');
    }
    const b = pl.busy;
    if (b && b.k === 'fish') fishTick(pl, dt);
    else if (b && b.k === 'kite') kiteTick(pl, dt);
    else if (b && b.k === 'fire' && b.mm) {
      b.rt += dt;
      const m = b.mm.userData.m;
      const g = Math.min(1, b.rt / 2.9);
      m.material.color.setRGB(
        1 - g * 0.2 - Math.max(0, b.rt - 3.6) * 0.3,
        0.98 - g * 0.35 - Math.max(0, b.rt - 3.6) * 0.3,
        0.94 - g * 0.6,
      );
    }
    let ix = pl.in.x,
      iz = pl.in.z;
    const mag = Math.min(1, Math.hypot(ix, iz));
    {
      const y = pl.inside ? 0 : yawNow();
      if (y) {
        const c = Math.cos(y),
          s0 = Math.sin(y),
          ax = ix * c + iz * s0,
          az = -ix * s0 + iz * c;
        ix = ax;
        iz = az;
      }
    } /* stick follows the turned view */
    if (b && XB && XB.moveTick(pl, dt)) {
      pl.vx = pl.vz = 0;
    } // climbing, sliding, the view from up high
    else if (b && b.k === 'deco') {
      if (b.out) XB.placeMove(ix, iz, dt);
      else decoMove(pl, ix, iz, dt);
      pl.vx = pl.vz = 0;
    } else if (b && b.k === 'go') {
      b.t += dt;
      const s0 = b.s,
        s = s0.ix ? s0.ix.stand : s0,
        d0 = Math.hypot(s[0] - b.x0, s[1] - b.z0),
        T0 = Math.max(0.25, d0 / 2.6),
        u = Math.min(1, b.t / T0);
      pl.x = b.x0 + (s[0] - b.x0) * u;
      pl.z = b.z0 + (s[1] - b.z0) * u;
      const face =
        u < 0.7 && d0 > 0.2
          ? Math.atan2(s[0] - b.x0, s[1] - b.z0)
          : s0.ix
            ? Math.atan2(s0[0] - s[0], s0[1] - s[1]) || s0[2]
            : s0[2];
      let dr = face - pl.ry;
      dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      pl.ry += dr * Math.min(1, dt * 12);
      pl.y = pl.inside ? 0 : groundY(pl.x, pl.z);
      pl.p.root.position.set(pl.x, pl.y, pl.z);
      pl.p.root.rotation.y = pl.ry;
      pl.p.root.rotation.set(0, pl.ry, 0);
      if (b.t > T0 + 0.18) {
        pl.busy = null;
        if (s0.ix) {
          if (s0.ix.use) IX.useBegin(pl, s0);
          else {
            IX.sitBegin(pl, s0);
            lavi.curl = pl.id;
          }
        } else sitDown2(pl, s0);
      }
    } else if (b && b.k === 'rise' && b.ix) IX.risePose(pl, dt);
    else if (b && b.k === 'use') IX.useTick(pl, dt);
    else if (b && b.k === 'sit' && b.s && b.s.ix) {
      pl.vx = pl.vz = 0;
      IX.seatPose(pl, dt);
    } else if (b && b.k === 'rise') {
      b.t += dt;
      const u = Math.min(1, b.t / 0.38);
      if (b.t < 0.02) anim(pl, 'idle');
      else if (pl.anim !== 'walk') anim(pl, 'walk');
      pl.x = b.x0 + (b.x1 - b.x0) * u;
      pl.z = b.z0 + (b.z1 - b.z0) * u;
      pl.y = pl.inside ? 0 : groundY(pl.x, pl.z);
      pl.p.root.position.set(pl.x, pl.y, pl.z);
      pl.p.root.rotation.y = pl.ry;
      if (u >= 1) {
        pl.busy = null;
        anim(pl, 'idle');
      }
    } else if (b) {
      pl.vx = pl.vz = 0;
      if (b.s) {
        pl.p.root.position.set(
          pl.x,
          pl.inside
            ? b.s[3] === 'bed'
              ? 0.13
              : 0.03
            : b.s[3] === 'canoe'
              ? -0.15
              : groundY(pl.x, pl.z) + (b.s[4] != null ? b.s[4] : b.s[3] === 'pier' ? 0.15 : 0.05),
          pl.z,
        );
        pl.p.root.rotation.y = pl.ry;
      }
    } else {
      const spd = 3.1 * mag;
      let vx = ix * spd,
        vz = iz * spd;
      pl.vx = vx;
      pl.vz = vz;
      if (mag > 0.08) {
        const nx = pl.x + vx * dt,
          nz = pl.z + vz * dt;
        const blk0 = pl.inside && IX && IX.blocks(pl.x, pl.z, 0.16);
        const can = (x, z) =>
          pl.inside
            ? inHouse(x - 300, z) && (blk0 || !IX || !IX.blocks(x, z, 0.16))
            : pl.deck
              ? XB.deckY(x, z) != null
              : free(x, z, pl.y); // the deck is its own little floor
        if (can(nx, nz)) {
          pl.x = nx;
          pl.z = nz;
        } else if (can(nx, pl.z)) pl.x = nx;
        else if (can(pl.x, nz)) pl.z = nz;
        // leash: on the TV you stay on the same screen
        if (TV && P.size > 1 && !pl.inside) {
          let cx = 0,
            cz = 0;
          for (const q of P.values()) {
            cx += q.x;
            cz += q.z;
          }
          cx /= P.size;
          cz /= P.size;
          const d = Math.hypot(pl.x - cx, pl.z - cz);
          if (d > 40) {
            pl.x = cx + ((pl.x - cx) * 40) / d;
            pl.z = cz + ((pl.z - cz) * 40) / d;
          }
        }
        const want = Math.atan2(ix, iz);
        let dr = want - pl.ry;
        dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        pl.ry += dr * Math.min(1, dt * 12);
        if (pl.anim !== 'walk') anim(pl, 'walk');
        pl.p.timeScale = 0.7 + mag * 0.8;
        if (pl.p.mixer) pl.p.mixer.timeScale = 0.7 + mag * 0.9;
      } else if (pl.anim === 'walk') {
        anim(pl, 'idle');
        if (pl.p.mixer) pl.p.mixer.timeScale = 1;
      }
      pl.y = pl.inside ? 0 : pl.deck ? XB.deckY(pl.x, pl.z) || pl.y : groundY(pl.x, pl.z);
      pl.p.root.position.set(pl.x, pl.y, pl.z);
      pl.p.root.rotation.set(0, pl.ry, 0);
      if (
        pl.inside &&
        Math.hypot(pl.x - (inTree ? 300 + TROOM.x : 300), pl.z - ((inTree ? TROOM.d : RD) / 2 - 0.3)) < 0.45 &&
        iz > 0.5
      )
        doorGo(false);
    }
  }
  function resize() {
    rend.setSize(W(), H(), false);
    const a = (split ? W() / 2 : W()) / H();
    cam.aspect = cam2.aspect = a;
    cam.updateProjectionMatrix();
    cam2.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  frame();
  return {
    addPlayer,
    removePlayer,
    players: P,
    pickMode,
    buildAdd: (id, p) => {
      const pl = P.get(id);
      if (pl && XB) {
        closePanel(id);
        o.unpanel && o.unpanel(id);
        XB.buildAdd(pl, p);
      }
    },
    input(id, x, z) {
      const pl = P.get(id);
      if (pl) {
        pl.in.x = Math.max(-1, Math.min(1, +x || 0));
        pl.in.z = Math.max(-1, Math.min(1, +z || 0));
      }
    },
    press(id, b) {
      ambStart();
      if (b === 'a') pressA(id);
      else if (b === 'b') pressB(id);
      else if (b === 'l') turnView(-1);
      else if (b === 'r') turnView(1);
    },
    closePanel,
    laviAct,
    decoPick,
    decoStore,
    decoColor,
    play: () => PL,
    plAct(id, a) {
      const pl = P.get(id);
      if (pl && PL) {
        if (a !== 'map') {
          closePanel(id);
          o.unpanel && o.unpanel(id);
        }
        PL.plAct(pl, a);
      }
    },
    plant(id, f, col) {
      const pl = P.get(id);
      closePanel(id);
      const pd = pl && pl.panelData;
      if (!pl) return;
      const n = nearest(pl);
      if (n && n.k === 'plant') {
        send(pl, { k: 'plant', p: n.p.i, it: f, col });
        anim(pl, 'toss', {});
        pl.cheerT = 0.8;
        sfx('pick');
      }
    },
    claim(id, i) {
      const pl = P.get(id);
      if (pl) {
        send(pl, { k: 'task', i });
        const left = R.DAYCAP - R.paidToday(st(), id, day());
        say(`Task done! +${Math.max(0, Math.min(left, R.tasksFor(day())[i].pay))} tokens`, 2200, '#42c99a');
        sfx('buy');
      }
    },
    sync: () => sync(true),
    say,
    resize,
    scene: sc,
    camera: cam,
    world: Wd,
    lavi,
    setClock(ms) {
      clockOff = ms;
    },
    furnModel,
    T,
    build: XB,
    teleport(id, x, z) {
      const pl = P.get(id);
      if (pl) {
        pl.x = x;
        pl.z = z;
      }
    },
    help: () => showHelp(true),
    dispose() {
      dead = true;
      try {
        AMB.out && AMB.out.disconnect();
      } catch (_) {}
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      rend.dispose();
      hud.innerHTML = '';
    },
    debugInside: v => goInside(v),
    debug: {
      camPos: () => cam.position.toArray(),
      hit: (x, z, r) => hitWorld(x, z, r),
      xb: () => XB,
      isle: () => IS,
      ix: () => IX,
      lavi: () => lavi,
      room: () => room,
      deco: () => deco,
      play: (id, c, f) => {
        const p = P.get(id);
        if (p) {
          p.anim = c;
          p.p.play(c, { from: f || 0.001 });
          p.cheerT = 99;
          zoomOn(p, 60000);
        }
      },
      camLavi: ms => {
        lavi.camT = performance.now() + ms;
      },
      card: (id, t, it) => {
        const p = P.get(id);
        if (p) {
          catchCard(p, { t, id: it }, '<em>NEW!</em> Biggest one yet');
          cardT = performance.now() + 20000;
        }
      },
      tool: (id, k) => {
        const p = P.get(id);
        if (p) {
          useTool(p, k, k === 'net' ? 0.9 : k === 'can' ? 1.3 : 1.1);
          anim(p, 'idle');
          p.cheerT = 1.5;
          zoomOn(p, 2500);
        }
      },
      near: id => {
        const p = P.get(id);
        const n = p && nearest(p);
        return n && { k: n.k, txt: n.txt, s: n.s };
      },
      digs: () => digs.map(d => ({ i: d.i, id: d.id, x: d.g.position.x, z: d.g.position.z })),
      bottle: () => bottle && { x: bottle.x, z: bottle.z },
      shoot: () => {
        shootT = 0;
      },
      cols: (x, z, r) => [
        SOLID.filter(([cx, cz, cr]) => (x - cx) ** 2 + (z - cz) ** 2 < (cr + r) ** 2),
        BOX.filter(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r),
      ],
      cam: (p, t) => {
        camOv = p ? { p, t } : null;
        sc.fog.near = p ? 300 : 34;
        sc.fog.far = p ? 500 : 80;
      },
      trees: () => trees.filter(t => t.built === 'tree').map(t => ({ x: t.x, z: t.z })),
    }, // test hooks (read-only views + start a shooting star)
    shot() {
      rend.shadowMap.needsUpdate = true;
      rend.render(sc, cam);
      return cv.toDataURL('image/jpeg', 0.85);
    },
  };
}
