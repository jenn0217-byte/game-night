/* Jenga: one picture of the game */
/* the whole tower pre-rendered into an offscreen canvas (54 textured blocks), then ONE drawImage per frame.
   It is rebuilt only when the tower changes, and the next states are pre-built a few blocks per frame while you drag, so the
   change never stalls a frame. Never rebuilt while a finger is down. */
function twCompKey(T, top, s, dpr, dim, excl) {
  let leg = '';
  if (dim)
    for (let lv = 0; lv < top; lv++)
      for (let i = 0; i < 3; i++) leg += T[lv][i] === '1' && !twCan(T, lv, i) ? 'd' : '-';
  return { key: `${T.join()}|${top}|${s.toFixed(2)}|${dpr}|${leg}|${excl ? excl.lv + ',' + excl.i : ''}`, leg };
}
function twCompJob(st, T, s, dpr, dim, excl, maxLv) {
  const n = T.length,
    top = maxLv == null ? n : Math.min(n, maxLv),
    { key, leg } = twCompKey(T, top, s, dpr, dim, excl),
    C = TWV.comps || (TWV.comps = {});
  if (C[key]) {
    C[key].at = performance.now();
    return C[key];
  }
  const { CX, SY, LH } = TW3,
    x0 = -3 * CX * s - 6,
    y0 = -1.5 * s - top * LH * s - 6,
    w = Math.ceil(6 * CX * s + 12),
    h = Math.ceil((3 + top * LH) * s + 12);
  const ks = Object.keys(C);
  if (ks.length >= 6) {
    ks.sort((p, q) => C[p].at - C[q].at);
    delete C[ks[0]];
  }
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const prj = p => [(p[0] - p[1]) * CX * s - x0, ((p[0] + p[1] - 3) * SY - p[2]) * s - y0],
    list = [];
  for (let lv = 0; lv < top; lv++) {
    const row = T[lv],
      dimTop = lv === n - 1 ? 1 : lv === n - 2 && T[n - 1] !== '111' ? 0.9 : 0.7;
    for (let i = 0; i < 3; i++) {
      if (row[i] !== '1' || (excl && excl.lv === lv && excl.i === i)) continue;
      const o = { dimTop, dimSide: i < 2 ? 0.68 : 1 };
      if (leg[lv * 3 + i] === 'd') o.dim = 0.55;
      list.push([lv, i, o]);
    }
  }
  const e = (C[key] = { key, cv, c, prj, s, dpr, x0, y0, w, h, top, list, k: 0, done: false, at: performance.now() });
  TWV.cr = (TWV.cr || 0) + 1;
  return e;
}
function twCompRun(st, e, ms) {
  const t0 = performance.now();
  while (e.k < e.list.length) {
    const [lv, i, o] = e.list[e.k++];
    twBox(e.c, e.dpr, e.prj, e.s, twBlk(lv, i, st.seed), o);
    if (ms != null && performance.now() - t0 > ms) break;
  }
  if (e.k >= e.list.length) {
    e.done = true;
    e.list = null;
  }
  return e.done;
}
function twComposite(st, T, s, dpr, dim, excl, maxLv) {
  const e = twCompJob(st, T, s, dpr, dim, excl, maxLv);
  if (!e.done) twCompRun(st, e, null);
  return e;
}
/* the layers above the pull tumble (at most 8 layers = 24 blocks, so the fall stays cheap to draw); the rest stands */
const twFixN = (n, lv) => Math.max(n - 8, Math.min(Math.floor(n * 0.45), Math.max(0, lv - 1)));
function twPrebuild(st, T, s, dpr, dim, excl, maxLv) {
  if (!TWV.W) return;
  const e = twCompJob(st, T, s, dpr, dim, excl, maxLv == null ? null : maxLv);
  if (!e.done) {
    (TWV.jobs || (TWV.jobs = [])).push(e);
  }
}
function twJobs(st, spare) {
  const J = TWV.jobs;
  if (!J || !J.length) return false;
  const e = J[0];
  if (e.done || !TWV.comps[e.key] || twCompRun(st, e, spare)) J.shift();
  return true;
}
/* draw the composite; during the one sway it is drawn in horizontal strips, each shifted by its height (a shear) */
function twDrawComp(c, C, cx, by, f, sway, dpr) {
  const x = cx + C.x0 * f,
    y = by + C.y0 * f;
  if (!sway) {
    c.drawImage(C.cv, x, y, C.w * f, C.h * f);
    return;
  }
  const topZ = Math.max(TW3.LH, C.top * TW3.LH),
    bh = Math.max(14, TW3.LH * C.s * 0.5),
    n = Math.ceil(C.h / bh);
  for (let k = 0; k < n; k++) {
    const sy = k * bh,
      hh = Math.min(bh, C.h - sy),
      ym = sy + hh / 2,
      z = -(C.y0 + ym) / C.s,
      zf = Math.max(0, Math.min(1, z / topZ));
    c.drawImage(
      C.cv,
      0,
      Math.round(sy * dpr),
      C.cv.width,
      Math.round(hh * dpr),
      x + sway * zf,
      y + sy * f,
      C.w * f,
      hh * f,
    );
  }
}
const TWQ = { flatFall: true, fail: null };
const twRoll = r => (TWQ.fail != null ? !!TWQ.fail : twRnd() < twFail(r));

function twFrame(st, g) {
  const V = TWV,
    c = V.ctx,
    W = V.W,
    H = V.H,
    dpr = V.dpr,
    tn = performance.now();
  if (!c || !W) return;
  const dt = Math.min(0.05, Math.max(0, (tn - (st.lt || tn)) / 1000));
  twStep(st, tn);
  const { CX, SY, LH } = TW3,
    cam = twCam(st, tn),
    s = cam.s;
  let by = cam.by,
    cx = W / 2;
  if (st.bodies) {
    let mx = 0,
      my = 0,
      k = 0;
    for (const b of st.bodies)
      if (!b.fixed) {
        mx += b.p[0];
        my += b.p[1];
        k++;
      }
    if (k) {
      const tx = -((mx - my) / k) * CX * s * 0.8,
        ty = -((mx + my) / k - 3) * SY * s * 0.8,
        f = 1 - Math.exp(-dt * 5);
      st.fx = st.fx == null ? tx : st.fx + (tx - st.fx) * f;
      st.fy = st.fy == null ? ty : st.fy + (ty - st.fy) * f;
      cx += st.fx;
      by += st.fy;
    }
  }
  const ph = st.phase,
    sel = st.sel,
    mine = !st.remote && g.status === 'active' && g.turn === me && st.status !== 'done';
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = '#E3D6C4';
  c.fillRect(0, 0, W, H);
  const rk = W + 'x' + H + 'x' + dpr;
  if (V.roomKey !== rk) {
    V.room = twRoom(W, H, Math.min(2, dpr));
    V.roomKey = rk;
  }
  c.drawImage(V.room.cv, 0, by - V.room.A, W, V.room.RH);
  const prj = sx => p => [cx + (p[0] - p[1]) * CX * s + sx, by + ((p[0] + p[1] - 3) * SY - p[2]) * s],
    f0 = prj(0);
  const sway = twSwayAt(st, tn),
    risk = sel ? sel.r || 0 : 0,
    sR = twCamTarget(st, st.cam.mode).s,
    f = s / sR;
  st.hits = [];
  st.selPolys = null;
  if (st.bodies) {
    const sh = f0([1.5, 1.5, 0]);
    c.fillStyle = 'rgba(60,36,14,.22)';
    c.beginPath();
    c.ellipse(sh[0], sh[1], s * 2.6, s * 1.4, 0, 0, 7);
    c.fill();
    let fixN = 0;
    for (const b of st.bodies) if (b.fixed) fixN = Math.max(fixN, b.lv + 1);
    if (fixN) twDrawComp(c, twComposite(st, st.tower, sR, dpr, false, null, fixN), cx, by, f, 0, dpr);
    const ord = st.bodies
      .filter(b => !b.fixed)
      .sort((a, b) => a.p[0] + a.p[1] + a.p[2] * 0.9 - (b.p[0] + b.p[1] + b.p[2] * 0.9));
    for (const b of ord) twBox(c, dpr, f0, s, b, { flat: TWQ.flatFall });
  } else {
    const post = ['out', 'place', 'snap', 'check'].includes(ph) && st.next,
      T = post ? st.next.nt : st.tower,
      slot = post ? st.next.slot : null,
      n = T.length,
      topZ = Math.max(LH, n * LH);
    {
      const sc = f0([1.9, 1.2, 0]);
      c.setTransform(dpr, 0, 0, dpr * 0.56, dpr * (sc[0] + s * 0.4), dpr * sc[1]);
      const rg = c.createRadialGradient(0, 0, 0, 0, 0, s * 3.9);
      rg.addColorStop(0, 'rgba(66,40,16,.40)');
      rg.addColorStop(0.5, 'rgba(66,40,16,.17)');
      rg.addColorStop(1, 'rgba(66,40,16,0)');
      c.fillStyle = rg;
      c.beginPath();
      c.arc(0, 0, s * 3.9, 0, 7);
      c.fill();
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    c.fillStyle = 'rgba(50,28,10,.5)';
    c.beginPath();
    [
      [-0.1, -0.1],
      [3.12, -0.1],
      [3.12, 3.12],
      [-0.1, 3.12],
    ].forEach((q, k) => {
      const P = f0([q[0], q[1], 0]);
      k ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1]);
    });
    c.closePath();
    c.fill();
    const hitOn = !st.remote && (ph === 'idle' || ph === 'sel'),
      my = hitOn && mine;
    let legalN = 0,
      legalVis = 0,
      legalTop = -1,
      allN = 0;
    const dots = [];
    const excl = slot && ph !== 'check' ? slot : null;
    twDrawComp(c, twComposite(st, T, sR, dpr, false, excl, null), cx, by, f, sway, dpr);
    /* the block being pulled: the tower image still holds it in place; only the part outside the tower is drawn on top */
    if (sel && !post) {
      const lv = sel.lv,
        i = sel.i,
        b = twBlk(lv, i, st.seed),
        pj = prj(sway * (b.p[2] / topZ)),
        d = st.e * 3.05;
      b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2]];
      const o = {
        dimTop: 1,
        dimSide: 1,
        line: st.remote ? PCOL[other(me)] : twRisky(risk) ? '#FF3B30' : st.e > 0.05 ? '#34C759' : null,
      };
      const polys = twBox(c, dpr, pj, s, b, { only: true });
      st.selPolys = [polys[0]];
      st.selEnd = pj([b.p[0] + b.A[0] * b.ha, b.p[1] + b.A[1] * b.ha, b.p[2]]);
      st.selU = [(b.A[0] - b.A[1]) * CX, (b.A[0] + b.A[1]) * SY];
      st.selS = s;
      const out0 = Math.max(-b.ha, 3.02 - (b.p[0] * b.A[0] + b.p[1] * b.A[1]));
      if (out0 < b.ha) {
        const ob = Object.assign({}, b, { ha: (b.ha - out0) / 2 }),
          mid = (b.ha + out0) / 2;
        ob.p = [b.p[0] + b.A[0] * mid, b.p[1] + b.A[1] * mid, b.p[2]];
        const hull = twBox(c, dpr, pj, s, ob, { only: true });
        c.save();
        c.beginPath();
        hull.forEach(q => {
          c.moveTo(q[0][0], q[0][1]);
          q.slice(1).forEach(P => c.lineTo(P[0], P[1]));
          c.closePath();
        });
        c.clip();
        twBox(c, dpr, pj, s, b, o);
        c.restore();
      } else if (o.line) {
        c.strokeStyle = o.line;
        c.lineWidth = 2.2;
        c.beginPath();
        polys[0].forEach((P, k) => (k ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1])));
        c.closePath();
        c.stroke();
      }
    }
    if (slot) {
      const b = twBlk(slot.lv, slot.i, st.seed),
        pj = prj(0),
        o = { dimTop: 1, dimSide: slot.i < 2 ? 0.68 : 1 };
      if (ph === 'place') {
        twBox(c, dpr, pj, s, b, { ghost: 0.3 });
        const hv = Object.assign({}, b, { p: [b.p[0], b.p[1], b.p[2] + 1.15] });
        twBox(c, dpr, pj, s, hv, o);
      } else if (ph === 'snap') {
        const k = Math.min(1, (tn - st.pt0) / 350);
        b.p = [b.p[0], b.p[1], b.p[2] + (1 - twEaseOut(k)) * 1.15];
        twBox(c, dpr, pj, s, b, o);
      }
    }
    if (ph === 'out' && st.selDone) {
      const k = Math.min(1, (tn - st.pt0) / 420);
      if (k < 1) {
        const b = twBlk(st.selDone.lv, st.selDone.i, st.seed),
          d = 3.05 + k * 1.2;
        b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2] + k * 0.6];
        twBox(c, dpr, prj(0), s, b, { alpha: 1 - k, dimTop: 1, dimSide: 1 });
      }
    }
    if (hitOn)
      for (let lv = 0; lv < n; lv++) {
        const row = T[lv];
        for (let i = 0; i < 3; i++) {
          if (row[i] !== '1') continue;
          const b = twBlk(lv, i, st.seed),
            pj = prj(sway * (b.p[2] / topZ)),
            isSel = sel && sel.lv === lv && sel.i === i;
          if (my) {
            allN++;
            if (twCan(T, lv, i)) {
              legalN++;
              legalTop = Math.max(legalTop, lv);
              const yy = pj(b.p)[1];
              if (yy > 72 && yy < H - 58) legalVis++;
              if (!isSel) dots.push([b, pj]);
            }
          }
          if (isSel) continue;
          const polys = twBox(c, dpr, pj, s, b, { only: true }),
            hp = polys.filter(q => q.k !== 2 || lv === n - 1),
            e0 = polys[0],
            ce = [(e0[0][0] + e0[2][0]) / 2, (e0[0][1] + e0[2][1]) / 2];
          if (hp.length) st.hits.push({ lv, i, polys: hp, c: ce });
          /*
           * on my turn, blocks I can't pull are shaded (drawn over the tower image, so the image
           * itself never changes with the turn)
           */
          if (my && !twCan(T, lv, i)) {
            const above = lv + 1 < n ? T[lv + 1] : '000';
            c.fillStyle = 'rgba(40,24,10,.42)';
            for (const q of polys) {
              if (q.k === 1 && i < 2 && row[i + 1] === '1') continue;
              if (q.k === 2 && above === '111') continue;
              c.beginPath();
              q.forEach((P, k) => (k ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1])));
              c.closePath();
              c.fill();
            }
          }
        }
      }
    /* once the tower is gappy, mark every block you may pull with a pink dot on its visible end */
    if (legalN && legalN <= allN * 0.6)
      for (const [b, pj] of dots) {
        const P = pj([b.p[0] + Math.abs(b.A[0]) * b.ha, b.p[1] + Math.abs(b.A[1]) * b.ha, b.p[2]]);
        c.fillStyle = '#FF7DB6';
        c.strokeStyle = 'rgba(40,22,6,.85)';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(P[0], P[1], 4.5, 0, 7);
        c.fill();
        c.stroke();
      }
    st.legalOff = my && legalN > 0 && !legalVis;
    /* nothing pullable on screen at the start of my turn: glide to the nearest legal layer */
    if (my && ph === 'idle' && st.legalOff && st.autoPan !== st.moves && !st.ptr && !st.cam.from) {
      st.autoPan = st.moves;
      twPanTo(st, legalTop);
      twCamTo(st, 'def', 550);
      st.dirty = 3;
    }
  }
  /* bracket + arrows on the selected block (static while you aim: nothing moves under the finger) */
  if (sel && st.selPolys && ['sel', 'auto', 'rpull'].includes(ph)) {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    st.selPolys.forEach(q =>
      q.forEach(P => {
        x0 = Math.min(x0, P[0]);
        y0 = Math.min(y0, P[1]);
        x1 = Math.max(x1, P[0]);
        y1 = Math.max(y1, P[1]);
      }),
    );
    x0 -= 6;
    y0 -= 6;
    x1 += 6;
    y1 += 6;

    const red = twRisky(risk) && !st.remote,
      col = st.remote ? PCOL[other(me)] : '#FFFFFF',
      L = Math.min(12, (x1 - x0) / 3, (y1 - y0) / 2);
    c.save();
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x0, y1, 1, -1],
      [x1, y1, -1, -1],
    ].forEach(([x, y, a, b2]) => {
      c.moveTo(x + a * L, y);
      c.lineTo(x, y);
      c.lineTo(x, y + b2 * L);
    });
    c.stroke();
    if (ph === 'sel' && !st.remote && st.e < 0.6) {
      const u = [st.selU[0], st.selU[1]],
        ul = Math.hypot(u[0], u[1]),
        ux = u[0] / ul,
        uy = u[1] / ul,
        nx = -uy,
        ny = ux,
        E = st.selEnd;
      c.lineJoin = 'round';
      for (let k = 0; k < 3; k++) {
        const d = 20 + k * 19,
          qx = E[0] + ux * d,
          qy = E[1] + uy * d;
        c.globalAlpha = 1 - k * 0.22;
        const pth = () => {
          c.beginPath();
          c.moveTo(qx - ux * 8 + nx * 12, qy - uy * 8 + ny * 12);
          c.lineTo(qx + ux * 6, qy + uy * 6);
          c.lineTo(qx - ux * 8 - nx * 12, qy - uy * 8 - ny * 12);
        };
        pth();
        c.strokeStyle = 'rgba(40,22,6,.9)';
        c.lineWidth = 9;
        c.stroke();
        pth();
        c.strokeStyle = red ? '#FF3B30' : '#FF7DB6';
        c.lineWidth = 5;
        c.stroke();
      }
      c.globalAlpha = 1;
      /* first-time hint: a finger shows the drag until this phone has pulled once */
      if (!twDragged() && st.e < 0.05) {
        const k = (tn / 1300) % 1,
          fx = E[0] + ux * (4 + k * 62),
          fy = E[1] + uy * (4 + k * 62) + 14;
        c.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
        c.fillStyle = 'rgba(255,255,255,.95)';
        c.strokeStyle = 'rgba(40,22,6,.85)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(fx, fy, 13, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(40,22,6,.85)';
        c.beginPath();
        c.arc(fx, fy, 5, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
    }
    c.restore();
    if (red) {
      const tx = x1 + 2,
        ty = y0 - 4;
      c.fillStyle = '#FF3B30';
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(tx, ty - 11);
      c.lineTo(tx + 11, ty + 8);
      c.lineTo(tx - 11, ty + 8);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.font = '900 12px Nunito,system-ui,sans-serif';
      c.textAlign = 'center';
      c.fillText('!', tx, ty + 6);
      c.textAlign = 'left';
    }
  }
  /* HUD (fades out while blocks fly so it never covers the fall) */
  const hudA = ph === 'collapse' ? Math.max(0, 1 - (tn - st.ct0) / 250) : 1;
  if (hudA <= 0) return;
  c.globalAlpha = hudA;
  const font = (w, z) => `${w} ${z}px Nunito,system-ui,sans-serif`;

  if ((st.panMax || 0) > 4 && st.cam.mode === 'def' && !st.bodies) {
    const th = H - 150,
      ty0 = 78,
      vis = Math.max(28, (th * H) / (H + st.panMax)),
      y = ty0 + (th - vis) * (1 - st.pan / st.panMax);
    c.fillStyle = 'rgba(30,20,12,.18)';
    rrect(c, W - 9, ty0, 4, th, 2);
    c.fill();
    c.fillStyle = 'rgba(30,20,12,.55)';
    rrect(c, W - 9, y, 4, vis, 2);
    c.fill();
  }
  const wkY = 112; // one centre chip: what is happening now
  const chip = (txt, bg, fg, y) => {
    c.font = font(900, 13);
    const w2 = Math.min(W - 24, c.measureText(txt).width + 30),
      x2 = (W - w2) / 2;
    c.fillStyle = bg;
    rrect(c, x2, y, w2, 28, 14);
    c.fill();
    c.fillStyle = fg;
    c.textAlign = 'center';
    c.fillText(txt, W / 2, y + 18.5, W - 48);
    c.textAlign = 'left';
  };

  if (sel && ['sel', 'auto'].includes(ph) && !st.remote && (twRisky(risk) || st.e > 0.05))
    chip(
      twRisky(risk)
        ? 'Risky block' + (st.e > 0.05 ? ` · ${Math.round(st.e * 100)}% out` : '')
        : `${Math.round(st.e * 100)}% out`,
      twRisky(risk) ? 'rgba(255,59,48,.9)' : 'rgba(30,20,12,.7)',
      '#fff',
      wkY,
    );
  else if (ph === 'check') {
    const k = Math.min(1, (tn - st.pt0) / (st.remote ? 400 : 500)),
      w2 = 150,
      x2 = (W - w2) / 2,
      y2 = wkY;
    c.fillStyle = 'rgba(30,20,12,.7)';
    rrect(c, x2, y2, w2, 34, 12);
    c.fill();
    c.fillStyle = '#fff';
    c.font = font(900, 13);
    c.textAlign = 'center';
    c.fillText('Holding steady…', W / 2, y2 + 16);
    c.textAlign = 'left';
    c.fillStyle = 'rgba(255,255,255,.2)';
    rrect(c, x2 + 14, y2 + 23, w2 - 28, 4, 2);
    c.fill();
    c.fillStyle = '#34C759';
    rrect(c, x2 + 14, y2 + 23, (w2 - 28) * k, 4, 2);
    c.fill();
  } else if (st.recap && !st.remote && ph === 'idle' && g.status === 'active') {
    c.font = font(900, 13);
    const rw = Math.min(W - 24, c.measureText(st.recap).width + 30),
      rx = (W - rw) / 2,
      ry = wkY;
    c.fillStyle = 'rgba(30,20,12,.74)';
    rrect(c, rx, ry, rw, 28, 14);
    c.fill();
    c.fillStyle = PCOL[other(me)] || '#fff';
    c.beginPath();
    c.arc(rx + 13, ry + 14, 4, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText(st.recap, W / 2 + 5, ry + 18.5, W - 48);
    c.textAlign = 'left';
  }
  const hintT = ph === 'idle' && st.legalOff ? 'Swipe up to see the blocks you can pull ↑' : TWV.hint;
  if (hintT && !['collapse', 'check', 'snap', 'place', 'out'].includes(ph)) {
    c.font = font(900, 14);
    const tw3 = Math.min(W - 24, c.measureText(hintT).width + 28);
    c.fillStyle = 'rgba(255,255,255,.94)';
    rrect(c, (W - tw3) / 2, H - 46, tw3, 32, 16);
    c.fill();
    c.fillStyle = '#2A1A0C';
    c.textAlign = 'center';
    c.fillText(hintT, W / 2, H - 25.5, W - 40);
    c.textAlign = 'left';
  }
  c.globalAlpha = 1;
}
