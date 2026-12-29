/* QB Toss: pass icons and how the defense covers */
/* Madden-style passing icons, MAN/ZONE/BLITZ coverage, no snow */
const QBIC = [
  ['A', '#3BB54A'],
  ['B', '#E23B3B'],
  ['X', '#2F7BEA'],
  ['Y', '#F2C200'],
  ['RB', '#7A7F8C'],
];
const qbIcoOK = S =>
  S &&
  S.ph === 'live' &&
  !S.ball &&
  !S.hoff &&
  !S.car &&
  !S.kr &&
  !S.thrown &&
  !S.res &&
  !S.paused &&
  !S.rp &&
  S.E &&
  S.E.length;
const QB_IY = 23; // icon sits this many world px above the receiver's feet (just over the helmet)
const qbIcoXY = (S, R) => {
  const z = S.cam.z,
    cx = Math.round(S.cam.x * XP),
    cy = Math.round(S.cam.y),
    u = (Math.round(R.x * XP) - cx) * z,
    f = (Math.round(FT + R.y * YP) - cy) * z;
  return { u, v: Math.max(26, f - QB_IY * z), f };
};
const qbIcoHit = (S, w) => {
  let best = null,
    bd = 16;
  S.E.forEach(R => {
    const P = qbIcoXY(S, R),
      a = Math.hypot(w.bx - P.u, w.by - P.v),
      b = Math.hypot(w.bx - P.u, w.by - (P.f - 8 * S.cam.z)) * 1.2,
      k = Math.min(a, b);
    if (k < bd) {
      bd = k;
      best = R;
    }
  });
  return best;
};
Q.applyCov = function (S) {
  if (!S.D) return;
  const c = S.cov || 'man',
    L = S.los;
  S.D.forEach(D => {
    if (D.man0 === undefined) D.man0 = D.man || null;
    D.man = D.man0;
    D.zn = null;
    D.blz = 0;
  });
  if (c === 'zone') {
    S.D.forEach(D => {
      if (D.r === 'CB') {
        D.man = null;
        D.zn = { x: L - 10, y: D.y0z != null ? D.y0z : D.y };
      }
    });
    let k = 0;
    S.D.forEach(D => {
      if (D.r === 'LB') {
        D.man = null;
        D.zn = { x: L - 6, y: MID + [-10, 0, 10][k++] };
      }
    });
  }
  if (c === 'blitz') {
    let k = 0;
    S.D.forEach(D => {
      if (D.r === 'LB') {
        if (k !== 1) {
          D.blz = 1;
          D.man = null;
        }
        k++;
      }
    });
  }
};
function qbZone(S, D, dt, le, B) {
  const Z = D.zn;
  if (B && Math.hypot(D.x - B.tx, D.y - B.ty) < 9 && B.t / B.dur > 0.3) {
    mv(D, B.tx, B.ty, D.sp * 0.95, dt);
    return;
  }
  let R0 = null,
    bd = 8;
  S.E.forEach(R => {
    if (R === S.car) return;
    const k = Math.hypot(R.x - Z.x, R.y - Z.y);
    if (k < bd) {
      bd = k;
      R0 = R;
    }
  });
  if (R0) mv(D, R0.x - 1 + (Z.x - R0.x) * 0.25, R0.y + (Z.y - R0.y) * 0.3, le < 0.3 ? 1 : D.sp * 0.95, dt);
  else mv(D, Z.x, Z.y, le < 0.3 ? 1 : D.sp * 0.7, dt);
}
function qbThrowTo(S, R, hold) {
  const le = S.t - S.snap,
    kind = hold < 0.22 ? 'bullet' : hold < 0.6 ? 'touch' : 'lob',
    ds = kind === 'bullet' ? 32 : kind === 'touch' ? 25 : 19,
    d0 = kind === 'bullet' ? 0.22 : kind === 'touch' ? 0.34 : 0.5;
  let tx = R.x,
    ty = R.y,
    dur = 0.5;
  for (let k = 0; k < 3; k++) {
    const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
    dur = d0 + d / ds;
    const [fx, fy] = posOn(R, (le + dur) * R.sp + (kind === 'lob' ? 1.2 : kind === 'touch' ? 0.4 : 0));
    tx = fx;
    ty = clamp(fy, 0.6, FH - 0.6);
  }
  const er = Math.max(0, 0.9 - 0.15 * ST(S, 'QB')) * (kind === 'bullet' ? 0.7 : kind === 'lob' ? 1.25 : 1);
  tx += (S.rnd() - 0.5) * 2 * er;
  ty = clamp(ty + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
  S.ball = {
    x0: S.qb.x,
    y0: S.qb.y,
    tx,
    ty,
    t: 0,
    dur: d0 + d / ds,
    who: R,
    lob: kind === 'lob' ? 2.1 : kind === 'touch' ? 1.3 : 0.75,
    kind,
  };
  S.thrown = S.t;
  S.qbKind = { k: kind, t: S.t };
  if (!S.tv) {
    gnImpact('light');
  }
  gnFx('whoosh', { vol: kind === 'bullet' ? 0.6 : 0.45 });
}

Q.dW = function (S, w, role, e) {
  if (role === 'd' && !S.tv && S.ph === 'live' && !S.res && !S.paused && S.D && inB(w, QSW(Q.view(S).W))) {
    qbSwitch(S);
    return;
  }
  if (role === 'o' && !S.tv && qbIcoOK(S)) {
    const R = qbIcoHit(S, w);
    if (R) {
      S.tdns = S.tdns || {};
      S.tdn = S.tdns[role] = { t: S.t, bx: w.bx, by: w.by };
      S.icp = { R, t: S.t, bx: w.bx, by: w.by };
      S.aim = { a: w, b: w };
      gnFx('tok');
      return;
    }
  }
  const r = Q.pressField(S, w, role, e);
  S.gs = null;
  return r;
};

Q.uW = function (S, w, role) {
  const I = S.icp;
  if (I && role === 'o') {
    S.icp = null;
    if (Math.hypot(w.bx - I.bx, w.by - I.by) > 28 && S.aim) return Q.releaseField(S, w, role); // dragged away: normal aim throw
    if (S.tdns) S.tdns[role] = null;
    S.aim = null;
    if (!qbIcoOK(S)) return;
    qbThrowTo(S, I.R, S.t - I.t);
    return;
  }
  return Q.releaseField(S, w, role);
};

Q.setup = function (S) {
  Q.setupPlayBook(S);
  if (S.tv || !S.D) return;
  S.icp = null;
  S.qbKind = null;
  S.D.forEach(D => {
    D.y0z = D.y;
    D.man0 = D.man || null;
  });
  if (S.dpos && !S.live && !S.cov) S.cov = 'man';
  if (!S.dpos && !S.live) {
    const r = S.rnd();
    S.cov = r < 0.45 ? 'man' : r < 0.82 ? 'zone' : 'blitz';
  }
  if (S.cplan) S.cplan.blind = S.rnd() < 0.6;
  this.applyCov(S);
};

Q.draw = function (c, S, t) {
  if (
    !(S.live && (S.ph === 'lobby' || S.ph === 'count')) &&
    !S.tv &&
    S.E &&
    vRole(S) === 'o' &&
    (qbIcoOK(S) || S.icp)
  ) {
    /* draw the icons into the field buffer after the world is drawn: hook FBUF via a one-shot wrapper on xtraDraw's box */
    S._qbIco = 1;
  } else S._qbIco = 0;
  return Q.drawLive(c, S, t);
};

const qbIcoDraw = (d, S, W, t) => {
  if (!S._qbIco) return;
  S.E.forEach((R, i) => {
    const ic = QBIC[Math.min(i, QBIC.length - 1)],
      P = qbIcoXY(S, R),
      u = P.u,
      v = P.v,
      hold = S.icp && S.icp.R === R,
      r = 7 + (hold ? 1 : 0);
    d.fillStyle = 'rgba(0,0,0,.45)';
    d.beginPath();
    d.arc(u + 1, v + 1.5, r + 1.5, 0, 7);
    d.fill();
    d.fillStyle = '#fff';
    d.beginPath();
    d.arc(u, v, r + 1.5, 0, 7);
    d.fill();
    d.fillStyle = ic[1];
    d.beginPath();
    d.arc(u, v, r, 0, 7);
    d.fill();
    T(
      d,
      ic[0],
      u + (ic[0].length > 1 ? 0 : 0.5),
      v + 3,
      ic[0].length > 1 ? 5 : 7,
      ic[0] === 'Y' ? '#111' : '#fff',
      'center',
    );
    if (hold) {
      const h = S.t - S.icp.t,
        k = h < 0.22 ? 'BULLET' : h < 0.6 ? 'TOUCH' : 'LOB',
        f = Math.min(1, h / 0.6);
      d.fillStyle = '#000';
      d.fillRect(u - 17, v - r - 10, 34, 5);
      d.fillStyle = h < 0.22 ? '#FFE14A' : h < 0.6 ? '#7FDB5A' : '#5BB8FF';
      d.fillRect(u - 16, v - r - 9, 32 * f, 3);
      T(d, k, u, v - r - 13, 5, '#fff', 'center', '#000');
    }
  });
};

const QSW = W => ({ x: 38, y: BH - 62, w: 58, h: 17 });
function qbSwitch(S) {
  const B = S.ball,
    P = B ? [B.tx, B.ty] : S.car ? [S.car.x, S.car.y] : [S.qb.x, S.qb.y];
  const ds = S.D.map((D, i) => [Math.hypot(D.x - P[0], D.y - P[1]), i]).sort((a, b) => a[0] - b[0]);
  let pick = ds[0][1];
  if (S.D[pick] === S.uD && ds[1]) pick = ds[1][1];
  S.uD = S.D[pick];
  S.ufing = null;
  S.swT = S.t;
  gnFx('tok');
  gnImpact('light');
}
const qbSwDraw = (d, S, W) => {
  if (S.tv || S.ph !== 'live' || S.res || vRole(S) !== 'd' || !S.D) return;
  blueBtn(d, QSW(W), 'SWITCH');
  if (S.swT && S.t - S.swT < 0.6) box(d, 'SWITCHED', W / 2, BH * 0.22, 8, '#FFE14A');
};
const qbFlash = (d, S, W) => {
  if (S.qbKind && S.t - S.qbKind.t < 0.7 && vRole(S) === 'o')
    box(
      d,
      S.qbKind.k === 'bullet' ? 'BULLET!' : S.qbKind.k === 'lob' ? 'LOB!' : 'TOUCH PASS',
      W / 2,
      BH * 0.3,
      8,
      '#FFE14A',
    );
  if (S.cov === 'blitz' && S.ph === 'live' && S.snap && S.t - S.snap < 1.1 && !S.kr && !S.car)
    box(d, vRole(S) === 'o' ? 'BLITZ! THROW QUICK' : 'BLITZ!', W / 2, BH * 0.22, 8, '#FF6B6B');
};

try {
  const st = document.createElement('style');
  st.textContent = '@media (orientation:landscape){body.gn-qbwide .wrap{max-width:none}}';
  document.head.appendChild(st);
  let QWL = null;
  setInterval(() => {
    let on = !!(ARS && (ARS.key === 'qb' || ARS.key === 'soccer') && document.getElementById('arccv'));
    try {
      if (on && !QWL && navigator.wakeLock && document.visibilityState === 'visible') {
        QWL = 1;
        navigator.wakeLock
          .request('screen')
          .then(w => {
            QWL = w;
            w.addEventListener('release', () => {
              QWL = null;
            });
          })
          .catch(() => {
            QWL = null;
          });
      } else if (!on && QWL && QWL.release) {
        QWL.release();
        QWL = null;
      }
    } catch (e) {
      report(e);
    }
    const has = document.body.classList.contains('gn-qbwide');
    if (on !== has) {
      document.body.classList.toggle('gn-qbwide', on);
      if (innerWidth > innerHeight)
        setTimeout(() => {
          render();
        }, 30);
    }
  }, 400);
} catch (e) {
  report(e);
}
/* SEASON vs the computer (saved on this phone) */
const SVS = LSJ('gn-qb-season', () => null);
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
  const n = ids.length,
    a = ids.slice(),
    out = [];
  for (let r = 0; r < n - 1; r++) {
    const w = [];
    for (let i = 0; i < n / 2; i++) w.push([a[i], a[n - 1 - i]]);
    out.push(w);
    a.splice(1, 0, a.pop());
  }
  return out;
}
