/* QB Toss: the end of a play, the camera and the next down */
/* the end of a play */
Q.end = function (S, kind, x, extra) {
  if (S.dpos) return this.endD(S, kind, x, extra);
  const le = S.snap ? S.t - S.snap : 0;
  if (kind !== 'xp' && kind !== 'kr' && kind !== 'tb') S.plays++;
  S.aim = null;
  if (kind === 'gain' || kind === 'sack' || kind === 'fum' || kind === 'kr') {
    const P = S.car || S.qb;
    if (!(P.y < 0.4 || P.y > FH - 0.4)) {
      P.fell = 1;
      let n = null,
        nb = 2.2;
      (S.D || []).forEach(D => {
        const k = Math.hypot(D.x - P.x, D.y - P.y);
        if (k < nb) {
          nb = k;
          n = D;
        }
      });
      if (n) n.fell = 1;
    }
  }
  const used = ['td', 'fg', 'xp', 'kr', 'tb', 'punt'].includes(kind)
    ? 0
    : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
  S.clk = Math.max(0, S.clk - used);
  let txt = '',
    sub = '',
    ok = 0,
    over = 0,
    endK = null;
  if (kind === 'td') {
    const g = S.los - 10;
    S.score += 6;
    txt = 'TOUCHDOWN!';
    sub = '+6';
    ok = 1;
    over = 1;
    S.xpNext = 1;
    S.tds++;
    this.achieve(S, 'td1');
    if (S.tds >= 4) this.achieve(S, 'td4');
    if (S.kr) this.achieve(S, 'krtd');
    else {
      S.yds += g;
      if (S.run) {
        this.record(S, 'run', g, 'Longest run');
        if (g >= 5) this.achieve(S, 'run5');
        if (g >= 20) this.achieve(S, 'run20');
      }
    }
    playEffect('clunk');
    hitFeel('win');
  } else if (kind === 'kr' || kind === 'tb') {
    const nx = kind === 'tb' ? 85 : Math.round(clamp(x, 12, 105));
    S.los = nx;
    S.fd = Math.max(10, nx - 10);
    S.down = 1;
    S.afterKR = 1;
    txt =
      kind === 'tb'
        ? 'TOUCHBACK'
        : 'RETURN TO THE ' + (nx - 10 <= 50 ? 'OWN ' : '') + (nx - 10 <= 50 ? 100 - (nx - 10) : nx - 10);
    if (kind !== 'tb') {
      const v = nx - 10;
      txt = v >= 50 ? `BALL ON YOUR OWN ${110 - nx}` : `BALL ON THEIR ${nx - 10}`;
    }
    sub = kind === 'tb' ? 'Ball on your 25' : '';
    S.kr = 0;
  } else if (kind === 'int') {
    txt = 'INTERCEPTED!';
    over = 1;
    endK = { kind: 'int', x: S.los };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'fum') {
    txt = 'FUMBLE!';
    sub = 'Turnover';
    over = 1;
    endK = { kind: 'fum', x };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'punt') {
    txt = 'PUNT';
    sub = S.puntD ? `${S.puntD} YARDS` : '';
    over = 1;
    endK = { kind: 'punt' };
  } else if (kind === 'fg') {
    if (extra) {
      S.score += 3;
      txt = "IT'S GOOD!";
      sub = `${S.ros.K.n} ${S.kk.dist} YDS`;
      ok = 1;
      if (S.kk.dist >= 40) this.achieve(S, 'fg40');
      if (S.kk.dist >= 50) this.achieve(S, 'fg50');
      endK = { kind: 'fg' };
    } else {
      txt = 'NO GOOD';
      sub = S.kk.short ? 'Short' : 'Wide';
      endK = { kind: 'downs' };
    }
    over = 1;
  } else if (kind === 'xp') {
    if (extra) {
      S.score += 1;
      txt = 'EXTRA POINT GOOD';
      sub = '+1';
      ok = 1;
    } else {
      txt = 'NO GOOD';
      sub = S.kk.short ? 'Short' : 'Wide';
    }
    over = 1;
    endK = { kind: 'xp' };
  } else {
    const nx = kind === 'inc' ? S.los : Math.min(109, x),
      g = S.los - nx;
    S.yds += g;
    if (kind === 'sack') {
      txt = 'SACKED!';
      sub = Math.round(g) + ' YDS';
    } else if (kind === 'inc') {
      txt = extra || 'INCOMPLETE';
    } else {
      txt = g >= 0 ? 'GAIN OF ' + Math.round(g) : 'LOSS OF ' + Math.round(-g);
    }
    if (kind === 'gain' && S.run) {
      this.record(S, 'run', g, 'Longest run');
      if (g >= 5) this.achieve(S, 'run5');
      if (g >= 20) this.achieve(S, 'run20');
    }
    S.los = nx;
    if (kind !== 'inc' && kind !== 'sack' && nx <= S.fd) {
      S.down = 1;
      S.fd = Math.max(10, nx - 10);
      txt = g >= 15 ? 'BIG PLAY!' : 'FIRST DOWN!';
      sub = '+' + Math.round(g) + ' YDS';
      ok = 1;
      if (S.car && S.car.dive) this.achieve(S, 'dive');
    } else {
      S.down++;
      if (S.down > 4) {
        txt = 'TURNOVER ON DOWNS';
        sub = '';
        over = 1;
        endK = { kind: 'downs' };
      }
    }
    playEffect(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
  }
  if (kind === 'td') endK = { kind: 'td' };
  if (!over && S.clk <= 0 && !S.afterKR) {
    over = 1;
    sub = 'END OF QUARTER';
    endK = { kind: 'clock' };
  }
  if (endK && !(kind === 'td')) S.lastEnd = endK;
  if (kind === 'td') S.lastEnd = { kind: 'td' };
  S.over2 = S.over2 || over;
  S.res = { t: S.t, txt, sub, ok };
  S.ph = 'res';
};
Q.next = function (S) {
  if (S.final) {
    S.over = true;
    return;
  }
  if (S.xpNext) {
    S.xpNext = 0;
    this.kickStart(S, 'xp');
    return;
  }
  if (S.afterKR) {
    S.afterKR = 0;
    S.res = null;
    this.setup(S);
    return;
  }
  if (S.cpuRes) {
    S.cpuRes = 0;
    S.res = null;
    S.M.pi++;
    return this.startPoss(S);
  }
  if (S.over2) {
    S.over2 = 0;
    S.res = null;
    return S.dpos ? this.possEndD(S) : this.possEnd(S);
  }
  this.setup(S);
};
Q.forceEnd = function (S) {
  if (S.final) return;
  S.lastEnd = { kind: 'punt' };
  S.res = null;
  S.ph = 'res';
  this.possEnd(S);
  S.over = true;
};
Q.camStep = function (S, dt) {
  const cam = S.cam;
  let fx = S.los,
    fy = MID,
    zt = 1.45,
    ax = 0.6;
  if (S.ph === 'live' || S.ph === 'res') {
    const B = S.ball;
    if (S.car && S.ph === 'live') {
      fx = S.car.x;
      fy = S.car.y;
      zt = 1.9;
      ax = S.kr ? 0.45 : 0.55;
    } else if (B) {
      const e = Math.min(1, B.t / B.dur);
      fx = B.x0 + (B.tx - B.x0) * e;
      fy = B.y0 + (B.ty - B.y0) * e;
      zt = B.kr ? 1.45 : 1.6;
      ax = 0.5;
    } else if (S.ph === 'live') {
      fx = S.los - 4;
      zt = 1.5;
      ax = 0.55;
    } else if (S.lastF) {
      fx = S.lastF[0];
      fy = S.lastF[1];
      zt = 1.75;
      ax = 0.5;
    }
  }
  if (S.ph === 'krpre') {
    fx = 70;
    ax = 0.5;
  }
  if (S.ph === 'cpu' || (S.ph === 'res' && S.cpuRes)) {
    fx = S.cpuX || 60;
    ax = 0.5;
    zt = 1.2;
  }
  const V2 = this.view(S);
  cam.z += (zt - cam.z) * Math.min(1, dt * 2.2);
  const vw2 = V2.VW / XP;
  let wx = Math.max(-3, Math.min(122 - vw2, fx - vw2 * ax));
  if (S.kk && (S.ph === 'kick' || (S.ph === 'res' && !S.cpuRes))) {
    const K = S.kk,
      fl = K.st === 'fly' ? Math.min(1, (S.t - K.t2) / 1.4) : 0;
    wx = Math.max(-3.5, Math.min(K.x + 7 - vw2, (K.x + 7 - vw2) * (1 - fl) + -3.5 * fl));
  }
  const wy = Math.max(0, Math.min(BH - V2.VH, FT + fy * YP - V2.VH * 0.55));
  cam.x += (wx - cam.x) * Math.min(1, dt * 3.2);
  cam.y += (wy - cam.y) * Math.min(1, dt * 3.2);
};
