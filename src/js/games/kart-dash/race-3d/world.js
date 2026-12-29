/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/world.js. Do not edit here. */
// Kart Dash in 3D: puts one track's world together
/* roadside models (unit size, scaled by the engine's width) */
const PROTO = {};
function proto(k, theme) {
  const key = k + '|' + (theme.night ? 'n' : 'd');
  if (PROTO[key] !== undefined) return PROTO[key];
  const B = T.BoxGeometry,
    S = T.SphereGeometry,
    Cy = T.CylinderGeometry,
    Co = T.ConeGeometry,
    I = T.IcosahedronGeometry,
    O = T.OctahedronGeometry,
    list = [];
  const add = (g, m, c) => list.push([g, m, c]);
  let h = 1; // height in "w" units (w = the engine's width for this piece)
  if (/^tree[123]$/.test(k)) {
    const v = +k[4];
    add(new Cy(0.07, 0.1, 0.55, 7), M4(0, 0.27, 0, 1), '#7A4A26');
    const cs = [
      ['#3FA43A', '#58BE45', '#2E8F34'],
      ['#47AE3C', '#69C94E', '#2F9338'],
      ['#3A9E45', '#5CC25A', '#2B8A3E'],
    ][v - 1];
    const B5 =
      v === 1
        ? [
            [0, 0.78, 0, 0.36],
            [-0.2, 0.62, 0.06, 0.26],
            [0.21, 0.64, -0.04, 0.27],
            [0, 1.02, 0.02, 0.24],
          ]
        : v === 2
          ? [
              [0, 0.74, 0, 0.4],
              [0, 1.05, 0, 0.28],
            ]
          : [
              [0, 0.7, 0, 0.33],
              [-0.17, 0.86, 0, 0.25],
              [0.16, 0.9, 0.05, 0.24],
              [0.02, 1.06, -0.03, 0.2],
            ];
    B5.forEach(([x, y, z, r], i) => add(new I(r, 1), M4(x, y, z, 1), cs[i % 3]));
    h = 1.2;
  } else if (k === 'palm') {
    for (let i = 0; i < 6; i++)
      add(
        new Cy(0.045, 0.06, 0.2, 6),
        M4(Math.sin(i * 0.35) * 0.05 + i * 0.012, 0.1 + i * 0.19, 0, 1, 1, 1, 0, 0, -0.05 - i * 0.02),
        i % 2 ? '#A06A35' : '#8A5A2B',
      );
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      add(
        new B(0.55, 0.02, 0.12),
        M4(0.1 + Math.cos(a) * 0.26, 1.16 - 0.06, Math.sin(a) * 0.26, 1, 1, 1, -a, 0, -0.45),
        i % 2 ? '#2E9A3E' : '#3DB24C',
      );
    }
    add(new S(0.05, 6, 5), M4(0.13, 1.12, 0.04, 1), '#6B3E1A');
    add(new S(0.05, 6, 5), M4(0.06, 1.1, -0.05, 1), '#6B3E1A');
    h = 1.25;
  } else if (/^pine[01]$/.test(k)) {
    add(new Cy(0.05, 0.07, 0.3, 6), M4(0, 0.15, 0, 1), '#6B4426');
    const g = k === 'pine1' ? '#2E7D5A' : '#2F8F4E';
    [
      [0.3, 0.42, 0.38],
      [0.6, 0.34, 0.32],
      [0.86, 0.25, 0.26],
    ].forEach(([y, r, hh]) => {
      add(new Co(r, hh, 8), M4(0, y + hh / 2, 0, 1), g);
      add(new Co(r * 0.62, hh * 0.45, 8), M4(0, y + hh * 0.82, 0, 1), '#FFFFFF');
    });
    h = 1.2;
  } else if (k === 'cone') {
    add(new Co(0.22, 0.7, 10), M4(0, 0.4, 0, 1), '#FF7A1A');
    add(new Cy(0.13, 0.16, 0.1, 10), M4(0, 0.42, 0, 1), '#FFFFFF');
    add(new B(0.5, 0.06, 0.5), M4(0, 0.03, 0, 1), '#E8661A');
    h = 0.8;
  } else if (k === 'flw') {
    add(new S(0.5, 10, 6), M4(0, 0, 0, 1, 0.22, 0.4), '#2F8F3A');
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 14; i++)
      add(
        new S(0.05, 6, 4),
        M4((r() - 0.5) * 0.8, 0.1 + r() * 0.03, (r() - 0.5) * 0.3, 1),
        ['#FF4F7B', '#FFD24A', '#fff', '#B07CFF'][i % 4],
      );
    h = 0.2;
  } else if (k === 'pipe') {
    add(new Cy(0.34, 0.34, 0.9, 18, 1, true), M4(0, 0.45, 0, 1), '#2FA84A');
    add(new Cy(0.42, 0.42, 0.22, 18), M4(0, 0.96, 0, 1), '#3DC25A');
    add(new Cy(0.33, 0.33, 0.02, 18), M4(0, 1.075, 0, 1), '#0A3315');
    h = 1.1;
  } else if (k === 'snowman') {
    add(new S(0.3, 12, 9), M4(0, 0.3, 0, 1), '#FFFFFF');
    add(new S(0.22, 12, 9), M4(0, 0.74, 0, 1), '#FFFFFF');
    add(new S(0.16, 12, 9), M4(0, 1.06, 0, 1), '#FFFFFF');
    add(new Co(0.035, 0.18, 6), M4(0, 1.06, -0.22, 1, 1, 1, 0, -Math.PI / 2), '#FF8A3D');
    add(new Cy(0.17, 0.17, 0.06, 10), M4(0, 0.9, 0, 1), '#E8394B');
    for (const x of [-0.06, 0.06]) add(new S(0.025, 5, 4), M4(x, 1.12, -0.14, 1), '#1C1B3A');
    h = 1.2;
  } else if (k === 'cactus') {
    add(new Cy(0.11, 0.12, 0.9, 8), M4(0, 0.45, 0, 1), '#3E9A44');
    add(new S(0.11, 8, 6), M4(0, 0.9, 0, 1), '#3E9A44');
    add(new Cy(0.07, 0.07, 0.3, 7), M4(-0.2, 0.45, 0, 1), '#47A84C');
    add(new Cy(0.07, 0.07, 0.18, 7), M4(-0.14, 0.33, 0, 1, 1, 1, 0, 0, Math.PI / 2), '#47A84C');
    add(new S(0.07, 7, 5), M4(-0.2, 0.6, 0, 1), '#47A84C');
    add(new Cy(0.07, 0.07, 0.26, 7), M4(0.2, 0.58, 0, 1), '#47A84C');
    add(new Cy(0.07, 0.07, 0.18, 7), M4(0.14, 0.45, 0, 1, 1, 1, 0, 0, Math.PI / 2), '#47A84C');
    add(new S(0.07, 7, 5), M4(0.2, 0.71, 0, 1), '#47A84C');
    add(new S(0.05, 6, 4), M4(0, 1.0, 0, 1), '#FF6FA8');
    h = 1;
  } else if (/^mesa[01]$/.test(k)) {
    const c = k === 'mesa0' ? '#C9784A' : '#B8683E';
    add(new Cy(0.42, 0.5, 0.5, 9), M4(0, 0.25, 0, 1), c);
    add(new Cy(0.36, 0.42, 0.32, 9), M4(0.06, 0.66, 0, 1), '#D98A55');
    add(new Cy(0.4, 0.4, 0.04, 9), M4(0.06, 0.84, 0, 1), '#E8A06A');
    h = 0.9;
  } else if (k === 'jtree') {
    add(new Cy(0.07, 0.11, 1.0, 7), M4(0, 0.5, 0, 1), '#5E4128');
    for (const [x, y, z, r, c] of [
      [0, 1.05, 0, 0.38, '#1F7A33'],
      [-0.25, 0.9, 0.05, 0.28, '#268A3A'],
      [0.25, 0.92, -0.05, 0.3, '#2B9440'],
      [0, 1.3, 0, 0.26, '#2F9E45'],
    ])
      add(new I(r, 1), M4(x, y, z, 1, 0.8, 1), c);
    add(new B(0.03, 0.5, 0.03), M4(0.12, 0.55, 0.05, 1), '#3F8F2E');
    h = 1.5;
  } else if (k === 'ruin') {
    add(new B(0.8, 0.22, 0.5), M4(0, 0.11, 0, 1), '#8E9A7A');
    add(new B(0.22, 0.7, 0.22), M4(-0.25, 0.55, 0, 1), '#A2AC8C');
    add(new B(0.22, 0.5, 0.22), M4(0.25, 0.45, 0, 1), '#97A282');
    add(new B(0.7, 0.14, 0.26), M4(-0.05, 0.95, 0, 1, 1, 1, 0, 0, 0.1), '#8E9A7A');
    add(new S(0.18, 6, 4), M4(0.3, 0.75, 0.1, 1, 0.5, 1), '#3A8F3A');
    h = 1;
  } else if (k === 'lrock') {
    add(new I(0.42, 0), M4(0, 0.3, 0, 1, 0.8, 1), '#3B2E33');
    add(new I(0.24, 0), M4(0.3, 0.2, 0.1, 1), '#45363B');
    add(new I(0.12, 0), M4(-0.05, 0.62, 0, 1), '#FF6A1A');
    h = 0.7;
  } else if (k === 'vent') {
    add(new Co(0.5, 0.6, 9, 1, true), M4(0, 0.3, 0, 1), '#3A2A2E');
    add(new Cy(0.18, 0.18, 0.04, 9), M4(0, 0.58, 0, 1), '#FF7A1A');
    add(new S(0.16, 7, 5), M4(0, 0.64, 0, 1, 0.6, 1), '#FFB23D');
    h = 0.7;
  } else if (/^crys[01]$/.test(k)) {
    const c = k === 'crys0' ? '#7A5FE0' : '#3DE0FF';
    add(new O(0.3, 0), M4(0, 0.55, 0, 1, 2.2, 1), c);
    add(new O(0.18, 0), M4(-0.26, 0.32, 0.05, 1, 2, 1, 0, 0, 0.35), c);
    add(new O(0.15, 0), M4(0.24, 0.26, -0.05, 1, 1.8, 1, 0, 0, -0.4), '#FF5FD2');
    h = 1.2;
  } else if (k === 'bush') {
    for (const [x, y, r] of [
      [0, 0.22, 0.3],
      [-0.24, 0.16, 0.22],
      [0.24, 0.17, 0.23],
    ])
      add(new I(r, 1), M4(x, y, 0, 1, 0.85, 1), '#2E8A3E');
    h = 0.5;
  } else if (k === 'starp') {
    add(new Cy(0.02, 0.03, 0.35, 5), M4(0, 0.17, 0, 1), '#5FF0FF');
    add(new O(0.13, 0), M4(0, 0.4, 0, 1), '#FFF07A');
    h = 0.5;
  } else if (k === 'lamp') {
    add(new Cy(0.035, 0.05, 2.2, 7), M4(0, 1.1, 0, 1), '#2A2D44');
    add(new B(0.5, 0.06, 0.08), M4(0.2, 2.2, 0, 1), '#3A3E5C');
    add(new S(0.09, 8, 6), M4(0.4, 2.13, 0, 1, 0.6, 1), '#FFF3B0');
    h = 2.3;
  } else if (/^umb\d$/.test(k)) {
    const cs = [
      ['#FF5F7E', '#fff'],
      ['#3DB7FF', '#fff'],
      ['#FFC93C', '#FF7A3D'],
    ][+k[3] % 3];
    add(new Cy(0.02, 0.02, 1.0, 6), M4(0, 0.5, 0, 1), '#8C6A45');
    for (let i = 0; i < 8; i++)
      add(new Co(0.55, 0.26, 3, 1, true, (i / 8) * TAU, TAU / 8), M4(0, 1.1, 0, 1), cs[i % 2]);
    add(new B(0.5, 0.06, 0.24), M4(0.4, 0.03, 0.1, 1), '#FFF2D6');
    h = 1.25;
  } else {
    h = window.KartTrackKit ? KartTrackKit.proto(k, add, T, M4) : 0;
    if (!h) return (PROTO[key] = null);
  }
  const g = mergeGeos(list);
  for (const [q] of list) q.dispose();
  return (PROTO[key] = { g, h, mat: 'vc' });
}

/* per-track world (built once per track) */
let W = null;
function trackKey(G) {
  const th = (window.KartTracks && KartTracks.cur) || { id: 'sunny' };
  return th.id + '|' + G.N + '|' + (G.segs[7] && G.segs[7].sp.length) + '|' + G.segs[G.N >> 1].curve;
}
function disposeWorld() {
  if (!W) return;
  scene.remove(W.root);
  W.root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (m.map && !m.map.__keep) m.map.dispose();
        m.dispose();
      }
    }
  });
  W = null;
}
// the painted distance, on a wide ring that follows the camera
function farPictures(X, theme, root) {
  // backdrop panorama (the Blender-rendered strip of this track) on a far ring that follows the camera

  const P = window.KartPictureKit && KartPictureKit.panos && KartPictureKit.panos[theme.id];
  const R = 900,
    H = ((R * Math.PI) / 1600) * 400;
  const g = new T.CylinderGeometry(R, R, H, 64, 1, true);
  const im = new Image();
  const t = new T.Texture(im);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.repeat.set(-2, 1);
  im.onload = () => {
    t.needsUpdate = true;
  };
  if (P) im.src = P;
  else if (X.ART && X.ART.sky) {
    t.image = X.ART.sky;
    t.needsUpdate = true;
  }
  const m = new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    side: T.BackSide,
    fog: false,
    depthWrite: false,
    alphaTest: 0.02,
  });
  const s = new T.Mesh(g, m);
  s.renderOrder = -19;
  s.frustumCulled = false;
  W.pano = s;
  W.panoH = H;
  W.panoD = Math.max(
    70,
    ({ sunny: 0.5, beach: 0.5, city: 0.1, desert: 0.34, jungle: 0.5, snow: 0.5, volcano: 0.42 }[theme.id] || 0) * H +
      20,
  );
  root.add(s);
}
// the shoulders beside the road
function roadShoulders({ TR, root, N, gA, gB, vA, vB, tA, sand, sea, sh, sh2, isB, isT, alt, ymin }) {
  for (const side of [-1, 1]) {
    // shoulder
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.2, side * 1.45, {
          step: 1,
          cols: 2,
          up: 0.015,
          col: i => (isT(i) ? tA : alt(i) ? sh : sh2),
        }),
        lam(0xffffff, { vertexColors: true }),
      ),
    );
    // verge (flat) then slope down to the ground, 3 bands
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.45, side * 7, {
          step: 2,
          cols: 3,
          uw: 4,
          vlen: 2.2,
          lim: i => Math.min(TR.room[Math.min(i, TR.N)], Math.max(1.75, TR.fold[side > 0 ? 1 : 0][Math.min(i, TR.N)])),
          up: 0,
          col: (i, u, x) =>
            isB(i) && side < 0 ? sand : isT(i) ? tA : alt(i) ? (u < 0.4 ? vA : gA) : u < 0.4 ? vB : gB,
        }),
        lam(0xffffff, { vertexColors: true, map: grassTex() }),
      ),
    );
    root.add(
      new T.Mesh(
        ribbon(TR, side * 7, side * 26, {
          step: 4,
          cols: 3,
          lim0: true,
          lim: i => Math.min(TR.room[Math.min(i, TR.N)] - 0.4, TR.fold[side > 0 ? 1 : 0][Math.min(i, TR.N)]),
          up: (i, x, u) => -u * u * Math.max(0, TR.py[Math.min(i, N)] - ymin + 1.2),
          uw: 6,
          vlen: 3,
          col: (i, u) => (isB(i) && side < 0 ? (u > 0.3 ? sea : sand) : alt(i) ? gA : gB),
        }),
        lam(0xffffff, { vertexColors: true, map: grassTex() }),
      ),
    );
  }
}
// the striped kerbs
function kerbs({ TR, root, N, segs, wW, cap, wallH, wcol }) {
  for (const side of [-1, 1]) {
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.5, side * 1.5004, {
          step: 1,
          cols: 2,
          up: (i, x, u) => 0.02 + u * wallH(i),
          col: i => wcol(i),
        }),
        std(0xffffff, { vertexColors: true, roughness: 0.55, side: T.DoubleSide }),
      ),
    );
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.49, side * 1.55, {
          step: 1,
          cols: 2,
          up: i => (wallH(i) ? wallH(i) + 0.03 : -0.3),
          col: i => (Math.abs(segs[i % N].curve || 0) >= 2 ? wW : cap),
        }),
        std(0xffffff, { vertexColors: true, roughness: 0.45 }),
      ),
    );
  }
}
// up to 2 extra ramps on long straights and a boost pad inside the 2 tightest turns
function moreJumps(G, N, segs) {
  // more jumps: up to 2 extra ramps on long straights (the race itself jumps on them too), and a boost pad on the inside line of the 2 tightest turns
  if (!G.__kvJ) {
    G.__kvJ = 1;
    const has = i => {
      for (let k = -70; k <= 70; k++) {
        const q = segs[(i + k + N) % N];
        if (q.ramp || q.line) return true;
      }
      return false;
    };
    let add = 0;
    for (let i = 30; i < N - 50 && add < 2; i += 5) {
      let ok = true;
      for (let k = -25; k <= 30; k++) {
        const q = segs[(i + k + N) % N];
        if (Math.abs(q.curve || 0) > 0.6 || q.tun || q.pad !== undefined || q.boxes || q.surf) {
          ok = false;
          break;
        }
      }
      if (!ok || has(i)) continue;
      for (let k = 0; k < 3; k++) segs[i + k].ramp = 1;
      add++;
      i += 120;
    }
    const turns = [];
    for (let i = 0; i < N; i++) {
      const c = segs[i].curve || 0;
      if (Math.abs(c) >= 4 && !segs[i].tun) turns.push([Math.abs(c), i]);
    }
    turns.sort((a, b) => b[0] - a[0]);
    const used = [];
    for (const [, i] of turns) {
      if (used.length >= 2 || used.some(j => Math.abs(j - i) < 80)) continue;
      let ok = true;
      for (let k = 0; k < 4; k++) {
        const q = segs[(i + k) % N];
        if (q.pad !== undefined || q.ramp || q.boxes) ok = false;
      }
      if (!ok) continue;
      for (let k = 0; k < 4; k++) segs[(i + k) % N].pad = Math.sign(segs[i].curve) * 0.74;
      used.push(i);
    }
  }
}
// boost pads, ramps, sand, mud and ice on the road
function roadPads({ TR, root, N, segs, decal, padM, rampM, SURF }) {
  for (let i = 0; i < N; i++) {
    const s = segs[i];
    if (s.pad !== undefined && (i === 0 || segs[i - 1].pad === undefined)) {
      let n = 1;
      while (segs[i + n] && segs[i + n].pad !== undefined) n++;
      decal(i, n, s.pad - 0.17, s.pad + 0.17, padM, 0.05);
    }
    if (s.ramp && (i === 0 || !segs[i - 1].ramp)) {
      let n = 1;
      while (segs[i + n] && segs[i + n].ramp) n++;
      rampWedge(TR, i, n, root, rampM);
    }
    if (s.surf && (i === 0 || segs[i - 1].surf !== s.surf)) {
      let n = 1;
      while (segs[i + n] && segs[i + n].surf === s.surf) n++;
      const q = SURF[s.surf];
      if (q)
        decal(
          i,
          n,
          -0.98,
          0.98,
          std(C3(q[0]), {
            transparent: q[1] < 1,
            opacity: q[1],
            roughness: s.surf === 'ice' ? 0.15 : 0.95,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
          0.04,
        );
    }
  }
}
function buildWorld(G, X) {
  disposeWorld();
  const theme = (window.KartTracks && KartTracks.cur) || { id: 'sunny' },
    TR = centre(G, X),
    root = new T.Group(),
    N = G.N,
    segs = G.segs,
    SEG = X.SEG;
  W = { key: trackKey(G), TR, root, theme, boxes: [], coins: [], dyn: {} };
  const night = !!theme.night;
  // sky + fog
  const fogC = theme.fog || [205, 232, 250];
  const fogCol = new T.Color(fogC[0] / 255, fogC[1] / 255, fogC[2] / 255);
  scene.fog = new T.Fog(fogCol, 60, night ? 260 : 340);
  scene.background = fogCol.clone();
  const sky = theme.sky || ['#2E8BFF', '#7FC8FF', '#D8F1FF'];
  {
    const g = new T.SphereGeometry(1500, 24, 16),
      c = [],
      p = g.attributes.position,
      a = C3(sky[0]),
      b = C3(sky[1]),
      d = C3(sky[2]);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 1500,
        q = new T.Color();
      if (y > 0.25) q.copy(b).lerp(a, Math.min(1, (y - 0.25) / 0.6));
      else q.copy(d).lerp(b, Math.max(0, (y + 0.05) / 0.3));
      c.push(q.r, q.g, q.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false });
    const s = new T.Mesh(g, m);
    s.renderOrder = -20;
    s.frustumCulled = false;
    W.sky = s;
    root.add(s);
  }
  farPictures(X, theme, root);
  // ground far below everything, the track's grass colour
  {
    const ymin = Math.min(...TR.py) - 3;
    const g = new T.PlaneGeometry(6000, 6000);
    g.rotateX(-Math.PI / 2);
    const m = lam(C3(colOf('#4FB847')));

    const gt = grassTex().clone();
    gt.wrapS = gt.wrapT = T.RepeatWrapping;
    gt.repeat.set(900, 900);
    gt.needsUpdate = true;
    m.map = gt;

    const s = new T.Mesh(g, m);
    s.position.y = ymin - 0.5;
    W.ground = s;
    root.add(s);
    W.ymin = ymin;
  }
  // grass verges and slopes following the road (lighter / darker bands like a mown lawn), sand on the beach stretch
  const gA = C3(colOf('#4FB847')),
    gB = C3(colOf('#6CD25C')),
    vA = C3(colOf('#46A940')),
    vB = C3(colOf('#5EC352')),
    tA = C3(colOf('#3E3552')),
    sand = C3('#F1D597'),
    sea = C3('#36A3F0'),
    sh = C3(colOf('#E9D49A')),
    sh2 = C3(colOf('#F0DDA8'));
  const isB = i => segs[i % N].beach,
    isT = i => segs[i % N].tun,
    alt = i => Math.floor((i % N) / 3) % 2;
  const ymin = W.ymin;
  roadShoulders({ TR, root, N, gA, gB, vA, vB, tA, sand, sea, sh, sh2, isB, isT, alt, ymin });
  // the road itself
  const rt = roadTex(theme);
  rt.repeat.set(1, 1);
  const road = new T.Mesh(
    ribbon(TR, -1.03, 1.03, { step: 1, cols: 2, up: 0.03, vlen: 6 * SEG * LOOK.unit * 1.0 }),
    std(
      0xffffff,
      Object.assign(
        { map: rt, roughness: theme.id === 'city' ? 0.5 : 0.85 },
        roadGlow(theme)
          ? {
              emissive: 0xffffff,
              emissiveMap: (() => {
                const g = roadGlow(theme);
                g.repeat.copy(rt.repeat);
                return g;
              })(),
              emissiveIntensity: 0.9,
            }
          : {},
      ),
    ),
  );
  W.road = road;
  root.add(road);
  // kerbs: red / white every 2 segments (themed), a little raised
  const ra = C3(colOf('#E8394B')),
    rb = C3(colOf('#FFFFFF'));
  for (const side of [-1, 1])
    root.add(
      new T.Mesh(
        ribbon(TR, side * 1.03, side * 1.2, {
          step: 1,
          cols: 2,
          up: (i, x, u) => 0.03 + (side > 0 ? u : 1 - u) * 0.05,
          col: i => (isT(i) ? tA : Math.floor((i % N) / 2) % 2 ? ra : rb),
        }),
        std(0xffffff, { vertexColors: true, roughness: 0.5 }),
      ),
    );

  const wR = C3(colOf('#E8394B')),
    wW = C3('#FFFFFF'),
    wC = C3(colOf('#D7DCE6')),
    wC2 = C3(colOf('#C6CCD8')),
    cap = C3(colOf('#3F6FD8')),
    wallH = i => {
      const q = segs[i % N];
      return q.tun || Math.min((i - X.LINE + N) % N, (X.LINE - i + N) % N) < 3 ? 0 : 0.55;
    };
  const wcol = i => {
    const q = segs[i % N];
    return Math.abs(q.curve || 0) >= 2 ? (Math.floor(i / 2) % 2 ? wR : wW) : Math.floor(i / 6) % 2 ? wC : wC2;
  };
  kerbs({ TR, root, N, segs, wW, cap, wallH, wcol });

  moreJumps(G, N, segs);
  // road decals: start line, boost pads, ramps, sand / mud / ice
  const decal = (i0, n, x0, x1, mat, up) => {
    const o = tmpAt(),
      pos = [],
      uv = [],
      idx = [];
    for (let k = 0; k <= n; k++) {
      for (const [x, u] of [
        [x0, 0],
        [x1, 1],
      ]) {
        atI(TR, Math.min(N, i0 + k), x, o, up || 0.045);
        pos.push(o.p.x, o.p.y, o.p.z);
        uv.push(u, k / n);
      }
      if (k) {
        const a = (k - 1) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new T.Mesh(g, mat);
    root.add(m);
    return m;
  };
  const LINE = X.LINE;

  const am = std(0xffffff, {
    map: arrowTex(),
    transparent: true,
    roughness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    depthWrite: false,
  });
  const amL = am.clone();
  const tl = arrowTex().clone();
  tl.repeat.set(-1, 1);
  tl.wrapS = T.RepeatWrapping;
  tl.offset.set(1, 0);
  tl.needsUpdate = true;
  amL.map = tl;
  let last = -99;
  for (let i = 12; i < N - 12; i++) {
    const c0 = segs[i].curve || 0,
      c1 = segs[i + 10] ? segs[i + 10].curve || 0 : 0;
    if (
      Math.abs(c0) >= 2 ||
      Math.abs(c1) < 3 ||
      i - last < 40 ||
      segs[i].tun ||
      segs[i].pad !== undefined ||
      Math.abs(i - LINE) < 8
    )
      continue;
    last = i;
    const sd = Math.sign(c1);
    decal(i, 8, sd > 0 ? -0.75 : 0.05, sd > 0 ? -0.05 : 0.75, sd > 0 ? am : amL, 0.046);
  }

  {
    const m = std(0xffffff, { map: checkTex(), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    decal(LINE, 3, -1.0, 1.0, m, 0.05);
  }
  const padM = std(0xffffff, {
      map: padTex(),
      emissive: 0xff8a1f,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    rampM = std(0xffffff, {
      map: rampTex(),
      emissive: 0x2f8fff,
      emissiveIntensity: 0.25,
      roughness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  const SURF = { sand: ['#E0BC76', 0.95], mud: ['#6E4E30', 0.97], ice: ['#C6ECFF', 0.8] };
  roadPads({ TR, root, N, segs, decal, padM, rampM, SURF });
  // tunnels: an arch over the road with warm lamps, a portal at each end
  buildTunnels(G, X, TR, root, theme);
  // arches over the road + the start gantry
  buildArches(G, X, TR, root, theme);
  // roadside pieces
  buildProps(G, X, TR, root, theme);
  try {
    if (window.KartTrackKit)
      KartTrackKit.deco(theme.id, {
        T,
        root,
        TR,
        atI,
        M4,
        std,
        lam,
        mergeGeos,
        C3,
        segs,
        N,
        hw: TR.hw,
        LINE: X.LINE || 0,
        o: tmpAt(),
      });
  } catch (e) {
    console.warn('ktrk deco', e);
  }
  try {
    buildEdge(G, X, TR, root, theme);
  } catch (e) {
    console.warn('kv3 edge', e);
  }
  // item boxes + coins (dynamic visibility)
  buildPickups(G, X, TR, root);
  // lights for the theme
  HEMI.color.set(night ? 0x8090ff : 0xeef6ff);
  HEMI.groundColor.set(night ? 0x302040 : 0x8fae6a);
  HEMI.intensity = night ? 0.9 : 1.45;
  SUN.intensity = night ? 0.9 : 2.45;
  SUN.color.set(theme.id === 'beach' || theme.id === 'volcano' ? 0xffc89a : 0xfff0d8);
  SUN.shadow.intensity = night ? 0.55 : 0.8;
  root.traverse(o => {
    if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) o.receiveShadow = true;
  });
  scene.add(root);
}
