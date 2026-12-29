/* QB Toss: pass icons and how the defense covers */
/* Madden-style passing icons, MAN/ZONE/BLITZ coverage, no snow */
const QB_BUTTONS = [
  ['A', '#3BB54A'],
  ['B', '#E23B3B'],
  ['X', '#2F7BEA'],
  ['Y', '#F2C200'],
  ['RB', '#7A7F8C'],
];
const qbIconsReady = state =>
  state &&
  state.ph === 'live' &&
  !state.ball &&
  !state.hoff &&
  !state.car &&
  !state.kr &&
  !state.thrown &&
  !state.res &&
  !state.paused &&
  !state.rp &&
  state.E &&
  state.E.length;
const QB_ICON_LIFT = 23; // icon sits this many world px above the receiver's feet (just over the helmet)
const qbIconAt = (state, R) => {
  const z = state.cam.z,
    cx = Math.round(state.cam.x * XP),
    cy = Math.round(state.cam.y),
    u = (Math.round(R.x * XP) - cx) * z,
    f = (Math.round(FT + R.y * YP) - cy) * z;
  return { u, v: Math.max(26, f - QB_ICON_LIFT * z), f };
};
const qbIconHit = (state, w) => {
  let best = null,
    bd = 16;
  state.E.forEach(R => {
    const P = qbIconAt(state, R),
      distance = Math.hypot(w.bx - P.u, w.by - P.v),
      b = Math.hypot(w.bx - P.u, w.by - (P.f - 8 * state.cam.z)) * 1.2,
      k = Math.min(distance, b);
    if (k < bd) {
      bd = k;
      best = R;
    }
  });
  return best;
};
Q.applyCov = function (state) {
  if (!state.D) return;
  const c = state.cov || 'man',
    los = state.los;
  state.D.forEach(defender => {
    if (defender.man0 === undefined) defender.man0 = defender.man || null;
    defender.man = defender.man0;
    defender.zn = null;
    defender.blz = 0;
  });
  if (c === 'zone') {
    state.D.forEach(defender => {
      if (defender.r === 'CB') {
        defender.man = null;
        defender.zn = { x: los - 10, y: defender.y0z != null ? defender.y0z : defender.y };
      }
    });
    let k = 0;
    state.D.forEach(defender => {
      if (defender.r === 'LB') {
        defender.man = null;
        defender.zn = { x: los - 6, y: MID + [-10, 0, 10][k++] };
      }
    });
  }
  if (c === 'blitz') {
    let k = 0;
    state.D.forEach(defender => {
      if (defender.r === 'LB') {
        if (k !== 1) {
          defender.blz = 1;
          defender.man = null;
        }
        k++;
      }
    });
  }
};
function qbZone(state, defender, dt, sinceSnap, ball) {
  const Z = defender.zn;
  if (ball && Math.hypot(defender.x - ball.tx, defender.y - ball.ty) < 9 && ball.t / ball.dur > 0.3) {
    mv(defender, ball.tx, ball.ty, defender.sp * 0.95, dt);
    return;
  }
  let R0 = null,
    bd = 8;
  state.E.forEach(R => {
    if (R === state.car) return;
    const distance = Math.hypot(R.x - Z.x, R.y - Z.y);
    if (distance < bd) {
      bd = distance;
      R0 = R;
    }
  });
  if (R0)
    mv(
      defender,
      R0.x - 1 + (Z.x - R0.x) * 0.25,
      R0.y + (Z.y - R0.y) * 0.3,
      sinceSnap < 0.3 ? 1 : defender.sp * 0.95,
      dt,
    );
  else mv(defender, Z.x, Z.y, sinceSnap < 0.3 ? 1 : defender.sp * 0.7, dt);
}
function qbThrowTo(state, R, hold) {
  const sinceSnap = state.t - state.snap,
    kind = hold < 0.22 ? 'bullet' : hold < 0.6 ? 'touch' : 'lob',
    ds = kind === 'bullet' ? 32 : kind === 'touch' ? 25 : 19,
    d0 = kind === 'bullet' ? 0.22 : kind === 'touch' ? 0.34 : 0.5;
  let tx = R.x,
    ty = R.y,
    dur = 0.5;
  for (let k = 0; k < 3; k++) {
    const distance = Math.hypot(tx - state.qb.x, ty - state.qb.y);
    dur = d0 + distance / ds;
    const [fx, fy] = posOn(R, (sinceSnap + dur) * R.sp + (kind === 'lob' ? 1.2 : kind === 'touch' ? 0.4 : 0));
    tx = fx;
    ty = clamp(fy, 0.6, FH - 0.6);
  }
  const er = Math.max(0, 0.9 - 0.15 * ST(state, 'QB')) * (kind === 'bullet' ? 0.7 : kind === 'lob' ? 1.25 : 1);
  tx += (state.rnd() - 0.5) * 2 * er;
  ty = clamp(ty + (state.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const distance = Math.hypot(tx - state.qb.x, ty - state.qb.y);
  state.ball = {
    x0: state.qb.x,
    y0: state.qb.y,
    tx,
    ty,
    t: 0,
    dur: d0 + distance / ds,
    who: R,
    lob: kind === 'lob' ? 2.1 : kind === 'touch' ? 1.3 : 0.75,
    kind,
  };
  state.thrown = state.t;
  state.qbKind = { k: kind, t: state.t };
  if (!state.tv) {
    hitFeel('light');
  }
  playEffect('whoosh', { vol: kind === 'bullet' ? 0.6 : 0.45 });
}

Q.dW = function (state, w, role, act) {
  if (
    role === 'd' &&
    !state.tv &&
    state.ph === 'live' &&
    !state.res &&
    !state.paused &&
    state.D &&
    isOnButton(w, qbSwitchBox(Q.view(state).W))
  ) {
    qbSwitch(state);
    return;
  }
  if (role === 'o' && !state.tv && qbIconsReady(state)) {
    const R = qbIconHit(state, w);
    if (R) {
      state.tdns = state.tdns || {};
      state.tdn = state.tdns[role] = { t: state.t, bx: w.bx, by: w.by };
      state.icp = { R, t: state.t, bx: w.bx, by: w.by };
      state.aim = { a: w, b: w };
      playEffect('tok');
      return;
    }
  }
  const r = Q.pressField(state, w, role, act);
  state.gs = null;
  return r;
};

Q.uW = function (state, w, role) {
  const I = state.icp;
  if (I && role === 'o') {
    state.icp = null;
    if (Math.hypot(w.bx - I.bx, w.by - I.by) > 28 && state.aim) return Q.releaseField(state, w, role); // dragged away: normal aim throw
    if (state.tdns) state.tdns[role] = null;
    state.aim = null;
    if (!qbIconsReady(state)) return;
    qbThrowTo(state, I.R, state.t - I.t);
    return;
  }
  return Q.releaseField(state, w, role);
};

Q.setup = function (state) {
  Q.setupPlayBook(state);
  if (state.tv || !state.D) return;
  state.icp = null;
  state.qbKind = null;
  state.D.forEach(defender => {
    defender.y0z = defender.y;
    defender.man0 = defender.man || null;
  });
  if (state.dpos && !state.live && !state.cov) state.cov = 'man';
  if (!state.dpos && !state.live) {
    const r = state.rnd();
    state.cov = r < 0.45 ? 'man' : r < 0.82 ? 'zone' : 'blitz';
  }
  if (state.cplan) state.cplan.blind = state.rnd() < 0.6;
  this.applyCov(state);
};

Q.draw = function (c, state, t) {
  if (
    !(state.live && (state.ph === 'lobby' || state.ph === 'count')) &&
    !state.tv &&
    state.E &&
    viewRole(state) === 'o' &&
    (qbIconsReady(state) || state.icp)
  ) {
    /* draw the icons into the field buffer after the world is drawn: hook fieldBuffer via a one-shot wrapper on drawPlayExtras's box */
    state._qbIco = 1;
  } else state._qbIco = 0;
  return Q.drawLive(c, state, t);
};

const drawQbIcons = (ctx, state, width, t) => {
  if (!state._qbIco) return;
  state.E.forEach((R, i) => {
    const icon = QB_BUTTONS[Math.min(i, QB_BUTTONS.length - 1)],
      P = qbIconAt(state, R),
      targetX = P.u,
      targetY = P.v,
      hold = state.icp && state.icp.R === R,
      r = 7 + (hold ? 1 : 0);
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath();
    ctx.arc(targetX + 1, targetY + 1.5, r + 1.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(targetX, targetY, r + 1.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = icon[1];
    ctx.beginPath();
    ctx.arc(targetX, targetY, r, 0, 7);
    ctx.fill();
    T(
      ctx,
      icon[0],
      targetX + (icon[0].length > 1 ? 0 : 0.5),
      targetY + 3,
      icon[0].length > 1 ? 5 : 7,
      icon[0] === 'Y' ? '#111' : '#fff',
      'center',
    );
    if (hold) {
      const h = state.t - state.icp.t,
        k = h < 0.22 ? 'BULLET' : h < 0.6 ? 'TOUCH' : 'LOB',
        f = Math.min(1, h / 0.6);
      ctx.fillStyle = '#000';
      ctx.fillRect(targetX - 17, targetY - r - 10, 34, 5);
      ctx.fillStyle = h < 0.22 ? '#FFE14A' : h < 0.6 ? '#7FDB5A' : '#5BB8FF';
      ctx.fillRect(targetX - 16, targetY - r - 9, 32 * f, 3);
      T(ctx, k, targetX, targetY - r - 13, 5, '#fff', 'center', '#000');
    }
  });
};

const qbSwitchBox = width => ({ x: 38, y: BH - 62, w: 58, h: 17 });
function qbSwitch(state) {
  const ball = state.ball,
    P = ball ? [ball.tx, ball.ty] : state.car ? [state.car.x, state.car.y] : [state.qb.x, state.qb.y];
  const distance = state.D.map((D, i) => [Math.hypot(D.x - P[0], D.y - P[1]), i]).sort((a, b) => a[0] - b[0]);
  let pick = distance[0][1];
  if (state.D[pick] === state.uD && distance[1]) pick = distance[1][1];
  state.uD = state.D[pick];
  state.ufing = null;
  state.swT = state.t;
  playEffect('tok');
  hitFeel('light');
}
const drawQbSwitch = (pen, state, width) => {
  if (state.tv || state.ph !== 'live' || state.res || viewRole(state) !== 'd' || !state.D) return;
  blueButton(pen, qbSwitchBox(width), 'SWITCH');
  if (state.swT && state.t - state.swT < 0.6) box(pen, 'SWITCHED', width / 2, BH * 0.22, 8, '#FFE14A');
};
const qbFlash = (pen, state, width) => {
  if (state.qbKind && state.t - state.qbKind.t < 0.7 && viewRole(state) === 'o')
    box(
      pen,
      state.qbKind.k === 'bullet' ? 'BULLET!' : state.qbKind.k === 'lob' ? 'LOB!' : 'TOUCH PASS',
      width / 2,
      BH * 0.3,
      8,
      '#FFE14A',
    );
  if (
    state.cov === 'blitz' &&
    state.ph === 'live' &&
    state.snap &&
    state.t - state.snap < 1.1 &&
    !state.kr &&
    !state.car
  )
    box(pen, viewRole(state) === 'o' ? 'BLITZ! THROW QUICK' : 'BLITZ!', width / 2, BH * 0.22, 8, '#FF6B6B');
};

attempt(() => {
  const style = document.createElement('style');
  style.textContent = '@media (orientation:landscape){body.gn-qbwide .wrap{max-width:none}}';
  document.head.appendChild(style);
  let qbWakeLock = null;
  setInterval(() => {
    let on = !!(ARS && (ARS.key === 'qb' || ARS.key === 'soccer') && document.getElementById('arccv'));
    attempt(() => {
      if (on && !qbWakeLock && navigator.wakeLock && document.visibilityState === 'visible') {
        qbWakeLock = 1;
        navigator.wakeLock
          .request('screen')
          .then(element => {
            qbWakeLock = element;
            element.addEventListener('release', () => {
              qbWakeLock = null;
            });
          })
          .catch(() => {
            qbWakeLock = null;
          });
      } else if (!on && qbWakeLock && qbWakeLock.release) {
        qbWakeLock.release();
        qbWakeLock = null;
      }
    });
    const has = document.body.classList.contains('gn-qbwide');
    if (on !== has) {
      document.body.classList.toggle('gn-qbwide', on);
      if (innerWidth > innerHeight)
        setTimeout(() => {
          render();
        }, 30);
    }
  }, 400);
});
/* SEASON vs the computer (saved on this phone) */
const seasonStore = LSJ('gn-qb-season', () => null);
const STAR = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const POS = [
  ['QB', 'Quarterback'],
  ['RB', 'Running back'],
  ['WR1', 'Receiver'],
  ['WR2', 'Receiver'],
  ['WR3', 'Receiver'],
  ['TE', 'Tight end'],
  ['K', 'Kicker'],
  ['OL', 'Offensive line'],
  ['DEF', 'Defense'],
];
const PO_NAMES = ['Wildcard', 'Conference final', 'Retro Bowl'];
function rr(ids) {
  const count = ids.length,
    a = ids.slice(),
    out = [];
  for (let r = 0; r < count - 1; r++) {
    const w = [];
    for (let i = 0; i < count / 2; i++) w.push([a[i], a[count - 1 - i]]);
    out.push(w);
    a.splice(1, 0, a.pop());
  }
  return out;
}
