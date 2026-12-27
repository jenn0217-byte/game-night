V.draw = function (c, S, X) {
  if (!V.on || dead) return false;
  if (!X.tvk && K.pf && !V.pfP) V.prefetch();
  if (!X.tvk) V.kSeen = performance.now();
  if (K.turn && !X.tvk && X.G && !X.G.__kvGo) {
    if (X.G.intro > 0 && turnCard(X.G)) {
      X.G.intro = Math.max(X.G.intro, 2.5);
      if (!V.ok) V.boot();
      if (TC && (!V.ok || (TC.fr = (TC.fr || 0) + 1) < 3))
        return true; /* the card shows at once and covers the race; the 3D world is built behind it (no flat 2D picture is made meanwhile) */
    } else {
      X.G.__kvGo = 1;
      closeTurn();
    }
  }
  if (!V.ok) {
    V.boot();
    return false;
  }
  if (V.PQ.length) V.PQ.shift()();
  if (K.pc && X.G && X.G.__kvGo) window.race3dShownAt = performance.now();
  if (!A1) setupTmp();
  const G = X.G,
    d = G.me,
    VW = X.VW,
    VH = X.VH,
    Z = X.Z,
    t = X.t,
    dt = X.dt,
    SEG = X.SEG;
  const t0 = performance.now();
  try {
    if (!W || W.key !== trackKey(G)) buildWorld(G, X);
    const TR = W.TR;
    // my kart
    const pz = d.z + X.PZ,
      myX = d.x;
    const st = (G.__kv = G.__kv || {
      h: null,
      sx: 0,
      fov: 0,
      bump: 0,
      drift: 0,
      lastPl: G.place,
      mood: '',
      moodT: 0,
      hopB: 0,
    });
    // mood: cheer on a place gained / boost, a jolt on a hit
    if (G.place < st.lastPl && !(G.cd > 0)) {
      st.mood = 'cheer';
      st.moodT = t;
    }
    st.lastPl = G.place;
    if (d.spin > 0 && st.mood !== 'hit') {
      st.mood = 'hit';
      st.moodT = t;
    }
    if (d.hopBig > 0 && st.mood !== 'cheer' && t - st.moodT > 1.2) {
      st.mood = 'cheer';
      st.moodT = t;
    }
    if (G.fin) {
      if (G.place <= 3) {
        st.mood = 'cheer';
        st.moodT = t;
      }
    } else if (t - st.moodT > 1.6) st.mood = '';
    // rivals
    const cpuL = G.cpu;
    /*
     * each TV screen runs its own race with its own rivals: give each screen its own rival rigs
     * (one shared set was rebuilt every frame with 2+ screens = 10 fps)
     */
    const VPRE = X.tvk ? (X.meId || '') + ':' : '';
    V._pre = VPRE;
    const nowV = performance.now();
    (V.vseen = V.vseen || new Map()).set(VPRE, nowV);
    let NV = 0;
    for (const [k, tt] of V.vseen)
      if (nowV - tt < 1000) NV++;
      else V.vseen.delete(k);
    V.nv = NV; /* how many TV screens are racing */
    const live = new Set();
    const myCh = X.charOf(null),
      myVeh = X.vehOf(null);
    const myVc = K.fin ? (X.vcol ? X.vcol() : null) : null;
    const myPaint = X.paintOf ? X.paintOf() : '';
    const me = racerRig(
      'me:' + X.meId,
      myVeh,
      myCh,
      (myVc && myVc.c) || X.myCol,
      X.charKey(null),
      '#5A3A22',
      myVc && myVc.f,
      myPaint,
    );
    live.add('me:' + X.meId);
    V._meKey = 'me:' + X.meId;
    if (me.person) {
      me.person.root.visible = true;
      me.lite.visible = false;
    } else me.lite.visible = true;
    const driftDir = d.drift ? d.drift.dir : 0;
    st.drift = lerp(st.drift, driftDir, 1 - Math.exp(-dt * 6));
    const myYaw = clamp((d.steer || 0) * 0.12 + st.drift * 0.42, -0.6, 0.6);
    const hopH = X.hopH(d) * (K.jumps && d.hopBig ? K.air : 1);
    placeRacer(
      me,
      X,
      TR,
      pz,
      myX,
      {
        lean: d.lean || 0,
        steer: d.steer || 0,
        yaw: myYaw,
        spinA: d.spin > 0 ? d.spinA || 0 : 0,
        hop: hopH,
        sq: d.sq,
        inv: d.inv > 0,
        v: (d.v / X.MAX) * 24,
        mood: st.mood,
        face:
          d.spin > 0
            ? 'hit'
            : G.fin
              ? G.place <= 3
                ? 'win'
                : ''
              : d.boost > 0 || d.mush > 0
                ? 'boost'
                : d.drift
                  ? 'drift'
                  : '',
        boost: d.boost > 0,
        trick: d.hopBig && d.hop > 0 && d.hop0 ? 1 - d.hop / d.hop0 : -1,
      },
      t,
      dt,
    );
    if (st.itPrev && !d.item && !(d.roul > 0) && !G.fin) me.throwT = t;
    st.itPrev = d.item && !(d.roul > 0) ? d.item : null;
    const myPos = A1.p.clone(),
      myH = A1.h,
      myB = A1.b;
    me.grp.visible = true;
    for (const C of cpuL) {
      if (C.hide) continue;
      const id = VPRE + 'c' + C.nid + (C.rem ? 'r' + C.hj : '');
      const R = racerRig(id, X.vehOf(C), X.charOf(C), C.col, X.charKey(C), C.hair);
      live.add(id);
      const yawC = clamp(
        (C.lean || 0) * 0.1 +
          (Math.abs(G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N].curve) >= 3
            ? Math.sign(G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N].curve) * 0.3
            : 0),
        -0.6,
        0.6,
      );
      placeRacer(
        R,
        X,
        TR,
        C.z,
        C.x,
        {
          lean: C.lean || 0,
          steer: C.lean || 0,
          yaw: yawC,
          spinA: C.spinA || 0,
          hop: 0,
          inv: C.inv > 0,
          shr: C.shr > 0,
          gh: C.gh,
          v: ((C.v || 0) / X.MAX) * 24,
          mood: C.spin > 0 ? 'hit' : '',
          face: C.spin > 0 || C.spinA ? 'hit' : C.bo > 0 ? 'boost' : '',
        },
        t,
        dt,
      );
      {
        const LEN = G.LEN,
          dz = ((((C.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2;
        if (dz < -600 && dz > -4200 && Math.abs(C.x - d.x) < 1.6 && t - (st.lookT || -9) > 5 && !(G.cd > 0) && !G.fin) {
          st.lookT = t;
          st.lookDir = C.x < d.x ? 1 : -1;
        }
      }
      R.lastPos = A1.p.clone();
      R.name = C.name;
      R.colr = C.col;
      R.rem = !!C.rem;
    }
    for (const [id, R] of RIG) if (!live.has(id)) R.grp.visible = false;
    if (!X.tvk && !(G.cd > 0) && !G.fin) {
      const pb = (st.pb = st.pb || {}),
        LEN = G.LEN;
      for (const C of cpuL) {
        if (C.hide) continue;
        const dz = ((((C.z - d.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2,
          sg = dz > 0 ? 1 : -1,
          k = C.nid;
        if (Math.abs(dz) < 1500 && Math.abs(C.x - d.x) < 1.2 && pb[k] && pb[k] !== sg && t - (st.wT || 0) > 0.7) {
          st.wT = t;
          whoosh(sg < 0);
        }
        pb[k] = Math.abs(dz) < 2500 ? sg : 0;
      }
    }
    // level of detail: full 3D drivers for me and the 3 closest rivals within 24 m, a simple stand-in for the rest
    {
      const near = [];
      for (const [id, R] of RIG)
        if (live.has(id) && id !== 'me:' + X.meId && R.lastPos) near.push([R.lastPos.distanceTo(myPos), R]);
      near.sort((a, b) => a[0] - b[0]);
      near.forEach(([dd, R], k) => {
        const full =
          dd < (X.tvk ? (NV > 1 ? K.lodD2 : 24) : 16) &&
          k < (X.tvk ? (NV > 2 ? K.lodT3 : NV > 1 ? K.lodT2 : K.lodT) : K.lodP) &&
          !!R.person;
        /* split screen: fewer full drivers per screen */ if (R.person) R.person.root.visible = full;
        if (full) R.fullT = nowV;
        if (R.lite) R.lite.visible = !full;
      });
      for (const [id, R] of RIG)
        if (/^me:/.test(id) && R.person) {
          R.person.root.visible = true;
          if (id === 'me:' + X.meId) R.fullT = nowV;
          if (R.lite) R.lite.visible = false;
        }
    } /* your own driver is always the full 3D one (2 players: the other view's LOD pass could leave it as the stand-in) */
    // items on the road
    poolHideAll();
    const cnt = {};
    const put = (k, z, x, fy, spin) => {
      const n = (cnt[k] = cnt[k] || 0);
      cnt[k]++;
      const o = poolGet(k, n);
      at(TR, SEG, z, x, A2, (fy || 0) * 2.4);
      o.position.copy(A2.p);
      o.rotation.set(0, A2.h + (spin || 0), 0);
      o.scale.setScalar(1);
      o.visible = true;
      return o;
    };
    for (const h of G.haz)
      put(h.k === 'mush' ? 'mush' : 'banana', h.z, h.x, h.fly > 0 ? Math.sin(Math.PI * (1 - h.fly / h.fly0)) : 0, 0);
    for (const p of G.shells) put(p.k === 'red' ? 'red' : 'shell', p.z, p.x, 0, t * 9);
    // trailing item behind my kart
    if (d.item && d.roul <= 0 && X.trail(d.item) && !G.fin) {
      const k = /^mush/.test(d.item)
        ? 'mush'
        : d.item === 'red'
          ? 'red'
          : d.item === 'banana'
            ? 'banana'
            : d.item === 'shell'
              ? 'shell'
              : 'star';
      const o = put(k, pz - SEG * 3.0, myX, 0, 0);
      o.position.y += 0.02;
      o.scale.setScalar(0.48);
      o.userData.trail = 1;
    }
    // boxes + coins
    {
      const M = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        s = new T.Vector3(),
        p = new T.Vector3();
      const fx = Math.sin(myH),
        fz = Math.cos(myH),
        behind = P => {
          const dx = P.x - myPos.x,
            dz = P.z - myPos.z;
          return dx * fx + dz * fz < -1.2 && dx * dx + dz * dz < 64;
        };
      if (W.boxM) W.boxM.emissiveIntensity = (K.boxR ? 0.45 : 0.2) + Math.sin(t * 3) * 0.08;
      W.boxL.forEach((B, n) => {
        const on = G.t > B.b.gone && !behind(B.p);
        if (K.pop) {
          const gone = !(G.t > B.b.gone);
          if (gone && B.was === 0 && B.p.distanceToSquared(myPos) < 400) {
            const RB = ['#FF5F8F', '#FFD24A', '#3DD68C', '#3FA9FF', '#A66BFF', '#FFFFFF'];
            for (let j = 0; j < 36; j++) {
              const a = Math.random() * TAU,
                u = 0.5 + Math.random();
              emit(
                G,
                tv3(B.p.x, B.p.y, B.p.z),
                tv3(Math.cos(a) * 4 * u, 1 + Math.random() * 4, Math.sin(a) * 4 * u),
                CC(RB[j % RB.length]),
                0.18 + Math.random() * 0.12,
                0.6,
                'spark',
              );
            }
            emit(
              G,
              tv3(B.p.x, B.p.y, B.p.z),
              tv3(0, 0, 0),
              CC('#FFFFFF').clone().multiplyScalar(0.6),
              1.1,
              0.15,
              'glow',
            );
          }
          B.was = gone ? 1 : 0;
        }
        e.set(0.5 + Math.sin(t * 1.3 + n) * 0.2, t * 1.6 + n, 0.3);
        q.setFromEuler(e);
        const k = on ? 1 + Math.sin(t * 4 + n) * 0.04 : 0;
        s.set(k, k, k);
        if (W.boxQ) {
          const q2 = new T.Quaternion().setFromEuler(new T.Euler(0, -t * 2.2 - n, 0));
          const p2 = B.p.clone();
          p2.y += Math.sin(t * 2.4 + n) * 0.12;
          W.boxQ.setMatrixAt(n, new T.Matrix4().compose(p2, q2, new T.Vector3(k, k, k)));
          if (n === W.boxL.length - 1) W.boxQ.instanceMatrix.needsUpdate = true;
        }
        p.copy(B.p);
        p.y += Math.sin(t * 2.4 + n) * 0.12;
        M.compose(p, q, s);
        W.boxes.setMatrixAt(n, M);
      });
      W.boxes.instanceMatrix.needsUpdate = true;
      W.coinL.forEach((C, n) => {
        const on = !d.got.has(C.c.id) && !behind(C.p);
        if (K.pop) {
          const got = d.got.has(C.c.id);
          if (got && C.was === 0) {
            for (let j = 0; j < 22; j++) {
              const a = Math.random() * TAU,
                u = Math.random();
              emit(
                G,
                tv3(C.p.x, C.p.y, C.p.z),
                tv3(Math.cos(a) * 3 * u, 1.5 + Math.random() * 3, Math.sin(a) * 3 * u),
                CC(j % 3 ? '#FFD84A' : '#FFFFFF'),
                0.14 + Math.random() * 0.1,
                0.45,
                'glit',
              );
            }
            emit(
              G,
              tv3(C.p.x, C.p.y, C.p.z),
              tv3(0, 0.5, 0),
              CC('#FFC83A').clone().multiplyScalar(0.7),
              0.9,
              0.18,
              'glow',
            );
          }
          C.was = got ? 1 : 0;
          if (on && Math.random() < dt * 1.2 && C.p.distanceToSquared(myPos) < 900)
            emit(
              G,
              tv3(C.p.x + (Math.random() - 0.5) * 0.3, C.p.y + 0.15, C.p.z),
              tv3(0, 0.3, 0),
              CC('#FFFFFF'),
              0.16,
              0.35,
              'glit',
            );
        }
        e.set(0, t * 4 + n * 1.1, 0);
        q.setFromEuler(e);
        const k = on ? K.coinS : 0;
        s.set(k, k, k);
        M.compose(C.p, q, s);
        W.coins.setMatrixAt(n, M);
      });
      W.coins.instanceMatrix.needsUpdate = true;
    }
    // particles: drift sparks (3 levels), boost flames, dust, star glitter
    stepParts(G, dt);
    const back = vTmp.set(-Math.sin(myH + myYaw), 0, -Math.cos(myH + myYaw)),
      right = vTmp2.set(-Math.cos(myH + myYaw), 0, Math.sin(myH + myYaw));
    const wheelPos = (sx, bz) =>
      tv3(
        myPos.x + right.x * sx * 0.62 + back.x * bz,
        myPos.y + 0.12 + hopH * 0.9,
        myPos.z + right.z * sx * 0.62 + back.z * bz,
      );
    const pct = d.v / X.MAX,
      off = Math.abs(d.x) > 1.02;
    if (d.drift && !G.fin) {
      const tt = d.drift.t;
      let lv = null;
      for (const s of SPK) if (tt >= s[0]) lv = s;
      const big = K.fx3 ? 1.6 : 1,
        n = Math.ceil(dt * (lv ? 160 : 40) * big);
      st.dLv = lv ? SPK.indexOf(lv) + 1 : 0;
      for (let i = 0; i < n; i++)
        for (const sx of [-1, 1]) {
          const p = wheelPos(sx, 0.55);
          const v = tv3(
            back.x * 2 + (Math.random() - 0.5) * 3 + right.x * sx * 1.5,
            1 + Math.random() * 2.5,
            back.z * 2 + (Math.random() - 0.5) * 3 + right.z * sx * 1.5,
          );
          emit(
            G,
            p,
            v,
            lv ? CC(Math.random() < 0.6 ? lv[1] : lv[2]) : CC('#C8CCD8'),
            (lv ? 0.16 + Math.random() * 0.12 : 0.1) * (K.fx3 ? 1.35 : 1),
            lv ? 0.36 : 0.25,
            'spark',
          );
        }
      if (K.fx3) {
        for (const sx of [-1, 1]) {
          const p = wheelPos(sx, 0.6);
          p.y += 0.05;
          emit(
            G,
            p,
            tv3(0, 0, 0),
            lv ? CC(lv[1]).clone().multiplyScalar(0.75) : CC('#5C6378'),
            lv ? 0.34 + Math.random() * 0.1 : 0.16,
            0.05,
            'glow',
          );
        }
        if (Math.random() < dt * 26)
          for (const sx of [-1, 1]) {
            const p = wheelPos(sx, 0.8);
            p.y -= 0.05;
            emit(
              G,
              p,
              tv3(back.x * 1.2 + right.x * sx * 0.8, 0.7, back.z * 1.2 + right.z * sx * 0.8),
              0,
              0.75,
              1.0,
              'dust',
            );
          }
      }
    } else if (K.fx3 && st.dLv && !G.fin) {
      const lv = SPK[st.dLv - 1];
      for (let i = 0; i < 40; i++) {
        const sx = i % 2 ? 1 : -1,
          p = wheelPos(sx, 0.6),
          a = Math.random() * TAU;
        emit(
          G,
          p,
          tv3(Math.cos(a) * 3 + back.x * 2, 1 + Math.random() * 3, Math.sin(a) * 3 + back.z * 2),
          CC(i % 3 ? lv[1] : lv[2]),
          0.3,
          0.45,
          'spark',
        );
      }
      st.dLv = 0;
    }
    if (d.boost > 0 && !G.fin && !(d.spin > 0)) {
      const fb = K.fx3 ? 1.3 : 1;
      for (let i = 0; i < Math.ceil(dt * 140 * fb); i++)
        for (const sx of [-0.2, 0.2]) {
          const p = wheelPos(sx, 0.95);
          p.y += 0.25;
          const v = tv3(back.x * (4 + Math.random() * 3), 0.4 + Math.random(), back.z * (4 + Math.random() * 3));
          if (K.flame2) {
            if (i % 3) continue;
            p.y -= 0.12;
            emit(G, p, v, CC(['#FF5F3C', '#FF9A2A', '#FFBE3D'][i % 3]), 0.1 + Math.random() * 0.07, 0.18, 'flame');
            continue;
          }
          emit(
            G,
            p,
            v,
            CC(['#FF5F3C', '#FFBE3D', '#FFF2B0', '#7FD8FF'][i % (K.fx3 ? 4 : 3)]),
            (0.32 + Math.random() * 0.2) * (K.fx3 ? 1.15 : 1),
            K.fx3 ? 0.26 : 0.22,
            'flame',
          );
        }
      if (K.fx3 && !K.flame2)
        for (const sx of [-0.2, 0.2]) {
          const p = wheelPos(sx, 0.98);
          p.y += 0.27;
          emit(G, p, tv3(0, 0, 0), CC('#FF7A20').clone().multiplyScalar(0.6), 0.3, 0.05, 'glow');
        }
    }
    if (pct > 0.1 && !G.fin) {
      const n = Math.random() < dt * (off ? 40 : 10) ? 1 : 0;
      for (let i = 0; i < n; i++)
        for (const sx of [-1, 1]) {
          const p = wheelPos(sx, 0.7);
          p.y -= 0.08;
          emit(G, p, tv3(back.x * 2 + right.x * sx, 0.5, back.z * 2 + right.z * sx), off ? 1 : 0, 0.5, 0.7, 'dust');
        }
    }
    if (K.walls && Math.abs(d.x) > 1.2 && pct > 0.3 && !G.fin) {
      const sx = Math.sign(d.x);
      for (let i = 0; i < Math.ceil(dt * 90); i++) {
        const p = wheelPos(sx, 0.3 + Math.random() * 0.6);
        p.addScaledVector(right, sx * 0.25);
        emit(
          G,
          p,
          tv3(
            back.x * 5 + right.x * -sx * 1.5 + (Math.random() - 0.5),
            1 + Math.random() * 2.5,
            back.z * 5 + right.z * -sx * 1.5 + (Math.random() - 0.5),
          ),
          CC(Math.random() < 0.5 ? '#FFD45A' : '#FF8A2A'),
          0.13 + Math.random() * 0.08,
          0.32,
          'spark',
        );
      }
    } /* sparks when scraping the wall */
    if (d.inv > 0 && Math.random() < dt * 40) {
      const p = tv3(
        myPos.x + (Math.random() - 0.5) * 1.6,
        myPos.y + 0.4 + Math.random() * 1.4,
        myPos.z + (Math.random() - 0.5) * 1.6,
      );
      emit(
        G,
        p,
        tv3(0, 1.2, 0),
        CC(['#FFE36B', '#FFFFFF', '#FF9AE0', '#9BE8FF'][Math.floor(Math.random() * 4)]),
        0.22,
        0.5,
        'glit',
      );
    }
    // rival drift sparks on hard corners
    for (const C of cpuL) {
      if (C.hide || C.spinA) continue;
      const R = RIG.get(VPRE + 'c' + C.nid + (C.rem ? 'r' + C.hj : ''));
      if (!R || !R.lastPos) continue;
      const sg = G.segs[Math.floor((((C.z % G.LEN) + G.LEN) % G.LEN) / SEG) % G.N];
      if (Math.abs(sg.curve) < 3 || R.lastPos.distanceTo(myPos) > 40) continue;
      if (Math.random() < dt * 30)
        emit(
          G,
          tv3(R.lastPos.x, R.lastPos.y + 0.15, R.lastPos.z),
          tv3((Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2),
          CC(C.wob > 3 ? '#FFAE3D' : '#4FB8FF'),
          0.14,
          0.28,
          'spark',
        );
    }
    if ((d.coins || 0) > (st.coins0 == null ? (st.coins0 = d.coins || 0) : st.coins0)) {
      for (let i = 0; i < 14; i++)
        emit(
          G,
          tv3(
            myPos.x + (Math.random() - 0.5) * 0.8,
            myPos.y + 0.9 + Math.random() * 0.6,
            myPos.z + (Math.random() - 0.5) * 0.8,
          ),
          tv3((Math.random() - 0.5) * 3, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 3),
          CC(i % 2 ? '#FFD24A' : '#FFF2B0'),
          0.2,
          0.5,
          'glit',
        );
    }
    st.coins0 = d.coins || 0;
    try {
      if (window.KartTrackKit)
        KartTrackKit.fx(G, { emit, tv3, CC, at, TR, SEG, A: A2, pos: myPos, back, right, t, dt, st });
    } catch (e) {
      if (!V.ktE) {
        V.ktE = 1;
        console.warn('ktrk fx', e);
      }
    }
    drawParts(G);
    if (W.lights) {
      const cd = G.cd || 0,
        go = !(cd > 0) && G.t - (st.goT == null ? (st.goT = cd > 0 ? null : G.t) : st.goT) < 1.6;
      if (cd > 0) st.goT = null;
      const n = G.intro > 0 ? 0 : cd > 2 ? 1 : cd > 1 ? 2 : cd > 0 ? 3 : 0;
      W.lights.forEach((m, k) => {
        const on = go || k < n;
        m.color.set(on ? (go ? 0x1fcf55 : 0xff3b3b) : 0x3a2a30);
        m.emissive.set(on ? (go ? 0x0fbf40 : 0xff2222) : 0x000000);
        m.emissiveIntensity = on ? (go ? 1.1 : 1.6) : 0;
      });
    }
    // camera: behind, swings into drifts and turns, lags, widens on boost
    const camN = X.camH ? X.camH() : 1000,
      camK = X.camK ? X.camK() : 1,
      far = camN / 1000;
    const ahead = tmpAt();
    at(TR, SEG, pz + SEG * 18, myX * 0.6, ahead, 0);
    let wantH = myH + st.drift * 0.22 + (d.steer || 0) * 0.05;
    if (st.h == null || Math.abs(wantH - st.h) > 2) st.h = wantH;
    {
      const mi = Math.floor((((d.z % G.LEN) + G.LEN) % G.LEN) / SEG);
      let inT = 0;
      for (let k = 0; k <= 12; k += 3) if (G.segs[(mi - k + G.N) % G.N].tun) inT = 1;
      st.inT = lerp(st.inT || 0, inT, 1 - Math.exp(-dt * 4));
    }
    st.h +=
      (wantH - st.h) *
      (1 -
        Math.exp(
          -dt * K.lag * (1 + (st.inT || 0) * 3),
        )); /* in a tunnel the camera follows tighter + closer so it never swings outside the tube */
    const boostOn = d.boost > 0 || d.inv > 0 || d.mush > 0;
    st.fov = lerp(
      st.fov,
      boostOn ? 1 : pct > 0.75 ? 0.35 + (pct - 0.75) * 0.8 : 0,
      1 - Math.exp(-dt * (boostOn ? 7 : 2.5)),
    );
    const intro = G.intro > 0,
      FZ = X.FZ || 0,
      FH = X.FH || 0;
    const pl = !X.tvk && VW > VH * 1.05;
    let dist =
        (((X.tvk ? K.camD : pl ? K.camDl : K.camDp) * (1 - (st.inT || 0) * 0.25) * far * (1 + st.fov * 0.12)) /
          (camK || 1)) *
        (X.tvHud ? 1.06 : 1),
      hgt = (X.tvk ? K.camH : pl ? K.camHl : K.camHp) * far * (1 + (FH || 0) / 1000);
    if (intro) {
      dist += Math.max(0, -FZ * K.U) * 1.0;
      hgt += (FH || 0) * K.U;
    }
    const ch = st.h,
      cbx = -Math.sin(ch),
      cbz = -Math.cos(ch);
    const base = myPos.clone();
    base.y = A1.y != null ? myPos.y : myPos.y;
    cam.position.set(myPos.x + cbx * dist, myPos.y + hgt, myPos.z + cbz * dist);
    // never under the road on a crest
    {
      at(TR, SEG, pz - dist / K.U, myX, A3, 0);
      if (cam.position.y < A3.p.y + 1.0) cam.position.y = A3.p.y + 1.0;
    }
    const look = tv3(myPos.x - cbx * K.look * 0.5, myPos.y + 0.9, myPos.z - cbz * K.look * 0.5);
    look.lerp(ahead.p, 0.25);
    look.y = lerp(look.y, ahead.p.y + 0.9, 0.4);
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    cam.rotateZ(-myB * 0.35 - st.drift * 0.02);
    if (K.dbgCam) {
      const q = K.dbgCam,
        sn = Math.sin(ch),
        cs = Math.cos(ch);
      cam.position.set(myPos.x + q[0] * cs + q[2] * sn, myPos.y + q[1], myPos.z - q[0] * sn + q[2] * cs);
      cam.up.set(0, 1, 0);
      cam.lookAt(myPos.x, myPos.y + 0.6, myPos.z);
    }
    if (W && W.snowP)
      try {
        updSnow(W.snowP, cam, Math.min(dt, 0.1), t);
      } catch (e) {
        report(e);
      }
    // landing from a hop / ramp dips the camera; off-road rumbles it
    if ((st.hopB || 0) > 0.25 && hopH < 0.05) st.bump = Math.min(1, st.hopB * 1.4);
    st.hopB = hopH;
    st.bump = (st.bump || 0) * Math.exp(-dt * 6);
    cam.position.y -= st.bump * 0.35 * far;
    if (off && pct > 0.2 && !G.fin) {
      cam.position.y += Math.sin(t * 43) * 0.035;
      cam.position.x += Math.cos(t * 51) * 0.025;
    }
    if (d.shake > 0) {
      cam.position.x += Math.sin(t * 70) * d.shake * 0.35;
      cam.position.y += Math.cos(t * 57) * d.shake * 0.25;
    }
    // size + field of view
    const pr = K.res * Math.min(2, Z || 1),
      w = Math.max(64, Math.round(VW * pr)),
      h = Math.max(64, Math.round(VH * pr));
    if (ren.domElement.width !== w || ren.domElement.height !== h) ren.setSize(w, h, false);
    cam.aspect = w / h;
    const baseF = cam.aspect < 1 ? K.fovP : X.tvk ? K.fovL : K.fovPL;
    cam.fov = baseF + st.fov * 12;
    cam.updateProjectionMatrix();
    // sky + backdrop follow the camera
    W.sky.position.copy(cam.position);
    W.pano.position.set(cam.position.x, cam.position.y + W.panoH * 0.5 - (W.panoD || 70), cam.position.z);
    {
      const fx = myPos.x - cam.position.x,
        fz = myPos.z - cam.position.z,
        fl = Math.hypot(fx, fz) || 1,
        ux = fx / fl,
        uz = fz / fl;
      /* sun a little behind + to the right: the kart's shadow falls beside it where you see it */ SUN.position.set(
        myPos.x - uz * 55 * K.sunS - ux * 25 * K.sunS,
        myPos.y + 95,
        myPos.z + ux * 55 * K.sunS - uz * 25 * K.sunS,
      );
    }
    SUN.target.position.copy(myPos);
    // people
    if (me.person) {
      const k = t - (st.lookT || -9),
        e = K.forceLook ? K.forceLook : k < 1.1 ? Math.sin(Math.min(1, k / 1.1) * Math.PI) : 0;
      if (e > 0.01) {
        const a = (st.lookDir || 1) * K.look3 * e;
        me.lookOv = { neck: [['y', a * 0.35]], head: [['y', a * 0.65]] };
      } else me.lookOv = { neck: [['y', 0]], head: [['y', 0]] };
    }
    {
      const nw = performance.now();
      if (nw - (V.lastTick || 0) > 6) {
        try {
          G3.tick(Math.min(0.05, (nw - (V.lastTick || nw - 16)) / 1000));
        } catch (e) {
          report(e);
        }
        V.lastTick = nw;
      }
    }
    // a rival right on top of the camera would fill the screen with hair: hide it for that moment
    {
      const dMe = myPos.distanceTo(cam.position);
      for (const [id, R] of RIG) {
        if (id.startsWith('me:') || !R.grp.visible) continue;
        const dc = R.grp.position.distanceTo(cam.position);
        // also any kart sitting between the camera and my own kart (it would hide me)
        if (
          dc < 2.4 ||
          (dc < dMe + 0.6 &&
            R.grp.position.distanceTo(myPos) < dMe * 0.9 + 1.2 &&
            pv0.copy(R.grp.position).sub(cam.position).normalize().dot(pv1.copy(myPos).sub(cam.position).normalize()) >
              0.93)
        )
          R.grp.visible = false;
      }
    }
    // the hillside face round a tunnel mouth is hidden while the camera is inside that tunnel (it filled the view on curves)
    if (W.root && W.root.userData.portals) {
      const mi = Math.floor((((d.z % G.LEN) + G.LEN) % G.LEN) / SEG);
      for (const P of W.root.userData.portals) {
        let hide = false;
        for (let k = 3; k <= 14 && !hide; k++) {
          const ci = (mi - k + P.N) % P.N,
            rel = (ci - P.i0 + P.N) % P.N;
          if (rel >= 1 && rel <= P.i1 - P.i0 - 1) hide = true;
        }
        if (!hide && P.face.parent) {
          P.face.parent.getWorldPosition(pv0);
          if (pv0.distanceTo(cam.position) < 18 || pv0.distanceTo(myPos) < 18) hide = true;
        }
        /* near a tunnel mouth the hill face is never drawn: seen up close it cut through the karts as a green wall */ P.face.visible =
          !hide;
      }
    }
    // shadows follow my kart; finish level by screen (phone light, TV full for 1-2 racers)
    if (X.tvk && SUN.shadow.mapSize.x < 2048) {
      SUN.shadow.mapSize.set(2048, 2048);
      if (SUN.shadow.map) {
        SUN.shadow.map.dispose();
        SUN.shadow.map = null;
      }
    }
    if (V.crowdT) V.crowdT.value = t;
    if (V.crowdP && myPos) V.crowdP.value.copy(myPos);
    if (K.life && W.birds && W.life) {
      const B = W.birds,
        L = W.life,
        M = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        sv = new T.Vector3(),
        pv = new T.Vector3();
      for (let k = 0; k < B.n; k++) {
        const a = t * 0.07 + k * 0.21 + Math.sin(k * 3.1) * 0.08,
          rr = L.ext * (0.32 + (k % 3) * 0.02),
          h = L.y1 + 26 + Math.sin(t * 0.5 + k) * 1.5 + (k % 4) * 1.2;
        pv.set(L.cx + Math.cos(a) * rr + Math.sin(k * 7.3) * 3, h, L.cz + Math.sin(a) * rr + Math.cos(k * 5.1) * 3);
        e.set(0, -a, 0);
        q.setFromEuler(e);
        const f = 0.6 + 0.4 * Math.sin(t * 10 + k * 1.7);
        sv.set(1.3, f * 1.3, 1.3);
        M.compose(pv, q, sv);
        B.m.setMatrixAt(k, M);
      }
      B.m.instanceMatrix.needsUpdate = true;
    }
    if (K.life && W.train) {
      const Tn = W.train,
        w = Tn.x1 - Tn.x0,
        hh = Tn.z1 - Tn.z0,
        per = 2 * (w + hh);
      Tn.cars.children.forEach((g, k) => {
        let dd = (((t * 16 - k * 6) % per) + per) % per,
          px,
          pz,
          yaw;
        if (dd < w) {
          px = Tn.x0 + dd;
          pz = Tn.z0;
          yaw = Math.PI / 2;
        } else if ((dd -= w) < hh) {
          px = Tn.x1;
          pz = Tn.z0 + dd;
          yaw = 0;
        } else if ((dd -= hh) < w) {
          px = Tn.x1 - dd;
          pz = Tn.z1;
          yaw = -Math.PI / 2;
        } else {
          dd -= w;
          px = Tn.x0;
          pz = Tn.z1 - dd;
          yaw = Math.PI;
        }
        g.position.set(px, Tn.y, pz);
        g.rotation.y = yaw;
      });
    }
    if (K.auto && !X.tvk) autoLite(intro || G.fin);
    SUN.castShadow = !!(K.shd && !V.shdOff);
    {
      const nw = performance.now();
      if (!(nw - (V.lookT || 0) < 1500)) {
        V.lookT = nw;
        toyLook();
        for (const R of RIG.values()) R.pSh = null;
      }
    }
    (V.cvs = V.cvs || new Set()).add(c.canvas);
    if (V.cvs.size > 8) V.cvs.clear();
    {
      const night = !!(scene.fog && scene.fog.color && scene.fog.color.getHSL({}).l < 0.3),
        lv = K.gfx != null ? K.gfx : X.tvk ? (V.cvs.size > 2 ? 1 : 2) : 1;
      if (K.mwSkip)
        for (const R of RIG.values()) {
          /* racers hidden on this screen (other screens' rivals, far stand-ins) skip the per-render matrix update */ R.grp.matrixWorldAutoUpdate =
            R.grp.visible;
          if (R.person) {
            R.person.root.matrixWorldAutoUpdate = R.person.root.visible;
            const ws = !(NV > 2 && !/^me:/.test(R.key || ''));
            if (R.pSh !== ws) {
              R.pSh = ws;
              R.person.root.traverse(m => {
                if (m.isMesh) m.castShadow = ws;
              });
            }
          }
        }
      if (K.noR && !X.tvk && TC && !V.pcD) {
        /* card up, race not compiled yet: draw nothing */
      } else if (FIN && lv) FIN.render(scene, cam, lv, night);
      else ren.render(scene, cam);
    }
    c.drawImage(ren.domElement, 0, 0, VW, VH);
    if (X.tvk && K.hud5) {
      if (!V.qcss5) {
        V.qcss5 = 1;
        try {
          const st5 = document.createElement('style');
          st5.textContent =
            '/* kmk4 hud */ .tvkh .it{border-radius:50%!important;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.96),rgba(214,224,244,.93) 62%,rgba(150,162,196,.95))!important;box-shadow:0 0 0 .6vh #fff,0 0 0 1.15vh #1C1B3A,0 .7vh 1.4vh rgba(0,0,0,.35)!important} .tvkh .it.on{box-shadow:0 0 0 .6vh #FFD24A,0 0 0 1.15vh #1C1B3A,0 0 2.6vh #FFE36B!important} .tvkh .lap{display:none!important} .tvkh .kcl{position:absolute;left:1.6vh;bottom:6.4vh;display:flex;align-items:center;gap:1.6vh;background:rgba(28,27,84,.72);border-radius:99px;padding:.55vh 2vh .55vh 1.1vh;font-size:3.2vh;color:#fff;text-shadow:0 .3vh 0 #0E0C22;white-space:nowrap;font-family:inherit} .tvkh .kcl i{display:inline-block;width:3vh;height:3vh;border-radius:50%;background:radial-gradient(circle at 38% 32%,#FFF6B8,#FFD24A 55%,#E2950F);box-shadow:inset 0 0 0 .38vh #C27A0A;margin-right:.7vh;vertical-align:-.5vh} .tvkh .kcl b{font-weight:inherit} .tvkh .kcl b.last{color:#FF9AD0} .tvkh .pl.p4{color:#7FE3CF}.tvkh .pl.p5{color:#6FBBFF}.tvkh .pl.p6{color:#AE92FF}.tvkh .pl.p7{color:#FF94C8}.tvkh .pl.p8{color:#FF7A7A} .tvkh .pl.p1{color:#FFD447;text-shadow:0 .7vh 0 #1C1B3A,0 0 2.4vh rgba(255,214,70,.7)} /* r8-p1 bigger HUD for 1-2 racers */ .tvkcols.gw1 .tvkh .it,.tvkcols.gw2 .tvkh .it{width:15vh;height:15vh;left:2.4vh;top:2.4vh} .tvkcols.gw1 .tvkh .kcl,.tvkcols.gw2 .tvkh .kcl{font-size:5.2vh;bottom:8vh;left:2.4vh;padding:.7vh 2.6vh .7vh 1.4vh;gap:2.2vh} .tvkcols.gw1 .tvkh .kcl i,.tvkcols.gw2 .tvkh .kcl i{width:4.8vh;height:4.8vh} .tvkcols.gw1 .tvkh .pl,.tvkcols.gw2 .tvkh .pl{font-size:16vh;-webkit-text-stroke:1vh #1C1B3A;right:3vh} .tvkcols.gw1 .tvkh .pl small,.tvkcols.gw2 .tvkh .pl small{font-size:7vh} .tvkcols.gw1 .tvkh .mm,.tvkcols.gw2 .tvkh .mm{width:22vh;height:22vh} .tvkcols.gw1 .tvkname,.tvkcols.gw2 .tvkname{font-size:3.2vh!important;left:2.4vh!important;bottom:2.4vh!important}';
          document.head.appendChild(st5);
        } catch (e) {
          report(e);
        }
      }
    }
    if (X.tvk && K.wide && !V.qcss) {
      V.qcss = 1;
      try {
        const st2 = document.createElement('style');
        st2.textContent =
          '/* kv3 wide: 1 racer = whole TV, 2 = halves, like Mario Kart */ .tvkcols.gw1{grid-template-columns:1fr!important;grid-template-rows:1fr!important} .tvkcols.gw2{grid-template-columns:1fr 1fr!important;grid-template-rows:1fr!important} .tvkroot:has(.gw1) .tvkside,.tvkroot:has(.gw2) .tvkside{display:none!important}';
        document.head.appendChild(st2);
      } catch (e) {
        report(e);
      }
    }
    // speed rush: streaks from the edges toward the middle while boosting
    if (st.fov > 0.3 && !G.fin) {
      c.save();
      const cx0 = VW / 2,
        cy0 = VH * 0.5,
        R0 = Math.hypot(VW, VH) * 0.5;
      c.lineCap = 'round';
      const A = Math.min(1, (st.fov - 0.3) * 1.6);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.39996 + Math.floor(t * 12) * 1.3,
          ca = Math.cos(a),
          sa = Math.sin(a);
        if (sa > 0.55 && Math.abs(ca) < 0.5) continue;
        const r1 = R0 * (0.84 + ((i * 37 + Math.floor(t * 18)) % 10) / 70),
          r2 = r1 + R0 * 0.2;
        const x1 = cx0 + ca * r1,
          y1 = cy0 + sa * r1,
          x2 = cx0 + ca * r2,
          y2 = cy0 + sa * r2,
          gr = c.createLinearGradient(x1, y1, x2, y2);
        gr.addColorStop(0, 'rgba(255,255,255,0)');
        gr.addColorStop(1, 'rgba(255,255,255,' + (0.42 * A).toFixed(3) + ')');
        c.strokeStyle = gr;
        c.lineWidth = 1.5 + (i % 3) * 0.8;
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.stroke();
      }
      c.restore();
    }
    // names over close rivals, where the flat picture had them
    if (G.cd <= 0 || 1) {
      const pv = new T.Vector3();
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      for (const [id, R] of RIG) {
        if (id.startsWith('me:') || !R.grp.visible || !R.lastPos || !R.name || (!K.names && !R.rem)) continue;
        const dd = R.lastPos.distanceTo(myPos);
        if (dd > 18 || dd < 2.5) continue;
        pv.copy(R.lastPos);
        pv.y += 2.1;
        pv.project(cam);
        if (pv.z > 1 || pv.z < -1) continue;
        const sx = ((pv.x + 1) / 2) * VW,
          sy = ((1 - pv.y) / 2) * VH;
        if (sx < VW * 0.24 && sy > VH * 0.2 && sy < VH * 0.62) continue;
        const fs = clamp(30 - dd, 14, 22);
        c.globalAlpha = clamp((18 - dd) / 5, 0, 1);
        c.font = `900 ${fs}px ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif`;
        c.lineWidth = fs * 0.22;
        c.strokeStyle = R.colr || '#1C1B3A';
        c.strokeText(R.name, sx, sy);
        c.fillStyle = '#fff';
        c.fillText(R.name, sx, sy);
      }
      c.restore();
      c.globalAlpha = 1;
    }
    // where my kart sits on screen (the engine's own particles and pop-ups use it)
    {
      const pv = myPos.clone().project(cam);
      G.myY = ((1 - pv.y) / 2) * VH;
      G.myX = ((pv.x + 1) / 2) * VW;
    }
    V.stats.ms = performance.now() - t0;
    V.stats.calls = FIN && FIN.calls != null ? FIN.calls : ren.info.render.calls;
    V.stats.tris = FIN && FIN.tris != null ? FIN.tris : ren.info.render.triangles;
    return true;
  } catch (e) {
    console.error('kv3 draw', e);
    V.err = String((e && e.stack) || e);
    dead = true;
    return false;
  }
};
// engine note with gears: pitch climbs through 3 gears, dips on each shift, whines higher on a boost
V.eng = function (G, d, pct, off, dt) {
  const s = (G.__kvE = G.__kvE || { g: 0, sh: 0 }),
    GE = [0, 0.34, 0.64, 1.02];
  let g = 0;
  while (g < 2 && pct >= GE[g + 1]) g++;
  if (g > s.g && !off) s.sh = 0.16;
  s.g = g;
  s.sh = Math.max(0, s.sh - dt);
  const loc = clamp((pct - GE[g]) / (GE[g + 1] - GE[g]), 0, 1);
  let f = 50 + g * 15 + loc * (64 - g * 10);
  if (s.sh > 0) f *= 1 - 0.2 * (s.sh / 0.16);
  if (d.boost > 0) f += 30;
  if (off) f -= 10;
  if (d.spin > 0) f -= 20;
  return [f, 560 + pct * 1300 + (d.boost > 0 ? 650 : 0) + (s.sh > 0 ? -250 : 0)];
};
// a soft whoosh when a kart passes close by (or I pass it)
function whoosh(up) {
  try {
    if (SoundState.muted) return;
    const A = SoundState.context;
    if (!A || A.state !== 'running') return;
    const t = A.currentTime,
      n = (A.sampleRate * 0.6) | 0,
      b = A.createBuffer(1, n, A.sampleRate),
      ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const src = A.createBufferSource();
    src.buffer = b;
    const f = A.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(up ? 500 : 1500, t);
    f.frequency.exponentialRampToValueAtTime(up ? 1500 : 450, t + 0.5);
    const g = A.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
    src.connect(f).connect(g).connect(A.destination);
    src.start(t);
    src.stop(t + 0.6);
  } catch (e) {
    report(e);
  }
}
// HUD scale for a short, wide race view (phone landscape): keep the HUD as if the view were ~620 tall
V.hudK = function (VW, VH, S) {
  if (!V.ok || dead || (S && S.tvk)) return 1;
  return VH < K.hudH ? Math.max(0.45, VH / K.hudH) : 1;
};
// warm up early: the 3D module + this track while the intro plays
V.warm = function () {
  if (V.on) V.boot();
};
// words off the race screen while the 3D view runs
window.kartWordsHidden = () => !!(V.on && V.ok && !dead && K.quiet);
