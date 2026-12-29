/* Made by tools/one-phone-rules.js from server/games/tvcup.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Cup Pong on the TV, 1-6 players. Same table, cups and ball flight as the phone game (model copied by build_cup.py).
// Two teams (1 v 1, or the group split in two; solo plays the computer). Each turn the team's next thrower gets 2 balls and flicks them
// on their phone; the server flies each ball with the phone's physics, so the TV and every phone see the same shot. Sink both = balls
// back. Re-racks at 6 and 3 cups like the phone. First team to clear the other rack wins. After 12 rounds each, most cups sunk wins
// (ties share it). The TV watches from behind the thrower, like the phone.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const M = (function(){var module={exports:{}};
/* Cup Pong rules model copied from the phone by build/build_cup.py. Do not edit by hand. */
'use strict';
const cur = () => null;
const CP = {
  F: 213.6296,
  Dc: 47.6644,
  Hc: 93.5198,
  th: 0.8942,
  ct: Math.cos(0.8942),
  st: Math.sin(0.8942),
  cy: 101.46,
  cy0: 101.4597,
  H: 185,
  SH: 0,
  R: 3.4369,
  S: 7.3534,
  ZB: 66.5428,
  rb: 2.05,
  CH: 9.513,
  br: 1.5,
  TW: 27.2,
  TWo: 28.154,
  TL: 76.3406,
  TLo: 77.397,
  ZN: -70,
  g: 450,
  Z0: -10.27,
  FL: -76,
  flip: false,
  kN: 2.2176,
  P0: 0.52,
  GAIN: 150,
  ZC: 58,
  AX: -0.5811,
  AZ: 0.5495,
};
/* Both live in your own world: the rack you throw at is at +Z, your own rack is its mirror at -Z (cpM). */
CP.cams = {
  std: { Zc: -47.6644, Hc: 93.5198, th: 0.8942, F: 213.6296, cy0: 101.4597 },
  rep: { Zc: -116.02, Hc: 95.635, th: 0.886, F: 206.56, cy0: 86.251 },
};
CP.MZ = CP.ZN + CP.TL;
CP.kcap = 1.12;
const cpM = (x, z) => [-x, CP.MZ - z];
function cpCam(c) {
  CP.Dc = -c.Zc;
  CP.Hc = c.Hc;
  CP.th = c.th;
  CP.ct = Math.cos(c.th);
  CP.st = Math.sin(c.th);
  CP.F = c.F;
  CP.cy = c.cy0 - CP.SH;
  CP.kcap = c === CP.cams.std ? 1.12 : 9;
}
function cpCamMix(a, b, u) {
  const m = k => a[k] + (b[k] - a[k]) * u;
  return { Zc: m('Zc'), Hc: m('Hc'), th: m('th'), F: m('F'), cy0: m('cy0') };
}
const CPPOS = {};
function cpPos(n) {
  if (CPPOS[n]) return CPPOS[n].map(q => q.slice());
  const out = [],
    S = CP.S,
    RZ = S * 0.866,
    ZB = CP.ZB,
    tri = rows => {
      let z = ZB;
      rows.forEach(k => {
        for (let i = 0; i < k; i++) out.push([(i - (k - 1) / 2) * S, z]);
        z -= RZ;
      });
    };
  if (n === 10) tri([4, 3, 2, 1]);
  else if (n === 6) {
    tri([3, 2, 1]);
    out.forEach(q => (q[1] -= 3.0));
  } else if (n === 4) tri([1, 2, 1]);
  else if (n === 3) {
    tri([2, 1]);
    out.forEach(q => (q[1] -= 4.7));
  } else if (n === 2) {
    out.push([0, ZB], [0, ZB - S]);
  } else for (let i = 0; i < n; i++) out.push([0, ZB - 2 - i * S]);
  CPPOS[n] = out;
  return out.map(q => q.slice());
}
const cpLeft = a => (a || []).filter(Boolean).length;
const cpRack = () => [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
/* otherwise cups stay where they are */
function cpRerack(a) {
  const left = cpLeft(a),
    n = a.length;
  for (const k of [6, 3]) if (left === k && n > k) return Array(k).fill(1);
  return a;
}
function cpSim(cups, a, d, v) {
  const P = cpPos(cups.length),
    nv = (v || 0) >= 4,
    n7 = (v || 0) >= 8,
    n9 = (v || 0) >= 9,
    CH = n7 ? CP.CH : (v || 0) >= 6 ? 12 : (v || 0) >= 5 ? 16 : 13,
    grav = n9 ? 530 : n7 ? CP.g : nv ? 400 : 330,
    T = n9
      ? 0.617 + Math.max(0, d - CP.Z0) / 420
      : n7
        ? 0.74 + Math.max(0, d - CP.Z0) / 420
        : nv
          ? 0.72 + Math.max(0, d - CP.Z0) / 1400
          : 0.5 + Math.max(0, d - CP.Z0) / 900,
    Y0 = CP.br,
    b = { x: 0, y: Y0, z: CP.Z0, vx: a / T, vy: (CH - Y0 + 0.5 * grav * T * T) / T, vz: (d - CP.Z0) / T };
  return {
    b,
    P,
    cups: cups.slice(),
    t: 0,
    done: false,
    made: -1,
    inT: 0,
    in0: null,
    rims: 0,
    bounces: 0,
    T,
    nv,
    CH,
    land: -1,
    alpha: 1,
    step(dt) {
      const h = 1 / 240;
      let n = Math.round(dt / h);
      while (n-- > 0 && !this.done) this.sub(h);
    },
    sub(h) {
      const b = this.b,
        P = this.P,
        CH = this.CH;
      if (this.made >= 0) {
        this.inT += h;
        const k = Math.min(1, this.inT / 0.15),
          [cx, cz] = P[this.made];
        b.x = this.in0.x + (cx - this.in0.x) * k;
        b.z = this.in0.z + (cz - this.in0.z) * k;
        b.y = CH - (CH - 3.4) * k * k;
        if (k >= 1) this.done = true;
        return;
      }
      const py = b.y;
      this.t += h;
      b.vy -= grav * h;
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.z += b.vz * h;
      if (!this.cross && py >= CH && b.y < CH && b.vy < 0) this.cross = { x: b.x, z: b.z };
      for (let i = 0; i < P.length; i++) {
        if (!this.cups[i]) continue;
        const [cx, cz] = P[i],
          dx = b.x - cx,
          dz = b.z - cz,
          dist = Math.hypot(dx, dz);
        if (py >= CH && b.y < CH && b.vy < 0 && dist < CP.R + CP.br) {
          if (dist < CP.R) {
            this.made = i;
            this.in0 = { x: b.x, z: b.z };
            b.y = CH;
            return;
          }
          const nx = dist ? dx / dist : 1,
            nz = dist ? dz / dist : 0;
          const vn = b.vx * nx + b.vz * nz;
          if (vn < 0) {
            b.vx -= 1.5 * vn * nx;
            b.vz -= 1.5 * vn * nz;
          }
          b.vx += nx * 30;
          b.vz += nz * 30;
          b.vx *= 0.75;
          b.vz *= 0.6;
          b.vy = Math.abs(b.vy) * (n9 ? 0.65 : 0.45);
          b.y = CH;
          this.rims++;
          continue;
        }
        if (b.y < CH && b.y > -1) {
          const rr = CP.rb + ((CP.R - CP.rb) * Math.max(0, b.y)) / CH + CP.br;
          if (dist < rr && dist > CP.R - 1) {
            const nx = dx / dist,
              nz = dz / dist;
            b.x = cx + nx * rr;
            b.z = cz + nz * rr;
            const vn = b.vx * nx + b.vz * nz;
            if (vn < 0) {
              b.vx -= 1.5 * vn * nx;
              b.vz -= 1.5 * vn * nz;
            }
          }
        }
      }
      const onT = Math.abs(b.x) <= CP.TW && b.z >= CP.ZN && b.z <= CP.TL;
      if (onT && b.y < CP.br && py >= CP.br - 0.01) {
        b.y = CP.br;
        if (this.land < 0) this.land = this.t;
        if (b.vy < -35) {
          b.vy = -b.vy * (this.nv ? 0.42 : 0.5);
          this.bounces++;
        } else b.vy = 0;
        b.vx *= 0.92;
        b.vz *= 0.92;
      }
      if (onT && b.y <= CP.br + 0.01 && b.vy === 0) {
        b.y = CP.br;
        const f = this.nv ? 0.9 : 1.6;
        b.vx *= 1 - f * h;
        b.vz *= 1 - f * h;
        if (!this.nv && Math.hypot(b.vx, b.vz) < 12) this.done = true;
      }
      if (this.nv && this.land >= 0) {
        const a = this.t - this.land,
          a0 = v >= 5 ? 0.42 : 0.55,
          a1 = v >= 5 ? 0.18 : 0.25;
        if (a > a0) {
          this.alpha = Math.max(0, 1 - (a - a0) / a1);
          if (this.alpha <= 0) this.done = true;
        }
      }
      if (b.y < -40 || this.t > 3.2) this.done = true;
    },
  };
}
/*
 * the swipe: direction aims (the ball comes down on the screen ray the finger drew), length plus
 * release speed set the distance
 */
module.exports = { CP, cpPos, cpRack, cpRerack, cpLeft, cpSim };

;return module.exports})();
const THROW_MS = 30000,
  MAXRD = 12;
module.exports = {
  key: 'tvcup',
  title: 'Cup Pong',
  icon: '🥤',
  cat: 'Party',
  min: 1,
  max: 6,
  blurb: 'Two teams, two balls a turn. Flick the ball on your phone. Sink every cup on the other side first.',
  create(ctx, o) {
    let P = (ctx.players || ['p1']).slice(0, 6);
    if (P.length === 1) P = [P[0], 'cpu'];
    const T = { A: P.filter((_, i) => i % 2 === 0), B: P.filter((_, i) => i % 2 === 1) };
    return {
      P,
      T,
      cups: { A: M.cpRack(), B: M.cpRack() },
      sunk: { A: 0, B: 0 },
      by: Object.fromEntries(P.map(s => [s, 0])),
      ix: { A: 0, B: 0 },
      team: 'A',
      shooter: T.A[0],
      balls: 2,
      made: 0,
      rd: { A: 0, B: 0 },
      phase: 'intro',
      last: null,
      k: 0,
      opts: o,
    };
  },
  begin(st, ctx) {
    st.tm = ctx.after(1200, () => startTurn(st, 'A', ctx));
  },
  input(st, s, m, ctx) {
    if (st.phase !== 'aim' || s !== st.shooter) return;
    if (m.a === 'throw' && isFinite(+m.X) && isFinite(+m.d)) shoot(st, s, +m.X, +m.d, ctx);
  },
  live(st, s, m, ctx) {
    if (st.phase === 'aim' && s === st.shooter && m.a === 'aim')
      ctx.toTV({ t: 'cpaim', s, k: st.k, x: m.x == null ? null : +m.x, y: m.y == null ? null : +m.y });
  },
  gone(st, s, ctx) {
    if (st.phase === 'aim' && st.shooter === s) arm(st, ctx);
  },
  pub(st) {
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      T: st.T,
      cups: st.cups,
      sunk: st.sunk,
      by: st.by,
      team: st.team,
      shooter: st.shooter,
      balls: st.balls,
      rd: st.rd,
      max: MAXRD,
      last: st.last,
      rerack: st.rerack || null,
      bb: !!st.bb,
      k: st.k,
      dl: st.dl,
      solo: st.P.includes('cpu'),
    };
  },
};
const other = t => (t === 'A' ? 'B' : 'A');
function startTurn(st, team, ctx) {
  ctx.cancel(st.tm);
  st.bb = false;
  st.team = team;
  const L = st.T[team];
  st.shooter = L[st.ix[team] % L.length];
  st.ix[team]++;
  st.rd[team]++;
  st.balls = 2;
  st.made = 0;
  st.phase = 'aim';
  arm(st, ctx);
}
// throws that sink a cup with the game's own flight; the computer's arm then wobbles (like the phone's Medium bot)
const HITS = new Map();
function find(cups) {
  const key = cups.join('');
  if (HITS.has(key)) return HITS.get(key);
  const hits = [];
  if (HITS.size > 200) HITS.clear();
  HITS.set(key, hits);
  for (let X = -44; X <= 44; X += 2)
    for (let d = M.CP.Z0 + 12; d <= M.CP.TL + 16; d += 1.5) {
      if (fly(cups, X, d).made >= 0) hits.push({ X, d });
    }
  return hits;
}
const gauss = () => {
  let u = 0,
    v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
function plan(cups, wob) {
  let t = null;
  const NX = 45,
    ND = Math.floor((M.CP.TL + 16 - M.CP.Z0 - 12) / 1.5) + 1;
  if (!HITS.has(cups.join('')))
    for (let i = 0; i < 900 && !t; i++) {
      const X = -44 + 2 * Math.floor(Math.random() * NX),
        d = M.CP.Z0 + 12 + 1.5 * Math.floor(Math.random() * ND);
      if (fly(cups, X, d).made >= 0) t = { X, d };
    }
  if (!t) {
    const H = find(cups);
    t = H.length ? H[Math.floor(Math.random() * H.length)] : { X: gauss() * 15, d: M.CP.Z0 + 40 };
  }
  return {
    X: +Math.max(-60, Math.min(60, t.X + gauss() * wob[0])).toFixed(2),
    d: +Math.max(M.CP.Z0 + 12, Math.min(M.CP.TL + 16, t.d + gauss() * wob[1])).toFixed(1),
  };
}
function fly(cups, X, d) {
  const s = M.cpSim(cups, X, d, 9);
  let n = 0;
  while (!s.done && n++ < 4000) s.sub(1 / 240);
  return s;
}
function arm(st, ctx) {
  ctx.cancel(st.tm);
  const s = st.shooter,
    k = ++st.k,
    cpu = s === 'cpu',
    self = cpu || (!ctx.isOn(s) && !(ctx.isBot && ctx.isBot(s)));
  if (self) {
    st.dl = null;
    st.tm = ctx.after(1800 + Math.random() * 900, () => {
      if (st.phase !== 'aim' || st.shooter !== s || st.k !== k) return;
      const w = !cpu ? 1 : ctx.level === 'easy' ? 1.6 : ctx.level === 'hard' ? 0.6 : 1,
        t = plan(st.cups[other(st.team)], cpu ? [3.6 * w, 3 * w] : [7, 6]);
      shoot(st, s, t.X, t.d, ctx);
    });
    return;
  }
  const t = THROW_MS * ctx.tmul;
  st.dl = Date.now() + t;
  st.tm = ctx.after(t, () => {
    if (st.phase === 'aim' && st.shooter === s && st.k === k) shoot(st, s, 0, M.CP.Z0 + 14, ctx, true);
  });
}
function shoot(st, s, X, d, ctx, timeout) {
  ctx.cancel(st.tm);
  X = +Math.max(-60, Math.min(60, X)).toFixed(2);
  d = +Math.max(M.CP.Z0 + 12, Math.min(M.CP.TL + 16, d)).toFixed(1);
  const tg = other(st.team),
    from = st.cups[tg].slice(),
    sim = fly(from, X, d),
    made = sim.made;
  if (made >= 0) {
    st.cups[tg][made] = 0;
    st.sunk[st.team]++;
    st.by[s] = (st.by[s] || 0) + 1;
    st.made++;
  }
  st.balls--;
  st.k++;
  st.dl = null;
  st.rerack = null;
  st.bb = false;
  st.last = { k: st.k, by: s, team: st.team, X, d, made, from, timeout: !!timeout, rims: sim.rims };
  st.phase = 'fly';
  const cleared = !M.cpLeft(st.cups[tg]);
  if (made >= 0 && !cleared && M.cpLeft(st.cups[tg]) === 1) ctx.lavi('cheer', 'Last cup!');
  const wait = Math.round(sim.t * 1000) + (made >= 0 ? 1700 : 700);
  st.tm = ctx.after(wait, () => {
    if (cleared) return end(st, ctx);
    if (st.balls > 0) {
      st.phase = 'aim';
      return arm(st, ctx);
    }
    if (st.made >= 2) {
      ctx.lavi('cheer', 'Balls back!');
      st.bb = true;
      st.balls = 2;
      st.made = 0;
      st.rerack = rerack(st, tg);
      st.phase = 'aim';
      st.k++;
      return arm(st, ctx);
    }
    st.rerack = rerack(st, tg);
    const nx = other(st.team);
    if (nx === 'A' && st.rd.A >= MAXRD && st.rd.B >= MAXRD) return end(st, ctx);
    startTurn(st, nx, ctx);
  });
}
function rerack(st, t) {
  const a = st.cups[t],
    b = M.cpRerack(a);
  if (b === a) return null;
  st.cups[t] = b;
  return { t, n: b.length, k: st.k };
}
const nm = (ctx, s) => (s === 'cpu' ? 'The computer' : ctx.names[s] || s);
const teamName = (st, ctx, t) => andList(st.T[t].map(s => nm(ctx, s)));
function end(st, ctx) {
  ctx.cancel(st.tm);
  st.phase = 'done';
  st.k++;
  const a = st.sunk.A,
    b = st.sunk.B,
    w = a === b ? null : a > b ? 'A' : 'B';
  const hl = st.P.filter(s => s !== 'cpu')
    .sort((x, y) => st.by[y] - st.by[x])
    .slice(0, 3)
    .map(s => ({ s, t: 'Cups sunk', v: String(st.by[s]) }));
  if (st.P.includes('cpu')) {
    const me = st.P.find(s => s !== 'cpu'),
      r = !w ? 'tie' : st.T[w].includes(me) ? me : 'coop-lose';
    return ctx.finish(
      r,
      r === 'tie'
        ? `${nm(ctx, me)} and the computer tie, ${a} ${a === 1 ? 'cup' : 'cups'} each`
        : r === me
          ? `${nm(ctx, me)} beats the computer ${Math.max(a, b)} to ${Math.min(a, b)}`
          : `The computer wins ${Math.max(a, b)} to ${Math.min(a, b)}`,
      hl,
    );
  }
  if (!w)
    return ctx.finish(
      'tie',
      `${teamName(st, ctx, 'A')} and ${teamName(st, ctx, 'B')} tie, ${a} ${a === 1 ? 'cup' : 'cups'} each`,
      hl,
    );
  // records take one seat: the team's top cup sinker stands for the team; the summary names everyone on it
  const W = st.T[w].slice().sort((x, y) => st.by[y] - st.by[x]);
  ctx.finish(
    W[0],
    `${teamName(st, ctx, w)} ${W.length > 1 ? 'win' : 'wins'} ${Math.max(a, b)} to ${Math.min(a, b)}`,
    hl,
  );
}
module.exports._t = { find, plan, fly, M };

(window.TV3D_MODS=window.TV3D_MODS||{})["tvcup"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvcup"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvcup"})||module.exports})();
