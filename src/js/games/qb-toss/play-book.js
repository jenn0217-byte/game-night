/* QB Toss: the play book, replays and the weather */
/* plays, guesses, weather and replays in the phone game (the TV has its own copy, so all of this skips S.tv) */
const PBOOK = [
  ['SLANTS', 0, ['slant', 'slant', 'in', 'drag', 'flat']],
  ['DEEP SHOT', 0, ['go', 'post', 'corner', 'seam', 'wheel']],
  ['CURL FLAT', 0, ['curl', 'out', 'curl', 'curl', 'flat']],
  ['CROSSERS', 0, ['in', 'post', 'drag', 'out', 'angle']],
  ['SIDELINE', 0, ['out', 'out', 'corner', 'flat', 'wheel']],
  ['HB DIVE', 1, ['go', 'go', 'slant', 'drag', 'angle']],
  ['HB TOSS', 1, ['out', 'slant', 'go', 'flat', 'flat']],
  ['PLAY ACTION', 0, ['post', 'go', 'in', 'seam', 'flat']],
];
const WXK = LSJ('gn-qb-wx', () => ({ w: 'random' }));
const wxPick = w => {
  w = w || WXK.get().w || 'random';
  if (w === 'snow') w = 'clear';
  if (w !== 'random') return w;
  const r = Math.random();
  return r < 0.6 ? 'clear' : r < 0.8 ? 'rain' : 'night';
};
const PT = (W, i, n) => {
  const sp = Math.min(W * 0.66, n * 120);
  return { x: Math.round(W / 2 - sp / 2 + (sp * (i + 0.5)) / n), y: 31, w: Math.round(sp / n) - 8, h: 15 };
};
const ptHit = (w, W, n) => {
  for (let i = 0; i < n; i++) if (inB(w, PT(W, i, n))) return i;
  return -1;
};
Q.applyPlay = function (S, i) {
  const pk = S.pk;
  if (!pk || !pk.l[i] || !S.E) return;
  pk.s = i;
  const pl = PBOOK.find(q => q[0] === pk.l[i]);
  if (!pl) return;
  S.E.forEach((q, j) => {
    const rn = pl[2][j];
    if (rn && RT[rn]) {
      q.rt = RT[rn];
      q.rn = rn;
    }
  });
};

Q.setupPlayBook = function (S) {
  Q.setupPlayers(S);
  if (S.tv) return;
  S.gs = null;
  S.readT = 0;
  S.pk = null;
  S.rd0 = 0;
  if (!S.dpos || S.live) {
    const l = PBOOK.slice()
      .sort(() => S.rnd() - 0.5)
      .slice(0, 3)
      .map(q => q[0]);
    S.pk = { l, s: 0 };
    this.applyPlay(S, 0);
  }
  if (S.wx === 'snow')
    [].concat(S.O || [], S.D || []).forEach(q => {
      if (q.sp) q.sp *= 0.9;
    });
};

Q.init = function (S) {
  Q.initLive(S);
  if (S.tv) return;
  S.wx = S.cfg.mode === 'live' && S.cfg.role === 'guest' ? null : wxPick(S.cfg.wx);
};

/* replays: keep the last 3 s of each play; big plays run again at half speed (both phones see it in a live game) */
const rpF = S => ({
  O: (S.O || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
  D: (S.D || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
  qb: S.qb ? [S.qb.x, S.qb.y] : null,
  b: S.ball ? Object.assign({}, S.ball, { who: null }) : null,
  car: S.car ? (S.O || []).indexOf(S.car) : -1,
  cam: Object.assign({}, S.cam),
});
const rpSet = (S, f) => {
  if (!f) return;
  (S.O || []).forEach((q, i) => {
    const a = f.O[i];
    if (a) {
      q.x = a[0];
      q.y = a[1];
      q.vx = a[2];
      q.fell = a[3];
    }
  });
  (S.D || []).forEach((q, i) => {
    const a = f.D[i];
    if (a) {
      q.x = a[0];
      q.y = a[1];
      q.vx = a[2];
      q.fell = a[3];
    }
  });
  if (S.qb && f.qb) {
    S.qb.x = f.qb[0];
    S.qb.y = f.qb[1];
  }
  S.ball = f.b ? Object.assign({}, f.b) : null;
  S.car = f.car >= 0 ? S.O[f.car] : null;
  S.cam = Object.assign({}, f.cam);
};

Q.step = function (S, dt) {
  if (S.tv || (S.net && S.net.role === 'guest')) return Q.stepLive(S, dt);
  if (S._rp) {
    const R = S._rp;
    S.t -= dt;
    R.k += dt * 0.5;
    const t0 = R.f[0].ts;
    while (R.i < R.f.length - 1 && R.f[R.i + 1].ts - t0 <= R.k) R.i++;
    rpSet(S, R.f[R.i]);
    if (R.k >= R.len) {
      rpSet(S, R.end);
      S._rp = null;
      S.rp = 0;
    }
    if (S.live && S.net && S.net.role === 'host') qbSend(S);
    return;
  }
  Q.stepLive(S, dt);
  if (S.ph === 'live' || S.kr) {
    const F = rpF(S);
    F.ts = S.t;
    (S._fr = S._fr || []).push(F);
    while (S._fr.length > 2 && S.t - S._fr[0].ts > 3) S._fr.shift();
  } else if (S.ph === 'pre' && S._fr && S._fr.length && !S.res) S._fr = [];
  if (S.ph === 'live' && !S.kr && S.rd0 === 0) {
    const human = S.live || S.dpos,
      isRun = S.dpos && !S.live ? S.cplan && S.cplan.run : !!S.hoff,
      isPass = S.dpos && !S.live ? !(S.cplan && S.cplan.run) && !!S.thrown : !!S.thrown;
    if (S.snap && S.snapLos == null) S.snapLos = S.los;
    if (human && S.gs && (isRun || isPass)) {
      S.rd0 = 1;
      if ((isRun && S.gs === 'run') || (isPass && S.gs === 'pass')) {
        S.D.forEach(q => {
          q.sp = (q.sp || 6) * 1.14;
        });
        S.readT = S.t;
        playEffect('clunk');
      }
    }
  }
  if (S.res && S.res !== S._rs) {
    S._rs = S.res;
    const t = String(S.res.txt || ''),
      y = S.snapLos != null ? S.snapLos - (t === 'TOUCHDOWN!' ? 10 : S.los) : 0;
    S.snapLos = null;
    S._rw = /TOUCHDOWN|INTERCEPT|FUMBLE/.test(t) || y >= 25;
  }
  if (S._rw && S.res && S.t - S.res.t > 0.9 && S._fr && S._fr.length > 10 && !S.final) {
    S._rw = 0;
    const f = S._fr.slice();
    S._rp = { f, k: 0, i: 0, len: Math.max(0.5, f[f.length - 1].ts - f[0].ts), end: rpF(S) };
    S.rp = 1;
  }
  if (!S.res) S._rw = 0;
};

function wxDraw(d, S, W, t) {
  if (S.wx === 'night') {
    d.fillStyle = 'rgba(6,10,30,.45)';
    d.fillRect(0, 15, W, BH - 15);
    [0.15, 0.85].forEach(x => {
      const g = d.createRadialGradient(W * x, 26, 2, W * x, 26, 120);
      g.addColorStop(0, 'rgba(255,250,210,.25)');
      g.addColorStop(1, 'rgba(255,250,210,0)');
      d.fillStyle = g;
      d.fillRect(0, 15, W, BH - 15);
    });
  }
  if (S.wx === 'rain') {
    d.strokeStyle = 'rgba(200,215,255,.45)';
    d.lineWidth = 1;
    const s = t / 1000;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 53.3 + s * 90) % (W + 20)) - 10,
        y = 15 + ((i * 29.1 + s * 260) % (BH - 10));
      d.beginPath();
      d.moveTo(x, y);
      d.lineTo(x - 3, y + 9);
      d.stroke();
    }
  }
  if (S.wx === 'snow') {
    d.fillStyle = 'rgba(255,255,255,.9)';
    const s = t / 1000;
    for (let i = 0; i < 60; i++) {
      const x = ((i * 61.7 + Math.sin(s + i) * 8 + s * 12) % (W + 6)) - 3,
        y = 15 + ((i * 37.3 + s * 28) % (BH - 15));
      d.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    }
  }
}
function xtraDraw(d, S, W, t) {
  const VR = vRole(S);
  d.globalAlpha = 1;
  if (S.ph === 'pre' && !S.res && !S.dlg) {
    if (VR === 'o' && S.pk && S.pk.l)
      S.pk.l.forEach((nm, i) => {
        const B = PT(W, i, 3),
          on = S.pk.s === i;
        d.fillStyle = '#fff';
        d.fillRect(B.x - B.w / 2 - 1, B.y - B.h / 2 - 1, B.w + 2, B.h + 2);
        d.fillStyle = on ? '#FFE14A' : '#000';
        d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
        T(d, nm, B.x, B.y + 1, 6, on ? '#111' : '#fff', 'center');
      });
    if (VR === 'd' && (S.dpos || S.live))
      [
        ['man', 'MAN'],
        ['zone', 'ZONE'],
        ['blitz', 'BLITZ'],
      ].forEach(([k, nm], i) => {
        const B = PT(W, i, 3),
          on = (S.cov || 'man') === k;
        d.fillStyle = '#fff';
        d.fillRect(B.x - B.w / 2 - 1, B.y - B.h / 2 - 1, B.w + 2, B.h + 2);
        d.fillStyle = on ? '#FFE14A' : '#000';
        d.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
        T(d, on ? nm.replace('?', ' ✓') : nm, B.x, B.y + 1, 6, on ? '#111' : '#fff', 'center');
      });
  }
  if (S.readT && S.t - S.readT < 1.3) box(d, 'READ IT!', W / 2, BH * 0.3, 9, '#FFE14A');
  if (S.rp) {
    d.fillStyle = 'rgba(0,0,0,.6)';
    d.fillRect(W - 74, 19, 68, 13);
    d.fillStyle = '#E4002B';
    d.fillRect(W - 70, 23, 5, 5);
    T(d, 'REPLAY', W - 38, 26, 6, '#fff', 'center');
  }
}
