// Sunset Isle at play: the boat between the islands, the waterfall cave (crystals, chest, pool)
// the hot spring, the juice bar, the hut porch, the lookout view, beach shells and bugs over there.
import { SX, SZ, CX, CZ, CAVE_R, SPRING, LAG, where, waterKind } from './sunset.js';
export function initIsle(E) {
  const { T, sc, R, Wd, P, st, send, say, sfx, anim, hint, lavi, TV, hAt } = E;
  const api = {};
  const SUN = Wd.SUN;
  const PIER = Wd.PIER,
    pa = 0.5,
    pd = [Math.cos(pa), Math.sin(pa)],
    pn = [-Math.sin(pa), Math.cos(pa)];
  // where the boat ties up at each end, which way its bow points, and where you stand to board
  const HOME = {
    x: PIER[0] + pd[0] * 5.2 + pn[0] * -1.8,
    z: PIER[1] + pd[1] * 5.2 + pn[1] * -1.8,
    ry: Math.atan2(pd[0], pd[1]),
    sx: PIER[0] + pd[0] * 5.2 + pn[0] * -0.3,
    sz: PIER[1] + pd[1] * 5.2 + pn[1] * -0.3,
  };
  const AWAY = { x: SX - 25.0, z: SZ + 5.6, ry: -Math.PI / 2, sx: SX - 25.0, sz: SZ + 4.4 };
  E.WALK.push([SX - 24.4, SZ + 4, 0, 3.6, 0.66, 0.05]); // the dock
  const dd = (pl, x, z) => Math.hypot(pl.x - x, pl.z - z);
  const done = id => R.projOf(st(), id).done;
  api.where = pl => where((pl || [...P.values()][0] || { x: 0 }).x);
  api.waterKind = waterKind;
  /* the boat */
  const BS = 1.3; // boat scale: room for four
  const boat = new T.Group();
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  {
    const L0 = 3.3,
      W0 = 1.35;
    const shape = new T.Shape();
    shape.moveTo(0, L0 / 2);
    shape.quadraticCurveTo(W0 / 2 + 0.05, L0 / 4, W0 / 2, -L0 / 2 + 0.2);
    shape.quadraticCurveTo(W0 / 2 - 0.05, -L0 / 2, 0, -L0 / 2);
    shape.quadraticCurveTo(-W0 / 2 + 0.05, -L0 / 2, -W0 / 2, -L0 / 2 + 0.2);
    shape.quadraticCurveTo(-W0 / 2 - 0.05, L0 / 4, 0, L0 / 2);
    const hull = new T.Mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.5,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.06,
        bevelSegments: 3,
        curveSegments: 18,
      }),
      M(0xffffff, { roughness: 0.45 }),
    );
    hull.rotation.x = Math.PI / 2;
    hull.position.y = 0.32;
    boat.add(hull);
    const stripe = new T.Mesh(
      new T.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false, curveSegments: 18 }),
      M(0x42c99a),
    );
    stripe.rotation.x = Math.PI / 2;
    stripe.scale.set(1.02, 1.02, 1);
    stripe.position.y = 0.14;
    boat.add(stripe);
    const inner = new T.Mesh(new T.ShapeGeometry(shape, 18), M(0xc8915c));
    inner.rotation.x = -Math.PI / 2;
    inner.scale.set(0.86, 0.9, 1);
    inner.position.y = 0.26;
    boat.add(inner);
    for (const z of [-0.55, 0.35]) {
      const b = new T.Mesh(new T.BoxGeometry(1.05, 0.08, 0.34), M(0xa8784a));
      b.position.set(0, 0.48, z);
      boat.add(b);
    }
    const mast = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 2.6, 10), M(0x9a6a44));
    mast.position.set(0, 1.5, 0.85);
    boat.add(mast);
    const sail = (() => {
      const pos = [],
        idx = [],
        scol = [];
      const N = 16;
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= N - i; j++) {
          const a = i / N,
            b = j / N; // a along the boom, b up the mast
          const y = 0.62 + b * 1.95,
            z = 0.82 - a * 1.45,
            bil = 0.38 * Math.sin(Math.PI * a) * Math.pow(1 - b, 0.8) + 0.12 * a * b;
          pos.push(bil, y, z);
          const st = (b > 0.49 && b < 0.57) || (b > 0.24 && b < 0.32) ? 1 : 0,
            sh = 0.93 + 0.07 * Math.sin(Math.PI * a);
          scol.push(st ? 0.96 : sh, st ? 0.55 * sh : 0.96 * sh, st ? 0.7 * sh : 0.9 * sh);
        } /* fuller curved sail with two pink stripes */
      let k = 0;
      const id = [];
      for (let i = 0; i <= N; i++) {
        id[i] = [];
        for (let j = 0; j <= N - i; j++) id[i][j] = k++;
      }
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N - i; j++) {
          idx.push(id[i][j], id[i + 1][j], id[i][j + 1]);
          if (j < N - i - 1) idx.push(id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(scol, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return new T.Mesh(g, M(0xffffff, { side: T.DoubleSide, roughness: 0.9, vertexColors: true }));
    })();
    sail.castShadow = true;
    boat.add(sail);
    const boom = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.5, 8), M(0x9a6a44));
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 0.6, 0.1);
    boat.add(boom);
    boat.userData.sail = sail;
    const flag = new T.Mesh(new T.PlaneGeometry(0.38, 0.24), M(0xe7478f, { side: T.DoubleSide }));
    flag.position.set(0.2, 2.72, 0.85);
    boat.add(flag);
    boat.userData.flag = flag;
    const lr = new T.Mesh(new T.TorusGeometry(0.17, 0.05, 8, 18), M(0xff5a5a));
    lr.position.set(W0 / 2 + 0.02, 0.38, -0.3);
    lr.rotation.y = Math.PI / 2;
    boat.add(lr);
    boat.scale.setScalar(BS);
    E.inkify(boat, 0.012);
    boat.userData.id = 'boat';
    sc.add(boat);
  }
  const BOAT_Y = -0.42;
  let atHome = true;
  const moor = () => {
    const m = atHome ? HOME : AWAY;
    boat.position.set(m.x, BOAT_Y, m.z);
    boat.rotation.set(0, m.ry, 0);
  };
  moor();
  const fwd = () => [Math.sin(boat.rotation.y), Math.cos(boat.rotation.y)];
  const seat = i => {
    const f = fwd(),
      side = [f[1], -f[0]];
    const L = (
      P.size <= 2
        ? [
            [-0.55, 0],
            [0.35, 0],
          ]
        : [
            [-0.55, 0.22],
            [0.35, -0.22],
            [-0.55, -0.22],
            [0.35, 0.22],
          ]
    )[i % 4];
    return [
      boat.position.x + (f[0] * L[0] + side[0] * L[1]) * BS,
      boat.position.z + (f[1] * L[0] + side[1] * L[1]) * BS,
    ];
  };
  let ride = null; // {t, dur, pts, to}
  function bez(p, t) {
    const u = 1 - t;
    return [0, 1].map(
      k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k],
    );
  }
  function sail(pl0) {
    if (ride) return;
    const pls = [...P.values()];
    if (pls.some(p => p.busy && p.busy.k !== 'sit')) {
      say('Wait until everyone is free', 1800);
      return;
    }
    for (const p of pls)
      if (p.busy) {
        p.busy = null;
        anim(p, 'idle');
        hint(p, '');
      }
    const to = atHome ? 'sunset' : 'home';
    const A = atHome ? HOME : AWAY,
      B = atHome ? AWAY : HOME;
    const pts = atHome
      ? [
          [A.x, A.z],
          [A.x + 14, A.z + 6],
          [B.x - 22, B.z + 10],
          [B.x, B.z],
        ]
      : [
          [A.x, A.z],
          [A.x - 14, A.z + 8],
          [B.x + 20, B.z + 9],
          [B.x, B.z],
        ];
    E.fade(true);
    sfx('pick');
    send(pl0, { k: 'sail', a: to });
    setTimeout(() => {
      ride = { t: 0, dur: TV ? 9 : 8, pts, to, wob: 0 };
      E.fog(60, 170);
      pls.forEach((p, i) => {
        p.busy = { k: 'boat', i };
        anim(p, 'sit');
        hint(p, '');
      });
      lavi.inside = false;
      E.camOv(null);
      setTimeout(() => E.fade(false), 150);
      say(to === 'sunset' ? 'Sailing to Sunset Isle… ⛵' : 'Sailing home to Lavi Island… ⛵', 3200, '#7cc3ee');
    }, 420);
  }
  function rideTick(dt) {
    const r = ride;
    r.t += dt;
    const u = Math.min(1, r.t / r.dur),
      e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const [x, z] = bez(r.pts, e),
      [x2, z2] = bez(r.pts, Math.min(1, e + 0.01));
    boat.position.set(x, BOAT_Y + Math.sin(r.t * 2.2) * 0.05, z);
    if (Math.hypot(x2 - x, z2 - z) > 1e-4) boat.rotation.y = Math.atan2(x2 - x, z2 - z);
    boat.rotation.z = Math.sin(r.t * 1.7) * 0.04;
    boat.rotation.x = Math.sin(r.t * 2.2 + 1) * 0.025;
    if (boat.userData.flag) boat.userData.flag.rotation.y = Math.sin(r.t * 7) * 0.3;
    [...P.values()].forEach((p, i) => {
      const [sx, sz] = seat(i);
      p.x = sx;
      p.z = sz;
      p.y = boat.position.y + 0.52 * BS - 0.26;
      p.ry = boat.rotation.y;
      p.p.root.position.set(sx, p.y, sz);
      p.p.root.rotation.set(0, p.ry, 0);
    });
    const f = fwd();
    lavi.x = boat.position.x + f[0] * 1.25 * BS;
    lavi.z = boat.position.z + f[1] * 1.25 * BS;
    const lm = E.laviM();
    if (lm) {
      lm.position.set(lavi.x, boat.position.y + 0.3 * BS, lavi.z);
    }
    const side = [f[1], -f[0]];
    E.camOv({
      p: [x - f[0] * (TV ? 7.6 : 6.2) + side[0] * 2.2, TV ? 3.1 : 2.6, z - f[1] * (TV ? 7.6 : 6.2) + side[1] * 2.2],
      t: [x + f[0] * 7, 0.9, z + f[1] * 7],
    });
    if (r.t > r.dur * 0.2 && r.t < r.dur * 0.2 + dt)
      say(r.to === 'sunset' ? 'Look, Sunset Isle! 🌴' : 'Home is just ahead 🏡', 2400, '#ffd447');
    if (u >= 1) {
      ride = null;
      E.fade(true);
      setTimeout(() => {
        atHome = r.to === 'home';
        moor();
        const m = atHome ? HOME : AWAY;
        const pls = [...P.values()];
        const f2 = [Math.sin(m.ry), Math.cos(m.ry)];
        pls.forEach((p, i) => {
          p.busy = null;
          p.x = m.sx - f2[0] * (0.4 + i * 0.9);
          p.z = m.sz - f2[1] * (0.4 + i * 0.9);
          p.y = E.groundY(p.x, p.z);
          p.ry = m.ry + Math.PI;
          anim(p, 'idle');
        });
        lavi.x = m.sx - f2[0] * 1.9;
        lavi.z = m.sz - f2[1] * 1.9;
        E.camOv(null);
        E.fog(34, 80);
        E.camCut(m.sx, m.sz);
        setTimeout(() => E.fade(false), 140);
        say(atHome ? 'Home on Lavi Island 🏡' : 'Welcome to Sunset Isle! 🌴 Walk up to the waterfall', 3400, '#42c99a');
      }, 380);
    }
  }
  /* the cave */
  const MOUTH = SUN.mouth,
    EXIT = SUN.exit;
  function cave(v) {
    const pls = [...P.values()];
    if (pls.some(p => p.busy)) {
      say('Wait until everyone is free', 1600);
      return;
    }
    E.fade(true);
    sfx('pick');
    setTimeout(() => {
      pls.forEach((p, i) => {
        if (v) {
          p.x = CX - 0.5 + i * 1.0;
          p.z = CZ + CAVE_R * 0.82 - 1.5;
          p.ry = Math.PI;
        } else {
          p.x = MOUTH[0] - 0.5 + i * 1.0;
          p.z = MOUTH[1] + 0.7;
          p.ry = 0;
        }
        p.y = E.groundY(p.x, p.z);
        anim(p, 'idle');
      });
      lavi.x = v ? CX + 1.2 : MOUTH[0] + 1.3;
      lavi.z = v ? CZ + CAVE_R * 0.82 - 1.3 : MOUTH[1] + 1.0;
      E.camCut(v ? CX : MOUTH[0], v ? CZ + 1.5 : MOUTH[1] + 0.6);
      setTimeout(() => E.fade(false), 120);
      if (v)
        say(api.caveNew() ? 'The waterfall cave ✨ Crystals glow in here' : 'The waterfall cave ✨', 3000, '#b98be0');
    }, 380);
  }
  api.caveNew = () => {
    const S = st(),
      d = E.day();
    return !(S.chest || {})[d] || gemsLeft(S, d) > 0;
  };
  function gemsLeft(S, d) {
    const taken = (S.gems || {})[d] || [];
    return SUN.crystals.length - taken.length;
  }
  /* the hot spring */
  function soak(pl) {
    const sx = SX + SPRING[0],
      sz = SZ + SPRING[1],
      r = SPRING[2] * 0.5;
    const used = [...P.values()]
      .filter(q => q !== pl && q.busy && q.busy.s && q.busy.s[3] === 'spring')
      .map(q => Math.atan2(q.z - sz, q.x - sx));
    let a = Math.atan2(pl.z - sz, pl.x - sx);
    for (const u of used) if (Math.abs(Math.atan2(Math.sin(a - u), Math.cos(a - u))) < 0.9) a = u + 1.4;
    const x = sx + Math.cos(a) * r,
      z = sz + Math.sin(a) * r;
    E.sitDown(pl, [x, z, Math.atan2(x - sx, z - sz), 'spring', -0.02]);
    send(pl, { k: 'soak' });
    setTimeout(() => {
      say(`${pl.name} is soaking in the hot spring… ahh ♨️`, 2600, '#7fd8d0');
      E.hearts();
    }, 900);
  }
  /* what A does over here */
  api.acts = pl => {
    if (ride) return { k: 'none', txt: '' };
    const w = where(pl.x),
      S = st(),
      d = E.day();
    if (w === 'home') {
      if (dd(pl, HOME.sx, HOME.sz) < 1.4 && atHome) return { k: 'isl', a: 'sail', txt: 'Sail to Sunset Isle ⛵' };
      return null;
    }
    if (w === 'cave') {
      if (dd(pl, EXIT[0], EXIT[1]) < 1.2) return { k: 'isl', a: 'caveout', txt: 'Go out' };
      const C = SUN.chest;
      if (dd(pl, C.x, C.z + 0.5) < 1.1)
        return (S.chest || {})[d]
          ? { k: 'none', txt: 'Opened today' }
          : { k: 'isl', a: 'chest', txt: 'Open the chest' };
      const taken = (S.gems || {})[d] || [];
      for (let i = 0; i < SUN.crystals.length; i++) {
        const c = SUN.crystals[i];
        if (dd(pl, c.x, c.z) < 1.25)
          return taken.includes(i)
            ? { k: 'none', txt: 'More tomorrow' }
            : { k: 'isl', a: 'gem', i, txt: 'Pick a crystal' };
      }
      return null;
    }
    // Sunset Isle
    if (dd(pl, AWAY.sx, AWAY.sz) < 1.6 && !atHome) return { k: 'isl', a: 'sail', txt: 'Sail home ⛵' };
    if (dd(pl, MOUTH[0], MOUTH[1]) < 1.15) return { k: 'isl', a: 'cavein', txt: 'Go in the cave' };
    if (dd(pl, SX + SPRING[0], SZ + SPRING[1]) < SPRING[2] + 0.85)
      return { k: 'isl', a: 'soak', txt: 'Soak in the hot spring' };
    if (done('juice')) {
      const J = E.XB.SITES.juice;
      if (dd(pl, J[0], J[1] + 0.75) < 0.7) return { k: 'isl', a: 'juice', txt: 'Have a juice 🥭' };
      for (let i = 0; i < 3; i++) {
        const sx = J[0] - 0.7 + i * 0.7,
          sz = J[1] + 0.95;
        if (dd(pl, sx, sz) < 0.55) return { k: 'sit', s: [sx, sz, Math.PI, 'bench', 0.12], txt: 'Sit' };
      }
    }
    if (done('hut')) {
      const H = E.XB.SITES.hut;
      if (dd(pl, H[0], H[1] + 1.9) < 0.8)
        return { k: 'sit', s: [H[0] + 0.55, H[1] + 1.5, 0, 'bench', 0.3], txt: 'Sit on the porch' };
      if (dd(pl, H[0] + 2.05, H[1]) < 0.9)
        return { k: 'sit', s: [H[0] + 2.05, H[1], -Math.PI / 2, 'bench', 0.35], txt: 'Rest in the hammock' };
    }
    if (done('lookout')) {
      const Lo = E.XB.SITES.lookout;
      if (dd(pl, Lo[0], Lo[1]) < 1.3) return { k: 'isl', a: 'view', txt: 'Look out to sea 🔭' };
    }
    return null;
  };
  api.act = (pl, n) => {
    const S = st(),
      d = E.day();
    if (n.a === 'sail') return sail(pl);
    if (n.a === 'cavein') return cave(true);
    if (n.a === 'caveout') return cave(false);
    if (n.a === 'soak') return soak(pl);
    if (n.a === 'chest') {
      const C = SUN.chest;
      const N = R.chestFor(d).n;
      send(pl, { k: 'chest' });
      C.open = 0;
      sfx('buy');
      anim(pl, 'cheer', {});
      pl.cheerT = 1.6;
      E.zoomOn(pl, 2600);
      say(`${pl.name} opened the treasure chest: <b>+${N} tokens</b>! 💰`, 3200, '#ffd447');
      E.sparkle(C.x, C.z);
      return;
    }
    if (n.a === 'gem') {
      if (E.bagFull()) return;
      const id = R.gemsFor(d, SUN.crystals.length)[n.i];
      const G = R.byId(R.GEMS, id);
      const fresh = !(S.book.gem || {})[id];
      send(pl, { k: 'catch', t: 'gem', it: id, gi: n.i });
      anim(pl, 'cheer', {});
      pl.cheerT = 1.4;
      sfx('catch');
      E.holdUp(pl, G[3], 'gem');
      E.zoomOn(pl, 2400);
      E.catchCard(pl, { t: 'gem', id }, fresh ? '<em>NEW!</em> Into the basket' : 'Into the basket');
      return;
    }
    if (n.a === 'juice') {
      send(pl, { k: 'juice' });
      anim(pl, 'cheer', {});
      pl.cheerT = 1.4;
      sfx('pick');
      const J = ['mango 🥭', 'pineapple 🍍', 'strawberry 🍓', 'coconut 🥥', 'watermelon 🍉'];
      say(`${pl.name} had a ${J[Math.floor(Math.random() * J.length)]} juice!`, 2400, '#ff8a5c');
      E.sparkle(pl.x, pl.z);
      return;
    }
    if (n.a === 'view') {
      const Lo = E.XB.SITES.lookout,
        y = hAt(Lo[0], Lo[1]);
      pl.busy = { k: 'isview', t: 0 };
      anim(pl, 'idle');
      E.camOv({ p: [Lo[0] + 3, y + 4.2, Lo[1] + 3.5], t: [40, 0, 8] });
      E.fog(120, 360);
      say('You can see Lavi Island from up here! 🏝️', 3600, '#7cc3ee');
      hint(pl, '');
      return;
    }
  };
  /* each day: shells on the beach, crystals, the chest, the hill rocks */
  const shellSpots = [];
  for (let i = 0; i < 30; i++) {
    const a = ((i + 0.4) / 30) * 6.283;
    for (const k of [0.9, 0.88, 0.92]) {
      const x = SX + Math.cos(a) * 22 * k,
        z = SZ + Math.sin(a) * 16 * k;
      if (hAt(x, z) > -0.15 && hAt(x, z) < 0.3 && Math.hypot(x - AWAY.x, z - AWAY.z) > 3) {
        shellSpots.push([x, z]);
        break;
      }
    }
  }
  let sDay = '',
    blocked = null;
  const BLK = [
    [SUN.block[0] - 0.1, SUN.block[1] - 0.55, 0.45],
    [SUN.block[0] + 0.1, SUN.block[1], 0.45],
    [SUN.block[0] - 0.1, SUN.block[1] + 0.55, 0.45],
  ];
  api.sync = (S, d) => {
    if (sDay !== d) {
      sDay = d;
      const taken = S.shells[d] || [];
      for (const s of R.shellsFor2(d, shellSpots))
        if (!taken.includes(1000 + s.i))
          E.addPick('shell', s.id, shellSpots[s.i][0], shellSpots[s.i][1], { si: 1000 + s.i });
    }
    const tk = (S.gems || {})[d] || [];
    SUN.crystals.forEach((c, i) => {
      const on = !tk.includes(i);
      c.g.scale.setScalar(on ? 1 : 0.55);
      c.m.opacity = on ? 0.92 : 0.45;
    });
    const op = !!(S.chest || {})[d];
    SUN.chest.coins.visible = op;
    SUN.chest.lid.rotation.x = op ? -1.9 : 0;
    const bl = !R.projOf(S, 'steps').done;
    if (bl !== blocked) {
      blocked = bl;
      SUN.blockG.visible = bl;
      for (const c of BLK) {
        const i = E.SOLID.findIndex(q => q[0] === c[0] && q[1] === c[1]);
        if (bl && i < 0) E.SOLID.push(c);
        if (!bl && i >= 0) E.SOLID.splice(i, 1);
      }
    }
  };
  /* bugs over here */
  const ZONES = [
      [SX - 8, SZ + 6, 3.5],
      [SX - 2, SZ + 5, 3],
      [SX + 6, SZ + 4, 3.5],
      [SX - 12, SZ - 3, 3],
      [SX + 12, SZ - 6, 3],
      [SX - 2, SZ - 9, 3],
    ],
    BEACH = [
      [SX + 14, SZ + 9, 2.4],
      [SX - 15, SZ + 10, 2.4],
      [SX + 17, SZ - 7, 2.2],
    ];
  api.bugPick = (L, B0) => {
    const w = api.where();
    if (w === 'cave') return null;
    if (w === 'home') {
      const H = L.filter(b => !b[6]);
      return H.length ? { B: H[Math.floor(Math.random() * H.length)] } : null;
    }
    const S2 = L.filter(b => b[6] === 'S' || /^(bfy|bfw|bee|lady|cricket|moth|dragon)$/.test(b[0]));
    if (!S2.length) return null;
    const B = S2[Math.floor(Math.random() * S2.length)];
    const Z = B[0] === 'hermit' ? BEACH : ZONES;
    return { B, zone: Z[Math.floor(Math.random() * Z.length)] };
  };
  api.busyRide = () => !!ride;
  api.tick = (dt, t) => {
    if (ride) rideTick(dt);
    else {
      boat.position.y = BOAT_Y + Math.sin(t / 700) * 0.04;
      boat.rotation.z = Math.sin(t / 900) * 0.03;
      if (boat.userData.flag) boat.userData.flag.rotation.y = Math.sin(t / 160) * 0.25;
    }
    const C = SUN.chest;
    if (C.open != null) {
      C.open += dt;
      C.lid.rotation.x = -1.9 * Math.min(1, C.open / 0.6);
      C.coins.visible = C.open > 0.3;
      if (C.open > 0.6) C.open = null;
    }
    for (const p of P.values())
      if (p.busy && p.busy.k === 'isview') {
        p.busy.t += dt;
        if (p.busy.t > 6.5) {
          p.busy = null;
          E.camOv(null);
          E.fog(34, 80);
        }
      }
  };
  api.jump = w => {
    // test hook: put everyone straight on Sunset Isle (or home / in the cave)
    const pls = [...P.values()];
    atHome = w === 'home';
    moor();
    const m = w === 'cave' ? { sx: CX, sz: CZ + 3, ry: Math.PI } : atHome ? HOME : AWAY;
    pls.forEach((p, i) => {
      p.busy = null;
      p.x = m.sx + i;
      p.z = m.sz - 1.2;
      p.y = E.groundY(p.x, p.z);
    });
    lavi.x = m.sx + 1.5;
    lavi.z = m.sz - 1.6;
    E.camCut(m.sx, m.sz);
  };
  api.sailNow = () => {
    const p = [...P.values()][0];
    if (p) sail(p);
  };
  api.boat = boat;
  api.HOME = HOME;
  api.AWAY = AWAY;
  api.gemsLeft = () => gemsLeft(st(), E.day());
  return api;
}
