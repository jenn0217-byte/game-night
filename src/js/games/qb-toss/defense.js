/* QB Toss: defense, when the computer has the ball */
/* DEFENSE: the computer has the ball, you control one defender */
const DNAMES = [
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
const ONAMES = {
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
Q.startDef = function (S, st) {
  if (st.kick && !st.kicked) {
    S.dpos = 1;
    S.O = [];
    S.D = [];
    S.E = [];
    S.qb = { x: 89, y: MID, hide: 1 };
    S.los = 75;
    S.fd = 65;
    S.down = 1;
    S.clk = 120;
    S.gr = S.t;
    S.kickNote = '';
    return this.koStart(S, () => {
      const d = S.koD || 60,
        yl = 65 - d;
      S.koD = 0;
      const ytg = yl <= 0 ? 75 : clamp(100 - (yl + 14 + Math.round(S.rnd() * 10)), 45, 90);
      this.startDef(S, { ytg, kicked: 1 });
      S.kickNote = yl <= 0 ? 'Touchback' : `Kickoff ${d} yds, returned to their ${100 - ytg}`;
    });
  }
  const r = S.rnd;
  S.dpos = 1;
  S.clk = 120;
  S.over2 = 0;
  S.gr = S.t;
  S.lastEnd = null;
  S.res = null;
  S.kr = 0;
  S.kk = null;
  let ytg = st.kick ? Math.round(62 + r() * 14) : Math.round(st.ytg);
  ytg = clamp(ytg, 5, 95);
  S.los = 10 + ytg;
  S.fd = Math.max(10, S.los - 10);
  S.down = 1;
  S.kickNote = st.kick ? `Kickoff: ball on their ${100 - ytg}` : '';
  this.setup(S);
};
Q.possEndD = function (S) {
  const L = S.lastEnd || { kind: 'punt' };
  let nx;
  if (L.kind === 'td' || L.kind === 'fg') nx = { kick: 1 };
  else if (L.kind === 'punt') {
    const land = S.los - 40;
    nx = { los: land <= 10 ? 90 : clamp(120 - land, 20, 95) };
  } else if (L.kind === 'int' || L.kind === 'fum') nx = { los: clamp(Math.round(120 - (L.x || S.los)), 12, 105) };
  else nx = { los: clamp(Math.round(120 - S.los), 12, 105) };
  S.dpos = 0;
  S.uD = null;
  S.M.pi++;
  S.M.next = nx;
  this.startPoss(S);
};
Q.planD = function (S) {
  const r = S.rnd,
    tg = S.los - S.fd,
    short = tg <= 3;
  if (S.down === 4) {
    if (S.los <= 45) return { fg: 1 };
    if (tg <= 2 && S.los <= 65 && r() < 0.6) return { run: r() < 0.6 };
    return { punt: 1 };
  }
  return { run: r() < (short ? 0.6 : 0.42), t: 1.3 + r() * 1.4 };
};
Q.cpuBrain = function (S, dt, le) {
  const P = S.cplan;
  if (S.car || S.ball || S.thrown || S.hoff) return;
  if (P.run) {
    if (le > 0.12) {
      S.hoff = S.t;
      S.run = 1;
    }
    return;
  }
  const pressed = S.D.some(
    D => (D.r === 'DL' || (D.blz && !(S.cplan && S.cplan.blind))) && Math.hypot(D.x - S.qb.x, D.y - S.qb.y) < 1.8,
  );
  if (le < 0.7 || (le < P.t && !pressed)) return;
  let best = null,
    bs = -1e9,
    bsep = 0;
  S.E.forEach(R => {
    const sep = Math.min(...S.D.map(D => Math.hypot(D.x - R.x, D.y - R.y)));
    const sc = sep * 2 + (S.los - R.x) * 0.12 + (R.x <= S.fd ? 1.5 : 0);
    if (sc > bs) {
      bs = sc;
      best = R;
      bsep = sep;
    }
  });
  if (!best) return;
  if (bsep < 1.5 && le < 2.9 && !pressed) return;
  const off = S.M.op.off || 3,
    er = Math.max(0.5, 1.9 - 0.22 * off);
  let tx = best.x,
    ty = best.y,
    dur = 0.5;
  if (bsep < 1.2 && le > 2.9 && S.rnd() < 0.5) {
    tx = S.qb.x - 12;
    ty = S.qb.y < MID ? 0.4 : FH - 0.4;
    best = null;
  } else
    for (let k = 0; k < 2; k++) {
      const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
      dur = 0.34 + d / 25;
      const [fx, fy] = posOn(best, (le + dur) * best.sp);
      tx = fx;
      ty = clamp(fy, 0.6, FH - 0.6);
    }
  tx += (S.rnd() - 0.5) * 2 * er;
  ty = clamp(ty + (S.rnd() - 0.5) * 2 * er, 0.5, FH - 0.5);
  const d = Math.hypot(tx - S.qb.x, ty - S.qb.y);
  S.ball = { x0: S.qb.x, y0: S.qb.y, tx, ty, t: 0, dur: 0.34 + d / 25, who: best };
  S.thrown = S.t;
  playEffect('whoosh', { vol: 0.45 });
};
Q.endD = function (S, kind, x, extra) {
  const le = S.snap ? S.t - S.snap : 0;
  S.plays++;
  S.aim = null;
  const OPN = String(S.M.op.name).toUpperCase();
  if (kind === 'gain' || kind === 'sack' || kind === 'fum') {
    const P = S.car || S.qb;
    if (!(P.y < 0.4 || P.y > FH - 0.4)) {
      P.fell = 1;
      let n = null,
        nb = 2.2;
      S.D.forEach(D => {
        const k = Math.hypot(D.x - P.x, D.y - P.y);
        if (k < nb) {
          nb = k;
          n = D;
        }
      });
      if (n) n.fell = 1;
    }
  }
  const used = ['td', 'fg', 'punt'].includes(kind) ? 0 : Math.round(Math.min(10, le) * 2 + (kind === 'inc' ? 3 : 9));
  S.clk = Math.max(0, S.clk - used);
  let txt = '',
    sub = '',
    ok = 0,
    over = 0,
    endK = null;
  if (kind === 'td') {
    const xp = S.rnd() < 0.94 ? 1 : 0;
    S.M.sc[1] += 6 + xp;
    txt = `${OPN} TOUCHDOWN`;
    sub = xp ? '+7' : '+6, extra point missed';
    over = 1;
    endK = { kind: 'td' };
    playEffect('thunk', { pitch: 0.6 });
  } else if (kind === 'int') {
    txt = 'INTERCEPTED!';
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endK = { kind: 'int', x: x || S.los };
    this.achieve(S, 'pick1');
    playEffect('clunk');
    hitFeel('win');
  } else if (kind === 'fum') {
    txt = 'FUMBLE RECOVERED!';
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endK = { kind: 'fum', x };
    playEffect('clunk');
  } else if (kind === 'punt') {
    txt = `${OPN} PUNT`;
    sub = 'Your ball';
    ok = 1;
    over = 1;
    endK = { kind: 'punt' };
  } else if (kind === 'fg') {
    if (extra) {
      S.M.sc[1] += 3;
      txt = `${OPN} FIELD GOAL`;
      sub = `+3 from ${S.los + 7} yds`;
    } else {
      txt = 'FIELD GOAL MISSED';
      sub = 'Your ball';
      ok = 1;
    }
    over = 1;
    endK = extra ? { kind: 'fg' } : { kind: 'downs' };
  } else {
    const nx = kind === 'inc' ? S.los : Math.min(109, x),
      g = S.los - nx;
    if (kind === 'sack') {
      txt = 'SACK!';
      sub = Math.round(-g) + ' YDS';
      ok = 1;
      this.achieve(S, 'sack1');
      playEffect('clunk');
    } else if (kind === 'inc') {
      txt = extra || 'INCOMPLETE';
      ok = 1;
    } else {
      txt = g >= 0 ? 'GAIN OF ' + Math.round(g) : 'LOSS OF ' + Math.round(-g);
      ok = g <= 2;
    }
    S.los = nx;
    if (kind === 'gain' && nx <= S.fd) {
      S.down = 1;
      S.fd = Math.max(10, nx - 10);
      txt = 'FIRST DOWN';
      sub = `${S.M.op.name} +${Math.round(g)} yds`;
      ok = 0;
    } else {
      S.down++;
      if (S.down > 4) {
        txt = 'TURNOVER ON DOWNS';
        sub = 'Your ball';
        ok = 1;
        over = 1;
        endK = { kind: 'downs' };
        this.achieve(S, 'stop4');
      }
    }
    playEffect(ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
  }
  if (!over && S.clk <= 0) {
    over = 1;
    sub = 'END OF QUARTER';
    endK = { kind: 'clock' };
  }
  if (endK) S.lastEnd = endK;
  S.over2 = S.over2 || over;
  S.res = { t: S.t, txt, sub, ok };
  S.ph = 'res';
};
/* drawing */
let WB = null,
  FBUF = null;
const T = (b, s, x, y, sz, col, al, sh) => {
  b.font = `${sz}px PS2P`;
  b.textAlign = al || 'left';
  b.textBaseline = 'middle';
  if (sh) {
    b.fillStyle = sh;
    b.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  }
  b.fillStyle = col;
  b.fillText(s, Math.round(x), Math.round(y));
};
const lab = X => {
  const m = X - 10;
  return String(m <= 50 ? m : 100 - m);
};
