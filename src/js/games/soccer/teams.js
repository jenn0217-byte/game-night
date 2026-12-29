/* Retro Soccer: teams, kick-off and what a finger does */
const mkTeam = (S, t, kit, names, str) =>
  FORM.map((f, i) => ({
    i: t * 11 + i,
    t,
    r: f[0],
    fx0: f[1],
    fy0: f[2],
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    fa: 1,
    nm: names[i],
    sk: SKIN[(i * 3 + t) % 5],
    hr: HAIR[(i * 7 + t * 2) % 5],
    spd: clamp(Math.round(str + (f[0] === 'F' ? 1 : f[0] === 'D' ? -0.5 : 0) + ((i % 3) - 1) * 0.5), 1, 5),
    drb: clamp(Math.round(str + (f[0] === 'F' ? 0.5 : 0)), 1, 5),
    tck: clamp(Math.round(str + (f[0] === 'D' ? 1 : 0)), 1, 5),
    tec: clamp(Math.round(str), 1, 5),
    sl: 0,
    sdx: 0,
    sdy: 0,
    dn: 0,
    yc: 0,
    off: 0,
    kit,
  }));
Z.init = function (S) {
  this.view(S);
  let cfg = ARS && ARS.rsm;
  cfg = cfg || { mode: 'quick' };
  S.cfg = cfg;
  S.tv = !!cfg.tv;
  S.live = cfg.mode === 'live';
  const my = cfg.my || { name: cfg.myName || nameOf(me) || 'Tampa Bay', kit: KITK.get().k, str: 3 },
    op = cfg.op || { name: 'Harbor Town', kit: 1, str: 3 };
  if (op.kit === my.kit) op.kit = (my.kit + 1) % KITS.length;
  S.M = { my, op, sc: [0, 0], label: cfg.label || '', playoff: 0 };
  S.half = 1;
  S.min = 0;
  S.ci = 0;
  S.ph = 'intro';
  S.gr = S.t;
  S.res = null;
  S.rp = 0;
  S.frs = [];
  S.tk = null;
  S.hum = S.live || (S.tv && cfg.mode === 'vs') ? [1, 1] : [1, 0];
  S.me = S.live && cfg.role === 'guest' ? 1 : 0;
  S.wx = S.live && cfg.role === 'guest' ? null : wxPick(cfg.wx);
  S.cards = [0, 0];
  S.stat = { sh: [0, 0], ot: [0, 0], tk: [0, 0] };
  S.pens = null;
  const sh = (a, s) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(s() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const nm = sh(NM, S.rnd);
  S.P = mkTeam(S, 0, KITS[my.kit], nm.slice(0, 11), my.str || 3).concat(
    mkTeam(S, 1, KITS[op.kit], nm.slice(11, 22), op.str || 3),
  );
  if (cfg.myNames)
    cfg.myNames.forEach((n, i) => {
      if (S.P[i]) S.P[i].nm = n;
    });
  /* the chances: 5 each, shuffled, minutes go up; a stronger team gets an extra one */
  const d = (my.str || 3) - (op.str || 3);
  let L0 = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
  if (!S.live && d >= 1) L0.push(0);
  if (!S.live && d <= -1) L0.push(1);
  if (S.live || S.tv) L0 = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
  const seq = S.live || S.tv ? L0 : sh(L0, S.rnd);
  const n = seq.length;
  S.list = seq.map((t, i) => ({
    t,
    min: Math.round((i < n / 2 ? 3 + (i * 40) / (n / 2) : 48 + ((i - n / 2) * 40) / (n / 2)) + S.rnd() * 6),
    k: S.rnd() < 0.14 ? 'fk' : S.rnd() < 0.1 ? 'corner' : 'open',
  }));
  S.ball = { x: L / 2, y: MID, z: 0, vx: 0, vy: 0, vz: 0, o: -1, lt: 0, kt: 0, kp: -1 };
  S.cam = { x: L / 2, y: MID };
  S.sel = [-1, -1];
  S.in = [{}, {}];
  S.aimT = 0;
  S.hint = 0;
  if (S.live) {
    S.ph = 'lobby';
    this.liveInit && this.liveInit(S);
  }
};
Z.hud = null;
/* place everyone for a chance */
Z.place = function (S) {
  const ch = S.ch,
    A = ch.t,
    D = 1 - A,
    dA = dirOf(S, A),
    gA = goalX(S, A);
  let bx, by;
  if (ch.k === 'corner') {
    bx = gA - dA * 0.6;
    by = S.rnd() < 0.5 ? 0.6 : WD - 0.6;
  } else if (ch.k === 'fk') {
    bx = gA - dA * (19 + S.rnd() * 9);
    by = MID + (S.rnd() - 0.5) * 24;
  } else {
    bx = gA - dA * (38 + S.rnd() * 24);
    by = 10 + S.rnd() * (WD - 20);
  }
  S.P.forEach(p => {
    const d = dirOf(S, p.t);
    let [hx, hy] = HOME(S, p, bx, by, A);
    if (ch.k !== 'open' && p.t === A && p.r !== 'G' && p.r !== 'D') {
      hx = gA - dA * (7 + S.rnd() * 9);
      hy = MID + (S.rnd() - 0.5) * 20;
    }
    if (ch.k !== 'open' && p.t === D && p.r !== 'G') {
      hx = gA - dA * (4 + S.rnd() * 11);
      hy = MID + (S.rnd() - 0.5) * 24;
    }
    p.x = clamp(hx, 1, L - 1);
    p.y = clamp(hy, 1, WD - 1);
    p.vx = p.vy = 0;
    p.sl = 0;
    p.dn = 0;
    p.fa = d;
    p.hx = p.x;
    p.hy = p.y;
  });
  S.P.filter(p => p.off).forEach(p => {
    p.x = -30;
    p.y = -30;
  });
  if (ch.k === 'fk') {
    const w = S.P.filter(p => p.t === D && p.r !== 'G' && !p.off)
      .sort((a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by))
      .slice(0, 4);
    const ux = gA - bx,
      uy = MID - by,
      ul = hyp(ux, uy) || 1;
    w.forEach((p, i) => {
      p.x = bx + (ux / ul) * 9.15 - (uy / ul) * (i - 1.5) * 0.9;
      p.y = by + (uy / ul) * 9.15 + (ux / ul) * (i - 1.5) * 0.9;
      p.wall = 1;
    });
  }
  const att = S.P.filter(p => p.t === A && !p.off && p.r !== 'G').sort(
    (a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by),
  )[0];
  att.x = bx - dA * 0.7;
  att.y = by;
  S.ball = { x: bx, y: by, z: 0, vx: 0, vy: 0, vz: 0, o: att.i, lt: A, kt: S.t, kp: att.i };
  S.setp = ch.k !== 'open' ? ch.k : null;
  S.cam = { x: clamp(bx + dA * 10, VWm(S) / 2 - MX + 2, L + MX - 2 - VWm(S) / 2), y: clamp(by, 8, WD - 8) };
  S.frs = [];
  S.sel = [-1, -1];
  S.shot = null;
  S.tg = null;
  S.posT = [0, 0];
  S.chT = 0;
  S.in = [{}, {}];
  S.gk = [0, 0];
};
/* input */
Z.view = function (S) {
  const G = geo(S),
    FBW = Math.round(G.W * PX);
  S.FBW = FBW;
  S.PPM = BH / (62 * SQ);
  return { W: FBW };
};
Z.toB = function (S, p) {
  const l = toL(S, p);
  return { bx: l.x * PX, by: l.y * PX };
};
Z.toW = function (S, b) {
  return { X: (b.bx - S.FBW / 2) / S.PPM + S.cam.x, Y: (b.by - BH * 0.55) / (S.PPM * SQ) + S.cam.y };
};
Z.down = function (S, p) {
  const b = this.toB(S, p);
  if (S.net && S.net.role === 'guest') return this.gEv(S, 'd', b);
  this.hIn(S, S.me, 'd', b, performance.now() / 1000);
};
Z.move = function (S, p) {
  const b = this.toB(S, p);
  if (S.net && S.net.role === 'guest') return this.gEv(S, 'm', b);
  this.hIn(S, S.me, 'm', b, performance.now() / 1000);
};
Z.up = function (S, p) {
  const b = this.toB(S, p);
  if (S.net && S.net.role === 'guest') return this.gEv(S, 'u', b);
  this.hIn(S, S.me, 'u', b, performance.now() / 1000);
};
const PAUSE_X = W => Math.round(W * 0.5) + 60;
/*
 * one handler for both phones (and the TV pads): t = which team is touching, b = point in screen
 * pixels, rt = that phone's clock
 */
Z.fingerIn = function (S, t, k, b, rt, wp) {
  const I = S.in[t],
    W = S.FBW;
  if (k === 'd') {
    if (S.paused) {
      S.paused = 0;
      return;
    }
    if (!S.live && !S.tv && b.by < 24 && Math.abs(b.bx - PAUSE_X(W)) < 22 && S.ph !== 'ft') {
      S.paused = 1;
      return;
    }
    if (S.rp && S._rp) {
      this.rpEnd(S);
      return;
    }
    if (S.ph === 'intro') {
      if (S.t - S.gr > 0.5) this.nextChance(S);
      return;
    }
    if (S.ph === 'pen') {
      this.penIn(S, t, b);
      return;
    }
    if (S.ph !== 'play') return;
    const tap2 = I.lt && rt - I.lt < 0.32 && I.lw < 10;
    I.d = { bx: b.bx, by: b.by, rt };
    I.c = { bx: b.bx, by: b.by };
    I.lt = rt;
    I.lw = 99;
    if (tap2 && this.hasBall(S, t)) {
      I.d = null;
      this.quickShot(S, t);
      return;
    }
    return;
  }
  if (!I.d) return;
  if (k === 'm') {
    I.c = { bx: b.bx, by: b.by };
    return;
  }
  if (k === 'u') {
    if (S.tip && S.t - S.tip.t > 0.6) S.tip = null;
    I.c = { bx: b.bx, by: b.by };
    const A0 = S.ph === 'play' && this.hasBall(S, t) ? this.aimInfo(S, t) : null;
    const dx = b.bx - I.d.bx,
      dy = b.by - I.d.by,
      len = hyp(dx, dy),
      dur = rt - I.d.rt;
    I.d = null;
    I.c = null;
    I.lw = len;
    if (S.ph !== 'play') return;
    if (this.hasBall(S, t)) {
      if (len < 10) {
        if (dur < 0.3 && !S.tv) {
          const w = wp && wp.X != null ? wp : this.toW(S, b),
            c = S.P[S.ball.o];
          let q = null,
            bd = 3.6;
          S.P.forEach(o => {
            if (o.t !== t || o === c || o.off || o.r === 'G') return;
            const d2 = hyp(o.x - w.X, o.y - w.Y);
            if (d2 < bd) {
              bd = d2;
              q = o;
            }
          });
          if (q) {
            I.lt = 0;
            return this.passTo(S, t, q);
          }
        }
        return;
      }
      if (dur < 0.22 && len < 46) return this.dribble(S, t, dx, dy);
      return this.kick(S, t, dx, dy, len, A0);
    }
    if (len > 12 && dur < 0.3) this.slide(S, t, dx, dy);
  }
};
Z.hasBall = (S, t) => {
  const o = S.ball.o;
  return o >= 0 && S.P[o].t === t;
};
const wdir = (dx, dy) => {
  const x = dx,
    y = dy / SQ,
    l = hyp(x, y) || 1;
  return [x / l, y / l];
};
