/* KNOCKOUT (both aim all pucks in secret, then everything slides at once; knock them off the ice) */
const KO = { PR: 4.6, VMAX: 95, FR: 0.986, DT: 1 / 60, REVEAL: 1000 }; // REVEAL: both players' aims show this long before the crash
function koSim(pk, a1, a2, R) {
  const P = [];
  for (const p of ['p1', 'p2'])
    (pk[p] || []).forEach((q, i) => {
      if (q) {
        const a = (p === 'p1' ? a1 : a2) || [];
        const v = a[i] || [0, 0];
        P.push({ p, i, x: q[0], y: q[1], vx: v[0], vy: v[1], out: 0 });
      }
    });
  const frames = [];
  for (let s = 0; s < 480; s++) {
    for (const b of P)
      if (!b.out) {
        b.x += b.vx * KO.DT;
        b.y += b.vy * KO.DT;
        b.vx *= KO.FR;
        b.vy *= KO.FR;
      }
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const A = P[i],
          B = P[j];
        if (A.out || B.out) continue;
        const dx = B.x - A.x,
          dy = B.y - A.y,
          d = Math.hypot(dx, dy);
        if (d > 0 && d < KO.PR * 2) {
          const nx = dx / d,
            ny = dy / d,
            ov = KO.PR * 2 - d;
          A.x -= (nx * ov) / 2;
          A.y -= (ny * ov) / 2;
          B.x += (nx * ov) / 2;
          B.y += (ny * ov) / 2;
          const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
          if (rv < 0) {
            const imp = -rv * 0.95;
            A.vx -= imp * nx;
            A.vy -= imp * ny;
            B.vx += imp * nx;
            B.vy += imp * ny;
            if (!frames.hit) frames.hit = [];
            frames.hit.push(s);
          }
        }
      }
    for (const b of P)
      if (!b.out && Math.hypot(b.x - 50, b.y - 50) > R) {
        b.out = s + 1;
      }
    if (s % 2 === 0) frames.push(P.map(b => [b.x, b.y, b.out ? 1 : 0]));
    if (s > 30 && P.every(b => b.out || Math.hypot(b.vx, b.vy) < 1.5)) break;
  }
  const out = { p1: (pk.p1 || []).map(() => null), p2: (pk.p2 || []).map(() => null) };
  for (const b of P) out[b.p][b.i] = b.out ? null : [Math.round(b.x * 100) / 100, Math.round(b.y * 100) / 100];
  return { frames, order: P.map(b => [b.p, b.i]), out };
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
function koResolve(g) {
  if (!g.ap1 || !g.ap2 || g.status !== 'active') return null;
  const r = koSim(g.pk, g.ap1, g.ap2, g.R),
    left = p => r.out[p].filter(Boolean).length,
    nR = Math.max(26, g.R - 2.5);
  for (const p of ['p1', 'p2'])
    r.out[p] = r.out[p].map(q => {
      if (!q) return q;
      const dx = q[0] - 50,
        dy = q[1] - 50,
        d = Math.hypot(dx, dy),
        lim = nR - KO.PR * 0.6;
      return d > lim
        ? [Math.round((50 + (dx / d) * lim) * 100) / 100, Math.round((50 + (dy / d) * lim) * 100) / 100]
        : q;
    });
  const patch = {
    pk: r.out,
    ap1: null,
    ap2: null,
    rd: (g.rd || 1) + 1,
    R: nR,
    last: { k: Date.now(), pk: g.pk, a1: g.ap1, a2: g.ap2, R: g.R },
  };
  const l1 = left('p1'),
    l2 = left('p2');
  if (!l1 || !l2) {
    patch.status = 'done';
    patch.winner = !l1 && !l2 ? 'tie' : !l1 ? 'p2' : 'p1';
  } else if (patch.rd > 12) {
    patch.status = 'done';
    patch.winner = l1 > l2 ? 'p1' : l1 < l2 ? 'p2' : 'tie';
  }
  return patch;
}
G.knock = {
  title: 'Knockout',
  blurb: 'Aim all your penguins in secret, then crash! Last one on the ice wins.',
  async start() {
    await create(base('knock', koStart()));
  },
  myMove: g => g.status === 'active' && !g['a' + me],
  sub: g => {
    const l = p => (g.pk[p] || []).filter(Boolean).length;
    return `${nameOf('p1')} ${l('p1')} · ${nameOf('p2')} ${l('p2')} left`;
  },
  view(g) {
    const opp = other(me),
      mineIn = !!g['a' + me],
      theirsIn = !!g['a' + opp],
      can = g.status === 'active' && !mineIn;
    const cap = tcvCap(
      g,
      can ? 'Aim your penguins' : null,
      mineIn ? (theirsIn ? 'CRASH!' : 'Locked in · waiting...') : null,
    );
    const note =
      g.status === 'done'
        ? ''
        : can
          ? 'Pull each penguin back, then tap Go'
          : `Round ${g.rd}${theirsIn ? '' : ' · ' + esc(nameOf(opp)) + ' is aiming'}`;
    const foot = can
      ? `<div class="tkbar"><button class="btn tkgo" data-act="knock-go">Go!</button><button class="tkw" data-act="knock-clear">Reset aims</button></div>`
      : tcvFoot(g, 'knock');
    return tcvShell(g, 'Knockout', 'kosc', cap, note, can, g.status === 'active' && !theirsIn, foot);
  },
  after(g) {
    wgRmToast(g);
    tcvMount(g, TCVD.knock);
    const p = koResolve(g);
    if (p && !ui.g.koBusy) {
      const lateOK = me === 'p1' || (ui.g.koWait && Date.now() - ui.g.koWait > 2500);
      if (!ui.g.koWait) ui.g.koWait = Date.now();
      if (lateOK) {
        ui.g.koBusy = 1;
        store.update(g.id, p).finally(() => {
          ui.g.koBusy = 0;
          ui.g.koWait = 0;
        });
      } else setTimeout(() => render(), 2700);
    }
  },
  async act(a, t, g) {
    if (a === 'knock-start') return this.start();
    if (!g) return;
    if (a === 'knock-again') {
      await wgRematch(g, () => this.start());
      return;
    }
    if (g.status !== 'active' || g['a' + me]) return;
    const S = TCV.S;
    if (a === 'knock-clear') {
      if (S) S.aims = {};
      render();
      return;
    }
    if (a === 'knock-go') {
      const A = (S && S.aims) || {},
        arr = (g.pk[me] || []).map((q, i) =>
          A[i] ? [Math.round(A[i][0] * 100) / 100, Math.round(A[i][1] * 100) / 100] : [0, 0],
        );
      if (!Object.keys(A).length && !confirm2('knock')) return;
      try {
        gnFx('pop');
      } catch (e) {
        report(e);
      }
      const ng = { ...g, ['a' + me]: arr },
        p = koResolve(ng);
      if (S) S.aims = {};
      await upd(g, p ? { ...p, ['a' + me]: null } : { ['a' + me]: arr });
    }
  },
};
function confirm2(k) {
  const n = Date.now();
  if (ui.g.c2 && ui.g.c2.k === k && n - ui.g.c2.t < 2500) {
    ui.g.c2 = null;
    return true;
  }
  ui.g.c2 = { k, t: n };
  toast('No aims set. Tap Go again to stay put');
  return false;
}
TCVD.knock = {
  init(S, g) {
    S.aims = {};
    S.seenK = g.last ? g.last.k : 0;
  },
  sync(S, g) {
    if (g.last && g.last.k !== S.seenK) {
      S.seenK = g.last.k;
      const L = g.last,
        r = koSim(L.pk, L.a1, L.a2, L.R);
      S.play = { r, t0: performance.now() + KO.REVEAL, R: L.R, hits: 0, aims: L };
      S.aims = {};
    }
  },
  /* p2 sees the board flipped so their pucks are at the bottom */
  m(S, x, y) {
    const s = me === 'p2' ? -1 : 1;
    return [50 + (x - 50) * s, S.H * 0.47 + (y - 50) * s * IceFloe.TILT];
  },
  w(S, p) {
    const s = me === 'p2' ? -1 : 1;
    return { x: 50 + (p.x - 50) * s, y: 50 + ((p.y - S.H * 0.47) / IceFloe.TILT) * s };
  },
  down(S, p) {
    const g = S.g;
    if (!g || g.status !== 'active' || g['a' + me] || S.play) return;
    const q = this.w(S, p);
    let best = -1,
      bd = 9;
    (g.pk[me] || []).forEach((c, i) => {
      if (!c) return;
      const d = Math.hypot(c[0] - q.x, c[1] - q.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best < 0) {
      /* tap empty ice: aim the nearest unaimed puck */ return;
    }
    S.drag = { i: best, b: q };
  },
  move(S, p) {
    if (S.drag) S.drag.b = this.w(S, p);
  },
  up(S) {
    const D = S.drag;
    S.drag = null;
    if (!D) return;
    const c = S.g.pk[me][D.i],
      dx = c[0] - D.b.x,
      dy = c[1] - D.b.y,
      len = Math.hypot(dx, dy);
    if (len < 3) {
      delete S.aims[D.i];
      return;
    }
    const k = (Math.min(1, len / 28) * KO.VMAX) / len;
    S.aims[D.i] = [dx * k, dy * k];
    try {
      gnFx('tick');
    } catch (e) {
      report(e);
    }
  },
  draw(c, S, t) {
    const g = S.g,
      H = S.H,
      P = S.play;
    {
      const wg = c.createLinearGradient(0, 0, 0, H);
      wg.addColorStop(0, '#6CCBF2');
      wg.addColorStop(0.55, '#3AA6E0');
      wg.addColorStop(1, '#2786C8');
      c.fillStyle = wg;
      c.fillRect(-12, -12, 124, H + 24);
      IceFloe.ripples(c, 112, H + 12, t, 0.16);
      for (const [x, y, r, k] of [
        [9, 0.09, 6, 1],
        [90, 0.13, 7.5, 2],
        [94, 0.84, 6.5, 3],
        [7, 0.9, 7.5, 4],
        [30, 0.04, 3.4, 5],
        [66, 0.95, 4, 6],
      ])
        IceFloe.piece(c, 0, x + Math.sin(t / 3800 + k) * 1.2, H * y + Math.sin(t / 1300 + k) * 0.6, r);
    }
    const R = P ? P.R : g.R,
      ce = this.m(S, 50, 50);
    IceFloe.floe(c, 0, ce[0], ce[1], R, '#3AA6E0', t);
    if (S.br && !IceFloe.breakOff(c, 0, ce[0], ce[1], 1, S.br, performance.now())) S.br = null;
    const PI = window.GNART || {},
      pgImg = k => {
        TCVD.knock._im = TCVD.knock._im || {};
        let i = TCVD.knock._im[k];
        if (!i && PI[k]) {
          i = TCVD.knock._im[k] = new Image();
          i.src = PI[k];
        }
        return i && i.complete && i.naturalWidth ? i : null;
      };
    const puck = (x, y, p, alpha, sc, mo) => {
      const br = mo || { r: 0, k: 0.014 * Math.sin(t / 430 + x * 0.7 + y * 0.3), a: 0 };
      const im = pgImg(
        (() => {
          let kr = p === 'p1';
          try {
            const c = q => parseInt(PCOL[q].slice(1, 3), 16),
              a = c('p1'),
              b = c('p2');
            if (a !== b) kr = (p === 'p1') === a > b;
          } catch (e) {
            report(e);
          }
          return kr;
        })()
          ? 'pg_stand_p'
          : 'pg_stand_b',
      );
      if (im) {
        const [X, Y] = this.m(S, x, y),
          w = KO.PR * 2.9 * sc,
          h = (w * im.naturalHeight) / im.naturalWidth;
        c.globalAlpha = alpha;
        c.fillStyle = 'rgba(0,30,60,.25)';
        c.beginPath();
        c.ellipse(X, Y + KO.PR * 0.7 * sc, KO.PR * 1.05 * sc, KO.PR * 0.42 * sc, 0, 0, 7);
        c.fill();
        {
          const fy = Y + KO.PR * 0.8 * sc;
          c.save();
          c.translate(X, fy - (br.hop || 0));
          c.rotate(br.r);
          c.scale(1 + br.k * 0.8, 1 - br.k);
          c.drawImage(im, -w / 2, -h, w, h);
          c.restore();
        }
        c.globalAlpha = 1;
        return;
      }
      if (PI.pg_stand_p && t - (S.pgT = S.pgT || t) < 6000) {
        const [X, Y] = this.m(S, x, y);
        c.fillStyle = 'rgba(0,30,60,.18)';
        c.beginPath();
        c.ellipse(X, Y + KO.PR * 0.7 * sc, KO.PR * 1.05 * sc, KO.PR * 0.42 * sc, 0, 0, 7);
        c.fill();
        return;
      }
      const [X, Y] = this.m(S, x, y),
        col = PCOL[p];
      c.globalAlpha = alpha;
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.beginPath();
      c.ellipse(X, Y + 1.4, KO.PR * sc, KO.PR * 0.7 * sc, 0, 0, 7);
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.arc(X, Y, KO.PR * sc, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.arc(X, Y - 0.6 * sc, KO.PR * 0.62 * sc, 0, 7);
      c.fill();
      c.fillStyle = '#1E2233';
      c.beginPath();
      c.arc(X - 1.1 * sc, Y - 1.2 * sc, 0.5 * sc, 0, 7);
      c.arc(X + 1.1 * sc, Y - 1.2 * sc, 0.5 * sc, 0, 7);
      c.fill();
      c.fillStyle = '#FF9F1C';
      c.beginPath();
      c.moveTo(X - 0.8 * sc, Y - 0.2 * sc);
      c.lineTo(X + 0.8 * sc, Y - 0.2 * sc);
      c.lineTo(X, Y + 0.9 * sc);
      c.fill();
      c.globalAlpha = 1;
    };
    const tint = p => (this.pink(p) ? '#F2559A' : '#3D7BEA');
    const arrow = (q, v, col) => {
      const [X, Y] = this.m(S, q[0], q[1]),
        s = me === 'p2' ? -1 : 1,
        L = (Math.hypot(v[0], v[1]) / KO.VMAX) * 22,
        ang = Math.atan2(v[1] * s * IceFloe.TILT, v[0] * s);
      IceFloe.arrow(c, X, Y, ang, KO.PR + L, 0.95, col, KO.PR * 0.6);
    };
    if (window.__wkKoWater) __wkKoWater(c, S, t, puck);
    if (P) {
      const el = Math.max(0, (performance.now() - P.t0) / 1000),
        ff = el / (KO.DT * 2),
        fi = Math.floor(ff),
        F = P.r.frames,
        NF = F.length - 1,
        f = F[Math.min(NF, fi)],
        f2 = F[Math.min(NF, fi + 1)],
        fr = ff - fi,
        sg = me === 'p2' ? -1 : 1;
      const mot = k => {
        const V = j => {
          const a = F[Math.max(0, Math.min(NF, j - 1))][k],
            b = F[Math.max(0, Math.min(NF, j))][k];
          return a && b ? [(b[0] - a[0]) * sg, (b[1] - a[1]) * sg] : [0, 0];
        };
        let vx = 0;
        for (let j = 0; j < 4; j++) vx += V(fi - j)[0] / 4;
        let sq = 0;
        for (let j = 0; j < 9; j++) {
          const a = V(fi - j),
            b = V(fi - j - 1),
            d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (d > 0.35) {
            const age = j + fr;
            sq += Math.min(1, d / 1.6) * Math.exp(-age / 3.2) * Math.cos(age / 1.5);
            break;
          }
        }
        return { r: Math.max(-0.3, Math.min(0.3, vx * 0.2)), k: sq * 0.24, hop: 0 };
      };
      if (!P.sp) {
        P.sp = P.r.order.map((o, k) => {
          for (let j = 0; j <= NF; j++) {
            const q = F[j][k];
            if (q && q[2]) {
              const b = F[Math.max(0, j - 1)][k],
                dx = q[0] - 50,
                dy = q[1] - 50,
                D = Math.hypot(dx, dy) || 1,
                sp = Math.max(0.7, Math.min(1.7, Math.hypot(q[0] - b[0], q[1] - b[1])));
              return { o: j, x: q[0], y: q[1], vx: (dx / D) * sp, vy: (dy / D) * sp };
            }
          }
          return null;
        });
      }
      P.sp.forEach(z => {
        if (!z) return;
        const u = (ff - z.o - 8) / 34;
        if (u < 0 || u > 1) return;
        const [X, Y] = this.m(S, z.x + z.vx * 6.4, z.y + z.vy * 6.4);
        IceFloe.splash(c, X, Y + 3, KO.PR, u);
      });
      const hs = (F.hit || []).filter(s => s / 2 <= fi).length;
      if (hs > P.hits) {
        P.hits = hs;
        if (window.__wkKoHit) __wkKoHit(S, P, f, F[Math.max(0, Math.min(NF, fi) - 2)]);
        try {
          gnFx('clack', { vol: 0.7 });
        } catch (e) {
          report(e);
        }
      }
      P.r.order.forEach(([p, i], k) => {
        let q = f[k];
        if (!q) return;
        {
          const n = f2 && f2[k];
          if (n && fr > 0) q = [q[0] + (n[0] - q[0]) * fr, q[1] + (n[1] - q[1]) * fr, q[2]];
        }
        const mo = mot(k);
        const z = P.sp[k];
        if (z && ff >= z.o) {
          const a = ff - z.o,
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
      if (window.__wkKoTop) __wkKoTop(c, S, P, ff);
      if (performance.now() < P.t0) {
        const pop = 1 - Math.pow(1 - Math.min(1, (performance.now() - P.t0 + KO.REVEAL) / 400), 3);
        for (const [p, aims] of [
          ['p1', P.aims.a1],
          ['p2', P.aims.a2],
        ])
          (P.aims.pk[p] || []).forEach((q, i) => {
            const v = aims && aims[i];
            if (q && v && (v[0] || v[1])) arrow(q, [v[0] * pop, v[1] * pop], tint(p));
          });
      }
      if (fi >= F.length + 24) {
        S.play = null;
        if (P.R > g.R) S.br = { t: performance.now(), R0: P.R, R1: g.R };
        try {
          gnFx('swish', { vol: 0.5 });
        } catch (e) {
          report(e);
        }
      }
      return;
    }
    for (const p of ['p1', 'p2'])
      (g.pk[p] || []).forEach(q => {
        if (q) puck(q[0], q[1], p, 1, 1);
      });
    const mine = g['a' + me];
    (g.pk[me] || []).forEach((q, i) => {
      if (!q) return;
      const v = mine ? mine[i] : S.aims[i];
      if (v && (v[0] || v[1])) arrow(q, v, tint(me));
    });
    if (S.drag) {
      const q = g.pk[me][S.drag.i],
        dx = q[0] - S.drag.b.x,
        dy = q[1] - S.drag.b.y,
        len = Math.hypot(dx, dy);
      if (len > 2) {
        const k = (Math.min(1, len / 28) * KO.VMAX) / len;
        arrow(q, [dx * k, dy * k], tint(me));
      }
    }
    if (g.status === 'active' && !g['a' + me] && !Object.keys(S.aims).length && !S.drag) {
      c.font = mgFont(3.6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const y4 = H * 0.47,
        w4 = c.measureText('Pull back, then let go').width + 8;
      c.fillStyle = 'rgba(42,45,58,.88)';
      c.beginPath();
      c.roundRect(50 - w4 / 2, y4 - 4, w4, 8, 4);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText('Pull back, then let go', 50, y4 + 0.2);
      const q4 = (g.pk[me] || []).find(Boolean);
      if (q4) {
        const z4 = (performance.now() % 1900) / 1900,
          k4 = Math.min(1, z4 / 0.6),
          s4 = me === 'p2' ? -1 : 1,
          [X4, Y4] = this.m(S, q4[0], q4[1]);
        c.save();
        c.globalAlpha = z4 > 0.8 ? (1 - z4) / 0.2 : 1;
        arrow(q4, [0, -s4 * KO.VMAX * 0.6 * k4], tint(me));
        c.fillStyle = 'rgba(255,255,255,.95)';
        c.strokeStyle = '#2A2D3A';
        c.lineWidth = 0.8;
        c.beginPath();
        c.arc(X4, Y4 + 13 * k4, 2.6, 0, 7);
        c.fill();
        c.stroke();
        c.restore();
      }
    }
  },
};

document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act=new]');
    if (!b || b.dataset.k !== 'knock') return;
    const K = TCVD.knock,
      A = window.GNART || {};
    K._im = K._im || {};
    for (const k of ['pg_stand_p', 'pg_stand_b'])
      if (!K._im[k] && A[k]) {
        (K._im[k] = new Image()).src = A[k];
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
