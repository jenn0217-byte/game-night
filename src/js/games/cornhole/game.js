/* CORNHOLE (swipe to toss; 4 bags each per round, cancel scoring, first to 21) */
const CORNHOLE_BOARD = { d0: 100, d1: 132, w: 12, hd: 124, hr: 3.4 };
/* a soft bean bag landing buzzes the phone, no screen flash or shake */
function bagBuzz(k) {
  navigator.vibrate(k === 'win' ? [20, 40, 60] : 18);
}
function bagThrow(pow, aim, rnd) {
  /* field: d = distance out, x = left/right. returns path keyframes and the resting spot */
  const land = 52 + pow * 84 + (rnd() - 0.5) * 1.6,
    lx = aim * 30 + (rnd() - 0.5) * 1.2;
  let depth = land,
    x = lx,
    res = 'ground',
    bagSlide = 0;
  const onB = (d, x) => d >= CORNHOLE_BOARD.d0 && d <= CORNHOLE_BOARD.d1 && Math.abs(x) <= CORNHOLE_BOARD.w;
  if (onB(land, lx)) {
    res = 'board';
    const slide = 0.6 + pow * 2.4 + (rnd() - 0.5) * 0.8;
    // a bean bag grips, it doesn't skate
    bagSlide = slide;
    for (let s = 0; s < slide; s += 0.25) {
      depth += 0.25;
      if (Math.hypot(depth - CORNHOLE_BOARD.hd, x) < CORNHOLE_BOARD.hr) {
        res = 'hole';
        depth = CORNHOLE_BOARD.hd;
        x = 0;
        break;
      }
      if (depth > CORNHOLE_BOARD.d1) {
        res = 'ground';
        depth += 2;
        break;
      }
    }
  } else if (Math.hypot(land - CORNHOLE_BOARD.hd, lx) < CORNHOLE_BOARD.hr) {
    res = 'hole';
    depth = CORNHOLE_BOARD.hd;
    x = 0;
  }
  return {
    land: [Math.round(land * 10) / 10, Math.round(lx * 10) / 10],
    rest: [Math.round(depth * 10) / 10, Math.round(x * 10) / 10],
    res,
    sl: Math.round(bagSlide * 100) / 100,
  };
}

/* bag physics. Bodies slide with friction; equal-mass bumps with restitution; hole and board edges. */
function bagFlight(r, bags, time) {
  const onB = (d, x) => d >= CORNHOLE_BOARD.d0 && d <= CORNHOLE_BOARD.d1 && Math.abs(x) <= CORNHOLE_BOARD.w,
    land = r.land;
  if (!onB(land[0], land[1]) || !(r.sl > 0)) return { r, others: bags };
  const A = 55,
    C = 5.2,
    E = 0.45,
    dt = 1 / 240,
    v0 = Math.sqrt(2 * A * Math.max(0.4, r.sl));
  const Bs = bags.map(bag => ({
    b: bag,
    d: bag.rest[0],
    x: bag.rest[1],
    vd: 0,
    vx: 0,
    on: bag.res === 'board' && onB(bag.rest[0], bag.rest[1]),
    res: bag.res,
    t0: -1,
    t1: 0,
    from: [bag.rest[0], bag.rest[1]],
  }));
  const bag = { d: land[0], x: land[1], vd: v0, vx: 0, on: 1, res: 'board', t0: 0, t1: 0, mover: 1 };
  const all = [...Bs, bag];
  for (let t = 0; t < 4; t += dt) {
    let any = 0;
    for (const bag of all) {
      if (!bag.on) continue;
      const speed = Math.hypot(bag.vd, bag.vx);
      if (speed <= 0) continue;
      any = 1;
      bag.d += bag.vd * dt;
      bag.x += bag.vx * dt;
      const ns = Math.max(0, speed - A * dt);
      bag.vd *= ns / speed;
      bag.vx *= ns / speed;
      if (ns === 0) bag.t1 = t;
      if (Math.hypot(bag.d - CORNHOLE_BOARD.hd, bag.x) < CORNHOLE_BOARD.hr * 0.85) {
        bag.res = 'hole';
        bag.d = CORNHOLE_BOARD.hd;
        bag.x = 0;
        bag.on = 0;
        bag.vd = bag.vx = 0;
        bag.t1 = t;
        continue;
      }
      if (!onB(bag.d, bag.x)) {
        const k2 = 2 / Math.max(0.01, speed);
        bag.d += bag.vd * k2 * 0.5;
        bag.x += bag.vx * k2 * 0.5;
        bag.res = 'ground';
        bag.on = 0;
        bag.vd = bag.vx = 0;
        bag.t1 = t + 0.12;
        continue;
      }
    }
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const first = all[i],
          second = all[j];
        if (!first.on || !second.on) continue;
        let deltaDepth = second.d - first.d,
          nx = second.x - first.x,
          dist = Math.hypot(deltaDepth, nx);
        if (dist >= C) continue;
        if (dist < 1e-4) {
          deltaDepth = 1;
          nx = 0;
          dist = 1;
        } else {
          deltaDepth /= dist;
          nx /= dist;
        }
        const rel = (first.vd - second.vd) * deltaDepth + (first.vx - second.vx) * nx;
        if (rel > 0) {
          const J = ((1 + E) * rel) / 2;
          first.vd -= J * deltaDepth;
          first.vx -= J * nx;
          second.vd += J * deltaDepth;
          second.vx += J * nx;
          [first, second].forEach(q => {
            if (q.t0 < 0) q.t0 = t;
          });
        }
        const o = (C - dist) / 2;
        first.d -= deltaDepth * o;
        first.x -= nx * o;
        second.d += deltaDepth * o;
        second.x += nx * o;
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
        by: time,
        from: q.from,
        t0: Math.round(q.t0 * 100) / 100,
        t1: Math.round(Math.max(q.t0 + 0.15, q.t1) * 100) / 100,
      },
    };
  });
  return {
    r: { ...r, rest: [rd(bag.d), rd(bag.x)], res: bag.res, st: Math.round(Math.max(0.25, bag.t1) * 100) / 100 },
    others,
  };
}
function bagRoundScore(bags) {
  const pts = { p1: 0, p2: 0 };
  for (const bag of bags) pts[bag.p] += bag.res === 'hole' ? 3 : bag.res === 'board' ? 1 : 0;
  const n = Math.abs(pts.p1 - pts.p2);
  return { pts, win: pts.p1 > pts.p2 ? 'p1' : pts.p2 > pts.p1 ? 'p2' : null, n };
}
G.cornhole = {
  title: 'Cornhole',
  blurb: 'Swipe up to toss. In the hole is 3, on the board is 1.',
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game => `${nameOf('p1')} ${game.sc.p1} · ${nameOf('p2')} ${game.sc.p2} · to 21`,
  view(game) {
    const opp = other(me),
      can = game.status === 'active' && game.turn === me,
      mineLeft = 4 - game.bags.filter(bag => bag.p === me).length;
    const L = game.lastRd,
      cap = turnCanvasCaption(game, can ? 'Your toss' : null);
    const note =
      game.status === 'done'
        ? `${game.sc[me]} to ${game.sc[opp]}`
        : L && !game.bags.length
          ? (L.win ? `${L.win === me ? 'You' : esc(nameOf(L.win))} won the round +${L.n}` : 'Round cancelled out') +
            ` · You ${game.sc[me]}, ${esc(nameOf(opp))} ${game.sc[opp]}`
          : can
            ? `Pull back and let go · ${mineLeft} bag${mineLeft === 1 ? '' : 's'} left`
            : `You ${game.sc[me]} · ${esc(nameOf(opp))} ${game.sc[opp]} · to 21`;
    return turnCanvasHtml(
      game,
      'Cornhole',
      'chsc',
      cap,
      note,
      can,
      game.status === 'active' && game.turn === opp,
      turnCanvasFoot(game, 'cornhole'),
    );
  },
  after(game) {
    showRematchToast(game);
    mountTurnCanvas(game, turnCanvasGames.cornhole);
  },
  async act(a, t, game) {
    if (a === 'cornhole-start') return this.start();
    if (!game) return;
    if (a === 'cornhole-again') {
      await startRematch(game, () =>
        create(
          base('cornhole', {
            sc: { p1: 0, p2: 0 },
            bags: [],
            rd: 1,
            turn: other(game.by),
            first: other(game.by),
            lastRd: null,
          }),
        ),
      );
      return;
    }
    if (a === 'cornhole-toss' && game.status === 'active' && game.turn === me) {
      const state = turnCanvas.S;
      if (!state || !state.tossOut) return;
      const { pow, aim } = state.tossOut;
      state.tossOut = null;
      let seed = Date.now() % 2147483646;
      const rnd = seededRandom(seed),
        r0 = bagThrow(pow, aim, rnd),
        time = Date.now(),
        ph = bagFlight(r0, game.bags, time),
        r = ph.r;
      const bag = { p: me, k: time, ...r },
        bags = [...ph.others, bag];
      let patch = { bags, turn: other(me) };
      if (bags.length >= 8) {
        const R = bagRoundScore(bags),
          sc = { ...game.sc };
        if (R.win) sc[R.win] += R.n;
        const win = R.win || game.first;
        patch = { sc, bags: [], rd: game.rd + 1, turn: win, first: win, lastRd: { ...R, bags, k: time } };
        if (sc.p1 >= 21 || sc.p2 >= 21) {
          patch.status = 'done';
          patch.winner = sc.p1 > sc.p2 ? 'p1' : sc.p2 > sc.p1 ? 'p2' : 'tie';
        }
      }
      state.play = { bag, t0: performance.now() };
      state.seenK = time;
      await upd(game, patch);
    }
  },
};
turnCanvasGames.cornhole = {
  init(state, game) {
    const all = [...game.bags, ...((game.lastRd && game.lastRd.bags) || [])];
    state.seenK = all.length ? Math.max(...all.map(b => b.k)) : 0;
  },
  sync(state, game) {
    const all = [...game.bags, ...((game.lastRd && !game.bags.length && game.lastRd.bags) || [])];
    const nb = all
      .filter(b => b.k > state.seenK)
      .sort((a, b) => a.k - b.k)
      .pop();
    if (nb) {
      state.seenK = nb.k;
      state.play = { bag: nb, t0: performance.now() };
    }
  },
  /* perspective: d (distance) to screen y; far things shrink */
  P(state, d, x, hgt, flat) {
    const height = state.H,
      hz = height * 0.2,
      z = 1 + d / 95,
      y = hz + (height * 1.02 - hz) / (z * z * 0.9 + 0.1),
      sc = 1 / z,
      bh =
        !flat && d >= CORNHOLE_BOARD.d0 && d <= CORNHOLE_BOARD.d1 && Math.abs(x) <= CORNHOLE_BOARD.w + 0.01
          ? 2 + ((d - CORNHOLE_BOARD.d0) / (CORNHOLE_BOARD.d1 - CORNHOLE_BOARD.d0)) * 16
          : 0;
    return [50 + x * sc * 2.6, y - ((hgt || 0) + bh) * sc * 1.6, sc];
  },
  down(state, p) {
    const game = state.g;
    if (!game || game.status !== 'active' || game.turn !== me || state.play) return;
    state.sw = [{ ...p, t: performance.now() }];
  },
  move(state, p) {
    if (state.sw) state.sw.push({ ...p, t: performance.now() });
  },
  up(state) {
    const w = state.sw;
    state.sw = null;
    if (!w || w.length < 2) return;
    const a = w[0],
      b = w[w.length - 1],
      up = a.y - b.y;
    if (up < 6) return;
    const tail = w.slice(-6),
      dt = Math.max(16, tail[tail.length - 1].t - tail[0].t),
      v = ((tail[0].y - tail[tail.length - 1].y) / dt) * 16;
    const pow = Math.max(0.05, Math.min(1, (up / state.H) * 1.1 * 0.6 + Math.min(1, v / 9) * 0.4)),
      aim = Math.max(-1, Math.min(1, ((b.x - a.x) / Math.max(10, up)) * 1.2));
    state.tossOut = { pow, aim };
    G.cornhole.act('cornhole-toss', null, state.g);
  },
  draw(ctx, state, t) {
    const game = state.g,
      height = state.H,
      hz = height * 0.24;
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#8FD3FF');
    sky.addColorStop(1, '#D9F1FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 100, hz);
    ctx.fillStyle = '#3E8E4A';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(i * 13 - 4, hz, 8 + (i % 3) * 3, Math.PI, 0);
      ctx.fill();
    }
    const gradient = ctx.createLinearGradient(0, hz, 0, height);
    gradient.addColorStop(0, '#6CC46F');
    gradient.addColorStop(1, '#3FA046');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, hz, 100, height - hz);
    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    ctx.lineWidth = 0.3;
    for (let d = 10; d < 200; d += 12) {
      const [, y] = this.P(state, d, 0);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(100, y);
      ctx.stroke();
    }
    // board
    const pointAt = (d, x) => this.P(state, d, x),
      point = pointAt(CORNHOLE_BOARD.d0, -CORNHOLE_BOARD.w),
      br = pointAt(CORNHOLE_BOARD.d0, CORNHOLE_BOARD.w),
      tl = pointAt(CORNHOLE_BOARD.d1, -CORNHOLE_BOARD.w),
      tr = pointAt(CORNHOLE_BOARD.d1, CORNHOLE_BOARD.w);
    const g1 = this.P(state, CORNHOLE_BOARD.d0, -CORNHOLE_BOARD.w, 0, 1),
      g2 = this.P(state, CORNHOLE_BOARD.d0, CORNHOLE_BOARD.w, 0, 1),
      g3 = this.P(state, CORNHOLE_BOARD.d1, -CORNHOLE_BOARD.w, 0, 1),
      g4 = this.P(state, CORNHOLE_BOARD.d1, CORNHOLE_BOARD.w, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath();
    ctx.moveTo(g1[0], g1[1]);
    ctx.lineTo(g2[0], g2[1]);
    ctx.lineTo(g4[0], g4[1]);
    ctx.lineTo(g3[0], g3[1]);
    ctx.fill();
    ctx.strokeStyle = '#6B4423';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(tl[0] + 0.6, tl[1]);
    ctx.lineTo(g3[0] + 0.6, g3[1]);
    ctx.moveTo(tr[0] - 0.6, tr[1]);
    ctx.lineTo(g4[0] - 0.6, g4[1]);
    ctx.stroke();
    ctx.fillStyle = '#8A5A2B';
    ctx.beginPath();
    ctx.moveTo(point[0], point[1]);
    ctx.lineTo(br[0], br[1]);
    ctx.lineTo(g2[0], g2[1]);
    ctx.lineTo(g1[0], g1[1]);
    ctx.fill();
    ctx.fillStyle = '#E9C48C';
    ctx.beginPath();
    ctx.moveTo(point[0], point[1]);
    ctx.lineTo(br[0], br[1]);
    ctx.lineTo(tr[0], tr[1]);
    ctx.lineTo(tl[0], tl[1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#B07A3E';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.fillStyle = '#FF2D87';
    const s1 = pointAt(CORNHOLE_BOARD.d0 + 2, -CORNHOLE_BOARD.w),
      s2 = pointAt(CORNHOLE_BOARD.d0 + 2, CORNHOLE_BOARD.w),
      s3 = pointAt(CORNHOLE_BOARD.d0 + 5, CORNHOLE_BOARD.w),
      s4 = pointAt(CORNHOLE_BOARD.d0 + 5, -CORNHOLE_BOARD.w);
    ctx.beginPath();
    ctx.moveTo(s1[0], s1[1]);
    ctx.lineTo(s2[0], s2[1]);
    ctx.lineTo(s3[0], s3[1]);
    ctx.lineTo(s4[0], s4[1]);
    ctx.fill();
    const h = pointAt(CORNHOLE_BOARD.hd, 0);
    ctx.fillStyle = '#2A1A0C';
    ctx.beginPath();
    ctx.ellipse(h[0], h[1], CORNHOLE_BOARD.hr * h[2] * 2.2, CORNHOLE_BOARD.hr * h[2] * 2.2 * 0.42, 0, 0, 7);
    ctx.fill();
    // bags
    const bag = (d, x, p, hgt, res) => {
      if (res === 'hole') return;
      const [X, Y, s] = this.P(state, d, x, hgt),
        r = 3.2 * s * 2.2;
      ctx.fillStyle = 'rgba(0,0,0,.2)';
      const sh = this.P(state, d, x, 0);
      ctx.beginPath();
      ctx.ellipse(sh[0], sh[1], r, r * 0.4, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = PLAYER_COLORS[p];
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(X - r, Y - r * 0.55, r * 2, r * 1.1, r * 0.35)
        : ctx.rect(X - r, Y - r * 0.55, r * 2, r * 1.1);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 0.3;
      ctx.setLineDash([0.6, 0.6]);
      ctx.strokeRect(X - r * 0.8, Y - r * 0.4, r * 1.6, r * 0.8);
      ctx.setLineDash([]);
    };
    const play = state.play;
    const shown = game.bags.length ? game.bags : game.lastRd && state.keepRd !== game.lastRd.k ? game.lastRd.bags : [];
    for (const b of shown) {
      if (play && b.k === play.bag.k) continue;
      bag(b.rest[0], b.rest[1], b.p, 0, b.res);
    }
    if (play) {
      const playedBag = play.bag,
        el = (performance.now() - play.t0) / 1000,
        fly = 0.95,
        sl = 0.45;
      let d,
        x,
        hgt = 0;
      if (el < fly) {
        const e = el / fly;
        d = 4 + (playedBag.land[0] - 4) * e;
        x = playedBag.land[1] * e;
        hgt = Math.sin(e * Math.PI) * (14 + playedBag.land[0] * 0.25);
      } else {
        const e = Math.min(1, (el - fly) / sl);
        d = playedBag.land[0] + (playedBag.rest[0] - playedBag.land[0]) * (1 - Math.pow(1 - e, 2));
        x = playedBag.land[1] + (playedBag.rest[1] - playedBag.land[1]) * e;
        if (!play.th) {
          play.th = 1;
          playEffect('thup');
        }
      }
      if (!(playedBag.res === 'hole' && el > fly + sl * 0.8)) bag(d, x, playedBag.p, hgt, '');
      if (el > fly + sl && !play.done) {
        play.done = 1;
        const [X, Y] = this.P(state, playedBag.rest[0], playedBag.rest[1]);
        popText(
          state,
          playedBag.res === 'hole' ? 'CORNHOLE! +3' : playedBag.res === 'board' ? 'ON THE BOARD +1' : 'OFF',
          X,
          Y - 6,
          playedBag.res === 'hole' ? '#FFD60A' : '#fff',
          playedBag.res === 'hole',
        );
        if (playedBag.res === 'hole') {
          playEffect('clunk');
          bagBuzz('win');
        }
        if (game.lastRd && !game.bags.length && game.lastRd.k && game.lastRd.bags.some(bag => bag.k === playedBag.k)) {
          setTimeout(() => {
            state.keepRd = game.lastRd.k;
            const R = game.lastRd;
            popText(
              state,
              R.win ? `${R.win === me ? 'YOU' : nameOf(R.win).toUpperCase()} +${R.n}` : 'NO POINTS',
              50,
              height * 0.5,
              '#FFD60A',
              true,
            );
          }, 900);
        }
        setTimeout(() => {
          if (state.play === play) state.play = null;
        }, 1300);
      }
    } else if (game.lastRd && !game.bags.length && state.keepRd !== game.lastRd.k) {
      state.keepRd = game.lastRd.k;
    }
    // bags left
    const left = p => 4 - game.bags.filter(bag => bag.p === p).length;
    [me, other(me)].forEach((p, i) => {
      for (let k = 0; k < left(p); k++) {
        ctx.fillStyle = PLAYER_COLORS[p];
        ctx.globalAlpha = i ? 0.55 : 1;
        ctx.fillRect(i ? 92 - k * 5 : 4 + k * 5, height - 6, 4, 3);
        ctx.globalAlpha = 1;
      }
    });
    if (state.sw && state.sw.length > 1) {
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      state.sw.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      ctx.stroke();
    }
    if (game.status === 'active' && game.turn === me && !play && !state.sw && game.bags.length < 2) {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.font = golfFont(3.2, 900);
      ctx.textAlign = 'center';
      ctx.fillText('Swipe up to toss', 50, height * 0.8);
    }
  },
};

/*
 * Backyard with fence and trees, mowed lawn, a real painted board with legs and a deep hole, stitched
 * bean bags in each player's colour, your next bag waiting at the bottom. Game rules and syncing
 * unchanged.
 */
(() => {
  const cornhole = turnCanvasGames.cornhole;
  function sh(h, f) {
    const n = parseInt(h.slice(1), 16),
      r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255,
      m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const CH2 = {};
  cornhole.L = 3.5;
  cornhole.P = function (state, d, x, hgt, flat) {
    const height = state.H,
      hz = height * 0.36,
      z = 1 + d / 62,
      y = hz + (height * 1.02 - hz) / (z * z * 0.8 + 0.2),
      sc = 1 / z,
      bh =
        !flat && d >= CORNHOLE_BOARD.d0 && d <= CORNHOLE_BOARD.d1 && Math.abs(x) <= CORNHOLE_BOARD.w + 0.01
          ? 3 + ((d - CORNHOLE_BOARD.d0) / (CORNHOLE_BOARD.d1 - CORNHOLE_BOARD.d0)) * 24
          : 0;
    return [50 + x * sc * cornhole.L, y - ((hgt || 0) + bh) * sc * 2.6, sc];
  };
  cornhole.bg = function (ctx, state) {
    const height = state.H,
      hz = height * 0.36,
      pointAt = (d, x, h, f) => this.P(state, d, x, h, f);
    let gradient = ctx.createLinearGradient(0, 0, 0, hz);
    gradient.addColorStop(0, '#6EC6FF');
    gradient.addColorStop(1, '#CFEFFF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 100, hz + 1);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (const [x, y, s] of [
      [14, height * 0.06, 1],
      [64, height * 0.04, 1.3],
      [88, height * 0.1, 0.8],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 3.4 * s, 0, 7);
      ctx.arc(x + 3.6 * s, y - 1.4 * s, 4.2 * s, 0, 7);
      ctx.arc(x + 7.4 * s, y, 3 * s, 0, 7);
      ctx.fill();
    }
    /* tree line */
    for (let i = 0; i < 12; i++) {
      const x = i * 9.5 - 3,
        r = 5 + ((i * 7) % 4);
      ctx.fillStyle = i % 2 ? '#2F7D3B' : '#3A8F45';
      ctx.beginPath();
      ctx.arc(x, hz - 6 - ((i * 5) % 5), r, 0, 7);
      ctx.fill();
    }
    /* wooden fence */
    const fenceTop = hz - 7.5,
      fB = hz + 0.5;
    ctx.fillStyle = '#C99A62';
    ctx.fillRect(0, fenceTop, 100, fB - fenceTop);
    for (let x = 0; x < 100; x += 3.2) {
      ctx.fillStyle = Math.floor(x / 3.2) % 2 ? '#D6A86E' : '#C2925A';
      ctx.fillRect(x, fenceTop - 1, 3, fB - fenceTop + 1);
      ctx.fillStyle = '#B48250';
      ctx.beginPath();
      ctx.moveTo(x, fenceTop - 1);
      ctx.lineTo(x + 1.5, fenceTop - 2.4);
      ctx.lineTo(x + 3, fenceTop - 1);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(90,55,25,.35)';
    ctx.fillRect(0, fenceTop + 1.6, 100, 0.6);
    ctx.fillRect(0, fB - 2.6, 100, 0.6);
    /* lawn with mowing stripes in perspective */
    gradient = ctx.createLinearGradient(0, hz, 0, height);
    gradient.addColorStop(0, '#5DB25F');
    gradient.addColorStop(1, '#3E9A47');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, hz, 100, height - hz);
    for (let k = -6; k <= 6; k++) {
      if (k % 2) continue;
      const point = pointAt(260, k * 7, 0, 1),
        b = pointAt(260, (k + 1) * 7, 0, 1),
        cc = pointAt(0, (k + 1) * 7 * 3, 0, 1),
        dd = pointAt(0, k * 7 * 3, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      ctx.beginPath();
      ctx.moveTo(point[0], point[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(cc[0], height);
      ctx.lineTo(dd[0], height);
      ctx.fill();
    }
    /* throwing line */
    const point = pointAt(12, -60, 0, 1),
      l2 = pointAt(12, 60, 0, 1);
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([1.6, 1.2]);
    ctx.beginPath();
    ctx.moveTo(point[0], point[1]);
    ctx.lineTo(l2[0], l2[1]);
    ctx.stroke();
    ctx.setLineDash([]);
    /* board: shadow, legs, side, painted top, hole */
    const pointAtNow = (head, x, f) => this.P(state, head, x, 0, f),
      width = CORNHOLE_BOARD.w;
    const bottomLeft = pointAtNow(CORNHOLE_BOARD.d0, -width),
      bottomRight = pointAtNow(CORNHOLE_BOARD.d0, width),
      topLeft = pointAtNow(CORNHOLE_BOARD.d1, -width),
      topRight = pointAtNow(CORNHOLE_BOARD.d1, width),
      groundA = pointAtNow(CORNHOLE_BOARD.d0, -width, 1),
      groundB = pointAtNow(CORNHOLE_BOARD.d0, width, 1),
      groundC = pointAtNow(CORNHOLE_BOARD.d1, -width, 1),
      groundD = pointAtNow(CORNHOLE_BOARD.d1, width, 1);
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath();
    ctx.moveTo(groundA[0] - 1, groundA[1] + 0.6);
    ctx.lineTo(groundB[0] + 1, groundB[1] + 0.6);
    ctx.lineTo(groundD[0] + 1.6, groundD[1] + 0.4);
    ctx.lineTo(groundC[0] - 1.6, groundC[1] + 0.4);
    ctx.fill();
    const picture = window.SportScenery && SportScenery.corn0;
    if (picture && picture.ok) {
      const k = picture.w / 678,
        rowD = r => (r <= 64 ? 132 - ((r - 3) / 61) * 8 : 124 - ((r - 64) / 261) * 24),
        span = r => [173 - ((r - 3) / 322) * 173, 500 + ((r - 3) / 322) * 177];
      for (let r = 3; r < 325; r += 3) {
        const d = rowD(r),
          d2 = rowD(Math.min(325, r + 3)),
          a = pointAtNow(d, -width),
          b = pointAtNow(d, width),
          a2 = pointAtNow(d2, -width),
          [x0, x1] = span(r);
        ctx.drawImage(picture.img, x0 * k, r * k, (x1 - x0) * k, 3 * k, a[0], a[1], b[0] - a[0], a2[1] - a[1] + 0.15);
      }
      const fh = Math.max(groundA[1] - bottomLeft[1], 3);
      ctx.drawImage(
        picture.img,
        0,
        325 * k,
        678 * k,
        111 * k,
        bottomLeft[0],
        bottomLeft[1],
        bottomRight[0] - bottomLeft[0],
        fh,
      );
      return;
    }
    ctx.strokeStyle = '#5A3A1C';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(topLeft[0] + 0.9, topLeft[1] + 0.6);
    ctx.lineTo(groundC[0] + 0.9, groundC[1]);
    ctx.moveTo(topRight[0] - 0.9, topRight[1] + 0.6);
    ctx.lineTo(groundD[0] - 0.9, groundD[1]);
    ctx.stroke();
    ctx.fillStyle = '#7A4E25';
    ctx.beginPath();
    ctx.moveTo(bottomLeft[0], bottomLeft[1]);
    ctx.lineTo(bottomRight[0], bottomRight[1]);
    ctx.lineTo(groundB[0], groundB[1]);
    ctx.lineTo(groundA[0], groundA[1]);
    ctx.fill();
    ctx.fillStyle = '#8E5E2E';
    ctx.beginPath();
    ctx.moveTo(topLeft[0], topLeft[1]);
    ctx.lineTo(bottomLeft[0], bottomLeft[1]);
    ctx.lineTo(groundA[0], groundA[1]);
    ctx.lineTo(groundC[0], groundC[1]);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(topRight[0], topRight[1]);
    ctx.lineTo(bottomRight[0], bottomRight[1]);
    ctx.lineTo(groundB[0], groundB[1]);
    ctx.lineTo(groundD[0], groundD[1]);
    ctx.fill();
    gradient = ctx.createLinearGradient(0, topLeft[1], 0, bottomLeft[1]);
    gradient.addColorStop(0, '#F1D3A1');
    gradient.addColorStop(1, '#E2B97E');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(bottomLeft[0], bottomLeft[1]);
    ctx.lineTo(bottomRight[0], bottomRight[1]);
    ctx.lineTo(topRight[0], topRight[1]);
    ctx.lineTo(topLeft[0], topLeft[1]);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(160,110,60,.18)';
    ctx.lineWidth = 0.22;
    for (let i = 1; i < 9; i++) {
      const a = pointAtNow(CORNHOLE_BOARD.d0, -width + (i * width) / 4.5),
        b = pointAtNow(CORNHOLE_BOARD.d1, -width + (i * width) / 4.5);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    /* painted design: two diagonal stripes in the players' colours */
    const band = (d0, d1, col) => {
      const A = pointAtNow(d0, -width),
        B = pointAtNow(d0, width),
        C2 = pointAtNow(d1, width),
        E = pointAtNow(d1, -width);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.lineTo(C2[0], C2[1]);
      ctx.lineTo(E[0], E[1]);
      ctx.fill();
    };
    band(CORNHOLE_BOARD.d0 + 3, CORNHOLE_BOARD.d0 + 6.5, PLAYER_COLORS.p1);
    band(CORNHOLE_BOARD.d0 + 7.5, CORNHOLE_BOARD.d0 + 11, PLAYER_COLORS.p2);
    ctx.restore();
    ctx.strokeStyle = '#A8723C';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(bottomLeft[0], bottomLeft[1]);
    ctx.lineTo(bottomRight[0], bottomRight[1]);
    ctx.lineTo(topRight[0], topRight[1]);
    ctx.lineTo(topLeft[0], topLeft[1]);
    ctx.closePath();
    ctx.stroke();
    const h = pointAtNow(CORNHOLE_BOARD.hd, 0),
      holeRadius = CORNHOLE_BOARD.hr * h[2] * cornhole.L,
      hy = holeRadius * 0.62;
    gradient = ctx.createRadialGradient(h[0], h[1] - hy * 0.6, holeRadius * 0.1, h[0], h[1], holeRadius);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(1, '#2B1A0A');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(h[0], h[1], holeRadius, hy, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,.65)';
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.ellipse(h[0], h[1] + 0.15, holeRadius, hy, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  };
  /* a bag bought in the shop: its printed cloth on a stuffed bag, drawn once */
  const boughtBags = new Map();
  function boughtBag({ d, col }) {
    const key = d + col;
    if (boughtBags.has(key)) return boughtBags.get(key);
    const [cloth, bag] = [256, 288].map(size => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      return canvas;
    });
    GameItems.bagPaint(cloth.getContext('2d'), 256, 256, col, d);
    const ctx = bag.getContext('2d'),
      edge = new Path2D('M30 42Q144 8 258 42Q282 144 258 246Q144 280 30 246Q6 144 30 42Z');
    ctx.save();
    ctx.clip(edge);
    ctx.drawImage(cloth, 8, 8, 272, 272);
    const light = ctx.createRadialGradient(108, 96, 20, 144, 144, 185);
    light.addColorStop(0, 'rgba(255,255,255,.3)');
    light.addColorStop(0.5, 'rgba(255,255,255,0)');
    light.addColorStop(1, 'rgba(0,0,0,.36)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 288, 288);
    ctx.restore();
    ctx.strokeStyle = sh(col, -0.4);
    ctx.lineWidth = 7;
    ctx.stroke(edge);
    boughtBags.set(key, bag);
    return bag;
  }
  cornhole.bag = function (ctx, X, Y, r, p, rot, flat) {
    const col = PLAYER_COLORS[p],
      look = window.gameLook?.(p, 'corn'),
      T = look ? boughtBag(look) : window.tintedSprite && tintedSprite(flat ? 'corn2' : 'corn1', col);
    if (T) {
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(rot || 0);
      const w = r * 2.4,
        h = look ? w * (flat ? 0.62 : 0.86) : (w * T.height) / T.width;
      ctx.drawImage(T, -w / 2, -h / 2, w, h);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(X, Y);
    ctx.rotate(rot || 0);
    const halfHeight = flat ? r * 0.62 : r * 0.9;
    const gradient = ctx.createLinearGradient(0, -halfHeight, 0, halfHeight);
    gradient.addColorStop(0, sh(col, 0.28));
    gradient.addColorStop(1, sh(col, -0.25));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-r, -halfHeight * 0.7);
    ctx.quadraticCurveTo(0, -halfHeight * 1.1, r, -halfHeight * 0.7);
    ctx.quadraticCurveTo(r * 1.1, 0, r, halfHeight * 0.7);
    ctx.quadraticCurveTo(0, halfHeight * 1.1, -r, halfHeight * 0.7);
    ctx.quadraticCurveTo(-r * 1.1, 0, -r, -halfHeight * 0.7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)';
    ctx.lineWidth = Math.max(0.12, r * 0.07);
    ctx.setLineDash([r * 0.18, r * 0.14]);
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -halfHeight * 0.5);
    ctx.quadraticCurveTo(0, -halfHeight * 0.82, r * 0.78, -halfHeight * 0.5);
    ctx.quadraticCurveTo(r * 0.85, 0, r * 0.78, halfHeight * 0.5);
    ctx.quadraticCurveTo(0, halfHeight * 0.82, -r * 0.78, halfHeight * 0.5);
    ctx.quadraticCurveTo(-r * 0.85, 0, -r * 0.78, -halfHeight * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -halfHeight * 0.35, r * 0.35, halfHeight * 0.2, -0.3, 0, 7);
    ctx.fill();
    ctx.restore();
  };
  cornhole.draw = function (ctx, state, t) {
    const game = state.g,
      height = state.H;
    const transform = ctx.getTransform(),
      key = transform.a + '|' + height + '|' + PLAYER_COLORS.p1 + PLAYER_COLORS.p2 + '|' + (window.pictureVersion || 0);
    if (!CH2.bg || CH2.key !== key) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(100 * transform.a);
      canvas.height = Math.round(height * transform.d);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(transform.a, 0, 0, transform.d, 0, 0);
      this.bg(ctx, state);
      CH2.bg = canvas;
      CH2.key = key;
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(CH2.bg, 0, 0);
    ctx.restore();
    const bag = (d, x, p, hgt, res, spin) => {
      if (res === 'hole') return;
      const [X, Y, s] = this.P(state, d, x, hgt),
        r = 3.4 * s * cornhole.L * 0.62;
      const sh2 = this.P(state, d, x, 0);
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath();
      ctx.ellipse(sh2[0], sh2[1] + r * 0.25, r * 1.05, r * 0.38, 0, 0, 7);
      ctx.fill();
      this.bag(ctx, X, Y, r, p, spin || (((x * 7 + d) % 1) - 0.5) * 0.6, !hgt);
    };
    const play = state.play;
    const shown = game.bags.length ? game.bags : game.lastRd && state.keepRd !== game.lastRd.k ? game.lastRd.bags : [];
    for (const b of shown.slice().sort((a, b) => b.rest[0] - a.rest[0])) {
      if (play && b.k === play.bag.k) continue;
      const pu = play && b.pu && b.pu.by === play.bag.k ? b.pu : null;
      if (pu) {
        const PB = play.bag,
          fl = 0.62 + Math.min(1, PB.land[0] / 140) * 0.5,
          e = Math.max(
            0,
            Math.min(1, ((performance.now() - play.t0) / 1000 - fl - pu.t0) / Math.max(0.1, pu.t1 - pu.t0)),
          ),
          q = 1 - Math.pow(1 - e, 2),
          dd = pu.from[0] + (b.rest[0] - pu.from[0]) * q,
          xx = pu.from[1] + (b.rest[1] - pu.from[1]) * q;
        if (e > 0 && !pu._s) {
          pu._s = 1;
          playEffect('thup', { vol: 0.6 });
          bagBuzz('light');
        }
        if (!(b.res === 'hole' && e > 0.85)) bag(dd, xx, b.p, 0, '', (1 - e) * 0.4);
        if (e >= 1 && !pu._p) {
          pu._p = 1;
          const [X, Y] = this.P(state, b.rest[0], b.rest[1]);
          if (b.res === 'hole') {
            popText(state, 'KNOCKED IN! +3', X, Y - 10, '#FFD60A', true);
            playEffect('clunk');
            bagBuzz('win');
          } else if (b.res === 'ground') popText(state, 'KNOCKED OFF', X, Y - 10, '#fff');
        }
        continue;
      }
      bag(b.rest[0], b.rest[1], b.p, 0, b.res);
    }
    if (play) {
      const playedBag = play.bag,
        el = (performance.now() - play.t0) / 1000,
        fly = 0.62 + Math.min(1, playedBag.land[0] / 140) * 0.5,
        sl = playedBag.st
          ? Math.max(0.3, playedBag.st * 1.15)
          : playedBag.res === 'board' || playedBag.res === 'hole'
            ? 0.7
            : 0.35;
      let d,
        x,
        hgt = 0,
        spin = 0;
      if (el < fly) {
        const e = el / fly;
        d = 4 + (playedBag.land[0] - 4) * e;
        x = playedBag.land[1] * e;
        hgt = Math.sin(e * Math.PI) * (18 + playedBag.land[0] * 0.32);
        spin = e * 7.5;
      } else {
        const e = Math.min(1, (el - fly) / sl);
        d = playedBag.land[0] + (playedBag.rest[0] - playedBag.land[0]) * (1 - Math.pow(1 - e, 2));
        x = playedBag.land[1] + (playedBag.rest[1] - playedBag.land[1]) * e;
        if (!play.th) {
          play.th = 1;
          playEffect('thup');
          playEffect('thunk', { pitch: 0.55, vol: 0.45 });
          bagBuzz('light');
        }
        hgt = e < 0.18 ? Math.sin((e / 0.18) * Math.PI) * 1.6 : 0;
        d = playedBag.land[0] + (playedBag.rest[0] - playedBag.land[0]) * (1 - Math.pow(1 - e, 3));
        spin = 0.3 * (1 - e);
      }
      if (!(playedBag.res === 'hole' && el > fly + sl * 0.8)) bag(d, x, playedBag.p, hgt, '', spin);
      if (el > fly + sl && !play.done) {
        play.done = 1;
        const [X, Y] = this.P(state, playedBag.rest[0], playedBag.rest[1]);
        popText(
          state,
          playedBag.res === 'hole' ? 'CORNHOLE! +3' : playedBag.res === 'board' ? 'ON THE BOARD +1' : 'OFF',
          X,
          Y - 6,
          playedBag.res === 'hole' ? '#FFD60A' : '#fff',
          playedBag.res === 'hole',
        );
        if (playedBag.res === 'hole') {
          playEffect('clunk');
          bagBuzz('win');
        }
        if (game.lastRd && !game.bags.length && game.lastRd.k && game.lastRd.bags.some(bag => bag.k === playedBag.k)) {
          setTimeout(() => {
            state.keepRd = game.lastRd.k;
            const R = game.lastRd;
            popText(
              state,
              R.win ? `${R.win === me ? 'YOU' : nameOf(R.win).toUpperCase()} +${R.n}` : 'NO POINTS',
              50,
              height * 0.5,
              '#FFD60A',
              true,
            );
          }, 900);
        }
        setTimeout(() => {
          if (state.play === play) state.play = null;
        }, 1300);
      }
    } else if (game.lastRd && !game.bags.length && state.keepRd !== game.lastRd.k) {
      state.keepRd = game.lastRd.k;
    }
    /* your next bag waits at the bottom, like the ball in Cup Pong */
    const can = game.status === 'active' && game.turn === me && !play;
    if (can && !state.sw) {
      const bob = Math.sin(t / 300) * 0.8;
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath();
      ctx.ellipse(50, height * 0.84, 9, 2.2, 0, 0, 7);
      ctx.fill();
      this.bag(ctx, 50, height * 0.78 + bob, 8.6, me, -0.08);
    }
    /* bags left, in each player's colour */
    const left = p => 4 - game.bags.filter(bag => bag.p === p).length;
    [me, other(me)].forEach((p, i) => {
      for (let k = 0; k < left(p); k++) {
        ctx.globalAlpha = i ? 0.6 : 1;
        this.bag(ctx, i ? 95 - k * 5.6 : 5 + k * 5.6, height - 3.6, 2.2, p, 0, 1);
        ctx.globalAlpha = 1;
      }
    });
    if (state.sw && state.sw.length > 1 && cornhole.aimDraw(ctx, state, t)) {
    } else if (state.sw && state.sw.length > 1) {
      const a = state.sw[state.sw.length - 1];
      this.bag(ctx, a.x, a.y, 8.6, me, -0.08);
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      state.sw.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      ctx.stroke();
    }
    if (can && !state.sw && game.bags.length < 2) {
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.font = golfFont(3.2, 900);
      ctx.textAlign = 'center';
      ctx.fillText('Pull back and let go', 50, height * 0.68);
    }
  };
})();
/* pull back and let go, with an arc preview */
(() => {
  const cornhole = turnCanvasGames.cornhole,
    PULL = 26;
  const pullOf = state => {
    const w = state.sw;
    if (!w || w.length < 2) return null;
    const a = w[0],
      b = w[w.length - 1],
      dy = b.y - a.y,
      dx = b.x - a.x;
    if (dy < 3) return null;
    return { pow: Math.max(0.05, Math.min(1, dy / PULL)), aim: Math.max(-1, Math.min(1, -dx / 22)), a, b };
  };

  addStep(cornhole, 'up', (next, state) => {
    const pull = pullOf(state);
    if (!pull) {
      return next(state);
    }
    state.sw = null;
    if (pull.pow < 0.12) {
      playEffect('tok', { vol: 0.4 });
      return;
    }
    state.tossOut = { pow: pull.pow, aim: pull.aim };
    playEffect('whoosh', { vol: 0.45 });
    G.cornhole.act('cornhole-toss', null, state.g);
  });
  cornhole.aimDraw = function (ctx, state, t) {
    const pull = pullOf(state);
    if (!pull) return false;
    const height = state.H,
      { pow, aim, a, b } = pull;
    const land = 52 + pow * 84,
      lx = aim * 30;
    const onB = land >= CORNHOLE_BOARD.d0 && land <= CORNHOLE_BOARD.d1 && Math.abs(lx) <= CORNHOLE_BOARD.w;
    /* dotted arc from the bag to the landing spot */
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    const N = 16;
    for (let i = 1; i < N; i++) {
      const e = i / N,
        d = 4 + (land - 4) * e,
        x = lx * e,
        h = Math.sin(e * Math.PI) * (18 + land * 0.32),
        [X, Y] = this.P(state, d, x, h, 1);
      ctx.globalAlpha = 0.35 + 0.6 * (1 - e * 0.5);
      ctx.beginPath();
      ctx.arc(X, Y, Math.max(0.35, 0.9 * (1 - e * 0.6)), 0, 7);
      ctx.fill();
    }
    const [LX, LY, ls] = this.P(state, land, lx, 0, !onB);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = onB ? '#FFD60A' : 'rgba(255,255,255,.9)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(LX, LY, Math.max(1.6, 3.4 * ls * this.L), Math.max(0.6, 1.3 * ls * this.L), 0, 0, 7);
    ctx.stroke();
    ctx.restore();
    /* power meter + the bag pulled back under your finger */
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([1.2, 1]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const mx = 8,
      my = height * 0.55,
      mh = height * 0.22;
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath();
    ctx.roundRect(mx - 1.6, my, 3.2, mh, 1.6);
    ctx.fill();
    ctx.fillStyle = pow > 0.92 ? '#FF6B6B' : '#FFD60A';
    ctx.beginPath();
    ctx.roundRect(mx - 1.6, my + mh * (1 - pow), 3.2, mh * pow, 1.6);
    ctx.fill();
    ctx.restore();
    this.bag(ctx, b.x, b.y, 8.6, me, -0.08 + aim * 0.2);
    ctx.save();
    ctx.font = golfFont(3, 900);
    ctx.textAlign = 'center';
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#1E2233';
    ctx.fillStyle = '#fff';
    const tx = onB
      ? 'ON THE BOARD'
      : land < CORNHOLE_BOARD.d0
        ? 'Too short'
        : land > CORNHOLE_BOARD.d1
          ? 'TOO FAR'
          : 'OFF THE SIDE';
    ctx.strokeText(tx, 50, height * 0.62);
    ctx.fillText(tx, 50, height * 0.62);
    ctx.restore();
    return true;
  };
})();
RULES['cornhole'] = [
  'Most points wins',
  'Line up with the arrows, then hold and swipe up to toss. A longer, faster swipe goes farther.',
  'In the hole is 3, on the board is 1.',
  'You get 5 innings of 4 bags. A bag can push another one into the hole, or off the board.',
];
