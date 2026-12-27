/* Made by tools/one-phone-screens.js from public/games/gnbatch.js. Do not edit here. */
/*
 * joins still scenery in a 3D TV game into a few big meshes, so a slow TV computer has far fewer
 * things to draw. Use: GNB(T, scene) once per frame just before rendering. Nothing about the picture
 * or the game changes: - only plain, solid, unskinned meshes that have not moved or changed for a
 * while are joined (colours are baked per point); - the originals stay in the scene (layers off, so
 * they are not drawn) and are compared with the joined copy EVERY frame; the moment one moves, hides,
 * changes look or leaves, it is cut out of the joined mesh and draws itself again in that same frame.
 * Off: window.__gnb = 0 or ?gnb=0
 */
(() => {
  if (window.GNB) return;
  const HID = 1 << 30,
    WAIT = 1500,
    STILL = 2000,
    AGAIN = 8000,
    MINB = 2,
    ID = new WeakMap();
  let idn = 0;
  const id = o => {
    let v = ID.get(o);
    if (!v) ID.set(o, (v = ++idn));
    return v;
  };
  const SKIP = new Set(['uuid', 'id', 'name', 'version', 'userData', 'color', '_listeners', 'needsUpdate', 'type']);
  // one text per look, colour left out; null = never join (own shader, see-through, clipping...)
  const look = m => {
    if (
      m.transparent ||
      m.opacity !== 1 ||
      m.visible === false ||
      m.wireframe ||
      m.vertexColors ||
      m.isShaderMaterial ||
      m.isLineBasicMaterial ||
      m.isPointsMaterial ||
      !m.color ||
      m.alphaTest ||
      m.colorWrite === false ||
      m.depthTest === false ||
      m.depthWrite === false ||
      m.transmission ||
      m.displacementMap ||
      Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ||
      Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ||
      Object.prototype.hasOwnProperty.call(m, 'onBeforeRender')
    )
      return null;
    let s = m.type;
    for (const k of Object.keys(m)) {
      if (SKIP.has(k)) continue;
      const v = m[k];
      if (v == null || typeof v === 'function') continue;
      s +=
        '|' +
        k +
        ':' +
        (typeof v !== 'object'
          ? v
          : Array.isArray(v)
            ? v.join()
            : v.isColor
              ? v.getHexString() + v.r.toFixed(4)
              : v.isTexture
                ? 't' + id(v)
                : v.isVector2 || v.isVector3 || v.isEuler
                  ? v.toArray().join()
                  : k === 'defines'
                    ? JSON.stringify(v)
                    : 'o' + id(v));
    }
    return s;
  };
  const live = m => {
    const c = m.color,
      e = m.emissive;
    return [
      c.r,
      c.g,
      c.b,
      e ? e.r : 0,
      e ? e.g : 0,
      e ? e.b : 0,
      e ? m.emissiveIntensity : 0,
      m.opacity,
      m.version,
      m.map ? id(m.map) : 0,
      m.transparent ? 1 : 0,
      m.visible ? 1 : 0,
    ];
  };
  const sameLive = (m, a) => {
    const c = m.color,
      e = m.emissive;
    return (
      c.r === a[0] &&
      c.g === a[1] &&
      c.b === a[2] &&
      (!e || (e.r === a[3] && e.g === a[4] && e.b === a[5] && m.emissiveIntensity === a[6])) &&
      m.opacity === a[7] &&
      m.version === a[8] &&
      (m.map ? id(m.map) : 0) === a[9] &&
      (m.transparent ? 1 : 0) === a[10] &&
      (m.visible ? 1 : 0) === a[11]
    );
  };
  const shown = (o, sc) => {
    for (let q = o; q; q = q.parent) {
      if (q === sc) return true;
      if (!q.visible) return false;
    }
    return false;
  };
  const same = (a, b) => {
    for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-5) return false;
    return true;
  };
  const okMesh = o => {
    const g = o.geometry,
      a = g && g.attributes;
    return (
      o.isMesh &&
      !o.isSkinnedMesh &&
      !o.isInstancedMesh &&
      !o.isBatchedMesh &&
      !Array.isArray(o.material) &&
      o.material &&
      !o.userData.gnbNo &&
      !o.customDepthMaterial &&
      !Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') &&
      !Object.prototype.hasOwnProperty.call(o, 'onAfterRender') &&
      a &&
      a.position &&
      a.normal &&
      !a.color &&
      !a.position.isInterleavedBufferAttribute &&
      !a.position.isInstancedBufferAttribute &&
      !g.isInstancedBufferGeometry &&
      !(g.morphAttributes && g.morphAttributes.position) &&
      g.drawRange.start === 0 &&
      g.drawRange.count === Infinity &&
      a.position.usage !== 35048 &&
      o.layers.mask === 1
    );
  };
  const ST = new WeakMap();
  function scan(S, sc) {
    const out = [];
    const walk = (o, dyn) => {
      if (!o.visible || o.isLight || o.isCamera || o.isBone || o.userData.gnbNo) return;
      if (o.layers.mask === HID && !S.in.has(o)) o.layers.mask = 1;
      /* a copy made of a joined piece */ if (okMesh(o) && !S.no.has(o) && !S.in.has(o)) out.push(o);
      for (const c of o.children) walk(c);
    };
    walk(sc);
    return out;
  }
  function build(S, T, sc, key, L) {
    let nv = 0,
      ni = 0;
    const uv = key.startsWith('U');
    for (const o of L) {
      const g = o.geometry;
      nv += g.attributes.position.count;
      ni += g.index ? g.index.count : g.attributes.position.count;
    }
    const P = new Float32Array(nv * 3),
      N = new Float32Array(nv * 3),
      C = new Float32Array(nv * 3),
      U = uv ? new Float32Array(nv * 2) : null,
      I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni),
      R = [];
    let v0 = 0,
      i0 = 0;
    const nm = new T.Matrix3();
    for (const o of L) {
      const g = o.geometry,
        p = g.attributes.position,
        n = g.attributes.normal,
        u = g.attributes.uv,
        e = o.matrixWorld.elements,
        c = o.material.color,
        flip = o.matrixWorld.determinant() < 0,
        cnt = p.count;
      nm.getNormalMatrix(o.matrixWorld);
      const q = nm.elements;
      for (let i = 0; i < cnt; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          a = n.getX(i),
          b = n.getY(i),
          d = n.getZ(i),
          k = (v0 + i) * 3;
        P[k] = e[0] * x + e[4] * y + e[8] * z + e[12];
        P[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const nx = q[0] * a + q[3] * b + q[6] * d,
          ny = q[1] * a + q[4] * b + q[7] * d,
          nz = q[2] * a + q[5] * b + q[8] * d,
          l = Math.hypot(nx, ny, nz) || 1;
        N[k] = nx / l;
        N[k + 1] = ny / l;
        N[k + 2] = nz / l;
        C[k] = c.r;
        C[k + 1] = c.g;
        C[k + 2] = c.b;
        if (U) {
          U[(v0 + i) * 2] = u.getX(i);
          U[(v0 + i) * 2 + 1] = u.getY(i);
        }
      }
      const ix = g.index,
        m = ix ? ix.count : cnt;
      for (let i = 0; i < m; i += 3) {
        const a = ix ? ix.getX(i) : i,
          b = ix ? ix.getX(i + 1) : i + 1,
          d = ix ? ix.getX(i + 2) : i + 2;
        I[i0 + i] = v0 + a;
        I[i0 + i + 1] = v0 + (flip ? d : b);
        I[i0 + i + 2] = v0 + (flip ? b : d);
      }
      const lp = o.position,
        lq = o.quaternion,
        ls = o.scale;
      R.push({
        o,
        i0,
        m,
        P: o.parent,
        fast:
          o.matrixAutoUpdate &&
          o.matrixWorldAutoUpdate &&
          !o.children.length &&
          !Object.prototype.hasOwnProperty.call(o, 'updateMatrixWorld'),
        l: [lp.x, lp.y, lp.z, lq._x, lq._y, lq._z, lq._w, ls.x, ls.y, ls.z],
        mw: Float32Array.from(e),
        mt: o.material,
        lv: live(o.material),
        g,
        cs: o.castShadow,
        rs: o.receiveShadow,
        ro: o.renderOrder,
      });
      v0 += cnt;
      i0 += m;
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(P, 3));
    G.setAttribute('normal', new T.BufferAttribute(N, 3));
    G.setAttribute('color', new T.BufferAttribute(C, 3));
    if (U) G.setAttribute('uv', new T.BufferAttribute(U, 2));
    G.setIndex(new T.BufferAttribute(I, 1));
    G.computeBoundingSphere();
    G.computeBoundingBox();
    const mt = L[0].material.clone();
    mt.color.setRGB(1, 1, 1);
    mt.vertexColors = true;
    mt.name = 'gnb';
    const M = new T.Mesh(G, mt);
    M.castShadow = L[0].castShadow;
    M.receiveShadow = L[0].receiveShadow;
    M.renderOrder = L[0].renderOrder;
    M.matrixAutoUpdate = false;
    M.name = 'gnb';
    M.userData.gnbNo = 1;
    M.raycast = () => {};
    sc.add(M);
    M.updateMatrixWorld(true);
    for (const r of R) {
      S.in.add(r.o);
      r.o.layers.mask = HID;
      if (r.fast) r.o.updateMatrixWorld = NOP;
      let q = S.P.get(r.P);
      if (!q || !same(q.mw, r.P.matrixWorld.elements))
        S.P.set(r.P, (q = { mw: Float32Array.from(r.P.matrixWorld.elements), f: -1, ok: true }));
      r.q = q;
    }
    S.B.push({ M, R, n: R.length, I0: I.slice() });
  }
  const NOP = () => {},
    free = o => {
      o.layers.mask = 1;
      if (o.updateMatrixWorld === NOP) {
        delete o.updateMatrixWorld;
        o.updateMatrixWorld();
      }
    }; // a joined piece needs no matrix work while it stands still
  const local = (o, a) => {
    const p = o.position,
      q = o.quaternion,
      s = o.scale;
    return (
      p.x === a[0] &&
      p.y === a[1] &&
      p.z === a[2] &&
      q._x === a[3] &&
      q._y === a[4] &&
      q._z === a[5] &&
      q._w === a[6] &&
      s.x === a[7] &&
      s.y === a[8] &&
      s.z === a[9]
    );
  };
  const still = (S, r, sc) => {
    const o = r.o,
      q = r.q;
    if (o.parent !== r.P) return false;
    if (q.f !== S.f) {
      q.f = S.f;
      q.v = shown(r.P, sc);
      q.ok = (q.v || under(r.P, sc)) && same(r.P.matrixWorld.elements, q.mw);
    }
    return q.ok && (r.fast ? local(o, r.l) && !o.children.length : same(o.matrixWorld.elements, r.mw));
  };
  const under = (o, sc) => {
    for (let q = o; q; q = q.parent) if (q === sc) return true;
    return false;
  };
  const show = (S, b, r, on) => {
    const ix = b.M.geometry.index;
    if (on) ix.array.set(b.I0.subarray(r.i0, r.i0 + r.m), r.i0);
    else ix.array.fill(0, r.i0, r.i0 + r.m);
    ix.addUpdateRange(r.i0, r.m);
    ix.needsUpdate = true;
    r.h = on ? 0 : 1;
    S.tog = (S.tog || 0) + 1;
  }; // hidden for a moment (something in front of the camera): keep its place, bring it back when it shows again
  const cut = (S, b, r) => {
    const ix = b.M.geometry.index;
    ix.array.fill(0, r.i0, r.i0 + r.m);
    ix.addUpdateRange(r.i0, r.m);
    ix.needsUpdate = true;
    free(r.o);
    S.in.delete(r.o);
    S.no.add(r.o);
    r.x = 1;
    b.n--;
    S.cuts++;
  };
  const drop = (S, sc, b) => {
    for (const r of b.R)
      if (!r.x) {
        free(r.o);
        S.in.delete(r.o);
      }
    if (b.M.parent) b.M.parent.remove(b.M);
    b.M.geometry.dispose();
    b.M.material.dispose();
  };
  const Q = o => {
    const g = o.geometry;
    return g.attributes.position.count;
  };
  window.GNB = (T, sc, opt) => {
    let S = ST.get(sc);
    const now = performance.now();
    if (!S) {
      ST.set(
        sc,
        (S = {
          sc,
          t: now + (opt && opt.wait != null ? opt.wait : WAIT),
          B: [],
          P: new Map(),
          in: new Set(),
          no: new WeakSet(),
          todo: [],
          cuts: 0,
          f: 0,
        }),
      );
      window.__gnbS = (window.__gnbS || []).filter(r => r.deref());
      window.__gnbS.push(new WeakRef(S));
    }
    if (window.__gnb === 0) {
      if (S.B.length) {
        for (const b of S.B) drop(S, sc, b);
        S.B = [];
      }
      return;
    }
    try {
      S.f++;
      if (S.B.length) {
        sc.updateMatrixWorld();
        sc.matrixWorldAutoUpdate = false;
        queueMicrotask(() => {
          sc.matrixWorldAutoUpdate = true;
        }); // the renderer would do exactly this next: do it once, not twice
        for (let i = S.B.length - 1; i >= 0; i--) {
          const b = S.B[i];
          if (b.M.parent !== sc) {
            drop(S, sc, b);
            S.B.splice(i, 1);
            continue;
          }
          let gone = 0;
          for (const r of b.R) {
            if (r.x) continue;
            const o = r.o;
            if (
              !still(S, r, sc) ||
              o.material !== r.mt ||
              o.geometry !== r.g ||
              o.castShadow !== r.cs ||
              o.receiveShadow !== r.rs ||
              o.layers.mask !== HID ||
              !sameLive(r.mt, r.lv)
            ) {
              cut(S, b, r);
              gone++;
            } else {
              const v = r.q.v && o.visible;
              if (v === !!r.h) show(S, b, r, v);
            }
          }
          if (!b.n) {
            drop(S, sc, b);
            S.B.splice(i, 1);
          }
        }
      }
      if (S.todo.length) {
        do {
          const [k, L] = S.todo.pop(),
            ok = L.filter(o => okMesh(o) && !S.in.has(o) && shown(o, sc));
          if (ok.length >= MINB) build(S, T, sc, k, ok);
        } while (S.todo.length && performance.now() - now < 5);
        return;
      } // a little per frame, no hitch
      if (now < S.t) return;
      if (!S.a) {
        S.a = new Map();
        sc.updateMatrixWorld();
        for (const o of scan(S, sc))
          S.a.set(o, [Float32Array.from(o.matrixWorld.elements), o.material, live(o.material), o.geometry]);
        S.t = now + STILL;
        return;
      }
      const G = new Map(),
        ox = opt && opt.cell;
      sc.updateMatrixWorld();
      for (const o of scan(S, sc)) {
        const s = S.a.get(o);
        if (
          !s ||
          s[1] !== o.material ||
          s[3] !== o.geometry ||
          !same(s[0], o.matrixWorld.elements) ||
          !sameLive(o.material, s[2]) ||
          (opt && opt.skip && opt.skip(o))
        )
          continue;
        const k = look(o.material);
        if (!k) continue;
        const at = o.geometry.attributes;
        if (o.material.map && !at.uv) continue;
        const e = o.matrixWorld.elements,
          uv = at.uv && (o.material.map || /Map:t|map:t/i.test(k));
        const key =
          (uv ? 'U' : '-') +
          o.castShadow +
          o.receiveShadow +
          o.renderOrder +
          (ox ? Math.floor(e[12] / ox) + ',' + Math.floor(e[14] / ox) : '') +
          k;
        let g = G.get(key);
        if (!g || g.v > 4e5) G.set(g ? key + '#' + G.size : key, (g = Object.assign([], { v: 0 })));
        g.push(o);
        g.v += Q(o);
      }
      S.a = null;
      S.rn = (S.rn || 0) + 1;
      S.t = now + (S.rn < 4 ? 2500 : AGAIN);
      S.todo = [...G].filter(([, L]) => L.length >= MINB);
    } catch (e) {
      window.__gnbErr = String((e && e.stack) || e).slice(0, 400);
      window.__gnb = 0;
      for (const b of S.B) drop(S, sc, b);
      S.B = [];
    }
  };
  window.GNBinfo = () =>
    (window.__gnbS || [])
      .map(r => r.deref())
      .filter(S => S && S.B.length)
      .slice(-1)
      .map(S => ({
        joined: S.B.reduce((a, b) => a + b.n, 0),
        into: S.B.length,
        cuts: S.cuts,
        tog: S.tog || 0,
        tris: S.B.reduce((a, b) => (a + b.M.geometry.index.count / 3) | 0, 0),
      }));
})();
