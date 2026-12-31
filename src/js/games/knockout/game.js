/* KNOCKOUT (both aim all pucks in secret, then everything slides at once; knock them off the ice) */
const KO = { PR: 4.6, VMAX: 95, FR: 0.986, DT: 1 / 60, REVEAL: 1000 }; // REVEAL: both players' aims show this long before the crash
function koSim(pk, a1, a2, R) {
  const pucks = [];
  for (const seat of ['p1', 'p2'])
    (pk[seat] || []).forEach((q, i) => {
      if (q) {
        const a = (seat === 'p1' ? a1 : a2) || [];
        const v = a[i] || [0, 0];
        pucks.push({ p: seat, i, x: q[0], y: q[1], vx: v[0], vy: v[1], out: 0 });
      }
    });
  const frames = [];
  for (let step = 0; step < 480; step++) {
    for (const puck of pucks)
      if (!puck.out) {
        puck.x += puck.vx * KO.DT;
        puck.y += puck.vy * KO.DT;
        puck.vx *= KO.FR;
        puck.vy *= KO.FR;
      }
    for (let i = 0; i < pucks.length; i++)
      for (let j = i + 1; j < pucks.length; j++) {
        const puck = pucks[i],
          B = pucks[j];
        if (puck.out || B.out) continue;
        const dx = B.x - puck.x,
          dy = B.y - puck.y,
          distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < KO.PR * 2) {
          const nx = dx / distance,
            ny = dy / distance,
            ov = KO.PR * 2 - distance;
          puck.x -= (nx * ov) / 2;
          puck.y -= (ny * ov) / 2;
          B.x += (nx * ov) / 2;
          B.y += (ny * ov) / 2;
          const rv = (B.vx - puck.vx) * nx + (B.vy - puck.vy) * ny;
          if (rv < 0) {
            const imp = -rv * 0.95;
            puck.vx -= imp * nx;
            puck.vy -= imp * ny;
            B.vx += imp * nx;
            B.vy += imp * ny;
            if (!frames.hit) frames.hit = [];
            frames.hit.push(step);
          }
        }
      }
    for (const puck of pucks)
      if (!puck.out && Math.hypot(puck.x - 50, puck.y - 50) > R) {
        puck.out = step + 1;
      }
    if (step % 2 === 0) frames.push(pucks.map(puck => [puck.x, puck.y, puck.out ? 1 : 0]));
    if (step > 30 && pucks.every(puck => puck.out || Math.hypot(puck.vx, puck.vy) < 1.5)) break;
  }
  const out = { p1: (pk.p1 || []).map(() => null), p2: (pk.p2 || []).map(() => null) };
  for (const puck of pucks)
    out[puck.p][puck.i] = puck.out ? null : [Math.round(puck.x * 100) / 100, Math.round(puck.y * 100) / 100];
  return { frames, order: pucks.map(puck => [puck.p, puck.i]), out };
}
function koStart() {
  return {
    pk: {
      p1: [
        [32, 80],
        [50, 84],
        [68, 80],
      ],
      p2: [
        [32, 20],
        [50, 16],
        [68, 20],
      ],
    },
    R: 44,
    rd: 1,
    ap1: null,
    ap2: null,
    last: null,
  };
}
function koResolve(game) {
  if (!game.ap1 || !game.ap2 || game.status !== 'active') return null;
  const r = koSim(game.pk, game.ap1, game.ap2, game.R),
    left = p => r.out[p].filter(Boolean).length,
    nR = Math.max(26, game.R - 2.5);
  for (const seat of ['p1', 'p2'])
    r.out[seat] = r.out[seat].map(q => {
      if (!q) return q;
      const dx = q[0] - 50,
        dy = q[1] - 50,
        distance = Math.hypot(dx, dy),
        lim = nR - KO.PR * 0.6;
      return distance > lim
        ? [Math.round((50 + (dx / distance) * lim) * 100) / 100, Math.round((50 + (dy / distance) * lim) * 100) / 100]
        : q;
    });
  const patch = {
    pk: r.out,
    ap1: null,
    ap2: null,
    rd: (game.rd || 1) + 1,
    R: nR,
    last: { k: Date.now(), pk: game.pk, a1: game.ap1, a2: game.ap2, R: game.R },
  };
  const leftNow = left('p1'),
    l2 = left('p2');
  if (!leftNow || !l2) {
    patch.status = 'done';
    patch.winner = !leftNow && !l2 ? 'tie' : !leftNow ? 'p2' : 'p1';
  } else if (patch.rd > 12) {
    patch.status = 'done';
    patch.winner = leftNow > l2 ? 'p1' : leftNow < l2 ? 'p2' : 'tie';
  }
  return patch;
}
G.knock = {
  title: 'Knockout',
  blurb: 'Aim all your penguins in secret, then crash! Last one on the ice wins.',
  async start() {
    await create(base('knock', koStart()));
  },
  myMove: game => game.status === 'active' && !game['a' + me],
  sub: game => {
    const l = p => (game.pk[p] || []).filter(Boolean).length;
    return `${nameOf('p1')} ${l('p1')} · ${nameOf('p2')} ${l('p2')} left`;
  },
  view(game) {
    const opp = other(me),
      mineIn = !!game['a' + me],
      theirsIn = !!game['a' + opp],
      can = game.status === 'active' && !mineIn;
    const cap = turnCanvasCaption(
      game,
      can ? 'Aim your penguins' : null,
      mineIn ? (theirsIn ? 'CRASH!' : 'Locked in · waiting...') : null,
    );
    const note =
      game.status === 'done'
        ? ''
        : can
          ? 'Pull each penguin back, then tap Go'
          : `Round ${game.rd}${theirsIn ? '' : ' · ' + esc(nameOf(opp)) + ' is aiming'}`;
    const foot = can
      ? `<div class="tkbar"><button class="btn tkgo" data-act="knock-go">Go!</button><button class="tkw" data-act="knock-clear">Reset aims</button></div>`
      : turnCanvasFoot(game, 'knock');
    return turnCanvasHtml(game, 'Knockout', 'kosc', cap, note, can, game.status === 'active' && !theirsIn, foot);
  },
  after(game) {
    showRematchToast(game);
    mountTurnCanvas(game, turnCanvasGames.knock);
    const p = koResolve(game);
    if (p && !ui.g.koBusy) {
      const lateOK = me === 'p1' || (ui.g.koWait && Date.now() - ui.g.koWait > 2500);
      if (!ui.g.koWait) ui.g.koWait = Date.now();
      if (lateOK) {
        ui.g.koBusy = 1;
        store.update(game.id, p).finally(() => {
          ui.g.koBusy = 0;
          ui.g.koWait = 0;
        });
      } else setTimeout(() => render(), 2700);
    }
  },
  async act(a, t, game) {
    if (a === 'knock-start') return this.start();
    if (!game) return;
    if (a === 'knock-again') {
      await startRematch(game, () => this.start());
      return;
    }
    if (game.status !== 'active' || game['a' + me]) return;
    const state = turnCanvas.S;
    if (a === 'knock-clear') {
      if (state) state.aims = {};
      render();
      return;
    }
    if (a === 'knock-go') {
      const aims = (state && state.aims) || {},
        arr = (game.pk[me] || []).map((q, i) =>
          aims[i] ? [Math.round(aims[i][0] * 100) / 100, Math.round(aims[i][1] * 100) / 100] : [0, 0],
        );
      if (!Object.keys(aims).length && !confirmedTwice('knock')) return;
      playEffect('pop');
      const ng = { ...game, ['a' + me]: arr },
        p = koResolve(ng);
      if (state) state.aims = {};
      await upd(game, p ? { ...p, ['a' + me]: null } : { ['a' + me]: arr });
    }
  },
};
function confirmedTwice(k) {
  const now = Date.now();
  if (ui.g.c2 && ui.g.c2.k === k && now - ui.g.c2.t < 2500) {
    ui.g.c2 = null;
    return true;
  }
  ui.g.c2 = { k, t: now };
  // the button itself asks, so no message covers the ice or the sign above it
  const button = document.querySelector('.tkgo');
  if (button) {
    button.textContent = 'Stay put? Tap again';
    setTimeout(() => button.isConnected && (button.textContent = 'Go!'), 2500);
  }
  return false;
}
turnCanvasGames.knock = {
  init(state, game) {
    state.aims = {};
    state.seenK = game.last ? game.last.k : 0;
  },
  sync(state, game) {
    if (game.last && game.last.k !== state.seenK) {
      state.seenK = game.last.k;
      const last = game.last,
        r = koSim(last.pk, last.a1, last.a2, last.R);
      state.play = { r, t0: performance.now() + KO.REVEAL, R: last.R, hits: 0, aims: last };
      state.aims = {};
    }
  },
  /* p2 sees the board flipped so their pucks are at the bottom */
  m(state, x, y) {
    const s = me === 'p2' ? -1 : 1;
    return [50 + (x - 50) * s, state.H * 0.47 + (y - 50) * s * IceFloe.TILT];
  },
  w(state, p) {
    const s = me === 'p2' ? -1 : 1;
    return { x: 50 + (p.x - 50) * s, y: 50 + ((p.y - state.H * 0.47) / IceFloe.TILT) * s };
  },
  down(state, p) {
    const game = state.g;
    if (!game || game.status !== 'active' || game['a' + me] || state.play) return;
    const q = this.w(state, p);
    let best = -1,
      bd = 9;
    (game.pk[me] || []).forEach((c, i) => {
      if (!c) return;
      const distance = Math.hypot(c[0] - q.x, c[1] - q.y);
      if (distance < bd) {
        bd = distance;
        best = i;
      }
    });
    if (best < 0) {
      // tap empty ice: aim the nearest unaimed puck
      return;
    }
    state.drag = { i: best, b: q };
  },
  move(state, p) {
    if (state.drag) state.drag.b = this.w(state, p);
  },
  up(state) {
    const drag = state.drag;
    state.drag = null;
    if (!drag) return;
    const c = state.g.pk[me][drag.i],
      dx = c[0] - drag.b.x,
      dy = c[1] - drag.b.y,
      len = Math.hypot(dx, dy);
    if (len < 3) {
      delete state.aims[drag.i];
      return;
    }
    const k = (Math.min(1, len / 28) * KO.VMAX) / len;
    state.aims[drag.i] = [dx * k, dy * k];
    playEffect('tick');
  },
  draw(ctx, state, t) {
    const game = state.g,
      height = state.H,
      play = state.play;
    {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#6CCBF2');
      gradient.addColorStop(0.55, '#3AA6E0');
      gradient.addColorStop(1, '#2786C8');
      ctx.fillStyle = gradient;
      ctx.fillRect(-12, -12, 124, height + 24);
      IceFloe.ripples(ctx, 112, height + 12, t, 0.16);
      for (const [x, y, r, k] of [
        [9, 0.09, 6, 1],
        [90, 0.13, 7.5, 2],
        [94, 0.84, 6.5, 3],
        [7, 0.9, 7.5, 4],
        [30, 0.04, 3.4, 5],
        [66, 0.95, 4, 6],
      ])
        IceFloe.piece(ctx, 0, x + Math.sin(t / 3800 + k) * 1.2, height * y + Math.sin(t / 1300 + k) * 0.6, r);
    }
    const R = play ? play.R : game.R,
      ce = this.m(state, 50, 50);
    IceFloe.floe(ctx, 0, ce[0], ce[1], R, '#3AA6E0', t);
    if (state.br && !IceFloe.breakOff(ctx, 0, ce[0], ce[1], 1, state.br, performance.now())) state.br = null;
    const gameArt = window.GameArt || {},
      knockoutPicture = k => {
        turnCanvasGames.knock._im = turnCanvasGames.knock._im || {};
        let i = turnCanvasGames.knock._im[k];
        if (!i && gameArt[k]) {
          i = turnCanvasGames.knock._im[k] = new Image();
          i.src = gameArt[k];
        }
        return i && i.complete && i.naturalWidth ? i : null;
      };
    const puck = (x, y, seat, alpha, puckScale, mo) => {
      const br = mo || { r: 0, k: 0.014 * Math.sin(t / 430 + x * 0.7 + y * 0.3), a: 0 };
      const im = knockoutPicture(
        (() => {
          let kr = seat === 'p1';
          attempt(() => {
            const c = q => parseInt(PLAYER_COLORS[q].slice(1, 3), 16),
              a = c('p1'),
              b = c('p2');
            if (a !== b) kr = (seat === 'p1') === a > b;
          });
          return kr;
        })()
          ? 'pg_stand_p'
          : 'pg_stand_b',
      );
      if (im) {
        const [screenX, screenY] = this.m(state, x, y),
          w = KO.PR * 2.9 * puckScale,
          h = (w * im.naturalHeight) / im.naturalWidth;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(0,30,60,.25)';
        ctx.beginPath();
        ctx.ellipse(
          screenX,
          screenY + KO.PR * 0.7 * puckScale,
          KO.PR * 1.05 * puckScale,
          KO.PR * 0.42 * puckScale,
          0,
          0,
          7,
        );
        ctx.fill();
        {
          const fy = screenY + KO.PR * 0.8 * puckScale;
          ctx.save();
          ctx.translate(screenX, fy - (br.hop || 0));
          ctx.rotate(br.r);
          ctx.scale(1 + br.k * 0.8, 1 - br.k);
          ctx.drawImage(im, -w / 2, -h, w, h);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
        return;
      }
      if (gameArt.pg_stand_p && t - (state.pgT = state.pgT || t) < 6000) {
        const [screenX, screenY] = this.m(state, x, y);
        ctx.fillStyle = 'rgba(0,30,60,.18)';
        ctx.beginPath();
        ctx.ellipse(
          screenX,
          screenY + KO.PR * 0.7 * puckScale,
          KO.PR * 1.05 * puckScale,
          KO.PR * 0.42 * puckScale,
          0,
          0,
          7,
        );
        ctx.fill();
        return;
      }
      const [screenX, screenY] = this.m(state, x, y),
        col = PLAYER_COLORS[seat];
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath();
      ctx.ellipse(screenX, screenY + 1.4, KO.PR * puckScale, KO.PR * 0.7 * puckScale, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(screenX, screenY, KO.PR * puckScale, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      ctx.arc(screenX, screenY - 0.6 * puckScale, KO.PR * 0.62 * puckScale, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#1E2233';
      ctx.beginPath();
      ctx.arc(screenX - 1.1 * puckScale, screenY - 1.2 * puckScale, 0.5 * puckScale, 0, 7);
      ctx.arc(screenX + 1.1 * puckScale, screenY - 1.2 * puckScale, 0.5 * puckScale, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath();
      ctx.moveTo(screenX - 0.8 * puckScale, screenY - 0.2 * puckScale);
      ctx.lineTo(screenX + 0.8 * puckScale, screenY - 0.2 * puckScale);
      ctx.lineTo(screenX, screenY + 0.9 * puckScale);
      ctx.fill();
      ctx.globalAlpha = 1;
    };
    const tint = p => (this.pink(p) ? '#F2559A' : '#3D7BEA');
    const arrow = (q, v, col) => {
      const [X, Y] = this.m(state, q[0], q[1]),
        s = me === 'p2' ? -1 : 1,
        distance = (Math.hypot(v[0], v[1]) / KO.VMAX) * 22,
        ang = Math.atan2(v[1] * s * IceFloe.TILT, v[0] * s);
      IceFloe.arrow(ctx, X, Y, ang, KO.PR + distance, 0.95, col, KO.PR * 0.6);
    };
    if (window.knockoutWater) knockoutWater(ctx, state, t, puck);
    if (play) {
      const el = Math.max(0, (performance.now() - play.t0) / 1000),
        framePosition = el / (KO.DT * 2),
        frameIndex = Math.floor(framePosition),
        frames = play.r.frames,
        lastFrame = frames.length - 1,
        frame = frames[Math.min(lastFrame, frameIndex)],
        f2 = frames[Math.min(lastFrame, frameIndex + 1)],
        fr = framePosition - frameIndex,
        sg = me === 'p2' ? -1 : 1;
      const mot = k => {
        const V = j => {
          const a = frames[Math.max(0, Math.min(lastFrame, j - 1))][k],
            b = frames[Math.max(0, Math.min(lastFrame, j))][k];
          return a && b ? [(b[0] - a[0]) * sg, (b[1] - a[1]) * sg] : [0, 0];
        };
        let vx = 0;
        for (let j = 0; j < 4; j++) vx += V(frameIndex - j)[0] / 4;
        let sq = 0;
        for (let j = 0; j < 9; j++) {
          const a = V(frameIndex - j),
            b = V(frameIndex - j - 1),
            distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (distance > 0.35) {
            const age = j + fr;
            sq += Math.min(1, distance / 1.6) * Math.exp(-age / 3.2) * Math.cos(age / 1.5);
            break;
          }
        }
        return { r: Math.max(-0.3, Math.min(0.3, vx * 0.2)), k: sq * 0.24, hop: 0 };
      };
      if (!play.sp) {
        play.sp = play.r.order.map((o, k) => {
          for (let j = 0; j <= lastFrame; j++) {
            const q = frames[j][k];
            if (q && q[2]) {
              const b = frames[Math.max(0, j - 1)][k],
                dx = q[0] - 50,
                dy = q[1] - 50,
                distance = Math.hypot(dx, dy) || 1,
                speed = Math.max(0.7, Math.min(1.7, Math.hypot(q[0] - b[0], q[1] - b[1])));
              return { o: j, x: q[0], y: q[1], vx: (dx / distance) * speed, vy: (dy / distance) * speed };
            }
          }
          return null;
        });
      }
      play.sp.forEach(z => {
        if (!z) return;
        const u = (framePosition - z.o - 8) / 34;
        if (u < 0 || u > 1) return;
        const [X, Y] = this.m(state, z.x + z.vx * 6.4, z.y + z.vy * 6.4);
        IceFloe.splash(ctx, X, Y + 3, KO.PR, u);
      });
      const count = (frames.hit || []).filter(s => s / 2 <= frameIndex).length;
      if (count > play.hits) {
        play.hits = count;
        if (window.knockoutCrash)
          knockoutCrash(state, play, frame, frames[Math.max(0, Math.min(lastFrame, frameIndex) - 2)]);
        playEffect('clack', { vol: 0.7 });
      }
      play.r.order.forEach(([p, i], k) => {
        let q = frame[k];
        if (!q) return;
        {
          const n = f2 && f2[k];
          if (n && fr > 0) q = [q[0] + (n[0] - q[0]) * fr, q[1] + (n[1] - q[1]) * fr, q[2]];
        }
        const mo = mot(k);
        const z = play.sp[k];
        if (z && framePosition >= z.o) {
          const a = framePosition - z.o,
            u = a / 12;
          if (u < 1) {
            const go = a * (1 - u * 0.35),
              w = Math.max(0, (u - 0.3) / 0.7),
              dir = z.vx * sg < 0 ? -1 : 1;
            puck(z.x + z.vx * go * 0.75, z.y + z.vy * go * 0.75, p, 1 - w * w, 1 - w * 0.62, {
              r: dir * (0.25 + u * 1.15),
              k: 0,
              hop: Math.sin(Math.min(1, u * 1.5) * Math.PI) * 2.2,
            });
          }
        } else puck(q[0], q[1], p, 1, 1, mo);
      });
      if (window.knockoutTopLayer) knockoutTopLayer(ctx, state, play, framePosition);
      if (performance.now() < play.t0) {
        const pop = 1 - Math.pow(1 - Math.min(1, (performance.now() - play.t0 + KO.REVEAL) / 400), 3);
        for (const [p, aims] of [
          ['p1', play.aims.a1],
          ['p2', play.aims.a2],
        ])
          (play.aims.pk[p] || []).forEach((q, i) => {
            const aim = aims && aims[i];
            if (q && aim && (aim[0] || aim[1])) arrow(q, [aim[0] * pop, aim[1] * pop], tint(p));
          });
      }
      if (frameIndex >= frames.length + 24) {
        state.play = null;
        if (play.R > game.R) state.br = { t: performance.now(), R0: play.R, R1: game.R };
        playEffect('swish', { vol: 0.5 });
      }
      return;
    }
    for (const seat of ['p1', 'p2'])
      (game.pk[seat] || []).forEach(q => {
        if (q) puck(q[0], q[1], seat, 1, 1);
      });
    const mine = game['a' + me];
    (game.pk[me] || []).forEach((q, i) => {
      if (!q) return;
      const v = mine ? mine[i] : state.aims[i];
      if (v && (v[0] || v[1])) arrow(q, v, tint(me));
    });
    if (state.drag) {
      const q = game.pk[me][state.drag.i],
        dx = q[0] - state.drag.b.x,
        dy = q[1] - state.drag.b.y,
        len = Math.hypot(dx, dy);
      if (len > 2) {
        const k = (Math.min(1, len / 28) * KO.VMAX) / len;
        arrow(q, [dx * k, dy * k], tint(me));
      }
    }
    if (game.status === 'active' && !game['a' + me] && !Object.keys(state.aims).length && !state.drag) {
      ctx.font = golfFont(3.6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const y4 = height * 0.47,
        w4 = ctx.measureText('Pull back, then let go').width + 8;
      ctx.fillStyle = 'rgba(42,45,58,.88)';
      ctx.beginPath();
      ctx.roundRect(50 - w4 / 2, y4 - 4, w4, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('Pull back, then let go', 50, y4 + 0.2);
      const q4 = (game.pk[me] || []).find(Boolean);
      if (q4) {
        const z4 = (performance.now() % 1900) / 1900,
          k4 = Math.min(1, z4 / 0.6),
          s4 = me === 'p2' ? -1 : 1,
          [X4, Y4] = this.m(state, q4[0], q4[1]);
        ctx.save();
        ctx.globalAlpha = z4 > 0.8 ? (1 - z4) / 0.2 : 1;
        arrow(q4, [0, -s4 * KO.VMAX * 0.6 * k4], tint(me));
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.strokeStyle = '#2A2D3A';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(X4, Y4 + 13 * k4, 2.6, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  },
};

document.addEventListener(
  'click',
  event => {
    const button = event.target.closest && event.target.closest('[data-act=new]');
    if (!button || button.dataset.k !== 'knock') return;
    const knock = turnCanvasGames.knock,
      gameArt = window.GameArt || {};
    knock._im = knock._im || {};
    for (const k of ['pg_stand_p', 'pg_stand_b'])
      if (!knock._im[k] && gameArt[k]) {
        (knock._im[k] = new Image()).src = gameArt[k];
      }
  },
  true,
);
RULES['knock'] = [
  'Last penguins on the ice win',
  'Drag back from each of your penguins to aim it, then tap Go.',
  "You both aim in secret. When you're both in, everything slides at once.",
  'Penguins that slide off the ice are out. The ice shrinks every round.',
  "If the last penguins fall at the same time, it's a tie.",
];
