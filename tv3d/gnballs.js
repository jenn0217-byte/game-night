/* Made by tools/one-phone-screens.js from public/games/gnballs.js. Do not edit here. */
/*
 * shop ball looks as real 3D balls in the TV games (bowling + mini golf). Equirect textures drawn
 * once per style + colour (same designs as the shop's Blender pictures), on three.js spheres.
 * window.BallMaker: style(seat, game) -> shop style ('galaxy',...) or ''; bowl(T, st, col) / golf(T, st,
 * col) -> {map, bump, metal, rough, flat} The player colour tints the colour parts, so every player
 * still reads as their own colour.
 */
(function () {
  const B = (window.BallMaker = {}),
    cache = new Map();
  const BOWL = { 'gb-galaxy': 'galaxy', 'gb-disco': 'disco', 'gb-beach': 'beach', 'gb-gold': 'gold' },
    GOLF = { 'gg-smile': 'smile', 'gg-star': 'star', 'gg-rainbow': 'rainbow', 'gg-glow': 'glow', 'gg-gold': 'gold' };
  const FREE = new Set(['gb-gold', 'gg-gold']);
  B.style = function (seat, game) {
    try {
      const ch = window.CH && CH.get(seat),
        s = (ch && ch.shop) || {},
        id = (s.wear || {})['g-' + game];
      const M = game === 'bowl' ? BOWL : game === 'golf' ? GOLF : null;
      if (!M || !id || !M[id]) return '';
      if (!FREE.has(id) && !(s.own || []).includes(id)) return '';
      return M[id];
    } catch (_) {
      return '';
    }
  };
  const hex = c => {
    c = String(c || '#3D8BFF').replace('#', '');
    if (c.length === 3)
      c = c
        .split('')
        .map(x => x + x)
        .join('');
    return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) || 0);
  };
  const lin = v => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    },
    srgb = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
  const shade = (c, f) => hex(c).map(v => srgb(lin(v) * f));
  // paint an equirect texture: f(lon, lat) -> [r,g,b]; lon 0 = the finger holes side, lat + = up
  function equi(W, H, f) {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const x = cv.getContext('2d'),
      id = x.createImageData(W, H),
      d = id.data;
    for (let j = 0; j < H; j++) {
      const la = Math.PI / 2 - (Math.PI * (j + 0.5)) / H;
      for (let i = 0; i < W; i++) {
        const lo = (2 * Math.PI * (i + 0.5)) / W - Math.PI / 2;
        const c = f(((lo + 3 * Math.PI) % (2 * Math.PI)) - Math.PI, la),
          k = (j * W + i) * 4;
        d[k] = c[0];
        d[k + 1] = c[1];
        d[k + 2] = c[2];
        d[k + 3] = 255;
      }
    }
    x.putImageData(id, 0, 0);
    return cv;
  }
  const xyz = (lo, la) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; // z = toward the holes
  const angd = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const HOLES = [
    [-0.25, 0.66, 0.115],
    [0.25, 0.66, 0.115],
    [0, 0.32, 0.14],
  ].map(([lo, la, r]) => [xyz(lo, la), r]);
  const hole = p => {
    for (const [n, r] of HOLES) {
      const a = angd(p, n);
      if (a < r) return a < r - 0.025 ? 2 : 1;
    }
    return 0;
  };
  function star(p, c, s, pts = 5, inner = 0.45) {
    // is point p inside a star centred at unit vector c (angular size s)?
    const a = angd(p, c);
    if (a > s) return false;
    const up = Math.abs(c[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    let t1 = [up[1] * c[2] - up[2] * c[1], up[2] * c[0] - up[0] * c[2], up[0] * c[1] - up[1] * c[0]];
    const l = Math.hypot(...t1);
    t1 = t1.map(v => v / l);
    const t2 = [c[1] * t1[2] - c[2] * t1[1], c[2] * t1[0] - c[0] * t1[2], c[0] * t1[1] - c[1] * t1[0]];
    const x = p[0] * t1[0] + p[1] * t1[1] + p[2] * t1[2],
      y = p[0] * t2[0] + p[1] * t2[1] + p[2] * t2[2],
      th = Math.atan2(x, y),
      r = a / s;
    const seg = Math.PI / pts,
      k = ((th % (2 * seg)) + 2 * seg) % (2 * seg),
      q = Math.abs(k - seg) / seg;
    return r < inner + (1 - inner) * q * q * 0.0 + (1 - inner) * Math.pow(q, 1.6);
  }
  function rnd(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function tex(T, cv, srgbOn = true) {
    const t = new T.CanvasTexture(cv);
    if (srgbOn) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function dimples(T) {
    // golf dimples as a bump map (Fibonacci pits)
    if (cache.has('dimp')) return cache.get('dimp');
    const N = 380,
      ga = Math.PI * (3 - Math.sqrt(5)),
      P = [];
    for (let i = 0; i < N; i++) {
      const z = 1 - (2 * (i + 0.5)) / N,
        r = Math.sqrt(1 - z * z),
        t = ga * i;
      P.push([Math.cos(t) * r, z, Math.sin(t) * r]);
    }
    const cv = equi(512, 256, (lo, la) => {
      const p = xyz(lo, la);
      let best = 9;
      for (const q of P) {
        const a = angd(p, q);
        if (a < best) best = a;
      }
      const k = Math.max(0, 1 - (best / 0.085) ** 2);
      const v = Math.round(255 - 150 * Math.sqrt(k));
      return [v, v, v];
    });
    const t = tex(T, cv, false);
    cache.set('dimp', t);
    return t;
  }
  B.bowl = function (T, st, col) {
    const key = 'b|' + st + '|' + col;
    if (cache.has(key)) return cache.get(key);
    const C = hex(col),
      D = shade(col, 0.16),
      HC = [26, 20, 32],
      W = [250, 250, 252];
    let f,
      o = { metal: 0, rough: 0.14, flat: false };
    if (st === 'galaxy') {
      const R = rnd(9),
        ST = [];
      while (ST.length < 90) {
        const lo = R() * 6.28 - 3.14,
          la = Math.asin(R() * 2 - 1);
        if (Math.abs(lo) < 0.55 && la > 0.2 && la < 0.95) continue;
        ST.push([xyz(lo, la), R() < 0.15 ? 0.06 + R() * 0.03 : 0.012 + R() * 0.025, R() < 0.3 ? [255, 243, 176] : W]);
      }
      const P = [255, 120, 220],
        nz = (p, k) => Math.sin(p[0] * k + 1.3) * Math.sin(p[1] * k * 1.3 + 0.7) * Math.sin(p[2] * k * 0.9 + 2.1);
      f = (lo, la) => {
        const p = xyz(lo, la),
          h = hole(p);
        if (h) return h === 2 ? HC : shade(col, 0.45);
        for (const [c, s, cc] of ST) if (s > 0.05 ? star(p, c, s, 4, 0.28) : angd(p, c) < s * 0.45) return cc;
        const ph = Math.atan2(p[1], p[0]),
          rho = Math.hypot(p[0], p[1]),
          u = ((ph / (2 * Math.PI)) * 2 + rho * 1.6 + 10) % 1,
          arm = Math.max(0, 1 - Math.abs(u - 0.2) * 5) * (0.4 + 0.6 * Math.abs(p[2]));
        const neb = Math.max(0, nz(p, 4) + 0.5 * nz(p, 9)) * 0.8,
          a = Math.min(1, arm * 1.2),
          q = Math.min(1, neb);
        return D.map((v, i) =>
          Math.min(
            255,
            Math.round(v + (C[i] - v) * a + (P[i] * 0.55 - v * 0.3) * q * 0.55 + 255 * Math.pow(a, 6) * 0.35),
          ),
        );
      };
    } else if (st === 'beach') {
      const cols = [C, W, [255, 201, 60], W, [61, 200, 255], W];
      f = (lo, la) => {
        const p = xyz(lo, la),
          h = hole(p);
        if (h) return h === 2 ? HC : [235, 235, 238];
        if (Math.abs(la) > 1.32) return W;
        return cols[Math.floor(((lo + Math.PI / 6 + 4 * Math.PI) % (2 * Math.PI)) / ((2 * Math.PI) / 6)) % 6];
      };
      o.rough = 0.2;
    } else if (st === 'disco') {
      const S = [201, 206, 216],
        L = [238, 241, 248];
      f = (lo, la) => {
        const p = xyz(lo, la),
          h = hole(p);
        if (h) return h === 2 ? HC : [90, 94, 104];
        const i = Math.floor((la + Math.PI / 2) / (Math.PI / 14)),
          j = Math.floor((lo + Math.PI) / ((2 * Math.PI) / 28));
        const fu = ((lo + Math.PI) / ((2 * Math.PI) / 28)) % 1,
          fv = ((la + Math.PI / 2) / (Math.PI / 14)) % 1;
        if (fu < 0.06 || fv < 0.06) return [60, 62, 70];
        return (i * 7 + j * 3) % 5 === 0 ? L : (i + j) % 2 ? C : S;
      };
      o.metal = 0.35;
      o.rough = 0.16;
      o.flat = true;
    } else if (st === 'gold') {
      const G0 = [246, 196, 72],
        G1 = [255, 240, 190];
      const SP = [
        [-0.6, 0.1, 0.12],
        [0.55, -0.4, 0.09],
        [-0.2, -0.6, 0.07],
        [2.2, 0.3, 0.1],
        [-2.4, -0.2, 0.08],
      ].map(([lo, la, s]) => [xyz(lo, la), s]);
      f = (lo, la) => {
        const p = xyz(lo, la),
          h = hole(p);
        if (h) return h === 2 ? [70, 46, 12] : [150, 105, 30];
        for (const [c, s] of SP) if (star(p, c, s, 4, 0.3)) return [255, 253, 232];
        const sw = 0.5 + 0.5 * Math.sin(lo * 3 + la * 5);
        return G0.map((v, i) => Math.round(v + (G1[i] - v) * sw * 0.35));
      };
      o.metal = 0.3;
      o.rough = 0.22;
    } else return null;
    o.map = tex(T, equi(1024, 512, f));
    cache.set(key, o);
    return o;
  };
  B.golf = function (T, st, col) {
    const key = 'g|' + st + '|' + col;
    if (cache.has(key)) return cache.get(key);
    const C = hex(col),
      INK = [43, 39, 51],
      W = [250, 250, 252];
    let f;
    const o = { metal: 0, rough: 0.35, flat: false };
    if (st === 'smile') {
      const E = [
          [-0.3, 0.24],
          [0.3, 0.24],
        ].map(([lo, la]) => xyz(lo, la)),
        CK = [
          [-0.55, -0.1],
          [0.55, -0.1],
        ].map(([lo, la]) => xyz(lo, la));
      f = (lo, la) => {
        const p = xyz(lo, la);
        for (const e of E) {
          const dx = Math.atan2(p[0], p[2]) - Math.atan2(e[0], e[2]),
            dy = Math.asin(p[1]) - Math.asin(e[1]);
          if ((dx / 0.09) ** 2 + (dy / 0.14) ** 2 < 1) return INK;
        }
        for (const c of CK) {
          const a = angd(p, c);
          if (a < 0.09) return [255, 160, 180];
        }
        if (p[2] > 0) {
          const r = Math.hypot(p[0], p[1] + 0.02);
          if (p[1] < -0.05 && Math.abs(r - 0.46) < 0.045 && Math.abs(p[0]) < 0.42) return INK;
        }
        return C;
      };
    } else if (st === 'star') {
      const c0 = xyz(0, 0.07);
      f = (lo, la) => {
        const p = xyz(lo, la);
        if (star(p, c0, 0.55, 5, 0.42)) return W;
        const b = xyz(Math.PI, -0.07);
        if (star(p, b, 0.38, 5, 0.42)) return W;
        return C;
      };
    } else if (st === 'rainbow') {
      const cols = ['#FF4F4F', '#FF9A3D', '#FFD23C', '#5AD06A', '#3DA8FF', '#8B5CF6'].map(hex);
      f = (lo, la) => cols[Math.min(5, Math.floor(((Math.PI / 2 - la) / Math.PI) * 6))];
    } else if (st === 'glow') {
      const L = C.map(v => Math.round(v * 0.85 + 38));
      f = () => L;
      o.rough = 0.3;
      o.glow = C;
    } // lit from inside in the player colour, with a soft halo
    else if (st === 'gold') {
      const G0 = [255, 196, 40],
        G1 = [255, 236, 150];
      f = (lo, la) => {
        const sw = 0.5 + 0.5 * Math.sin(lo * 2 + la * 3);
        return G0.map((v, i) => Math.round(v + (G1[i] - v) * sw * 0.45));
      };
      o.metal = 0.12;
      o.rough = 0.26;
      o.fixed = 1;
    } else return null;
    o.map = tex(T, equi(1024, 512, f));
    o.bump = dimples(T);
    cache.set(key, o);
    return o;
  };
  let haloTex = null;
  function halo(T) {
    if (haloTex) return haloTex;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const x = cv.getContext('2d'),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,255,255,.8)');
    g.addColorStop(0.6, 'rgba(255,255,255,.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return (haloTex = tex(T, cv));
  }
  function glowOn(T, mesh, c) {
    const m = mesh.material;
    if (m.emissive) {
      m.emissive.setRGB(...c.map(v => lin(v)));
      m.emissiveIntensity = 1.15;
    }
    let h = mesh.userData.gbHalo;
    if (!h) {
      h = new T.Sprite(
        new T.SpriteMaterial({ map: halo(T), transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
      );
      mesh.geometry.computeBoundingSphere && mesh.geometry.computeBoundingSphere();
      const r = (mesh.geometry.boundingSphere || { radius: 1 }).radius;
      h.scale.set(r * 4.6, r * 4.6, 1);
      mesh.add(h);
      mesh.userData.gbHalo = h;
    }
    h.material.color.setRGB(...c.map(v => lin(v)));
    h.material.opacity = 1;
    h.visible = true;
  }
  function glowOff(mesh) {
    const m = mesh.material;
    if (m.emissive) {
      m.emissive.setRGB(0, 0, 0);
      m.emissiveIntensity = 1;
    }
    if (mesh.userData.gbHalo) mesh.userData.gbHalo.visible = false;
  }
  // apply a look to an existing ball mesh (keeps its geometry unless the look wants flat facets)
  B.apply = function (T, mesh, o) {
    const m = mesh.material;
    if (!o) {
      if (mesh.userData.gb0) {
        m.map = mesh.userData.gb0.map;
        m.metalness = mesh.userData.gb0.metal;
        m.roughness = mesh.userData.gb0.rough;
        m.bumpMap = null;
        m.flatShading = false;
        m.needsUpdate = true;
      }
      glowOff(mesh);
      return;
    }
    if (!mesh.userData.gb0) mesh.userData.gb0 = { map: m.map, metal: m.metalness || 0, rough: m.roughness };
    if (o.glow) glowOn(T, mesh, o.glow);
    else glowOff(mesh);
    m.map = o.map;
    m.color && m.color.set('#ffffff');
    m.metalness = o.metal;
    m.roughness = o.rough;
    m.bumpMap = o.bump || null;
    if (o.bump) m.bumpScale = 1.2;
    m.flatShading = !!o.flat;
    m.needsUpdate = true;
  };
})();
