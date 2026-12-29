/* QB Toss: the end of a play, the camera and the next down */
/* the end of a play */
Q.end = function (state, kind, x, extra) {
  if (state.dpos) return this.endD(state, kind, x, extra);
  const le = state.snap ? state.t - state.snap : 0;
  if (kind !== 'xp' && kind !== 'kr' && kind !== 'tb') state.plays++;
  state.aim = null;
  if (kind === 'gain' || kind === 'sack' || kind === 'fum' || kind === 'kr') {
    const car = state.car || state.qb;
    if (!(car.y < 0.4 || car.y > FH - 0.4)) {
      car.fell = 1;
      let n = null,
        nb = 2.2;
      (state.D || []).forEach(D => {
        const distance = Math.hypot(D.x - car.x, D.y - car.y);
        if (distance < nb) {
          nb = distance;
          n = D;
        }
      });
      if (n) n.fell = 1;
    }
  }
  const used = ['td', 'fg', 'xp', 'kr', 'tb', 'punt'].includes(kind)
    ? 0
    : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
  state.clk = Math.max(0, state.clk - used);
  let txt = '',
    sub = '',
    ok = 0,
    over = 0,
    endBannerKey = null;
  if (kind === 'td') {
    const g = state.los - 10;
    state.score += 6;
    txt = 'TOUCHDOWN!';
    sub = '+6';
    ok = 1;
    over = 1;
    state.xpNext = 1;
    state.tds++;
    this.achieve(state, 'td1');
    if (state.tds >= 4) this.achieve(state, 'td4');
    if (state.kr) this.achieve(state, 'krtd');
    else {
      state.yds += g;
      if (state.run) {
        this.record(state, 'run', g, 'Longest run');
        if (g >= 5) this.achieve(state, 'run5');
        if (g >= 20) this.achieve(state, 'run20');
      }
    }
    playEffect('clunk');
    hitFeel('win');
  } else if (kind === 'kr' || kind === 'tb') {
    const nx = kind === 'tb' ? 85 : Math.round(clamp(x, 12, 105));
    state.los = nx;
    state.fd = Math.max(10, nx - 10);
    state.down = 1;
    state.afterKR = 1;
    txt =
      kind === 'tb'
        ? 'TOUCHBACK'
        : 'RETURN TO THE ' + (nx - 10 <= 50 ? 'OWN ' : '') + (nx - 10 <= 50 ? 100 - (nx - 10) : nx - 10);
    if (kind !== 'tb') {
      const v = nx - 10;
      txt = v >= 50 ? `BALL ON YOUR OWN ${110 - nx}` : `BALL ON THEIR ${nx - 10}`;
    }
    sub = kind === 'tb' ? 'Ball on your 25' : '';
    state.kr = 0;
  } else if (kind === 'int') {
    txt = 'INTERCEPTED!';
    over = 1;
    endBannerKey = { kind: 'int', x: state.los };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'fum') {
    txt = 'FUMBLE!';
    sub = 'Turnover';
    over = 1;
    endBannerKey = { kind: 'fum', x };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'punt') {
    txt = 'PUNT';
    sub = state.puntD ? `${state.puntD} YARDS` : '';
    over = 1;
    endBannerKey = { kind: 'punt' };
  } else if (kind === 'fg') {
    if (extra) {
      state.score += 3;
      txt = "IT'S GOOD!";
      sub = `${state.ros.K.n} ${state.kk.dist} YDS`;
      ok = 1;
      if (state.kk.dist >= 40) this.achieve(state, 'fg40');
      if (state.kk.dist >= 50) this.achieve(state, 'fg50');
      endBannerKey = { kind: 'fg' };
    } else {
      txt = 'NO GOOD';
      sub = state.kk.short ? 'Short' : 'Wide';
      endBannerKey = { kind: 'downs' };
    }
    over = 1;
  } else if (kind === 'xp') {
    if (extra) {
      state.score += 1;
      txt = 'EXTRA POINT GOOD';
      sub = '+1';
      ok = 1;
    } else {
      txt = 'NO GOOD';
      sub = state.kk.short ? 'Short' : 'Wide';
    }
    over = 1;
    endBannerKey = { kind: 'xp' };
  } else {
    const nx = kind === 'inc' ? state.los : Math.min(109, x),
      gained = state.los - nx;
    state.yds += gained;
    if (kind === 'sack') {
      txt = 'SACKED!';
      sub = Math.round(gained) + ' YDS';
    } else if (kind === 'inc') {
      txt = extra || 'INCOMPLETE';
    } else {
      txt = gained >= 0 ? 'GAIN OF ' + Math.round(gained) : 'LOSS OF ' + Math.round(-gained);
    }
    if (kind === 'gain' && state.run) {
      this.record(state, 'run', gained, 'Longest run');
      if (gained >= 5) this.achieve(state, 'run5');
      if (gained >= 20) this.achieve(state, 'run20');
    }
    state.los = nx;
    if (kind !== 'inc' && kind !== 'sack' && nx <= state.fd) {
      state.down = 1;
      state.fd = Math.max(10, nx - 10);
      txt = gained >= 15 ? 'BIG PLAY!' : 'FIRST DOWN!';
      sub = '+' + Math.round(gained) + ' YDS';
      ok = 1;
      if (state.car && state.car.dive) this.achieve(state, 'dive');
    } else {
      state.down++;
      if (state.down > 4) {
        txt = 'TURNOVER ON DOWNS';
        sub = '';
        over = 1;
        endBannerKey = { kind: 'downs' };
      }
    }
    playEffect(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
  }
  if (kind === 'td') endBannerKey = { kind: 'td' };
  if (!over && state.clk <= 0 && !state.afterKR) {
    over = 1;
    sub = 'END OF QUARTER';
    endBannerKey = { kind: 'clock' };
  }
  if (endBannerKey && !(kind === 'td')) state.lastEnd = endBannerKey;
  if (kind === 'td') state.lastEnd = { kind: 'td' };
  state.over2 = state.over2 || over;
  state.res = { t: state.t, txt, sub, ok };
  state.ph = 'res';
};
Q.next = function (state) {
  if (state.final) {
    state.over = true;
    return;
  }
  if (state.xpNext) {
    state.xpNext = 0;
    this.kickStart(state, 'xp');
    return;
  }
  if (state.afterKR) {
    state.afterKR = 0;
    state.res = null;
    this.setup(state);
    return;
  }
  if (state.cpuRes) {
    state.cpuRes = 0;
    state.res = null;
    state.M.pi++;
    return this.startPoss(state);
  }
  if (state.over2) {
    state.over2 = 0;
    state.res = null;
    return state.dpos ? this.possEndD(state) : this.possEnd(state);
  }
  this.setup(state);
};
Q.forceEnd = function (state) {
  if (state.final) return;
  state.lastEnd = { kind: 'punt' };
  state.res = null;
  state.ph = 'res';
  this.possEnd(state);
  state.over = true;
};
Q.camStep = function (state, dt) {
  const cam = state.cam;
  let los = state.los,
    fy = MID,
    tackleZoom = 1.45,
    ax = 0.6;
  if (state.ph === 'live' || state.ph === 'res') {
    const ball = state.ball;
    if (state.car && state.ph === 'live') {
      los = state.car.x;
      fy = state.car.y;
      tackleZoom = 1.9;
      ax = state.kr ? 0.45 : 0.55;
    } else if (ball) {
      const e = Math.min(1, ball.t / ball.dur);
      los = ball.x0 + (ball.tx - ball.x0) * e;
      fy = ball.y0 + (ball.ty - ball.y0) * e;
      tackleZoom = ball.kr ? 1.45 : 1.6;
      ax = 0.5;
    } else if (state.ph === 'live') {
      los = state.los - 4;
      tackleZoom = 1.5;
      ax = 0.55;
    } else if (state.lastF) {
      los = state.lastF[0];
      fy = state.lastF[1];
      tackleZoom = 1.75;
      ax = 0.5;
    }
  }
  if (state.ph === 'krpre') {
    los = 70;
    ax = 0.5;
  }
  if (state.ph === 'cpu' || (state.ph === 'res' && state.cpuRes)) {
    los = state.cpuX || 60;
    ax = 0.5;
    tackleZoom = 1.2;
  }
  const V2 = this.view(state);
  cam.z += (tackleZoom - cam.z) * Math.min(1, dt * 2.2);
  const halfView = V2.VW / XP;
  let wx = Math.max(-3, Math.min(122 - halfView, los - halfView * ax));
  if (state.kk && (state.ph === 'kick' || (state.ph === 'res' && !state.cpuRes))) {
    const kick = state.kk,
      fl = kick.st === 'fly' ? Math.min(1, (state.t - kick.t2) / 1.4) : 0;
    wx = Math.max(-3.5, Math.min(kick.x + 7 - halfView, (kick.x + 7 - halfView) * (1 - fl) + -3.5 * fl));
  }
  const wy = Math.max(0, Math.min(BH - V2.VH, FT + fy * YP - V2.VH * 0.55));
  cam.x += (wx - cam.x) * Math.min(1, dt * 3.2);
  cam.y += (wy - cam.y) * Math.min(1, dt * 3.2);
};
