/* QB Toss: the play book, replays and the weather */
/* plays, guesses, weather and replays in the phone game (the TV has its own copy, so all of this skips S.tv) */
const PLAY_BOOK = [
  ['SLANTS', 0, ['slant', 'slant', 'in', 'drag', 'flat']],
  ['DEEP SHOT', 0, ['go', 'post', 'corner', 'seam', 'wheel']],
  ['CURL FLAT', 0, ['curl', 'out', 'curl', 'curl', 'flat']],
  ['CROSSERS', 0, ['in', 'post', 'drag', 'out', 'angle']],
  ['SIDELINE', 0, ['out', 'out', 'corner', 'flat', 'wheel']],
  ['HB DIVE', 1, ['go', 'go', 'slant', 'drag', 'angle']],
  ['HB TOSS', 1, ['out', 'slant', 'go', 'flat', 'flat']],
  ['PLAY ACTION', 0, ['post', 'go', 'in', 'seam', 'flat']],
];
const weatherChoice = LSJ('gn-qb-wx', () => ({ w: 'random' }));
const pickWeather = w => {
  w = w || weatherChoice.get().w || 'random';
  if (w === 'snow') w = 'clear';
  if (w !== 'random') return w;
  const r = Math.random();
  return r < 0.6 ? 'clear' : r < 0.8 ? 'rain' : 'night';
};
const PT = (width, i, n) => {
  const sp = Math.min(width * 0.66, n * 120);
  return { x: Math.round(width / 2 - sp / 2 + (sp * (i + 0.5)) / n), y: 31, w: Math.round(sp / n) - 8, h: 15 };
};
const pointHit = (w, width, n) => {
  for (let i = 0; i < n; i++) if (isOnButton(w, PT(width, i, n))) return i;
  return -1;
};
Q.applyPlay = function (state, i) {
  const pk = state.pk;
  if (!pk || !pk.l[i] || !state.E) return;
  pk.s = i;
  const pl = PLAY_BOOK.find(q => q[0] === pk.l[i]);
  if (!pl) return;
  state.E.forEach((q, j) => {
    const rn = pl[2][j];
    if (rn && RT[rn]) {
      q.rt = RT[rn];
      q.rn = rn;
    }
  });
};

Q.setupPlayBook = function (state) {
  Q.setupPlayers(state);
  if (state.tv) return;
  state.gs = null;
  state.readT = 0;
  state.pk = null;
  state.rd0 = 0;
  if (!state.dpos || state.live) {
    const l = PLAY_BOOK.slice()
      .sort(() => state.rnd() - 0.5)
      .slice(0, 3)
      .map(q => q[0]);
    state.pk = { l, s: 0 };
    this.applyPlay(state, 0);
  }
  if (state.wx === 'snow')
    [].concat(state.O || [], state.D || []).forEach(q => {
      if (q.sp) q.sp *= 0.9;
    });
};

Q.init = function (state) {
  Q.initLive(state);
  if (state.tv) return;
  state.wx = state.cfg.mode === 'live' && state.cfg.role === 'guest' ? null : pickWeather(state.cfg.wx);
};

/* replays: keep the last 3 s of each play; big plays run again at half speed (both phones see it in a live game) */
const rpF = state => ({
  O: (state.O || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
  D: (state.D || []).map(q => [q.x, q.y, q.vx || 0, q.fell ? 1 : 0]),
  qb: state.qb ? [state.qb.x, state.qb.y] : null,
  b: state.ball ? Object.assign({}, state.ball, { who: null }) : null,
  car: state.car ? (state.O || []).indexOf(state.car) : -1,
  cam: Object.assign({}, state.cam),
});
const rpSet = (state, f) => {
  if (!f) return;
  (state.O || []).forEach((q, i) => {
    const a = f.O[i];
    if (a) {
      q.x = a[0];
      q.y = a[1];
      q.vx = a[2];
      q.fell = a[3];
    }
  });
  (state.D || []).forEach((q, i) => {
    const a = f.D[i];
    if (a) {
      q.x = a[0];
      q.y = a[1];
      q.vx = a[2];
      q.fell = a[3];
    }
  });
  if (state.qb && f.qb) {
    state.qb.x = f.qb[0];
    state.qb.y = f.qb[1];
  }
  state.ball = f.b ? Object.assign({}, f.b) : null;
  state.car = f.car >= 0 ? state.O[f.car] : null;
  state.cam = Object.assign({}, f.cam);
};

Q.step = function (state, dt) {
  if (state.tv || (state.net && state.net.role === 'guest')) return Q.stepLive(state, dt);
  if (state._rp) {
    const R = state._rp;
    state.t -= dt;
    R.k += dt * 0.5;
    const startTime = R.f[0].ts;
    while (R.i < R.f.length - 1 && R.f[R.i + 1].ts - startTime <= R.k) R.i++;
    rpSet(state, R.f[R.i]);
    if (R.k >= R.len) {
      rpSet(state, R.end);
      state._rp = null;
      state.rp = 0;
    }
    if (state.live && state.net && state.net.role === 'host') qbSend(state);
    return;
  }
  Q.stepLive(state, dt);
  if (state.ph === 'live' || state.kr) {
    const F = rpF(state);
    F.ts = state.t;
    (state._fr = state._fr || []).push(F);
    while (state._fr.length > 2 && state.t - state._fr[0].ts > 3) state._fr.shift();
  } else if (state.ph === 'pre' && state._fr && state._fr.length && !state.res) state._fr = [];
  if (state.ph === 'live' && !state.kr && state.rd0 === 0) {
    const human = state.live || state.dpos,
      isRun = state.dpos && !state.live ? state.cplan && state.cplan.run : !!state.hoff,
      isPass = state.dpos && !state.live ? !(state.cplan && state.cplan.run) && !!state.thrown : !!state.thrown;
    if (state.snap && state.snapLos == null) state.snapLos = state.los;
    if (human && state.gs && (isRun || isPass)) {
      state.rd0 = 1;
      if ((isRun && state.gs === 'run') || (isPass && state.gs === 'pass')) {
        state.D.forEach(q => {
          q.sp = (q.sp || 6) * 1.14;
        });
        state.readT = state.t;
        playEffect('clunk');
      }
    }
  }
  if (state.res && state.res !== state._rs) {
    state._rs = state.res;
    const t = String(state.res.txt || ''),
      y = state.snapLos != null ? state.snapLos - (t === 'TOUCHDOWN!' ? 10 : state.los) : 0;
    state.snapLos = null;
    state._rw = /TOUCHDOWN|INTERCEPT|FUMBLE/.test(t) || y >= 25;
  }
  if (state._rw && state.res && state.t - state.res.t > 0.9 && state._fr && state._fr.length > 10 && !state.final) {
    state._rw = 0;
    const f = state._fr.slice();
    state._rp = { f, k: 0, i: 0, len: Math.max(0.5, f[f.length - 1].ts - f[0].ts), end: rpF(state) };
    state.rp = 1;
  }
  if (!state.res) state._rw = 0;
};

function drawWeather(ctx, state, width, t) {
  if (state.wx === 'night') {
    ctx.fillStyle = 'rgba(6,10,30,.45)';
    ctx.fillRect(0, 15, width, BH - 15);
    [0.15, 0.85].forEach(x => {
      const gradient = ctx.createRadialGradient(width * x, 26, 2, width * x, 26, 120);
      gradient.addColorStop(0, 'rgba(255,250,210,.25)');
      gradient.addColorStop(1, 'rgba(255,250,210,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 15, width, BH - 15);
    });
  }
  if (state.wx === 'rain') {
    ctx.strokeStyle = 'rgba(200,215,255,.45)';
    ctx.lineWidth = 1;
    const s = t / 1000;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 53.3 + s * 90) % (width + 20)) - 10,
        y = 15 + ((i * 29.1 + s * 260) % (BH - 10));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 9);
      ctx.stroke();
    }
  }
  if (state.wx === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    const s = t / 1000;
    for (let i = 0; i < 60; i++) {
      const x = ((i * 61.7 + Math.sin(s + i) * 8 + s * 12) % (width + 6)) - 3,
        y = 15 + ((i * 37.3 + s * 28) % (BH - 15));
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    }
  }
}
function drawPlayExtras(ctx, state, width, t) {
  const role = viewRole(state);
  ctx.globalAlpha = 1;
  if (state.ph === 'pre' && !state.res && !state.dlg) {
    if (role === 'o' && state.pk && state.pk.l)
      state.pk.l.forEach((nm, i) => {
        const B = PT(width, i, 3),
          on = state.pk.s === i;
        ctx.fillStyle = '#fff';
        ctx.fillRect(B.x - B.w / 2 - 1, B.y - B.h / 2 - 1, B.w + 2, B.h + 2);
        ctx.fillStyle = on ? '#FFE14A' : '#000';
        ctx.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
        T(ctx, nm, B.x, B.y + 1, 6, on ? '#111' : '#fff', 'center');
      });
    if (role === 'd' && (state.dpos || state.live))
      [
        ['man', 'MAN'],
        ['zone', 'ZONE'],
        ['blitz', 'BLITZ'],
      ].forEach(([k, nm], i) => {
        const B = PT(width, i, 3),
          on = (state.cov || 'man') === k;
        ctx.fillStyle = '#fff';
        ctx.fillRect(B.x - B.w / 2 - 1, B.y - B.h / 2 - 1, B.w + 2, B.h + 2);
        ctx.fillStyle = on ? '#FFE14A' : '#000';
        ctx.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
        T(ctx, on ? nm.replace('?', ' ✓') : nm, B.x, B.y + 1, 6, on ? '#111' : '#fff', 'center');
      });
  }
  if (state.readT && state.t - state.readT < 1.3) box(ctx, 'READ IT!', width / 2, BH * 0.3, 9, '#FFE14A');
  if (state.rp) {
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(width - 74, 19, 68, 13);
    ctx.fillStyle = '#E4002B';
    ctx.fillRect(width - 70, 23, 5, 5);
    T(ctx, 'REPLAY', width - 38, 26, 6, '#fff', 'center');
  }
}
