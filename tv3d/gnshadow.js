/* Made by tools/one-phone-screens.js from public/games/gnshadow.js. Do not edit here. */
/*
 * a shadow is only drawn when you could see it. Three.js draws everything inside the sun's box into
 * the shadow picture, also things behind the camera whose shadow falls behind the camera too. This
 * skips a piece only when the piece AND the whole path its shadow takes (len units along the
 * sunlight) are outside every camera that looks at the scene. The picture stays the same. Use:
 * softShadows(renderer, sunLight, { len, m, cams }) before rendering, every frame is fine (it only sets up
 * once). m: spare edge, part of the sun box's width (a camera that moved further than half of it gets
 * fresh shadows). cams: function -> cameras, when several views share one shadow picture.
 */
(() => {
  if (window.softShadows) return;
  const DONE = new WeakSet(),
    info = { seen: 0, cut: 0, force: 0 };
  window.softShadows = (R, L, opt) => {
    if (!R || !L || !L.shadow || DONE.has(L)) return;
    DONE.add(L);
    opt = opt || {};
    const SM = R.shadowMap,
      sh = L.shadow,
      base = sh.getFrustum(),
      len = opt.len || 60;
    let cams = [],
      dx = 0,
      dy = 0,
      dz = 0,
      on = false;
    const P = new Float64Array(16),
      setup = cs => {
        const sc = sh.camera,
          m = (sc.right - sc.left) * (opt.m || 0.04);
        cams = [];
        const a = L.matrixWorld.elements,
          b = L.target.matrixWorld.elements;
        dx = b[12] - a[12];
        dy = b[13] - a[13];
        dz = b[14] - a[14];
        const l = Math.hypot(dx, dy, dz) || 1;
        dx *= len / l;
        dy *= len / l;
        dz *= len / l;
        for (const c of cs) {
          if (c !== cs.cur) c.updateMatrixWorld();
          const p = c.projectionMatrix.elements,
            v = c.matrixWorldInverse.elements;
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++)
              P[i * 4 + j] =
                p[j] * v[i * 4] + p[4 + j] * v[i * 4 + 1] + p[8 + j] * v[i * 4 + 2] + p[12 + j] * v[i * 4 + 3];
          const F = [];
          for (const [k, s] of [
            [0, 1],
            [0, -1],
            [1, 1],
            [1, -1],
            [2, 1],
            [2, -1],
          ]) {
            let x = P[3] + s * P[k],
              y = P[7] + s * P[4 + k],
              z = P[11] + s * P[8 + k],
              w = P[15] + s * P[12 + k];
            const n = Math.hypot(x, y, z) || 1;
            F.push([x / n, y / n, z / n, w / n + m]);
          }
          const e = c.matrixWorld.elements;
          cams.push({ F, x: e[12], y: e[13], z: e[14], a: e[8], b: e[9], c: e[10], m });
        }
      };
    const covered = c => {
      const e = c.matrixWorld.elements;
      return cams.some(
        q =>
          Math.hypot(q.x - e[12], q.y - e[13], q.z - e[14]) < q.m * 0.5 &&
          q.a * e[8] + q.b * e[9] + q.c * e[10] > 0.9994,
      );
    };
    const see = o => {
      let s = o.boundingSphere;
      if (s === undefined) {
        const g = o.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        s = g.boundingSphere;
      }
      if (!s || !(s.radius >= 0)) return true;
      const e = o.matrixWorld.elements,
        c = s.center,
        x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12],
        y = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13],
        z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14];
      const r =
        -s.radius *
        Math.sqrt(
          Math.max(
            e[0] * e[0] + e[1] * e[1] + e[2] * e[2],
            e[4] * e[4] + e[5] * e[5] + e[6] * e[6],
            e[8] * e[8] + e[9] * e[9] + e[10] * e[10],
          ),
        );
      for (const q of cams) {
        let ok = true;
        for (const f of q.F) {
          const d = f[0] * x + f[1] * y + f[2] * z + f[3];
          if (d < r && d + f[0] * dx + f[1] * dy + f[2] * dz < r) {
            ok = false;
            break;
          }
        }
        if (ok) return true;
      }
      return false;
    };
    sh.getFrustum = () =>
      on
        ? {
            intersectsObject: o => {
              if (!base.intersectsObject(o)) return false;
              info.seen++;
              if (see(o)) return true;
              info.cut++;
              return false;
            },
            intersectsSphere: ball => base.intersectsSphere(ball), // a whole player at once (src/three/fewer-switches.js)
          }
        : base;
    if (!SM.extraShadows) {
      const r0 = SM.render,
        list = (SM.extraShadows = []);
      SM.render = function (A, sc, cam) {
        for (const f of list) f(cam, A);
        return r0.apply(this, arguments);
      };
    }
    SM.extraShadows.push((cam, A) => {
      try {
        if (!A.includes(L)) return;
        const go = SM.autoUpdate || SM.needsUpdate;
        on = !!cam && (cam.isPerspectiveCamera || cam.isOrthographicCamera) && !cam.isArrayCamera;
        if (!on) return;
        if (!go && !covered(cam)) {
          SM.needsUpdate = true;
          info.force++;
        }
        if (SM.autoUpdate || SM.needsUpdate) {
          let cs = (opt.cams && opt.cams()) || [cam];
          if (!cs.includes(cam)) cs = cs.concat(cam);
          cs.cur = cam;
          setup(cs);
        }
      } catch (e) {
        on = false;
      }
    });
  };
  window.softShadowsSimple = (R, sc, opt) => {
    const u = sc.userData;
    if (!u.gnshL || !u.gnshL.parent) u.gnshL = sc.children.find(o => o.isDirectionalLight && o.castShadow);
    if (u.gnshL) window.softShadows(R, u.gnshL, opt);
  }; // finds the scene's sun
})();
