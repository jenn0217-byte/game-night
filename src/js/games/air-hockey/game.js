/*
 * AIR HOCKEY (live). Table 100 x 160 in p1's frame (p1 at the bottom). The phone whose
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
const ahEase = sinceDrop => 1 - Math.pow(1 - Math.max(0, Math.min(1, sinceDrop)), 3);
const ahBack = u => {
  u = Math.max(0, Math.min(1, u));
  const c1 = 1.70158,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
function ahLayout(state) {
  /* units: 1 = canvas width / 100. Bands above and below the table hold the score HUD */
  const viewHeight = state.VH,
    band = Math.max(15.5, Math.min(19, (viewHeight - AH.H) / 2)),
    sc = Math.min(0.94, (viewHeight - 2 * band) / AH.H),
    th = AH.H * sc,
    top = (viewHeight - th) / 2;
  state.sc = sc;
  state.ox = (AH.W - AH.W * sc) / 2;
  state.oy = top;
  state.bandT = top;
  state.bandB = viewHeight - top - th;
}
const AH_SILENT = 2500; // ms without a word from the other phone
const ahPath = (id, p, i) => 'live/' + id + '_' + p + (i ? '_' + i : '');
function ahListen(id) {
  const stop = [0, 1, 2].map(i =>
    store.db.doc(ahPath(id, other(me), i)).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d) airHockeyOnOpponent(d);
      },
      () => {},
    ),
  );
  AHS.unsub = () => stop.forEach(f => attempt(f));
}
function ahMount(game) {
  const element = document.getElementById('ahcv');
  if (!element) return;
  const host = element.parentElement,
    wrap = document.querySelector('.wrap'),
    stage = host.closest('.cpstage');
  const vh = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  const width = host.clientWidth || 360,
    h = Math.max(Math.round(width * 1.3), Math.round(vh - host.getBoundingClientRect().top)),
    dpr = Math.min(2, devicePixelRatio || 1);
  if (element.width !== Math.round(width * dpr) || element.height !== Math.round(h * dpr)) {
    element.width = Math.round(width * dpr);
    element.height = Math.round(h * dpr);
  }
  element.style.width = width + 'px';
  element.style.height = h + 'px';
  const live = !practice && !!store.db,
    myY = me === 'p1' ? 140 : 20;
  if (!AHS || AHS.id !== game.id) {
    if (AHS && AHS.unsub) attempt(() => AHS.unsub());
    AHS = {
      id: game.id,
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
      AHS.myDocs = [0, 1, 2].map(i => LiveLink.doc(store.db.doc(ahPath(game.id, me, i))));
      AHS.myDoc = AHS.myDocs[0];
      const kept = LiveScore.read(game.id);
      if (kept) AHS.taken = kept.taken;
      ahSend(true);
    } else {
      const score = game.ah && game.ah.score;
      if (game.status === 'done' && score) {
        AHS.otaken = score[me] || 0;
        AHS.taken = score[other(me)] || 0;
      }
    }
    if (game.status === 'done') {
      AHS.phase = 'over';
      AHS.endT = -1e9;
      AHS.res0 = -1e9;
      const score = game.ah && game.ah.score;
      if (score) {
        AHS.otaken = score[me] || 0;
        AHS.taken = score[other(me)] || 0;
      }
    }
    if (game.status === 'active' && !(game.ah && game.ah.in && game.ah.in[me]))
      store.update(game.id, { ah: { in: { [me]: 1 } } });
  }
  if (live && !AHS.unsub) attempt(() => ahListen(game.id));

  AHS.cv = element;
  AHS.k = width / AH.W;
  AHS.dpr = dpr;
  AHS.VH = h / AHS.k;
  ahLayout(AHS);
  if (!element._ah) {
    element._ah = 1;
    const onMove = event => {
      const state = AHS,
        rect = element.getBoundingClientRect(),
        score = state.sc || 1,
        ox = state.ox || 0,
        oy = state.oy || 0;
      let x = (((event.clientX - rect.left) / rect.width) * AH.W - ox) / score,
        y = (((event.clientY - rect.top) / rect.height) * state.VH - oy) / score;
      // the mallet sits a little above the finger so the thumb doesn't hide it
      y -= 6.5;
      if (ahFlip()) {
        x = AH.W - x;
        y = AH.H - y;
      }
      const lo = me === 'p1' ? AH.H / 2 + AH.MR : AH.MR,
        hi = me === 'p1' ? AH.H - AH.MR : AH.H / 2 - AH.MR;
      state.m.tx = Math.max(AH.MR, Math.min(AH.W - AH.MR, x));
      state.m.ty = Math.max(lo, Math.min(hi, y));
    };
    element.addEventListener('pointerdown', event => {
      event.preventDefault();
      attempt(() => element.setPointerCapture(event.pointerId));
      AHS.press = performance.now();
      AHS.down = 1;
      onMove(event);
      airHockeySound('grab');
    });
    element.addEventListener('pointermove', event => {
      if (event.buttons || event.pointerType === 'touch') onMove(event);
    });
    const up = () => {
      if (AHS) AHS.down = 0;
    };
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
  }
  if (!AHS.loop) {
    AHS.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!document.getElementById('ahcv')) {
        AHS.loop = 0;
        if (AHS.unsub) {
          attempt(() => AHS.unsub());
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
  const state = AHS;
  if (!state || !state.myDoc) return;
  const time = performance.now(),
    own0 = ahMine(state.puck.y),
    handoff = state.lastOwn && !own0;
  /* send only as often as needed: 12/s while my puck moves, 9/s while my mallet moves, a heartbeat otherwise */
  const moving = own0 && Math.hypot(state.puck.vx, state.puck.vy) > 2 && state.phase === 'play',
    mm = Math.hypot(state.m.x - (state.sx || 0), state.m.y - (state.sy || 0)) > 0.4,
    gap = moving ? 80 : mm ? 110 : 350;
  if (!force && !handoff && time - state.last < gap) return;
  state.last = time;
  state.sx = state.m.x;
  state.sy = state.m.y;
  state.wn = (state.wn || 0) + 1;
  // the moment the puck leaves my half I send its exact state once more, so their phone can take over from it
  const own = own0 || handoff || hit;
  state.lastOwn = own0;
  (state.myDocs || [state.myDoc])[state.wn % (state.myDocs || [1]).length]
    .set({
      n: state.wn,
      mx: +state.m.x.toFixed(1),
      my: +state.m.y.toFixed(1),
      mvx: +Math.max(-300, Math.min(300, state.m.vx)).toFixed(0),
      mvy: +Math.max(-300, Math.min(300, state.m.vy)).toFixed(0),
      pk: own
        ? {
            h: hit ? 1 : 0,
            s: ++state.pseq,
            x: +state.puck.x.toFixed(2),
            y: +state.puck.y.toFixed(2),
            vx: +state.puck.vx.toFixed(1),
            vy: +state.puck.vy.toFixed(1),
          }
        : null,
      taken: state.taken,
      rd: ui.modal ? 0 : 1,
      sid: state.sid,
      at: now(),
    })
    .catch(() => {});
}
/* move a puck copy forward t seconds with walls only (covers network lag on a hand-off) */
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
  const state = AHS,
    puck = state.puck,
    ox = puck.x + state.pe.x,
    oy = puck.y + state.pe.y;
  const Q = ahFly({ x: pk.x, y: pk.y, vx: pk.vx, vy: pk.vy }, Math.max(0, Math.min(0.16, lagMs / 1000)));
  Object.assign(puck, Q);
  state.tr = [];
  // show the jump as a quick slide, not a teleport
  const ex = ox - puck.x,
    ey = oy - puck.y;
  if (puck.y > -AH.PR && puck.y < AH.H + AH.PR && Math.hypot(ex, ey) < 100) {
    state.pe.x = ex;
    state.pe.y = ey;
  } else {
    state.pe.x = 0;
    state.pe.y = 0;
  }
}
function airHockeyOnOpponent(update) {
  const state = AHS;
  if (!state || state.phase === 'over') return;
  const age = update.at ? now() - update.at : 0,
    fresh = !update.at || Math.abs(age) < 4000;
  if (!fresh && !state.ohere) return;
  // three docs arrive in any order: keep only the newest message of the current session
  if (fresh && update.sid !== state.osid) {
    state.osid = update.sid;
    state.oseq = 0;
    state.on = 0;
  }
  if (update.sid !== state.osid) return;
  if (update.n != null) {
    if (update.n <= (state.on || 0)) return;
    state.on = update.n;
  }
  state.ord = update.rd !== 0;
  {
    const la = Math.max(0, Math.min(0.1, age / 1000));
    state.o.tx = Math.max(AH.MR, Math.min(AH.W - AH.MR, update.mx + (update.mvx || 0) * la));
    const lo = me === 'p1' ? AH.MR : AH.H / 2 + AH.MR,
      hi = me === 'p1' ? AH.H / 2 - AH.MR : AH.H - AH.MR;
    state.o.ty = Math.max(lo, Math.min(hi, update.my + (update.mvy || 0) * la));
  }
  if (!state.ohere) {
    state.o.x = update.mx;
    state.o.y = update.my;
  }
  state.ohere = true;
  if (fresh) state.ot = Math.max(state.ot || 0, performance.now() - Math.max(0, Math.min(3000, age)));
  const lag = update.at ? Math.max(0, now() - update.at) : 80;

  state.theyHaveIt = !!update.pk;
  if ((update.taken || 0) > state.otaken) {
    const first = state.otaken === 0 && state.phase === 'lobby';
    state.otaken = update.taken;
    if (!first) {
      ahGoal(me, performance.now());
      state.puck.vx = 0;
      state.puck.vy = 0;
      state.puck.y = me === 'p1' ? -AH.PR * 3 : AH.H + AH.PR * 3;
    }
  }
  /* they own the puck (it is on their side): take their copy */
  if (update.pk && update.pk.s > state.oseq && (!ahMine(state.puck.y) || update.pk.h)) {
    state.oseq = update.pk.s;
    ahAdopt(update.pk, lag);
  } else if (update.pk && update.pk.s > state.oseq && ahMine(update.pk.y) === false && ahMine(state.puck.y)) {
    // my copy thinks it's mine but theirs says it's on their side: trust theirs
    state.oseq = update.pk.s;
    ahAdopt(update.pk, lag);
  }
}
/* [name in the sound kit, pitch, volume]; a harder hit is louder and a little higher */
const AH_SOUNDS = {
  hit: v => ['clack', 0.72 + 0.2 * v, 0.35 + 0.65 * v],
  wall: v => ['tok', 0.75, 0.25 + 0.5 * v],
  grab: () => ['drop', 1, 0.3],
  slot: () => ['thud', 1, 0.7],
  count: () => ['beep', 1, 0.8],
  go: () => ['start', 1, 0.9],
  goal: () => ['score', 1, 0.9],
  ouch: () => ['miss', 1, 0.9],
};
function airHockeySound(k, volume) {
  const [name, pitch, vol] = AH_SOUNDS[k](volume == null ? 0.6 : Math.max(0.12, Math.min(1, volume)));
  playEffect(name, { pitch, vol, nohap: 1 });
}
function ahBuzz(p) {
  navigator.vibrate(p);
}
/* physics */
function ahHit(puck, mallet, mine, quiet) {
  const dx = puck.x - mallet.x,
    dy = puck.y - mallet.y,
    distance = Math.hypot(dx, dy),
    R = AH.MR + AH.PR;
  if (distance >= R) return false;
  const nx = distance < 1e-6 ? 0 : dx / distance,
    ny = distance < 1e-6 ? (mallet === AHS.m ? (me === 'p1' ? -1 : 1) : me === 'p1' ? 1 : -1) : dy / distance;
  puck.x = mallet.x + nx * R;
  puck.y = mallet.y + ny * R;
  const rvx = puck.vx - mallet.vx,
    rvy = puck.vy - mallet.vy,
    vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    puck.vx -= 1.8 * vn * nx;
    puck.vy -= 1.8 * vn * ny;
  }
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed > 1) {
    // soft cap: a gentle push stays gentle, a real flick goes near top speed
    const sp2 = AH.VMAX * Math.tanh(speed / (AH.VMAX * 1.15));
    puck.vx *= sp2 / speed;
    puck.vy *= sp2 / speed;
  }
  const state = AHS,
    now = performance.now();
  if (now - (state.lastHit || 0) > 90) {
    state.lastHit = now;
    const speed = Math.min(1, Math.hypot(puck.vx, puck.vy) / AH.VMAX);
    if (!quiet) airHockeySound('hit', 0.35 + 0.65 * speed);
    if (mine) ahBuzz(speed > 0.6 ? 22 : 12);
    state.sq[mallet === state.m ? 'm' : 'o'] = now;
    const cx = mallet.x + nx * AH.MR,
      cy = mallet.y + ny * AH.MR;
    for (let i = 0; i < (speed > 0.5 ? 9 : 5); i++) {
      const angle = Math.atan2(ny, nx) + (Math.random() - 0.5) * 2.2,
        s = 20 + 60 * speed * Math.random() + 15;
      state.sp.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * s,
        vy: Math.sin(angle) * s,
        t: now,
        l: 200 + 160 * Math.random(),
      });
    }
  }
  return true;
}
function ahGoal(scorer, THREE) {
  const state = AHS,
    conc = scorer === 'p1' ? 'p2' : 'p1';
  state.fx.push({ k: 'goal', t: THREE, who: scorer });
  state.pop[scorer] = THREE;
  state.mood[scorer] = { m: 'cheer', t: THREE };
  state.mood[conc] = { m: 'shocked', t: THREE };
  state.shk = THREE;
  state.drop = THREE + 650;
  // burst from the goal mouth the puck went into (in my screen frame: their goal is at the top)
  const intoTop = scorer === me;
  for (let i = 0; i < 26; i++) {
    const a = (intoTop ? Math.PI / 2 : -Math.PI / 2) + (Math.random() - 0.5) * 2.4,
      s = 30 + 70 * Math.random();
    state.sp.push({
      x: 50 + (Math.random() - 0.5) * AH.GW * 0.8,
      y: intoTop ? 0 : AH.H,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      t: THREE,
      l: 500 + 400 * Math.random(),
      c: PLAYER_COLORS[scorer],
      scr: 1,
    });
  }
  if (scorer === me) {
    airHockeySound('goal');
    ahBuzz([20, 40, 60]);
  } else {
    airHockeySound('ouch');
    ahBuzz(40);
  }
}
function ahStep(dt, THREE) {
  const state = AHS,
    game = cur();
  if (!state || !game || game.type !== 'hockey') return;
  if (game.status === 'done') {
    if (state.phase !== 'over') {
      state.phase = 'over';
      if (!state.endT) state.endT = THREE;
      // the final score comes from the game record (the last live message can arrive after it)
      const score = game.ah && game.ah.score;
      if (score) {
        if ((score[me] || 0) > state.otaken) {
          state.otaken = score[me];
          ahGoal(me, THREE);
        }
        state.taken = Math.max(state.taken, score[other(me)] || 0);
        if (state.live) LiveScore.correct(game, 'ah', state.taken);
      }
    }
  } else if (state.phase === 'lobby') {
    // both phones must be here with no sheet open (first-time How to play)
    if (!ui.modal && (state.live ? state.ohere && state.ord !== false && THREE - state.ot < 4000 : true)) {
      state.phase = 'count';
      state.goAt = THREE + 3000;
      state.beep = -1;
    }
  } else if (state.phase === 'count' && (ui.modal || (state.live && state.ord === false))) {
    state.phase = 'lobby';
  } else if (state.phase === 'count') {
    const n = Math.ceil((state.goAt - THREE) / 1000);
    if (n !== state.beep && n > 0) {
      state.beep = n;
      airHockeySound('count');
    }
    if (THREE >= state.goAt) {
      state.phase = 'play';
      airHockeySound('go');
    }
  }
  /* my mallet chases the finger (fast spring), velocity remembered for hits */
  const mine = state.m;
  mine.px = mine.x;
  mine.py = mine.y;
  const k = Math.min(1, dt * 75);
  mine.x += (mine.tx - mine.x) * k;
  mine.y += (mine.ty - mine.y) * k;
  mine.vx = (mine.x - mine.px) / Math.max(dt, 1e-3);
  mine.vy = (mine.y - mine.py) / Math.max(dt, 1e-3);
  const theirs = state.o;
  theirs.px = theirs.x;
  theirs.py = theirs.y;
  if (state.live) {
    theirs.x += (theirs.tx - theirs.x) * Math.min(1, dt * 18);
    theirs.y += (theirs.ty - theirs.y) * Math.min(1, dt * 18);
  }
  if (!state.live && state.phase === 'play') ahBot(dt);
  theirs.vx = (theirs.x - theirs.px) / Math.max(dt, 1e-3);
  theirs.vy = (theirs.y - theirs.py) / Math.max(dt, 1e-3);
  {
    const d = Math.exp(-dt * 12);
    state.pe.x *= d;
    state.pe.y *= d;
  }
  if (state.phase !== 'play') {
    ahSend(false);
    return;
  }
  /* after a lost connection each phone can think the other one has the puck: then it is player 1's */
  if (state.live && !ahMine(state.puck.y) && !state.theyHaveIt && THREE - state.ot < 1000) {
    state.nobodyAt = state.nobodyAt || THREE;
    if (me === 'p1' && THREE - state.nobodyAt > 1500) Object.assign(state.puck, { x: 50, y: 112, vx: 0, vy: 0 });
  } else state.nobodyAt = 0;
  if (state.live && state.otaken >= AH.WIN)
    LiveScore.settle(state, game, {
      status: 'done',
      winner: me,
      ah: { score: { [me]: state.otaken, [other(me)]: state.taken } },
    });
  /* the other phone is silent: the puck waits for it, or both phones would count goals on their own */
  if (state.live && THREE - state.ot > AH_SILENT) {
    ahSend(false);
    return;
  }
  const puck = state.puck,
    trav = Math.max(
      Math.hypot(mine.x - mine.px, mine.y - mine.py),
      Math.hypot(theirs.x - theirs.px, theirs.y - theirs.py),
    ),
    n = Math.max(1, Math.ceil(dt / 0.004), Math.ceil(trav / 3)),
    h = dt / n;
  let wall = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n;
    puck.x += puck.vx * h;
    puck.y += puck.vy * h;
    if (puck.x < AH.PR) {
      puck.x = AH.PR;
      wall = Math.max(wall, Math.abs(puck.vx));
      puck.vx = Math.abs(puck.vx) * 0.92;
    }
    if (puck.x > AH.W - AH.PR) {
      puck.x = AH.W - AH.PR;
      wall = Math.max(wall, Math.abs(puck.vx));
      puck.vx = -Math.abs(puck.vx) * 0.92;
    }
    const inMouth = Math.abs(puck.x - 50) < AH.GW / 2 - AH.PR * 0.3;
    if (!inMouth) {
      if (puck.y < AH.PR && puck.y > -AH.PR) {
        puck.y = AH.PR;
        wall = Math.max(wall, Math.abs(puck.vy));
        puck.vy = Math.abs(puck.vy) * 0.92;
      }
      if (puck.y > AH.H - AH.PR && puck.y < AH.H + AH.PR) {
        puck.y = AH.H - AH.PR;
        wall = Math.max(wall, Math.abs(puck.vy));
        puck.vy = -Math.abs(puck.vy) * 0.92;
      }
    }
    /* swept mallets: test against where each mallet is part-way through this frame, so a fast swipe can't jump over the puck */
    const mm = { x: mine.px + (mine.x - mine.px) * u, y: mine.py + (mine.y - mine.py) * u, vx: mine.vx, vy: mine.vy },
      oo = {
        x: theirs.px + (theirs.x - theirs.px) * u,
        y: theirs.py + (theirs.y - theirs.py) * u,
        vx: theirs.vx,
        vy: theirs.vy,
      };
    if (ahMine(puck.y)) {
      if (airHockeyHitSound(puck, mm, mine, true)) state.hitNow = 1;
    } else if (!state.live) airHockeyHitSound(puck, oo, theirs, false);
    else if (state.phase === 'play' && state.ohere) airHockeyHitSound(puck, oo, theirs, false, 1);
  }
  if (wall > 6 && THREE - state.wallT > 70) {
    state.wallT = THREE;
    airHockeySound('wall', (wall / AH.VMAX) * 1.4);
  }
  if (state.hitNow) {
    state.hitNow = 0;
    ahSend(true, true);
  }
  puck.vx *= Math.pow(AH.FR, dt * 60);
  puck.vy *= Math.pow(AH.FR, dt * 60);
  // the table's air drifts a dead puck out of a corner so play never stalls
  if (
    Math.hypot(puck.vx, puck.vy) < 6 &&
    (puck.x < AH.PR + 7 || puck.x > AH.W - AH.PR - 7) &&
    (puck.y < AH.PR + 7 || puck.y > AH.H - AH.PR - 7) &&
    (ahMine(puck.y) || !state.live)
  ) {
    puck.vx += (puck.x < 50 ? 1 : -1) * 22 * dt;
    puck.vy += (puck.y < 80 ? 1 : -1) * 10 * dt;
  }
  /* corner rescue: a puck stuck in a corner for 1 s (pinned or rattling) is blown out toward the centre and the bot backs off */
  {
    const cz = (puck.x < AH.PR + 9 || puck.x > AH.W - AH.PR - 9) && (puck.y < AH.PR + 9 || puck.y > AH.H - AH.PR - 9);
    if (cz && (ahMine(puck.y) || !state.live)) {
      state.czT = state.czT || THREE;
      if (THREE - state.czT > 1000) {
        const dx = 50 - puck.x,
          dy = AH.H / 2 - puck.y,
          distance = Math.hypot(dx, dy) || 1;
        puck.vx = (dx / distance) * 60;
        puck.vy = (dy / distance) * 60;
        state.botBack = THREE + 900;
        state.czT = 0;
        if (state.live) ahSend(true, true);
      }
    } else state.czT = 0;
  }
  // trail for fast pucks
  state.tr.push({ x: puck.x, y: puck.y, t: THREE });
  if (state.tr.length > 7) state.tr.shift();
  /* goal: the puck left the table through a goal mouth. The phone on that end counts it against itself. */
  const intoMine = me === 'p1' ? puck.y > AH.H + AH.PR : puck.y < -AH.PR,
    intoTheirs = me === 'p1' ? puck.y < -AH.PR : puck.y > AH.H + AH.PR;
  if (intoMine) {
    state.taken++;
    if (state.live) LiveScore.keep(state.id, { taken: state.taken });
    ahGoal(other(me), THREE);
    // I conceded: the puck comes back to my side, standing still
    Object.assign(puck, {
      x: 50,
      y: me === 'p1' ? 112 : 48,
      vx: 0,
      vy: 0,
    });
    state.pe.x = 0;
    state.pe.y = 0;
    state.tr = [];
    ahSend(true);
    if (state.taken >= AH.WIN && !state.ended) {
      state.ended = true;
      state.endT = THREE;
      store.update(game.id, {
        status: 'done',
        winner: other(me),
        ah: { score: { [me]: state.otaken, [other(me)]: state.taken } },
      });
    }
  } else if (intoTheirs) {
    if (!state.live) {
      state.otaken++;
      ahGoal(me, THREE);
      Object.assign(puck, { x: 50, y: me === 'p1' ? 48 : 112, vx: 0, vy: 0 });
      state.tr = [];
      if (state.otaken >= AH.WIN && !state.ended) {
        state.ended = true;
        state.endT = THREE;
        store.update(game.id, {
          status: 'done',
          winner: me,
          ah: { score: { [me]: state.otaken, [other(me)]: state.taken } },
        });
      }
    } else {
      if (!state.slotT || THREE - state.slotT > 800) {
        state.slotT = THREE;
        airHockeySound('slot');
      }
      Object.assign(puck, { vx: 0, vy: 0, y: me === 'p1' ? -AH.PR * 3 : AH.H + AH.PR * 3 });
      state.tr = [];
    }
  }
  ahSend(false);
}
function airHockeyHitSound(puck, mm, mallet, mine, quiet) {
  // hit against a swept copy, then hand the squash/spark state to the real mallet
  const r = ahHit(puck, mm, mine, quiet);
  if (r && mm.x !== mallet.x) {
    // keep the puck outside the real mallet too
    const dx = puck.x - mallet.x,
      dy = puck.y - mallet.y,
      distance = Math.hypot(dx, dy),
      R = AH.MR + AH.PR;
    if (distance < R && distance > 1e-6) {
      puck.x = mallet.x + (dx / distance) * R;
      puck.y = mallet.y + (dy / distance) * R;
    }
  }
  if (r) {
    AHS.sq[mallet === AHS.m ? 'm' : 'o'] = performance.now(); // never push the puck through a rail; if it is squeezed between mallet and rail, squirt it out along the rail
    const x0 = puck.x,
      y0 = puck.y,
      inMouth = Math.abs(puck.x - 50) < AH.GW / 2 - AH.PR * 0.3;
    puck.x = Math.max(AH.PR, Math.min(AH.W - AH.PR, puck.x));
    if (!inMouth && puck.y > -AH.PR && puck.y < AH.H + AH.PR) puck.y = Math.max(AH.PR, Math.min(AH.H - AH.PR, puck.y));
    if (puck.x !== x0 || puck.y !== y0) {
      // the puck is pinned on a rail: the mallet can't go through it, so it stops at the puck's edge
      const dx = mallet.x - puck.x,
        dy = mallet.y - puck.y,
        distance = Math.hypot(dx, dy) || 1,
        R = AH.MR + AH.PR;
      if (distance < R) {
        mallet.x = puck.x + (dx / distance) * R;
        mallet.y = puck.y + (dy / distance) * R;
        mm.x = mallet.x;
        mm.y = mallet.y;
      }
      if (puck.x !== x0) puck.vx = -puck.vx * 0.5;
      if (puck.y !== y0) puck.vy = -puck.vy * 0.5;
      const speed = Math.hypot(puck.vx, puck.vy);
      if (speed > AH.VMAX * 0.6) {
        puck.vx *= (AH.VMAX * 0.6) / speed;
        puck.vy *= (AH.VMAX * 0.6) / speed;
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
  const state = AHS,
    puck = state.puck,
    theirs = state.o,
    top = me === 'p1',
    home = top ? 18 : AH.H - 18,
    dir = top ? 1 : -1,
    onBot = top ? puck.y < AH.H / 2 : puck.y >= AH.H / 2;
  const coming = dir * puck.vy < -8,
    slow = Math.hypot(puck.vx, puck.vy) < 55;
  let tx,
    ty,
    vmax = 95;
  if (onBot && (slow || !coming)) {
    // line up behind the puck and push it toward my goal
    const gx = 50 + Math.sin(performance.now() / 900) * 10,
      gy = top ? AH.H : 0,
      ax = gx - puck.x,
      ay = gy - puck.y,
      distance = Math.hypot(ax, ay) || 1;
    const behind = AH.MR + AH.PR - 1.5;
    const bx = puck.x - (ax / distance) * behind,
      by = puck.y - (ay / distance) * behind;
    const close = Math.hypot(theirs.x - bx, theirs.y - by) < 3;
    tx = close ? puck.x + (ax / distance) * 6 : bx;
    ty = close ? puck.y + (ay / distance) * 6 : by;
    vmax = close ? 120 : 90;
    // puck against a rail where I can't get behind it: wait in front of it instead of jamming it
    if (bx < AH.MR - 1 || bx > AH.W - AH.MR + 1 || (top ? by < AH.MR - 1 : by > AH.H - AH.MR + 1)) {
      const cx = 50 - puck.x,
        cy = AH.H / 2 - puck.y,
        distance = Math.hypot(cx, cy) || 1;
      state.bw = state.bw || performance.now();
      const wt = performance.now() - state.bw;
      if (wt < 700) {
        tx = puck.x + (cx / distance) * (behind + 4);
        ty = puck.y + (cy / distance) * (behind + 4);
        vmax = 70;
      } else {
        tx = puck.x;
        ty = puck.y;
        vmax = 120;
        if (wt > 1600) state.bw = 0;
      }
    } else state.bw = 0;
  } else if (coming) {
    // defend: slide between the puck and the goal
    const t = Math.abs((home - puck.y) / (puck.vy || 1));
    let px = puck.x + puck.vx * Math.min(t, 0.6);
    px = Math.max(AH.PR, Math.min(AH.W - AH.PR, px));
    tx = 50 + (px - 50) * 0.75;
    ty = home;
    vmax = 78;
  } else {
    tx = 50 + (puck.x - 50) * 0.4;
    ty = home;
  }
  if (performance.now() < (state.botBack || 0)) {
    tx = 50;
    ty = home;
    vmax = 110;
  }
  const lo = top ? AH.MR : AH.H / 2 + AH.MR,
    hi = top ? AH.H / 2 - AH.MR : AH.H - AH.MR;
  ty = Math.max(lo, Math.min(hi, ty));
  tx = Math.max(AH.MR, Math.min(AH.W - AH.MR, tx));
  const dx = tx - theirs.x,
    dy = ty - theirs.y,
    distance = Math.hypot(dx, dy),
    step = Math.min(distance, vmax * dt);
  if (distance > 1e-6) {
    theirs.x += (dx / distance) * step;
    theirs.y += (dy / distance) * step;
  }
  theirs.tx = theirs.x;
  theirs.ty = theirs.y;
}
/* drawing */
function ahFace(ctx, seat, mood, x, y, r, t, ppu) {
  let ok = false;
  attempt(() => (ok = Reactions.face(ctx, seat, mood, x, y, r, t, ppu)));
  if (!ok) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.9, 0, 7);
    ctx.fill();
    ctx.fillStyle = PLAYER_COLORS[seat];
    ctx.font = golfFont(r * 1.1, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      String(nameOf(seat) || '?')
        .slice(0, 1)
        .toUpperCase(),
      x,
      y + r * 0.05,
    );
  }
}
function ahArt(state) {
  // the static picture: arena, bands, table. Cached per pixel size and player colours
  const canvas = state.cv,
    key = [canvas.width, canvas.height, state.sc.toFixed(4), PLAYER_COLORS.p1, PLAYER_COLORS.p2, me].join('|');
  if (AH.art && AH.art.key === key) return AH.art.c;
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const ctx = layer.getContext('2d'),
    k = state.k * state.dpr,
    viewHeight = state.VH,
    mine = PLAYER_COLORS[me],
    their = PLAYER_COLORS[other(me)];
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const gradient = ctx.createLinearGradient(0, 0, 0, viewHeight);
  gradient.addColorStop(0, '#FDEFF5');
  gradient.addColorStop(0.5, '#FBE2EE');
  gradient.addColorStop(1, '#FDEFF5');
  // TV pink
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, AH.W, viewHeight);
  ctx.fillStyle = 'rgba(242,85,154,.04)';
  for (let x = -viewHeight; x < AH.W; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 3, 0);
    ctx.lineTo(x + 3 + viewHeight, viewHeight);
    ctx.lineTo(x + viewHeight, viewHeight);
    ctx.fill();
  }
  // band tints: their colour on top, mine at the bottom
  const tint = (y0, y1, col, up) => {
    const gradient = ctx.createLinearGradient(0, y0, 0, y1);
    gradient.addColorStop(up ? 0 : 1, col + '55');
    gradient.addColorStop(up ? 1 : 0, col + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y0, AH.W, y1 - y0);
  };
  tint(0, state.bandT, their, true);
  tint(viewHeight - state.bandB, viewHeight, mine, false);
  ctx.setTransform(k * state.sc, 0, 0, k * state.sc, state.ox * k, state.oy * k);
  // rails: outer shadow, dark rim, bright face
  ctx.fillStyle = 'rgba(150,40,90,.22)';
  roundedRect(ctx, -3, -2, AH.W + 6, AH.H + 6, 8);
  ctx.fill();
  roundedRect(ctx, -3, -3, AH.W + 6, AH.H + 6, 8);
  const rg = ctx.createLinearGradient(-3, 0, AH.W + 3, 0);
  rg.addColorStop(0, '#FFFFFF');
  rg.addColorStop(0.5, '#FFF6FA');
  rg.addColorStop(1, '#F6DDE9');
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.strokeStyle = '#F2A7C8';
  ctx.lineWidth = 1.2;
  roundedRect(ctx, -2.2, -2.2, AH.W + 4.4, AH.H + 4.4, 7.2);
  ctx.stroke();
  roundedRect(ctx, 0, 0, AH.W, AH.H, 5);
  const tg = ctx.createLinearGradient(0, 0, 0, AH.H);
  tg.addColorStop(0, '#FAFDFF');
  tg.addColorStop(0.5, '#DCEBFA');
  tg.addColorStop(1, '#FAFDFF');
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.save();
  roundedRect(ctx, 0, 0, AH.W, AH.H, 5);
  ctx.clip();
  // each end tinted by its owner
  const et = (y0, y1, col) => {
    const gradient = ctx.createLinearGradient(0, y0, 0, y1);
    gradient.addColorStop(0, col + '26');
    gradient.addColorStop(1, col + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, Math.min(y0, y1), AH.W, Math.abs(y1 - y0));
  };
  et(0, 40, their);
  et(AH.H, AH.H - 40, mine);
  ctx.fillStyle = 'rgba(31,80,160,.13)';
  for (let x = 5; x < AH.W; x += 6)
    for (let y = 5; y < AH.H; y += 6) {
      ctx.beginPath();
      ctx.arc(x, y, 0.42, 0, 7);
      ctx.fill();
    }
  // lamps mirrored in the ice: two slanted bands of light and a soft shine
  for (const [x, wide, strength] of [
    [-6, 20, 0.5],
    [22, 7, 0.38],
  ]) {
    const shine = ctx.createLinearGradient(0, 0, 0, AH.H);
    shine.addColorStop(0, `rgba(255,255,255,${strength})`);
    shine.addColorStop(0.55, `rgba(255,255,255,${strength / 2})`);
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.moveTo(x + 62, 0);
    ctx.lineTo(x + 62 + wide, 0);
    ctx.lineTo(x + wide, AH.H);
    ctx.lineTo(x, AH.H);
    ctx.fill();
  }
  // the rail throws a soft shadow on the table
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(40,80,150,.05)';
    ctx.lineWidth = 2 + i * 1.6;
    roundedRect(ctx, 0, 0, AH.W, AH.H, 5);
    ctx.stroke();
  }
  // inner edge shade
  ctx.strokeStyle = 'rgba(10,40,90,.18)';
  ctx.lineWidth = 2.2;
  roundedRect(ctx, 0, 0, AH.W, AH.H, 5);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(229,50,43,.6)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, AH.H / 2);
  ctx.lineTo(AH.W, AH.H / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(50, AH.H / 2, 12, 0, 7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(229,50,43,.6)';
  ctx.beginPath();
  ctx.arc(50, AH.H / 2, 1.4, 0, 7);
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = their + '88';
  ctx.beginPath();
  ctx.arc(50, 0, AH.GW / 2 + 4, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = mine + '88';
  ctx.beginPath();
  ctx.arc(50, AH.H, AH.GW / 2 + 4, Math.PI, 2 * Math.PI);
  ctx.stroke();
  // goal slots
  const slot = y => {
    roundedRect(ctx, 50 - AH.GW / 2, y, AH.GW, 3.4, 1.4);
    ctx.fillStyle = '#07132A';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.fillRect(50 - AH.GW / 2 + 1.5, y + (y < 0 ? 2.6 : 0.3), AH.GW - 3, 0.4);
  };
  slot(-3.2);
  slot(AH.H - 0.2);
  AH.art = { key, c: layer };
  return layer;
}
function ahDraw(THREE) {
  const state = AHS,
    game = cur(),
    canvas = state.cv;
  if (!canvas || !game) return;
  const ctx = canvas.getContext('2d'),
    k = state.k * state.dpr,
    viewHeight = state.VH;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ahLayout(state);
  const art = ahArt(state);
  // light canvas shake on a goal (the canvas content moves, never the page)
  let sx = 0,
    sy = 0;
  {
    const e = (THREE - state.shk) / 320;
    if (e >= 0 && e < 1 && !LESS_MOTION) {
      const a = 1.3 * (1 - e);
      sx = Math.sin(THREE * 0.09) * a;
      sy = Math.cos(THREE * 0.11) * a;
    }
  }
  ctx.drawImage(art, sx * k, sy * k);
  const scene = state.sc,
    ppu = k * scene;
  ctx.setTransform(k * scene, 0, 0, k * scene, (state.ox + sx) * k, (state.oy + sy) * k);
  const F = y => (ahFlip() ? AH.H - y : y),
    FX = x => (ahFlip() ? AH.W - x : x);
  // goal flash on the end that was scored on
  for (const f of state.fx) {
    const e = (THREE - f.t) / 700;
    if (e < 0 || e > 1) continue;
    const top = f.who === me,
      y0 = top ? 0 : AH.H,
      gradient = ctx.createLinearGradient(0, y0, 0, top ? 45 : AH.H - 45);
    gradient.addColorStop(0, PLAYER_COLORS[f.who] + 'aa');
    gradient.addColorStop(1, PLAYER_COLORS[f.who] + '00');
    ctx.globalAlpha = 1 - e;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, top ? 0 : AH.H - 45, AH.W, 45);
    ctx.globalAlpha = 1;
  }
  /* puck: trail, shadow, body, rim. Drawn with its smoothing offset; drops back in after a goal */
  const puck = state.puck,
    pxs = puck.x + state.pe.x,
    pys = puck.y + state.pe.y,
    spd = Math.hypot(puck.vx, puck.vy);
  if (state.phase !== 'lobby' && pys > -AH.PR && pys < AH.H + AH.PR) {
    if (spd > 70 && !LESS_MOTION) {
      for (let i = 0; i < state.tr.length - 1; i++) {
        const q = state.tr[i],
          a = ((i + 1) / state.tr.length) * 0.22 * Math.min(1, (spd - 70) / 80);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#3A6FD8';
        ctx.beginPath();
        ctx.arc(FX(q.x + state.pe.x), F(q.y + state.pe.y), AH.PR * (0.6 + (0.4 * i) / state.tr.length), 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    const sinceDrop = (THREE - state.drop) / 260,
      ds = sinceDrop < 0 ? 0 : sinceDrop < 1 ? 1.5 - 0.5 * ahEase(sinceDrop) : 1;
    if (ds > 0) {
      const puckX = FX(pxs),
        puckY = F(pys),
        r = AH.PR * ds;
      ctx.globalAlpha = sinceDrop < 1 ? Math.min(1, sinceDrop * 2.5) : 1;
      ctx.fillStyle = 'rgba(0,20,60,.2)';
      ctx.beginPath();
      ctx.ellipse(puckX + 0.7, puckY + 1.1, r, r * 0.9, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#1E2233';
      ctx.beginPath();
      ctx.arc(puckX, puckY, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#4A5070';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(puckX, puckY, r * 0.62, 0, 7);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.beginPath();
      ctx.arc(puckX - r * 0.3, puckY - r * 0.35, r * 0.32, 0, 7);
      ctx.fill();
      if (spd > 120 && !LESS_MOTION) {
        ctx.strokeStyle = 'rgba(255,214,10,' + (Math.min(1, (spd - 120) / 70) * 0.7).toFixed(2) + ')';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(puckX, puckY, r + 0.9, 0, 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  /* mallets with the player's face on the knob */
  const mal = (M, p, who) => {
    const x = FX(M.x),
      y = F(M.y),
      sq = (THREE - state.sq[who]) / 160,
      pr = who === 'm' && state.down ? 1.1 : 1,
      s = pr * (sq >= 0 && sq < 1 ? 1 + 0.1 * Math.sin(sq * Math.PI) : 1),
      radius = AH.MR * s,
      ghost = who === 'o' && state.live && !state.ohere;
    if (ghost) ctx.globalAlpha = 0.4;
    const look = window.gameLook?.(p, 'mallet');
    if (!look || !GameItems.mallet(ctx, x, y, radius, look.col, look.d)) {
      ctx.fillStyle = 'rgba(0,20,60,.22)';
      ctx.beginPath();
      ctx.ellipse(x + 0.9, y + 1.6, radius, radius * 0.92, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = PLAYER_COLORS[p];
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 7);
      ctx.arc(x, y, radius * 0.86, 0, 7, true);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.38)';
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.78, 0, 7);
      ctx.fill();
      ctx.fillStyle = PLAYER_COLORS[p];
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.66, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.56, 0, 7);
    ctx.fill();
    const md = state.mood[p],
      mt = (THREE - md.t) / 1000,
      mood = mt < 1.4 ? md.m : state.phase === 'over' ? md.m : '';
    ahFace(ctx, p, mood, x, y + radius * 0.02, radius * 0.47, mt, ppu * 1);
    ctx.globalAlpha = 1;
  };
  mal(state.o, other(me), 'o');
  mal(state.m, me, 'm');
  // sparks
  state.sp = state.sp.filter(q => THREE - q.t < q.l);
  for (const q of state.sp) {
    const e = (THREE - q.t) / q.l,
      dt = (THREE - q.t) / 1000,
      x = q.x + q.vx * dt * (1 - e * 0.5),
      y = q.y + q.vy * dt * (1 - e * 0.5);
    ctx.globalAlpha = 1 - e;
    ctx.fillStyle = q.c || '#FFD60A';
    if (q.scr) {
      ctx.fillRect(x - 0.7, y - 0.7, 1.5, 1.5);
    } else {
      ctx.beginPath();
      ctx.arc(FX(x), F(y), 0.55 * (1 - e) + 0.2, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // GOAL! pop
  for (const f of state.fx) {
    const e = (THREE - f.t) / 1000;
    if (e < 0 || e > 1.1) continue;
    const s = ahBack(e / 0.28) * (e > 0.85 ? 1 - ((e - 0.85) / 0.25) * 0.3 : 1);
    ctx.save();
    ctx.translate(50, AH.H / 2);
    ctx.scale(s, s);
    ctx.globalAlpha = e > 0.85 ? Math.max(0, 1 - (e - 0.85) / 0.25) : 1;
    ctx.font = golfFont(15, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#fff';
    ctx.strokeText('GOAL!', 0, 0);
    ctx.fillStyle = PLAYER_COLORS[f.who];
    ctx.fillText('GOAL!', 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  state.fx = state.fx.filter(f => THREE - f.t < 1200);
  /* HUD bands (full-width units) */
  ctx.setTransform(k, 0, 0, k, sx * k, sy * k);
  const opponent = other(me),
    hud = (seat, yc, isMe) => {
      const ft = (THREE - state.pop[seat]) / 450,
        ps = ft >= 0 && ft < 1 ? 1 + 0.45 * Math.sin(Math.PI * Math.min(1, ft * 1.4)) * (1 - ft) : 1,
        md = state.mood[seat],
        mt = (THREE - md.t) / 1000,
        mood = mt < 1.4 ? md.m : state.phase === 'over' ? md.m : '';
      const fx = isMe ? 24 : 24,
        flameRadius = Math.min(5.2, (isMe ? state.bandB : state.bandT) * 0.36);
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.beginPath();
      ctx.arc(fx, yc, flameRadius + 0.7, 0, 7);
      ctx.fill();
      ctx.fillStyle = PLAYER_COLORS[seat];
      ctx.beginPath();
      ctx.arc(fx, yc, flameRadius, 0, 7);
      ctx.fill();
      ahFace(ctx, seat, mood, fx, yc + flameRadius * 0.05, flameRadius * 0.92, mt, k);
      ctx.font = golfFont(3.7, 900);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2A2D3A';
      ctx.fillText(isMe ? 'You' : String(nameOf(seat)).slice(0, 12), fx + flameRadius + 2.6, yc);
      const sv = isMe ? state.otaken : state.taken;
      ctx.save();
      ctx.translate(76, yc);
      ctx.scale(ps, ps);
      roundedRect(ctx, -6.5, -4.6, 13, 9.2, 4.6);
      ctx.fillStyle = PLAYER_COLORS[seat];
      ctx.fill();
      ctx.font = golfFont(6.6, 900);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText(String(sv), 0, 0.4);
      ctx.restore();
    };
  hud(opponent, Math.max(5.5, (state.bandT - 3 * state.sc) / 2 + 0.8), false);
  hud(me, viewHeight - (state.bandB - 3 * state.sc) / 2, true);
  // centre captions
  const mid = state.oy + (AH.H * state.sc) / 2,
    cap = (txt, y, f, col) => {
      ctx.font = golfFont(f || 4, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = f > 8 ? 2.4 : 1.3;
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.strokeText(txt, 50, y);
      ctx.fillStyle = col || '#1E2233';
      ctx.fillText(txt, 50, y);
    };
  const pill = (txt, y, col) => {
    ctx.font = golfFont(3.4, 900);
    const textWidth = ctx.measureText(txt).width + 8;
    roundedRect(ctx, 50 - textWidth / 2, y - 4, textWidth, 8, 4);
    ctx.fillStyle = col || 'rgba(14,30,60,.88)';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 50, y + 0.2);
  };
  if (state.phase === 'lobby') {
    const dots = '.'.repeat(1 + (Math.floor(THREE / 400) % 3));
    pill(
      state.live && state.ohere && THREE - state.ot < 4000 && state.ord === false
        ? `${String(nameOf(opponent))} is reading How to play` + dots
        : `Waiting for ${String(nameOf(opponent))} to open it` + dots,
      mid - 20,
    );
  } else if (state.phase === 'count') {
    const rem = (state.goAt - THREE) / 1000,
      n = Math.ceil(rem),
      fr = 1 - (rem - Math.floor(rem)),
      s = ahBack(Math.min(1, fr / 0.25));
    ctx.save();
    ctx.translate(50, mid - 22);
    ctx.scale(s, s);
    ctx.translate(-50, -(mid - 22));
    cap(String(n), mid - 22, 20, PLAYER_COLORS[me]);
    ctx.restore();
    if (state.otaken + state.taken === 0) pill('Drag to move your mallet', mid + 14);
  } else if (state.phase === 'play' && THREE - state.goAt < 500) {
    const e = (THREE - state.goAt) / 500;
    ctx.globalAlpha = 1 - e;
    ctx.save();
    ctx.translate(50, mid - 22);
    const s = 1 + 0.3 * e;
    ctx.scale(s, s);
    ctx.translate(-50, -(mid - 22));
    cap('GO!', mid - 22, 16, PLAYER_COLORS[me]);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  if (state.live && (state.phase === 'play' || state.phase === 'count') && state.ot && THREE - state.ot > AH_SILENT)
    pill(`${String(nameOf(opponent))} lost connection…`, mid + 14, 'rgba(229,50,43,.92)');
  if (game.status === 'done') {
    if (!state.res0) state.res0 = THREE + 700;
    if (THREE >= state.res0) {
      ctx.setTransform(k, 0, 0, k, 0, 0);
      bowlingOverlay(ctx, viewHeight, {
        k: 'res',
        t: (THREE - state.res0) / 1000,
        w: game.winner === me ? 'win' : 'lose',
      });
    }
    if (!state.beat && THREE >= state.res0 + 350) {
      state.beat = 1;
      attempt(() => Reactions.winBeat(game));
      if (state.endT > -1e8) {
        const winner = game.winner;
        state.mood[winner] = { m: (CH.get(winner) || {}).win || 'cheer', t: THREE };
        state.mood[winner === 'p1' ? 'p2' : 'p1'] = {
          m: (CH.get(winner === 'p1' ? 'p2' : 'p1') || {}).lose || 'pout',
          t: THREE,
        };
      }
    }
  } else if (state.phase === 'play' && THREE % 1000 < 17) attempt(() => Reactions.warm(AH.MR * 0.47, ppu));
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
  myMove: game => !practice && game.status === 'active' && !(game.ah && game.ah.in && game.ah.in[me]),
  sub: game =>
    game.status !== 'active'
      ? 'Air Hockey'
      : game.ah && game.ah.in && game.ah.in[other(me)] && !game.ah.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  resLine: game => {
    const score = game.ah && game.ah.score;
    if (!score) return '';
    const winner = game.winner,
      l = winner === 'p1' ? 'p2' : 'p1';
    return `${score[winner] || 0} – ${score[l] || 0}`;
  },
  view(game) {
    return `<div class="cpstage ahstage"><div class="cvwrap ahwrap" id="ahhost"><canvas id="ahcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button>${game.status === 'done' ? `<div class="cpdone">${doneRow(game)}</div>` : ''}</div>`;
  },
  after(game) {
    ahMount(game);
  },
  async act(a, t, game) {
    if (a === 'hockey-start' || a === 'hockey-again') return this.start();
  },
};
/* the character card waits for the final goal beat (GOAL!, then YOU WON/LOST box) */
holdResultCard('hockey', game => {
  const state = AHS;
  if (!state || state.id !== game.id || !document.getElementById('ahcv')) return false;
  if (!state.endT) return true;
  return performance.now() - state.endT < 1500;
});
/* hide the done row while the character card is up (class, not:has) */
(() => {
  const f = () => {
    document.body.classList.toggle('ahcard', !!document.querySelector('body>.chres'));
  };
  attempt(() => new MutationObserver(f).observe(document.body, { childList: true }));
})();
