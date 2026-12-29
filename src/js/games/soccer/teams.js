/* Retro Soccer: teams, kick-off and what a finger does */
const makeTeam = (state, t, kit, names, str) =>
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
Z.init = function (state) {
  this.view(state);
  let cfg = ARS && ARS.rsm;
  cfg = cfg || { mode: 'quick' };
  state.cfg = cfg;
  state.tv = !!cfg.tv;
  state.live = cfg.mode === 'live';
  const my = cfg.my || { name: cfg.myName || nameOf(me) || 'Tampa Bay', kit: KITK.get().k, str: 3 },
    club = cfg.op || { name: 'Harbor Town', kit: 1, str: 3 };
  if (club.kit === my.kit) club.kit = (my.kit + 1) % KITS.length;
  state.M = { my, op: club, sc: [0, 0], label: cfg.label || '', playoff: 0 };
  state.half = 1;
  state.min = 0;
  state.ci = 0;
  state.ph = 'intro';
  state.gr = state.t;
  state.res = null;
  state.rp = 0;
  state.frs = [];
  state.tk = null;
  state.hum = state.live || (state.tv && cfg.mode === 'vs') ? [1, 1] : [1, 0];
  state.me = state.live && cfg.role === 'guest' ? 1 : 0;
  state.wx = state.live && cfg.role === 'guest' ? null : pickWeather(cfg.wx);
  state.cards = [0, 0];
  state.stat = { sh: [0, 0], ot: [0, 0], tk: [0, 0] };
  state.pens = null;
  const sh = (a, s) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(s() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const shuffledNames = sh(NM, state.rnd);
  state.P = makeTeam(state, 0, KITS[my.kit], shuffledNames.slice(0, 11), my.str || 3).concat(
    makeTeam(state, 1, KITS[club.kit], shuffledNames.slice(11, 22), club.str || 3),
  );
  if (cfg.myNames)
    cfg.myNames.forEach((myName, i) => {
      if (state.P[i]) state.P[i].nm = myName;
    });
  /* the chances: 5 each, shuffled, minutes go up; a stronger team gets an extra one */
  const d = (my.str || 3) - (club.str || 3);
  let lineup = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
  if (!state.live && d >= 1) lineup.push(0);
  if (!state.live && d <= -1) lineup.push(1);
  if (state.live || state.tv) lineup = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
  const seq = state.live || state.tv ? lineup : sh(lineup, state.rnd);
  const count = seq.length;
  state.list = seq.map((t, i) => ({
    t,
    min: Math.round(
      (i < count / 2 ? 3 + (i * 40) / (count / 2) : 48 + ((i - count / 2) * 40) / (count / 2)) + state.rnd() * 6,
    ),
    k: state.rnd() < 0.14 ? 'fk' : state.rnd() < 0.1 ? 'corner' : 'open',
  }));
  state.ball = { x: L / 2, y: MID, z: 0, vx: 0, vy: 0, vz: 0, o: -1, lt: 0, kt: 0, kp: -1 };
  state.cam = { x: L / 2, y: MID };
  state.sel = [-1, -1];
  state.in = [{}, {}];
  state.aimT = 0;
  state.hint = 0;
  if (state.live) {
    state.ph = 'lobby';
    this.liveInit?.(state);
  }
};
Z.hud = null;
/* place everyone for a chance */
Z.place = function (state) {
  const character = state.ch,
    attacking = character.t,
    D = 1 - attacking,
    attackDirection = dirOf(state, attacking),
    goalLine = goalX(state, attacking);
  let bx, by;
  if (character.k === 'corner') {
    bx = goalLine - attackDirection * 0.6;
    by = state.rnd() < 0.5 ? 0.6 : WD - 0.6;
  } else if (character.k === 'fk') {
    bx = goalLine - attackDirection * (19 + state.rnd() * 9);
    by = MID + (state.rnd() - 0.5) * 24;
  } else {
    bx = goalLine - attackDirection * (38 + state.rnd() * 24);
    by = 10 + state.rnd() * (WD - 20);
  }
  state.P.forEach(p => {
    const direction = dirOf(state, p.t);
    let [hx, hy] = HOME(state, p, bx, by, attacking);
    if (character.k !== 'open' && p.t === attacking && p.r !== 'G' && p.r !== 'D') {
      hx = goalLine - attackDirection * (7 + state.rnd() * 9);
      hy = MID + (state.rnd() - 0.5) * 20;
    }
    if (character.k !== 'open' && p.t === D && p.r !== 'G') {
      hx = goalLine - attackDirection * (4 + state.rnd() * 11);
      hy = MID + (state.rnd() - 0.5) * 24;
    }
    p.x = clamp(hx, 1, L - 1);
    p.y = clamp(hy, 1, WD - 1);
    p.vx = p.vy = 0;
    p.sl = 0;
    p.dn = 0;
    p.fa = direction;
    p.hx = p.x;
    p.hy = p.y;
  });
  state.P.filter(p => p.off).forEach(p => {
    p.x = -30;
    p.y = -30;
  });
  if (character.k === 'fk') {
    const w = state.P.filter(p => p.t === D && p.r !== 'G' && !p.off)
      .sort((a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by))
      .slice(0, 4);
    const ux = goalLine - bx,
      uy = MID - by,
      ul = hyp(ux, uy) || 1;
    w.forEach((p, i) => {
      p.x = bx + (ux / ul) * 9.15 - (uy / ul) * (i - 1.5) * 0.9;
      p.y = by + (uy / ul) * 9.15 + (ux / ul) * (i - 1.5) * 0.9;
      p.wall = 1;
    });
  }
  const att = state.P.filter(p => p.t === attacking && !p.off && p.r !== 'G').sort(
    (a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by),
  )[0];
  att.x = bx - attackDirection * 0.7;
  att.y = by;
  state.ball = { x: bx, y: by, z: 0, vx: 0, vy: 0, vz: 0, o: att.i, lt: attacking, kt: state.t, kp: att.i };
  state.setp = character.k !== 'open' ? character.k : null;
  state.cam = {
    x: clamp(bx + attackDirection * 10, VWm(state) / 2 - MX + 2, L + MX - 2 - VWm(state) / 2),
    y: clamp(by, 8, WD - 8),
  };
  state.frs = [];
  state.sel = [-1, -1];
  state.shot = null;
  state.tg = null;
  state.posT = [0, 0];
  state.chT = 0;
  state.in = [{}, {}];
  state.gk = [0, 0];
};
/* input */
Z.view = function (state) {
  const geometry = geo(state),
    FBW = Math.round(geometry.W * PX);
  state.FBW = FBW;
  state.PPM = BH / (62 * SQ);
  return { W: FBW };
};
Z.toB = function (state, p) {
  const l = toL(state, p);
  return { bx: l.x * PX, by: l.y * PX };
};
Z.toW = function (state, b) {
  return {
    X: (b.bx - state.FBW / 2) / state.PPM + state.cam.x,
    Y: (b.by - BH * 0.55) / (state.PPM * SQ) + state.cam.y,
  };
};
Z.down = function (state, p) {
  const b = this.toB(state, p);
  if (state.net && state.net.role === 'guest') return this.gEv(state, 'd', b);
  this.hIn(state, state.me, 'd', b, performance.now() / 1000);
};
Z.move = function (state, p) {
  const b = this.toB(state, p);
  if (state.net && state.net.role === 'guest') return this.gEv(state, 'm', b);
  this.hIn(state, state.me, 'm', b, performance.now() / 1000);
};
Z.up = function (state, p) {
  const b = this.toB(state, p);
  if (state.net && state.net.role === 'guest') return this.gEv(state, 'u', b);
  this.hIn(state, state.me, 'u', b, performance.now() / 1000);
};
const pauseX = W => Math.round(W * 0.5) + 60;
/*
 * one handler for both phones (and the TV pads): t = which team is touching, b = point in screen
 * pixels, rt = that phone's clock
 */
Z.fingerIn = function (state, t, k, finger, rt, wp) {
  const input = state.in[t],
    wrap = state.FBW;
  if (k === 'd') {
    if (state.paused) {
      state.paused = 0;
      return;
    }
    if (!state.live && !state.tv && finger.by < 24 && Math.abs(finger.bx - pauseX(wrap)) < 22 && state.ph !== 'ft') {
      state.paused = 1;
      return;
    }
    if (state.rp && state._rp) {
      this.rpEnd(state);
      return;
    }
    if (state.ph === 'intro') {
      if (state.t - state.gr > 0.5) this.nextChance(state);
      return;
    }
    if (state.ph === 'pen') {
      this.penIn(state, t, finger);
      return;
    }
    if (state.ph !== 'play') return;
    const doubleTap = input.lt && rt - input.lt < 0.32 && input.lw < 10;
    input.d = { bx: finger.bx, by: finger.by, rt };
    input.c = { bx: finger.bx, by: finger.by };
    input.lt = rt;
    input.lw = 99;
    if (doubleTap && this.hasBall(state, t)) {
      input.d = null;
      this.quickShot(state, t);
      return;
    }
    return;
  }
  if (!input.d) return;
  if (k === 'm') {
    input.c = { bx: finger.bx, by: finger.by };
    return;
  }
  if (k === 'u') {
    if (state.tip && state.t - state.tip.t > 0.6) state.tip = null;
    input.c = { bx: finger.bx, by: finger.by };
    const A0 = state.ph === 'play' && this.hasBall(state, t) ? this.aimInfo(state, t) : null;
    const dx = finger.bx - input.d.bx,
      dy = finger.by - input.d.by,
      len = hyp(dx, dy),
      dur = rt - input.d.rt;
    input.d = null;
    input.c = null;
    input.lw = len;
    if (state.ph !== 'play') return;
    if (this.hasBall(state, t)) {
      if (len < 10) {
        if (dur < 0.3 && !state.tv) {
          const w = wp && wp.X != null ? wp : this.toW(state, finger),
            carrier = state.P[state.ball.o];
          let q = null,
            bd = 3.6;
          state.P.forEach(o => {
            if (o.t !== t || o === carrier || o.off || o.r === 'G') return;
            const d2 = hyp(o.x - w.X, o.y - w.Y);
            if (d2 < bd) {
              bd = d2;
              q = o;
            }
          });
          if (q) {
            input.lt = 0;
            return this.passTo(state, t, q);
          }
        }
        return;
      }
      if (dur < 0.22 && len < 46) return this.dribble(state, t, dx, dy);
      return this.kick(state, t, dx, dy, len, A0);
    }
    if (len > 12 && dur < 0.3) this.slide(state, t, dx, dy);
  }
};
Z.hasBall = (state, t) => {
  const o = state.ball.o;
  return o >= 0 && state.P[o].t === t;
};
const walkDirection = (dx, dy) => {
  const x = dx,
    y = dy / SQ,
    l = hyp(x, y) || 1;
  return [x / l, y / l];
};
