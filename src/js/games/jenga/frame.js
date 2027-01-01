/* Jenga: one picture of the game */
/* the whole tower pre-rendered into an offscreen canvas (54 textured blocks), then ONE drawImage per frame.
   It is rebuilt only when the tower changes, and the next states are pre-built a few blocks per frame while you drag, so the
   change never stalls a frame. Never rebuilt while a finger is down. */
function towerPictureKey(T, top, scale, dpr, dim, excl) {
  let leg = '';
  if (dim)
    for (let level = 0; level < top; level++)
      for (let i = 0; i < 3; i++) leg += T[level][i] === '1' && !canPullBlock(T, level, i) ? 'd' : '-';
  return { key: `${T.join()}|${top}|${scale.toFixed(2)}|${dpr}|${leg}|${excl ? excl.lv + ',' + excl.i : ''}`, leg };
}
function towerPictureJob(state, T, scale, dpr, dim, excl, maxLv) {
  const count = T.length,
    top = maxLv == null ? count : Math.min(count, maxLv),
    { key, leg } = towerPictureKey(T, top, scale, dpr, dim, excl),
    comps = towerView.comps || (towerView.comps = {});
  if (comps[key]) {
    comps[key].at = performance.now();
    return comps[key];
  }
  const { CX, SY, LH } = TOWER_VIEW,
    x0 = -3 * CX * scale - 6,
    y0 = -1.5 * scale - top * LH * scale - 6,
    w = Math.ceil(6 * CX * scale + 12),
    h = Math.ceil((3 + top * LH) * scale + 12);
  const cacheKeys = Object.keys(comps);
  if (cacheKeys.length >= 6) {
    cacheKeys.sort((p, q) => comps[p].at - comps[q].at);
    delete comps[cacheKeys[0]];
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const prj = p => [(p[0] - p[1]) * CX * scale - x0, ((p[0] + p[1] - 3) * SY - p[2]) * scale - y0],
    list = [];
  for (let level = 0; level < top; level++) {
    const row = T[level],
      dimTop = level === count - 1 ? 1 : level === count - 2 && T[count - 1] !== '111' ? 0.9 : 0.7;
    for (let i = 0; i < 3; i++) {
      if (row[i] !== '1' || (excl && excl.lv === level && excl.i === i)) continue;
      const o = { dimTop, dimSide: i < 2 ? 0.68 : 1 };
      if (leg[level * 3 + i] === 'd') o.dim = 0.55;
      list.push([level, i, o]);
    }
  }
  const e = (comps[key] = {
    key,
    cv: canvas,
    c: ctx,
    prj,
    s: scale,
    dpr,
    x0,
    y0,
    w,
    h,
    top,
    list,
    k: 0,
    done: false,
    at: performance.now(),
  });
  towerView.cr = (towerView.cr || 0) + 1;
  return e;
}
function towerPictureRun(st, job, ms) {
  const startTime = performance.now();
  while (job.k < job.list.length) {
    const [lv, i, o] = job.list[job.k++];
    towerBox(job.c, job.dpr, job.prj, job.s, towerBlock(lv, i, st.seed), o);
    if (ms != null && performance.now() - startTime > ms) break;
  }
  if (job.k >= job.list.length) {
    job.done = true;
    job.list = null;
  }
  return job.done;
}
function composeTower(state, THREE, s, dpr, dim, excl, maxLv) {
  const e = towerPictureJob(state, THREE, s, dpr, dim, excl, maxLv);
  if (!e.done) towerPictureRun(state, e, null);
  return e;
}
/* the layers above the pull tumble (at most 8 layers = 24 blocks, so the fall stays cheap to draw); the rest stands */
const fixedTowerLevels = (n, level) => Math.max(n - 8, Math.min(Math.floor(n * 0.45), Math.max(0, level - 1)));
function towerPrebuild(state, THREE, s, dpr, dim, excl, maxLv) {
  if (!towerView.W) return;
  const e = towerPictureJob(state, THREE, s, dpr, dim, excl, maxLv == null ? null : maxLv);
  if (!e.done) {
    (towerView.jobs || (towerView.jobs = [])).push(e);
  }
}
function towerJobs(tower, spare) {
  const jobs = towerView.jobs;
  if (!jobs || !jobs.length) return false;
  const job = jobs[0];
  if (job.done || !towerView.comps[job.key] || towerPictureRun(tower, job, spare)) jobs.shift();
  return true;
}
/* draw the composite; during the one sway it is drawn in horizontal strips, each shifted by its height (a shear) */
function towerDrawPicture(ctx, C, cx, by, f, sway, dpr) {
  const x = cx + C.x0 * f,
    y = by + C.y0 * f;
  if (!sway) {
    ctx.drawImage(C.cv, x, y, C.w * f, C.h * f);
    return;
  }
  const topZ = Math.max(TOWER_VIEW.LH, C.top * TOWER_VIEW.LH),
    bh = Math.max(14, TOWER_VIEW.LH * C.s * 0.5),
    n = Math.ceil(C.h / bh);
  for (let k = 0; k < n; k++) {
    const sy = k * bh,
      hh = Math.min(bh, C.h - sy),
      ym = sy + hh / 2,
      z = -(C.y0 + ym) / C.s,
      zf = Math.max(0, Math.min(1, z / topZ));
    ctx.drawImage(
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
const towerQuality = { flatFall: true, fail: null };
const towerRoll = r => (towerQuality.fail != null ? !!towerQuality.fail : towerRandomFrom() < towerFail(r));

/* the blocks that stay put on your turn, as one dark layer of its own: drawn from back to front like the tower,
   so that a block in front covers the shade of those behind it */
let towerShadeCanvas = null;
function towerShadeLayer(canvas, dpr) {
  const layer = (towerShadeCanvas = towerShadeCanvas || document.createElement('canvas'));
  if (layer.width !== canvas.width || layer.height !== canvas.height) {
    layer.width = canvas.width;
    layer.height = canvas.height;
  }
  const shade = layer.getContext('2d');
  shade.setTransform(1, 0, 0, 1, 0, 0);
  shade.clearRect(0, 0, layer.width, layer.height);
  shade.setTransform(dpr, 0, 0, dpr, 0, 0);
  shade.lineJoin = 'round';
  shade.fillStyle = shade.strokeStyle = 'rgb(40,24,10)';
  return shade;
}
function shadeTowerBlock(shade, polys, dark) {
  shade.beginPath();
  for (const q of polys) {
    q.forEach((P, k) => (k ? shade.lineTo(P[0], P[1]) : shade.moveTo(P[0], P[1])));
    shade.closePath();
  }
  shade.globalCompositeOperation = dark ? 'source-over' : 'destination-out';
  shade.lineWidth = dark ? 0.6 : 1;
  shade.fill();
  shade.stroke();
}
function towerFrame(state, game) {
  const view = towerView,
    ctx = view.ctx,
    width = view.W,
    height = view.H,
    dpr = view.dpr,
    time = performance.now();
  if (!ctx || !width) return;
  const dt = Math.min(0.05, Math.max(0, (time - (state.lt || time)) / 1000));
  towerStep(state, time);
  const { CX, SY, LH } = TOWER_VIEW,
    cam = towerCamera(state, time),
    scale = cam.s;
  let by = cam.by,
    cx = width / 2;
  if (state.bodies) {
    let mx = 0,
      my = 0,
      k = 0;
    for (const body of state.bodies)
      if (!body.fixed) {
        mx += body.p[0];
        my += body.p[1];
        k++;
      }
    if (k) {
      const tx = -((mx - my) / k) * CX * scale * 0.8,
        ty = -((mx + my) / k - 3) * SY * scale * 0.8,
        f = 1 - Math.exp(-dt * 5);
      state.fx = state.fx == null ? tx : state.fx + (tx - state.fx) * f;
      state.fy = state.fy == null ? ty : state.fy + (ty - state.fy) * f;
      cx += state.fx;
      by += state.fy;
    }
  }
  const phase = state.phase,
    sel = state.sel,
    mine = !state.remote && game.status === 'active' && game.turn === me && state.status !== 'done';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#E3D6C4';
  ctx.fillRect(0, 0, width, height);
  const rk = width + 'x' + height + 'x' + dpr;
  if (view.roomKey !== rk) {
    view.room = towerRoom(width, height, Math.min(2, dpr));
    view.roomKey = rk;
  }
  ctx.drawImage(view.room.cv, 0, by - view.room.A, width, view.room.RH);
  const prj = sx => p => [cx + (p[0] - p[1]) * CX * scale + sx, by + ((p[0] + p[1] - 3) * SY - p[2]) * scale],
    f0 = prj(0);
  const sway = towerSwayAt(state, time),
    risk = sel ? sel.r || 0 : 0,
    sR = towerCameraTarget(state, state.cam.mode).s,
    f = scale / sR;
  state.hits = [];
  state.selPolys = null;
  if (state.bodies) {
    const sh = f0([1.5, 1.5, 0]);
    ctx.fillStyle = 'rgba(60,36,14,.22)';
    ctx.beginPath();
    ctx.ellipse(sh[0], sh[1], scale * 2.6, scale * 1.4, 0, 0, 7);
    ctx.fill();
    let fixN = 0;
    for (const body of state.bodies) if (body.fixed) fixN = Math.max(fixN, body.lv + 1);
    if (fixN) towerDrawPicture(ctx, composeTower(state, state.tower, sR, dpr, false, null, fixN), cx, by, f, 0, dpr);
    const ord = state.bodies
      .filter(body => !body.fixed)
      .sort((a, b) => a.p[0] + a.p[1] + a.p[2] * 0.9 - (b.p[0] + b.p[1] + b.p[2] * 0.9));
    for (const b of ord) towerBox(ctx, dpr, f0, scale, b, { flat: towerQuality.flatFall });
  } else {
    const post = ['out', 'place', 'snap', 'check'].includes(phase) && state.next,
      T = post ? state.next.nt : state.tower,
      slot = post ? state.next.slot : null,
      count = T.length,
      topZ = Math.max(LH, count * LH);
    {
      const sc = f0([1.9, 1.2, 0]);
      ctx.setTransform(dpr, 0, 0, dpr * 0.56, dpr * (sc[0] + scale * 0.4), dpr * sc[1]);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * 3.9);
      gradient.addColorStop(0, 'rgba(66,40,16,.40)');
      gradient.addColorStop(0.5, 'rgba(66,40,16,.17)');
      gradient.addColorStop(1, 'rgba(66,40,16,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, scale * 3.9, 0, 7);
      ctx.fill();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.fillStyle = 'rgba(50,28,10,.5)';
    ctx.beginPath();
    [
      [-0.1, -0.1],
      [3.12, -0.1],
      [3.12, 3.12],
      [-0.1, 3.12],
    ].forEach((q, k) => {
      const P = f0([q[0], q[1], 0]);
      k ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]);
    });
    ctx.closePath();
    ctx.fill();
    const hitOn = !state.remote && (phase === 'idle' || phase === 'sel'),
      my = hitOn && mine;
    let legalN = 0,
      legalVis = 0,
      legalTop = -1,
      allN = 0;
    const dots = [];
    const excl = slot && phase !== 'check' ? slot : null;
    towerDrawPicture(ctx, composeTower(state, T, sR, dpr, false, excl, null), cx, by, f, sway, dpr);
    /* the block being pulled: the tower image still holds it in place; only the part outside the tower is drawn on top */
    if (sel && !post) {
      const level = sel.lv,
        i = sel.i,
        block = towerBlock(level, i, state.seed),
        pj = prj(sway * (block.p[2] / topZ)),
        d = state.e * 3.05;
      block.p = [block.p[0] + block.A[0] * d, block.p[1] + block.A[1] * d, block.p[2]];
      const o = {
        dimTop: 1,
        dimSide: 1,
        line: state.remote
          ? PLAYER_COLORS[other(me)]
          : towerRisky(risk)
            ? '#FF3B30'
            : state.e > 0.05
              ? '#34C759'
              : null,
      };
      const polys = towerBox(ctx, dpr, pj, scale, block, { only: true });
      state.selPolys = [polys[0]];
      state.selFaces = polys;
      state.selEnd = pj([block.p[0] + block.A[0] * block.ha, block.p[1] + block.A[1] * block.ha, block.p[2]]);
      state.selU = [(block.A[0] - block.A[1]) * CX, (block.A[0] + block.A[1]) * SY];
      state.selS = scale;
      const overEdge = Math.max(-block.ha, 3.02 - (block.p[0] * block.A[0] + block.p[1] * block.A[1]));
      if (overEdge < block.ha) {
        const ob = Object.assign({}, block, { ha: (block.ha - overEdge) / 2 }),
          mid = (block.ha + overEdge) / 2;
        ob.p = [block.p[0] + block.A[0] * mid, block.p[1] + block.A[1] * mid, block.p[2]];
        const hull = towerBox(ctx, dpr, pj, scale, ob, { only: true });
        ctx.save();
        ctx.beginPath();
        hull.forEach(q => {
          ctx.moveTo(q[0][0], q[0][1]);
          q.slice(1).forEach(P => ctx.lineTo(P[0], P[1]));
          ctx.closePath();
        });
        ctx.clip();
        towerBox(ctx, dpr, pj, scale, block, o);
        ctx.restore();
      } else if (o.line) {
        ctx.strokeStyle = o.line;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        polys[0].forEach((P, k) => (k ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])));
        ctx.closePath();
        ctx.stroke();
      }
    }
    if (slot) {
      const b = towerBlock(slot.lv, slot.i, state.seed),
        pj = prj(0),
        o = { dimTop: 1, dimSide: slot.i < 2 ? 0.68 : 1 };
      if (phase === 'place') {
        towerBox(ctx, dpr, pj, scale, b, { ghost: 0.3 });
        const hv = Object.assign({}, b, { p: [b.p[0], b.p[1], b.p[2] + 1.15] });
        towerBox(ctx, dpr, pj, scale, hv, o);
      } else if (phase === 'snap') {
        const k = Math.min(1, (time - state.pt0) / 350);
        b.p = [b.p[0], b.p[1], b.p[2] + (1 - towerEaseOut(k)) * 1.15];
        towerBox(ctx, dpr, pj, scale, b, o);
      }
    }
    if (phase === 'out' && state.selDone) {
      const k = Math.min(1, (time - state.pt0) / 420);
      if (k < 1) {
        const b = towerBlock(state.selDone.lv, state.selDone.i, state.seed),
          d = 3.05 + k * 1.2;
        b.p = [b.p[0] + b.A[0] * d, b.p[1] + b.A[1] * d, b.p[2] + k * 0.6];
        towerBox(ctx, dpr, prj(0), scale, b, { alpha: 1 - k, dimTop: 1, dimSide: 1 });
      }
    }
    const shade = hitOn && my ? towerShadeLayer(ctx.canvas, dpr) : null;
    if (hitOn)
      for (let level = 0; level < count; level++) {
        const row = T[level];
        for (let i = 0; i < 3; i++) {
          if (row[i] !== '1') continue;
          const b = towerBlock(level, i, state.seed),
            pj = prj(sway * (b.p[2] / topZ)),
            isSel = sel && sel.lv === level && sel.i === i;
          if (my) {
            allN++;
            if (canPullBlock(T, level, i)) {
              legalN++;
              legalTop = Math.max(legalTop, level);
              const yy = pj(b.p)[1];
              if (yy > 72 && yy < height - 58) legalVis++;
              if (!isSel) dots.push([b, pj]);
            }
          }
          if (isSel) {
            if (my && state.selFaces) shadeTowerBlock(shade, state.selFaces, false);
            continue;
          }
          const polys = towerBox(ctx, dpr, pj, scale, b, { only: true }),
            hp = polys.filter(q => q.k !== 2 || level === count - 1),
            poly = polys[0],
            ce = [(poly[0][0] + poly[2][0]) / 2, (poly[0][1] + poly[2][1]) / 2];
          if (hp.length) state.hits.push({ lv: level, i, polys: hp, c: ce });
          /* on my turn, blocks I can't pull are shaded; a block in front of them keeps its own color */
          if (my) shadeTowerBlock(shade, polys, !canPullBlock(T, level, i));
        }
      }
    if (hitOn && my) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 0.42;
      ctx.drawImage(shade.canvas, 0, 0);
      ctx.restore();
    }
    /* once the tower is gappy, mark every block you may pull with a pink dot on its visible end */
    if (legalN && legalN <= allN * 0.6)
      for (const [b, pj] of dots) {
        const P = pj([b.p[0] + Math.abs(b.A[0]) * b.ha, b.p[1] + Math.abs(b.A[1]) * b.ha, b.p[2]]);
        ctx.fillStyle = '#FF7DB6';
        ctx.strokeStyle = 'rgba(40,22,6,.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(P[0], P[1], 4.5, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
    state.legalOff = my && legalN > 0 && !legalVis;
    /* nothing pullable on screen at the start of my turn: glide to the nearest legal layer */
    if (my && phase === 'idle' && state.legalOff && state.autoPan !== state.moves && !state.ptr && !state.cam.from) {
      state.autoPan = state.moves;
      towerPanTo(state, legalTop);
      towerCameraTo(state, 'def', 550);
      state.dirty = 3;
    }
  }
  /* bracket + arrows on the selected block (static while you aim: nothing moves under the finger) */
  if (sel && state.selPolys && ['sel', 'auto', 'rpull'].includes(phase)) {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    state.selPolys.forEach(selPoly =>
      selPoly.forEach(P => {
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

    const red = towerRisky(risk) && !state.remote,
      col = state.remote ? PLAYER_COLORS[other(me)] : '#FFFFFF',
      L = Math.min(12, (x1 - x0) / 3, (y1 - y0) / 2);
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x0, y1, 1, -1],
      [x1, y1, -1, -1],
    ].forEach(([x, y, a, b2]) => {
      ctx.moveTo(x + a * L, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + b2 * L);
    });
    ctx.stroke();
    if (phase === 'sel' && !state.remote && state.e < 0.6) {
      const u = [state.selU[0], state.selU[1]],
        distance = Math.hypot(u[0], u[1]),
        ux = u[0] / distance,
        uy = u[1] / distance,
        nx = -uy,
        ny = ux,
        selEnd = state.selEnd;
      ctx.lineJoin = 'round';
      for (let k = 0; k < 3; k++) {
        const d = 20 + k * 19,
          qx = selEnd[0] + ux * d,
          qy = selEnd[1] + uy * d;
        ctx.globalAlpha = 1 - k * 0.22;
        const pth = () => {
          ctx.beginPath();
          ctx.moveTo(qx - ux * 8 + nx * 12, qy - uy * 8 + ny * 12);
          ctx.lineTo(qx + ux * 6, qy + uy * 6);
          ctx.lineTo(qx - ux * 8 - nx * 12, qy - uy * 8 - ny * 12);
        };
        pth();
        ctx.strokeStyle = 'rgba(40,22,6,.9)';
        ctx.lineWidth = 9;
        ctx.stroke();
        pth();
        ctx.strokeStyle = red ? '#FF3B30' : '#FF7DB6';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      /* first-time hint: a finger shows the drag until this phone has pulled once */
      if (!towerDragged() && state.e < 0.05) {
        const k = (time / 1300) % 1,
          fx = selEnd[0] + ux * (4 + k * 62),
          fy = selEnd[1] + uy * (4 + k * 62) + 14;
        ctx.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.strokeStyle = 'rgba(40,22,6,.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(fx, fy, 13, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(40,22,6,.85)';
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    if (red) {
      const tx = x1 + 2,
        ty = y0 - 4;
      ctx.fillStyle = '#FF3B30';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty - 11);
      ctx.lineTo(tx + 11, ty + 8);
      ctx.lineTo(tx - 11, ty + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '900 12px Nunito,system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', tx, ty + 6);
      ctx.textAlign = 'left';
    }
  }
  /* HUD (fades out while blocks fly so it never covers the fall) */
  const hudA = phase === 'collapse' ? Math.max(0, 1 - (time - state.ct0) / 250) : 1;
  if (hudA <= 0) return;
  ctx.globalAlpha = hudA;
  const font = (w, z) => `${w} ${z}px Nunito,system-ui,sans-serif`;

  if ((state.panMax || 0) > 4 && state.cam.mode === 'def' && !state.bodies) {
    const th = height - 150,
      ty0 = 78,
      vis = Math.max(28, (th * height) / (height + state.panMax)),
      y = ty0 + (th - vis) * (1 - state.pan / state.panMax);
    ctx.fillStyle = 'rgba(30,20,12,.18)';
    roundedRect(ctx, width - 9, ty0, 4, th, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,20,12,.55)';
    roundedRect(ctx, width - 9, y, 4, vis, 2);
    ctx.fill();
  }
  const wkY = 112; // one centre chip: what is happening now
  const chip = (txt, bg, fg, y) => {
    ctx.font = font(900, 13);
    const w2 = Math.min(width - 24, ctx.measureText(txt).width + 30),
      x2 = (width - w2) / 2;
    ctx.fillStyle = bg;
    roundedRect(ctx, x2, y, w2, 28, 14);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(txt, width / 2, y + 18.5, width - 48);
    ctx.textAlign = 'left';
  };

  if (sel && ['sel', 'auto'].includes(phase) && !state.remote && (towerRisky(risk) || state.e > 0.05))
    chip(
      towerRisky(risk)
        ? 'Risky block' + (state.e > 0.05 ? ` · ${Math.round(state.e * 100)}% out` : '')
        : `${Math.round(state.e * 100)}% out`,
      towerRisky(risk) ? 'rgba(255,59,48,.9)' : 'rgba(30,20,12,.7)',
      '#fff',
      wkY,
    );
  else if (phase === 'check') {
    const k = Math.min(1, (time - state.pt0) / (state.remote ? 400 : 500)),
      w2 = 150,
      x2 = (width - w2) / 2,
      y2 = wkY;
    ctx.fillStyle = 'rgba(30,20,12,.7)';
    roundedRect(ctx, x2, y2, w2, 34, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = font(900, 13);
    ctx.textAlign = 'center';
    ctx.fillText('Holding steady…', width / 2, y2 + 16);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    roundedRect(ctx, x2 + 14, y2 + 23, w2 - 28, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#34C759';
    roundedRect(ctx, x2 + 14, y2 + 23, (w2 - 28) * k, 4, 2);
    ctx.fill();
  } else if (state.recap && !state.remote && phase === 'idle' && game.status === 'active') {
    ctx.font = font(900, 13);
    const rw = Math.min(width - 24, ctx.measureText(state.recap).width + 30),
      rx = (width - rw) / 2,
      ry = wkY;
    ctx.fillStyle = 'rgba(30,20,12,.74)';
    roundedRect(ctx, rx, ry, rw, 28, 14);
    ctx.fill();
    ctx.fillStyle = PLAYER_COLORS[other(me)] || '#fff';
    ctx.beginPath();
    ctx.arc(rx + 13, ry + 14, 4, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(state.recap, width / 2 + 5, ry + 18.5, width - 48);
    ctx.textAlign = 'left';
  }
  const hintT = phase === 'idle' && state.legalOff ? 'Swipe up to see the blocks you can pull ↑' : towerView.hint;
  if (hintT && !['collapse', 'check', 'snap', 'place', 'out'].includes(phase)) {
    ctx.font = font(900, 14);
    const tw3 = Math.min(width - 24, ctx.measureText(hintT).width + 28);
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    roundedRect(ctx, (width - tw3) / 2, height - 46, tw3, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#2A1A0C';
    ctx.textAlign = 'center';
    ctx.fillText(hintT, width / 2, height - 25.5, width - 40);
    ctx.textAlign = 'left';
  }
  ctx.globalAlpha = 1;
}
