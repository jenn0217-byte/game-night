/* QB Toss: defense, when the computer has the ball */
/* DEFENSE: the computer has the ball, you control one defender */
const DEFENSE_NAMES = [
  'M.Cole',
  'A.Reyes',
  'K.Ford',
  'T.Banks',
  'S.Lopez',
  'J.Wade',
  'C.Ortiz',
  'P.Hunt',
  'D.Shaw',
  'R.Vance',
  'L.Park',
];
const OFFENSE_NAMES = {
  QB: 'K.Ward',
  RB: 'D.Hill',
  WR1: 'A.Grant',
  WR2: 'M.Stone',
  WR3: 'J.Price',
  TE: 'C.Burke',
  K: 'N.Fox',
  OL: 'Line',
  DEF: 'Defense',
};
Q.startDef = function (state, st) {
  if (st.kick && !st.kicked) {
    state.dpos = 1;
    state.O = [];
    state.D = [];
    state.E = [];
    state.qb = { x: 89, y: MID, hide: 1 };
    state.los = 75;
    state.fd = 65;
    state.down = 1;
    state.clk = 120;
    state.gr = state.t;
    state.kickNote = '';
    return this.koStart(state, () => {
      const d = state.koD || 60,
        yl = 65 - d;
      state.koD = 0;
      const ytg = yl <= 0 ? 75 : clamp(100 - (yl + 14 + Math.round(state.rnd() * 10)), 45, 90);
      this.startDef(state, { ytg, kicked: 1 });
      state.kickNote = yl <= 0 ? 'Touchback' : `Kickoff ${d} yds, returned to their ${100 - ytg}`;
    });
  }
  const random = state.rnd;
  state.dpos = 1;
  state.clk = 120;
  state.over2 = 0;
  state.gr = state.t;
  state.lastEnd = null;
  state.res = null;
  state.kr = 0;
  state.kk = null;
  let ytg = st.kick ? Math.round(62 + random() * 14) : Math.round(st.ytg);
  ytg = clamp(ytg, 5, 95);
  state.los = 10 + ytg;
  state.fd = Math.max(10, state.los - 10);
  state.down = 1;
  state.kickNote = st.kick ? `Kickoff: ball on their ${100 - ytg}` : '';
  this.setup(state);
};
Q.possEndD = function (state) {
  const lastEnd = state.lastEnd || { kind: 'punt' };
  let nx;
  if (lastEnd.kind === 'td' || lastEnd.kind === 'fg') nx = { kick: 1 };
  else if (lastEnd.kind === 'punt') {
    const land = state.los - 40;
    nx = { los: land <= 10 ? 90 : clamp(120 - land, 20, 95) };
  } else if (lastEnd.kind === 'int' || lastEnd.kind === 'fum')
    nx = { los: clamp(Math.round(120 - (lastEnd.x || state.los)), 12, 105) };
  else nx = { los: clamp(Math.round(120 - state.los), 12, 105) };
  state.dpos = 0;
  state.uD = null;
  state.M.pi++;
  state.M.next = nx;
  this.startPoss(state);
};
Q.planD = function (state) {
  const random = state.rnd,
    tg = state.los - state.fd,
    short = tg <= 3;
  if (state.down === 4) {
    if (state.los <= 45) return { fg: 1 };
    if (tg <= 2 && state.los <= 65 && random() < 0.6) return { run: random() < 0.6 };
    return { punt: 1 };
  }
  return { run: random() < (short ? 0.6 : 0.42), t: 1.3 + random() * 1.4 };
};
Q.cpuBrain = function (state, dt, elapsed) {
  const P = state.cplan;
  if (state.car || state.ball || state.thrown || state.hoff) return;
  if (P.run) {
    if (elapsed > 0.12) {
      state.hoff = state.t;
      state.run = 1;
    }
    return;
  }
  const pressed = state.D.some(
    D =>
      (D.r === 'DL' || (D.blz && !(state.cplan && state.cplan.blind))) &&
      Math.hypot(D.x - state.qb.x, D.y - state.qb.y) < 1.8,
  );
  if (elapsed < 0.7 || (elapsed < P.t && !pressed)) return;
  let best = null,
    bestScore = -1e9,
    bestSeparation = 0;
  state.E.forEach(R => {
    const sep = Math.min(...state.D.map(D => Math.hypot(D.x - R.x, D.y - R.y)));
    const sc = sep * 2 + (state.los - R.x) * 0.12 + (R.x <= state.fd ? 1.5 : 0);
    if (sc > bestScore) {
      bestScore = sc;
      best = R;
      bestSeparation = sep;
    }
  });
  if (!best) return;
  if (bestSeparation < 1.5 && elapsed < 2.9 && !pressed) return;
  const off = state.M.op.off || 3,
    er = Math.max(0.5, 1.9 - 0.22 * off);
  let tx = best.x,
    ty = best.y,
    dur = 0.5;
  if (bestSeparation < 1.2 && elapsed > 2.9 && state.rnd() < 0.5) {
    tx = state.qb.x - 12;
    ty = state.qb.y < MID ? 0.4 : FH - 0.4;
    best = null;
  } else
    for (let k = 0; k < 2; k++) {
      const distance = Math.hypot(tx - state.qb.x, ty - state.qb.y);
      dur = 0.34 + distance / 25;
      const [fx, fy] = posOn(best, (elapsed + dur) * best.sp);
      tx = fx;
      ty = clamp(fy, 0.6, FH - 0.6);
    }
  tx += (state.rnd() - 0.5) * 2 * er;
  ty = clamp(ty + (state.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const distance = Math.hypot(tx - state.qb.x, ty - state.qb.y);
  state.ball = { x0: state.qb.x, y0: state.qb.y, tx, ty, t: 0, dur: 0.34 + distance / 25, who: best };
  state.thrown = state.t;
  playEffect('whoosh', { vol: 0.45 });
};
Q.endD = function (state, kind, x, extra) {
  const le = state.snap ? state.t - state.snap : 0;
  state.plays++;
  state.aim = null;
  const opponentName = String(state.M.op.name).toUpperCase();
  if (kind === 'gain' || kind === 'sack' || kind === 'fum') {
    const car = state.car || state.qb;
    if (!(car.y < 0.4 || car.y > FH - 0.4)) {
      car.fell = 1;
      let n = null,
        nb = 2.2;
      state.D.forEach(defender => {
        const distance = Math.hypot(defender.x - car.x, defender.y - car.y);
        if (distance < nb) {
          nb = distance;
          n = defender;
        }
      });
      if (n) n.fell = 1;
    }
  }
  const used = ['td', 'fg', 'punt'].includes(kind) ? 0 : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
  state.clk = Math.max(0, state.clk - used);
  let txt = '',
    sub = '',
    ok = 0,
    over = 0,
    endBannerKey = null;
  if (kind === 'td') {
    const xp = state.rnd() < 0.94 ? 1 : 0;
    state.M.sc[1] += 6 + xp;
    txt = `${opponentName} TOUCHDOWN`;
    sub = xp ? '+7' : '+6, extra point missed';
    over = 1;
    endBannerKey = { kind: 'td' };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'int') {
    txt = 'INTERCEPTED!';
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endBannerKey = { kind: 'int', x: x || state.los };
    this.achieve(state, 'pick1');
    playEffect('clunk');
    hitFeel('win');
  } else if (kind === 'fum') {
    txt = 'FUMBLE RECOVERED!';
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endBannerKey = { kind: 'fum', x };
    playEffect('clunk');
  } else if (kind === 'punt') {
    txt = `${opponentName} PUNT`;
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endBannerKey = { kind: 'punt' };
  } else if (kind === 'fg') {
    if (extra) {
      state.M.sc[1] += 3;
      txt = `${opponentName} FIELD GOAL`;
      sub = `+3 from ${state.los + 7} yds`;
    } else {
      txt = 'FIELD GOAL MISSED';
      sub = 'Your ball';
      ok = 1;
    }
    over = 1;
    endBannerKey = extra ? { kind: 'fg' } : { kind: 'downs' };
  } else {
    const nx = kind === 'inc' ? state.los : Math.min(109, x),
      gained = state.los - nx;
    if (kind === 'sack') {
      txt = 'SACK!';
      sub = Math.round(-gained) + ' YDS';
      ok = 1;
      this.achieve(state, 'sack1');
      playEffect('clunk');
    } else if (kind === 'inc') {
      txt = extra || 'INCOMPLETE';
      ok = 1;
    } else {
      txt = gained >= 0 ? 'GAIN OF ' + Math.round(gained) : 'LOSS OF ' + Math.round(-gained);
      ok = gained <= 2;
    }
    state.los = nx;
    if (kind === 'gain' && nx <= state.fd) {
      state.down = 1;
      state.fd = Math.max(10, nx - 10);
      txt = 'FIRST DOWN';
      sub = `${state.M.op.name} +${Math.round(gained)} yds`;
      ok = 0;
    } else {
      state.down++;
      if (state.down > 4) {
        txt = 'TURNOVER ON DOWNS';
        sub = 'Your ball';
        ok = 1;
        over = 1;
        endBannerKey = { kind: 'downs' };
        this.achieve(state, 'stop4');
      }
    }
    playEffect(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
  }
  if (!over && state.clk <= 0) {
    over = 1;
    sub = 'END OF QUARTER';
    endBannerKey = { kind: 'clock' };
  }
  if (endBannerKey) state.lastEnd = endBannerKey;
  state.over2 = state.over2 || over;
  state.res = { t: state.t, txt, sub, ok };
  state.ph = 'res';
};
/* drawing */
let windowBuffer = null,
  fieldBuffer = null;
const T = (ctx, s, x, y, sz, col, al, sh) => {
  ctx.font = `${sz}px PS2P`;
  ctx.textAlign = al || 'left';
  ctx.textBaseline = 'middle';
  if (sh) {
    ctx.fillStyle = sh;
    ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  }
  ctx.fillStyle = col;
  ctx.fillText(s, Math.round(x), Math.round(y));
};
const lab = X => {
  const m = X - 10;
  return String(m <= 50 ? m : 100 - m);
};
