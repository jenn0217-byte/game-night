/* Rhythm Rock: your own character plays guitar on the stage */
window.__wkGtr = (() => {
  const N = 8,
    by = new Map();
  let G = null,
    emo = null,
    dead = false,
    chain = Promise.resolve();
  /* guitar, held between the two hands of the pose */
  const gtr = (col, noStrum) => (p, sc, T) => {
    const w = n => p.bones[n].getWorldPosition(new T.Vector3()),
      L = w('handL'),
      R0 = w('handR'),
      hip = w('hips'),
      ch = w('chest'),
      H = ch.y - hip.y;
    /* the strings pass under the picking hand; if that arm is up, the guitar hangs where it was */ const R = noStrum
      ? new T.Vector3(hip.x - (L.x - hip.x) * 0.42, hip.y + H * 0.42, ch.z + H * 0.62)
      : R0;
    const X = L.clone().sub(R).normalize(),
      Z = new T.Vector3(0, 0, 1);
    Z.sub(X.clone().multiplyScalar(Z.dot(X))).normalize();
    const Y = Z.clone().cross(X);
    const g = new T.Group(),
      u = L.distanceTo(R);
    const M = (c, o) =>
        new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.32, metalness: 0.05 }, o || {})),
      add = (ge, m, x, y, z) => {
        const e = new T.Mesh(ge, m);
        e.position.set(x || 0, y || 0, z || 0);
        g.add(e);
        return e;
      };
    const s = new T.Shape();
    s.moveTo(0.34, 0.1);
    s.bezierCurveTo(0.44, 0.34, 0.62, 0.4, 0.6, 0.3);
    s.bezierCurveTo(0.52, 0.46, 0.18, 0.36, 0.02, 0.27);
    s.bezierCurveTo(-0.2, 0.24, -0.32, 0.44, -0.52, 0.36);
    s.bezierCurveTo(-0.76, 0.24, -0.76, -0.24, -0.52, -0.36);
    s.bezierCurveTo(-0.32, -0.44, -0.18, -0.24, 0.02, -0.27);
    s.bezierCurveTo(0.16, -0.34, 0.4, -0.44, 0.5, -0.3);
    s.bezierCurveTo(0.5, -0.2, 0.38, -0.2, 0.34, -0.1);
    s.closePath();
    const bg = new T.ExtrudeGeometry(s, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 14,
    });
    add(bg, M(col), 0, 0, -0.1);
    const pg = new T.Shape();
    pg.absellipse(-0.12, -0.1, 0.34, 0.17, 0, 6.3, false, -0.25);
    add(new T.ExtrudeGeometry(pg, { depth: 0.012, bevelEnabled: false, curveSegments: 18 }), M('#FF5CA0'), 0, 0, 0.026);
    add(new T.BoxGeometry(1.35, 0.095, 0.06), M('#7A4A2B', { roughness: 0.5 }), 0.95, 0, 0.03);
    add(new T.BoxGeometry(1.3, 0.085, 0.012), M('#3A2430', { roughness: 0.6 }), 0.95, 0, 0.066);
    for (let i = 0; i < 9; i++)
      add(new T.BoxGeometry(0.012, 0.085, 0.006), M('#E9E4DA', { metalness: 0.6 }), 0.42 + i * 0.13, 0, 0.075);
    const hs = new T.Shape();
    hs.moveTo(0, -0.05);
    hs.lineTo(0.06, -0.09);
    hs.lineTo(0.36, -0.05);
    hs.quadraticCurveTo(0.42, 0.06, 0.32, 0.12);
    hs.lineTo(0.04, 0.1);
    hs.lineTo(0, 0.05);
    add(
      new T.ExtrudeGeometry(hs, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      }),
      M(col),
      1.6,
      0,
      0,
    );
    for (let i = 0; i < 4; i++)
      add(
        new T.SphereGeometry(0.03, 10, 8),
        M('#F2F2F7', { metalness: 0.5 }),
        1.68 + i * 0.075,
        0.15 - i * 0.006,
        0.03,
      );
    for (const x of [-0.3, 0.02]) add(new T.BoxGeometry(0.08, 0.2, 0.03), M('#2A2D3A'), x, 0, 0.045);
    add(new T.BoxGeometry(0.05, 0.22, 0.04), M('#D9DCE6', { metalness: 0.7 }), -0.47, 0, 0.045);
    for (const [x, y] of [
      [-0.42, -0.25],
      [-0.28, -0.28],
    ])
      add(new T.CylinderGeometry(0.035, 0.035, 0.04, 14), M('#FFD25E'), x, y, 0.05).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++)
      add(new T.BoxGeometry(2.05, 0.005, 0.005), M('#fff', { metalness: 0.8 }), 0.57, -0.03 + i * 0.02, 0.083);
    const k = u / 0.98;
    g.scale.setScalar(k);
    g.matrixAutoUpdate = true;
    const B = new T.Matrix4().makeBasis(X, Y, Z);
    g.quaternion.setFromRotationMatrix(B);
    g.position
      .copy(R)
      .addScaledVector(X, k * 0.12)
      .addScaledVector(Z, -k * 0.05);
    sc.add(g);
  };
  async function clip(ch) {
    if (G.clip('rock_set')) return true;
    emo = emo || import((window.GN3D_ROOT || '/') + 'games/gnemote.js?v=67');
    const m = await emo,
      P = G.make(ch);
    try {
      m.install(G, P);
    } finally {
      try {
        G.people.delete(P);
      } catch (e) {
        report(e);
      }
      try {
        P.dispose();
      } catch (e) {
        report(e);
      }
    }
    return !!G.clip('rock_set');
  }
  async function make(ch, o) {
    const kk = 'rock67' + JSON.stringify(ch);
    for (let i = 1; i <= N; i++) {
      const c = await __gnKeep.get(kk, 'r' + i);
      if (!c) break;
      o.im[i] = c;
    }
    if (o.im[N]) {
      o.ok = 1;
      return;
    }
    G = G || (window.GN3DM ? await window.GN3DM() : null);
    if (!G) {
      dead = true;
      return;
    }
    const L = G.look(ch);
    await G.preload({ c3: L });
    if (!(await clip(ch))) {
      dead = true;
      return;
    }
    for (let i = 1; i <= N; i++) {
      if (o.im[i]) continue;
      o.im[i] = G.snapshot(
        { c3: L },
        {
          w: 456,
          h: 460,
          anim: 'rock_set',
          t: Math.min(1.599, i * 0.2),
          yaw: -0.12,
          y0: -0.06,
          y1: 1.2,
          prep: gtr('#FFFFFF', i === 8),
        },
      );
      __gnKeep.put(kk, 'r' + i, o.im[i]);
      await new Promise(r => setTimeout(r, 28));
    }
    o.ok = 1;
  }
  return ch => {
    if (dead || !ch) return null;
    let k;
    try {
      k = JSON.stringify(ch);
    } catch (_) {
      return null;
    }
    let o = by.get(k);
    if (!o) {
      if (by.size > 2) by.delete(by.keys().next().value);
      by.set(k, (o = { im: [] }));
      const c = JSON.parse(k);
      chain = chain
        .then(() => make(c, o))
        .catch(e => {
          console.warn('rock frames', e && e.message);
          dead = true;
        });
    }
    return o.ok ? o.im : null;
  };
})();
/* the stage: amp towers, riser, spot, guitarist. One drawing of the still parts, kept. */
(() => {
  let set = null,
    sk = '';
  const RM = () => {
    try {
      return matchMedia('(prefers-reduced-motion:reduce)').matches;
    } catch (_) {
      return false;
    }
  };
  const amp = (g, x, y, w, h) => {
    g.fillStyle = '#120A24';
    g.strokeStyle = '#120A24';
    g.lineWidth = 0.7;
    g.lineJoin = 'round';
    g.beginPath();
    g.roundRect(x, y, w, h, 1.2);
    g.fill();
    g.stroke();
    const q = g.createLinearGradient(x, 0, x + w, 0);
    q.addColorStop(0, '#4A3A78');
    q.addColorStop(1, '#2C2050');
    g.fillStyle = q;
    g.beginPath();
    g.roundRect(x + 0.4, y + 0.4, w - 0.8, h - 0.8, 1);
    g.fill();
    g.fillStyle = '#FF5CA0';
    g.beginPath();
    g.roundRect(x + 1.1, y + 1.1, w - 2.2, 1.8, 0.5);
    g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x + 2.2 + (i * (w - 4.4)) / 3, y + 2, 0.42, 0, 7);
      g.fill();
    }
    const r = (w - 3.2) / 4.3;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const X = x + w / 2 + (i ? 1 : -1) * r * 1.06,
          Y = y + 3.6 + r + j * r * 2.12;
        if (Y + r > y + h - 0.4) continue;
        g.fillStyle = '#120A24';
        g.beginPath();
        g.arc(X, Y, r, 0, 7);
        g.fill();
        const c = g.createRadialGradient(X - r * 0.3, Y - r * 0.35, 0, X, Y, r);
        c.addColorStop(0, '#7C6CB4');
        c.addColorStop(0.45, '#3B2C66');
        c.addColorStop(1, '#1E1438');
        g.fillStyle = c;
        g.beginPath();
        g.arc(X, Y, r * 0.86, 0, 7);
        g.fill();
        g.fillStyle = '#A99BDD';
        g.beginPath();
        g.arc(X, Y, r * 0.26, 0, 7);
        g.fill();
      }
  };
  window.__wkRockStage = function (c, S, t) {
    const H = S.H,
      y0 = H * 0.36,
      F = window.__wkGtr && __wkGtr(CH.get(me)),
      K = ARS.k * ARS.dpr,
      id = H.toFixed(1) + '|' + K.toFixed(2),
      top = 17,
      hgt = Math.min(46, (y0 - top) * 1.04),
      fy = y0 - 1.5;
    if (sk !== id) {
      sk = id;
      set = document.createElement('canvas');
      set.width = Math.ceil(100 * K);
      set.height = Math.ceil((y0 + 8) * K);
      const g = set.getContext('2d');
      g.setTransform(K, 0, 0, K, 0, 0);
      const ah = Math.min(24, (y0 - top) * 0.56),
        aw = ah * 0.72;
      for (const sx of [-1, 1]) {
        amp(g, 50 + sx * (27 + aw / 2) - aw / 2, fy - 3.4 - ah, aw, ah);
        amp(g, 50 + sx * (27 + aw * 1.42) - aw * 0.36, fy - 2.6 - ah * 0.72, aw * 0.72, ah * 0.72);
      }
      g.fillStyle = '#1A0C36';
      g.beginPath();
      g.ellipse(50, fy + 1.6, 31, 5.6, 0, 0, 7);
      g.fill();
      g.fillRect(19, fy - 1.5, 62, 3.2);
      const q = g.createLinearGradient(19, 0, 81, 0);
      q.addColorStop(0, '#7B3FC9');
      q.addColorStop(0.5, '#C08BFF');
      q.addColorStop(1, '#7B3FC9');
      g.fillStyle = q;
      g.beginPath();
      g.ellipse(50, fy - 1.4, 31, 5.2, 0, 0, 7);
      g.fill();
      g.fillStyle = '#8E52DC';
      g.beginPath();
      g.ellipse(50, fy - 1.2, 28.6, 4.4, 0, 0, 7);
      g.fill();
    }
    c.drawImage(set, 0, 0, 100, set.height / K);
    const spb = 60 / (S.bpm || 120),
      b = (S.t || 0) / spb,
      bt = Math.floor(b),
      fr = b - bt,
      hot = Math.min(1, (S.combo || 0) / 30),
      rm = RM(),
      fx = 50;
    /* lamps on the riser */ for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.12 + (0.76 * i) / 8),
        X = 50 - Math.cos(a) * 30,
        Y = fy + 0.6 + Math.sin(a) * 4.6,
        on = rm || ((bt + i) & 1) === 0;
      c.fillStyle = on ? '#fff' : '#5B3A92';
      c.beginPath();
      c.arc(X, Y, 0.75, 0, 7);
      c.fill();
      if (on && !rm) {
        c.globalAlpha = 0.35 * (1 - fr);
        c.fillStyle = '#FF9CC8';
        c.beginPath();
        c.arc(X, Y, 1.9, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
    }
    c.save();
    c.globalCompositeOperation = 'lighter';
    const sp = c.createRadialGradient(fx, fy - hgt * 0.45, 2, fx, fy - hgt * 0.45, hgt * 0.72);
    sp.addColorStop(0, `rgba(255,190,235,${0.32 + 0.25 * hot})`);
    sp.addColorStop(1, 'rgba(255,120,210,0)');
    c.fillStyle = sp;
    c.fillRect(0, top - 6, 100, y0 - top + 12);
    c.restore();
    if (!F) return;
    /* which pose: a hit strums, a streak leans back, every tenth note jumps, a wrong note winces */
    const now = S.t || 0,
      hit = S.flash ? now - S.flash[1] : 9,
      bad = S.bad != null && S.bad > -90 ? now - S.bad : 9;
    let p,
      y = 0,
      sq = 1;
    if ((S.combo || 0) >= 10 && S.combo % 10 === 0 && S._jc !== S.combo) {
      S._jc = S.combo;
      S._jt = now;
    }
    if (!S.combo) S._jc = 0;
    const j = S._jt != null ? now - S._jt : 9;
    if (S.over || now > S.len - 0.1) p = S.failed ? 7 : 8;
    else if (j >= 0 && j < 0.55 && !rm) {
      p = 6;
      y = -Math.sin((j / 0.55) * Math.PI) * 5 * Math.min(1, (y0 - top) / 52);
    } else if (bad >= 0 && bad < 0.4) p = 7;
    else if (hit >= 0 && hit < 0.13) p = 2;
    else if ((S.combo || 0) >= 20 && (bt & 7) < 4) p = 5;
    else if ((bt & 3) === 1) p = 3;
    else if ((bt & 3) === 3) p = 4;
    else p = 1;
    if (!rm) {
      sq = 1 - 0.022 * Math.max(0, 1 - fr * 2.6);
      if (p === 7) y += 0.3;
    }
    const im = F[p] || F[1],
      h = hgt * 1.2,
      w = (h * im.width) / im.height;
    c.fillStyle = 'rgba(30,8,60,.45)';
    c.beginPath();
    c.ellipse(fx, fy - 1, w * 0.2 * (1 + y * 0.04), 1.7 * (1 + y * 0.05), 0, 0, 7);
    c.fill();
    c.save();
    c.translate(fx + w * 0.0, fy + h * 0.045 + y);
    c.scale(2 - sq, sq);
    c.drawImage(im, -w / 2, -h, w, h);
    c.restore();
    /* notes float off the guitar on every hit */
    const Q = S._nn || (S._nn = []);
    if (S.flash && S.flash !== S._nf) {
      S._nf = S.flash;
      if (!rm) Q.push({ t: now, x: fx + (Q.length % 2 ? 1 : -1) * (9 + Math.random() * 7), l: S.flash[0] });
    }
    while (Q.length && now - Q[0].t > 0.9) Q.shift();
    for (const q of Q) {
      const u = (now - q.t) / 0.9,
        X = q.x + Math.sin(u * 6 + q.l) * 1.6,
        Y = fy - h * 0.42 - u * 13;
      c.globalAlpha = 1 - u * u;
      c.fillStyle = ['#2BD96B', '#FF5A5A', '#FFD25E', '#4DA8FF', '#FF9A3D'][q.l] || '#fff';
      c.strokeStyle = '#fff';
      c.lineWidth = 0.35;
      c.beginPath();
      c.ellipse(X, Y, 1.5, 1.1, -0.35, 0, 7);
      c.fill();
      c.stroke();
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(X + 1.25, Y - 0.3);
      c.lineTo(X + 1.25, Y - 4);
      c.quadraticCurveTo(X + 2.8, Y - 3.6, X + 2.7, Y - 2);
      c.stroke();
    }
    c.globalAlpha = 1;
  };
})();
