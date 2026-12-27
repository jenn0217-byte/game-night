// the body really uses the furniture. Seats are measured on each model (cushion height by a ray, backrest, seat front)
// people sit back on deep sofas with legs out, dangle on chairs, lie down on beds / bunk / hammock, take a bath, and use
// things (TV, radio, lamps, fridge, stove, sink, washer, fish tank, books, laptop, desk, plants). Furniture blocks walking.
// Lavi uses her cat bed, cat tower and scratching post. One person per seat spot.
export function initIX(E) {
  const { T, IN, room, P, R, say, sfx, anim, el, fx } = E;
  const HIPB = 0.26,
    BACKG = 0.11,
    REACH = 0.8;
  const ease = x => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  const api = {};
  const info = new Map(); // u -> measured item
  const DEEP = {
    sofa: [1.8, 2],
    sofalong: [2.5, 3],
    designsofa: [2.0, 2],
    armchair: [1.0, 1],
    loungechair: [0.95, 1],
    relax: [0.95, 1],
  };
  const USE = {
    tv: ['Watch TV', 'toggle'],
    radio: ['Play the radio', 'toggle'],
    speaker: ['Play music', 'toggle'],
    floorlamp: ['Lamp on', 'lamp'],
    sqlamp: ['Lamp on', 'lamp'],
    tablelamp: ['Lamp on', 'lamp'],
    jar: ['Wake the fireflies', 'toggle'],
    fridge: ['Grab a snack', 'snack'],
    stove: ['Cook pancakes', 'cook'],
    kitchen: ['Make a sandwich', 'sandwich'],
    sink: ['Wash up', 'wash'],
    washer: ['Do the laundry', 'laundry'],
    fishtank: ['Feed the fish', 'feed'],
    shelf: ['Read a book', 'read'],
    shelflow: ['Read a book', 'read'],
    laptop: ['Use the laptop', 'type'],
    desk: ['Write a letter', 'write'],
    plant: ['Water the plant', 'water'],
    plantsmall: ['Water the plant', 'water'],
    plantsmall2: ['Water the cactus', 'water'],
    catbed: ['Call Lavi to her bed', 'lavi'],
    cattower: ['Call Lavi to climb', 'lavi'],
    scratch: ['Call Lavi to scratch', 'lavi'],
    coatrack: ['Hang up your coat', 'coat'],
    tvcab: null,
  };
  const on = {}; // u -> true/false (lights, TV, radio); undefined = lamps follow the night
  const meshesOf = g => {
    const L = [];
    g.traverse(o => {
      if (o.isMesh && o.visible && o.material && o.material.side !== T.BackSide && !o.userData.ixfx) L.push(o);
    });
    return L;
  };
  const rc = new T.Raycaster();
  function rotOf(p) {
    return p.a != null ? (p.a * Math.PI) / 4 : ((p.r || 0) * Math.PI) / 2;
  }
  api.rotOf = rotOf;
  // measure an item in its own frame (front = +z), in world units
  function measure(u, m) {
    const g = m.g,
      F = R.byId(R.FURN, m.it);
    const pos = g.position.clone(),
      ry = g.rotation.y;
    g.position.set(0, pos.y, 0);
    g.rotation.y = 0;
    g.updateMatrixWorld(true);
    const O = IN.position;
    const bw = new T.Box3().setFromObject(g);
    const lb = {
      x0: bw.min.x - O.x,
      x1: bw.max.x - O.x,
      y0: bw.min.y,
      y1: bw.max.y,
      z0: bw.min.z - O.z,
      z1: bw.max.z - O.z,
    };
    const ms = meshesOf(g);
    const tops = (lx, lz, from) => {
      rc.set(new T.Vector3(O.x + lx, from == null ? lb.y1 + 1 : from, O.z + lz), new T.Vector3(0, -1, 0));
      rc.far = 5;
      return rc
        .intersectObjects(ms, false)
        .filter(h => !h.face || h.face.normal.clone().transformDirection(h.object.matrixWorld).y > 0.45)
        .map(h => h.point.y);
    };
    const top = (lx, lz) => {
      const t = tops(lx, lz);
      return t.length ? t[0] : lb.y1;
    };
    const back = (lx, y, z0) => {
      rc.set(new T.Vector3(O.x + lx, y, O.z + z0), new T.Vector3(0, 0, -1));
      rc.far = 2;
      const h = rc.intersectObjects(ms, false)[0];
      return h ? h.point.z - O.z : null;
    };
    const sc = g.scale.x || 1,
      spots = [];
    const it = m.it;
    const sit = (lx, lz, lry, legs, extra) => {
      const y = top(lx + Math.sin(lry) * 0.07, lz + Math.cos(lry) * 0.07);
      spots.push(Object.assign({ kind: 'sit', lx, lz, ly: y, lry, legs }, extra || {}));
    };
    if (DEEP[it]) {
      const [w, n] = DEEP[it],
        cw = (w - 0.42) / n;
      for (let i = 0; i < n; i++) {
        const x = (-w / 2 + 0.21 + cw * (i + 0.5)) * sc;
        const ty = top(x, 0.1 * sc);
        const bz = back(x, ty + 0.14, lb.z1);
        const hz = (bz != null ? bz : -0.17 * sc) + BACKG;
        sit(x, hz, 0, it === 'relax' ? 'rest' : 'out');
      }
    } else if (it === 'sofacorner') {
      for (const x of [-0.62, -0.02]) {
        const X = x * sc,
          ty = top(X, 0.1 * sc),
          bz = back(X, ty + 0.14, lb.z1);
        sit(X, (bz != null ? bz : -0.17 * sc) + BACKG, 0, 'out');
      }
      sit(0.77 * sc - BACKG, 0.92 * sc, -Math.PI / 2, 'out');
    } else if (it === 'chair' || it === 'chairround') {
      const ty = top(0, 0),
        bz = back(0, ty + 0.12, lb.z1);
      const front = lb.z1 - 0.03;
      sit(0, Math.max((bz != null ? bz : -0.14 * sc) + BACKG, front - 0.17), 0, 'down');
    } else if (it === 'ottoman') sit(0, 0, 0, 'down');
    else if (it === 'bed' || it === 'bedsingle') {
      const xs = it === 'bed' ? [-0.36 * sc, 0.36 * sc] : [0];
      for (const x of xs) spots.push({ kind: 'lie', lx: x, lz: -0.72 * sc, ly: top(x, 0.1), lry: 0, bodyLen: 1 });
    } else if (it === 'bunk') {
      const ys = tops(0, 0)
        .sort((a, b) => a - b)
        .filter(y => y > 0.12);
      const lo = ys[0],
        hi = ys[ys.length - 1];
      const hz = lb.z0 + 0.32;
      if (lo != null) spots.push({ kind: 'lie', lx: 0, lz: hz, ly: lo, lry: 0, low: 1 });
      if (hi != null && hi - lo > 0.4) spots.push({ kind: 'lie', lx: 0, lz: hz, ly: hi, lry: 0, up: 1 });
    } else if (it === 'bath') {
      const wide = lb.x1 - lb.x0 > lb.z1 - lb.z0;
      const ys = tops(0, 0);
      const y = Math.min(...ys.filter(v => v > 0.03), lb.y1 - 0.1);
      if (wide)
        spots.push({ kind: 'tub', lx: lb.x0 + 0.32, lz: (lb.z0 + lb.z1) / 2, ly: y, lry: Math.PI / 2, legs: 'out' });
      else spots.push({ kind: 'tub', lx: 0, lz: lb.z0 + 0.32, ly: y, lry: 0, legs: 'out' });
    } else if (F && F[8] === 1) sit(0, 0, 0, 'down');
    // things you use: the point the hands go to, and where you stand
    let use = null;
    const U = USE[it];
    if (U) {
      const ty = top(0, 0);
      use = {
        txt: U[0],
        kind: U[1],
        hand: [0, Math.min(lb.y1 - 0.05, it === 'fridge' || it === 'washer' ? 0.55 : it === 'shelf' ? 0.7 : ty), lb.z1],
      };
    }
    g.position.copy(pos);
    g.rotation.y = ry;
    g.updateMatrixWorld(true);
    const kind = F ? F[7] : 'floor';
    const block = !/rug|ceiling|wall|top/.test(kind);
    const I = { u, it, F, lb, spots, use, block, key: '', sc };
    return I;
  }
  // world <-> item frame
  function toW(I, m, lx, lz) {
    const a = m.g.rotation.y,
      c = Math.cos(a),
      s = Math.sin(a);
    return [IN.position.x + m.g.position.x + lx * c + lz * s, IN.position.z + m.g.position.z - lx * s + lz * c];
  }
  function toL(m, wx, wz) {
    const a = m.g.rotation.y,
      c = Math.cos(a),
      s = Math.sin(a);
    const dx = wx - IN.position.x - m.g.position.x,
      dz = wz - IN.position.z - m.g.position.z;
    return [dx * c - dz * s, dx * s + dz * c];
  }
  function infoOf(u, m) {
    const key = m.it + '|' + (m.col || '') + '|' + m.g.uuid;
    let I = info.get(u);
    if (!I || I.key !== key) {
      I = measure(u, m);
      I.key = key;
      info.set(u, I);
    }
    return I;
  }
  api.forget = u => (u ? info.delete(u) : info.clear());
  // world boxes of everything standing on the floor (rebuilt when anything moves)
  let boxes = [],
    bkey = '';
  function boxList() {
    let k = '';
    for (const [u, m] of room.items)
      k +=
        u +
        m.g.position.x.toFixed(2) +
        m.g.position.z.toFixed(2) +
        m.g.rotation.y.toFixed(2) +
        (m.g.visible ? 1 : 0) +
        ';';
    if (k === bkey) return boxes;
    bkey = k;
    boxes = [];
    for (const [u, m] of room.items) {
      if (!m.g.visible || (E.decoU && E.decoU() === u)) continue;
      const I = infoOf(u, m);
      if (!I.block) continue;
      const { lb } = I;
      const cs = [
        [lb.x0, lb.z0],
        [lb.x1, lb.z0],
        [lb.x0, lb.z1],
        [lb.x1, lb.z1],
      ].map(([x, z]) => toW(I, m, x, z));
      boxes.push({
        u,
        it: m.it,
        x0: Math.min(...cs.map(c => c[0])) + 0.05,
        x1: Math.max(...cs.map(c => c[0])) - 0.05,
        z0: Math.min(...cs.map(c => c[1])) + 0.05,
        z1: Math.max(...cs.map(c => c[1])) - 0.05,
      });
    }
    return boxes;
  }
  api.blocks = (x, z, r, skip) => {
    for (const b of boxList()) {
      if (skip && skip(b)) continue;
      if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return b;
    }
    return null;
  };
  api.dirty = () => {
    bkey = '';
  };
  // who sits where
  const taken = (u, i, me) => {
    for (const q of P.values()) {
      if (q === me) continue;
      const s = q.busy && q.busy.s;
      if (s && s.ix && s.ix.u === u && s.ix.i === i) return true;
    }
    return false;
  };
  function edgeDist(I, m, x, z) {
    const [lx, lz] = toL(m, x, z);
    const { lb } = I;
    const ex = Math.max(lb.x0 - lx, 0, lx - lb.x1),
      ez = Math.max(lb.z0 - lz, 0, lz - lb.z1);
    return Math.hypot(ex, ez);
  }
  // the nearest thing to sit, lie or use from where you stand
  api.nearest = pl => {
    let best = null,
      bd = 9;
    const fx0 = Math.sin(pl.ry),
      fz0 = Math.cos(pl.ry);
    for (const [u, m] of room.items) {
      if (!m.g.visible || (E.decoU && E.decoU() === u)) continue;
      const I = infoOf(u, m);
      if (!I.spots.length && !I.use) continue;
      const d0 = edgeDist(I, m, pl.x, pl.z);
      if (d0 > REACH) continue;
      const [cx, cz] = toW(I, m, (I.lb.x0 + I.lb.x1) / 2, (I.lb.z0 + I.lb.z1) / 2);
      const dot = ((cx - pl.x) * fx0 + (cz - pl.z) * fz0) / (Math.hypot(cx - pl.x, cz - pl.z) || 1);
      const score = d0 - dot * 0.25;
      if (I.spots.length) {
        let bi = -1,
          bs = 9;
        I.spots.forEach((s, i) => {
          if (taken(u, i, pl)) return;
          const [sx, sz] = toW(I, m, s.lx, s.lz);
          const d = Math.hypot(sx - pl.x, sz - pl.z);
          if (d < bs) {
            bs = d;
            bi = i;
          }
        });
        if (bi >= 0 && score < bd) {
          bd = score;
          best = { I, m, i: bi };
        }
      } else if (I.use && score < bd) {
        bd = score;
        best = { I, m, use: 1 };
      }
    }
    if (!best) return null;
    const { I, m } = best;
    if (best.use) {
      const st = standFor(I, m, pl);
      const s = [st[0], st[1], m.g.rotation.y + Math.PI, 'ix', 0, I.u];
      s.ix = { u: I.u, i: -1, use: I.use, stand: st, it: I.it };
      return { k: 'sit', s, txt: I.use.kind === 'lamp' || I.use.kind === 'toggle' ? toggleTxt(I) : I.use.txt };
    }
    const sp = I.spots[best.i];
    const [sx, sz] = toW(I, m, sp.lx, sp.lz);
    const ry = m.g.rotation.y + sp.lry;
    const st = standFor(I, m, pl, sp);
    const s = [sx, sz, ry, 'ix', 0, I.u];
    s.ix = { u: I.u, i: best.i, kind: sp.kind, legs: sp.legs, top: sp.ly, stand: st, it: I.it, up: sp.up };
    return {
      k: 'sit',
      s,
      txt:
        sp.kind === 'lie'
          ? I.it === 'bunk'
            ? sp.up
              ? 'Climb into the top bunk'
              : 'Lie in the bottom bunk'
            : 'Lie down'
          : sp.kind === 'tub'
            ? 'Take a bath'
            : 'Sit',
    };
  };
  function toWdir(m, lx, lz) {
    const a = m.g.rotation.y,
      c = Math.cos(a),
      s = Math.sin(a);
    return [-(lx * c + lz * s), -(-lx * s + lz * c)];
  }
  function toggleTxt(I) {
    const v = isOn(I.u, I.it);
    return I.use.kind === 'lamp'
      ? v
        ? 'Lamp off'
        : 'Lamp on'
      : I.it === 'tv'
        ? v
          ? 'Turn off the TV'
          : 'Watch TV'
        : I.it === 'jar'
          ? v
            ? 'Let the fireflies sleep'
            : 'Wake the fireflies'
          : v
            ? 'Turn it off'
            : I.use.txt;
  }
  // where you stand to get on / use it: in front for seats and things, beside the bed for lying down
  function standFor(I, m, pl, sp) {
    const { lb } = I;
    let c;
    if (sp && sp.kind === 'lie') {
      const [lx] = toL(m, pl.x, pl.z);
      const side = lx < (lb.x0 + lb.x1) / 2 ? -1 : 1;
      c = [[side < 0 ? lb.x0 - 0.28 : lb.x1 + 0.28, sp.lz + 0.55]];
      c.push([side < 0 ? lb.x1 + 0.28 : lb.x0 - 0.28, sp.lz + 0.55], [sp.lx, lb.z1 + 0.3]);
    } else if (sp) {
      const fx = Math.sin(sp.lry),
        fz = Math.cos(sp.lry);
      const ext =
        Math.abs(fx) > 0.5 ? (fx > 0 ? lb.x1 - sp.lx : sp.lx - lb.x0) : fz > 0 ? lb.z1 - sp.lz : sp.lz - lb.z0;
      c = [[sp.lx + fx * (ext + 0.28), sp.lz + fz * (ext + 0.28)]];
    } else
      c = [
        [0, lb.z1 + 0.3],
        [0, lb.z1 + 0.55],
        [0, lb.z1 + 0.8],
      ];
    for (const [lx, lz] of c) {
      const w = toW(I, m, lx, lz);
      if (!api.blocks(w[0], w[1], 0.12, b => b.u === I.u) && E.inHouse(w[0], w[1])) return w;
    }
    const w = toW(I, m, c[0][0], c[0][1]);
    return E.inHouse(w[0], w[1]) ? w : [pl.x, pl.z];
  }
  // seat / lie pose each frame
  const _q = new T.Quaternion(),
    _qy = new T.Quaternion(),
    _qx = new T.Quaternion(),
    _e = new T.Euler(),
    Y = new T.Vector3(0, 1, 0),
    X = new T.Vector3(1, 0, 0);
  function lieQuat(ry, tilt) {
    _qy.setFromAxisAngle(Y, ry);
    _qx.setFromAxisAngle(X, -(Math.PI / 2 - (tilt || 0.1)));
    return _qy.clone().multiply(_qx);
  }
  function seatTarget(s) {
    const ix = s.ix;
    if (ix.kind === 'lie') {
      const L = 0.86,
        tilt = 0.1;
      const fx = Math.sin(s[2]),
        fz = Math.cos(s[2]); // the head lands on the pillow, feet toward the foot end
      return {
        x: s[0] + fx * L * Math.cos(tilt),
        z: s[1] + fz * L * Math.cos(tilt),
        y: ix.top + 0.075 - L * Math.sin(tilt),
        q: lieQuat(s[2], tilt),
      };
    }
    return { x: s[0], z: s[1], y: Math.max(0, ix.top - HIPB), q: null };
  }
  api.sitBegin = (pl, s) => {
    pl.busy = { k: 'sit', s, t: 0, ry0: pl.ry };
    if (s.ix.kind === 'lie') anim(pl, 'idle');
    else anim(pl, 'sit');
    E.hint(pl, s.ix.kind === 'lie' ? '<i>A</i> Get up' : '<i>A</i> Stand up');
    if (s.ix.kind === 'tub') bubbles(s[0], s.ix.top + 0.25, s[1], 14);
    if (s.ix.kind === 'lie' && E.night() > 0.5) say(`${pl.name}: Good night 💤`, 1800, '#b98be0');
  };
  api.seatPose = (pl, dt) => {
    const b = pl.busy,
      s = b.s,
      ix = s.ix;
    b.t += dt;
    const u = ease(Math.min(1, b.t / (ix.up ? 0.7 : 0.42)));
    const tg = seatTarget(s);
    const st = ix.stand;
    const r = pl.p.root;
    r.rotation.order = 'YXZ';
    const hop = ix.up ? Math.sin(u * Math.PI) * 0.35 : Math.sin(u * Math.PI) * 0.08;
    pl.x = st[0] + (tg.x - st[0]) * u;
    pl.z = st[1] + (tg.z - st[1]) * u;
    const gy = ix.gy || 0;
    r.position.set(pl.x, gy + (tg.y - gy) * u + hop, pl.z);
    if (tg.q) {
      _qy.setFromAxisAngle(Y, b.ry0);
      r.quaternion.copy(_qy).slerp(tg.q, u);
    } else {
      let dr = s[2] - b.ry0;
      dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      r.rotation.set(0, b.ry0 + dr * Math.min(1, u * 1.6), 0);
    }
    pl.ry = s[2];
    if (ix.kind === 'lie' && b.t > 8 && Math.random() < dt * 0.35) {
      const d = el('iheart', 'z');
      d.style.color = '#b98be0';
      fx.push({ d, t: 0, x: tg.x - Math.sin(s[2]) * 0.8, z: tg.z - Math.cos(s[2]) * 0.8, y: tg.y + 0.25 });
    }
    if (ix.kind === 'tub' && Math.random() < dt * 3)
      bubbles(s[0] + (Math.random() - 0.5) * 0.5, ix.top + 0.3, s[1] + (Math.random() - 0.5) * 0.5, 1);
  };
  api.standUp = pl => {
    const b = pl.busy,
      s = b.s;
    const tg = seatTarget(s);
    pl.busy = { k: 'rise', ix: 1, s, t: 0, tg };
    anim(pl, 'idle');
    E.hint(pl, '');
    if (E.lavi.curl === pl.id) E.lavi.curl = null;
  };
  api.risePose = (pl, dt) => {
    const b = pl.busy,
      s = b.s,
      st = s.ix.stand,
      tg = b.tg;
    b.t += dt;
    const D = s.ix.up ? 0.6 : 0.38;
    const u = ease(Math.min(1, b.t / D));
    const r = pl.p.root;
    pl.x = tg.x + (st[0] - tg.x) * u;
    pl.z = tg.z + (st[1] - tg.z) * u;
    const gy = s.ix.gy || 0;
    r.position.set(pl.x, gy + (tg.y - gy) * (1 - u) + Math.sin(u * Math.PI) * (s.ix.up ? 0.3 : 0.05), pl.z);
    const away = Math.atan2(st[0] - tg.x, st[1] - tg.z);
    if (tg.q) {
      _qy.setFromAxisAngle(Y, away);
      r.quaternion.copy(tg.q).slerp(_qy, u);
      pl.ry = away;
    } else {
      pl.ry = s[2];
      r.rotation.set(0, s[2], 0);
    }
    if (u > 0.3 && pl.anim !== 'walk') anim(pl, 'walk');
    if (u >= 1) {
      r.rotation.set(0, pl.ry, 0);
      pl.busy = null;
      anim(pl, 'idle');
    }
  };
  // arms and legs fitted to the furniture, after the clip
  const _v = new T.Vector3(),
    _v2 = new T.Vector3();
  api.poseTick = pl => {
    const b = pl.busy;
    if (!b || !pl.p.root.visible) return;
    const s = b.s,
      ix = s && s.ix;
    if (!ix) return;
    const fwd = new T.Vector3(Math.sin(s[2]), 0, Math.cos(s[2]));
    const w = b.k === 'sit' ? ease(Math.min(1, b.t / 0.42)) : b.k === 'rise' ? 1 - ease(Math.min(1, b.t / 0.3)) : 1;
    if (w <= 0) return;
    if (b.k === 'sit' || (b.k === 'rise' && ix.kind !== 'lie')) {
      if (ix.kind === 'lie') {
        // hands rest on the tummy
        const hips = E.boneOf(pl, 'hips');
        if (hips) {
          const hp = hips.getWorldPosition(new T.Vector3());
          const up = new T.Vector3(0, 1, 0).applyQuaternion(pl.p.root.quaternion).multiplyScalar(0.12);
          const n = new T.Vector3(0, 0, 1).applyQuaternion(pl.p.root.quaternion);
          const t = hp.add(n.multiplyScalar(0.1)).add(up);
          E.reach(pl, 'R', t.clone().add(new T.Vector3(0, 0, 0)), w * 0.85, 0.05);
          E.reach(pl, 'L', t, w * 0.85, 0.05);
        }
        return;
      }
      for (const sd of ['L', 'R']) {
        const sh = E.boneOf(pl, 'shin' + sd);
        if (!sh) continue;
        let dir;
        if (ix.legs === 'out') dir = fwd.clone().add(new T.Vector3(0, -0.12, 0));
        else if (ix.legs === 'rest') dir = fwd.clone().add(new T.Vector3(0, -0.3, 0));
        else
          dir = fwd
            .clone()
            .multiplyScalar(0.12)
            .add(new T.Vector3(0, -1, 0));
        E.aimBone(sh, dir, w * 0.9);
      }
      if (ix.legs === 'out') {
        const lap = E.boneOf(pl, 'hips');
        if (lap) {
          const t = lap
            .getWorldPosition(new T.Vector3())
            .add(fwd.clone().multiplyScalar(0.13))
            .add(new T.Vector3(0, 0.05, 0));
          const r = new T.Vector3(-fwd.z, 0, fwd.x);
          E.reach(pl, 'R', t.clone().add(r.clone().multiplyScalar(-0.05)), w * 0.7);
          E.reach(pl, 'L', t.clone().add(r.multiplyScalar(0.05)), w * 0.7);
        }
      }
    }
    if (b.k === 'use') usePose(pl, b, w);
  };
  api.poseUse = pl => {
    const b = pl.busy;
    if (b && b.k === 'use') usePose(pl, b, 1);
  };
  // using things
  api.useBegin = (pl, s) => {
    const ix = s.ix,
      m = room.items.get(ix.u);
    if (!m) return;
    const I = infoOf(ix.u, m);
    const k = I.use.kind;
    const dur =
      {
        toggle: 1.0,
        lamp: 0.9,
        snack: 2.8,
        cook: 3.4,
        sandwich: 2.8,
        wash: 2.6,
        laundry: 3.2,
        feed: 2.4,
        read: 5,
        type: 4,
        write: 4,
        water: 1.6,
        lavi: 1.0,
        coat: 1.4,
      }[k] || 1.5;
    pl.busy = { k: 'use', s, t: 0, dur, kind: k, u: ix.u };
    pl.x = s.ix.stand[0];
    pl.z = s.ix.stand[1];
    pl.ry = s[2];
    anim(pl, 'idle');
    E.hint(pl, '<i>B</i> Stop');
    const hp = handPoint(I, m);
    const nm = pl.name;
    if (k === 'toggle' || k === 'lamp') {
      const v = !isOn(ix.u, ix.it);
      on[ix.u] = v;
      sfx('pick');
      if (ix.it === 'radio' || ix.it === 'speaker') {
        if (v) melody();
      }
    }
    if (k === 'snack') {
      pl.prop = prop('apple');
    }
    if (k === 'sandwich') pl.prop = prop('sandwich');
    if (k === 'read') pl.prop = prop('book');
    if (k === 'write') pl.prop = prop('paper', hp);
    if (k === 'cook') pl.prop = prop('pan', hp);
    if (k === 'water') E.useTool(pl, 'can', 1.3);
    if (k === 'laundry') pl.busy.x0 = m.g.position.x;
    if (k === 'lavi') E.callLavi(ix.u, ix.it);
    if (k === 'feed') {
      for (let i = 0; i < 10; i++)
        fx.push({
          d: el('iheart', '·'),
          t: -i * 0.08,
          x: hp.x + (Math.random() - 0.5) * 0.3,
          z: hp.z - 0.1,
          y: hp.y + 0.1,
          fall: 1,
        });
    }
    if (k === 'coat') say(`${nm} hung up a coat 🧥`, 1600, '#b98be0');
  };
  function handPoint(I, m) {
    const h = I.use.hand;
    const w = toW(I, m, h[0], h[2] - 0.06);
    return new T.Vector3(w[0], h[1], w[1]);
  }
  api.useTick = (pl, dt) => {
    const b = pl.busy;
    b.t += dt;
    const r = pl.p.root;
    r.position.set(pl.x, 0, pl.z);
    r.rotation.set(0, pl.ry, 0);
    const m = room.items.get(b.u);
    const I = m && infoOf(b.u, m);
    if (!I) {
      api.useEnd(pl);
      return;
    }
    const hp = handPoint(I, m);
    if (b.kind === 'cook' && Math.random() < dt * 5) puff(hp.x + (Math.random() - 0.5) * 0.2, hp.y + 0.1, hp.z);
    if (b.kind === 'wash' && Math.random() < dt * 6) bubbles(hp.x, hp.y + 0.05, hp.z, 1);
    if (b.kind === 'laundry') {
      m.g.position.x = b.x0 + Math.sin(b.t * 60) * 0.012;
      if (Math.random() < dt * 3) bubbles(hp.x, hp.y + 0.3, hp.z, 1);
    }
    if (b.kind === 'snack' && b.t > 1.3 && !b.ate) {
      b.ate = 1;
      sfx('pick');
      say(`${pl.name}: Yum! 🍎`, 1500, '#ff6b6b');
      E.hearts && E.hearts(pl.x, pl.z);
    }
    if (b.kind === 'sandwich' && b.t > 1.4 && !b.ate) {
      b.ate = 1;
      sfx('pick');
      say(`${pl.name}: Yum! 🥪`, 1500, '#ffb347');
    }
    if (b.kind === 'cook' && b.t > 3.0 && !b.ate) {
      b.ate = 1;
      sfx('pick');
      say(`${pl.name} made pancakes! 🥞`, 1800, '#ffb347');
      if (pl.prop) pl.prop.userData.cake.visible = true;
    }
    if (b.kind === 'read' && b.t > 1 && !b.said) {
      b.said = 1;
      say(`${pl.name} is reading 📖`, 1600, '#7cc3ee');
    }
    if (b.kind === 'type' && Math.random() < dt * 2) {
      const d = el('iheart', ['✉', '♪', '★', '✿'][(Math.random() * 4) | 0]);
      d.style.color = '#7cc3ee';
      fx.push({ d, t: 0, x: hp.x, z: hp.z, y: hp.y + 0.3 });
    }
    if (b.t >= b.dur) api.useEnd(pl);
  };
  api.useEnd = pl => {
    const b = pl.busy;
    if (pl.prop) {
      pl.prop.parent && pl.prop.parent.remove(pl.prop);
      pl.prop = null;
    }
    if (b && b.kind === 'laundry') {
      const m = room.items.get(b.u);
      if (m && b.x0 != null) m.g.position.x = b.x0;
    }
    pl.busy = null;
    anim(pl, 'idle');
    E.hint(pl, '');
  };
  function usePose(pl, b, w) {
    const m = room.items.get(b.u);
    if (!m) return;
    const I = infoOf(b.u, m);
    const hp = handPoint(I, m);
    const fwd = new T.Vector3(Math.sin(pl.ry), 0, Math.cos(pl.ry)),
      rt = new T.Vector3(-fwd.z, 0, fwd.x);
    const k = b.kind;
    const t = b.t;
    const ww = w * Math.min(1, t / 0.2, Math.max(0, (b.dur - t) / 0.25));
    const chest = new T.Vector3(pl.x, 0.62, pl.z).add(fwd.clone().multiplyScalar(0.2));
    if (k === 'toggle' || k === 'lamp' || k === 'feed' || k === 'lavi' || k === 'coat') {
      const tp =
        k === 'lavi'
          ? chest
              .clone()
              .add(fwd.clone().multiplyScalar(0.15))
              .add(new T.Vector3(0, 0.25 + Math.sin(t * 10) * 0.04, 0))
          : hp;
      E.reach(pl, 'R', tp, ww);
    } else if (k === 'snack' || k === 'sandwich') {
      const mouth = new T.Vector3(pl.x, 0.82, pl.z).add(fwd.clone().multiplyScalar(0.12));
      const tp =
        t < 0.7
          ? hp
          : t < 1.2
            ? hp.clone().lerp(mouth, (t - 0.7) / 0.5)
            : mouth.clone().add(new T.Vector3(0, Math.abs(Math.sin(t * 9)) * 0.02, 0));
      E.reach(pl, 'R', tp, ww);
      hold(pl, 'R', [0, -0.02, 0.04]);
    } else if (k === 'cook' || k === 'wash' || k === 'laundry' || k === 'type' || k === 'write') {
      const j = k === 'type' ? 0.02 : k === 'write' ? 0.03 : 0.05,
        sp = k === 'type' ? 22 : 9;
      E.reach(
        pl,
        'R',
        hp
          .clone()
          .add(rt.clone().multiplyScalar(0.07))
          .add(new T.Vector3(0, Math.max(0, Math.sin(t * sp)) * j, 0)),
        ww,
      );
      E.reach(
        pl,
        'L',
        hp
          .clone()
          .add(rt.clone().multiplyScalar(-0.07))
          .add(new T.Vector3(0, Math.max(0, Math.sin(t * sp + 2)) * j, 0)),
        ww,
      );
    } else if (k === 'read') {
      const tp = t < 0.7 ? hp : chest.clone().add(new T.Vector3(0, 0.05, 0));
      E.reach(pl, 'R', tp.clone().add(rt.clone().multiplyScalar(0.06)), ww);
      E.reach(pl, 'L', tp.clone().add(rt.clone().multiplyScalar(-0.06)), ww * (t < 0.7 ? 0 : 1));
      hold(pl, 'R', [-0.06, 0, 0.05]);
    }
  }
  function hold(pl, side, off) {
    if (!pl.prop) return;
    const h = E.boneOf(pl, 'hand' + side);
    if (!h) return;
    const p = h.getWorldPosition(new T.Vector3());
    const f = new T.Vector3(Math.sin(pl.ry), 0, Math.cos(pl.ry)),
      r = new T.Vector3(-f.z, 0, f.x);
    pl.prop.position
      .copy(p)
      .add(r.multiplyScalar(off[0]))
      .add(new T.Vector3(0, off[1], 0))
      .add(f.multiplyScalar(off[2]));
    pl.prop.rotation.set(0, pl.ry, 0);
  }
  function prop(k, at) {
    const g = new T.Group();
    const M = c => new T.MeshStandardMaterial({ color: c, roughness: 0.7 });
    if (k === 'apple') {
      const a = new T.Mesh(new T.SphereGeometry(0.05, 14, 10), M(0xe8414b));
      g.add(a);
      const l = new T.Mesh(new T.SphereGeometry(0.018, 8, 6), M(0x5fae48));
      l.scale.set(1, 0.5, 1.6);
      l.position.set(0.015, 0.05, 0);
      g.add(l);
    }
    if (k === 'sandwich') {
      for (const [y, c, h] of [
        [0, 0xf3d29a, 0.018],
        [0.018, 0x7cd35a, 0.01],
        [0.03, 0xff8a6a, 0.012],
        [0.045, 0xf3d29a, 0.018],
      ]) {
        const s = new T.Mesh(new T.BoxGeometry(0.11, h, 0.11), M(c));
        s.position.y = y;
        g.add(s);
      }
      g.rotation.y = 0.7;
    }
    if (k === 'book') {
      const c = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.02), M(0x8e63d2));
      g.add(c);
      const pg = new T.Mesh(new T.BoxGeometry(0.18, 0.13, 0.025), M(0xfffaf0));
      pg.position.z = 0.006;
      g.add(pg);
    }
    if (k === 'paper') {
      const p = new T.Mesh(new T.BoxGeometry(0.22, 0.005, 0.28), M(0xfffaf0));
      g.add(p);
      const pc = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.14, 6), M(0xffd447));
      pc.rotation.z = 1.2;
      pc.position.set(0.05, 0.02, 0.02);
      g.add(pc);
      g.position.copy(at);
      g.position.y += 0.01;
    }
    if (k === 'pan') {
      const p = new T.Mesh(new T.CylinderGeometry(0.14, 0.12, 0.04, 20), M(0x3a3a46));
      g.add(p);
      const h = new T.Mesh(new T.BoxGeometry(0.2, 0.02, 0.03), M(0x3a3a46));
      h.position.x = 0.22;
      g.add(h);
      const c = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.04, 20), M(0xf2b45a));
      c.position.y = 0.04;
      c.visible = false;
      g.add(c);
      g.userData.cake = c;
      g.position.copy(at);
      g.position.y += 0.02;
    }
    E.inkify(g, 0.004);
    E.sc.add(g);
    return g;
  }
  // lights, TV, radio, firefly jar: shown on the furniture itself
  const night = () => E.night();
  function isOn(u, it) {
    if (on[u] != null) return on[u];
    return /lamp/.test(it) ? night() > 0.45 : false;
  }
  api.isOn = isOn;
  const lit = new Map(); // u -> {mats, light, screen}
  api.tick = (dt, t) => {
    let lights = 0;
    for (const [u, m] of room.items) {
      const it = m.it;
      if (!/lamp|^tv$|radio|speaker|jar|laptop/.test(it)) continue;
      let L = lit.get(u);
      if (!L || L.g !== m.g) {
        L = setupLit(u, m);
        lit.set(u, L);
      }
      const v =
        isOn(u, it) || (it === 'laptop' && [...P.values()].some(q => q.busy && q.busy.k === 'use' && q.busy.u === u));
      for (const mt of L.mats) {
        mt.emissiveIntensity += ((v ? 1 : 0) - mt.emissiveIntensity) * Math.min(1, dt * 6);
      }
      if (L.light) {
        const want = v && lights < 5;
        if (want) lights++;
        L.light.intensity += ((want ? 1.4 : 0) - L.light.intensity) * Math.min(1, dt * 6);
      }
      if (L.screen) {
        L.screen.visible = v;
        if (v) {
          L.tt = (L.tt || 0) + dt;
          if (L.tt > 0.12) {
            L.tt = 0;
            drawTV(L, t);
          }
        }
      }
      if ((it === 'radio' || it === 'speaker') && v && Math.random() < dt * 1.6) {
        const w = m.g.getWorldPosition(new T.Vector3());
        const d = el('iheart', ['♪', '♫'][(Math.random() * 2) | 0]);
        d.style.color = ['#e7478f', '#7cc3ee', '#8e63d2'][(Math.random() * 3) | 0];
        fx.push({ d, t: 0, x: w.x + (Math.random() - 0.5) * 0.3, z: w.z, y: (m.g.position.y || 0) + 0.5 });
      }
      if (it === 'jar' && v && Math.random() < dt * 2) {
        const w = m.g.getWorldPosition(new T.Vector3());
        const d = el('iheart', '•');
        d.style.color = '#fff27a';
        fx.push({
          d,
          t: 0,
          x: w.x + (Math.random() - 0.5) * 0.5,
          z: w.z + (Math.random() - 0.5) * 0.3,
          y: (m.g.position.y || 0) + 0.3,
        });
      }
    }
  };
  function setupLit(u, m) {
    const g = m.g;
    const I = infoOf(u, m);
    const L = { g, mats: [], light: null, screen: null };
    const h = I.lb.y1 - I.lb.y0;
    if (/lamp/.test(m.it) || m.it === 'jar') {
      g.traverse(o => {
        if (!o.isMesh || o.material.side === T.BackSide || o.userData.ixfx) return;
        const bb = new T.Box3().setFromObject(o);
        const cy = (bb.min.y + bb.max.y) / 2;
        if (m.it === 'jar' || cy > I.lb.y0 + h * 0.55) {
          o.material = o.material.clone();
          o.material.emissive = new T.Color(m.it === 'jar' ? 0xfff27a : 0xffd99a);
          o.material.emissiveIntensity = 0;
          L.mats.push(o.material);
        }
      });
      const pl0 = new T.PointLight(0xffd6a0, 0, 3.6, 1.6);
      pl0.position.set(0, (I.lb.y1 - (g.position.y || 0) - 0.12) / (g.scale.y || 1), 0);
      pl0.userData.ixfx = 1;
      g.add(pl0);
      L.light = pl0;
    }
    if (m.it === 'tv' || m.it === 'laptop') {
      const cv = document.createElement('canvas');
      cv.width = 128;
      cv.height = 96;
      const tx = new T.CanvasTexture(cv);
      tx.colorSpace = T.SRGBColorSpace;
      const sw = (I.lb.x1 - I.lb.x0) * (m.it === 'tv' ? 0.72 : 0.6),
        sh = (I.lb.y1 - I.lb.y0) * (m.it === 'tv' ? 0.55 : 0.5);
      const pm = new T.Mesh(new T.PlaneGeometry(sw, sh), new T.MeshBasicMaterial({ map: tx, toneMapped: false }));
      pm.userData.ixfx = 1;
      const s = g.scale.x || 1;
      pm.scale.setScalar(1 / s);
      pm.position.set(
        0,
        ((I.lb.y0 + I.lb.y1) / 2 + (m.it === 'laptop' ? 0.04 : 0.02) - (g.position.y || 0)) / s,
        (I.lb.z1 + 0.006) / s,
      );
      if (m.it === 'laptop') {
        pm.position.z = (I.lb.z0 + 0.03) / s;
        pm.position.y = (I.lb.y1 - sh / 2 - 0.01) / s;
        pm.rotation.x = -0.18;
      }
      g.add(pm);
      L.screen = pm;
      L.cv = cv;
      L.tx = tx;
      pm.visible = false;
    }
    return L;
  }
  function drawTV(L, t) {
    const g = L.cv.getContext('2d'),
      w = 128,
      h = 96;
    const k = Math.floor(t / 4) % 3;
    g.fillStyle = ['#7cc3ee', '#ffd6e8', '#c9f2c7'][k];
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#7cd35a';
    g.fillRect(0, h * 0.72, w, h * 0.28);
    const x = ((t * 30) % (w + 40)) - 20;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(x, h * 0.55 - Math.abs(Math.sin(t * 6)) * 12, 9, 0, 7);
    g.fill();
    g.fillStyle = '#ffb3d1';
    g.beginPath();
    g.arc(x - 6, h * 0.5 - Math.abs(Math.sin(t * 6)) * 12, 3, 0, 7);
    g.arc(x + 6, h * 0.5 - Math.abs(Math.sin(t * 6)) * 12, 3, 0, 7);
    g.fill();
    g.fillStyle = '#ffd447';
    g.beginPath();
    g.arc(w * 0.82, h * 0.2, 9, 0, 7);
    g.fill();
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(((t * 12 + i * 50) % (w + 30)) - 15, 14 + i * 9, 7, 0, 7);
      g.fill();
    }
    L.tx.needsUpdate = true;
  }
  // little effects
  function bubbles(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const d = el('iheart', '○');
      d.style.color = '#bfe8ff';
      fx.push({ d, t: -i * 0.05, x: x + (Math.random() - 0.5) * 0.3, z: z + (Math.random() - 0.5) * 0.2, y });
    }
  }
  function puff(x, y, z) {
    const d = el('iheart', '☁');
    d.style.color = '#ffffff';
    fx.push({ d, t: 0, x, z, y });
  }
  let actx = null;
  function melody() {
    try {
      if (window.LSK && window.LSK.muted) return;
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const n = [523, 659, 784, 659, 698, 880, 784, 523];
      n.forEach((f, i) => {
        const o = actx.createOscillator(),
          gn = actx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        gn.gain.setValueAtTime(0, actx.currentTime + i * 0.22);
        gn.gain.linearRampToValueAtTime(0.05, actx.currentTime + i * 0.22 + 0.03);
        gn.gain.linearRampToValueAtTime(0, actx.currentTime + i * 0.22 + 0.2);
        o.connect(gn);
        gn.connect(actx.destination);
        o.start(actx.currentTime + i * 0.22);
        o.stop(actx.currentTime + i * 0.22 + 0.22);
      });
    } catch (e) {}
  }
  // Lavi and her furniture
  api.catSpot = (u, it) => {
    const m = room.items.get(u);
    if (!m) return null;
    const I = infoOf(u, m);
    const [cx, cz] = toW(I, m, (I.lb.x0 + I.lb.x1) / 2, (I.lb.z0 + I.lb.z1) / 2);
    if (it === 'catbed') {
      const ys = 0;
      return {
        x: cx,
        z: cz,
        y: Math.max(0.06, I.lb.y0 + 0.1),
        mode: 'nap',
        ax: cx,
        az: cz + (I.lb.z1 - I.lb.z0) / 2 + 0.2,
      };
    }
    if (it === 'cattower') {
      const top = I.lb.y1;
      const [tx, tz] = toW(I, m, -0.2 * I.sc, 0);
      return { x: tx, z: tz, y: top - 0.02, mode: 'sit', ax: cx, az: cz + 0.5 };
    }
    if (it === 'scratch') {
      const [sx, sz] = toW(I, m, 0, I.lb.z1 + 0.1);
      return { x: sx, z: sz, y: 0, mode: 'scratch', ax: sx, az: sz };
    }
    return null;
  };
  // where Lavi curls up next to a seated or sleeping person: the free cushion next to you, or at the foot of the bed
  api.curlSpot = pl => {
    const s = pl.busy && pl.busy.s,
      ix = s && s.ix;
    if (!ix) return null;
    const m = room.items.get(ix.u);
    if (!m) return null;
    const I = infoOf(ix.u, m);
    if (ix.kind === 'lie') {
      const sp = I.spots[ix.i];
      const [x, z] = toW(I, m, sp.lx + (I.spots.length > 1 ? 0 : 0.2), I.lb.z1 - 0.35);
      return { x, z, y: sp.ly };
    }
    if (ix.kind === 'sit') {
      for (let i = 0; i < I.spots.length; i++) {
        if (i === ix.i || taken(ix.u, i, null)) continue;
        const sp = I.spots[i];
        if (Math.abs(i - ix.i) > 1) continue;
        const [x, z] = toW(I, m, sp.lx, sp.lz + 0.06);
        return { x, z, y: sp.ly };
      }
    }
    return null;
  };
  return api;
}
