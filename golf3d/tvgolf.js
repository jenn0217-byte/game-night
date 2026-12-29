/* Made by tools/one-phone-screens.js from public/games/tvgolf.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvgolf. Change it there. */
(() => {
  // Mini Golf: scores, names and the look of what stands over the picture
  /*
   * TV: our own 9-hole course in a park (three.js): felt, wooden rails, bumpers, hills, sand, a duck
   * pond and a windmill; the camera sits behind your ball, the putter swings back as you hold, and
   * follows the ball. Phones: a little map of the hole, arrows to turn, then hold the big button and
   * swing the phone like a putter (swipe up with no motion). The server rolls the ball and sends the
   * path, so every screen shows the same putt.
   */
  const { esc } = L;
  const K = SwingKit;
  const { paint, clamp, colOf } = K;
  const { playerName: nm } = L;
  const BR = 0.021,
    CUP = 0.054;
  const height = (h, x, y) =>
    (h.ledge && y < h.ledge[0] ? h.ledge[1] : 0) +
    (h.hills || []).reduce((a, k) => a + k[2] * Math.exp(-((x - k[0]) ** 2 + (y - k[1]) ** 2) / (2 * k[3] * k[3])), 0);
  const tot = (p, s) => (p.card[s] || []).reduce((a, b) => a + (b || 0), 0);
  const parSoFar = (p, s) => (p.card[s] || []).reduce((a, b, i) => a + (b ? p.pars[i] : 0), 0);
  // swall: to-par only counts holes this player has finished (a stroke in progress on a par 2 is not "-1")
  const fin = (p, s, i) => i < p.hi || ['card', 'end'].includes(p.phase) || p.P.indexOf(s) < p.cur;
  const rel = (p, s) => {
    let t = 0,
      q = 0;
    (p.card[s] || []).forEach((b, i) => {
      if (b && fin(p, s, i)) {
        t += b;
        q += p.pars[i];
      }
    });
    const d = t - q;
    return !t ? 'E' : d === 0 ? 'E' : d > 0 ? '+' + d : String(d);
  };
  const NAMES = { '-3': 'Albatross!', '-2': 'Eagle!', '-1': 'Birdie!', 0: 'Par', 1: 'Bogey', 2: 'Double bogey' };
  const sayIn = (n, par) => (n === 1 ? 'Hole in one!' : NAMES[String(n - par)] || `${n} strokes`);

  addStyles(`
    .gftv {
      position: absolute;
      inset: 0;
      background: #8fd3ff;
      overflow: hidden;
      font-family: inherit;
    }
    .gftv canvas.gfcv {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .gfhud {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .gfload {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font-size: 44px;
      font-weight: 900;
      color: #0d2a1f;
    }
    .gfban {
      position: absolute;
      left: 0;
      top: 40px;
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 12px 70px 12px 36px;
      background: linear-gradient(#1f9a6e, #0f5a40);
      color: #fff;
      clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%);
      box-shadow: 0 6px 0 rgba(0, 0, 0, 0.25);
      animation: gfin 0.35s both;
    }
    .gfban .av {
      width: 70px;
      height: 70px;
      flex: none;
      overflow: hidden;
      display: grid;
    }
    .gfban .av > * {
      width: 100% !important;
      height: 100% !important;
    }
    .gfban b {
      font-size: 44px;
      font-weight: 900;
    }
    .gfban span {
      font-size: 24px;
      font-weight: 700;
      opacity: 0.9;
      display: block;
    }
    .gfboard {
      position: absolute;
      right: 28px;
      top: 30px;
      min-width: 330px;
      background: rgba(246, 255, 250, 0.95);
      border-radius: 22px;
      padding: 12px 16px;
      color: #0d2a1f;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }
    .gfboard h3 {
      margin: 0 0 6px;
      font-size: 20px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #1f9a6e;
    }
    .gfboard div {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 5px 8px;
      border-radius: 12px;
      font-size: 26px;
      font-weight: 900;
    }
    .gfboard div.cur {
      background: color-mix(in srgb, var(--pc) 25%, transparent);
    }
    .gfboard .av {
      width: 42px !important;
      height: 42px !important;
      flex: none;
      overflow: hidden;
      display: grid;
    }
    .gfboard .av > * {
      width: 100% !important;
      height: 100% !important;
    }
    .gfboard div b {
      margin-left: auto;
      font-size: 30px;
    }
    .gfboard div em {
      font-style: normal;
      font-size: 20px;
      line-height: 32px;
      min-width: 32px;
      border-radius: 16px;
      background: #fce7f0;
      color: #2a2d3a;
      text-align: center;
    }
    .gfboard div b {
      min-width: 52px;
      text-align: right;
    }
    .gfboard div span + b {
      margin-left: auto;
    }
    .gfboard div em {
      margin-left: auto;
    }
    .gfboard div em + b {
      margin-left: 0;
    }
    .gffig {
      position: absolute;
      left: 30px;
      bottom: 0;
      width: 330px;
      height: 470px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      filter: drop-shadow(0 14px 14px rgba(0, 0, 0, 0.35));
    }
    .gffig .fig {
      width: 100%;
      height: 100%;
    }
    .gfprompt {
      position: absolute;
      left: 50%;
      bottom: 40px;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 14px 36px 14px 18px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.95);
      color: #0d2a1f;
      font-size: 30px;
      font-weight: 900;
      box-shadow: 0 8px 0 rgba(0, 0, 0, 0.25);
      white-space: nowrap;
    }
    .gfprompt .ph {
      width: 50px;
      height: 76px;
      border-radius: 12px;
      background: #0d2a1f;
      position: relative;
      flex: none;
    }
    .gfprompt .ph:after {
      content: "";
      position: absolute;
      inset: 8px 6px 16px;
      border-radius: 5px;
      background: #3dd6a0;
    }
    .gfprompt.go {
      background: #ffc1da;
    }
    .gfprompt.go .ph {
      animation: gfswing 0.9s ease-in-out infinite;
      transform-origin: 50% 0;
    }
    .gfpop {
      position: absolute;
      left: 50%;
      top: 38%;
      transform: translate(-50%, -50%);
      font-size: 150px;
      font-weight: 900;
      color: #ffc1da;
      -webkit-text-stroke: 9px #0d2a1f;
      paint-order: stroke fill;
      text-shadow: 0 10px 0 rgba(0, 0, 0, 0.3);
      white-space: nowrap;
      animation: gfpop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
    }
    .gfpop.small {
      font-size: 110px;
      color: #fff;
    }
    .gfpop.big {
      color: #ff5fa2;
      font-size: 170px;
    }
    .gfpop.water {
      color: #7fd0ff;
      font-size: 120px;
    }
    body:has(.p2ttl, .n3ttl, .d3ttl) .gftitle {
      opacity: 0 !important;
      animation: none;
    } /* one title at a time */
    .gftitle {
      position: absolute;
      left: 50%;
      top: 20%;
      transform: translate(-50%, -50%);
      text-align: center;
      color: #fff;
      animation: gfup2 0.5s both;
    }
    .gftitle small {
      display: block;
      font-size: 34px;
      font-weight: 900;
      letter-spacing: 0.15em;
      opacity: 0.9;
      text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
    }
    .gftitle b {
      display: block;
      font-size: 110px;
      font-weight: 900;
      -webkit-text-stroke: 8px #0d2a1f;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 rgba(0, 0, 0, 0.3);
    }
    .gftitle span {
      display: inline-block;
      margin-top: 8px;
      padding: 8px 26px;
      border-radius: 999px;
      background: #ffc1da;
      color: #0d2a1f;
      font-size: 36px;
      font-weight: 900;
    }
    .gfcard {
      position: absolute;
      left: 50%;
      top: 52%;
      transform: translate(-50%, -50%);
      background: rgba(246, 255, 250, 0.97);
      border-radius: 28px;
      padding: 20px 26px;
      color: #0d2a1f;
      box-shadow: 0 18px 60px rgba(0, 0, 0, 0.4);
      animation: gfup2 0.45s both;
    }
    .gfcard h2 {
      margin: 0 0 10px;
      font-size: 40px;
      text-align: center;
    }
    .gfcard table {
      border-collapse: separate;
      border-spacing: 6px 6px;
      font-size: 36px;
      font-weight: 900;
    }
    .gfcard th {
      font-size: 24px;
      opacity: 0.65;
      font-weight: 900;
    }
    .gfcard td {
      text-align: center;
      min-width: 60px;
      border-radius: 10px;
      padding: 2px 6px;
    }
    .gfcard td.nm {
      text-align: left;
      min-width: 220px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .gfcard td.nm .av {
      width: 42px;
      height: 42px;
    }
    .gfcard td.u {
      background: #c8f2d8;
    }
    .gfcard td.o {
      background: #fde2cf;
    }
    .gfcard td.tot {
      background: #0d2a1f;
      color: #fff;
    }
    .gfbg {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      animation: gfbg 14s ease-in-out infinite alternate;
    }
    @keyframes gfbg {
      to {
        transform: scale(1.06);
      }
    }
    .gfsetup {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      padding: 36px 70px;
      border-radius: 40px;
      background: rgba(246, 255, 250, 0.95);
      color: #0d2a1f;
      box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
    }
    .gfsetup h1 {
      font-size: 96px;
      margin: 0;
      font-weight: 900;
      color: #1f9a6e;
      -webkit-text-stroke: 3px #fff;
    }
    .gfsetup p {
      font-size: 30px;
      font-weight: 700;
      margin: 0;
      text-align: center;
    }
    .gfsetup .ppl {
      display: flex;
      gap: 16px;
    }
    .gfsetup .ppl .fig {
      width: 110px;
      height: 150px;
    }
    .gfsetup .ppl div {
      text-align: center;
      font-weight: 900;
      font-size: 22px;
    }
    @keyframes gfin {
      from {
        transform: translateX(-110%);
      }
    }
    @keyframes gfup2 {
      from {
        transform: translate(-50%, -40%);
        opacity: 0;
      }
    }
    @keyframes gfpop {
      from {
        transform: translate(-50%, -50%) scale(0.3);
        opacity: 0;
      }
    }
    @keyframes gfswing {
      0%,
      100% {
        transform: rotate(25deg);
      }
      50% {
        transform: rotate(-25deg);
      }
    }

    .gfc {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 0;
      user-select: none;
      -webkit-user-select: none;
    }
    .gfhd {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .gfhd b {
      font-size: 22px;
      font-weight: 900;
    }
    .gfhd span {
      font-size: 15px;
      font-weight: 800;
      opacity: 0.7;
    }
    .gfmap {
      position: relative;
      height: 200px;
      border-radius: 20px;
      overflow: hidden;
      background: #9fd88a;
    }
    .gfmap canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .gfturn {
      display: flex;
      gap: 10px;
    }
    .gfturn button {
      flex: 1;
      height: 58px;
      border-radius: 18px;
      font-size: 22px;
      font-weight: 900;
      border: 0;
      background: #e2f5ea;
      color: #0d2a1f;
      box-shadow: 0 4px 0 #b4dcc4;
      touch-action: none;
    }
    .gfturn button.dn {
      transform: translateY(3px);
      box-shadow: 0 1px 0 #b4dcc4;
      background: #c9efd9;
    }
    .gfc .skpad {
      --sk1: #3dd6a0;
      --sk2: #1f9a6e;
      --sk3: #0f5a40;
      flex: 1;
      min-height: 150px;
    }
    .gfres {
      width: 150px;
      margin: 0 auto 6px;
    }
    .gflist {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
      max-width: 340px;
      margin-top: 8px;
    }
    .gflist div {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 800;
      font-size: 17px;
    }
    .gflist div b {
      margin-left: auto;
    }
    .gflist .av {
      width: 30px;
      height: 30px;
    }
    .gfholes {
      display: flex;
      gap: 8px;
    }
    .gfholes .btn {
      flex: 1;
    }
    .gfcrs {
      flex-wrap: wrap;
    }
    .gfcrs .btn {
      font-size: 15px;
      padding-left: 6px;
      padding-right: 6px;
      flex: 1 1 30%;
    }
    .gfsetup .gfcourse {
      font-size: 40px;
      font-weight: 900;
      color: #d9343f;
      margin-top: -6px;
    }
  `);

  /* the TV */
  let W = null;
  window.currentWorld = () => W;
  const wpos = (T, h, x, y, lift) => new T.Vector3(x, height(h, x, y) + (lift || 0), -y);
  /*
   * Blender-made obstacles in the approved look. Models come from /art/golf/*.glb; each material is
   * named k|#RRGGBB|flags and rebuilt here as a 3-step toon ramp + screen-space inverted-hull outline
   * + gloss dot. Only the art changes: hole shapes, the windmill clock and every collision stay
   * exactly as before.
   */
  const ONE_PHONE = document.documentElement.classList.contains('g3d'); // the whole game on one phone, seen from above

  // Mini Golf: models and materials every course shares
  const GA = { ok: false, ld: null, glb: {}, mats: {}, hull: new WeakMap(), anim: [] };
  /*
   * Building a park takes a phone a second or two. The builders below are written as steps (function*, with a yield where
   * they may pause): allAtOnce runs one straight through, bitByBit lets the page breathe between short slices.
   */
  const allAtOnce = steps => {
    let r = steps.next();
    while (!r.done) r = steps.next();
    return r.value;
  };
  const bitByBit = (steps, wanted) =>
    new Promise((done, failed) => {
      let rested = performance.now(); // slow pictures: a larger share, or the park would take many seconds
      const slice = () => {
        const now = performance.now(),
          until = now + Math.min(60, Math.max(14, (now - rested) * 0.5));
        try {
          do {
            if (!wanted()) return done(false);
            if (steps.next().done) return done(true);
          } while (performance.now() < until);
        } catch (error) {
          return failed(error);
        }
        rested = performance.now();
        setTimeout(slice, 0);
      };
      slice();
    });
  GA.load = T =>
    GA.ld ||
    (GA.ld = Promise.all([
      import('../c3d/vendor/clue3d/GLTFLoader.js'),
      import('../c3d/vendor/clue3d/BufferGeometryUtils.js'),
    ])
      .then(([GL, BU]) => {
        GA.T = T;
        GA.BU = BU;
        const ld = new GL.GLTFLoader();
        return Promise.all(
          ['windmill', 'pondprops', 'park'].map(k =>
            ld.loadAsync('./art/golf/' + k + '.glb?v=5f').then(g => {
              GA.glb[k] = g.scene;
            }),
          ),
        );
      })
      .then(() => {
        GA.loaded = true;
      })
      .catch(e => {
        console.warn('golfart', e);
        GA.loaded = false;
      }));
  GA.grad = () => {
    const T = GA.T;
    if (GA._g) return GA._g;
    const d = new Uint8Array([150, 146, 205, 255, 232, 230, 244, 255, 255, 255, 255, 255]);
    const t = new T.DataTexture(d, 3, 1, T.RGBAFormat);
    t.minFilter = t.magFilter = T.NearestFilter;
    t.needsUpdate = true;
    return (GA._g = t);
  };
  // unlit soft-cel shader like the Blender renders: half-lambert -> lavender shadow / light mid / white top, plus a gloss dot (view space)
  GA.toon = (hex, fl) => {
    const T = GA.T,
      k = hex + '|' + fl;
    if (GA.mats[k]) return GA.mats[k];
    const gl = fl.includes('g') ? 0.5 : fl.includes('w') ? 0 : 0.1,
      glow = fl.includes('e') ? 1 : 0;
    const m = new T.ShaderMaterial({
      fog: true,
      lights: false,
      uniforms: T.UniformsUtils.merge([
        T.UniformsLib.fog,
        { uCol: { value: new T.Color(hex) }, uL: { value: new T.Vector3(-0.45, 0.8, 0.4).normalize() } },
      ]),
      vertexShader: `varying vec3 vNW; varying vec3 vNV;
#include <fog_pars_vertex>
void main(){ vNW = normalize(mat3(modelMatrix) * normal); vNV = normalize(normalMatrix * normal); vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
      fragmentShader: `uniform vec3 uCol; uniform vec3 uL; varying vec3 vNW; varying vec3 vNV;
#include <fog_pars_fragment>
void main(){ vec3 n = normalize(vNW); float f = dot(n, uL) * .5 + .5;
  vec3 sh = vec3(.66, .64, .84), md = vec3(.95, .94, .98), tp = vec3(1.04, 1.03, 1.0);
  vec3 r = mix(sh, md, smoothstep(.36, .52, f)); r = mix(r, tp, smoothstep(.74, .86, f));
  vec3 c = ${glow ? 'uCol * 1.08' : 'uCol * r'};
  float sp = dot(normalize(vNV), normalize(vec3(-.42, .62, .66))); c += vec3(smoothstep(.935, .965, sp) * ${gl.toFixed(2)});
  gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
#include <fog_fragment>
}`,
    });
    return (GA.mats[k] = m);
  };
  GA.inkM = () => {
    const T = GA.T;
    if (GA._ink) return GA._ink;
    const m = new T.MeshBasicMaterial({ color: '#2a1a30', side: T.BackSide });
    GA.inkU = { uPx: { value: 3.2 }, uRes: { value: new T.Vector2(1920, 1080) } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, GA.inkU);
      s.vertexShader =
        'uniform float uPx; uniform vec2 uRes;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
      vec4 clip = projectionMatrix * mvPosition; vec3 vn = normalize(normalMatrix * normal); vec2 dir = vn.xy; float l = length(dir); if (l > 1e-4) dir /= l;
      clip.xy += dir * uPx * 2.0 / uRes * clip.w; gl_Position = clip;`,
        );
    };
    return (GA._ink = m);
  };
  // swap the exported plain materials for the toon ones and give every mesh its outline shell (smooth normals so it never cracks)
  /* the shape alone, with corners in the same place made one: what mergeVertices(shape, 1e-4) gives, but each corner is looked at once */
  GA.weld = geo => {
    const from = geo.attributes.position,
      index = geo.index,
      seen = new Int32Array(from.count).fill(-1),
      kept = [],
      corners = new Array(index ? index.count : from.count),
      snap = v => ~~(v * 1e4 + 0.5),
      at = new Int32Array(from.count * 3);
    let size = 16;
    while (size < from.count * 2) size *= 2;
    const places = new Int32Array(size).fill(-1);
    for (let i = 0; i < corners.length; i++) {
      const v = index ? index.getX(i) : i;
      if (seen[v] < 0) {
        const x = snap(from.getX(v)),
          y = snap(from.getY(v)),
          z = snap(from.getZ(v));
        let h = Math.imul(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791), 2654435761);
        h = (h ^ (h >>> 15)) & (size - 1);
        for (;;) {
          const k = places[h];
          if (k < 0) {
            const n = kept.push(v) - 1;
            places[h] = seen[v] = n;
            at.set([x, y, z], n * 3);
            break;
          }
          if (at[3 * k] === x && at[3 * k + 1] === y && at[3 * k + 2] === z) {
            seen[v] = k;
            break;
          }
          h = (h + 1) & (size - 1);
        }
      }
      corners[i] = seen[v];
    }
    const to = new from.constructor(new from.array.constructor(kept.length * 3), 3, from.normalized);
    kept.forEach((v, i) => to.setXYZ(i, from.getX(v), from.getY(v), from.getZ(v)));
    const g = new GA.T.BufferGeometry();
    g.setAttribute('position', to);
    g.setIndex(corners);
    return g;
  };
  GA.dress = (root, opt) => {
    const T = GA.T,
      ink = GA.inkM(),
      add = [];
    root.traverse(o => {
      if (!o.isMesh || o.userData.ink) return;
      const nmz = o.name + ' ' + (o.parent ? o.parent.name : ''),
        thin = /(^|\s)(canvas|capshingle|roofbase|gables)/.test(nmz);
      const nm = (o.material && o.material.name) || '';
      if (nm.startsWith('k|')) {
        const p = nm.split('|');
        o.material = GA.toon(p[1], p[2] || '');
      }
      o.castShadow = !(opt && opt.noShadow);
      o.receiveShadow = true;
      if (thin) return;
      let hg = GA.hull.get(o.geometry);
      if (!hg) {
        hg = GA.weld(o.geometry);
        hg.computeVertexNormals();
        GA.hull.set(o.geometry, hg);
      }
      const h = new T.Mesh(hg, ink);
      h.userData.ink = 1;
      h.renderOrder = -1;
      add.push([o, h]);
    });
    for (const [o, h] of add) o.add(h);
    return root;
  };
  GA.mill = (h, g) => {
    const m = h.mill,
      root = GA.dress(GA.glb.windmill.clone(true)),
      sails = root.getObjectByName('SAILS');
    root.position.set((m.g0 + m.g1) / 2, height(h, 0, m.y), -m.y);
    g.add(root);
    W.mill = { hub: sails, w: m.w }; // the sails turn on the server's clock exactly like before
  };
  GA.inMill = (h, a, b) => {
    const m = h.mill;
    return [a, b].every(p => p[1] >= m.y - 0.01 && p[1] <= m.y + 0.71 && Math.abs(p[0] - (m.g0 + m.g1) / 2) <= 0.71);
  };
  const rrect = (T, w, l, r) => {
    const s = new T.Shape(),
      x = -w / 2,
      y = -l / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + l - r);
    s.quadraticCurveTo(x + w, y + l, x + w - r, y + l);
    s.lineTo(x + r, y + l);
    s.quadraticCurveTo(x, y + l, x, y + l - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };

  // Mini Golf: the duck pond and the plain pieces of a hole
  GA.pond = (h, g) => {
    const T = GA.T,
      P = GA.glb.pondprops,
      fx = h.felt.flatMap(r => [r.x0, r.x1]),
      fy = h.felt.flatMap(r => [r.y0, r.y1]);
    const FX0 = Math.min(...fx),
      FX1 = Math.max(...fx),
      FY0 = Math.min(...fy),
      FY1 = Math.max(...fy);
    const rnd = L.randomFrom(7);
    for (const r of h.water || []) {
      const w = r.x1 - r.x0,
        l = r.y1 - r.y0,
        cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2,
        y0 = height(h, cx, cy),
        rad = Math.min(0.16, w * 0.22, l * 0.22);
      const grp = new T.Group();
      grp.position.set(cx, y0, -cy);
      g.add(grp);
      const sheet = (ww, ll, rr, col, y) => {
        const m = new T.Mesh(new T.ShapeGeometry(rrect(T, ww, ll, rr), 10), GA.toon(col, 'g'));
        m.rotation.x = -Math.PI / 2;
        m.position.y = y;
        m.receiveShadow = true;
        grp.add(m);
        return m;
      };
      sheet(w, l, rad, '#2A9BE0', 0.005);
      sheet(Math.max(0.05, w - 0.2), Math.max(0.05, l - 0.18), Math.max(0.02, rad * 0.75), '#56C6F4', 0.006);
      // cobble rim, skipped where the pond meets a rail
      const stoneM = ['#B9B2C6', '#C9C1D6', '#A99FBA'].map(c => GA.toon(c, '')),
        sg = new T.SphereGeometry(1, 14, 8),
        sides = [
          [r.x0, r.y0, r.x1, r.y0],
          [r.x1, r.y0, r.x1, r.y1],
          [r.x1, r.y1, r.x0, r.y1],
          [r.x0, r.y1, r.x0, r.y0],
        ];
      const onRail = (a, b, c, d) =>
        (a === c && (Math.abs(a - FX0) < 0.03 || Math.abs(a - FX1) < 0.03)) ||
        (b === d && (Math.abs(b - FY0) < 0.03 || Math.abs(b - FY1) < 0.03));
      const rim = new T.Group();
      for (const [a, b, c, d] of sides) {
        if (onRail(a, b, c, d)) continue;
        const L2 = Math.hypot(c - a, d - b),
          n = Math.max(2, Math.round(L2 / 0.09)),
          ang = Math.atan2(-(d - b), c - a);
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n,
            x = a + (c - a) * t - cx,
            y = b + (d - b) * t - cy,
            s = new T.Mesh(sg, stoneM[i % 3]);
          const ln = L2 / n / 2 - 0.005;
          s.scale.set(ln, 0.016 + rnd() * 0.006, 0.038 + rnd() * 0.008);
          s.position.set(x, 0.012, -y);
          s.rotation.y = ang;
          rim.add(s);
        }
      }
      grp.add(GA.dress(rim, { noShadow: true }));
      // lily pads (some with a pink flower), reeds by a rail corner, a frog, mama duck + ducklings that paddle and bob
      const put = (name, x, y, s, ry) => {
        const o = GA.dress(P.getObjectByName(name).clone(true));
        o.position.set(x, 0.006, -y);
        o.scale.multiplyScalar(s);
        o.rotation.y = ry || 0;
        grp.add(o);
        return o;
      };
      const big = w * l > 0.5,
        nP = big ? 7 : 3;
      for (let i = 0; i < nP; i++) {
        const a = (i / nP) * Math.PI * 2 + 0.4,
          x = Math.cos(a) * (w / 2 - 0.12),
          y = Math.sin(a) * (l / 2 - 0.11);
        put('lily', x, y, 0.7 + rnd() * 0.5, rnd() * 6);
        if (i % 3 === 0) put('lotus', x, y, 0.9, 0);
      }
      const railX = Math.abs(r.x1 - FX1) < 0.03 ? 1 : Math.abs(r.x0 - FX0) < 0.03 ? -1 : 0;
      if (railX) put('reeds', railX * (w / 2 - 0.04), l / 2 - 0.04, big ? 1 : 0.7, railX > 0 ? 0 : Math.PI);
      else
        for (const sx of [-1, 1]) {
          const f = put('flowers', sx * (w / 2 + 0.03), l / 2 + 0.02, 0.8, 0);
          f.position.y = 0;
        }
      if (big) {
        const fr = put('frog', -w / 2 + 0.14, -l / 2 + 0.14, 1, -2.2);
        fr.position.y = 0.012;
      }
      const sc = big ? 1 : 0.7,
        ducks = [put('mama', 0, 0, sc, 0), put('baby', 0, 0, sc, 0), put('baby', 0, 0, sc * 0.95, 0)];
      GA.anim.push({ ducks, w, l, ph: rnd() * 6 });
    }
  };
  GA.tick = t => {
    for (const a of GA.anim)
      a.ducks.forEach((d, i) => {
        const ph = a.ph + t * 0.22 - [0, 0.95, 1.55][i],
          rx = Math.max(0.05, a.w / 2 - 0.25),
          ry = Math.max(0.04, a.l / 2 - 0.22);
        d.position.x = Math.cos(ph) * rx;
        d.position.z = -Math.sin(ph) * ry;
        d.position.y = 0.004 + Math.sin(t * 2.4 + i) * 0.006;
        d.rotation.y = ph + Math.PI / 2;
        d.rotation.z = Math.sin(t * 2.4 + i) * 0.05;
      });
  };
  GA.reset = () => {
    GA.anim = [];
  };
  // rails, rail caps, bumpers, the flag pole: same toon look + outline as the Blender pieces (felt, sand, water, cup stay as they are)
  GA.toonHole = g => {
    const sw = [];
    g.traverse(o => {
      if (
        !o.isMesh ||
        o.userData.ink ||
        !o.material ||
        !o.material.isMeshStandardMaterial ||
        o.material.map ||
        o.material.transparent
      )
        return;
      const ty = o.geometry.type;
      if (/Plane|Circle|Ring/.test(ty)) return;
      sw.push(o);
    });
    for (const o of sw) {
      const hex = '#' + o.material.color.getHexString(),
        bump = /Cylinder/.test(o.geometry.type) && o.geometry.parameters.radiusTop > 0.05;
      o.material.name = 'k|' + hex + '|' + (bump ? 'g' : /b5713a/i.test(hex) ? 'w' : '');
      o.geometry.computeVertexNormals();
    }
    for (const o of sw) {
      const p = o.parent;
      GA.dress(o);
      o.parent !== p && p.add(o);
    }
  };

  // Mini Golf: Sunny Park, its hills and its houses
  // park scenery: swap the old cone/ball trees and dot flowers for the Blender trees, bushes and rocks (same spots)
  GA.park = scene => {
    if (scene.userData.gaPark) return;
    scene.userData.gaPark = 1;
    const P = GA.glb.park,
      old = scene.children.filter(o => o.userData.old);
    const rnd = L.randomFrom(23),
      kinds = ['P_tree_round', 'P_tree_pine', 'P_tree_round', 'P_tree_blossom'];
    const put = (name, x, z, s) => {
      const o = GA.dress(P.getObjectByName(name).clone(true));
      o.position.set(x, -0.09, z);
      o.scale.setScalar(s);
      o.rotation.y = rnd() * 6.28;
      scene.add(o);
      return o;
    };
    let nt = 0,
      nf = 0;
    for (const o of old) {
      scene.remove(o);
      if (o.isGroup) put(kinds[nt++ % 4], o.position.x, o.position.z, 2.4 + rnd() * 1.6);
      else if (nf++ % 3 === 0) put(rnd() < 0.75 ? 'P_bush' : 'P_rock', o.position.x, o.position.z, 1 + rnd() * 0.6);
    }
  };
  /*
   * course themes on the TV. Sunny Park (the Blender trees) and Christmas Village (snow, gingerbread
   * house with a peppermint pinwheel, snowmen / peppermint / present bumpers, icy pond with penguins,
   * snowy village, falling snow). Art only: every hole shape, bumper circle, windmill clock and
   * collision is exactly the server's.
   */
  GA.X = { course: null, sc: {}, flakes: null };
  GA.ld2 = null;
  GA.load2 = T =>
    GA.ld2 ||
    (GA.ld2 = GA.load(T)
      .then(() => import('../c3d/vendor/clue3d/GLTFLoader.js'))
      .then(GL => {
        const ld = new GL.GLTFLoader();
        return Promise.all(
          ['falls', 'resort'].map(k =>
            ld.loadAsync('./art/golf/' + k + '.glb?v=7f').then(g => {
              GA.glb[k] = g.scene;
            }),
          ),
        );
      })
      .then(() => {
        GA.xok = true;
      })
      .catch(e => {
        console.warn('golfxmas', e);
        GA.xok = false;
      }));
  GA.xm = h => GA.xok && GA.glb.xmill && GA.glb.xprops && h && h.course === 'xmas';
  GA.pal = (h, map) =>
    (map ? !!h && h.course === 'xmas' : GA.xm(h))
      ? {
          rail: '#D9343F',
          cap: '#FFF8F1',
          sand: ['#FFFFFF', '190,215,245', '255,255,255'],
          map: {
            bg: '#e9f1fb',
            sand: '#ffffff',
            water: '#9fd8f5',
            rail: '#d9343f',
            bump: '#ffffff',
            house: 'rgba(194,122,62,.9)',
          },
        }
      : {
          rail: '#b5713a',
          cap: '#ffffff',
          sand: ['#ecd59a', '170,130,60', '255,250,220'],
          map: {
            bg: '#9fd88a',
            sand: '#ecd59a',
            water: '#3aa7e8',
            rail: '#b5713a',
            bump: '#ff5f6d',
            house: 'rgba(255,244,224,.85)',
          },
        };
  const xprop = name =>
    GA.dress(GA.glb.xprops.getObjectByName('R_' + name).clone(true), { soft: /drift|icelump/.test(name) }); // snow has no ink line: it melts into the ground
  // where the plain trees and flowers of the empty course stand: the real scenery takes their places
  GA.plainSpots = scene => {
    if (GA.X.old) return;
    GA.X.plain = scene.children.filter(o => o.userData.old);
    GA.X.old = GA.X.plain.map(o => [o.isGroup, o.position.x, o.position.z]);
  };
  // the park trees live in their own group so a course can swap its scenery; the group joins the scene when it is complete
  GA.parkSteps = function* (scene) {
    if (GA.X.sc.park) return;
    GA.plainSpots(scene);
    if (GA.setLaySteps) yield* GA.setLaySteps('park');
    const T = GA.T,
      P = GA.glb.park,
      grp = new T.Group();
    const rnd = L.randomFrom(23),
      kinds = ['P_tree_round', 'P_tree_pine', 'P_tree_round', 'P_tree_blossom'];
    const put = (name, x, z, s) => {
      if (GA.free && !GA.free(x, z, 1)) return null;
      const o = GA.dress(P.getObjectByName(name).clone(true));
      o.position.set(x, -0.09, z);
      o.scale.setScalar(s);
      o.rotation.y = rnd() * 6.28;
      grp.add(o);
      return o;
    };
    let nt = 0,
      nf = 0;
    for (const [isTree, x, z] of GA.X.old) {
      if (isTree) {
        const k = kinds[nt++ % 4];
        put(k, x, z, (k === 'P_tree_pine' ? 3.6 : 3.1) + rnd() * 1.4);
      } else if (nf++ % 5 === 0) put(rnd() < 0.75 ? 'P_bush' : 'P_rock', x, z, 1.9 + rnd() * 0.8);
      yield;
    }
    if (GA.groundSteps) yield* GA.groundSteps(grp, false);
    yield* GA.backdropSteps(grp, false);
    GA.X.sc.park = grp;
    scene.add(grp);
  };
  GA.park = scene => allAtOnce(GA.parkSteps(scene));
  // what every course needs: the grass, and the scene's own sky, mist and light to go back to
  GA.meadow = scene => {
    GA.plainSpots(scene);
    if (!GA.X.plain) return;
    scene.remove(...GA.X.plain);
    GA.X.plain = null;
    scene.traverse(o => {
      if (o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.width === 120) GA.X.ground = o;
    });
    if (GA.X.ground && GA.canvasT) {
      const gt = GA.canvasT(
        512,
        512,
        (x, w, h) => {
          x.fillStyle = '#86C96C';
          x.fillRect(0, 0, w, h);
          for (let i = 0; i < 60; i++) {
            const cx = Math.random() * w,
              cy = Math.random() * h,
              r = 30 + Math.random() * 70,
              g = x.createRadialGradient(cx, cy, 0, cx, cy, r),
              c = ['120,190,95', '104,176,84', '150,210,110', '96,168,80'][i % 4];
            g.addColorStop(0, `rgba(${c},.55)`);
            g.addColorStop(1, `rgba(${c},0)`);
            x.fillStyle = g;
            for (const ox of [-w, 0, w])
              for (const oy of [-h, 0, h]) {
                x.save();
                x.translate(ox, oy);
                x.beginPath();
                x.arc(cx, cy, r, 0, 7);
                x.fill();
                x.restore();
              }
          }
          for (let i = 0; i < 5000; i++) {
            x.strokeStyle = ['rgba(70,140,60,.35)', 'rgba(170,225,130,.35)', 'rgba(90,160,70,.3)'][i % 3];
            x.lineWidth = 1;
            const px = Math.random() * w,
              py = Math.random() * h;
            x.beginPath();
            x.moveTo(px, py);
            x.lineTo(px + (Math.random() - 0.5) * 3, py - 3 - Math.random() * 5);
            x.stroke();
          }
        },
        true,
      );
      gt.repeat.set(30, 30);
      GA.X.grassT = gt;
      GA.X.ground.material.map = gt;
      GA.X.ground.material.color?.set('#ffffff');
      GA.X.ground.material.needsUpdate = true;
    }
    GA.X.bg0 = scene.background;
    GA.X.fog0 = scene.fog.color.clone();
    scene.traverse(o => {
      if (o.isHemisphereLight) GA.X.hemi = o;
    });
  };
  // backdrop: rolling hills on the horizon + a second, farther ring of scenery so the TV never shows empty ground
  GA.backdrop = (grp, xm) => allAtOnce(GA.backdropSteps(grp, xm));
  GA.backdropSteps = function* (grp, xm) {
    const T = GA.T;
    const rnd = L.randomFrom(xm ? 77 : 55);
    const hillM = [0, 1, 2].map(
        k =>
          new T.MeshLambertMaterial({
            color: xm ? ['#F4F8FF', '#E8F0FC', '#FFFFFF'][k] : ['#79C25E', '#6AB653', '#8ACB6B'][k],
            fog: true,
          }),
      ),
      sg = new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + rnd() * 0.2,
        d = 42 + rnd() * 16,
        m = new T.Mesh(sg, hillM[i % 3]);
      m.scale.set(10 + rnd() * 9, 4 + rnd() * 6, 8 + rnd() * 6);
      m.position.set(Math.cos(a) * d, -0.6, -4 + Math.sin(a) * d);
      m.rotation.y = rnd() * 6;
      grp.add(m);
    }
    const put = (src, name, x, z, s, ry) => {
      if (GA.free && !GA.free(x, z, 1)) return null;
      const o = src(name);
      o.position.set(x, -0.09, z);
      o.scale.setScalar(s);
      o.rotation.y = ry != null ? ry : rnd() * 6.28;
      grp.add(o);
      return o;
    };
    const P = n => GA.dress(GA.glb.park.getObjectByName(n).clone(true)),
      X = n => xprop(n);
    for (let i = 0; i < 70; i++) {
      yield;
      const a = rnd() * Math.PI * 2,
        d = 14 + rnd() * 20,
        x = Math.cos(a) * d,
        z = -4 + Math.sin(a) * d,
        face = Math.atan2(-x, -(z + 4));
      if (xm) {
        const r = rnd();
        if (r < 0.55) put(X, 'X_pine', x, z, 2.6 + rnd() * 2.2);
        else if (r < 0.75) put(X, 'X_cottage', x, z, 4.8 + rnd() * 1.4, face);
        else if (r < 0.85) put(X, 'X_lamp', x, z, 2.6, face);
        else put(X, 'X_drift', x, z, 2 + rnd() * 2);
      } else {
        const r = rnd();
        put(
          P,
          r < 0.4 ? 'P_tree_round' : r < 0.7 ? 'P_tree_pine' : r < 0.85 ? 'P_tree_blossom' : 'P_bush',
          x,
          z,
          r < 0.85 ? 3.2 + rnd() * 1.8 : 2.2 + rnd(),
        );
      }
    }
    if (xm) {
      const big = put(X, 'X_pine', 0, -30, 11, 0);
      if (big) big.userData.landmark = 1;
    } // the village Christmas tree behind the course
  };
  GA.village = scene => {
    if (GA.X.sc.xmas) return GA.X.sc.xmas;
    if (GA.setLay) GA.setLay('xmas');
    const T = GA.T,
      grp = new T.Group();
    GA.X.sc.xmas = grp;
    scene.add(grp);
    const rnd = L.randomFrom(41);
    const put = (name, x, z, s, ry) => {
      if (GA.free && !GA.free(x, z, 1)) return null;
      const o = xprop(name);
      o.position.set(x, -0.09, z);
      o.scale.setScalar(s);
      o.rotation.y = ry != null ? ry : rnd() * 6.28;
      grp.add(o);
      return o;
    };
    // the same ring of spots the park trees use: pines all round, a street of cottages with lamps, candy canes, gifts, drifts
    (GA.X.old || []).forEach(([isTree, x, z], i) => {
      if (!isTree && Math.hypot(x, z + 4) < 6.2) return; // keep the near ring clear of the courses (Frozen Pond reaches x -3.4)
      const face = Math.atan2(-x, -(z + 4)); // turn houses toward the course
      if (isTree) {
        if (i % 4 === 1) put('X_cottage', x, z, 4.4 + rnd() * 1.0, face);
        else put('X_pine', x, z, 2.2 + rnd() * 1.5);
      } else if (i % 6 === 0) put('X_drift', x, z, 1.4 + rnd() * 1.2);
      else if (i % 6 === 2) put('X_cane', x, z, 1.35 + rnd() * 0.35);
      else if (i % 6 === 4) put('X_gifts', x, z, 1.6 + rnd() * 0.6);
      else if (i % 6 === 5 && i % 12 === 5) put('X_lamp', x, z, 2.6, face);
    });
    if (GA.grounds) GA.grounds(grp, true);
    GA.backdrop(grp, true);
    // falling snow round the course
    const N = 1400,
      pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (rnd() - 0.5) * 16;
      pos[i * 3 + 1] = rnd() * 7;
      pos[i * 3 + 2] = -4 + (rnd() - 0.5) * 16;
    }
    const gq = new T.BufferGeometry();
    gq.setAttribute('position', new T.BufferAttribute(pos, 3));
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const x = cv.getContext('2d'),
      gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.55, 'rgba(255,255,255,.9)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 32, 32);
    const tx = new T.CanvasTexture(cv);
    const fl = new T.Points(
      gq,
      new T.PointsMaterial({ size: 0.045, map: tx, transparent: true, depthWrite: false, fog: true }),
    );
    grp.add(fl);
    GA.X.flakes = fl;
    return grp;
  };

  // Mini Golf: windmill, bumpers and ice
  GA.scene = (scene, h) => {
    const T = GA.T,
      xm = GA.xm(h),
      key = xm ? 'xmas' : 'park';
    if (GA.X.course === key) return;
    GA.X.course = key;
    if (xm) GA.village(scene);
    else GA.park(scene);
    if (GA.X.sc.park) GA.X.sc.park.visible = !xm;
    if (GA.X.sc.xmas) GA.X.sc.xmas.visible = xm;
    if (!GA.X.bgX) {
      const C = K.canvasTex;
      GA.X.bgX = C(T, 4, 256, (x, w, hh) => {
        const g = x.createLinearGradient(0, 0, 0, hh);
        g.addColorStop(0, '#6f9fe6');
        g.addColorStop(0.55, '#bcd3f7');
        g.addColorStop(1, '#fbeef6');
        x.fillStyle = g;
        x.fillRect(0, 0, w, hh);
      });
      GA.X.snowT = C(
        T,
        256,
        256,
        (x, w, hh) => {
          x.fillStyle = '#f4f8ff';
          x.fillRect(0, 0, w, hh);
          for (let i = 0; i < 900; i++) {
            x.fillStyle = `rgba(${Math.random() < 0.6 ? '170,195,235' : '255,255,255'},.35)`;
            x.beginPath();
            x.arc(Math.random() * w, Math.random() * hh, 1 + Math.random() * 2.5, 0, 7);
            x.fill();
          }
        },
        true,
      );
      GA.X.snowT.repeat.set(40, 40);
    }
    const gnd = GA.X.ground;
    if (gnd) {
      if (!GA.X.grassT) GA.X.grassT = gnd.material.map;
      gnd.material.map = xm ? GA.X.snowT : GA.X.grassT;
      gnd.material.needsUpdate = true;
    }
    scene.background = xm ? GA.X.bgX : GA.X.bg0;
    scene.fog.color.set(xm ? '#e4ecfa' : GA.X.fog0);
    scene.fog.near = 26;
    scene.fog.far = 95;
    if (GA.X.hemi) GA.X.hemi.groundColor.set(xm ? '#c9d6ee' : '#4a7a3a');
  };
  GA.mill = (h, g) => {
    const m = h.mill,
      root = GA.dress((GA.xm(h) ? GA.glb.xmill : GA.glb.windmill).clone(true)),
      sails = root.getObjectByName('SAILS');
    root.position.set((m.g0 + m.g1) / 2, height(h, 0, m.y), -m.y);
    g.add(root);
    W.mill = { hub: sails, w: m.w }; // turns on the server's clock exactly like before
  };
  GA.inMill = (h, a, b) => {
    const m = h.mill;
    return [a, b].every(p => p[1] >= m.y - 0.01 && p[1] <= m.y + 0.71 && Math.abs(p[0] - (m.g0 + m.g1) / 2) <= 0.76);
  };
  // Christmas bumpers: big ones are snowmen, small ones peppermints and round presents (each exactly the bumper circle)
  GA.xbump = (h, g, x, y, r, i) => {
    const kind = r >= 0.12 ? 'B_snowman' : i % 2 ? 'B_present' : 'B_mint',
      o = xprop(kind);
    o.position.set(x, height(h, x, y), -y);
    o.scale.setScalar(r);
    o.rotation.y = kind === 'B_snowman' ? 0 : i * 1.3;
    g.add(o); // snowmen face the tee camera
  };
  // icy pond: dark open water in the middle, ice shelf round it, snow lumps on the open sides, floes and sliding penguins
  GA.ice = (h, g) => {
    const T = GA.T,
      fx = h.felt.flatMap(r => [r.x0, r.x1]),
      fy = h.felt.flatMap(r => [r.y0, r.y1]);
    const FX0 = Math.min(...fx),
      FX1 = Math.max(...fx),
      FY0 = Math.min(...fy),
      FY1 = Math.max(...fy);
    const rnd = L.randomFrom(9);
    for (const r of h.water || []) {
      const w = r.x1 - r.x0,
        l = r.y1 - r.y0,
        cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2,
        y0 = height(h, cx, cy),
        rad = Math.min(0.16, w * 0.22, l * 0.22);
      const grp = new T.Group();
      grp.position.set(cx, y0, -cy);
      g.add(grp);
      const sheet = (ww, ll, rr, col, y) => {
        const m = new T.Mesh(new T.ShapeGeometry(rrect(T, ww, ll, rr), 10), GA.toon(col, 'g'));
        m.rotation.x = -Math.PI / 2;
        m.position.y = y;
        m.receiveShadow = true;
        grp.add(m);
        return m;
      };
      sheet(w, l, rad, '#BFE6FA', 0.005);
      sheet(Math.max(0.05, w - 0.16), Math.max(0.05, l - 0.14), Math.max(0.02, rad * 0.8), '#8FD0F2', 0.006);
      sheet(Math.max(0.04, w - 0.42), Math.max(0.04, l - 0.36), Math.max(0.02, rad * 0.6), '#2C7FB8', 0.007);
      const onRail = (a, b, c, d) =>
        (a === c && (Math.abs(a - FX0) < 0.03 || Math.abs(a - FX1) < 0.03)) ||
        (b === d && (Math.abs(b - FY0) < 0.03 || Math.abs(b - FY1) < 0.03));
      const rim = new T.Group(),
        sides = [
          [r.x0, r.y0, r.x1, r.y0],
          [r.x1, r.y0, r.x1, r.y1],
          [r.x1, r.y1, r.x0, r.y1],
          [r.x0, r.y1, r.x0, r.y0],
        ];
      for (const [a, b, c, d] of sides) {
        if (onRail(a, b, c, d)) continue;
        const L2 = Math.hypot(c - a, d - b),
          n = Math.max(2, Math.round(L2 / 0.12)),
          ang = Math.atan2(-(d - b), c - a);
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n,
            o = xprop('icelump');
          o.position.set(a + (c - a) * t - cx, 0.004, -(b + (d - b) * t - cy));
          o.rotation.y = ang + rnd();
          o.scale.set((L2 / n / 0.12) * (0.9 + rnd() * 0.3), 0.6 + rnd() * 0.5, 1);
          rim.add(o);
        }
      }
      grp.add(rim);
      const big = w * l > 0.5,
        nF = big ? 4 : 2;
      if (0)
        for (let i = 0; i < nF; i++) {
          const a = (i / nF) * Math.PI * 2 + 0.7,
            o = xprop('floe');
          o.position.set(Math.cos(a) * (w / 2 - 0.14), 0.006, -Math.sin(a) * (l / 2 - 0.12));
          o.rotation.y = rnd() * 6;
          o.scale.setScalar(0.7 + rnd() * 0.5);
          grp.add(o);
        }
      const sc = big ? 1.6 : 1.15,
        pen = [xprop('peng'), xprop('pengbaby'), xprop('pengbaby')];
      pen[0].scale.setScalar(sc);
      pen[1].scale.setScalar(sc * 0.62);
      pen[2].scale.setScalar(sc * 0.58);
      pen.forEach(p => grp.add(p));
      GA.anim.push({ ducks: pen, w, l, ph: rnd() * 6, peng: 1 });
    }
  };

  // Mini Golf: snow drifts, reflections, glow and sparkle
  // snow drift (the sand rectangle on Christmas holes): soft white sheet with snow lumps along its open sides
  GA.drift = (h, g, r) => {
    const T = GA.T,
      w = r.x1 - r.x0,
      l = r.y1 - r.y0,
      cx = (r.x0 + r.x1) / 2,
      cy = (r.y0 + r.y1) / 2,
      grp = new T.Group();
    grp.position.set(cx, height(h, cx, cy), -cy);
    g.add(grp);
    const rad = Math.min(0.12, w * 0.25, l * 0.25),
      m = new T.Mesh(new T.ShapeGeometry(rrect(T, w, l, rad), 10), GA.toon('#F7FAFF', ''));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.004;
    m.receiveShadow = true;
    grp.add(m);
    const m2 = new T.Mesh(
      new T.ShapeGeometry(rrect(T, Math.max(0.05, w - 0.12), Math.max(0.05, l - 0.12), rad * 0.7), 10),
      GA.toon('#E6EEFB', ''),
    );
    m2.rotation.x = -Math.PI / 2;
    m2.position.y = 0.005;
    grp.add(m2);
    const rnd = L.randomFrom(5),
      n = Math.max(3, Math.round((w + l) / 0.16));
    for (let i = 0; i < n; i++) {
      const o = xprop('icelump'),
        a = rnd() * 6.28,
        q = 0.25 + rnd() * 0.5;
      o.position.set(((Math.cos(a) * w) / 2) * q, 0.004, ((Math.sin(a) * l) / 2) * q);
      o.scale.set(0.8 + rnd() * 0.6, 0.5 + rnd() * 0.5, 0.8 + rnd() * 0.6);
      o.rotation.y = rnd() * 6;
      grp.add(o);
    }
  };
  // Christmas trim round each hole (outside the rails only, never on the felt): snow banks hugging the rails, candy canes on the corners
  GA.xdecor = (h, g) => {
    const inF = (x, y) => h.felt.some(r => x > r.x0 - 0.01 && x < r.x1 + 0.01 && y > r.y0 - 0.01 && y < r.y1 + 0.01);
    const rnd = L.randomFrom(13);
    for (const Lp of h.loops || [])
      for (let i = 0; i < Lp.length; i++) {
        const a = Lp[i],
          b = Lp[(i + 1) % Lp.length],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          L2 = Math.hypot(dx, dy);
        if (L2 < 0.05) continue;
        let nx = dy / L2,
          ny = -dx / L2;
        const mx = (a[0] + b[0]) / 2,
          my = (a[1] + b[1]) / 2;
        if (inF(mx + nx * 0.1, my + ny * 0.1)) {
          nx = -nx;
          ny = -ny;
        }
        const n = Math.max(1, Math.floor(L2 / 1.5));
        for (let k = 0; k < n; k++) {
          const t = (k + 0.3 + rnd() * 0.4) / n,
            x = a[0] + dx * t + nx * (0.2 + rnd() * 0.08),
            y = a[1] + dy * t + ny * (0.17 + rnd() * 0.05);
          if (inF(x, y)) continue;
          const o = xprop('X_drift');
          o.position.set(x, -0.07, -y);
          const sc = 0.45 + rnd() * 0.2;
          o.scale.set(sc * 1.6, sc, sc);
          o.rotation.y = Math.atan2(dy, dx);
          g.add(o);
        } // snow piled against the rail
        // a candy cane on the outside of each corner
        const c = a,
          p = Lp[(i + Lp.length - 1) % Lp.length],
          ox = (c[0] - p[0]) / (Math.hypot(c[0] - p[0], c[1] - p[1]) || 1) - dx / L2,
          oy = (c[1] - p[1]) / (Math.hypot(c[0] - p[0], c[1] - p[1]) || 1) - dy / L2,
          ol = Math.hypot(ox, oy) || 1;
        const cx = c[0] + (ox / ol) * 0.12,
          cy = c[1] + (oy / ol) * 0.12;
        if (!inF(cx, cy) && i % 2 === 0) {
          const o = xprop('X_cane');
          o.position.set(cx, -0.04, -cy);
          o.scale.setScalar(1.15);
          o.rotation.y = rnd() * 6.28;
          g.add(o);
        }
      }
  };
  const tick0 = GA.tick;
  GA.tick = t => {
    tick0(t);
    for (const a of GA.anim)
      if (a.peng)
        a.ducks.forEach((d, i) => {
          d.rotation.z = 0;
          d.rotation.x = Math.sin(t * 5 + i) * 0.06;
          d.position.y = 0.004 + Math.abs(Math.sin(t * 5 + i)) * 0.004;
        });
    const f = GA.X.flakes;
    if (f && f.visible !== false && GA.X.course === 'xmas') {
      const p = f.geometry.attributes.position,
        A = p.array;
      for (let i = 0; i < A.length; i += 3) {
        A[i + 1] -= 0.006 + (i % 7) * 0.0006;
        A[i] += Math.sin(t + i) * 0.0015;
        if (A[i + 1] < -0.1) A[i + 1] = 7;
      }
      p.needsUpdate = true;
      if (W && W.camL) {
        f.position.x = W.camL.x;
        f.position.z = W.camL.z + 4;
      }
    }
  };
  /*
   * real light instead of painted light. Lit Physical materials (roughness ~.4, clear coat on glossy
   * parts, emissive glow parts), a studio environment map so gloss has something to reflect, contact
   * shadows from the sun, per-part vertical gradient (top x1.1, bottom x.84) and a thinner outline in
   * a deep shade of each part's own colour instead of one dark ink.
   */
  GA.prem = { mats: {}, ink: {}, env: null };
  GA.PX = 1.9;
  GA.envFor = (R, scene) => {
    // studio reflections for OUR pieces only (felt, grass and snow keep the scene's own light)
    if (GA.prem.env || GA.prem.envL) return;
    GA.prem.envL = 1;
    import('./vendor/clue3d/RoomEnvironment.js')
      .then(M => {
        const T = GA.T,
          pm = new T.PMREMGenerator(R);
        GA.prem.env = pm.fromScene(new M.RoomEnvironment(), 0.04).texture;
        pm.dispose();
        for (const k in GA.prem.mats)
          if (!GA.prem.mats[k].isMeshLambertMaterial) {
            GA.prem.mats[k].envMap = GA.prem.env;
            GA.prem.mats[k].needsUpdate = true;
          }
      })
      .catch(() => {});
  };
  GA.toon = (hex, fl, vc) => {
    const T = GA.T,
      k = hex + '|' + fl + '|' + (vc ? 1 : 0);
    if (GA.prem.mats[k]) return GA.prem.mats[k];
    const gl = fl.includes('g'),
      glow = fl.includes('e'),
      wood = fl.includes('w'),
      matte = fl.includes('m');
    const m = matte
      ? new T.MeshLambertMaterial({ color: new T.Color(hex), vertexColors: !!vc })
      : new T.MeshPhysicalMaterial({
          color: new T.Color(hex),
          roughness: wood ? 0.62 : gl ? 0.34 : 0.44,
          metalness: 0,
          clearcoat: gl ? 0.55 : wood ? 0 : 0.22,
          clearcoatRoughness: 0.08,
          specularIntensity: 0.32 / 0.5,
          envMapIntensity: gl ? 0.4 : 0.22,
          vertexColors: !!vc,
        });
    if (glow) {
      m.emissive = new T.Color(hex);
      m.emissiveIntensity = 0.85;
    }
    if (GA.prem.env && !matte) m.envMap = GA.prem.env;
    return (GA.prem.mats[k] = m);
  };
  GA.inkFor = hex => {
    const T = GA.T;
    if (GA.prem.ink[hex]) return GA.prem.ink[hex];
    const c = new T.Color(hex),
      hsl = {};
    c.getHSL(hsl);
    const ink = new T.Color().setHSL((hsl.h + 0.985) % 1, Math.min(1, hsl.s * 1.1 + 0.15), Math.max(0.07, hsl.l * 0.3));
    if (hsl.s < 0.12 && hsl.l > 0.8) ink.setHSL(0.62, 0.3, 0.66); // whites/snow: soft blue-grey line, never a dark scribble // whites keep a soft lavender line, never black
    const m = new T.MeshBasicMaterial({ color: ink, side: T.BackSide, fog: true });
    GA.inkM();
    m.onBeforeCompile = GA._ink.onBeforeCompile;
    m.customProgramCacheKey = () => 'gaink';
    return (GA.prem.ink[hex] = m);
  };
  GA.grad = geo => {
    // per-part vertical gradient baked as vertex colours
    if (geo.attributes.color) return;
    geo.computeBoundingBox();
    const b = geo.boundingBox,
      y0 = b.min.y,
      dy = Math.max(1e-4, b.max.y - y0),
      p = geo.attributes.position,
      c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) - y0) / dy,
        v = 0.84 + (1.1 - 0.84) * t;
      c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v;
    }
    geo.setAttribute('color', new GA.T.BufferAttribute(c, 3));
  };
  GA.dress = (root, opt) => {
    const T = GA.T,
      add = [];
    root.traverse(o => {
      if (!o.isMesh || o.userData.ink) return;
      const nmz = o.name + ' ' + (o.parent ? o.parent.name : ''),
        thin = /(^|\s)(canvas|capshingle|roofbase|gables)/.test(nmz);
      const nm = (o.material && o.material.name) || '';
      let hex = null;
      if (nm.startsWith('k|')) {
        const p = nm.split('|');
        hex = p[1];
        const c = new T.Color(hex),
          hs = {};
        c.getHSL(hs);
        const white = hs.s < 0.2 && hs.l > 0.85;
        if (!white) GA.grad(o.geometry);
        o.material = GA.toon(p[1], (p[2] || '') + (opt && opt.soft ? 'm' : ''), white ? 0 : 1);
      } // whites stay white (bar rule 5): no bottom darkening
      o.castShadow = !(opt && opt.noShadow);
      o.receiveShadow = true;
      if (thin || (opt && opt.soft)) return;
      let hg = GA.hull.get(o.geometry);
      if (!hg) {
        hg = GA.weld(o.geometry);
        hg.computeVertexNormals();
        GA.hull.set(o.geometry, hg);
      }
      const h = new T.Mesh(hg, GA.inkFor(hex || '#3a2a30'));
      h.userData.ink = 1;
      h.renderOrder = -1;
      h.castShadow = false;
      add.push([o, h]);
    });
    for (const [o, h] of add) o.add(h);
    return root;
  };
  /*
   * golfprem2: hand-finished trim on every hole, both themes. Christmas: twinkling string lights on a
   * sagging wire along the outside of every rail, a red tee mat with white trim and a gold star, a
   * gold cup ring, a gold star on the flag pole, glints sparkling on the snow. Sunny Park: flower
   * borders along the outside of the rails, butterflies, a cream tee mat with green trim, gold cup
   * ring and pole ball. Art only: nothing here touches the felt edges, the server's collision or the
   * camera.
   */
  GA.trimA = null;
  GA.glowTex = () => {
    if (GA._glow) return GA._glow;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const x = cv.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,.75)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return (GA._glow = new GA.T.CanvasTexture(cv));
  };
  GA.sparkTex = () => {
    if (GA._spark) return GA._spark;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const x = cv.getContext('2d');
    x.translate(32, 32);
    x.fillStyle = '#fff';
    for (const [a, l, w] of [
      [0, 30, 3],
      [Math.PI / 2, 30, 3],
      [Math.PI / 4, 14, 2],
      [-Math.PI / 4, 14, 2],
    ]) {
      x.save();
      x.rotate(a);
      x.beginPath();
      x.moveTo(-l, 0);
      x.quadraticCurveTo(0, -w, l, 0);
      x.quadraticCurveTo(0, w, -l, 0);
      x.fill();
      x.restore();
    }
    const gr = x.createRadialGradient(0, 0, 0, 0, 0, 10);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(-10, -10, 20, 20);
    return (GA._spark = new GA.T.CanvasTexture(cv));
  };
  GA.star = (r0, r1, d) => {
    const T = GA.T,
      s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? r1 : r0;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new T.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: d * 0.5,
      bevelSize: r1 * 0.25,
      bevelSegments: 2,
    });
    g.translate(0, 0, -d / 2);
    return g;
  };

  // string lights: a dark wire that sags between little hooks on the rail, bulbs hanging off it
  function stringLights(h, g, { T, xm, A, inF, rnd, segs, gold }) {
    if (xm) {
      // string lights: a dark wire that sags between little hooks on the outside face of the rail, bulbs hanging off it
      const COLS = ['#FF3B4E', '#3BD16F', '#FFC83D', '#4AA3FF', '#FF8FD8'],
        wireM = new T.MeshStandardMaterial({ color: '#1F3B2A', roughness: 0.7 });
      const bulbG = new T.SphereGeometry(0.015, 10, 8);
      bulbG.scale(1, 1.45, 1);
      const pts = COLS.map(() => []);
      let ci = 0;
      for (const s of segs) {
        const ox = s.nx * 0.045,
          oy = s.ny * 0.045,
          nSpan = Math.max(1, Math.round(s.L2 / 0.34)),
          path = [];
        for (let k = 0; k <= nSpan * 6; k++) {
          const t = k / (nSpan * 6),
            x = s.a[0] + s.dx * t + ox,
            y = s.a[1] + s.dy * t + oy,
            u = (t * nSpan) % 1,
            sag = Math.sin(u * Math.PI) * 0.045;
          path.push(new T.Vector3(x, height(h, x - ox, y - oy) + 0.17 - sag, -y));
          if (k % 6 === 0) {
            const pz = height(h, x - ox, y - oy),
              po = new T.Mesh(new T.CylinderGeometry(0.006, 0.007, 0.18, 6), wireM);
            po.position.set(x, pz + 0.085, -y);
            g.add(po);
            const kn = new T.Mesh(new T.SphereGeometry(0.012, 8, 6), gold);
            kn.position.set(x, pz + 0.178, -y);
            g.add(kn);
          }
          if (k % 2 === 1 && k < nSpan * 6) {
            pts[ci % COLS.length].push(
              new T.Vector3(x + s.nx * 0.004, height(h, x - ox, y - oy) + 0.17 - sag - 0.018, -(y + s.ny * 0.004)),
            );
            ci++;
          }
        }
        if (path.length > 2) {
          const tube = new T.Mesh(
            new T.TubeGeometry(new T.CatmullRomCurve3(path), path.length * 2, 0.0028, 5, false),
            wireM,
          );
          g.add(tube);
        }
      }
      COLS.forEach((c, k) => {
        const P = pts[k];
        if (!P.length) return;
        const m = new T.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: 1.2,
            roughness: 0.25,
            metalness: 0,
          }),
          im = new T.InstancedMesh(bulbG, m, P.length),
          M4 = new T.Matrix4();
        P.forEach((p, i) => {
          M4.makeTranslation(p.x, p.y, p.z);
          im.setMatrixAt(i, M4);
        });
        g.add(im);
        const gg = new T.BufferGeometry().setFromPoints(P),
          gm = new T.PointsMaterial({
            color: c,
            size: 0.13,
            map: GA.glowTex(),
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            opacity: 0.8,
            fog: true,
          }),
          halo = new T.Points(gg, gm);
        g.add(halo);
        A.lights.push({ m, gm, ph: k * 1.37 });
      });
      // glints on the snow round the hole, a few at a time
      const fx = h.felt.flatMap(r => [r.x0, r.x1]),
        fy = h.felt.flatMap(r => [r.y0, r.y1]),
        X0 = Math.min(...fx) - 2.5,
        X1 = Math.max(...fx) + 2.5,
        Y0 = Math.min(...fy) - 1.5,
        Y1 = Math.max(...fy) + 2.5;
      for (let k = 0; k < 3; k++) {
        const P = [];
        for (let i = 0; i < 70; i++) {
          const x = X0 + rnd() * (X1 - X0),
            y = Y0 + rnd() * (Y1 - Y0);
          if (inF(x, y)) continue;
          P.push(new T.Vector3(x, height(h, x, y) + 0.012, -y));
        }
        const gm = new T.PointsMaterial({
          color: k === 1 ? '#CFE6FF' : '#FFFFFF',
          size: 0.06,
          map: GA.sparkTex(),
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          opacity: 0,
          fog: true,
        });
        g.add(new T.Points(new T.BufferGeometry().setFromPoints(P), gm));
        A.sparks.push({ gm, ph: k * 2.1 });
      }
    } else {
      // flower borders: little blooms on leafy tufts along the outside of the rails
      const leafG = new T.SphereGeometry(0.03, 8, 6);
      leafG.scale(1.3, 0.55, 1.1);
      const bloomG = new T.IcosahedronGeometry(0.016, 1);
      bloomG.scale(1, 0.6, 1);
      const L = [],
        B = [],
        C = ['#FF7BAC', '#FFFFFF', '#FFD93D', '#B48CFF', '#FF9F5A'];
      for (const s of segs) {
        const n = Math.max(2, Math.round(s.L2 / 0.1));
        for (let k = 0; k < n; k++) {
          const t = (k + 0.2 + rnd() * 0.6) / n,
            off = 0.07 + rnd() * 0.05,
            x = s.a[0] + s.dx * t + s.nx * off,
            y = s.a[1] + s.dy * t + s.ny * off;
          if (inF(x, y)) continue;
          const z = height(h, x, y);
          L.push([x, z + 0.008, -y, rnd() * 6]);
          if (rnd() < 0.8)
            B.push([
              x + (rnd() - 0.5) * 0.03,
              z + 0.028 + rnd() * 0.01,
              -y + (rnd() - 0.5) * 0.03,
              C[Math.floor(rnd() * C.length)],
            ]);
        }
      }
      const M4 = new T.Matrix4(),
        Q = new T.Quaternion(),
        S1 = new T.Vector3(1, 1, 1),
        V = new T.Vector3(),
        up = new T.Vector3(0, 1, 0);
      const lm = new T.InstancedMesh(leafG, GA.toon('#4FA84A', ''), L.length);
      L.forEach((p, i) => {
        Q.setFromAxisAngle(up, p[3]);
        M4.compose(V.set(p[0], p[1], p[2]), Q, S1);
        lm.setMatrixAt(i, M4);
      });
      lm.castShadow = true;
      g.add(lm);
      const bm = new T.InstancedMesh(bloomG, GA.toon('#FFFFFF', 'g'), B.length),
        col = new T.Color();
      B.forEach((p, i) => {
        M4.makeTranslation(p[0], p[1], p[2]);
        bm.setMatrixAt(i, M4);
        bm.setColorAt(i, col.set(p[3]));
      });
      g.add(bm);
      // butterflies drifting over the hole edges
      const wingG = new T.CircleGeometry(0.03, 12);
      wingG.scale(1, 0.75, 1);
      wingG.translate(0.028, 0, 0);
      for (let k = 0; k < 3 && segs.length; k++) {
        const s = segs[Math.floor(rnd() * segs.length)],
          c = ['#FF8FC8', '#FFD23D', '#8FC8FF'][k],
          wm = new T.MeshStandardMaterial({ color: c, roughness: 0.5, side: T.DoubleSide }),
          bf = new T.Group();
        const l = new T.Mesh(wingG, wm),
          r = new T.Mesh(wingG, wm);
        r.rotation.y = Math.PI;
        const body = new T.Mesh(
          new T.CapsuleGeometry(0.005, 0.03, 4, 8),
          new T.MeshStandardMaterial({ color: '#3a2a3a' }),
        );
        body.rotation.z = Math.PI / 2;
        const wl = new T.Group(),
          wr = new T.Group();
        wl.add(l);
        wr.add(r);
        bf.add(wl, wr, body);
        g.add(bf);
        A.flies.push({
          bf,
          wl,
          wr,
          x: s.a[0] + s.dx * 0.5 + s.nx * 0.25,
          y: s.a[1] + s.dy * 0.5 + s.ny * 0.25,
          z: height(h, s.a[0], s.a[1]) + 0.25,
          ph: rnd() * 6,
        });
      }
    }
  }
  // walks from the course path to the tee and on to the next hole, with flowers and benches
  function walksAndFlowers(h, g, { T, xm, inF, rnd, segs }) {
    if (!GA.HD) {
      // the course layout draws every walk and decoration itself
      // walks for the hole you play: in from the course path to the tee, out from beside the cup to the next hole
      const walks = [];
      if (GA.walkOn && GA.L) {
        const rT =
            h.felt.find(r => h.tee[0] >= r.x0 && h.tee[0] <= r.x1 && h.tee[1] >= r.y0 && h.tee[1] <= r.y1) || h.felt[0],
          rC =
            h.felt.find(r => h.cup[0] >= r.x0 && h.cup[0] <= r.x1 && h.cup[1] >= r.y0 && h.cup[1] <= r.y1) ||
            h.felt[h.felt.length - 1];
        const a0 = [rT.x0 - 0.14, -(h.tee[1] + 0.15)],
          a1 = [rT.x0 - 0.8, -(h.tee[1] - 0.1)],
          b0 = [rC.x1 + 0.14, -h.cup[1]],
          b1 = [rC.x1 + 0.8, -(h.cup[1] + 0.25)];
        const ok = (x, z) => !inF(x, -z),
          la = GA.nearLoop(a1[0] - 1.5, a1[1]),
          lb = GA.nearLoop(b1[0] + 1.5, b1[1]);
        if (ok(a1[0], a1[1]))
          walks.push(GA.walkOn(g, [la, [(la[0] + a1[0]) / 2, (la[1] + a1[1]) / 2 + 0.2], a1, a0], 1.0, xm));
        if (ok(b1[0], b1[1]))
          walks.push(GA.walkOn(g, [b0, b1, [(lb[0] + b1[0]) / 2, (lb[1] + b1[1]) / 2 - 0.2], lb], 1.0, xm));
      }
      const nearWalk = (x, y) => walks.some(P => P.some(p => Math.hypot(p.x - x, p.z + y) < 0.75));
      // landscaped beds round the hole like a real course: mulch beds (park) planted with bushes, rocks, little trees and palms
      // small pines and gifts in the snow at Christmas. Outside the rails only, never behind the tee where the camera stands.
      if (!xm) {
        if (!GA._mulch)
          GA._mulch = GA.canvasT
            ? GA.canvasT(
                128,
                128,
                (x, w, hh) => {
                  x.fillStyle = '#8A5B3A';
                  x.fillRect(0, 0, w, hh);
                  for (let i = 0; i < 500; i++) {
                    x.fillStyle = ['#7A4E31', '#9C6A45', '#6E452B', '#A87650'][i % 4];
                    x.fillRect(Math.random() * w, Math.random() * hh, 2 + Math.random() * 4, 1 + Math.random() * 2);
                  }
                },
                true,
              )
            : null;
        const bm = new T.MeshStandardMaterial({ color: '#ffffff', map: GA._mulch, roughness: 1 });
        for (const r of h.felt) {
          const e = 0.72,
            w = r.x1 - r.x0 + e * 2,
            l = r.y1 - r.y0 + e * 2,
            sh = new T.ShapeGeometry(rrect(T, w, l, 0.45), 8),
            uv = sh.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 0.8, uv.getY(i) * l * 0.8);
          const m = new T.Mesh(sh, bm);
          m.rotation.x = -Math.PI / 2;
          m.position.set((r.x0 + r.x1) / 2, -0.084, -(r.y0 + r.y1) / 2);
          m.receiveShadow = true;
          g.add(m);
        }
      }
      {
        const PK = n => GA.glb.park && GA.glb.park.getObjectByName(n),
          put = (o, x, y, sc) => {
            if (!o) return;
            const c = GA.dress(o.clone(true));
            c.position.set(x, -0.09, -y);
            c.scale.setScalar(sc);
            c.rotation.y = rnd() * 6.28;
            g.add(c);
          };
        for (const sg of segs) {
          const n = Math.max(1, Math.round(sg.L2 / 0.62));
          for (let k = 0; k < n; k++) {
            if (rnd() < 0.68) continue;
            const t = (k + 0.5) / n,
              o = 0.32 + rnd() * 0.38,
              x = sg.a[0] + sg.dx * t + sg.nx * o,
              y = sg.a[1] + sg.dy * t + sg.ny * o;
            if (inF(x, y) || h.felt.some(r => x > r.x0 - 0.22 && x < r.x1 + 0.22 && y > r.y0 - 0.22 && y < r.y1 + 0.22))
              continue;
            if (y < h.tee[1] + 0.1 && Math.abs(x - h.tee[0]) < 1.3) continue;
            if (nearWalk(x, y)) continue;
            const r = rnd();
            // real sizes (1 unit = 1 m, the putter is.85): bushes.6-.9 m, rocks.3-.4 m, little pines 1.1-1.4 m, gifts.35-.5 m
            if (xm) {
              if (r < 0.25) put(GA.glb.xprops.getObjectByName('R_X_gifts'), x, y, 1.4 + rnd() * 0.5);
              else put(GA.glb.xprops.getObjectByName('R_X_drift'), x, y, 0.7 + rnd() * 0.3);
            } else {
              if (r < 0.6) put(PK('P_bush'), x, y, 1.15 + rnd() * 0.4);
              else if (r < 0.82) put(PK('P_rock'), x, y, 1.3 + rnd() * 0.6);
              else put(PK('P_bush'), x, y, 1.1 + rnd() * 0.3);
            }
          }
        }
      }
      // fill the open ground round the hole like a landscaped course: planted islands with full-size trees, flower beds
      // lamp posts and benches (park); decorated pines with gifts, snowmen, candy canes, penguins and lamps (Christmas)
      if (GA.glb.park) {
        const PK = n => GA.glb.park.getObjectByName(n),
          XP = n => GA.glb.xprops && GA.glb.xprops.getObjectByName('R_' + n),
          FL = n => GA.glb.falls && GA.glb.falls.getObjectByName(n);
        const put = (o, x, y, sc, ry) => {
          if (!o) return null;
          const c = GA.dress(o.clone(true));
          c.position.set(x, -0.09, -y);
          c.scale.setScalar(sc);
          c.rotation.y = ry != null ? ry : rnd() * 6.28;
          g.add(c);
          return c;
        };
        const dF = (x, y) =>
          Math.min(...h.felt.map(r => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.y0 - y, 0, y - r.y1))));
        const fy0 = Math.min(...h.felt.map(r => r.y0)),
          fy1 = Math.max(...h.felt.map(r => r.y1)),
          spots = [];
        for (let i = 0; i < 900 && spots.length < 9; i++) {
          const x = -4.4 + rnd() * 8.8,
            y = fy0 - 2.3 + rnd() * (fy1 - fy0 + 5.5);
          if (-y > 2.2 || -y < -9.4) continue;
          const d = dF(x, y);
          if (d < 1.5) continue;
          if (y < h.tee[1] + 0.8 && Math.abs(x - h.tee[0]) < 2.4) continue;
          if (walks.some(P => P.some(p => Math.hypot(p.x - x, p.z + y) < 1.0))) continue;
          if (spots.some(s => Math.hypot(s[0] - x, s[1] - y) < 3.2)) continue;
          spots.push([x, y, d]);
        }
        const face = (x, y) => Math.atan2(h.tee[0] - x, -(h.tee[1] + (h.cup[1] - h.tee[1]) / 2) + y);
        if (!xm && !GA._mulchM && GA._mulch)
          GA._mulchM = new T.MeshStandardMaterial({ color: '#ffffff', map: GA._mulch, roughness: 1 });
        const bed = (x, y, r) => {
          if (!GA._mulchM) return;
          const m = new T.Mesh(new T.CircleGeometry(r, 28), GA._mulchM);
          m.rotation.x = -Math.PI / 2;
          m.position.set(x, -0.083, -y);
          m.scale.set(1, 0.8 + rnd() * 0.3, 1);
          m.receiveShadow = true;
          g.add(m);
        };
        const FLC = ['#FF7BAC', '#FFFFFF', '#FFD93D', '#B48CFF', '#FF9F5A', '#7FC8FF'];
        const flowers = (x, y, r, n) => {
          const fg = new T.IcosahedronGeometry(0.05, 1),
            fi = new T.InstancedMesh(fg, GA.toon('#FFFFFF', 'g'), n),
            M4 = new T.Matrix4(),
            col = new T.Color(),
            c0 = (rnd() * 6) | 0;
          for (let i = 0; i < n; i++) {
            const a = rnd() * 6.28,
              q = Math.sqrt(rnd()) * r;
            M4.makeTranslation(x + Math.cos(a) * q, -0.09 + 0.18 + rnd() * 0.14, -y + Math.sin(a) * q);
            fi.setMatrixAt(i, M4);
            fi.setColorAt(i, col.set(FLC[(c0 + (i % 2)) % FLC.length]));
          }
          fi.castShadow = true;
          g.add(fi);
          const lg = new T.CylinderGeometry(0.012, 0.016, 0.26, 5),
            li = new T.InstancedMesh(lg, GA.toon('#3E9A3E', ''), n);
          for (let i = 0; i < n; i++) {
            fi.getMatrixAt(i, M4);
            M4.elements[13] = -0.09 + 0.13;
            li.setMatrixAt(i, M4);
          }
          g.add(li);
        };
        spots.forEach(([x, y, d], k) => {
          let r = rnd();
          const low = y > h.cup[1] - 0.5 && y < h.cup[1] + 3.2 && Math.abs(x - h.cup[0]) < 1.6;
          if (low) {
            d = 0;
            r = xm ? 0.9 + rnd() * 0.1 : 0.62 + rnd() * 0.15;
          } // nothing tall right behind the flag
          if (xm) {
            if (d > 2.1 && r < 0.55) {
              put(XP('X_pine'), x, y, 1.7 + rnd() * 0.9);
              for (let i = 0; i < 2 + ((rnd() * 2) | 0); i++) {
                const a = rnd() * 6.28;
                put(XP('X_gifts'), x + Math.cos(a) * 0.85, y + Math.sin(a) * 0.85, 1.4 + rnd() * 0.6);
              }
              put(XP('X_drift'), x + 0.7, y - 0.5, 1.2);
            } else if (r < 0.3) {
              put(XP('B_snowman'), x, y, 0.46 + rnd() * 0.06, face(x, y));
              put(XP('X_drift'), x, y, 1.3);
            } else if (r < 0.55) {
              put(XP('X_cane'), x - 0.25, y, 1.35 + rnd() * 0.3);
              put(XP('X_cane'), x + 0.25, y + 0.1, 1.2 + rnd() * 0.3);
              put(XP('X_gifts'), x, y - 0.3, 1.6);
            } else if (r < 0.72) {
              put(XP('peng'), x, y, 2.6, face(x, y));
              put(XP('pengbaby'), x + 0.3, y + 0.15, 2.2, face(x, y));
              put(XP('X_drift'), x, y, 1.1);
            } else if (r < 0.86) {
              put(XP('X_lamp'), x, y, 2.6, face(x, y));
              put(XP('X_drift'), x, y, 0.9);
            } else {
              if (low) put(XP('X_drift'), x, y, 1.2);
              else put(XP('X_pine'), x, y, 1.0 + rnd() * 0.3);
              put(XP('X_gifts'), x + 0.5, y, 1.5);
            }
          } else {
            if (d > 2.1 && r < 0.6) {
              const kind = r < 0.2 ? 'P_tree_round' : r < 0.35 ? 'P_tree_blossom' : r < 0.45 ? 'P_tree_pine' : 'palm';
              bed(x, y, 1.15);
              if (kind === 'palm') put(FL('R_J_palm'), x, y, 2.3 + rnd() * 0.8);
              else put(PK(kind), x, y, kind === 'P_tree_pine' ? 3.3 + rnd() * 1.2 : 3.0 + rnd() * 1.1);
              for (let i = 0; i < 3; i++) {
                const a = k + i * 2.1,
                  q = 0.75 + rnd() * 0.2;
                put(
                  PK(i === 2 ? 'P_rock' : 'P_bush'),
                  x + Math.cos(a) * q,
                  y + Math.sin(a) * q,
                  i === 2 ? 1.6 : 1.6 + rnd() * 0.6,
                );
              }
            } else if (r < 0.78) {
              bed(x, y, 0.8);
              flowers(x, y, 0.6, 26);
              put(PK('P_rock'), x + 0.35, y - 0.3, 1.8);
              put(PK('P_bush'), x - 0.4, y + 0.25, 1.7);
            } else if (r < 0.9 && GA.lampPost) {
              const o = GA.lampPost(false);
              o.position.set(x, -0.09, -y);
              g.add(o);
              put(PK('P_bush'), x + 0.45, y, 1.6);
            } else if (GA.bench) {
              const b = GA.bench(false);
              b.position.set(x, -0.09, -y);
              b.rotation.y = face(x, y);
              g.add(b);
              put(PK('P_bush'), x + 0.9, y, 1.8);
              put(PK('P_bush'), x - 0.9, y, 1.8);
            }
          }
        });
      }
    }
  }
  // Mini Golf: rails, stones, lights and flags round one hole
  GA.trim = (h, g) => {
    const T = GA.T,
      xm = GA.xm(h),
      A = { lights: [], sparks: [], flies: [], t0: 0 };
    GA.trimA = A;
    const inF = (x, y) => h.felt.some(r => x > r.x0 - 0.01 && x < r.x1 + 0.01 && y > r.y0 - 0.01 && y < r.y1 + 0.01);
    const rnd = L.randomFrom(31);
    // outer side of every rail segment (same test as the snow banks)
    const segs = [];
    for (const Lp of h.loops || [])
      for (let i = 0; i < Lp.length; i++) {
        const a = Lp[i],
          b = Lp[(i + 1) % Lp.length],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          L2 = Math.hypot(dx, dy);
        if (L2 < 0.05) continue;
        let nx = dy / L2,
          ny = -dx / L2;
        const mx = (a[0] + b[0]) / 2,
          my = (a[1] + b[1]) / 2;
        if (inF(mx + nx * 0.1, my + ny * 0.1)) {
          nx = -nx;
          ny = -ny;
        }
        if (inF(mx + nx * 0.1, my + ny * 0.1)) continue; // a rail with felt on both sides (inner wall): no trim
        segs.push({ a, b, dx, dy, L2, nx, ny });
      }
    const gold = GA.toon('#FFC83D', 'g').clone();
    gold.emissive?.set('#7a4a00');
    if (gold.emissiveIntensity != null) gold.emissiveIntensity = 0.35;
    // tee mat: a rounded mat with a trim border (flat, sits on the felt under the ball)
    const tp = wpos(T, h, h.tee[0], h.tee[1], 0),
      mat = (w, l, r, col, y) => {
        const m = new T.Mesh(new T.ShapeGeometry(rrect(T, w, l, r), 8), GA.toon(col, ''));
        m.rotation.x = -Math.PI / 2;
        m.position.set(tp.x, tp.y + y, tp.z);
        m.receiveShadow = true;
        g.add(m);
        return m;
      };
    mat(0.34, 0.24, 0.05, xm ? '#FFFFFF' : '#2E8B4E', 0.0026);
    mat(0.3, 0.2, 0.04, xm ? '#D9343F' : '#FFF6DE', 0.0029);
    if (xm) {
      const s = new T.Mesh(GA.star(0.035, 0.015, 0.002), gold);
      s.rotation.x = -Math.PI / 2;
      s.position.set(tp.x, tp.y + 0.0034, tp.z + 0.065);
      g.add(s);
    } else {
      const d = new T.Mesh(new T.CircleGeometry(0.018, 20), gold);
      d.rotation.x = -Math.PI / 2;
      d.position.set(tp.x, tp.y + 0.0034, tp.z + 0.065);
      g.add(d);
    }
    // gold ring round the cup and a topper on the pole
    const cp = wpos(T, h, h.cup[0], h.cup[1], 0),
      ring = new T.Mesh(new T.TorusGeometry(CUP + 0.016, 0.006, 8, 40), gold);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cp.x, cp.y + 0.004, cp.z);
    g.add(ring);
    const top = xm
      ? new T.Mesh(GA.star(0.045, 0.019, 0.008), gold)
      : new T.Mesh(new T.SphereGeometry(0.018, 16, 12), gold);
    top.position.set(cp.x, cp.y + 0.915, cp.z);
    g.add(top);
    A.top = top;
    stringLights(h, g, { T, xm, A, inF, rnd, segs, gold });
    walksAndFlowers(h, g, { T, xm, inF, rnd, segs });
    GA.anim.push({ ducks: [], trim: 1 });
  };

  // Mini Golf: what moves round a hole, and where the paths and the stream run
  const tick1 = GA.tick;
  GA.tick = t => {
    tick1(t);
    const A = GA.trimA;
    if (!A) return;
    for (const L of A.lights) {
      const v = 0.55 + 0.45 * Math.max(0, Math.sin(t * 1.6 + L.ph)) ** 2;
      L.m.emissiveIntensity = 0.5 + v * 1.1;
      L.gm.opacity = 0.35 + v * 0.6;
    }
    for (const S of A.sparks) S.gm.opacity = Math.max(0, Math.sin(t * 1.3 + S.ph)) ** 6 * 0.95;
    if (A.top) A.top.rotation.y = t * 0.9;
    for (const F of A.flies) {
      const a = t * 0.5 + F.ph;
      F.bf.position.set(
        F.x + Math.cos(a) * 0.35,
        F.z + Math.sin(t * 1.7 + F.ph) * 0.06,
        -(F.y + Math.sin(a * 1.3) * 0.25),
      );
      F.bf.rotation.y = -a + Math.PI;
      const fl = Math.sin(t * 16 + F.ph) * 0.9;
      F.wl.rotation.x = 0;
      F.wl.rotation.z = 0;
      F.wl.rotation.y = 0;
      F.wl.rotation.set(fl, 0, 0);
      F.wr.rotation.set(-fl, 0, 0);
    }
  };
  /*
   * the course grounds round the hole you play. Other holes of the course (raised felt, rails, cups,
   * waving flags, a spinning windmill, bumpers), a paved path looping past them with lamps and
   * benches, a clubhouse with a striped awning and a big sign, a giant golf ball on a tee, and a
   * waterfall (park) or a skating pond with penguins (Christmas). Scenery only: nothing here is part
   * of the hole you play.
   */
  GA.G = { live: [] };
  // course layout (world x, z; the hole you play sits in x -3.6..3.6, z 0..-8.5 and stays clear)
  GA.L = {
    loop: [
      [0, 3.3],
      [-3.2, 2.7],
      [-5.6, 0.5],
      [-6.3, -3.5],
      [-6.0, -8.0],
      [-5.0, -11.2],
      [-2.6, -12.6],
      [1.2, -12.7],
      [3.8, -12.0],
      [5.2, -10.0],
      [5.3, -8.0],
      [5.3, -4.5],
      [5.0, -1.0],
      [3.8, 2.2],
    ],
    left: [
      [-6.3, -3.5],
      [-8.0, -4.0],
      [-10.6, -4.6],
      [-11.9, -6.6],
      [-12.0, -8.0],
    ],
    leftB: [
      [-10.6, -4.6],
      [-11.3, -2.6],
      [-11.55, -0.5],
    ],
    river: [
      [-6.4, -15.9],
      [-8.0, -14.7],
      [-9.0, -12.4],
      [-9.4, -9.0],
      [-9.4, -5.5],
      [-9.0, -2.0],
      [-8.2, 2.0],
      [-6.9, 5.4],
      [-5.9, 6.9],
    ],
    bridge: [-9.38, -4.25],
    lagoon: [-5.6, 7.6],
    mtn: [-1, -17.5],
    ms: 1.6,
    club: [12.4, -17.6],
    ball: [7.7, -12.4],
    rink: [11.6, -9.6],
    stairs: [[7.0, -17.3], [7.0, -20.3], 2.08],
  };
  GA.dseg = (x, z, P) => {
    let least = 1e18;
    for (let i = 0; i + 1 < P.length; i++) {
      const p = P[i],
        q = P[i + 1],
        ax = x - p[0],
        az = z - p[1],
        dx = q[0] - p[0],
        dz = q[1] - p[1],
        t = Math.max(0, Math.min(1, (ax * dx + az * dz) / (dx * dx + dz * dz || 1))),
        ex = ax - dx * t,
        ez = az - dz * t;
      least = Math.min(least, ex * ex + ez * ez);
    }
    return Math.sqrt(least);
  };
  GA.FP = [
    [-12.0, -9.7, 2.1],
    [-12.4, -2.5, 1.9],
    [7.2, -2.6, 2.4],
    [7.4, -9.1, 2.0],
    [-7.1, -11.3, 1.8],
    [12.4, -17.6, 5.0],
    [7.7, -12.4, 1.4],
    [-5.6, 7.6, 2.0],
    [11.6, -9.6, 1.9],
    [7.0, -18.8, 1.4],
  ];
  GA.free = (x, z) => {
    if (x > -4.6 && x < 4.6 && z < 2.4 && z > -9.6) return false; // the hole you play
    if (((x + 1) / 9.6) ** 2 + ((z + 23.1) / 6.2) ** 2 < 1 || (Math.abs(x + 1) < 6.7 && z < -13.6 && z > -18.6))
      return false; // the mountain and its pool
    if (GA.FP.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return false;
    const L = GA.L;
    return (
      GA.dseg(x, z, L.loop.concat([L.loop[0]])) > 1.3 &&
      GA.dseg(x, z, L.left) > 1.15 &&
      GA.dseg(x, z, L.leftB) > 1.1 &&
      GA.dseg(x, z, L.river) > 1.1
    );
  };
  GA.canvasT = (w, h, draw, rep) => {
    const T = GA.T,
      cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };

  // Mini Golf: paths, lamps and benches
  // a paved walk with curbs along a list of [x, z] points (also used for the hole you play: tee in, cup out)
  GA.walkOn = (parent, P, w, xm, lay) => {
    // lay: a numbered walk of the course layout (no curbs, stacked a hair apart where walks meet)
    const T = GA.T,
      k = xm ? 'x' : 'p';
    GA._pv = GA._pv || {};
    if (!GA._pv[k]) {
      const t = GA.canvasT(
        128,
        128,
        (x, ww, h) => {
          x.fillStyle = xm ? '#7C6F78' : '#B9A27A';
          x.fillRect(0, 0, ww, h);
          const st = (a, b, c, d, col) => {
            x.fillStyle = col;
            x.beginPath();
            x.roundRect(a + 3, b + 3, c - 6, d - 6, 12);
            x.fill();
          };
          st(0, 0, 70, 60, xm ? '#B98F84' : '#EADBC0');
          st(70, 0, 58, 60, xm ? '#A97F76' : '#E2D0B0');
          st(0, 60, 50, 68, xm ? '#B2887E' : '#E6D6B8');
          st(50, 60, 78, 68, xm ? '#C29A8E' : '#EEE1C8');
        },
        true,
      );
      GA._pv[k] = [
        new T.MeshStandardMaterial({ map: t, roughness: 0.85 }),
        new T.MeshStandardMaterial({ color: xm ? '#FFFFFF' : '#9C8A6A', roughness: 0.7 }),
      ];
    }
    const [pm, cm] = GA._pv[k],
      cv = new T.CatmullRomCurve3(
        P.map(([x, z]) => new T.Vector3(x, 0, z)),
        false,
        'centripetal',
        0.5,
      ),
      n = Math.max(8, Math.round(cv.getLength() * 8));
    const strip = (pts, ww, y, mat, vs) => {
      const pos = [],
        uv = [],
        idx = [];
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i],
          q = pts[Math.min(pts.length - 1, i + 1)],
          r = pts[Math.max(0, i - 1)],
          tx = q.x - r.x,
          tz = q.z - r.z,
          l = Math.hypot(tx, tz) || 1;
        if (i) d += p.distanceTo(pts[i - 1]);
        for (const sd of [-1, 1]) {
          pos.push(p.x - ((tz / l) * sd * ww) / 2, -0.09 + y, p.z + ((tx / l) * sd * ww) / 2);
          uv.push(sd < 0 ? 0 : 1, d / vs);
        }
        if (i < pts.length - 1) {
          const k2 = i * 2;
          idx.push(k2, k2 + 1, k2 + 2, k2 + 1, k2 + 3, k2 + 2);
        }
      }
      const g2 = new T.BufferGeometry();
      g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g2.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g2.setIndex(idx);
      g2.computeVertexNormals();
      const m = new T.Mesh(g2, mat);
      m.receiveShadow = true;
      parent.add(m);
    };
    const pts = cv.getSpacedPoints(n);
    strip(pts, w, lay != null ? 0.016 + (lay % 12) * 0.0005 : 0.016, pm, 0.7);
    if (lay == null)
      for (const sd of [-1, 1])
        strip(
          pts.map((p, i) => {
            const q = pts[Math.min(pts.length - 1, i + 1)],
              r = pts[Math.max(0, i - 1)],
              tx = q.x - r.x,
              tz = q.z - r.z,
              l = Math.hypot(tx, tz) || 1;
            return new T.Vector3(p.x - ((tz / l) * sd * w) / 2, 0, p.z + ((tx / l) * sd * w) / 2);
          }),
          0.07,
          0.032,
          cm,
          1,
        );
    return pts;
  };
  GA.lampPost = xm => {
    const T = GA.T,
      K = (hex, fl) => {
        const m = new T.MeshBasicMaterial();
        m.name = 'k|' + hex + '|' + (fl || '');
        return m;
      },
      M = (g, m) => GA.dress(new T.Mesh(g, m));
    if (xm) {
      const o = GA.dress(GA.glb.xprops.getObjectByName('R_X_lamp').clone(true));
      o.scale.setScalar(2.6);
      return o;
    }
    const o = new T.Group(),
      pp = M(new T.CylinderGeometry(0.05, 0.075, 2.5, 10), K('#2F4A3A', 'g')),
      ft = M(new T.CylinderGeometry(0.14, 0.17, 0.18, 12), K('#2F4A3A', 'g')),
      gl = M(new T.SphereGeometry(0.2, 16, 12), K('#FFF1C4', 'e')),
      cap = M(new T.ConeGeometry(0.19, 0.16, 12), K('#2F4A3A', 'g'));
    pp.position.y = 1.25;
    ft.position.y = 0.09;
    gl.position.y = 2.66;
    cap.position.y = 2.88;
    o.add(pp, ft, gl, cap);
    return o;
  };
  GA.bench = xm => {
    const T = GA.T,
      K = (hex, fl) => {
        const m = new T.MeshBasicMaterial();
        m.name = 'k|' + hex + '|' + (fl || '');
        return m;
      },
      B = (w, h, d, hex, fl) => GA.dress(new T.Mesh(new T.BoxGeometry(w, h, d), K(hex, fl)));
    const b = new T.Group(),
      WD = xm ? '#B3262F' : '#B5713A';
    for (let i = 0; i < 3; i++) {
      const sl = B(1.5, 0.04, 0.13, WD, 'w');
      sl.position.set(0, 0.46, -0.16 + i * 0.15);
      b.add(sl);
    }
    for (let i = 0; i < 2; i++) {
      const br = B(1.5, 0.1, 0.035, WD, 'w');
      br.position.set(0, 0.66 + i * 0.16, -0.27);
      br.rotation.x = -0.12;
      b.add(br);
    }
    for (const sx of [-0.66, 0.66]) {
      const l1 = B(0.06, 0.46, 0.06, '#3A3A44', 'g'),
        l2 = l1.clone(),
        arm = B(0.06, 0.05, 0.46, '#3A3A44', 'g'),
        bk = B(0.06, 0.5, 0.05, '#3A3A44', 'g');
      l1.position.set(sx, 0.23, 0.14);
      l2.position.set(sx, 0.23, -0.2);
      arm.position.set(sx, 0.64, -0.03);
      bk.position.set(sx, 0.72, -0.28);
      b.add(l1, l2, arm, bk);
    }
    if (xm) {
      const sn = GA.dress(new T.Mesh(new T.BoxGeometry(1.5, 0.05, 0.44), K('#FFFFFF', 'm')));
      sn.position.y = 0.5;
      b.add(sn);
    }
    return b;
  };
  GA.nearLoop = (x, z) => {
    let b = null,
      bd = 1e9;
    const L = GA.L.loop;
    for (let i = 0; i < L.length; i++) {
      const [a, c] = L[i],
        [e, f] = L[(i + 1) % L.length];
      for (let k = 0; k <= 10; k++) {
        const px = a + ((e - a) * k) / 10,
          pz = c + ((f - c) * k) / 10,
          d = Math.hypot(px - x, pz - z);
        if (d < bd) {
          bd = d;
          b = [px, pz];
        }
      }
    }
    return b;
  };

  // the other holes of the course, with their flags and people
  function otherHoles(xm, { T, K, gr, rnd, M, RAIL, CAP, FELT, SLAB, Y0, live, box, holes, STONE2, stairs, signT }) {
    for (const H of GA.HD ? [] : holes) {
      const hg = new T.Group();
      hg.position.set(H.x, Y0 + (H.raise || 0), H.z);
      hg.rotation.y = H.ry;
      gr.add(hg);
      const sh = new T.Shape(H.pts.map(([u, v]) => new T.Vector2(u, v)));
      if (H.raise) {
        // raised green: a stone retaining wall under it and steps up to its tee
        const wall = M(
          new T.ExtrudeGeometry(sh, {
            depth: H.raise,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.07,
            bevelSegments: 2,
          }),
          K(STONE2, ''),
        );
        wall.rotation.x = -Math.PI / 2;
        wall.position.y = -H.raise;
        hg.add(wall);
        const c = Math.cos(H.ry),
          sn = Math.sin(H.ry),
          W2 = (u, z) => [H.x + u * c + z * sn, H.z - u * sn + z * c],
          top = W2(0, -0.02),
          bot = W2(0, 0.2 + H.raise * 1.9);
        H.stair = bot;
        stairs(bot[0], bot[1], top[0], top[1], H.raise + 0.1, 1.0);
      }
      const slab = M(
        new T.ExtrudeGeometry(sh, {
          depth: 0.085,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.03,
          bevelSegments: 2,
        }),
        K(SLAB, ''),
      );
      slab.rotation.x = -Math.PI / 2;
      slab.position.y = 0.015;
      hg.add(slab);
      const felt = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: FELT, roughness: 0.9 }));
      felt.rotation.x = -Math.PI / 2;
      felt.position.y = 0.118;
      felt.receiveShadow = true;
      hg.add(felt);
      for (let i = 0; i < H.pts.length; i++) {
        const a = H.pts[i],
          b = H.pts[(i + 1) % H.pts.length],
          du = b[0] - a[0],
          dv = b[1] - a[1],
          L = Math.hypot(du, dv);
        const r = box(L + 0.05, 0.07, 0.05, RAIL, 'w'),
          c = box(L + 0.05, 0.014, 0.058, CAP, 'g');
        r.position.set((a[0] + b[0]) / 2, 0.155, -(a[1] + b[1]) / 2);
        r.rotation.y = Math.atan2(dv, du);
        c.position.copy(r.position);
        c.position.y += 0.042;
        c.rotation.y = r.rotation.y;
        hg.add(r, c);
      }
      const cup = new T.Mesh(new T.CircleGeometry(0.055, 24), new T.MeshBasicMaterial({ color: '#0a0f0c' }));
      cup.rotation.x = -Math.PI / 2;
      cup.position.set(H.cup[0], 0.121, -H.cup[1]);
      hg.add(cup);
      const pole = M(new T.CylinderGeometry(0.008, 0.008, 0.8, 8), K('#F4F4F0', 'g'));
      pole.position.set(H.cup[0], 0.52, -H.cup[1]);
      hg.add(pole);
      const fg = new T.PlaneGeometry(0.26, 0.16, 6, 1);
      fg.translate(0.13, 0, 0);
      const flag = new T.Mesh(
        fg,
        new T.MeshStandardMaterial({
          color: xm ? (H.n % 2 ? '#2FA85A' : '#D9343F') : ['#FF4F5E', '#FFC83D', '#4AA3FF'][H.n % 3],
          side: T.DoubleSide,
          roughness: 0.6,
        }),
      );
      flag.position.set(H.cup[0], 0.84, -H.cup[1]);
      hg.add(flag);
      live.flags.push({ m: flag, ph: H.n });
      const tee = new T.Mesh(
        new T.PlaneGeometry(0.28, 0.18),
        new T.MeshStandardMaterial({ color: xm ? '#D9343F' : '#0f6e3a', roughness: 1 }),
      );
      tee.rotation.x = -Math.PI / 2;
      tee.position.set(0, 0.121, -0.25);
      hg.add(tee);
      const sign = new T.Group(),
        post = box(0.05, 0.5, 0.05, '#6B4A2E', 'w');
      post.position.y = 0.25;
      const pl = new T.Mesh(
        new T.PlaneGeometry(0.34, 0.34),
        new T.MeshStandardMaterial({ map: signT(String(H.n)), roughness: 0.5 }),
      );
      pl.position.set(0, 0.52, 0.03);
      const back = box(0.36, 0.36, 0.03, xm ? '#D9343F' : '#2E8B4E', 'g');
      back.position.set(0, 0.52, 0);
      sign.add(post, back, pl);
      sign.position.set(-0.7, 0, 0.15);
      sign.rotation.y = 0.5;
      hg.add(sign);
      if (H.feat === 'mill') {
        const m = GA.dress((xm ? GA.glb.xmill : GA.glb.windmill).clone(true));
        m.scale.setScalar(1.35);
        m.position.set(0, 0.12, -1.75);
        hg.add(m);
        const s = m.getObjectByName('SAILS');
        if (s) live.mills.push(s);
      } else if (H.feat === 'bump' || H.feat === 'bump2') {
        const P =
          H.feat === 'bump'
            ? [
                [-0.18, 1.1],
                [0.2, 1.5],
                [-0.1, 1.9],
              ]
            : [
                [0.15, 1.0],
                [-0.18, 1.6],
                [0.12, 2.2],
              ];
        P.forEach(([u, v], i) => {
          let o;
          if (xm) {
            o = xprop(['B_snowman', 'B_present', 'B_mint'][i % 3]);
            o.scale.setScalar(i % 3 ? 0.1 : 0.13);
          } else {
            o = new T.Group();
            const b = M(new T.CylinderGeometry(0.09, 0.09, 0.07, 24), K('#FF5F6D', 'g')),
              t = M(new T.CylinderGeometry(0.06, 0.06, 0.02, 24), K('#FFFFFF', 'g'));
            b.position.y = 0.035;
            t.position.y = 0.08;
            o.add(b, t);
          }
          o.position.set(u, 0.12, -v);
          hg.add(o);
        });
      } else if (H.feat === 'tunnel') {
        // a little log / ice tunnel over the felt
        const tg = new T.TorusGeometry(0.5, 0.09, 10, 24, Math.PI),
          tn = M(tg, K(xm ? '#CFEFFF' : '#9A6A3E', xm ? 'g' : 'w'));
        tn.position.set(0.0, 0.12, -0.9);
        const tn2 = tn.clone();
        tn2.position.z = -1.15;
        hg.add(tn, tn2);
      } else if (H.feat === 'hump') {
        const hm = new T.Mesh(
          new T.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          new T.MeshStandardMaterial({ color: FELT, roughness: 0.9 }),
        );
        hm.scale.set(0.56, 0.1, 0.5);
        hm.position.set(0, 0.118, -1.3);
        hg.add(hm);
      }
      // a few flowers / snow tufts round the slab
      for (let i = 0; i < 4; i++) {
        const a = rnd() * 6.28,
          u = Math.cos(a) * (1.05 + rnd() * 0.35),
          v = 1.6 + Math.sin(a) * 2;
        if (Math.abs(u) < 0.95) continue;
        const o = xm ? xprop('X_drift') : GA.dress(GA.glb.park.getObjectByName('P_bush').clone(true));
        o.position.set(u, 0, -v);
        o.scale.setScalar(xm ? 0.8 : 1.7 + rnd() * 0.5);
        hg.add(o);
      }
    }
  }
  // stones (snow) along both banks of the river
  function riverStones(xm, { T, gr, rnd, Y0, riv, rN }) {
    const sg = new T.DodecahedronGeometry(0.11, 0),
      sm = GA.toon(xm ? '#F4F8FF' : '#A7A09A', xm ? 'm' : ''),
      pts = riv.getSpacedPoints(rN),
      Ms = [];
    const M4 = new T.Matrix4(),
      Q = new T.Quaternion(),
      E2 = new T.Euler(),
      S3 = new T.Vector3(),
      V = new T.Vector3();
    for (let i = 1; i < pts.length - 1; i += 1)
      for (const sd of [-1, 1]) {
        const p = pts[i],
          q = pts[i + 1],
          tx = q.x - p.x,
          tz = q.z - p.z,
          l = Math.hypot(tx, tz) || 1,
          o = (GA.HD ? 1.08 : 0.62) + rnd() * 0.1,
          k = 0.8 + rnd() * 0.9,
          rx = p.x - (tz / l) * sd * o,
          rz = p.z + (tx / l) * sd * o;
        if (GA.creekPath) {
          const cp = GA.creekPath();
          if (cp && cp.mouth && GA.dseg(rx, rz, cp.P) < 1.45) continue;
        }
        E2.set(rnd() * 3, rnd() * 3, rnd() * 3);
        Q.setFromEuler(E2);
        S3.set(k * 1.2, k * 0.6, k);
        M4.compose(V.set(p.x - (tz / l) * sd * o, Y0 + 0.02, p.z + (tx / l) * sd * o), Q, S3);
        Ms.push(M4.clone());
      }
    const im = new T.InstancedMesh(sg, sm, Ms.length);
    Ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true;
    im.receiveShadow = true;
    gr.add(im);
  }
  // the lagoon the river ends in
  function lagoon(xm, { T, gr, Y0, LY, flowM }) {
    const lg = new T.Mesh(new T.CircleGeometry(1.7, 40), flowM);
    lg.rotation.x = -Math.PI / 2;
    lg.position.set(LY.lagoon[0], Y0 + (GA.HD ? 0.043 : 0.009), LY.lagoon[1]);
    lg.scale.set(1, 0.8, 1);
    gr.add(lg);
    if (!xm)
      for (const [u, v] of [
        [0.6, 0.3],
        [-0.5, 0.4],
        [0.2, -0.5],
        [-0.9, -0.2],
      ]) {
        const pad = new T.Mesh(
          new T.CircleGeometry(0.16, 16, 0.3, 5.8),
          new T.MeshStandardMaterial({ color: '#58B84E', roughness: 0.7 }),
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(LY.lagoon[0] + u, Y0 + (GA.HD ? 0.052 : 0.02), LY.lagoon[1] + v);
        gr.add(pad);
      }
  }
  // the bridge over the river to the far holes
  function riverBridge(xm, gr, Y0, LY) {
    // bridge over the river to the far holes
    if (LY.bridge) {
      const [bx, bz] = LY.bridge,
        d = [LY.left[3][0] - LY.left[1][0], LY.left[3][1] - LY.left[1][1]],
        b = GA.dress(GA.glb.falls.getObjectByName(xm ? 'R_N_bridge' : 'R_J_bridge').clone(true));
      b.position.set(bx, Y0, bz);
      b.rotation.y = -Math.atan2(d[1], d[0]);
      b.scale.setScalar(1.05);
      gr.add(b);
    }
  }
  // the mountain in the middle: terraces, two waterfalls into a pool, a cave, palms or pines
  function mountain(xm, { T, gr, rnd, Y0, live, LY, flowM }) {
    // the centrepiece mountain: terraces, two waterfalls into a pool, a cave, palms (pines) and a hut (workshop) on top

    const mt = GA.glb.falls.getObjectByName(xm ? 'R_N_mountain' : 'R_J_mountain').clone(true);
    GA.dress(mt);
    mt.position.set(LY.mtn[0], Y0, LY.mtn[1]);
    mt.scale.setScalar(LY.ms);
    gr.add(mt);
    // falling water: a soft-edged sheet of streaky water plus a faster white streak layer on top, mist where it lands
    const fallT = GA.canvasT(
      128,
      512,
      (x, w, h) => {
        const g0 = x.createLinearGradient(0, 0, w, 0);
        g0.addColorStop(0, xm ? 'rgba(170,225,250,0)' : 'rgba(80,190,240,0)');
        g0.addColorStop(0.12, xm ? 'rgba(170,225,250,.9)' : 'rgba(80,190,240,.92)');
        g0.addColorStop(0.5, xm ? 'rgba(150,215,248,.95)' : 'rgba(60,170,232,.95)');
        g0.addColorStop(0.88, xm ? 'rgba(170,225,250,.9)' : 'rgba(80,190,240,.92)');
        g0.addColorStop(1, xm ? 'rgba(170,225,250,0)' : 'rgba(80,190,240,0)');
        x.fillStyle = g0;
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) {
          const sx = 10 + Math.random() * (w - 20),
            sw = 1 + Math.random() * 3.5,
            sl = 40 + Math.random() * 160,
            sy = Math.random() * h;
          const g = x.createLinearGradient(0, sy, 0, sy + sl);
          g.addColorStop(0, 'rgba(255,255,255,0)');
          g.addColorStop(0.5, `rgba(255,255,255,${0.35 + Math.random() * 0.5})`);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = g;
          x.fillRect(sx, sy, sw, sl);
          if (sy + sl > h) x.fillRect(sx, sy - h, sw, sl);
        }
      },
      true,
    );
    const streakT = GA.canvasT(
      128,
      512,
      (x, w, h) => {
        x.clearRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) {
          const sx = 14 + Math.random() * (w - 28),
            sw = 1 + Math.random() * 2,
            sl = 60 + Math.random() * 200,
            sy = Math.random() * h;
          const g = x.createLinearGradient(0, sy, 0, sy + sl);
          g.addColorStop(0, 'rgba(255,255,255,0)');
          g.addColorStop(0.6, 'rgba(255,255,255,.85)');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = g;
          x.fillRect(sx, sy, sw, sl);
          if (sy + sl > h) x.fillRect(sx, sy - h, sw, sl);
        }
      },
      true,
    );
    const fallM = new T.MeshPhysicalMaterial({
      map: fallT,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      emissive: xm ? '#3f86b0' : '#1f6f9e',
      emissiveIntensity: 0.22,
    });
    if (GA.prem.env) fallM.envMap = GA.prem.env;
    const strM = new T.MeshBasicMaterial({
      map: streakT,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.55,
      side: T.DoubleSide,
    });
    live.falls.push(fallT);
    live.fast = (live.fast || []).concat(streakT);
    const drops = [];
    mt.updateMatrixWorld(true);
    mt.traverse(o => {
      if (!o.isMesh || o.userData.ink) return;
      const nm = o.name;
      if (/_fall\d/.test(nm) && !/foam/.test(nm)) {
        const p = o.geometry.attributes.position,
          uv = new Float32Array(p.count * 2);
        o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        let d = 0;
        for (let i = 0; i < p.count; i++) {
          if (i >= 2 && i % 2 === 0) d += Math.hypot(p.getY(i) - p.getY(i - 2), p.getZ(i) - p.getZ(i - 2));
          uv[i * 2] = (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x || 1);
          uv[i * 2 + 1] = d * 0.55;
        }
        for (let i = 2; i + 1 < p.count; i += 2)
          if (p.getY(i - 2) - p.getY(i) > 0.35 && (i + 2 >= p.count || p.getY(i) - p.getY(i + 2) < 0.1)) {
            const v = new T.Vector3((p.getX(i) + p.getX(i + 1)) / 2, p.getY(i), p.getZ(i));
            o.localToWorld(v);
            drops.push([v, (bb.max.x - bb.min.x) * LY.ms]);
          }
        o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
        o.material = fallM;
        o.renderOrder = 2;
        const ov = new T.Mesh(o.geometry, strM);
        ov.renderOrder = 3;
        o.add(ov);
      } else if (/_pool/.test(nm)) {
        const p = o.geometry.attributes.position,
          uv = new Float32Array(p.count * 2);
        o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        for (let i = 0; i < p.count; i++) {
          uv[i * 2] = 0.3 + (0.4 * (p.getX(i) - bb.min.x)) / (bb.max.x - bb.min.x || 1);
          uv[i * 2 + 1] = (p.getZ(i) * LY.ms) / 1.5;
        }
        o.geometry = o.geometry.clone();
        o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
        o.material = flowM;
      } // pool water uses the calm middle of the flow texture
      if (/_foam/.test(nm)) o.visible = false;
      if (/_fall|_pool|_foam/.test(nm)) o.children.filter(c => c.userData.ink).forEach(c => o.remove(c));
    });
    // mist: soft white puffs rising and fading where each fall lands
    {
      const N = drops.length * 26,
        pos = new Float32Array(N * 3),
        seeds = [];
      drops.forEach(([v, w], k) => {
        for (let i = 0; i < 26; i++)
          seeds.push({
            x: v.x + (rnd() - 0.5) * w,
            y: v.y,
            z: v.z + (rnd() - 0.5) * 0.3,
            ph: rnd(),
            sp: 0.25 + rnd() * 0.35,
          });
      });
      const mg = new T.BufferGeometry();
      mg.setAttribute('position', new T.BufferAttribute(pos, 3));
      const mm = new T.PointsMaterial({
        color: '#FFFFFF',
        size: 0.55,
        map: GA.glowTex(),
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
        fog: true,
      });
      const mp = new T.Points(mg, mm);
      mp.frustumCulled = false;
      gr.add(mp);
      live.mist = { geo: mg, seeds };
      const fs = [];
      drops.forEach(([v, w]) => {
        for (let i = 0; i < 40; i++)
          fs.push({ x: v.x, y: v.y + 0.02, z: v.z + 0.08, w: w * 0.55, ph: rnd() * 6.28, sp: 0.6 + rnd() * 0.8 });
      });
      const fg = new T.BufferGeometry();
      fg.setAttribute('position', new T.BufferAttribute(new Float32Array(fs.length * 3), 3));
      const fp = new T.Points(
        fg,
        new T.PointsMaterial({
          color: '#FFFFFF',
          size: 0.16,
          map: GA.glowTex(),
          transparent: true,
          depthWrite: false,
          opacity: 0.9,
          fog: true,
        }),
      );
      fp.frustumCulled = false;
      gr.add(fp);
      live.foam = { geo: fg, seeds: fs };
    }
    for (let k = 0; k < 4; k++) {
      const rg = new T.Mesh(
        new T.RingGeometry(0.2, 0.26, 32),
        new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false }),
      );
      rg.rotation.x = -Math.PI / 2;
      rg.position.set(LY.mtn[0] + (k % 2 ? 2.05 : -1.25) * LY.ms, Y0 + 0.09, LY.mtn[1] + 0.55 * LY.ms);
      gr.add(rg);
      live.ripples.push({ m: rg, ph: k / 4 });
    }
  }
  // trees along the paths, lamps or torches, and benches
  function pathTrees(xm, { gr, rnd, Y0, live, loop, TP, TF }) {
    if (!GA.HD) {
      const pts = loop.getSpacedPoints(120);
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length],
          tx = q.x - p.x,
          tz = q.z - p.z,
          l = Math.hypot(tx, tz) || 1;
        for (const sd of [-1, 1]) {
          if (rnd() < 0.62) continue;
          const o = 1.7 + rnd() * 1.1,
            x = p.x - (tz / l) * sd * o,
            z = p.z + (tx / l) * sd * o;
          if (!GA.free(x, z)) continue;
          let t;
          if (xm) {
            const pine = rnd() < 0.8;
            t = xprop(pine ? 'X_pine' : 'X_gifts');
            t.scale.setScalar(pine ? 1.9 + rnd() * 1.0 : 1.5 + rnd() * 0.6);
          } else {
            const r = rnd();
            t =
              z < -10 && r < 0.6
                ? TF('R_J_palm')
                : TP(r < 0.5 ? 'P_tree_round' : r < 0.75 ? 'P_tree_blossom' : r < 0.9 ? 'P_tree_pine' : 'P_bush');
            t.scale.setScalar(
              t.name === 'R_J_palm'
                ? 2.4 + rnd() * 1.0
                : t.name === 'P_bush'
                  ? 1.9 + rnd() * 0.7
                  : t.name === 'P_tree_pine'
                    ? 3.4 + rnd() * 1.4
                    : 3.0 + rnd() * 1.2,
            );
          }
          t.position.set(x, Y0, z);
          t.rotation.y = rnd() * 6.28;
          gr.add(t);
        }
        for (const sd of [-1, 1]) {
          if (rnd() < 0.8) continue;
          const o = 0.95 + rnd() * 0.3,
            x = p.x - (tz / l) * sd * o,
            z = p.z + (tx / l) * sd * o;
          if (x > -4.5 && x < 4.5 && z < 2.3 && z > -9.5) continue;
          const b = xm ? xprop(rnd() < 0.5 ? 'X_drift' : 'icelump') : TP(rnd() < 0.8 ? 'P_bush' : 'P_rock');
          b.scale.setScalar(xm ? 1.0 + rnd() * 0.6 : 1.6 + rnd() * 0.8);
          b.position.set(x, Y0, z);
          b.rotation.y = rnd() * 6.28;
          gr.add(b);
        }
      });
      for (let i = 0; i < 10; i++) {
        const u = i / 10,
          p = loop.getPointAt(u),
          tg = loop.getTangentAt(u),
          sd = i % 2 ? 1 : -1,
          x = p.x - tg.z * sd * 0.9,
          z = p.z + tg.x * sd * 0.9;
        if (!xm && z < -12) {
          const o = TF('R_J_torch');
          o.position.set(x, Y0, z);
          gr.add(o);
          live.torches = (live.torches || []).concat(o);
        } else if (xm) {
          const o = GA.lampPost(true);
          o.position.set(x, Y0, z);
          gr.add(o);
        } else {
          const o = GA.lampPost(false);
          o.position.set(x, Y0, z);
          gr.add(o);
        }
        if (i % 3 === 1) {
          const b = GA.bench(xm),
            bx = p.x + tg.z * sd * 1.25,
            bz = p.z - tg.x * sd * 1.25;
          b.position.set(bx, Y0, bz);
          b.lookAt(p.x, Y0, p.z);
          gr.add(b);
        }
      }
    }
  }
  // the clubhouse with its striped awning and big sign
  function clubhouse(xm, { T, K, gr, M, Y0, live, box }) {
    // clubhouse with a striped awning and a big sign
    if (!GA.HD) {
      const ch = new T.Group();
      ch.position.set(GA.L.club[0], Y0, GA.L.club[1]);
      ch.rotation.y = Math.atan2(-GA.L.club[0], -6 - GA.L.club[1]);
      gr.add(ch);
      ch.scale.setScalar(1.55); // a real clubhouse: 3.3 m walls, 1.9 m door
      const WALL = xm ? '#F6E2C6' : '#FFF4E0',
        ROOF = xm ? '#D9343F' : '#3FA7D6',
        TRIM = xm ? '#2FA85A' : '#FFFFFF';
      const body = box(4.4, 2.1, 2.6, WALL, '');
      body.position.y = 1.05;
      ch.add(body);
      const base = box(4.6, 0.25, 2.8, xm ? '#B98A62' : '#C9B48E', '');
      base.position.y = 0.125;
      ch.add(base);
      const rs = new T.Shape([new T.Vector2(-2.55, 0), new T.Vector2(2.55, 0), new T.Vector2(0, 1.2)]);
      const roof = M(
        new T.ExtrudeGeometry(rs, {
          depth: 3.0,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.06,
          bevelSegments: 2,
        }),
        K(ROOF, 'g'),
      );
      roof.position.set(0, 2.1, -1.5);
      ch.add(roof);
      if (xm) {
        const sn = M(
          new T.ExtrudeGeometry(
            new T.Shape([new T.Vector2(-2.62, 0.05), new T.Vector2(2.62, 0.05), new T.Vector2(0, 1.32)]),
            { depth: 3.1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.1, bevelSegments: 3 },
          ),
          K('#FFFFFF', 'm'),
        );
        sn.position.set(0, 2.2, -1.55);
        sn.scale.set(0.98, 0.9, 1);
        ch.add(sn);
      }
      const door = box(0.7, 1.25, 0.06, xm ? '#B3262F' : '#3FA7D6', 'g');
      door.position.set(-1.3, 0.87, 1.31);
      ch.add(door);
      const win = box(1.7, 0.85, 0.05, '#2B3550', 'g');
      win.position.set(0.8, 1.25, 1.31);
      ch.add(win);
      const counter = box(1.9, 0.1, 0.3, TRIM, 'g');
      counter.position.set(0.8, 0.8, 1.42);
      ch.add(counter);
      const glow = box(1.6, 0.75, 0.02, '#FFE6A8', 'e');
      glow.position.set(0.8, 1.25, 1.345);
      ch.add(glow);
      const stripeT = GA.canvasT(
        256,
        64,
        (x, w, h) => {
          for (let i = 0; i < 8; i++) {
            x.fillStyle = i % 2 ? '#FFFFFF' : xm ? (i % 4 ? '#2FA85A' : '#D9343F') : '#FF4F5E';
            x.fillRect((i * w) / 8, 0, w / 8, h);
          }
          x.fillStyle = 'rgba(0,0,0,.08)';
          x.fillRect(0, h - 10, w, 10);
        },
        true,
      );
      const aw = new T.Mesh(
        new T.PlaneGeometry(4.5, 0.9, 1, 1),
        new T.MeshStandardMaterial({ map: stripeT, side: T.DoubleSide, roughness: 0.6 }),
      );
      aw.position.set(0, 1.95, 1.62);
      aw.rotation.x = -1.0;
      ch.add(aw);
      const scal = new T.Mesh(
        new T.CylinderGeometry(0.09, 0.09, 4.5, 8, 1, false),
        new T.MeshStandardMaterial({ map: stripeT }),
      );
      scal.rotation.z = Math.PI / 2;
      scal.position.set(0, 1.58, 2.04);
      ch.add(scal);
      const signTex = GA.canvasT(1024, 256, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, xm ? '#E2414C' : '#2E9E58');
        g.addColorStop(1, xm ? '#B3262F' : '#1F7A42');
        x.fillStyle = g;
        x.beginPath();
        x.roundRect(8, 8, w - 16, h - 16, 50);
        x.fill();
        x.lineWidth = 14;
        x.strokeStyle = '#FFD45A';
        x.stroke();
        x.fillStyle = '#FFFFFF';
        x.font = '900 120px system-ui, sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.shadowColor = 'rgba(0,0,0,.35)';
        x.shadowOffsetY = 6;
        x.fillText('MINI GOLF', w / 2 + 40, h / 2 + 6);
        x.shadowColor = 'transparent';
        x.fillStyle = '#FFFFFF';
        x.beginPath();
        x.arc(150, h / 2, 62, 0, 7);
        x.fill();
        x.fillStyle = 'rgba(0,0,0,.12)';
        for (let i = 0; i < 14; i++) {
          x.beginPath();
          x.arc(
            150 + Math.cos(i * 2.4) * 36 * (i % 3 ? 1 : 0.4),
            h / 2 + Math.sin(i * 2.4) * 36 * (i % 3 ? 1 : 0.4),
            7,
            0,
            7,
          );
          x.fill();
        }
      });
      const sboard = new T.Mesh(
        new T.PlaneGeometry(4.2, 1.05),
        new T.MeshStandardMaterial({
          map: signTex,
          transparent: true,
          roughness: 0.45,
          emissive: '#ffffff',
          emissiveMap: signTex,
          emissiveIntensity: 0.35,
        }),
      );
      sboard.position.set(0, 3.95, 1.25);
      sboard.rotation.x = -0.12;
      ch.add(sboard);
      const sp1 = box(0.08, 1.9, 0.08, '#5A4632', 'w'),
        sp2 = sp1.clone();
      sp1.position.set(-1.3, 3.0, 1.15);
      sp2.position.set(1.3, 3.0, 1.15);
      ch.add(sp1, sp2);
      if (xm) {
        const wr = M(new T.TorusGeometry(0.26, 0.08, 10, 28), K('#2FA85A', ''));
        wr.position.set(-1.3, 1.7, 1.36);
        ch.add(wr);
        const bow = M(new T.SphereGeometry(0.07, 12, 8), K('#D9343F', 'g'));
        bow.position.set(-1.3, 1.47, 1.42);
        ch.add(bow);
      } else {
        for (const sx of [-2.0, 2.0]) {
          const pot = M(new T.CylinderGeometry(0.22, 0.17, 0.32, 16), K('#D2693C', ''));
          pot.position.set(sx, 0.41, 1.6);
          ch.add(pot);
          const fl = GA.dress(GA.glb.park.getObjectByName('P_bush').clone(true));
          fl.scale.setScalar(0.5);
          fl.position.set(sx, 0.55, 1.6);
          ch.add(fl);
        }
      }
      // string lights along the clubhouse eaves (both themes, warm in the park, coloured at Christmas)
      {
        const COLS = xm ? ['#FF3B4E', '#3BD16F', '#FFC83D', '#4AA3FF'] : ['#FFE7A0'],
          P2 = COLS.map(() => []);
        for (let i = 0; i <= 26; i++) {
          const u = -2.5 + (i / 26) * 5,
            sag = Math.abs(Math.sin((i / 26) * Math.PI * 5)) * 0.14;
          P2[i % COLS.length].push(new T.Vector3(u, 2.08 - sag, 1.62));
        }
        COLS.forEach((c, k) => {
          const gm = new T.PointsMaterial({
            color: c,
            size: 0.32,
            map: GA.glowTex(),
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            opacity: 0.85,
            fog: true,
          });
          ch.add(new T.Points(new T.BufferGeometry().setFromPoints(P2[k]), gm));
          const bm = new T.MeshBasicMaterial({ color: c }),
            bg = new T.SphereGeometry(0.045, 8, 6);
          P2[k].forEach(p => {
            const b = new T.Mesh(bg, bm);
            b.position.copy(p);
            ch.add(b);
          });
          live.lights.push({ gm, ph: k * 1.3 });
        });
      }
    }
  }
  // a Santa hat on the giant golf ball
  function ballSantaHat(xm, { T, K, M, gb }) {
    if (xm) {
      const hat = new T.Group(),
        cone = M(new T.ConeGeometry(0.55, 0.9, 24), K('#D9343F', 'g')),
        rim = M(new T.TorusGeometry(0.56, 0.12, 10, 28), K('#FFFFFF', 'm')),
        pom = M(new T.SphereGeometry(0.15, 14, 10), K('#FFFFFF', 'm'));
      cone.position.y = 0.45;
      cone.rotation.z = -0.25;
      rim.rotation.x = Math.PI / 2;
      pom.position.set(0.25, 0.9, 0);
      hat.add(cone, rim, pom);
      hat.position.y = 2.42;
      gb.add(hat);
    }
  }
  // Christmas: a skating rink with penguins beside the clubhouse
  function skatingRink(xm, { T, gr, rnd, Y0, live }) {
    // Christmas: a skating rink with penguins beside the clubhouse
    if (xm) {
      const wf = new T.Group();
      wf.position.set(GA.L.rink[0], Y0, GA.L.rink[1]);
      gr.add(wf);
      const pool = new T.Mesh(
        new T.CircleGeometry(1.35, 40),
        new T.MeshStandardMaterial({ color: '#CBEBFB', roughness: 0.15, metalness: 0.05 }),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.02;
      pool.scale.set(1, 0.75, 1);
      wf.add(pool);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2,
          o = xprop('icelump');
        o.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.05);
        o.scale.setScalar(1.4 + rnd() * 0.6);
        wf.add(o);
      }
      for (let k = 0; k < 3; k++) {
        const p = xprop(k ? 'pengbaby' : 'peng');
        p.scale.setScalar(k ? 1.6 : 2.4);
        wf.add(p);
        live.skaters.push({ m: p, r: 0.55 + k * 0.22, ph: k * 2.1, sp: 0.55 - k * 0.08 });
      }
    }
  }
  // a low rope fence along the outside of the main path
  function ropeFence(xm, { T, gr, Y0, loop }) {
    // the little things that make it a real place
    // low rope fence along the outside of the main walk
    if (!GA.HD) {
      const pts = loop.getSpacedPoints(160),
        cx = 0,
        cz = -6,
        posts = [],
        tops = [];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length],
          tx = q.x - p.x,
          tz = q.z - p.z,
          l = Math.hypot(tx, tz) || 1;
        let nx = -tz / l,
          nz = tx / l;
        if ((p.x + nx - cx) ** 2 + (p.z + nz - cz) ** 2 < (p.x - cx) ** 2 + (p.z - cz) ** 2) {
          nx = -nx;
          nz = -nz;
        }
        const x = p.x + nx * 0.85,
          z = p.z + nz * 0.85;
        tops.push(new T.Vector3(x, Y0 + 0.52 - (i % 2 ? 0.1 : 0), z));
        if (i % 2 === 0) posts.push([x, z]);
      });
      const pg = new T.CylinderGeometry(0.045, 0.05, 0.62, 8);
      pg.translate(0, 0.31, 0);
      const pm = GA.toon(xm ? '#FFFFFF' : '#8A5A35', xm ? 'g' : 'w'),
        im = new T.InstancedMesh(pg, pm, posts.length),
        M4 = new T.Matrix4();
      posts.forEach(([x, z], i) => {
        M4.makeTranslation(x, Y0, z);
        im.setMatrixAt(i, M4);
      });
      im.castShadow = true;
      gr.add(im);
      const cap = new T.InstancedMesh(
        new T.SphereGeometry(0.06, 10, 8),
        GA.toon(xm ? '#D9343F' : '#6E4428', 'g'),
        posts.length,
      );
      posts.forEach(([x, z], i) => {
        M4.makeTranslation(x, Y0 + 0.63, z);
        cap.setMatrixAt(i, M4);
      });
      gr.add(cap);
      gr.add(
        new T.Mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(tops, true), tops.length * 3, 0.018, 5, true),
          GA.toon(xm ? '#D9343F' : '#D8C08A', ''),
        ),
      );
    }
  }
  // grass tufts all over the lawns
  function grassTufts(xm, { T, gr, rnd, Y0, loop }) {
    if (!xm) {
      // grass tufts all over the lawns
      const bl = [],
        cl = [];
      for (let b = 0; b < 5; b++) {
        const a = (b / 5) * 6.28,
          lx = Math.cos(a) * 0.03,
          lz = Math.sin(a) * 0.03,
          hh = 0.09 + (b % 3) * 0.03,
          w = 0.012;
        bl.push(-w * Math.sin(a), 0, w * Math.cos(a), w * Math.sin(a), 0, -w * Math.cos(a), lx * 2.2, hh, lz * 2.2);
        cl.push(0.22, 0.5, 0.18, 0.22, 0.5, 0.18, 0.62, 0.86, 0.4);
      }
      const tg = new T.BufferGeometry();
      tg.setAttribute('position', new T.Float32BufferAttribute(bl, 3));
      tg.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
      tg.computeVertexNormals();
      const tm = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
        TT = [];
      for (let i = 0; i < 5200 && TT.length < 3600; i++) {
        const a = rnd() * 6.28,
          d = 2 + Math.sqrt(rnd()) * 26,
          x = Math.cos(a) * d,
          z = -6 + Math.sin(a) * d;
        if (!GA.free(x, z)) continue;
        TT.push([x, z, rnd() * 6.28, 0.7 + rnd() * 0.8]);
      }
      const ti = new T.InstancedMesh(tg, tm, TT.length),
        M4 = new T.Matrix4(),
        Q = new T.Quaternion(),
        V = new T.Vector3(),
        S3 = new T.Vector3(),
        up = new T.Vector3(0, 1, 0);
      TT.forEach(([x, z, r, k], i) => {
        Q.setFromAxisAngle(up, r);
        M4.compose(V.set(x, Y0, z), Q, S3.set(k, k, k));
        ti.setMatrixAt(i, M4);
      });
      gr.add(ti);
      const FB = [],
        C = ['#FF7BAC', '#FFFFFF', '#FFD93D', '#B48CFF', '#FF9F5A', '#7FC8FF'];
      for (let k = 0; k < 55; k++) {
        const p = loop.getPointAt(rnd()),
          a = rnd() * 6.28,
          d = 1.6 + rnd() * 2.4,
          x = p.x + Math.cos(a) * d,
          z = p.z + Math.sin(a) * d;
        if (!GA.free(x, z)) continue;
        const c = C[k % C.length];
        for (let i = 0; i < 9; i++) FB.push([x + (rnd() - 0.5) * 0.45, z + (rnd() - 0.5) * 0.45, c]);
      }
      const fg = new T.IcosahedronGeometry(0.028, 1);
      fg.scale(1, 0.6, 1);
      const fi = new T.InstancedMesh(fg, GA.toon('#FFFFFF', 'g'), FB.length),
        col = new T.Color();
      FB.forEach(([x, z, c], i) => {
        M4.makeTranslation(x, Y0 + 0.07 + rnd() * 0.04, z);
        fi.setMatrixAt(i, M4);
        fi.setColorAt(i, col.set(c));
      });
      gr.add(fi);
      const sg = new T.CylinderGeometry(0.004, 0.004, 0.08, 4);
      sg.translate(0, 0.04, 0);
      const si = new T.InstancedMesh(sg, new T.MeshLambertMaterial({ color: '#3E9A3E' }), FB.length);
      FB.forEach(([x, z], i) => {
        M4.makeTranslation(x, Y0, z);
        si.setMatrixAt(i, M4);
      });
      gr.add(si);
    }
  }
  // soft clouds drifting across the sky
  function driftingClouds(xm, { T, gr, rnd, live }) {
    // soft clouds drifting across the sky

    const ct = GA.canvasT(256, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) {
        const cx = 40 + i * 22 + Math.random() * 10,
          cy = 78 - Math.sin((i / 8) * Math.PI) * 30,
          r = 26 + Math.sin((i / 8) * Math.PI) * 20,
          g = x.createRadialGradient(cx, cy, 2, cx, cy, r);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.7, 'rgba(255,255,255,.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.beginPath();
        x.arc(cx, cy, r, 0, 7);
        x.fill();
      }
    });
    live.clouds = [];
    for (let i = 0; i < 9; i++) {
      const sp = new T.Sprite(
        new T.SpriteMaterial({
          map: ct,
          transparent: true,
          opacity: xm ? 0.85 : 0.95,
          fog: false,
          depthWrite: false,
        }),
      );
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.4,
        d = 70 + rnd() * 25;
      sp.position.set(Math.cos(a) * d, 16 + rnd() * 14, -6 + Math.sin(a) * d);
      sp.scale.set(26 + rnd() * 16, 12 + rnd() * 6, 1);
      gr.add(sp);
      live.clouds.push(sp);
    }
  }
  // Mini Golf: the whole park round the holes
  GA.grounds = (grp, xm) => allAtOnce(GA.groundSteps(grp, xm));
  GA.groundSteps = function* (grp, xm) {
    const T = GA.T,
      K = (hex, fl) => {
        const m = new T.MeshBasicMaterial();
        m.name = 'k|' + hex + '|' + (fl || '');
        return m;
      },
      gr = new T.Group();
    grp.add(gr);
    const rnd = L.randomFrom(xm ? 91 : 61);
    const M = (g, m) => GA.dress(new T.Mesh(g, m)),
      RAIL = xm ? '#D9343F' : '#B5713A',
      CAP = xm ? '#FFF8F1' : '#FFFFFF',
      FELT = xm ? '#2FA85A' : '#3BB561',
      SLAB = xm ? '#F3F6FC' : '#D8C7A6';
    const Y0 = -0.09,
      live = { grp: gr, flags: [], mills: [], falls: [], skaters: [], ripples: [], lights: [] };
    GA.G.live.push(live);
    const box = (w, h, d, hex, fl) => M(new T.BoxGeometry(w, h, d), K(hex, fl));
    // the other holes of the course
    const holes = [
      {
        x: -12.0,
        z: -8.5,
        ry: 0,
        pts: [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 3.4],
          [-0.6, 3.4],
        ],
        cup: [0, 3.05],
        feat: 'mill',
        n: 4,
      },
      {
        x: -12.4,
        z: -1.2,
        ry: 0,
        pts: [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 2.6],
          [-0.6, 2.6],
        ],
        cup: [0, 2.25],
        feat: 'hump',
        n: 9,
      },
      {
        x: 6.6,
        z: -1.4,
        ry: 0.3,
        pts: [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 1.4],
          [1.9, 1.4],
          [1.9, 2.6],
          [-0.6, 2.6],
        ],
        cup: [1.45, 2.0],
        feat: 'bump',
        n: 7,
        raise: 0.45,
      },
      {
        x: 7.3,
        z: -7.6,
        ry: -0.12,
        pts: [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 2.9],
          [-0.6, 2.9],
        ],
        cup: [0, 2.55],
        feat: 'tunnel',
        n: 5,
        raise: 0.9,
      },
      {
        x: -7.1,
        z: -10.0,
        ry: 0,
        pts: [
          [-0.6, 0],
          [0.6, 0],
          [0.6, 2.6],
          [-0.6, 2.6],
        ],
        cup: [0, 2.25],
        feat: 'bump2',
        n: 2,
      },
    ];
    const STONE = xm ? '#DCE4F1' : '#CDBB98',
      STONE2 = xm ? '#C6D3E8' : '#B9A57F';
    const stairs = (x0, z0, x1, z1, h, w) => {
      // stone steps from (x0,z0) on the ground up to (x1,z1) at height h, with side walls
      const sg = new T.Group(),
        L2 = Math.hypot(x1 - x0, z1 - z0),
        n = Math.max(3, Math.round(h / 0.16));
      sg.position.set(x0, Y0, z0);
      sg.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      gr.add(sg);
      for (let k = 0; k < n; k++) {
        const st = box(w, (h * (k + 1)) / n, L2 / n + 0.01, k % 2 ? STONE : STONE2, '');
        st.position.set(0, (h * (k + 1)) / n / 2, ((k + 0.5) * L2) / n);
        sg.add(st);
      }
      for (const sx of [-1, 1]) {
        const wl = new T.Shape([
            new T.Vector2(0, 0),
            new T.Vector2(L2, 0),
            new T.Vector2(L2, h + 0.14),
            new T.Vector2(L2 / n, h / n + 0.14),
            new T.Vector2(0, 0.14),
          ]),
          wm = M(
            new T.ExtrudeGeometry(wl, {
              depth: 0.1,
              bevelEnabled: true,
              bevelThickness: 0.02,
              bevelSize: 0.02,
              bevelSegments: 2,
            }),
            K(STONE2, ''),
          );
        wm.rotation.y = -Math.PI / 2;
        wm.position.set(sx * (w / 2 + 0.05) - 0.05 * (sx < 0 ? 0 : 0) + (sx > 0 ? 0.05 : -0.05) - 0.05 + 0.05, 0, 0);
        wm.position.x = sx * (w / 2 + 0.06) + 0.05;
        sg.add(wm);
      }
      return sg;
    };
    const signT = n =>
      GA.canvasT(128, 128, (x, w, h) => {
        x.fillStyle = xm ? '#D9343F' : '#2E8B4E';
        x.beginPath();
        x.roundRect(6, 6, w - 12, h - 12, 22);
        x.fill();
        x.lineWidth = 8;
        x.strokeStyle = '#FFF8EC';
        x.stroke();
        x.fillStyle = '#FFF8EC';
        x.font = '900 74px system-ui, sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(n, w / 2, h / 2 + 4);
      });
    yield;
    otherHoles(xm, { T, K, gr, rnd, M, RAIL, CAP, FELT, SLAB, Y0, live, box, holes, STONE2, stairs, signT });
    // winding paved paths with curbs, a river from the falls, bridges, the mountain, trees, lamps and benches
    const LY = GA.L,
      curve = (P, closed) =>
        new T.CatmullRomCurve3(
          P.map(([x, z]) => new T.Vector3(x, 0, z)),
          !!closed,
          'centripetal',
          0.5,
        );
    const ribbon = (cv, w, y, mat, vs, n) => {
      // a flat strip along a curve, uv v = distance / vs
      const N = n || 200,
        pos = [],
        uv = [],
        idx = [];
      let d = 0,
        prev = null;
      for (let i = 0; i <= N; i++) {
        const p = cv.getPointAt(i / N),
          tg = cv.getTangentAt(i / N),
          nx = -tg.z,
          nz = tg.x,
          nl = Math.hypot(nx, nz) || 1;
        if (prev) d += p.distanceTo(prev);
        prev = p;
        for (const sd of [-1, 1]) {
          pos.push(p.x + ((nx / nl) * sd * w) / 2, Y0 + y, p.z + ((nz / nl) * sd * w) / 2);
          uv.push(sd < 0 ? 0 : 1, d / vs);
        }
        if (i < N) {
          const k = i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const g2 = new T.BufferGeometry();
      g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g2.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g2.setIndex(idx);
      g2.computeVertexNormals();
      const m = new T.Mesh(g2, mat);
      m.receiveShadow = true;
      gr.add(m);
      return m;
    };
    const paveT = GA.canvasT(
      128,
      128,
      (x, w, h) => {
        x.fillStyle = xm ? '#B9C6DA' : '#B9A27A';
        x.fillRect(0, 0, w, h);
        const st = (a, b, c, d, col) => {
          x.fillStyle = col;
          x.beginPath();
          x.roundRect(a + 3, b + 3, c - 6, d - 6, 12);
          x.fill();
        };
        st(0, 0, 70, 60, xm ? '#E6ECF6' : '#EADBC0');
        st(70, 0, 58, 60, xm ? '#DCE4F1' : '#E2D0B0');
        st(0, 60, 50, 68, xm ? '#DFE7F3' : '#E6D6B8');
        st(50, 60, 78, 68, xm ? '#E9EEF7' : '#EEE1C8');
      },
      true,
    );
    const paveM = new T.MeshStandardMaterial({ map: paveT, roughness: 0.85 }),
      curbM = new T.MeshStandardMaterial({ color: xm ? '#FFFFFF' : '#9C8A6A', roughness: 0.7 });
    const walk = (P, closed, w) => {
      const cv = curve(P, closed),
        n = Math.round(cv.getLength() * 8);
      ribbon(cv, w, 0.014, paveM, 0.7, n);
      for (const sd of [-1, 1]) {
        const off = new T.CatmullRomCurve3(
          cv.getSpacedPoints(n).map((p, i, A) => {
            const q = A[Math.min(A.length - 1, i + 1)],
              r = A[Math.max(0, i - 1)],
              tx = q.x - r.x,
              tz = q.z - r.z,
              l = Math.hypot(tx, tz) || 1;
            return new T.Vector3(p.x - ((tz / l) * sd * w) / 2, 0, p.z + ((tx / l) * sd * w) / 2);
          }),
          closed,
        );
        ribbon(off, 0.07, 0.03, curbM, 1, n);
      }
      return cv;
    };
    yield;
    const loop = GA.coursePaths ? GA.coursePaths(gr, xm) : walk(LY.loop, true, 1.3);
    if (!GA.coursePaths) {
      walk(LY.left, false, 1.1);
      walk(LY.leftB, false, 1.0);
    }
    yield;
    const near = (x, z) => {
      let b = null,
        bd = 1e9;
      for (const p of loop.getSpacedPoints(300)) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < bd) {
          bd = d;
          b = p;
        }
      }
      return [b.x, b.z];
    };
    for (const H of GA.HD ? [] : holes)
      if (H.x > -10 && !H.raise) {
        const c = Math.cos(H.ry),
          sn = Math.sin(H.ry),
          t = [H.x + 0.6 * sn, H.z + 0.6 * c];
        walk([near(t[0], t[1]), t], false, 1.0);
      }
    for (const H of GA.HD ? [] : holes) if (H.stair) walk([near(H.stair[0], H.stair[1]), H.stair], false, 1.0);
    {
      const [a, b] = LY.stairs[0];
      walk([near(a, b), [a, b + 0.2]], false, 1.1);
      stairs(a, b, LY.stairs[1][0], LY.stairs[1][1], LY.stairs[2], 1.2);
    }
    // the river: moving water from the falls pool out to a lagoon, stones (snow) along both banks
    const flowT = GA.waterT(xm),
      flowM = GA.waterM(xm, 4); // the river draws over the creek where they join
    const riv = curve(LY.river),
      rN = Math.round(riv.getLength() * 6);
    ribbon(riv, GA.HD ? 1.8 : 0.95, GA.HD ? 0.042 : 0.008, flowM, 1.5, rN);
    if (!live.falls.includes(flowT)) live.falls.push(flowT);
    const bedM = new T.MeshStandardMaterial({
      color: xm ? '#E6EEF8' : '#8C7A5C',
      roughness: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    ribbon(riv, GA.HD ? 2.25 : 1.25, GA.HD ? 0.032 : 0.004, bedM, 1, rN);
    yield;
    riverStones(xm, { T, gr, rnd, Y0, riv, rN });
    yield;
    lagoon(xm, { T, gr, Y0, LY, flowM });
    riverBridge(xm, gr, Y0, LY);
    yield;
    mountain(xm, { T, gr, rnd, Y0, live, LY, flowM });
    yield;
    // trees along the paths (palms near the falls in the park), lamps / torches and benches
    const TP = n => GA.dress(GA.glb.park.getObjectByName(n).clone(true)),
      TF = n => GA.dress(GA.glb.falls.getObjectByName(n).clone(true));
    yield;
    pathTrees(xm, { gr, rnd, Y0, live, loop, TP, TF });
    yield;
    clubhouse(xm, { T, K, gr, M, Y0, live, box });
    yield;
    // giant golf ball on a tee
    const ballT = GA.canvasT(512, 256, (x, w, h) => {
      x.fillStyle = '#FFFFFF';
      x.fillRect(0, 0, w, h);
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 24; i++) {
          const cx = ((i + (j % 2) * 0.5) / 24) * w,
            cy = ((j + 0.5) / 9) * h,
            g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 10);
          g.addColorStop(0, 'rgba(150,160,180,.55)');
          g.addColorStop(1, 'rgba(150,160,180,0)');
          x.fillStyle = g;
          x.beginPath();
          x.arc(cx, cy, 10, 0, 7);
          x.fill();
        }
    });
    const gb = new T.Group();
    gb.position.set(GA.L.ball[0], Y0, GA.L.ball[1]);
    gr.add(gb);
    const teeG = M(new T.CylinderGeometry(0.32, 0.07, 0.75, 20), K(xm ? '#D9343F' : '#FF4F5E', 'g'));
    teeG.position.y = 0.55;
    const teeB = M(new T.CylinderGeometry(0.08, 0.08, 0.3, 12), K(xm ? '#D9343F' : '#FF4F5E', 'g'));
    teeB.position.y = 0.15;
    const ped = M(new T.CylinderGeometry(0.75, 0.85, 0.18, 28), K(xm ? '#FFFFFF' : '#8FCB6A', ''));
    ped.position.y = 0.09;
    gb.add(ped, teeB, teeG);
    const ball = new T.Mesh(
      new T.SphereGeometry(0.85, 48, 32),
      new T.MeshPhysicalMaterial({ map: ballT, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.1 }),
    );
    ball.position.y = 1.75;
    ball.castShadow = true;
    gb.add(ball);
    live.ball = ball;
    ballSantaHat(xm, { T, K, M, gb });
    yield;
    skatingRink(xm, { T, gr, rnd, Y0, live });
    yield;
    ropeFence(xm, { T, gr, Y0, loop });
    yield;
    grassTufts(xm, { T, gr, rnd, Y0, loop });
    yield;
    driftingClouds(xm, { T, gr, rnd, live });
    if (GA.statics) {
      yield* GA.staticSteps(gr, xm, live);
      yield* GA.fillSteps(gr, xm);
    }
    return gr;
  };

  // Mini Golf: where each hole of Sunny Park and Christmas Village lies
  const tick2 = GA.tick;
  GA.tick = t => {
    tick2(t);
    for (const L of GA.G.live) {
      if (!L.grp.parent || !L.grp.parent.visible) continue;
      for (const f of L.flags) f.m.rotation.y = Math.sin(t * 2.4 + f.ph) * 0.35;
      for (const s of L.mills) s.rotation.z = -t * 1.1;
      for (const tx of L.falls) tx.offset.y = -(t * 0.9) % 1;
      for (const tx of L.fast || []) tx.offset.y = -(t * 1.7) % 1;
      if (L.mist) {
        const A = L.mist.geo.attributes.position,
          S = L.mist.seeds;
        for (let i = 0; i < S.length; i++) {
          const q = S[i],
            k = (t * q.sp + q.ph) % 1;
          A.setXYZ(i, q.x + Math.sin(t + i) * 0.05, q.y + k * 0.55, q.z + k * 0.25);
        }
        A.needsUpdate = true;
      }
      if (L.foam) {
        const A = L.foam.geo.attributes.position,
          S = L.foam.seeds;
        for (let i = 0; i < S.length; i++) {
          const q = S[i],
            k = (t * q.sp + q.ph / 6.28) % 1,
            a = q.ph + t * 0.7;
          A.setXYZ(
            i,
            q.x + Math.cos(a) * q.w * (0.2 + k * 0.8),
            q.y + Math.sin(k * 3.14) * 0.05,
            q.z + Math.sin(a) * 0.25 * (0.2 + k),
          );
        }
        A.needsUpdate = true;
      }
      for (const c of L.clouds || []) {
        c.position.x += 0.004;
        if (c.position.x > 90) c.position.x = -90;
      }
      for (const r of L.ripples) {
        const k = (t * 0.45 + r.ph) % 1;
        r.m.scale.setScalar(1 + k * 5);
        r.m.material.opacity = 0.55 * (1 - k);
      }
      for (const s of L.skaters) {
        const a = t * s.sp + s.ph;
        s.m.position.set(Math.cos(a) * s.r * 1.4, 0.02, Math.sin(a) * s.r);
        s.m.rotation.y = -a;
        s.m.rotation.z = Math.sin(t * 4 + s.ph) * 0.08;
      }
      for (const l of L.lights) l.gm.opacity = 0.45 + 0.45 * Math.max(0, Math.sin(t * 1.5 + l.ph)) ** 2;
      if (L.ball) L.ball.rotation.y = t * 0.25;
    }
  };
  /*
   * all 9 real holes of the course laid out in three rows with paved walks round and between every
   * green, like a real mini golf course. The hole you play is still built at the origin exactly as
   * before (same physics, swing and windmill clock); the whole course is slid so that hole sits in
   * its own spot, and the other 8 holes are drawn as scenery.
   */
  GA.HD = {
    park: [
      {
        course: 'park',
        name: 'Straight Start',
        par: 2,
        felt: [{ x0: -0.6, x1: 0.6, y0: 0, y1: 5 }],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 5],
            [-0.6, 5],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 4.3],
      },
      {
        course: 'park',
        name: 'Dogleg Right',
        par: 2,
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 4 },
          { x0: 0.6, x1: 3.4, y0: 2.8, y1: 4 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 2.8],
            [3.4, 2.8],
            [3.4, 4],
            [-0.6, 4],
          ],
        ],
        tee: [0, 0.5],
        cup: [2.85, 3.4],
        bump: [[-0.2, 3.6, 0.12]],
      },
      {
        course: 'park',
        name: 'Bumper Garden',
        par: 3,
        felt: [{ x0: -0.9, x1: 0.9, y0: 0, y1: 6 }],
        loops: [
          [
            [-0.9, 0],
            [0.9, 0],
            [0.9, 6],
            [-0.9, 6],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 5.4],
        bump: [
          [0, 2, 0.15],
          [-0.45, 3, 0.12],
          [0.45, 3, 0.12],
          [0, 4, 0.15],
          [-0.6, 4.6, 0.1],
          [0.6, 4.6, 0.1],
        ],
      },
      {
        course: 'park',
        name: 'Hill Top',
        par: 2,
        felt: [{ x0: -0.7, x1: 0.7, y0: 0, y1: 5.5 }],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 5.5],
            [-0.7, 5.5],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 4.9],
        hills: [[0, 2.8, 0.13, 0.5]],
      },
      {
        course: 'park',
        name: 'Windmill',
        par: 3,
        felt: [{ x0: -0.7, x1: 0.7, y0: 0, y1: 7 }],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 7],
            [-0.7, 7],
          ],
        ],
        lines: [
          [
            [-0.7, 3.2],
            [-0.15, 3.2],
            [-0.15, 3.9],
            [-0.7, 3.9],
          ],
          [
            [0.7, 3.2],
            [0.15, 3.2],
            [0.15, 3.9],
            [0.7, 3.9],
          ],
        ],
        tee: [0, 0.5],
        cup: [0.2, 6.2],
        mill: { y: 3.2, g0: -0.15, g1: 0.15, w: 1.6 },
      },
      {
        course: 'park',
        name: 'Duck Pond',
        par: 3,
        felt: [{ x0: -1, x1: 1, y0: 0, y1: 6.5 }],
        loops: [
          [
            [-1, 0],
            [1, 0],
            [1, 6.5],
            [-1, 6.5],
          ],
        ],
        tee: [0.3, 0.5],
        cup: [0.4, 5.8],
        bump: [[-0.2, 4.6, 0.12]],
        water: [{ x0: -0.55, x1: 1, y0: 2.6, y1: 3.7 }],
      },
      {
        course: 'park',
        name: 'Sand Corner',
        par: 3,
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 3.2 },
          { x0: 0.6, x1: 3.6, y0: 2.2, y1: 3.2 },
          { x0: 2.4, x1: 3.6, y0: 3.2, y1: 6.2 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 2.2],
            [3.6, 2.2],
            [3.6, 6.2],
            [2.4, 6.2],
            [2.4, 3.2],
            [-0.6, 3.2],
          ],
        ],
        tee: [0, 0.5],
        cup: [3, 5.6],
        sand: [{ x0: 2.6, x1: 3.6, y0: 2.2, y1: 3 }],
        hills: [[3, 4.3, -0.05, 0.35]],
      },
      {
        course: 'park',
        name: 'Volcano',
        par: 3,
        felt: [{ x0: -0.9, x1: 0.9, y0: 0, y1: 6 }],
        loops: [
          [
            [-0.9, 0],
            [0.9, 0],
            [0.9, 6],
            [-0.9, 6],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 4.5],
        bump: [
          [-0.5, 2.4, 0.12],
          [0.5, 2.4, 0.12],
        ],
        hills: [
          [0, 4.5, 0.11, 0.42],
          [0, 4.5, -0.035, 0.09],
        ],
      },
      {
        course: 'park',
        name: 'Grand Finale',
        par: 4,
        felt: [{ x0: -0.9, x1: 0.9, y0: 0, y1: 8 }],
        loops: [
          [
            [-0.9, 0],
            [0.9, 0],
            [0.9, 8],
            [-0.9, 8],
          ],
        ],
        lines: [
          [
            [-0.12, 2.5],
            [0.12, 2.5],
            [0.12, 5],
            [-0.12, 5],
            [-0.12, 2.5],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 7.4],
        bump: [
          [-0.25, 7.1, 0.1],
          [0.25, 7.1, 0.1],
          [0, 6.75, 0.1],
        ],
        sand: [{ x0: 0.2, x1: 0.9, y0: 3.2, y1: 4.2 }],
        water: [{ x0: -0.9, x1: -0.35, y0: 5.6, y1: 6.2 }],
        hills: [[-0.5, 3.7, 0.08, 0.3]],
      },
    ],
    xmas: [
      {
        course: 'xmas',
        name: 'Candy Cane Lane',
        par: 2,
        felt: [{ x0: -0.7, x1: 0.7, y0: 0, y1: 5.5 }],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 5.5],
            [-0.7, 5.5],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 4.9],
        bump: [
          [-0.38, 2.2, 0.09],
          [0.38, 3.4, 0.09],
        ],
      },
      {
        course: 'xmas',
        name: 'Snowman Slalom',
        par: 3,
        felt: [{ x0: -0.9, x1: 0.9, y0: 0, y1: 6.5 }],
        loops: [
          [
            [-0.9, 0],
            [0.9, 0],
            [0.9, 6.5],
            [-0.9, 6.5],
          ],
        ],
        tee: [0, 0.5],
        cup: [0.3, 5.8],
        bump: [
          [-0.4, 2, 0.14],
          [0.4, 3.2, 0.14],
          [-0.4, 4.4, 0.14],
        ],
      },
      {
        course: 'xmas',
        name: 'Gingerbread House',
        par: 3,
        felt: [{ x0: -0.75, x1: 0.75, y0: 0, y1: 7.2 }],
        loops: [
          [
            [-0.75, 0],
            [0.75, 0],
            [0.75, 7.2],
            [-0.75, 7.2],
          ],
        ],
        lines: [
          [
            [-0.75, 3.6],
            [-0.15, 3.6],
            [-0.15, 4.3],
            [-0.75, 4.3],
          ],
          [
            [0.75, 3.6],
            [0.15, 3.6],
            [0.15, 4.3],
            [0.75, 4.3],
          ],
        ],
        tee: [0, 0.5],
        cup: [-0.25, 6.4],
        mill: { y: 3.6, g0: -0.15, g1: 0.15, w: 1.3 },
      },
      {
        course: 'xmas',
        name: 'Frozen Pond',
        par: 3,
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 4 },
          { x0: -3.4, x1: -0.6, y0: 2.8, y1: 4 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 4],
            [-3.4, 4],
            [-3.4, 2.8],
            [-0.6, 2.8],
          ],
        ],
        tee: [0, 0.5],
        cup: [-2.85, 3.45],
        water: [{ x0: -2.3, x1: -1.3, y0: 2.8, y1: 3.25 }],
      },
      {
        course: 'xmas',
        name: 'Sled Hill',
        par: 2,
        felt: [{ x0: -0.7, x1: 0.7, y0: 0, y1: 6 }],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 6],
            [-0.7, 6],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 5.3],
        hills: [
          [-0.3, 2.5, 0.1, 0.4],
          [0.3, 3.7, 0.1, 0.4],
        ],
      },
      {
        course: 'xmas',
        name: 'Snow Drift Corner',
        par: 3,
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 3.4 },
          { x0: 0.6, x1: 3.2, y0: 2.2, y1: 3.4 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 2.2],
            [3.2, 2.2],
            [3.2, 3.4],
            [-0.6, 3.4],
          ],
        ],
        tee: [0, 0.5],
        cup: [2.65, 2.85],
        sand: [
          { x0: 1.3, x1: 2.1, y0: 2.2, y1: 2.75 },
          { x0: -0.6, x1: -0.05, y0: 2.7, y1: 3.4 },
        ],
      },
      {
        course: 'xmas',
        name: "Santa's Chimney",
        par: 3,
        felt: [{ x0: -0.9, x1: 0.9, y0: 0, y1: 6 }],
        loops: [
          [
            [-0.9, 0],
            [0.9, 0],
            [0.9, 6],
            [-0.9, 6],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 4.6],
        bump: [
          [-0.45, 3, 0.11],
          [0.45, 3, 0.11],
          [0, 2.1, 0.1],
        ],
        hills: [
          [0, 4.6, 0.09, 0.4],
          [0, 4.6, -0.03, 0.09],
        ],
      },
      {
        course: 'xmas',
        name: 'Reindeer Run',
        par: 3,
        felt: [{ x0: -1, x1: 1, y0: 0, y1: 6.5 }],
        loops: [
          [
            [-1, 0],
            [1, 0],
            [1, 6.5],
            [-1, 6.5],
          ],
        ],
        lines: [
          [
            [-0.1, 1.8],
            [0.1, 1.8],
            [0.1, 4.2],
            [-0.1, 4.2],
            [-0.1, 1.8],
          ],
        ],
        tee: [0, 0.5],
        cup: [0.2, 5.7],
        bump: [[-0.55, 3, 0.1]],
        water: [{ x0: 0.45, x1: 1, y0: 2.4, y1: 3.4 }],
      },
      {
        course: 'xmas',
        name: 'North Pole Finale',
        par: 4,
        felt: [{ x0: -0.9, x1: 0.9, y0: 0, y1: 8.5 }],
        loops: [
          [
            [-0.9, 0],
            [0.9, 0],
            [0.9, 8.5],
            [-0.9, 8.5],
          ],
        ],
        tee: [0, 0.5],
        cup: [0, 7.8],
        bump: [
          [-0.25, 7.5, 0.1],
          [0.25, 7.5, 0.1],
          [0, 7.15, 0.1],
        ],
        sand: [{ x0: -0.9, x1: -0.3, y0: 3, y1: 4 }],
        water: [{ x0: 0.35, x1: 0.9, y0: 5.4, y1: 6 }],
        hills: [[0.4, 3.5, 0.08, 0.3]],
      },
    ],
  };

  // Mini Golf: turns the greens, bends the rows and draws the walks between them
  /*
   * greens turned at their own angles, rows bowed and staggered, walks traced down the middle of the
   * grass between greens so they curve with them, and a rounded fringe with a stone edge round every
   * green so the shapes read soft like the reference courses. The hole you play keeps its exact felt
   * and rails (physics untouched); the whole course is turned and slid so that hole sits square in
   * front of you.
   */
  GA.CAVE = { 'Straight Start': 2.5, 'Candy Cane Lane': 2.8 }; // the green that runs through the rock tunnel (centre y on the green)
  GA.xtra = h =>
    (h.mill ? [{ x0: -h.mill.w / 2, x1: h.mill.w / 2, y0: h.mill.y - 0.2, y1: h.mill.y + 0.9 }] : []).concat(
      GA.CAVE[h.name] != null ? [{ x0: -2.2, x1: 2.2, y0: GA.CAVE[h.name] - 1.3, y1: GA.CAVE[h.name] + 1.3 }] : [],
    );
  const GREEN = new WeakMap(); // a hole's rectangles, put together once: slotD runs hundreds of thousands of times
  GA.slotD = (s, h, x, z) => {
    if (s.turn !== s.rot) {
      s.turn = s.rot;
      s.cos = Math.cos(s.rot);
      s.sin = Math.sin(s.rot);
    }
    let green = GREEN.get(h);
    if (!green) GREEN.set(h, (green = h.felt.concat(GA.xtra(h))));
    const dx = x - s.X,
      dz = z - s.Z,
      lx = dx * s.cos - dz * s.sin,
      ly = -(dx * s.sin + dz * s.cos);
    let least = 1e18;
    for (const r of green) {
      const ex = Math.max(r.x0 - lx, 0, lx - r.x1),
        ey = Math.max(r.y0 - ly, 0, ly - r.y1);
      least = Math.min(least, ex * ex + ey * ey);
    }
    return Math.sqrt(least);
  };
  GA.mkLay = key => allAtOnce(GA.laySteps(key));
  GA.laySteps = function* (key) {
    const lay = yield* (function* () {
      const HD = GA.HD[key],
        ROT =
          key === 'xmas'
            ? [0.22, -0.17, 0.3, -0.12, 0.2, -0.28, 0.14, -0.22, 0.08]
            : [-0.2, 0.26, -0.12, 0.3, -0.24, 0.16, 0.22, -0.27, 0.1];
      const pts = HD.map(h => {
        const P = [];
        for (const r of h.felt.concat(GA.xtra(h))) {
          const nx = Math.ceil((r.x1 - r.x0) / 0.3),
            ny = Math.ceil((r.y1 - r.y0) / 0.3);
          for (let i = 0; i <= nx; i++) for (const y of [r.y0, r.y1]) P.push([r.x0 + ((r.x1 - r.x0) * i) / nx, y]);
          for (let j = 0; j <= ny; j++) for (const x of [r.x0, r.x1]) P.push([x, r.y0 + ((r.y1 - r.y0) * j) / ny]);
        }
        return P;
      });
      const world = (s, [lx, ly]) => {
        const c = Math.cos(s.rot),
          n = Math.sin(s.rot),
          lz = -ly;
        return [s.X + lx * c + lz * n, s.Z - lx * n + lz * c];
      };
      const gap = (i, k, S) => {
        let d = 1e9;
        for (const p of pts[i]) {
          const [x, z] = world(S[i], p);
          d = Math.min(d, GA.slotD(S[k], HD[k], x, z));
        }
        return d;
      };
      const rows = [
          [0, 1, 2],
          [5, 4, 3],
          [6, 7, 8],
        ],
        S = [],
        BOW = [0.9, -0.7, 0.8],
        JIT = [
          [0, 0.5, 0.2],
          [0.4, 0, 0.6],
          [0.2, 0.6, 0],
        ];
      let rowZ = 0;
      const done = [];
      for (const [r, row] of rows.entries()) {
        let X = 0;
        for (const [j, i] of row.entries()) {
          yield;
          S[i] = { X, Z: rowZ, rot: ROT[i] };
          if (j) {
            const L = row[j - 1];
            while (gap(i, L, S) < 2.6 || gap(L, i, S) < 2.6) S[i].X += 0.1;
          }
          X = S[i].X;
        }
        const xs = row.map(i => S[i].X),
          mid = (Math.min(...xs) + Math.max(...xs)) / 2,
          hw = Math.max(1, (Math.max(...xs) - Math.min(...xs)) / 2);
        const setZ = z0 =>
          row.forEach((i, j) => {
            S[i].Z = z0 - JIT[r][j] + BOW[r] * (S[i].X / hw) ** 2;
          });
        row.forEach(i => (S[i].X -= mid));
        setZ(rowZ);
        if (done.length) {
          const ok = () =>
            row.every(i =>
              done.every(k => gap(i, k, S) >= (r === 2 ? 8.2 : 3.3) && gap(k, i, S) >= (r === 2 ? 8.2 : 3.3)),
            );
          while (!ok()) {
            yield;
            rowZ -= 0.1;
            setZ(rowZ);
          }
        }
        done.push(...row);
        rowZ -= 3.5;
      }
      const slots = S.map((s, i) => {
        const W = pts[i].map(p => world(s, p));
        return Object.assign(s, {
          x0w: Math.min(...W.map(p => p[0])),
          x1w: Math.max(...W.map(p => p[0])),
          z0w: Math.min(...W.map(p => p[1])),
          z1w: Math.max(...W.map(p => p[1])),
        });
      });
      const dRow = (r, x, z) => Math.min(...rows[r].map(i => GA.slotD(slots[i], HD[i], x, z)));
      const sm = (P, n) => {
        for (let q = 0; q < n; q++)
          P = P.map((p, i) =>
            i === 0 || i === P.length - 1
              ? p
              : [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4],
          );
        return P;
      };
      // one outer walk down each side of the whole course, 1.6 m out from the greens; four winding cross walks (in front of row 0
      // the middle of the grass between rows, behind row 2). Greens in a row are split by planted beds, not walks (like the refs).
      const dAll = (x, z) => Math.min(dRow(0, x, z), dRow(1, x, z), dRow(2, x, z)),
        CL = 1.6;
      const zTop = Math.max(...slots.map(s => s.z1w)) + 3,
        zBot = Math.min(...slots.map(s => s.z0w)) - 3,
        xL0 = Math.min(...slots.map(s => s.x0w)) - 5,
        xR0 = Math.max(...slots.map(s => s.x1w)) + 5;
      // one winding walk all round the course (1.6 m off the outer greens, bridging the gaps between rows), and two cross walks
      // down the middle of the grass between the rows. Greens in a row are split by planted beds, not walks (like the refs).
      const cx0 = slots.reduce((s, q) => s + q.X, 0) / 9,
        cz0 = (zTop + zBot) / 2,
        NA = 180,
        RR = [];
      for (let k = 0; k < NA; k++) {
        const a = (k / NA) * 6.2832,
          ux = Math.cos(a),
          uz = Math.sin(a);
        let r = 30;
        while (r > 1 && dAll(cx0 + ux * r, cz0 + uz * r) > CL) r -= 0.05;
        RR.push(r);
        yield;
      }
      let RW = RR.map((r, k) => {
        let m = 0;
        for (let q = -7; q <= 7; q++) m = Math.max(m, RR[(k + q + NA) % NA]);
        return m;
      });
      for (let p = 0; p < 6; p++) RW = RW.map((r, k) => (RW[(k + NA - 1) % NA] + 2 * r + RW[(k + 1) % NA]) / 4);
      const loop = RW.map((r, k) => {
        const a = (k / NA) * 6.2832;
        return [cx0 + Math.cos(a) * r, cz0 + Math.sin(a) * r];
      });
      const inLoop = (x, z) => {
        let c = false;
        for (let i = 0, j = NA - 1; i < NA; j = i++) {
          const [xi, zi] = loop[i],
            [xj, zj] = loop[j];
          if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
        }
        return c;
      };
      const near = (x, z) =>
        loop.reduce((b, p) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? p : b), loop[0]);
      const paths = [loop.filter((p, k) => k % 2 === 0).concat([loop[0]])];
      let stream = null;
      {
        const P = [],
          S2 = [];
        for (let x = xL0 - 4; x <= xR0 + 4.01; x += 0.4) {
          let z = Math.min(...rows[1].map(i => slots[i].z0w)) - 0.2;
          const zlo = Math.min(...rows[2].map(i => slots[i].z1w)) + 1.1,
            zhi = Math.max(...rows[1].map(i => slots[i].z0w)) - 1.15;
          while (dRow(2, x, z) > CL && z > zlo) z -= 0.05;
          P.push([x, z]);
          let zt = z + 0.6;
          while (dRow(1, x, zt) > 1.15 && zt < zhi) zt += 0.05;
          S2.push([x, z + 0.55 + 1.75, zt - 1.75]);
          yield;
        }
        const Q = sm(P, 4).filter(([x, z]) => inLoop(x, z));
        if (Q.length > 1) paths.push([near(...Q[0])].concat(Q, [near(...Q[Q.length - 1])]));
        const xa = Math.min(...loop.map(p => p[0])) - 2.2,
          xb = Math.max(...loop.map(p => p[0])) + 2.2;
        const B = sm(
            S2.map(([x, a]) => [x, a]),
            8,
          ),
          Tp = sm(
            S2.map(([x, , b]) => [x, b]),
            8,
          );
        stream = sm(
          B.map(([x, lo], i) => {
            const hi = Math.max(lo, Tp[i][1]),
              mid = (lo + hi) / 2,
              amp = Math.min(1.6, (hi - lo) / 2);
            return [x, mid + amp * Math.sin(x * 0.62 + 1.1) * 0.95 + Math.sin(x * 1.37) * 0.12 * amp];
          }),
          3,
        ).filter(([x]) => x >= xa && x <= xb);
      }
      for (let c = 1; c <= 1; c++) {
        const P = [];
        for (let x = xL0; x <= xR0 + 0.01; x += 0.4) {
          let z = Math.min(...rows[c - 1].map(i => slots[i].z0w)) + 0.5;
          const zs = Math.min(...rows[c].map(i => slots[i].z0w)),
            zu = Math.max(...rows[c - 1].map(i => slots[i].z1w));
          if (dRow(c - 1, x, z) >= dRow(c, x, z)) while (z < zu && dRow(c - 1, x, z) >= dRow(c, x, z)) z += 0.05;
          else while (z > zs && dRow(c - 1, x, z) < dRow(c, x, z)) z -= 0.05;
          P.push([x, z]);
          yield;
        }
        const Q = sm(P, 4).filter(([x, z]) => inLoop(x, z));
        if (Q.length > 1) paths.push([near(...Q[0])].concat(Q, [near(...Q[Q.length - 1])]));
      }
      const front = loop.filter(p => p[1] > cz0).reduce((b, p) => (Math.abs(p[0]) < Math.abs(b[0]) ? p : b));
      const corZ = (c, x) => front[1],
        side = rows.map(() => ({ xl: Math.min(...loop.map(p => p[0])), xr: Math.max(...loop.map(p => p[0])) }));
      const xl = Math.min(...side.map(s => s.xl)),
        xr = Math.max(...side.map(s => s.xr)),
        zEnd = Math.min(...loop.map(p => p[1]));
      paths.push([
        [0, corZ(0, 0)],
        [0.4, corZ(0, 0) + 1.2],
        [-0.3, corZ(0, 0) + 2.6],
        [0, Math.max(5.6, corZ(0, 0) + 4)],
      ]); // entrance from the front
      const rowInfo = rows.map((row, r) => {
        const Z = Math.max(...row.map(i => slots[i].z1w)),
          Zb = Math.min(...row.map(i => slots[i].z0w));
        return { Z, Lm: Z - Zb, xl: side[r].xl, xr: side[r].xr };
      });
      const bridges = [];
      if (stream)
        for (let i = 0; i < NA; i++) {
          const a = loop[i],
            b = loop[(i + 1) % NA];
          for (let k = 0; k + 1 < stream.length; k++) {
            const c = stream[k],
              d = stream[k + 1],
              den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
            if (Math.abs(den) < 1e-9) continue;
            const u = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den,
              v = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
            if (u >= 0 && u <= 1 && v >= 0 && v <= 1)
              bridges.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]);
          }
        }
      return {
        slots,
        rows: rowInfo,
        zEnd,
        xl,
        xr,
        paths,
        loop,
        stream,
        bridges,
        box: [xl - 1.2, xr + 1.2, zEnd - 1.2, Math.max(3.6, corZ(0, 0) + 1.5)],
      };
    })();
    GA.lay = lay;
    GA.L = Object.assign({}, GA.L0, {
      mtn: [0, GA.lay.zEnd - 5.4],
      ms: 1.6,
      lagoon: [GA.lay.xl - 3.2, 3.4],
      bridge: null,
      ball: [GA.lay.xr + 2.6, 3.0],
      rink: [GA.lay.xr + 3.6, GA.lay.rows[1].Z - GA.lay.rows[1].Lm / 2],
      club: null,
      stairs: [[7.8, GA.lay.zEnd - 5.2], [7.8, GA.lay.zEnd - 8.2], 2.08],
    });
    {
      const L = GA.L,
        m = L.mtn,
        xl = GA.lay.xl;
      L.river = [
        [m[0] - 6.2, m[1] + 1.5],
        [xl - 4.4, m[1] + 3.6],
        [xl - 4.6, GA.lay.rows[2].Z - 3],
        [xl - 3.6, GA.lay.rows[1].Z - 2],
        [xl - 4.3, GA.lay.rows[0].Z - 3.5],
        [xl - 3.6, 1.2],
        [L.lagoon[0] + 0.4, L.lagoon[1] - 1.2],
      ];
      {
        const R0 = L.river,
          P = [];
        for (let i = 0; i + 1 < R0.length; i++) {
          const [a, b] = R0[i],
            [c, d] = R0[i + 1],
            n = Math.max(2, Math.round(Math.hypot(c - a, d - b) / 0.5));
          for (let k = 0; k < n; k++) P.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n]);
        }
        P.push(R0[R0.length - 1]);
        const smo = (Q, n) => {
          for (let k = 0; k < n; k++)
            Q = Q.map((q, i) =>
              i && i < Q.length - 1
                ? [(Q[i - 1][0] + 2 * q[0] + Q[i + 1][0]) / 4, (Q[i - 1][1] + 2 * q[1] + Q[i + 1][1]) / 4]
                : q,
            );
          return Q;
        }; // round off the corners so the wide water never folds over itself on a bend
        {
          const Q = smo(P, 8);
          P.length = 0;
          P.push(...Q);
        }
        let s = 0;
        L.river = P.map(([x, z], i) => {
          if (i) s += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]);
          const q = P[Math.min(P.length - 1, i + 1)],
            r = P[Math.max(0, i - 1)],
            tx = q[0] - r[0],
            tz = q[1] - r[1],
            l = Math.hypot(tx, tz) || 1,
            end = Math.min(1, i / 6, (P.length - 1 - i) / 6),
            w = end * (1.1 * Math.sin(s * 0.42) + 0.25 * Math.sin(s * 1.1));
          return [x - (tz / l) * w, z + (tx / l) * w];
        });
        L.river = smo(L.river, 2);
      }
      L.loop = [
        [0, 4.6],
        [-4, 4.2],
        [-7, 3.6],
      ];
      L.left = [
        [0, 0],
        [0, -0.1],
      ];
      L.leftB = [
        [0, 0],
        [0, -0.1],
      ];
    }
    GA.FP = [
      [GA.L.ball[0], GA.L.ball[1], 1.4],
      [GA.L.lagoon[0], GA.L.lagoon[1], 2.1],
      [GA.L.rink[0], GA.L.rink[1], 2.0],
      [GA.L.stairs[0][0], GA.L.stairs[0][1] - 1.5, 1.6],
    ];
    return { lay: GA.lay, L: GA.L, FP: GA.FP };
  };

  // Mini Golf: picks a lay-out and paints the greens on the ground
  GA.L0 = GA.L;
  GA.LAYS = {};
  // phones build a layout only when asked (save/restore what mkLay sets)
  GA.layBuild = {}; // the same lay-out, a step at a time
  GA.layLazy = k => {
    let v = null;
    GA.layBuild[k] = function* () {
      if (v) return;
      const sv = [GA.lay, GA.L, GA.FP];
      const made = yield* GA.laySteps(k);
      v = v || made;
      GA.lay = sv[0];
      GA.L = sv[1];
      GA.FP = sv[2];
    };
    Object.defineProperty(GA.LAYS, k, {
      configurable: true,
      enumerable: true,
      get() {
        if (!v) {
          const sv = [GA.lay, GA.L, GA.FP];
          v = GA.mkLay(k);
          GA.lay = sv[0];
          GA.L = sv[1];
          GA.FP = sv[2];
        }
        return v;
      },
      set(x) {
        v = x;
      },
    });
  };
  ['park', 'xmas'].forEach(GA.layLazy);
  let unl = null;
  GA.setLaySteps = function* (key) {
    if (unl) unl();
    yield* GA.layBuild[key]();
    GA.setLay(key);
  };
  GA.setLay = key => {
    if (unl) unl();
    const o = GA.LAYS[key];
    GA._lk = key;
    GA.lay = o.lay;
    GA.L = o.L;
    GA.FP = o.FP;
  };
  {
    // the park layout is built the first time golf asks for it, not while another game loads
    const KEY = ['lay', 'L', 'FP'],
      old = KEY.map(q => GA[q]),
      put = (q, v) => Object.defineProperty(GA, q, { value: v, writable: true, configurable: true, enumerable: true });
    GA._lk = 'park';
    unl = () => {
      unl = null;
      KEY.forEach((q, i) => put(q, old[i]));
    };
    for (const q of KEY)
      Object.defineProperty(GA, q, {
        configurable: true,
        enumerable: true,
        get() {
          GA.setLay('park');
          return GA[q];
        },
        set(v) {
          if (unl) unl();
          GA[q] = v;
        },
      });
  }
  GA.feltD = (x, z, hs) => {
    let d = 1e9;
    (hs || GA.HD[GA._lk]).forEach((h, i) => {
      d = Math.min(d, GA.slotD(GA.lay.slots[i], h, x, z));
    });
    return d;
  };
  GA.inLoop = (x, z) => {
    const P = GA.lay.loop,
      N = P.length;
    let c = false;
    for (let i = 0, j = N - 1; i < N; j = i++) {
      const [xi, zi] = P[i],
        [xj, zj] = P[j];
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  };
  GA.pathD = (x, z) => {
    let d = 1e9;
    for (const P of GA.lay.paths) d = Math.min(d, GA.dseg(x, z, P));
    return d;
  };
  GA.free = (x, z, far) => {
    const B = GA.lay.box;
    if (far && x > B[0] - 2 && x < B[1] + 2 && z > B[2] - 2 && z < B[3] + 2) return false; // the far rings keep out of the course
    const m = GA.L.mtn;
    if (
      ((x - m[0]) / 9.6) ** 2 + ((z - m[1] + 5.6) / 6.2) ** 2 < 1 ||
      (Math.abs(x - m[0]) < 6.7 && z < m[1] + 3.9 && z > m[1] - 1.1)
    )
      return false;
    if (GA.FP.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return false;
    if (GA.dseg(x, z, GA.L.river) < 2.0) return false;
    return (
      GA.feltD(x, z, GA.HD[GA._lk]) > 1.0 &&
      GA.pathD(x, z) > 1.0 &&
      GA.streamD(x, z) > 1.4 &&
      !(GA.lay.bridges || []).some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 2.4)
    );
  };
  GA.coursePaths = (gr, xm) => {
    GA.lay.paths.forEach((P, k) => GA.walkOn(gr, P, 1.05, xm, k));
    const T = GA.T,
      R = GA.lay;
    return new T.CatmullRomCurve3(
      [
        [R.xl, 1.5],
        [R.xr, 1.5],
        [R.xr, R.zEnd],
        [R.xl, R.zEnd],
      ].map(([x, z]) => new T.Vector3(x, 0, z)),
      true,
    );
  };
  // a rounded fringe with a stone edge round every green (turned with its hole), never hidden, so the played hole has one too
  GA.apron = (gr, h, s, xm) => {
    const T = GA.T,
      Lp = (h.loops || [])[0];
    if (!Lp) return;
    let A = 0;
    for (let i = 0; i < Lp.length; i++) {
      const p = Lp[i],
        q = Lp[(i + 1) % Lp.length];
      A += p[0] * q[1] - q[0] * p[1];
    }
    const sg = A > 0 ? 1 : -1;
    const rnd = L.randomFrom(7 + h.felt.length * 13 + Math.round(h.cup[1] * 31));
    const nE = Lp.length,
      rE = [],
      nr = [];
    for (let i = 0; i < nE; i++) {
      const p = Lp[i],
        q = Lp[(i + 1) % nE],
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        l = Math.hypot(dx, dy) || 1;
      nr.push([(sg * dy) / l, (-sg * dx) / l]);
      rE.push(0.42 + rnd() * 0.4);
    }
    const O = [];
    for (let i = 0; i < nE; i++) {
      const v = Lp[i],
        a = (i + nE - 1) % nE,
        n1 = nr[a],
        n2 = nr[i],
        r1 = rE[a],
        r2 = rE[i],
        cr = n1[0] * n2[1] - n1[1] * n2[0];
      if (cr * sg > 0) {
        let a1 = Math.atan2(n1[1], n1[0]),
          a2 = Math.atan2(n2[1], n2[0]);
        if (sg > 0) {
          while (a2 < a1) a2 += 6.2832;
        } else {
          while (a2 > a1) a2 -= 6.2832;
        }
        for (let k = 0; k <= 8; k++) {
          const t = k / 8,
            an = a1 + (a2 - a1) * t,
            r = r1 + (r2 - r1) * t;
          O.push([v[0] + Math.cos(an) * r, v[1] + Math.sin(an) * r]);
        }
      } else O.push([v[0] + n1[0] * r1 + n2[0] * r2, v[1] + n1[1] * r1 + n2[1] * r2]);
    }
    const g = new T.Group();
    g.position.set(s.X, 0, s.Z);
    g.rotation.y = s.rot;
    gr.add(g);
    const sh = new T.Shape(O.map(([x, y]) => new T.Vector2(x, y))),
      geo = new T.ShapeGeometry(sh, 6);
    geo.rotateX(-Math.PI / 2);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: xm ? '#E6EEF6' : '#4E9F3F', roughness: 1 }));
    m.position.y = -0.083;
    m.receiveShadow = true;
    g.add(m);
    const cv = new T.CatmullRomCurve3(
        O.map(([x, y]) => new T.Vector3(x, 0, -y)),
        true,
        'centripetal',
        0.5,
      ),
      tb = new T.Mesh(
        new T.TubeGeometry(cv, O.length * 3, 0.05, 6, true),
        new T.MeshStandardMaterial({ color: xm ? '#D9343F' : '#EFE4CC', roughness: 0.8 }),
      );
    tb.scale.y = 0.7;
    tb.position.y = -0.07;
    tb.castShadow = true;
    g.add(tb);
    if (GA.CAVE[h.name] != null && GA.glb.resort) {
      const cv2 = GA.dress(GA.glb.resort.getObjectByName(xm ? 'R_S_cave_N' : 'R_S_cave_J').clone(true));
      cv2.position.set(0, -0.09, -GA.CAVE[h.name]);
      cv2.userData.cave34 = 1;
      g.add(cv2);
    }
  };

  // Mini Golf: the still parts of the park, and its water
  // the other 8 holes of the course, drawn as scenery in their own spots (same felt, rails, cup, flag and obstacles)
  GA.statics = (gr, xm, live) => allAtOnce(GA.staticSteps(gr, xm, live));
  GA.staticSteps = function* (gr, xm, live) {
    const T = GA.T,
      key = xm ? 'xmas' : 'park',
      out = [];
    GA.ST = GA.ST || {};
    GA.ST[key] = out;
    GA._live = live;

    const feltM = new T.MeshStandardMaterial({ color: '#1fa35a', roughness: 0.95 }),
      baseM = new T.MeshStandardMaterial({ color: '#8a8f99', roughness: 0.9 });
    for (const [i, h] of GA.HD[key].entries()) {
      yield;
      const s = GA.lay.slots[i],
        g = new T.Group();
      g.position.set(s.X, 0, s.Z);
      g.rotation.y = s.rot;
      gr.add(g);
      out.push(g);
      GA.apron(gr, h, s, xm);
      yield;
      const PAL = GA.pal(h, true),
        railM = new T.MeshStandardMaterial({ color: PAL.rail, roughness: 0.6 }),
        capM = new T.MeshStandardMaterial({ color: PAL.cap, roughness: 0.5 });
      for (const r of h.felt) {
        const w = r.x1 - r.x0,
          l = r.y1 - r.y0,
          geo = new T.PlaneGeometry(w, l, Math.max(2, Math.round(w / 0.1)), Math.max(2, Math.round(l / 0.1)));
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position,
          cx = (r.x0 + r.x1) / 2,
          cy = (r.y0 + r.y1) / 2;
        for (let k = 0; k < pos.count; k++) pos.setY(k, height(h, pos.getX(k) + cx, -pos.getZ(k) + cy));
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, feltM);
        m.position.set(cx, 0, -cy);
        m.receiveShadow = true;
        g.add(m);
        const b = new T.Mesh(new T.BoxGeometry(w + 0.02, 0.075, l + 0.02), baseM);
        b.position.set(cx, -0.05, -cy);
        g.add(b);
      }
      const rail = (a, b) => {
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          L2 = Math.hypot(dx, dy);
        if (L2 < 0.01) return;
        const mx = (a[0] + b[0]) / 2,
          my = (a[1] + b[1]) / 2,
          y = height(h, mx, my),
          m = new T.Mesh(new T.BoxGeometry(L2 + 0.05, 0.07, 0.05), railM);
        m.position.set(mx, 0.035 + y, -my);
        m.rotation.y = Math.atan2(dy, dx);
        m.castShadow = true;
        g.add(m);
        const c = new T.Mesh(new T.BoxGeometry(L2 + 0.05, 0.012, 0.062), capM);
        c.position.set(mx, 0.076 + y, -my);
        c.rotation.y = m.rotation.y;
        g.add(c);
      };
      const inMill = (a, b) =>
        h.mill &&
        [a, b].every(
          p =>
            p[1] >= h.mill.y - 0.01 && p[1] <= h.mill.y + 0.71 && Math.abs(p[0] - (h.mill.g0 + h.mill.g1) / 2) <= 0.76,
        );
      for (const Lp of h.loops || []) for (let k = 0; k < Lp.length; k++) rail(Lp[k], Lp[(k + 1) % Lp.length]);
      for (const Lp of h.lines || [])
        for (let k = 0; k + 1 < Lp.length; k++) if (!inMill(Lp[k], Lp[k + 1])) rail(Lp[k], Lp[k + 1]);
      const [cx, cy] = h.cup,
        cz = height(h, cx, cy),
        cup = new T.Mesh(new T.CircleGeometry(0.055, 24), new T.MeshBasicMaterial({ color: '#0a0f0c' }));
      cup.rotation.x = -Math.PI / 2;
      cup.position.set(cx, cz + 0.003, -cy);
      g.add(cup);
      const pole = new T.Mesh(
        new T.CylinderGeometry(0.008, 0.008, 0.8, 8),
        new T.MeshStandardMaterial({ color: '#F4F4F0' }),
      );
      pole.position.set(cx, cz + 0.4, -cy);
      g.add(pole);
      const fg = new T.PlaneGeometry(0.26, 0.16, 6, 1);
      fg.translate(0.13, 0, 0);
      const flag = new T.Mesh(
        fg,
        new T.MeshStandardMaterial({
          color: xm ? (i % 2 ? '#2FA85A' : '#D9343F') : ['#FF4F5E', '#FFC83D', '#4AA3FF'][i % 3],
          side: T.DoubleSide,
          roughness: 0.6,
        }),
      );
      flag.position.set(cx, cz + 0.72, -cy);
      g.add(flag);
      live.flags.push({ m: flag, ph: i });
      const tee = new T.Mesh(
        new T.PlaneGeometry(0.3, 0.2),
        new T.MeshStandardMaterial({ color: xm ? '#D9343F' : '#0f6e3a', roughness: 1 }),
      );
      tee.rotation.x = -Math.PI / 2;
      tee.position.set(h.tee[0], height(h, h.tee[0], h.tee[1]) + 0.003, -h.tee[1]);
      g.add(tee);
      const bcol = ['#ff5f6d', '#ffd84a', '#4FA3FF', '#b28dff'];
      (h.bump || []).forEach(([x, y, r], k) => {
        if (xm) return GA.xbump(h, g, x, y, r, k);
        const m = new T.Mesh(
          new T.CylinderGeometry(r, r, 0.09, 28),
          new T.MeshStandardMaterial({ color: bcol[k % 4], roughness: 0.4 }),
        );
        m.position.set(x, 0.045 + height(h, x, y), -y);
        m.castShadow = true;
        g.add(m);
      });
      for (const r of h.sand || []) {
        if (xm) {
          GA.drift(h, g, r);
          continue;
        }
        const m = new T.Mesh(
          new T.PlaneGeometry(r.x1 - r.x0, r.y1 - r.y0),
          new T.MeshStandardMaterial({ color: PAL.sand[0], roughness: 1 }),
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set((r.x0 + r.x1) / 2, height(h, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2) + 0.004, -(r.y0 + r.y1) / 2);
        g.add(m);
      }
      for (const r of h.water || []) {
        const m = new T.Mesh(new T.PlaneGeometry(r.x1 - r.x0, r.y1 - r.y0), GA.toon(xm ? '#8FD0F2' : '#2A9BE0', 'g'));
        m.rotation.x = -Math.PI / 2;
        m.position.set((r.x0 + r.x1) / 2, height(h, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2) + 0.005, -(r.y0 + r.y1) / 2);
        g.add(m);
      }
      if (h.mill) {
        const mr = GA.dress((xm ? GA.glb.xmill : GA.glb.windmill).clone(true));
        mr.position.set((h.mill.g0 + h.mill.g1) / 2, height(h, 0, h.mill.y), -h.mill.y);
        g.add(mr);
        const sl = mr.getObjectByName('SAILS');
        if (sl) live.mills.push(sl);
      }
      if (xm && GA.xdecor) GA.xdecor(h, g);
    }
  };
  // the creek between the middle and back rows: moving water on a pebble bed, rocks (snow lumps) on both banks, a round pool at
  // each end, and an arched stone footbridge wherever the walk crosses it
  GA.streamD = (x, z) => (GA.lay.stream ? GA.dseg(x, z, GA.lay.stream) - 0.55 : 1e9); // measured from a 1.1 m wider creek
  // flowing water, shared by the river and the creek: long current streaks running WITH the flow, deeper colour in the middle
  // shallow light edges with foam, all tiling seamlessly so the texture can slide along the water forever (GA.tick moves it)
  GA.waterT = (xm, core) => {
    if (!GA._waterT) GA._waterT = {};
    const k = (xm ? 'x' : 'p') + (core ? 'c' : '');
    if (GA._waterT[k]) return GA._waterT[k];
    const r = L.randomFrom(xm ? 777 : 333);
    return (GA._waterT[k] = GA.canvasT(
      128,
      512,
      (x, w, h) => {
        const g = x.createLinearGradient(0, 0, w, 0),
          C = xm ? ['#BFE8F7', '#7CC6EA', '#4FA6D8'] : ['#7FDCEB', '#36A9E0', '#1E7FC4'];
        g.addColorStop(0, C[0]);
        g.addColorStop(0.2, C[1]);
        g.addColorStop(0.5, C[2]);
        g.addColorStop(0.8, C[1]);
        g.addColorStop(1, C[0]);
        x.fillStyle = core ? C[1] : g;
        x.fillRect(0, 0, w, h);
        const wrap = (f, y, ext) => {
          f(y);
          if (y - ext < 0) f(y + h);
          if (y + ext > h) f(y - h);
        };
        for (let i = 0; i < 46; i++) {
          const cx = core ? r() * w : 14 + r() * (w - 28),
            cy = r() * h,
            ry = 18 + r() * 46,
            rx = 1 + r() * 2.2,
            a = 0.1 + r() * 0.25; // current lines
          wrap(
            y => {
              x.fillStyle = `rgba(255,255,255,${a})`;
              x.beginPath();
              x.ellipse(cx, y, rx, ry, 0, 0, 7);
              x.fill();
            },
            cy,
            ry,
          );
        }
        for (let i = 0; i < 26; i++) {
          const cx = 20 + r() * (w - 40),
            cy = r() * h,
            ry = 10 + r() * 22,
            a = 0.08 + r() * 0.1; // darker ripples
          wrap(
            y => {
              x.fillStyle = `rgba(10,60,120,${a})`;
              x.beginPath();
              x.ellipse(cx, y, 1.5 + r() * 2, ry, 0, 0, 7);
              x.fill();
            },
            cy,
            ry,
          );
        }
        for (const e of core ? [] : [0, 1])
          for (let i = 0; i < 90; i++) {
            const cx = e ? w - r() * 11 : r() * 11,
              cy = r() * h,
              rr = 2 + r() * 5; // foam along both banks
            wrap(
              y => {
                x.fillStyle = `rgba(255,255,255,${0.45 + r() * 0.4})`;
                x.beginPath();
                x.ellipse(cx, y, rr, rr * 1.8, 0, 0, 7);
                x.fill();
              },
              cy,
              rr * 2,
            );
          }
        for (let i = 0; i < 40; i++) {
          const cx = 10 + r() * (w - 20),
            cy = r() * h,
            rr = 0.8 + r() * 1.6; // little bubbles
          wrap(
            y => {
              x.fillStyle = 'rgba(255,255,255,.7)';
              x.beginPath();
              x.arc(cx, y, rr, 0, 7);
              x.fill();
            },
            cy,
            rr,
          );
        }
      },
      true,
    ));
  };
  // a water material that always draws over its bed and the grass (no flicker from far away); lift sets which water wins where two meet
  GA.waterM = (xm, lift, core) => {
    const T = GA.T,
      m = new T.MeshStandardMaterial({
        map: GA.waterT(xm, core),
        roughness: 0.1,
        metalness: 0.05,
        envMapIntensity: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -lift,
        polygonOffsetUnits: -lift * 2,
      });
    if (GA.prem && GA.prem.env) m.envMap = GA.prem.env;
    return m;
  };
  // the creek's final course: ordered to flow into the river, and trimmed or stretched so its mouth sits right inside the river
  GA.creekPath = () => {
    const S = GA.lay.stream;
    if (!S) return null;
    if (GA.lay._cp && GA.lay._cpR === GA.L.river) return GA.lay._cp;
    let P = S.slice();
    const dR = ([x, z]) => GA.dseg(x, z, GA.L.river);
    if (dR(P[0]) < dR(P[P.length - 1])) P.reverse();
    const mouth = dR(P[P.length - 1]) < 3.2;
    if (mouth) {
      while (P.length > 3 && dR(P[P.length - 2]) < 0.45) P.pop();
      const E = P[P.length - 1];
      if (dR(E) > 0.45) {
        let bq = null,
          bd = 1e9;
        const RV = GA.L.river;
        for (let i = 0; i + 1 < RV.length; i++) {
          const [ax, az] = RV[i],
            [cx2, cz2] = RV[i + 1],
            vx = cx2 - ax,
            vz = cz2 - az,
            t = Math.max(0, Math.min(1, ((E[0] - ax) * vx + (E[1] - az) * vz) / (vx * vx + vz * vz || 1))),
            qx = ax + vx * t,
            qz = az + vz * t,
            dd = Math.hypot(E[0] - qx, E[1] - qz);
          if (dd < bd) {
            bd = dd;
            bq = [qx, qz];
          }
        }
        const n = Math.ceil(bd / 0.5);
        for (let k = 1; k <= n; k++) {
          const f = ((k / n) * (bd - 0.3)) / bd;
          P.push([E[0] + (bq[0] - E[0]) * f, E[1] + (bq[1] - E[1]) * f]);
        }
      }
    } // reach right into the river
    GA.lay._cpR = GA.L.river;
    return (GA.lay._cp = { P, mouth });
  };
  GA.creek = (gr, xm) => {
    const T = GA.T,
      S = GA.lay.stream;
    if (!S) return;
    const Y0 = -0.09;
    const flowT = GA.waterT(xm),
      flowM = GA.waterM(xm, 2),
      bedM = new T.MeshStandardMaterial({
        color: xm ? '#E6EEF8' : '#8C7A5C',
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
    // the creek flows INTO the river: put its river end last, and stop it under the river's water so the two read as one
    const { P, mouth } = GA.creekPath();
    const cv = new T.CatmullRomCurve3(
        P.map(([x, z]) => new T.Vector3(x, 0, z)),
        false,
        'centripetal',
        0.5,
      ),
      N = Math.round(cv.getLength() * 6);
    const ribbon = (w, y, mat, vs) => {
      const pos = [],
        uv = [],
        idx = [];
      let d = 0,
        prev = null;
      for (let i = 0; i <= N; i++) {
        const p = cv.getPointAt(i / N),
          tg = cv.getTangentAt(i / N),
          nx = -tg.z,
          nz = tg.x,
          nl = Math.hypot(nx, nz) || 1;
        if (prev) d += p.distanceTo(prev);
        prev = p;
        for (const sd of [-1, 1]) {
          pos.push(p.x + ((nx / nl) * sd * w) / 2, Y0 + y, p.z + ((nz / nl) * sd * w) / 2);
          uv.push(sd < 0 ? 0 : 1, d / vs);
        }
        if (i < N) {
          const k = i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new T.Mesh(g, mat);
      m.receiveShadow = true;
      gr.add(m);
      return m;
    };
    ribbon(2.75, 0.03, bedM, 1);
    ribbon(2.25, 0.04, flowM, 1.5);
    for (const e of mouth ? [0] : [0, 1]) {
      const p = cv.getPointAt(e);
      const bd = new T.Mesh(new T.CircleGeometry(1.9, 40), bedM);
      bd.rotation.x = -Math.PI / 2;
      bd.position.set(p.x, Y0 + 0.031, p.z);
      gr.add(bd);
      const pl = new T.Mesh(new T.CircleGeometry(1.65, 40), flowM);
      pl.rotation.x = -Math.PI / 2;
      pl.position.set(p.x, Y0 + 0.041, p.z);
      gr.add(pl);
      if (!xm)
        for (const [u, v] of [
          [0.5, 0.3],
          [-0.4, 0.4],
          [0.15, -0.5],
        ]) {
          const pad = new T.Mesh(
            new T.CircleGeometry(0.15, 16, 0.3, 5.8),
            new T.MeshStandardMaterial({ color: '#58B84E', roughness: 0.7 }),
          );
          pad.rotation.x = -Math.PI / 2;
          pad.position.set(p.x + u, Y0 + 0.05, p.z + v);
          gr.add(pad);
        }
    }
    GA._live && GA._live.falls && !GA._live.falls.includes(flowT) && GA._live.falls.push(flowT);
    if (mouth) {
      const rc = new T.CatmullRomCurve3(
          GA.L.river.map(([x, z]) => new T.Vector3(x, 0, z)),
          false,
          'centripetal',
          0.5,
        ),
        rN = Math.round(rc.getLength() * 6),
        RS = [];
      let d = 0;
      for (let i = 0; i <= rN; i++) {
        const q = rc.getPointAt(i / rN);
        if (i) d += q.distanceTo(RS[i - 1].p);
        RS.push({ p: q, t: rc.getTangentAt(i / rN), d });
      }
      let ci = P.length - 1;
      while (ci > 0 && GA.dseg(P[ci][0], P[ci][1], GA.L.river) < 0.8) ci--;
      const [cx, cz] = P[ci],
        [px, pz] = P[Math.min(P.length - 1, ci + 1)],
        [qx, qz] = P[Math.max(0, ci - 1)];
      let ax = px - qx,
        az = pz - qz;
      {
        const l = Math.hypot(ax, az) || 1;
        ax /= l;
        az /= l;
      }
      let best = RS[0],
        bestDistance = 1e9;
      for (const r of RS) {
        const dd = (r.p.x - cx) ** 2 + (r.p.z - cz) ** 2;
        if (dd < bestDistance) {
          bestDistance = dd;
          best = r;
        }
      }
      const bx = -az,
        bz = ax,
        A = 1.25,
        B = 1.02,
        R = 16,
        K = 7,
        pos = [],
        uv = [],
        col = [],
        idx = [];
      for (let k = 0; k <= K; k++)
        for (let j = 0; j < (k ? R : 1); j++) {
          const rr = k / K,
            an = (j / R) * Math.PI * 2,
            la = Math.cos(an) * A * rr,
            lb = Math.sin(an) * B * rr,
            x = cx + ax * la + bx * lb,
            z = cz + az * la + bz * lb;
          const nx = -best.t.z,
            nz = best.t.x,
            nl = Math.hypot(nx, nz) || 1,
            ac = ((x - best.p.x) * nx + (z - best.p.z) * nz) / nl,
            al = (x - best.p.x) * best.t.x + (z - best.p.z) * best.t.z;
          pos.push(x, Y0 + 0.046, z);
          uv.push(0.5 + ac / 1.8, (best.d + al) / 1.5);
          const a = rr < 0.5 ? 1 : Math.max(0, 1 - (rr - 0.5) / 0.5);
          col.push(1, 1, 1, a * a * (3 - 2 * a));
        }
      for (let j = 0; j < R; j++) idx.push(0, 1 + j, 1 + ((j + 1) % R));
      for (let k = 1; k < K; k++) {
        const o0 = 1 + (k - 1) * R,
          o1 = 1 + k * R;
        for (let j = 0; j < R; j++) {
          const j2 = (j + 1) % R;
          idx.push(o0 + j, o1 + j, o1 + j2, o0 + j, o1 + j2, o0 + j2);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 4));
      g.setIndex(idx);
      g.computeVertexNormals();
      if (g.attributes.normal.getY(0) < 0) (g.index.array.reverse(), g.computeVertexNormals());
      const pm = GA.waterM(xm, 6, true);
      GA._live && GA._live.falls && !GA._live.falls.includes(pm.map) && GA._live.falls.push(pm.map);
      pm.vertexColors = true;
      pm.transparent = true;
      pm.depthWrite = false;
      const pmM = new T.Mesh(g, pm);
      pmM.renderOrder = 1;
      gr.add(pmM);
    }
    const rnd = L.randomFrom(xm ? 91 : 57);
    const sg = new T.DodecahedronGeometry(0.13, 0),
      sm = GA.toon(xm ? '#F4F8FF' : '#A7A09A', xm ? 'm' : ''),
      pts = cv.getSpacedPoints(Math.round(cv.getLength() * 3.2)),
      Ms = [],
      M4 = new T.Matrix4(),
      Q = new T.Quaternion(),
      E2 = new T.Euler(),
      S3 = new T.Vector3(),
      V = new T.Vector3();
    const nearB = (x, z) => GA.lay.bridges.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 1.5);
    for (let i = 1; i < pts.length - 1; i++)
      for (const sd of [-1, 1]) {
        const p = pts[i],
          q = pts[i + 1],
          tx = q.x - p.x,
          tz = q.z - p.z,
          l = Math.hypot(tx, tz) || 1,
          o = 1.32 + rnd() * 0.1,
          k = 0.8 + rnd() * 0.9,
          x = p.x - (tz / l) * sd * o,
          z = p.z + (tx / l) * sd * o;
        if (GA.pathD(x, z) < 0.62 || nearB(x, z) || GA.dseg(x, z, GA.L.river) < 1.5) continue;
        E2.set(rnd() * 3, rnd() * 3, rnd() * 3);
        Q.setFromEuler(E2);
        S3.set(k * 1.2, k * 0.6, k);
        M4.compose(V.set(x, Y0 + 0.03, z), Q, S3);
        Ms.push(M4.clone());
      }
    const im = new T.InstancedMesh(sg, sm, Ms.length);
    Ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true;
    im.receiveShadow = true;
    gr.add(im);
    for (const [bx, bz, a] of GA.lay.bridges) {
      const b = GA.dress(GA.glb.resort.getObjectByName(xm ? 'R_S_bridge_N' : 'R_S_bridge_J').clone(true));
      b.position.set(bx, Y0 - 0.13, bz);
      b.rotation.y = -a;
      b.scale.setScalar(1.3);
      gr.add(b);
    }
  };

  // Mini Golf: trees, flowers and rocks between the greens
  // the gaps between greens and walks get our decorations, never on a walk or a green
  GA.fillCourse = (gr, xm) => allAtOnce(GA.fillSteps(gr, xm));
  GA.fillSteps = function* (gr, xm) {
    if (GA.glb.resort) GA.creek(gr, xm);
    yield;
    const T = GA.T,
      PK = n => GA.dress(GA.glb.park.getObjectByName(n).clone(true)),
      XP = n => xprop(n),
      FL = n => GA.dress(GA.glb.falls.getObjectByName(n).clone(true)),
      B = GA.lay.box,
      hs = GA.HD[xm ? 'xmas' : 'park'];
    const rnd = L.randomFrom(xm ? 303 : 202);
    const put = (o, x, z, sc, ry) => {
      o.position.set(x, -0.09, z);
      o.scale.setScalar(sc);
      o.rotation.y = ry != null ? ry : rnd() * 6.28;
      gr.add(o);
      return o;
    };
    const clear = (x, z) => Math.min(GA.feltD(x, z, hs) - 0.8, GA.pathD(x, z) - 0.55, GA.streamD(x, z) - 1.05); // metres of grass round this spot
    const ok = (x, z) => {
      const m = GA.L.mtn;
      if (
        ((x - m[0]) / 9.6) ** 2 + ((z - m[1] + 5.6) / 6.2) ** 2 < 1 ||
        (Math.abs(x - m[0]) < 6.7 && z < m[1] + 3.9 && z > m[1] - 1.1)
      )
        return false;
      if (GA.FP.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return false;
      return GA.dseg(x, z, GA.L.river) > 1.9;
    };
    // planted islands, biggest first, each as large as its gap allows (grid search over the course and a margin round it)
    const cand = [];
    for (let x = B[0] - 2.5; x <= B[1] + 2.5; x += 0.4)
      for (let z = B[2] - 1.5; z <= B[3] + 1.5; z += 0.4) {
        const jx = x + (rnd() - 0.5) * 0.3,
          jz = z + (rnd() - 0.5) * 0.3;
        if (!GA.inLoop(jx, jz) && GA.pathD(jx, jz) > 3.2) continue;
        yield;
        const c = clear(jx, jz);
        if (c >= 0.3 && ok(jx, jz)) cand.push([jx, jz, Math.min(c, 1.6)]);
      }
    cand.sort((a, b) => b[2] - a[2]);
    const spots = [];
    for (const [x, z, c] of cand) {
      if (spots.length >= 150) break;
      let R = c;
      for (const s of spots) R = Math.min(R, Math.hypot(s[0] - x, s[1] - z) - s[2] - 0.35);
      if (R < 0.3) continue;
      spots.push([x, z, R]);
    }
    const faceP = (x, z) => {
      let b = null,
        bd = 1e9;
      for (const P of GA.lay.paths)
        for (const [a, c] of P) {
          const d = Math.hypot(a - x, c - z);
          if (d < bd) {
            bd = d;
            b = [a, c];
          }
        }
      return Math.atan2(b[0] - x, b[1] - z);
    };
    if (!xm && !GA._mulchM && GA._mulch)
      GA._mulchM = new T.MeshStandardMaterial({ color: '#ffffff', map: GA._mulch, roughness: 1 });
    const bed = (x, z, r) => {
      if (!GA._mulchM) return;
      const m = new T.Mesh(new T.CircleGeometry(r, 28), GA._mulchM);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, -0.084, z);
      m.receiveShadow = true;
      gr.add(m);
    };
    const FLC = ['#FF7BAC', '#FFFFFF', '#FFD93D', '#B48CFF', '#FF9F5A', '#7FC8FF'];
    const flowers = (x, z, r, n) => {
      const fi = new T.InstancedMesh(new T.IcosahedronGeometry(0.05, 1), GA.toon('#FFFFFF', 'g'), n),
        si = new T.InstancedMesh(new T.CylinderGeometry(0.012, 0.016, 0.26, 5), GA.toon('#3E9A3E', ''), n),
        M4 = new T.Matrix4(),
        col = new T.Color(),
        c0 = (rnd() * 6) | 0;
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28,
          q = Math.sqrt(rnd()) * r,
          px = x + Math.cos(a) * q,
          pz = z + Math.sin(a) * q;
        M4.makeTranslation(px, 0.1 + rnd() * 0.12, pz);
        fi.setMatrixAt(i, M4);
        fi.setColorAt(i, col.set(FLC[(c0 + (i % 2)) % FLC.length]));
        M4.makeTranslation(px, 0.04, pz);
        si.setMatrixAt(i, M4);
      }
      gr.add(fi, si);
    };
    for (const [x, z, R] of spots) {
      yield;
      const r = rnd();
      if (R < 0.6 && (x < B[0] || x > B[1] || z < B[2] || z > B[3])) continue; // only planted islands outside the course
      if (xm) {
        if (R >= 1.15) {
          put(XP('X_drift'), x, z, R * 1.4);
          put(XP('X_pine'), x, z, 0.8 + R * 0.9);
          for (let i = 0; i < 4; i++) {
            const a = i * 1.57 + rnd() * 0.6,
              q = R * 0.72;
            put(
              XP(i === 3 ? 'X_cane' : 'X_gifts'),
              x + Math.cos(a) * q,
              z + Math.sin(a) * q,
              i === 3 ? 1.3 : 1.4 + rnd() * 0.5,
            );
          }
        } else if (R >= 0.9 && r < 0.35) {
          put(XP('B_snowman'), x, z, 0.44, faceP(x, z));
          put(XP('X_drift'), x, z, R * 1.3);
          put(XP('X_gifts'), x + R * 0.6, z, 1.4);
        } else if (R >= 0.9 && r < 0.5) {
          put(XP('peng'), x, z, 2.4, faceP(x, z));
          put(XP('pengbaby'), x + 0.3, z + 0.1, 2.0, faceP(x, z));
          put(XP('X_drift'), x, z, R * 1.2);
        } else if (R >= 0.6) {
          put(XP('X_drift'), x, z, R * 1.3);
          put(XP('X_pine'), x, z, 0.55 + R * 0.6);
          put(XP('X_gifts'), x + R * 0.6, z + R * 0.3, 1.4);
        } else
          put(
            XP(r < 0.4 ? 'X_gifts' : r < 0.7 ? 'X_cane' : 'X_drift'),
            x,
            z,
            r < 0.4 ? 1.4 + rnd() * 0.4 : r < 0.7 ? 1.2 + rnd() * 0.3 : 0.9,
          );
      } else {
        if (R >= 1.15) {
          bed(x, z, R);
          const kind = r < 0.4 ? 'P_tree_blossom' : r < 0.75 || GA.inLoop(x, z) ? 'P_tree_round' : 'palm';
          put(
            kind === 'palm' ? FL('R_J_palm') : PK(kind),
            x,
            z,
            kind === 'palm' ? 1.3 + R : GA.inLoop(x, z) ? 1.2 + R * 0.85 : 1.4 + R * 1.2,
          );
          flowers(x, z, R * 0.85, 30);
          for (let i = 0; i < 5; i++) {
            const a = i * 1.26 + rnd() * 0.5,
              q = R * 0.74;
            put(
              PK(i % 4 === 3 ? 'P_rock' : 'P_bush'),
              x + Math.cos(a) * q,
              z + Math.sin(a) * q,
              i % 4 === 3 ? 1.5 : 1.3 + rnd() * 0.5,
            );
          }
        } else if (R >= 0.6) {
          bed(x, z, R);
          flowers(x, z, R * 0.7, 18);
          put(PK('P_bush'), x - R * 0.4, z, 1.3 + R * 0.5);
          put(PK(r < 0.5 ? 'P_rock' : 'P_bush'), x + R * 0.45, z + R * 0.2, 1.3);
        } else put(PK(r < 0.7 ? 'P_bush' : 'P_rock'), x, z, 1.0 + R * 0.8);
      }
    }
    // lamp posts and benches along the walks, on the grass edge
    for (const [k, P] of GA.lay.paths.entries()) {
      for (let i = 1; i + 1 < P.length; i += 4) {
        yield;
        const [a, b] = P[i],
          [c, d] = P[i + 1],
          tx = c - a,
          tz = d - b,
          l = Math.hypot(tx, tz) || 1;
        for (const sd of [-1, 1]) {
          const x = a - (tz / l) * sd * 0.85,
            z = b + (tx / l) * sd * 0.85;
          if (
            GA.feltD(x, z, hs) < 0.8 ||
            GA.streamD(x, z) < 1.1 ||
            GA.lay.bridges.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 3.0) ||
            !ok(x, z)
          )
            continue;
          if ((i + k) % 8 === 1) {
            const o = GA.lampPost(xm);
            o.position.set(x, -0.09, z);
            gr.add(o);
            break;
          }
          if ((i + k) % 8 === 5 && GA.feltD(x - (tz / l) * sd * 0.4, z + (tx / l) * sd * 0.4, hs) > 1.0) {
            const o = GA.bench(xm);
            o.position.set(x - (tz / l) * sd * 0.35, -0.09, z + (tx / l) * sd * 0.35);
            o.lookAt(a, -0.09, b);
            gr.add(o);
            break;
          }
        }
      }
    }
  };
  GA.place = (scene, h) => {
    // slide the course so the hole you play sits on its own spot
    const xm = GA.xm(h),
      grp = GA.X.sc[xm ? 'xmas' : 'park'],
      s = h && GA.LAYS[xm ? 'xmas' : 'park'].lay.slots[h.ix];
    if (!grp || !s) return;
    grp.rotation.y = -s.rot;
    {
      const c = Math.cos(s.rot),
        n = Math.sin(s.rot);
      grp.position.set(-(s.X * c - s.Z * n), 0, -(s.X * n + s.Z * c));
    }
    ((GA.ST && GA.ST[xm ? 'xmas' : 'park']) || []).forEach((g, i) => {
      g.visible = i !== h.ix;
    });
    if (GA.X.flakes && GA.X.flakes.parent !== scene) scene.add(GA.X.flakes);
    const gnd = GA.X.ground;
    if (gnd && !gnd.userData.big) {
      gnd.userData.big = 1;
      gnd.scale.set(2.4, 2.4, 1);
      for (const t of [GA.X.grassT, GA.X.snowT, gnd.material.map])
        if (t && !t.userData.big) {
          t.userData.big = 1;
          t.repeat.multiplyScalar(2.4);
        }
    }
  };

  // Mini Golf: where each hole of Pirate Cove, Neon Nights and Dino Valley lies
  /*
   * four more course themes on the TV: Pirate Cove, Neon Nights (indoors), Dino Valley and Moon Base.
   * Each gets its own world (ground, sky, light, walks, the other 8 holes, Blender props from
   * /art/golf/<course>.glb) and its own look for the new pieces: timed gates, moving bumpers,
   * teleport pipes, speed pads and slick ground. Every shape, circle, gate clock and mover path is
   * the server's; this file only draws them on the same clock as the windmill.
   */
  GA.HD2 = {
    pirate: [
      {
        course: 'pirate',
        name: 'Gangplank',
        par: 3,
        surf: 'sand',
        felt: [
          { x0: -0.7, x1: 0.7, y0: 0, y1: 5.4 },
          { x0: 0.7, x1: 2.6, y0: 4.2, y1: 5.4 },
        ],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 4.2],
            [2.6, 4.2],
            [2.6, 5.4],
            [-0.7, 5.4],
          ],
        ],
        water: [
          { x0: -0.7, x1: -0.2, y0: 1.5, y1: 4 },
          { x0: 0.2, x1: 0.7, y0: 1.5, y1: 4 },
        ],
        lines: [
          [
            [-0.2, 1.5],
            [-0.2, 2.3],
          ],
          [
            [0.2, 3.2],
            [0.2, 4],
          ],
        ],
        coins: [
          [0, 2.1],
          [0, 3.5],
          [1.2, 4.8],
        ],
        via: [[0, 4.8]],
        tee: [0, 0.5],
        cup: [2, 4.8],
      },
      {
        course: 'pirate',
        name: 'Low Tide',
        par: 3,
        surf: 'sand',
        felt: [
          { x0: -1.2, x1: 1.2, y0: 0, y1: 4.7 },
          { x0: 1.2, x1: 3.2, y0: 3.4, y1: 4.7 },
          { x0: 2, x1: 3.2, y0: 4.7, y1: 6.4 },
        ],
        loops: [
          [
            [-1.2, 0],
            [1.2, 0],
            [1.2, 3.4],
            [3.2, 3.4],
            [3.2, 6.4],
            [2, 6.4],
            [2, 4.7],
            [-1.2, 4.7],
          ],
        ],
        tide: { r: [{ x0: -0.5, x1: 1.2, y0: 1.3, y1: 3.4 }], per: 10, low: 0.5, off: 0 },
        movers: [
          { p0: [2.15, 5.3], p1: [3.05, 5.3], r: 0.07, per: 3.2, off: 0 },
          { p0: [-0.85, 2.2], p1: [-0.85, 3.8], r: 0.07, per: 3.6, off: 0.5 },
        ],
        coins: [
          [0.35, 2.6],
          [-0.85, 1.4],
          [1.9, 4.05],
        ],
        via: [
          [0, 4.05],
          [2.6, 4.05],
        ],
        tee: [0.5, 0.5],
        cup: [2.6, 5.9],
      },
      {
        course: 'pirate',
        name: 'Rocking Deck',
        par: 3,
        surf: 'deck',
        felt: [{ x0: -1, x1: 1, y0: 0, y1: 6.5 }],
        loops: [
          [
            [-1, 0],
            [1, 0],
            [1, 6.5],
            [-1, 6.5],
          ],
        ],
        tilt: { per: 4.5, amp: 0.38, off: 0 },
        bump: [[0, 3.2, 0.13]],
        movers: [
          { p0: [-0.8, 2.1], p1: [0.8, 2.1], r: 0.06, per: 4.5, off: 0 },
          { p0: [-0.8, 4.3], p1: [0.8, 4.3], r: 0.06, per: 4.5, off: 0 },
        ],
        coins: [
          [-0.6, 2.8],
          [0.6, 3.7],
          [0, 5],
        ],
        tee: [0, 0.5],
        cup: [0.3, 5.8],
      },
      {
        course: 'pirate',
        name: 'Cannon Shot',
        par: 3,
        surf: 'deck',
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 3 },
          { x0: 0.6, x1: 1.4, y0: 1.6, y1: 3 },
          { x0: 1.4, x1: 2.8, y0: 1.6, y1: 6.6 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 1.6],
            [2.8, 1.6],
            [2.8, 6.6],
            [1.4, 6.6],
            [1.4, 3],
            [-0.6, 3],
          ],
        ],
        bump: [
          [1.8, 4.2, 0.09],
          [2.4, 4.9, 0.09],
        ],
        coins: [
          [0, 1.6],
          [2.1, 3.2],
          [1.7, 5.4],
        ],
        tee: [0, 0.5],
        cup: [2.1, 5.9],
      },
      {
        course: 'pirate',
        name: 'Barrel Roll',
        par: 3,
        surf: 'sand',
        felt: [
          { x0: -1, x1: 1, y0: 0, y1: 6.5 },
          { x0: -2.6, x1: -1, y0: 5.3, y1: 6.5 },
        ],
        loops: [
          [
            [-1, 0],
            [1, 0],
            [1, 6.5],
            [-2.6, 6.5],
            [-2.6, 5.3],
            [-1, 5.3],
          ],
        ],
        movers: [
          { p0: [-0.85, 5.3], p1: [0.85, 1.5], r: 0.1, per: 3, off: 0, saw: 1 },
          { p0: [-0.85, 5.3], p1: [0.85, 1.5], r: 0.1, per: 3, off: 0.3333333333333333, saw: 1 },
          { p0: [-0.85, 5.3], p1: [0.85, 1.5], r: 0.1, per: 3, off: 0.6666666666666666, saw: 1 },
        ],
        bump: [[0.6, 4.4, 0.1]],
        coins: [
          [-0.5, 2.5],
          [0.4, 3.5],
          [-1.8, 5.9],
        ],
        via: [[0, 5.9]],
        tee: [0, 0.5],
        cup: [-2, 5.9],
      },
      {
        course: 'pirate',
        name: 'Shark Lagoon',
        par: 4,
        surf: 'sand',
        felt: [{ x0: -1, x1: 1.4, y0: 0, y1: 6 }],
        loops: [
          [
            [-1, 0],
            [1.4, 0],
            [1.4, 6],
            [-1, 6],
          ],
        ],
        water: [
          { x0: -1, x1: -0.7, y0: 0, y1: 1.6 },
          { x0: 0.7, x1: 1.4, y0: 0, y1: 1.6 },
          { x0: -1, x1: -0.15, y0: 1.6, y1: 2.4 },
          { x0: 0.15, x1: 1.4, y0: 1.6, y1: 2.4 },
          { x0: 1, x1: 1.4, y0: 2.4, y1: 3.8 },
          { x0: -1, x1: 0.55, y0: 3.8, y1: 4.6 },
          { x0: 0.85, x1: 1.4, y0: 3.8, y1: 4.6 },
          { x0: -1, x1: -0.2, y0: 4.6, y1: 6 },
        ],
        coins: [
          [0, 2],
          [-0.6, 3.1],
          [0.7, 4.2],
        ],
        tee: [0, 0.5],
        cup: [0.6, 5.4],
      },
      {
        course: 'pirate',
        name: 'Treasure Island',
        par: 3,
        surf: 'sand',
        felt: [{ x0: -1.5, x1: 1.5, y0: 0, y1: 5.4 }],
        loops: [
          [
            [-1.5, 0],
            [1.5, 0],
            [1.5, 5.4],
            [-1.5, 5.4],
          ],
          [
            [-0.55, 2],
            [0.55, 2],
            [0.55, 3.4],
            [-0.55, 3.4],
          ],
        ],
        water: [
          { x0: -0.85, x1: 0.85, y0: 1.7, y1: 2 },
          { x0: -0.85, x1: 0.85, y0: 3.4, y1: 3.7 },
          { x0: -0.85, x1: -0.55, y0: 2, y1: 3.4 },
          { x0: 0.55, x1: 0.85, y0: 2, y1: 3.4 },
        ],
        bump: [[1.1, 2.7, 0.1]],
        coins: [
          [-0.35, 4.6],
          [0.35, 4.6],
          [0, 4.95],
          [0, 4.25],
        ],
        tee: [-1.1, 0.5],
        cup: [0, 4.6],
      },
      {
        course: 'pirate',
        name: 'Skull Cave',
        par: 3,
        surf: 'sand',
        felt: [
          { x0: -0.7, x1: 0.7, y0: 0, y1: 5.2 },
          { x0: -0.7, x1: 2.6, y0: 5.2, y1: 6.4 },
        ],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 5.2],
            [2.6, 5.2],
            [2.6, 6.4],
            [-0.7, 6.4],
          ],
        ],
        lines: [
          [
            [-0.7, 2.4],
            [-0.18, 2.4],
          ],
          [
            [0.18, 2.4],
            [0.7, 2.4],
          ],
          [
            [-0.7, 4.6],
            [-0.45, 4.6],
          ],
          [
            [-0.25, 4.6],
            [0.25, 4.6],
          ],
          [
            [0.45, 4.6],
            [0.7, 4.6],
          ],
        ],
        gates: [{ a: [-0.18, 2.4], b: [0.18, 2.4], per: 2.6, open: 0.55, off: 0, kind: 'jaw' }],
        coins: [
          [0, 1.6],
          [0, 3.5],
          [1.2, 5.8],
        ],
        via: [[0, 5.8]],
        tee: [0, 0.5],
        cup: [2, 5.8],
      },
      {
        course: 'pirate',
        name: 'X Marks the Spot',
        par: 4,
        surf: 'sand',
        felt: [{ x0: -1.4, x1: 1.4, y0: 0, y1: 8 }],
        loops: [
          [
            [-1.4, 0],
            [1.4, 0],
            [1.4, 8],
            [-1.4, 8],
          ],
        ],
        lines: [
          [
            [-0.8, 4],
            [1.4, 4],
          ],
        ],
        tide: { r: [{ x0: -1.4, x1: -0.8, y0: 3.6, y1: 4.4 }], per: 10, low: 0.5, off: 0.25 },
        bump: [[-0.4, 5.8, 0.1]],
        hills: [[0, 7.1, 0.05, 0.5]],
        coins: [
          [-1.1, 4],
          [0.5, 6.4],
          [-0.6, 6.8],
          [-0.9, 2.4],
        ],
        tee: [0, 0.5],
        cup: [0, 7.1],
      },
    ],
    neon: [
      {
        course: 'neon',
        name: 'Light Tunnel',
        par: 3,
        felt: [
          { x0: -0.65, x1: 0.65, y0: 0, y1: 4.7 },
          { x0: 0.65, x1: 2.3, y0: 3.4, y1: 7.2 },
        ],
        loops: [
          [
            [-0.65, 0],
            [0.65, 0],
            [0.65, 3.4],
            [2.3, 3.4],
            [2.3, 7.2],
            [0.65, 7.2],
            [0.65, 4.7],
            [-0.65, 4.7],
          ],
        ],
        targ: [
          [0, 1.8],
          [0, 3.6],
          [1.6, 5.3],
        ],
        via: [
          [0, 4.05],
          [1.6, 4.05],
        ],
        tee: [0, 0.5],
        cup: [1.6, 6.6],
      },
      {
        course: 'neon',
        name: 'Pinball Alley',
        par: 3,
        felt: [{ x0: -1.1, x1: 1.1, y0: 0, y1: 6.5 }],
        loops: [
          [
            [-1.1, 0],
            [1.1, 0],
            [1.1, 6.5],
            [-1.1, 6.5],
          ],
        ],
        kick: [
          [-0.55, 2.2, 0.11],
          [0.55, 2.2, 0.11],
          [0, 3, 0.12],
          [-0.6, 3.9, 0.11],
          [0.6, 3.9, 0.11],
        ],
        targ: [
          [-0.85, 3],
          [0.85, 3],
          [-0.75, 5.6],
          [0.75, 5.6],
        ],
        via: [
          [-0.28, 4.6],
          [0.28, 4.6],
        ],
        tee: [0, 0.5],
        cup: [0, 5.85],
      },
      {
        course: 'neon',
        name: 'Laser Grid',
        par: 3,
        felt: [
          { x0: -0.7, x1: 0.7, y0: 0, y1: 5.8 },
          { x0: -2.8, x1: -0.7, y0: 4.6, y1: 5.8 },
        ],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 5.8],
            [-2.8, 5.8],
            [-2.8, 4.6],
            [-0.7, 4.6],
          ],
        ],
        gates: [
          { a: [-0.7, 1.6], b: [0.7, 1.6], per: 2.4, open: 0.62, off: 0, kind: 'laser' },
          { a: [-0.7, 2.8], b: [0.7, 2.8], per: 2.4, open: 0.62, off: 0.6, kind: 'laser' },
          { a: [-0.7, 4], b: [0.7, 4], per: 2.4, open: 0.62, off: 0.2, kind: 'laser' },
        ],
        targ: [
          [-0.4, 1],
          [0.4, 2.2],
          [-0.4, 3.4],
          [-1, 5.2],
        ],
        via: [[0, 5.2]],
        tee: [0, 0.5],
        cup: [-2.3, 5.2],
      },
      {
        course: 'neon',
        name: 'Flipper Fun',
        par: 3,
        felt: [{ x0: -1, x1: 1, y0: 0, y1: 6 }],
        loops: [
          [
            [-1, 0],
            [1, 0],
            [1, 6],
            [-1, 6],
          ],
        ],
        lines: [
          [
            [-1, 4.5],
            [-0.6, 4.5],
          ],
          [
            [0.6, 4.5],
            [1, 4.5],
          ],
        ],
        flips: [
          { p: [-0.6, 4.5], L: 0.46, a0: 1.42, a1: 2.45, per: 3, off: 0 },
          { p: [0.6, 4.5], L: 0.46, a0: -1.42, a1: -2.45, per: 3, off: 0.5 },
        ],
        targ: [
          [-0.7, 2.2],
          [0.7, 3.2],
          [0.45, 5.4],
        ],
        tee: [0, 0.5],
        cup: [0, 5.3],
      },
      {
        course: 'neon',
        name: 'Turntable',
        par: 3,
        felt: [
          { x0: -0.5, x1: 0.5, y0: 0, y1: 2.2 },
          { x0: -1.3, x1: 1.3, y0: 2.2, y1: 4.6 },
          { x0: 1.3, x1: 2.5, y0: 3.5, y1: 4.6 },
        ],
        loops: [
          [
            [-0.5, 0],
            [0.5, 0],
            [0.5, 2.2],
            [1.3, 2.2],
            [1.3, 3.5],
            [2.5, 3.5],
            [2.5, 4.6],
            [-1.3, 4.6],
            [-1.3, 2.2],
            [-0.5, 2.2],
          ],
        ],
        spin: { c: [0, 3.4], R: 0.85, w: 1.6 },
        bump: [[0, 3.4, 0.13]],
        targ: [
          [0.55, 3.7],
          [-0.55, 3.1],
          [-0.25, 4],
          [0, 1.4],
        ],
        via: [
          [0.4, 2.6],
          [1, 4.05],
        ],
        tee: [0, 0.5],
        cup: [2, 4.05],
      },
      {
        course: 'neon',
        name: 'Warp Zone',
        par: 3,
        felt: [
          { x0: -0.7, x1: 0.7, y0: 0, y1: 3.4 },
          { x0: 1.5, x1: 3.7, y0: 0.8, y1: 6.6 },
        ],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 3.4],
            [-0.7, 3.4],
          ],
          [
            [1.5, 0.8],
            [3.7, 0.8],
            [3.7, 6.6],
            [1.5, 6.6],
          ],
        ],
        tele: [
          { a: [-0.38, 3], b: [1.9, 1.3], dir: 0.5, r: 0.14 },
          { a: [0, 3.12], b: [2.6, 4.4], dir: 0, r: 0.12 },
          { a: [0.38, 3], b: [3.3, 1.3], dir: -0.5, r: 0.14 },
        ],
        targ: [
          [-0.45, 1.9],
          [0.45, 2.3],
          [2, 3],
          [3.2, 3],
        ],
        via: [[0, 3.12]],
        tee: [0, 0.5],
        cup: [2.6, 5.9],
      },
      {
        course: 'neon',
        name: 'Bank Shot',
        par: 3,
        felt: [
          { x0: -1.6, x1: -0.4, y0: 0, y1: 5 },
          { x0: -1.6, x1: 1.6, y0: 5, y1: 6.2 },
          { x0: 0.4, x1: 1.6, y0: 1.5, y1: 5 },
        ],
        loops: [
          [
            [-1.6, 0],
            [-0.4, 0],
            [-0.4, 5],
            [0.4, 5],
            [0.4, 1.5],
            [1.6, 1.5],
            [1.6, 6.2],
            [-1.6, 6.2],
          ],
        ],
        targ: [
          [-1, 3],
          [0, 5.6],
          [1, 4],
        ],
        via: [
          [-1, 5.6],
          [1, 5.6],
        ],
        tee: [-1, 0.5],
        cup: [1, 2.2],
      },
      {
        course: 'neon',
        name: 'Glow Maze',
        par: 4,
        felt: [{ x0: -1.4, x1: 1.4, y0: 0, y1: 6.6 }],
        loops: [
          [
            [-1.4, 0],
            [1.4, 0],
            [1.4, 6.6],
            [-1.4, 6.6],
          ],
        ],
        lines: [
          [
            [-1.4, 1.8],
            [0.75, 1.8],
          ],
          [
            [-0.75, 3.3],
            [1.4, 3.3],
          ],
          [
            [-1.4, 4.8],
            [0.75, 4.8],
          ],
        ],
        targ: [
          [1.05, 1.8],
          [-1.05, 3.3],
          [1.05, 4.8],
        ],
        via: [
          [1.05, 1.8],
          [-1.05, 3.3],
          [1.05, 4.8],
        ],
        tee: [-0.6, 0.5],
        cup: [-0.5, 5.9],
      },
      {
        course: 'neon',
        name: 'Jackpot',
        par: 3,
        felt: [{ x0: -0.8, x1: 0.8, y0: 0, y1: 7.5 }],
        loops: [
          [
            [-0.8, 0],
            [0.8, 0],
            [0.8, 7.5],
            [-0.8, 7.5],
          ],
        ],
        hills: [
          [0, 7.6, 0.16, 2.4],
          [0, 6.6, -0.03, 0.09],
        ],
        bump: [
          [-0.45, 3, 0.09],
          [0.45, 3.8, 0.09],
        ],
        targ: [
          [-0.5, 2.2],
          [0.5, 3],
          [0, 4.6],
          [-0.4, 5.6],
        ],
        tee: [0, 0.5],
        cup: [0, 6.6],
      },
    ],
    dino: [
      {
        course: 'dino',
        name: 'Footprint Trail',
        par: 3,
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 3.2 },
          { x0: -0.6, x1: 2.2, y0: 3.2, y1: 4.4 },
          { x0: 1, x1: 2.2, y0: 4.4, y1: 7.4 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 3.2],
            [2.2, 3.2],
            [2.2, 7.4],
            [1, 7.4],
            [1, 4.4],
            [-0.6, 4.4],
          ],
        ],
        hills: [
          [-0.18, 1.3, -0.035, 0.2],
          [0.2, 2.2, -0.035, 0.2],
          [0.4, 3.8, -0.035, 0.2],
          [1.35, 3.75, -0.035, 0.2],
          [1.85, 5.2, -0.035, 0.2],
        ],
        via: [
          [0, 3.8],
          [1.6, 3.8],
        ],
        tee: [0, 0.5],
        cup: [1.6, 6.7],
      },
      {
        course: 'dino',
        name: 'Ribcage Tunnel',
        par: 3,
        felt: [
          { x0: -0.7, x1: 0.7, y0: 0, y1: 5.2 },
          { x0: -2.7, x1: -0.7, y0: 4, y1: 5.2 },
        ],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 5.2],
            [-2.7, 5.2],
            [-2.7, 4],
            [-0.7, 4],
          ],
        ],
        bump: [
          [-0.6, 1.4, 0.07],
          [0.6, 1.4, 0.07],
          [-0.6, 2, 0.07],
          [0.6, 2, 0.07],
          [-0.6, 2.6, 0.07],
          [0.6, 2.6, 0.07],
          [-0.6, 3.2, 0.07],
          [0.6, 3.2, 0.07],
          [-1.3, 4.1, 0.06],
          [-1.9, 4.1, 0.06],
          [-1.3, 5.1, 0.06],
          [-1.9, 5.1, 0.06],
        ],
        via: [[0, 4.6]],
        tee: [0, 0.5],
        cup: [-2.2, 4.6],
      },
      {
        course: 'dino',
        name: 'Tar Pit',
        par: 3,
        felt: [
          { x0: -0.7, x1: 0.7, y0: 0, y1: 4.4 },
          { x0: 0.7, x1: 3.4, y0: 3, y1: 4.4 },
          { x0: 2.2, x1: 3.4, y0: 4.4, y1: 6.2 },
        ],
        loops: [
          [
            [-0.7, 0],
            [0.7, 0],
            [0.7, 3],
            [3.4, 3],
            [3.4, 6.2],
            [2.2, 6.2],
            [2.2, 4.4],
            [-0.7, 4.4],
          ],
        ],
        tar: [
          { x0: -0.7, x1: 0.05, y0: 1.6, y1: 2.5 },
          { x0: 1.3, x1: 2.2, y0: 3, y1: 3.75 },
          { x0: 2.2, x1: 3, y0: 4.6, y1: 5 },
        ],
        sand: [
          { x0: -0.7, x1: 0.05, y0: 1.6, y1: 2.5 },
          { x0: 1.3, x1: 2.2, y0: 3, y1: 3.75 },
          { x0: 2.2, x1: 3, y0: 4.6, y1: 5 },
        ],
        via: [
          [0, 3.7],
          [2.8, 3.7],
        ],
        tee: [0, 0.5],
        cup: [2.8, 5.6],
      },
      {
        course: 'dino',
        name: 'Lava Bridge',
        par: 3,
        felt: [
          { x0: -1.2, x1: 1.2, y0: 0, y1: 2.6 },
          { x0: -0.28, x1: 0.28, y0: 2.6, y1: 3.8 },
          { x0: -1.2, x1: 1.2, y0: 3.8, y1: 6.4 },
        ],
        loops: [
          [
            [-1.2, 0],
            [1.2, 0],
            [1.2, 2.6],
            [0.28, 2.6],
            [0.28, 3.8],
            [1.2, 3.8],
            [1.2, 6.4],
            [-1.2, 6.4],
            [-1.2, 3.8],
            [-0.28, 3.8],
            [-0.28, 2.6],
            [-1.2, 2.6],
          ],
        ],
        bump: [
          [-0.7, 4.9, 0.1],
          [0.55, 5.3, 0.1],
        ],
        tee: [0, 0.5],
        cup: [-0.2, 5.7],
      },
      {
        course: 'dino',
        name: 'Boulder Run',
        par: 3,
        felt: [
          { x0: -1.1, x1: 1.1, y0: 0, y1: 6.6 },
          { x0: 1.1, x1: 2.6, y0: 5.4, y1: 6.6 },
        ],
        loops: [
          [
            [-1.1, 0],
            [1.1, 0],
            [1.1, 5.4],
            [2.6, 5.4],
            [2.6, 6.6],
            [-1.1, 6.6],
          ],
        ],
        movers: [
          { p0: [-0.9, 2], p1: [0.9, 3], r: 0.15, per: 3.4, off: 0 },
          { p0: [0.9, 3.6], p1: [-0.9, 4.6], r: 0.15, per: 3, off: 0.4 },
        ],
        via: [[0.4, 6]],
        tee: [0, 0.5],
        cup: [2, 6],
      },
      {
        course: 'dino',
        name: 'Swinging Tail',
        par: 3,
        felt: [{ x0: -0.75, x1: 0.75, y0: 0, y1: 7 }],
        loops: [
          [
            [-0.75, 0],
            [0.75, 0],
            [0.75, 7],
            [-0.75, 7],
          ],
        ],
        lines: [
          [
            [-0.75, 5],
            [0.25, 5],
          ],
        ],
        gates: [{ a: [-0.75, 3.4], b: [0.75, 3.4], per: 2.6, open: 0.45, off: 0, kind: 'tail' }],
        via: [[0.5, 5.4]],
        tee: [0, 0.5],
        cup: [-0.2, 6.3],
      },
      {
        course: 'dino',
        name: 'Nest Hill',
        par: 3,
        felt: [{ x0: -1.3, x1: 1.3, y0: 0, y1: 5.8 }],
        loops: [
          [
            [-1.3, 0],
            [1.3, 0],
            [1.3, 4.9],
            [0.4, 5.8],
            [-0.4, 5.8],
            [-1.3, 4.9],
          ],
        ],
        hills: [
          [0, 4.2, 0.07, 0.55],
          [0, 4.2, -0.025, 0.09],
        ],
        bump: [
          [0.45, 4.46, 0.08],
          [0.135, 4.702, 0.08],
          [-0.135, 4.702, 0.08],
          [-0.45, 4.46, 0.08],
          [-0.45, 3.94, 0.08],
          [-0.178, 3.711, 0.08],
          [0.178, 3.711, 0.08],
          [0.45, 3.94, 0.08],
        ],
        tee: [0, 0.5],
        cup: [0, 4.2],
      },
      {
        course: 'dino',
        name: 'Cliff Drop',
        par: 3,
        felt: [
          { x0: -0.6, x1: 0.6, y0: 0, y1: 3 },
          { x0: -1.2, x1: 1.2, y0: 3.8, y1: 7.6 },
        ],
        loops: [
          [
            [-0.6, 0],
            [0.6, 0],
            [0.6, 3],
            [-0.6, 3],
          ],
          [
            [-1.2, 3.8],
            [1.2, 3.8],
            [1.2, 7.6],
            [-1.2, 7.6],
          ],
        ],
        cliff: 1,
        ledge: [3.4, 0.55],
        tele: [{ a: [0, 2.75], b: [0, 4.3], dir: 0, r: 0.2, fly: 0.8 }],
        bump: [
          [-0.5, 5.6, 0.1],
          [0.45, 6.2, 0.1],
        ],
        tee: [0, 0.5],
        cup: [-0.3, 7],
      },
      {
        course: 'dino',
        name: 'Volcano Summit',
        par: 4,
        felt: [{ x0: -1.6, x1: 1.6, y0: 0, y1: 6.2 }],
        loops: [
          [
            [-1.6, 0],
            [1.6, 0],
            [1.6, 6.2],
            [-1.6, 6.2],
          ],
        ],
        lines: [
          [
            [-1.6, 1.7],
            [0.85, 1.7],
          ],
          [
            [-0.85, 3.3],
            [1.6, 3.3],
          ],
        ],
        water: [
          { x0: -1.6, x1: -1.15, y0: 4.5, y1: 6.2 },
          { x0: 1.15, x1: 1.6, y0: 4.5, y1: 6.2 },
        ],
        hills: [
          [0, 5, 0.13, 0.5],
          [0, 5, -0.04, 0.1],
        ],
        via: [
          [1.25, 1.7],
          [-1.25, 3.3],
        ],
        tee: [-0.6, 0.5],
        cup: [0, 5],
      },
    ],
  };
  Object.assign(GA.HD, GA.HD2);

  // Mini Golf: colours and pieces of the three lands
  const TK = ['pirate', 'neon', 'dino'];
  GA.TH = {
    pirate: {
      felt: '#2E9E6A',
      rail: '#9A6A3E',
      cap: '#E9D3A8',
      sand: ['#F4DDA6', '200,160,90', '255,245,215'],
      flag: '#202024',
      tee: ['#E9D3A8', '#9A6A3E'],
      fringe: '#F0D79E',
      edge: '#C9A27A',
      walk: ['#C9A27A', '#B58F68', '#DDB98C'],
      walkPlank: 1,
      bg: ['#5FB8F0', '#A9DDF7', '#F4F1DE'],
      fog: '#CFEFF7',
      fogN: 30,
      fogF: 110,
      hemiG: '#C9B07A',
      hemiK: 1,
      sunK: 1,
      ground: { c: '#F2D79C', dots: ['230,196,130', '255,240,205', '214,178,112'] },
      map: {
        bg: '#f4dfa8',
        felt: '#2e9e6a',
        sand: '#f7e6b8',
        water: '#43c4dd',
        rail: '#9a6a3e',
        bump: '#c9a27a',
        house: 'rgba(120,80,40,.9)',
      },
    },
    neon: {
      felt: '#3A2A8C',
      rail: '#1C1436',
      cap: '#29E6FF',
      sand: ['#2A1E4A', '255,63,164', '41,230,255'],
      flag: '#FF3FA4',
      tee: ['#1C1436', '#FF3FA4'],
      glowRail: 1,
      fringe: '#1A1230',
      edge: '#FF3FA4',
      walk: ['#241A40', '#2E2252', '#1C1436'],
      bg: ['#120A26', '#1E1240', '#2A1650'],
      fog: '#140B2A',
      fogN: 22,
      fogF: 70,
      hemiG: '#5A4A86',
      hemiK: 1 /* the player was too dark to see */,
      sunK: 0.45,
      ground: { c: '#120C22', grid: '#3B2A7A' },
      map: {
        bg: '#1a1230',
        felt: '#3a2a8c',
        sand: '#ff3fa4',
        water: '#29e6ff',
        rail: '#29e6ff',
        bump: '#ffe14a',
        house: 'rgba(255,63,164,.9)',
      },
    },
    dino: {
      felt: '#4E9E3A',
      rail: '#8E7C68',
      cap: '#BFAE96',
      sand: ['#3A2E2A', '20,14,12', '90,70,60'],
      flag: '#F59A3A',
      tee: ['#C9A27A', '#5DBB4C'],
      fringe: '#529C3C',
      edge: '#A88E74',
      walk: ['#B48A5E', '#A07A50', '#C49A6C'],
      bg: ['#6CBCE8', '#BFE6F2', '#EAF3D0'],
      fog: '#CDE6C2',
      fogN: 40,
      fogF: 120,
      hemiG: '#5A7A3A',
      hemiK: 1,
      sunK: 1,
      ground: { c: '#4F9A3A', dots: ['70,140,50', '100,170,70', '60,120,44'] },
      map: {
        bg: '#79b85a',
        felt: '#4e9e3a',
        sand: '#3a2e2a',
        water: '#3a9ad9',
        rail: '#7a5230',
        bump: '#fff1d6',
        house: 'rgba(120,90,60,.9)',
      },
    },
    moon: {
      felt: '#3A5FC8',
      rail: '#E4E8F2',
      cap: '#FFD23A',
      sand: ['#8E93A6', '60,64,80', '200,204,220'],
      flag: '#3F7BFF',
      tee: ['#E4E8F2', '#FF4A5A'],
      glowRail: 1,
      fringe: '#9EA3B6',
      edge: '#E4E8F2',
      walk: ['#7C8296', '#6A7085', '#8E94A8'],
      walkPlank: 2,
      bg: ['#03040C', '#0A0F2A', '#1A1F44'],
      fog: '#0E1230',
      fogN: 30,
      fogF: 120,
      hemiG: '#454A66',
      hemiK: 0.7,
      sunK: 1.15,
      ground: { c: '#B8BCCB', dots: ['150,154,172', '214,218,230', '130,134,152'], craters: 1 },
      map: {
        bg: '#b8bccb',
        felt: '#3a5fc8',
        sand: '#8e93a6',
        water: '#5a4aa0',
        rail: '#e4e8f2',
        bump: '#ffd23a',
        house: 'rgba(200,205,220,.9)',
      },
    },
  };
  GA.thk = h => (h && GA.TH[h.course] && GA.xok && GA.glb[h.course] ? h.course : null);
  {
    const pal0 = GA.pal;
    GA.pal = (h, map) => {
      const k = h && GA.TH[h.course] && (map || GA.thk(h)) ? h.course : null;
      if (!k) return pal0(h, map);
      const P = GA.TH[k];
      return { rail: P.rail, cap: P.cap, sand: P.sand, felt: P.felt, map: P.map };
    };
  }
  {
    const ld0 = GA.load2;
    GA.kitP = {};
    // a themed kit loads only when its course is picked
    GA.kit = k =>
      GA.kitP[k] ||
      (GA.kitP[k] = import('../c3d/vendor/clue3d/GLTFLoader.js').then(GL =>
        Promise.all([
          new GL.GLTFLoader()
            .loadAsync('./art/golf/' + k + '.glb?v=5f')
            .then(g => {
              GA.glb[k] = g.scene;
            })
            .catch(e => console.warn('golf kit', k, e)),
          k === 'pirate' && GA.pwLoad ? GA.pwLoad() : 0,
        ]),
      ));
    const xmasKit = () =>
      (GA.kitP.xmas = import('../c3d/vendor/clue3d/GLTFLoader.js').then(GL =>
        Promise.all(
          ['xmill', 'xprops'].map(k =>
            new GL.GLTFLoader()
              .loadAsync('./art/golf/' + k + '.glb?v=7f')
              .then(g => {
                GA.glb[k] = g.scene;
              })
              .catch(e => console.warn('golf kit', k, e)),
          ),
        ),
      ));
    GA.kitNeed = k => (GA.kitP[k] ? null : k === 'xmas' ? xmasKit() : TK.includes(k) ? GA.kit(k) : null);
    GA.load2 = T => GA.ld3 || (GA.ld3 = ld0(T));
  }
  // layouts of the 9 holes of each new course (same row layout as the park), the park layout put back as the current one
  for (const k of TK) if (GA.HD[k]) GA.layLazy(k);
  const kp = (k, name) => {
    const o = GA.glb[k] && GA.glb[k].getObjectByName('K_' + name);
    return o ? GA.dress(o.clone(true)) : new GA.T.Group();
  };

  // Mini Golf: the painted ground, sky and paths of the three lands
  // textures
  GA.thTex = {};
  const tex = (key, w, h, draw, rep) => GA.thTex[key] || (GA.thTex[key] = GA.canvasT(w, h, draw, rep));
  const groundT = k =>
    tex(
      'g' + k,
      512,
      512,
      (x, w, hh) => {
        const G = GA.TH[k].ground;
        x.fillStyle = G.c;
        x.fillRect(0, 0, w, hh);
        if (G.grid) {
          x.strokeStyle = G.grid;
          x.lineWidth = 3;
          for (let i = 0; i <= 8; i++) {
            x.beginPath();
            x.moveTo(i * 64, 0);
            x.lineTo(i * 64, hh);
            x.stroke();
            x.beginPath();
            x.moveTo(0, i * 64);
            x.lineTo(w, i * 64);
            x.stroke();
          }
          x.fillStyle = 'rgba(80,50,160,.18)';
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) if ((i + j) % 2) x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
          return;
        }
        for (let i = 0; i < 70; i++) {
          const cx = Math.random() * w,
            cy = Math.random() * hh,
            r = 25 + Math.random() * 70,
            c = G.dots[i % G.dots.length];
          for (const ox of [-w, 0, w])
            for (const oy of [-hh, 0, hh]) {
              const g = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r);
              g.addColorStop(0, `rgba(${c},.5)`);
              g.addColorStop(1, `rgba(${c},0)`);
              x.fillStyle = g;
              x.beginPath();
              x.arc(cx + ox, cy + oy, r, 0, 7);
              x.fill();
            }
        }
        if (G.craters)
          for (let i = 0; i < 26; i++) {
            const cx = Math.random() * w,
              cy = Math.random() * hh,
              r = 6 + Math.random() * 22;
            x.fillStyle = 'rgba(110,114,132,.45)';
            x.beginPath();
            x.arc(cx, cy, r, 0, 7);
            x.fill();
            x.strokeStyle = 'rgba(235,238,246,.6)';
            x.lineWidth = 2.5;
            x.beginPath();
            x.arc(cx - 1, cy - 1, r, 3.4, 5.9);
            x.stroke();
          }
        for (let i = 0; i < 4000; i++) {
          x.fillStyle = `rgba(${G.dots[i % G.dots.length]},.5)`;
          x.fillRect(Math.random() * w, Math.random() * hh, 2, 2);
        }
      },
      true,
    );
  const skyT = k =>
    tex('s' + k, 4, 256, (x, w, hh) => {
      const B = GA.TH[k].bg,
        g = x.createLinearGradient(0, 0, 0, hh);
      g.addColorStop(0, B[0]);
      g.addColorStop(0.55, B[1]);
      g.addColorStop(1, B[2]);
      x.fillStyle = g;
      x.fillRect(0, 0, w, hh);
    });
  const walkT = k =>
    tex(
      'w' + k,
      128,
      128,
      (x, w, hh) => {
        const C = GA.TH[k].walk,
          pl = GA.TH[k].walkPlank;
        x.fillStyle = C[1];
        x.fillRect(0, 0, w, hh);
        if (pl === 1) {
          for (let i = 0; i < 4; i++) {
            x.fillStyle = C[i % 2 ? 0 : 2];
            x.fillRect(2, i * 32 + 2, w - 4, 28);
            x.fillStyle = 'rgba(80,50,30,.25)';
            for (let k2 = 0; k2 < 3; k2++) x.fillRect(6 + k2 * 40, i * 32 + 8 + k2 * 5, 30, 2);
            x.fillStyle = 'rgba(60,40,30,.6)';
            x.fillRect(10, i * 32 + 14, 4, 4);
            x.fillRect(w - 14, i * 32 + 14, 4, 4);
          }
          return;
        }
        if (pl === 2) {
          x.fillStyle = C[0];
          x.fillRect(4, 4, w - 8, hh - 8);
          x.strokeStyle = 'rgba(40,44,60,.5)';
          x.lineWidth = 3;
          for (let i = 1; i < 8; i++) {
            x.beginPath();
            x.moveTo(i * 16, 6);
            x.lineTo(i * 16, hh - 6);
            x.stroke();
          }
          x.fillStyle = 'rgba(255,210,58,.9)';
          for (let i = 0; i < 4; i++) x.fillRect(0, i * 32, 4, 16);
          return;
        }
        if (k === 'neon') {
          x.fillStyle = C[0];
          x.fillRect(0, 0, w, hh);
          x.fillStyle = 'rgba(41,230,255,.55)';
          x.fillRect(0, 0, 5, hh);
          x.fillRect(w - 5, 0, 5, hh);
          x.fillStyle = 'rgba(255,63,164,.35)';
          for (let i = 0; i < 4; i++) x.fillRect(w / 2 - 3, i * 32 + 8, 6, 14);
          return;
        }
        const st = (a, b, c, d, col) => {
          x.fillStyle = col;
          x.beginPath();
          x.roundRect(a + 3, b + 3, c - 6, d - 6, 14);
          x.fill();
        };
        st(0, 0, 70, 60, C[0]);
        st(70, 0, 58, 60, C[2]);
        st(0, 60, 50, 68, C[2]);
        st(50, 60, 78, 68, C[0]);
      },
      true,
    );
  const decal = (k, draw) => tex(k, 128, 256, draw, true);
  const boostT = k =>
    decal('b' + k, (x, w, hh) => {
      const c = {
        pirate: ['#FFD23A', '#E8243A'],
        neon: ['#29E6FF', '#FF3FA4'],
        dino: ['#FF9A2A', '#FFE14A'],
        moon: ['#5CFF8A', '#29E6FF'],
      }[k];
      x.clearRect(0, 0, w, hh);
      x.fillStyle = 'rgba(10,10,20,.55)';
      x.fillRect(0, 0, w, hh);
      for (let i = 0; i < 4; i++) {
        const y0 = i * 64 + 52;
        x.fillStyle = c[i % 2];
        x.beginPath();
        x.moveTo(14, y0);
        x.lineTo(w / 2, y0 - 36);
        x.lineTo(w - 14, y0);
        x.lineTo(w - 14, y0 + 2 - 18);
        x.lineTo(w / 2, y0 - 54);
        x.lineTo(14, y0 - 16);
        x.closePath();
        x.fill();
      }
    });
  const slickT = () =>
    tex(
      'slick',
      256,
      256,
      (x, w, hh) => {
        x.fillStyle = '#CFE8FF';
        x.fillRect(0, 0, w, hh);
        for (let i = 0; i < 40; i++) {
          x.strokeStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.5})`;
          x.lineWidth = 1 + Math.random() * 2;
          x.beginPath();
          const a = Math.random() * w,
            b = Math.random() * hh;
          x.moveTo(a, b);
          x.lineTo(a + (Math.random() - 0.5) * 90, b + (Math.random() - 0.5) * 90);
          x.stroke();
        }
        x.fillStyle = 'rgba(120,170,255,.25)';
        for (let i = 0; i < 30; i++) {
          x.beginPath();
          x.arc(Math.random() * w, Math.random() * hh, 8 + Math.random() * 20, 0, 7);
          x.fill();
        }
      },
      true,
    );
  const lavaT = () =>
    tex(
      'lava',
      256,
      256,
      (x, w, hh) => {
        x.fillStyle = '#E8420E';
        x.fillRect(0, 0, w, hh);
        for (let i = 0; i < 60; i++) {
          const cx = Math.random() * w,
            cy = Math.random() * hh,
            r = 10 + Math.random() * 40;
          for (const ox of [-w, 0, w])
            for (const oy of [-hh, 0, hh]) {
              const g = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r);
              g.addColorStop(0, i % 3 ? 'rgba(255,214,70,.85)' : 'rgba(120,20,10,.7)');
              g.addColorStop(1, 'rgba(255,120,20,0)');
              x.fillStyle = g;
              x.beginPath();
              x.arc(cx + ox, cy + oy, r, 0, 7);
              x.fill();
            }
        }
      },
      true,
    );
  const glowWaterT = () =>
    tex(
      'gwater',
      256,
      256,
      (x, w, hh) => {
        x.fillStyle = '#1BB8E0';
        x.fillRect(0, 0, w, hh);
        for (let i = 0; i < 50; i++) {
          x.strokeStyle = `rgba(${i % 2 ? '160,250,255' : '255,120,210'},.55)`;
          x.lineWidth = 2 + Math.random() * 3;
          x.beginPath();
          const y = Math.random() * hh;
          x.moveTo(-10, y);
          x.bezierCurveTo(w * 0.3, y - 12, w * 0.6, y + 12, w + 10, y);
          x.stroke();
        }
      },
      true,
    );
  const wormT = () =>
    tex(
      'worm',
      256,
      256,
      (x, w, hh) => {
        x.fillStyle = '#5A3AB8';
        x.fillRect(0, 0, w, hh);
        for (let i = 0; i < 40; i++) {
          x.strokeStyle = `rgba(${['255,120,240', '120,240,255', '200,160,255'][i % 3]},.5)`;
          x.lineWidth = 3;
          x.beginPath();
          const y = Math.random() * hh;
          x.moveTo(0, y);
          x.bezierCurveTo(w * 0.3, y - 20, w * 0.6, y + 20, w, y);
          x.stroke();
        }
      },
      true,
    );
  const waterMat = k => {
    if (GA.thTex['wm' + k]) return GA.thTex['wm' + k];
    const T = GA.T;
    const map = k === 'dino' ? lavaT() : k === 'neon' ? glowWaterT() : k === 'moon' ? wormT() : GA.waterT(false);
    const m = new T.MeshStandardMaterial({
      map,
      roughness: 0.15,
      metalness: 0,
      emissive: new T.Color(k === 'pirate' ? '#000000' : '#FFFFFF'),
      emissiveMap: k === 'pirate' ? null : map,
      emissiveIntensity: k === 'pirate' ? 0 : 0.85,
      color: k === 'pirate' ? '#7FE3F0' : '#FFFFFF',
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    return (GA.thTex['wm' + k] = m);
  };
  GA.thFlow = []; // textures that slide (water, lava, speed pads)
  // pieces shared by the played hole and the 8 other holes
  const BUMP = { pirate: 'post', neon: 'pillar', dino: 'egg', moon: 'beacon' },
    MOVER = {
      pirate: ['barrel', 'barrel'],
      neon: ['orb', 'orb'],
      dino: ['boulder', 'boulder'],
      moon: ['rover', 'sat'],
    };
  const GATE = { pirate: 'hatch', neon: null, dino: 'tail', moon: 'airlock' },
    TELE = { pirate: 'keg', neon: 'portal', dino: 'keg', moon: 'wormhole' };
  const lift = (h, x, y) => height(h, x, y);
  GA.thLive = []; // [{ kind, h, o, d }] animated on the server clock
  GA.thBump = (h, g, x, y, r, i) => {
    const k = GA.thk(h);
    if (!k) return false;
    const o = kp(k, BUMP[k]);
    o.scale.setScalar(r);
    o.position.set(x, lift(h, x, y) - 0.004, -y);
    o.rotation.y = i * 1.3;
    g.add(o);
    return true;
  };

  // Mini Golf: gates, movers, water and rails of the three lands
  GA.thObs = (h, g, live) => {
    const k = GA.thk(h),
      T = GA.T;
    if (!k) return;
    if ((h.hills || []).some(q => q[2] < 0))
      g.children.forEach(m => {
        if (
          m.isMesh &&
          m.geometry.type === 'BoxGeometry' &&
          m.geometry.parameters.height > 0.074 &&
          m.geometry.parameters.height < 0.1 &&
          m.position.y < 0
        )
          m.position.y -= 0.09;
      });
    for (const [hx, hy, hz, hw] of h.hills || [])
      if (hz < 0) {
        const m = new T.Mesh(
          new T.RingGeometry(hw * 1.0, hw * 1.35, 40),
          new T.MeshBasicMaterial({
            color: '#2A4596',
            transparent: true,
            opacity: 0.55,
            polygonOffset: true,
            polygonOffsetFactor: -3,
            polygonOffsetUnits: -3,
          }),
        );
        m.rotation.x = -Math.PI / 2;
        m.position.copy(wpos(T, h, hx, hy, 0.003));
        m.position.y = height(h, hx + hw * 1.15, hy) + 0.003;
        g.add(m);
      } // crater rims
    for (const G of h.gates || []) {
      const dx = G.b[0] - G.a[0],
        dy = G.b[1] - G.a[1],
        L2 = Math.hypot(dx, dy),
        mx = (G.a[0] + G.b[0]) / 2,
        my = (G.a[1] + G.b[1]) / 2,
        ry = Math.atan2(dy, dx),
        y0 = lift(h, mx, my),
        grp = new T.Group();
      grp.position.set(mx, y0, -my);
      grp.rotation.y = ry;
      g.add(grp);
      let door;
      if (GATE[k]) {
        door = kp(k, k === 'pirate' && G.kind ? G.kind : GATE[k]);
        door.scale.set(L2, 1, 1);
        grp.add(door);
      } else {
        // neon: a laser fence between two posts, three red beams
        door = new T.Group();
        const bm = new T.MeshBasicMaterial({
          color: '#FF2A4A',
          transparent: true,
          opacity: 0.95,
          blending: T.AdditiveBlending,
          depthWrite: false,
        });
        for (const z of [0.035, 0.07, 0.105]) {
          const b = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, L2, 6), bm);
          b.rotation.z = Math.PI / 2;
          b.position.y = z;
          door.add(b);
          const gl = new T.Mesh(
            new T.CylinderGeometry(0.018, 0.018, L2, 8),
            new T.MeshBasicMaterial({
              color: '#FF2A4A',
              transparent: true,
              opacity: 0.25,
              blending: T.AdditiveBlending,
              depthWrite: false,
            }),
          );
          gl.rotation.z = Math.PI / 2;
          gl.position.y = z;
          door.add(gl);
        }
        grp.add(door);
        for (const s of [-1, 1]) {
          const p = kp(k, 'laser');
          p.position.set((s * L2) / 2, 0, 0);
          p.scale.setScalar(0.45);
          grp.add(p);
        }
      }
      (live || GA.thLive).push({ kind: 'gate', G, door, k, L2 });
    }
    (h.movers || []).forEach((M, i) => {
      const o = kp(k, MOVER[k][M.c ? 1 : 0]);
      o.scale.setScalar(M.r);
      g.add(o);
      (live || GA.thLive).push({ kind: 'mover', M, o, h, k });
    });
    for (const P of h.tele || []) {
      if (P.fly && k === 'pirate') continue; // the pirate cannon is drawn by golfpirate2
      const a = kp(k, TELE[k]);
      a.scale.setScalar(P.r * 0.85);
      a.position.copy(wpos(T, h, P.a[0], P.a[1], -0.004));
      g.add(a);
      if (k === 'pirate') {
        const c = kp(k, 'cannon');
        c.scale.setScalar(0.35);
        c.position.copy(wpos(T, h, P.b[0] - Math.sin(P.dir) * 0.12, P.b[1] - Math.cos(P.dir) * 0.12, -0.004));
        c.rotation.y = -P.dir;
        g.add(c);
      } else {
        const b = kp(k, TELE[k]);
        b.scale.setScalar(P.r * 0.7);
        b.position.copy(wpos(T, h, P.b[0], P.b[1], -0.004));
        g.add(b);
      }
      if (k !== 'pirate') {
        const sw = new T.Mesh(
          new T.CircleGeometry(P.r * 0.8, 32),
          new T.MeshBasicMaterial({ map: wormT(), transparent: true, opacity: 0.8 }),
        );
        sw.rotation.x = -Math.PI / 2;
        sw.position.copy(wpos(T, h, P.a[0], P.a[1], 0.006));
        g.add(sw);
        (live || GA.thLive).push({ kind: 'spin', o: sw });
      }
    }
    for (const B of h.boost || []) {
      const r = B.r,
        w = r.x1 - r.x0,
        l = r.y1 - r.y0,
        t = boostT(k).clone();
      t.needsUpdate = true;
      const along = Math.abs(Math.sin(B.dir)) > 0.7 ? w : l,
        across = Math.abs(Math.sin(B.dir)) > 0.7 ? l : w;
      t.repeat.set(1, (along / Math.max(0.2, across)) * 0.5);
      const m = new T.Mesh(
        new T.PlaneGeometry(across, along),
        new T.MeshBasicMaterial({
          map: t,
          transparent: true,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        }),
      );
      m.rotation.order = 'YXZ';
      m.rotation.set(-Math.PI / 2, -B.dir, 0);
      const cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2;
      m.position.copy(wpos(T, h, cx, cy, 0.004));
      g.add(m);
      GA.thFlow.push({ t, v: -1.2 });
    }
    for (const r of h.slick || []) {
      const w = r.x1 - r.x0,
        l = r.y1 - r.y0,
        cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2,
        t = slickT().clone();
      t.needsUpdate = true;
      t.repeat.set(w / 0.8, l / 0.8);
      const geo = new T.PlaneGeometry(w, l, Math.max(2, Math.round(w / 0.1)), Math.max(2, Math.round(l / 0.1)));
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setY(i, height(h, pos.getX(i) + cx, -pos.getZ(i) + cy) + 0.003);
      const m = new T.Mesh(
        geo,
        new T.MeshPhysicalMaterial({
          map: t,
          roughness: 0.08,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          transparent: true,
          opacity: 0.82,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      );
      m.position.set(cx, 0, -cy);
      m.receiveShadow = true;
      g.add(m);
    }
  };
  const frac = v => v - Math.floor(v),
    sstep = (a, b, x) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
  const moverAt = (m, t) => {
    if (m.saw) {
      const u = frac(t / m.per + (m.off || 0));
      return [m.p0[0] + (m.p1[0] - m.p0[0]) * u, m.p0[1] + (m.p1[1] - m.p0[1]) * u, u * Math.PI * 2];
    }
    const a = Math.PI * 2 * (t / m.per + (m.off || 0));
    if (m.c) return [m.c[0] + m.R * Math.cos(a), m.c[1] + m.R * Math.sin(a), a];
    const k = 0.5 - 0.5 * Math.cos(a);
    return [m.p0[0] + (m.p1[0] - m.p0[0]) * k, m.p0[1] + (m.p1[1] - m.p0[1]) * k, a];
  };
  const animLive = (L, secs, t) => {
    for (const A of L) {
      if (A.kind === 'gate') {
        const u = frac(secs / A.G.per + (A.G.off || 0)),
          o = A.G.open,
          s = sstep(o - 0.02, o + 0.01, u) * (1 - sstep(0.985, 1, u)); // 1 = shut (on the server's clock)
        if (A.k === 'neon') {
          A.door.visible = s > 0.5;
          A.door.children.forEach((b, i) => {
            if (b.material) b.material.opacity = (i % 2 ? 0.25 : 0.95) * (0.75 + 0.25 * Math.sin(t * 30 + i));
          });
        } else if (A.k === 'pirate') A.door.position.y = -(1 - s) * 0.36;
        else A.door.position.y = (1 - s) * 0.42;
      } else if (A.kind === 'mover') {
        const [x, y, a] = moverAt(A.M, secs);
        A.o.position.copy(wpos(GA.T, A.h, x, y, -0.004));
        if (A.k === 'dino') A.o.rotation.x = a * 2;
        else if (A.k === 'neon') A.o.rotation.y = t * 2;
        else if (A.k === 'moon')
          A.o.rotation.y = A.M.c
            ? -a
            : (Math.sin(a) > 0 ? 0 : Math.PI) + Math.atan2(A.M.p1[0] - A.M.p0[0], A.M.p1[1] - A.M.p0[1]);
        else A.o.rotation.y = a;
      } else if (A.kind === 'spin') A.o.rotation.z = t * 1.5;
      else if (A.kind === 'dino') {
        A.o.rotation.y = A.ry + Math.sin(t * 0.35 + A.ph) * 0.12;
        A.o.scale.y = A.s0 * (1 + 0.018 * Math.sin(t * 1.6 + A.ph));
      } else if (A.kind === 'fin') {
        const a = t * 0.35 + A.ph;
        A.o.position.set(A.x + Math.cos(a) * A.R, A.y0, A.z + Math.sin(a) * A.R);
        A.o.rotation.y = -a;
      } else if (A.kind === 'disco') A.o.rotation.y = t * 0.4;
      else if (A.kind === 'beam') {
        A.o.rotation.y = t * A.v + A.ph;
      } else if (A.kind === 'blink') A.o.material.opacity = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.4 + A.ph)) ** 4;
    }
  };
  GA.thTick = (secs, t) => {
    animLive(GA.thLive, secs, t);
    const k = GA.X.course;
    if (GA.TH[k] && GA.X.sc[k]) animLive(GA.X.sc[k].userData.live || [], secs, t);
    for (const F of GA.thFlow) F.t.offset.y = (t * F.v * 0.25) % 1;
  };
  // water / lava / glow river / wormhole goo on the played hole
  GA.thWater = h => {
    const k = GA.thk(h);
    if (!k) return null;
    return (h, g) => {
      const T = GA.T;
      for (const r of h.water || []) {
        const w = r.x1 - r.x0,
          l = r.y1 - r.y0,
          cx = (r.x0 + r.x1) / 2,
          cy = (r.y0 + r.y1) / 2,
          y0 = height(h, cx, cy),
          mt = waterMat(k),
          t = mt.map.clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(w / 0.7, l / 0.7);
        const m = new T.Mesh(new T.ShapeGeometry(rrect(T, w, l, Math.min(0.08, w * 0.2, l * 0.2)), 8), mt.clone());
        m.material.map = t;
        if (m.material.emissiveMap) m.material.emissiveMap = t;
        m.rotation.x = -Math.PI / 2;
        m.position.set(cx, y0 + 0.006, -cy);
        g.add(m);
        GA.thFlow.push({ t, v: k === 'dino' ? 0.25 : 0.5 });
        const edge = new T.Mesh(
          new T.ShapeGeometry(rrect(T, w + 0.05, l + 0.05, Math.min(0.1, w * 0.25, l * 0.25)), 8),
          GA.toon(
            k === 'dino' ? '#5A3A2A' : k === 'neon' ? '#29E6FF' : k === 'moon' ? '#9A7CFF' : '#F4E2B8',
            k === 'pirate' ? '' : 'e',
          ),
        );
        edge.rotation.x = -Math.PI / 2;
        edge.position.set(cx, y0 + 0.004, -cy);
        g.add(edge);
        if (k === 'pirate' && w * l > 0.25) {
          const f = kp(k, 'sharkfin');
          f.scale.setScalar(0.35);
          g.add(f);
          GA.thLive.push({ kind: 'fin', o: f, x: cx, z: -cy, y0: y0 + 0.006, R: Math.min(w, l) * 0.28, ph: cx * 3 });
        }
      }
    };
  };
  // tee mat, gold cup ring and topper, and a theme edging along the outside of the rails (replaces the park flowers)
  {
    const trim0 = GA.trim;
    GA.trim = (h, g) => {
      const k = GA.thk(h);
      if (!k) return trim0(h, g);
      const T = GA.T,
        P = GA.TH[k];
      GA.trimA = { lights: [], sparks: [], flies: [], t0: 0 };
      const tp = wpos(T, h, h.tee[0], h.tee[1], 0),
        mat = (w, l, r, col, y, fl) => {
          const m = new T.Mesh(new T.ShapeGeometry(rrect(T, w, l, r), 8), GA.toon(col, fl || ''));
          m.rotation.x = -Math.PI / 2;
          m.position.set(tp.x, tp.y + y, tp.z);
          m.receiveShadow = true;
          g.add(m);
          return m;
        };
      mat(0.34, 0.24, 0.05, P.tee[1], 0.0026, P.glowRail ? 'e' : '');
      mat(0.3, 0.2, 0.04, P.tee[0], 0.0029);
      const gold = GA.toon('#FFC83D', 'g'),
        cp = wpos(T, h, h.cup[0], h.cup[1], 0),
        ring = new T.Mesh(new T.TorusGeometry(CUP + 0.016, 0.006, 8, 40), P.glowRail ? GA.toon(P.cap, 'e') : gold);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(cp.x, cp.y + 0.004, cp.z);
      g.add(ring);
      const top = new T.Mesh(new T.SphereGeometry(0.018, 16, 12), P.glowRail ? GA.toon(P.flag, 'e') : gold);
      top.position.set(cp.x, cp.y + 0.915, cp.z);
      g.add(top);
      GA.trimA.top = top;
      if (P.glowRail) {
        // a glowing strip on every rail cap (neon tubes / moon base runway lights)
        const gm = GA.toon(P.cap, 'e');
        for (const Lp of (h.loops || []).concat(h.lines || []))
          for (let i = 0; i < Lp.length - (h.loops && h.loops.includes(Lp) ? 0 : 1); i++) {
            const a = Lp[i],
              b = Lp[(i + 1) % Lp.length],
              dx = b[0] - a[0],
              dy = b[1] - a[1],
              L2 = Math.hypot(dx, dy);
            if (L2 < 0.02) continue;
            if (k === 'neon') {
              const m = new T.Mesh(new T.BoxGeometry(L2 + 0.02, 0.012, 0.02), gm);
              m.position.set(
                (a[0] + b[0]) / 2,
                0.084 + height(h, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2),
                -(a[1] + b[1]) / 2,
              );
              m.rotation.y = Math.atan2(dy, dx);
              g.add(m);
            } else {
              const n = Math.max(1, Math.round(L2 / 0.3));
              for (let j = 0; j < n; j++) {
                const u = (j + 0.5) / n,
                  x = a[0] + dx * u,
                  y = a[1] + dy * u,
                  s = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), GA.toon(j % 2 ? '#FFD23A' : '#5CFF8A', 'e'));
                s.position.copy(wpos(T, h, x, y, 0.085));
                g.add(s);
              }
            }
          }
      }
      if (k === 'pirate') {
        const rope = GA.toon('#E0C08A', 'w');
        for (const Lp of h.loops || [])
          for (let i = 0; i < Lp.length; i++) {
            const a = Lp[i],
              b = Lp[(i + 1) % Lp.length],
              L2 = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (L2 < 0.3) continue;
            const n = Math.max(1, Math.round(L2 / 0.45)),
              pts = [];
            for (let j = 0; j <= n * 6; j++) {
              const u = j / (n * 6),
                x = a[0] + (b[0] - a[0]) * u,
                y = a[1] + (b[1] - a[1]) * u,
                sag = Math.abs(Math.sin(Math.PI * u * n)) * 0.025;
              pts.push(wpos(T, h, x, y, 0.095 - 0.025 + sag));
            }
            const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 12, 0.006, 5), rope);
            g.add(tb);
          }
      }
    };
  }

  // Mini Golf: what stands round a hole in the three lands
  // set dressing on certain holes (ship over the hatch, skull rock, ribcage tunnel, light arches, rocket on the pad...)
  GA.thDecor = (h, g) => {
    const k = GA.thk(h);
    if (!k) return;
    const T = GA.T,
      fx = h.felt.flatMap(r => [r.x0, r.x1]),
      fy = h.felt.flatMap(r => [r.y0, r.y1]),
      X0 = Math.min(...fx),
      X1 = Math.max(...fx),
      Y0 = Math.min(...fy),
      Y1 = Math.max(...fy);
    const put = (name, x, y, s, ry) => {
      const o = kp(k, name);
      o.scale.setScalar(s);
      o.position.set(x, -0.09, -y);
      o.rotation.y = ry || 0;
      g.add(o);
      return o;
    };

    // islands inside the rails (felt holes such as Treasure Island / X Marks the Spot): a sand bank with props
    const L0 = (h.loops || [])[0] || [],
      ox = L0.map(p => p[0]),
      oy = L0.map(p => p[1]);
    (h.loops || []).slice(1).forEach(Lp => {
      const ix = Lp.map(p => p[0]),
        iy = Lp.map(p => p[1]),
        x0 = Math.min(...ix),
        x1 = Math.max(...ix),
        y0 = Math.min(...iy),
        y1 = Math.max(...iy),
        w = x1 - x0 - 0.06,
        l = y1 - y0 - 0.06,
        cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2;
      if (w < 0.3 || l < 0.3) return;
      if (!(x0 > Math.min(...ox) && x1 < Math.max(...ox) && y0 > Math.min(...oy) && y1 < Math.max(...oy))) return; // a second green, not an island
      const m = new T.Mesh(
        new T.ShapeGeometry(rrect(T, w, l, Math.min(0.12, w * 0.2)), 8),
        GA.toon(k === 'pirate' ? '#F2D79C' : P2(k).fringe, 'm'),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, height(h, cx, cy) + 0.012, -cy);
      g.add(m); // an island inside the rails
      const put2 = (name, x, y, s, ry) => {
        const o = put(name, x, y, s, ry);
        o.position.y = height(h, x, y) + 0.01;
        return o;
      };
      if (k === 'pirate') {
        put2('chest', cx + w * 0.18, cy - l * 0.2, 0.4, 0.4);
        put2('palm', cx - w * 0.2, cy + l * 0.22, 0.5, 1);
        if (l > 1.5) put2('barrels', cx - w * 0.15, cy - l * 0.3, 0.45, 2);
        const xm = new T.Group();
        for (const s2 of [-1, 1]) {
          const b = new T.Mesh(new T.BoxGeometry(0.28, 0.006, 0.05), GA.toon('#E8243A', ''));
          b.rotation.y = (s2 * Math.PI) / 4;
          xm.add(b);
        }
        xm.position.set(cx + w * 0.1, height(h, cx, cy) + 0.016, -(cy + l * 0.2));
        g.add(xm);
      } else if (k === 'dino') {
        put2('nest', cx, cy, 0.7);
        put2('fern', cx + w * 0.25, cy + l * 0.3, 0.45);
      } else if (k === 'neon') put2('jukebox', cx, cy, 0.45);
      else put2('dish', cx, cy, 0.4);
    });
    const N = h.name;
    if (N === 'Shipwreck') {
      const g0 = (h.gates || [])[0];
      if (g0) put('ship', X1 + 1.9, g0.a[1] + 0.3, 0.62, Math.PI / 2 + 0.25);
    }
    if (N === 'Skull Rock') put('skull', (X0 + X1) / 2, Y1 + 1.4, 0.75, 0);
    if (N === 'Cannon Cove') {
      put('cannon', X0 - 0.6, Y0 + 1.6, 0.4, 0.5);
      put('cannon', X0 - 0.6, Y0 + 2.4, 0.4, 0.3);
    }
    if (N === 'Gangplank') {
      put('dock', X0 - 1.5, (Y0 + Y1) / 2, 0.6, Math.PI / 2);
      put('anchor', X1 + 0.5, Y0 + 1, 0.5, 0.4);
    }
    if (N === 'Fossil Run') {
      const o = put('bones', (X0 + X1) / 2, (Y0 + Y1) / 2, ((X1 - X0) / 2 / 1.0) * 0.95, 0);
      o.position.y = -0.09;
    }
    if (N === 'Egg Nest') put('nest', X1 + 0.6, Y1 - 0.6, 1.0);
    if (N === 'Volcano Rumble') put('volcano', X1 + 2.6, Y1 + 1.5, 0.5, 0);
    if (N === 'Light Tunnel')
      for (let i = 0; i < 6; i++) {
        const o = put('arch', (X0 + X1) / 2, Y0 + 1 + i * 0.65, (X1 - X0) / 2 + 0.1, 0);
        o.position.y = -0.02;
      }
    if (N === 'Disco Spin') {
      const d = put('disco', h.cup[0], h.cup[1], 0.55);
      d.position.y = 0.3;
      GA.thLive.push({ kind: 'disco', o: d });
    }
    if (N === 'Launch Pad') put('rocket', X1 + 1.0, Y0 + 1.2, 0.55, 0);
    if (N === 'Satellite Spin') put('dish', X1 + 0.8, Y1 - 0.5, 0.7, -0.6);
    if (N === 'Rocket Finale') put('rocket', X1 + 1.1, Y1 - 0.6, 0.7, 0);
  };
  const P2 = k => GA.TH[k];
  // the 8 other holes as scenery
  GA.thStatics = (gr, k, live) => {
    const T = GA.T,
      out = [];
    GA.ST = GA.ST || {};
    GA.ST[k] = out;
    const P = GA.TH[k];
    const feltM = new T.MeshStandardMaterial({ color: P.felt, roughness: 0.95 }),
      baseM = new T.MeshStandardMaterial({ color: '#4A4F5C', roughness: 0.9 }),
      railM = GA.toon(P.rail, ''),
      capM = GA.toon(P.cap, P.glowRail ? 'e' : '');
    GA.HD[k].forEach((h, i) => {
      const s = GA.lay.slots[i],
        g = new T.Group();
      g.position.set(s.X, 0, s.Z);
      g.rotation.y = s.rot;
      gr.add(g);
      out.push(g);
      GA.apron(gr, h, s, false);
      {
        const ap = gr.children[gr.children.length - 1];
        ap.traverse(o => {
          if (o.isMesh && o.material) {
            o.material = o.material.clone();
            o.material.color.set(o.geometry.type === 'TubeGeometry' ? P.edge : P.fringe);
            if (k === 'neon' && o.geometry.type === 'TubeGeometry') {
              o.material.emissive = new T.Color(P.edge);
              o.material.emissiveIntensity = 0.9;
            }
            if (k === 'dino' && o.geometry.type === 'TubeGeometry') o.visible = false;
          }
        });
      }
      for (const r of h.felt) {
        const w = r.x1 - r.x0,
          l = r.y1 - r.y0,
          geo = new T.PlaneGeometry(w, l, Math.max(2, Math.round(w / 0.1)), Math.max(2, Math.round(l / 0.1)));
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position,
          cx = (r.x0 + r.x1) / 2,
          cy = (r.y0 + r.y1) / 2;
        for (let q = 0; q < pos.count; q++) pos.setY(q, height(h, pos.getX(q) + cx, -pos.getZ(q) + cy));
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, feltM);
        m.position.set(cx, 0, -cy);
        m.receiveShadow = true;
        g.add(m);
        const b = new T.Mesh(new T.BoxGeometry(w + 0.02, 0.075, l + 0.02), baseM);
        b.position.set(cx, (h.hills || []).some(q => q[2] < 0) ? -0.14 : -0.05, -cy);
        g.add(b);
      }
      const rail = (a, b) => {
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          L2 = Math.hypot(dx, dy);
        if (L2 < 0.01) return;
        const mx = (a[0] + b[0]) / 2,
          my = (a[1] + b[1]) / 2,
          y = height(h, mx, my),
          m = new T.Mesh(new T.BoxGeometry(L2 + 0.05, 0.07, 0.05), railM);
        m.position.set(mx, 0.035 + y, -my);
        m.rotation.y = Math.atan2(dy, dx);
        m.castShadow = true;
        g.add(m);
        const c = new T.Mesh(new T.BoxGeometry(L2 + 0.05, 0.012, 0.062), capM);
        c.position.set(mx, 0.076 + y, -my);
        c.rotation.y = m.rotation.y;
        g.add(c);
      };
      for (const Lp of h.loops || []) for (let q = 0; q < Lp.length; q++) rail(Lp[q], Lp[(q + 1) % Lp.length]);
      for (const Lp of h.lines || []) for (let q = 0; q + 1 < Lp.length; q++) rail(Lp[q], Lp[q + 1]);
      const [cx, cy] = h.cup,
        cz = height(h, cx, cy),
        cup = new T.Mesh(new T.CircleGeometry(0.055, 24), new T.MeshBasicMaterial({ color: '#0a0f0c' }));
      cup.rotation.x = -Math.PI / 2;
      cup.position.set(cx, cz + 0.003, -cy);
      g.add(cup);
      const pole = new T.Mesh(
        new T.CylinderGeometry(0.008, 0.008, 0.8, 8),
        new T.MeshStandardMaterial({ color: '#F4F4F0' }),
      );
      pole.position.set(cx, cz + 0.4, -cy);
      g.add(pole);
      const fg = new T.PlaneGeometry(0.26, 0.16, 6, 1);
      fg.translate(0.13, 0, 0);
      const flag = new T.Mesh(fg, GA.toon(P.flag, k === 'neon' ? 'e' : ''));
      flag.material.side = T.DoubleSide;
      flag.position.set(cx, cz + 0.72, -cy);
      g.add(flag);
      (h.bump || []).forEach(([x, y, r], q) => GA.thBump(h, g, x, y, r, q));
      for (const r of h.sand || []) {
        const m = new T.Mesh(new T.PlaneGeometry(r.x1 - r.x0, r.y1 - r.y0), GA.toon(P.sand[0], 'm'));
        m.rotation.x = -Math.PI / 2;
        m.position.set((r.x0 + r.x1) / 2, height(h, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2) + 0.004, -(r.y0 + r.y1) / 2);
        g.add(m);
      }
      GA.thWater(h)(h, g);
      GA.thObs(h, g, live);
      GA.thDecor(h, g);
    });
  };

  // Mini Golf: puts one land together
  // the world round each course
  GA.thWorld = (scene, k) => {
    if (GA.X.sc[k]) return GA.X.sc[k];
    GA.setLay(k);
    const T = GA.T,
      grp = new T.Group(),
      live = [];
    grp.userData.live = live;
    GA.X.sc[k] = grp;
    scene.add(grp);
    const thL = GA.thLive,
      f0 = GA.thFlow.length;
    GA.thLive = live; // statics animate with the world, not the played hole
    const rnd = L.randomFrom({ pirate: 11, neon: 23, dino: 37, moon: 53 }[k]);
    const P = GA.TH[k],
      B = GA.lay.box,
      CX = (B[0] + B[1]) / 2,
      CZ = (B[2] + B[3]) / 2,
      RX = (B[1] - B[0]) / 2,
      RZ = (B[3] - B[2]) / 2,
      RR = Math.hypot(RX, RZ);
    let put = (name, x, z, s, ry) => {
      const o = kp(k, name);
      o.position.set(x, -0.09, z);
      o.scale.setScalar(s);
      o.rotation.y = ry != null ? ry : rnd() * 6.28;
      grp.add(o);
      return o;
    };
    const face = (x, z) => Math.atan2(CX - x, CZ - z);
    // walks: the course paths in this theme's paving
    {
      GA._pv = GA._pv || {};
      const sv = GA._pv.p,
        pm = new T.MeshStandardMaterial({
          map: walkT(k),
          roughness: 0.9,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
        cm = GA.toon(P.edge, k === 'neon' ? 'e' : '');
      GA._pv.p = [pm, cm];
      GA.lay.paths.forEach((Pp, q) => GA.walkOn(grp, Pp, 1.05, false, q));
      if (sv) GA._pv.p = sv;
      else delete GA._pv.p;
    }
    GA.thStatics(grp, k, live);
    const hs = GA.HD[k],
      clear = (x, z) => Math.min(GA.feltD(x, z, hs) - 0.8, GA.pathD(x, z) - 0.55);
    const cand = [];
    for (let x = B[0] - 3; x <= B[1] + 3; x += 0.4)
      for (let z = B[2] - 2; z <= B[3] + 2; z += 0.4) {
        const jx = x + (rnd() - 0.5) * 0.3,
          jz = z + (rnd() - 0.5) * 0.3,
          c = clear(jx, jz);
        if (c >= 0.3) cand.push([jx, jz, Math.min(c, 1.5)]);
      }
    cand.sort((a, b) => b[2] - a[2]);
    const spots = [];
    for (const [x, z, c] of cand) {
      if (spots.length >= (k === 'dino' ? 700 : 130)) break;
      let R = c;
      for (const s of spots) R = Math.min(R, Math.hypot(s[0] - x, s[1] - z) - s[2] - 0.3);
      if (R < 0.3) continue;
      spots.push([x, z, R]);
    }
    const far = (n, r0, r1, f) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2,
          d = RR + r0 + rnd() * (r1 - r0);
        f(CX + Math.cos(a) * d * ((RX / RR) * 0.5 + 0.7), CZ + Math.sin(a) * d * ((RZ / RR) * 0.5 + 0.7), a);
      }
    };
    if (k === 'pirate') {
      // the island sits in a turquoise sea; a sandy beach to the shore, foam where the waves break
      const R0 = RR + 4.5,
        sea = new T.Mesh(
          new T.RingGeometry(R0, 160, 96, 4),
          (() => {
            const m = waterMat('pirate').clone(),
              t = GA.waterT(false).clone();
            t.needsUpdate = true;
            t.wrapS = t.wrapT = T.RepeatWrapping;
            t.repeat.set(90, 90);
            m.map = t;
            m.color.set('#5FD3E6');
            GA.thFlow.push({ t, v: 0.15 });
            return m;
          })(),
        );
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(CX, -0.07, CZ);
      sea.scale.set((RX / RR) * 0.5 + 0.7, (RZ / RR) * 0.5 + 0.7, 1);
      grp.add(sea);
      const foam = new T.Mesh(
        new T.RingGeometry(R0 - 0.25, R0 + 0.35, 96),
        new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.75 }),
      );
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(CX, -0.065, CZ);
      foam.scale.copy(sea.scale);
      grp.add(foam);
      live.push({ kind: 'blink', o: foam, ph: 0 });
      const ship = put('ship', CX + R0 * 0.9, CZ - R0 * 0.45, 3.0, -0.9);
      ship.position.y = -0.25;
      put('skull', CX - R0 * 0.95, CZ - R0 * 0.5, 2.4, 0.6);
      for (let i = 0; i < 14; i++) {
        const a = rnd() * 6.28,
          d = R0 + 3 + rnd() * 14;
        const o = put(
          'searock',
          CX + Math.cos(a) * d * sea.scale.x,
          CZ + Math.sin(a) * d * sea.scale.y,
          1.5 + rnd() * 2.5,
        );
        o.position.y = -0.2;
      }
      for (let i = 0; i < 3; i++) {
        const f = put('sharkfin', 0, 0, 1.2);
        live.push({ kind: 'fin', o: f, x: CX + (i - 1) * 8, z: CZ - R0 - 4 - i * 3, y0: -0.07, R: 3 + i, ph: i * 2 });
      }
      far(26, 3.5, 4.3, (x, z) => put('palm', x, z, 1.6 + rnd() * 0.8));
      put('dock', CX + R0 * 0.2, CZ + R0 * 0.98, 1.6, 0);
      put('hut', CX - R0 * 0.55, CZ + R0 * 0.75, 1.5, face(CX - R0 * 0.55, CZ + R0 * 0.75));
      spots.forEach(([x, z, R]) => {
        const r = rnd();
        if (R >= 1.0) {
          put('palm', x, z, 1.0 + R * 0.6);
          if (R >= 1.3) put('palm', x + R * 0.45, z - R * 0.3, 0.8 + R * 0.4);
          put(r < 0.5 ? 'barrels' : 'chest', x + R * 0.5, z + R * 0.2, 1.2, face(x, z));
          if (r < 0.2) put('crab', x - R * 0.4, z, 1.5);
        } else if (R >= 0.7) {
          if (r < 0.45) put('palm', x, z, 0.9 + R * 0.5);
          else
            put(
              r < 0.6 ? 'cannon' : r < 0.75 ? 'barrels' : r < 0.85 ? 'jolly' : r < 0.93 ? 'anchor' : 'chest',
              x,
              z,
              r < 0.75 ? 1.2 : 1.0,
              face(x, z),
            );
        } else if (r < 0.35) put(r < 0.3 ? 'searock' : 'crab', x, z, r < 0.3 ? 0.4 + R * 0.4 : 1.4);
      });
    } else if (k === 'neon') {
      // indoors: a dark hall with neon signs on the walls, arcade machines round the edge, disco balls and coloured spotlights
      const W2 = RX + 7,
        D2 = RZ + 7,
        Hh = 7,
        wallM = new T.MeshStandardMaterial({ color: '#1A1030', roughness: 0.9 });
      const signs = ['GLOW GOLF', '★', 'ARCADE', '⚡', 'HOLE IN ONE', '♥', 'PLAY', '✦'],
        cols = ['#FF3FA4', '#29E6FF', '#FFE14A', '#B6FF3B', '#A35BFF', '#FF8A2A'];
      const sign = (txt, col, w, hh) => {
        const t = GA.canvasT(512, 256, (x, ww, h2) => {
          x.clearRect(0, 0, ww, h2);
          x.font = `900 ${txt.length > 3 ? 92 : 190}px Lilita One, system-ui`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          for (const [b, a] of [
            [40, 0.5],
            [18, 0.8],
            [0, 1],
          ]) {
            x.shadowColor = col;
            x.shadowBlur = b;
            x.fillStyle = b ? col : '#FFFFFF';
            x.globalAlpha = a;
            x.fillText(txt, ww / 2, h2 / 2 + 6);
          }
          x.globalAlpha = 1;
          x.lineWidth = 6;
          x.strokeStyle = col;
          x.shadowBlur = 20;
          x.strokeText(txt, ww / 2, h2 / 2 + 6);
        });
        return new T.Mesh(
          new T.PlaneGeometry(w, hh),
          new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }),
        );
      };
      const walls = [
        [CX, CZ - D2, 0, W2 * 2],
        [CX, CZ + D2, Math.PI, W2 * 2],
        [CX - W2, CZ, Math.PI / 2, D2 * 2],
        [CX + W2, CZ, -Math.PI / 2, D2 * 2],
      ];
      walls.forEach(([x, z, ry, len], wi) => {
        const m = new T.Mesh(new T.PlaneGeometry(len, Hh), wallM);
        m.position.set(x, Hh / 2 - 0.09, z);
        m.rotation.y = ry;
        grp.add(m);
        const n = Math.max(2, Math.floor(len / 7));
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n - 0.5,
            s = sign(signs[(wi * 3 + i) % signs.length], cols[(wi + i) % cols.length], 4.2, 2.1),
            dx = Math.cos(ry) * u * len,
            dz = -Math.sin(ry) * u * len;
          s.position.set(x + dx + Math.sin(ry) * 0.05, 3.4, z + dz + Math.cos(ry) * 0.05);
          s.rotation.y = ry;
          grp.add(s);
        }
        for (const yy of [0.15, 5.9]) {
          const st = new T.Mesh(
            new T.BoxGeometry(len, 0.06, 0.06),
            new T.MeshBasicMaterial({ color: cols[(wi + (yy > 1 ? 2 : 0)) % cols.length] }),
          );
          st.position.set(x + Math.sin(ry) * 0.06, yy, z + Math.cos(ry) * 0.06);
          st.rotation.y = ry;
          grp.add(st);
        }
        const nc = Math.floor(len / 1.1);
        for (let i = 1; i < nc; i++) {
          if (i % 4 === 0) continue;
          const u = i / nc - 0.5,
            px = x + Math.cos(ry) * u * len + Math.sin(ry) * 0.55,
            pz = z - Math.sin(ry) * u * len + Math.cos(ry) * 0.55;
          const o = put(
            i % 7 === 3 ? 'jukebox' : i % 9 === 5 ? 'speaker' : 'cab',
            px,
            pz,
            i % 7 === 3 ? 1.2 : 1.05,
            ry + Math.PI,
          );
          o.rotation.y = ry;
        }
      });
      const ceil = new T.Mesh(new T.PlaneGeometry(W2 * 2, D2 * 2), new T.MeshBasicMaterial({ color: '#0B0618' }));
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(CX, Hh - 0.09, CZ);
      grp.add(ceil);
      for (let i = 0; i < 3; i++) {
        const d = put('disco', CX + (i - 1) * RX * 0.6, CZ + (i % 2 ? -1 : 1) * RZ * 0.3, 1.4, 0);
        d.position.y = 3.8;
        live.push({ kind: 'disco', o: d });
        for (let j = 0; j < 4; j++) {
          const c = cols[(i * 2 + j) % cols.length],
            cone = new T.Mesh(
              new T.ConeGeometry(1.1, 4.2, 24, 1, true),
              new T.MeshBasicMaterial({
                color: c,
                transparent: true,
                opacity: 0.08,
                blending: T.AdditiveBlending,
                depthWrite: false,
                side: T.DoubleSide,
                fog: false,
              }),
            );
          cone.position.y = -2.1;
          const piv = new T.Group();
          piv.position.set(d.position.x, 5.6, d.position.z);
          const arm = new T.Group();
          arm.rotation.z = 0.45;
          arm.add(cone);
          piv.add(arm);
          piv.rotation.y = j * 1.57;
          grp.add(piv);
          live.push({ kind: 'beam', o: piv, v: 0.3 + j * 0.07, ph: j * 1.57 });
        }
      }
      spots.forEach(([x, z, R]) => {
        const r = rnd();
        if (R >= 1.0) {
          put('sofa', x, z, 1.0, face(x, z));
          put('stool', x + R * 0.6, z - R * 0.3, 1.0);
        } else if (R >= 0.6)
          put(r < 0.4 ? 'speaker' : r < 0.7 ? 'stool' : 'cab', x, z, r < 0.7 ? 1.0 : 0.95, face(x, z));
        else put('stool', x, z, 0.9);
      });
      // floor glow pools under the greens
      const gl = GA.glowTex ? GA.glowTex() : null;
      if (gl)
        for (let i = 0; i < 18; i++) {
          const m = new T.Mesh(
            new T.PlaneGeometry(3, 3),
            new T.MeshBasicMaterial({
              map: gl,
              color: cols[i % cols.length],
              transparent: true,
              opacity: 0.35,
              blending: T.AdditiveBlending,
              depthWrite: false,
            }),
          );
          m.rotation.x = -Math.PI / 2;
          m.position.set(B[0] + rnd() * (B[1] - B[0]), -0.085, B[2] + rnd() * (B[3] - B[2]));
          grp.add(m);
        }
    } else if (k === 'dino') {
      // a dino park like the real ones: a jungle stream, a smoking volcano and big statue dinosaurs all through the course
      if (GA.lay.stream) {
        const S = GA.lay.stream,
          cv = new T.CatmullRomCurve3(S.map(([x, z]) => new T.Vector3(x, 0, z))),
          n = Math.round(cv.getLength() * 6),
          pts = cv.getSpacedPoints(n),
          pos = [],
          uv = [],
          idx = [];
        let d = 0;
        pts.forEach((p, i) => {
          const q = pts[Math.min(n, i + 1)],
            r = pts[Math.max(0, i - 1)],
            tx = q.x - r.x,
            tz = q.z - r.z,
            l = Math.hypot(tx, tz) || 1;
          if (i) d += p.distanceTo(pts[i - 1]);
          for (const s of [-1, 1]) {
            pos.push(p.x - (tz / l) * s * 0.5, -0.06, p.z + (tx / l) * s * 0.5);
            uv.push(s > 0 ? 1 : 0, d / 1.2);
          }
          if (i) {
            const a = (i - 1) * 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          }
        });
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const t = GA.waterT(false).clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        GA.thFlow.push({ t, v: 0.3 }); // a jungle stream
        const lv = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: 0.25, side: T.DoubleSide }));
        grp.add(lv);
        pts.forEach((p, i) => {
          if (i % 3) return;
          const q = pts[Math.min(n, i + 1)],
            tx = q.x - p.x,
            tz = q.z - p.z,
            l = Math.hypot(tx, tz) || 1;
          for (const s of [-1, 1]) {
            const x = p.x - (tz / l) * s * 0.62,
              z = p.z + (tx / l) * s * 0.62;
            if (GA.pathD(x, z) < 0.7) continue;
            const o = put('dinorock', x, z, 0.35 + rnd() * 0.2);
            o.position.y = -0.15;
          }
        });
        for (const [bx, bz, ang] of GA.lay.bridges || []) {
          if (!GA.glb.resort) break;
          const b = GA.dress(GA.glb.resort.getObjectByName('R_S_bridge_J').clone(true));
          b.position.set(bx, -0.09, bz);
          b.rotation.y = -ang;
          grp.add(b);
        }
      }
      put('volcano', CX, CZ - RZ - 14, 2.6, 0);
      put('bronto', CX - RX - 6, CZ - RZ * 0.3, 1.6, 1.2);
      put('bronto', CX + RX + 7, CZ - RZ - 2, 1.4, -1.0);
      put('trex', CX + RX + 3.5, CZ + RZ * 0.4, 1.1, -1.4);
      put('tri', CX - RX - 3.2, CZ + RZ * 0.6, 1.1, 1.6);
      const hillM = [0, 1, 2].map(
          i => new T.MeshLambertMaterial({ color: ['#5DA344', '#4E9638', '#6FB552'][i], fog: true }),
        ),
        sg = new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2,
          d = 44 + rnd() * 14,
          m = new T.Mesh(sg, hillM[i % 3]);
        m.scale.set(10 + rnd() * 9, 4 + rnd() * 7, 8 + rnd() * 6);
        m.position.set(CX + Math.cos(a) * d, -0.6, CZ + Math.sin(a) * d);
        grp.add(m);
      }
      far(40, 3, 16, (x, z) => {
        const r = rnd();
        put(
          r < 0.5 ? 'cycad' : r < 0.8 ? 'fern' : 'dinorock',
          x,
          z,
          r < 0.5 ? 1.6 + rnd() : r < 0.8 ? 1.6 + rnd() * 0.6 : 1.2 + rnd(),
        );
      });
      far(90, 1, 9, (x, z) => {
        if (GA.pathD(x, z) < 1.2 || GA.feltD(x, z, hs) < 2) return;
        const r = rnd();
        put(
          r < 0.45 ? 'jtree' : r < 0.8 ? 'treefern' : 'cycad',
          x,
          z,
          r < 0.45 ? 0.7 + rnd() * 0.4 : 1.0 + rnd() * 0.5,
        );
      });
      if (!GA._mulchD)
        GA._mulchD = GA.canvasT(
          256,
          256,
          (x, w, hh) => {
            x.fillStyle = '#5A3E28';
            x.fillRect(0, 0, w, hh);
            for (let i = 0; i < 2200; i++) {
              x.fillStyle = ['#6E4C30', '#4A3220', '#7E5A3A', '#3E2A1A', '#5E7A3A'][i % 5];
              x.save();
              x.translate(Math.random() * w, Math.random() * hh);
              x.rotate(Math.random() * 3);
              x.fillRect(-3, -1, 4 + Math.random() * 5, 2 + Math.random() * 1.5);
              x.restore();
            }
          },
          true,
        );
      const bedM = new T.MeshStandardMaterial({
        map: GA._mulchD,
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const KO = [],
        teeV = [];
      GA.HD[k].forEach((h, i) => {
        const s = GA.lay.slots[i],
          c = Math.cos(s.rot),
          sn = Math.sin(s.rot);
        for (let d = -2.2; d <= 3.01; d += 0.5) {
          const lx = h.tee[0],
            lz = -(h.tee[1] + d);
          teeV.push([s.X + lx * c + lz * sn, s.Z - lx * sn + lz * c]);
        }
      });
      const tall = /^(jtree|treefern|cycad|stego|raptor|anky|spino|tri|bronto|trex)$/,
        ok = (nm, x, z) =>
          !KO.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) &&
          !(tall.test(nm) && teeV.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 2.3));
      const put0 = put;
      put = (nm, x, z, s2, ry) =>
        ok(nm, x, z)
          ? put0(nm, x, z, s2, ry)
          : { position: new T.Vector3(), scale: new T.Vector3(1, 1, 1), rotation: new T.Euler() };
      const shadowT = GA.glowTex ? GA.glowTex() : null,
        blob = (x, z, r) => {
          if (!shadowT) return;
          const m = new T.Mesh(
            new T.CircleGeometry(r, 24),
            new T.MeshBasicMaterial({
              map: shadowT,
              color: '#000000',
              transparent: true,
              opacity: 0.32,
              depthWrite: false,
            }),
          );
          m.rotation.x = -Math.PI / 2;
          m.position.set(x, -0.08, z);
          grp.add(m);
        };
      const bedGeo = R => {
        const n = 22,
          pts = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2,
            r = R * (0.82 + rnd() * 0.3);
          pts.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r));
        }
        const g2 = new T.ShapeGeometry(new T.Shape(pts)),
          uv = g2.attributes.uv,
          ps = g2.attributes.position;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 1.2, ps.getY(i) / 1.2);
        return g2;
      };
      {
        const BIG = [
          ['stego', 0.55],
          ['tri', 0.55],
          ['bronto', 0.34],
          ['anky', 0.5],
          ['spino', 0.45],
          ['trex', 0.62],
          ['raptor', 0.42],
        ];
        let bi = 0;
        const STAT = []; // one toy-set scale, few statues, spread out
        const near = (x, z) => {
          let best = null,
            bd = 1e9;
          for (const s of GA.lay.slots) {
            const c = { x: (s.x0w + s.x1w) / 2, z: (s.z0w + s.z1w) / 2 },
              d = Math.hypot(c.x - x, c.z - z);
            if (d < bd) {
              bd = d;
              best = c;
            }
          }
          return best;
        };
        spots.forEach(([x, z, R]) => {
          const r = rnd();
          if (R >= 1.15 && bi < 7 && !STAT.some(q => Math.hypot(q[0] - x, q[1] - z) < 7)) {
            const [nm, sc] = BIG[bi++ % BIG.length],
              s = near(x, z),
              ry = s ? Math.atan2(s.x - x, s.z - z) + (rnd() - 0.5) * 0.8 : rnd() * 6;
            if (!ok(nm, x, z)) {
              bi--;
            } else {
              const o = put0(nm, x, z, sc, ry);
              STAT.push([x, z]);
              live.push({ kind: 'dino', o, ry, ph: rnd() * 9, s0: o.scale.x });
              const rr =
                ({ bronto: 2.4, spino: 2.0, stego: 1.9, trex: 1.7, tri: 1.6, anky: 1.6, raptor: 1.1 }[nm] * o.scale.x) /
                sc;
              KO.push([x, z, rr]);
              blob(x, z, rr * 0.8);
              put0('fern', x + rr * 0.75, z + rr * 0.4, 0.9);
              put0('dinorock', x - rr * 0.7, z + rr * 0.5, 0.45);
            }
          }
          if (
            (R >= 0.7 && R < 1.15) ||
            (R >= 1.15 && (bi >= 7 || STAT.some(q => Math.hypot(q[0] - x, q[1] - z) < 7)))
          ) {
            if (ok('fern', x, z)) {
              const bed = new T.Mesh(bedGeo(R + 0.2), bedM);
              bed.rotation.x = -Math.PI / 2;
              bed.position.set(x, -0.082, z);
              grp.add(bed);
              for (let j = 0; j < 5; j++) {
                const a = (j / 5) * 6.28 + rnd() * 0.5;
                put0('stone', x + Math.cos(a) * (R + 0.15), z + Math.sin(a) * (R + 0.15), 0.9 + rnd() * 0.5);
              }
            }
          }
          if (R >= 1.15 && bi >= 14) {
            for (let j = 0; j < 4; j++) {
              const a = j * 1.6 + rnd(),
                d = R * 0.45 * rnd();
              put('dinorock', x + Math.cos(a) * d, z + Math.sin(a) * d, 0.6 + rnd() * 0.6);
            }
            put('treefern', x, z, 0.9 + rnd() * 0.3);
            put('fern', x + R * 0.5, z, 1.0);
          } else if (R >= 0.7) {
            put(
              r < 0.45 ? 'treefern' : r < 0.7 ? 'cycad' : 'jtree',
              x,
              z,
              r < 0.45 ? 0.7 + R * 0.2 : r < 0.7 ? 0.9 + R * 0.3 : 0.35 + R * 0.1,
              face(x, z),
            );
            for (let j = 0; j < 3; j++) {
              const a = rnd() * 6.28,
                d = R * (0.45 + rnd() * 0.35);
              put(
                j ? 'fern' : 'dinorock',
                x + Math.cos(a) * d,
                z + Math.sin(a) * d,
                j ? 0.75 + rnd() * 0.4 : 0.35 + rnd() * 0.2,
              );
            }
          } else {
            put(
              r < 0.55 ? 'fern' : r < 0.75 ? 'treefern' : 'dinorock',
              x,
              z,
              r < 0.55 ? 0.9 + R * 0.6 : r < 0.75 ? 0.5 + R * 0.4 : 0.35 + R * 0.3,
            );
            if (R > 0.45) put('fern', x + R * 0.5, z - R * 0.3, 0.75);
          }
        });
      }
      // a rock waterfall where the stream starts (every real dino park has one), mist at its foot
      if (GA.lay.stream) {
        const [sx, sz] = GA.lay.stream[0],
          [nx, nz] = GA.lay.stream[1],
          ang = Math.atan2(nx - sx, nz - sz);
        const bx = sx - Math.sin(ang) * 1.4,
          bz = sz - Math.cos(ang) * 1.4;
        for (let i = -2; i <= 2; i++) {
          const o = put(
            Math.abs(i) === 2 ? 'cliffc' : 'cliff',
            bx + Math.cos(ang) * i * 1.5,
            bz - Math.sin(ang) * i * 1.5,
            1.0 + (2 - Math.abs(i)) * 0.15,
            ang,
          );
          o.position.y = -0.2;
        }
        const wt = GA.waterT(false).clone();
        wt.needsUpdate = true;
        wt.wrapS = wt.wrapT = T.RepeatWrapping;
        wt.repeat.set(1, 2);
        GA.thFlow.push({ t: wt, v: -1.2 });
        const wf = new T.Mesh(
          new T.PlaneGeometry(1.2, 2.9),
          new T.MeshBasicMaterial({ map: wt, color: '#DDF3FF', transparent: true, opacity: 0.9 }),
        );
        wf.position.set(bx + Math.sin(ang) * 0.55, 1.25, bz + Math.cos(ang) * 0.55);
        wf.rotation.y = ang;
        grp.add(wf);
        const pool = new T.Mesh(new T.CircleGeometry(1.3, 32), new T.MeshStandardMaterial({ map: wt, roughness: 0.2 }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(sx, -0.065, sz);
        grp.add(pool);
        for (let j = 0; j < 7; j++) {
          const a = (j / 7) * 6.28,
            o = put('dinorock', sx + Math.cos(a) * 1.35, sz + Math.sin(a) * 1.35, 0.4 + rnd() * 0.25);
          o.position.y = -0.15;
        }
        const gl = GA.glowTex ? GA.glowTex() : null;
        if (gl)
          for (let j = 0; j < 3; j++) {
            const m = new T.Sprite(
              new T.SpriteMaterial({
                map: gl,
                color: '#FFFFFF',
                transparent: true,
                opacity: 0.3,
                depthWrite: false,
                fog: false,
              }),
            );
            m.scale.set(2.2, 1, 1);
            m.position.set(sx + (j - 1) * 0.5, 0.25, sz);
            grp.add(m);
          }
      }
    } else if (k === 'moon') {
      // the Moon: grey dust, craters, the Earth in a black starry sky, a base with a dome, a rocket and landers
      const N = 1600,
        pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const u = rnd() * 2 - 1,
          a = rnd() * 6.28,
          s = Math.sqrt(1 - u * u);
        pos[i * 3] = CX + 150 * s * Math.cos(a);
        pos[i * 3 + 1] = Math.abs(150 * u) + 2;
        pos[i * 3 + 2] = CZ + 150 * s * Math.sin(a);
      }
      const starDots = new T.BufferGeometry();
      starDots.setAttribute('position', new T.BufferAttribute(pos, 3));
      grp.add(
        new T.Points(
          starDots,
          new T.PointsMaterial({ color: '#FFFFFF', size: 1.6, sizeAttenuation: false, fog: false }),
        ),
      );
      const et = GA.canvasT(512, 256, (x, w, hh) => {
        x.fillStyle = '#2F6FE0';
        x.fillRect(0, 0, w, hh);
        x.fillStyle = '#4FB04A';
        for (let i = 0; i < 14; i++) {
          x.beginPath();
          x.ellipse(
            Math.random() * w,
            hh * (0.2 + Math.random() * 0.6),
            20 + Math.random() * 50,
            12 + Math.random() * 30,
            Math.random() * 3,
            0,
            7,
          );
          x.fill();
        }
        x.fillStyle = 'rgba(255,255,255,.8)';
        for (let i = 0; i < 26; i++) {
          x.beginPath();
          x.ellipse(Math.random() * w, Math.random() * hh, 20 + Math.random() * 40, 4 + Math.random() * 6, 0, 0, 7);
          x.fill();
        }
      });
      const earth = new T.Mesh(new T.SphereGeometry(9, 48, 32), new T.MeshBasicMaterial({ map: et, fog: false }));
      earth.position.set(CX + 20, 34, CZ - 110);
      grp.add(earth);
      live.push({ kind: 'disco', o: earth });
      const halo = new T.Mesh(
        new T.CircleGeometry(11, 48),
        new T.MeshBasicMaterial({ color: '#7FB8FF', transparent: true, opacity: 0.25, fog: false, depthWrite: false }),
      );
      halo.position.copy(earth.position);
      halo.position.z += 2;
      grp.add(halo);
      const hillM = [0, 1, 2].map(
          i => new T.MeshLambertMaterial({ color: ['#9EA3B6', '#8E93A6', '#B0B5C6'][i], fog: true }),
        ),
        sg = new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2,
          d = 46 + rnd() * 16,
          m = new T.Mesh(sg, hillM[i % 3]);
        m.scale.set(12 + rnd() * 10, 3 + rnd() * 5, 9 + rnd() * 6);
        m.position.set(CX + Math.cos(a) * d, -0.6, CZ + Math.sin(a) * d);
        grp.add(m);
      }
      put('rocket', CX - RX - 4, CZ - RZ * 0.6, 2.0, 0);
      put('dome', CX + RX + 4.5, CZ - RZ * 0.2, 1.8, -1.3);
      put('dome', CX + RX + 5, CZ + RZ * 0.7, 1.2, -1.8);
      put('lander', CX - RX - 3.5, CZ + RZ * 0.7, 1.3, 0.8);
      put('dish', CX + 3, CZ - RZ - 4, 2.0, 0);
      put('mflag', CX - 1, CZ + RZ + 2.5, 1.4, 0);
      far(34, 3, 18, (x, z) => {
        const r = rnd();
        const o = put(r < 0.65 ? 'moonrock' : 'crater', x, z, r < 0.65 ? 0.8 + rnd() * 1.6 : 1.2 + rnd() * 1.5);
        if (r >= 0.65) o.position.y = -0.08;
      });
      spots.forEach(([x, z, R]) => {
        const r = rnd();
        if (R >= 1.1) {
          put('crater', x, z, R * 0.55);
          put('moonrock', x + R * 0.4, z - R * 0.2, 0.6);
        } else if (R >= 0.7)
          put(
            r < 0.3 ? 'dish' : r < 0.5 ? 'mflag' : r < 0.75 ? 'moonrock' : 'lander',
            x,
            z,
            r < 0.3 ? 0.7 : r < 0.5 ? 0.8 : r < 0.75 ? 0.6 + R * 0.4 : 0.55,
            face(x, z),
          );
        else put('moonrock', x, z, 0.35 + R * 0.4);
      });
    }
    GA.thLive = thL;
    GA.thFlow.slice(f0).forEach(F => {
      F.keep = 1;
    });
    return grp;
  };
  {
    const scene0 = GA.scene;
    GA.scene = (scene, h) => {
      const k = GA.thk(h),
        T = GA.T,
        X = GA.X;
      if (!X.lt) {
        X.lt = {};
        scene.traverse(o => {
          if (o.isHemisphereLight) X.lt.hemi = [o, o.intensity, o.color.clone()];
          if (o.isDirectionalLight) X.lt.sun = [o, o.intensity];
        });
      }
      if (!k) {
        for (const q of TK) if (X.sc[q]) X.sc[q].visible = false;
        if (TK.includes(X.course)) {
          X.course = null;
          if (X.lt.hemi) {
            X.lt.hemi[0].intensity = X.lt.hemi[1];
            X.lt.hemi[0].color.copy(X.lt.hemi[2]);
          }
          if (X.lt.sun) X.lt.sun[0].intensity = X.lt.sun[1];
        }
        return scene0(scene, h);
      }
      if (X.course === k) return;
      X.course = k;
      GA.thWorld(scene, k);
      for (const q of ['park', 'xmas'].concat(TK)) if (X.sc[q]) X.sc[q].visible = q === k;
      if (X.flakes) X.flakes.visible = false;
      const P = GA.TH[k],
        gnd = X.ground;
      if (gnd) {
        if (!X.grassT) X.grassT = gnd.material.map;
        const t = groundT(k);
        t.repeat.copy(X.grassT ? X.grassT.repeat : new T.Vector2(72, 72));
        gnd.material.map = t;
        gnd.material.needsUpdate = true;
      }
      scene.background = skyT(k);
      scene.fog.color.set(P.fog);
      scene.fog.near = P.fogN;
      scene.fog.far = P.fogF;
      if (X.lt.hemi) {
        X.lt.hemi[0].groundColor.set(P.hemiG);
        X.lt.hemi[0].intensity = X.lt.hemi[1] * P.hemiK;
        if (k === 'neon') X.lt.hemi[0].color.set('#B9A8FF');
        else X.lt.hemi[0].color.copy(X.lt.hemi[2]);
      }
      if (X.lt.sun) X.lt.sun[0].intensity = X.lt.sun[1] * P.sunK;
    };
  }
  {
    const place0 = GA.place;
    GA.place = (scene, h) => {
      const k = GA.thk(h);
      GA.thLive = [];
      GA.thFlow = GA.thFlow.filter(F => F.keep);
      if (!k) {
        if (GA.X.flakes) GA.X.flakes.visible = true;
        return place0(scene, h);
      }
      const grp = GA.X.sc[k],
        s = h && GA.LAYS[k].lay.slots[h.ix];
      if (!grp || !s) return;
      grp.rotation.y = -s.rot;
      {
        const c = Math.cos(s.rot),
          n = Math.sin(s.rot);
        grp.position.set(-(s.X * c - s.Z * n), 0, -(s.X * n + s.Z * c));
      }
      (GA.ST[k] || []).forEach((g, i) => {
        g.visible = i !== h.ix;
      });
      const gnd = GA.X.ground;
      if (gnd && !gnd.userData.big) {
        gnd.userData.big = 1;
        gnd.scale.set(2.4, 2.4, 1);
        for (const t of [GA.X.grassT, GA.X.snowT, gnd.material.map])
          if (t && !t.userData.big) {
            t.userData.big = 1;
            t.repeat.multiplyScalar(2.4);
          }
      }
    };
  }

  {
    // Pirate Cove: sand, deck and lagoon, splashes, smoke and sounds
    /*
     * Pirate Cove as a theme-park land. The holes become sand and ship-deck islands in a turquoise
     * lagoon joined by boardwalks, with a galleon wreck and a kraken, a lighthouse, a tavern village on
     * stilts, gulls and jumping fish. Each hole gets its set piece (gangplank and parrot, the tide, the
     * rocking deck, the cannon, the barrel tower, sharks, the treasure chest, the skull cave, the
     * kraken) plus doubloons to collect, show moments (cannon boom, chest opening, bats, shark leap,
     * fireworks), a treasure map, a sunset that comes on as the round goes and a finale on the last
     * hole. Every rule (tide, rocking, cannon flight, coins, barrels) is the server's; this file only
     * draws it on the same clock. Nothing here changes how any other course looks or plays.
     */
    const PK = 'pirate',
      TAU = Math.PI * 2;
    const P2 = (GA.P2 = { fx: [], coins: [], shake: 0, roll: null });
    const isP = h => !!h && GA.thk(h) === PK;
    const ez = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    const pub = () => L.state && L.state.key === 'tvgolf' && L.state.pub;
    // textures (sand beach, ship deck, the lagoon, wet sand)
    const grain = (x, w, hh, cols, n, a) => {
      for (let i = 0; i < n; i++) {
        x.fillStyle = `rgba(${cols[i % cols.length]},${a})`;
        x.fillRect(Math.random() * w, Math.random() * hh, 1.6, 1.6);
      }
    };
    const sandDraw = (x, w, hh) => {
      if (GA.carpetDraw) return GA.carpetDraw(x, w, hh);
      x.fillStyle = '#EBCF92';
      x.fillRect(0, 0, w, hh);
      for (let i = 0; i < 9; i++) {
        const y0 = Math.random() * hh;
        x.strokeStyle = 'rgba(205,165,100,.28)';
        x.lineWidth = 3;
        x.beginPath();
        for (let X = -10; X <= w + 10; X += 8) {
          const y = y0 + Math.sin((X / w) * TAU * 2 + i) * 6;
          X < 0 ? x.moveTo(X, y) : x.lineTo(X, y);
        }
        x.stroke();
      }
      grain(x, w, hh, ['190,150,90', '255,246,220', '215,180,120'], 2600, 0.45);
    };
    const deckDraw = (x, w, hh) => {
      const cols = ['#C98A4E', '#B97A42', '#D2955A', '#BF8048'];
      for (let i = 0; i < 4; i++) {
        const x0 = (i * w) / 4;
        x.fillStyle = cols[i];
        x.fillRect(x0, 0, w / 4, hh);
        for (let k = 0; k < 7; k++) {
          x.strokeStyle = `rgba(120,70,30,${0.18 + Math.random() * 0.2})`;
          x.lineWidth = 1.2;
          x.beginPath();
          const xx = x0 + 6 + Math.random() * (w / 4 - 12);
          x.moveTo(xx, 0);
          x.bezierCurveTo(xx + 4, hh * 0.3, xx - 4, hh * 0.6, xx + 2, hh);
          x.stroke();
        }
        x.fillStyle = 'rgba(70,40,20,.75)';
        x.fillRect(x0, 0, 3, hh);
        const cut = (i * 97) % hh;
        x.fillRect(x0, cut, w / 4, 3);
        x.fillStyle = 'rgba(50,40,40,.8)';
        for (const yy of [cut + 10, cut - 10])
          for (const xx of [x0 + 12, x0 + w / 4 - 12]) {
            x.beginPath();
            x.arc(xx, (yy + hh) % hh, 2.6, 0, 7);
            x.fill();
          }
      }
    };
    GA.p2Felt = (h, x, w, hh) => {
      if (!isP(h)) return false;
      (h.surf === 'deck' ? deckDraw : sandDraw)(x, w, hh);
      return true;
    };
    const lagoonT = () =>
      tex(
        'p2lagoon',
        512,
        512,
        (x, w, hh) => {
          const g = x.createLinearGradient(0, 0, w, hh);
          g.addColorStop(0, '#3CC6D6');
          g.addColorStop(0.5, '#4FD2DE');
          g.addColorStop(1, '#3BC0D2');
          x.fillStyle = g;
          x.fillRect(0, 0, w, hh);
          for (let i = 0; i < 70; i++) {
            const cx = Math.random() * w,
              cy = Math.random() * hh,
              r = 20 + Math.random() * 50;
            x.strokeStyle = `rgba(255,255,255,${0.12 + Math.random() * 0.2})`;
            x.lineWidth = 2 + Math.random() * 2.5;
            x.beginPath();
            for (let a = 0; a <= 7; a += 0.5) {
              const rr = r * (0.75 + 0.25 * Math.sin(a * 3 + i));
              const px = cx + Math.cos(a) * rr,
                py = cy + Math.sin(a) * rr * 0.8;
              a ? x.lineTo(px, py) : x.moveTo(px, py);
            }
            x.stroke();
          }
          for (let i = 0; i < 40; i++) {
            x.fillStyle = 'rgba(20,120,150,.10)';
            x.beginPath();
            x.ellipse(
              Math.random() * w,
              Math.random() * hh,
              30 + Math.random() * 60,
              15 + Math.random() * 30,
              Math.random() * 3,
              0,
              7,
            );
            x.fill();
          }
        },
        true,
      );
    const wetT = () =>
      tex(
        'p2wet',
        256,
        256,
        (x, w, hh) => {
          x.fillStyle = '#C9A66A';
          x.fillRect(0, 0, w, hh);
          for (let i = 0; i < 14; i++) {
            const y0 = Math.random() * hh;
            x.strokeStyle = 'rgba(150,115,60,.45)';
            x.lineWidth = 3;
            x.beginPath();
            for (let X = -10; X <= w + 10; X += 8) {
              const y = y0 + Math.sin((X / w) * TAU * 2 + i) * 5;
              X < 0 ? x.moveTo(X, y) : x.lineTo(X, y);
            }
            x.stroke();
          }
          grain(x, w, hh, ['120,90,50', '230,205,160'], 1500, 0.4);
          x.fillStyle = 'rgba(255,255,255,.7)';
          for (let i = 0; i < 18; i++) {
            x.beginPath();
            x.ellipse(Math.random() * w, Math.random() * hh, 3, 2, Math.random() * 3, 0, 7);
            x.fill();
          }
        },
        true,
      );
    const deckT = () => tex('p2deck', 256, 256, deckDraw, true);
    const stripeT = () =>
      tex('p2stripe', 64, 256, (x, w, hh) => {
        for (let i = 0; i < 6; i++) {
          x.fillStyle = i % 2 ? '#F6F2E6' : '#E33B3B';
          x.fillRect(0, (i * hh) / 6, w, hh / 6);
        }
      });
    const label = (txt, col, bg, wd) => {
      const t = GA.canvasT(512, 160, (x, w, hh) => {
        x.clearRect(0, 0, w, hh);
        x.fillStyle = bg;
        x.strokeStyle = '#5A3A1E';
        x.lineWidth = 10;
        x.beginPath();
        x.roundRect(8, 8, w - 16, hh - 16, 30);
        x.fill();
        x.stroke();
        x.font = '900 78px Lilita One, system-ui';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillStyle = col;
        x.fillText(txt, w / 2, hh / 2 + 4);
      });
      const s = new GA.T.Sprite(new GA.T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
      s.scale.set(wd || 1.1, ((wd || 1.1) * 160) / 512, 1);
      return s;
    };
    // little helpers
    const mat = (hex, fl) => GA.toon(hex, fl || '');
    const basic = (col, op, add) =>
      new GA.T.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: op == null ? 1 : op,
        depthWrite: false,
        blending: add ? GA.T.AdditiveBlending : GA.T.NormalBlending,
      });
    const SPH = () => P2.sph || (P2.sph = new GA.T.SphereGeometry(1, 10, 8));
    const fxAdd = (o, opt) => {
      const W = P2.W;
      if (!W) return;
      W.scene.add(o);
      P2.fx.push(
        Object.assign({ o, age: 0, life: 1, v: new GA.T.Vector3(), g: 0, grow: 0, fade: 1, s0: o.scale.x }, opt),
      );
    };
    const burst = (p, n, cols, sp, life, size, opt) => {
      for (let i = 0; i < n; i++) {
        const m = new GA.T.Mesh(SPH(), basic(cols[i % cols.length], 1, !!(opt && opt.add)));
        m.scale.setScalar(size * (0.7 + Math.random() * 0.6));
        m.position.copy(p);
        const a = Math.random() * TAU,
          e = (opt && opt.up != null ? opt.up : 0.3) + Math.random() * (opt && opt.sph ? 1.6 : 0.9),
          v = new GA.T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(
            sp * (0.55 + Math.random() * 0.6),
          );
        if (opt && opt.sph) v.y = (Math.random() * 2 - 1) * sp;
        fxAdd(m, {
          v,
          g: opt && opt.g != null ? opt.g : 3.5,
          life: life * (0.7 + Math.random() * 0.5),
          drag: opt && opt.drag,
        });
      }
    };
    const smoke = (p, n, s) => {
      for (let i = 0; i < n; i++) {
        const m = new GA.T.Mesh(SPH(), basic('#F4F1EA', 0.55));
        m.scale.setScalar(s * 0.45 * (0.6 + Math.random() * 0.5));
        m.position
          .copy(p)
          .add(new GA.T.Vector3((Math.random() - 0.5) * s, Math.random() * s * 0.5, (Math.random() - 0.5) * s));
        fxAdd(m, {
          v: new GA.T.Vector3((Math.random() - 0.5) * s * 2, s * (0.8 + Math.random()), (Math.random() - 0.5) * s * 2),
          g: 0,
          grow: 2.2,
          life: 1.2 + Math.random() * 0.6,
          drag: 1.5,
        });
      }
    };
    const firework = (p, k) => {
      const cols = [
        ['#FFC21A', '#FF8A00'],
        ['#FF3F8A', '#C21F7A'],
        ['#2F7BFF', '#7A3FFF'],
        ['#2FD15A', '#FFD23A'],
        ['#FF5A2A', '#FFC21A'],
      ][Math.floor(Math.random() * 5)];
      burst(p, 42, cols, 2.6 * (k || 1), 1.5, 0.035 * (k || 1), { sph: 1, g: 1.2 * (k || 1), add: 0, drag: 1.2 });
      boom(0.5, 1);
    };
    // sounds (soft, no splashes or harsh noises)
    const chime = () => {
      tone(1568, 1568, 0.09, 'triangle', 0.14);
      setTimeout(() => tone(2093, 2093, 0.22, 'triangle', 0.12), 70);
    };
    const boom = (v, far) => {
      tone(far ? 140 : 110, far ? 60 : 38, far ? 0.45 : 0.7, 'sine', (v || 1) * 0.36);
      if (!far) click(0.5);
    };
    const bell = () => {
      tone(1046, 1040, 0.9, 'sine', 0.16);
      tone(2093, 2090, 0.5, 'sine', 0.05);
    };
    const squawk = () => {
      tone(1400, 900, 0.09, 'sawtooth', 0.05);
      setTimeout(() => tone(1500, 1000, 0.1, 'sawtooth', 0.05), 120);
    };

    // the played hole's set pieces, drawn again on the other 8 islands
    const live = f => GA.thLive.push({ kind: 'fn', f });

    // wet sand and surf round the island (the apron is the beach)
    function wetSand(g, { T, X0, X1, Y0, Y1 }) {
      // wet sand and surf round the island (the apron is the beach)

      const w = X1 - X0 + 2.3,
        l = Y1 - Y0 + 2.3,
        cx = (X0 + X1) / 2,
        cy = (Y0 + Y1) / 2;
      const wet = new T.Mesh(
        new T.ShapeGeometry(rrect(T, w, l, 0.9), 8),
        new T.MeshLambertMaterial({
          color: '#D9B87A',
          polygonOffset: true,
          polygonOffsetFactor: 2,
          polygonOffsetUnits: 2,
        }),
      );
      wet.rotation.x = -Math.PI / 2;
      wet.position.set(cx, -0.087, -cy);
      g.add(wet);
      const foam = new T.Mesh(
        new T.ShapeGeometry(rrect(T, w + 0.35, l + 0.35, 1.05), 8),
        new T.MeshBasicMaterial({
          color: '#FFFFFF',
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: 3,
          polygonOffsetUnits: 3,
        }),
      );
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(cx, -0.0885, -cy);
      g.add(foam);
      live((s, t) => {
        foam.material.opacity = 0.35 + 0.25 * Math.sin(t * 1.3 + cx);
      });
    }
    // doubloons to collect
    function doubloons(h, g, { T, at, put, S }) {
      // doubloons
      (h.coins || []).forEach(([x, y], n) => {
        const c = put('coin', x, y, 1.15, 0, 0.062);
        c.userData.n = n;
        S.coins.push(c);
        const ph = n * 1.7 + x;
        const glow = new T.Mesh(new T.CircleGeometry(0.07, 20), basic('#FFE48A', 0.45, true));
        glow.rotation.x = -Math.PI / 2;
        glow.position.copy(at(x, y, 0.004));
        g.add(glow);
        c.userData.glow = glow;
        live((s, t) => {
          if (c.userData.pop) return;
          c.rotation.y = t * 2.4 + ph;
          c.position.y = at(x, y, 0.062 + Math.sin(t * 2 + ph) * 0.012).y;
          glow.material.opacity = 0.3 + 0.2 * Math.sin(t * 3 + ph);
        });
      });
    }
    // wet sand that floods and drains on the tide clock, with a tide pole
    function tideFlats(h, g, { T, X0, X1, at, put }) {
      // tide flats: wet sand that floods and drains on the server's tide clock, with a tide pole and a sign
      if (h.tide) {
        const td = h.tide;
        for (const r of td.r) {
          const w = r.x1 - r.x0,
            l = r.y1 - r.y0,
            cx = (r.x0 + r.x1) / 2,
            cy = (r.y0 + r.y1) / 2,
            t2 = wetT().clone();
          t2.needsUpdate = true;
          t2.repeat.set(w / 0.7, l / 0.7);
          const flat = new T.Mesh(
            new T.PlaneGeometry(w, l),
            new T.MeshLambertMaterial({
              map: t2,
              polygonOffset: true,
              polygonOffsetFactor: -2,
              polygonOffsetUnits: -2,
            }),
          );
          flat.rotation.x = -Math.PI / 2;
          flat.position.copy(at(cx, cy, 0.001));
          g.add(flat);
          const wm = waterMat(PK).clone(),
            wt = GA.waterT(false).clone();
          wt.needsUpdate = true;
          wt.wrapS = wt.wrapT = T.RepeatWrapping;
          wt.repeat.set(w / 0.7, l / 0.7);
          wm.map = wt;
          wm.transparent = true;
          wm.polygonOffsetFactor = wm.polygonOffsetUnits = -5;
          GA.thFlow.push({ t: wt, v: 0.35 });
          const wa = new T.Mesh(new T.ShapeGeometry(rrect(T, w, l, Math.min(0.06, w * 0.2)), 8), wm);
          wa.rotation.x = -Math.PI / 2;
          const y0 = at(cx, cy, 0).y;
          wa.position.set(cx, y0 + 0.002, -cy);
          g.add(wa);
          const fo = new T.Mesh(
            new T.ShapeGeometry(rrect(T, w + 0.04, l + 0.04, Math.min(0.08, w * 0.2)), 8),
            basic('#FFFFFF', 0),
          );
          fo.material.polygonOffset = true;
          fo.material.polygonOffsetFactor = fo.material.polygonOffsetUnits = -4;
          fo.rotation.x = -Math.PI / 2;
          fo.position.set(cx, y0 + 0.0015, -cy);
          g.add(fo);
          live((s, t) => {
            const u = frac(s / td.per + (td.off || 0)),
              lv = u >= td.low ? 1 - sstep(0.955, 1, u) * 0.85 : sstep(td.low - 0.09, td.low, u) * 0.55;
            wa.visible = lv > 0.01;
            wm.opacity = 0.25 + 0.65 * lv;
            wa.position.y = y0 + 0.002 + lv * 0.012;
            fo.material.opacity = lv > 0.01 ? (0.25 + 0.25 * Math.sin(t * 2.5)) * Math.min(1, lv * 2) : 0;
          });
        }
        const r0 = td.r[0],
          px = r0.x1 > X1 - 0.05 ? X1 + 0.2 : r0.x0 < X0 + 0.05 ? X0 - 0.2 : r0.x1 + 0.15,
          py = (r0.y0 + r0.y1) / 2;
        put('tidepole', px, py, 0.7, 0, 0).position.y = -0.06;
        const band = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1, 10), basic('#3FB6E8', 0.75));
        band.position.set(px, -0.06, -py);
        g.add(band);
        const hi = label('HIGH TIDE', '#FFFFFF', '#2F8FD8', 0.7),
          lo = label('LOW TIDE', '#5A3A1E', '#F4DFA8', 0.7);
        for (const sp of [hi, lo]) {
          sp.position.set(px, 0.72, -py);
          g.add(sp);
        }
        live((s, t) => {
          const u = frac(s / td.per + (td.off || 0)),
            lv = u >= td.low ? 1 - sstep(0.955, 1, u) : sstep(td.low - 0.09, td.low, u) * 0.6,
            warn = u >= td.low - 0.09;
          band.scale.y = 0.05 + lv * 0.55;
          band.position.y = -0.06 + band.scale.y / 2;
          hi.visible = warn && u < 0.985;
          lo.visible = !hi.visible;
          const b = 1 + (hi.visible ? 0.06 * Math.sin(t * 8) : 0);
          hi.scale.set(0.7 * b, (0.7 * b * 160) / 512, 1);
        });
      }
    }
    // crabs, cannonballs and rolling barrels
    function movingThings(h, g, played, { T, N, at }) {
      // movers drawn as this hole's creatures/objects (crabs, cannonballs, rolling barrels), on the server's mover clock
      if (h.movers && h.movers.length) {
        const L2 = played ? GA.thLive : GA.thLive;
        L2.forEach(A => {
          if (A.kind !== 'mover' || A.h !== h) return;
          A.kind = 'p2mover';
          const M = A.M;
          A.o.visible = false;
          const o = new T.Group();
          g.add(o);
          if (M.saw) {
            // a barrel rolling down from the tower: lies on its side and rolls, grows in at the top and sinks out at the bottom
            const in1 = new T.Group(),
              b = kp(PK, 'barrel');
            in1.position.y = 1.08;
            b.rotation.z = Math.PI / 2;
            b.position.x = 0.78;
            in1.add(b);
            o.add(in1);
            o.scale.setScalar(M.r / 1.08);
            const dx = M.p1[0] - M.p0[0],
              dy = M.p1[1] - M.p0[1],
              len = Math.hypot(dx, dy);
            o.rotation.y = Math.atan2(dx, -dy);
            live(s => {
              const u = frac(s / M.per + (M.off || 0)),
                [x, y] = moverAt(M, s);
              o.position.copy(at(x, y, -0.004));
              in1.rotation.x = (u * len) / M.r;
              const k2 = Math.min(sstep(0, 0.07, u), 1 - sstep(0.93, 1, u));
              o.scale.setScalar((M.r / 1.08) * Math.max(0.001, k2));
            });
          } else if (N === 'Low Tide') {
            const c = kp(PK, 'crab');
            c.scale.setScalar(M.r / 0.13);
            o.add(c);
            const dx = M.p1[0] - M.p0[0],
              dy = M.p1[1] - M.p0[1];
            o.rotation.y = Math.atan2(-dy, dx) * 0 + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.PI / 2);
            live((s, t) => {
              const [x, y] = moverAt(M, s);
              o.position.copy(at(x, y, -0.004));
              c.rotation.z = Math.sin(t * 18) * 0.08;
              c.position.y = Math.abs(Math.sin(t * 18)) * 0.01;
            });
          } else {
            const c = kp(PK, 'cball');
            c.scale.setScalar(M.r);
            o.add(c);
            let lx = null;
            live(s => {
              const [x, y] = moverAt(M, s);
              o.position.copy(at(x, y, -0.004));
              if (lx != null) c.rotation.z -= (x - lx) / M.r;
              lx = x;
            });
          }
        });
      }
    }
    // a gangplank over the shark water
    function gangplank(g, { T, N, X1, at, put, S }) {
      // timed skull jaw: eyes glow while it is shut
      // per-hole set pieces
      if (N === 'Gangplank') {
        // a gangplank over the shark water, a parrot on a post who squawks as you pass
        const dm = new T.MeshLambertMaterial({
          map: (() => {
            const t2 = deckT().clone();
            t2.needsUpdate = true;
            t2.repeat.set(1, (2.5 / 0.4) * 0.25);
            return t2;
          })(),
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        const pl = new T.Mesh(new T.PlaneGeometry(0.4, 2.5), dm);
        pl.rotation.x = -Math.PI / 2;
        pl.position.copy(at(0, 2.75, 0.002));
        g.add(pl);
        for (const s of [-1, 1])
          for (const y of [1.5, 4.0]) {
            const po = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 0.32, 10), mat('#8A5A32', 'w'));
            po.position.copy(at(s * 0.24, y, 0.16));
            g.add(po);
          }
        for (const s of [-1, 1]) {
          const pts = [];
          for (let i = 0; i <= 12; i++) {
            const u = i / 12;
            pts.push(at(s * 0.24, 1.5 + 2.5 * u, 0.3 - Math.sin(Math.PI * u) * 0.08));
          }
          g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.008, 5), mat('#E0C08A', 'w')));
        }
        const post = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 0.6, 10), mat('#8A5A32', 'w'));
        post.position.set(X1 + 0.5, 0.21, -3.6);
        g.add(post);
        const pr = put('parrot', X1 + 0.5, 3.6, 1.0, -Math.PI / 2 - 0.5, 0);
        pr.position.y = 0.51;
        const wings = [-1, 1].map(sd => {
          const w2 = kp(PK, 'pwing');
          w2.scale.set(sd, 1, 1);
          w2.position.set(sd * 0.05, 0.2, 0);
          pr.add(w2);
          return w2;
        });
        S.parrot = { o: pr, wings, y: 3.3, t: -9 };
        live((s, t) => {
          const fl = t - S.parrot.t < 1.2;
          wings.forEach((w2, i) => {
            w2.rotation.z = (i ? 1 : -1) * (fl ? 0.9 + Math.sin(t * 30) * 0.6 : 0.15);
          });
          pr.rotation.x = fl ? -0.2 : Math.sin(t * 0.9) * 0.04;
        });
        for (const [wx, wy] of [
          [-0.45, 2.6],
          [0.45, 3.2],
        ]) {
          const f = kp(PK, 'fish');
          f.scale.setScalar(1.1);
          f.visible = false;
          g.add(f);
          const ph = wx * 5;
          live((s, t) => {
            const u = frac(t / 3.4 + ph);
            f.visible = u < 0.22;
            if (!f.visible) return;
            const q = u / 0.22;
            f.position.copy(at(wx, wy - 0.25 + q * 0.5, -0.02 + Math.sin(q * Math.PI) * 0.28));
            f.rotation.x = -(q - 0.5) * 2.4;
          });
        }
      }
    }
    // the ship's sides along the deck greens, with lanterns that swing with the sea
    function shipSides(h, g, { T, N, X0, X1, Y1, put }) {
      if (N === 'Rocking Deck' || N === 'Cannon Shot') {
        // ship's sides along the deck greens, with lanterns that swing with the sea
        for (const r of h.felt)
          for (const sd of [-1, 1]) {
            const x = sd < 0 ? r.x0 - 0.12 : r.x1 + 0.12,
              n = Math.max(1, Math.round((r.y1 - r.y0) / 0.9));
            for (let i = 0; i < n; i++) {
              const y = r.y0 + ((i + 0.5) * (r.y1 - r.y0)) / n,
                ya = r.y0 + (i * (r.y1 - r.y0)) / n,
                yb = ya + (r.y1 - r.y0) / n;
              if (
                h.felt.some(
                  q =>
                    q !== r &&
                    x + (sd < 0 ? -0.14 : 0.14) > q.x0 &&
                    x + (sd < 0 ? -0.14 : 0.14) < q.x1 &&
                    yb > q.y0 + 0.02 &&
                    ya < q.y1 - 0.02,
                )
              )
                continue;
              const gw = put('gunwale', x, y, 1, sd < 0 ? Math.PI : 0, 0);
              gw.scale.set(1, 1, (r.y1 - r.y0) / n);
              gw.position.y = -0.08;
            }
          }
        if (N === 'Rocking Deck') {
          const jf = put('jolly', -0.45, Y1 + 0.3, 0.75, 0, 0);
          jf.position.y = -0.083;
          live((s, t) => {
            jf.rotation.y = Math.sin(t * 1.1) * 0.08;
          });
          const bp3 = put('bellpost', 0.5, Y1 + 0.3, 0.5, Math.PI, 0);
          bp3.position.y = -0.083;
          const bl3 = kp(PK, 'bell');
          bl3.scale.setScalar(0.7);
          bl3.position.set(0.5 - 0.14, -0.083 + 0.6, -(Y1 + 0.3));
          g.add(bl3);
          live(s => {
            const tl2 = h.tilt;
            bl3.rotation.z = -tl2.amp * Math.sin(TAU * (s / tl2.per + (tl2.off || 0))) * 1.2;
          });
          for (const sd of [-1, 1]) {
            const st = put('gunwale', sd * 0.5, Y1 + 0.12, 1, Math.PI / 2, 0);
            st.scale.z = 1.0;
            st.position.y = -0.08;
          }
          const tl = h.tilt,
            lan = [];
          for (const sd of [-1, 1])
            for (const y of [1.6, 3.25, 4.9]) {
              const pst = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.62, 8), mat('#6E4526', 'w'));
              const x = sd < 0 ? X0 - 0.2 : X1 + 0.2;
              pst.position.set(x, 0.22, -y);
              g.add(pst);
              const arm = new T.Mesh(new T.BoxGeometry(0.16, 0.02, 0.02), mat('#6E4526', 'w'));
              arm.position.set(x - sd * 0.07, 0.52, -y);
              g.add(arm);
              const ln = put('lantern', x - sd * 0.14, y, 1.1, 0, 0);
              ln.position.y = 0.52;
              lan.push(ln);
            }
          live(s => {
            const a = tl.amp * Math.sin(TAU * (s / tl.per + (tl.off || 0)));
            for (const ln of lan) ln.rotation.z = -a * 1.1;
          });
        }
      }
    }
    // the cannon
    function cannon(g, played, { N, X1, put, S }) {
      if (N === 'Cannon Shot') {
        const bx = X1 + 0.22,
          by = 2.25,
          bp2 = put('bellpost', bx, by, 0.55, Math.PI, 0);
        bp2.position.y = -0.083;
        const bl = kp(PK, 'bell');
        bl.scale.setScalar(0.55 * 1.4);
        bl.position.set(bx - 0.28 * 0.55, -0.083 + 1.2 * 0.55, -by);
        g.add(bl);
        if (played) S.bell = { o: bl, t: -9 };
        const B = S.bell;
        live((s, t) => {
          if (B) {
            const k2 = t - B.t;
            bl.rotation.z = k2 < 2.5 ? Math.sin(k2 * 12) * 0.5 * Math.exp(-k2 * 1.6) : 0;
          }
        });
      }
    }
    // the pile of barrels
    function barrels(h, { N, X0, X1, at, put, putG }) {
      if (N === 'Barrel Roll') {
        const M = (h.movers || [])[0];
        if (M) {
          const dx = M.p1[0] - M.p0[0],
            dy = M.p1[1] - M.p0[1],
            l = Math.hypot(dx, dy),
            tw = put('btower', M.p0[0] - (dx / l) * 0.12, M.p0[1] - (dy / l) * 0.12, 0.55, Math.atan2(dx, -dy), 0);
          tw.position.y = -0.004 + at(M.p0[0], M.p0[1]).y;
        }
        putG('barrels', X1 + 0.45, 5.2, 1.1, -0.6);
        const flag = put('jolly', X0 - 0.35, 5.9, 0.5, 0.4, 0);
        flag.position.y = -0.083;
      }
    }
    // the shark lagoon
    function sharks(h, g, played, { T, N, at, put, S }) {
      if (N === 'Shark Lagoon') {
        (h.water || []).forEach((r, i) => {
          const w = r.x1 - r.x0,
            l = r.y1 - r.y0;
          if (w * l < 0.18) return;
          const cx = (r.x0 + r.x1) / 2,
            cy = (r.y0 + r.y1) / 2,
            b = put('buoy', cx + (i % 2 ? 0.1 : -0.1), cy, 0.55, 0, 0.002);
          const ph = i;
          live((s, t) => {
            b.position.y = at(cx, cy, 0.002 + Math.sin(t * 1.8 + ph) * 0.012).y;
            b.rotation.z = Math.sin(t * 1.3 + ph) * 0.12;
          });
        });
        if (played) {
          // splash leap uses the real Blend Swap shark (statue model without its wave + foam), re-centred so it can arc
          const sk = new T.Group(),
            body = kp(PK, 'pst_shark');
          body.traverse(c => {
            if (/wave|foam/.test(c.name || '')) c.visible = false;
          });
          body.position.y = -1.55;
          body.traverse(c => {
            c.castShadow = false;
          });
          sk.add(body);
          sk.scale.setScalar(0.34);
          sk.visible = false;
          g.add(sk);
          S.shark = { o: sk, t: -9, real: 1 };
        }
      }
    }
    // treasure round the green
    function treasure(h, g, played, { T, N, Y1, S }) {
      if (N === 'Treasure Island' || N === 'X Marks the Spot') {
        // a chest behind the cup that opens when the ball drops
        const cy = Y1 + 0.3,
          ch = new T.Group();
        ch.position.set(h.cup[0], -0.083, -cy);
        ch.scale.setScalar(0.75);
        g.add(ch);
        const base = kp(PK, 'chestbase');
        ch.add(base);
        const lid = kp(PK, 'chestlid');
        lid.position.set(0, 0.36, -0.2);
        ch.add(lid);
        const shine = new T.Mesh(new T.CircleGeometry(0.25, 24), basic('#FFE48A', 0, true));
        shine.position.set(0, 0.45, 0.05);
        ch.add(shine);
        if (played) S.chest = { lid, shine, t: -9, o: ch };
        const C = S.chest;
        live((s, t) => {
          const k2 = C ? t - C.t : 99,
            op = C && C.t > 0 ? sstep(0, 0.6, k2) : 0;
          lid.rotation.x = -1.75 * op + (op ? 0 : Math.max(0, Math.sin(t * 1.3)) ** 12 * -0.25);
          shine.material.opacity = op * (0.5 + 0.3 * Math.sin(t * 5));
          shine.lookAt(P2.W ? P2.W.cam.position : shine.position);
        });
      }
    }
    // a rock arch
    function treasureArch(g, { T, N, X1, Y1, putG }) {
      if (N === 'Treasure Island') {
        putG('rarch', X1 + 0.35, Y1 - 0.4, 0.55, -Math.PI / 2 + 0.3);
        const fall = new T.Mesh(
          new T.PlaneGeometry(0.38, 0.8),
          (() => {
            const m = waterMat(PK).clone(),
              t2 = GA.waterT(false).clone();
            t2.needsUpdate = true;
            t2.wrapS = t2.wrapT = T.RepeatWrapping;
            t2.repeat.set(1, 2);
            m.map = t2;
            m.transparent = true;
            m.opacity = 0.85;
            GA.thFlow.push({ t: t2, v: 1.6 });
            return m;
          })(),
        );
        fall.position.set(X1 + 0.35 + 0.3 * 0.55, 0.45, -(Y1 - 0.4));
        fall.rotation.y = -Math.PI / 2 + 0.3;
        g.add(fall);
      }
    }
    // the skull's jaw opens and shuts, torches in a rock tunnel
    function skullCave(h, g, played, { T, N, X0, X1, at, put, S }) {
      if (N === 'Skull Cave') {
        // the skull's jaw opens and shuts (the server's gate), torches in a rock tunnel, a cave wall with two glowing eye-tunnels
        const G = (h.gates || [])[0],
          gy = G ? G.a[1] : 2.4,
          sc = 0.9,
          sk = put('skullgate', 0, gy + 0.3 * sc, sc, 0, 0);
        sk.position.y = -0.01;
        const ey = kp(PK, 'skulleyes');
        ey.scale.setScalar(sc);
        ey.position.copy(sk.position);
        g.add(ey);
        const dark = new T.Mesh(new T.PlaneGeometry(X1 - X0, 4.75 - gy), basic('#0E0A18', 0.32));
        dark.material.polygonOffset = true;
        dark.material.polygonOffsetFactor = dark.material.polygonOffsetUnits = -3;
        dark.rotation.x = -Math.PI / 2;
        dark.position.copy(at(0, (gy + 4.75) / 2, 0.002));
        dark.visible = false;
        g.add(dark);
        const arches = [];
        for (const y of [3.45, 4.1]) {
          const ar = put('cavearch', 0, y, 1, 0, 0);
          ar.position.y = -0.04;
          arches.push(ar);
          for (const sd of [-1, 1]) {
            const tc = put('torch', sd * 0.98, y + 0.12, 0.7, 0, 0);
            tc.position.y = -0.06;
            const fl = kp(PK, 'flame');
            fl.scale.setScalar(0.8);
            fl.position.set(sd * 0.98, -0.06 + 0.66 * 0.7, -(y + 0.12));
            g.add(fl);
            const ph = y * 3 + sd;
            live((s, t) => {
              fl.scale.set(0.8 + Math.sin(t * 13 + ph) * 0.1, 0.8 + Math.sin(t * 17 + ph) * 0.18, 0.8);
            });
          }
        }
        put('eyewall', 0, 4.6, 1, 0, 0).position.y = -0.04;
        live((s, t) => {
          ey.scale.setScalar(sc * (1 + 0.025 * Math.sin(t * 6)));
          if (played && P2.W) {
            const c = P2.W.cam.position,
              inside = Math.abs(c.x) < 1.15 && c.y < 2.6 && c.z < -(gy - 0.75) && c.z > -(gy + 1.0);
            sk.visible = ey.visible = !inside;
          }
        });
        if (played) {
          const bats = [];
          for (let i = 0; i < 7; i++) {
            const b = kp(PK, 'bat');
            b.visible = false;
            g.add(b);
            bats.push(b);
          }
          S.bats = { list: bats, t: -9, y: gy };
          S.cave = { gy, sk, ey, arches };
        }
        const sk2 = put('skull', X0 - 1.0, gy + 1.0, 0.35, 0.5, 0);
        sk2.position.y = -0.083;
      }
    }
    // the X on the sand
    function markedSpot(h, g, { T, N, X0, X1, at, putG }) {
      if (N === 'X Marks the Spot') {
        const cp = h.cup;
        const xg = new T.Group();
        for (const sd of [-1, 1]) {
          const b = new T.Mesh(
            new T.BoxGeometry(0.34, 0.004, 0.05),
            new T.MeshLambertMaterial({
              color: '#D8282F',
              polygonOffset: true,
              polygonOffsetFactor: -3,
              polygonOffsetUnits: -3,
            }),
          );
          b.rotation.y = (sd * Math.PI) / 4;
          xg.add(b);
        }
        xg.position.copy(at(cp[0], cp[1] - 0.25, 0.004));
        g.add(xg);
        const tents = [];
        for (const [tx, ty, s, ry] of [
          [X1 + 0.95, 5.5, 0.5, -1.4],
          [X1 + 1.35, 6.7, 0.6, -1.9],
          [X1 + 0.85, 7.8, 0.45, -2.3],
        ]) {
          const o = putG('tentacle', tx, ty, s, ry);
          o.position.y = -0.12;
          o.traverse(m => {
            if (!m.isMesh || !m.material) return;
            m.material = m.material.clone();
            const c = m.material.color,
              hsl = {};
            c.getHSL(hsl);
            c.setHSL(0.025, Math.min(0.75, hsl.s + 0.1), hsl.l);
          });
          tents.push(o);
        }
        live((s, t) =>
          tents.forEach((o, i) => {
            o.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.16;
            o.rotation.x = Math.sin(t * 0.7 + i) * 0.08;
          }),
        );
        for (const [rx, ry2, s] of [
          [X0 - 0.6, 2.2, 0.3],
          [X0 - 0.8, 3.0, 0.22],
          [X1 + 0.5, 1.2, 0.25],
          [X0 - 0.5, 6.4, 0.3],
        ])
          putG('searock', rx, ry2, s, rx * 3);
      }
    }
    // shells and rocks at low tide
    function lowTide(N, put) {
      if (N === 'Low Tide') {
        for (const [gx, gy] of [
          [0.95, 2.0],
          [0.75, 4.3],
        ]) {
          const gu = put('gull', gx, gy, 0.9, -0.6, 0.045);
          gu.rotation.x = -0.4;
        }
      }
    }
    // Pirate Cove: the set piece of each hole
    const decor = (h, g, played) => {
      const T = GA.T,
        N = h.name,
        fx = h.felt.flatMap(r => [r.x0, r.x1]),
        fy = h.felt.flatMap(r => [r.y0, r.y1]),
        X0 = Math.min(...fx),
        X1 = Math.max(...fx),
        Y0 = Math.min(...fy),
        Y1 = Math.max(...fy);
      const at = (x, y, l) => wpos(T, h, x, y, l || 0);
      const put = (name, x, y, s, ry, l) => {
        const o = kp(PK, name);
        o.scale.setScalar(s);
        o.position.copy(at(x, y, l));
        o.rotation.y = ry || 0;
        g.add(o);
        return o;
      };
      const putG = (name, x, y, s, ry) => {
        const o = kp(PK, name);
        o.scale.setScalar(s);
        o.position.set(x, -0.083, -y);
        o.rotation.y = ry || 0;
        g.add(o);
        return o;
      };
      const S = played
        ? (P2.S = { h, coins: [], chest: null, bell: null, parrot: null, bats: null, shark: null, cannon: null })
        : { coins: [] };
      wetSand(g, { T, X0, X1, Y0, Y1 });
      doubloons(h, g, { T, at, put, S });
      tideFlats(h, g, { T, X0, X1, at, put });
      movingThings(h, g, played, { T, N, at });
      gangplank(g, { T, N, X1, at, put, S });
      shipSides(h, g, { T, N, X0, X1, Y1, put });
      if (N === 'Cannon Shot' || N === 'X Marks the Spot')
        for (const P of h.tele || []) {
          if (!P.fly) continue; // the cannon the ball rolls into, aimed at the landing
          const ang = Math.atan2(P.b[0] - P.a[0], P.b[1] - P.a[1]),
            c = put('cannon', P.a[0], P.a[1], 0.75, -ang, -0.004);
          const ring = new T.Mesh(new T.RingGeometry(P.r * 0.55, P.r * 0.8, 32), basic('#FFD23A', 0.7));
          ring.rotation.x = -Math.PI / 2;
          ring.position.copy(at(P.a[0], P.a[1], 0.005));
          g.add(ring);
          const tg = new T.Group();
          [
            [0.16, '#E8243A'],
            [0.115, '#FFFFFF'],
            [0.07, '#E8243A'],
            [0.03, '#FFFFFF'],
          ].forEach(([r, col], i) => {
            const d = new T.Mesh(
              new T.CircleGeometry(r, 32),
              new T.MeshLambertMaterial({
                color: col,
                polygonOffset: true,
                polygonOffsetFactor: -3 - i,
                polygonOffsetUnits: -3 - i,
              }),
            );
            d.rotation.x = -Math.PI / 2;
            tg.add(d);
          });
          tg.position.copy(at(P.b[0], P.b[1], 0.002));
          g.add(tg);
          if (played) S.cannon = { o: c, a: P.a, b: P.b, ang, base: c.position.clone() };
          live((s, t) => {
            ring.material.opacity = 0.45 + 0.3 * Math.sin(t * 4);
          });
        }
      cannon(g, played, { N, X1, put, S });
      barrels(h, { N, X0, X1, at, put, putG });
      sharks(h, g, played, { T, N, at, put, S });
      treasure(h, g, played, { T, N, Y1, S });
      treasureArch(g, { T, N, X1, Y1, putG });
      skullCave(h, g, played, { T, N, X0, X1, at, put, S });
      markedSpot(h, g, { T, N, X0, X1, at, putG });
      lowTide(N, put);
    };
    {
      const d0 = GA.thDecor;
      GA.thDecor = (h, g) => {
        d0(h, g);
        if (!isP(h)) return;
        try {
          decor(h, g, !GA._p2st);
        } catch (e) {
          console.warn('pirate decor', e);
        }
      };
    }
    {
      const s0 = GA.thStatics;
      GA.thStatics = (gr, k, lv) => {
        GA._p2st = 1;
        try {
          s0(gr, k, lv);
        } finally {
          GA._p2st = 0;
        }
        if (k !== PK) return; // statics felt: sand or ship deck to match the played hole
        const fh = GA.TH[PK].felt.slice(1).toLowerCase();
        (GA.ST[PK] || []).forEach((g, i) => {
          const h = GA.HD[PK][i];
          g.traverse(o => {
            if (
              !o.isMesh ||
              o.geometry.type !== 'PlaneGeometry' ||
              !o.material ||
              o.material.map ||
              !o.material.color ||
              o.material.color.getHexString() !== fh
            )
              return;
            const pr = o.geometry.parameters,
              t2 = tex(
                'p2' + (h.surf === 'deck' ? 'deckS' : 'sandS'),
                256,
                256,
                h.surf === 'deck' ? deckDraw : sandDraw,
                true,
              ).clone();
            t2.needsUpdate = true;
            t2.repeat.set(pr.width / 0.6, pr.height / 0.6);
            o.material = new GA.T.MeshStandardMaterial({ map: t2, roughness: 0.95 });
          });
        });
      };
    }
    // the server's tide/coin/fly fields reach the statics through GA.HD; the mover clock fix for saw movers is in moverAt (apply step)
    {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        const run = Lx => {
          for (const A of Lx) if (A.kind === 'fn') A.f(secs, t);
        };
        run(GA.thLive);
        if (GA.X.course === PK && GA.X.sc[PK]) run(GA.X.sc[PK].userData.live || []);
      };
    }

    // Pirate Cove: the lagoon and everything in it
    // the land round the holes
    const lagoonOn = on => {
      const gnd = GA.X.ground;
      if (!gnd) return;
      if (on) {
        if (!P2.lag) {
          const t2 = lagoonT().clone();
          t2.needsUpdate = true;
          t2.wrapS = t2.wrapT = GA.T.RepeatWrapping;
          t2.repeat.set(60, 60);
          P2.lag = t2;
        }
        gnd.material.map = P2.lag;
        gnd.material.needsUpdate = true;
        if (!GA.thFlow.includes(P2.lagF)) {
          P2.lagF = { t: P2.lag, v: 0.04, keep: 1 };
          GA.thFlow.push(P2.lagF);
        }
      }
    };
    const world = (grp, k) => {
      const T = GA.T,
        lv = grp.userData.live,
        B = GA.lay.box,
        CX = (B[0] + B[1]) / 2,
        CZ = (B[2] + B[3]) / 2,
        RX = (B[1] - B[0]) / 2,
        RZ = (B[2] - B[3]) / -2,
        RR = Math.hypot(RX, RZ),
        R0 = RR + 4.5;
      const rnd = L.randomFrom(71);
      const L0 = GA.thLive;
      GA.thLive = lv;
      const put = (name, x, z, s, ry, y) => {
        const o = kp(PK, name);
        o.position.set(x, y == null ? -0.09 : y, z);
        o.scale.setScalar(s);
        o.rotation.y = ry || 0;
        grp.add(o);
        return o;
      };
      const sandM = new T.MeshLambertMaterial({ color: '#EED49C' }),
        wetM = new T.MeshLambertMaterial({
          color: '#D9B87A',
          polygonOffset: true,
          polygonOffsetFactor: 2,
          polygonOffsetUnits: 2,
        }),
        foamM = new T.MeshBasicMaterial({
          color: '#FFFFFF',
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: 3,
          polygonOffsetUnits: 3,
        });
      const islet = (x, z, r, sq) => {
        const sh = new T.Shape(),
          n = 22;
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU,
            rr = r * (1 + 0.12 * Math.sin(a * 3 + x) + 0.07 * Math.sin(a * 5 + z));
          const px = Math.cos(a) * rr * (sq || 1),
            py = Math.sin(a) * rr;
          i ? sh.lineTo(px, py) : sh.moveTo(px, py);
        }
        const geo = new T.ShapeGeometry(sh, 4);
        geo.rotateX(-Math.PI / 2);
        const m = new T.Mesh(geo, sandM);
        m.position.set(x, -0.084, z);
        grp.add(m);
        const w2 = new T.Mesh(geo, wetM);
        w2.scale.set(1.18, 1, 1.18);
        w2.position.set(x, -0.087, z);
        grp.add(w2);
        const f2 = new T.Mesh(geo, foamM);
        f2.scale.set(1.3, 1, 1.3);
        f2.position.set(x, -0.0885, z);
        grp.add(f2);
        return m;
      };
      // keep the view of the landmark clear: no beach props right round the galleon
      {
        const sh0 = grp.children.find(o => o.name === 'K_ship');
        if (sh0)
          grp.children
            .filter(
              o =>
                /^K_(palm|barrels|chest|crab|cannon|jolly|anchor)/.test(o.name) &&
                Math.hypot(o.position.x - sh0.position.x, o.position.z - sh0.position.z) < 9,
            )
            .forEach(o => grp.remove(o));
      }
      // islets under the props standing on the old beach (palms, barrels, chests, huts...)
      const props = grp.children.filter(
        o => /^K_/.test(o.name) && Math.abs(o.position.y + 0.09) < 1e-4 && !/dock|searock/.test(o.name),
      );
      for (const o of props) {
        const b = new T.Box3().setFromObject(o),
          r = Math.max(0.45, Math.min(2.4, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * 0.55));
        islet(
          /palm/.test(o.name) ? o.position.x + 0.3 * o.scale.x : o.position.x,
          o.position.z,
          /palm/.test(o.name) ? Math.max(0.7, o.scale.x * 0.7) : r,
        );
      }
      // boardwalk posts along the walks
      {
        const pts = [];
        for (const P of GA.lay.paths) {
          const cv = new T.CatmullRomCurve3(
              P.map(([x, z]) => new T.Vector3(x, 0, z)),
              false,
              'centripetal',
              0.5,
            ),
            n = Math.max(2, Math.round(cv.getLength() / 1.3)),
            sp = cv.getSpacedPoints(n);
          sp.forEach((p, i) => {
            const q = sp[Math.min(n, i + 1)],
              r = sp[Math.max(0, i - 1)],
              tx = q.x - r.x,
              tz = q.z - r.z,
              l = Math.hypot(tx, tz) || 1;
            for (const sd of [-1, 1]) {
              const x = p.x - (tz / l) * sd * 0.58,
                z = p.z + (tx / l) * sd * 0.58;
              if (GA.feltD(x, z, GA.HD[PK]) < 0.35) continue;
              pts.push([x, z]);
            }
          });
        }
        const im = new T.InstancedMesh(new T.CylinderGeometry(0.045, 0.05, 0.34, 8), mat('#7A4E2C', 'w'), pts.length),
          m4 = new T.Matrix4();
        pts.forEach(([x, z], i) => {
          m4.makeTranslation(x, 0.03, z);
          im.setMatrixAt(i, m4);
        });
        im.castShadow = true;
        grp.add(im);
        const cap = new T.InstancedMesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 8), mat('#5A3A1E', 'w'), pts.length);
        pts.forEach(([x, z], i) => {
          m4.makeTranslation(x, 0.2, z);
          cap.setMatrixAt(i, m4);
        });
        grp.add(cap);
      }
      // the landmark: the galleon wreck out in the bay, with the kraken wrapped round it
      {
        const s0 = grp.children.find(o => o.name === 'K_ship');
        if (s0) {
          s0.position.x = CX + (s0.position.x - CX) * 1.3;
          s0.position.z = CZ + (s0.position.z - CZ) * 1.3;
          s0.position.y = -0.42;
        }
      } // the new galleon floats out in the water, not on the beach
      const ship = grp.children.find(o => o.name === 'K_ship'),
        sp = ship ? ship.position : new T.Vector3(CX + R0 * 0.9, -0.25, CZ - R0 * 0.45);
      const kr = new T.Group();
      kr.position.set(sp.x, -0.2, sp.z);
      grp.add(kr);
      P2.kraken = kr;
      P2.shipW = ship;
      const head = new T.Group();
      head.position.set(-3.2, -2.2, -2.6);
      kr.add(head);
      {
        const hm = mat('#C24A30');
        const dome = new T.Mesh(new T.SphereGeometry(2.0, 32, 20), hm);
        dome.scale.set(1, 1.25, 1);
        head.add(dome);
        GA.dress && 0;
        for (const sd of [-1, 1]) {
          const e = new T.Mesh(new T.SphereGeometry(0.42, 20, 14), mat('#E8B830'));
          e.position.set(sd * 0.8, 0.5, 1.6);
          head.add(e);
          const pu = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), mat('#1E1A22'));
          pu.scale.set(1.5, 0.45, 1);
          pu.position.set(sd * 0.82, 0.5, 1.92);
          head.add(pu);
          const hl = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), mat('#FFFFFF'));
          hl.position.set(sd * 0.7, 0.66, 1.98);
          head.add(hl);
        }
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU,
            sp2 = new T.Mesh(new T.SphereGeometry(0.16, 12, 8), mat('#E88A6A'));
          sp2.position.set(Math.cos(a) * 1.5, 1.2 + Math.sin(a * 2) * 0.3, Math.sin(a) * 1.5);
          head.add(sp2);
        }
        head.rotation.y = 0.9;
      }
      const redT = o => {
        o.traverse(m => {
          if (!m.isMesh || !m.material) return;
          m.material = m.material.clone();
          const c = m.material.color,
            hsl = {};
          c.getHSL(hsl);
          c.setHSL(0.025, Math.min(0.75, hsl.s + 0.1), hsl.l);
        });
        return o;
      };
      P2.redT = redT;
      const arms = [];
      [
        [-2.4, 1.6, 1.25, 2.2],
        [2.6, 1.2, 1.1, -0.9],
        [-1.0, -1.9, 1.35, 3.6],
        [1.6, -1.6, 1.0, -2.6],
        [3.3, 0.2, 0.9, -1.4],
      ].forEach(([x, z, s, ry], i) => {
        const o = redT(kp(PK, 'tentacle'));
        o.scale.setScalar(s);
        o.position.set(x, -1.1, z);
        o.rotation.y = ry;
        kr.add(o);
        arms.push(o);
      });
      lv.push({
        kind: 'fn',
        f: (s, t) => {
          const up = P2.rise || 0;
          arms.forEach((o, i) => {
            o.rotation.z = Math.sin(t * 0.8 + i * 1.3) * (0.12 + up * 0.14);
            o.rotation.x = Math.sin(t * 0.6 + i) * 0.06;
            o.position.y = -1.1 + up * 0.9;
          });
          head.position.y = -2.2 + up * 2.9 + Math.sin(t * 0.9) * 0.08;
          if (up > 0.05 && P2.W) {
            head.lookAt(P2.W.cam.position);
            head.rotation.z += Math.sin(t * 0.5) * 0.05;
          }
        },
      });
      // the lighthouse on its rocks, beam turning
      {
        const lx = CX - R0 * 0.72,
          lz = CZ + R0 * 0.55,
          lh = new T.Group();
        lh.position.set(lx, -0.09, lz);
        grp.add(lh);
        islet(lx, lz, 2.0);
        for (let i = 0; i < 6; i++) {
          const r = kp(PK, 'searock');
          r.scale.setScalar(0.9 + rnd());
          const a = (i / 6) * TAU;
          r.position.set(Math.cos(a) * 1.6, -0.2, Math.sin(a) * 1.6);
          r.rotation.y = a;
          lh.add(r);
        }
        const st = stripeT();
        const tw = new T.Mesh(new T.CylinderGeometry(0.62, 0.95, 5.2, 28, 1), new T.MeshLambertMaterial({ map: st }));
        tw.position.y = 2.6;
        lh.add(tw);
        const gal = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 0.12, 28), mat('#2E2E36'));
        gal.position.y = 5.25;
        lh.add(gal);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU,
            p = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.35, 6), mat('#2E2E36'));
          p.position.set(Math.cos(a) * 0.86, 5.45, Math.sin(a) * 0.86);
          lh.add(p);
        }
        const room = new T.Mesh(
          new T.CylinderGeometry(0.5, 0.5, 0.75, 20),
          new T.MeshStandardMaterial({ color: '#FFF1B0', emissive: '#FFD35A', emissiveIntensity: 1.2 }),
        );
        room.position.y = 5.7;
        lh.add(room);
        const roof = new T.Mesh(new T.ConeGeometry(0.72, 0.75, 24), mat('#D8282F'));
        roof.position.y = 6.45;
        lh.add(roof);
        const ball = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), mat('#FFC83D', 'g'));
        ball.position.y = 6.88;
        lh.add(ball);
        const piv = new T.Group();
        piv.position.y = 5.7;
        lh.add(piv);
        if (ONE_PHONE) piv.visible = false; // seen from above the beam would cross the picture
        for (const sd of [-1, 1]) {
          const c = new T.Mesh(
            new T.ConeGeometry(1.4, 16, 24, 1, true),
            new T.MeshBasicMaterial({
              color: '#FFF3B0',
              transparent: true,
              opacity: 0.16,
              blending: T.AdditiveBlending,
              depthWrite: false,
              side: T.DoubleSide,
              fog: false,
            }),
          );
          c.rotation.z = (sd * Math.PI) / 2;
          c.position.x = sd * 8;
          piv.add(c);
        }
        lv.push({
          kind: 'fn',
          f: (s, t) => {
            piv.rotation.y = t * 0.7;
            room.material.emissiveIntensity = 1 + 0.3 * Math.sin(t * 2);
          },
        });
        const sg = label('LIGHTHOUSE POINT', '#5A3A1E', '#F4DFA8', 2.2);
        sg.position.set(lx, 1.2, lz + 2.2);
        grp.add(sg);
      }
      // the Salty Parrot tavern and fishing huts on stilts by the dock, strung with lanterns
      {
        const dock = grp.children.find(o => o.name === 'K_dock'),
          dx = dock ? dock.position.x : CX,
          dz = dock ? dock.position.z + 2.6 : CZ + R0;
        const huts = [
            [dx - 3.4, dz + 0.6, 1.5, 0.5],
            [dx, dz + 1.4, 1.9, 0],
            [dx + 3.4, dz + 0.6, 1.5, -0.5],
          ],
          tops = [];
        huts.forEach(([x, z, s, ry]) => {
          put('hut', x, z, s, Math.PI + ry, 0.55);
          tops.push(new T.Vector3(x, 0.55 + 1.25 * s, z));
          for (const ox of [-0.6, 0.6])
            for (const oz of [-0.6, 0.6]) {
              const st = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 0.9, 8), mat('#6E4526', 'w'));
              st.position.set(x + ox * s, 0.1, z + oz * s);
              grp.add(st);
            }
          const fl = new T.Mesh(new T.BoxGeometry(1.9 * s, 0.08, 1.9 * s), mat('#B97A42', 'w'));
          fl.position.set(x, 0.53, z);
          grp.add(fl);
        });
        const sg = label('THE SALTY PARROT', '#FFF3D6', '#8A3A24', 2.4);
        sg.position.set(dx, 3.9, dz + 1.4);
        grp.add(sg);
        for (let i = 0; i + 1 < tops.length; i++) {
          const a = tops[i],
            b = tops[i + 1],
            pts = [];
          for (let k2 = 0; k2 <= 14; k2++) {
            const u = k2 / 14,
              p = a.clone().lerp(b, u);
            p.y -= Math.sin(Math.PI * u) * 0.55;
            pts.push(p);
          }
          grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, 0.012, 4), mat('#3A2A1E')));
          for (let k2 = 1; k2 < 14; k2 += 2) {
            const bl = new T.Mesh(
              new T.SphereGeometry(0.07, 10, 8),
              new T.MeshBasicMaterial({ color: ['#FFD35A', '#FF7A5A', '#7AE0FF'][k2 % 3] }),
            );
            bl.position.copy(pts[k2]);
            grp.add(bl);
          }
        }
      }
      // big sea rocks and a sandbar of palms out at the reef
      for (let i = 0; i < 6; i++) {
        const a = rnd() * TAU,
          d = R0 + 5 + rnd() * 8,
          x = CX + Math.cos(a) * d,
          z = CZ + Math.sin(a) * d;
        if (Math.hypot(x - sp.x, z - sp.z) < 7) continue;
        islet(x, z, 1.6 + rnd());
        put('palm', x, z, 1.4 + rnd() * 0.6, rnd() * 6);
      }
      // gulls wheeling overhead and fish jumping in the lagoon
      for (let i = 0; i < 6; i++) {
        const gu = new T.Group(),
          b = kp(PK, 'gull');
        gu.add(b);
        const ws = [-1, 1].map(sd => {
          const w = kp(PK, 'gwing');
          w.scale.set(sd, 1, 1);
          w.position.y = 0.02;
          gu.add(w);
          return w;
        });
        gu.scale.setScalar(2.2);
        grp.add(gu);
        const R = 4 + rnd() * 9,
          hh = 3.5 + rnd() * 2.5,
          ph = rnd() * TAU,
          sp2 = (0.18 + rnd() * 0.12) * (i % 2 ? 1 : -1),
          ox = CX + (rnd() - 0.5) * RX,
          oz = CZ + (rnd() - 0.5) * RZ;
        lv.push({
          kind: 'fn',
          f: (s, t) => {
            const a = ph + t * sp2;
            gu.position.set(ox + Math.cos(a) * R, hh + Math.sin(t * 0.7 + ph) * 0.3, oz + Math.sin(a) * R);
            gu.rotation.y = sp2 > 0 ? Math.PI - a : -a;
            gu.rotation.z = sp2 > 0 ? 0.25 : -0.25;
            ws.forEach((w, j) => {
              w.rotation.z = (j ? 1 : -1) * (0.15 + Math.sin(t * 6 + ph) * 0.45);
            });
          },
        });
      }
      const fishSpots = [];
      for (let i = 0; i < 400 && fishSpots.length < 7; i++) {
        const x = B[0] - 2 + rnd() * (B[1] - B[0] + 4),
          z = B[2] - 2 + rnd() * (B[3] - B[2] + 4);
        if (
          GA.feltD(x, z, GA.HD[PK]) > 1.6 &&
          GA.pathD(x, z) > 1.0 &&
          !props.some(o => Math.hypot(o.position.x - x, o.position.z - z) < 1.6)
        )
          fishSpots.push([x, z]);
      }
      fishSpots.forEach(([x, z], i) => {
        const f = kp(PK, 'fish');
        f.scale.setScalar(2.2);
        f.visible = false;
        grp.add(f);
        const ph = rnd(),
          ry = rnd() * TAU,
          per = 4 + rnd() * 3;
        lv.push({
          kind: 'fn',
          f: (s, t) => {
            const u = frac(t / per + ph);
            f.visible = u < 0.16;
            if (!f.visible) return;
            const q = u / 0.16;
            f.position.set(
              x + Math.sin(ry) * (q - 0.5) * 0.9,
              -0.09 + Math.sin(q * Math.PI) * 0.6,
              z + Math.cos(ry) * (q - 0.5) * 0.9,
            );
            f.rotation.y = ry + Math.PI;
            f.rotation.x = (0.5 - q) * 2.2;
          },
        });
      });
      GA.thLive = L0;
    };
    {
      const w0 = GA.thWorld;
      GA.thWorld = (scene, k) => {
        const had = !!GA.X.sc[k],
          grp = w0(scene, k);
        if (k === PK && !had) {
          try {
            world(grp, k);
          } catch (e) {
            console.warn('pirate world', e);
          }
        }
        return grp;
      };
    }

    // Pirate Cove: the sky as the round goes on
    // morning to sunset as the round goes
    const SKY = [
      ['#5FB8F0', '#A9DDF7', '#F4F1DE'],
      ['#6FA6E6', '#F7C98A', '#FFE2B0'],
      ['#3B3F8F', '#E9767A', '#FFB36B'],
    ];
    const skyFor = i =>
      tex('p2sky' + i, 4, 256, (x, w, hh) => {
        const B = SKY[i],
          g = x.createLinearGradient(0, 0, 0, hh);
        g.addColorStop(0, B[0]);
        g.addColorStop(0.6, B[1]);
        g.addColorStop(1, B[2]);
        x.fillStyle = g;
        x.fillRect(0, 0, w, hh);
      });
    const LIGHT = [
      { fog: '#CFEFF7', sun: '#FFFFFF', sk: 1, hemi: '#FFFFFF' },
      { fog: '#F6D7B0', sun: '#FFD9A0', sk: 0.95, hemi: '#FFE6C8' },
      { fog: '#D9908C', sun: '#FFB070', sk: 0.7, hemi: '#E8B8D8' },
    ];
    const tod = (scene, h) => {
      const p = pub(),
        n = (p && p.n) || 9,
        hi = p ? p.hi : 0,
        i = n <= 1 ? 0 : hi / (n - 1) < 0.4 ? 0 : hi / (n - 1) < 0.75 ? 1 : 2,
        X = GA.X,
        Lt = LIGHT[i];
      if (!X.lt) return;
      if (!P2.sun0 && X.lt.sun) P2.sun0 = X.lt.sun[0].color.clone();
      scene.background = skyFor(i);
      scene.fog.color.set(Lt.fog);
      if (X.lt.sun) {
        X.lt.sun[0].color.set(Lt.sun);
        X.lt.sun[0].intensity = X.lt.sun[1] * GA.TH[PK].sunK * Lt.sk;
      }
      if (X.lt.hemi) X.lt.hemi[0].color.set(Lt.hemi);
      P2.tod = i;
    };
    {
      const sc0 = GA.scene;
      GA.scene = (scene, h) => {
        const r = sc0(scene, h);
        const k = GA.thk(h);
        if (k === PK) {
          lagoonOn(true);
        } else if (P2.sun0 && GA.X.lt && GA.X.lt.sun) {
          GA.X.lt.sun[0].color.copy(P2.sun0);
        }
        return r;
      };
    }
    {
      const pl0 = GA.place;
      GA.place = (scene, h) => {
        const r = pl0(scene, h);
        if (isP(h)) {
          lagoonOn(true);
          if (!GA.thFlow.includes(P2.lagF) && P2.lagF) GA.thFlow.push(P2.lagF);
          tod(scene, h);
        }
        return r;
      };
    }
    // events from the roll (coins, the cannon, the lip)
    GA.p2Ev = e => {
      const W = P2.W,
        S = P2.S;
      if (!W || !S || !isP(W.h)) return false;
      if (e.t === 'coin') {
        const c = S.coins.find(o => o.userData.n === e.n);
        if (c && !c.userData.pop) {
          c.userData.pop = performance.now();
          burst(c.getWorldPosition(new GA.T.Vector3()), 14, ['#FFD23A', '#FFF3B0', '#FFB020'], 1.1, 0.7, 0.012, {
            add: 1,
            g: 2,
          });
        }
        chime();
        return true;
      }
      if (e.t === 'tele' && e.fly) {
        P2.fl = { i0: e.i, n: e.fly, a: e.a, b: e.b, land: false };
        const C = S.cannon;
        if (C) {
          const mz = new GA.T.Vector3(Math.sin(C.ang) * 0.35, 0.22, -Math.cos(C.ang) * 0.35).add(C.o.position);
          smoke(mz, 9, 0.16);
          burst(mz, 10, ['#FFB020', '#FF6A2A', '#FFE14A'], 1.6, 0.35, 0.02, { add: 1, g: 0 });
          C.kick = performance.now();
        }
        boom();
        P2.shake = 0.12;
        return true;
      }
      if (e.t === 'lip') {
        const h = W.h,
          p = wpos(GA.T, h, h.cup[0], h.cup[1], 0.01),
          rg = new GA.T.Mesh(new GA.T.RingGeometry(0.05, 0.07, 32), basic('#FFFFFF', 0.9, true));
        rg.rotation.x = -Math.PI / 2;
        rg.position.copy(p);
        fxAdd(rg, { grow: 6, life: 0.5 });
        return false;
      }
      if (e.t === 'bump' && h0name() === 'Barrel Roll') return false;
      return false;
    };

    // Pirate Cove: the treasure map on the screen
    const h0name = () => P2.S && P2.S.h && P2.S.h.name;
    // overlays: the arrival title and the treasure map
    const css = () => {
      if (document.getElementById('p2css')) return;
      const st = document.createElement('style');
      st.id = 'p2css';
      st.textContent = `
    .p2ttl {
      position: absolute;
      left: 0;
      right: 0;
      top: 15%;
      text-align: center;
      pointer-events: none;
      z-index: 5;
      opacity: 0;
    }
    .p2ttl b {
      display: block;
      font:
        900 120px/1 "Lilita One",
        system-ui;
      color: #ffc1da;
      letter-spacing: 4px;
      -webkit-text-stroke: 6px #5a2a10;
      paint-order: stroke fill;
      text-shadow:
        0 10px 0 #3a1a08,
        0 18px 30px rgba(0, 0, 0, 0.45);
    }
    .p2ttl span {
      display: inline-block;
      margin-top: 14px;
      padding: 10px 34px;
      border-radius: 40px;
      background: #f4dfa8;
      border: 5px solid #5a3a1e;
      font:
        900 40px/1.1 "Lilita One",
        system-ui;
      color: #5a3a1e;
    }
    @keyframes p2in {
      0% {
        opacity: 0;
        transform: scale(0.6) translateY(-40px);
      }
      12% {
        opacity: 1;
        transform: scale(1.06);
      }
      20% {
        transform: scale(1);
      }
      82% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translateY(-20px);
      }
    }
    .p2map {
      position: absolute;
      right: 26px;
      bottom: 26px;
      width: 380px;
      padding: 16px 18px 14px;
      border-radius: 18px;
      background: linear-gradient(160deg, #f7e7be, #e9cf96);
      border: 5px solid #7a5230;
      box-shadow:
        0 8px 0 #4a2e18,
        0 14px 30px rgba(0, 0, 0, 0.35);
      font-family: "Lilita One", system-ui;
      color: #5a3a1e;
      z-index: 4;
      transform: rotate(-1.2deg);
    }
    @media (max-width: 1700px) {
      html:not(.g3d) .p2map {
        bottom: 150px;
      }
    }
    @media (max-width: 1700px) {
      html:not(.g3d) .p2map {
        zoom: 0.82;
        bottom: 180px;
      }
    }
    @media (max-width: 1400px) {
      html:not(.g3d) .p2map {
        zoom: 0.68;
        bottom: 200px;
      }
    }
    @media (max-width: 1100px) {
      html:not(.g3d) .p2map {
        zoom: 0.52;
        bottom: 230px;
      }
    } /* the card keeps its share of a smaller screen */
    .p2map h4 {
      margin: 0 0 8px;
      font-size: 26px;
      letter-spacing: 1px;
      text-align: center;
    }
    .p2map .trail {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 2px 4px 10px;
      position: relative;
    }
    .p2map .trail:before {
      content: "";
      position: absolute;
      left: 10px;
      right: 10px;
      top: 50%;
      border-top: 4px dashed #a0703e;
    }
    .p2map .d {
      position: relative;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #f7e7be;
      border: 4px solid #a0703e;
      display: grid;
      place-items: center;
      font-size: 16px;
      color: #d8282f;
    }
    .p2map .d.done {
      background: #a0703e;
      border-color: #7a5230;
    }
    .p2map .d.done:after {
      content: "✕";
      color: #ffc1da;
      font-size: 14px;
    }
    .p2map .d.cur {
      width: 34px;
      height: 34px;
      background: #d8282f;
      border-color: #f2559a;
      box-shadow: 0 0 0 4px rgba(216, 40, 47, 0.25);
    }
    .p2map .d.cur:after {
      content: "⚓";
      color: #fff;
      font-size: 18px;
    }
    .p2map .d.x:after {
      content: "✕";
      font-size: 22px;
    }
    .p2map .g {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      justify-content: center;
      font-size: 22px;
    }
    .p2map .g i {
      display: inline-block;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff3b0, #ffc83d 55%, #c98a1a);
      border: 2px solid #8a5a12;
      vertical-align: -3px;
      margin-right: 5px;
    }
  `;
      document.head.appendChild(st);
    };
    const overlay = (W, p) => {
      const root = W.cv && W.cv.parentNode;
      if (!root) return;
      css();
      const on = p && p.course === PK && p.phase !== 'setup' && !p.over && isP(W.h);
      if (on && p.hi === 0 && P2.ttlG !== (p.gid || p.t0)) {
        P2.ttlG = p.gid || p.t0;
        P2.swoop = performance.now();
        const ttl = document.createElement('div');
        ttl.className = 'p2ttl';
        ttl.innerHTML = '<b>PIRATE COVE</b><span>The Lost Treasure of Doubloon Isle</span>';
        root.appendChild(ttl);
      }
      {
        const ttl = root.querySelector('.p2ttl');
        if (ttl) {
          const a = (performance.now() - (P2.swoop || 0)) / 1000;
          if (!on || p.phase === 'roll' || a > 3.8) ttl.remove();
          else {
            const op = Math.min(1, a / 0.35) * (1 - sstep(3.2, 3.8, a)),
              sc = a < 0.35 ? 0.6 + 0.46 * (a / 0.35) : a < 0.6 ? 1.06 - 0.06 * ((a - 0.35) / 0.25) : 1;
            ttl.style.opacity = op;
            ttl.style.transform = `scale(${sc}) translateY(${(1 - Math.min(1, a / 0.35)) * -40 - sstep(3.2, 3.8, a) * 20}px)`;
          }
        }
      }
      let mp = root.querySelector('.p2map');
      const showM = on && (p.phase === 'aim' || p.phase === 'roll' || p.phase === 'hole');
      if (!showM) {
        if (mp) mp.remove();
        return;
      }
      const S2 = L.state,
        gold = p.gold || {},
        key = p.hi + '|' + p.n + '|' + JSON.stringify(gold);
      if (mp && mp.dataset.k === key) return;
      if (!mp) {
        mp = document.createElement('div');
        mp.className = 'p2map';
        root.appendChild(mp);
      }
      mp.dataset.k = key;
      const dots = Array.from(
        { length: p.n },
        (_, i) => `<span class="d ${i < p.hi ? 'done' : i === p.hi ? 'cur' : i === p.n - 1 ? 'x' : ''}"></span>`,
      ).join('');
      mp.innerHTML = `<h4>Treasure Map</h4><div class="trail">${dots}</div><div class="g">${p.P.map(s => `<span><i></i>${nm(S2, s)} ${gold[s] || 0}</span>`).join('')}</div>`;
    };

    // Pirate Cove: what happens each frame
    // every frame (called from the TV loop after the camera is placed)
    GA.p2Frame = (W, f, bp, now, t, dt) => {
      P2.W = W;
      const h = W.h,
        p = pub();
      // particles
      for (let i = P2.fx.length - 1; i >= 0; i--) {
        const F = P2.fx[i];
        F.age += dt;
        const u = F.age / F.life;
        if (u >= 1) {
          W.scene.remove(F.o);
          F.o.material?.dispose?.();
          P2.fx.splice(i, 1);
          continue;
        }
        if (F.drag) F.v.multiplyScalar(Math.max(0, 1 - F.drag * dt));
        F.v.y -= F.g * dt;
        F.o.position.addScaledVector(F.v, dt);
        if (F.grow) F.o.scale.setScalar(F.s0 * (1 + F.grow * u));
        if (F.o.material && F.fade)
          F.o.material.opacity = (F.op0 != null ? F.op0 : (F.op0 = F.o.material.opacity)) * (1 - u * u);
      }
      if (!isP(h) || !P2.S || P2.S.h !== h) {
        overlay(W, p);
        return;
      }
      const S = P2.S,
        T = W.T,
        secs = W.roll ? W.roll.sh.ph + Math.max(0, now - W.roll.t0) / 1000 : p ? (Date.now() + W.off - p.t0) / 1000 : 0;
      if (f !== P2.roll) {
        P2.roll = f;
        P2.fl = null;
        P2.sunkFx = P2.splFx = P2.batFx = P2.parFx = false;
      }
      const k = f ? Math.max(0, ((now - f.t0) / 1000) * 30) : 0;
      // coins: hidden once taken (shown again until the ball gets to them during a replay of this roll)
      {
        const took = new Set((p && p.took) || []),
          pend = new Set(f ? f.sh.ev.filter(e => e.t === 'coin' && !e.done).map(e => e.n) : []);
        for (const c of S.coins) {
          const n = c.userData.n;
          if (c.userData.pop) {
            const a = (now - c.userData.pop) / 1000;
            if (a > 0.8) {
              c.visible = false;
              c.userData.glow.visible = false;
              if (!took.has(n) && !pend.has(n)) c.userData.pop = 0;
            } else {
              c.visible = true;
              c.position.y += a * 0.9 * dt * 20 * 0 + dt * 1.1;
              c.rotation.y += dt * 25;
              c.scale.setScalar(1.15 * (1 + a * 0.8));
            }
            continue;
          }
          const vis = !took.has(n) || pend.has(n);
          c.visible = vis;
          c.userData.glow.visible = vis;
          c.scale.setScalar(1.15);
        }
      }
      // the cannon: the ball flies in an arc, kicks the cannon back, lands with a thud and rings the bell
      let lift = 0;
      if (P2.fl && f) {
        const F = P2.fl,
          u = (k - F.i0) / F.n;
        if (u >= 0 && u <= 1) {
          const d = Math.hypot(F.b[0] - F.a[0], F.b[1] - F.a[1]);
          lift = 4 * u * (1 - u) * (0.45 + d * 0.3);
          W.ball.position.y += lift;
          W.ball.rotation.z += dt * 12;
        }
        if (u > 1 && !F.land) {
          F.land = true;
          const lp = wpos(T, h, F.b[0], F.b[1], 0.01);
          burst(lp, 12, ['#E9CF96', '#F4E2B8', '#C9A27A'], 1.0, 0.5, 0.018, { up: 0.6 });
          click(0.9);
          P2.shake = 0.06;
          if (S.bell) {
            S.bell.t = t;
            bell();
          }
        }
      }
      if (S.cannon && S.cannon.kick) {
        const a = (now - S.cannon.kick) / 1000,
          C = S.cannon;
        if (a > 0.6) {
          C.o.position.copy(C.base);
          C.kick = 0;
        } else {
          const r2 = Math.sin((Math.min(1, a / 0.08) * Math.PI) / 2) * Math.exp(-a * 6) * 0.1;
          C.o.position.set(C.base.x - Math.sin(C.ang) * r2, C.base.y, C.base.z + Math.cos(C.ang) * r2);
        }
      }
      // reactions
      if (f && bp) {
        if (S.parrot && !P2.parFx && bp[1] > S.parrot.y - 0.6) {
          P2.parFx = true;
          S.parrot.t = t;
          squawk();
        }
        if (S.bats && !P2.batFx && bp[1] > S.bats.y + 0.1 && Math.abs(bp[0]) < 0.3) {
          P2.batFx = true;
          S.bats.t = t;
          S.bats.list.forEach((b, i) => {
            b.userData.a = (i / S.bats.list.length) * TAU + Math.random() * 0.5;
          });
        }
        if (f.pop && !P2.sunkFx) {
          P2.sunkFx = true;
          const cp = wpos(T, h, h.cup[0], h.cup[1], 0.05);
          burst(cp, 26, ['#FFD23A', '#FFF3B0', '#FFFFFF', '#FF8AC8'], 1.6, 0.9, 0.016, { add: 1, g: 2.2, up: 0.9 });
          if (S.chest) {
            S.chest.t = t;
            setTimeout(() => {
              chime();
              setTimeout(chime, 160);
            }, 400);
            const cw = S.chest.o.getWorldPosition(new T.Vector3());
            cw.y += 0.3;
            burst(cw, 30, ['#FFD23A', '#FFC83D', '#FFF3B0'], 1.4, 1.2, 0.02, { up: 1.1, g: 3 });
          }
          if (f.sh.n === 1) {
            P2.aceT = t;
            P2.aceN = 0;
          }
        }
        if (f.splash && !P2.splFx) {
          P2.splFx = true;
          const sp = wpos(T, h, bp[0], bp[1], 0.01);
          burst(sp, 18, ['#FFFFFF', '#BFF2FA', '#7FE3F0'], 1.2, 0.7, 0.014, { up: 1.0 });
          if (S.shark) {
            S.shark.t = t;
            S.shark.p = [bp[0], bp[1]];
          }
        }
      }
      if (P2.aceT != null) {
        const a = t - P2.aceT;
        if (P2.aceN < 7 && a > P2.aceN * 0.4) {
          firework(
            wpos(
              T,
              h,
              h.cup[0] + (Math.random() - 0.5) * 1.2,
              h.cup[1] + 0.3 + Math.random() * 0.8,
              0.5 + Math.random() * 0.6,
            ),
            0.35,
          );
          P2.aceN++;
        }
        if (a > 4) P2.aceT = null;
      }
      if (S.bats) {
        const a = t - S.bats.t;
        S.bats.list.forEach((b, i) => {
          b.visible = a < 2.4;
          if (!b.visible) return;
          const r = 0.2 + a * 0.9,
            an = b.userData.a + a * 2;
          b.position.copy(
            wpos(
              T,
              h,
              Math.cos(an) * r * 0.6,
              S.bats.y - 0.1 - a * 1.2 + Math.sin(an) * r * 0.3,
              0.25 + a * 0.55 + i * 0.03,
            ),
          );
          b.rotation.y = -an;
          b.scale.set(1.3 * (1 + 0.45 * Math.sin(t * 40 + i)), 1.3, 1.3);
        });
      }
      if (S.shark) {
        const D = 2.0,
          a = t - S.shark.t - 0.15,
          o = S.shark.o;
        o.visible = a > 0 && a < D;
        if (o.visible) {
          const u = a / D,
            e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u),
            [sx, sy] = S.shark.p,
            sd = S.shark.sd || (S.shark.sd = sx > 0 ? -1 : 1);
          const p0 = wpos(T, h, sx - sd * 0.45, sy, 0),
            p1 = wpos(T, h, sx + sd * 0.45, sy, 0);
          o.position.lerpVectors(p0, p1, e);
          o.position.y += -0.42 + Math.sin(u * Math.PI) * 0.34;
          o.rotation.set(((24 * u - 26) * Math.PI) / 180, Math.atan2(p1.x - p0.x, p1.z - p0.z), 0, 'YXZ');
          o.scale.setScalar(0.34 * (1 + 0.04 * Math.sin(u * 18)));
          if (u > 0.82 && !S.shark.sp2) {
            S.shark.sp2 = 1;
            burst(o.position.clone().setY(p1.y + 0.02), 16, ['#FFFFFF', '#BFF2FA', '#7FE3F0'], 1.1, 0.6, 0.013, {
              up: 0.9,
            });
          }
        } else S.shark.sp2 = 0;
      }
      // the rocking deck: the camera rolls with the sea (the push the server puts on the ball)
      if (h.tilt) {
        const a = h.tilt.amp * Math.sin(TAU * (secs / h.tilt.per + (h.tilt.off || 0)));
        W.cam.rotateZ(Math.atan(a / 9.8) * 3.2);
      }
      if (S.cave && f && bp && bp[1] > S.cave.gy - 0.25 && !(f.sh.sunk && k >= f.sh.path.length - 1)) {
        if (!GA.pwCaveSide)
          S.cave.arches.forEach(o => {
            o.visible = false;
          });
        const tg = GA.pwCaveSide
            ? wpos(T, h, bp[0] + 3.0, bp[1] - 0.5, 2.0)
            : wpos(T, h, bp[0] * 0.5, bp[1] - 0.45, 3.3),
          kk = Math.min(1, dt * 4);
        P2.caveP = (P2.caveP || W.cam.position.clone()).lerp(tg, kk);
        W.cam.position.copy(P2.caveP);
        const lk = wpos(T, h, bp[0], bp[1] + 0.2, 0);
        W.cam.lookAt(lk);
        W.camP.copy(P2.caveP);
        W.camL.copy(lk);
      } else {
        if (P2.caveP && S.cave)
          S.cave.arches.forEach(o => {
            o.visible = true;
          });
        P2.caveP = null;
      }
      if (lift) {
        W.cam.position.y += lift * 0.65;
        W.cam.lookAt(W.camL.x, W.camL.y + lift * 0.7, W.camL.z);
      }
      // the arrival on hole 1: swoop in from the galleon
      if (p && p.hi === 0 && P2.swoop && P2.shipW) {
        const a = (now - P2.swoop) / 2800;
        if (a < 1) {
          const e = ez(Math.max(0, a)),
            sw = P2.shipW.getWorldPosition(new T.Vector3()),
            [cx, cy, sp] = W.center,
            end = new T.Vector3(cx, sp * 0.8 + 1.5, -cy + sp * 0.9),
            st = sw.clone().add(new T.Vector3(0, 7, 9));
          W.cam.position.lerpVectors(st, end, e);
          const lk = sw.clone().lerp(new T.Vector3(cx, 0, -cy), Math.min(1, e * 1.2));
          W.cam.lookAt(lk);
          W.camP.copy(W.cam.position);
          W.camL.copy(lk);
        }
      }
      // the finale: last hole done, the kraken rises and the galleon fires a salute under fireworks
      const fin = p && p.course === PK && p.hi === p.n - 1 && (p.phase === 'card' || p.phase === 'end');
      P2.rise = Math.max(0, Math.min(1, (P2.rise || 0) + (fin ? dt * 0.5 : -dt * 0.5)));
      if (fin && P2.shipW) {
        const sw = P2.shipW.getWorldPosition(new T.Vector3());
        P2.finT = P2.finT || t;
        const a = t - P2.finT,
          [cx, cy] = W.center,
          dir = new T.Vector3(cx - sw.x, 0, -cy - sw.z).normalize(),
          cp = sw
            .clone()
            .addScaledVector(dir, 12 + Math.sin(a * 0.15) * 1.5)
            .add(new T.Vector3(Math.sin(a * 0.12) * 2, 5.5, 0));
        const lk = sw.clone().add(new T.Vector3(0, 2.6, 0));
        if (a < 0.05 || !P2.finP) {
          P2.finP = W.camP.clone();
          P2.finL = W.camL.clone();
        }
        const kk = Math.min(1, dt * 1.6);
        P2.finP.lerp(cp, kk);
        P2.finL.lerp(lk, kk);
        W.cam.position.copy(P2.finP);
        W.cam.lookAt(P2.finL);
        W.camP.copy(P2.finP);
        W.camL.copy(P2.finL);
        W.camT = [P2.finP.clone(), P2.finL.clone()];
        if (!P2.nextFw || t > P2.nextFw) {
          P2.nextFw = t + 0.45 + Math.random() * 0.4;
          firework(
            sw
              .clone()
              .add(new T.Vector3((Math.random() - 0.5) * 10, 5 + Math.random() * 3.5, (Math.random() - 0.5) * 4))
              .addScaledVector(dir, 2),
            1.7,
          );
        }
        if (!P2.nextGun || t > P2.nextGun) {
          P2.nextGun = t + 1.3;
          const side = new T.Vector3((Math.random() - 0.5) * 3, 1.0, 0)
            .applyQuaternion(P2.shipW.getWorldQuaternion(new T.Quaternion()))
            .add(sw);
          smoke(side, 7, 0.5);
          boom(0.8, 1);
        }
      } else {
        P2.finT = 0;
        P2.finP = null;
      }
      if (P2.shake > 0) {
        W.cam.position.x += (Math.random() - 0.5) * P2.shake;
        W.cam.position.y += (Math.random() - 0.5) * P2.shake;
        P2.shake = Math.max(0, P2.shake - dt * 0.4);
      }
      overlay(W, p);
    };
  }
  {
    // Neon Nights: carpet, neon signs, sparks and sounds
    /*
     * Neon Nights as a theme-park land, "After Hours at the Galaxy Arcade". The greens are blacklight
     * carpet and the holes play like pinball: kickers, flippers, a laser grid, a spinning disco
     * turntable, warp portals, a bank shot, a maze whose walls only glow near your ball and an uphill
     * jackpot. Every hole has glowing targets: light them all before the ball drops and that hole costs
     * one stroke less (the server's rule, ). Round the holes: a jackpot tower whose meter fills as
     * targets light up, a video wall scoreboard, claw machines, pinball tables that play themselves, a
     * prize counter, laser rigs on the ceiling and a vault that opens for the finale. The light show
     * grows hole by hole. Nothing here changes any other course.
     */
    const NK = 'neon',
      TAU = Math.PI * 2;
    const N3 = (GA.N3 = {
      fx: [],
      meter: 0,
      gid: null,
      shake: 0,
      roll: null,
      msg: null,
      cones: [],
      beams: [],
      rings: [],
    });
    const isN = h => !!h && GA.thk(h) === NK;
    const pub = () => L.state && L.state.key === 'tvgolf' && L.state.pub;
    const ez = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    const COLS = ['#FF3FA4', '#29E6FF', '#FFE14A', '#B6FF3B', '#A35BFF', '#FF8A2A'];
    const flipAt = (f, t) => {
      const u = frac(t / f.per + (f.off || 0)),
        d = f.a1 - f.a0;
      return u < 0.1
        ? [f.a0 + (d * u) / 0.1, 1]
        : u < 0.3
          ? [f.a1, 0.5]
          : u < 0.6
            ? [f.a1 - (d * (u - 0.3)) / 0.3, 0]
            : [f.a0, 0];
    };

    const pname = s => {
      try {
        return nm(L.state, s);
      } catch (e) {
        return '';
      }
    };
    // blacklight carpet (felt) and glow signs
    const carpet = (x, w, hh) => {
      x.fillStyle = '#1A1046';
      x.fillRect(0, 0, w, hh);
      const r = L.randomFrom(5);
      for (let i = 0; i < 900; i++) {
        x.fillStyle = `rgba(${['120,90,255', '60,40,140', '200,180,255'][i % 3]},.18)`;
        x.fillRect(r() * w, r() * hh, 1.5, 1.5);
      }
      const glow = (c, wd) => {
        x.strokeStyle = c;
        x.lineWidth = wd;
        x.shadowColor = c;
        x.shadowBlur = 6;
      };
      for (let i = 0; i < 5; i++) {
        glow(['#FF3FA4', '#29E6FF', '#B6FF3B', '#FFE14A', '#A35BFF'][i], 2.4);
        x.beginPath();
        const y0 = r() * hh;
        for (let X = -10; X <= w + 10; X += 6) {
          const y = y0 + Math.sin((X / w) * TAU * 2 + i * 1.7) * 9;
          X < 0 ? x.moveTo(X, y) : x.lineTo(X, y);
        }
        x.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const cx = r() * w,
          cy = r() * hh,
          s = 5 + r() * 6;
        glow(['#FFE14A', '#29E6FF', '#FF3FA4'][i % 3], 2);
        x.beginPath();
        for (let k = 0; k <= 10; k++) {
          const a = -Math.PI / 2 + (k * Math.PI) / 5,
            rr = k % 2 ? s * 0.45 : s;
          x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        x.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const cx = r() * w,
          cy = r() * hh,
          s = 6 + r() * 5;
        glow('#B6FF3B', 2);
        x.beginPath();
        x.arc(cx, cy, s, 0, TAU);
        x.stroke();
        x.beginPath();
        x.ellipse(cx, cy, s * 1.8, s * 0.45, -0.4, 0, TAU);
        x.stroke();
      }
      x.shadowBlur = 0;
    };
    {
      const f0 = GA.p2Felt;
      GA.p2Felt = (h, x, w, hh) => {
        if (f0 && f0(h, x, w, hh)) return true;
        if (!isN(h)) return false;
        carpet(x, w, hh);
        return true;
      };
    }
    const neonT = (txt, col, w, hh, fs) =>
      GA.canvasT(w, hh, (x, W2, H2) => {
        x.clearRect(0, 0, W2, H2);
        x.font = `900 ${fs}px Lilita One, system-ui`;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        for (const [b, a] of [
          [40, 0.55],
          [16, 0.85],
          [0, 1],
        ]) {
          x.shadowColor = col;
          x.shadowBlur = b;
          x.fillStyle = b ? col : '#FFFFFF';
          x.globalAlpha = a;
          x.fillText(txt, W2 / 2, H2 / 2);
        }
        x.globalAlpha = 1;
      });
    const sign = (txt, col, wd) => {
      const s = new GA.T.Sprite(
        new GA.T.SpriteMaterial({
          map: neonT(txt, col, 1024, 256, txt.length > 14 ? 96 : 130),
          transparent: true,
          depthWrite: false,
          fog: false,
        }),
      );
      s.scale.set(wd, wd / 4, 1);
      return s;
    };
    // helpers and effects
    const basic = (col, op, add) =>
      new GA.T.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: op == null ? 1 : op,
        depthWrite: false,
        blending: add ? GA.T.AdditiveBlending : GA.T.NormalBlending,
        fog: false,
      });
    const SPH = () => N3.sph || (N3.sph = new GA.T.SphereGeometry(1, 10, 8));
    const fxAdd = (o, opt) => {
      const W = N3.W;
      if (!W) return;
      W.scene.add(o);
      N3.fx.push(Object.assign({ o, age: 0, life: 1, v: new GA.T.Vector3(), g: 0, grow: 0, s0: o.scale.x }, opt));
    };
    const burst = (p, n, cols, sp, life, size, opt) => {
      opt = opt || {};
      for (let i = 0; i < n; i++) {
        const m = new GA.T.Mesh(SPH(), basic(cols[i % cols.length], 1, opt.add !== 0));
        m.scale.setScalar(size * (0.7 + Math.random() * 0.6));
        m.position.copy(p);
        const a = Math.random() * TAU,
          e = (opt.up != null ? opt.up : 0.3) + Math.random() * (opt.sph ? 1.6 : 0.9),
          v = new GA.T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(
            sp * (0.55 + Math.random() * 0.6),
          );
        if (opt.sph) v.y = (Math.random() * 2 - 1) * sp;
        fxAdd(m, { v, g: opt.g != null ? opt.g : 3.5, life: life * (0.7 + Math.random() * 0.5), drag: opt.drag });
      }
    };
    const confetti = (p, n, sp) => {
      for (let i = 0; i < n; i++) {
        const m = new GA.T.Mesh(N3.cg || (N3.cg = new GA.T.PlaneGeometry(1, 0.6)), basic(COLS[i % COLS.length], 1));
        m.material.side = GA.T.DoubleSide;
        m.scale.setScalar(0.05 + Math.random() * 0.04);
        m.position.copy(p);
        m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
        const a = Math.random() * TAU,
          v = new GA.T.Vector3(Math.cos(a) * 0.5, 1.4 + Math.random(), Math.sin(a) * 0.5).multiplyScalar(
            sp * (0.6 + Math.random() * 0.6),
          );
        fxAdd(m, { v, g: 1.4, life: 2.6 + Math.random(), drag: 1.1, spin: 6 });
      }
    };
    const tokens = (p, n, sp, dir) => {
      for (let i = 0; i < n; i++) {
        const o = kp(NK, 'token');
        o.scale.setScalar(0.9 + Math.random() * 0.4);
        o.position
          .copy(p)
          .add(new GA.T.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3));
        o.rotation.set(Math.random() * 3, Math.random() * 3, 0);
        const v = (dir ? dir.clone().multiplyScalar(sp * (0.7 + Math.random() * 0.6)) : new GA.T.Vector3(0, 0, 0)).add(
          new GA.T.Vector3(
            (Math.random() - 0.5) * sp * 0.7,
            Math.random() * sp * 0.6,
            (Math.random() - 0.5) * sp * 0.7,
          ),
        );
        fxAdd(o, { v, g: 4, life: 1.6 + Math.random() * 0.6, spin: 8, floor: o.position.y - 3 });
      }
    };
    // sounds: soft arcade bleeps (triangle/sine, low volume)
    const ding = n =>
      [1046, 1318, 1568, 2093]
        .slice(0, n || 3)
        .forEach((f, i) => setTimeout(() => tone(f, f, 0.14, 'triangle', 0.11), i * 60));
    const kickS = () => {
      tone(330, 880, 0.12, 'triangle', 0.16);
      setTimeout(() => tone(880, 660, 0.08, 'sine', 0.08), 90);
    };
    const flipS = () => {
      tone(200, 110, 0.09, 'triangle', 0.2);
      click(0.45);
    };
    const warpS = () => {
      tone(300, 1500, 0.35, 'sine', 0.12);
      setTimeout(() => tone(1500, 600, 0.3, 'sine', 0.08), 250);
    };
    const fanfare = () =>
      [523, 659, 784, 1046, 1318, 1568].forEach((f, i) =>
        setTimeout(() => tone(f, f * 1.002, 0.22, 'triangle', 0.13), i * 110),
      );
    const pop = () => tone(700, 1400, 0.1, 'sine', 0.1);
    // the played hole's set pieces (also drawn on the other 8 greens)
    const live = f => GA.thLive.push({ kind: 'fn', f });

    // Neon Nights: the room round a hole
    // every hole is played in its own walled blacklight room. The other 8 greens are hidden while you play and the hall props that
    // would stand inside the room are tucked away. Each room has its own colour, mural walls, carpet floor, props and lights.
    const ROOMS = [
      { c: ['#29E6FF', '#FF3FA4'], props: ['cab', 'cab', 'speaker'], disco: 0 },
      { c: ['#FF3FA4', '#FFE14A'], props: ['pinball', 'cab', 'pinball'], disco: 1 },
      { c: ['#FF2A4A', '#29E6FF'], props: ['cab', 'speaker', 'cab'], disco: 0 },
      { c: ['#B6FF3B', '#FF3FA4'], props: ['pinball', 'cab', 'claw'], disco: 1 },
      { c: ['#A35BFF', '#FFE14A'], props: ['sofa', 'jukebox', 'speaker'], disco: 3 },
      { c: ['#A35BFF', '#29E6FF'], props: ['cab', 'claw', 'cab'], disco: 0 },
      { c: ['#FFE14A', '#29E6FF'], props: ['pinball', 'cab', 'claw'], disco: 1 },
      { c: ['#29E6FF', '#B6FF3B'], props: ['speaker', 'cab', 'speaker'], disco: 0 },
      { c: ['#FFE14A', '#FF3FA4'], props: ['claw', 'prize', 'claw'], disco: 2 },
    ];
    const muralT = (c1, c2) =>
      GA.canvasT(
        512,
        256,
        (x, w, hh) => {
          x.fillStyle = '#140A2E';
          x.fillRect(0, 0, w, hh);
          const r = L.randomFrom(11);
          x.fillStyle = 'rgba(255,255,255,.04)';
          for (let i = 0; i < 8; i++) x.fillRect((i * w) / 8, 0, 3, hh);
          const glow = (c, wd) => {
            x.strokeStyle = c;
            x.lineWidth = wd;
            x.shadowColor = c;
            x.shadowBlur = 10;
          };
          for (let i = 0; i < 4; i++) {
            glow(i % 2 ? c2 : c1, 3.5);
            x.beginPath();
            const y0 = hh * (0.2 + 0.2 * i);
            for (let X = -10; X <= w + 10; X += 8) {
              const y = y0 + Math.sin((X / w) * Math.PI * 4 + i * 1.3) * 14;
              X < 0 ? x.moveTo(X, y) : x.lineTo(X, y);
            }
            x.stroke();
          }
          for (let i = 0; i < 9; i++) {
            const cx = r() * w,
              cy = r() * hh,
              s = 7 + r() * 12;
            glow([c1, c2, '#FFFFFF'][i % 3], 2.5);
            x.beginPath();
            for (let k = 0; k <= 10; k++) {
              const a = -Math.PI / 2 + (k * Math.PI) / 5,
                rr = k % 2 ? s * 0.45 : s;
              x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
            }
            x.stroke();
          }
          for (let i = 0; i < 5; i++) {
            const cx = r() * w,
              cy = r() * hh,
              s = 10 + r() * 10;
            glow(i % 2 ? c1 : c2, 2.5);
            x.beginPath();
            x.arc(cx, cy, s, 0, TAU);
            x.stroke();
            x.beginPath();
            x.ellipse(cx, cy, s * 1.9, s * 0.5, -0.35, 0, TAU);
            x.stroke();
          }
          x.shadowBlur = 0;
        },
        true,
      );
    const room = (h, g, X0, X1, Y0, Y1) => {
      const T = GA.T,
        ix = h.ix != null ? h.ix : Math.max(0, (GA.HD[NK] || []).indexOf(h)),
        R0 = ROOMS[ix % ROOMS.length],
        [c1, c2] = R0.c;
      const mS = 1.35,
        mF = 1.5,
        mB = 2.4,
        x0 = X0 - mS,
        x1 = X1 + mS,
        y0 = Y0 - mB,
        y1 = Y1 + mF,
        W = x1 - x0,
        D = y1 - y0,
        Hh = 2.9,
        cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2;
      const rg = new T.Group();
      rg.name = 'n3room';
      g.add(rg);
      N3.room = { x0, x1, y0, y1, g: rg };
      // carpet floor (the same blacklight carpet, a little darker)
      {
        const t2 = tex('n3carpetR', 256, 256, carpet, true).clone();
        t2.needsUpdate = true;
        t2.repeat.set(W / 0.9, D / 0.9);
        const fl = new T.Mesh(
          new T.PlaneGeometry(W, D),
          new T.MeshStandardMaterial({
            map: t2,
            roughness: 0.95,
            emissive: '#FFFFFF',
            emissiveMap: t2,
            emissiveIntensity: 0.22,
            polygonOffset: true,
            polygonOffsetFactor: 2,
            polygonOffsetUnits: 2,
          }),
        );
        fl.rotation.x = -Math.PI / 2;
        fl.position.set(cx, -0.084, -cy);
        rg.add(fl);
      }
      // walls with a blacklight mural, neon tubes along the bottom and the top, a doorway behind the tee
      const mt = muralT(c1, c2),
        wallM = len => {
          const t2 = mt.clone();
          t2.needsUpdate = true;
          t2.repeat.set(len / 3.2, 1);
          return new T.MeshStandardMaterial({
            map: t2,
            emissive: '#FFFFFF',
            emissiveMap: t2,
            emissiveIntensity: 0.55,
            roughness: 0.9,
            side: T.DoubleSide,
          });
        };
      const tube = (len, col, y, px, pz, ry) => {
        const m = new T.Mesh(new T.BoxGeometry(len, 0.045, 0.045), basic(col, 1));
        m.position.set(px, y, pz);
        m.rotation.y = ry;
        rg.add(m);
        const hl = new T.Mesh(new T.BoxGeometry(len, 0.16, 0.02), basic(col, 0.18, true));
        hl.position.copy(m.position);
        hl.rotation.y = ry;
        rg.add(hl);
      };
      const RW = [],
        wall = (ax, ay, bx, by, inward) => {
          const len = Math.hypot(bx - ax, by - ay);
          if (len < 0.05) return;
          const k0 = rg.children.length;
          const mx = (ax + bx) / 2,
            my = (ay + by) / 2,
            ry = Math.atan2(-(by - ay), bx - ax),
            m = new T.Mesh(new T.PlaneGeometry(len, Hh), wallM(len));
          m.position.set(mx, Hh / 2 - 0.09, -my);
          m.rotation.y = ry;
          rg.add(m);
          const ox = inward[0] * 0.03,
            oy = inward[1] * 0.03;
          tube(len, c1, 0.08, mx + ox, -(my + oy), ry);
          tube(len, c2, Hh - 0.2, mx + ox, -(my + oy), ry);
          const cap = new T.Mesh(new T.BoxGeometry(len + 0.12, 0.1, 0.14), GA.toon('#1B1430', ''));
          cap.position.set(mx, Hh - 0.06, -my);
          cap.rotation.y = ry;
          rg.add(cap);
          RW.push({
            objs: rg.children.slice(k0),
            p: new T.Vector3(mx, 1, -my),
            n: new T.Vector3(inward[0], 0, -inward[1]),
          });
        };
      const dw = 1.7,
        dh = 2.25,
        dcx = (h.tee[0] + cx) / 2;
      wall(x0, y1, x1, y1, [0, -1]);
      wall(x0, y0, x0, y1, [1, 0]);
      wall(x1, y0, x1, y1, [-1, 0]);
      wall(x0, y0, dcx - dw / 2, y0, [0, 1]);
      wall(dcx + dw / 2, y0, x1, y0, [0, 1]);
      {
        const m = new T.Mesh(new T.PlaneGeometry(dw, Hh - dh), wallM(dw));
        m.position.set(dcx, dh + (Hh - dh) / 2 - 0.09, -y0);
        rg.add(m);
        RW.push({ objs: [m], p: new T.Vector3(dcx, 1, -y0), n: new T.Vector3(0, 0, -1) });
        const pts = [
          [-dw / 2, 0],
          [-dw / 2, dh],
          [dw / 2, dh],
          [dw / 2, 0],
        ].map(([a, b]) => new T.Vector3(dcx + a, b - 0.09, -y0 + 0.04));
        const fr = new T.Mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0), 40, 0.03, 8),
          basic(c2, 1),
        );
        rg.add(fr);
      }
      {
        const wp = new T.Vector3(),
          wn = new T.Vector3(),
          cp = new T.Vector3();
        live(() => {
          const W2 = N3.W;
          if (!W2 || !W2.cam || !rg.parent) return;
          W2.cam.getWorldPosition(cp);
          for (const w of RW) {
            wp.copy(w.p);
            rg.localToWorld(wp);
            wn.copy(w.n).transformDirection(rg.matrixWorld);
            const vis = cp.clone().sub(wp).dot(wn) > -0.02;
            for (const o of w.objs) o.visible = vis;
          }
        });
      }
      // the hole's name in big neon on the far wall, and a jackpot meter beside it (lights up with the targets you hit)
      {
        const sg = sign(h.name.toUpperCase(), c1, Math.min(4.2, W * 0.7));
        sg.position.set(cx, Hh - 0.75, -(y1 - 0.06));
        rg.add(sg);
        N3.rings = [];
        const mx = x1 - 0.45;
        for (let i = 0; i < 12; i++) {
          const b = new T.Mesh(new T.BoxGeometry(0.32, 0.12, 0.03), basic(COLS[i % COLS.length], 0.12, true));
          b.position.set(mx, 0.55 + i * 0.16, -(y1 - 0.05));
          rg.add(b);
          N3.rings.push(b);
        }
        const lb = sign('JACKPOT', '#FFE14A', 1.2);
        lb.position.set(mx, 0.3, -(y1 - 0.08));
        rg.add(lb);
      }
      // props along the side walls (never in front of the door)
      const sideSpots = [];
      for (const sd of [-1, 1]) {
        const L3 = D - 4.4,
          n = Math.max(1, Math.floor(L3 / 1.5));
        for (let i = 0; i < n; i++) sideSpots.push([sd < 0 ? x0 + 0.4 : x1 - 0.4, y0 + 3.4 + ((i + 0.5) * L3) / n, sd]);
      }
      sideSpots.forEach(([x, y, sd], i) => {
        const nm2 = R0.props[i % R0.props.length],
          o = kp(NK, nm2);
        const s2 =
          nm2 === 'prize' ? 0.55 : nm2 === 'sofa' ? 0.9 : nm2 === 'claw' ? 0.95 : nm2 === 'pinball' ? 0.85 : 1.0;
        o.scale.setScalar(s2);
        o.position.set(x, -0.09, -y);
        o.rotation.y = sd < 0 ? -Math.PI / 2 : Math.PI / 2;
        if (nm2 === 'pinball') o.rotation.y += Math.PI;
        rg.add(o);
      });
      // corner speakers and a lit sign over the door inside
      for (const [x, y] of [
        [x0 + 0.4, y1 - 0.4],
        [x1 - 0.9, y1 - 0.4],
      ]) {
        const o = kp(NK, 'speaker');
        o.position.set(x, -0.09, -y);
        o.rotation.y = Math.PI;
        rg.add(o);
      }
      // lights: disco balls with coloured cones, plus spotlights from the top of the walls
      for (let i = 0; i < Math.max(1, R0.disco); i++) {
        const px = cx + (R0.disco > 1 ? (i / (R0.disco - 1) - 0.5) * W * 0.5 : 0),
          py = cy + (R0.disco > 2 ? (i % 2 ? 0.8 : -0.8) : 0),
          d = kp(NK, 'disco');
        d.scale.setScalar(0.55);
        d.position.set(px, Hh - 0.85, -py);
        rg.add(d);
        live((s, t) => {
          d.rotation.y = t * 0.6 + i;
        });
        for (let j = 0; j < 3; j++) {
          const c = COLS[(ix + i + j * 2) % COLS.length],
            cone = new T.Mesh(new T.ConeGeometry(0.55, 2.4, 20, 1, true), basic(c, 0.07, true));
          cone.material.side = T.DoubleSide;
          cone.position.y = -1.2;
          const pv = new T.Group();
          pv.position.set(px, Hh - 0.5, -py);
          pv.add(cone);
          rg.add(pv);
          N3.cones.push({ o: cone, c: new T.Color(c), op: 0.07, room: 1 });
          live((s, t) => {
            pv.rotation.set(0.5 * Math.sin(t * 0.8 + j * 2 + i), t * 0.3 + (j * TAU) / 3, 0.5 * Math.cos(t * 0.6 + j));
          });
        }
      }
      // keep only this room's cones in the light-show list
      N3.cones = N3.cones.filter(C => !C.room || (C.o.parent && C.o.parent.parent === rg));
      // the vault for the finale sits in the last room of the round, on the far wall
      const p = pub();
      if (p && p.course === NK && p.hi === p.n - 1) {
        const vx = x0 + Math.min(2.2, W * 0.3),
          vz = -(y1 - 0.45),
          v = kp(NK, 'vault');
        v.scale.setScalar(0.6);
        v.position.set(vx, -0.09, vz);
        rg.add(v);
        const door = kp(NK, 'vaultdoor');
        door.scale.setScalar(0.6);
        door.position.set(vx - 0.72, 0.76, vz + 0.27);
        rg.add(door);
        const gold = new T.Mesh(
          new T.CircleGeometry(0.72, 40),
          new T.MeshBasicMaterial({ color: '#FFC21A', fog: false }),
        );
        gold.position.set(vx, 0.76, vz - 0.1);
        rg.add(gold);
        const glow = new T.Sprite(
          new T.SpriteMaterial({
            map: GA.glowTex(),
            color: '#FFD23A',
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: T.AdditiveBlending,
            fog: false,
          }),
        );
        glow.scale.setScalar(4);
        glow.position.set(vx, 0.85, vz + 0.6);
        rg.add(glow);
        N3.vaultR = { door, x: vx, z: vz, glow, y: 0.85, k: 0.6 };
      } else N3.vaultR = null;
    };

    // Neon Nights: the set piece of each hole
    const decor = (h, g, played) => {
      const T = GA.T,
        N = h.name,
        fx = h.felt.flatMap(r => [r.x0, r.x1]),
        fy = h.felt.flatMap(r => [r.y0, r.y1]),
        X0 = Math.min(...fx),
        X1 = Math.max(...fx),
        Y0 = Math.min(...fy),
        Y1 = Math.max(...fy);
      const at = (x, y, l) => wpos(T, h, x, y, l || 0);
      const put = (name, x, y, s, ry, l) => {
        const o = kp(NK, name);
        o.scale.setScalar(s);
        o.position.copy(at(x, y, l));
        o.rotation.y = ry || 0;
        g.add(o);
        return o;
      };
      const S = played
        ? (N3.S = { h, targs: [], kicks: [], arches: [], maze: [], bulbs: [], bars: [] })
        : { targs: [], kicks: [], arches: [], maze: [], bulbs: [], bars: [] };
      // the hole's name in neon over the far end

      // glowing rollover targets
      (h.targ || []).forEach(([x, y], n) => {
        const c = COLS[n % COLS.length];
        put('target', x, y, 0.1, 0, 0.001);
        const gl = new T.Mesh(new T.CircleGeometry(0.085, 28), basic(c, 0.15, true));
        gl.rotation.x = -Math.PI / 2;
        gl.position.copy(at(x, y, 0.008));
        g.add(gl);
        const st = new T.Mesh(
          N3.starG ||
            (N3.starG = (() => {
              const sh = new T.Shape();
              for (let k = 0; k <= 10; k++) {
                const a = Math.PI / 2 + (k * Math.PI) / 5,
                  r = k % 2 ? 0.026 : 0.06;
                k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              }
              return new T.ShapeGeometry(sh);
            })()),
          basic(c, 0.35, true),
        );
        st.rotation.x = -Math.PI / 2;
        st.position.copy(at(x, y, 0.009));
        g.add(st);
        const T2 = { n, gl, st, c, lit: false, t: -9 };
        S.targs.push(T2);
        live((s, t) => {
          const a = t - T2.t;
          if (T2.lit) {
            gl.material.opacity = 0.55 + 0.2 * Math.sin(t * 5 + n);
            st.material.opacity = 1;
            const k = a < 0.5 ? 1 + Math.sin((a / 0.5) * Math.PI) * 0.8 : 1;
            st.scale.setScalar(k);
            gl.scale.setScalar(k);
          } else {
            gl.material.opacity = 0.14 + 0.12 * (Math.sin(t * 2.2 + n * 1.3) * 0.5 + 0.5);
            st.material.opacity = 0.55;
            st.scale.setScalar(1);
            gl.scale.setScalar(1);
          }
        });
      });
      // kickers
      (h.kick || []).forEach(([x, y, r], n) => {
        const o = put('kicker', x, y, r, n * 1.1, -0.004);
        const ring = new T.Mesh(new T.RingGeometry(r * 1.05, r * 1.6, 32), basic(COLS[n % 3], 0, true));
        ring.rotation.x = -Math.PI / 2;
        ring.position.copy(at(x, y, 0.01));
        g.add(ring);
        const K = { x, y, r, o, ring, t: -9 };
        S.kicks.push(K);
        live((s, t) => {
          const a = t - K.t,
            k = a < 0.35 ? 1 + Math.sin((a / 0.35) * Math.PI) * 0.22 : 1;
          o.scale.set(r * k, r * (2 - k), r * k);
          ring.material.opacity = a < 0.5 ? (1 - a / 0.5) * 0.9 : 0;
          ring.scale.setScalar(1 + Math.min(1, a / 0.5) * 0.6);
        });
      });
      // flippers, on the server's flipper clock
      (h.flips || []).forEach((F, n) => {
        const o = put('flipper', F.p[0], F.p[1], F.L, -F.a0, 0.001);
        const gw = new T.Mesh(new T.CircleGeometry(0.06, 20), basic('#FF3FA4', 0, true));
        gw.rotation.x = -Math.PI / 2;
        gw.position.copy(at(F.p[0], F.p[1], 0.012));
        g.add(gw);
        live((s, t) => {
          const [a, up] = flipAt(F, s);
          o.rotation.y = -a;
          gw.material.opacity = up * 0.8;
        });
      });
      // the disco turntable (spins on the server clock) with a disco ball over its centre post
      if (h.spin) {
        const q = h.spin,
          o = put('turntable', q.c[0], q.c[1], q.R, 0, -0.002);
        o.scale.y = q.R * 0.3;
        live(s => {
          o.rotation.y = q.w * s;
        });
        const d = put('disco', q.c[0], q.c[1], 0.55, 0, 0);
        d.position.y += 0.55;
        const pole = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.7, 6), basic('#C8CEDB', 1));
        pole.position.copy(at(q.c[0], q.c[1], 1.45));
        g.add(pole);
        live((s, t) => {
          d.rotation.y = t * 0.8;
        });
        if (played)
          for (let i = 0; i < 4; i++) {
            const c = new T.Mesh(new T.ConeGeometry(0.35, 1.2, 20, 1, true), basic(COLS[i], 0.1, true));
            c.material.side = T.DoubleSide;
            const pv = new T.Group();
            pv.position.copy(at(q.c[0], q.c[1], 1.05));
            c.position.y = -0.6;
            pv.add(c);
            g.add(pv);
            live((s, t) => {
              pv.rotation.set(
                0.55 * Math.sin(t * 0.9 + i * 1.6),
                t * 0.4 + (i * TAU) / 4,
                0.55 * Math.cos(t * 0.7 + i),
              );
            });
          }
      }
      // Light Tunnel: rings of light that chase down the lane and flare as the ball passes under
      if (N === 'Light Tunnel') {
        const F0 = h.felt[0],
          hw = (F0.x1 - F0.x0) / 2 + 0.06,
          cx = (F0.x0 + F0.x1) / 2,
          nR = Math.max(3, Math.floor((F0.y1 - 1.6) / 0.45));
        for (let i = 0; i < nR; i++) {
          const y = 1.0 + i * 0.45,
            c = COLS[i % COLS.length],
            pts = [];
          for (let k = 0; k <= 24; k++) {
            const a = (k / 24) * Math.PI;
            pts.push(new T.Vector3(Math.cos(a) * hw, Math.sin(a) * hw * 0.95, 0));
          }
          const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.018, 8), basic(c, 0.5, true));
          const p = at(cx, y, 0);
          m.position.copy(p);
          g.add(m);
          const hal = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.05, 8), basic(c, 0.12, true));
          hal.position.copy(p);
          g.add(hal);
          const A = { y, m, hal, i };
          S.arches.push(A);
          live((s, t) => {
            const ch = Math.max(0, Math.sin(t * 5 - i * 0.9)) ** 6,
              bb = N3.bp && N3.S && N3.S.h === h ? Math.exp(-((N3.bp[1] - y) ** 2) / 0.06) : 0;
            m.material.opacity = 0.35 + 0.4 * ch + bb * 0.6;
            hal.material.opacity = 0.08 + 0.25 * ch + bb * 0.5;
            hal.scale.setScalar(1 + bb * 0.12);
          });
        }
      }
      // Bank Shot: a pinball table sits inside the block you bank round
      if (N === 'Bank Shot') {
        const pb = put('pinball', 0, 2.9, 0.55, 0, -0.004);
        pb.position.y -= 0.01;
      }
      // Glow Maze: the walls glow only near your ball (played hole); the other greens show them lit
      if (N === 'Glow Maze' && played) {
        const segs = [];
        for (const L2 of h.loops || []) for (let i = 0; i < L2.length; i++) segs.push([L2[i], L2[(i + 1) % L2.length]]);
        for (const L2 of h.lines || []) for (let i = 0; i + 1 < L2.length; i++) segs.push([L2[i], L2[i + 1]]);
        g.traverse(o => {
          if (o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.geometry.parameters.height - 0.012) < 1e-4)
            o.visible = false;
        });
        segs.forEach(([a, b], i) => {
          const L3 = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = Math.max(1, Math.round(L3 / 0.25));
          for (let k = 0; k < n; k++) {
            const u0 = k / n,
              u1 = (k + 1) / n,
              x0 = a[0] + (b[0] - a[0]) * u0,
              y0 = a[1] + (b[1] - a[1]) * u0,
              x1 = a[0] + (b[0] - a[0]) * u1,
              y1 = a[1] + (b[1] - a[1]) * u1,
              mx = (x0 + x1) / 2,
              my = (y0 + y1) / 2;
            const m = new T.Mesh(
              new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0) + 0.01, 0.02, 0.03),
              basic(COLS[(i + 1) % COLS.length], 0.3, true),
            );
            m.position.copy(at(mx, my, 0.09));
            m.rotation.y = Math.atan2(y1 - y0, x1 - x0);
            g.add(m);
            S.maze.push({ m, x: mx, y: my });
          }
        });
      }
      // Jackpot: a ring of chasing bulbs round the cup and a big marquee
      if (N === 'Jackpot') {
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU,
            b = new T.Mesh(SPH(), basic(COLS[i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 1], 1));
          b.scale.setScalar(0.014);
          b.position.copy(at(h.cup[0] + Math.cos(a) * 0.17, h.cup[1] + Math.sin(a) * 0.17, 0.02));
          g.add(b);
          S.bulbs.push(b);
          live((s, t) => {
            const on = (Math.floor(t * 10) + i) % 4 === 0 || (N3.jackT && t - N3.jackT < 3);
            b.material.opacity = on ? 1 : 0.25;
            b.scale.setScalar(on ? 0.018 : 0.012);
          });
        }
        const mq = sign('JACKPOT', '#FFE14A', 2.6);
        mq.position.copy(at(h.cup[0], Y1 + 0.3, 1.9));
        g.add(mq);
        live((s, t) => {
          mq.material.opacity = 0.75 + 0.25 * Math.sin(t * 6);
        });
      }
      // Warp Zone: a light column over each portal mouth, same colour at its exit
      if (h.tele && h.tele.length > 1)
        h.tele.forEach((P, n) => {
          const c = [COLS[0], COLS[2], COLS[3]][n % 3];
          for (const [pt, ht] of [
            [P.a, 0.9],
            [P.b, 0.45],
          ]) {
            const col = new T.Mesh(
              new T.CylinderGeometry(P.r * 0.75, P.r * 0.9, ht, 20, 1, true),
              basic(c, 0.16, true),
            );
            col.material.side = T.DoubleSide;
            col.position.copy(at(pt[0], pt[1], ht / 2));
            g.add(col);
            live((s, t) => {
              col.material.opacity = 0.1 + 0.08 * Math.sin(t * 3 + n);
            });
          }
        });
      // Laser Grid: a red floor strip under each beam that glows while it is on
      if (N === 'Laser Grid')
        (h.gates || []).forEach(G => {
          const L2 = Math.hypot(G.b[0] - G.a[0], G.b[1] - G.a[1]),
            m = new T.Mesh(new T.PlaneGeometry(L2, 0.07), basic('#FF2A4A', 0.2, true));
          m.rotation.x = -Math.PI / 2;
          m.position.copy(at((G.a[0] + G.b[0]) / 2, (G.a[1] + G.b[1]) / 2, 0.006));
          g.add(m);
          live((s, t) => {
            const on = frac(s / G.per + (G.off || 0)) >= G.open,
              warn = !on && frac(s / G.per + (G.off || 0)) > G.open - 0.12;
            m.material.opacity = on ? 0.55 : warn ? 0.2 + 0.2 * Math.sin(t * 30) : 0.06;
          });
        });
      if (played) room(h, g, X0, X1, Y0, Y1);
    };
    {
      const d0 = GA.thDecor;
      GA.thDecor = (h, g) => {
        d0(h, g);
        if (!isN(h)) return;
        try {
          decor(h, g, !GA._p2st);
        } catch (e) {
          console.warn('neon decor', e);
        }
      };
    }
    {
      const s0 = GA.thStatics;
      GA.thStatics = (gr, k, lv) => {
        s0(gr, k, lv);
        if (k !== NK) return;
        const fh = GA.TH[NK].felt.slice(1).toLowerCase();
        (GA.ST[NK] || []).forEach(g =>
          g.traverse(o => {
            if (
              !o.isMesh ||
              o.geometry.type !== 'PlaneGeometry' ||
              !o.material ||
              o.material.map ||
              !o.material.color ||
              o.material.color.getHexString() !== fh
            )
              return;
            const pr = o.geometry.parameters,
              t2 = tex('n3carpetS', 256, 256, carpet, true).clone();
            t2.needsUpdate = true;
            t2.repeat.set(pr.width / 0.6, pr.height / 0.6);
            o.material = new GA.T.MeshStandardMaterial({
              map: t2,
              roughness: 0.95,
              emissive: '#FFFFFF',
              emissiveMap: t2,
              emissiveIntensity: 0.35,
            });
          }),
        );
      };
    }

    // Neon Nights: the arcade hall
    // the arcade hall round the holes
    const world = grp => {
      const T = GA.T,
        lv = grp.userData.live,
        B = GA.lay.box,
        CX = (B[0] + B[1]) / 2,
        CZ = (B[2] + B[3]) / 2,
        RX = Math.abs(B[1] - B[0]) / 2,
        RZ = Math.abs(B[3] - B[2]) / 2,
        W2 = RX + 7,
        D2 = RZ + 7,
        Hh = 7;
      const L0 = GA.thLive;
      GA.thLive = lv;
      const rnd = L.randomFrom(97);
      const put = (name, x, z, s, ry) => {
        const o = kp(NK, name);
        o.scale.setScalar(s);
        o.position.set(x, -0.09, z);
        o.rotation.y = ry || 0;
        grp.add(o);
        return o;
      };
      const clear = (x, z, r) =>
        grp.children
          .filter(
            o =>
              /^K_(cab|jukebox|speaker|sofa|stool|x)/.test(o.name) &&
              Math.hypot(o.position.x - x, o.position.z - z) < r,
          )
          .forEach(o => grp.remove(o));
      const backZ = CZ - D2,
        frontZ = CZ + D2;
      // fewer bar stools: the lone ones become claw machines and pinball tables (stools next to a sofa stay)
      {
        const sofas = grp.children.filter(o => /^K_sofa/.test(o.name));
        let ki = 0;
        grp.children
          .filter(o => /^K_stool/.test(o.name))
          .forEach(o => {
            if (sofas.some(q => Math.hypot(q.position.x - o.position.x, q.position.z - o.position.z) < 1.3)) return;
            const x = o.position.x,
              z = o.position.z;
            grp.remove(o);
            if (ki++ % 3 === 0 && GA.feltD(x, z, GA.HD[NK]) > 1.4 && GA.pathD(x, z) > 1.1) {
              const nm2 = ki % 2 ? 'claw' : 'pinball',
                q = put(nm2, x, z, nm2 === 'claw' ? 1.0 : 0.9, Math.atan2(CX - x, CZ - z));
              q.name = 'K_x' + nm2;
            }
          });
      }
      // open plazas between the holes for the two landmarks (biggest clearance near the middle, then another one well apart)
      const cand = [];
      for (let x = B[0] - 3; x <= B[1] + 3; x += 0.5)
        for (let z = Math.min(B[2], B[3]) - 3; z <= Math.max(B[2], B[3]) + 3; z += 0.5) {
          if (Math.hypot(x - CX, z - CZ) > 15) continue;
          cand.push([Math.min(GA.feltD(x, z, GA.HD[NK]), GA.pathD(x, z) + 0.8), x, z]);
        }
      cand.sort((a, b) => b[0] - a[0]);
      const spA = cand[0] || [3, CX, CZ],
        spB = cand.find(c => Math.hypot(c[1] - spA[1], c[2] - spA[2]) > 9) || [3, CX - RX * 0.5, backZ + 2];
      // the jackpot tower: its meter rings light up as targets are hit, the hall gets brighter with it
      {
        const x = spA[1],
          z = spA[2] - 0.4;
        clear(x, z, 4.2);
        const tw = put('tower', x, z, 1.05, 0);
        N3.tower = tw;
        for (let i = 0; i < 12; i++) {
          const r = new T.Mesh(new T.TorusGeometry(0.6, 0.07, 8, 32), basic(COLS[i % COLS.length], 0.12, true));
          r.rotation.x = Math.PI / 2;
          r.scale.setScalar(1.1);
          r.position.set(x, 2.8 + i * 0.24, z);
          grp.add(r);
          N3.rings.push(r);
        }
        const st = new T.Mesh(SPH(), basic('#FFE14A', 0.25, true));
        st.scale.setScalar(1.3);
        st.position.set(x, 6.6, z);
        grp.add(st);
        N3.star = st;
        const sg = sign('JACKPOT', '#FFE14A', 3.2);
        sg.position.set(x, 1.0, z + 1.8);
        grp.add(sg);
      }
      // the video wall (scoreboard) on the back wall
      {
        const x = spB[1],
          z = spB[2];
        clear(x, z, 4.4);
        put('vwall', x, z, 1.35, 0);
        const cv = document.createElement('canvas');
        cv.width = 1024;
        cv.height = 576;
        const t2 = new T.CanvasTexture(cv);
        t2.colorSpace = T.SRGBColorSpace;
        const scr = new T.Mesh(new T.PlaneGeometry(6.2, 3.5), new T.MeshBasicMaterial({ map: t2, fog: false }));
        scr.scale.setScalar(1.35);
        scr.position.set(x, 3.2 * 1.35 - 0.09, z + 0.13 * 1.35);
        grp.add(scr);
        N3.vw = { cv, t2, last: 0 };
      }
      // the vault (opens for the finale)
      {
        const x = CX + RX * 0.8 + 1.5,
          z = backZ + 0.55;
        clear(x, z, 2.6);
        put('vault', x, z, 1, 0);
        const door = kp(NK, 'vaultdoor');
        door.position.set(x - 1.2, 1.41, z + 0.45);
        grp.add(door);
        const gold = new T.Mesh(
          new T.CircleGeometry(1.2, 40),
          new T.MeshBasicMaterial({ color: '#FFC21A', fog: false }),
        );
        gold.position.set(x, 1.41, z - 0.3);
        grp.add(gold);
        const glow = new T.Sprite(
          new T.SpriteMaterial({
            map: GA.glowTex(),
            color: '#FFD23A',
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: T.AdditiveBlending,
            fog: false,
          }),
        );
        glow.scale.setScalar(7);
        glow.position.set(x, 1.5, z + 0.9);
        grp.add(glow);
        for (let i = 0; i < 40; i++) {
          const o = kp(NK, 'token');
          o.scale.setScalar(4);
          const a = rnd() * TAU,
            r = rnd() * 0.95;
          o.position.set(x + Math.cos(a) * r, 1.41 + Math.sin(a) * r * 0.9 - 0.2, z - 0.2 + rnd() * 0.3);
          o.rotation.set(rnd() * 3, rnd() * 3, 0);
          grp.add(o);
        }
        N3.vault = { door, x, z, glow };
      }
      // claw machines down the left wall, pinball tables down the right, the prize counter by the entrance
      for (let i = 0; i < 3; i++) {
        const x = CX - W2 + 1.25,
          z = CZ - RZ * 0.5 + i * 1.6;
        clear(x, z, 1.2);
        put('claw', x, z, 1.15, Math.PI / 2);
        const hd = kp(NK, 'clawhead');
        hd.scale.setScalar(1.15);
        grp.add(hd);
        const ph = rnd() * 9;
        lv.push({
          kind: 'fn',
          f: (s, t) => {
            const u = frac(t / 7 + ph),
              px = Math.sin(t * 0.7 + ph) * 0.3,
              pz = Math.cos(t * 0.5 + ph) * 0.3,
              dip = u > 0.7 ? Math.sin(((u - 0.7) / 0.3) * Math.PI) * 0.45 : 0;
            hd.position.set(x + pz * 1.15, -0.09 + 2.0 * 1.15 - dip * 1.15, z + px * 1.15);
          },
        });
      }
      for (let i = 0; i < 3; i++) {
        const x = CX + W2 - 1.4,
          z = CZ - RZ * 0.45 + i * 2.0;
        clear(x, z, 1.4);
        put('pinball', x, z, 1.1, -Math.PI / 2);
        const b = new T.Mesh(SPH(), new T.MeshStandardMaterial({ color: '#E8ECF4', metalness: 0.9, roughness: 0.2 }));
        b.scale.setScalar(0.035);
        grp.add(b);
        const ph = rnd() * 9;
        lv.push({
          kind: 'fn',
          f: (s, t) => {
            const a = t * 1.3 + ph,
              lx = Math.sin(a * 2.1) * 0.3,
              ly = Math.abs(Math.sin(a)) * 1.3 - 0.65;
            b.position.set(x - ly * 1.1, -0.09 + (0.98 + ly * 0.1) * 1.1, z + lx * 1.1);
          },
        });
      }
      {
        const x = CX - RX * 0.4,
          z = frontZ - 1.1;
        clear(x, z, 2.4);
        put('prize', x, z, 1, Math.PI);
        const sg = sign('PRIZES', '#29E6FF', 2.4);
        sg.position.set(x, 2.45, z - 0.35);
        grp.add(sg);
      }
      {
        const sg = sign('GALAXY ARCADE', '#FF3FA4', 9);
        sg.position.set(CX, 5.6, frontZ - 0.2);
        grp.add(sg);
        N3.marquee = sg;
        const starDots = sign('GALAXY ARCADE', '#29E6FF', 8);
        starDots.position.set(CX + RX * 0.12, 5.75, backZ + 0.5);
        grp.add(starDots);
      }
      // laser rigs on the ceiling (more of them switch on as the round goes)
      for (let i = 0; i < 10; i++) {
        const piv = new T.Group();
        piv.position.set(CX + (i / 9 - 0.5) * W2 * 1.6, Hh - 0.5, CZ + (i % 2 ? -1 : 1) * D2 * 0.55);
        grp.add(piv);
        const c = COLS[i % COLS.length];
        const bm = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 14, 6, 1, true), basic(c, 0.55, true));
        bm.position.y = -7;
        piv.add(bm);
        const hl = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 14, 8, 1, true), basic(c, 0.12, true));
        hl.position.y = -7;
        piv.add(hl);
        const box = new T.Mesh(new T.BoxGeometry(0.3, 0.2, 0.3), GA.toon('#2A2240', ''));
        piv.add(box);
        const ph = rnd() * 9,
          sp = 0.4 + rnd() * 0.5;
        N3.beams.push({ piv, bm, hl, i, c });
        lv.push({
          kind: 'fn',
          f: (s, t) => {
            piv.rotation.set(0.75 * Math.sin(t * sp + ph), 0, 0.75 * Math.cos(t * sp * 1.3 + ph));
          },
        });
      }
      // the hall's spotlight cones (golfthemes) follow the light-show level
      grp.traverse(o => {
        if (o.isMesh && o.geometry.type === 'ConeGeometry' && o.material && o.material.blending === T.AdditiveBlending)
          N3.cones.push({ o, c: o.material.color.clone(), op: o.material.opacity });
      });
      GA.thLive = L0;
    };
    {
      const w0 = GA.thWorld;
      GA.thWorld = (scene, k) => {
        const had = !!GA.X.sc[k],
          grp = w0(scene, k);
        if (k === NK && !had) {
          try {
            world(grp);
          } catch (e) {
            console.warn('neon world', e);
          }
        }
        return grp;
      };
    }

    // Neon Nights: lights the targets a ball rolls over
    // events from the roll (sounds and flashes)
    const nearest = (arr, p) => {
      let b = null,
        d = 1e9;
      for (const o of arr) {
        const dd = Math.hypot(o.x - p[0], o.y - p[1]);
        if (dd < d) {
          d = dd;
          b = o;
        }
      }
      return b;
    };
    const banner = (txt, col, sub) => {
      N3.msg = { txt, col, sub, t: performance.now() };
    };
    {
      const e0 = GA.p2Ev;
      GA.p2Ev = e => {
        if (e0 && e0(e)) return true;
        const W = N3.W,
          S = N3.S;
        if (!W || !S || !isN(W.h)) return false;
        const h = W.h,
          T = GA.T,
          t = performance.now() / 1000;
        if (e.t === 'kick') {
          const K = N3.bp && nearest(S.kicks, N3.bp);
          if (K) {
            K.t = t;
            burst(wpos(T, h, K.x, K.y, 0.1), 10, ['#FFE14A', '#FF3FA4', '#29E6FF'], 1.1, 0.45, 0.01);
          }
          kickS();
          N3.meter += 0.25;
          N3.vwMsg = { txt: 'KICK!', t };
          return true;
        }
        if (e.t === 'flip') {
          flipS();
          N3.shake = 0.02;
          return true;
        }
        if (e.t === 'targ') {
          const T2 = S.targs.find(o => o.n === e.n);
          if (T2 && !T2.lit) {
            T2.lit = true;
            T2.t = t;
            const [x, y] = h.targ[e.n];
            burst(wpos(T, h, x, y, 0.03), 16, [T2.c, '#FFFFFF'], 1.2, 0.6, 0.012, { up: 0.9 });
          }
          N3.meter += 1;
          const all = S.targs.every(o => o.lit);
          if (all) {
            ding(4);
            banner('ALL LIT!', '#B6FF3B', 'Sink it for 1 stroke off');
            N3.vwMsg = { txt: 'ALL LIT!', t };
          } else {
            ding(2);
            N3.vwMsg = { txt: 'TARGET!', t };
          }
          return true;
        }
        if (e.t === 'tele') {
          warpS();
          for (const pt of [e.a, e.b]) {
            const p = wpos(T, h, pt[0], pt[1], 0.05);
            burst(p, 18, ['#A35BFF', '#29E6FF', '#FF3FA4'], 1.0, 0.5, 0.012, { sph: 1, g: 0 });
            const rg = new T.Mesh(new T.RingGeometry(0.05, 0.09, 32), basic('#FFFFFF', 0.9, true));
            rg.rotation.x = -Math.PI / 2;
            rg.position.copy(p);
            fxAdd(rg, { grow: 7, life: 0.5 });
          }
          return true;
        }
        if (
          e.t === 'wall' &&
          (h.name === 'Bank Shot' || h.name === 'Glow Maze' || h.name === 'Pinball Alley') &&
          N3.bp
        ) {
          const p = wpos(T, h, N3.bp[0], N3.bp[1], 0.09);
          const fl = new T.Mesh(SPH(), basic(COLS[Math.floor(Math.random() * COLS.length)], 0.8, true));
          fl.scale.setScalar(0.06);
          fl.position.copy(p);
          fxAdd(fl, { grow: 5, life: 0.35 });
          tone(660 + Math.random() * 300, 500, 0.07, 'triangle', 0.06);
        }
        if (e.t === 'lip') {
          const p = wpos(T, h, h.cup[0], h.cup[1], 0.01),
            rg = new T.Mesh(new T.RingGeometry(0.05, 0.07, 32), basic('#FFFFFF', 0.9, true));
          rg.rotation.x = -Math.PI / 2;
          rg.position.copy(p);
          fxAdd(rg, { grow: 6, life: 0.5 });
        }
        return false;
      };
    }

    // Neon Nights: the target card and the video wall
    // overlay: title card and the jackpot panel
    const css = () => {
      if (document.getElementById('n3css')) return;
      const st = document.createElement('style');
      st.id = 'n3css';
      st.textContent = `
    .n3ttl {
      position: absolute;
      left: 0;
      right: 0;
      top: 14%;
      text-align: center;
      pointer-events: none;
      z-index: 5;
    }
    .n3ttl b {
      display: block;
      font:
        900 130px/1 "Lilita One",
        system-ui;
      letter-spacing: 6px;
      color: #fff;
    }
    .n3ttl b i {
      font-style: normal;
      opacity: 0.08;
      text-shadow:
        0 0 8px #ff3fa4,
        0 0 22px #ff3fa4,
        0 0 46px #ff3fa4,
        0 0 80px #ff3fa4;
    }
    .n3ttl b i.c {
      text-shadow:
        0 0 8px #29e6ff,
        0 0 22px #29e6ff,
        0 0 46px #29e6ff,
        0 0 80px #29e6ff;
    }
    .n3ttl span {
      display: inline-block;
      margin-top: 18px;
      padding: 10px 34px;
      border-radius: 40px;
      background: rgba(20, 10, 40, 0.8);
      border: 4px solid #29e6ff;
      box-shadow: 0 0 22px #29e6ff;
      font:
        900 40px/1.1 "Lilita One",
        system-ui;
      color: #ffc1da;
    }
    .n3pan {
      position: absolute;
      right: 26px;
      bottom: 26px;
      min-width: 330px;
      padding: 14px 18px 12px;
      border-radius: 18px;
      background: rgba(18, 10, 40, 0.88);
      border: 4px solid #ff3fa4;
      box-shadow:
        0 0 20px rgba(255, 63, 164, 0.7),
        inset 0 0 18px rgba(41, 230, 255, 0.25);
      font-family: "Lilita One", system-ui;
      color: #fff;
      z-index: 4;
    }
    @media (max-width: 1700px) {
      html:not(.g3d) .n3pan {
        bottom: 150px;
      }
    }
    @media (max-width: 1700px) {
      html:not(.g3d) .n3pan {
        zoom: 0.82;
        bottom: 180px;
      }
    }
    @media (max-width: 1400px) {
      html:not(.g3d) .n3pan {
        zoom: 0.68;
        bottom: 200px;
      }
    }
    @media (max-width: 1100px) {
      html:not(.g3d) .n3pan {
        zoom: 0.52;
        bottom: 230px;
      }
    } /* the card keeps its share of a smaller screen */
    .n3pan h4 {
      margin: 0 0 6px;
      font-size: 26px;
      letter-spacing: 2px;
      text-align: center;
      color: #ffc1da;
      text-shadow: 0 0 10px #ffb000;
    }
    .n3pan .tg {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin: 4px 0 10px;
      font-size: 15px;
      color: #b9a8ff;
    }
    .n3pan .tg em {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid #5a4a8c;
      display: grid;
      place-items: center;
      font-style: normal;
      font-size: 18px;
      color: #5a4a8c;
    }
    .n3pan .tg em.on {
      border-color: #fff;
      color: #fff;
      background: var(--c);
      box-shadow: 0 0 14px var(--c);
    }
    .n3pan .who {
      text-align: center;
      font-size: 20px;
      margin-bottom: 6px;
    }
    .n3pan .g {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      justify-content: center;
      font-size: 20px;
      color: #dcd3ff;
    }
    .n3ban {
      position: absolute;
      left: 0;
      right: 0;
      top: 13%;
      text-align: center;
      pointer-events: none;
      z-index: 6;
    }
    .n3ban b {
      display: block;
      font:
        900 110px/1 "Lilita One",
        system-ui;
      color: #fff;
    }
    .n3ban span {
      display: inline-block;
      margin-top: 10px;
      font:
        900 40px/1 "Lilita One",
        system-ui;
      color: #ffc1da;
      text-shadow: 0 0 12px #ff8a2a;
    }
  `;
      document.head.appendChild(st);
    };
    const overlay = (W, p, f) => {
      const root = W.cv && W.cv.parentNode;
      if (!root) return;
      css();
      const on = p && p.course === NK && p.phase !== 'setup' && !p.over && isN(W.h);
      if (on && p.hi === 0 && N3.ttlG !== (p.gid || p.t0)) {
        N3.ttlG = p.gid || p.t0;
        N3.swoop = performance.now();
        N3.meter = 0;
        N3.jk = {};
        const ttl = document.createElement('div');
        ttl.className = 'n3ttl';
        ttl.innerHTML =
          '<b>' +
          'NEON NIGHTS'
            .split('')
            .map((c, i) => `<i class="${i > 4 ? 'c' : ''}">${c === ' ' ? '&nbsp;' : c}</i>`)
            .join('') +
          '</b><span>After Hours at the Galaxy Arcade</span>';
        root.appendChild(ttl);
      }
      {
        const ttl = root.querySelector('.n3ttl');
        if (ttl) {
          const a = (performance.now() - (N3.swoop || 0)) / 1000;
          if (!on || p.phase === 'roll' || a > 4.2) ttl.remove();
          else {
            const out = 1 - sstep(3.6, 4.2, a);
            ttl.querySelectorAll('i').forEach((el, i) => {
              const on1 = a > 0.15 + i * 0.11,
                fl = a < 0.15 + i * 0.11 + 0.25 ? (Math.sin(a * 70 + i) > 0 ? 1 : 0.2) : 1;
              el.style.opacity = (on1 ? fl : 0.08) * out;
            });
            const sp = ttl.querySelector('span');
            sp.style.opacity = sstep(1.3, 1.7, a) * out;
            sp.style.transform = `scale(${0.8 + 0.2 * sstep(1.3, 1.7, a)})`;
          }
        }
      }
      {
        let bn = root.querySelector('.n3ban');
        const M = N3.msg,
          a = M ? (performance.now() - M.t) / 1000 : 9;
        if (!on || a > 2.6) {
          if (bn) bn.remove();
        } else {
          if (!bn) {
            bn = document.createElement('div');
            bn.className = 'n3ban';
            root.appendChild(bn);
          }
          if (bn.dataset.k !== M.txt + M.t) {
            bn.dataset.k = M.txt + M.t;
            bn.innerHTML = `<b style="text-shadow:0 0 10px ${M.col},0 0 30px ${M.col},0 0 70px ${M.col}">${M.txt}</b>${M.sub ? `<span>${M.sub}</span>` : ''}`;
          }
          const sc = a < 0.25 ? 0.5 + 2 * a * 1.1 : 1 + 0.03 * Math.sin(a * 12);
          bn.style.opacity = Math.min(1, a / 0.15) * (1 - sstep(2.1, 2.6, a));
          bn.style.transform = `scale(${Math.min(1.1, sc)})`;
        }
      }
      let pn = root.querySelector('.n3pan');
      const showP = on && (p.phase === 'aim' || p.phase === 'roll' || p.phase === 'hole');
      if (!showP) {
        if (pn) pn.remove();
        return;
      }
      const h = W.h,
        s = f ? f.sh.s : p.P[p.cur],
        lit = N3.S ? N3.S.targs.filter(o => o.lit).map(o => o.n) : [],
        key = s + '|' + lit.join(',') + '|' + JSON.stringify(N3.jk || {}) + '|' + p.hi;
      if (pn && pn.dataset.k === key) return;
      if (!pn) {
        pn = document.createElement('div');
        pn.className = 'n3pan';
        root.appendChild(pn);
      }
      pn.dataset.k = key;
      pn.innerHTML = `<h4>JACKPOT TARGETS</h4><div class="who">${pname(s)}</div><div class="tg">${(h.targ || []).map((_, n) => `<em class="${lit.includes(n) ? 'on' : ''}" style="--c:${COLS[n % COLS.length]}">★</em>`).join('')}</div><div class="g">${p.P.map(q => `<span>${pname(q)} ★${(N3.jk || {})[q] || 0}</span>`).join('')}</div>`;
    };
    // the video wall
    const drawWall = (p, h, now) => {
      const V = N3.vw;
      if (!V || now - V.last < 200) return;
      V.last = now;
      const x = V.cv.getContext('2d'),
        w = 1024,
        hh = 576;
      const g = x.createLinearGradient(0, 0, 0, hh);
      g.addColorStop(0, '#1B0F3A');
      g.addColorStop(1, '#09061A');
      x.fillStyle = g;
      x.fillRect(0, 0, w, hh);
      x.strokeStyle = 'rgba(163,91,255,.35)';
      x.lineWidth = 2;
      for (let i = 0; i <= 16; i++) {
        x.beginPath();
        x.moveTo(i * 64, hh * 0.55);
        x.lineTo(w / 2 + (i * 64 - w / 2) * 2.4, hh);
        x.stroke();
      }
      for (let k = 0; k < 6; k++) {
        const y = hh * 0.55 + hh * 0.45 * Math.pow(k / 6 + ((now / 4000) % (1 / 6)), 1.8);
        x.beginPath();
        x.moveTo(0, y);
        x.lineTo(w, y);
        x.stroke();
      }
      const txt = (s2, X, Y, sz, col, al) => {
        x.font = `900 ${sz}px Lilita One, system-ui`;
        x.textAlign = al || 'center';
        x.textBaseline = 'middle';
        x.shadowColor = col;
        x.shadowBlur = 24;
        x.fillStyle = col;
        x.fillText(s2, X, Y);
        x.shadowBlur = 0;
        x.fillStyle = '#FFFFFF';
        x.globalAlpha = 0.85;
        x.fillText(s2, X, Y);
        x.globalAlpha = 1;
      };
      const M = N3.vwMsg,
        ma = M ? now / 1000 - M.t : 9;
      if (N3.finT) {
        txt('JACKPOT!', w / 2, 220, 190, '#FFE14A');
        txt('THE VAULT IS OPEN', w / 2, 380, 64, '#FF3FA4');
      } else if (ma < 1.6) {
        txt(M.txt, w / 2, 260, 200, ['#FF3FA4', '#29E6FF', '#B6FF3B', '#FFE14A'][Math.floor(now / 150) % 4]);
      } else if (p && h) {
        const s = p.P[p.cur];
        txt('HOLE ' + (p.hi + 1), w / 2, 70, 56, '#29E6FF');
        txt(h.name.toUpperCase(), w / 2, 160, 104, '#FF3FA4');
        txt('PAR ' + h.par, w / 2, 250, 48, '#FFE14A');
        p.P.slice(0, 4).forEach((q, i) => {
          const y = 330 + i * 56,
            sc = (p.scores || {})[q] || 0;
          txt(pname(q), 300, y, 46, q === s ? '#B6FF3B' : '#DCD3FF', 'left');
          txt(String(sc), 724, y, 46, q === s ? '#B6FF3B' : '#DCD3FF', 'right');
        });
      }
      V.t2.needsUpdate = true;
    };

    {
      // Neon Nights: what happens each frame
      // every frame
      const fr0 = GA.p2Frame;
      GA.p2Frame = (W, f, bp, now, t, dt) => {
        if (fr0) fr0(W, f, bp, now, t, dt);
        N3.W = W;
        const h = W.h,
          p = pub();
        for (let i = N3.fx.length - 1; i >= 0; i--) {
          const F = N3.fx[i];
          F.age += dt;
          const u = F.age / F.life;
          if (u >= 1) {
            W.scene.remove(F.o);
            if (F.o.material && F.o.material.dispose && !F.o.isGroup) F.o.material.dispose();
            N3.fx.splice(i, 1);
            continue;
          }
          F.v.y -= F.g * dt;
          if (F.drag) F.v.multiplyScalar(Math.max(0, 1 - F.drag * dt));
          F.o.position.addScaledVector(F.v, dt);
          if (F.floor != null && F.o.position.y < F.floor) {
            F.o.position.y = F.floor;
            F.v.y *= -0.3;
          }
          if (F.spin) {
            F.o.rotation.x += F.spin * dt;
            F.o.rotation.y += F.spin * 0.7 * dt;
          }
          if (F.grow) F.o.scale.setScalar(F.s0 * (1 + F.grow * u));
          if (F.o.material && F.o.material.opacity != null)
            F.o.material.opacity = Math.min(F.o.material.opacity, 1 - u * u);
        }
        // the land level: the light show builds hole by hole, gold for the finale
        const fin = p && p.course === NK && p.hi === p.n - 1 && (p.phase === 'card' || p.phase === 'end') && isN(h);
        if (p && p.course === NK) {
          const lvl = p.n > 1 ? p.hi / (p.n - 1) : 0,
            met = Math.min(1, N3.meter / 24),
            gold = fin ? 1 : 0;
          N3.cones.forEach((C, i) => {
            C.o.material.opacity = C.op * (0.5 + 1.3 * lvl + 0.6 * met) * (1 + 0.3 * Math.sin(t * 4 + i));
            C.o.material.color.copy(C.c).lerp(N3.goldC || (N3.goldC = new GA.T.Color('#FFC21A')), gold);
          });
          N3.beams.forEach(B2 => {
            const on = B2.i < 2 + Math.round(lvl * 8) || gold;
            B2.piv.visible = on;
            if (on) {
              B2.bm.material.color.set(gold ? '#FFD23A' : B2.c);
              B2.hl.material.opacity = 0.08 + 0.08 * Math.sin(t * 7 + B2.i);
            }
          });
          const lit = Math.round(met * N3.rings.length);
          N3.rings.forEach((r, i) => {
            r.material.opacity = gold
              ? 0.6 + 0.4 * Math.sin(t * 8 - i)
              : i < lit
                ? 0.75 + 0.25 * Math.sin(t * 6 - i * 0.7)
                : 0.1;
            r.material.color.set(gold ? '#FFD23A' : COLS[i % COLS.length]);
          });
          if (N3.star) {
            const k = N3.jackT ? Math.max(0, 1 - (t - N3.jackT) / 2) : 0;
            N3.star.material.opacity = 0.2 + met * 0.3 + k * 0.6 + gold * 0.5;
            N3.star.scale.setScalar(1.3 + k * 1.5 + gold * 0.6);
          }
          drawWall(p, h, now);
        }
        if (!isN(h) || !N3.S || N3.S.h !== h) {
          if (!isN(h) && N3.hidden && N3.hidden.length) {
            N3.hidden.forEach(o => {
              o.visible = true;
            });
            N3.hidden = [];
          }
          overlay(W, p, f);
          return;
        }
        const S = N3.S,
          T = W.T;
        N3.bp = bp;
        if (N3.room && N3.room.g.parent && !N3.room.hid) {
          const Rm = N3.room;
          Rm.hid = 1;
          (N3.hidden || []).forEach(o => {
            o.visible = true;
          });
          N3.hidden = [];
          (GA.ST[NK] || []).forEach(g2 => {
            if (g2.visible) {
              g2.visible = false;
              N3.hidden.push(g2);
            }
          });
          const grp = GA.X.sc[NK],
            v = new T.Vector3();
          if (grp)
            grp.children.forEach(o => {
              if (!o.visible || (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry')) return;
              o.getWorldPosition(v);
              Rm.g.worldToLocal(v);
              const gx = v.x,
                gy = -v.z;
              if (gx > Rm.x0 - 0.6 && gx < Rm.x1 + 0.6 && gy > Rm.y0 - 0.6 && gy < Rm.y1 + 0.6) {
                o.visible = false;
                N3.hidden.push(o);
              }
            });
        }
        if (f !== N3.roll) {
          N3.roll = f;
          N3.sunkFx = false;
        }
        // targets: lit for the player at the ball (the server's list; a roll's targets light as the ball gets there)
        {
          const s = f ? f.sh.s : p && p.P[p.cur],
            lit = new Set(((p && p.lit) || {})[s] || []),
            pend = new Set(f ? f.sh.ev.filter(e => e.t === 'targ' && !e.done).map(e => e.n) : []);
          for (const T2 of S.targs) T2.lit = lit.has(T2.n) && !pend.has(T2.n);
        }
        // the ball glows in its player's colour and leaves a light trail
        if (!W.ball.userData.n3g) {
          // a round pool of light on the floor under the ball: it was a standing card five steps wide, cut off in a hard line where it met the floor
          const pg = new T.PlaneGeometry(1.5, 1.5);
          pg.rotateX(-Math.PI / 2);
          const gl = new T.Mesh(
            pg,
            new T.MeshBasicMaterial({
              map: GA.glowTex(),
              color: '#FFFFFF',
              transparent: true,
              depthWrite: false,
              blending: T.AdditiveBlending,
              opacity: 0.75,
              polygonOffset: true,
              polygonOffsetFactor: -4,
              polygonOffsetUnits: -4,
            }),
          );
          gl.renderOrder = 3;
          W.ball.parent.add(gl);
          W.ball.userData.n3g = gl;
        }
        {
          const gl = W.ball.userData.n3g;
          gl.visible = W.ball.visible;
          gl.position.copy(W.ball.position);
          gl.position.y -= 0.02;
          gl.material.color
            .copy(W.ballTC || W.ball.material.color)
            .lerp(N3.wh || (N3.wh = new T.Color('#ffffff')), 0.3);
          if (f && W.ball.visible && (!N3.trT || t - N3.trT > 0.025)) {
            N3.trT = t;
            const m = new T.Mesh(SPH(), basic((W.ballTC || W.ball.material.color).clone(), 0.7, true));
            m.scale.setScalar(0.016);
            m.position.copy(W.ball.position);
            fxAdd(m, { life: 0.45, grow: -0.6 });
          }
        }
        // Glow Maze: walls near the ball light up
        if (S.maze.length && bp)
          for (const M of S.maze) {
            const d2 = (M.x - bp[0]) ** 2 + (M.y - bp[1]) ** 2;
            M.m.material.opacity = 0.3 + 0.7 * Math.exp(-d2 / 0.35);
          }
        // sink: chime + sparkles; a jackpot sink rains tokens from the tower and takes a stroke off; a hole in one = jackpot show
        if (f && f.pop && !N3.sunkFx) {
          N3.sunkFx = true;
          const cp = wpos(T, h, h.cup[0], h.cup[1], 0.05);
          burst(cp, 26, ['#FF3FA4', '#29E6FF', '#FFE14A', '#FFFFFF'], 1.6, 0.9, 0.014, { g: 2.2, up: 0.9 });
          ding(3);
          if (f.sh.jack) {
            N3.jackT = t;
            N3.jk = N3.jk || {};
            N3.jk[f.sh.s] = (N3.jk[f.sh.s] || 0) + 1;
            N3.meter += 3;
            setTimeout(fanfare, 250);
            banner('JACKPOT!', '#FFE14A', f.sh.bonus ? '1 stroke off' : 'Every target lit');
            tokens(cp.clone().add(new T.Vector3(0, 0.1, 0)), 26, 1.8, new T.Vector3(0, 1.4, 0));
            confetti(cp, 50, 1.4);
            N3.vwMsg = { txt: 'JACKPOT!', t };
          }
          if (f.sh.n === 1) {
            N3.aceT = t;
            N3.aceN = 0;
            N3.vwMsg = { txt: 'HOLE IN ONE!', t };
          }
        }
        if (N3.aceT != null) {
          const a = t - N3.aceT;
          if (N3.aceN < 6 && a > N3.aceN * 0.35) {
            const q = wpos(
              T,
              h,
              h.cup[0] + (Math.random() - 0.5) * 1.0,
              h.cup[1] + 0.2 + Math.random() * 0.6,
              0.4 + Math.random() * 0.5,
            );
            burst(q, 36, [COLS[N3.aceN % 6], '#FFFFFF'], 1.0, 1.2, 0.012, { sph: 1, g: 1, drag: 1.2 });
            confetti(q, 14, 0.8);
            pop();
            N3.aceN++;
          }
          if (a > 4) N3.aceT = null;
        }
        // arrival: on hole 1 the camera glides in from the entrance under the GALAXY ARCADE sign
        if (p && p.hi === 0 && N3.swoop && N3.marquee) {
          const a = (now - N3.swoop) / 3200;
          if (a < 1) {
            const e = ez(Math.max(0, a)),
              [cx, cy] = W.center,
              end = W.camP.clone(),
              st = N3.room
                ? N3.room.g.localToWorld(
                    new T.Vector3((h.tee[0] + (N3.room.x0 + N3.room.x1) / 2) / 2, 1.3, -(N3.room.y0 - 3.2)),
                  )
                : N3.marquee.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, -2.6, -1.5));
            W.cam.position.lerpVectors(st, end, e);
            const lk = new T.Vector3(cx, 0.5, -cy).lerp(W.camL, e);
            W.cam.lookAt(lk);
          }
        }
        // finale: camera to the vault, the door swings open, tokens pour out, confetti cannons, every light turns gold
        if (fin && (N3.vaultR || N3.vault)) {
          const V = N3.vaultR || N3.vault,
            vp = V.door.parent.localToWorld(new T.Vector3(V.x, V.y || 1.5, V.z)),
            [cx, cy] = W.center;
          N3.finT = N3.finT || t;
          const a = t - N3.finT;
          const dir = new T.Vector3(cx - vp.x, 0, -cy - vp.z).normalize(),
            cp = vp
              .clone()
              .addScaledVector(dir, V.k ? 4.2 : 7.5)
              .add(new T.Vector3(0, V.k ? 0.9 : 1.6, 0)),
            lk = vp.clone();
          if (a < 0.05 || !N3.finP) {
            N3.finP = W.camP.clone();
            N3.finL = W.camL.clone();
          }
          const kk = Math.min(1, dt * 1.6);
          N3.finP.lerp(cp, kk);
          N3.finL.lerp(lk, kk);
          W.cam.position.copy(N3.finP);
          W.cam.lookAt(N3.finL);
          V.door.rotation.y = -1.9 * sstep(0.8, 2.6, a);
          V.glow.material.opacity = sstep(1.2, 2.8, a) * (0.75 + 0.25 * Math.sin(t * 5));
          if (a > 2.2 && (!N3.nextTk || t > N3.nextTk)) {
            N3.nextTk = t + 0.12;
            const mouth = vp.clone().add(new T.Vector3(0, -0.1, 0.5 * (V.k || 1)));
            tokens(mouth, 4, 2.2 * (V.k ? 0.7 : 1), new T.Vector3(dir.x * 0.8, 0.6, dir.z * 0.8 + 0.5));
          }
          if (a > 2.6 && (!N3.nextCf || t > N3.nextCf)) {
            N3.nextCf = t + 0.9 + Math.random() * 0.5;
            for (const sd of [-1, 1]) {
              const q = vp.clone().add(new T.Vector3(sd * 2.6 * (V.k || 1), -1.2 * (V.k || 1), 0.8));
              confetti(q, 40, 2.2 * (V.k || 1));
              boomS();
            }
          }
          if (a > 1 && (!N3.nextFw || t > N3.nextFw)) {
            N3.nextFw = t + 0.5 + Math.random() * 0.4;
            burst(
              vp
                .clone()
                .add(
                  new T.Vector3((Math.random() - 0.5) * 6 * (V.k || 1), (2 + Math.random() * 2.5) * (V.k ? 0.5 : 1), 1),
                ),
              40,
              [
                ['#FFD23A', '#FFF3B0'],
                ['#FF3FA4', '#FFE14A'],
                ['#29E6FF', '#FFFFFF'],
              ][Math.floor(Math.random() * 3)],
              2.4,
              1.4,
              0.035,
              { sph: 1, g: 1.2, drag: 1.2 },
            );
          }
        } else {
          N3.finT = 0;
          N3.finP = null;
          for (const V of [N3.vault, N3.vaultR])
            if (V) {
              V.door.rotation.y = 0;
              V.glow.material.opacity = 0;
            }
        }
        // keep the camera inside the room, clear of the props along the side walls and behind the doorway
        if (
          N3.room &&
          N3.room.g.parent &&
          W.mode !== 'card' &&
          !(N3.finT > 0) &&
          !(N3.swoop && now - N3.swoop < 3300)
        ) {
          const R = N3.room,
            q = R.g.worldToLocal(W.cam.position.clone()),
            y = -q.z,
            inX = q.x > R.x0 - 0.2 && q.x < R.x1 + 0.2 && y > R.y0 - 0.5 && y < R.y1 + 0.2;
          if (inX) {
            const x2 = Math.max(R.x0 + 1.05, Math.min(R.x1 - 1.05, q.x)),
              y2 = Math.max(R.y0 + 0.35, Math.min(R.y1 - 0.6, y));
            if (x2 !== q.x || y2 !== y) {
              q.x = x2;
              q.z = -y2;
              W.cam.position.copy(R.g.localToWorld(q));
              if (W.camL) W.cam.lookAt(W.camL);
            }
          }
        }
        if (N3.shake > 0) {
          W.cam.position.x += (Math.random() - 0.5) * N3.shake;
          W.cam.position.y += (Math.random() - 0.5) * N3.shake;
          N3.shake = Math.max(0, N3.shake - dt * 0.3);
        }
        overlay(W, p, f);
      };
    }
    // Neon Nights: the sounds at the end of a hole
    const boomS = () => {
      tone(150, 70, 0.35, 'sine', 0.22);
      click(0.4);
    };
    // the neon land has its own live entries ('fn') that golfpirate2 also runs; when pirate is not loaded we run them ourselves
    if (!GA.P2) {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        const run = Lx => {
          for (const A of Lx) if (A.kind === 'fn') A.f(secs, t);
        };
        run(GA.thLive);
        if (GA.X.course === NK && GA.X.sc[NK]) run(GA.X.sc[NK].userData.live || []);
      };
    } else {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        if (GA.X.course === NK && GA.X.sc[NK]) {
          for (const A of GA.X.sc[NK].userData.live || []) if (A.kind === 'fn') A.f(secs, t);
        }
      };
    }
  }
  {
    // Dino Valley: moss, signs, dust and sounds
    /*
     * Dino Valley: "Expedition Dino Valley". Every hole is played in its own jungle canyon:
     * rock cliffs all round with ferns and vines on top, giant prehistoric trees over the rim, mist on
     * the ground and the volcano always smoking over the far cliff (angrier hole by hole). Holes:
     * footprints that dip the green, a fossil ribcage, sticky tar with bubbles, a stone bridge over
     * lava with geysers, boulders, a sleeping T-rex's tail, a nest hill with a mama dino, a cliff ledge
     * you drop off and a switchback up the volcano to the crater. There are no collectibles. The
     * finale: the volcano erupts. Nothing here changes any other course.
     */
    const DK = 'dino',
      TAU = Math.PI * 2;
    const D3 = (GA.D3 = { fx: [], shake: 0, roll: null, msg: null, hidden: [] });
    const isD = h => !!h && GA.thk(h) === DK;
    const pub = () => L.state && L.state.key === 'tvgolf' && L.state.pub;
    const ez = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

    const basic = (col, op, add) =>
      new GA.T.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: op == null ? 1 : op,
        depthWrite: false,
        blending: add ? GA.T.AdditiveBlending : GA.T.NormalBlending,
        fog: false,
      });
    const SPH = () => D3.sph || (D3.sph = new GA.T.SphereGeometry(1, 10, 8));
    const live = f => GA.thLive.push({ kind: 'fn', f });
    // mossy grass green (felt) and the canyon floor
    const moss = (x, w, hh) => {
      x.fillStyle = '#4E9E3A';
      x.fillRect(0, 0, w, hh);
      const r = L.randomFrom(7);
      for (let i = 0; i < 1400; i++) {
        x.fillStyle = ['rgba(120,190,80,.35)', 'rgba(40,110,40,.35)', 'rgba(170,210,110,.25)'][i % 3];
        const s = 1 + r() * 2.5;
        x.fillRect(r() * w, r() * hh, s, s);
      }
      for (let i = 0; i < 26; i++) {
        const cx = r() * w,
          cy = r() * hh,
          s = 6 + r() * 14;
        x.fillStyle = 'rgba(70,140,50,.35)';
        x.beginPath();
        x.ellipse(cx, cy, s, s * 0.7, r() * 3, 0, TAU);
        x.fill();
      }
      for (let i = 0; i < 40; i++) {
        const cx = r() * w,
          cy = r() * hh;
        x.strokeStyle = 'rgba(30,90,30,.5)';
        x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(cx, cy);
        x.lineTo(cx + (r() - 0.5) * 4, cy - 4 - r() * 4);
        x.stroke();
      }
    };

    {
      const f0 = GA.p2Felt;
      GA.p2Felt = (h, x, w, hh) => {
        if (f0 && f0(h, x, w, hh)) return true;
        if (!isD(h)) return false;
        moss(x, w, hh);
        return true;
      };
    }
    const woodSign = (txt, wd) => {
      const t = GA.canvasT(1024, 256, (x, W2, H2) => {
        x.clearRect(0, 0, W2, H2);
        x.fillStyle = '#7A5234';
        const r = 40;
        x.beginPath();
        x.roundRect(20, 30, W2 - 40, H2 - 60, r);
        x.fill();
        x.strokeStyle = '#4A3020';
        x.lineWidth = 14;
        x.stroke();
        x.strokeStyle = 'rgba(60,35,20,.35)';
        x.lineWidth = 3;
        for (let i = 0; i < 7; i++) {
          x.beginPath();
          x.moveTo(40, 60 + i * 24);
          x.bezierCurveTo(300, 50 + i * 24, 700, 70 + i * 24, W2 - 40, 58 + i * 24);
          x.stroke();
        }
        x.font = `900 ${txt.length > 14 ? 92 : 116}px Lilita One, system-ui`;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.lineWidth = 16;
        x.strokeStyle = '#3A2414';
        x.strokeText(txt, W2 / 2, H2 / 2 + 4);
        x.fillStyle = '#FFE7A0';
        x.fillText(txt, W2 / 2, H2 / 2 + 4);
      });
      const m = new GA.T.Mesh(
        new GA.T.PlaneGeometry(wd, wd / 4),
        new GA.T.MeshBasicMaterial({ map: t, transparent: true, side: GA.T.DoubleSide }),
      );
      return m;
    };
    // effects and soft sounds
    const fxAdd = (o, opt) => {
      const W = D3.W;
      if (!W) return;
      W.scene.add(o);
      D3.fx.push(Object.assign({ o, age: 0, life: 1, v: new GA.T.Vector3(), g: 0, grow: 0, s0: o.scale.x }, opt));
    };
    const burst = (p, n, cols, sp, life, size, opt) => {
      opt = opt || {};
      for (let i = 0; i < n; i++) {
        const m = new GA.T.Mesh(SPH(), basic(cols[i % cols.length], 1, opt.add));
        m.scale.setScalar(size * (0.7 + Math.random() * 0.6));
        m.position.copy(p);
        const a = Math.random() * TAU,
          e = (opt.up != null ? opt.up : 0.3) + Math.random() * (opt.sph ? 1.6 : 0.9),
          v = new GA.T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(
            sp * (0.55 + Math.random() * 0.6),
          );
        if (opt.sph) v.y = (Math.random() * 2 - 1) * sp;
        fxAdd(m, { v, g: opt.g != null ? opt.g : 3.5, life: life * (0.7 + Math.random() * 0.5), drag: opt.drag });
      }
    };
    const puff = (p, n, col, sz, up) => {
      for (let i = 0; i < n; i++) {
        const m = new GA.T.Sprite(
          new GA.T.SpriteMaterial({
            map: GA.glowTex(),
            color: col || '#E8E0D8',
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
          }),
        );
        m.scale.setScalar(sz * (0.6 + Math.random() * 0.6));
        m.position
          .copy(p)
          .add(new GA.T.Vector3((Math.random() - 0.5) * sz, Math.random() * sz * 0.3, (Math.random() - 0.5) * sz));
        fxAdd(m, {
          v: new GA.T.Vector3(
            (Math.random() - 0.5) * 0.4,
            (up || 0.4) * (0.6 + Math.random() * 0.6),
            (Math.random() - 0.5) * 0.4,
          ),
          g: 0,
          life: 1.4 + Math.random(),
          grow: 1.5,
        });
      }
    };
    const chime = () => [880, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, f, 0.16, 'sine', 0.1), i * 80));
    const roar = v => {
      tone(160, 95, 0.7, 'sine', 0.14 * (v || 1));
      setTimeout(() => tone(120, 80, 0.5, 'triangle', 0.07 * (v || 1)), 120);
    };
    const thud = () => {
      tone(110, 55, 0.25, 'sine', 0.2);
      click(0.35);
    };

    const whoosh = () => tone(700, 220, 0.45, 'sine', 0.08);
    const fanfare = () =>
      [523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
        setTimeout(() => tone(f, f * 1.002, 0.2, 'triangle', 0.12), i * 120),
      );
    const banner = (txt, col, sub) => {
      D3.msg = { txt, col, sub, t: performance.now() };
    };

    // Dino Valley: puts one prehistoric piece beside a hole
    // the canyon round the played hole

    // in dino land? all separate walls? i want it designed like a real life dino themed mini golf"). No canyon walls: the holes sit
    // open in a jungle park like Dinosaur Adventure Golf, each with its wooden name sign by the tee and its own big statue dinosaurs
    // beside it that breathe, look round and roar when the ball comes near; pterodactyls circle; the volcano smokes over the park.
    const setp = (h, g, X0, X1, Y0, Y1, ix, played, S, put, at) => {
      const T = GA.T,
        N = h.name;
      D3.room = null;
      {
        const sy = Y0 + 1.6;
        put('dsign', X0 - 0.75, sy, 0.55, 0.5, 0);
        const pl = woodSign(h.name.toUpperCase(), 0.78);
        pl.position.copy(at(X0 - 0.75, sy, 0));
        pl.position.y = -0.09 + 1.25 * 0.55;
        pl.position.x += Math.sin(0.5) * 0.04;
        pl.position.z += Math.cos(0.5) * 0.04;
        pl.rotation.y = 0.5;
        g.add(pl);
      }
      const D =
        {
          'Footprint Trail': [['trex', X1 + 2.4, Y1 - 1.0, 0.8, -1.9]],
          'Ribcage Tunnel': [['raptor', X0 - 1.6, Y1 - 1.6, 0.5, 1.3]],
          'Tar Pit': [['stego', X1 + 2.1, (Y0 + Y1) / 2, 0.6, -1.4]],
          'Lava Bridge': [['spino', X0 - 2.2, Y1 - 1.0, 0.55, 1.5]],
          'Boulder Run': [['tri', X0 - 2.0, Y1 - 1.2, 0.6, 1.6]],
          'Swinging Tail': [],
          'Nest Hill': [
            ['baby', X0 - 0.55, Y1 - 0.5, 1.0, 1.2],
            ['baby', X1 + 0.5, Y1 - 1.1, 0.9, -1.3],
          ],
          'Cliff Drop': [['raptor', X0 - 1.8, Y1 - 1.0, 0.5, 1.5]],
          'Volcano Summit': [['stego', X0 - 2.2, Y1 - 1.3, 0.6, 1.4]],
        }[N] || [];
      D.forEach(([nm, x, y, sc, ry], i) => {
        const o = put(nm, x, y, sc, ry, 0),
          ph = ix * 1.7 + i * 2.3,
          A = { o, x, y, t: -9, ry };
        if (played) (S.dinos = S.dinos || []).push(A);
        const rr =
          ({ bronto: 2.4, spino: 2.0, stego: 1.9, trex: 1.7, tri: 1.6, anky: 1.6, raptor: 1.1, baby: 0.6 }[nm] || 1) *
          sc;
        (D3.keep = D3.keep || []).push({ o, r: rr });
        {
          const sh = new T.Mesh(
            new T.CircleGeometry(rr * 0.7, 24),
            new T.MeshBasicMaterial({
              map: GA.glowTex(),
              color: '#000000',
              transparent: true,
              opacity: 0.3,
              depthWrite: false,
            }),
          );
          sh.rotation.x = -Math.PI / 2;
          sh.position.copy(at(x, y, 0));
          sh.position.y = -0.08;
          g.add(sh);
        }
        live((s2, t) => {
          const r = t - A.t,
            roar = r < 1.6 ? Math.sin(Math.min(1, r / 1.6) * Math.PI) : 0;
          o.rotation.y = ry + Math.sin(t * 0.4 + ph) * 0.14 + roar * 0.1 * Math.sin(r * 22);
          o.scale.y = sc * (1 + 0.02 * Math.sin(t * 1.7 + ph) + roar * 0.05);
          o.rotation.x = -roar * 0.06;
        });
      });
      if (!played) return;
      // pterodactyls circling over the hole
      for (let i = 0; i < 2; i++) {
        const pg = new T.Group();
        g.add(pg);
        const b = kp(DK, 'ptero');
        pg.add(b);
        const wl = kp(DK, 'ptwing'),
          wr = kp(DK, 'ptwing');
        wr.scale.x = -1;
        pg.add(wl);
        pg.add(wr);
        pg.scale.setScalar(0.8);
        const cx = (X0 + X1) / 2,
          cy = (Y0 + Y1) / 2,
          low = ONE_PHONE, // seen from above: low and round the hole, never across the player
          R = Math.max(2, (Y1 - Y0) * 0.45) * (low ? 1.25 : 1),
          ph = i * Math.PI + ix,
          hy = low ? 1.1 + i * 0.3 : 3.8 + i * 0.7;
        live((s, t) => {
          const a = t * 0.22 * (i ? -1 : 1) + ph;
          pg.position.set(cx + Math.cos(a) * R, hy + Math.sin(t * 0.6 + i) * 0.2, -(cy + Math.sin(a) * R * 1.2));
          pg.rotation.y = -a + (i ? 0 : Math.PI);
          const fl = Math.sin(t * 5 + i) * 0.5;
          wl.rotation.z = fl;
          wr.rotation.z = -fl;
        });
      }
    };

    // Dino Valley: the canyon round each hole
    // per-hole set pieces
    const decor = (h, g, played) => {
      const T = GA.T,
        N = h.name,
        fx = h.felt.flatMap(r => [r.x0, r.x1]),
        fy = h.felt.flatMap(r => [r.y0, r.y1]),
        X0 = Math.min(...fx),
        X1 = Math.max(...fx),
        Y0 = Math.min(...fy),
        Y1 = Math.max(...fy);
      const at = (x, y, l) => wpos(T, h, x, y, l || 0),
        ix = Math.max(
          0,
          (GA.HD[DK] || []).findIndex(q => q.name === N),
        );
      const put = (name, x, y, s, ry, l) => {
        const o = kp(DK, name);
        o.scale.setScalar(s);
        o.position.copy(at(x, y, l));
        o.rotation.y = ry || 0;
        g.add(o);
        return o;
      };
      const S = played
        ? (D3.S = { h, bubbles: [], geysers: [], ribs: [], mama: null, trex: null })
        : { bubbles: [], geysers: [], ribs: [] };
      // the round-1 dressing for these holes goes (the egg bumpers become rocks or bones, the teleport kegs go)
      const near = (o, x, y, r) => Math.hypot(o.position.x - x, -o.position.z - y) < r;
      g.children
        .filter(
          o =>
            /^K_keg/.test(o.name) ||
            (o.isMesh &&
              o.geometry &&
              o.geometry.type === 'CircleGeometry' &&
              (h.tele || []).some(P => near(o, P.a[0], P.a[1], 0.02))),
        )
        .forEach(o => g.remove(o));
      g.children
        .filter(o => /^K_egg$/.test(o.name))
        .forEach(o => {
          const p = o.position,
            r = o.scale.x;
          g.remove(o);
          if (N === 'Ribcage Tunnel') return;
          const q = kp(DK, 'dinorock');
          q.scale.setScalar(r * 1.25);
          q.position.copy(p);
          q.rotation.y = p.x * 7;
          g.add(q);
        });
      g.children.filter(o => /^K_(bones|nest|volcano)$/.test(o.name)).forEach(o => g.remove(o)); // round-1 pieces placed by golfthemes for old hole names
      // every green sits on solid ground: the thin gray base slab under each green becomes a deep earth bank that reaches
      // under the rails and down into the ground, so no edge of any green shows a gap or a floating slab
      ground(g);
      // footprints: a 3-toe mud print in each dip
      g.children
        .filter(
          o =>
            o.isMesh &&
            o.geometry &&
            o.geometry.type === 'RingGeometry' &&
            o.material &&
            o.material.color &&
            o.material.color.getHexString() === '2a4596',
        )
        .forEach(o => g.remove(o));
      for (const [hx, hy, hz, hw] of h.hills || [])
        if (hz < 0 && hw > 0.15) {
          const o = put('footprint', hx, hy, hw * 1.25, ((hx * 3 + hy) % 1) - 0.5, 0.002);
          o.position.y += 0.004;
        }
      for (const r of h.tar || []) {
        const n = Math.max(1, Math.round(((r.x1 - r.x0) * (r.y1 - r.y0)) / 0.18));
        for (let i = 0; i < n; i++) {
          const x = r.x0 + (r.x1 - r.x0) * ((i * 0.618 + 0.3) % 1),
            y = r.y0 + (r.y1 - r.y0) * ((i * 0.382 + 0.5) % 1),
            b = put('bubble', x, y, 0.06, 0, 0.004),
            ph = i * 1.7 + x * 3;
          const B = { b, x, y, last: -1 };
          S.bubbles.push(B);
          live((s, t) => {
            const u = frac(t / 2.6 + ph);
            b.scale.set(0.02 + u * 0.07, (0.02 + u * 0.07) * (u > 0.93 ? 0.3 : 1), 0.02 + u * 0.07);
            b.visible = u < 0.96;
            if (played && u > 0.95 && B.last !== Math.floor(t / 2.6 + ph)) {
              B.last = Math.floor(t / 2.6 + ph);
              if (D3.S && D3.S.h === h) {
                puff(at(x, y, 0.05), 2, '#6A5F7A', 0.12, 0.3);
                tone(240, 140, 0.08, 'sine', 0.05);
              }
            }
          });
        }
      }
      // lava: geysers on the banks (Lava Bridge) on a beat, the bridge glows under the ball
      if (N === 'Lava Bridge') {
        const br = h.felt[1];
        const o = put('bridge', (br.x0 + br.x1) / 2, (br.y0 + br.y1) / 2, 1, 0, 0);
        o.scale.set(((br.x1 - br.x0) / 0.68) * 1.05, 1, (br.y1 - br.y0) * 1.05);
        o.position.y = -0.015;
        for (const [x, y, ph] of [
          [X0 - 0.5, 3.2, 0],
          [X1 + 0.5, 3.0, 0.5],
        ]) {
          put('geyser', x, y, 0.55, 0, 0);
          S.geysers.push({ x, y, ph, last: -1 });
        }
        const glow = new T.Mesh(new T.PlaneGeometry(0.56, 1.2), basic('#FF8A2A', 0, true));
        glow.rotation.x = -Math.PI / 2;
        glow.position.copy(at(0, 3.2, 0.003));
        g.add(glow);
        live(() => {
          const bp = D3.bp,
            on = played && bp && Math.abs(bp[0]) < 0.3 && bp[1] > 2.6 && bp[1] < 3.8;
          glow.material.opacity += ((on ? 0.45 : 0) - glow.material.opacity) * 0.15;
        });
      }
      // ribcage: fossil ribs arch over the tunnel and rattle when hit; a skull at the corner
      if (N === 'Ribcage Tunnel') {
        for (let i = 0; i < 4; i++) {
          const y = 1.4 + i * 0.6,
            o = put('bones', 0, y, 0.58, 0, 0);
          o.scale.set(0.58, 0.58, 0.14);
          S.ribs.push({ o, y, t: -9 });
          // rib feet: the rib tips hovered over the grass; each tip stands on a little rock footing as tall as the gap and soft shadow at each tip
          try {
            o.scale.x = 0.67;
            g.updateMatrixWorld(true);
            const wb = new T.Box3().setFromObject(o),
              gy = g.getWorldPosition(new T.Vector3()).y,
              lo = wb.min.y - gy;
            const gap = Math.max(0, lo - -0.09);
            const c = o.clone();
            c.position.set(0, 0, 0);
            c.rotation.set(0, 0, 0);
            c.updateMatrixWorld(true);
            const bb = new T.Box3().setFromObject(c);
            for (const ex of [bb.min.x + 0.04, bb.max.x - 0.04]) {
              const q = put('dinorock', ex, y, 1, y * 5 + ex),
                qb = new T.Box3().setFromObject(q),
                qs = Math.max(0.001, Math.max(qb.max.x - qb.min.x, qb.max.z - qb.min.z));
              const qh = Math.max(0.001, qb.max.y - qb.min.y);
              q.scale.set((q.scale.x * 0.17) / qs, (q.scale.y * (gap + 0.05)) / qh, (q.scale.z * 0.17) / qs);
              q.position.y = -0.1;
              const sh = new T.Mesh(
                new T.CircleGeometry(0.13, 20),
                new T.MeshBasicMaterial({ color: 0x1d2a12, transparent: true, opacity: 0.3, depthWrite: false }),
              );
              sh.rotation.x = -Math.PI / 2;
              sh.position.copy(q.position);
              sh.position.y = -0.084;
              g.add(sh);
            }
          } catch (e) {
            console.warn('ribfoot', e);
          }
        }
        put('skull', X0 - 0.7, Y1 - 0.1, 0.6, Math.PI * 0.75, 0);
        S.ribs.forEach(R =>
          live((s, t) => {
            const a = t - R.t;
            R.o.rotation.z = a < 0.6 ? Math.sin(a * 40) * 0.04 * (1 - a / 0.6) : 0;
          }),
        );
      }
      // swinging tail: the sleeping T-rex lies along the side, its tail across the path; it snores, and wakes with a roar if hit
      if (N === 'Swinging Tail') {
        const G0 = h.gates[0],
          gy = G0.a[1],
          TS = 0.45,
          px = Math.max(G0.a[0], G0.b[0]);
        // the T-rex sleeps beside the rail with its back to the path; its own tail runs over the rail into the swinging tail
        // which stays on the ground: it sweeps across the path when shut and swings back along the rail when open (never floats)
        const tr = put('trex', px + 0.72, gy, TS, Math.PI / 2, 0);
        tr.position.y = -0.09;
        if (played) S.trex = { o: tr, t: -9 };
        const A = []
          .concat(GA.thLive || [], (GA.X.sc[DK] && GA.X.sc[DK].userData.live) || [])
          .find(q => q.kind === 'gate' && q.G === G0);
        if (A) {
          const door = A.door,
            grp = door.parent,
            L2 = A.L2,
            pv = new T.Group();
          grp.remove(door);
          pv.position.set(L2 / 2, 0.01, 0);
          grp.add(pv);
          door.position.set(-L2 / 2, 0, 0);
          door.rotation.set(0, Math.PI, 0.06);
          pv.add(door);
          A.kind = 'dtail';
          live((s2, t) => {
            const u = frac(s2 / G0.per + (G0.off || 0)),
              o = G0.open,
              sh = sstep(o - 0.02, o + 0.01, u) * (1 - sstep(0.985, 1, u));
            pv.rotation.y = -(1 - sh) * Math.PI * 0.46 + 0.03 * Math.sin(t * 2) * (1 - sh);
          });
        }
        const zz = [];
        for (let i = 0; i < 3; i++) {
          const sp = new T.Sprite(
            new T.SpriteMaterial({
              map: GA.canvasT(128, 128, (x, w, hh) => {
                x.font = '900 100px Lilita One, system-ui';
                x.textAlign = 'center';
                x.textBaseline = 'middle';
                x.lineWidth = 10;
                x.strokeStyle = '#2A4A70';
                x.strokeText('Z', w / 2, hh / 2);
                x.fillStyle = '#FFFFFF';
                x.fillText('Z', w / 2, hh / 2);
              }),
              transparent: true,
              depthWrite: false,
            }),
          );
          sp.scale.setScalar(0.2);
          g.add(sp);
          zz.push(sp);
        }
        const head = at(px + 0.72 + 0.82 * TS, gy, 1.72 * TS + 0.1);
        live((s, t) => {
          const aw = S.trex && t - S.trex.t < 2.5;
          zz.forEach((z, i) => {
            const u = frac(t / 3 + i / 3);
            z.visible = !aw;
            z.position.set(head.x + u * 0.3, head.y + u * 0.8, head.z - u * 0.2);
            z.material.opacity = Math.sin(u * Math.PI);
            z.scale.setScalar(0.12 + u * 0.15);
          });
          tr.scale.y = TS * (1 + 0.03 * Math.sin(t * 1.9));
          if (aw) tr.rotation.y = Math.PI / 2 + Math.sin((t - S.trex.t) * 18) * 0.03;
        });
      }
      // nest hill: a big nest round the cup and the mama dino peeking over the far end
      if (N === 'Nest Hill') {
        const o = put('nest', h.cup[0], h.cup[1], 1.05, 0, -0.02);
        o.scale.y = 0.5;
        const m = put('mama', h.cup[0] + 0.3, Y1 + 0.9, 0.75, 0, 0);
        if (played) S.mama = { o: m, base: m.position.y };
        live((s, t) => {
          const u = frac(t / 9),
            up = u < 0.1 ? u / 0.1 : u < 0.55 ? 1 : u < 0.65 ? 1 - (u - 0.55) / 0.1 : 0;
          m.position.y = -0.09 - 1.1 * (1 - ez(up)) + 0.03 * Math.sin(t * 2);
          m.rotation.y = Math.sin(t * 0.8) * 0.35;
        });
      }
      // cliff drop: the upper green sits on a rock ledge; a waterfall beside it and a long-neck watching
      if (h.ledge) {
        const F0 = h.felt[0],
          Hh = h.ledge[1];
        for (let x = F0.x0 + 0.1; x < F0.x1; x += 0.45)
          put('stone', x, F0.y1 + 0.16, 1.2 + ((x * 7) % 1) * 0.6, x * 5, -0.09);
        const rt = tex(
          'd3rockS',
          256,
          256,
          (x, w, hh) => {
            x.fillStyle = '#8A6A52';
            x.fillRect(0, 0, w, hh);
            for (let i = 0; i < 70; i++) {
              const r = 10 + Math.random() * 26;
              x.fillStyle = ['#9C7A62', '#7A5A44', '#A88A70', '#6E5040'][i % 4];
              x.beginPath();
              x.ellipse(Math.random() * w, Math.random() * hh, r, r * 0.7, Math.random() * 3, 0, 6.3);
              x.fill();
            }
          },
          true,
        ).clone();
        rt.needsUpdate = true;
        rt.repeat.set((F0.x1 - F0.x0) / 0.8, Hh / 0.8);
        const blk = new T.Mesh(
          new T.BoxGeometry(F0.x1 - F0.x0 + 0.3, Hh + 0.3, F0.y1 - F0.y0 + 0.2),
          new T.MeshStandardMaterial({ map: rt, roughness: 1 }),
        );
        blk.position.set((F0.x0 + F0.x1) / 2, (Hh - 0.4) / 2 - 0.01, -(F0.y0 + F0.y1) / 2);
        g.add(blk);
        const b = put('bronto', X1 + 2.2, Y1 - 1.0, 0.75, -Math.PI / 2, 0);
        live((s, t) => {
          b.rotation.y = -Math.PI / 2 + Math.sin(t * 0.3) * 0.2;
        });
      }
      // volcano summit: the crater round the cup, lava falls down the switchback edges
      if (N === 'Volcano Summit') {
        put('vcrater', h.cup[0], h.cup[1], 0.32, 0, -0.005);
        const gl = new T.Sprite(
          new T.SpriteMaterial({
            map: GA.glowTex(),
            color: '#FF7A1A',
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        gl.scale.setScalar(1.2);
        gl.position.copy(at(h.cup[0], h.cup[1], 0.15));
        g.add(gl);
        live((s, t) => {
          gl.material.opacity = 0.3 + 0.15 * Math.sin(t * 3);
        });
        for (const r of h.water || [])
          for (let i = 0; i < 2; i++) {
            put('geyser', (r.x0 + r.x1) / 2, r.y0 + (r.y1 - r.y0) * (0.3 + i * 0.4), 0.35, 0, 0);
            S.geysers.push({
              x: (r.x0 + r.x1) / 2,
              y: r.y0 + (r.y1 - r.y0) * (0.3 + i * 0.4),
              ph: i * 0.5 + r.x0,
              last: -1,
            });
          }
      }
      // footprint trail: the T-rex stomps past behind the far cliff now and then
      // boulder run: a rock pile at the top where the boulders come from
      if (N === 'Boulder Run') {
        put('dinorock', X0 - 0.5, 2.4, 0.6, 1);
        put('dinorock', X1 + 0.5, 4.2, 0.6, 2);
      }
      // the cliff-drop teleport mouth: a chute in the ledge edge
      for (const P of h.tele || [])
        if (h.cliff) {
          const m = new T.Mesh(new T.CircleGeometry(P.r * 0.7, 28), new T.MeshBasicMaterial({ color: '#2A1E16' }));
          m.rotation.x = -Math.PI / 2;
          m.position.copy(at(P.a[0], P.a[1], 0.004));
          g.add(m);
          for (const s of [-1, 1]) put('stone', P.a[0] + s * P.r * 0.9, P.a[1], 0.8, s, 0);
        }
      setp(h, g, X0, X1, Y0, Y1, ix, played, S, put, at);
    };
    {
      const d0 = GA.thDecor;
      GA.thDecor = (h, g) => {
        d0(h, g);
        if (!isD(h)) return;
        try {
          decor(h, g, !GA._p2st);
        } catch (e) {
          console.warn('dino decor', e);
        }
      };
    }

    // Dino Valley: the ground between the canyons
    // every green sits on solid ground: the thin gray base slab under each
    // green becomes a deep earth bank that reaches under the rails and down into the ground, so no edge shows a gap
    const ground = g => {
      const T = GA.T;
      if (!D3.eM) D3.eM = GA.toon('#7A5A40', '');
      const L = [];
      g.traverse(o => {
        if (
          o.isMesh &&
          o.geometry &&
          o.geometry.type === 'BoxGeometry' &&
          o.material &&
          o.material.color &&
          /^(4a4f5c|8a8f99)$/.test(o.material.color.getHexString())
        )
          L.push(o);
      });
      L.forEach(o => {
        const pr = o.geometry.parameters,
          top = o.position.y + pr.height / 2 - 0.004,
          bot = -0.9;
        o.geometry = new T.BoxGeometry(pr.width + 0.2, top - bot, pr.depth + 0.2);
        o.position.y = (top + bot) / 2;
        o.material = D3.eM;
      });
      // stone borders like a real dino park: the rails get a fitted-stone texture, the caps a lighter dressed stone
      if (!D3.stoneT) {
        const st = (base, cols) =>
          GA.canvasT(
            256,
            64,
            (x, w, hh) => {
              x.fillStyle = '#6A5E52';
              x.fillRect(0, 0, w, hh);
              let px = 0;
              while (px < w) {
                const sw = 22 + Math.random() * 26;
                for (const [y0, y1] of [
                  [0, hh / 2],
                  [hh / 2, hh],
                ]) {
                  const ox = y0 ? sw * 0.45 : 0;
                  x.fillStyle = cols[Math.floor(Math.random() * cols.length)];
                  x.beginPath();
                  x.roundRect(px + ox + 2, y0 + 2, sw - 4, y1 - y0 - 4, 6);
                  x.fill();
                  x.fillStyle = 'rgba(255,255,255,.12)';
                  x.fillRect(px + ox + 5, y0 + 4, sw - 12, 3);
                }
                px += sw;
              }
            },
            true,
          );
        D3.stoneT = st('#8E7C68', ['#9C8A74', '#8A7864', '#A8967E', '#7E6E5C', '#B0A088']);
        D3.capT = st('#BFAE96', ['#C8B8A0', '#BBA98F', '#D2C2AA', '#B4A288']);
      }
      const sm = (o, t2) => {
        const pr = o.geometry.parameters,
          tt = t2.clone();
        tt.needsUpdate = true;
        tt.wrapS = tt.wrapT = T.RepeatWrapping;
        tt.repeat.set(Math.max(1, pr.width / 0.32), 1);
        o.material = new T.MeshStandardMaterial({ map: tt, roughness: 0.85 });
      };
      g.traverse(o => {
        if (
          !o.isMesh ||
          !o.geometry ||
          o.geometry.type !== 'BoxGeometry' ||
          !o.material ||
          !o.material.color ||
          o.material.map
        )
          return;
        const hx = o.material.color.getHexString();
        if (hx === '8e7c68') sm(o, D3.stoneT);
        else if (hx === 'bfae96') sm(o, D3.capT);
      });
    };
    // the 8 other greens (scenery) get the moss texture too
    {
      const s0 = GA.thStatics;
      GA.thStatics = (gr, k, lv) => {
        s0(gr, k, lv);
        if (k !== DK) return;
        const fh = GA.TH[DK].felt.slice(1).toLowerCase();
        (GA.ST[DK] || []).forEach(g => {
          ground(g);
          g.traverse(o => {
            if (
              !o.isMesh ||
              o.geometry.type !== 'PlaneGeometry' ||
              !o.material ||
              o.material.map ||
              !o.material.color ||
              o.material.color.getHexString() !== fh
            )
              return;
            const pr = o.geometry.parameters,
              t2 = tex('d3mossS', 256, 256, moss, true).clone();
            t2.needsUpdate = true;
            t2.repeat.set(pr.width / 0.7, pr.height / 0.7);
            o.material = new GA.T.MeshStandardMaterial({ map: t2, roughness: 0.95 });
          });
        });
      };
    }
    // events from the roll
    {
      const e0 = GA.p2Ev;
      GA.p2Ev = e => {
        if (e0 && e0(e)) return true;
        const W = D3.W,
          S = D3.S;
        if (!W || !S || !isD(W.h)) return false;
        const h = W.h,
          T = GA.T,
          t = performance.now() / 1000;
        if (e.t === 'bump' && h.name === 'Ribcage Tunnel' && D3.bp) {
          const R = S.ribs.reduce(
            (b, r) => (Math.abs(r.y - D3.bp[1]) < Math.abs(b.y - D3.bp[1]) ? r : b),
            S.ribs[0] || { y: 99 },
          );
          if (R && R.o) R.t = t;
          tone(900, 700, 0.06, 'triangle', 0.06);
          setTimeout(() => tone(760, 600, 0.06, 'triangle', 0.05), 60);
          return true;
        }
        if (
          e.t === 'gate' ||
          (e.t === 'wall' &&
            h.name === 'Swinging Tail' &&
            S.trex &&
            D3.bp &&
            Math.abs(D3.bp[1] - h.gates[0].a[1]) < 0.15)
        ) {
          if (S.trex) {
            S.trex.t = t;
            roar(0.8);
            D3.shake = 0.05;
          }
        }
        if (e.t === 'tele' && e.fly && h.cliff) {
          D3.fl = { i0: e.i, n: e.fly, a: e.a, b: e.b, land: false };
          whoosh();
          return true;
        }
        if (e.t === 'water') {
          const p = D3.bp ? wpos(T, h, D3.bp[0], D3.bp[1], 0.05) : null;
          if (p) {
            burst(p, 22, ['#FF7A1A', '#FFC23A', '#FF3A1A'], 1.4, 0.8, 0.016, { up: 1.0, add: 1 });
            puff(p, 4, '#8A8080', 0.3, 0.6);
          }
          tone(300, 120, 0.3, 'sine', 0.1);
        }
        if (e.t === 'lip') {
          const p = wpos(T, h, h.cup[0], h.cup[1], 0.01),
            rg = new T.Mesh(new T.RingGeometry(0.05, 0.07, 32), basic('#FFFFFF', 0.9, true));
          rg.rotation.x = -Math.PI / 2;
          rg.position.copy(p);
          fxAdd(rg, { grow: 6, life: 0.5 });
        }
        return false;
      };
    }

    // Dino Valley: the hole card on the screen
    // overlay: title card, banners
    const css = () => {
      if (document.getElementById('d3css')) return;
      const st = document.createElement('style');
      st.id = 'd3css';
      st.textContent = `
    .d3ttl {
      position: absolute;
      left: 0;
      right: 0;
      top: 14%;
      text-align: center;
      pointer-events: none;
      z-index: 5;
    }
    .d3ttl b {
      display: block;
      font:
        900 128px/1 "Lilita One",
        system-ui;
      color: #ffc1da;
      letter-spacing: 4px;
      -webkit-text-stroke: 7px #3a2414;
      paint-order: stroke fill;
      text-shadow:
        0 10px 0 #2a170a,
        0 18px 34px rgba(0, 0, 0, 0.5);
    }
    .d3ttl span {
      display: inline-block;
      margin-top: 14px;
      padding: 10px 34px;
      border-radius: 40px;
      background: #5dbb4c;
      border: 5px solid #2a5a2a;
      font:
        900 40px/1.1 "Lilita One",
        system-ui;
      color: #fff6d8;
      -webkit-text-stroke: 2px #2a5a2a;
      paint-order: stroke fill;
    }
    .d3pan {
      position: absolute;
      right: 26px;
      bottom: 26px;
      min-width: 320px;
      padding: 14px 18px 12px;
      border-radius: 20px;
      background: linear-gradient(160deg, #7a5234, #5a3a22);
      border: 5px solid #3a2414;
      box-shadow:
        0 8px 0 #2a170a,
        0 14px 30px rgba(0, 0, 0, 0.35);
      font-family: "Lilita One", system-ui;
      color: #fff1d0;
      z-index: 4;
    }
    @media (max-width: 1700px) {
      html:not(.g3d) .d3pan {
        bottom: 150px;
      }
    }
    .d3pan h4 {
      margin: 0 0 8px;
      font-size: 28px;
      letter-spacing: 2px;
      text-align: center;
      color: #ffd86a;
      -webkit-text-stroke: 2px #3a2414;
      paint-order: stroke fill;
    }
    .d3pan .r {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 22px;
      margin: 4px 0;
    }
    .d3pan .r .n {
      flex: 1;
    }
    .d3pan .r i {
      display: inline-block;
      width: 20px;
      height: 26px;
      border-radius: 50% 50% 46% 46%/58% 58% 42% 42%;
      background: #5a4030;
      border: 2px solid #3a2414;
      margin-left: 4px;
    }
    .d3pan .r i.on {
      background: radial-gradient(circle at 35% 30%, #fff 0 18%, #bff0ff 19% 60%, #5fb8e8 61%);
      border-color: #2a5a7a;
    }
    .d3pan .r b {
      font-size: 24px;
      color: #9cf07f;
    }
    .d3ban {
      position: absolute;
      left: 0;
      right: 0;
      top: 13%;
      text-align: center;
      pointer-events: none;
      z-index: 6;
    }
    .d3ban b {
      display: block;
      font:
        900 104px/1 "Lilita One",
        system-ui;
      color: #fff;
      -webkit-text-stroke: 7px #2a170a;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #2a170a;
    }
    .d3ban span {
      display: inline-block;
      margin-top: 12px;
      padding: 6px 26px;
      border-radius: 30px;
      background: rgba(42, 23, 10, 0.8);
      font:
        900 36px/1 "Lilita One",
        system-ui;
      color: #ffd86a;
    }
  `;
      document.head.appendChild(st);
    };
    const overlay = (W, p, f) => {
      const root = W.cv && W.cv.parentNode;
      if (!root) return;
      css();
      const on = p && p.course === DK && p.phase !== 'setup' && !p.over && isD(W.h);
      if (on && p.hi === 0 && D3.ttlG !== (p.gid || p.t0)) {
        D3.ttlG = p.gid || p.t0;
        D3.swoop = performance.now();
        const ttl = document.createElement('div');
        ttl.className = 'd3ttl';
        ttl.innerHTML = '<b>DINO VALLEY</b><span>Expedition to the volcano</span>';
        root.appendChild(ttl);
      }
      {
        const ttl = root.querySelector('.d3ttl');
        if (ttl) {
          const a = (performance.now() - (D3.swoop || 0)) / 1000;
          if (!on || p.phase === 'roll' || a > 4.4) ttl.remove();
          else {
            const k = sstep(0, 0.5, a) * (1 - sstep(3.8, 4.4, a));
            ttl.style.opacity = k;
            ttl.querySelector('b').style.transform =
              `scale(${0.7 + 0.3 * ez(Math.min(1, a / 0.5))}) translateY(${(1 - Math.min(1, a / 0.5)) * -40}px)`;
          }
        }
      }
      {
        let bn = root.querySelector('.d3ban');
        const M = D3.msg,
          a = M ? (performance.now() - M.t) / 1000 : 9;
        if (!on || a > 2.6) {
          if (bn) bn.remove();
        } else {
          if (!bn) {
            bn = document.createElement('div');
            bn.className = 'd3ban';
            root.appendChild(bn);
          }
          if (bn.dataset.k !== M.txt + M.t) {
            bn.dataset.k = M.txt + M.t;
            bn.innerHTML = `<b style="color:${M.col}">${M.txt}</b>${M.sub ? `<span>${M.sub}</span>` : ''}`;
          }
          const sc = a < 0.25 ? 0.5 + 2 * a : 1;
          bn.style.opacity = Math.min(1, a / 0.15) * (1 - sstep(2.1, 2.6, a));
          bn.style.transform = `scale(${Math.min(1.05, sc)})`;
        }
      }
      {
        const pn = root.querySelector('.d3pan');
        if (pn) pn.remove();
      }
    };

    {
      // Dino Valley: what happens each frame
      // every frame
      const fr0 = GA.p2Frame;
      GA.p2Frame = (W, f, bp, now, t, dt) => {
        if (fr0) fr0(W, f, bp, now, t, dt);
        D3.W = W;
        const h = W.h,
          p = pub(),
          T = W.T || GA.T;
        for (let i = D3.fx.length - 1; i >= 0; i--) {
          const F = D3.fx[i];
          F.age += dt;
          const u = F.age / F.life;
          if (u >= 1) {
            W.scene.remove(F.o);
            if (F.o.material && F.o.material.dispose && !F.o.isGroup) F.o.material.dispose();
            D3.fx.splice(i, 1);
            continue;
          }
          F.v.y -= F.g * dt;
          if (F.drag) F.v.multiplyScalar(Math.max(0, 1 - F.drag * dt));
          F.o.position.addScaledVector(F.v, dt);
          if (F.spin) {
            F.o.rotation.x += F.spin * dt;
            F.o.rotation.y += F.spin * 0.7 * dt;
          }
          if (F.grow) F.o.scale.setScalar(F.s0 * (1 + F.grow * u));
          if (F.o.material && F.o.material.opacity != null)
            F.o.material.opacity = Math.min(F.o.material.opacity, (F.op0 || 1) * (1 - u * u));
        }
        if (!isD(h) || !D3.S || D3.S.h !== h) {
          if (!isD(h) && D3.hidden.length) {
            D3.hidden.forEach(o => {
              o.visible = true;
            });
            D3.hidden = [];
          }
          overlay(W, p, f);
          return;
        }
        const S = D3.S;
        D3.bp = bp;
        const fin = p && p.course === DK && p.hi === p.n - 1 && (p.phase === 'card' || p.phase === 'end');
        // hide the other 8 greens and any world props inside this canyon
        if (D3.room && D3.room.g.parent && !D3.room.hid) {
          const Rm = D3.room;
          Rm.hid = 1;
          D3.hidden.forEach(o => {
            o.visible = true;
          });
          D3.hidden = [];
          (GA.ST[DK] || []).forEach(g2 => {
            if (g2.visible) {
              g2.visible = false;
              D3.hidden.push(g2);
            }
          });
          const grp = GA.X.sc[DK],
            v = new T.Vector3();
          if (grp)
            grp.children.forEach(o => {
              if (!o.visible || (o.isMesh && o.geometry && /Plane|Shape|Ring|Circle/.test(o.geometry.type))) return;
              o.getWorldPosition(v);
              Rm.g.worldToLocal(v);
              const gx = v.x,
                gy = -v.z;
              if (gx > Rm.x0 - 1 && gx < Rm.x1 + 1 && gy > Rm.y0 - 1 && gy < Rm.y1 + 1.5) {
                o.visible = false;
                D3.hidden.push(o);
              }
            });
        }
        if (f !== D3.roll) {
          D3.roll = f;
          D3.sunkFx = false;
          D3.fl = null;
        }
        // the cliff drop: the ball falls off the ledge in an arc and lands with a thud and a puff of dust
        if (D3.fl && f) {
          const F = D3.fl,
            k = Math.max(0, ((now - f.t0) / 1000) * 30),
            u = (k - F.i0) / F.n;
          if (u >= 0 && u <= 1) {
            const Hh = h.ledge ? h.ledge[1] : 0;
            W.ball.visible = true;
            const x = F.a[0] + (F.b[0] - F.a[0]) * u,
              y = F.a[1] + (F.b[1] - F.a[1]) * u;
            W.ball.position.set(x, BR + Hh * (1 - u * u) + 0.25 * Math.sin(u * Math.PI) * (1 - u), -y);
          }
          if (u > 1 && !F.land) {
            F.land = true;
            thud();
            D3.shake = 0.06;
            puff(wpos(T, h, F.b[0], F.b[1], 0.02), 6, '#C9B48A', 0.25, 0.3);
          }
        }
        // geysers erupt on a beat (lava spout + glow)
        for (const G of S.geysers) {
          const c = Math.floor(t / 4.5 + G.ph);
          if (c !== G.last) {
            G.last = c;
            const q = wpos(T, h, G.x, G.y, 0.3);
            burst(q, 26, ['#FF7A1A', '#FFC23A', '#FF3A1A'], 2.4, 1.1, 0.02, { up: 1.35, add: 1, g: 4.5 });
            puff(q, 3, '#7A6A66', 0.45, 1.2);
            tone(180, 90, 0.4, 'sine', 0.07);
          }
        }
        // the T-rex walking past behind Footprint Trail: stomps shake the camera
        if (S.walker) {
          const o = S.walker.o,
            u = frac(t / 16),
            X = -7 + u * 14;
          o.position.x = X;
          o.position.y = -0.09 + Math.abs(Math.sin(t * 3)) * 0.06;
          o.visible = u < 0.98;
          const st = Math.floor((t * 3) / Math.PI);
          if (st !== S.walker.last) {
            S.walker.last = st;
            if (Math.abs(X) < 5) {
              D3.shake = Math.max(D3.shake, 0.025);
              tone(70, 45, 0.18, 'sine', 0.12);
            }
          }
        }
        if (D3.keep && D3.keep.length && GA.X.sc[DK] && !GA.X.sc[DK].userData.d3clear) {
          const wg = GA.X.sc[DK];
          wg.userData.d3clear = 1;
          wg.updateMatrixWorld(true);
          const v = new T.Vector3(),
            c = D3.keep.map(q => {
              q.o.updateMatrixWorld(true);
              return { p: q.o.getWorldPosition(new T.Vector3()), r: q.r };
            });
          wg.children.forEach(o => {
            if (!/^K_(jtree|treefern|cycad|fern|dinorock|stone|stego|raptor|anky|spino|tri|bronto|trex)$/.test(o.name))
              return;
            o.getWorldPosition(v);
            if (c.some(q => Math.hypot(q.p.x - v.x, q.p.z - v.z) < q.r)) o.visible = false;
          });
        }
        // statue dinos: satin painted-fibreglass finish, not glossy pool-toy plastic; checked every ~2 s for new clones
        if (!D3.satT || t > D3.satT) {
          D3.satT = t + 2;
          const mc = (D3.satM = D3.satM || new Map());
          (W.scene || GA.X.sc[DK]).traverse(o => {
            if (!o.isMesh || o.userData.satin || /eyes/.test(o.name)) return;
            let q = o.parent,
              hit = false;
            for (let i = 0; i < 3 && q; i++, q = q.parent)
              if (/^K_(trex|bronto|tri|stego|raptor|anky|spino)$/.test(q.name)) {
                hit = true;
                break;
              }
            if (!hit) return;
            o.userData.satin = 1;
            const sat = m => {
              if (!m || !m.isMeshPhysicalMaterial) return m;
              if (!mc.has(m)) {
                const c = m.clone();
                c.clearcoat = 0;
                c.roughness = Math.max(c.roughness, 0.62);
                c.envMapIntensity = 0.12;
                c.specularIntensity = 0.25;
                mc.set(m, c);
              }
              return mc.get(m);
            };
            o.material = Array.isArray(o.material) ? o.material.map(sat) : sat(o.material);
          });
        }
        // the park volcano (in the world, behind the course): found once, with a glow over its crater
        if (!D3.volc || !D3.volc.o.parent) {
          const wg = GA.X.sc[DK];
          let best = null;
          if (wg)
            wg.traverse(o => {
              if (o.name === 'K_volcano' && (!best || o.scale.x > best.scale.x)) best = o;
            });
          if (best) {
            const rg = best.parent,
              top = best.position.clone();
            top.y += 3.31 * best.scale.x - 0.05;
            const glow = new T.Sprite(
              new T.SpriteMaterial({
                map: GA.glowTex(),
                color: '#FF7A1A',
                transparent: true,
                opacity: 0.35,
                depthWrite: false,
                blending: T.AdditiveBlending,
                fog: false,
              }),
            );
            glow.scale.setScalar(4);
            glow.position.copy(top);
            rg.add(glow);
            D3.volc = { o: best, top, rg, glow };
          }
        }
        // the statue dinosaurs roar when the ball rolls past them
        if (bp && S.dinos)
          for (const A of S.dinos)
            if (Math.hypot(bp[0] - A.x, bp[1] - A.y) < 1.9 && t - A.t > 7) {
              A.t = t;
              roar(0.6);
              D3.shake = Math.max(D3.shake, 0.02);
            }
        // the volcano smokes more hole by hole; the boulder hole rumbles; the finale erupts
        if (D3.volc && p) {
          const lvl = p.n > 1 ? p.hi / (p.n - 1) : 0,
            V = D3.volc;
          V.glow.material.opacity = 0.2 + 0.5 * lvl + (fin ? 0.5 : 0) + 0.1 * Math.sin(t * 2);
          V.glow.scale.setScalar(fin ? 9 : 4);
          if (!V.nt || t > V.nt) {
            V.nt = t + (fin ? 0.25 : 1.4 - lvl * 0.8);
            const q = V.rg.localToWorld(V.top.clone());
            puff(q, fin ? 3 : 1, lvl > 0.6 || fin ? '#8A7A78' : '#D8D2D0', 1.4 + lvl, 0.9);
          }
          if (h.name === 'Boulder Run' && (!V.rb || t > V.rb)) {
            V.rb = t + 7;
            D3.shake = Math.max(D3.shake, 0.03);
            tone(60, 40, 0.8, 'sine', 0.1);
          }
          if (fin) {
            if (!D3.finT) D3.finT = t;
            const a = t - D3.finT,
              q = V.rg.localToWorld(V.top.clone());
            if (a > 0.8 && (!D3.nfw || t > D3.nfw)) {
              D3.nfw = t + 0.35 + Math.random() * 0.3;
              burst(
                q.clone().add(new T.Vector3(0, 0.5, 0)),
                44,
                ['#FF5A0A', '#FF9A1A', '#E8300A', '#FFC23A'],
                6.5,
                1.8,
                0.2,
                { up: 1.35, g: 5 },
              );
              puff(q, 2, '#6A5A58', 2.2, 1.6);
              if (Math.random() < 0.5)
                burst(
                  q.clone().add(new T.Vector3((Math.random() - 0.5) * 8, 3 + Math.random() * 3, 3)),
                  40,
                  [
                    ['#FFD23A', '#FFF3B0'],
                    ['#7FD86A', '#FFE14A'],
                    ['#FF7A1A', '#FFFFFF'],
                  ][Math.floor(Math.random() * 3)],
                  3,
                  1.4,
                  0.06,
                  { sph: 1, g: 1.2, drag: 1.2, add: 1 },
                );
            }
            if (a < 0.1) {
              roar(1);
              D3.shake = 0.08;
              setTimeout(fanfare, 700);
            }
            const cp = q.clone().add(new T.Vector3(0, 1.6, 13));
            if (!D3.finP) {
              D3.finP = W.camP.clone();
              D3.finL = W.camL.clone();
            }
            const kk = Math.min(1, dt * 1.2);
            D3.finP.lerp(cp, kk);
            D3.finL.lerp(q, kk);
            W.cam.position.copy(D3.finP);
            W.cam.lookAt(D3.finL);
          } else {
            D3.finT = 0;
            D3.finP = null;
          }
        }
        // sink: leaves and sparkles; an ace = fireworks over the canyon and a roar
        if (f && f.pop && !D3.sunkFx) {
          D3.sunkFx = true;
          const cp = wpos(T, h, h.cup[0], h.cup[1], 0.05);
          burst(cp, 24, ['#7FD86A', '#FFE14A', '#FFFFFF', '#5DBB4C'], 1.5, 0.9, 0.014, { g: 2.2, up: 0.9 });
          chime();
          if (f.sh.n === 1) {
            D3.aceT = t;
            D3.aceN = 0;
            banner('HOLE IN ONE!', '#FFD86A', 'The whole valley roars');
            setTimeout(() => roar(0.7), 300);
          }
        }
        if (D3.aceT != null) {
          const a = t - D3.aceT;
          if (D3.aceN < 6 && a > D3.aceN * 0.35) {
            const q = wpos(
              T,
              h,
              h.cup[0] + (Math.random() - 0.5) * 1.2,
              h.cup[1] + 0.2 + Math.random() * 0.6,
              0.6 + Math.random() * 0.6,
            );
            burst(
              q,
              34,
              [
                ['#FFD23A', '#FFF3B0'],
                ['#7FD86A', '#FFE14A'],
                ['#FF7A1A', '#FFFFFF'],
              ][D3.aceN % 3],
              1.0,
              1.2,
              0.013,
              { sph: 1, g: 1, drag: 1.2, add: 1 },
            );
            D3.aceN++;
          }
          if (a > 4) D3.aceT = null;
        }
        // arrival: on hole 1 the camera comes up the trail through the stone arch
        if (p && p.hi === 0 && D3.swoop && D3.room) {
          const a = (now - D3.swoop) / 3400;
          if (a < 1) {
            const e = ez(Math.max(0, a)),
              [cx, cy] = W.center,
              end = W.camP.clone(),
              R = D3.room,
              st = R.g.localToWorld(new T.Vector3((h.tee[0] + (R.x0 + R.x1) / 2) / 2, 1.5, -(R.y0 - 3.4)));
            W.cam.position.lerpVectors(st, end, e);
            const lk = new T.Vector3(cx, 0.5, -cy).lerp(W.camL, e);
            W.cam.lookAt(lk);
          }
        }
        // keep the camera inside the canyon, clear of the plants at the foot of the cliffs
        if (D3.room && D3.room.g.parent && W.mode !== 'card' && !fin && !(D3.swoop && now - D3.swoop < 3500)) {
          const R = D3.room,
            q = R.g.worldToLocal(W.cam.position.clone()),
            y = -q.z,
            inX = q.x > R.x0 - 0.2 && q.x < R.x1 + 0.2 && y > R.y0 - 0.5 && y < R.y1 + 0.2;
          if (inX) {
            const x2 = Math.max(R.x0 + 0.95, Math.min(R.x1 - 0.95, q.x)),
              y2 = Math.max(R.y0 + 0.35, Math.min(R.y1 - 0.7, y));
            if (x2 !== q.x || y2 !== y) {
              q.x = x2;
              q.z = -y2;
              W.cam.position.copy(R.g.localToWorld(q));
              if (W.camL) W.cam.lookAt(W.camL);
            }
          }
        }
        if (D3.shake > 0) {
          W.cam.position.x += (Math.random() - 0.5) * D3.shake;
          W.cam.position.y += (Math.random() - 0.5) * D3.shake;
          D3.shake = Math.max(0, D3.shake - dt * 0.25);
        }
        overlay(W, p, f);
      };
    }
    // dino live entries ('fn'): run them from the theme tick when nothing else does
    if (!GA.P2 && !GA.N3) {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        const run = Lx => {
          for (const A of Lx) if (A.kind === 'fn') A.f(secs, t);
        };
        run(GA.thLive);
        if (GA.X.course === DK && GA.X.sc[DK]) run(GA.X.sc[DK].userData.live || []);
      };
    } else {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        if (GA.X.course === DK && GA.X.sc[DK]) {
          for (const A of GA.X.sc[DK].userData.live || []) if (A.kind === 'fn') A.f(secs, t);
        }
      };
    }
  }
  {
    // Pirate Cove and Neon Nights as parks: signs, planks and the beach
    /*
     * Pirate Cove and Neon Nights get Dino Valley's real theme-park design. Pirate Cove: the holes
     * stand on a sandy tropical island (not out in the lagoon) with a lagoon creek, a rock waterfall,
     * palms and planting beds, a wooden name sign by every tee, and big statue sea creatures (shark,
     * octopus, macaw, crocodile, sea turtle) through the park and beside each hole. Neon Nights: one
     * open glow arcade instead of walled rooms, with giant glowing statues between the holes and a neon
     * name sign by every tee. Nothing here changes any other course.
     */
    const PK = 'pirate',
      NK = 'neon',
      TAU = Math.PI * 2;
    const isP = h => !!h && GA.thk(h) === PK;
    const live = f => GA.thLive.push({ kind: 'fn', f });
    const plank = (txt, wd, c) => {
      c = c || {};
      const t = GA.canvasT(1024, 256, (x, W2, H2) => {
        x.clearRect(0, 0, W2, H2);
        x.fillStyle = c.bg || '#7A5234';
        x.beginPath();
        x.roundRect(20, 30, W2 - 40, H2 - 60, 40);
        x.fill();
        x.strokeStyle = c.rim || '#4A3020';
        x.lineWidth = 14;
        x.stroke();
        if (!c.glow) {
          x.strokeStyle = 'rgba(60,35,20,.35)';
          x.lineWidth = 3;
          for (let i = 0; i < 7; i++) {
            x.beginPath();
            x.moveTo(40, 60 + i * 24);
            x.bezierCurveTo(300, 50 + i * 24, 700, 70 + i * 24, W2 - 40, 58 + i * 24);
            x.stroke();
          }
        }
        x.font = `900 ${txt.length > 14 ? 88 : 112}px Lilita One, system-ui`;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        if (c.glow) {
          for (const [b, a] of [
            [36, 0.6],
            [14, 0.9],
          ]) {
            x.shadowColor = c.glow;
            x.shadowBlur = b;
            x.globalAlpha = a;
            x.fillStyle = c.glow;
            x.fillText(txt, W2 / 2, H2 / 2 + 4);
          }
          x.globalAlpha = 1;
          x.shadowBlur = 0;
          x.fillStyle = '#FFFFFF';
          x.fillText(txt, W2 / 2, H2 / 2 + 4);
        } else {
          x.lineWidth = 16;
          x.strokeStyle = '#3A2414';
          x.strokeText(txt, W2 / 2, H2 / 2 + 4);
          x.fillStyle = '#FFE7A0';
          x.fillText(txt, W2 / 2, H2 / 2 + 4);
        }
      });
      return new GA.T.Mesh(
        new GA.T.PlaneGeometry(wd, wd / 4),
        new GA.T.MeshBasicMaterial({ map: t, transparent: true, side: GA.T.DoubleSide, fog: !c.glow }),
      );
    };
    const SR = {
      pst_shark: 1.1,
      pst_octo: 1.4,
      pst_parrot: 0.45,
      pst_croc: 1.5,
      pst_turtle: 1.1,
      nst_robot: 0.75,
      nst_alien: 0.65,
      nst_rocket: 0.85,
      nst_ufo: 1.0,
      nst_planet: 1.15,
    };
    // planting per park: pirate = palms/ferns on soil beds edged with stones; neon = glowing crystals and mushrooms on dark beds
    const PL = {
      pirate: {
        palm: 'palm',
        treefern: 'treefern',
        cycad: 'cycad',
        fern: 'fern',
        rock: 'searock',
        stone: 'stone',
        soil: ['#6A4A2E', '#7E5A38', '#5A3E24', '#8E6A44', '#4A3220', '#6E8A3A'],
      },
      neon: {
        palm: 'nst_crystal',
        treefern: 'nst_mush',
        cycad: 'nst_crystal',
        fern: 'nst_mush',
        rock: 'nst_crystal',
        stone: null,
        soil: ['#1E1836', '#2A2248', '#15122A', '#30285A', '#221C40', '#3A2A66'],
      },
    }; // footprint radius of each statue at scale 1
    // PIRATE COVE: the island ground
    const beachT = () =>
      GA._pk3g ||
      (GA._pk3g = GA.canvasT(
        512,
        512,
        (x, w, hh) => {
          const r = L.randomFrom(5);
          x.fillStyle = '#E4C98E';
          x.fillRect(0, 0, w, hh);
          for (let i = 0; i < 3000; i++) {
            x.fillStyle = ['rgba(255,240,200,.45)', 'rgba(190,160,100,.35)', 'rgba(170,140,90,.3)'][i % 3];
            const s = 1 + r() * 2;
            x.fillRect(r() * w, r() * hh, s, s);
          }
          for (let i = 0; i < 16; i++) {
            const cx = r() * w,
              cy = r() * hh,
              s = 26 + r() * 50;
            const g = x.createRadialGradient(cx, cy, 2, cx, cy, s);
            g.addColorStop(0, 'rgba(110,160,70,.75)');
            g.addColorStop(0.7, 'rgba(120,165,75,.45)');
            g.addColorStop(1, 'rgba(120,165,75,0)');
            x.fillStyle = g;
            x.beginPath();
            x.ellipse(cx, cy, s, s * 0.75, r() * 3, 0, TAU);
            x.fill();
            for (let j = 0; j < 40; j++) {
              const a = r() * TAU,
                d = r() * s * 0.8,
                px = cx + Math.cos(a) * d,
                py = cy + Math.sin(a) * d * 0.75;
              x.strokeStyle = 'rgba(70,120,45,.6)';
              x.lineWidth = 1.3;
              x.beginPath();
              x.moveTo(px, py);
              x.lineTo(px + (r() - 0.5) * 4, py - 5 - r() * 4);
              x.stroke();
            }
          }
        },
        true,
      ));
    const groundOn = () => {
      const gnd = GA.X.ground;
      if (!gnd) return;
      if (!GA._pk3gt) {
        const t = beachT();
        t.wrapS = t.wrapT = GA.T.RepeatWrapping;
        t.repeat.set(70, 70);
        GA._pk3gt = t;
      }
      gnd.material.map = GA._pk3gt;
      gnd.material.color?.set('#FFFFFF');
      gnd.material.needsUpdate = true;
      GA.thFlow = GA.thFlow.filter(F => !(F.t && F.t.image && F.t !== GA._pk3gt && F.keep && F.v === 0.04));
    }; // the old lagoon floor no longer drifts
    {
      const sc0 = GA.scene;
      GA.scene = (scene, h) => {
        const r = sc0(scene, h);
        if (isP(h)) groundOn();
        return r;
      };
    }
    {
      const pl0 = GA.place;
      GA.place = (scene, h) => {
        const r = pl0(scene, h);
        if (isP(h)) groundOn();
        return r;
      };
    }

    // Pirate Cove as a park: the island, its creek and its palms
    // PIRATE COVE: the park round the holes
    const pworld = (grp, k) => {
      const P = PL[k],
        T = GA.T,
        lv = grp.userData.live,
        B = GA.lay.box;
      const L0 = GA.thLive;
      GA.thLive = lv;
      const rnd = L.randomFrom(97);
      const put = (name, x, z, s, ry, y) => {
        if (!name) return null;
        const o = kp(k, name);
        o.position.set(x, y == null ? -0.09 : y, z);
        o.scale.setScalar(s);
        o.rotation.y = ry == null ? rnd() * TAU : ry;
        grp.add(o);
        return o;
      };
      // the fish jumped out of the old lagoon floor: on the island they would jump out of the sand
      if (k === PK)
        grp.traverse(o => {
          if (o.name === 'K_fish') o.scale.setScalar(0);
        });
      const hs = GA.HD[k],
        props = grp.children.filter(o => /^K_/.test(o.name)).map(o => [o.position.x, o.position.z]);
      // the lagoon creek through the island, rocks along its banks, wooden bridges where the walks cross
      if (k === PK && GA.lay.stream) {
        const S = GA.lay.stream,
          cv = new T.CatmullRomCurve3(S.map(([x, z]) => new T.Vector3(x, 0, z))),
          n = Math.round(cv.getLength() * 6),
          pts = cv.getSpacedPoints(n),
          pos = [],
          uv = [],
          idx = [];
        let d = 0;
        pts.forEach((p, i) => {
          const q = pts[Math.min(n, i + 1)],
            r = pts[Math.max(0, i - 1)],
            tx = q.x - r.x,
            tz = q.z - r.z,
            l = Math.hypot(tx, tz) || 1;
          if (i) d += p.distanceTo(pts[i - 1]);
          for (const s of [-1, 1]) {
            pos.push(p.x - (tz / l) * s * 0.55, -0.06, p.z + (tx / l) * s * 0.55);
            uv.push(s > 0 ? 1 : 0, d / 1.2);
          }
          if (i) {
            const a = (i - 1) * 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          }
        });
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const t = GA.waterT(false).clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        GA.thFlow.push({ t, v: 0.3, keep: 1 });
        const wm = new T.MeshStandardMaterial({ map: t, color: '#7FE3EE', roughness: 0.2, side: T.DoubleSide });
        grp.add(new T.Mesh(geo, wm));
        pts.forEach((p, i) => {
          if (i % 3) return;
          const q = pts[Math.min(n, i + 1)],
            tx = q.x - p.x,
            tz = q.z - p.z,
            l = Math.hypot(tx, tz) || 1;
          for (const s of [-1, 1]) {
            const x = p.x - (tz / l) * s * 0.66,
              z = p.z + (tx / l) * s * 0.66;
            if (GA.pathD(x, z) < 0.7) continue;
            const o = put('searock', x, z, 0.3 + rnd() * 0.2);
            o.position.y = -0.13;
          }
        });
        for (const [bx, bz, ang] of GA.lay.bridges || []) {
          if (!GA.glb.resort) break;
          const b = GA.dress(GA.glb.resort.getObjectByName('R_S_bridge_J').clone(true));
          b.position.set(bx, -0.09, bz);
          b.rotation.y = -ang;
          grp.add(b);
        }
        // a rock waterfall where the creek starts, a pool at its foot, mist
        const [sx, sz] = S[0],
          [nx, nz] = S[1],
          ang = Math.atan2(nx - sx, nz - sz),
          bx = sx - Math.sin(ang) * 1.4,
          bz = sz - Math.cos(ang) * 1.4;
        for (let i = -3; i <= 3; i++) {
          const o = put(
            'searock',
            bx + Math.cos(ang) * i * 1.0 - Math.sin(ang) * Math.abs(i) * 0.3,
            bz - Math.sin(ang) * i * 1.0 - Math.cos(ang) * Math.abs(i) * 0.3,
            1.8 + (3 - Math.abs(i)) * 0.45,
            rnd() * TAU,
          );
          o.position.y = -0.25;
        }
        const wt = GA.waterT(false).clone();
        wt.needsUpdate = true;
        wt.wrapS = wt.wrapT = T.RepeatWrapping;
        wt.repeat.set(1, 2);
        GA.thFlow.push({ t: wt, v: -1.2, keep: 1 });
        const wf = new T.Mesh(
          new T.PlaneGeometry(1.1, 2.4),
          new T.MeshBasicMaterial({ map: wt, color: '#DDF6FF', transparent: true, opacity: 0.9 }),
        );
        wf.position.set(bx + Math.sin(ang) * 0.7, 1.0, bz + Math.cos(ang) * 0.7);
        wf.rotation.y = ang;
        grp.add(wf);
        const pool = new T.Mesh(
          new T.CircleGeometry(1.3, 32),
          new T.MeshStandardMaterial({ map: wt, color: '#7FE3EE', roughness: 0.2 }),
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(sx, -0.062, sz);
        grp.add(pool);
        for (let j = 0; j < 8; j++) {
          const a = (j / 8) * TAU,
            o = put('searock', sx + Math.cos(a) * 1.38, sz + Math.sin(a) * 1.38, 0.35 + rnd() * 0.25);
          o.position.y = -0.14;
        }
        const gl = GA.glowTex ? GA.glowTex() : null;
        if (gl)
          for (let j = 0; j < 3; j++) {
            const m = new T.Sprite(
              new T.SpriteMaterial({
                map: gl,
                color: '#FFFFFF',
                transparent: true,
                opacity: 0.3,
                depthWrite: false,
                fog: false,
              }),
            );
            m.scale.set(2.2, 1, 1);
            m.position.set(sx + (j - 1) * 0.5, 0.25, sz);
            grp.add(m);
          }
        // fish jump in the creek now and then
        for (let i = 0; i < 5; i++) {
          const p = pts[Math.floor(((i + 0.5) / 5) * n)],
            f = kp(PK, 'fish');
          f.scale.setScalar(2.0);
          f.visible = false;
          grp.add(f);
          const ph = rnd(),
            ry = rnd() * TAU,
            per = 4 + rnd() * 3;
          live((s2, t2) => {
            const u = (((t2 / per + ph) % 1) + 1) % 1;
            f.visible = u < 0.16;
            if (!f.visible) return;
            const q = u / 0.16;
            f.position.set(
              p.x + Math.sin(ry) * (q - 0.5) * 0.7,
              -0.09 + Math.sin(q * Math.PI) * 0.5,
              p.z + Math.cos(ry) * (q - 0.5) * 0.7,
            );
            f.rotation.y = ry + Math.PI;
            f.rotation.x = (0.5 - q) * 2.2;
          });
        }
      }
      // open ground for the big statues and the planting (clear of greens, walks, creek, the tee corridors and the old props)
      const teeV = [];
      hs.forEach((h, i) => {
        const s = GA.lay.slots[i],
          c = Math.cos(s.rot),
          sn = Math.sin(s.rot);
        for (let d = -6.5; d <= 3.01; d += 0.5) {
          const lx = h.tee[0],
            lz = -(h.tee[1] + d);
          teeV.push([s.X + lx * c + lz * sn, s.Z - lx * sn + lz * c]);
        }
      });
      const clear = (x, z) =>
        Math.min(
          GA.feltD(x, z, hs) - 0.8,
          GA.pathD(x, z) - 0.55,
          GA.streamD ? GA.streamD(x, z) - 0.8 : 9,
          ...props.map(([px, pz]) => Math.hypot(px - x, pz - z) - 1.1),
        );
      const cand = [];
      for (let x = B[0] - 3; x <= B[1] + 3; x += 0.4)
        for (let z = B[2] - 2; z <= B[3] + 2; z += 0.4) {
          const jx = x + (rnd() - 0.5) * 0.3,
            jz = z + (rnd() - 0.5) * 0.3,
            c = clear(jx, jz);
          if (c >= 0.3) cand.push([jx, jz, Math.min(c, 1.6)]);
        }
      cand.sort((a, b) => b[2] - a[2]);
      const spots = [];
      for (const [x, z, c] of cand) {
        if (spots.length >= 600) break;
        let R = c;
        for (const s of spots) R = Math.min(R, Math.hypot(s[0] - x, s[1] - z) - s[2] - 0.3);
        if (R < 0.3) continue;
        spots.push([x, z, R]);
      }
      const KO = [],
        STX = [],
        STN = [],
        tall = /^(palm|cycad|treefern|pst_|nst_(robot|alien|rocket|ufo|planet))/,
        ok = (nm, x, z) =>
          !KO.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) &&
          !(tall.test(nm) && (teeV.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 3.2) || GA.feltD(x, z, hs) < 1.5)) &&
          !(/^[pn]st_/.test(nm) && STX.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 4.2));
      // the statues hdecor puts beside each hole: keep the big park statues well away from them
      hs.forEach((h, hi) => {
        const L = (STAT[k] || {})[h.name] || [];
        const sl = GA.lay.slots[hi],
          sc0 = Math.cos(sl.rot),
          sn0 = Math.sin(sl.rot);
        if (!L.length) return;
        const fx = h.felt.flatMap(r => [r.x0, r.x1]),
          fy = h.felt.flatMap(r => [r.y0, r.y1]),
          V = { X0: Math.min(...fx), X1: Math.max(...fx), Y0: Math.min(...fy), Y1: Math.max(...fy) };
        V.MY = (V.Y0 + V.Y1) / 2;
        L.forEach(([nm, ax, dx, ay, dy, sc]) => {
          const lx = V[ax] + dx,
            lz = -(V[ay] + dy),
            p = { x: sl.X + lx * sc0 + lz * sn0, z: sl.Z - lx * sn0 + lz * sc0 };
          STX.push([p.x, p.z]);
          STN.push([p.x, p.z, nm]);
          KO.push([p.x, p.z, (SR[nm] || 1) * sc + 0.3]);
        });
      });
      const putk = (nm, x, z, s, ry) => (nm && ok(nm, x, z) ? put(nm, x, z, s, ry) : null);
      const shadowT = GA.glowTex ? GA.glowTex() : null,
        blob = (x, z, r) => {
          if (!shadowT) return;
          const m = new T.Mesh(
            new T.CircleGeometry(r, 24),
            new T.MeshBasicMaterial({
              map: shadowT,
              color: '#000000',
              transparent: true,
              opacity: k === NK ? 0.4 : 0.28,
              depthWrite: false,
            }),
          );
          m.rotation.x = -Math.PI / 2;
          m.position.set(x, -0.08, z);
          grp.add(m);
        };
      const SK = '_soilP' + k;
      if (!GA[SK])
        GA[SK] = GA.canvasT(
          256,
          256,
          (x, w, hh) => {
            x.fillStyle = P.soil[0];
            x.fillRect(0, 0, w, hh);
            for (let i = 0; i < 2200; i++) {
              x.fillStyle = P.soil[1 + (i % 5)];
              x.save();
              x.translate(Math.random() * w, Math.random() * hh);
              x.rotate(Math.random() * 3);
              x.fillRect(-3, -1, 4 + Math.random() * 5, 2 + Math.random() * 1.5);
              x.restore();
            }
          },
          true,
        );
      const bedM = new T.MeshStandardMaterial({
        map: GA[SK],
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const bedGeo = R => {
        const n = 22,
          p2 = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            r = R * (0.82 + rnd() * 0.3);
          p2.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r));
        }
        const g2 = new T.ShapeGeometry(new T.Shape(p2)),
          uv = g2.attributes.uv,
          ps = g2.attributes.position;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 1.2, ps.getY(i) / 1.2);
        return g2;
      };
      const near = (x, z) => {
        let best = null,
          bd = 1e9;
        for (const s of GA.lay.slots) {
          const c = { x: (s.x0w + s.x1w) / 2, z: (s.z0w + s.z1w) / 2 },
            d = Math.hypot(c.x - x, c.z - z);
          if (d < bd) {
            bd = d;
            best = c;
          }
        }
        return best;
      };
      const BIG =
        k === NK
          ? [
              ['nst_robot', 1.1],
              ['nst_ufo', 1.0],
              ['nst_rocket', 1.1],
              ['nst_alien', 1.1],
              ['nst_planet', 1.0],
              ['nst_robot', 1.1],
              ['nst_rocket', 1.1],
              ['nst_ufo', 1.0],
              ['nst_alien', 1.1],
              ['nst_planet', 1.0],
            ]
          : [
              ['pst_octo', 0.9],
              ['pst_shark', 1.0],
              ['pst_turtle', 0.9],
              ['pst_parrot', 1.1],
              ['pst_croc', 0.85],
              ['pst_shark', 1.0],
              ['pst_octo', 0.9],
              ['pst_turtle', 0.9],
              ['pst_croc', 0.85],
              ['pst_parrot', 1.1],
            ];
      let bi = 0;
      spots.forEach(([x, z, R]) => {
        const r = rnd();
        if (R >= 1.15 && bi < 12) {
          let [nm, sc] = BIG[bi % BIG.length];
          for (
            let q = 0;
            q < BIG.length && STN.some(([sx, sz, sn]) => sn === nm && Math.hypot(sx - x, sz - z) < 9);
            q++
          )
            [nm, sc] = BIG[(bi + q) % BIG.length];
          const rr = SR[nm] * sc;
          if (ok(nm, x, z) && GA.feltD(x, z, hs) > rr + 0.6) {
            bi++;
            const s = near(x, z),
              ry = s ? Math.atan2(s.x - x, s.z - z) + (rnd() - 0.5) * 0.8 : rnd() * TAU,
              o = put(nm, x, z, sc, ry);
            if (nm === 'pst_shark') sharkPond(k, grp, x, z, sc, o);
            const ph = rnd() * 9;
            lv.push({
              kind: 'fn',
              f: (s2, t) => {
                o.rotation.y = ry + Math.sin(t * 0.35 + ph) * 0.1;
                o.scale.y = sc * (1 + 0.015 * Math.sin(t * 1.5 + ph));
              },
            });
            KO.push([x, z, rr]);
            STX.push([x, z]);
            STN.push([x, z, nm]);
            blob(x, z, rr * 0.85);
            putk(P.fern, x + rr * 0.8, z + rr * 0.35, 0.9);
            putk(P.palm, x - rr * 0.9, z + rr * 0.6, k === NK ? 0.8 : 0.9 + rnd() * 0.3);
          }
          return;
        }
        if (R >= 0.7) {
          if (ok(P.fern || 'fern', x, z)) {
            const bed = new T.Mesh(bedGeo(R + 0.15), bedM);
            bed.rotation.x = -Math.PI / 2;
            bed.position.set(x, -0.082, z);
            grp.add(bed);
            for (let j = 0; j < 6; j++) {
              const a = (j / 6) * TAU + rnd() * 0.5;
              put(P.stone, x + Math.cos(a) * (R + 0.12), z + Math.sin(a) * (R + 0.12), 0.8 + rnd() * 0.5);
            }
            if (k === NK && GA.glowTex) {
              const rg = new T.Mesh(
                new T.RingGeometry(R + 0.08, R + 0.16, 40),
                new T.MeshBasicMaterial({
                  color: ['#29E6FF', '#FF3FA4', '#B6FF3B', '#FFE14A'][Math.floor(rnd() * 4)],
                  transparent: true,
                  opacity: 0.8,
                  fog: false,
                }),
              );
              rg.rotation.x = -Math.PI / 2;
              rg.position.set(x, -0.078, z);
              grp.add(rg);
            }
            putk(
              r < 0.3 ? P.palm : r < 0.6 ? P.treefern : P.cycad,
              x,
              z,
              r < 0.3 ? 0.8 + R * 0.4 : r < 0.6 ? 0.7 + R * 0.2 : 0.9 + R * 0.3,
            );
            for (let j = 0; j < 3; j++) {
              const a = rnd() * TAU,
                d = R * (0.45 + rnd() * 0.3);
              putk(
                j ? P.fern : P.rock,
                x + Math.cos(a) * d,
                z + Math.sin(a) * d,
                k === NK ? 0.5 + rnd() * 0.3 : j ? 0.7 + rnd() * 0.4 : 0.25 + rnd() * 0.15,
              );
            }
          }
          return;
        }
        if (r < 0.5) putk(P.fern, x, z, k === NK ? 0.5 + R * 0.4 : 0.8 + R * 0.6);
        else if (r < 0.6) putk(P.palm, x, z, 0.6 + R * 0.35);
        else if (r < 0.85) {
          const o = putk(P.rock, x, z, k === NK ? 0.4 + R * 0.3 : 0.25 + R * 0.3);
          if (o && k === PK) o.position.y = -0.12;
        }
      });
      GA.thLive = L0;
    };
    {
      const w0 = GA.thWorld;
      GA.thWorld = (scene, k) => {
        const had = !!GA.X.sc[k],
          grp = w0(scene, k);
        if (k === PK && !had) {
          try {
            pworld(grp, k);
          } catch (e) {
            console.warn('pirate park', e);
          }
        }
        if (k === NK && !had) {
          try {
            pworld(grp, k);
          } catch (e) {
            console.warn('neon park', e);
          }
        }
        return grp;
      };
    }

    // Pirate Cove and Neon Nights as parks: the big statues
    // the name sign by every tee, and statues beside each hole
    const STAT = {
      pirate: {
        Gangplank: [['pst_shark', 'X0', -1.9, 'Y1', -1.1, 0.8, 1.3]],
        'Low Tide': [['pst_turtle', 'X0', -1.4, 'Y1', -1.3, 0.8, 1.5]],
        'Rocking Deck': [['pst_parrot', 'X1', 1.0, 'Y1', -1.6, 0.9, -1.5]],
        'Cannon Shot': [['pst_parrot', 'X0', -0.9, 'Y1', -1.0, 0.9, 1.4]],
        'Barrel Roll': [['pst_croc', 'X1', 1.5, 'MY', -0.6, 0.7, -1.6]],
        'Shark Lagoon': [['pst_shark', 'X1', 1.5, 'Y1', -1.6, 0.8, -1.4]],
        'Treasure Island': [
          ['pst_turtle', 'X0', -1.4, 'Y0', 1.7, 0.7, 1.5],
          ['pst_parrot', 'X1', 0.9, 'Y0', 1.2, 0.8, -1.4],
        ],
        'Skull Cave': [['pst_octo', 'X0', -1.6, 'Y0', 2.0, 0.7, 1.4]],
        'X Marks the Spot': [
          ['pst_croc', 'X0', -1.7, 'Y1', -2.2, 0.7, 1.6],
          ['pst_parrot', 'X1', 0.9, 'Y0', 1.6, 0.85, -1.5],
        ],
      },
      neon: {
        'Light Tunnel': [['nst_robot', 'X0', -1.3, 'Y1', -1.6, 0.8, 1.4]],
        'Pinball Alley': [['nst_alien', 'X1', 1.3, 'MY', 0, 0.85, -1.4]],
        'Laser Grid': [['nst_rocket', 'X1', 1.4, 'Y0', 1.8, 0.75, -1.4]],
        'Flipper Fun': [['nst_ufo', 'X0', -1.5, 'Y1', -1.8, 0.7, 1.4]],
        Turntable: [['nst_planet', 'X0', -1.5, 'Y1', -1.2, 0.65, 1.4]],
        'Warp Zone': [['nst_alien', 'X0', -1.2, 'Y1', -1.4, 0.85, 1.4]],
        'Bank Shot': [['nst_robot', 'X1', 1.3, 'Y0', 1.0, 0.8, -1.4]],
        'Glow Maze': [['nst_rocket', 'X1', 1.6, 'MY', 0, 0.75, -1.4]],
        Jackpot: [
          ['nst_ufo', 'X0', -1.6, 'Y1', -2.0, 0.7, 1.4],
          ['nst_robot', 'X1', 1.2, 'Y0', 1.4, 0.8, -1.4],
        ],
      },
    };
    // a lagoon pond under every shark statue, so the shark leaps out of the water, not the sand
    const sharkPond = (k, par, x, z, sc, sh) => {
      const T = GA.T;
      if (!GA._shPondT) {
        const t = GA.waterT(false).clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(2, 2);
        GA.thFlow.push({ t, v: 0.25, keep: 1 });
        GA._shPondT = t;
      }
      const R = 1.35 * sc,
        n = 28,
        p2 = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          r = R * (0.92 + 0.1 * Math.sin(i * 2.3) + 0.05 * Math.sin(i * 5.1));
        p2.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
      const m = new T.Mesh(
        new T.ShapeGeometry(new T.Shape(p2)),
        new T.MeshStandardMaterial({
          map: GA._shPondT,
          color: '#7FE3EE',
          roughness: 0.2,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, -0.07, z);
      par.add(m);
      for (let j = 0; j < 11; j++) {
        const a = (j / 11) * Math.PI * 2 + 0.3,
          d = R * (1.02 + 0.06 * Math.sin(j * 3.7)),
          o = kp(k, 'searock');
        if (!o) break;
        o.scale.setScalar((0.3 + 0.2 * Math.abs(Math.sin(j * 1.9))) * Math.max(0.8, sc));
        o.position.set(x + Math.cos(a) * d, -0.14 - o.scale.x * 0.3, z + Math.sin(a) * d);
        o.rotation.y = j * 1.3;
        par.add(o);
      }
      if (sh) {
        // the shark swims IN the pool: body under the surface, only the head and dorsal fin break the water, slowly cruising round
        sh.traverse(c => {
          if (/wave|foam/.test(c.name || '')) c.visible = false;
          c.castShadow = false;
        });
        const pv = new T.Group(),
          tl = new T.Group();
        pv.position.set(x, -0.07, z);
        tl.position.set(-R * 0.28, -0.03 * sc, 0);
        tl.rotation.x = 0.26;
        par.add(pv);
        pv.add(tl);
        sh.parent?.remove(sh);
        const yc = new T.Group();
        yc.rotation.y = -sh.rotation.y;
        tl.add(yc);
        sh.position.set(0, -1.55 * sc, 0);
        yc.add(sh);
        const ph = x * 0.7 + z * 0.3;
        pv.userData.swim = { ph, sc, tl };
        (GA._shSwim = GA._shSwim || []).push(pv);
      }
    };
    const hdecor = (h, g, k) => {
      const T = GA.T,
        N = h.name,
        fx = h.felt.flatMap(r => [r.x0, r.x1]),
        fy = h.felt.flatMap(r => [r.y0, r.y1]),
        V = { X0: Math.min(...fx), X1: Math.max(...fx), Y0: Math.min(...fy), Y1: Math.max(...fy) };
      V.MY = (V.Y0 + V.Y1) / 2;
      const at = (x, y, l) => wpos(T, h, x, y, l || 0),
        ix = Math.max(
          0,
          (GA.HD[k] || []).findIndex(q => q.name === N),
        );
      const put = (name, x, y, s, ry) => {
        const o = kp(k, name);
        o.scale.setScalar(s);
        o.position.copy(at(x, y, 0));
        o.rotation.y = ry || 0;
        g.add(o);
        return o;
      };
      {
        const sy = V.Y0 + 1.6,
          sx = V.X0 - 0.75;
        if (k === PK) put('dsign', sx, sy, 0.55, 0.5);
        else {
          const p = new T.Mesh(
            new T.CylinderGeometry(0.03, 0.03, 0.7, 8),
            new T.MeshBasicMaterial({ color: '#29E6FF' }),
          );
          p.position.copy(at(sx, sy, 0.35));
          g.add(p);
        }
        const pl = plank(
          N.toUpperCase(),
          0.78,
          k === NK
            ? {
                bg: 'rgba(20,10,40,.92)',
                rim: ['#FF3FA4', '#29E6FF', '#FFE14A', '#B6FF3B'][ix % 4],
                glow: ['#FF3FA4', '#29E6FF', '#FFE14A', '#B6FF3B'][ix % 4],
              }
            : null,
        );
        pl.position.copy(at(sx, sy, 0));
        pl.position.y = -0.09 + (k === NK ? 0.72 : 1.25 * 0.55);
        pl.position.x += Math.sin(0.5) * 0.04;
        pl.position.z += Math.cos(0.5) * 0.04;
        pl.rotation.y = 0.5;
        g.add(pl);
      }
      ((STAT[k] || {})[N] || []).forEach(([nm, ax, dx, ay, dy, sc, ry], i) => {
        const x = V[ax] + dx,
          y = V[ay] + dy,
          o = put(nm, x, y, sc, ry),
          ph = ix * 1.7 + i * 2.3;
        if (nm === 'pst_shark') sharkPond(k, g, o.position.x, o.position.z, sc, o);
        const shT = GA.glowTex ? GA.glowTex() : null;
        if (shT) {
          const rr = (SR[nm] || 1) * sc,
            m = new T.Mesh(
              new T.CircleGeometry(rr * 0.8, 24),
              new T.MeshBasicMaterial({
                map: shT,
                color: '#000000',
                transparent: true,
                opacity: k === NK ? 0.0 : 0.28,
                depthWrite: false,
              }),
            );
          m.rotation.x = -Math.PI / 2;
          m.position.copy(at(x, y, 0));
          m.position.y = -0.08;
          g.add(m);
        }
        live((s2, t) => {
          o.rotation.y = ry + Math.sin(t * 0.4 + ph) * 0.12;
          o.scale.y = sc * (1 + 0.02 * Math.sin(t * 1.7 + ph));
        });
      });
    };
    {
      const d0 = GA.thDecor;
      GA.thDecor = (h, g) => {
        d0(h, g);
        const k = GA.thk(h);
        if (k !== PK && k !== NK) return;
        try {
          hdecor(h, g, k);
        } catch (e) {
          console.warn('park decor', e);
        }
        // Neon: the holes stand in the open park like Dino
        if (k === NK) {
          const rg = g.children.find(o => o.name === 'n3room');
          if (rg) g.remove(rg);
          if (GA.N3) {
            GA.N3.room = null;
            GA.N3.vaultR = null;
          }
        }
      };
    }
    // remember the themed ground each time a themed course is set up (restored below if the resort park's late load swaps it)
    for (const fn of ['scene', 'place']) {
      const f0 = GA[fn];
      GA[fn] = (scene, h) => {
        const r = f0(scene, h),
          k = GA.thk(h),
          m = GA.X.ground && GA.X.ground.material;
        if (k && m && m.map) GA._thGM = { k, map: m.map };
        return r;
      };
    }
    // the resort park (or the Christmas village) can finish loading after a themed course has been set up: keep it hidden on themed courses
    {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        const X = GA.X,
          k = X.course;
        if (k && GA.TH[k]) {
          for (const q of ['park', 'xmas']) {
            const g = X.sc[q];
            if (g && g.visible) g.visible = false;
          }
          // its loading can put the grass back on the ground: keep the themed ground
          const m = X.ground && X.ground.material;
          if (m) {
            if (GA._thGM && GA._thGM.k === k && m.map !== GA._thGM.map) {
              m.map = GA._thGM.map;
              m.needsUpdate = true;
            }
          }
        }
      };
    }
  }
  {
    // Pirate Cove's island: loads the landscape made in Blender
    /*
     * Pirate Cove becomes one sculpted island landscape made in Blender (world/pirate_world.py ->
     * art/golf/pirate_world.glb): grass mounds, sandstone rockwork with two waterfalls at the back, a
     * stream in a real channel with banks, beaches, palms in groups and layered shrubs. The flat sand
     * ground, the sprinkled rocks/ferns/palms/beds and the park statues go; greens become green carpet.
     * Holes, physics and the ball are untouched. Nothing here changes any other course.
     */
    const PK = 'pirate';
    {
      GA.pwLoad = () =>
        GA.pwP ||
        (GA.pwP = import('../c3d/vendor/clue3d/GLTFLoader.js')
          .then(GL => new GL.GLTFLoader().loadAsync('./art/golf/pirate_world.glb?v=2f'))
          .then(g => {
            GA.glb.pworld = g.scene;
            const w = GA._pw3wait;
            if (w && !w._pw3) {
              w._pw3 = 1;
              try {
                pw3(w);
              } catch (e) {
                console.warn('pirate world', e);
              }
            }
          })
          .catch(e => console.warn('pirate world', e)));
    }
    // green carpet for the sand greens (deck greens stay wood)
    GA.carpetDraw = (x, w, hh) => {
      x.fillStyle = '#3E9F48';
      x.fillRect(0, 0, w, hh);
      for (let i = 0; i < 9000; i++) {
        const v = Math.random();
        x.fillStyle = v < 0.5 ? 'rgba(30,110,45,.35)' : v < 0.85 ? 'rgba(110,190,95,.30)' : 'rgba(20,80,35,.35)';
        x.fillRect(Math.random() * w, Math.random() * hh, 1.6, 1.6);
      }
      x.strokeStyle = 'rgba(255,255,255,.04)';
      x.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        x.beginPath();
        x.moveTo(0, (i * hh) / 6);
        x.lineTo(w, (i * hh) / 6);
        x.stroke();
      }
    };
    const HIDE = /^K_(searock|fern|stone|palm|cycad|treefern|pst_)/;
    const flowT = (v, rx, ry) => {
      const t = GA.waterT(false).clone();
      t.needsUpdate = true;
      t.wrapS = t.wrapT = GA.T.RepeatWrapping;
      if (rx) t.repeat.set(rx, ry);
      GA.thFlow.push({ t, v, keep: 1 });
      return t;
    };

    // Pirate Cove's island: puts the landscape in place
    function pw3(grp) {
      const T = GA.T;
      if (GA.X.ground) GA.X.ground.visible = false;

      grp.children.forEach(o => {
        if (HIDE.test(o.name)) {
          o.visible = false;
          return;
        }
        let m = null;
        o.traverse(q => {
          if (!m && q.isMesh) m = q;
        });
        if (o.isSprite) {
          o.visible = false;
          return;
        }
        if (!m || !m.material || !m.material.color) return;
        const c = m.material.color.getHexString(),
          gt = m.geometry.type;
        if (
          (gt === 'ShapeGeometry' && (c === 'eed49c' || c === 'd9b87a' || (c === 'ffffff' && o.type === 'Mesh'))) ||
          (gt === 'CircleGeometry' && (c === '000000' || c === '7fe3ee')) ||
          (c === '7fe3ee' && (gt === 'BufferGeometry' || gt === 'ShapeGeometry')) ||
          (gt === 'PlaneGeometry' && c === 'ddf6ff') ||
          (gt === 'RingGeometry' && c === 'ffffff') ||
          (gt === 'BufferGeometry' && c === 'ffffff' && m.material.map && o.type === 'Mesh') ||
          (gt === 'CylinderGeometry' && (c === '7a4e2c' || c === '5a3a1e'))
        )
          o.visible = false;
      });
      // the sea ring becomes a full disc (same texture mapping) so the island's beach runs under real sea, no seam
      grp.children.forEach(o => {
        if (
          o.isMesh &&
          o.geometry.type === 'RingGeometry' &&
          o.material.color &&
          o.material.color.getHexString() === '5fd3e6'
        ) {
          const pr = o.geometry.parameters;
          o.geometry.dispose();
          o.geometry = new T.RingGeometry(0.3, pr.outerRadius, pr.thetaSegments, 10);
          o.position.y = -0.3;
        }
      });
      const w = GA.glb.pworld.clone(true);
      w.name = 'PW3';
      const wm = new T.MeshStandardMaterial({
        map: flowT(0.3, 1, 1),
        color: '#5FD0DE',
        roughness: 0.15,
        metalness: 0.05,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });

      const fm = new T.MeshBasicMaterial({
        map: flowT(-1.4, 1, 1),
        color: '#E6FAFF',
        transparent: true,
        opacity: 0.92,
        side: T.DoubleSide,
      });
      w.traverse(o => {
        if (!o.isMesh) return;
        const n = o.name || '',
          pn = (o.parent && o.parent.name) || '';
        if (/foam/.test(n + pn)) {
          o.material = new T.MeshStandardMaterial({
            color: '#FFFFFF',
            roughness: 0.6,
            transparent: true,
            opacity: 0.85,
          });
          return;
        }
        if (/(^|_)W_/.test(n) || /(^|_)W_/.test(pn)) {
          const g = o.geometry,
            p = g.attributes.position,
            uv = new Float32Array(p.count * 2),
            fall = /fall\d*$/.test(n) || (/fall\d*$/.test(pn) && !/pool|top|foam/.test(n));
          o.updateWorldMatrix(true, false);
          const v = new T.Vector3();
          for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
            if (fall) {
              uv[i * 2] = v.x / 1.6;
              uv[i * 2 + 1] = v.y / 1.4;
            } else {
              uv[i * 2] = v.x / 3.2;
              uv[i * 2 + 1] = v.z / 3.2;
            }
          }
          g.setAttribute('uv', new T.BufferAttribute(uv, 2));
          if (/sea/.test(n + pn)) {
            o.visible = false;
            return;
          }
          o.material = fall ? fm : wm;
          o.receiveShadow = true;
          return;
        }
        const mt = o.material;
        if (mt && o.geometry.attributes.color) {
          mt.vertexColors = true;
          mt.color.set('#FFFFFF');
          if (/terrain/.test(n + pn)) {
            // close-up detail: a near-white grass/sand grain tiled over the painted colours (uv from the ground plan)
            if (!GA._pwGT) {
              GA._pwGT = GA.canvasT(
                512,
                512,
                (x, W2, H2) => {
                  x.fillStyle = '#E6E6E6';
                  x.fillRect(0, 0, W2, H2);
                  for (let i = 0; i < 26000; i++) {
                    const v = Math.random(),
                      px = Math.random() * W2,
                      py = Math.random() * H2;
                    x.strokeStyle =
                      v < 0.45 ? 'rgba(255,255,255,.55)' : v < 0.85 ? 'rgba(150,150,150,.45)' : 'rgba(90,90,90,.4)';
                    x.lineWidth = 1.4;
                    x.beginPath();
                    x.moveTo(px, py);
                    x.lineTo(px + (Math.random() - 0.5) * 3, py - 3 - Math.random() * 5);
                    x.stroke();
                  }
                  for (let i = 0; i < 40; i++) {
                    const g = x.createRadialGradient(0, 0, 0, 0, 0, 60);
                    g.addColorStop(0, `rgba(${Math.random() < 0.5 ? '255,255,255' : '120,120,120'},.18)`);
                    g.addColorStop(1, 'rgba(128,128,128,0)');
                    x.save();
                    x.translate(Math.random() * W2, Math.random() * H2);
                    x.fillStyle = g;
                    x.fillRect(-60, -60, 120, 120);
                    x.restore();
                  }
                },
                true,
              );
              GA._pwGT.wrapS = GA._pwGT.wrapT = T.RepeatWrapping;
            }
            const g = o.geometry,
              p = g.attributes.position,
              uv = new Float32Array(p.count * 2);
            o.updateWorldMatrix(true, false);
            const v = new T.Vector3();
            for (let i = 0; i < p.count; i++) {
              v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
              uv[i * 2] = v.x / 2.2;
              uv[i * 2 + 1] = v.z / 2.2;
            }
            g.setAttribute('uv', new T.BufferAttribute(uv, 2));
            mt.map = GA._pwGT;
            mt.color.set('#FFFFFF');
            mt.needsUpdate = true;
          }
        }
        if (mt) {
          mt.roughness = Math.max(0.7, mt.roughness || 0);
          mt.metalness = 0;
          if (/leaf|shrub|flower/.test(mt.name || '')) mt.side = T.DoubleSide;
        }
        o.castShadow = !/terrain/.test(n + pn);
        o.receiveShadow = true;
      });
      grp.add(w);
      try {
        GA.pwLife(w, grp);
      } catch (e) {
        console.warn('pirate life', e);
      }
      // props that stay (ship, crabs, huts, dock, barrels...) sit on the new ground
      const ter = [];
      w.traverse(o => {
        if (o.isMesh && /terrain/.test((o.name || '') + ((o.parent && o.parent.name) || ''))) ter.push(o);
      });
      if (ter.length) {
        const rc = new T.Raycaster(),
          dn = new T.Vector3(0, -1, 0);
        grp.updateMatrixWorld(true);
        GA.pwH = (x, z) => {
          rc.set(new T.Vector3(x, 40, z), dn);
          const h = rc.intersectObjects(ter, false)[0];
          return h ? h.point.y : -0.09;
        };
        grp.children.forEach(o => {
          if (!o.visible || !/^K_(crab|hut|barrels|anchor|chest|cannon|jolly)/.test(o.name)) return;
          const y = GA.pwH(o.position.x, o.position.z);
          if (y > -0.3) o.position.y = y;
        });
      }
    }

    // Pirate Cove's island: the camera in the cave, birds, water and boats
    // the shared flat ground plane is put back by other code (park loading, course switches): keep it off on Pirate Cove only
    // chase camera never ends up inside the skull or a big statue: if one sits between the camera and the ball, the camera eases up and over it
    GA.pwCaveSide = 1; // in the Skull Cave the camera steps outside to the side of the tunnel (like a TV golf replay cam); arches in front go see-through
    GA.pwCamOcc = (W, dt) => {
      const T = GA.T;
      if (!W.scene || !W.cam) return;
      if (W._occH !== W.h) {
        W._occH = W.h;
        W._occ = [];
        W.scene.traverse(o => {
          if (!o.isMesh || !o.visible) return;
          let a = o,
            hit = 0;
          while (a && !hit) {
            if (/skullgate|skulleyes|cavearch|eyewall|pst_|ship|hut/i.test(a.name || '')) hit = 1;
            a = a.parent;
          }
          if (hit) W._occ.push(o);
        });
      }
      const rc = GA._occRC || (GA._occRC = new T.Raycaster()),
        L0 = W.camL.clone(),
        want = new T.Vector3();
      let hits = [];
      if (W._occ.length)
        for (const up of [0, 0.6, 1.2]) {
          const d = W.camP
              .clone()
              .add(new T.Vector3(0, up, 0))
              .sub(L0),
            dist = d.length();
          rc.set(L0, d.normalize());
          rc.far = dist + 0.4;
          want.set(0, up, 0);
          hits = rc.intersectObjects(W._occ, false);
          if (!hits.length) break;
        }
      const off = W._occOff || (W._occOff = new T.Vector3());
      off.lerp(want, Math.min(1, dt * 3.5));
      if (off.lengthSq() > 1e-4) {
        W.cam.position.copy(W.camP).add(off);
        W.cam.lookAt(W.camL);
      }
      // whatever still blocks the view turns see-through, then fades back in
      const fade = W._occF || (W._occF = new Map()),
        hitSet = new Set(hits.map(h => h.object));
      hitSet.forEach(o => {
        if (!fade.has(o)) {
          const m0 = o.material,
            m = (Array.isArray(m0) ? m0 : [m0]).map(x => {
              const c = x.clone();
              c.transparent = true;
              return c;
            });
          fade.set(o, { m0, m, a: 1 });
          o.material = Array.isArray(m0) ? m : m[0];
        }
      });
      fade.forEach((f, o) => {
        const tgt = hitSet.has(o) ? 0.22 : 1;
        f.a += (tgt - f.a) * Math.min(1, dt * 6);
        f.m.forEach(x => {
          x.opacity = f.a;
          x.depthWrite = f.a > 0.95;
        });
        if (f.a > 0.985 && !hitSet.has(o)) {
          o.material = f.m0;
          fade.delete(o);
        }
      });
    };
    // living island: wind sway on palms, bushes, ferns, grass + flowers; waterfall mist; butterflies; drifting clouds
    GA.pwLife = (w, grp) => {
      const T = GA.T,
        WT = { value: 0 },
        cache = {},
        K = { palm: 0.006, shrub: 0.09, fern: 0.13, ledge: 0.1, tuft: 1.1, flower: 1.4 };
      const sway = (mt, k, key) => {
        const id = mt.uuid + key;
        if (cache[id]) return cache[id];
        const m = mt.clone();
        m.onBeforeCompile = sh => {
          sh.uniforms.uWT = WT;
          sh.uniforms.uWK = { value: k };
          sh.vertexShader =
            'uniform float uWT; uniform float uWK;\n' +
            sh.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
          { vec3 op = modelMatrix[3].xyz; float ph = op.x * .37 + op.z * .29; float hh = max(transformed.y, 0.); float a = hh * hh * uWK;
            float gust = .75 + .25 * sin(uWT * .35 + op.x * .05);
            transformed.x += a * gust * (sin(uWT * 1.3 + ph) * .8 + sin(uWT * 2.9 + ph * 1.7) * .22); transformed.z += a * gust * sin(uWT * 1.05 + ph * 1.3) * .55; }`,
            );
        };
        m.customProgramCacheKey = () => 'pwsway' + k;
        return (cache[id] = m);
      };
      const pools = [],
        flw = [];
      w.traverse(o => {
        if (!o.isMesh) return;
        let a = o,
          kind = null;
        while (a && !kind) {
          const m = /PW_(palm|shrub|fern|ledge|tuft|flower)/.exec(a.name || '');
          if (m) kind = m[1];
          a = a.parent;
        }
        if (kind) {
          o.material = Array.isArray(o.material)
            ? o.material.map(m => sway(m, K[kind], kind))
            : sway(o.material, K[kind], kind);
          if (kind === 'flower' || kind === 'tuft') o.castShadow = false;
          if (kind === 'flower') flw.push(o);
        }
        if (/W_pool/.test(o.name || '') || /W_pool/.test((o.parent && o.parent.name) || '')) pools.push(o);
        if (/_foam/.test(o.name || '') || /_foam/.test((o.parent && o.parent.name) || '')) {
          o.userData.fo = 1;
          (GA._pwFoam = GA._pwFoam || []).push(o);
        }
      });
      // soft round puff texture for mist + clouds
      const puff =
        GA._pwPuff ||
        (GA._pwPuff = GA.canvasT(
          64,
          64,
          (x, W2, H2) => {
            const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, 'rgba(255,255,255,.95)');
            g.addColorStop(0.6, 'rgba(255,255,255,.45)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g;
            x.fillRect(0, 0, W2, H2);
          },
          true,
        ));
      const mist = [];
      pools.forEach(pl => {
        pl.updateWorldMatrix(true, false);
        const c = new T.Vector3().setFromMatrixPosition(pl.matrixWorld);
        for (let i = 0; i < 14; i++) {
          const sp = new T.Sprite(
            new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }),
          );
          sp.userData = { c, ph: i / 14, a: Math.random() * 6.28, r: 0.4 + Math.random() * 0.9 };
          grp.add(sp);
          mist.push(sp);
        }
      });
      const bf = [],
        cols = ['#FF8FB8', '#FFD447', '#7FD3FF', '#FFFFFF', '#FFA24A'],
        wg = new T.PlaneGeometry(0.12, 0.1);
      wg.translate(0.06, 0, 0);
      for (let i = 0; i < Math.min(14, flw.length); i++) {
        const f = flw[Math.floor((i * flw.length) / 14)];
        f.updateWorldMatrix(true, false);
        const c = new T.Vector3().setFromMatrixPosition(f.matrixWorld),
          b = new T.Group(),
          m = new T.MeshBasicMaterial({ color: cols[i % cols.length], side: T.DoubleSide }),
          l = new T.Mesh(wg, m),
          r = new T.Mesh(wg, m);
        r.scale.x = -1;
        b.add(l, r);
        b.userData = { c, l, r, ph: Math.random() * 9, sp: 0.5 + Math.random() * 0.4 };
        grp.add(b);
        bf.push(b);
      }
      // a few fat cartoon clouds drifting round the sky
      const cl = new T.Group(),
        cm = new T.MeshLambertMaterial({ color: '#FFFFFF', emissive: '#DDE8F2', emissiveIntensity: 0.5 }),
        sg = new T.SphereGeometry(1, 16, 12);
      for (let i = 0; i < 7; i++) {
        const c = new T.Group();
        for (let j = 0; j < 5; j++) {
          const m = new T.Mesh(sg, cm),
            rr = 2.2 + Math.random() * 1.6;
          m.scale.set(rr, rr * 0.7, rr);
          m.position.set((j - 2) * 2.2 + Math.random(), Math.random() * 0.8 + (j === 2 ? 1 : 0), Math.random() * 1.5);
          c.add(m);
        }
        const a = (i / 7) * 6.28;
        c.position.set(Math.cos(a) * 60, 16 + Math.random() * 6, -18 + Math.sin(a) * 60);
        c.lookAt(0, c.position.y, -18);
        cl.add(c);
      }
      grp.add(cl);
      GA._pwLife = t => {
        WT.value = t;
        mist.forEach(sp => {
          const u = (t * 0.32 + sp.userData.ph) % 1,
            d = sp.userData;
          sp.position.set(
            d.c.x + Math.cos(d.a + t * 0.2) * d.r * (0.6 + u),
            d.c.y + 0.1 + u * 1.6,
            d.c.z + Math.sin(d.a + t * 0.2) * d.r * (0.6 + u),
          );
          sp.scale.setScalar(0.5 + u * 1.3);
          sp.material.opacity = 0.55 * Math.sin(u * Math.PI);
        });
        (GA._pwFoam || []).forEach((o, i) => {
          const k = 1 + 0.045 * Math.sin(t * 2.4 + i);
          o.scale.set(k, 1, k);
        });
        bf.forEach(b => {
          const d = b.userData,
            q = t * d.sp + d.ph;
          b.position.set(
            d.c.x + Math.sin(q * 1.3) * 0.9 + Math.sin(q * 3.1) * 0.15,
            d.c.y + 0.35 + Math.sin(q * 2.2) * 0.18 + Math.abs(Math.sin(q * 7)) * 0.05,
            d.c.z + Math.cos(q) * 0.8,
          );
          b.rotation.y = Math.atan2(Math.cos(q * 1.3) * 1.3, -Math.sin(q));
          const fl = Math.sin(t * 22 + d.ph) * 1.1;
          d.l.rotation.y = fl;
          d.r.rotation.y = -fl;
        });
        cl.rotation.y = t * 0.004;
      };
    };
    {
      const tickBefore = GA.thTick;
      GA.thTick = (secs, t) => {
        tickBefore(secs, t);
        const X = GA.X,
          g = X.ground;
        if (!g) return;
        const on = X.course === PK && X.sc[PK] && X.sc[PK]._pw3;
        if (on && GA._pwGT && g.parent && (GA._pwLC = (GA._pwLC || 0) + 1) % 30 === 1) {
          // the game's flat lawn cut-outs (pale green) take the island's grass look
          g.parent.traverse(o => {
            if (
              !o.isMesh ||
              o._pwL ||
              !o.geometry ||
              o.geometry.type !== 'ShapeGeometry' ||
              !o.material.color ||
              o.material.color.getHexString() !== '4e9f3f'
            )
              return;
            o._pwL = 1;
            if (!GA._pwLM)
              GA._pwLM = new GA.T.MeshStandardMaterial({
                color: '#3C9530',
                map: GA._pwGT,
                roughness: 0.95,
                metalness: 0,
              });
            const gg = o.geometry,
              pp = gg.attributes.position,
              uv = new Float32Array(pp.count * 2),
              v = new GA.T.Vector3();
            o.updateWorldMatrix(true, false);
            for (let i = 0; i < pp.count; i++) {
              v.fromBufferAttribute(pp, i).applyMatrix4(o.matrixWorld);
              uv[i * 2] = v.x / 2.2;
              uv[i * 2 + 1] = v.z / 2.2;
            }
            gg.setAttribute('uv', new GA.T.BufferAttribute(uv, 2));
            o.material = GA._pwLM;
            o.receiveShadow = true;
          });
        }
        if (on && GA.p2Frame && !GA.p2Frame._occ) {
          const f0 = GA.p2Frame;
          GA.p2Frame = function (W, f, bp, now, t, dt) {
            const r = f0.apply(this, arguments);
            attempt(() => GA.pwCamOcc(W, dt));
            return r;
          };
          GA.p2Frame._occ = 1;
        }
        if (on && GA._pwLife) GA._pwLife(t);
        if (GA._shSwim && GA._shSwim.length) {
          if ((GA._shC = (GA._shC || 0) + 1) % 90 === 0)
            GA._shSwim = GA._shSwim.filter(p => {
              let a = p;
              while (a.parent) a = a.parent;
              return a.isScene;
            });
          GA._shSwim.forEach(pv => {
            const d = pv.userData.swim;
            pv.rotation.y = d.ph + t * 0.22;
            d.tl.position.y = -0.03 * d.sc + Math.sin(t * 1.3 + d.ph) * 0.035 * d.sc;
            d.tl.rotation.x = 0.26 + Math.sin(t * 1.3 + d.ph + 1) * 0.05;
            d.tl.rotation.z = Math.sin(t * 0.9 + d.ph) * 0.06;
          });
        }
        if (on && g.visible) {
          g.visible = false;
          GA._pwGH = 1;
        } else if (!on && GA._pwGH && !g.visible) {
          g.visible = true;
          GA._pwGH = 0;
        }
      };
    }
    {
      const w0 = GA.thWorld;
      GA.thWorld = (scene, k) => {
        const grp = w0(scene, k);
        if (k === PK && !grp._pw3) {
          if (GA.glb.pworld) {
            grp._pw3 = 1;
            try {
              pw3(grp);
            } catch (e) {
              console.warn('pirate world', e);
            }
          } else GA._pw3wait = grp;
        }
        return grp;
      };
    }
  }
  // Mini Golf: the finish over the whole picture (ui/shine.js), and the grass and shadows that are added once it is there
  GA.finish = (R, T, scene) => {
    const added = new Set();
    /* each extra is tried on its own, so one that fails never takes the picture with it */
    const careful = (name, work) => {
      if (added.has(name + ' failed')) return;
      try {
        work();
      } catch (error) {
        added.add(name + ' failed');
        report(error);
      }
    };
    const once = (name, work) => {
      if (added.has(name) || !window.currentWorld) return;
      added.add(name);
      careful(name, work);
    };
    addShine(R, T, scene, {
      level: () => (ONE_PHONE ? 0 : 2),
      dressPlain: ONE_PHONE,
      eachFrame(sc, cam) {
        once('grass', () => GA.gfx3(R, T, sc, currentWorld()));
        once('surfaces', () => GA.gfx4(R, T, sc, currentWorld()));
        careful('surfaces each frame', () => GA.gfx4Frame && GA.gfx4Frame(sc, cam));
        careful('grass each frame', () => GA.gfx3Frame && GA.gfx3Frame(sc, cam));
      },
    });
  };

  // Mini Golf: blades of grass, haze and light in the air
  /*
   * lusher grass, shiny toy materials, smoother hair, painted sky, sparkly water, ball trail + cup
   * sparkle. Everything is added on top of the course as it loads; knob window.golfCourseFinish = 0 turns it
   * off.
   */
  GA.gfx3 = function (R, T, scene, W) {
    const U = { uT: { value: 0 } };
    const hsl = c => c.getHSL({});
    const MC = new WeakMap();
    const mapCol = t => {
      if (!t || !t.image) return null;
      if (MC.has(t.image)) return MC.get(t.image);
      let r = null;
      attempt(() => {
        const im = t.image,
          c = document.createElement('canvas');
        c.width = c.height = 8;
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0, 8, 8);
        const d = x.getImageData(0, 0, 8, 8).data;
        let a = [0, 0, 0];
        for (let i = 0; i < 256; i += 4) {
          a[0] += d[i];
          a[1] += d[i + 1];
          a[2] += d[i + 2];
        }
        r = new T.Color(a[0] / 64 / 255, a[1] / 64 / 255, a[2] / 64 / 255);
      });
      MC.set(t.image, r);
      return r;
    };
    // 2. grass: mowing stripes + fine texture on the greens, soft variation on lawns (world space, no UVs needed)
    const grassify = (m, felt) => {
      if (m.userData.g3) return;
      m.userData.g3 = 1;
      const ob = m.onBeforeCompile,
        ck = m.customProgramCacheKey;
      m.onBeforeCompile = function (p, r) {
        if (ob) ob.call(this, p, r);
        p.vertexShader = p.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vG3W;')
          .replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nvG3W = (modelMatrix * vec4(transformed, 1.)).xyz;',
          );
        p.fragmentShader = p.fragmentShader
          .replace(
            '#include <common>',
            '#include <common>\nvarying vec3 vG3W;\nfloat g3h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat g3n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(g3h(i), g3h(i + vec2(1, 0)), f.x), mix(g3h(i + vec2(0, 1)), g3h(i + vec2(1, 1)), f.x), f.y); }',
          )
          .replace(
            '#include <map_fragment>',
            '#include <map_fragment>\n' +
              (felt
                ? '{ vec2 q = vG3W.xz; float st = smoothstep(-.08, .08, sin((q.x + q.y) * 3.3)); float fn = g3n(q * 38.) * .6 + g3n(q * 90.) * .4; diffuseColor.rgb *= .93 + st * .1 + (fn - .5) * .07; }'
                : '{ vec2 q = vG3W.xz; float n1 = g3n(q * .35), n2 = g3n(q * 6.), n3 = g3n(q * 40.); diffuseColor.rgb *= .9 + n1 * .14 + (n2 - .5) * .08 + (n3 - .5) * .1; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 1.05, .86), n1 * .5); }'),
          );
      };
      m.customProgramCacheKey = function () {
        return (ck ? ck.call(this) : '') + (felt ? 'g3felt' : 'g3lawn');
      };
      m.needsUpdate = true;
    };
    // 3. shiny toy materials (not grass, water, glass, glowing or see-through parts)
    const toyify = m => {
      if (m.userData.g3t || !m.isMeshStandardMaterial || m.transparent || m.userData.g3) return;
      m.userData.g3t = 1;
      if (m.emissive && hsl(m.emissive).l > 0.2) return;
      if (hsl(m.color).l > 0.78 && !m.map) return; // snow/white stays matte, no glare
      if (hsl(m.color).l > 0.55 || /bone|rib|skull|rock|stone|egg|boulder|fossil/i.test(m.name || '')) return; // pale stone/bone keeps its own matte look ( they went white)
      m.roughness = Math.min(m.roughness != null ? m.roughness : 1, 0.5);
      if (m.isMeshPhysicalMaterial) {
        m.clearcoat = Math.max(m.clearcoat || 0, 0.35);
        m.clearcoatRoughness = 0.3;
      }
      if (GA.prem && GA.prem.env && !m.envMap) {
        m.envMap = GA.prem.env;
        m.envMapIntensity = 0.18;
      }
      m.needsUpdate = true;
    };
    // 5b. water: brighter, glassier, moving sparkles
    const waterify = m => {
      if (m.userData.g3w) return;
      m.userData.g3w = 1;
      if (m.isMeshStandardMaterial) {
        m.roughness = Math.min(m.roughness != null ? m.roughness : 1, 0.15);
        if (GA.prem && GA.prem.env) {
          m.envMap = GA.prem.env;
          m.envMapIntensity = 0.9;
        }
      }
      const ob = m.onBeforeCompile,
        ck = m.customProgramCacheKey;
      m.onBeforeCompile = function (p, r) {
        if (ob) ob.call(this, p, r);
        p.uniforms.uG3T = U.uT;
        p.vertexShader = p.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vG3W;')
          .replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nvG3W = (modelMatrix * vec4(transformed, 1.)).xyz;',
          );
        p.fragmentShader = p.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vG3W; uniform float uG3T;')
          .replace(
            '#include <opaque_fragment>',
            '{ vec2 q = vG3W.xz * 2.2; float a = sin(q.x * 3.1 + uG3T * 1.7) * sin(q.y * 2.7 - uG3T * 1.3) + sin((q.x + q.y) * 5.3 + uG3T * 2.3) * .5; float sp = smoothstep(1.25, 1.45, a); outgoingLight += vec3(1.) * sp * .55; outgoingLight += vec3(.75, .9, 1.) * smoothstep(.6, 1.2, a) * .08; }\n#include <opaque_fragment>',
          );
      };
      m.customProgramCacheKey = function () {
        return (ck ? ck.call(this) : '') + 'g3water';
      };
      m.needsUpdate = true;
    };
    // 5a. painted sky: the course's own sky colours, now with soft clouds and a sun glow, wrapped around the world

    // 2b. grass blades near the player (instanced, swaying), on lawn only
    const bladeG = new T.BufferGeometry();
    {
      const v = [],
        c = [];
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3,
          ca = Math.cos(a) * 0.02,
          sa = Math.sin(a) * 0.02;
        v.push(-ca, 0, -sa, ca, 0, sa, 0, 1, 0);
        c.push(0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 1, 1, 1);
      }
      bladeG.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      bladeG.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      bladeG.setAttribute(
        'normal',
        new T.Float32BufferAttribute(
          new Array(27).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)),
          3,
        ),
      );
    }
    const bladeM = new T.MeshBasicMaterial({
      color: '#ffffff',
      vertexColors: true,
      side: T.DoubleSide,
      depthWrite: false,
    }); // no depth: the soft-shading pass leaves the thin blades alone
    bladeM.onBeforeCompile = p => {
      p.uniforms.uG3T = U.uT;
      p.fragmentShader = p.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
      );
      p.vertexShader = p.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uG3T;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n{ vec4 w0 = instanceMatrix * vec4(0., 0., 0., 1.); float s = sin(uG3T * 1.6 + w0.x * 1.3 + w0.z * .9) * .5 + sin(uG3T * 2.7 + w0.x * 3.1) * .2; transformed.x += s * .06 * position.y; transformed.z += s * .03 * position.y; }',
        );
    };
    bladeM.customProgramCacheKey = () => 'g3blade';
    const NB = ONE_PHONE ? 1500 : 14000;
    const blades = new T.InstancedMesh(bladeG, bladeM, NB);
    blades.count = 0;
    blades.frustumCulled = false;
    blades.renderOrder = 2;
    blades.receiveShadow = false;
    scene.add(blades);
    let lawn = [],
      felts = [],
      bC = null;
    const M4 = new T.Matrix4(),
      Q = new T.Quaternion(),
      V = new T.Vector3(),
      S3 = new T.Vector3();
    /*
     *  the ground round the ball is looked at once (a small height map from the pieces' own
     * triangles) instead of 30,000 rays through every piece: that stopped the picture for seconds at
     * a new hole. The same spot always gets the same blades.
     */
    const HR = 4.6,
      HC = 0.05,
      HN = Math.ceil((2 * HR) / HC),
      HF = new Float32Array(HN * HN),
      HL = new Float32Array(HN * HN),
      HO = new Int16Array(HN * HN),
      IM = new T.Matrix4(),
      BC = new T.Color(),
      BS = new T.Sphere();
    const stamp = (list, H, own, cx, cz) => {
      const x0 = cx - HR,
        z0 = cz - HR,
        X = [0, 0, 0],
        Y = [0, 0, 0],
        Z = [0, 0, 0];
      const put = (i, j, y, k) => {
        if (i < 0 || j < 0 || i >= HN || j >= HN || y > 6) return;
        const q = j * HN + i;
        if (y > H[q]) {
          H[q] = y;
          if (own) own[q] = k;
        }
      };
      list.forEach((o, k) => {
        const g = o.geometry,
          P = g && g.attributes && g.attributes.position;
        if (!P || (own && !o.visible)) return;
        if (!g.boundingSphere) g.computeBoundingSphere();
        o.updateWorldMatrix(true, false);
        const ix = g.index,
          nt = ((ix ? ix.count : P.count) / 3) | 0,
          ni = o.isInstancedMesh ? o.count : 1;
        for (let n = 0; n < ni; n++) {
          if (o.isInstancedMesh) {
            o.getMatrixAt(n, IM);
            IM.premultiply(o.matrixWorld);
          } else IM.copy(o.matrixWorld);
          BS.copy(g.boundingSphere).applyMatrix4(IM);
          if (!(Math.abs(BS.center.x - cx) < BS.radius + HR && Math.abs(BS.center.z - cz) < BS.radius + HR)) continue;
          const e = IM.elements;
          for (let t = 0; t < nt; t++) {
            for (let c = 0; c < 3; c++) {
              const v = ix ? ix.getX(t * 3 + c) : t * 3 + c,
                a = P.getX(v),
                b = P.getY(v),
                d = P.getZ(v);
              X[c] = (e[0] * a + e[4] * b + e[8] * d + e[12] - x0) / HC;
              Y[c] = e[1] * a + e[5] * b + e[9] * d + e[13];
              Z[c] = (e[2] * a + e[6] * b + e[10] * d + e[14] - z0) / HC;
            }
            const i0 = Math.max(0, Math.floor(Math.min(X[0], X[1], X[2]))),
              i1 = Math.min(HN - 1, Math.floor(Math.max(X[0], X[1], X[2]))),
              j0 = Math.max(0, Math.floor(Math.min(Z[0], Z[1], Z[2]))),
              j1 = Math.min(HN - 1, Math.floor(Math.max(Z[0], Z[1], Z[2])));
            if (i0 > i1 || j0 > j1) continue;
            const D = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]);
            if (Math.abs(D) > 1e-6)
              for (let j = j0; j <= j1; j++)
                for (let i = i0; i <= i1; i++) {
                  const px = i + 0.5 - X[2],
                    pz = j + 0.5 - Z[2],
                    u = ((Z[1] - Z[2]) * px + (X[2] - X[1]) * pz) / D,
                    w = ((Z[2] - Z[0]) * px + (X[0] - X[2]) * pz) / D;
                  if (u >= 0 && w >= 0 && u + w <= 1) put(i, j, u * Y[0] + w * Y[1] + (1 - u - w) * Y[2], k);
                }
            if (!own)
              for (let c = 0; c < 3; c++) {
                const d = (c + 1) % 3,
                  L = Math.max(Math.abs(X[c] - X[d]), Math.abs(Z[c] - Z[d])),
                  m = Math.ceil(L);
                if (m > 1500) continue;
                for (let s = 0; s <= m; s++) {
                  const f = m ? s / m : 0;
                  put(
                    Math.floor(X[c] + (X[d] - X[c]) * f),
                    Math.floor(Z[c] + (Z[d] - Z[c]) * f),
                    Y[c] + (Y[d] - Y[c]) * f,
                    k,
                  );
                }
              }
          }
        }
      });
    };
    const plant = (cx, cz) => {
      bC = { x: cx, z: cz };
      let n = 0;
      if (!lawn.length) {
        blades.count = 0;
        return;
      }
      HF.fill(-99);
      HL.fill(-99);
      stamp(lawn, HL, HO, cx, cz);
      stamp(felts, HF, null, cx, cz);
      let sd = ((Math.round(cx * 50) * 73856093) ^ (Math.round(cz * 50) * 19349663)) >>> 0;
      const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296,
        gcol = lawn.map(() => null);
      for (let tries = 0; tries < NB * 2.2 && n < NB; tries++) {
        const a = rnd() * 6.283,
          d = Math.sqrt(rnd()) * 4.5,
          r1 = rnd(),
          r2 = rnd(),
          r3 = rnd(),
          r4 = rnd();
        const x = cx + Math.cos(a) * d,
          z = cz + Math.sin(a) * d,
          q = Math.floor((z - cz + HR) / HC) * HN + Math.floor((x - cx + HR) / HC),
          y = HL[q];
        if (y < -90) continue;
        // only where the lawn is the top surface (not under the course)
        if (HF[q] > y - 0.12) continue;
        const h = 0.03 + r1 * 0.045;
        Q.setFromAxisAngle(V.set(0, 1, 0), r2 * 6.283);
        M4.compose(V.set(x, y, z), Q, S3.set(1, h, 1));
        blades.setMatrixAt(n, M4);
        let bh = gcol[HO[q]];
        if (!bh) {
          const lm = [].concat(lawn[HO[q]].material)[0];
          bh = gcol[HO[q]] = hsl(
            lm.map ? (mapCol(lm.map) || new T.Color('#6dbb52')).clone().multiply(lm.color) : lm.color,
          );
        }
        blades.setColorAt(
          n,
          BC.setHSL(
            bh.h + (r3 - 0.5) * 0.03,
            Math.max(0.8, Math.min(1, bh.s * 1.2)),
            Math.min(0.42, bh.l * (1.05 + r4 * 0.2)),
          ),
        );
        n++;
      }
      blades.count = n;
      blades.instanceMatrix.needsUpdate = true;
      if (blades.instanceColor) blades.instanceColor.needsUpdate = true;
    };
    // 6. ball trail + cup sparkle
    const dotT = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d'),
        g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.4, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      return t;
    })();
    const trail = [];
    for (let i = 0; i < 18; i++) {
      const s = new T.Sprite(
        new T.SpriteMaterial({ map: dotT, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0 }),
      );
      s.visible = false;
      scene.add(s);
      trail.push(s);
    }
    const spark = [];
    for (let i = 0; i < 26; i++) {
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: dotT,
          color: ['#fff3a8', '#ffffff', '#ffd1e6', '#bfe8ff'][i % 4],
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      s.visible = false;
      s.userData.v = new T.Vector3();
      scene.add(s);
      spark.push(s);
    }
    let lastB = null,
      tI = 0,
      tA = 0,
      sparkT = -9,
      sunkCD = 0,
      last = performance.now() / 1000;
    const burst = p => {
      sparkT = 0;
      spark.forEach((s, i) => {
        s.position.copy(p);
        const a = (i / spark.length) * 6.283 + Math.random() * 0.3,
          up = 1.2 + Math.random() * 1.1,
          sp = 0.5 + Math.random() * 0.7;
        s.userData.v.set(Math.cos(a) * sp, up, Math.sin(a) * sp);
        s.visible = true;
      });
    };
    // 4. smoother hair: blend each hair normal with its neighbours' (no more light/dark steps between strand clumps)

    let scanT = 0,
      lastGM = null;
    GA.gfx3Frame = (sc, cam) => {
      const now = performance.now() / 1000,
        dt = Math.min(0.1, now - last);
      last = now;
      U.uT.value = now % 1000;
      // look pass every ~1.5 s for new course pieces
      {
        const g0 = GA.X && GA.X.ground && GA.X.ground.material && GA.X.ground.material.map,
          gm = (g0 ? g0.uuid : '') + W.hk;
        if (gm !== lastGM) {
          lastGM = gm;
          scanT = -9;
          bC = null;
        }
      } // another course or hole: look again at once, the park's grass stood on the Neon floor
      if (now - scanT > 1.5) {
        scanT = now;
        const nl = [],
          nf = [],
          nb = [];
        sc.traverse(o => {
          if (!o.isMesh || o === blades || o.isSprite) return;
          const ms = [].concat(o.material);
          let f = o;
          while (f && !f.userData.fig) f = f.parent;
          ms.forEach(m => {
            if (!m || !m.color) return;
            const h = hsl(m.color),
              nm = (m.name || '') + ' ' + (o.name || '');
            if (f) return; // characters keep their own materials
            const water =
              /water|pond|sea|ocean|lake|river/i.test(nm) || (h.h > 0.5 && h.h < 0.62 && h.s > 0.45 && m.transparent);
            if (water) {
              waterify(m);
              return;
            }
            const gt = (o.geometry && o.geometry.type) || '',
              flat = /Plane|Shape|Circle/.test(gt),
              big = flat && gt === 'PlaneGeometry' && o.geometry.parameters && o.geometry.parameters.width >= 60;
            let gc = m.map ? mapCol(m.map) : m.color;
            if (gc && m.map) gc = gc.clone().multiply(m.color);
            const gh = gc ? hsl(gc) : h;
            const green = gh.h > 0.2 && gh.h < 0.42 && gh.s > 0.25;
            if (big) {
              if (green) {
                grassify(m, false);
                nl.push(o);
              } else nb.push(o);
              return;
            }
            if (green && flat) {
              const felt = !!m.map || (gh.l > 0.33 && gh.s > 0.55);
              grassify(m, felt);
              (felt ? nf : nl).push(o);
              return;
            }
            if (flat || o.position.y > 50) {
              if (o.geometry && o.geometry.boundingSphere && o.geometry.boundingSphere.radius < 3) nb.push(o);
              return;
            }
            if (/Box|Tube|Cylinder|Extrude/.test(gt)) nb.push(o);
            if (!f && !/tree|bush|leaf|leaves|grass|flower|mountain/i.test(nm)) toyify(m);
          });
        });
        for (let i = nl.length; i--;) {
          const g = nl[i].geometry;
          nl[i].updateWorldMatrix(true, false);
          if (!g.boundingSphere) g.computeBoundingSphere();
          if (g.boundingSphere.radius * nl[i].matrixWorld.getMaxScaleOnAxis() < 1) nl.splice(i, 1);
        } // little green pieces are not a lawn
        if (nl.length !== lawn.length || nf.length !== felts.length) {
          lawn = nl;
          felts = nf.concat(nb);
          bC = null;
        }
      }
      if (W.ball && W.ball.userData.n3g && GA.X && GA.X.course !== 'neon') W.ball.userData.n3g.visible = false; // the Neon glow stays on the Neon course
      // grass blades around the ball
      if (W.ball && (!bC || Math.hypot(W.ball.position.x - bC.x, W.ball.position.z - bC.z) > 4))
        plant(W.ball.position.x, W.ball.position.z);
      // painted sky

      if (W.ball && W.cam) {
        /* near the cup it is its true size, so it drops in cleanly */
        const p = W.ball.position,
          fp = W.flag ? W.flag.getWorldPosition(V) : null,
          gap = fp ? Math.hypot(p.x - fp.x, p.z - fp.z) : 9,
          far = Math.min(1.9, Math.max(1, W.cam.position.distanceTo(p) / 1.6));
        W.ball.scale.setScalar(1 + (far - 1) * Math.min(1, Math.max(0, (gap - 0.12) / 0.4)));
      }
      // trail
      if (W.ball && W.ball.visible) {
        const p = W.ball.position;
        const sp = lastB ? p.distanceTo(lastB) / Math.max(dt, 0.001) : 0;
        if (lastB && sp > 0.35 && (tA += dt) > 0.025) {
          tA = 0;
          const s = trail[tI++ % trail.length];
          s.position.copy(p);
          s.visible = true;
          s.material.opacity = Math.min(0.75, sp * 0.35);
          s.material.color
            .copy(W.ballTC || W.ball.material.color)
            .lerp(s.userData.white || (s.userData.white = new T.Color('#ffffff')), 0.35);
          s.userData.life = 0;
          s.scale.setScalar(BR * 3 * W.ball.scale.x);
        }
        if (W.flag && sp > 0.05 && now > sunkCD) {
          const fp = W.flag.getWorldPosition(V);
          if (Math.hypot(p.x - fp.x, p.z - fp.z) < 0.09) {
            sunkCD = now + 4;
            burst(V.set(fp.x, p.y + 0.05, fp.z));
          }
        }
        lastB = (lastB || new T.Vector3()).copy(p);
      } else lastB = null;
      trail.forEach(s => {
        if (!s.visible) return;
        s.userData.life += dt;
        s.material.opacity *= Math.pow(0.02, dt);
        s.scale.multiplyScalar(Math.pow(0.6, dt));
        if (s.material.opacity < 0.02) s.visible = false;
      });
      if (sparkT < 1.4) {
        sparkT += dt;
        spark.forEach(s => {
          if (!s.visible) return;
          s.userData.v.y -= 3.2 * dt;
          s.position.addScaledVector(s.userData.v, dt);
          const k = sparkT / 1.4;
          s.scale.setScalar(0.09 * (1 - k * 0.6) * (1 + 0.3 * Math.sin(sparkT * 30 + s.id)));
          s.material.opacity = 1 - k;
          if (k >= 1) s.visible = false;
        });
      }
    };
  };

  // Mini Golf: soft edges and shadows where things meet the ground
  /*
   * warmer bounce light, painted surface detail, deeper sky, swing juice. Sharpening + tighter
   * contact shading live in the screen finish (gfx_block).
   */
  GA.gfx4 = function (R, T, scene, W) {
    const hsl = c => {
      const o = {};
      c.getHSL(o);
      return o;
    };
    const night = () => !!(scene.fog && scene.fog.color && hsl(scene.fog.color).l < 0.3);
    // 2. warm light bouncing up from the ground (colour only, same brightness)
    const warm = new T.Color('#d6b47a');
    const bounce = () => {
      if (night()) return;
      scene.traverse(o => {
        if (o.isHemisphereLight && !o.userData.g4) {
          o.userData.g4 = 1;
          o.groundColor.lerp(warm, 0.6);
        }
      });
    };
    // 4. deeper sky: same colours, richer blue at the top, horizon untouched (no whitening)
    const sky = () => {
      const bg = scene.background;
      if (!bg || !bg.isTexture || bg.userData.g4 || night()) return;
      const im = bg.image;
      if (!im || !im.getContext || im.width > 16) return;
      const g = im.getContext('2d'),
        h = im.height,
        px = y => {
          const d = g.getImageData(0, Math.min(h - 1, y), 1, 1).data;
          return new T.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, T.SRGBColorSpace);
        };
      const top = px(0),
        mid = px((h * 0.55) | 0),
        bot = px(h - 1),
        t2 = top.clone(),
        th = hsl(t2);
      t2.setHSL(th.h, Math.min(1, th.s * 1.3), th.l * 0.66);
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 512;
      const x = c.getContext('2d'),
        gr = x.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#' + t2.getHexString(T.SRGBColorSpace));
      gr.addColorStop(0.45, '#' + top.getHexString(T.SRGBColorSpace));
      gr.addColorStop(0.62, '#' + mid.getHexString(T.SRGBColorSpace));
      gr.addColorStop(1, '#' + bot.getHexString(T.SRGBColorSpace));
      x.fillStyle = gr;
      x.fillRect(0, 0, 4, 512);
      const k = new T.CanvasTexture(c);
      k.colorSpace = T.SRGBColorSpace;
      k.userData.g4 = 1;
      scene.background = k;
    };
    // 3. painted surface detail: soft colour variation + tiny speckles in world space (stone, paths, wood, rocks)
    const NZ = `
      float g4h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float g4n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
        return mix(mix(mix(g4h(i), g4h(i + vec3(1,0,0)), f.x), mix(g4h(i + vec3(0,1,0)), g4h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(g4h(i + vec3(0,0,1)), g4h(i + vec3(1,0,1)), f.x), mix(g4h(i + vec3(0,1,1)), g4h(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
    const detail = m => {
      if (
        m.userData.g4d ||
        m.userData.g3 ||
        m.transparent ||
        !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)
      )
        return;
      m.userData.g4d = 1;
      if (m.emissive && hsl(m.emissive).l > 0.2) return;
      const ob = m.onBeforeCompile,
        ck = m.customProgramCacheKey;
      m.onBeforeCompile = function (p, r) {
        if (ob) ob.call(this, p, r);
        p.vertexShader = p.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vG4W;')
          .replace(
            '#include <worldpos_vertex>',
            '#include <worldpos_vertex>\nvG4W = (modelMatrix * vec4(transformed, 1.)).xyz;',
          );
        if (!/vec4 worldPosition/.test(p.vertexShader))
          p.vertexShader = p.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nvG4W = (modelMatrix * vec4(transformed, 1.)).xyz;',
          );
        p.fragmentShader = p.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vG4W;' + NZ)
          .replace(
            '#include <color_fragment>',
            '#include <color_fragment>\n{ float a = g4n(vG4W * 1.7) * .6 + g4n(vG4W * 5.3) * .4; float sp = smoothstep(.8, .9, g4n(vG4W * 31.)); diffuseColor.rgb *= (.82 + a * .32) * (1. - sp * .18); }',
          );
      };
      m.customProgramCacheKey = function () {
        return (ck ? ck.call(this) : '') + 'g4d';
      };
      m.needsUpdate = true;
    };
    const scan = () =>
      scene.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || o.isSprite) return;
        let f = o;
        while (f && !f.userData.fig) f = f.parent;
        if (f) {
          return;
        }
        const nm =
          (o.name || '') +
          ' ' +
          []
            .concat(o.material)
            .map(m => (m && m.name) || '')
            .join(' ');
        if (/water|pond|sea|lake|river|glass|neon|glow|light|lamp|sky|cloud|ball|flag|hole|cup/i.test(nm)) return;
        [].concat(o.material).forEach(m => m && m.color && detail(m));
        if (!night()) ground(o);
      });
    // 7. grounding: soft dark contact strips under rails and blobs under big props, so nothing looks like it floats
    const sC = document.createElement('canvas');
    sC.width = 4;
    sC.height = 64;
    {
      const x = sC.getContext('2d'),
        gr = x.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(0.5, 'rgba(0,0,0,1)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr;
      x.fillRect(0, 0, 4, 64);
    }
    const sT = new T.CanvasTexture(sC),
      dec = (tex, op) =>
        new T.MeshBasicMaterial({
          map: tex,
          color: '#1a1408',
          transparent: true,
          opacity: op,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
    const stripM = dec(sT, 0.3),
      BS = new T.Vector3(),
      BQ = new T.Quaternion(),
      BP = new T.Vector3();
    let nDec = 0;
    const STR = []; // strips follow their rail: hidden or removed rails (other layouts, hidden holes) hide their strip; one of those drew a long dark stripe across the lane
    const strVis = () =>
      STR.forEach(([d, o]) => {
        let q = o,
          v = true;
        while (q) {
          if (!q.visible) {
            v = false;
            break;
          }
          if (q === scene) break;
          q = q.parent;
        }
        if (!q) v = false;
        d.visible = v;
      });
    const ground = o => {
      if (o.userData.g4g || nDec > 600) return;
      // rail strips (were OFF briefly; the soft sun shadows ground the rails
      o.userData.g4g = 1;
      const gp = o.geometry && o.geometry.parameters,
        ty = (o.geometry && o.geometry.type) || '';
      if (
        ty === 'BoxGeometry' &&
        gp &&
        gp.height <= 0.1 &&
        Math.min(gp.width, gp.depth) <= 0.1 &&
        Math.max(gp.width, gp.depth) >= 0.2
      ) {
        // a rail
        o.updateWorldMatrix(true, false);
        o.matrixWorld.decompose(BP, BQ, BS);
        {
          let q = o,
            mv = 0,
            inH = 0;
          while (q) {
            if (W && (q === W.aimLine || q === W.putter || q === W.ball || q === W.gfFig)) mv = 1;
            if (W && q === W.hole) inH = 1;
            q = q.parent;
          }
          if (!inH) {
            o.userData.g4g = 0;
            return;
          }
          if (mv || BP.y > 0.3 || new T.Vector3(0, 1, 0).applyQuaternion(BQ).y < 0.95) return;
        }
        // only fixed level rails: the aim line made a long dark stripe
        const L = Math.max(gp.width, gp.depth) * Math.max(BS.x, BS.z),
          along = gp.width >= gp.depth;
        const dir = new T.Vector3(along ? 1 : 0, 0, along ? 0 : 1).applyQuaternion(BQ),
          th = Math.atan2(-dir.z, dir.x);
        const d = new T.Mesh(new T.PlaneGeometry(L + 0.06, 0.14), stripM);
        d.quaternion
          .setFromAxisAngle(new T.Vector3(0, 1, 0), th)
          .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2));
        d.position.set(BP.x, BP.y - (gp.height * BS.y) / 2 + 0.004, BP.z);
        d.renderOrder = 1;
        d.userData.g4g = 1;
        d.userData.g4strip = 1;
        scene.add(d);
        STR.push([d, o]);
        nDec++;
        return;
      }
    };
    // 5. swing juice: rainbow arc behind the putter head, a hit flash, grass flicking up
    const dotC = document.createElement('canvas');
    dotC.width = dotC.height = 64;
    {
      const x = dotC.getContext('2d'),
        g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,.6)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }
    const dotT = new T.CanvasTexture(dotC),
      RB = ['#ff5a7a', '#ffa64a', '#ffe14a', '#6fe07a', '#55c8ff', '#a78bff'];
    const pool = n =>
      Array.from({ length: n }, () => {
        const s = new T.Sprite(
          new T.SpriteMaterial({ map: dotT, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
        );
        s.visible = false;
        s.renderOrder = 5;
        scene.add(s);
        return s;
      });
    const arc = pool(40),
      flash = pool(1)[0],
      blades = Array.from({ length: 16 }, () => {
        const m = new T.Mesh(
          new T.PlaneGeometry(0.012, 0.05),
          new T.MeshBasicMaterial({ color: '#5fbf3f', side: T.DoubleSide, transparent: true }),
        );
        m.visible = false;
        scene.add(m);
        return m;
      });
    let aI = 0,
      lastP = null,
      lastB = null,
      bV = 0,
      t0 = performance.now() / 1000;
    const V = new T.Vector3(),
      H = new T.Vector3();
    GA.gfx4Frame = (sc, cam) => {
      const now = performance.now() / 1000,
        dt = Math.max(0, Math.min(0.1, now - t0));
      t0 = now;
      if (!GA._g4s || now - GA._g4s > 1.5) {
        GA._g4s = now;
        bounce();
        sky();
        scan();
        strVis();
      }
      // putter head path while it moves fast
      const pt = W && W.putter;
      if (pt && pt.visible) {
        pt.updateMatrixWorld();
        H.set(0, -0.42, 0).applyMatrix4(pt.matrixWorld);
        if (lastP) {
          const sp = H.distanceTo(lastP) / Math.max(dt, 0.001);
          if (sp > 1.2) {
            const s = arc[aI++ % arc.length];
            s.position.copy(H);
            s.material.color.set(RB[aI % RB.length]);
            s.material.opacity = 0.75;
            s.scale.setScalar(0.07);
            s.visible = true;
            s.userData.l = 0;
          }
        }
        (lastP || (lastP = new T.Vector3())).copy(H);
      } else lastP = null;
      arc.forEach(s => {
        if (!s.visible) return;
        s.userData.l += dt;
        s.material.opacity = Math.max(0, 0.75 - s.userData.l * 2.2);
        s.scale.multiplyScalar(Math.pow(0.5, dt));
        if (s.material.opacity <= 0) s.visible = false;
      });
      // the moment the ball is struck
      const b = W && W.ball;
      if (b) {
        b.getWorldPosition(V);
        const v = lastB ? V.distanceTo(lastB) / Math.max(dt, 0.001) : 0;
        if (bV < 0.05 && v > 0.4) {
          flash.position.copy(V);
          flash.visible = true;
          flash.userData.l = 0;
          flash.material.color.set('#fff6d0');
          if (!night())
            blades.forEach(m => {
              m.position.copy(V).add(new T.Vector3((Math.random() - 0.5) * 0.06, 0.01, (Math.random() - 0.5) * 0.06));
              m.userData.v = new T.Vector3(
                (Math.random() - 0.5) * 0.9,
                0.8 + Math.random() * 0.8,
                (Math.random() - 0.5) * 0.9,
              );
              m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
              m.material.opacity = 1;
              m.visible = true;
            });
        }
        bV = v;
        (lastB || (lastB = new T.Vector3())).copy(V);
      }
      if (flash.visible) {
        flash.userData.l += dt;
        const k = flash.userData.l / 0.22;
        flash.scale.setScalar(0.08 + k * 0.25);
        flash.material.opacity = Math.max(0, 1 - k);
        if (k >= 1) flash.visible = false;
      }
      blades.forEach(m => {
        if (!m.visible) return;
        m.userData.v.y -= 4.5 * dt;
        m.position.addScaledVector(m.userData.v, dt);
        m.rotation.x += dt * 9;
        m.material.opacity -= dt * 1.4;
        if (m.material.opacity <= 0 || m.position.y < V.y - 0.2) m.visible = false;
      });
    };
  };

  // Mini Golf on one phone: the whole hole from above
  /*
   * one phone: the camera shows the whole hole from above, roofs/arches over the lane hidden, aim dots grow
   * with the pull.
   */
  GA.gpCam = (W, h, bp, dt) => {
    const T = W.T;
    if (!h || !W.center || !h.felt || !h.felt.length) return;
    W._gpAge = W._gpK === W.hk ? (W._gpAge || 0) + dt : 0;
    const reScan = W._gpK === W.hk && [1, 3, 6].some(t => W._gpAge >= t && W._gpAge - dt < t); // models that load late get the same treatment
    if (W._gpK !== W.hk || reScan) {
      W._gpK = W.hk;
      const [cx, cy] = W.center;
      let fx = h.cup[0] - h.tee[0],
        fy = h.cup[1] - h.tee[1];
      const fl = Math.hypot(fx, fy) || 1;
      fx /= fl;
      fy /= fl;
      let a0 = 1e9,
        a1 = -1e9,
        b0 = 1e9,
        b1 = -1e9;
      h.felt.forEach(r =>
        [
          [r.x0, r.y0],
          [r.x1, r.y0],
          [r.x0, r.y1],
          [r.x1, r.y1],
        ].forEach(([x, y]) => {
          const a = (x - cx) * fx + (y - cy) * fy,
            b = (x - cx) * fy - (y - cy) * fx;
          a0 = Math.min(a0, a);
          a1 = Math.max(a1, a);
          b0 = Math.min(b0, b);
          b1 = Math.max(b1, b);
        }),
      );
      W._gp = {
        fx,
        fy,
        a0,
        a1,
        b0,
        b1,
        mx: cx + (fx * (a0 + a1)) / 2 + (fy * (b0 + b1)) / 2,
        my: cy + (fy * (a0 + a1)) / 2 - (fx * (b0 + b1)) / 2,
      };
      // anything standing over the lane (tunnel roofs, arches, big props) is hidden while you play from above; the hole's own pieces stay
      (W._gpHid || []).forEach(o => {
        o.visible = true;
      });
      W._gpHid = [];
      const xs = h.felt.flatMap(r => [r.x0, r.x1]),
        ys = h.felt.flatMap(r => [r.y0, r.y1]),
        X0 = Math.min(...xs) - 0.35,
        X1 = Math.max(...xs) + 0.35,
        Y0 = Math.min(...ys) - 0.35,
        Y1 = Math.max(...ys) + 0.35;
      const keep = new Set(
          [
            W.ball,
            W.aimLine,
            W.putter,
            W.gfFig && W.gfFig.g,
            ...Object.values(W.figures3D || {}).map(
              r => r.wrap,
            ) /* never the players: head and body went missing from hole 2 on */,
          ].filter(Boolean),
        ),
        inKeep = o => {
          for (let q = o; q; q = q.parent) {
            if (q === W.hole || keep.has(q)) return true;
          }
          return false;
        };
      const bb = new T.Box3();
      W.scene.updateMatrixWorld(true);
      W.scene.traverse(o => {
        if (!o.isMesh || !o.visible || inKeep(o)) return;
        bb.setFromObject(o);
        if (bb.isEmpty()) return;
        const inLane = bb.max.x > X0 && bb.min.x < X1 && -bb.min.z > Y0 && -bb.max.z < Y1;
        if (!inLane) return;
        const gy = height(
          h,
          Math.max(X0, Math.min(X1, (bb.min.x + bb.max.x) / 2)),
          Math.max(Y0, Math.min(Y1, -(bb.min.z + bb.max.z) / 2)),
        );
        if (bb.max.y > gy + 0.45 && bb.max.y - bb.min.y < 30) W._gpHid.push(o);
      });
      // the hole's own tall pieces (windmill, towers, statues) turn see-through so the lane behind them shows from above
      (W._gpSee || []).forEach(([o, m]) => {
        o.material = m;
      });
      W._gpSee = [];
      W.hole.traverse(o => {
        if (!o.isMesh || !o.visible || keep.has(o) || o === W._gpRing) return;
        let k = 0;
        for (let q = o; q; q = q.parent) if (keep.has(q)) k = 1;
        if (k) return;
        bb.setFromObject(o);
        if (bb.isEmpty()) return;
        const fw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
        if (fw < 0.18) return;
        const inLane = bb.max.x > X0 && bb.min.x < X1 && -bb.min.z > Y0 && -bb.max.z < Y1;
        if (!inLane) return;
        const gy = height(
          h,
          Math.max(X0, Math.min(X1, (bb.min.x + bb.max.x) / 2)),
          Math.max(Y0, Math.min(Y1, -(bb.min.z + bb.max.z) / 2)),
        );
        if (bb.max.y < gy + 0.32) return;
        const m0 = o.material,
          see = x => {
            const m = x.clone();
            m.transparent = true;
            m.opacity = Math.min(
              x.opacity == null ? 1 : x.opacity,
              /neon/.test(((L.state || {}).pub || {}).course || '')
                ? 0.13 // the unlit rings were grey fog over the player
                : 0.42,
            );
            m.depthWrite = false;
            return m;
          };
        o.material = Array.isArray(m0) ? m0.map(see) : see(m0);
        W._gpSee.push([o, m0]);
      });
    }
    W._gpHid.forEach(o => {
      o.visible = false;
    }); // the course's own code may switch them back on
    const G = W._gp,
      cam = W.cam,
      tilt = 1.12,
      vf = (cam.fov * Math.PI) / 360,
      hf = Math.atan(Math.tan(vf) * cam.aspect);
    const len = G.a1 - G.a0 + 0.5,
      wid = G.b1 - G.b0 + 0.45; // fill
    let D =
      Math.max(wid / 2 / Math.tan(hf), ((len * Math.sin(tilt)) / 2 + 0.2) / Math.tan(vf)) * 1.03 +
      len * Math.cos(tilt) * 0.12;
    const up = (0.09 * D * Math.tan(vf)) / Math.sin(tilt);
    let mx = G.mx - G.fx * up,
      my = G.my - G.fy * up; // the tee stands clear of the bar at the bottom
    if (W.roll && bp && D > 9) {
      const z = Math.min(1, (D - 9) / 6);
      mx += (bp[0] - mx) * 0.75 * z;
      my += (bp[1] - my) * 0.75 * z;
      D = D * (1 - 0.4 * z);
    } // long holes: ride closer with the rolling ball
    const L0 = wpos(T, h, mx, my, 0),
      P0 = L0.clone().add(new T.Vector3(-G.fx * Math.cos(tilt) * D, Math.sin(tilt) * D, G.fy * Math.cos(tilt) * D));
    if (!W._gpP || W._gpSnapK !== W.hk) {
      W._gpSnapK = W.hk;
      W._gpP = P0.clone();
      W._gpL = L0.clone();
    }
    const k = Math.min(1, dt * (W.roll ? 3.5 : 2.2));
    W._gpP.lerp(P0, k);
    W._gpL.lerp(L0, k);
    if (W.mode === 'setup') return;
    cam.position.copy(W._gpP);
    cam.lookAt(W._gpL);
    W.camP.copy(W._gpP);
    W.camL.copy(W._gpL);
    // aim dots: longer the harder you pull (W.gpPow 0..1 from the touch pad)
    if (W.aimLine.visible && bp) {
      const pw = W.gpPow || 0,
        sx = Math.sin(W.dir),
        sy = Math.cos(W.dir),
        n = W.aimLine.children.length;
      W.aimLine.children.forEach((d, i) => {
        const dd = 0.09 + i * (0.07 + pw * 0.14);
        d.position.copy(wpos(T, h, bp[0] + sx * dd, bp[1] + sy * dd, 0.006));
        d.scale.setScalar(2.3 - (1.0 * i) / n);
        d.material.opacity = Math.max(0.25, 0.95 - i * 0.05);
      });
    }
    try {
      GA.gpFx(W, h, bp, dt);
    } catch (e) {
      if (!GA.gpFxErr) {
        GA.gpFxErr = 1;
        console.warn('gpfx', e);
      }
    }
  };

  // Mini Golf on one phone: the golfer and their putter
  /*
   * the golfer on one phone. Same swing as the TV, seen from above; a close look at them
   * when the ball drops.
   */
  GA.gpGolfer = (W, h, bp, now, dt) => {
    const D3 = window.GamePlayers3d;
    if (!D3 || !D3.ready) return;
    const T = W.T,
      s3 = W.curS,
      aiming = W.mode === 'aim' && !W.roll && bp && s3;
    const arms = s => ({
      upper_armR: [
        ['x', -32],
        ['z', 14 + s * 22],
      ],
      upper_armL: [
        ['x', -32],
        ['z', -14 + s * 22],
      ],
      forearmR: [['x', -12]],
      forearmL: [['x', -12]],
      spine: [
        ['x', -14],
        ['z', s * 7],
      ],
      neck: [['z', -s * 7]],
    });
    const club = (F, s) => {
      const hR = D3.hand(W, F.s, 'R'),
        hL = D3.hand(W, F.s, 'L');
      if (!hR || !hL) return;
      const [ax, az] = F.a,
        [dx, dz] = F.d,
        b0 = F.b,
        hm = hR.clone().add(hL).multiplyScalar(0.5),
        bk = s * 0.34 + 0.05,
        hd = new T.Vector3(b0.x - dx * 0.012 - ax * bk, b0.y - BR + 0.013 + s * s * 0.07, b0.z - dz * 0.012 - az * bk),
        v = hd.sub(hm),
        vl = v.length();
      if (vl > 0.15 && vl < 1.6) {
        W.putter.position.copy(hm);
        W.putter.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v.normalize());
        W.putter.scale.set(1.6, vl / 0.835, 1.6);
        W.putter.visible = true;
      }
    };
    const tg = aiming ? clamp(W.gpPow || (W.hold ? (W.arm || 0) / 70 : 0), 0, 1) : 0;
    W.gnS = (W.gnS || 0) + (tg - (W.gnS || 0)) * Math.min(1, dt * (tg > (W.gnS || 0) ? 14 : 7));
    if (aiming) {
      const b0 = W.ball.position,
        ax = Math.sin(W.dir),
        az = -Math.cos(W.dir),
        dx = az,
        dz = -ax,
        DS = 0.4;
      if (Math.hypot(b0.x - h.cup[0], b0.z + h.cup[1]) < 0.06) {
        D3.hideAll(W);
        return;
      }
      const g = D3.fig(W, s3, 'happy', { h: 1, yaw: Math.atan2(-dx, -dz) });
      if (!g) return;
      g.userData.fig = 1;
      D3.hideAll(W, [s3]);
      g.visible = true;
      g.position.set(b0.x + dx * DS, b0.y - BR, b0.z + dz * DS);
      const F = (W.gfFig = { s: s3, g, d: [dx, dz], a: [ax, az], b: b0.clone() }),
        r = D3.rec(W, s3);
      if (r && !r.act) r.p.over = arms(W.gnS);
      club(F, W.gnS);
      if (r && !(r.p.hairM && r.p.hairM.length) && (r.gfW = r.gfW || now) > now - 4000)
        g.visible = W.putter.visible = false; // wait for the hair, never a bald golfer
    } else if (W.roll && W.gfFig) {
      const F = W.gfFig,
        f = W.roll,
        r = D3.rec(W, F.s),
        ga = now - f.t0;
      W.putter.visible = false;
      if (!F.at && f.sh.dir != null) {
        F.at = 1;
        const ax = Math.sin(f.sh.dir),
          az = -Math.cos(f.sh.dir);
        if (ax * F.a[0] + az * F.a[1] < 0.98) {
          F.a = [ax, az];
          F.d = [az, -ax];
          const q = 0.4;
          F.g.position.set(F.b.x + az * q, F.b.y - BR, F.b.z - ax * q);
          if (r) r.yaw = Math.atan2(-az, ax);
        }
      } // stand where the putt really went
      if (r && !r.act && ga < 1150) {
        const s0 = (F.s0 = F.s0 || Math.max(0.4, W.gnS || 0)),
          th = 0.45 + s0 * 0.55,
          k = clamp(1 + ga / 160, 0, 1),
          s =
            ga < 0
              ? s0 * (1 - k * k)
              : ga < 240
                ? -th * Math.sin(((ga / 240) * Math.PI) / 2)
                : ga < 620
                  ? -th
                  : -th * (1 - clamp((ga - 620) / 450, 0, 1)) ** 2;
        W.gnS = 0;
        r.p.over = arms(s);
        club(F, s);
      } else if (r && r.p.over) r.p.over = null;
      const dp = f.sh.n - (h.par || 3);
      if (!F.re && (f.pop || f.splash)) {
        F.re = 1;
        F.rx = f.splash || dp > 0 ? 'sulk' : dp <= -1 || f.sh.n === 1 ? 'celebrate' : 'cheer';
        D3.act(W, F.s, F.rx, { then: 'idle' });
        F.pt = now;
      }
      if (f.pop && F.pt && F.rx !== 'sulk') {
        const a2 = now - F.pt,
          on = a2 > 500 && a2 < 2300;
        document.body.classList.toggle('gfshot', on);
        if (on) {
          const p = F.g.position,
            [ux, uz] = F.d,
            [vx, vz] = F.a;
          F.g.visible = true;
          if (!F.shot) {
            F.shot = 1;
            D3.act(W, F.s, F.rx, { then: 'idle' });
          }
          if (F.sd == null) {
            // never look at the face through the flag pole
            const px = h.cup[0],
              pz = -h.cup[1],
              dl = m => {
                const cx = p.x - ux * 1.9 + vx * m,
                  cz = p.z - uz * 1.9 + vz * m,
                  ex = cx - p.x,
                  ez = cz - p.z,
                  t = clamp(((px - p.x) * ex + (pz - p.z) * ez) / (ex * ex + ez * ez), 0, 1);
                return Math.hypot(p.x + ex * t - px, p.z + ez * t - pz);
              };
            F.sd = dl(0.9) > 0.42 ? 0.9 : dl(-1.3) > dl(1.7) ? -1.3 : 1.7;
          }
          W.cam.position.set(p.x - ux * 1.9 + vx * F.sd, p.y + 1.05, p.z - uz * 1.9 + vz * F.sd);
          W.cam.lookAt(p.x, p.y + 0.72, p.z);
          const fl = W.scene.userData.fill;
          if (fl) {
            const c = W.cam.position;
            fl.position.set(p.x + (c.x - p.x) * 0.55, p.y + 1, p.z + (c.z - p.z) * 0.55);
            fl.intensity = 1.6;
          }
        } else if (W.scene.userData.fill) W.scene.userData.fill.intensity = 0;
      }
    } else if (W.gfFig) {
      document.body.classList.remove('gfshot');
      if (W.scene.userData.fill) W.scene.userData.fill.intensity = 0;
      D3.hideAll(W);
      W.gfFig = null;
      W.putter.visible = false;
      W.putter.scale.set(1, 1, 1);
    }
  };

  // Mini Golf on one phone: a ring round the ball, dots to aim by, sparkle at the cup
  /* bigger ball with a soft ring, bold aim dots, cup sparkle burst. Phone only. */
  GA.gpFx = (W, h, bp, dt) => {
    const T = W.T,
      b = W.ball;
    if (!b) return;
    if (!W._gpRing) {
      const r = new T.Mesh(
        new T.RingGeometry(0.05, 0.072, 40),
        new T.MeshBasicMaterial({
          color: '#FFD447',
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
          depthTest: false,
        }),
      );
      r.rotation.x = -Math.PI / 2;
      r.renderOrder = 2;
      W.scene.add(r);
      W._gpRing = r;
    }
    b.scale.setScalar(1.5);
    if (W.putter) W.putter.visible = false; // the club hid the ball from above; the dots show the aim
    const R = W._gpRing;
    R.visible = b.visible !== false && !!bp;
    if (bp) {
      R.position.set(b.position.x, height(h, bp[0], bp[1]) + 0.004, b.position.z);
      const t = performance.now() / 1000;
      R.material.opacity = W.roll ? 0.45 : 0.7 + 0.25 * Math.sin(t * 3.2);
      R.scale.setScalar(W.roll ? 1 : 1 + 0.08 * Math.sin(t * 3.2));
    }
    // cup sparkle: when a ball drops in
    const cupD = bp ? Math.hypot(bp[0] - h.cup[0], bp[1] - h.cup[1]) : 9,
      kk = W.hk + ':' + (W.seenK || 0);
    if (cupD < 0.04 && W._gpSunk !== kk) {
      W._gpSunk = kk;
      const n = 36,
        g = new T.BufferGeometry(),
        pos = new Float32Array(n * 3),
        vel = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.3,
          s = 0.35 + Math.random() * 0.45;
        vel.push([Math.sin(a) * s, 0.9 + Math.random() * 0.8, Math.cos(a) * s]);
      }
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const m = new T.PointsMaterial({
        color: '#FFD447',
        size: 0.09,
        map: GA.glowTex ? GA.glowTex() : null,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      });
      const P = new T.Points(g, m),
        c = wpos(T, h, h.cup[0], h.cup[1], 0.02);
      P.position.copy(c);
      W.scene.add(P);
      (W._gpBursts = W._gpBursts || []).push({ P, vel, t: 0 });
    }
    (W._gpBursts || []).forEach(B => {
      B.t += dt;
      const a = B.P.geometry.attributes.position;
      B.vel.forEach((v, i) => {
        a.array[i * 3] = v[0] * B.t;
        a.array[i * 3 + 1] = v[1] * B.t - 1.6 * B.t * B.t;
        a.array[i * 3 + 2] = v[2] * B.t;
      });
      a.needsUpdate = true;
      B.P.material.opacity = Math.max(0, 1 - B.t / 1.1);
    });
    if (W._gpBursts)
      W._gpBursts = W._gpBursts.filter(B => {
        if (B.t < 1.1) return true;
        W.scene.remove(B.P);
        B.P.geometry.dispose();
        B.P.material.dispose();
        return false;
      });
  };

  // Mini Golf: the picture, the light, the ball and the putter
  function build(el, T) {
    const cv = el.querySelector('canvas.gfcv');
    const SOLO = /[?&]solo\b/.test(location.search);
    const R = new T.WebGLRenderer({ canvas: cv, antialias: !SOLO, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    R.shadowMap.enabled = true;
    if (SOLO) {
      R.shadowMap.autoUpdate = false;
      R.shadowMap.needsUpdate = true;
    }
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    const scene = Object.assign(new T.Scene(), { __aw: 1 }),
      C = K.canvasTex;
    try {
      GA.finish(R, T, scene);
    } catch (e) {
      console.warn('gfx', e);
    }
    scene.background = C(T, 4, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#4aa8ff');
      g.addColorStop(0.6, '#a9ddff');
      g.addColorStop(1, '#e8f7ff');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    });
    scene.fog = new T.Fog('#cdeeff', 18, 60);
    const cam = new T.PerspectiveCamera(50, 16 / 9, 0.02, 200);
    if (ONE_PHONE) {
      // light on the golfer's face in the close look after a putt
      const fill = new T.PointLight('#fff1e0', 0, 2.6, 1);
      scene.add(fill);
      scene.userData.fill = fill;
    }
    scene.add(new T.HemisphereLight('#ffffff', '#4a7a3a', 1.3));
    const sun = new T.DirectionalLight('#fff4dc', 2.3);
    sun.position.set(-4, 9, 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 });
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);
    const grass = C(
      T,
      256,
      256,
      (x, w, h) => {
        x.fillStyle = '#6dbb52';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          x.fillStyle = `rgba(${Math.random() < 0.5 ? '30,80,20' : '190,240,140'},.12)`;
          x.fillRect(Math.random() * w, Math.random() * h, 2, 3);
        }
      },
      true,
    );
    grass.repeat.set(40, 40);
    const ground = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({ map: grass, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.09, -4);
    ground.receiveShadow = true;
    scene.add(ground);
    const trunkM = new T.MeshStandardMaterial({ color: '#7a5230', roughness: 0.9 }),
      leafM = [
        new T.MeshStandardMaterial({ color: '#2f8a3a', roughness: 0.9 }),
        new T.MeshStandardMaterial({ color: '#3ea04a', roughness: 0.9 }),
      ],
      flowerM = ['#ff6fa0', '#ffd84a', '#ffffff', '#b28dff'].map(
        c => new T.MeshStandardMaterial({ color: c, roughness: 0.8 }),
      );
    const rnd = L.randomFrom(11);
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2,
        d = 7 + rnd() * 22,
        h = 2.5 + rnd() * 3.5,
        tr = new T.Group(),
        t = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, h * 0.4, 8), trunkM);
      t.position.y = h * 0.2;
      tr.add(t);
      const l = new T.Mesh(
        i % 2 ? new T.ConeGeometry(h * 0.3, h * 0.8, 10) : new T.SphereGeometry(h * 0.28, 12, 10),
        leafM[i % 2],
      );
      l.position.y = h * 0.62;
      l.castShadow = true;
      tr.add(l);
      tr.position.set(Math.cos(a) * d, -0.09, -4 + Math.sin(a) * d);
      tr.userData.old = 1;
      scene.add(tr);
    }
    for (let i = 0; i < 120; i++) {
      const f = new T.Mesh(new T.SphereGeometry(0.035, 6, 5), flowerM[i % 4]);
      const a = rnd() * Math.PI * 2,
        d = 3.5 + rnd() * 8;
      f.position.set(Math.cos(a) * d, -0.06, -4 + Math.sin(a) * d);
      f.userData.old = 1;
      scene.add(f);
    }
    const hole = new T.Group();
    scene.add(hole);
    const ball = new T.Mesh(
      new T.SphereGeometry(BR, 24, 16),
      new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }),
    );
    ball.castShadow = true;
    /* far from the camera the ball is drawn bigger, still resting on the grass, so it is easy to follow */
    ball.updateMatrix = function () {
      T.Mesh.prototype.updateMatrix.call(this);
      this.matrix.elements[13] += BR * (this.scale.y - 1);
    };
    scene.add(ball);
    const aimLine = new T.Group();
    for (let i = 0; i < 12; i++) {
      const d = new T.Mesh(
        new T.CircleGeometry(0.012, 10),
        new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 - i * 0.06, depthWrite: false }),
      );
      d.rotation.x = -Math.PI / 2;
      aimLine.add(d);
    }
    scene.add(aimLine);
    // the putter
    // the putter hangs from the hands (the group's origin), so the backswing swings it like a pendulum
    const putter = new T.Group(),
      shaft = new T.Mesh(
        new T.CylinderGeometry(0.006, 0.006, 0.85, 8),
        new T.MeshStandardMaterial({ color: '#c9ccd4', metalness: 0.8, roughness: 0.3 }),
      );
    shaft.position.y = -0.42;
    putter.add(shaft);
    const grip = new T.Mesh(
      new T.CylinderGeometry(0.011, 0.011, 0.22, 10),
      new T.MeshStandardMaterial({ color: '#4FA3FF', roughness: 0.6 }),
    );
    grip.position.y = -0.07;
    putter.add(grip);
    const head = new T.Mesh(
      new T.BoxGeometry(0.1, 0.025, 0.03),
      new T.MeshStandardMaterial({ color: '#2b2f38', metalness: 0.7, roughness: 0.35 }),
    );
    head.position.set(-0.03, -0.835, 0);
    putter.add(head);
    putter.traverse(o => {
      if (o.isMesh) o.castShadow = true;
    });
    scene.add(putter);
    W = {
      T,
      R,
      scene,
      cam,
      el,
      cv,
      sun,
      hole,
      ball,
      aimLine,
      putter,
      grip,
      roll: null,
      seenK: 0,
      dir: 0,
      hold: false,
      arm: 0,
      h: null,
      hk: '',
      mill: null,
      off: 0,
      camP: new T.Vector3(0, 3, 3),
      camL: new T.Vector3(0, 0, -2),
      camT: null,
    };
    const mine = W,
      here = () => W === mine;
    GA.load2(T)
      .then(async () => {
        if (!here() || !GA.loaded) return;
        GA.envFor(W.R, W.scene);
        const course = () => (W.h || W.asked || { course: 'park' }).course;
        if (!GA.HD || !['pirate', 'neon', 'dino', 'moon', 'xmas'].includes(course()))
          await bitByBit(GA.parkSteps(W.scene), here);
        if (!here()) return;
        GA.meadow(W.scene);
        GA.ok = true;
        if (W.scene.__warm) W.scene.__warm.shown = 0; // the new world shows when all of it is ready to be drawn
        if (W.h) buildHole(W.h);
        else if (W.asked) GA.scene(W.scene, W.asked);
      })
      .catch(e => console.warn('golf park', e));
    W.raf = requestAnimationFrame(loop);
    return W;
  }

  // Mini Golf: builds one hole from the server's numbers
  /* build the current hole's meshes from the hole data the server sends */
  function buildHole(h) {
    const T = W.T,
      g = W.hole,
      C = K.canvasTex;
    while (g.children.length) g.remove(g.children[0]);
    W.mill = null;
    W.h = h;
    GA.reset();
    if (GA.ok) {
      GA.scene(W.scene, h);
      if (GA.place) GA.place(W.scene, h);
    }
    const felt = C(
      T,
      256,
      256,
      (x, w, hh) => {
        if (GA.p2Felt && GA.p2Felt(h, x, w, hh)) return;
        x.fillStyle = GA.pal(h).felt || '#1fa35a';
        x.fillRect(0, 0, w, hh);
        for (let i = 0; i < 1600; i++) {
          x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,60,20' : '160,255,190'},.08)`;
          x.fillRect(Math.random() * w, Math.random() * hh, 1.5, 1.5);
        }
      },
      true,
    );
    for (const r of h.felt) {
      const w = r.x1 - r.x0,
        l = r.y1 - r.y0,
        sx = Math.max(2, Math.round(w / 0.08)),
        sy = Math.max(2, Math.round(l / 0.08));
      const geo = new T.PlaneGeometry(w, l, sx, sy);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position,
        cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2;
      for (let i = 0; i < pos.count; i++) {
        const X = pos.getX(i) + cx,
          Y = -pos.getZ(i) + cy;
        pos.setY(i, height(h, X, Y));
      }
      geo.computeVertexNormals();
      const tx = felt.clone();
      tx.needsUpdate = true;
      tx.repeat.set(w / 0.6, l / 0.6);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, roughness: 0.95 }));
      m.position.set(cx, 0, -cy);
      m.receiveShadow = true;
      g.add(m);
      const base = new T.Mesh(
        new T.BoxGeometry(w + 0.02, 0.09, l + 0.02),
        new T.MeshStandardMaterial({ color: '#8a8f99', roughness: 0.9 }),
      );
      base.position.set(cx, -0.047, -cy);
      g.add(base);
    }
    const PAL = GA.pal(h),
      railM = new T.MeshStandardMaterial({ color: PAL.rail, roughness: 0.6 }),
      capM = new T.MeshStandardMaterial({ color: PAL.cap, roughness: 0.5 });
    const rail = (a, b) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        L2 = Math.hypot(dx, dy);
      if (L2 < 0.01) return;
      const m = new T.Mesh(new T.BoxGeometry(L2 + 0.05, 0.07, 0.05), railM);
      m.position.set((a[0] + b[0]) / 2, 0.035 + height(h, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), -(a[1] + b[1]) / 2);
      m.rotation.y = Math.atan2(dy, dx);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      const c = new T.Mesh(new T.BoxGeometry(L2 + 0.05, 0.012, 0.056), capM);
      c.position.copy(m.position);
      c.position.y += 0.041;
      c.rotation.y = m.rotation.y;
      g.add(c);
    };
    for (const Lp of h.loops || []) for (let i = 0; i < Lp.length; i++) rail(Lp[i], Lp[(i + 1) % Lp.length]);
    for (const Lp of h.lines || [])
      for (let i = 0; i + 1 < Lp.length; i++)
        if (!(GA.ok && h.mill && GA.inMill(h, Lp[i], Lp[i + 1]))) rail(Lp[i], Lp[i + 1]);
    const bcol = ['#ff5f6d', '#ffd84a', '#4FA3FF', '#b28dff'];
    (h.bump || []).forEach(([x, y, r], i) => {
      if (GA.thBump(h, g, x, y, r, i)) return;
      if (GA.xm(h)) return GA.xbump(h, g, x, y, r, i);
      const m = new T.Mesh(
        new T.CylinderGeometry(r, r, 0.09, 32),
        new T.MeshStandardMaterial({ color: bcol[i % 4], roughness: 0.4 }),
      );
      m.position.set(x, 0.045 + height(h, x, y), -y);
      m.castShadow = true;
      g.add(m);
      const t = new T.Mesh(new T.TorusGeometry(r * 0.7, 0.01, 6, 30), capM);
      t.rotation.x = Math.PI / 2;
      t.position.set(x, 0.091 + height(h, x, y), -y);
      g.add(t);
    });
    const sandT = C(
      T,
      128,
      128,
      (x, w, hh) => {
        x.fillStyle = PAL.sand[0];
        x.fillRect(0, 0, w, hh);
        for (let i = 0; i < 700; i++) {
          x.fillStyle = `rgba(${Math.random() < 0.5 ? PAL.sand[1] : PAL.sand[2]},.3)`;
          x.fillRect(Math.random() * w, Math.random() * hh, 1.5, 1.5);
        }
      },
      true,
    );
    for (const r of h.sand || []) {
      if (GA.xm(h)) {
        GA.drift(h, g, r);
        continue;
      }
      const w = r.x1 - r.x0,
        l = r.y1 - r.y0,
        geo = new T.PlaneGeometry(w, l, Math.max(2, Math.round(w / 0.08)), Math.max(2, Math.round(l / 0.08)));
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position,
        cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2;
      for (let i = 0; i < pos.count; i++) pos.setY(i, height(h, pos.getX(i) + cx, -pos.getZ(i) + cy) + 0.003);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: sandT, roughness: 1 }));
      m.position.set(cx, 0, -cy);
      m.receiveShadow = true;
      g.add(m);
    }
    W.water = [];
    W.duck = null;
    if (GA.ok && (h.water || []).length) (GA.thWater(h) || (GA.xm(h) ? GA.ice : GA.pond))(h, g);
    else
      for (const r of h.water || []) {
        const w = r.x1 - r.x0,
          l = r.y1 - r.y0,
          m = new T.Mesh(
            new T.PlaneGeometry(w, l),
            new T.MeshStandardMaterial({
              color: '#3aa7e8',
              roughness: 0.15,
              metalness: 0.1,
              transparent: true,
              opacity: 0.92,
            }),
          );
        m.rotation.x = -Math.PI / 2;
        m.position.set((r.x0 + r.x1) / 2, 0.004, -(r.y0 + r.y1) / 2);
        g.add(m);
        W.water.push(m);
        const duck = new T.Group(),
          dm = new T.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.5 });
        const body = new T.Mesh(new T.SphereGeometry(0.06, 14, 10), dm);
        body.scale.set(1.2, 0.8, 1);
        duck.add(body);
        const hd = new T.Mesh(new T.SphereGeometry(0.035, 12, 10), dm);
        hd.position.set(0.06, 0.06, 0);
        duck.add(hd);
        const bk = new T.Mesh(new T.ConeGeometry(0.012, 0.03, 8), new T.MeshStandardMaterial({ color: '#ff8a3a' }));
        bk.rotation.z = -Math.PI / 2;
        bk.position.set(0.1, 0.055, 0);
        duck.add(bk);
        duck.position.set((r.x0 + r.x1) / 2 + 0.2, 0.03, -(r.y0 + r.y1) / 2);
        g.add(duck);
        W.duck = duck;
      }
    // the cup, flag and tee
    const cupM = new T.Mesh(new T.CircleGeometry(CUP, 32), new T.MeshBasicMaterial({ color: '#0a0f0c' }));
    cupM.rotation.x = -Math.PI / 2;
    cupM.position.copy(wpos(T, h, h.cup[0], h.cup[1], 0.002));
    g.add(cupM);
    const rim = new T.Mesh(new T.RingGeometry(CUP, CUP + 0.008, 32), new T.MeshBasicMaterial({ color: '#f4f4f0' }));
    rim.rotation.x = -Math.PI / 2;
    rim.position.copy(cupM.position);
    rim.position.y += 0.001;
    g.add(rim);
    const pole = new T.Mesh(
      new T.CylinderGeometry(0.006, 0.006, 0.9, 8),
      new T.MeshStandardMaterial({ color: '#f4f4f0' }),
    );
    pole.position.copy(cupM.position);
    pole.position.y += 0.45;
    pole.castShadow = true;
    g.add(pole);
    const ft = C(T, 128, 80, (x, w, hh) => {
      x.fillStyle = '#ff4f5e';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(w, hh / 2);
      x.lineTo(0, hh);
      x.fill();
      x.fillStyle = '#fff';
      x.font = '900 40px system-ui';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(String(h.no), w * 0.34, hh / 2 + 2);
    });
    const flag = new T.Mesh(
      new T.PlaneGeometry(0.24, 0.15, 6, 1),
      new T.MeshStandardMaterial({ map: ft, side: T.DoubleSide, transparent: true, roughness: 0.7 }),
    );
    flag.geometry.translate(0.12, 0, 0);
    flag.position.copy(pole.position);
    flag.position.y += 0.37;
    g.add(flag);
    W.flag = flag;
    W.pole = pole;
    const tee = new T.Mesh(
      new T.PlaneGeometry(0.3, 0.2),
      new T.MeshStandardMaterial({ color: '#0f6e3a', roughness: 1 }),
    );
    tee.rotation.x = -Math.PI / 2;
    tee.position.copy(wpos(T, h, h.tee[0], h.tee[1], 0.002));
    g.add(tee);
    if (GA.ok && GA.trim) GA.trim(h, g);
    if (h.mill && GA.ok) GA.mill(h, g);
    else if (h.mill) {
      // the windmill: a little house over the tunnel, blades turning across the opening
      const m = h.mill,
        hw = new T.MeshStandardMaterial({ color: '#fff4e0', roughness: 0.8 }),
        rf = new T.MeshStandardMaterial({ color: '#d2343f', roughness: 0.7 }),
        dp = 0.7,
        y0 = m.y;
      for (const [a, b] of [
        [-0.7, m.g0],
        [m.g1, 0.7],
      ]) {
        const w = b - a,
          s = new T.Mesh(new T.BoxGeometry(w, 0.55, dp), hw);
        s.position.set((a + b) / 2, 0.275, -(y0 + dp / 2));
        s.castShadow = true;
        g.add(s);
      }
      const top = new T.Mesh(new T.BoxGeometry(1.4, 0.4, dp), hw);
      top.position.set(0, 0.55 + 0.2 - 0.2 + 0.14, -(y0 + dp / 2));
      top.scale.y = 1;
      top.position.y = 0.75;
      g.add(top);
      const lintel = new T.Mesh(new T.BoxGeometry(m.g1 - m.g0, 0.43, dp), hw);
      lintel.position.set(0, 0.55 - 0.2 + 0.12, -(y0 + dp / 2));
      lintel.scale.y = 0.55;
      lintel.position.y = 0.43;
      g.add(lintel);
      const roof = new T.Mesh(new T.ConeGeometry(1.05, 0.6, 4), rf);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, 1.25, -(y0 + dp / 2));
      roof.scale.z = 0.55;
      roof.castShadow = true;
      g.add(roof);
      const hub = new T.Group();
      hub.position.set(0, 0.75, -y0 + 0.06);
      g.add(hub);
      const bm = new T.MeshStandardMaterial({ color: '#7a5230', roughness: 0.7 }),
        sail = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: T.DoubleSide });
      for (let i = 0; i < 4; i++) {
        const arm = new T.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        const bar = new T.Mesh(new T.BoxGeometry(0.04, 0.74, 0.02), bm);
        bar.position.y = -0.37;
        arm.add(bar);
        const sl = new T.Mesh(new T.PlaneGeometry(0.16, 0.5), sail);
        sl.position.set(0.09, -0.45, 0);
        arm.add(sl);
        hub.add(arm);
      }
      const cap = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.06, 16), bm);
      cap.rotation.x = Math.PI / 2;
      hub.add(cap);
      W.mill = { hub, w: m.w };
    }
    if (GA.ok) GA.toonHole(g);
    if (GA.xm(h)) GA.xdecor(h, g);
    if (GA.ok && GA.thk(h)) {
      GA.thObs(h, g);
      GA.thDecor(h, g);
    }
    // fit the sun's shadow box over the hole
    const xs = h.felt.flatMap(r => [r.x0, r.x1]),
      ys = h.felt.flatMap(r => [r.y0, r.y1]),
      cx = (Math.min(...xs) + Math.max(...xs)) / 2,
      cy = (Math.min(...ys) + Math.max(...ys)) / 2,
      span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    W.sun.position.set(cx - 3, 8, -cy + 3);
    W.sun.target.position.set(cx, 0, -cy);
    Object.assign(W.sun.shadow.camera, { left: -span * 0.8, right: span * 0.8, top: span * 0.8, bottom: -span * 0.8 });
    W.sun.shadow.camera.updateProjectionMatrix();
    W.center = [cx, cy, span];
  }

  // Mini Golf: rolls the ball and moves the golfer and the camera
  function loop(now) {
    if (!W) return;
    if (W.cv && !W.cv.isConnected) {
      dispose();
      return;
    }
    // golf left the screen
    W.raf = requestAnimationFrame(loop);
    if (W.R.shadowMap.autoUpdate === false && (W.sf = (W.sf | 0) + 1) % 3 === 1) W.R.shadowMap.needsUpdate = true;
    const dt = Math.min(0.05, (now - (W.last || now)) / 1000);
    W.last = now;
    const T = W.T,
      t = now / 1000,
      h = W.h;
    if (!(now - W.sizeAt < 250)) {
      W.sizeAt = now; /* asking for the size makes the phone lay the page out: a few times a second is plenty */
      W.size = W.cv.getBoundingClientRect();
    }
    const r = W.size;
    if (
      r.width &&
      (W.cv.width !== Math.round(r.width * W.R.getPixelRatio()) ||
        W.cv.height !== Math.round(r.height * W.R.getPixelRatio()))
    ) {
      W.R.setSize(r.width, r.height, false);
      W.cam.aspect = r.width / r.height;
      W.cam.updateProjectionMatrix();
    }
    if (!h) {
      W.R.render(W.scene, W.cam);
      return;
    }
    if (GA.thk && GA.thk(h)) {
      const p0 = L.state && L.state.pub,
        s2 = W.roll ? W.roll.sh.ph + Math.max(0, now - W.roll.t0) / 1000 : p0 ? (Date.now() + W.off - p0.t0) / 1000 : 0;
      GA.thTick(s2, t);
    }
    if (W.mill) {
      const p0 = L.state && L.state.pub,
        secs = W.roll
          ? W.roll.sh.ph + Math.max(0, now - W.roll.t0) / 1000
          : p0
            ? (Date.now() + W.off - p0.t0) / 1000
            : 0;
      W.mill.hub.rotation.z = -secs * W.mill.w;
    } // same clock as the server's windmill
    if (GA.inkU && GA.PX) GA.inkU.uPx.value = GA.PX;
    if (W.flag) W.flag.rotation.y = Math.sin(t * 2.2) * 0.25;
    if (GA.anim.length) GA.tick(t);
    if (GA.inkU) GA.inkU.uRes.value.set(W.cv.width || 1920, W.cv.height || 1080);
    if (W.duck) {
      W.duck.position.x += Math.sin(t * 0.5) * 0.002;
      W.duck.rotation.y = Math.sin(t * 0.5) * 0.8;
    }
    let bp = W.ballXY,
      sunkNow = false;
    const f = W.roll;
    if (f && !f.hold && W.camT && W.gfFig && !ONE_PHONE) f.hold = [W.camT[0].clone(), W.camT[1].clone()];
    if (f) {
      const P = f.sh.path,
        k = Math.max(0, ((now - f.t0) / 1000) * 30),
        i = Math.min(P.length - 1, Math.floor(k)),
        j = Math.min(P.length - 1, i + 1),
        u = clamp(k - i, 0, 1);
      bp = [P[i][0] + (P[j][0] - P[i][0]) * u, P[i][1] + (P[j][1] - P[i][1]) * u];
      f.jump = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]) > 0.35; // a teleport pipe: the ball vanishes in one and pops out of the other
      for (const e of f.sh.ev)
        if (!e.done && k >= e.i) {
          e.done = true;
          evSound(e);
        }
      if (k >= P.length - 1) {
        if (f.sh.sunk) {
          const s2 = clamp((k - (P.length - 1)) / 8, 0, 1);
          sunkNow = s2;
          if (!f.pop) {
            f.pop = true;
            cheer(f.sh);
          }
        } else if (f.sh.water) {
          if (!f.splash) {
            f.splash = true;
            splash(bp);
          }
        } else if (!f.stop) {
          f.stop = true;
        }
      }
      const ahead = P[Math.min(P.length - 1, i + 6)],
        dx = ahead[0] - bp[0],
        dy = ahead[1] - bp[1],
        dl = Math.hypot(dx, dy);
      if (dl > 0.02) f.hd = Math.atan2(dx, dy);
      const hd = f.hd != null ? f.hd : f.sh.dir;
      if (!f.sh.sunk || k < P.length - 1) {
        const RC = [2.3, 1.35, 0.55],
          back = RC[0],
          cpos = wpos(T, h, bp[0] - Math.sin(hd) * back, bp[1] - Math.cos(hd) * back, RC[1]);
        W.camT = [cpos, wpos(T, h, bp[0] + Math.sin(hd) * RC[2], bp[1] + Math.cos(hd) * RC[2], BR)];
      } else W.camT = [wpos(T, h, h.cup[0] + 0.35, h.cup[1] - 0.55, 0.45), wpos(T, h, h.cup[0], h.cup[1], 0)];
      {
        // stay with the golfer through the stroke, then cut behind the ball, never glide through them
        const F = W.gfFig,
          b7 = F && F.b;
        if (b7 && !f.chase && !ONE_PHONE) {
          const b8 = wpos(T, h, bp[0], bp[1], BR),
            end = k >= P.length - 1;
          if ((f.sh.sunk && end) || (!end && now - f.t0 > 600 && Math.hypot(b8.x - b7.x, b8.z - b7.z) > 1.5)) {
            f.chase = 1;
            W.camP.copy(W.camT[0]);
            W.camL.copy(W.camT[1]);
          } else if (f.hold) W.camT = [f.hold[0], f.hold[1].clone().lerp(b8, 0.3)];
        }
      }
      if (f.pop && !f.popT) f.popT = now;
      if (
        now - f.t0 > (P.length / 30 + 3) * 1000 ||
        (W.mode === 'aim' && (f.stop || f.splash || (f.pop && now - f.popT > 2300)))
      ) {
        W.roll = null;
        const q = L.state;
        if (q && q.pub && q.pub.ball && q.pub.phase === 'aim') {
          W.ballXY = q.pub.ball;
          attempt(() => ballLook(q, q.pub.P[q.pub.cur]));
        }
      } // the ball stays where it stopped
    }
    if (bp) {
      const bw = wpos(T, h, bp[0], bp[1], BR);
      if (sunkNow) bw.y -= sunkNow * BR * 3;
      if (f && f.splash) {
        W.ball.visible = false;
      } else W.ball.visible = !!bp && !(f && f.jump);
      const d = bw.distanceTo(W.ball.position);
      W.ball.position.copy(bw);
      if (d < 0.5) W.ball.rotation.x -= d / BR;
    }
    // aiming: dotted line and the putter behind the ball, swinging back while you hold
    const aiming = W.mode === 'aim' && !W.roll && bp;
    W.aimLine.visible = W.putter.visible = !!aiming;
    // s 1 = club all the way back, 0 = at the ball, below 0 = through it
    {
      const tg = aiming && W.hold ? clamp((W.arm || 0) / 70, 0, 1) : 0;
      if (!ONE_PHONE) W.gnS = (W.gnS || 0) + (tg - (W.gnS || 0)) * Math.min(1, dt * (tg > (W.gnS || 0) ? 14 : 7));
    }
    const poseArms = s => {
      const K = [22, 7];
      return {
        upper_armR: [
          ['x', -50],
          ['z', 14 + s * K[0]],
        ],
        upper_armL: [
          ['x', -50],
          ['z', -14 + s * K[0]],
        ],
        forearmR: [['x', -12]],
        forearmL: [['x', -12]],
        spine: [
          ['x', 12],
          ['z', s * K[1]],
        ],
        chest: [['x', 5]],
        neck: [
          ['x', 4],
          ['z', -s * K[1]],
        ],
        thighL: [['x', -15 - s * 3]],
        thighR: [['x', -15 + s * 3]],
        shinL: [['x', 28 + s * 5]],
        shinR: [['x', 28 - s * 5]],
        footL: [['x', -13 - s * 2]],
        footR: [['x', -13 + s * 2]],
      };
    };
    const placeClub = (s3, b0, dx, dz, ax, az, s) => {
      const hR = GamePlayers3d.hand(W, s3, 'R'),
        hL = GamePlayers3d.hand(W, s3, 'L');
      if (!hR || !hL) return;
      const hm = hR.clone().add(hL).multiplyScalar(0.5),
        bk = s * 0.34 + 0.035,
        head = new T.Vector3(
          b0.x - dx * 0.012 - ax * bk,
          b0.y - BR + 0.013 + s * s * 0.07,
          b0.z - dz * 0.012 - az * bk,
        ),
        v = head.clone().sub(hm),
        vl = v.length();
      if (vl > 0.3 && vl < 1.4) {
        W.putter.position.copy(hm);
        W.putter.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v.normalize());
        W.putter.scale.set(1, vl / 0.835, 1);
        W.putter.rotateY(W.gnTw || 0);
        W.gfPut = 1;
        W.putter.visible = true;
      }
    };
    if (aiming) {
      const dir = W.dir,
        sx = Math.sin(dir),
        sy = Math.cos(dir);
      W.aimLine.children.forEach((d, i) => {
        const dd = 0.12 + i * 0.1;
        d.position.copy(wpos(T, h, bp[0] + sx * dd, bp[1] + sy * dd, 0.004));
      });
      const back = W.hold ? clamp((W.arm || 0) / 70, -0.2, 1) : 0,
        hp = wpos(T, h, bp[0] - sx * 0.04, bp[1] - sy * 0.04, 0.013);
      const q = new T.Quaternion()
        .setFromEuler(new T.Euler(0, -dir, 0))
        .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.38)); // lean like a real putter, hands to the left
      W.putter.position.copy(hp).add(new T.Vector3(0, 0.835, 0).applyQuaternion(q));
      W.putter.quaternion.copy(q);
      W.putter.rotateX(-back * 0.5 + Math.sin(t * 2) * 0.01);
      const cp = wpos(T, h, bp[0] - sx * 1.5, bp[1] - sy * 1.5, 0.95),
        lp = wpos(T, h, bp[0] + sx * 1.5, bp[1] + sy * 1.5, 0);
      W.camT = [cp, lp];
    }
    if (!ONE_PHONE && window.GamePlayers3d && GamePlayers3d.ready && W.curS)
      try {
        if (aiming) {
          const g = W.putter.position,
            b0 = W.ball.position;
          let dx = g.x - b0.x,
            dz = g.z - b0.z;
          const dl = Math.hypot(dx, dz) || 1;
          dx /= dl;
          dz /= dl;
          const D = 0.42,
            s3 = W.curS,
            fg = GamePlayers3d.fig(W, s3, 'happy', { h: 1.2, yaw: Math.atan2(-dx, -dz) });
          const atCup = h.cup && Math.hypot(b0.x - h.cup[0], b0.z + h.cup[1]) < 0.06; // the last ball still sits in the cup while the next player's turn starts
          if (atCup) GamePlayers3d.hideAll(W);
          else if (fg) {
            fg.userData.fig = 1;
            GamePlayers3d.hideAll(W, [s3]);
            fg.position.set(b0.x + dx * D, b0.y - BR, b0.z + dz * D);
            {
              const op = 1;
              if (op < 1 && fg.userData.gfSee !== op) {
                fg.userData.gfSee = op;
                fg.traverse(m => {
                  if (!m.isMesh || !m.material) return;
                  const f = x => {
                    if ((op < 1 || !x.isMeshBasicMaterial) && !x.userData.gfSeeC) {
                      const t0 = x.transparent;
                      x = x.clone();
                      x.userData.gfSeeC = 1;
                      x.userData.gfT0 = t0;
                    }
                    if (op >= 1 && x.isMeshBasicMaterial && !x.userData.gfSeeC) return x;
                    x.transparent = op < 1 || (x.isMeshBasicMaterial && !!x.userData.gfT0);
                    x.opacity = op;
                    x.depthWrite = op >= 1;
                    return x;
                  };
                  m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material);
                });
              }
            }
            const r = GamePlayers3d.rec(W, s3);
            if (r && !r.act) r.p.over = poseArms(W.gnS);
            W.gfFig = { s: s3, g: fg, d: [dx, dz], a: W.gfFig && W.gfFig.a };
            {
              const lookBefore = W.camT && W.camT[1];
              if (lookBefore) {
                let ax = lookBefore.x - b0.x,
                  az = lookBefore.z - b0.z;
                const al = Math.hypot(ax, az) || 1;
                ax /= al;
                az /= al;
                const CB = [1.9, 1.35, 0.38, 1.25]; // gnput: ball, club and golfer all in the picture
                if (W.gfFig) W.gfFig.a = [ax, az]; // back, height, sideways away from the golfer, look ahead
                W.camT = [
                  new T.Vector3(b0.x - ax * CB[0] - dx * CB[2], b0.y + CB[1], b0.z - az * CB[0] - dz * CB[2]),
                  new T.Vector3(b0.x + ax * CB[3], b0.y, b0.z + az * CB[3]),
                ];
              }
            }
            if (W.gfFig) W.gfFig.b = b0.clone();
            placeClub(s3, b0, dx, dz, Math.sin(W.dir), -Math.cos(W.dir), W.gnS);
          }
        } else if (W.roll && W.gfFig) {
          const r = GamePlayers3d.rec(W, W.gfFig.s),
            f2 = W.roll;
          const ga = now - f2.t0,
            F = W.gfFig;
          if (r && !r.act && F.b && ga < 1150) {
            // the stroke
            const s0 = (F.s0 = F.s0 || Math.max(0.4, W.gnS || 0)),
              th = 0.45 + s0 * 0.55,
              k = clamp(1 + ga / 160, 0, 1),
              s =
                ga < 0
                  ? s0 * (1 - k * k)
                  : ga < 240
                    ? -th * Math.sin(((ga / 240) * Math.PI) / 2)
                    : ga < 620
                      ? -th
                      : -th * (1 - clamp((ga - 620) / 450, 0, 1)) ** 2;
            W.gnS = 0;
            r.p.over = poseArms(s);
            const dr = f2.sh.dir != null ? f2.sh.dir : W.dir;
            placeClub(F.s, F.b, F.d[0], F.d[1], Math.sin(dr), -Math.cos(dr), s);
          } else if (r && r.p.over) r.p.over = null;
          const dp = f2.sh.n - (h.par || 3);
          if (!W.gfFig.re && (f2.pop || f2.splash || f2.stop)) {
            W.gfFig.re = 1;
            W.gfFig.rx = f2.splash ? 'sulk' : dp <= -1 || f2.sh.n === 1 ? 'celebrate' : dp === 0 ? 'cheer' : 'sulk';
            if (f2.pop || f2.splash) GamePlayers3d.act(W, W.gfFig.s, W.gfFig.rx, { then: 'idle' });
            if (f2.pop && dp <= 0)
              setTimeout(() => {
                const e = document.querySelector('.gfpop');
                if (e && window.ImpactFx) {
                  const q = e.getBoundingClientRect();
                  ImpactFx.hit(q.left + q.width / 2, q.top + q.height / 2, dp <= -2 || f2.sh.n === 1 ? 2 : 1, e);
                }
              }, 150);
          }
          if (f2.pop && W.gfFig.g && W.gfFig.d) {
            W.gfFig.pt = W.gfFig.pt || now;
            const a2 = now - W.gfFig.pt,
              fgp = W.gfFig.g.position,
              [ux, uz] = W.gfFig.d; // the reaction shot
            if (a2 > 450 && a2 < 4000 && W.gfFig.rx !== 'sulk') {
              const [vx, vz] = W.gfFig.a || [-ux, -uz],
                GM = [1.6, 1.05, 1.0, 0.7];
              if (!W.gfFig.cv) {
                const hd = new T.Vector3(fgp.x, fgp.y + GM[3], fgp.z),
                  rc = new T.Raycaster(),
                  C2 = [
                    [GM[0], GM[1]],
                    [GM[0], -GM[1]],
                    [GM[0] * 0.75, GM[1] * 0.5],
                    [GM[0] * 0.75, -GM[1] * 0.5],
                    [1.1, 0],
                  ];
                rc.camera = W.cam;
                W.gfFig.cv = C2[4]; // first view with nothing between the lens and the face
                for (const c of C2) {
                  const p = new T.Vector3(fgp.x - ux * c[0] + vx * c[1], fgp.y + GM[2], fgp.z - uz * c[0] + vz * c[1]),
                    dv = p.clone().sub(hd),
                    L = dv.length();
                  rc.set(hd, dv.normalize());
                  rc.far = L + 0.35;
                  const hit = rc.intersectObjects(W.scene.children, true).find(q => {
                    let ob = q.object;
                    if (!ob.isMesh) return false;
                    while (ob) {
                      if (!ob.visible || ob === W.gfFig.g) return false;
                      ob = ob.parent;
                    }
                    return true;
                  });
                  if (!hit) {
                    W.gfFig.cv = c;
                    break;
                  }
                }
              }
              const CV = W.gfFig.cv;
              W.camT = [
                new T.Vector3(fgp.x - ux * CV[0] + vx * CV[1], fgp.y + GM[2], fgp.z - uz * CV[0] + vz * CV[1]),
                new T.Vector3(fgp.x, fgp.y + GM[3], fgp.z),
              ];
              W.gfFig.g.visible = true;
              if (!W.gfFig.shot) {
                W.camP.copy(W.camT[0]);
                W.camL.copy(W.camT[1]);
                if (W.gfFig.rx) GamePlayers3d.act(W, W.gfFig.s, W.gfFig.rx, { then: 'idle' });
              }
              W.gfFig.shot = 1;
            } else W.gfFig.shot = 0;
          }
        } else if (!W.roll && W.gfFig) {
          GamePlayers3d.hideAll(W);
          W.gfFig = null;
        }
        if (!aiming && W.gfPut && !(W.roll && now - W.roll.t0 < 1150)) {
          W.putter.scale.set(1, 1, 1);
          W.gfPut = 0;
        }
      } catch (e) {
        if (!W.gfErr) {
          W.gfErr = 1;
          console.warn('golfer', e);
        }
      }
    if (W.mode === 'hole' && W.center && !W.roll) {
      const [cx, cy, span] = W.center,
        a = (now - (W.holeT || now)) / 1000;
      W.camT = [
        new T.Vector3(cx + Math.sin(a * 0.25) * span * 0.5, span * 0.55 + 1, -cy + span * 0.55),
        new T.Vector3(cx, 0, -cy),
      ];
    }
    if ((W.mode === 'card' || W.mode === 'end') && W.center && !W.roll) {
      const [cx, cy, span] = W.center,
        a = now / 1000;
      W.camT = [
        new T.Vector3(cx + Math.sin(a * 0.2) * span * 0.6, span * 0.6 + 1, -cy + Math.cos(a * 0.2) * span * 0.6),
        new T.Vector3(cx, 0, -cy),
      ];
    }
    if (W.snap47 && aiming && W.camT && W.snap47++ > 2) {
      W.snap47 = 0;
      W.camP.copy(W.camT[0]);
      W.camL.copy(W.camT[1]);
    } // next player: a cut
    if (W.camT) {
      const k = Math.min(1, dt * (W.roll ? 9 : 2.5));
      W.camP.lerp(W.camT[0], k);
      W.camL.lerp(W.camT[1], k);
    }
    W.cam.position.copy(W.camP);
    W.cam.lookAt(W.camL);
    /* the rock tunnel melts away while the ball or the camera is in it, so the roof never covers the picture */
    W.c34n = (W.c34n | 0) + 1;
    if (W.c34H !== W.h || (!W.c34.length && GA.CAVE[h.name] != null && W.c34n % 20 === 0)) {
      W.c34H = W.h;
      W.c34 = [];
      W.scene.traverse(q => {
        if (q.userData.cave34) W.c34.push({ g: q, k: 1, m: [], b: new T.Box3().setFromObject(q) });
      });
      W.ccH = null;
      W.c34.forEach(V =>
        V.g.traverse(q => {
          if (q.isMesh) {
            const one = x => {
              const c = x.clone();
              c.onBeforeCompile = x.onBeforeCompile;
              c.customProgramCacheKey = x.customProgramCacheKey;
              V.m.push({ c, t: x.transparent, o: x.opacity });
              return c;
            };
            q.material = Array.isArray(q.material) ? q.material.map(one) : one(q.material);
          }
        }),
      );
    }
    W.c34.forEach(V => {
      const b = V.b,
        q = W.ball.position,
        c = W.camP,
        on =
          !!bp &&
          (W.mode === 'aim' || W.roll) &&
          ((q.z < b.max.z + 0.1 && q.z > b.min.z - 0.1) || (c.z < b.max.z + 0.7 && c.z > b.min.z - 0.2)) &&
          q.x > b.min.x &&
          q.x < b.max.x;
      if (!on && V.k === 1) return;
      V.k += ((on ? 0 : 1) - V.k) * Math.min(1, dt * (on ? 9 : 4));
      if (V.k > 0.985) V.k = 1;
      if (V.k < 0.02) V.k = 0;
      V.g.visible = V.k > 0;
      V.m.forEach(w => {
        const tr = V.k < 1 || w.t;
        if (w.c.transparent !== tr) {
          w.c.transparent = tr;
          w.c.needsUpdate = true;
        }
        w.c.opacity = w.o * V.k;
      });
      V.g.userData.g3 = V.k < 0.6;
    });
    if (!ONE_PHONE && (W.mode === 'aim' || W.roll) && bp && !(W.roll && W.gfFig && W.gfFig.shot))
      attempt(() => {
        if (W.ccH !== W.h) {
          W.ccH = W.h;
          W.ccL = [];
          W.scene.traverse(o => {
            if (o.isMesh && !o.isSkinnedMesh) W.ccL.push(o);
          });
        }
        const skip = x => {
          for (let q = x; q; q = q.parent) {
            if (q === W.ball || q === W.putter || q === W.aimLine || !q.visible) return true;
            if (q.userData && (q.userData.g3 || q.userData.fig)) return true;
          }
          return false;
        };
        const o = W.ball.position.clone();
        o.y += 0.22;
        const d = W.cam.position.clone().sub(o),
          dl = d.length();
        d.normalize();
        W.ccR = W.ccR || new T.Raycaster();
        W.ccR.set(o, d);
        W.ccR.far = dl + 0.3;
        const sd = [];
        const ccS = W.ccS || (W.ccS = new T.Sphere()),
          ccA = W.ccL;
        // only meshes whose bounds the ray can reach
        const ccC = ccA.filter(m => {
          const g = m.geometry;
          if (!g) return false;
          if (m.isInstancedMesh || m.isBatchedMesh) return true;
          if (!g.boundingSphere) g.computeBoundingSphere();
          ccS.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
          return W.ccR.ray.intersectsSphere(ccS) && ccS.center.distanceTo(o) - ccS.radius <= W.ccR.far;
        });
        ccC.forEach(m => {
          const mm = Array.isArray(m.material) ? m.material : [m.material];
          sd.push(mm.map(x => x && x.side));
          mm.forEach(x => {
            if (x) x.side = T.DoubleSide;
          });
        });
        let hit,
          ccSkip = false;
        {
          const ccTri = ccC.reduce((a, m) => {
            const g = m.geometry;
            return a + (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3;
          }, 0);
          W.ccN = (W.ccN | 0) + 1;
          if (ccTri > 15000 && W.ccN % 3 && W.ccK2L != null) ccSkip = true;
        }
        try {
          if (!ccSkip)
            hit = W.ccR
              .intersectObjects(ccC, false)
              .find(
                i =>
                  !skip(i.object) &&
                  !(i.object.material && i.object.material.transparent && i.object.material.opacity < 0.5) &&
                  i.distance > 0.12,
              );
        } finally {
          ccC.forEach((m, j) => {
            const mm = Array.isArray(m.material) ? m.material : [m.material];
            mm.forEach((x, k) => {
              if (x) x.side = sd[j][k];
            });
          });
        }
        const k2 = ccSkip ? W.ccK2L : hit ? Math.max(0.28, hit.distance - 0.3) / dl : 1;
        W.ccK2L = k2;
        W.ccK2 =
          (W.ccK2 == null ? 1 : W.ccK2) +
          (k2 - (W.ccK2 == null ? 1 : W.ccK2)) * (k2 < (W.ccK2 || 1) ? 1 : Math.min(1, dt * 3));
        /* something closer than the nearest camera spot, look down from above the ball instead of from inside it */
        const upT = ccSkip ? W.ccUpT || 0 : hit && hit.distance < 0.28 * dl + 0.12 ? 1 : 0;
        W.ccUpT = upT;
        W.ccUp = (W.ccUp || 0) + (upT - (W.ccUp || 0)) * Math.min(1, dt * (upT ? 6 : 2.5));
        if (W.ccK2 < 0.999 || W.ccUp > 0.01) {
          const d0 = d.clone(),
            cp = o.clone().add(d.multiplyScalar(dl * W.ccK2));
          cp.y += (1 - W.ccK2) * 0.5;
          if (W.ccUp > 0.01)
            cp.lerp(o.clone().add(new T.Vector3(d0.x * 0.3, 1, d0.z * 0.3).normalize().multiplyScalar(2)), W.ccUp);
          W.cam.position.copy(cp);
          W.cam.lookAt(
            W.ccUp > 0.01
              ? W.camL.clone().lerp(o.clone().addScaledVector(new T.Vector3(-d0.x, 0, -d0.z).normalize(), 0.15), W.ccUp)
              : W.camL,
          );
        }
      });
    if (W.putter.visible && W.cam.position.distanceTo(W.putter.position) < 0.6) W.putter.visible = false;
    if (!ONE_PHONE && W.gfFig && W.gfFig.g && W.gfFig.g.visible && !(W.roll && W.gfFig.shot)) {
      const gp = W.gfFig.g.position,
        cp = W.cam.position;
      if (Math.hypot(cp.x - gp.x, cp.z - gp.z) < (W.roll && W.roll.chase ? 2.4 : 0.95) && cp.y < gp.y + 1.6)
        W.gfFig.g.visible = false;
    }
    if (!W.roll && W.ball.material.map && W.ball.userData.gb0) W.ball.lookAt(W.cam.position); // the face / star looks at the camera while the ball waits
    if (GA.p2Frame)
      try {
        GA.p2Frame(W, f, bp, now, t, dt);
      } catch (e) {
        if (!GA.p2Err) {
          GA.p2Err = 1;
          console.warn('pirate frame', e);
        }
      }
    if (ONE_PHONE)
      try {
        GA.gpCam(W, h, bp, dt);
        GA.gpGolfer(W, h, bp, now, dt);
      } catch (e) {
        if (!GA.gpErr) {
          GA.gpErr = 1;
          console.warn('golf from above', e);
        }
      }
    W.R.render(W.scene, W.cam);
  }

  // Mini Golf: sounds, and the ball and putter a player picked
  function tone(f0, f1, d, type, vol) {
    try {
      const a = L.ac && L.ac();
      if (!a || L.muted) return;
      const o = a.createOscillator(),
        g = a.createGain(),
        n = a.currentTime;
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f0, n);
      o.frequency.exponentialRampToValueAtTime(f1, n + d);
      g.gain.setValueAtTime(vol || 0.3, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + d);
      o.connect(g).connect(a.destination);
      o.start(n);
      o.stop(n + d);
    } catch (error) {
      report(error);
    }
  }
  function click(vol) {
    try {
      const a = L.ac && L.ac();
      if (!a || L.muted) return;
      const n = a.currentTime,
        b = a.createBuffer(1, Math.floor(a.sampleRate * 0.04), a.sampleRate),
        ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 6);
      const s = a.createBufferSource();
      s.buffer = b;
      const fl = a.createBiquadFilter();
      fl.type = 'bandpass';
      fl.frequency.value = 2200;
      const g = a.createGain();
      g.gain.value = vol;
      s.connect(fl).connect(g).connect(a.destination);
      s.start(n);
    } catch (error) {
      report(error);
    }
  }
  function evSound(e) {
    if (GA.p2Ev && GA.p2Ev(e)) return;
    if (e.t === 'wall') click(clamp(e.p || 0.4, 0.15, 1));
    else if (e.t === 'bump') tone(520, 260, 0.18, 'triangle', 0.3);
    else if (e.t === 'mill') click(0.8);
    else if (e.t === 'tele') {
      tone(260, 980, 0.3, 'sine', 0.28);
      setTimeout(() => tone(980, 420, 0.2, 'triangle', 0.2), 220);
    } else if (e.t === 'lip') tone(900, 600, 0.1, 'square', 0.08);
  }
  function cheer(sh) {
    tone(700, 300, 0.25, 'triangle', 0.25);
    setTimeout(() => {
      L.sfx(sh.n === 1 ? 'win' : 'ding');
    }, 250);
  }
  function splash() {
    L.sfx('whoosh');
    tone(300, 80, 0.4, 'sine', 0.3);
  }
  /* the player's shop golf ball (Smiley / Star / Rainbow) as a textured 3D ball; trail + glow keep the player colour */
  function ballLook(S, s) {
    const c = colOf(S, s),
      st = window.BallMaker ? BallMaker.style(s, 'golf') : '',
      k = c + '|' + st;
    W.ballTC = W.ballTC || new W.T.Color();
    W.ballTC.set(c);
    if (W.ball.userData.gk === k) return;
    W.ball.userData.gk = k;
    const o = st && BallMaker.golf(W.T, st, c);
    if (o) BallMaker.apply(W.T, W.ball, o);
    else {
      if (window.BallMaker) BallMaker.apply(W.T, W.ball, null);
      W.ball.material.color.set(c);
    }
  }
  function startRoll(S, sh) {
    W.roll = {
      sh: JSON.parse(JSON.stringify(sh)),
      t0: performance.now() + (!ONE_PHONE && window.GamePlayers3d && GamePlayers3d.ready && W.gfFig ? 160 : 0),
    };
    ballLook(S, sh.s);
    setTimeout(() => click(0.5 + (sh.v0 || 1) / 8), Math.max(0, W.roll.t0 - performance.now()));
  }
  function camTo(p, l, snap) {
    W.camT = [p, l];
    if (snap) {
      W.camP.copy(p);
      W.camL.copy(l);
    }
  }
  /* the classic blade putter from the shop, in the player's picked head + grip colours */
  function puttLook(S, s) {
    const g = window.GameItems && s ? GameItems.forSeat(S, s, 'putt', colOf(S, s), null, false) : null,
      on = !!(g && g.st),
      key = on ? s + '|' + g.col + '|' + g.c2 : '';
    if (W.pkey === key) return;
    W.pkey = key;
    for (const o of W.putter.children) o.visible = o === W.pblade ? on : !on;
    if (!on) return;
    if (!W.pblade) {
      if (W.pload) return;
      W.pload = 1;
      const W0 = W;
      import('../c3d/vendor/clue3d/GLTFLoader.js')
        .then(GL => new GL.GLTFLoader().loadAsync('../c3d/wear/putter_blade.glb?v=1'))
        .then(gl => {
          if (W !== W0) return;
          const o = gl.scene;
          o.traverse(m => {
            if (m.isMesh) {
              m.material = m.material.clone();
              m.castShadow = true;
            }
          });
          W.pblade = o;
          W.putter.add(o);
          W.pkey = null;
          puttLook(S, s);
        })
        .catch(() => {
          W0.pload = 0;
        });
      for (const o of W.putter.children) o.visible = true;
      W.pkey = null;
      return;
    }
    W.pblade.traverse(m => {
      if (!m.isMesh) return;
      if (m.name === 'pb_grip' || m.name === 'pb_cap') m.material.color.set(g.c2 || '#202228');
      if (m.name === 'pb_head') {
        m.material.color.set(g.col);
        m.material.metalness = Math.min(m.material.metalness, 0.35);
      }
    });
  }

  // Mini Golf: follows what the server says
  function sync(S) {
    const p = S.pub,
      cur = p.P[p.cur],
      ph = p.phase,
      T = W.T;
    attempt(() => puttLook(S, cur));
    if (p.srv) W.off = p.srv - Date.now();
    {
      const ck = ph === 'setup' ? p.course : p.hole && p.hole.course,
        kp = GA.kitNeed && GA.kitNeed(ck);
      if (kp)
        kp.then(() => {
          if (!W || W.T !== T || !GA.ok) return;
          if (W.h && W.h.course === ck) buildHole(W.h);
          else if (!W.h) GA.scene(W.scene, { course: ck });
        });
    }
    if (ph === 'setup') W.asked = { course: p.course };
    if (GA.ok && ph === 'setup') GA.scene(W.scene, W.asked);
    const hk = p.hi + ':' + p.hole.ix;
    if (ph !== 'setup' && W.hk !== hk) {
      W.hk = hk;
      buildHole(p.hole);
      W.holeT = performance.now();
      if (W.center) {
        const [cx, cy, span] = W.center;
        camTo(new T.Vector3(cx, span * 0.8 + 1.5, -cy + span * 0.9), new T.Vector3(cx, 0, -cy), true);
      }
    }
    if (W.seenK === 0 && p.k && ph !== 'roll') W.seenK = p.k;
    if (p.last && p.last.k > W.seenK) {
      W.seenK = p.last.k;
      if (ph === 'roll') startRoll(S, p.last);
    }
    if (!W.roll) {
      W.ballXY = p.ball;
      ballLook(S, cur);
    }
    if (ph === 'aim') {
      const a7 = hk + '|' + cur;
      if (W.a47 && W.a47 !== a7 && W.a47.startsWith(hk + '|')) W.snap47 = 1;
      W.a47 = a7;
    }
    W.curS = cur;
    W.mode = ph;
    if (ph !== 'aim') W.hold = false;
    if (ph === 'aim' && !W.liveDir) W.dir = p.aim || 0;
    if (ph !== 'aim') W.liveDir = false;
    W.grip.material.color.set(colOf(S, cur));
  }
  function dispose() {
    if (!W) return;
    const R = W.R;
    attempt(() => cancelAnimationFrame(W.raf));
    attempt(() =>
      W.scene?.traverse(o => {
        o.geometry?.dispose?.();
        [].concat(o.material || []).forEach(m => {
          m?.map?.dispose?.();
          m?.dispose?.();
        });
      }),
    );
    attempt(() => R.renderLists?.dispose());
    attempt(() => R.dispose());
    attempt(() => R.forceContextLoss?.());
    const c = R.domElement;
    c && (c.width = c.height = 1);
    W = null;
  }
  /* the line above the score card: who is ahead, or that it is level */
  function leadLine(S, p) {
    if (p.P.length < 2) return 'Score card';
    const low = Math.min(...p.P.map(s => tot(p, s))),
      first = p.P.filter(s => tot(p, s) === low),
      done = p.phase === 'end' || p.hi >= p.n - 1;
    if (first.length > 1) return done ? "It's a tie!" : 'All level at the top';
    return `${nm(S, first[0])} ${done ? 'won!' : 'leads'}`;
  }
  /* the bar at the bottom: how to putt on the first hole, after that only what matters */
  function puttHint(S, p, cur) {
    const bot = S.seats[cur] && S.seats[cur].bot,
      held = !bot && W && W.hold;
    if (!bot && !held && p.hi > 0) return '';
    const say = held
      ? 'Putt!'
      : bot
        ? `${nm(S, cur)} is lining up`
        : 'Turn with the arrows, then hold the big button and putt';
    return `<div class="gfprompt ${bot ? 'rvbt ' : ''}${held ? 'go' : ''}"><span class="ph"></span>${say}</div>`;
  }
  function hud(S) {
    const p = S.pub,
      cur = p.P[p.cur],
      h = p.hole;
    if (p.phase === 'setup')
      return `${ONE_PHONE ? '' : `<div class="gfbg" style="background-image:url(./art/golf/${/^[a-z]+$/.test(p.course) ? p.course : 'park'}.webp)"></div>`}<div class="gfsetup"><h1>Mini Golf</h1><p class="gfcourse">${esc(((p.courses || []).find(c => c.k === p.course) || { name: 'Sunny Park' }).name)}</p><p>${p.n} holes. Fewest strokes wins. 6 strokes at most on a hole.</p>
      <div class="ppl">${p.P.map(s => `<div>${L.fig(s, 'happy')}<span>${nm(S, s)}</span></div>`).join('')}</div><p class="pill y">${nm(S, p.P[0])} presses Start</p></div>`;
    const board = `<div class="gfboard"><h3>Hole ${h.no} of ${p.n} · Par ${h.par}</h3>${[...p.P].map(s => `<div class="${s === cur ? 'cur' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span>${p.card[s][p.hi] ? `<em>${p.card[s][p.hi]}</em>` : ''}<b>${rel(p, s)}</b></div>`).join('')}</div>`;
    if (p.phase === 'hole')
      return (
        `<div class="gftitle"><small>Hole ${h.no} of ${p.n}</small><b>${esc(h.name)}</b><span>Par ${h.par}</span></div>` +
        board
      );
    if (p.phase === 'card' || p.phase === 'end') {
      const rows = p.P.map(
        s =>
          `<tr><td class="nm">${L.av(s)}${nm(S, s)}</td>${p.pars
            .map((par, i) => {
              const v = p.card[s][i];
              return `<td class="${v ? (v < par ? 'u' : v > par ? 'o' : '') : ''}">${v || ''}</td>`;
            })
            .join('')}<td class="tot">${tot(p, s)}</td></tr>`,
      ).join('');
      return `<div class="gfcard"><h2>${leadLine(S, p)}</h2><table><tr><th></th>${p.pars.map((_, i) => `<th>${i + 1}</th>`).join('')}<th>Total</th></tr><tr><th>Par</th>${p.pars.map(x => `<th>${x}</th>`).join('')}<th>${p.pars.reduce((a, b) => a + b, 0)}</th></tr>${rows}</table></div>`;
    }
    const n = p.card[cur][p.hi] || 0,
      ban = `<div class="gfban" style="--pc:${colOf(S, cur)}">${L.av(cur)}<div><b>${nm(S, cur)}</b><span>Stroke ${Math.min(6, n + (p.phase === 'aim' ? 1 : 0))} · ${rel(p, cur)}</span></div></div>`;
    const sh = p.last && p.last.s === cur && p.phase === 'roll' ? p.last : null,
      fin = W && W.roll ? W.roll.pop || W.roll.splash || W.roll.stop : true;
    const mood = sh && fin ? (sh.sunk ? (sh.n <= h.par ? 'cheer' : 'happy') : sh.water ? 'sad' : 'happy') : 'happy';
    const fig =
      window.GamePlayers3d && GamePlayers3d.ready
        ? '' // the 3D golfer is in the scene
        : `<div class="gffig">${L.full ? L.full(cur, mood) : ''}</div>`;
    if (p.phase === 'aim') return ban + board + fig + puttHint(S, p, cur);
    if (p.phase === 'roll' && sh)
      return (
        ban +
        board +
        fig +
        (fin
          ? sh.sunk
            ? `<div class="gfpop ${sh.n === 1 ? 'big' : sh.n > h.par ? 'small' : ''}${sh.n > 1 && sayIn(sh.n, h.par).length > 9 ? ' long' : ''}">${esc(sayIn(sh.n, h.par))}</div>`
            : sh.water
              ? `<div class="gfpop water">Splash! +1</div>`
              : sh.n >= 6
                ? `<div class="gfpop small">Picked up</div>`
                : ''
          : '')
      );
    return ban + board;
  }

  // Mini Golf: the big screen's words and the phone's page
  L.game('tvgolf', {
    title: 'Mini Golf',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      if (!el.querySelector('.gftv')) {
        el.innerHTML = `<div class="gftv"><canvas class="gfcv"></canvas><div class="gfhud"></div></div>`;
        el.drawnPage = null;
        if (W) dispose();
      }
      const h = el.querySelector('.gfhud');
      if (!W) {
        if (!el.__gfLoading) {
          el.__gfLoading = 1;
          paint(h, '<div class="gfload">Mowing the course…</div>');
          K.libs()
            .then(({ T }) => {
              el.__gfLoading = 0;
              if (!el.isConnected) return;
              build(el.querySelector('.gftv'), T);
              const S2 = L.state;
              if (S2 && S2.key === 'tvgolf') {
                sync(S2);
                h.drawnPage = null;
                paint(h, hud(S2));
              }
            })
            .catch(e => {
              el.__gfLoading = 0;
              console.error(e);
              paint(h, '<div class="gfload">This TV could not draw 3D</div>');
            });
        }
        return;
      }
      sync(S);
      paint(h, hud(S));
      clearInterval(el.__gfT);
      if (S.pub.phase === 'roll') {
        let n = 0;
        el.__gfT = setInterval(() => {
          if (!L.state || L.state.key !== 'tvgolf' || !W || ++n > 60) return clearInterval(el.__gfT);
          paint(h, hud(L.state));
          if (!W.roll || W.roll.pop || W.roll.splash || W.roll.stop) clearInterval(el.__gfT);
        }, 200);
      }
    },
    tvMsg(m, S) {
      if (m.t !== 'gfin' || !W || !S || !S.pub || S.pub.phase !== 'aim') return;
      if (m.a === 'dir') {
        W.dir = +m.v || 0;
        W.liveDir = true;
      }
      if (m.a === 'hold') {
        const was = W.hold;
        W.hold = !!m.on;
        if (m.arm != null) W.arm = +m.arm || 0;
        if (!W.hold) W.arm = 0;
        if (was !== W.hold) {
          const h = document.querySelector('.gfhud');
          if (h) paint(h, hud(S));
        }
      }
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat,
        cur = p.P[p.cur],
        mine = me === cur;
      if (p.over) {
        el.dataset.gf = '';
        return paint(
          el,
          `<div class="waitbox"><b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      }
      if (!p.P.includes(me)) {
        el.dataset.gf = '';
        return paint(el, `<div class="waitbox"><b>Watch the TV</b><span>Mini golf is on</span></div>`);
      }
      if (p.phase === 'setup') {
        el.dataset.gf = '';
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="waitbox">${L.fig(me, 'happy')}<b>Mini Golf</b><span>${nm(S, p.P[0])} picks the course and how many holes.</span>${K.motionRow('putt')}</div>`,
          );
        return paint(
          el,
          `<h1 class="h">Mini Golf</h1>${(p.courses || []).length > 1 ? `<p class="hs">Which course?</p><div class="gfholes gfcrs">${p.courses.map(c => `<button class="btn ${p.course === c.k ? '' : 'ghost'}" data-a="gf-c" data-v="${c.k}">${esc(c.name)}</button>`).join('')}</div>` : ''}<p class="hs">How many holes?</p><div class="gfholes">${[3, 6, 9].map(n => `<button class="btn ${p.n === n ? '' : 'ghost'}" data-a="gf-n" data-v="${n}">${n}</button>`).join('')}</div>
          <p class="hs" style="margin-top:12px">Turn with the arrows until the line points where you want. Hold the big button and swing your phone gently like a putter, then let go. A small swing is a soft putt.</p>${K.motionRow('putt')}<button class="btn pink" data-a="gf-go" style="margin-top:auto">Start</button>`,
        );
      }
      if (mine && p.phase === 'aim') return controller(el, S);
      el.dataset.gf = '';
      const rank = [...p.P]
        .sort((a, b) => tot(p, a) - parSoFar(p, a) - (tot(p, b) - parSoFar(p, b)))
        .map(s => `<div>${L.av(s)}<span>${nm(S, s)}</span><b>${tot(p, s)} (${rel(p, s)})</b></div>`)
        .join('');
      const sh = p.last && p.last.s === me ? p.last : null;
      if (mine && p.phase === 'hole')
        return paint(
          el,
          `<div class="waitbox">${L.fig(me, 'happy')}<b>Hole ${p.hole.no}: ${esc(p.hole.name)}</b><span>Par ${p.hole.par}. You're first.</span><button class="btn pink" data-a="gf-skip">Ready</button>${K.motionRow('putt')}</div>`,
        );
      if (mine && p.phase === 'roll' && sh) {
        // the result waits for the ball on the TV
        const r9 =
            window.golfResultWait && golfResultWait.k === sh.k
              ? golfResultWait
              : (window.golfResultWait = { k: sh.k, t: Date.now() }),
          lf = r9.t + ((sh.path || []).length * 1000) / 30 + 250 - Date.now(),
          fly = lf > 0;
        if (fly && !r9.tm)
          r9.tm = setTimeout(() => {
            const S2 = L.state;
            if (
              el.isConnected &&
              S2 &&
              S2.key === 'tvgolf' &&
              S2.pub.last &&
              S2.pub.last.k === r9.k &&
              S2.pub.phase === 'roll'
            ) {
              el.drawnPage = null;
              GameViews.tvgolf.ph(el, S2);
            }
          }, lf + 20);
        const mood = fly ? 'happy' : sh.sunk ? 'cheer' : sh.water ? 'sad' : 'happy';
        return paint(
          el,
          `<div class="waitbox"><div class="gfres">${L.fig(me, mood)}</div><b>${esc(fly ? 'Rolling…' : sh.sunk ? sayIn(sh.n, p.hole.par) : sh.water ? 'Splash! +1 stroke' : 'Good putt')}</b><span>${esc(sh.auto ? 'Time ran out, so it putted for you' : sh.how === 'swing' ? `Putt power ${Math.round((sh.speed || 0) * 100)}%` : `Swipe power ${Math.round((sh.speed || 0) * 100)}%`)}</span></div>`,
        );
      }
      return paint(
        el,
        `<div class="waitbox"><b>${p.phase === 'card' ? 'Scorecard on the TV' : nm(S, cur) + ' is putting'}</b><span>Hole ${p.hole.no} of ${p.n} · Par ${p.hole.par}</span><div class="gflist">${rank}</div></div>`,
      );
    },
    act(a, b) {
      if (a === 'gf-n') L.g('holes', { v: +b.dataset.v });
      if (a === 'gf-c') L.g('course', { v: b.dataset.v });
      if (a === 'gf-go') {
        K.askMotion();
        L.g('go');
      }
      if (a === 'gf-skip') {
        K.askMotion();
        L.g('skip');
      }
    },
  });
  K.on(() => {
    attempt(() => {
      const S = L.state;
      if (S && S.key === 'tvgolf') {
        const gm = document.getElementById('gm');
        if (gm) {
          gm.drawnPage = null;
          GameViews.tvgolf.ph(gm, S);
        }
      }
    });
  });

  /* the phone: a map of the hole, arrows to turn, then putt */
  function controller(el, S) {
    const p = S.pub,
      me = L.seat,
      key = p.hi + ':' + p.cur + ':' + p.k;
    if (el.dataset.gf !== key || !el.querySelector('.gfc')) {
      el.dataset.gf = key;
      el.drawnPage = null;
      el.innerHTML = `<div class="gfc"><div class="gfhd"><b>Hole ${p.hole.no} · Stroke ${(p.card[me][p.hi] || 0) + 1}</b><span>Par ${p.hole.par} · ${rel(p, me)}</span></div>
        <div class="gfmap"><canvas></canvas></div><div class="gfturn"><button data-gft="-1">◀ Turn</button><button data-gft="1">Turn ▶</button></div>
        <div class="skpad"><b></b><span></span></div><div class="skfeel"></div><div class="gfmoh"></div></div>`;
      bind(el, S, me);
    }
    const lb = el.querySelector('.skpad b'),
      lt = K.MO.ok ? 'Hold & putt' : 'Hold & swipe up';
    if (lb.textContent !== lt) lb.textContent = lt;
    const tip = el.querySelector('.skpad span'),
      t = K.MO.ok
        ? 'Hold, swing your phone back and through like a putter, let go.'
        : 'Hold and swipe up. Short swipe = soft putt.';
    if (tip.textContent !== t) tip.textContent = t;
    const mh = el.querySelector('.gfmoh'),
      mr = K.motionRow('putt');
    if (mh.drawnHtml !== mr) {
      mh.drawnHtml = mr;
      mh.innerHTML = mr;
    }
  }

  // Mini Golf: turning and putting with the phone
  function bind(el, S, me) {
    const p = S.pub,
      h = p.hole,
      b = p.ball || h.tee,
      cv = el.querySelector('.gfmap canvas');
    let dir = p.aim || 0,
      sentAt = 0,
      pend = 0,
      turning = 0;
    const xs = h.felt.flatMap(r => [r.x0, r.x1]),
      ys = h.felt.flatMap(r => [r.y0, r.y1]),
      X0 = Math.min(...xs) - 0.15,
      X1 = Math.max(...xs) + 0.15,
      Y0 = Math.min(...ys) - 0.15,
      Y1 = Math.max(...ys) + 0.15;
    const send = () => {
      const t = performance.now();
      if (t - sentAt < 80) {
        if (!pend)
          pend = setTimeout(() => {
            pend = 0;
            send();
          }, 85);
        return;
      }
      sentAt = t;
      L.g('dir', { v: Math.round(dir * 1000) / 1000 });
    };
    const draw = () => {
      const r = cv.getBoundingClientRect(),
        dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      if (cv.width !== Math.round(r.width * dpr)) {
        cv.width = r.width * dpr;
        cv.height = r.height * dpr;
      }
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width,
        hh = r.height,
        k = Math.min(w / (X1 - X0), hh / (Y1 - Y0)),
        ox = (w - (X1 - X0) * k) / 2,
        oy = (hh - (Y1 - Y0) * k) / 2;
      const P = (x, y) => [ox + (x - X0) * k, hh - oy - (y - Y0) * k];
      const MP = GA.pal(h, 1).map;
      c.fillStyle = MP.bg;
      c.fillRect(0, 0, w, hh);
      for (const q of h.felt) {
        const [a1, b1] = P(q.x0, q.y1),
          [a2, b2] = P(q.x1, q.y0);
        c.fillStyle = MP.felt || '#1fa35a';
        c.fillRect(a1, b1, a2 - a1, b2 - b1);
      }
      for (const q of h.sand || []) {
        const [a1, b1] = P(q.x0, q.y1),
          [a2, b2] = P(q.x1, q.y0);
        c.fillStyle = MP.sand;
        c.fillRect(a1, b1, a2 - a1, b2 - b1);
      }
      for (const q of h.water || []) {
        const [a1, b1] = P(q.x0, q.y1),
          [a2, b2] = P(q.x1, q.y0);
        c.fillStyle = MP.water;
        c.fillRect(a1, b1, a2 - a1, b2 - b1);
      }
      for (const hl of h.hills || []) {
        const [a, bq] = P(hl[0], hl[1]);
        const g = c.createRadialGradient(a, bq, 0, a, bq, hl[3] * k * 2);
        g.addColorStop(0, hl[2] > 0 ? 'rgba(255,255,255,.35)' : 'rgba(0,40,10,.35)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(a, bq, hl[3] * k * 2, 0, 7);
        c.fill();
      }
      c.strokeStyle = MP.rail;
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (const Lp of h.loops || []) {
        c.beginPath();
        Lp.forEach((q, i) => {
          const [a, bq] = P(q[0], q[1]);
          i ? c.lineTo(a, bq) : c.moveTo(a, bq);
        });
        c.closePath();
        c.stroke();
      }
      for (const Lp of h.lines || []) {
        c.beginPath();
        Lp.forEach((q, i) => {
          const [a, bq] = P(q[0], q[1]);
          i ? c.lineTo(a, bq) : c.moveTo(a, bq);
        });
        c.stroke();
      }
      if (h.mill) {
        const hw = Math.max(...h.felt.map(q => Math.max(-q.x0, q.x1))),
          [a1, b1] = P(-hw, h.mill.y + 0.7),
          [a2, b2] = P(hw, h.mill.y);
        c.fillStyle = MP.house;
        c.fillRect(a1, b1, a2 - a1, b2 - b1);
        const [g0] = P(h.mill.g0, 0),
          [g1] = P(h.mill.g1, 0);
        c.fillStyle = MP.felt || '#1fa35a';
        c.fillRect(g0, b1, g1 - g0, b2 - b1);
      }
      for (const [x, y, rr] of h.bump || []) {
        const [a, bq] = P(x, y);
        c.fillStyle = MP.bump;
        c.beginPath();
        c.arc(a, bq, rr * k, 0, 7);
        c.fill();
        if (MP.bump === '#ffffff') {
          c.strokeStyle = '#d9343f';
          c.lineWidth = 2;
          c.stroke();
        }
      }
      const [cx, cy] = P(h.cup[0], h.cup[1]);
      c.fillStyle = '#0a0f0c';
      c.beginPath();
      c.arc(cx, cy, Math.max(4, CUP * k), 0, 7);
      c.fill();
      c.strokeStyle = '#ff4f5e';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx, cy - 16);
      c.stroke();
      c.fillStyle = '#ff4f5e';
      c.beginPath();
      c.moveTo(cx, cy - 16);
      c.lineTo(cx + 10, cy - 12);
      c.lineTo(cx, cy - 8);
      c.fill();
      const [bx, by] = P(b[0], b[1]),
        L2 = 1.4;
      c.setLineDash([5, 5]);
      c.strokeStyle = '#fff';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(bx, by);
      const [ex, ey] = P(b[0] + Math.sin(dir) * L2, b[1] + Math.cos(dir) * L2);
      c.lineTo(ex, ey);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = colOf(S, me);
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(bx, by, 6, 0, 7);
      c.fill();
      c.stroke();
    };
    const tick = () => {
      if (!cv.isConnected) return;
      requestAnimationFrame(tick);
      if (turning) {
        const t = performance.now(),
          d = Math.min(0.05, (t - (turning.t || t)) / 1000);
        turning.t = t;
        const held = (t - turning.t0) / 1000;
        dir += turning.s * d * (held > 0.35 ? 0.9 : 0);
        send();
      }
      draw();
    };
    el.querySelectorAll('[data-gft]').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        L.holdPointer(btn, e.pointerId);
        const s = +btn.dataset.gft;
        dir += s * 0.02;
        send();
        turning = { s, t0: performance.now(), t: performance.now() };
        btn.classList.add('dn');
        L.buzz?.(8);
      });
      const up = () => {
        turning = 0;
        btn.classList.remove('dn');
      };
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
    });
    const fb = el.querySelector('.skfeel');
    K.pad(el.querySelector('.skpad'), {
      game: 'golf',
      v2: !!K.readSwing2,
      lo: 40,
      hi: 380,
      noRel: true,
      noLate: true,
      armMin: 8 /* the putter swing itself, any grip */,
      hint: 'Hold, swing back and through like a putter, let go',
      swipeMin: 30,
      onHold: on => L.g('hold', { on: on ? 1 : 0 }),
      onArm: a => L.g('hold', { on: 1, arm: a }),
      onThrow: t => {
        fb.textContent =
          t.how === 'swing' ? `Putt power ${Math.round(t.speed * 100)}%` : `Swipe power ${Math.round(t.speed * 100)}%`;
        L.g('putt', {
          speed: Math.round(t.speed * 100) / 100,
          line: Math.round((t.line || 0) * 100) / 100,
          how: t.how,
        });
      },
    });
    send();
    requestAnimationFrame(tick);
    if (window.ResizeObserver) new ResizeObserver(draw).observe(cv.parentNode);
  }
})();
