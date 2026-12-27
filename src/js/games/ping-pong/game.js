/*
 * RETRO PING PONG (live). Court is 100 x 160 in p1's frame; p1 is at the bottom. The phone the ball
 * is heading toward decides hit or miss and sends the new ball.
 */
const PP = { W: 100, H: 160, PY: 148, PW: 22, PH: 3.2, BR: 2.2, V0: 62, UP: 1.06, VMAX: 150, WIN: 7 };
let PPS = null;
const ppFlip = () => me === 'p2';
function ppPath(id, p) {
  return 'live/' + id + '_' + p;
}
function ppSnd(k, pm) {
  if (GN_SND.muted) return;
  try {
    const A = window.__sfAC || (window.__sfAC = new (window.AudioContext || window.webkitAudioContext)()),
      t = A.currentTime,
      o = A.createOscillator(),
      g = A.createGain();
    o.type = 'square';
    const f = { hit: [880, 0.05], wall: [440, 0.04], miss: [160, 0.35], go: [660, 0.12] }[k] || [500, 0.05];
    o.frequency.setValueAtTime(f[0] * (pm || 1), t);
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + f[1]);
    o.connect(g).connect(A.destination);
    o.start(t);
    o.stop(t + f[1] + 0.02);
  } catch (e) {
    report(e);
  }
  try {
    navigator.vibrate && navigator.vibrate(k === 'miss' ? 60 : 12);
  } catch (e) {
    report(e);
  }
}
/* my paddle is at y=PY in my own view; in p1's frame p2's paddle is at H-PY */
const ppMyY = () => (me === 'p1' ? PP.PY : PP.H - PP.PY);
function ppMount(g) {
  const cv = document.getElementById('ppcv');
  if (!cv) return;
  const host = cv.parentElement,
    wrap = document.querySelector('.wrap'),
    stage = host.closest('.cpstage');
  const vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  const w = host.clientWidth || 360,
    h = Math.max(Math.round(w * 1.45), Math.round(vh - host.getBoundingClientRect().top)),
    dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  const live = !practice && !!store.db;
  if (!PPS || PPS.id !== g.id) {
    if (PPS && PPS.unsub)
      try {
        PPS.unsub();
      } catch (e) {
        report(e);
      }
    PPS = {
      id: g.id,
      live,
      mx: 50,
      ox: 50,
      otx: 50,
      ball: null,
      seq: 0,
      oseq: 0,
      taken: 0,
      otaken: 0,
      phase: 'lobby',
      goAt: 0,
      serveAt: 0,
      server: 'p1',
      ready: false,
      ohere: false,
      ot: 0,
      trail: [],
      fx: [],
      dirty: true,
      last: 0,
      ended: false,
      hits: 0,
      bot: { x: 50 },
    };
    if (live) {
      PPS.myDoc = store.db.doc(ppPath(g.id, me));
      try {
        PPS.unsub = store.db.doc(ppPath(g.id, other(me))).onSnapshot(
          s => {
            const d = s.exists ? s.data() : null;
            if (d) ppOnOpp(d);
          },
          () => {},
        );
      } catch (e) {
        report(e);
      }
      ppSend(true);
    }
    if (g.status === 'active' && !(g.pp && g.pp.in && g.pp.in[me])) upd(g, { pp: { in: { [me]: 1 } } });
  }
  PPS.cv = cv;
  PPS.k = w / PP.W;
  PPS.dpr = dpr;
  PPS.VH = h / PPS.k;
  if (!cv._pp) {
    cv._pp = 1;
    const mv = e => {
      const r = cv.getBoundingClientRect();
      let x = ((e.clientX - r.left) / r.width) * PP.W;
      if (ppFlip()) x = PP.W - x;
      const nx = Math.max(PP.PW / 2, Math.min(PP.W - PP.PW / 2, x)),
        tn = performance.now();
      if (PPS.mt) {
        const d = (tn - PPS.mt) / 1000;
        if (d > 0) PPS.pv = PPS.pv * 0.5 + (0.5 * (nx - PPS.mx)) / d;
      }
      PPS.mt = tn;
      PPS.mx = nx;
      PPS.dirty = true;
    };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      mv(e);
    });
    cv.addEventListener('pointermove', e => {
      if (e.buttons || e.pointerType === 'touch') mv(e);
    });
  }
  if (!PPS.loop) {
    PPS.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!document.getElementById('ppcv')) {
        PPS.loop = 0;
        if (PPS.unsub) {
          try {
            PPS.unsub();
          } catch (e) {
            report(e);
          }
          PPS.unsub = null;
        }
        return;
      }
      const dt = Math.min(0.04, (t - last) / 1000);
      last = t;
      ppStep(dt, t);
      ppDraw(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
function ppSend(force) {
  const S = PPS;
  if (!S || !S.myDoc) return;
  const n = performance.now();
  if (!force && (!S.dirty || n - S.last < 80)) return;
  S.last = n;
  S.dirty = false;
  S.myDoc.set({ x: +S.mx.toFixed(1), ev: S.ev || null, taken: S.taken, ready: 1, at: Date.now() }).catch(() => {});
}
function ppOnOpp(d) {
  const S = PPS;
  S.otx = d.x;
  if (!S.ohere) S.ox = d.x;
  S.ohere = true;
  S.ot = performance.now();
  if ((d.taken || 0) > S.otaken) {
    S.rally = 0;
    S.otaken = d.taken || 0;
    S.fx.push({ k: 'pt', t: performance.now(), who: me });
    S.ball = null;
    S.serveAt = performance.now() + 1700;
    S.server = other(me);
  }
  S.otaken = d.taken || 0;
  /* a new ball from them (a hit or a serve): it is now coming at me */
  if (d.ev && d.ev.s > S.oseq) {
    S.oseq = d.ev.s;
    S.ball = { x: d.ev.x, y: d.ev.y, vx: d.ev.vx, vy: d.ev.vy, mine: false };
    S.serveAt = 0;
    S.rally = (S.rally || 0) + 1;
    ppSnd('hit', Math.pow(2, Math.min(12, S.rally) / 12));
  }
}
/* I launch a ball (serve or hit): it heads away from me */
function ppLaunch(x, y, vx, vy) {
  const S = PPS;
  S.seq++;
  S.ev = { s: S.seq, x: +x.toFixed(2), y: +y.toFixed(2), vx: +vx.toFixed(2), vy: +vy.toFixed(2) };
  S.ball = { x, y, vx, vy, mine: true };
  S.dirty = true;
  ppSend(true);
}
function ppServe() {
  const S = PPS,
    dir = me === 'p1' ? -1 : 1,
    ang = (Math.random() - 0.5) * 0.7,
    v = PP.V0;
  ppLaunch(S.mx, ppMyY() + dir * 4, Math.sin(ang) * v, Math.cos(ang) * v * dir);
  ppSnd('go');
}
function ppStep(dt, T) {
  const S = PPS,
    g = cur();
  if (!S || !g || g.type !== 'pong') return;
  if (g.status === 'done') S.phase = 'over';
  else if (S.phase === 'lobby') {
    const both = S.live ? S.ohere && T - S.ot < 6000 : true;
    if (both) {
      S.phase = 'count';
      S.goAt = T + 3000;
    }
  } else if (S.phase === 'count' && T >= S.goAt) {
    S.phase = 'play';
    if (me === 'p1' || !S.live) S.serveAt = T + 300;
    S.server = 'p1';
  }
  S.ox += (S.otx - S.ox) * Math.min(1, dt * 14);
  if (!S.live && S.phase === 'play') ppBot(dt);
  if (S.phase === 'play' && S.serveAt && T >= S.serveAt && !S.ball) {
    S.serveAt = 0;
    if (S.server === me) ppServe();
    else if (!S.live) {
      ppBotServe();
    }
  }
  const b = S.ball;
  if (b && S.phase === 'play') {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < PP.BR) {
      b.x = PP.BR;
      b.vx = Math.abs(b.vx);
      ppSnd('wall');
      S.fx.push({ k: 'wall', t: T, x: b.x, y: b.y });
    }
    if (b.x > PP.W - PP.BR) {
      b.x = PP.W - PP.BR;
      b.vx = -Math.abs(b.vx);
      ppSnd('wall');
      S.fx.push({ k: 'wall', t: T, x: b.x, y: b.y });
    }
    S.trail.push([b.x, b.y, T]);
    if (S.trail.length > 12) S.trail.shift();
    const myY = ppMyY(),
      toMe = me === 'p1' ? b.vy > 0 : b.vy < 0,
      past = me === 'p1' ? b.y >= myY - PP.BR - PP.PH / 2 : b.y <= myY + PP.BR + PP.PH / 2;
    if (toMe && past && !b.missed) {
      if (Math.abs(b.x - S.mx) <= PP.PW / 2 + PP.BR) {
        const off = (b.x - S.mx) / (PP.PW / 2),
          sp = Math.min(PP.VMAX, Math.hypot(b.vx, b.vy) * PP.UP),
          pv = performance.now() - (S.mt || 0) < 120 ? Math.max(-1, Math.min(1, (S.pv || 0) / 120)) : 0,
          ang = Math.max(-1.1, Math.min(1.1, off * 1.0 + pv * 0.35)),
          dir = me === 'p1' ? -1 : 1;
        S.hits++;
        S.rally = (S.rally || 0) + 1;
        ppLaunch(b.x, myY + dir * (PP.PH / 2 + PP.BR + 0.2), Math.sin(ang) * sp, Math.cos(ang) * sp * dir);
        ppSnd('hit', Math.pow(2, Math.min(12, S.rally) / 12));
        S.fx.push({ k: 'hit', t: T, x: b.x, y: myY });
      } else b.missed = 1;
    }
    /* off my end: my point lost; I serve the next one */
    if (b.missed && (me === 'p1' ? b.y > PP.H + 6 : b.y < -6)) {
      S.ball = null;
      S.rally = 0;
      S.taken++;
      S.dirty = true;
      S.ev = null;
      ppSend(true);
      ppSnd('miss');
      S.fx.push({ k: 'pt', t: T, who: other(me), out: 1, x: b.x, y: me === 'p1' ? PP.H : 0 });
      if (S.taken >= PP.WIN && !S.ended) {
        S.ended = true;
        upd(g, { status: 'done', winner: other(me), pp: { score: { [me]: S.otaken, [other(me)]: S.taken } } });
      } else {
        S.server = me;
        S.serveAt = T + 1700;
      }
    }
    /* practice: the bot side */
    if (!S.live) {
      const oy = PP.H - ppMyY(),
        toO = me === 'p1' ? b.vy < 0 : b.vy > 0,
        pastO = me === 'p1' ? b.y <= oy + PP.BR + PP.PH / 2 : b.y >= oy - PP.BR - PP.PH / 2;
      if (toO && pastO && !b.missed && !b.omiss) {
        if (Math.abs(b.x - S.ox) <= PP.PW / 2 + PP.BR) {
          const off = (b.x - S.ox) / (PP.PW / 2),
            sp = Math.min(PP.VMAX, Math.hypot(b.vx, b.vy) * PP.UP),
            dir = me === 'p1' ? 1 : -1;
          b.vx = Math.sin(off) * sp;
          b.vy = Math.cos(off) * sp * dir;
          b.y = oy + dir * (PP.PH / 2 + PP.BR + 0.2);
          S.rally = (S.rally || 0) + 1;
          S.fx.push({ k: 'hit', t: T, x: b.x, y: oy });
          ppSnd('hit', Math.pow(2, Math.min(12, S.rally) / 12));
        } else b.omiss = 1;
      }
      if (b.omiss && (me === 'p1' ? b.y < -6 : b.y > PP.H + 6)) {
        S.ball = null;
        S.otaken++;
        S.rally = 0;
        ppSnd('miss');
        S.fx.push({ k: 'pt', t: T, who: me, out: 1, x: b.x, y: me === 'p1' ? 0 : PP.H });
        if (S.otaken >= PP.WIN && !S.ended) {
          S.ended = true;
          upd(g, { status: 'done', winner: me, pp: { score: { [me]: S.otaken, [other(me)]: S.taken } } });
        } else {
          S.server = other(me);
          S.serveAt = T + 1700;
        }
      }
    }
  }
  ppSend(false);
}
function ppBot(...args) {
  return throughSteps(ppBot, plainPpBot, args);
}
function plainPpBot(dt) {
  const S = PPS,
    b = S.ball;
  const goal = b ? b.x + (Math.random() - 0.5) * 6 : 50;
  S.otx += (goal - S.otx) * Math.min(1, dt * 4.2);
  S.otx = Math.max(PP.PW / 2, Math.min(PP.W - PP.PW / 2, S.otx));
}
function ppBotServe() {
  const S = PPS,
    dir = me === 'p1' ? 1 : -1,
    ang = (Math.random() - 0.5) * 0.7,
    oy = PP.H - ppMyY();
  S.ball = { x: S.ox, y: oy + dir * 4, vx: Math.sin(ang) * PP.V0, vy: Math.cos(ang) * PP.V0 * dir, mine: false };
  ppSnd('go');
}
function ppDraw(T) {
  const S = PPS,
    g = cur(),
    cv = S.cv;
  if (!cv || !g) return;
  const c = cv.getContext('2d'),
    k = S.k * S.dpr,
    VH = S.VH;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#000';
  c.fillRect(0, 0, cv.width, cv.height);
  /* court sits in the middle of the screen; scale so it fits */
  const sc = Math.min(1, (VH - 8) / PP.H),
    ox = (PP.W - PP.W * sc) / 2,
    oy = (VH - PP.H * sc) / 2;
  c.setTransform(k * sc, 0, 0, k * sc, ox * k, oy * k);
  const F = y => (ppFlip() ? PP.H - y : y),
    FX = x => (ppFlip() ? PP.W - x : x);
  /* scanlines + border + dotted net */
  c.fillStyle = '#000';
  c.fillRect(0, 0, PP.W, PP.H);
  c.fillStyle = '#fff';
  c.fillRect(0, 0, PP.W, 1.4);
  c.fillRect(0, PP.H - 1.4, PP.W, 1.4);
  c.fillStyle = 'rgba(255,255,255,.9)';
  for (let x = 1; x < PP.W; x += 5) c.fillRect(x, PP.H / 2 - 0.8, 2.4, 1.6);
  /* scores: big blocky digits on each half; mine at the bottom */
  const mineS = S.otaken,
    theirS = S.taken;
  const DG = {
    0: '111101101101111',
    1: '010110010010111',
    2: '111001111100111',
    3: '111001111001111',
    4: '101101111001001',
    5: '111100111001111',
    6: '111100111101111',
    7: '111001001001001',
    8: '111101111101111',
    9: '111101111001111',
  };
  const blk = (n, cx, cy, u) => {
    const ds = String(n).split('');
    const W = ds.length * 4 * u - u;
    ds.forEach((d, k) => {
      const m = DG[d];
      for (let i = 0; i < 15; i++)
        if (m[i] === '1')
          c.fillRect(cx - W / 2 + k * 4 * u + (i % 3) * u, cy - 2.5 * u + Math.floor(i / 3) * u, u + 0.12, u + 0.12);
    });
  };
  /* a point: that score blinks black on white */
  const point = S.fx.find(f => f.k === 'pt'),
    blink = Math.floor(T / 160) % 2 === 0;
  for (const [who, n, y] of [
    [other(me), theirS, PP.H * 0.25],
    [me, mineS, PP.H * 0.75],
  ]) {
    c.fillStyle = '#fff';
    if (point && point.who === who && blink) {
      c.fillRect(42, y - 11, 16, 22);
      c.fillStyle = '#000';
    }
    blk(n, 50, y, 3.4);
    c.fillStyle = '#fff';
    c.font = '900 4.2px ui-monospace,Menlo,monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(who === me ? 'YOU' : nameOf(who).toUpperCase().slice(0, 14), 50, y + 14.5);
    if (n === PP.WIN - 1 && g.status !== 'done' && (S.ball || blink)) {
      c.fillRect(33, y - 20.5, 34, 6.4);
      c.fillStyle = '#000';
      c.font = '900 4px ui-monospace,Menlo,monospace';
      c.fillText('GAME POINT', 50, y - 17.1);
    }
  }
  /* trail + ball */
  const hot = (S.rally || 0) >= 8,
    life = hot ? 340 : 200;
  c.fillStyle = '#fff';
  if (S.ball)
    for (const [x, y, t] of S.trail) {
      if (T - t > life) continue;
      c.globalAlpha = (1 - (T - t) / life) * (hot ? 0.5 : 0.28);
      c.fillRect(FX(x) - PP.BR * 0.8, F(y) - PP.BR * 0.8, PP.BR * 1.6, PP.BR * 1.6);
    }
  c.globalAlpha = 1;
  if (S.ball) {
    c.fillStyle = '#fff';
    c.fillRect(FX(S.ball.x) - PP.BR, F(S.ball.y) - PP.BR, PP.BR * 2, PP.BR * 2);
  }
  /* paddles in player colors with glow */
  const pad = (x, y, col) => {
    c.fillStyle = '#fff';
    c.fillRect(x - PP.PW / 2, y - PP.PH / 2, PP.PW, PP.PH);
  };
  pad(FX(S.mx), F(ppMyY()), PCOL[me]);
  pad(FX(S.ox), F(PP.H - ppMyY()), PCOL[other(me)]);
  for (const f of S.fx) {
    const e = (T - f.t) / 600;
    if (e > 1) continue;
    /* square sparks, like everything else here */
    if (f.k === 'hit' || f.k === 'wall' || f.out) {
      const n = f.out ? 16 : f.k === 'hit' ? 8 : 4;
      c.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + f.t,
          d = (4 + ((i * 37) % 11)) * Math.sqrt(e) * (f.out ? 2.4 : 1.1),
          z = (1.5 + (i % 3) * 0.5) * (1 - e);
        c.fillRect(FX(f.x) + Math.cos(a) * d - z / 2, F(f.y) + Math.sin(a) * d - z / 2, z, z);
      }
    }
  }
  S.fx = S.fx.filter(f => T - f.t < 1000);
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = 'rgba(0,0,0,.07)';
  for (let y = 0; y < VH; y += 0.75) c.fillRect(0, y, 100, 0.22);
  const mid = VH / 2,
    cap = (txt, y, f, solid) => {
      const size = f || 4;
      c.font = `900 ${size}px ui-monospace,Menlo,monospace`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const wide = c.measureText(txt).width + size;
      c.fillStyle = solid ? '#fff' : '#000';
      c.fillRect(50 - wide / 2, y - size * 0.8, wide, size * 1.6);
      c.fillStyle = solid ? '#000' : '#fff';
      c.fillText(txt, 50, y + size * 0.05);
    };
  if (S.phase === 'lobby') cap(`WAITING FOR ${nameOf(other(me)).toUpperCase()}`, mid, 4.6);
  else if (S.phase === 'count') {
    cap(String(Math.ceil((S.goAt - T) / 1000)), mid, 22);
    cap('DRAG ANYWHERE TO MOVE', mid + 24, 4.4);
  } else if (S.phase === 'play' && !S.ball && S.serveAt) {
    if (point) cap(point.who === me ? 'YOUR POINT!' : 'THEIR POINT', mid, 8, true);
    else cap(S.server === me ? 'YOUR SERVE' : 'THEIR SERVE', mid, 6);
  } else if (S.ball && S.rally >= 4) cap(`RALLY ${S.rally}`, mid, hot ? 6 : 5, hot);
  if (S.live && S.phase === 'play' && S.ot && T - S.ot > 5000)
    cap(`${nameOf(other(me)).toUpperCase()} LOST CONNECTION`, mid + 14, 3.6, true);
  if (g.status === 'done') {
    if (!S.res0) S.res0 = T;
    bwOverlay(c, VH - 40, {
      k: 'res',
      t: (T - S.res0) / 1000,
      w: g.winner === me ? 'win' : g.winner === 'tie' ? 'tie' : 'lose',
    });
  }
}
G.pong = {
  title: 'Ping Pong',
  blurb: 'Live! Classic paddles and a speeding ball. First to 7.',
  modal() {
    return `<h2>Retro Ping Pong</h2><p class="sub">A live game: open it together. Drag anywhere to slide your paddle. Hit the ball near the edge of the paddle to angle it. It speeds up every hit. First to ${PP.WIN} points wins.</p>${startRow('pong')}`;
  },
  async start() {
    await create(base('pong', { pp: { in: { [me]: 1 } } }));
  },
  myMove: g => g.status === 'active' && !(g.pp && g.pp.in && g.pp.in[me]),
  sub: g =>
    g.status !== 'active'
      ? 'Retro Ping Pong'
      : g.pp && g.pp.in && g.pp.in[other(me)] && !g.pp.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  view(g) {
    return `<div class="cpstage ppstage"><div class="cvwrap ppwrap" id="pphost"><canvas id="ppcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button>${g.status === 'done' ? `<div class="cpdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  after(g) {
    ppMount(g);
  },
  async act(a, t, g) {
    if (a === 'pong-start' || a === 'pong-again') return this.start();
  },
};
