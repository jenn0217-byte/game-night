/* TV tennis rules (server/games/tvtennis.js) running in the page */
(function () {
  var module = { exports: {} },
    __dirname = '',
    require = function () {
      throw new Error('no fs');
    };
  // Two players a side. Players run to the ball on their own; you only swing your phone like a racket as the ball reaches
  // you (no motion sensor: tap, or swipe up for topspin and down for a lob). Swing early and the ball goes cross-court
  // late and it goes down the line. A swing far outside the window misses, a scrappy one can hit the net.
  // Serving: flick the phone up to toss (optional), then swing as the ball drops. Good timing = a faster serve, way off =
  // a fault (second serve, two faults lose the point). Swinging without a toss gives a safe serve.
  // Who plays
  // 1 person: you + a computer partner vs two computer players.
  // 2 people: "Against each other" (each with a computer partner, split screen) or "Same team" (you two vs computers).
  // 3 people: two vs one + a computer partner. 4 people: two vs two.
  //   5-6 people: two vs two, and everyone rotates in each game. Most games won wins.
  // A side's player that no one holds is played by the computer. Timing is judged on the server clock (see tvderby.js).
  ('use strict');
  const num = (v, lo, hi, d) => {
    v = +v;
    return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
  };
  const LAT = 0,
    /* one phone: no phone-to-TV lag */ SERVE_WAIT = 9000,
    TOSS_PEAK = 760,
    TOSS_WIN = 380;
  const winOf = (spd, shots) => Math.round((230 - 70 * spd) * Math.max(0.6, 1 - Math.max(0, (shots || 0) - 6) * 0.03)); // ms either side
  const flight = (spd, kind) =>
    kind === 'lob'
      ? 1900
      : kind === 'smash'
        ? 720
        : kind === 'volley'
          ? Math.round(1150 - 450 * spd)
          : Math.round(1500 - 620 * spd);
  const PTS = ['0', '15', '30', '40'];
  const CPU_N = ['Pip', 'Sunny', 'Tango'];
  const SLOTS = ['A0', 'A1', 'B0', 'B1'];
  const teamOf = sl => sl[0],
    mate = sl => sl[0] + (sl[1] === '0' ? '1' : '0'),
    other = t => (t === 'A' ? 'B' : 'A');
  function score2(st) {
    // "30-15", "Deuce", "Advantage"
    const pa = st.pts.A,
      pb = st.pts.B;
    if (pa >= 3 && pb >= 3) return pa === pb ? 'Deuce' : 'Advantage';
    return PTS[Math.min(3, pa)] + '-' + PTS[Math.min(3, pb)];
  }
  const isCpu = s => !s || /^cpu/.test(s);
  // the seat whose phone plays this slot right now ('' = the computer plays it)
  function ctrl(st, ctx, sl) {
    const me = st.slots[sl].s,
      m = st.slots[mate(sl)].s;
    if (!isCpu(me) && ctx.isOn(me)) return me;
    if (!isCpu(m) && ctx.isOn(m) && (isCpu(me) || !st.split2)) return m; // your partner's phone is away (or a computer): you play both
    return '';
  }
  function refresh(st, ctx) {
    const c = {};
    for (const sl of SLOTS) c[sl] = st.slots[sl] ? ctrl(st, ctx, sl) : '';
    st.ctrlMap = c;
  }
  function seatSlot(st, s) {
    return SLOTS.find(sl => st.slots[sl].s === s);
  }
  function layout(st) {
    // who stands where for this game
    const P = st.P,
      n = P.length,
      c = i => 'cpu' + i;
    let A, B;
    if (n === 1) {
      A = [P[0], c(1)];
      B = [c(2), c(3)];
    } else if (n === 2) {
      if (st.pair === 'team') {
        A = [P[0], P[1]];
        B = [c(1), c(2)];
      } else {
        A = [P[0], c(1)];
        B = [P[1], c(2)];
      }
    } else if (n === 3) {
      A = [P[0], P[1]];
      B = [P[2], c(1)];
    } else {
      const o = st.order;
      A = [o[0], o[1]];
      B = [o[2], o[3]];
    }
    st.split2 = n === 2 && st.pair !== 'team';
    st.slots = {};
    [
      ['A0', A[0]],
      ['A1', A[1]],
      ['B0', B[0]],
      ['B1', B[1]],
    ].forEach(([sl, s], i) => (st.slots[sl] = { s, nm: isCpu(s) ? CPU_N[(+s.slice(3) || 1) - 1] : null }));
    st.sitting = n > 4 ? st.order.slice(4) : [];
  }
  function serveSetup(st, ctx) {
    st.phase = 'serve';
    st.ball = null;
    st.prev = null;
    st.shots = 0;
    st.k++;
    st.dl = Date.now() + SERVE_WAIT;
    st.toss = 0;
    const sv = st.server,
      rt = other(teamOf(sv));
    st.rcv = rt + (st.serveSide === 1 ? '0' : '1'); // deuce side point: the receiving side's first player, ad side: the second
    st.role = {};
    st.role[sv] = 'back';
    st.role[mate(sv)] = 'net';
    st.role[st.rcv] = 'back';
    st.role[mate(st.rcv)] = 'net';
    ctx.cancel(st.tm);
    refresh(st, ctx);
    const c = ctrl(st, ctx, sv),
      auto = !c ? 1400 + (st.fault ? 0 : 400) : SERVE_WAIT;
    st.tm = ctx.after(auto, () => {
      if (st.phase === 'serve') serve(st, ctx, { pow: 0.45 + (ctx.rng || Math.random)() * 0.2, how: 'auto' });
    });
  }
  function toss(st, ctx, m) {
    if (st.phase !== 'serve' || st.toss) return;
    st.toss = num(m.at, Date.now() - 2000, Date.now() + 500, Date.now()) - LAT;
    st.tossK = st.k;
    ctx.cancel(st.tm);
    st.tm = ctx.after(TOSS_PEAK + TOSS_WIN + 900, () => {
      if (st.phase === 'serve' && st.toss) serve(st, ctx, { pow: 0.5, how: 'auto' });
    }); // tossed and never swung: a gentle serve
  }
  function serve(st, ctx, m) {
    if (st.phase !== 'serve') return;
    const r = ctx.rng || Math.random,
      s = st.server,
      o = st.rcv;
    let pow = num(m.pow, 0, 1, 0.55),
      t0 = Date.now() + 650,
      how = m.how || 'swing',
      q = null;
    if (st.toss && how !== 'auto') {
      // timed against the top of the toss
      const at = num(m.at, st.toss - 3000, st.toss + 4000, Date.now()),
        off = at - LAT - (st.toss + TOSS_PEAK);
      q = Math.abs(off) / TOSS_WIN;
      if (q > 1 || (q > 0.8 && r() < 0.5)) return fault(st, ctx, off < 0 ? 'early' : 'late');
      pow = Math.min(1, pow + (1 - q) * 0.3);
      t0 = Date.now() + 60;
      how = q < 0.3 ? 'ace' : 'toss';
    } else if (st.toss) t0 = Date.now() + 60;
    const spd = Math.min(1, 0.4 + pow * 0.55);
    const near = teamOf(s) === 'A',
      side = st.serveSide; // cross-court: deuce side then ad side
    const x0 = (near ? 1 : -1) * side * 0.45,
      x1 = -(near ? 1 : -1) * side * (0.35 + r() * 0.3);
    st.prev = null;
    st.ball = {
      k: ++st.k,
      kind: 'serve',
      from: s,
      to: o,
      t0,
      at: t0 + flight(spd, 'flat') + 150,
      spd: Math.round(spd * 100) / 100,
      x0,
      x1,
      d0: 1,
      d1: 1,
      how,
      pow,
      q: q == null ? null : Math.round(q * 100) / 100,
      second: !!st.fault,
    };
    st.phase = 'rally';
    st.dl = 0;
    st.shots = 1;
    st.swung = null;
    st.toss = 0;
    waitSwing(st, ctx);
  }
  function fault(st, ctx, why) {
    st.toss = 0;
    st.call = st.fault ? 'Double fault' : 'Fault';
    st.lastFault = { k: ++st.k, why, s: st.server, second: !!st.fault };
    if (st.fault) {
      st.fault = 0;
      return point(st, ctx, other(teamOf(st.server)), 'double', { why });
    }
    st.fault = 1;
    ctx.cancel(st.tm);
    st.phase = 'fault';
    st.dl = Date.now() + 1600;
    st.tm = ctx.after(1600, () => serveSetup(st, ctx));
  }
  function waitSwing(st, ctx) {
    const b = st.ball,
      sl = b.to,
      W = winOf(b.spd, st.shots),
      r = ctx.rng || Math.random;
    ctx.cancel(st.tm);
    refresh(st, ctx);
    const c = ctrl(st, ctx, sl);
    if (!c) {
      // the computer plays this one: a bit less sharp than a person on a good day
      const sk = st.cpuSkill,
        off = (r() - 0.5) * W * (1.25 + (1 - sk) * 1.2);
      st.tm = ctx.after(Math.max(0, b.at + off + LAT - Date.now()), () =>
        swing(st, ctx, '', { at: b.at + off + LAT, pow: 0.4 + r() * 0.45, how: 'auto' }),
      );
      return;
    }
    st.tm = ctx.after(Math.max(0, b.at + W + LAT + 420 - Date.now()), () => {
      if (st.phase === 'rally' && !st.swung) point(st, ctx, teamOf(b.from), 'miss', { why: 'none' });
    });
  }
  function swing(st, ctx, s, m) {
    const b = st.ball;
    if (st.phase !== 'rally' || !b || st.swung) return;
    if (s && ctrl(st, ctx, b.to) !== s) return; // not your ball
    const at = num(m.at, b.t0 - 3000, b.at + 3000, Date.now());
    if (at < b.t0 + 180) return; // too soon after their hit: a stray wave
    const r = ctx.rng || Math.random,
      W = winOf(b.spd, st.shots),
      off = at - LAT - b.at,
      q = Math.abs(off) / W,
      hitter = b.to,
      ft = teamOf(b.from);
    const how = ['tap', 'top', 'lob', 'auto'].includes(m.how) ? m.how : 'swing',
      pow = num(m.pow, 0, 1, 0.6);
    st.swung = { at, off: Math.round(off), q: Math.round(q * 100) / 100, how, sl: hitter };
    if (q > 1)
      return later(st, ctx, () =>
        point(st, ctx, ft, 'miss', { why: off < 0 ? 'early' : 'late', off: Math.round(off) }),
      );
    const atNet = st.role[hitter] === 'net';
    const err =
      (q > 0.78 ? 0.4 : 0.025) +
      Math.max(0, st.shots - 8) * 0.02 +
      (b.kind === 'smash' || b.spd > 0.85 ? 0.08 : 0) +
      (how === 'auto' ? 0.04 : 0);
    if (r() < err)
      return later(st, ctx, () =>
        point(st, ctx, ft, r() < 0.5 ? 'net' : r() < 0.5 ? 'long' : 'wide', { off: Math.round(off), by: hitter }),
      );
    // the return: timing -> direction, bat speed -> pace, swipe or very slow swing -> lob, a high ball hit hard -> smash, at the net -> volley
    let kind =
      how === 'lob' || (how === 'swing' && pow < 0.22)
        ? 'lob'
        : b.kind === 'lob' && (pow > 0.6 || how === 'tap')
          ? 'smash'
          : atNet && b.kind !== 'lob'
            ? 'volley'
            : how === 'top' || pow > 0.82
              ? 'top'
              : 'flat';
    let spd =
      kind === 'lob'
        ? 0.2
        : kind === 'smash'
          ? 1
          : Math.min(1, 0.25 + (how === 'tap' ? 0.45 : pow * 0.6) + (1 - q) * 0.2 + (kind === 'top' ? 0.1 : 0));
    if (b.kind === 'smash' || (b.kind === 'serve' && b.spd > 0.85)) spd = Math.min(spd, 0.55); // you only just get a racket on those
    const near = teamOf(hitter) === 'A';
    const tx = (near ? -1 : 1) * (off / W) * 0.95,
      am =
        typeof m.aim === 'number' && isFinite(m.aim)
          ? Math.max(-1, Math.min(1, m.aim)) * (near ? 1 : -1)
          : null; /* swipe aims */
    const x1 = Math.max(
      -0.92,
      Math.min(0.92, am == null ? tx + (r() - 0.5) * 0.12 : am * 0.8 + tx * 0.2 + (r() - 0.5) * 0.08),
    );
    // who on the other side takes it: lobs go deep to the back player, hard flat balls mostly to the back, soft ones either
    const ot = other(teamOf(hitter)),
      back = ot + (st.role[ot + '0'] === 'back' ? '0' : '1'),
      front = mate(back);
    const to = kind === 'lob' ? back : r() < (spd > 0.7 ? 0.72 : 0.5) ? back : front;
    const t0 = Math.max(Date.now(), b.at + Math.round(off * 0.5)),
      nb = {
        k: ++st.k,
        kind,
        from: hitter,
        to,
        t0,
        at: t0 + flight(spd, kind),
        spd: Math.round(spd * 100) / 100,
        x0: b.x1,
        x1,
        d0: atNet ? 0.45 : 1,
        d1: st.role[to] === 'net' ? 0.45 : 1,
        how,
        pow: Math.round(pow * 100) / 100,
        off: Math.round(off),
        perfect: q < 0.25,
      };
    if (q < 0.25 && s) st.perf[s] = (st.perf[s] || 0) + 1;
    st.prev = b;
    st.shots++;
    st.long = Math.max(st.long || 0, st.shots);
    const go = () => {
      st.ball = nb;
      st.swung = null;
      waitSwing(st, ctx);
    };
    if (t0 > Date.now() + 30) {
      ctx.cancel(st.tm);
      st.tm = ctx.after(t0 - Date.now(), go);
      st.pend = { k: nb.k };
    } else go();
  }
  const later = (st, ctx, f) => {
    ctx.cancel(st.tm);
    st.tm = ctx.after(Math.max(0, st.ball.at + 120 - Date.now()), f);
  };
  const people = (st, t) => [st.slots[t + '0'].s, st.slots[t + '1'].s].filter(s => !isCpu(s));
  function point(st, ctx, wt, how, extra) {
    const lt = other(wt);
    st.phase = 'point';
    st.pend = null;
    st.fault = 0;
    st.toss = 0;
    st.last = Object.assign({ w: wt, how, shots: st.shots, k: ++st.k, ball: st.ball, srv: st.server }, extra || {});
    for (const s of people(st, wt)) st.won[s] = (st.won[s] || 0) + 1;
    if (
      st.ball &&
      st.ball.kind === 'serve' &&
      st.shots === 1 &&
      how === 'miss' &&
      teamOf(st.server) === wt &&
      !isCpu(st.slots[st.server].s)
    ) {
      const s = st.slots[st.server].s;
      st.aces[s] = (st.aces[s] || 0) + 1;
    }
    st.rally = Math.max(st.rally || 0, st.shots);
    let ms = 3000,
      after = null;
    st.pts[wt]++;
    const pw = st.pts[wt],
      pl = st.pts[lt];
    if (pw >= 4 && pw - pl >= 2) {
      // game
      st.games[wt]++;
      st.last.game = true;
      st.gameN++;
      st.pts.A = 0;
      st.pts.B = 0;
      ms = 4200;
      for (const s of people(st, wt)) st.gw[s] = (st.gw[s] || 0) + 1;
      st.si = (st.si + 1) % 4;
      st.serveSide = 1;
      if (st.rot) {
        if (st.gameN >= st.rotGames) after = () => end(st, ctx);
        else
          after = () => {
            rotate(st);
            refresh(st, ctx);
            serveSetup(st, ctx);
          };
      } else if (st.games[wt] >= Math.ceil(st.bestOf / 2)) after = () => end(st, ctx);
      st.server = ['A0', 'B0', 'A1', 'B1'][st.si];
      st.call = st.last.game ? 'Game' : score2(st);
    } else {
      st.serveSide = -st.serveSide;
      st.call = score2(st);
    }
    st.dl = Date.now() + ms;
    ctx.cancel(st.tm);
    st.tm = ctx.after(ms, after || (() => serveSetup(st, ctx)));
  }
  function rotate(st) {
    // 5-6 people: the first player steps off, everyone moves up one, so all play with and against everyone
    st.order.push(st.order.shift());
    layout(st);
    st.last && (st.last.rot = true);
  }
  function scoresOf(st) {
    // per person: games won (doubles = the side's games count for both)
    const o = {};
    for (const s of st.P) o[s] = st.rot ? st.gw[s] || 0 : st.games[teamOf(seatSlot(st, s) || 'A0')] || 0;
    return o;
  }
  function end(st, ctx) {
    st.phase = 'end';
    st.dl = 0;
    st.ball = null;
    const N = s => ctx.names[s] || s,
      nmT = t => people(st, t).map(N).join(' and ') || 'The computers';
    let w, sum;
    if (st.rot) {
      const sc = scoresOf(st),
        top = Math.max(...st.P.map(s => sc[s])),
        best = st.P.filter(s => sc[s] === top);
      const best2 =
        best.length > 1 ? best.filter(s => (st.won[s] || 0) === Math.max(...best.map(x => st.won[x] || 0))) : best;
      w = best2.length === 1 ? best2[0] : 'tie';
      sum = w === 'tie' ? 'A tie at the top' : `${N(w)} wins with ${sc[w]} games`;
    } else {
      const wt = st.games.A > st.games.B ? 'A' : st.games.B > st.games.A ? 'B' : null,
        lt = wt && other(wt);
      if (!wt) {
        w = 'tie';
        sum = 'A tie';
      } else {
        const ph = people(st, wt);
        if (!ph.length) {
          w = 'coop-lose';
          sum = `The computers win ${st.games[wt]}-${st.games[lt]}`;
        } else {
          w = ph.slice().sort((a, b) => (st.won[b] || 0) - (st.won[a] || 0))[0];
          sum = `${nmT(wt)} ${ph.length > 1 ? 'win' : 'wins'} ${st.games[wt]}-${st.games[lt]} in games`;
        }
      }
    }
    const P = st.P,
      hl = [];
    const most = (o, t) => {
      const k = P.filter(s => o[s]).sort((a, b) => o[b] - o[a])[0];
      if (k) hl.push({ s: k, t, v: String(o[k]) });
    };
    most(st.won, 'Points won');
    most(st.perf, 'Perfect hits');
    most(st.aces, 'Aces');
    if (st.rally > 2) hl.push({ s: null, t: 'Longest rally', v: st.rally + ' shots' });
    st.over2 = true;
    ctx.finish(w, sum, hl);
  }
  function begin(st, ctx) {
    st.order = st.P.slice();
    st.rot = st.P.length > 4;
    st.rotGames = st.P.length === 5 ? 5 : 6;
    layout(st);
    refresh(st, ctx);
    st.si = 0;
    st.server = 'A0';
    st.serveSide = 1;
    st.gameN = 0;
    st.phase = 'intro';
    st.dl = Date.now() + 3200;
    ctx.cancel(st.tm);
    st.tm = ctx.after(3200, () => serveSetup(st, ctx));
  }
  module.exports = {
    key: 'tvtennis',
    title: 'Tennis',
    icon: '🎾',
    cat: 'Sports',
    min: 1,
    max: 6,
    hideHost: true,
    blurb:
      'Wii-style doubles tennis on a sunny grass court. Your player runs to the ball, you swing your phone like a racket. Early goes cross-court, late goes down the line. Lavi fetches the stray balls.',
    create(ctx, o) {
      const P = (ctx.players || ['p1', 'p2']).slice(0, 6);
      const st = {
        P,
        phase: 'setup',
        pair: 'vs',
        bestOf: 3,
        rot: P.length > 4,
        slots: {},
        role: {},
        server: 'A0',
        serveSide: 1,
        k: 0,
        ball: null,
        prev: null,
        shots: 0,
        swung: null,
        last: null,
        call: '0-0',
        pts: { A: 0, B: 0 },
        games: { A: 0, B: 0 },
        gw: {},
        won: {},
        aces: {},
        perf: {},
        rally: 0,
        dl: 0,
        gameN: 0,
        si: 0,
        fault: 0,
        toss: 0,
        cpuSkill: { easy: 0.35, normal: 0.6, hard: 0.85 }[ctx.level] || 0.6,
        opts: o,
      };
      st.order = P.slice();
      layout(st);
      refresh(st, ctx);
      return st;
    },
    input(st, s, m, ctx) {
      if (!s) {
        if (m.a === 'say' && m.text) ctx.lavi(m.mood || 'happy', String(m.text).slice(0, 120));
        return;
      }
      if (!st.P.includes(s)) return;
      if (m.a === 'dbg') {
        try {
          const f = require('path').join(__dirname, '..', '..', 'data', 'swings.log'),
            fs = require('fs');
          if (!fs.existsSync(f) || fs.statSync(f).size < 2e6)
            fs.appendFileSync(
              f,
              JSON.stringify({
                at: new Date().toISOString(),
                g: 'tennis',
                seat: s,
                r: m.r,
                ua: String(m.ua || '').slice(0, 80),
                s: Array.isArray(m.s) ? m.s.slice(0, 120) : [],
              }) + '\n',
            );
        } catch (error) {
          report(error);
        }
        return;
      }
      if (st.phase === 'setup') {
        if (s !== st.P[0]) return;
        if (m.a === 'len') {
          st.bestOf = [1, 3, 5].includes(+m.v) ? +m.v : 3;
          return;
        }
        if (m.a === 'pair') {
          if (st.P.length === 2) {
            st.pair = m.v === 'team' ? 'team' : 'vs';
            layout(st);
            refresh(st, ctx);
          }
          return;
        }
        if (m.a === 'go') begin(st, ctx);
        return;
      }
      if (m.a === 'grip') {
        const sl = SLOTS.find(x => ctrl(st, ctx, x) === s);
        if (sl) ctx.toTV({ t: 'skin', a: 'grip', s, on: !!m.on });
        return;
      }
      if (st.phase === 'serve' && ctrl(st, ctx, st.server) === s) {
        if (m.a === 'toss') return toss(st, ctx, m);
        if (m.a === 'swing') return serve(st, ctx, m);
      }
      if (m.a === 'swing') swing(st, ctx, s, m);
    },
    pub(st) {
      const c = st.ctrlMap || {};
      return {
        gid: st.gid,
        over: st.over,
        phase: st.phase,
        P: st.P,
        pair: st.pair,
        split: !!st.split2,
        bestOf: st.bestOf,
        rot: st.rot,
        rotGames: st.rotGames,
        gameN: st.gameN,
        slots: st.slots,
        ctrl: c,
        role: st.role,
        sitting: st.sitting || [],
        server: st.server,
        rcv: st.rcv,
        serveSide: st.serveSide,
        toss: st.toss ? st.toss + LAT : 0,
        tossPeak: TOSS_PEAK,
        fault: st.fault,
        lastFault: st.lastFault || null,
        ball: st.ball,
        prev: st.prev,
        shots: st.shots,
        last: st.last,
        call: st.call,
        pts: st.pts,
        games: st.games,
        scores: scoresOf(st),
        dl: st.dl,
        lat: LAT,
        podSub: st.over
          ? st.rot
            ? 'Tennis · Doubles, everyone rotates'
            : `Tennis · Doubles, best of ${st.bestOf}`
          : undefined,
      };
    },
    _t: { winOf, flight, score2, LAT },
  };

  window.TN_SRV = module.exports;
})();
