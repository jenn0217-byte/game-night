/* CORNHOLE (swipe to toss; 4 bags each per round, cancel scoring, first to 21) */
const CH_B = { d0: 100, d1: 132, w: 12, hd: 124, hr: 3.4 };
/* a soft bean bag landing buzzes the phone, no screen flash or shake */
function chBuzz(k) {
  try {
    navigator.vibrate(k === 'win' ? [20, 40, 60] : 18);
  } catch (e) {
    report(e);
  }
}
function chThrow(pow, aim, rnd) {
  /* field: d = distance out, x = left/right. returns path keyframes and the resting spot */
  const land = 52 + pow * 84 + (rnd() - 0.5) * 1.6,
    lx = aim * 30 + (rnd() - 0.5) * 1.2;
  let d = land,
    x = lx,
    res = 'ground',
    slid = 0,
    SL = 0;
  const onB = (d, x) => d >= CH_B.d0 && d <= CH_B.d1 && Math.abs(x) <= CH_B.w;
  if (onB(land, lx)) {
    res = 'board';
    const slide = 0.6 + pow * 2.4 + (rnd() - 0.5) * 0.8;
    /* a bean bag grips, it doesn't skate */ SL = slide;
    for (let s = 0; s < slide; s += 0.25) {
      d += 0.25;
      slid = s;
      if (Math.hypot(d - CH_B.hd, x) < CH_B.hr) {
        res = 'hole';
        d = CH_B.hd;
        x = 0;
        break;
      }
      if (d > CH_B.d1) {
        res = 'ground';
        d += 2;
        break;
      }
    }
  } else if (Math.hypot(land - CH_B.hd, lx) < CH_B.hr) {
    res = 'hole';
    d = CH_B.hd;
    x = 0;
  }
  return {
    land: [Math.round(land * 10) / 10, Math.round(lx * 10) / 10],
    rest: [Math.round(d * 10) / 10, Math.round(x * 10) / 10],
    res,
    sl: Math.round(SL * 100) / 100,
  };
}

/* bag physics. Bodies slide with friction; equal-mass bumps with restitution; hole and board edges. */
function chPhys(r, bags, k) {
  const onB = (d, x) => d >= CH_B.d0 && d <= CH_B.d1 && Math.abs(x) <= CH_B.w,
    L = r.land;
  if (!onB(L[0], L[1]) || !(r.sl > 0)) return { r, others: bags };
  const A = 55,
    C = 5.2,
    E = 0.45,
    dt = 1 / 240,
    v0 = Math.sqrt(2 * A * Math.max(0.4, r.sl));
  const Bs = bags.map(b => ({
    b,
    d: b.rest[0],
    x: b.rest[1],
    vd: 0,
    vx: 0,
    on: b.res === 'board' && onB(b.rest[0], b.rest[1]),
    res: b.res,
    t0: -1,
    t1: 0,
    from: [b.rest[0], b.rest[1]],
  }));
  const M = { d: L[0], x: L[1], vd: v0, vx: 0, on: 1, res: 'board', t0: 0, t1: 0, mover: 1 };
  const all = [...Bs, M];
  for (let t = 0; t < 4; t += dt) {
    let any = 0;
    for (const q of all) {
      if (!q.on) continue;
      const sp = Math.hypot(q.vd, q.vx);
      if (sp <= 0) continue;
      any = 1;
      q.d += q.vd * dt;
      q.x += q.vx * dt;
      const ns = Math.max(0, sp - A * dt);
      q.vd *= ns / sp;
      q.vx *= ns / sp;
      if (ns === 0) q.t1 = t;
      if (Math.hypot(q.d - CH_B.hd, q.x) < CH_B.hr * 0.85) {
        q.res = 'hole';
        q.d = CH_B.hd;
        q.x = 0;
        q.on = 0;
        q.vd = q.vx = 0;
        q.t1 = t;
        continue;
      }
      if (!onB(q.d, q.x)) {
        const k2 = 2 / Math.max(0.01, sp);
        q.d += q.vd * k2 * 0.5;
        q.x += q.vx * k2 * 0.5;
        q.res = 'ground';
        q.on = 0;
        q.vd = q.vx = 0;
        q.t1 = t + 0.12;
        continue;
      }
    }
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i],
          b = all[j];
        if (!a.on || !b.on) continue;
        let nd = b.d - a.d,
          nx = b.x - a.x,
          dist = Math.hypot(nd, nx);
        if (dist >= C) continue;
        if (dist < 1e-4) {
          nd = 1;
          nx = 0;
          dist = 1;
        } else {
          nd /= dist;
          nx /= dist;
        }
        const rel = (a.vd - b.vd) * nd + (a.vx - b.vx) * nx;
        if (rel > 0) {
          const J = ((1 + E) * rel) / 2;
          a.vd -= J * nd;
          a.vx -= J * nx;
          b.vd += J * nd;
          b.vx += J * nx;
          [a, b].forEach(q => {
            if (q.t0 < 0) q.t0 = t;
          });
        }
        const o = (C - dist) / 2;
        a.d -= nd * o;
        a.x -= nx * o;
        b.d += nd * o;
        b.x += nx * o;
      }
    if (!any) break;
  }
  const rd = v => Math.round(v * 10) / 10;
  const others = Bs.map(q => {
    if (q.t0 < 0) return q.b;
    return {
      ...q.b,
      rest: [rd(q.d), rd(q.x)],
      res: q.res,
      pu: {
        by: k,
        from: q.from,
        t0: Math.round(q.t0 * 100) / 100,
        t1: Math.round(Math.max(q.t0 + 0.15, q.t1) * 100) / 100,
      },
    };
  });
  return {
    r: { ...r, rest: [rd(M.d), rd(M.x)], res: M.res, st: Math.round(Math.max(0.25, M.t1) * 100) / 100 },
    others,
  };
}
function chRound(bags) {
  const pts = { p1: 0, p2: 0 };
  for (const b of bags) pts[b.p] += b.res === 'hole' ? 3 : b.res === 'board' ? 1 : 0;
  const n = Math.abs(pts.p1 - pts.p2);
  return { pts, win: pts.p1 > pts.p2 ? 'p1' : pts.p2 > pts.p1 ? 'p2' : null, n };
}
G.cornhole = {
  title: 'Cornhole',
  blurb: 'Swipe to toss. Hole is 3, board is 1. First to 21.',
  async start() {
    await create(base('cornhole', { sc: { p1: 0, p2: 0 }, bags: [], rd: 1, turn: me, first: me, lastRd: null }));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g => `${nameOf('p1')} ${g.sc.p1} · ${nameOf('p2')} ${g.sc.p2} · to 21`,
  view(g) {
    const opp = other(me),
      can = g.status === 'active' && g.turn === me,
      mineLeft = 4 - g.bags.filter(b => b.p === me).length;
    const L = g.lastRd,
      cap = tcvCap(g, can ? 'Your toss' : null);
    const note =
      g.status === 'done'
        ? `${g.sc[me]} to ${g.sc[opp]}`
        : L && !g.bags.length
          ? (L.win ? `${L.win === me ? 'You' : esc(nameOf(L.win))} won the round +${L.n}` : 'Round cancelled out') +
            ` · You ${g.sc[me]}, ${esc(nameOf(opp))} ${g.sc[opp]}`
          : can
            ? `Pull back and let go · ${mineLeft} bag${mineLeft === 1 ? '' : 's'} left`
            : `You ${g.sc[me]} · ${esc(nameOf(opp))} ${g.sc[opp]} · to 21`;
    return tcvShell(
      g,
      'Cornhole',
      'chsc',
      cap,
      note,
      can,
      g.status === 'active' && g.turn === opp,
      tcvFoot(g, 'cornhole'),
    );
  },
  after(g) {
    wgRmToast(g);
    tcvMount(g, TCVD.cornhole);
  },
  async act(a, t, g) {
    if (a === 'cornhole-start') return this.start();
    if (!g) return;
    if (a === 'cornhole-again') {
      await wgRematch(g, () =>
        create(
          base('cornhole', {
            sc: { p1: 0, p2: 0 },
            bags: [],
            rd: 1,
            turn: other(g.by),
            first: other(g.by),
            lastRd: null,
          }),
        ),
      );
      return;
    }
    if (a === 'cornhole-toss' && g.status === 'active' && g.turn === me) {
      const S = TCV.S;
      if (!S || !S.tossOut) return;
      const { pow, aim } = S.tossOut;
      S.tossOut = null;
      let seed = Date.now() % 2147483646;
      const rnd = tcvRng(seed),
        r0 = chThrow(pow, aim, rnd),
        k = Date.now(),
        ph = chPhys(r0, g.bags, k),
        r = ph.r;
      const bag = { p: me, k, ...r },
        bags = [...ph.others, bag];
      let patch = { bags, turn: other(me) };
      if (bags.length >= 8) {
        const R = chRound(bags),
          sc = { ...g.sc };
        if (R.win) sc[R.win] += R.n;
        const nf = R.win || g.first;
        patch = { sc, bags: [], rd: g.rd + 1, turn: nf, first: nf, lastRd: { ...R, bags, k } };
        if (sc.p1 >= 21 || sc.p2 >= 21) {
          patch.status = 'done';
          patch.winner = sc.p1 > sc.p2 ? 'p1' : sc.p2 > sc.p1 ? 'p2' : 'tie';
        }
      }
      S.play = { bag, t0: performance.now() };
      S.seenK = k;
      await upd(g, patch);
    }
  },
};
TCVD.cornhole = {
  init(S, g) {
    const all = [...g.bags, ...((g.lastRd && g.lastRd.bags) || [])];
    S.seenK = all.length ? Math.max(...all.map(b => b.k)) : 0;
  },
  sync(S, g) {
    const all = [...g.bags, ...((g.lastRd && !g.bags.length && g.lastRd.bags) || [])];
    const nb = all
      .filter(b => b.k > S.seenK)
      .sort((a, b) => a.k - b.k)
      .pop();
    if (nb) {
      S.seenK = nb.k;
      S.play = { bag: nb, t0: performance.now() };
    }
  },
  /* perspective: d (distance) to screen y; far things shrink */
  P(S, d, x, hgt, flat) {
    const H = S.H,
      hz = H * 0.2,
      z = 1 + d / 95,
      y = hz + (H * 1.02 - hz) / (z * z * 0.9 + 0.1),
      sc = 1 / z,
      bh =
        !flat && d >= CH_B.d0 && d <= CH_B.d1 && Math.abs(x) <= CH_B.w + 0.01
          ? 2 + ((d - CH_B.d0) / (CH_B.d1 - CH_B.d0)) * 16
          : 0;
    return [50 + x * sc * 2.6, y - ((hgt || 0) + bh) * sc * 1.6, sc];
  },
  down(S, p) {
    const g = S.g;
    if (!g || g.status !== 'active' || g.turn !== me || S.play) return;
    S.sw = [{ ...p, t: performance.now() }];
  },
  move(S, p) {
    if (S.sw) S.sw.push({ ...p, t: performance.now() });
  },
  up(S) {
    const w = S.sw;
    S.sw = null;
    if (!w || w.length < 2) return;
    const a = w[0],
      b = w[w.length - 1],
      up = a.y - b.y;
    if (up < 6) return;
    const tail = w.slice(-6),
      dt = Math.max(16, tail[tail.length - 1].t - tail[0].t),
      v = ((tail[0].y - tail[tail.length - 1].y) / dt) * 16;
    const pow = Math.max(0.05, Math.min(1, (up / S.H) * 1.1 * 0.6 + Math.min(1, v / 9) * 0.4)),
      aim = Math.max(-1, Math.min(1, ((b.x - a.x) / Math.max(10, up)) * 1.2));
    S.tossOut = { pow, aim };
    G.cornhole.act('cornhole-toss', null, S.g);
  },
  draw(c, S, t) {
    const g = S.g,
      H = S.H,
      hz = H * 0.24;
    const sky = c.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#8FD3FF');
    sky.addColorStop(1, '#D9F1FF');
    c.fillStyle = sky;
    c.fillRect(0, 0, 100, hz);
    c.fillStyle = '#3E8E4A';
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(i * 13 - 4, hz, 8 + (i % 3) * 3, Math.PI, 0);
      c.fill();
    }
    const gr = c.createLinearGradient(0, hz, 0, H);
    gr.addColorStop(0, '#6CC46F');
    gr.addColorStop(1, '#3FA046');
    c.fillStyle = gr;
    c.fillRect(0, hz, 100, H - hz);
    c.strokeStyle = 'rgba(255,255,255,.12)';
    c.lineWidth = 0.3;
    for (let d = 10; d < 200; d += 12) {
      const [, y] = this.P(S, d, 0);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(100, y);
      c.stroke();
    }
    /* board */ const q = (d, x) => this.P(S, d, x),
      bl = q(CH_B.d0, -CH_B.w),
      br = q(CH_B.d0, CH_B.w),
      tl = q(CH_B.d1, -CH_B.w),
      tr = q(CH_B.d1, CH_B.w);
    const g1 = this.P(S, CH_B.d0, -CH_B.w, 0, 1),
      g2 = this.P(S, CH_B.d0, CH_B.w, 0, 1),
      g3 = this.P(S, CH_B.d1, -CH_B.w, 0, 1),
      g4 = this.P(S, CH_B.d1, CH_B.w, 0, 1);
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.beginPath();
    c.moveTo(g1[0], g1[1]);
    c.lineTo(g2[0], g2[1]);
    c.lineTo(g4[0], g4[1]);
    c.lineTo(g3[0], g3[1]);
    c.fill();
    c.strokeStyle = '#6B4423';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(tl[0] + 0.6, tl[1]);
    c.lineTo(g3[0] + 0.6, g3[1]);
    c.moveTo(tr[0] - 0.6, tr[1]);
    c.lineTo(g4[0] - 0.6, g4[1]);
    c.stroke();
    c.fillStyle = '#8A5A2B';
    c.beginPath();
    c.moveTo(bl[0], bl[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(g2[0], g2[1]);
    c.lineTo(g1[0], g1[1]);
    c.fill();
    c.fillStyle = '#E9C48C';
    c.beginPath();
    c.moveTo(bl[0], bl[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(tr[0], tr[1]);
    c.lineTo(tl[0], tl[1]);
    c.closePath();
    c.fill();
    c.strokeStyle = '#B07A3E';
    c.lineWidth = 0.5;
    c.stroke();
    c.fillStyle = '#FF2D87';
    const s1 = q(CH_B.d0 + 2, -CH_B.w),
      s2 = q(CH_B.d0 + 2, CH_B.w),
      s3 = q(CH_B.d0 + 5, CH_B.w),
      s4 = q(CH_B.d0 + 5, -CH_B.w);
    c.beginPath();
    c.moveTo(s1[0], s1[1]);
    c.lineTo(s2[0], s2[1]);
    c.lineTo(s3[0], s3[1]);
    c.lineTo(s4[0], s4[1]);
    c.fill();
    const h = q(CH_B.hd, 0);
    c.fillStyle = '#2A1A0C';
    c.beginPath();
    c.ellipse(h[0], h[1], CH_B.hr * h[2] * 2.2, CH_B.hr * h[2] * 2.2 * 0.42, 0, 0, 7);
    c.fill();
    /* bags */ const bag = (d, x, p, hgt, res) => {
      if (res === 'hole') return;
      const [X, Y, s] = this.P(S, d, x, hgt),
        r = 3.2 * s * 2.2;
      c.fillStyle = 'rgba(0,0,0,.2)';
      const sh = this.P(S, d, x, 0);
      c.beginPath();
      c.ellipse(sh[0], sh[1], r, r * 0.4, 0, 0, 7);
      c.fill();
      c.fillStyle = PCOL[p];
      c.beginPath();
      c.roundRect
        ? c.roundRect(X - r, Y - r * 0.55, r * 2, r * 1.1, r * 0.35)
        : c.rect(X - r, Y - r * 0.55, r * 2, r * 1.1);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 0.3;
      c.setLineDash([0.6, 0.6]);
      c.strokeRect(X - r * 0.8, Y - r * 0.4, r * 1.6, r * 0.8);
      c.setLineDash([]);
    };
    const P = S.play;
    const shown = g.bags.length ? g.bags : g.lastRd && S.keepRd !== g.lastRd.k ? g.lastRd.bags : [];
    for (const b of shown) {
      if (P && b.k === P.bag.k) continue;
      bag(b.rest[0], b.rest[1], b.p, 0, b.res);
    }
    if (P) {
      const B = P.bag,
        el = (performance.now() - P.t0) / 1000,
        fly = 0.95,
        sl = 0.45;
      let d,
        x,
        hgt = 0;
      if (el < fly) {
        const e = el / fly;
        d = 4 + (B.land[0] - 4) * e;
        x = B.land[1] * e;
        hgt = Math.sin(e * Math.PI) * (14 + B.land[0] * 0.25);
      } else {
        const e = Math.min(1, (el - fly) / sl);
        d = B.land[0] + (B.rest[0] - B.land[0]) * (1 - Math.pow(1 - e, 2));
        x = B.land[1] + (B.rest[1] - B.land[1]) * e;
        if (!P.th) {
          P.th = 1;
          try {
            gnFx('thup');
          } catch (e) {
            report(e);
          }
        }
      }
      if (!(B.res === 'hole' && el > fly + sl * 0.8)) bag(d, x, B.p, hgt, '');
      if (el > fly + sl && !P.done) {
        P.done = 1;
        const [X, Y] = this.P(S, B.rest[0], B.rest[1]);
        tcvPop(
          S,
          B.res === 'hole' ? 'CORNHOLE! +3' : B.res === 'board' ? 'ON THE BOARD +1' : 'OFF',
          X,
          Y - 6,
          B.res === 'hole' ? '#FFD60A' : '#fff',
          B.res === 'hole',
        );
        try {
          if (B.res === 'hole') {
            gnFx('clunk');
            chBuzz('win');
          }
        } catch (e) {
          report(e);
        }
        if (g.lastRd && !g.bags.length && g.lastRd.k && g.lastRd.bags.some(b => b.k === B.k)) {
          setTimeout(() => {
            S.keepRd = g.lastRd.k;
            const R = g.lastRd;
            tcvPop(
              S,
              R.win ? `${R.win === me ? 'YOU' : nameOf(R.win).toUpperCase()} +${R.n}` : 'NO POINTS',
              50,
              H * 0.5,
              '#FFD60A',
              true,
            );
          }, 900);
        }
        setTimeout(() => {
          if (S.play === P) S.play = null;
        }, 1300);
      }
    } else if (g.lastRd && !g.bags.length && S.keepRd !== g.lastRd.k) {
      S.keepRd = g.lastRd.k;
    }
    /* bags left */ const left = p => 4 - g.bags.filter(b => b.p === p).length;
    [me, other(me)].forEach((p, i) => {
      for (let k = 0; k < left(p); k++) {
        c.fillStyle = PCOL[p];
        c.globalAlpha = i ? 0.55 : 1;
        c.fillRect(i ? 92 - k * 5 : 4 + k * 5, H - 6, 4, 3);
        c.globalAlpha = 1;
      }
    });
    if (S.sw && S.sw.length > 1) {
      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.lineWidth = 1;
      c.beginPath();
      S.sw.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
    }
    if (g.status === 'active' && g.turn === me && !P && !S.sw && g.bags.length < 2) {
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.font = mgFont(3.2, 900);
      c.textAlign = 'center';
      c.fillText('Swipe up to toss', 50, H * 0.8);
    }
  },
};

/*
 * Backyard with fence and trees, mowed lawn, a real painted board with legs and a deep hole, stitched
 * bean bags in each player's colour, your next bag waiting at the bottom. Game rules and syncing
 * unchanged.
 */
(() => {
  const D = TCVD.cornhole;
  function sh(h, f) {
    const n = parseInt(h.slice(1), 16),
      r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255,
      m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const CH2 = {};
  D.L = 3.5;
  D.P = function (S, d, x, hgt, flat) {
    const H = S.H,
      hz = H * 0.36,
      z = 1 + d / 62,
      y = hz + (H * 1.02 - hz) / (z * z * 0.8 + 0.2),
      sc = 1 / z,
      bh =
        !flat && d >= CH_B.d0 && d <= CH_B.d1 && Math.abs(x) <= CH_B.w + 0.01
          ? 3 + ((d - CH_B.d0) / (CH_B.d1 - CH_B.d0)) * 24
          : 0;
    return [50 + x * sc * D.L, y - ((hgt || 0) + bh) * sc * 2.6, sc];
  };
  D.bg = function (c, S) {
    const H = S.H,
      hz = H * 0.36,
      P = (d, x, h, f) => this.P(S, d, x, h, f);
    let g = c.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, '#6EC6FF');
    g.addColorStop(1, '#CFEFFF');
    c.fillStyle = g;
    c.fillRect(0, 0, 100, hz + 1);
    c.fillStyle = 'rgba(255,255,255,.9)';
    for (const [x, y, s] of [
      [14, H * 0.06, 1],
      [64, H * 0.04, 1.3],
      [88, H * 0.1, 0.8],
    ]) {
      c.beginPath();
      c.arc(x, y, 3.4 * s, 0, 7);
      c.arc(x + 3.6 * s, y - 1.4 * s, 4.2 * s, 0, 7);
      c.arc(x + 7.4 * s, y, 3 * s, 0, 7);
      c.fill();
    }
    /* tree line */
    for (let i = 0; i < 12; i++) {
      const x = i * 9.5 - 3,
        r = 5 + ((i * 7) % 4);
      c.fillStyle = i % 2 ? '#2F7D3B' : '#3A8F45';
      c.beginPath();
      c.arc(x, hz - 6 - ((i * 5) % 5), r, 0, 7);
      c.fill();
    }
    /* wooden fence */
    const fT = hz - 7.5,
      fB = hz + 0.5;
    c.fillStyle = '#C99A62';
    c.fillRect(0, fT, 100, fB - fT);
    for (let x = 0; x < 100; x += 3.2) {
      c.fillStyle = Math.floor(x / 3.2) % 2 ? '#D6A86E' : '#C2925A';
      c.fillRect(x, fT - 1, 3, fB - fT + 1);
      c.fillStyle = '#B48250';
      c.beginPath();
      c.moveTo(x, fT - 1);
      c.lineTo(x + 1.5, fT - 2.4);
      c.lineTo(x + 3, fT - 1);
      c.fill();
    }
    c.fillStyle = 'rgba(90,55,25,.35)';
    c.fillRect(0, fT + 1.6, 100, 0.6);
    c.fillRect(0, fB - 2.6, 100, 0.6);
    /* lawn with mowing stripes in perspective */
    g = c.createLinearGradient(0, hz, 0, H);
    g.addColorStop(0, '#5DB25F');
    g.addColorStop(1, '#3E9A47');
    c.fillStyle = g;
    c.fillRect(0, hz, 100, H - hz);
    for (let k = -6; k <= 6; k++) {
      if (k % 2) continue;
      const a = P(260, k * 7, 0, 1),
        b = P(260, (k + 1) * 7, 0, 1),
        cc = P(0, (k + 1) * 7 * 3, 0, 1),
        dd = P(0, k * 7 * 3, 0, 1);
      c.fillStyle = 'rgba(255,255,255,.07)';
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.lineTo(cc[0], H);
      c.lineTo(dd[0], H);
      c.fill();
    }
    /* throwing line */
    const l1 = P(12, -60, 0, 1),
      l2 = P(12, 60, 0, 1);
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 0.5;
    c.setLineDash([1.6, 1.2]);
    c.beginPath();
    c.moveTo(l1[0], l1[1]);
    c.lineTo(l2[0], l2[1]);
    c.stroke();
    c.setLineDash([]);
    /* board: shadow, legs, side, painted top, hole */
    const q = (d, x, f) => this.P(S, d, x, 0, f),
      w = CH_B.w;
    const bl = q(CH_B.d0, -w),
      br = q(CH_B.d0, w),
      tl = q(CH_B.d1, -w),
      tr = q(CH_B.d1, w),
      g1 = q(CH_B.d0, -w, 1),
      g2 = q(CH_B.d0, w, 1),
      g3 = q(CH_B.d1, -w, 1),
      g4 = q(CH_B.d1, w, 1);
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.moveTo(g1[0] - 1, g1[1] + 0.6);
    c.lineTo(g2[0] + 1, g2[1] + 0.6);
    c.lineTo(g4[0] + 1.6, g4[1] + 0.4);
    c.lineTo(g3[0] - 1.6, g3[1] + 0.4);
    c.fill();
    const bs = window.GNSP && GNSP.corn0;
    if (bs && bs.ok) {
      const k = bs.w / 678,
        rowD = r => (r <= 64 ? 132 - ((r - 3) / 61) * 8 : 124 - ((r - 64) / 261) * 24),
        span = r => [173 - ((r - 3) / 322) * 173, 500 + ((r - 3) / 322) * 177];
      for (let r = 3; r < 325; r += 3) {
        const d = rowD(r),
          d2 = rowD(Math.min(325, r + 3)),
          a = q(d, -w),
          b = q(d, w),
          a2 = q(d2, -w),
          [x0, x1] = span(r);
        c.drawImage(bs.img, x0 * k, r * k, (x1 - x0) * k, 3 * k, a[0], a[1], b[0] - a[0], a2[1] - a[1] + 0.15);
      }
      const fh = Math.max(g1[1] - bl[1], 3);
      c.drawImage(bs.img, 0, 325 * k, 678 * k, 111 * k, bl[0], bl[1], br[0] - bl[0], fh);
      return;
    }
    c.strokeStyle = '#5A3A1C';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(tl[0] + 0.9, tl[1] + 0.6);
    c.lineTo(g3[0] + 0.9, g3[1]);
    c.moveTo(tr[0] - 0.9, tr[1] + 0.6);
    c.lineTo(g4[0] - 0.9, g4[1]);
    c.stroke();
    c.fillStyle = '#7A4E25';
    c.beginPath();
    c.moveTo(bl[0], bl[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(g2[0], g2[1]);
    c.lineTo(g1[0], g1[1]);
    c.fill();
    c.fillStyle = '#8E5E2E';
    c.beginPath();
    c.moveTo(tl[0], tl[1]);
    c.lineTo(bl[0], bl[1]);
    c.lineTo(g1[0], g1[1]);
    c.lineTo(g3[0], g3[1]);
    c.fill();
    c.beginPath();
    c.moveTo(tr[0], tr[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(g2[0], g2[1]);
    c.lineTo(g4[0], g4[1]);
    c.fill();
    g = c.createLinearGradient(0, tl[1], 0, bl[1]);
    g.addColorStop(0, '#F1D3A1');
    g.addColorStop(1, '#E2B97E');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(bl[0], bl[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(tr[0], tr[1]);
    c.lineTo(tl[0], tl[1]);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(160,110,60,.18)';
    c.lineWidth = 0.22;
    for (let i = 1; i < 9; i++) {
      const a = q(CH_B.d0, -w + (i * w) / 4.5),
        b = q(CH_B.d1, -w + (i * w) / 4.5);
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    /* painted design: two diagonal stripes in the players' colours */
    const band = (d0, d1, col) => {
      const A = q(d0, -w),
        B = q(d0, w),
        C2 = q(d1, w),
        E = q(d1, -w);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(A[0], A[1]);
      c.lineTo(B[0], B[1]);
      c.lineTo(C2[0], C2[1]);
      c.lineTo(E[0], E[1]);
      c.fill();
    };
    band(CH_B.d0 + 3, CH_B.d0 + 6.5, PCOL.p1);
    band(CH_B.d0 + 7.5, CH_B.d0 + 11, PCOL.p2);
    c.restore();
    c.strokeStyle = '#A8723C';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(bl[0], bl[1]);
    c.lineTo(br[0], br[1]);
    c.lineTo(tr[0], tr[1]);
    c.lineTo(tl[0], tl[1]);
    c.closePath();
    c.stroke();
    const h = q(CH_B.hd, 0),
      hr = CH_B.hr * h[2] * D.L,
      hy = hr * 0.62;
    g = c.createRadialGradient(h[0], h[1] - hy * 0.6, hr * 0.1, h[0], h[1], hr);
    g.addColorStop(0, '#000');
    g.addColorStop(1, '#2B1A0A');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(h[0], h[1], hr, hy, 0, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(255,240,210,.65)';
    c.lineWidth = 0.35;
    c.beginPath();
    c.ellipse(h[0], h[1] + 0.15, hr, hy, 0, 0.15, Math.PI - 0.15);
    c.stroke();
  };
  D.bag = function (c, X, Y, r, col, rot, flat) {
    const T = window.gnTint && gnTint(flat ? 'corn2' : 'corn1', col);
    if (T) {
      c.save();
      c.translate(X, Y);
      c.rotate(rot || 0);
      const w = r * 2.4,
        h = (w * T.height) / T.width;
      c.drawImage(T, -w / 2, -h / 2, w, h);
      c.restore();
      return;
    }
    c.save();
    c.translate(X, Y);
    c.rotate(rot || 0);
    const hh = flat ? r * 0.62 : r * 0.9;
    const g = c.createLinearGradient(0, -hh, 0, hh);
    g.addColorStop(0, sh(col, 0.28));
    g.addColorStop(1, sh(col, -0.25));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-r, -hh * 0.7);
    c.quadraticCurveTo(0, -hh * 1.1, r, -hh * 0.7);
    c.quadraticCurveTo(r * 1.1, 0, r, hh * 0.7);
    c.quadraticCurveTo(0, hh * 1.1, -r, hh * 0.7);
    c.quadraticCurveTo(-r * 1.1, 0, -r, -hh * 0.7);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = Math.max(0.12, r * 0.07);
    c.setLineDash([r * 0.18, r * 0.14]);
    c.beginPath();
    c.moveTo(-r * 0.78, -hh * 0.5);
    c.quadraticCurveTo(0, -hh * 0.82, r * 0.78, -hh * 0.5);
    c.quadraticCurveTo(r * 0.85, 0, r * 0.78, hh * 0.5);
    c.quadraticCurveTo(0, hh * 0.82, -r * 0.78, hh * 0.5);
    c.quadraticCurveTo(-r * 0.85, 0, -r * 0.78, -hh * 0.5);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.25)';
    c.beginPath();
    c.ellipse(-r * 0.35, -hh * 0.35, r * 0.35, hh * 0.2, -0.3, 0, 7);
    c.fill();
    c.restore();
  };
  D.draw = function (c, S, t) {
    const g = S.g,
      H = S.H;
    const tf = c.getTransform(),
      key = tf.a + '|' + H + '|' + PCOL.p1 + PCOL.p2 + '|' + (window.GNSPV || 0);
    if (!CH2.bg || CH2.key !== key) {
      const o = document.createElement('canvas');
      o.width = Math.round(100 * tf.a);
      o.height = Math.round(H * tf.d);
      const oc = o.getContext('2d');
      oc.setTransform(tf.a, 0, 0, tf.d, 0, 0);
      this.bg(oc, S);
      CH2.bg = o;
      CH2.key = key;
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(CH2.bg, 0, 0);
    c.restore();
    const bag = (d, x, p, hgt, res, spin) => {
      if (res === 'hole') return;
      const [X, Y, s] = this.P(S, d, x, hgt),
        r = 3.4 * s * D.L * 0.62;
      const sh2 = this.P(S, d, x, 0);
      c.fillStyle = 'rgba(0,0,0,.22)';
      c.beginPath();
      c.ellipse(sh2[0], sh2[1] + r * 0.25, r * 1.05, r * 0.38, 0, 0, 7);
      c.fill();
      this.bag(c, X, Y, r, PCOL[p], spin || (((x * 7 + d) % 1) - 0.5) * 0.6, !hgt);
    };
    const P = S.play;
    const shown = g.bags.length ? g.bags : g.lastRd && S.keepRd !== g.lastRd.k ? g.lastRd.bags : [];
    for (const b of shown.slice().sort((a, b) => b.rest[0] - a.rest[0])) {
      if (P && b.k === P.bag.k) continue;
      const pu = P && b.pu && b.pu.by === P.bag.k ? b.pu : null;
      if (pu) {
        const PB = P.bag,
          fl = 0.62 + Math.min(1, PB.land[0] / 140) * 0.5,
          e = Math.max(0, Math.min(1, ((performance.now() - P.t0) / 1000 - fl - pu.t0) / Math.max(0.1, pu.t1 - pu.t0))),
          q = 1 - Math.pow(1 - e, 2),
          dd = pu.from[0] + (b.rest[0] - pu.from[0]) * q,
          xx = pu.from[1] + (b.rest[1] - pu.from[1]) * q;
        if (e > 0 && !pu._s) {
          pu._s = 1;
          try {
            gnFx('thup', { vol: 0.6 });
            chBuzz('light');
          } catch (e) {
            report(e);
          }
        }
        if (!(b.res === 'hole' && e > 0.85)) bag(dd, xx, b.p, 0, '', (1 - e) * 0.4);
        if (e >= 1 && !pu._p) {
          pu._p = 1;
          const [X, Y] = this.P(S, b.rest[0], b.rest[1]);
          if (b.res === 'hole') {
            tcvPop(S, 'KNOCKED IN! +3', X, Y - 10, '#FFD60A', true);
            try {
              gnFx('clunk');
              chBuzz('win');
            } catch (e) {
              report(e);
            }
          } else if (b.res === 'ground') tcvPop(S, 'KNOCKED OFF', X, Y - 10, '#fff');
        }
        continue;
      }
      bag(b.rest[0], b.rest[1], b.p, 0, b.res);
    }
    if (P) {
      const B = P.bag,
        el = (performance.now() - P.t0) / 1000,
        fly = 0.62 + Math.min(1, B.land[0] / 140) * 0.5,
        sl = B.st ? Math.max(0.3, B.st * 1.15) : B.res === 'board' || B.res === 'hole' ? 0.7 : 0.35;
      let d,
        x,
        hgt = 0,
        spin = 0;
      if (el < fly) {
        const e = el / fly;
        d = 4 + (B.land[0] - 4) * e;
        x = B.land[1] * e;
        hgt = Math.sin(e * Math.PI) * (18 + B.land[0] * 0.32);
        spin = e * 7.5;
      } else {
        const e = Math.min(1, (el - fly) / sl);
        d = B.land[0] + (B.rest[0] - B.land[0]) * (1 - Math.pow(1 - e, 2));
        x = B.land[1] + (B.rest[1] - B.land[1]) * e;
        if (!P.th) {
          P.th = 1;
          try {
            gnFx('thup');
            gnFx('thunk', { pitch: 0.55, vol: 0.45 });
            chBuzz('light');
          } catch (e) {
            report(e);
          }
        }
        hgt = e < 0.18 ? Math.sin((e / 0.18) * Math.PI) * 1.6 : 0;
        d = B.land[0] + (B.rest[0] - B.land[0]) * (1 - Math.pow(1 - e, 3));
        spin = 0.3 * (1 - e);
      }
      if (!(B.res === 'hole' && el > fly + sl * 0.8)) bag(d, x, B.p, hgt, '', spin);
      if (el > fly + sl && !P.done) {
        P.done = 1;
        const [X, Y] = this.P(S, B.rest[0], B.rest[1]);
        tcvPop(
          S,
          B.res === 'hole' ? 'CORNHOLE! +3' : B.res === 'board' ? 'ON THE BOARD +1' : 'OFF',
          X,
          Y - 6,
          B.res === 'hole' ? '#FFD60A' : '#fff',
          B.res === 'hole',
        );
        try {
          if (B.res === 'hole') {
            gnFx('clunk');
            chBuzz('win');
          }
        } catch (e) {
          report(e);
        }
        if (g.lastRd && !g.bags.length && g.lastRd.k && g.lastRd.bags.some(b => b.k === B.k)) {
          setTimeout(() => {
            S.keepRd = g.lastRd.k;
            const R = g.lastRd;
            tcvPop(
              S,
              R.win ? `${R.win === me ? 'YOU' : nameOf(R.win).toUpperCase()} +${R.n}` : 'NO POINTS',
              50,
              H * 0.5,
              '#FFD60A',
              true,
            );
          }, 900);
        }
        setTimeout(() => {
          if (S.play === P) S.play = null;
        }, 1300);
      }
    } else if (g.lastRd && !g.bags.length && S.keepRd !== g.lastRd.k) {
      S.keepRd = g.lastRd.k;
    }
    /* your next bag waits at the bottom, like the ball in Cup Pong */
    const can = g.status === 'active' && g.turn === me && !P;
    if (can && !S.sw) {
      const bob = Math.sin(t / 300) * 0.8;
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.beginPath();
      c.ellipse(50, H * 0.84, 9, 2.2, 0, 0, 7);
      c.fill();
      this.bag(c, 50, H * 0.78 + bob, 8.6, PCOL[me], -0.08);
    }
    /* bags left, in each player's colour */
    const left = p => 4 - g.bags.filter(b => b.p === p).length;
    [me, other(me)].forEach((p, i) => {
      for (let k = 0; k < left(p); k++) {
        c.globalAlpha = i ? 0.6 : 1;
        this.bag(c, i ? 95 - k * 5.6 : 5 + k * 5.6, H - 3.6, 2.2, PCOL[p], 0, 1);
        c.globalAlpha = 1;
      }
    });
    if (S.sw && S.sw.length > 1 && D.aimDraw(c, S, t)) {
    } else if (S.sw && S.sw.length > 1) {
      const a = S.sw[S.sw.length - 1];
      this.bag(c, a.x, a.y, 8.6, PCOL[me], -0.08);
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 1;
      c.lineCap = 'round';
      c.beginPath();
      S.sw.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
    }
    if (can && !S.sw && g.bags.length < 2) {
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.font = mgFont(3.2, 900);
      c.textAlign = 'center';
      c.fillText('Pull back and let go', 50, H * 0.68);
    }
  };
})();
/* pull back and let go, with an arc preview */
(() => {
  const D = TCVD.cornhole,
    PULL = 26;
  const pullOf = S => {
    const w = S.sw;
    if (!w || w.length < 2) return null;
    const a = w[0],
      b = w[w.length - 1],
      dy = b.y - a.y,
      dx = b.x - a.x;
    if (dy < 3) return null;
    return { pow: Math.max(0.05, Math.min(1, dy / PULL)), aim: Math.max(-1, Math.min(1, -dx / 22)), a, b };
  };
  const u0 = D.up;
  D.up = function (S) {
    const pl = pullOf(S);
    if (!pl) {
      return u0.call(this, S);
    }
    S.sw = null;
    if (pl.pow < 0.12) {
      try {
        gnFx('tok', { vol: 0.4 });
      } catch (e) {
        report(e);
      }
      return;
    }
    S.tossOut = { pow: pl.pow, aim: pl.aim };
    try {
      gnFx('whoosh', { vol: 0.45 });
    } catch (e) {
      report(e);
    }
    G.cornhole.act('cornhole-toss', null, S.g);
  };
  D.aimDraw = function (c, S, t) {
    const pl = pullOf(S);
    if (!pl) return false;
    const H = S.H,
      { pow, aim, a, b } = pl;
    const land = 52 + pow * 84,
      lx = aim * 30;
    const onB = land >= CH_B.d0 && land <= CH_B.d1 && Math.abs(lx) <= CH_B.w;
    /* dotted arc from the bag to the landing spot */
    c.save();
    c.fillStyle = 'rgba(255,255,255,.9)';
    const N = 16;
    for (let i = 1; i < N; i++) {
      const e = i / N,
        d = 4 + (land - 4) * e,
        x = lx * e,
        h = Math.sin(e * Math.PI) * (18 + land * 0.32),
        [X, Y] = this.P(S, d, x, h, 1);
      c.globalAlpha = 0.35 + 0.6 * (1 - e * 0.5);
      c.beginPath();
      c.arc(X, Y, Math.max(0.35, 0.9 * (1 - e * 0.6)), 0, 7);
      c.fill();
    }
    const [LX, LY, ls] = this.P(S, land, lx, 0, !onB);
    c.globalAlpha = 1;
    c.strokeStyle = onB ? '#FFD60A' : 'rgba(255,255,255,.9)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.ellipse(LX, LY, Math.max(1.6, 3.4 * ls * this.L), Math.max(0.6, 1.3 * ls * this.L), 0, 0, 7);
    c.stroke();
    c.restore();
    /* power meter + the bag pulled back under your finger */
    c.save();
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = 0.8;
    c.setLineDash([1.2, 1]);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
    c.setLineDash([]);
    const mx = 8,
      my = H * 0.55,
      mh = H * 0.22;
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.roundRect(mx - 1.6, my, 3.2, mh, 1.6);
    c.fill();
    c.fillStyle = pow > 0.92 ? '#FF6B6B' : '#FFD60A';
    c.beginPath();
    c.roundRect(mx - 1.6, my + mh * (1 - pow), 3.2, mh * pow, 1.6);
    c.fill();
    c.restore();
    this.bag(c, b.x, b.y, 8.6, PCOL[me], -0.08 + aim * 0.2);
    c.save();
    c.font = mgFont(3, 900);
    c.textAlign = 'center';
    c.lineWidth = 1;
    c.strokeStyle = '#1E2233';
    c.fillStyle = '#fff';
    const tx = onB ? 'ON THE BOARD' : land < CH_B.d0 ? 'Too short' : land > CH_B.d1 ? 'TOO FAR' : 'OFF THE SIDE';
    c.strokeText(tx, 50, H * 0.62);
    c.fillText(tx, 50, H * 0.62);
    c.restore();
    return true;
  };
})();
RULES['cornhole'] = [
  'First to 21',
  'Pull the bag back and let go. Pull farther to throw farther, pull left or right to aim the other way. The dotted arc shows where it will land. Bags on the board can be knocked into the hole (or off the board) by the next bag, so you can push your own bag in, or knock theirs off.',
  'In the hole is 3, on the board is 1.',
  'Each round you both throw 4 bags. Points cancel: only the difference counts, for whoever scored more.',
];
