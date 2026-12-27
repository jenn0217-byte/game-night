const BBI = {};
function sfImgBB(p, mood) {
  const ch = CH.get(p),
    k = p + '|' + mood + '|' + JSON.stringify(ch);
  const v3 = (window.C3D && C3D.ver) || 0;
  let e = BBI[k],
    o3 = null;
  if (e && e._v !== v3) {
    o3 = e.complete && e.naturalWidth ? e : e._o;
    e = null;
  }
  if (!e) {
    e = BBI[k] = new Image();
    e._v = v3;
    e._o = o3;
    const svg = CH.svgFull(ch, mood);
    e._h = CH.vb(ch, mood)[1];
    e.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg.replace('<svg ', '<svg width="200" height="' + e._h + '" '));
  }
  return e.complete && e.naturalWidth ? e : e._o || null;
}
/*
 * Snowball Fight: rebuilt after Snowcraft (Nicholson NY, 1998). Angled snowfield, a horseshoe snow
 * fort on each side, three kids in parkas. Tap a kid to pick them, tap the snow to walk there, press
 * and hold to wind up (green bars), let go to lob toward your finger. Three hits knock a kid down. On
 * my own: levels vs the computer, one more kid each level. Live: you and the other player, three kids
 * each, first to win 2 rounds. Always landscape (drawn sideways on an upright phone).
 */
const SF = {
  W: 160,
  H: 90,
  KH: 10,
  HITS: 3,
  SPD: 21,
  RMIN: 18,
  RMAX: 160,
  CHG: 1,
  HOLD: 170,
  STUN: 0.55,
  COOL: 0.35,
  WIN: 2,
};
const sfFort = (fx, fy) => {
  const b = -Math.PI / 2 - 0.2,
    P = [];
  for (let i = 0; i < 9; i++) {
    const a = b - 1.75 + (i * 3.5) / 8;
    P.push([fx + Math.cos(a) * 10, fy + Math.sin(a) * 10 * 0.5]);
  }
  return P;
};
const SF_F1 = sfFort(110, 58),
  SF_F2 = SF_F1.map(([x, y]) => [SF.W - x, SF.H - y]),
  SF_FP = [...SF_F1, ...SF_F2];
const SF_START = [
  [138, 40],
  [110, 60],
  [134, 75],
];
const sfMine = (x, y) => x / SF.W + y / SF.H >= 1.12;
function sfClamp(x, y, mine) {
  x = Math.max(5, Math.min(SF.W - 5, x));
  y = Math.max(10, Math.min(SF.H - 3, y));
  const s = x / SF.W + y / SF.H,
    lim = mine ? 1.12 : 0.88;
  if (mine ? s < lim : s > lim) {
    const d = (lim - s) / (1 / SF.W ** 2 + 1 / SF.H ** 2);
    x += d / SF.W;
    y += d / SF.H;
  }
  return [x, y];
}
const sfInFort = (x, y, r) => SF_FP.some(([px, py]) => (x - px) ** 2 + ((y - py) / 0.62) ** 2 < r * r);
function sfKid(x, y, mine) {
  return {
    x,
    y,
    tx: x,
    ty: y,
    mine,
    hits: 0,
    down: 0,
    downT: 0,
    stun: 0,
    charge: 0,
    chg: false,
    cool: 0,
    throwT: -9e9,
    hitT: -9e9,
    walk: 0,
    fx: mine ? -1 : 1,
    moving: false,
    cd: 1 + Math.random() * 1.5,
    mv: 1 + Math.random() * 3,
    seed: Math.random() * 99,
  };
}
const sfShade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  const m = f < 0 ? 0 : 255,
    a = Math.abs(f);
  r = Math.round(r + (m - r) * a);
  g = Math.round(g + (m - g) * a);
  b = Math.round(b + (m - b) * a);
  return `rgb(${r},${g},${b})`;
};
const SF_PAL = [
  ['Pink', '#FF2D87'],
  ['Blue', '#1F6BFF'],
  ['Red', '#D7263D'],
  ['Orange', '#FF8A1F'],
  ['Yellow', '#F2C200'],
  ['Green', '#2E9E3E'],
  ['Purple', '#7B3FE4'],
  ['Teal', '#0FA3A3'],
];
const sfIsK = p => {
  const a = wantsPink(p),
    b = wantsPink(other(p));
  return a || (!a && !b && p === 'p2');
};
function sfRaw(p) {
  const g = cur(),
    c = g && g.type === 'bb' && g.bb && g.bb.col && g.bb.col[p];
  if (c) return c;
  if (p === me) {
    try {
      const l = Saved.get('gn-snow-col-' + me);
      if (l && (sfIsK(p) || l !== '#FF2D87')) return l;
    } catch (e) {
      report(e);
    }
  }
  return sfIsK(p) ? '#FF2D87' : '#1F6BFF';
}
function sfColOf(p) {
  const c = sfRaw(p),
    o = sfRaw(other(p));
  if (c !== o) return c;
  if (sfIsK(p)) return c;
  return SF_PAL.map(x => x[1]).find(x => x !== o && x !== '#FF2D87');
}
const sfCol = w => {
  const S = SnowballState;
  if (w === 'me') return sfColOf(me);
  if (S && S.mode === 'live') return sfColOf(other(me));
  return sfColOf(me) === '#2E9E3E' ? '#D7263D' : '#2E9E3E';
};
const sfBest = {
  get() {
    return +Saved.get('gn-snow-best') || 0;
  },
  set(v) {
    try {
      if (v > sfBest.get()) Saved.set('gn-snow-best', String(v));
    } catch (e) {
      report(e);
    }
  },
};
let SnowballState = null;
G.bb = {
  title: 'Snowball Fight',
  blurb: 'Snowcraft-style. Wind up, lob snowballs over the forts. On your own or live together.',
  modal() {
    return `<h2>Snowball Fight</h2><p class="sub">The classic snowball fight. Tap a kid, tap the snow to walk, press and hold to wind up and let go to throw. Three hits knock a kid down. Play levels on your own, or both play live: first to win 2 rounds.</p>${startRow('bb')}`;
  },
  async start() {
    await create(base('bb', { bb: { in: { [me]: 1 }, go: 0, n: 1 } }));
  },
  myMove: g => g.status === 'active' && !(g.bb && g.bb.in && g.bb.in[me]),
  busy: g => g.status === 'active' && !!(SnowballState && SnowballState.id === g.id && SnowballState.mode === 'live'),
  sub: g =>
    g.status !== 'active'
      ? 'Snowball Fight'
      : g.bb && g.bb.in && g.bb.in[other(me)] && !g.bb.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  view(g) {
    return `<div class="cpstage bbstage sfstage"><div class="cvwrap bbwrap" id="bbhost"><canvas id="sfcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button><div class="sfov" id="sfov"></div>${(() => {
      let off = Visit.get('gn-sfturn') === '1';
      return `<button type="button" class="sfturn${off ? ' off' : ''}" data-sfturn="1"><span class="sfph" aria-hidden="true"></span><b>Turn your phone sideways</b><small>Snowball Fight plays wide. Tap to play like this.</small></button>`;
    })()}</div>`;
  },
  after(g) {
    sfMount(g);
  },
  async act(a, t, g) {
    if (a === 'bb-start' || a === 'bb-again') return this.start();
    if (!g) return;
    if (a === 'bb-col') {
      const c = t && t.dataset && t.dataset.c;
      if (!c) return;
      Saved.set('gn-snow-col-' + me, c);
      if (SnowballState) SnowballState.ui = null;
      return upd(g, { bb: { col: { [me]: c } } });
    }
    if (a === 'bb-solo') return sfSolo(g);
    if (a === 'bb-live') return sfLive(g);
    if (a === 'bb-menu') return sfMenu(g);
  },
};
document.addEventListener(
  'click',
  e => {
    const t = e.target.closest && e.target.closest('[data-sfturn]');
    if (!t) return;
    e.stopPropagation();
    e.preventDefault();
    t.classList.add('off');
    Visit.set('gn-sfturn', '1');
  },
  true,
);
function sfLivePath(id, p) {
  return 'live/' + id + '_' + p;
}
function sfNew(g) {
  if (SnowballState && SnowballState.unsub)
    try {
      SnowballState.unsub();
    } catch (e) {
      report(e);
    }
  SnowballState = {
    id: g.id,
    mode: 'menu',
    phase: 'menu',
    level: 0,
    mine: SF_START.map(([x, y]) => sfKid(x, y, true)),
    them: SF_START.map(([x, y]) => sfKid(SF.W - x, SF.H - y, false)),
    balls: [],
    fx: [],
    marks: [],
    sel: 0,
    press: null,
    opp: { here: false, t: 0, ready: false, seen: {}, lost: 0 },
    myLost: 0,
    oppLost: 0,
    th: [],
    seq: 0,
    lastSend: 0,
    dirty: true,
    ui: null,
    msg: '',
    msgT: 0,
    cache: {},
    loop: 0,
  };
}
try {
  const st = document.createElement('style');
  st.textContent =
    '@media (orientation:landscape){body.gn-sfwide .wrap{max-width:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}}@media (orientation:landscape) and (max-height:480px){.sfov{padding-bottom:1%!important;gap:6px!important}}';
  document.head.appendChild(st);
  setInterval(() => {
    if (!document.getElementById('sfcv')) document.body.classList.remove('gn-sfwide');
  }, 600);
  addEventListener('resize', () => {
    const g = cur && cur();
    if (g && g.type === 'bb' && document.getElementById('sfcv')) setTimeout(() => sfMount(g), 60);
  });
} catch (e) {
  report(e);
}
function sfMount(g) {
  const cv = document.getElementById('sfcv');
  if (!cv) return;
  document.body.classList.add('gn-sfwide');
  const host = cv.parentElement,
    wrap = document.querySelector('.wrap'),
    stage = host.closest('.cpstage');
  const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  const w = host.clientWidth || 360,
    h = Math.max(200, Math.round(vh - host.getBoundingClientRect().top)),
    dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  if (!SnowballState || SnowballState.id !== g.id) sfNew(g);
  const S = SnowballState;
  S.cv = cv;
  S.dpr = dpr;
  S.cw = w;
  S.ch = h;
  S.rot = h > w;
  S.Lw = S.rot ? h : w;
  S.Lh = S.rot ? w : h;
  S.sc = Math.min(S.Lw / SF.W, S.Lh / SF.H);
  S.ox = (S.Lw - SF.W * S.sc) / 2;
  S.oy = (S.Lh - SF.H * S.sc) / 2;
  const res = Math.round(SF.KH * S.sc * dpr);
  if (S.res !== res) {
    S.res = res;
    S.cache = {};
  }
  if (g.status === 'done' && S.mode === 'live' && S.phase !== 'over') {
    S.phase = 'over';
  }
  const ov = document.getElementById('sfov');
  if (ov) {
    Object.assign(ov.style, {
      width: S.Lw + 'px',
      height: S.Lh + 'px',
      transform: `translate(-50%,-50%)${S.rot ? ' rotate(90deg)' : ''}`,
      top: h / 2 + 'px',
    });
  }
  S.ui = null;
  sfUI();
  sfInput(cv);
  if (!S.loop) {
    S.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!document.getElementById('sfcv') || SnowballState !== S) {
        S.loop = 0;
        if (S.unsub && SnowballState !== S) {
          try {
            S.unsub();
          } catch (e) {
            report(e);
          }
          S.unsub = null;
        }
        return;
      }
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      try {
        sfStep(dt, t);
        sfDraw(t);
      } catch (e) {
        console.error(e);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
/* screen <-> field */
function sfToW(e) {
  const S = SnowballState,
    r = S.cv.getBoundingClientRect(),
    sx = e.clientX - r.left,
    sy = e.clientY - r.top,
    lx = S.rot ? sy : sx,
    ly = S.rot ? S.cw - sx : sy;
  return [(lx - S.ox) / S.sc, (ly - S.oy) / S.sc];
}
function sfLand(c, k, ox, oy) {
  const S = SnowballState,
    d = S.dpr;
  if (S.rot) c.setTransform(0, d * k, -d * k, 0, d * (S.cw - oy), d * ox);
  else c.setTransform(d * k, 0, 0, d * k, d * ox, d * oy);
}
/* touch: tap your kid to pick them, tap the snow to walk, press and hold to wind up, let go to throw toward your finger */
function sfInput(cv) {
  if (cv._sf) return;
  cv._sf = 1;
  cv.addEventListener('pointerdown', e => {
    const S = SnowballState;
    if (!S || !['play', 'level', 'count'].includes(S.phase) || S.press) return;
    e.preventDefault();
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (e) {
      report(e);
    }
    const [x, y] = sfToW(e);
    let on = -1,
      best = (S.gifts || []).some(g => Math.hypot(g.x - x, g.y - 2 - y) < 4) ? 0 : 7.5;
    S.mine.forEach((K, i) => {
      if (K.down) return;
      const d = Math.hypot(x - K.x, (y - (K.y - 4)) * 1.1);
      if (d < best) {
        best = d;
        on = i;
      }
    });
    if (on >= 0 && on !== S.sel) {
      S.sel = on;
      gnSfx('tap');
    }
    S.press = { id: e.pointerId, x, y, t: performance.now(), on: on >= 0, chg: false };
  });
  cv.addEventListener('pointermove', e => {
    const S = SnowballState;
    if (!S || !S.press || e.pointerId !== S.press.id) return;
    const [x, y] = sfToW(e);
    S.press.x = x;
    S.press.y = y;
  });
  const up = e => {
    const S = SnowballState;
    if (!S || !S.press || e.pointerId !== S.press.id) return;
    const P = S.press;
    S.press = null;
    const K = S.mine[S.sel];
    if (!K) return;
    if (P.chg) {
      if (K.chg && S.phase === 'play') {
        const A = sfAim(K, P.x, P.y);
        sfThrow(K, A.x, A.y, A.pw, 'me');
        sfCoach('throw');
      } else {
        K.chg = false;
        K.charge = 0;
      }
      return;
    }
    if (!P.on && S.phase === 'play' && !K.down && K.stun <= 0) {
      const [tx, ty] = sfClamp(P.x, P.y, true);
      K.tx = tx;
      K.ty = ty;
      K.moving = true;
      sfCoach('walk');
      S.marks.push({ x: tx, y: ty, t: performance.now() });
      S.dirty = true;
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', e => {
    const S = SnowballState;
    if (S && S.press && e.pointerId === S.press.id) {
      const K = S.mine[S.sel];
      if (K) {
        K.chg = false;
        K.charge = 0;
      }
      S.press = null;
    }
  });
}
/* aim: the ball lands where you let go; on or near an enemy kid it locks onto that kid's feet, leading a walking kid */
function sfAim(K, x, y) {
  const S = SnowballState;
  let lk = null,
    bd = 1e9;
  for (const E of S.them) {
    if (E.down) continue;
    const ks = E.big ? 1.35 : 1,
      ex = x - E.x,
      ey = y - E.y;
    if (Math.abs(ex) < 6.2 * ks && ey > -(SF.KH + 3) * ks && ey < 4.2) {
      const d = Math.abs(ex) + Math.abs(ey + SF.KH * ks * 0.4) * 0.6;
      if (d < bd) {
        bd = d;
        lk = E;
      }
    }
  }
  let tx = x,
    ty = y;
  if (lk) {
    tx = lk.x;
    ty = lk.y;
    const mx = lk.tx - lk.x,
      my = lk.ty - lk.y,
      ml = Math.hypot(mx, my);
    if (ml > 0.4) {
      const d0 = Math.hypot(tx - K.x, ty - K.y),
        fl = 0.3 + d0 / 118,
        ld = Math.min(ml, SF.SPD * (lk.big ? 0.7 : 1) * fl * 0.85);
      tx += (mx / ml) * ld;
      ty += (my / ml) * ld;
    }
  }
  const L = Math.hypot(tx - K.x, ty - K.y);
  return { x: tx, y: ty, pw: Math.max(0, Math.min(1, (L - SF.RMIN) / (SF.RMAX - SF.RMIN))), lock: lk };
}
function sfThrow(K, ax, ay, pw, by) {
  const S = SnowballState;
  let dx = ax - K.x,
    dy = ay - K.y,
    L = Math.hypot(dx, dy);
  if (L < 0.5) {
    dx = K.mine ? -1 : 1;
    dy = K.mine ? -0.55 : 0.55;
    L = Math.hypot(dx, dy);
  }
  dx /= L;
  dy /= L;
  let big = 0,
    angs = [0];
  if (by === 'me' && S.power) {
    if (S.power === 'big') big = 1;
    else angs = [0, -0.2, 0.2];
    S.power = null;
    S.dirty = true;
  }
  if (K.big && Math.random() < 0.5) big = 1;
  const dist = SF.RMIN + Math.max(0, Math.min(1, pw)) * (SF.RMAX - SF.RMIN);
  for (const a of angs) {
    const ux = dx * Math.cos(a) - dy * Math.sin(a),
      uy = dx * Math.sin(a) + dy * Math.cos(a),
      b = {
        x0: K.x + ux * 1.6,
        y0: K.y + uy * 0.6,
        tx: K.x + ux * dist,
        ty: K.y + uy * dist,
        dur: 0.3 + dist / 118,
        pk: 2.4 + dist * 0.085,
        t: 0,
        by,
        big,
      };
    S.balls.push(b);
    if (by === 'me' && S.mode === 'live') {
      S.th.push({
        i: S.id.slice(-4) + me + S.seq++,
        x0: +b.x0.toFixed(2),
        y0: +b.y0.toFixed(2),
        tx: +b.tx.toFixed(2),
        ty: +b.ty.toFixed(2),
        dur: +b.dur.toFixed(3),
        pk: +b.pk.toFixed(2),
        g: big,
      });
      if (S.th.length > 8) S.th.shift();
    }
  }
  K.chg = false;
  K.charge = 0;
  K.cool = SF.COOL;
  K.throwT = performance.now();
  K.fx = dx < 0 ? -1 : 1;
  K.moving = false;
  K.tx = K.x;
  K.ty = K.y;
  sfSnd(big ? 'big' : 'throw');
  if (by === 'me' && S.mode === 'live') sfSend(true);
}
/* a hit: knocks, combo and score for your throws, and a word that pops up */
function sfHit(K, b, T, n) {
  const S = SnowballState,
    counts = S.mode === 'solo' || b.by === 'opp';
  if (counts) {
    K.hits = Math.min(K.mh || SF.HITS, K.hits + n);
    K.hitT = T;
    K.stun = SF.STUN;
    K.chg = false;
    K.charge = 0;
    K.moving = false;
    K.tx = K.x;
    K.ty = K.y;
    sfSnd('hit');
    if (K.mine) {
      S.shakeT = T;
      S.dirty = true;
      gnImpact('light');
    }
    if (K.hits >= (K.mh || SF.HITS)) {
      K.down = 1;
      K.downT = T;
      sfSnd('down');
    }
  } else sfSnd('hit');
  if (b.by === 'me') {
    S.combo = T - (S.lastHitT || 0) < 2500 ? (S.combo || 1) + 1 : 1;
    S.lastHitT = T;
    const words = ['', 'Bonk!', 'Double!', 'Triple!', 'Snowstorm!'],
      w = K.down ? 'Down!' : words[Math.min(4, S.combo)];
    if (S.mode === 'solo') {
      S.score = (S.score || 0) + 10 * n + (K.down ? 25 : 0) + (S.combo > 1 ? 5 * (S.combo - 1) : 0);
    }
    (S.pops || (S.pops = [])).push({
      x: K.x,
      y: K.y - SF.KH * (K.big ? 1.35 : 1) - 3,
      t: T,
      w,
      big: S.combo > 1 || K.down,
    });
  }
}
function sfSplash(b, x, y, T, skip) {
  const S = SnowballState,
    tgt = b.by === 'me' ? S.them : S.mine;
  for (const K of tgt) {
    if (K === skip || K.down) continue;
    if (Math.hypot(K.x - x, (K.y - y) * 1.3) < (b.by === 'ai' ? 6 : 7.5)) sfHit(K, b, T, 1);
  }
}
function sfSnd(k) {
  try {
    const A = window.gameAudio || (window.gameAudio = new (window.AudioContext || window.webkitAudioContext)()),
      t = A.currentTime;
    if (!A.__nz) {
      const b = A.createBuffer(1, A.sampleRate * 0.5, A.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      A.__nz = b;
    }
    const noise = (dur, type, f0, f1, vol, q) => {
      const s = A.createBufferSource(),
        f = A.createBiquadFilter(),
        g = A.createGain();
      s.buffer = A.__nz;
      f.type = type;
      f.Q.value = q || 1;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(A.destination);
      s.start(t);
      s.stop(t + dur + 0.02);
    };
    const tone = (f0, f1, dur, vol, type, at) => {
      const o = A.createOscillator(),
        g = A.createGain(),
        t0 = t + (at || 0);
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(A.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    };
    if (k === 'throw') noise(0.16, 'bandpass', 900, 2600, 0.09, 1.4);
    else if (k === 'hit') {
      noise(0.14, 'lowpass', 2400, 300, 0.22);
      tone(170, 80, 0.12, 0.12);
    } else if (k === 'land') noise(0.08, 'lowpass', 1400, 500, 0.05);
    else if (k === 'down') {
      noise(0.22, 'lowpass', 900, 150, 0.2);
      tone(330, 140, 0.32, 0.08, 'triangle');
    } else if (k === 'big') noise(0.28, 'bandpass', 500, 1800, 0.13, 1.1);
    else if (k === 'gift') {
      tone(660, 990, 0.16, 0.08, 'triangle');
      tone(990, 1320, 0.22, 0.07, 'triangle', 0.1);
    } else if (k === 'lvl') {
      tone(784, 784, 0.18, 0.07, 'sine');
      tone(1046, 1046, 0.3, 0.07, 'sine', 0.14);
    }
  } catch (e) {
    report(e);
  }
}
