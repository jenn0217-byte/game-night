/* Made by tools/one-phone-rules.js from server/games/tvsnow.js. Do not edit here. */
(function(){var module={exports:{}},process={env:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Snowball Fight on the TV. Everyone for themselves on one big snowy field: each player has their own
// snow fort around the field, phones are the controllers. Move with the stick, hold the big button and swing the phone
// Hold DUCK inside your fort to hide and pack
// more snowballs. Three hits and you're out. Last kid standing wins the round; first to 2 rounds (1-3, host picks) wins.
// Computer players (our own characters, ) fill in when only a few play. The SERVER runs the whole fight (30 steps a second) so every screen agrees
// the TV draws it from small snapshots, phones get their hearts/snowballs from the normal state.
'use strict';
const note = require('../problems');
const num = (v, lo, hi, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
};
const F = {
  A: 12.5,
  B: 7.1,
  HOME: 0.8,
  ZONE: 3.1,
  FORT: 1.55,
  WALL: 0.95,
  HITS: 3,
  AMMO: 5,
  MAKE: 0.75,
  SPD: 4.2,
  SPD_HOLD: 1.8,
  COOL: 0.45,
  STUN: 0.5,
  INV: 0.7,
  LEN: 75,
  HITR: 0.8,
  KH: 2,
  DUCKH: 0.85,
  SW: 0.16,
  REGEN: 4,
};
const DT = 1 / 30;
const BOTS = [
  ['Frosty', '#7FD3FF'],
  ['Flurry', '#B79CFF'],
  ['Sleet', '#8EE6B4'],
];
const gauss = r => {
  let u = 0,
    v = 0;
  while (!u) u = r();
  while (!v) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const ideal = d => Math.max(0.22, Math.min(0.8, 0.3 + ((d - 5) / 20) * 0.42)); // the swing power that lands on a kid d metres away
const SIMX = +process.env.LAVI_SIMX || 1; // tests can run the fight faster

function homes(n) {
  // forts spread round the field, the first one front and centre (nearest the TV)
  const H = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 + (2 * Math.PI * i) / n;
    H.push({ x: +(Math.cos(a) * F.A * F.HOME).toFixed(2), z: +(Math.sin(a) * F.B * F.HOME).toFixed(2), a });
  }
  return H;
}
function inField(x, z) {
  const e = (x / (F.A - 0.6)) ** 2 + (z / (F.B - 0.6)) ** 2;
  if (e <= 1) return [x, z];
  const k = 1 / Math.sqrt(e);
  return [x * k, z * k];
}

function mkKids(st, ctx) {
  const P = st.P,
    nb = st.bots,
    H = homes(P.length + nb),
    K = [];
  P.forEach((s, i) =>
    K.push({
      id: s,
      bot: 0,
      cpu: ctx.isBot && ctx.isBot(s) ? 1 : 0 /* a computer player on a seat */,
      name: String((ctx.names || {})[s] || s).slice(0, 14),
      home: H[i],
    }),
  );
  for (let i = 0; i < nb; i++)
    K.push({ id: 'b' + (i + 1), bot: 1, name: BOTS[i][0], col: BOTS[i][1], home: H[P.length + i] });
  K.forEach(k => {
    k.wins = 0;
    k.landed = 0;
    k.thrown = 0;
    k.taken = 0;
    k.outs = 0;
    k.tgt = null;
  });
  return K;
}
function resetKid(k) {
  Object.assign(k, {
    x: k.home.x,
    z: k.home.z,
    face: Math.atan2(-k.home.z, -k.home.x),
    hits: 0,
    out: 0,
    outT: 0,
    duck: 0,
    hold: 0,
    ammo: F.AMMO,
    mk: 0,
    rg: 0,
    stun: 0,
    inv: 0,
    cool: 0,
    mx: 0,
    mz: 0,
    inAt: 0,
    moving: 0,
    hitBy: null,
    hitAt: -9,
    auto: null,
    ai: { next: 1 + Math.random() * 2, go: null, duckTill: 0 },
  });
}
const alive = st => st.kids.filter(k => !k.out);
const kidOf = (st, id) => st.kids.find(k => k.id === id);
function targetOf(st, k) {
  // a picked target, else the auto target (re-picked after every throw)
  let t = k.tgt && kidOf(st, k.tgt);
  if (t && !t.out && t !== k) return t;
  t = k.auto && kidOf(st, k.auto);
  if (t && !t.out && t !== k) return t;
  return reAuto(st, k);
}
/* for the screens: only looks, a new target is picked by the fight itself */
function seenTarget(st, k) {
  const t = [k.tgt, k.auto].map(id => id && kidOf(st, id)).find(o => o && !o.out && o !== k);
  return t || null;
}
function reAuto(st, k, r) {
  // whoever just hit you, else a random kid (nearer ones a bit more likely), so nobody is left out
  r = r || Math.random;
  const O = st.kids.filter(o => o !== k && !o.out);
  if (!O.length) {
    k.auto = null;
    return null;
  }
  const rev = k.hitBy && kidOf(st, k.hitBy);
  if (rev && !rev.out && st.t - k.hitAt < 6 && r() < 0.6) {
    k.auto = rev.id;
    return rev;
  }
  const w = O.map(o => 1 / Math.max(16, (o.x - k.x) ** 2 + (o.z - k.z) ** 2)),
    tot = w.reduce((a, b) => a + b, 0);
  let x = r() * tot;
  for (let i = 0; i < O.length; i++) {
    x -= w[i];
    if (x <= 0) {
      k.auto = O[i].id;
      return O[i];
    }
  }
  k.auto = O[O.length - 1].id;
  return O[O.length - 1];
}
function protectedKid(k) {
  return k.duck && Math.hypot(k.x - k.home.x, k.z - k.home.z) < F.FORT - 0.2;
}

function throwBall(st, ctx, k, s, how) {
  if (st.phase !== 'play' || k.out || k.duck || k.stun > 0 || k.cool > 0 || k.ammo <= 0) return false;
  const t = targetOf(st, k);
  if (!t) return false;
  const r = ctx.rng || Math.random,
    T0 = 0.5;
  // lead a walking kid a little
  const d0 = Math.hypot(t.x - k.x, t.z - k.z),
    ft = T0 + d0 * 0.04,
    lx = t.x + (t.vx || 0) * ft * 0.9,
    lz = t.z + (t.vz || 0) * ft * 0.9;
  const dx = lx - k.x,
    dz = lz - k.z,
    d = Math.max(1, Math.hypot(dx, dz)),
    ux = dx / d,
    uz = dz / d;
  const p = num(s, 0, 1, 0.5),
    e = p - ideal(d),
    sw = how === 'auto' ? 0.1 : F.SW,
    sd = how === 'auto' ? 0.5 : 0.22;
  let L = d,
    side = gauss(r) * sd;
  if (Math.abs(e) > sw) {
    L = d * (1 + (e - Math.sign(e) * sw) * 1.9);
    side += gauss(r) * 0.35;
  } else L = d + gauss(r) * sd;
  L = Math.max(1.5, Math.min(34, L));
  const x1 = k.x + ux * L - uz * side,
    z1 = k.z + uz * L + ux * side,
    dist = Math.hypot(x1 - k.x, z1 - k.z);
  const b = {
    id: ++st.bk,
    by: k.id,
    x0: +k.x.toFixed(2),
    z0: +k.z.toFixed(2),
    x1: +x1.toFixed(2),
    z1: +z1.toFixed(2),
    T: +(T0 + dist * 0.04).toFixed(3),
    h: +(1.1 + dist * 0.15).toFixed(2),
    t: 0,
    at: Date.now(),
    tgt: t.id,
    feel: Math.abs(e) <= sw ? 'good' : e < 0 ? 'soft' : 'hard',
  };
  st.balls.push(b);
  if (!k.tgt) reAuto(st, k, r);
  k.ammo--;
  k.thrown++;
  k.cool = F.COOL;
  k.hold = 0;
  k.face = Math.atan2(uz, ux);
  st.ver++;
  ctx.toTV({
    t: 'sbe',
    e: 'ball',
    b: { id: b.id, by: b.by, x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, T: b.T / SIMX, h: b.h, at: b.at },
  });
  if (!k.bot) ctx.toSeat(k.id, { t: 'sbfeel', v: b.feel, p: Math.round(p * 100), tgt: t.id });
  return true;
}
const ballPos = b => {
  const u = Math.min(1, b.t / b.T);
  return { u, x: b.x0 + (b.x1 - b.x0) * u, z: b.z0 + (b.z1 - b.z0) * u, y: 1.5 * (1 - u) + 4 * b.h * u * (1 - u) };
};

function stepBots(st, ctx) {
  const r = ctx.rng || Math.random;
  for (const k of st.kids) {
    if (!(k.bot || k.cpu) || k.out) continue;
    const A = k.ai;
    if (k.duck && st.t > A.duckTill) k.duck = 0;
    if (!k.duck && (k.ammo === 0 || (k.hits >= 2 && r() < 0.004))) {
      // go home and duck to make more
      const dh = Math.hypot(k.x - k.home.x, k.z - k.home.z);
      if (dh > 0.6) {
        A.go = { x: k.home.x, z: k.home.z };
      } else {
        k.duck = 1;
        A.duckTill = st.t + (k.ammo === 0 ? 2.6 : 1.5 + r() * 1.5);
        A.go = null;
      }
    }
    if (!A.go && !k.duck && r() < 0.012) {
      const a = r() * Math.PI * 2,
        rr = r() * F.ZONE * 0.85;
      A.go = { x: k.home.x + Math.cos(a) * rr, z: k.home.z + Math.sin(a) * rr };
    }
    if (A.go) {
      const dx = A.go.x - k.x,
        dz = A.go.z - k.z,
        d = Math.hypot(dx, dz);
      if (d < 0.25) {
        A.go = null;
        k.mx = k.mz = 0;
      } else {
        k.mx = (dx / d) * 0.75;
        k.mz = (dz / d) * 0.75;
      }
    } else {
      k.mx = k.mz = 0;
    }
    if (st.t > A.next && !k.duck && k.ammo > 0 && k.stun <= 0) {
      const t = targetOf(st, k);
      if (t) {
        const d = Math.hypot(t.x - k.x, t.z - k.z);
        k.hold = 1;
        if (st.t > A.next + 0.55) {
          throwBall(
            st,
            ctx,
            k,
            ideal(d) + gauss(r) * 0.15 * (ctx.level === 'easy' ? 1.6 : ctx.level === 'hard' ? 0.55 : 1),
            'auto',
          );
          A.next = st.t + (1.9 + r() * 1.8) * (ctx.level === 'easy' ? 1.35 : ctx.level === 'hard' ? 0.8 : 1);
        }
      }
    }
  }
}

function step(st, ctx) {
  st.t += DT;
  const now = Date.now();
  if (st.botsOn) stepBots(st, ctx);
  for (const k of st.kids) {
    if (k.out) {
      k.vx = k.vz = 0;
      continue;
    }
    k.stun = Math.max(0, k.stun - DT);
    k.inv = Math.max(0, k.inv - DT);
    k.cool = Math.max(0, k.cool - DT);
    if (!k.bot && !k.cpu && now - k.inAt > 1500) {
      k.mx = k.mz = 0;
    } // a phone that went quiet stops walking
    let vx = 0,
      vz = 0;
    if (!k.duck) {
      const m = Math.min(1, Math.hypot(k.mx, k.mz)),
        sp = (k.hold ? F.SPD_HOLD : F.SPD) * (k.stun > 0 ? 0.4 : 1);
      if (m > 0.08) {
        const n = Math.hypot(k.mx, k.mz);
        vx = (k.mx / n) * m * sp;
        vz = (k.mz / n) * m * sp;
      }
    }
    let x = k.x + vx * DT,
      z = k.z + vz * DT;
    const hx = x - k.home.x,
      hz = z - k.home.z,
      hd = Math.hypot(hx, hz);
    if (hd > F.ZONE) {
      x = k.home.x + (hx / hd) * F.ZONE;
      z = k.home.z + (hz / hd) * F.ZONE;
    }
    [x, z] = inField(x, z);
    k.vx = (x - k.x) / DT;
    k.vz = (z - k.z) / DT;
    k.x = x;
    k.z = z;
    k.moving = Math.hypot(k.vx, k.vz) > 0.3 ? 1 : 0;
    const t = targetOf(st, k);
    if (t && !k.moving) k.face = Math.atan2(t.z - k.z, t.x - k.x);
    else if (k.moving) k.face = Math.atan2(k.vz, k.vx);
    if (k.duck) {
      k.mk += DT;
      if (k.mk >= F.MAKE) {
        k.mk = 0;
        if (k.ammo < F.AMMO) {
          k.ammo++;
          st.ver++;
        }
      }
    } else {
      k.mk = 0;
      k.rg = (k.rg || 0) + DT;
      if (k.rg >= F.REGEN) {
        k.rg = 0;
        if (k.ammo < F.AMMO) {
          k.ammo++;
          st.ver++;
        }
      }
    } // ducking packs snowballs fast; standing, one every few seconds
  }
  // snowballs
  for (let i = st.balls.length - 1; i >= 0; i--) {
    const b = st.balls[i];
    b.t += DT;
    const p = ballPos(b);
    let done = null;
    for (const k of st.kids) {
      if (k.id === b.by || k.out || k.inv > 0) continue;
      if (Math.hypot(p.x - k.x, p.z - k.z) > F.HITR || p.y > (k.duck ? F.DUCKH : F.KH) || p.y < -0.05) continue;
      if (protectedKid(k)) continue; // ducked down behind the fort wall: it sails over
      hit(st, ctx, k, b);
      done = 'hit';
      break;
    }
    if (!done)
      for (const k of st.kids) {
        // fort walls stop low balls (not your own wall on the way out)
        if (k.id === b.by) continue;
        const fx = p.x - k.home.x,
          fz = p.z - k.home.z,
          fd = Math.hypot(fx, fz);
        if (fd < F.FORT - 0.25 || fd > F.FORT + 0.25 || p.y > F.WALL || p.y < 0) continue;
        let da = Math.atan2(fz, fx) - Math.atan2(-k.home.z, -k.home.x);
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 1.3) {
          done = 'wall';
          ctx.toTV({ t: 'sbe', e: 'wall', id: b.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2), y: +p.y.toFixed(2) });
          break;
        }
      }
    if (!done && p.u >= 1) {
      done = 'splat';
      ctx.toTV({ t: 'sbe', e: 'splat', id: b.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
    }
    if (done) st.balls.splice(i, 1);
  }
  checkEnd(st, ctx);
}
function hit(st, ctx, k, b) {
  const by = kidOf(st, b.by);
  k.hitBy = b.by;
  k.hitAt = st.t;
  k.hits++;
  k.taken++;
  k.stun = F.STUN;
  k.inv = F.INV;
  k.hold = 0;
  if (by) by.landed++;
  const out = k.hits >= F.HITS;
  if (out) {
    k.out = 1;
    k.outT = st.t;
    k.duck = 0;
    k.outs++;
    if (by) by.kos = (by.kos || 0) + 1;
  }
  st.ver++;
  ctx.toTV({ t: 'sbe', e: out ? 'out' : 'hit', id: b.id, v: k.id, by: b.by, hits: k.hits });
  if (!k.bot) ctx.toSeat(k.id, { t: 'sbhit', out, by: b.by });
  if (by && !by.bot) ctx.toSeat(by.id, { t: 'sbgot', v: k.id, out });
  st.feed.push({ by: b.by, v: k.id, out: out ? 1 : 0, k: ++st.fk });
  if (st.feed.length > 4) st.feed.shift();
}
function checkEnd(st, ctx) {
  if (st.phase !== 'play') return;
  const A = alive(st),
    H = A.filter(k => !k.bot && !k.cpu),
    tUp = st.t >= st.len;
  if (!(A.length <= 1 || H.length === 0 || tUp)) return;
  let win = null,
    why = '';
  if (A.length === 1) {
    win = A[0].id;
    why = 'last';
  } else if (A.length === 0) {
    const last = Math.max(...st.kids.map(k => k.outT)),
      L = st.kids.filter(k => k.outT === last);
    win = L.length === 1 ? L[0].id : 'tie';
    why = 'both';
  } else {
    const low = Math.min(...A.map(k => k.hits)),
      L = A.filter(k => k.hits === low);
    win = L.length === 1 ? L[0].id : 'tie';
    why = tUp ? 'time' : 'bots';
  }
  const w = win !== 'tie' && kidOf(st, win);
  if (w) w.wins++;
  setScores(st);
  st.rres = {
    r: st.round,
    win,
    why,
    tie:
      win === 'tie'
        ? why === 'both'
          ? st.kids.filter(k => k.outT === Math.max(...st.kids.map(x => x.outT))).map(k => k.id)
          : A.filter(k => k.hits === Math.min(...A.map(x => x.hits))).map(k => k.id)
        : null,
  };
  st.hist.push(st.rres);
  st.phase = 'rend';
  st.balls = [];
  st.dl = Date.now() + 4200;
  st.ver++;
  stopSim(st, ctx);
  const nm = id => (kidOf(st, id) || {}).name || id;
  try {
    ctx.lavi(
      win === 'tie' ? 'happy' : w && w.bot ? 'smug' : 'cheer',
      win === 'tie'
        ? 'A tie round. Nobody gets the point.'
        : w.bot
          ? `${nm(win)} takes round ${st.round}. Snowmen are cold-hearted.`
          : `${nm(win)} wins round ${st.round}!`,
      { quiet: true },
    );
  } catch (error) {
    note(error);
  }
  ctx.cancel(st.tm);
  st.tm = ctx.after(4200, () => nextRound(st, ctx));
}
function setScores(st) {
  st.scores = {};
  st.kids.forEach(k => {
    if (!k.bot) st.scores[k.id] = k.wins;
  });
}
function nextRound(st, ctx) {
  const H = st.kids.filter(k => !k.bot),
    top = Math.max(...H.map(k => k.wins));
  if (top >= st.W || st.round >= st.maxR) return end(st, ctx);
  startRound(st, ctx);
}
function startRound(st, ctx) {
  st.round++;
  st.kids.forEach(resetKid);
  st.kids.forEach(k => reAuto(st, k));
  st.balls = [];
  st.t = 0;
  st.rres = null;
  st.feed = [];
  st.phase = 'ready';
  st.dl = Date.now() + 3200;
  st.ver++;
  ctx.cancel(st.tm);
  st.tm = ctx.after(3200, () => {
    st.phase = 'play';
    st.t0 = Date.now();
    st.dl = st.t0 + (st.len * 1000) / SIMX;
    st.ver++;
    startSim(st, ctx);
  });
}
function startSim(st, ctx) {
  stopSim(st, ctx);
  st.ranAt = Date.now();
  let lastV = st.ver,
    snapN = 0;
  if (st.hbT) ctx.cancel(st.hbT); // a pause or a stall of 3 s does not end the fight for good, the beat starts it again
  st.hb = Date.now();
  const every = run => (ctx.every ? ctx.every(DT * 1000, run) : setInterval(run, DT * 1000));
  const beat = () => {
    st.hb = Date.now();
    st.hbT = ctx.after(1000, beat);
    if (!st.iv && st.phase === 'play' && !st.over) st.iv = every(tick);
  };
  st.hbT = ctx.after(1000, beat);
  st.iv = every(tick);
  function tick() {
    if (ctx.paused && ctx.paused()) {
      st.hb = Date.now();
      return;
    }
    if (Date.now() - st.hb > 3000 || st.over || st.phase !== 'play') return stopSim(st, ctx); // the game was closed or moved on
    const behind = Math.max(1, Math.min(5, Math.round((Date.now() - (st.ranAt || 0)) / (DT * 1000))));
    st.ranAt = Date.now(); // a slow device still plays at full speed
    try {
      for (let i = 0; i < SIMX * behind; i++) {
        if (st.phase === 'play') step(st, ctx);
      }
    } catch (e) {
      console.error('tvsnow', e);
    }
    if (++snapN % 2 === 0)
      ctx.toTV({
        t: 'sbf',
        ts: Date.now(),
        tt: +st.t.toFixed(2),
        k: st.kids.map(k => [
          +k.x.toFixed(2),
          +k.z.toFixed(2),
          +k.face.toFixed(2),
          (k.hold ? 1 : 0) | (k.duck ? 2 : 0) | (k.out ? 4 : 0) | (k.stun > 0 ? 8 : 0) | (k.moving ? 16 : 0),
          k.ammo,
        ]),
      });
    if (st.ver !== lastV && st.phase === 'play') {
      lastV = st.ver;
      ctx.push();
    }
  }
}
function stopSim(st, ctx) {
  if (st.iv) {
    if (ctx.every) ctx.cancel(st.iv);
    else clearInterval(st.iv);
    st.iv = null;
  }
}
function end(st, ctx) {
  stopSim(st, ctx);
  st.phase = 'end';
  st.dl = 0;
  const H = st.kids.filter(k => !k.bot),
    key = k => [k.wins, k.landed, -k.taken];
  const cmp = (a, b) => {
    const x = key(a),
      y = key(b);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return y[i] - x[i];
    return 0;
  };
  const rank = [...H].sort(cmp);
  st.rank = rank.map(k => k.id);
  const top = rank.filter(k => cmp(k, rank[0]) === 0),
    w = top.length === 1 ? top[0].id : 'tie';
  const nm = id => (kidOf(st, id) || {}).name || id,
    bw = st.kids.filter(k => k.bot).sort((a, b) => b.wins - a.wins)[0];
  const rw = n => `${n} round${n === 1 ? '' : 's'}`;
  let sum =
    w === 'tie'
      ? `Tied at ${rw(rank[0].wins)} and ${rank[0].landed} hits each`
      : rank[0].wins
        ? `${nm(w)} wins with ${rw(rank[0].wins)}`
        : rank[1] && rank[1].landed === rank[0].landed
          ? `${nm(w)} wins: hit the fewest times`
          : `${nm(w)} wins on hits: ${rank[0].landed}`;
  if (bw && bw.wins > rank[0].wins) sum += `. ${bw.name} (computer) won the most rounds`;
  const hl = [];
  const most = (f, t, fmt) => {
    const s = [...H].sort((a, b) => f(b) - f(a))[0];
    if (s && f(s) > 0) hl.push({ s: s.id, t, v: fmt ? fmt(s) : String(f(s)) });
  };
  most(k => k.landed, 'Most hits');
  most(k => k.kos || 0, 'Knockouts');
  most(
    k => (k.thrown >= 4 ? k.landed / k.thrown : 0),
    'Best aim',
    k => Math.round((k.landed / k.thrown) * 100) + '%',
  );
  ctx.finish(w, sum, hl);
}
module.exports = {
  key: 'tvsnow',
  title: 'Snowball Fight',
  icon: '⛄',
  cat: 'Holiday',
  min: 2,
  max: 5,
  hideHost: true,
  blurb:
    'Everyone for themselves on a big snowy field. Swing your phone to throw, duck in your fort to make snowballs. Last kid standing wins.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 5),
      sv = (ctx.saved.seen && ctx.saved.seen.tvsnow) || {};
    const st = {
      P,
      phase: 'setup',
      W: num(sv.W, 1, 3, 2),
      botsPick: sv.bots == null ? -1 : num(sv.bots, -1, 3, -1),
      round: 0,
      maxR: 7,
      len: F.LEN,
      kids: [],
      balls: [],
      bk: 0,
      t: 0,
      ver: 0,
      hist: [],
      feed: [],
      fk: 0,
      rres: null,
      dl: 0,
      opts: o,
    };
    return st;
  },
  input(st, s, m, ctx) {
    if (!s) {
      if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
      return;
    }
    if (!st.P.includes(s)) return;
    if (st.phase === 'setup') {
      if (s !== st.P[0]) return;
      if (m.a === 'w') st.W = Math.round(num(m.v, 1, 3, 2));
      if (m.a === 'bots') st.botsPick = Math.round(num(m.v, -1, 3, -1));
      ctx.saved.seen.tvsnow = { W: st.W, bots: st.botsPick };
      ctx.persist();
      if (m.a === 'go') {
        st.bots = st.botsPick >= 0 ? Math.min(st.botsPick, 6 - st.P.length) : Math.max(0, Math.min(3, 4 - st.P.length)); // auto: fill to 4 kids
        st.kids = mkKids(st, ctx);
        st.botsOn = st.bots > 0 || st.kids.some(k => k.cpu);
        setScores(st);
        st.maxR = st.W * 2 + 3;
        startRound(st, ctx);
      }
      return;
    }
    const k = kidOf(st, s);
    if (!k) return;
    if (m.a === 'tgt') {
      const t = m.v && kidOf(st, String(m.v));
      k.tgt = t && t !== k ? t.id : null;
      st.ver++;
      ctx.push();
      return;
    }
    if (st.phase !== 'play' || k.out) return;
    if (m.a === 'mv') {
      k.mx = num(m.x, -1, 1, 0);
      k.mz = num(m.z, -1, 1, 0);
      k.inAt = Date.now();
      return;
    }
    if (m.a === 'hold') {
      k.hold = m.on && !k.duck ? 1 : 0;
      return;
    }
    if (m.a === 'duck') {
      k.duck = m.on ? 1 : 0;
      if (k.duck) k.hold = 0;
      k.mk = 0;
      st.ver++;
      return;
    }
    if (m.a === 'throw') {
      throwBall(st, ctx, k, m.s, m.how === 'swing' ? 'swing' : 'hold');
      return;
    }
  },
  pub(st) {
    const sweet = k => {
      const t = seenTarget(st, k);
      return t ? +ideal(Math.hypot(t.x - k.x, t.z - k.z)).toFixed(2) : 0.5;
    };
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      W: st.W,
      botsPick: st.botsPick,
      round: st.round,
      maxR: st.maxR,
      len: st.len,
      dl: st.dl,
      t0: st.t0,
      rres: st.rres,
      hist: st.hist,
      feed: st.feed,
      rank: st.rank,
      scores: st.scores,
      kids: st.kids.map(k => ({
        id: k.id,
        bot: k.bot,
        name: k.name,
        col: k.col,
        home: k.home,
        hits: k.hits,
        out: k.out,
        ammo: k.ammo,
        duck: k.duck,
        wins: k.wins,
        landed: k.landed,
        thrown: k.thrown,
        taken: k.taken,
        tgt: k.tgt,
        auto: k.out || !st.kids.length ? null : (seenTarget(st, k) || {}).id || null,
        sw: k.out ? 0.5 : sweet(k),
        x: k.x,
        z: k.z,
      })),
    };
  },
  _t: { F, ideal, homes, step, throwBall, ballPos, startRound, checkEnd, end, mkKids, resetKid },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["tvsnow"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvsnow"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvsnow"})||module.exports})();
