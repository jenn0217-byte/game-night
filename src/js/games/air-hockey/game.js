/*
 * AIR HOCKEY (live) v2, rework. Table 100 x 160 in p1's frame (p1 at the bottom). The phone whose
 * half the puck is in runs it and sends it. HUD bands with faces + scores, cached table art, swept
 * mallet hits, predicted hits on the other half with smooth correction, latency look-ahead on
 * hand-off, goal celebration (flash, burst, GOAL! pop, canvas shake, score pop, faces react),
 * countdown with beeps, own synth, puck trail + hit sparks + mallet squash, smarter practice bot,
 * final-goal beat held before the result card, score survives a reload.
 */
const AH = { W: 100, H: 160, MR: 7.2, PR: 4.4, GW: 34, WIN: 7, FR: 0.9935, VMAX: 210 };
let AHS = null;
const ahFlip = () => (me === 'p1' ? false : true);
const ahMine = y => (me === 'p1' ? y >= AH.H / 2 : y < AH.H / 2);
const ahEase = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const ahBack = u => {
  u = Math.max(0, Math.min(1, u));
  const c1 = 1.70158,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
function ahLayout(S) {
  /* units: 1 = canvas width / 100. Bands above and below the table hold the score HUD */
  const VH = S.VH,
    band = Math.max(15.5, Math.min(19, (VH - AH.H) / 2)),
    sc = Math.min(0.94, (VH - 2 * band) / AH.H),
    th = AH.H * sc,
    top = (VH - th) / 2;
  S.sc = sc;
  S.ox = (AH.W - AH.W * sc) / 2;
  S.oy = top;
  S.bandT = top;
  S.bandB = VH - top - th;
}
function ahMount(g) {
  const cv = document.getElementById('ahcv');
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
    h = Math.max(Math.round(w * 1.3), Math.round(vh - host.getBoundingClientRect().top)),
    dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  const live = !practice && !!store.db,
    myY = me === 'p1' ? 140 : 20;
  if (!AHS || AHS.id !== g.id) {
    if (AHS && AHS.unsub)
      try {
        AHS.unsub();
      } catch (e) {
        report(e);
      }
    AHS = {
      id: g.id,
      live,
      m: { x: 50, y: myY, vx: 0, vy: 0, tx: 50, ty: myY, px: 50, py: myY },
      o: { x: 50, y: AH.H - myY, tx: 50, ty: AH.H - myY, vx: 0, vy: 0, px: 50, py: AH.H - myY },
      puck: { x: 50, y: AH.H / 2, vx: 0, vy: 0 },
      pe: { x: 0, y: 0 },
      sid: Math.floor(Math.random() * 1e9),
      pseq: 0,
      oseq: 0,
      taken: 0,
      otaken: 0,
      phase: 'lobby',
      goAt: 0,
      ohere: false,
      ot: 0,
      fx: [],
      sp: [],
      tr: [],
      last: 0,
      ended: false,
      mood: { p1: { m: '', t: -9 }, p2: { m: '', t: -9 } },
      pop: { p1: -9, p2: -9 },
      shk: 0,
      sq: { m: -9, o: -9 },
      press: 0,
      beep: -1,
      drop: -9,
      wallT: 0,
      endT: 0,
      res0: 0,
    };
    if (live) {
      /*
       * my state rotates over 3 docs so no single doc gets more than ~4 writes a second (one hot doc
       * throttles and queues: that was the lag)
       */
      const path = (p, i) => 'live/' + g.id + '_' + p + (i ? '_' + i : '');
      AHS.myDocs = [0, 1, 2].map(i => store.db.doc(path(me, i)));
      AHS.myDoc = AHS.myDocs[0];
      /* a reload must not wipe my conceded count: read my own live docs once */
      [0, 1, 2].forEach(i => {
        try {
          let un = null;
          un = store.db.doc(path(me, i)).onSnapshot(
            s => {
              const d = s && s.exists ? s.data() : null;
              if (d && AHS && AHS.id === g.id && g.status === 'active' && (d.taken || 0) > AHS.taken)
                AHS.taken = d.taken;
              setTimeout(() => {
                try {
                  un && un();
                } catch (e) {
                  report(e);
                }
              }, 0);
            },
            () => {},
          );
        } catch (e) {
          report(e);
        }
      });
      const uns = [];
      [0, 1, 2].forEach(i => {
        try {
          uns.push(
            store.db.doc(path(other(me), i)).onSnapshot(
              s => {
                const d = s.exists ? s.data() : null;
                if (d) ahOnOpp(d);
              },
              () => {},
            ),
          );
        } catch (e) {
          report(e);
        }
      });
      AHS.unsub = () =>
        uns.forEach(u => {
          try {
            u && u();
          } catch (e) {
            report(e);
          }
        });
      ahSend(true);
    } else {
      const sc = g.ah && g.ah.score;
      if (g.status === 'done' && sc) {
        AHS.otaken = sc[me] || 0;
        AHS.taken = sc[other(me)] || 0;
      }
    }
    if (g.status === 'done') {
      AHS.phase = 'over';
      AHS.endT = -1e9;
      AHS.res0 = -1e9;
      const sc = g.ah && g.ah.score;
      if (sc) {
        AHS.otaken = sc[me] || 0;
        AHS.taken = sc[other(me)] || 0;
      }
    }
    if (g.status === 'active' && !(g.ah && g.ah.in && g.ah.in[me])) store.update(g.id, { ah: { in: { [me]: 1 } } });
  }
  window.__AHS = AHS;
  AHS.cv = cv;
  AHS.k = w / AH.W;
  AHS.dpr = dpr;
  AHS.VH = h / AHS.k;
  ahLayout(AHS);
  if (!cv._ah) {
    cv._ah = 1;
    const mv = e => {
      const S = AHS,
        r = cv.getBoundingClientRect(),
        sc = S.sc || 1,
        ox = S.ox || 0,
        oy = S.oy || 0;
      let x = (((e.clientX - r.left) / r.width) * AH.W - ox) / sc,
        y = (((e.clientY - r.top) / r.height) * S.VH - oy) / sc;
      /* the mallet sits a little above the finger so the thumb doesn't hide it */ y -= 6.5;
      if (ahFlip()) {
        x = AH.W - x;
        y = AH.H - y;
      }
      const lo = me === 'p1' ? AH.H / 2 + AH.MR : AH.MR,
        hi = me === 'p1' ? AH.H - AH.MR : AH.H / 2 - AH.MR;
      S.m.tx = Math.max(AH.MR, Math.min(AH.W - AH.MR, x));
      S.m.ty = Math.max(lo, Math.min(hi, y));
    };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (e) {
        report(e);
      }
      AHS.press = performance.now();
      AHS.down = 1;
      mv(e);
      ahSnd('grab');
    });
    cv.addEventListener('pointermove', e => {
      if (e.buttons || e.pointerType === 'touch') mv(e);
    });
    const up = () => {
      if (AHS) AHS.down = 0;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
  }
  if (!AHS.loop) {
    AHS.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!document.getElementById('ahcv')) {
        AHS.loop = 0;
        if (AHS.unsub) {
          try {
            AHS.unsub();
          } catch (e) {
            report(e);
          }
          AHS.unsub = null;
        }
        return;
      }
      const dt = Math.min(0.033, Math.max(0, (t - last) / 1000));
      last = t;
      ahStep(dt, t);
      ahDraw(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
function ahSend(force, hit) {
  const S = AHS;
  if (!S || !S.myDoc) return;
  const n = performance.now(),
    own0 = ahMine(S.puck.y),
    handoff = S.lastOwn && !own0;
  /* send only as often as needed: 12/s while my puck moves, 9/s while my mallet moves, a heartbeat otherwise */
  const moving = own0 && Math.hypot(S.puck.vx, S.puck.vy) > 2 && S.phase === 'play',
    mm = Math.hypot(S.m.x - (S.sx || 0), S.m.y - (S.sy || 0)) > 0.4,
    gap = moving ? 80 : mm ? 110 : 350;
  if (!force && !handoff && n - S.last < gap) return;
  S.last = n;
  S.sx = S.m.x;
  S.sy = S.m.y;
  S.wn = (S.wn || 0) + 1;
  /* the moment the puck leaves my half I send its exact state once more, so their phone can take over from it */ const own =
    own0 || handoff || hit;
  S.lastOwn = own0;
  (S.myDocs || [S.myDoc])[S.wn % (S.myDocs || [1]).length]
    .set({
      n: S.wn,
      mx: +S.m.x.toFixed(1),
      my: +S.m.y.toFixed(1),
      mvx: +Math.max(-300, Math.min(300, S.m.vx)).toFixed(0),
      mvy: +Math.max(-300, Math.min(300, S.m.vy)).toFixed(0),
      pk: own
        ? {
            h: hit ? 1 : 0,
            s: ++S.pseq,
            x: +S.puck.x.toFixed(2),
            y: +S.puck.y.toFixed(2),
            vx: +S.puck.vx.toFixed(1),
            vy: +S.puck.vy.toFixed(1),
          }
        : null,
      taken: S.taken,
      rd: ui.modal ? 0 : 1,
      sid: S.sid,
      at: Date.now(),
    })
    .catch(() => {});
}
/* move a puck copy forward t seconds with walls only (used to cover network lag on a hand-off) */
function ahFly(P, t) {
  const n = Math.ceil(t / 0.008),
    h = t / Math.max(1, n);
  for (let i = 0; i < n; i++) {
    P.x += P.vx * h;
    P.y += P.vy * h;
    if (P.x < AH.PR) {
      P.x = AH.PR;
      P.vx = Math.abs(P.vx) * 0.92;
    }
    if (P.x > AH.W - AH.PR) {
      P.x = AH.W - AH.PR;
      P.vx = -Math.abs(P.vx) * 0.92;
    }
    if (Math.abs(P.x - 50) >= AH.GW / 2 - AH.PR * 0.3) {
      if (P.y < AH.PR) {
        P.y = AH.PR;
        P.vy = Math.abs(P.vy) * 0.92;
      }
      if (P.y > AH.H - AH.PR) {
        P.y = AH.H - AH.PR;
        P.vy = -Math.abs(P.vy) * 0.92;
      }
    }
  }
  return P;
}
function ahAdopt(pk, lagMs) {
  const S = AHS,
    P = S.puck,
    ox = P.x + S.pe.x,
    oy = P.y + S.pe.y;
  const Q = ahFly({ x: pk.x, y: pk.y, vx: pk.vx, vy: pk.vy }, Math.max(0, Math.min(0.16, lagMs / 1000)));
  Object.assign(P, Q);
  S.tr = [];
  /* show the jump as a quick slide, not a teleport */ const ex = ox - P.x,
    ey = oy - P.y;
  if (P.y > -AH.PR && P.y < AH.H + AH.PR && Math.hypot(ex, ey) < 100) {
    S.pe.x = ex;
    S.pe.y = ey;
  } else {
    S.pe.x = 0;
    S.pe.y = 0;
  }
}
function ahOnOpp(d) {
  const S = AHS;
  if (!S || S.phase === 'over') return;
  const age = d.at ? Date.now() - d.at : 0,
    fresh = !d.at || Math.abs(age) < 4000;
  if (!fresh && !S.ohere) return;
  /* three docs arrive in any order: keep only the newest message of the current session */ if (
    fresh &&
    d.sid !== S.osid
  ) {
    S.osid = d.sid;
    S.oseq = 0;
    S.on = 0;
  }
  if (d.sid !== S.osid) return;
  if (d.n != null) {
    if (d.n <= (S.on || 0)) return;
    S.on = d.n;
  }
  S.ord = d.rd !== 0;
  {
    const la = Math.max(0, Math.min(0.1, age / 1000));
    S.o.tx = Math.max(AH.MR, Math.min(AH.W - AH.MR, d.mx + (d.mvx || 0) * la));
    const lo = me === 'p1' ? AH.MR : AH.H / 2 + AH.MR,
      hi = me === 'p1' ? AH.H / 2 - AH.MR : AH.H - AH.MR;
    S.o.ty = Math.max(lo, Math.min(hi, d.my + (d.mvy || 0) * la));
  }
  if (!S.ohere) {
    S.o.x = d.mx;
    S.o.y = d.my;
  }
  S.ohere = true;
  if (fresh) S.ot = Math.max(S.ot || 0, performance.now() - Math.max(0, Math.min(3000, age)));
  const lag = d.at ? Math.max(0, Date.now() - d.at) : 80;

  if ((d.taken || 0) > S.otaken) {
    const first = S.otaken === 0 && S.phase === 'lobby';
    S.otaken = d.taken;
    if (!first) {
      ahGoal(me, performance.now());
      S.puck.vx = 0;
      S.puck.vy = 0;
      S.puck.y = me === 'p1' ? -AH.PR * 3 : AH.H + AH.PR * 3;
    }
  }
  /* they own the puck (it is on their side): take their copy */
  if (d.pk && d.pk.s > S.oseq && (!ahMine(S.puck.y) || d.pk.h)) {
    S.oseq = d.pk.s;
    ahAdopt(d.pk, lag);
  } else if (d.pk && d.pk.s > S.oseq && ahMine(d.pk.y) === false && ahMine(S.puck.y)) {
    /* my copy thinks it's mine but theirs says it's on their side: trust theirs */ S.oseq = d.pk.s;
    ahAdopt(d.pk, lag);
  }
}
/* sound: own little synth on the app's audio context */
function ahAC() {
  const A =
    window.__gnAC || window.__sfAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
  if (A.state === 'suspended')
    try {
      A.resume();
    } catch (e) {
      report(e);
    }
  return A;
}
function ahNoise(A) {
  if (!AH.nb || AH.nb.sampleRate !== A.sampleRate) {
    const n = Math.floor(A.sampleRate * 0.5),
      b = A.createBuffer(1, n, A.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AH.nb = b;
  }
  return AH.nb;
}
function ahTone(A, t, f0, f1, dur, type, vol) {
  const o = A.createOscillator(),
    g = A.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
  o.connect(g).connect(A.destination);
  o.start(t);
  o.stop(t + dur + 0.06);
}
function ahHiss(A, t, f, q, dur, vol) {
  const s = A.createBufferSource(),
    bp = A.createBiquadFilter(),
    g = A.createGain();
  s.buffer = ahNoise(A);
  bp.type = 'bandpass';
  bp.frequency.value = f;
  bp.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp).connect(g).connect(A.destination);
  s.start(t, Math.random() * 0.3);
  s.stop(t + dur + 0.02);
}
function ahSnd(k, v) {
  if (GN_SND.muted) return;
  try {
    const A = ahAC(),
      t = A.currentTime + 0.005;
    v = v == null ? 0.6 : Math.max(0.12, Math.min(1, v));
    if (k === 'hit') {
      ahHiss(A, t, 2600, 1.4, 0.05, 0.5 * v);
      ahTone(A, t, 760 + 260 * v, 280, 0.07, 'triangle', 0.22 * v);
    } else if (k === 'wall') {
      ahHiss(A, t, 1100, 1.1, 0.06, 0.32 * v);
      ahTone(A, t, 240, 130, 0.06, 'sine', 0.2 * v);
    } else if (k === 'grab') {
      ahTone(A, t, 420, 520, 0.035, 'sine', 0.05);
    } else if (k === 'slot') {
      ahHiss(A, t, 500, 0.8, 0.16, 0.4);
      ahTone(A, t, 180, 70, 0.16, 'sine', 0.3);
    } else if (k === 'count') {
      ahTone(A, t, 660, 660, 0.09, 'square', 0.06);
    } else if (k === 'go') {
      ahTone(A, t, 990, 990, 0.22, 'square', 0.07);
      ahTone(A, t, 1320, 1320, 0.22, 'triangle', 0.05);
    } else if (k === 'goal') {
      [523, 659, 784, 1047].forEach((f, i) => ahTone(A, t + i * 0.07, f, f, 0.12, 'square', 0.055));
      ahHiss(A, t + 0.05, 1800, 0.5, 0.55, 0.12);
    } else if (k === 'ouch') {
      ahTone(A, t, 392, 330, 0.16, 'triangle', 0.12);
      ahTone(A, t + 0.17, 311, 233, 0.3, 'triangle', 0.11);
    } else if (k === 'win') {
      [523, 659, 784, 1047, 1319].forEach((f, i) => ahTone(A, t + i * 0.09, f, f, 0.16, 'square', 0.06));
    }
  } catch (e) {
    report(e);
  }
}
function ahBuzz(p) {
  try {
    navigator.vibrate(p);
  } catch (e) {
    report(e);
  }
}
/* physics */
function ahHit(P, M, mine, quiet) {
  const dx = P.x - M.x,
    dy = P.y - M.y,
    d = Math.hypot(dx, dy),
    R = AH.MR + AH.PR;
  if (d >= R) return false;
  const nx = d < 1e-6 ? 0 : dx / d,
    ny = d < 1e-6 ? (M === AHS.m ? (me === 'p1' ? -1 : 1) : me === 'p1' ? 1 : -1) : dy / d;
  P.x = M.x + nx * R;
  P.y = M.y + ny * R;
  const rvx = P.vx - M.vx,
    rvy = P.vy - M.vy,
    vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    P.vx -= 1.8 * vn * nx;
    P.vy -= 1.8 * vn * ny;
  }
  const sp = Math.hypot(P.vx, P.vy);
  if (sp > 1) {
    /* soft cap: a gentle push stays gentle, a real flick goes near top speed */ const sp2 =
      AH.VMAX * Math.tanh(sp / (AH.VMAX * 1.15));
    P.vx *= sp2 / sp;
    P.vy *= sp2 / sp;
  }
  const S = AHS,
    T = performance.now();
  if (T - (S.lastHit || 0) > 90) {
    S.lastHit = T;
    const v = Math.min(1, Math.hypot(P.vx, P.vy) / AH.VMAX);
    if (!quiet) ahSnd('hit', 0.35 + 0.65 * v);
    if (mine) ahBuzz(v > 0.6 ? 22 : 12);
    S.sq[M === S.m ? 'm' : 'o'] = T;
    const cx = M.x + nx * AH.MR,
      cy = M.y + ny * AH.MR;
    for (let i = 0; i < (v > 0.5 ? 9 : 5); i++) {
      const a = Math.atan2(ny, nx) + (Math.random() - 0.5) * 2.2,
        s = 20 + 60 * v * Math.random() + 15;
      S.sp.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: T, l: 200 + 160 * Math.random() });
    }
  }
  return true;
}
function ahGoal(scorer, T) {
  const S = AHS,
    conc = scorer === 'p1' ? 'p2' : 'p1';
  S.fx.push({ k: 'goal', t: T, who: scorer });
  S.pop[scorer] = T;
  S.mood[scorer] = { m: 'cheer', t: T };
  S.mood[conc] = { m: 'shocked', t: T };
  S.shk = T;
  S.drop = T + 650;
  /* burst from the goal mouth the puck went into (in my screen frame: their goal is at the top) */ const intoTop =
    scorer === me;
  for (let i = 0; i < 26; i++) {
    const a = (intoTop ? Math.PI / 2 : -Math.PI / 2) + (Math.random() - 0.5) * 2.4,
      s = 30 + 70 * Math.random();
    S.sp.push({
      x: 50 + (Math.random() - 0.5) * AH.GW * 0.8,
      y: intoTop ? 0 : AH.H,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      t: T,
      l: 500 + 400 * Math.random(),
      c: PCOL[scorer],
      scr: 1,
    });
  }
  if (scorer === me) {
    ahSnd('goal');
    ahBuzz([20, 40, 60]);
  } else {
    ahSnd('ouch');
    ahBuzz(40);
  }
}
function ahStep(dt, T) {
  const S = AHS,
    g = cur();
  if (!S || !g || g.type !== 'hockey') return;
  if (g.status === 'done') {
    if (S.phase !== 'over') {
      S.phase = 'over';
      if (!S.endT) S.endT = T;
      /* the final score comes from the game record (the last live message can arrive after it) */ const sc =
        g.ah && g.ah.score;
      if (sc) {
        if ((sc[me] || 0) > S.otaken) {
          S.otaken = sc[me];
          ahGoal(me, T);
        }
        S.taken = Math.max(S.taken, sc[other(me)] || 0);
      }
    }
  } else if (S.phase === 'lobby') {
    /* both phones must be here with no sheet open (first-time How to play) */ if (
      !ui.modal &&
      (S.live ? S.ohere && S.ord !== false && T - S.ot < 4000 : true)
    ) {
      S.phase = 'count';
      S.goAt = T + 3000;
      S.beep = -1;
    }
  } else if (S.phase === 'count' && (ui.modal || (S.live && S.ord === false))) {
    S.phase = 'lobby';
  } else if (S.phase === 'count') {
    const n = Math.ceil((S.goAt - T) / 1000);
    if (n !== S.beep && n > 0) {
      S.beep = n;
      ahSnd('count');
    }
    if (T >= S.goAt) {
      S.phase = 'play';
      ahSnd('go');
    }
  }
  /* my mallet chases the finger (fast spring), velocity remembered for hits */
  const M = S.m;
  M.px = M.x;
  M.py = M.y;
  const k = Math.min(1, dt * 75);
  M.x += (M.tx - M.x) * k;
  M.y += (M.ty - M.y) * k;
  M.vx = (M.x - M.px) / Math.max(dt, 1e-3);
  M.vy = (M.y - M.py) / Math.max(dt, 1e-3);
  const O = S.o;
  O.px = O.x;
  O.py = O.y;
  if (S.live) {
    O.x += (O.tx - O.x) * Math.min(1, dt * 18);
    O.y += (O.ty - O.y) * Math.min(1, dt * 18);
  }
  if (!S.live && S.phase === 'play') ahBot(dt);
  O.vx = (O.x - O.px) / Math.max(dt, 1e-3);
  O.vy = (O.y - O.py) / Math.max(dt, 1e-3);
  {
    const d = Math.exp(-dt * 12);
    S.pe.x *= d;
    S.pe.y *= d;
  }
  if (S.phase !== 'play') {
    ahSend(false);
    return;
  }
  const P = S.puck,
    trav = Math.max(Math.hypot(M.x - M.px, M.y - M.py), Math.hypot(O.x - O.px, O.y - O.py)),
    n = Math.max(1, Math.ceil(dt / 0.004), Math.ceil(trav / 3)),
    h = dt / n;
  let wall = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n;
    P.x += P.vx * h;
    P.y += P.vy * h;
    if (P.x < AH.PR) {
      P.x = AH.PR;
      wall = Math.max(wall, Math.abs(P.vx));
      P.vx = Math.abs(P.vx) * 0.92;
    }
    if (P.x > AH.W - AH.PR) {
      P.x = AH.W - AH.PR;
      wall = Math.max(wall, Math.abs(P.vx));
      P.vx = -Math.abs(P.vx) * 0.92;
    }
    const inMouth = Math.abs(P.x - 50) < AH.GW / 2 - AH.PR * 0.3;
    if (!inMouth) {
      if (P.y < AH.PR && P.y > -AH.PR) {
        P.y = AH.PR;
        wall = Math.max(wall, Math.abs(P.vy));
        P.vy = Math.abs(P.vy) * 0.92;
      }
      if (P.y > AH.H - AH.PR && P.y < AH.H + AH.PR) {
        P.y = AH.H - AH.PR;
        wall = Math.max(wall, Math.abs(P.vy));
        P.vy = -Math.abs(P.vy) * 0.92;
      }
    }
    /* swept mallets: test against where each mallet is part-way through this frame, so a fast swipe can't jump over the puck */
    const mm = { x: M.px + (M.x - M.px) * u, y: M.py + (M.y - M.py) * u, vx: M.vx, vy: M.vy },
      oo = { x: O.px + (O.x - O.px) * u, y: O.py + (O.y - O.py) * u, vx: O.vx, vy: O.vy };
    if (ahMine(P.y)) {
      if (ahHitS(P, mm, M, true)) S.hitNow = 1;
    } else if (!S.live) ahHitS(P, oo, O, false);
    else if (S.phase === 'play' && S.ohere) ahHitS(P, oo, O, false, 1);
  }
  if (wall > 6 && T - S.wallT > 70) {
    S.wallT = T;
    ahSnd('wall', (wall / AH.VMAX) * 1.4);
  }
  if (S.hitNow) {
    S.hitNow = 0;
    ahSend(true, true);
  }
  P.vx *= Math.pow(AH.FR, dt * 60);
  P.vy *= Math.pow(AH.FR, dt * 60);
  /* the table's air drifts a dead puck out of a corner so play never stalls */ if (
    Math.hypot(P.vx, P.vy) < 6 &&
    (P.x < AH.PR + 7 || P.x > AH.W - AH.PR - 7) &&
    (P.y < AH.PR + 7 || P.y > AH.H - AH.PR - 7) &&
    (ahMine(P.y) || !S.live)
  ) {
    P.vx += (P.x < 50 ? 1 : -1) * 22 * dt;
    P.vy += (P.y < 80 ? 1 : -1) * 10 * dt;
  }
  /* corner rescue: a puck stuck in a corner for 1 s (pinned or rattling) is blown out toward the centre and the bot backs off */
  {
    const cz = (P.x < AH.PR + 9 || P.x > AH.W - AH.PR - 9) && (P.y < AH.PR + 9 || P.y > AH.H - AH.PR - 9);
    if (cz && (ahMine(P.y) || !S.live)) {
      S.czT = S.czT || T;
      if (T - S.czT > 1000) {
        const dx = 50 - P.x,
          dy = AH.H / 2 - P.y,
          l = Math.hypot(dx, dy) || 1;
        P.vx = (dx / l) * 60;
        P.vy = (dy / l) * 60;
        S.botBack = T + 900;
        S.czT = 0;
        if (S.live) ahSend(true, true);
      }
    } else S.czT = 0;
  }
  /* trail for fast pucks */ S.tr.push({ x: P.x, y: P.y, t: T });
  if (S.tr.length > 7) S.tr.shift();
  /* goal: the puck left the table through a goal mouth. The phone on that end counts it against itself. */
  const intoMine = me === 'p1' ? P.y > AH.H + AH.PR : P.y < -AH.PR,
    intoTheirs = me === 'p1' ? P.y < -AH.PR : P.y > AH.H + AH.PR;
  if (intoMine) {
    S.taken++;
    ahGoal(other(me), T);
    /* I conceded: the puck comes back to my side, standing still */ Object.assign(P, {
      x: 50,
      y: me === 'p1' ? 112 : 48,
      vx: 0,
      vy: 0,
    });
    S.pe.x = 0;
    S.pe.y = 0;
    S.tr = [];
    ahSend(true);
    if (S.taken >= AH.WIN && !S.ended) {
      S.ended = true;
      S.endT = T;
      store.update(g.id, {
        status: 'done',
        winner: other(me),
        ah: { score: { [me]: S.otaken, [other(me)]: S.taken } },
      });
    }
  } else if (intoTheirs) {
    if (!S.live) {
      S.otaken++;
      ahGoal(me, T);
      Object.assign(P, { x: 50, y: me === 'p1' ? 48 : 112, vx: 0, vy: 0 });
      S.tr = [];
      if (S.otaken >= AH.WIN && !S.ended) {
        S.ended = true;
        S.endT = T;
        store.update(g.id, { status: 'done', winner: me, ah: { score: { [me]: S.otaken, [other(me)]: S.taken } } });
      }
    } else {
      if (!S.slotT || T - S.slotT > 800) {
        S.slotT = T;
        ahSnd('slot');
      }
      Object.assign(P, { vx: 0, vy: 0, y: me === 'p1' ? -AH.PR * 3 : AH.H + AH.PR * 3 });
      S.tr = [];
    }
  }
  ahSend(false);
}
function ahHitS(P, mm, M, mine, quiet) {
  /* hit against a swept copy, then hand the squash/spark state to the real mallet */ const r = ahHit(
    P,
    mm,
    mine,
    quiet,
  );
  if (r && mm.x !== M.x) {
    /* keep the puck outside the real mallet too */ const dx = P.x - M.x,
      dy = P.y - M.y,
      d = Math.hypot(dx, dy),
      R = AH.MR + AH.PR;
    if (d < R && d > 1e-6) {
      P.x = M.x + (dx / d) * R;
      P.y = M.y + (dy / d) * R;
    }
  }
  if (r) {
    AHS.sq[M === AHS.m ? 'm' : 'o'] =
      performance.now(); /* never push the puck through a rail; if it is squeezed between mallet and rail, squirt it out along the rail */
    const x0 = P.x,
      y0 = P.y,
      inMouth = Math.abs(P.x - 50) < AH.GW / 2 - AH.PR * 0.3;
    P.x = Math.max(AH.PR, Math.min(AH.W - AH.PR, P.x));
    if (!inMouth && P.y > -AH.PR && P.y < AH.H + AH.PR) P.y = Math.max(AH.PR, Math.min(AH.H - AH.PR, P.y));
    if (P.x !== x0 || P.y !== y0) {
      /* the puck is pinned on a rail: the mallet can't go through it, so it stops at the puck's edge */ const dx =
          M.x - P.x,
        dy = M.y - P.y,
        d = Math.hypot(dx, dy) || 1,
        R = AH.MR + AH.PR;
      if (d < R) {
        M.x = P.x + (dx / d) * R;
        M.y = P.y + (dy / d) * R;
        mm.x = M.x;
        mm.y = M.y;
      }
      if (P.x !== x0) P.vx = -P.vx * 0.5;
      if (P.y !== y0) P.vy = -P.vy * 0.5;
      const sp = Math.hypot(P.vx, P.vy);
      if (sp > AH.VMAX * 0.6) {
        P.vx *= (AH.VMAX * 0.6) / sp;
        P.vy *= (AH.VMAX * 0.6) / sp;
      }
    }
  }
  return r;
}
/*
 * practice bot: guards its goal when the puck comes at it, strikes from behind when the puck is slow
 * on its side. Speed-capped so it can be beaten.
 */
function ahBot(...args) {
  return throughSteps(ahBot, plainAhBot, args);
}
function plainAhBot(dt) {
  const S = AHS,
    P = S.puck,
    O = S.o,
    top = me === 'p1',
    home = top ? 18 : AH.H - 18,
    dir = top ? 1 : -1,
    onBot = top ? P.y < AH.H / 2 : P.y >= AH.H / 2;
  const coming = dir * P.vy < -8,
    slow = Math.hypot(P.vx, P.vy) < 55;
  let tx,
    ty,
    vmax = 95;
  if (onBot && (slow || !coming)) {
    /* line up behind the puck and push it toward my goal */ const gx = 50 + Math.sin(performance.now() / 900) * 10,
      gy = top ? AH.H : 0,
      ax = gx - P.x,
      ay = gy - P.y,
      al = Math.hypot(ax, ay) || 1;
    const behind = AH.MR + AH.PR - 1.5;
    const bx = P.x - (ax / al) * behind,
      by = P.y - (ay / al) * behind;
    const close = Math.hypot(O.x - bx, O.y - by) < 3;
    tx = close ? P.x + (ax / al) * 6 : bx;
    ty = close ? P.y + (ay / al) * 6 : by;
    vmax = close ? 120 : 90;
    /* puck against a rail where I can't get behind it: wait in front of it instead of jamming it */ if (
      bx < AH.MR - 1 ||
      bx > AH.W - AH.MR + 1 ||
      (top ? by < AH.MR - 1 : by > AH.H - AH.MR + 1)
    ) {
      const cx = 50 - P.x,
        cy = AH.H / 2 - P.y,
        cl = Math.hypot(cx, cy) || 1;
      S.bw = S.bw || performance.now();
      const wt = performance.now() - S.bw;
      if (wt < 700) {
        tx = P.x + (cx / cl) * (behind + 4);
        ty = P.y + (cy / cl) * (behind + 4);
        vmax = 70;
      } else {
        tx = P.x;
        ty = P.y;
        vmax = 120;
        if (wt > 1600) S.bw = 0;
      }
    } else S.bw = 0;
  } else if (coming) {
    /* defend: slide between the puck and the goal */ const t = Math.abs((home - P.y) / (P.vy || 1));
    let px = P.x + P.vx * Math.min(t, 0.6);
    px = Math.max(AH.PR, Math.min(AH.W - AH.PR, px));
    tx = 50 + (px - 50) * 0.75;
    ty = home;
    vmax = 78;
  } else {
    tx = 50 + (P.x - 50) * 0.4;
    ty = home;
  }
  if (performance.now() < (S.botBack || 0)) {
    tx = 50;
    ty = home;
    vmax = 110;
  }
  const lo = top ? AH.MR : AH.H / 2 + AH.MR,
    hi = top ? AH.H / 2 - AH.MR : AH.H - AH.MR;
  ty = Math.max(lo, Math.min(hi, ty));
  tx = Math.max(AH.MR, Math.min(AH.W - AH.MR, tx));
  const dx = tx - O.x,
    dy = ty - O.y,
    dd = Math.hypot(dx, dy),
    step = Math.min(dd, vmax * dt);
  if (dd > 1e-6) {
    O.x += (dx / dd) * step;
    O.y += (dy / dd) * step;
  }
  O.tx = O.x;
  O.ty = O.y;
}
/* drawing */
function ahFace(c, p, mood, x, y, r, t, ppu) {
  let ok = false;
  try {
    ok = GNR.face(c, p, mood, x, y, r, t, ppu);
  } catch (e) {
    report(e);
  }
  if (!ok) {
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath();
    c.arc(x, y, r * 0.9, 0, 7);
    c.fill();
    c.fillStyle = PCOL[p];
    c.font = mgFont(r * 1.1, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(
      String(nameOf(p) || '?')
        .slice(0, 1)
        .toUpperCase(),
      x,
      y + r * 0.05,
    );
  }
}
function ahArt(S) {
  /* the static picture: arena, bands, table. Cached per pixel size and player colours */ const cv = S.cv,
    key = [cv.width, cv.height, S.sc.toFixed(4), PCOL.p1, PCOL.p2, me].join('|');
  if (AH.art && AH.art.key === key) return AH.art.c;
  const L = document.createElement('canvas');
  L.width = cv.width;
  L.height = cv.height;
  const c = L.getContext('2d'),
    k = S.k * S.dpr,
    VH = S.VH,
    mine = PCOL[me],
    their = PCOL[other(me)];
  c.setTransform(k, 0, 0, k, 0, 0);
  const bg = c.createLinearGradient(0, 0, 0, VH);
  bg.addColorStop(0, '#FDEFF5');
  bg.addColorStop(0.5, '#FBE2EE');
  bg.addColorStop(1, '#FDEFF5');
  /* TV pink */ c.fillStyle = bg;
  c.fillRect(0, 0, AH.W, VH);
  c.fillStyle = 'rgba(242,85,154,.04)';
  for (let x = -VH; x < AH.W; x += 7) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 3, 0);
    c.lineTo(x + 3 + VH, VH);
    c.lineTo(x + VH, VH);
    c.fill();
  }
  /* band tints: their colour on top, mine at the bottom */ const tint = (y0, y1, col, up) => {
    const gg = c.createLinearGradient(0, y0, 0, y1);
    gg.addColorStop(up ? 0 : 1, col + '55');
    gg.addColorStop(up ? 1 : 0, col + '00');
    c.fillStyle = gg;
    c.fillRect(0, y0, AH.W, y1 - y0);
  };
  tint(0, S.bandT, their, true);
  tint(VH - S.bandB, VH, mine, false);
  c.setTransform(k * S.sc, 0, 0, k * S.sc, S.ox * k, S.oy * k);
  /* rails: outer shadow, dark rim, bright face */ c.fillStyle = 'rgba(150,40,90,.22)';
  rrect(c, -3, -2, AH.W + 6, AH.H + 6, 8);
  c.fill();
  rrect(c, -3, -3, AH.W + 6, AH.H + 6, 8);
  const rg = c.createLinearGradient(-3, 0, AH.W + 3, 0);
  rg.addColorStop(0, '#FFFFFF');
  rg.addColorStop(0.5, '#FFFFFF');
  rg.addColorStop(1, '#FFFFFF');
  c.fillStyle = rg;
  c.fill();
  c.strokeStyle = '#F2A7C8';
  c.lineWidth = 1.2;
  rrect(c, -2.2, -2.2, AH.W + 4.4, AH.H + 4.4, 7.2);
  c.stroke();
  rrect(c, 0, 0, AH.W, AH.H, 5);
  const tg = c.createLinearGradient(0, 0, 0, AH.H);
  tg.addColorStop(0, '#FAFDFF');
  tg.addColorStop(0.5, '#DCEBFA');
  tg.addColorStop(1, '#FAFDFF');
  c.fillStyle = tg;
  c.fill();
  c.save();
  rrect(c, 0, 0, AH.W, AH.H, 5);
  c.clip();
  /* each end tinted by its owner */ const et = (y0, y1, col) => {
    const gg = c.createLinearGradient(0, y0, 0, y1);
    gg.addColorStop(0, col + '26');
    gg.addColorStop(1, col + '00');
    c.fillStyle = gg;
    c.fillRect(0, Math.min(y0, y1), AH.W, Math.abs(y1 - y0));
  };
  et(0, 40, their);
  et(AH.H, AH.H - 40, mine);
  c.fillStyle = 'rgba(31,80,160,.13)';
  for (let x = 5; x < AH.W; x += 6)
    for (let y = 5; y < AH.H; y += 6) {
      c.beginPath();
      c.arc(x, y, 0.42, 0, 7);
      c.fill();
    }
  /* inner edge shade */ c.strokeStyle = 'rgba(10,40,90,.18)';
  c.lineWidth = 2.2;
  rrect(c, 0, 0, AH.W, AH.H, 5);
  c.stroke();
  c.restore();
  c.strokeStyle = 'rgba(229,50,43,.6)';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(0, AH.H / 2);
  c.lineTo(AH.W, AH.H / 2);
  c.stroke();
  c.beginPath();
  c.arc(50, AH.H / 2, 12, 0, 7);
  c.stroke();
  c.fillStyle = 'rgba(229,50,43,.6)';
  c.beginPath();
  c.arc(50, AH.H / 2, 1.4, 0, 7);
  c.fill();
  c.lineWidth = 0.8;
  c.strokeStyle = their + '88';
  c.beginPath();
  c.arc(50, 0, AH.GW / 2 + 4, 0, Math.PI);
  c.stroke();
  c.strokeStyle = mine + '88';
  c.beginPath();
  c.arc(50, AH.H, AH.GW / 2 + 4, Math.PI, 2 * Math.PI);
  c.stroke();
  /* goal slots */ const slot = y => {
    rrect(c, 50 - AH.GW / 2, y, AH.GW, 3.4, 1.4);
    c.fillStyle = '#07132A';
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.12)';
    c.fillRect(50 - AH.GW / 2 + 1.5, y + (y < 0 ? 2.6 : 0.3), AH.GW - 3, 0.4);
  };
  slot(-3.2);
  slot(AH.H - 0.2);
  AH.art = { key, c: L };
  return L;
}
function ahDraw(T) {
  const S = AHS,
    g = cur(),
    cv = S.cv;
  if (!cv || !g) return;
  const c = cv.getContext('2d'),
    k = S.k * S.dpr,
    VH = S.VH;
  c.setTransform(1, 0, 0, 1, 0, 0);
  ahLayout(S);
  const art = ahArt(S);
  /* light canvas shake on a goal (the canvas content moves, never the page) */ let sx = 0,
    sy = 0;
  {
    const e = (T - S.shk) / 320;
    if (e >= 0 && e < 1 && !GN_RM) {
      const a = 1.3 * (1 - e);
      sx = Math.sin(T * 0.09) * a;
      sy = Math.cos(T * 0.11) * a;
    }
  }
  c.drawImage(art, sx * k, sy * k);
  const sc = S.sc,
    ppu = k * sc;
  c.setTransform(k * sc, 0, 0, k * sc, (S.ox + sx) * k, (S.oy + sy) * k);
  const F = y => (ahFlip() ? AH.H - y : y),
    FX = x => (ahFlip() ? AH.W - x : x);
  /* goal flash on the end that was scored on */ for (const f of S.fx) {
    const e = (T - f.t) / 700;
    if (e < 0 || e > 1) continue;
    const top = f.who === me,
      y0 = top ? 0 : AH.H,
      gg = c.createLinearGradient(0, y0, 0, top ? 45 : AH.H - 45);
    gg.addColorStop(0, PCOL[f.who] + 'aa');
    gg.addColorStop(1, PCOL[f.who] + '00');
    c.globalAlpha = 1 - e;
    c.fillStyle = gg;
    c.fillRect(0, top ? 0 : AH.H - 45, AH.W, 45);
    c.globalAlpha = 1;
  }
  /* puck: trail, shadow, body, rim. Drawn with its smoothing offset; drops back in after a goal */
  const P = S.puck,
    pxs = P.x + S.pe.x,
    pys = P.y + S.pe.y,
    spd = Math.hypot(P.vx, P.vy);
  if (S.phase !== 'lobby' && pys > -AH.PR && pys < AH.H + AH.PR) {
    if (spd > 70 && !GN_RM) {
      for (let i = 0; i < S.tr.length - 1; i++) {
        const q = S.tr[i],
          a = ((i + 1) / S.tr.length) * 0.22 * Math.min(1, (spd - 70) / 80);
        c.globalAlpha = a;
        c.fillStyle = '#3A6FD8';
        c.beginPath();
        c.arc(FX(q.x + S.pe.x), F(q.y + S.pe.y), AH.PR * (0.6 + (0.4 * i) / S.tr.length), 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    const de = (T - S.drop) / 260,
      ds = de < 0 ? 0 : de < 1 ? 1.5 - 0.5 * ahEase(de) : 1;
    if (ds > 0) {
      const X = FX(pxs),
        Y = F(pys),
        r = AH.PR * ds;
      c.globalAlpha = de < 1 ? Math.min(1, de * 2.5) : 1;
      c.fillStyle = 'rgba(0,20,60,.2)';
      c.beginPath();
      c.ellipse(X + 0.7, Y + 1.1, r, r * 0.9, 0, 0, 7);
      c.fill();
      c.fillStyle = '#1E2233';
      c.beginPath();
      c.arc(X, Y, r, 0, 7);
      c.fill();
      c.strokeStyle = '#4A5070';
      c.lineWidth = 0.7;
      c.beginPath();
      c.arc(X, Y, r * 0.62, 0, 7);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.16)';
      c.beginPath();
      c.arc(X - r * 0.3, Y - r * 0.35, r * 0.32, 0, 7);
      c.fill();
      if (spd > 120 && !GN_RM) {
        c.strokeStyle = 'rgba(255,214,10,' + (Math.min(1, (spd - 120) / 70) * 0.7).toFixed(2) + ')';
        c.lineWidth = 0.8;
        c.beginPath();
        c.arc(X, Y, r + 0.9, 0, 7);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
  /* mallets with the player's face on the knob */
  const mal = (M, p, who) => {
    const x = FX(M.x),
      y = F(M.y),
      sq = (T - S.sq[who]) / 160,
      pr = who === 'm' && S.down ? 1.1 : 1,
      s = pr * (sq >= 0 && sq < 1 ? 1 + 0.1 * Math.sin(sq * Math.PI) : 1),
      R = AH.MR * s,
      ghost = who === 'o' && S.live && !S.ohere;
    if (ghost) c.globalAlpha = 0.4;
    c.fillStyle = 'rgba(0,20,60,.22)';
    c.beginPath();
    c.ellipse(x + 0.9, y + 1.6, R, R * 0.92, 0, 0, 7);
    c.fill();
    c.fillStyle = PCOL[p];
    c.beginPath();
    c.arc(x, y, R, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.beginPath();
    c.arc(x, y, R, 0, 7);
    c.arc(x, y, R * 0.86, 0, 7, true);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.38)';
    c.beginPath();
    c.arc(x, y, R * 0.78, 0, 7);
    c.fill();
    c.fillStyle = PCOL[p];
    c.beginPath();
    c.arc(x, y, R * 0.66, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.beginPath();
    c.arc(x, y, R * 0.56, 0, 7);
    c.fill();
    const md = S.mood[p],
      mt = (T - md.t) / 1000,
      mood = mt < 1.4 ? md.m : S.phase === 'over' ? md.m : '';
    ahFace(c, p, mood, x, y + R * 0.02, R * 0.47, mt, ppu * 1);
    c.globalAlpha = 1;
  };
  mal(S.o, other(me), 'o');
  mal(S.m, me, 'm');
  /* sparks */ S.sp = S.sp.filter(q => T - q.t < q.l);
  for (const q of S.sp) {
    const e = (T - q.t) / q.l,
      dt = (T - q.t) / 1000,
      x = q.x + q.vx * dt * (1 - e * 0.5),
      y = q.y + q.vy * dt * (1 - e * 0.5);
    c.globalAlpha = 1 - e;
    c.fillStyle = q.c || '#FFD60A';
    if (q.scr) {
      c.fillRect(x - 0.7, y - 0.7, 1.5, 1.5);
    } else {
      c.beginPath();
      c.arc(FX(x), F(y), 0.55 * (1 - e) + 0.2, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  /* GOAL! pop */ for (const f of S.fx) {
    const e = (T - f.t) / 1000;
    if (e < 0 || e > 1.1) continue;
    const s = ahBack(e / 0.28) * (e > 0.85 ? 1 - ((e - 0.85) / 0.25) * 0.3 : 1);
    c.save();
    c.translate(50, AH.H / 2);
    c.scale(s, s);
    c.globalAlpha = e > 0.85 ? Math.max(0, 1 - (e - 0.85) / 0.25) : 1;
    c.font = mgFont(15, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 3.2;
    c.strokeStyle = '#fff';
    c.strokeText('GOAL!', 0, 0);
    c.fillStyle = PCOL[f.who];
    c.fillText('GOAL!', 0, 0);
    c.restore();
    c.globalAlpha = 1;
  }
  S.fx = S.fx.filter(f => T - f.t < 1200);
  /* HUD bands (full-width units) */
  c.setTransform(k, 0, 0, k, sx * k, sy * k);
  const op = other(me),
    hud = (p, yc, isMe) => {
      const ft = (T - S.pop[p]) / 450,
        ps = ft >= 0 && ft < 1 ? 1 + 0.45 * Math.sin(Math.PI * Math.min(1, ft * 1.4)) * (1 - ft) : 1,
        md = S.mood[p],
        mt = (T - md.t) / 1000,
        mood = mt < 1.4 ? md.m : S.phase === 'over' ? md.m : '';
      const fx = isMe ? 24 : 24,
        fr = Math.min(5.2, (isMe ? S.bandB : S.bandT) * 0.36);
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.beginPath();
      c.arc(fx, yc, fr + 0.7, 0, 7);
      c.fill();
      c.fillStyle = PCOL[p];
      c.beginPath();
      c.arc(fx, yc, fr, 0, 7);
      c.fill();
      ahFace(c, p, mood, fx, yc + fr * 0.05, fr * 0.92, mt, k);
      c.font = mgFont(3.7, 900);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = '#2A2D3A';
      c.fillText(isMe ? 'You' : String(nameOf(p)).slice(0, 12), fx + fr + 2.6, yc);
      const sv = isMe ? S.otaken : S.taken;
      c.save();
      c.translate(76, yc);
      c.scale(ps, ps);
      rrect(c, -6.5, -4.6, 13, 9.2, 4.6);
      c.fillStyle = PCOL[p];
      c.fill();
      c.font = mgFont(6.6, 900);
      c.textAlign = 'center';
      c.fillStyle = '#fff';
      c.fillText(String(sv), 0, 0.4);
      c.restore();
    };
  hud(op, Math.max(5.5, (S.bandT - 3 * S.sc) / 2 + 0.8), false);
  hud(me, VH - (S.bandB - 3 * S.sc) / 2, true);
  /* centre captions */ const mid = S.oy + (AH.H * S.sc) / 2,
    cap = (txt, y, f, col) => {
      c.font = mgFont(f || 4, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = f > 8 ? 2.4 : 1.3;
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.strokeText(txt, 50, y);
      c.fillStyle = col || '#1E2233';
      c.fillText(txt, 50, y);
    };
  const pill = (txt, y, col) => {
    c.font = mgFont(3.4, 900);
    const w = c.measureText(txt).width + 8;
    rrect(c, 50 - w / 2, y - 4, w, 8, 4);
    c.fillStyle = col || 'rgba(14,30,60,.88)';
    c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(txt, 50, y + 0.2);
  };
  if (S.phase === 'lobby') {
    const dots = '.'.repeat(1 + (Math.floor(T / 400) % 3));
    pill(
      S.live && S.ohere && T - S.ot < 4000 && S.ord === false
        ? `${String(nameOf(op))} is reading How to play` + dots
        : `Waiting for ${String(nameOf(op))} to open it` + dots,
      mid - 20,
    );
  } else if (S.phase === 'count') {
    const rem = (S.goAt - T) / 1000,
      n = Math.ceil(rem),
      fr = 1 - (rem - Math.floor(rem)),
      s = ahBack(Math.min(1, fr / 0.25));
    c.save();
    c.translate(50, mid - 22);
    c.scale(s, s);
    c.translate(-50, -(mid - 22));
    cap(String(n), mid - 22, 20, PCOL[me]);
    c.restore();
    if (S.otaken + S.taken === 0) pill('Drag to move your mallet', mid + 14);
  } else if (S.phase === 'play' && T - S.goAt < 500) {
    const e = (T - S.goAt) / 500;
    c.globalAlpha = 1 - e;
    c.save();
    c.translate(50, mid - 22);
    const s = 1 + 0.3 * e;
    c.scale(s, s);
    c.translate(-50, -(mid - 22));
    cap('GO!', mid - 22, 16, PCOL[me]);
    c.restore();
    c.globalAlpha = 1;
  }
  if (S.live && (S.phase === 'play' || S.phase === 'count') && S.ot && T - S.ot > 3000)
    pill(`${String(nameOf(op))} lost connection…`, mid + 14, 'rgba(229,50,43,.92)');
  if (g.status === 'done') {
    if (!S.res0) S.res0 = T + 700;
    if (T >= S.res0) {
      c.setTransform(k, 0, 0, k, 0, 0);
      bwOverlay(c, VH, { k: 'res', t: (T - S.res0) / 1000, w: g.winner === me ? 'win' : 'lose' });
    }
    if (!S.beat && T >= S.res0 + 350) {
      S.beat = 1;
      try {
        GNR.winBeat(g);
      } catch (e) {
        report(e);
      }
      if (S.endT > -1e8) {
        const W = g.winner;
        S.mood[W] = { m: (CH.get(W) || {}).win || 'cheer', t: T };
        S.mood[W === 'p1' ? 'p2' : 'p1'] = { m: (CH.get(W === 'p1' ? 'p2' : 'p1') || {}).lose || 'pout', t: T };
      }
    }
  } else if (S.phase === 'play' && T % 1000 < 17)
    try {
      GNR.warm(AH.MR * 0.47, ppu);
    } catch (e) {
      report(e);
    }
}
G.hockey = {
  title: 'Air Hockey',
  blurb: 'Live! Slam the puck into their goal. First to 7.',
  fastRes: true,
  modal() {
    return `<h2>Air Hockey</h2><p class="sub">A live game: open it together. Drag to move your mallet and hit the puck into their goal. First to ${AH.WIN} wins.</p>${startRow('hockey')}`;
  },
  async start() {
    await create(base('hockey', { ah: { in: { [me]: 1 } } }));
  },
  /* practice: one phone vs the bot, never hand the phone to the other seat */
  myMove: g => !practice && g.status === 'active' && !(g.ah && g.ah.in && g.ah.in[me]),
  sub: g =>
    g.status !== 'active'
      ? 'Air Hockey'
      : g.ah && g.ah.in && g.ah.in[other(me)] && !g.ah.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  resLine: g => {
    const s = g.ah && g.ah.score;
    if (!s) return '';
    const w = g.winner,
      l = w === 'p1' ? 'p2' : 'p1';
    return `${s[w] || 0} – ${s[l] || 0}`;
  },
  view(g) {
    return `<div class="cpstage ahstage"><div class="cvwrap ahwrap" id="ahhost"><canvas id="ahcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button>${g.status === 'done' ? `<div class="cpdone">${doneRow(g)}</div>` : ''}</div>`;
  },
  after(g) {
    ahMount(g);
  },
  async act(a, t, g) {
    if (a === 'hockey-start' || a === 'hockey-again') return this.start();
  },
};
/* the character card waits for the final goal beat (GOAL!, then YOU WON/LOST box) */
GNR.hold('hockey', g => {
  const S = AHS;
  if (!S || S.id !== g.id || !document.getElementById('ahcv')) return false;
  if (!S.endT) return true;
  return performance.now() - S.endT < 1500;
});
/* hide the done row while the character card is up (class, not:has) */
(() => {
  const f = () => {
    document.body.classList.toggle('ahcard', !!document.querySelector('body>.chres'));
  };
  try {
    new MutationObserver(f).observe(document.body, { childList: true });
  } catch (e) {
    report(e);
  }
})();
