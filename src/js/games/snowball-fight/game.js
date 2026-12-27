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
      const l = localStorage.getItem('gn-snow-col-' + me);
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
  const S = SFS;
  if (w === 'me') return sfColOf(me);
  if (S && S.mode === 'live') return sfColOf(other(me));
  return sfColOf(me) === '#2E9E3E' ? '#D7263D' : '#2E9E3E';
};
const sfBest = {
  get() {
    try {
      return +localStorage.getItem('gn-snow-best') || 0;
    } catch (_) {
      return 0;
    }
  },
  set(v) {
    try {
      if (v > sfBest.get()) localStorage.setItem('gn-snow-best', String(v));
    } catch (e) {
      report(e);
    }
  },
};
let SFS = null;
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
  busy: g => g.status === 'active' && !!(SFS && SFS.id === g.id && SFS.mode === 'live'),
  sub: g =>
    g.status !== 'active'
      ? 'Snowball Fight'
      : g.bb && g.bb.in && g.bb.in[other(me)] && !g.bb.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  view(g) {
    return `<div class="cpstage bbstage sfstage"><div class="cvwrap bbwrap" id="bbhost"><canvas id="sfcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button><div class="sfov" id="sfov"></div>${(() => {
      let off = 0;
      try {
        off = sessionStorage.getItem('gn-sfturn') === '1';
      } catch (e) {
        report(e);
      }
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
      try {
        localStorage.setItem('gn-snow-col-' + me, c);
      } catch (e) {
        report(e);
      }
      if (SFS) SFS.ui = null;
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
    try {
      sessionStorage.setItem('gn-sfturn', '1');
    } catch (e) {
      report(e);
    }
  },
  true,
);
function sfLivePath(id, p) {
  return 'live/' + id + '_' + p;
}
function sfNew(g) {
  if (SFS && SFS.unsub)
    try {
      SFS.unsub();
    } catch (e) {
      report(e);
    }
  SFS = {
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
  if (!SFS || SFS.id !== g.id) sfNew(g);
  const S = SFS;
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
      if (!document.getElementById('sfcv') || SFS !== S) {
        S.loop = 0;
        if (S.unsub && SFS !== S) {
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
  const S = SFS,
    r = S.cv.getBoundingClientRect(),
    sx = e.clientX - r.left,
    sy = e.clientY - r.top,
    lx = S.rot ? sy : sx,
    ly = S.rot ? S.cw - sx : sy;
  return [(lx - S.ox) / S.sc, (ly - S.oy) / S.sc];
}
function sfLand(c, k, ox, oy) {
  const S = SFS,
    d = S.dpr;
  if (S.rot) c.setTransform(0, d * k, -d * k, 0, d * (S.cw - oy), d * ox);
  else c.setTransform(d * k, 0, 0, d * k, d * ox, d * oy);
}
/* touch: tap your kid to pick them, tap the snow to walk, press and hold to wind up, let go to throw toward your finger */
function sfInput(cv) {
  if (cv._sf) return;
  cv._sf = 1;
  cv.addEventListener('pointerdown', e => {
    const S = SFS;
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
      try {
        gnSfx('tap');
      } catch (e) {
        report(e);
      }
    }
    S.press = { id: e.pointerId, x, y, t: performance.now(), on: on >= 0, chg: false };
  });
  cv.addEventListener('pointermove', e => {
    const S = SFS;
    if (!S || !S.press || e.pointerId !== S.press.id) return;
    const [x, y] = sfToW(e);
    S.press.x = x;
    S.press.y = y;
  });
  const up = e => {
    const S = SFS;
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
    const S = SFS;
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
  const S = SFS;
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
  const S = SFS;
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
  const S = SFS,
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
      try {
        gnImpact('light');
      } catch (e) {
        report(e);
      }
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
  const S = SFS,
    tgt = b.by === 'me' ? S.them : S.mine;
  for (const K of tgt) {
    if (K === skip || K.down) continue;
    if (Math.hypot(K.x - x, (K.y - y) * 1.3) < (b.by === 'ai' ? 6 : 7.5)) sfHit(K, b, T, 1);
  }
}
function sfSnd(k) {
  try {
    const A = window.__sfAC || (window.__sfAC = new (window.AudioContext || window.webkitAudioContext)()),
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
/* modes */
function sfMenu(g) {
  const S = SFS;
  if (!S) return;
  if (S.unsub) {
    try {
      S.unsub();
    } catch (e) {
      report(e);
    }
    S.unsub = null;
  }
  if (S.myDoc) {
    try {
      S.myDoc.set({ gone: 1, at: Date.now() });
    } catch (e) {
      report(e);
    }
    S.myDoc = null;
  }
  S.mode = 'menu';
  S.phase = 'menu';
  S.balls = [];
  S.fx = [];
  S.mine = SF_START.map(([x, y]) => sfKid(x, y, true));
  S.them = SF_START.map(([x, y]) => sfKid(SF.W - x, SF.H - y, false));
  S.ui = null;
  sfUI();
}
function sfSolo(g) {
  const S = SFS;
  if (!S) return;
  S.mode = 'solo';
  S.score = 0;
  S.power = null;
  sfLevel(1);
}
function sfLevel(n) {
  const S = SFS;
  S.level = n;
  S.gifts = [];
  S.giftT = 0;
  S.balls = [];
  S.fx = [];
  S.marks = [];
  S.mine = SF_START.map(([x, y]) => sfKid(x, y, true));
  S.sel = 0;
  const cnt = Math.min(12, 2 + n),
    them = [];
  let tries = 0;
  while (them.length < cnt && tries++ < 800) {
    const x = 6 + Math.random() * 82,
      y = 12 + Math.random() * 50;
    if (x / SF.W + y / SF.H <= 0.86 && !sfInFort(x, y, 4.5) && them.every(K => Math.hypot(K.x - x, K.y - y) > 7.5))
      them.push(sfKid(x, y, false));
  }
  if (n >= 3 && them.length) {
    them[0].big = 1;
    them[0].mh = 5;
  }
  them.forEach((K, i) => {
    K.tx = K.x;
    K.ty = K.y;
    K.x = -4 - (i % 3) * 3.5 - Math.floor(i / 3) * 2;
    K.y = 24 + i * 3.1;
    K.moving = true;
    K.fx = 1;
    K.cd = 2.4 + i * 0.45;
    K.mv = 5 + Math.random() * 3;
  });
  S.them = them;
  S.phase = 'level';
  S.greetAt = n === 1 ? performance.now() : 0;
  S.goAt = performance.now() + (n === 1 ? 3400 : 1900);
  S.ui = null;
  sfUI();
  sfSnd('lvl');
}
function sfLive(g) {
  const S = SFS;
  if (!S || !store.db || practice) return sfSolo(g);
  S.mode = 'live';
  S.myLost = 0;
  S.oppLost = 0;
  S.opp = { here: false, t: 0, ready: false, seen: {}, lost: 0 };
  S.th = [];
  sfRound();
  S.phase = 'lobby';
  S.myDoc = store.db.doc(sfLivePath(g.id, me));
  try {
    S.unsub = store.db.doc(sfLivePath(g.id, other(me))).onSnapshot(
      s => {
        const d = s.exists ? s.data() : null;
        if (d && SFS === S) sfOnOpp(d);
      },
      () => {},
    );
  } catch (e) {
    report(e);
  }
  sfSend(true);
  if (g.status === 'active' && !(g.bb && g.bb.in && g.bb.in[me])) upd(g, { bb: { in: { [me]: 1 } } });
  S.ui = null;
  sfUI();
}
function sfRound() {
  const S = SFS;
  S.gifts = [];
  S.power = null;
  S.giftT = 0;
  S.balls = [];
  S.fx = [];
  S.marks = [];
  S.mine = SF_START.map(([x, y]) => sfKid(x, y, true));
  S.them = SF_START.map(([x, y]) => sfKid(SF.W - x, SF.H - y, false));
  S.sel = 0;
  S.phase = 'count';
  S.goAt = performance.now() + 3000;
  S.ui = null;
  sfUI();
  S.dirty = true;
}
/* live: each phone owns its own three kids; the other phone's throws fly here and this phone decides if its kids are hit */
function sfSend(force) {
  const S = SFS;
  if (!S || !S.myDoc) return;
  const n = performance.now();
  if (!force && n - S.lastSend < (S.dirty ? 95 : 450)) return;
  S.lastSend = n;
  S.dirty = false;
  S.myDoc
    .set({
      k: S.mine.map(K => [
        +K.x.toFixed(2),
        +K.y.toFixed(2),
        K.hits,
        K.down,
        K.chg ? 2 : n - K.throwT < 260 ? 3 : K.moving ? 1 : 0,
        +K.charge.toFixed(2),
        K.fx,
      ]),
      th: S.th.slice(-8),
      gf: (S.gifts || []).map(g => [+g.x.toFixed(1), +g.y.toFixed(1), g.k]),
      lost: S.myLost,
      ready: 1,
      ph: S.phase,
      at: Date.now(),
    })
    .catch(() => {});
}
function sfOnOpp(d) {
  const S = SFS,
    O = S.opp,
    n = performance.now();
  if (d.gone) {
    O.here = false;
    return;
  }
  O.here = true;
  O.t = n;
  O.ready = !!d.ready;
  O.ph = d.ph;
  S.oppGifts = (d.gf || []).map(([x, y, k]) => ({ x: SF.W - x, y: SF.H - y, k }));
  (d.k || []).forEach((a, i) => {
    const K = S.them[i];
    if (!K) return;
    K.tx = SF.W - a[0];
    K.ty = SF.H - a[1];
    if (!K.seen) {
      K.x = K.tx;
      K.y = K.ty;
      K.seen = 1;
    }
    if (a[2] > K.hits) {
      K.hitT = n;
      K.stun = SF.STUN;
    }
    K.hits = a[2];
    if (a[3] && !K.down) {
      K.down = 1;
      K.downT = n;
      sfSnd('down');
    }
    if (!a[3]) K.down = 0;
    K.chg = a[4] === 2;
    K.charge = a[5] || 0;
    if (a[4] === 3 && n - K.throwT > 400) K.throwT = n;
    K.moving = a[4] === 1;
    K.fx = -a[6];
  });
  (d.th || []).forEach(b => {
    if (O.seen[b.i]) return;
    O.seen[b.i] = 1;
    if (S.phase !== 'play') return;
    S.balls.push({
      x0: SF.W - b.x0,
      y0: SF.H - b.y0,
      tx: SF.W - b.tx,
      ty: SF.H - b.ty,
      dur: b.dur,
      pk: b.pk,
      t: 0,
      by: 'opp',
      big: b.g ? 1 : 0,
    });
    sfSnd('throw');
  });
  if ((d.lost || 0) > S.oppLost) {
    S.oppLost = d.lost;
    if (S.phase === 'play' || S.phase === 'count') sfRoundEnd(true);
  }
}
function sfRoundEnd(iWon) {
  const S = SFS;
  S.phase = 'rend';
  S.rendAt = performance.now() + 2800;
  S.rendWin = iWon;
  S.ui = null;
  sfUI();
  if (iWon)
    try {
      gnImpact('light');
    } catch (e) {
      report(e);
    }
}
/* the game clock */
function sfStep(dt, T) {
  const S = SFS,
    g = cur();
  if (!S || !g || g.type !== 'bb') return;
  if (S.mode === 'live' && g.status === 'done' && S.phase !== 'over') {
    S.phase = 'over';
    S.ui = null;
    sfUI();
  }
  if (S.phase === 'lobby') {
    const O = S.opp;
    if (O.here && O.ready && T - O.t < 6000 && O.ph !== 'over') {
      S.phase = 'count';
      S.goAt = T + 3000;
      S.ui = null;
      sfUI();
    }
  }
  if ((S.phase === 'level' || S.phase === 'count') && T >= S.goAt) {
    S.phase = 'play';
    S.ui = null;
    sfUI();
  }
  if (S.phase === 'rend' && T >= S.rendAt) {
    if (S.myLost >= SF.WIN || S.oppLost >= SF.WIN) {
      S.phase = 'over';
      S.ui = null;
      sfUI();
      if (!S.reported) {
        S.reported = 1;
        const sc = { [me]: S.oppLost, [other(me)]: S.myLost };
        if (S.myLost >= SF.WIN && S.oppLost >= SF.WIN) {
          if (me === 'p1') upd(g, { status: 'done', winner: 'tie', bb: { score: sc } });
        } else if (S.myLost >= SF.WIN) upd(g, { status: 'done', winner: other(me), bb: { score: sc } });
      }
    } else sfRound();
  }
  if (S.phase === 'won' && T >= S.nextAt) sfLevel(S.level + 1);
  const play = S.phase === 'play';
  /* wind-up from a held press */
  if (S.press && !S.press.chg && T - S.press.t > SF.HOLD && play) {
    const k = S.mine[S.sel];
    if (!k || k.down || k.stun > 0 || k.cool > 0) {
      const r = S.mine
        .map((K, i) => [K, i])
        .filter(([K]) => !K.down && K.stun <= 0 && K.cool <= 0)
        .sort(
          (a, b) =>
            Math.hypot(a[0].x - S.press.x, a[0].y - S.press.y) - Math.hypot(b[0].x - S.press.x, b[0].y - S.press.y),
        )[0];
      if (r) S.sel = r[1];
    }
  }
  const P = S.press,
    K0 = S.mine[S.sel];
  if (P && !P.chg && T - P.t > SF.HOLD && K0 && !K0.down && K0.stun <= 0 && K0.cool <= 0 && play) {
    P.chg = true;
    K0.chg = true;
    K0.charge = 0;
    K0.moving = false;
    K0.tx = K0.x;
    K0.ty = K0.y;
    S.dirty = true;
  }
  if (K0 && K0.down) {
    const nx = S.mine.findIndex(K => !K.down);
    if (nx >= 0) S.sel = nx;
  }
  const ownAll = S.mode === 'live' ? S.mine : [...S.mine, ...S.them];
  for (const K of [...S.mine, ...S.them]) {
    K.stun = Math.max(0, K.stun - dt);
    K.cool = Math.max(0, K.cool - dt);
    if (K.chg && ownAll.includes(K)) {
      const P1 = S.press;
      if (K.mine && K === S.mine[S.sel] && P1 && P1.chg) {
        const tg = Math.max(0, Math.min(1, (Math.hypot(P1.x - K.x, P1.y - K.y) - SF.RMIN) / (SF.RMAX - SF.RMIN)));
        K.charge += (tg - K.charge) * Math.min(1, dt * 14);
      } else K.charge = Math.min(1, K.charge + dt / SF.CHG);
    }
    if (K.down) continue;
    if (!ownAll.includes(K)) {
      /* the other phone's kids glide toward where they were last heard */ const dx = K.tx - K.x,
        dy = K.ty - K.y,
        L = Math.hypot(dx, dy);
      if (L > 0.05) {
        K.x += dx * Math.min(1, dt * 10);
        K.y += dy * Math.min(1, dt * 10);
        K.walk += dt;
        if (Math.abs(dx) > 0.2) K.fx = dx < 0 ? -1 : 1;
      }
      continue;
    }
    if (K.moving && K.stun <= 0 && !K.chg) {
      const dx = K.tx - K.x,
        dy = K.ty - K.y,
        L = Math.hypot(dx, dy);
      if (L < 0.4) {
        K.moving = false;
        S.dirty = true;
      } else {
        const st = Math.min(L, SF.SPD * (K.big ? 0.7 : 1) * dt),
          nx = K.x + (dx / L) * st,
          ny = K.y + (dy / L) * st;
        if (sfInFort(nx, ny, 2.4)) {
          if (!sfInFort(nx, K.y, 2.4)) K.x = nx;
          else if (!sfInFort(K.x, ny, 2.4)) K.y = ny;
          else K.moving = false;
        } else {
          K.x = nx;
          K.y = ny;
        }
        K.walk += dt;
        K.fx = dx < 0 ? -1 : 1;
        if (K.mine) S.dirty = true;
      }
    }
  }
  if (S.mode === 'solo' && play) sfAI(dt, T);
  /* snowballs: a lob from the hand to where the power sends it; low enough to hit a kid or a fort on the way */
  for (const b of S.balls) {
    if (b.dead) continue;
    b.t += dt;
    const u = Math.min(1, b.t / b.dur),
      x = b.x0 + (b.tx - b.x0) * u,
      y = b.y0 + (b.ty - b.y0) * u,
      z = 7.5 * (1 - u) + b.pk * 4 * u * (1 - u);
    b.x = x;
    b.y = y;
    b.z = z;
    if (!b.big && u > 0.12 && z < 4.6 && sfInFort(x, y, 3.4)) {
      b.dead = 1;
      S.fx.push({ x, y: y - z, t: T, k: 'puff' });
      sfSnd('land');
      continue;
    }
    const tgt = b.by === 'me' ? S.them : S.mine,
      wd = b.by !== 'ai',
      R0 = b.big ? (wd ? 5.8 : 4.2) : wd ? 4.5 : 2.9,
      Y0 = wd ? 3.8 : 2.2,
      Y1 = wd ? 3 : 1.8,
      Z0 = wd ? 2 : 0.4;
    for (const K of tgt) {
      if (K.down) continue;
      const ks = K.big ? 1.35 : 1;
      if (Math.abs(x - K.x) < R0 * ks && y - K.y > -Y0 * ks && y - K.y < Y1 * ks && z < SF.KH * ks + Z0) {
        b.dead = 1;
        S.fx.push({ x, y: y - z, t: T, k: b.big ? 'boom' : 'bonk' });
        sfHit(K, b, T, b.big ? 2 : 1);
        if (b.big) sfSplash(b, x, y, T, K);
        break;
      }
    }
    if (!b.dead && u >= 1) {
      b.dead = 1;
      S.fx.push({ x, y, t: T, k: b.big ? 'boom' : 'land' });
      sfSnd(b.big ? 'hit' : 'land');
      if (b.big) sfSplash(b, x, y, T, null);
    }
  }
  /* gifts: every so often a present drops on your side; walk a kid to it */
  if (play && S.mode !== 'menu') {
    if (!S.giftT) S.giftT = T + 8000;
    S.gifts = S.gifts || [];
    S.gifts = S.gifts.filter(g => T - g.t < 15000);
    if (T > S.giftT) {
      S.giftT = T + 12000 + Math.random() * 8000;
      if (!S.gifts.length)
        for (let i = 0; i < 40; i++) {
          const x = 96 + Math.random() * 58,
            y = 46 + Math.random() * 40;
          if (sfMine(x, y) && !sfInFort(x, y, 5) && S.mine.every(K => Math.hypot(K.x - x, K.y - y) > 6)) {
            S.gifts.push({ x, y, k: ['big', 'triple', 'cocoa'][Math.floor(Math.random() * 3)], t: T });
            sfSnd('lvl');
            S.dirty = true;
            break;
          }
        }
    }
    for (const g of S.gifts) {
      const K = S.mine.find(K => !K.down && Math.hypot(K.x - g.x, (K.y - g.y) * 1.2) < 3.4);
      if (!K) continue;
      g.got = 1;
      S.dirty = true;
      sfSnd('gift');
      if (g.k === 'cocoa') {
        S.mine.forEach(k => {
          if (!k.down) k.hits = Math.max(0, k.hits - 1);
        });
        const d = S.mine.find(k => k.down);
        if (d) {
          d.down = 0;
          d.hits = (d.mh || SF.HITS) - 1;
          d.hitT = -9e9;
          d.stun = 0;
        }
      } else S.power = g.k;
      (S.pops || (S.pops = [])).push({
        x: g.x,
        y: g.y - 6,
        t: T,
        w: { big: 'Giant snowball!', triple: 'Triple throw!', cocoa: 'Hot cocoa!' }[g.k],
        big: 1,
      });
    }
    S.gifts = S.gifts.filter(g => !g.got);
  }
  S.prints = S.prints || [];
  for (const K of [...S.mine, ...S.them]) {
    if (K.down || !K.moving) continue;
    if (!K.pt || T - K.pt > 230) {
      K.pt = T;
      K.ps = -(K.ps || 1);
      S.prints.push({ x: K.x, y: K.y + 0.2, s: K.ps, t: T });
    }
  }
  if (S.prints.length > 260) S.prints.splice(0, S.prints.length - 260);
  S.prints = S.prints.filter(q => T - q.t < 9000);
  S.balls = S.balls.filter(b => !b.dead);
  S.fx = S.fx.filter(f => T - f.t < 800);
  S.pops = (S.pops || []).filter(q => T - q.t < 1200);
  S.marks = S.marks.filter(m => T - m.t < 700);
  /* round / level outcomes */
  if (play) {
    const mineOut = S.mine.every(K => K.down),
      themOut = S.them.length && S.them.every(K => K.down);
    if (S.mode === 'solo') {
      if (mineOut) {
        S.phase = 'over';
        S.overAt = T;
        sfBest.set(S.level);
        try {
          S.prevBestScore = +(localStorage.getItem('gn-snow-bestscore') || 0);
          if ((S.score || 0) > S.prevBestScore) localStorage.setItem('gn-snow-bestscore', String(S.score || 0));
        } catch (e) {
          report(e);
        }
        S.ui = null;
        sfUI();
      } else if (themOut) {
        S.phase = 'won';
        S.nextAt = T + 1600;
        sfBest.set(S.level + 1);
      }
    } else if (S.mode === 'live' && mineOut) {
      S.myLost++;
      S.dirty = true;
      sfSend(true);
      sfRoundEnd(false);
    }
  }
  if (S.mode === 'live') {
    sfSend(false);
    if (S.phase === 'play' && T - S.opp.t > 4500) {
      if (!S.lostConn) {
        S.lostConn = 1;
      }
    } else S.lostConn = 0;
  }
}
/* the computer's kids: wander their side, wind up, throw at one of yours with an error that shrinks each level */
function sfAI(dt, T) {
  const S = SFS,
    L = S.level,
    live = S.mine.filter(K => !K.down);
  if (!live.length) return;
  const err = Math.max(0.045, 0.17 - 0.012 * L),
    pace = Math.max(0.42, 1 - 0.06 * (L - 1));
  for (const E of S.them) {
    if (E.down || E.stun > 0) continue;
    E.cd -= dt;
    E.mv -= dt;
    if (E.chg) {
      if (E.charge >= E.want) (sfThrow(E, E.ax, E.ay, E.charge, 'ai'), (E.cd = (1.3 + Math.random() * 1.7) * pace));
      continue;
    }
    if (E.cd <= 0 && !E.moving) {
      const tK = live[Math.floor(Math.random() * live.length)],
        d = Math.hypot(tK.x - E.x, tK.y - E.y);
      if (d > SF.RMAX - 4) {
        const [tx, ty] = sfClamp(E.x + (tK.x - E.x) * 0.35, E.y + (tK.y - E.y) * 0.35, false);
        E.tx = tx;
        E.ty = ty;
        E.moving = true;
        E.cd = 0.6;
        continue;
      }
      const lead = tK.moving ? 0.6 : 0,
        px = tK.x + (tK.tx - tK.x) * lead * 0.3,
        py = tK.y + (tK.ty - tK.y) * lead * 0.3,
        ang = Math.atan2(py - E.y, px - E.x) + (Math.random() - 0.5) * err * 0.9;
      E.want = Math.max(0.02, Math.min(1, (d - SF.RMIN) / (SF.RMAX - SF.RMIN) + (Math.random() - 0.5) * 2 * err));
      E.ax = E.x + Math.cos(ang) * 10;
      E.ay = E.y + Math.sin(ang) * 10;
      E.chg = true;
      E.charge = 0;
      E.fx = px < E.x ? -1 : 1;
      continue;
    }
    if (E.mv <= 0 && !E.moving) {
      for (let i = 0; i < 12; i++) {
        const x = 6 + Math.random() * 82,
          y = 12 + Math.random() * 50;
        if (x / SF.W + y / SF.H <= 0.86 && !sfInFort(x, y, 4) && Math.hypot(x - E.x, y - E.y) < 40) {
          E.tx = x;
          E.ty = y;
          E.moving = true;
          break;
        }
      }
      E.mv = 3 + Math.random() * 4;
    }
  }
}
/* art: chunky shaded kids in parkas, drawn once per colour and pose and reused (facing left; mirrored when they face right) */
const SF_SKIN = ['#FCE6D6', '#F2C4A6', '#D99A78'],
  SF_BOOT = '#3E3383';
function sfBall3(c, x, y, r, col, lt, dk) {
  const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
  g.addColorStop(0, lt);
  g.addColorStop(0.5, col);
  g.addColorStop(1, dk);
  c.fillStyle = g;
  return g;
}
function sfKidArt0(c, col, pose, back) {
  const lt = sfShade(col, 0.5),
    dk = sfShade(col, -0.42),
    md = sfShade(col, -0.15);
  const E = (x, y, rx, ry, f, rot) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  };
  const sp = (x, y, r, a, b, d) => {
    sfBall3(c, x, y, r, a, b, d);
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  if (pose === 'dn') {
    /* flat on their back, hood knocked off, mittens flung */
    const bg = c.createLinearGradient(0, -9, 0, 0);
    bg.addColorStop(0, lt);
    bg.addColorStop(0.6, col);
    bg.addColorStop(1, dk);
    E(1, -3.6, 9.2, 4.6, bg);
    E(10.6, -5.6, 2.6, 2, SF_BOOT);
    E(11.4, -2.2, 2.6, 2, sfShade(SF_BOOT, -0.3));
    const hg = c.createRadialGradient(-11, -6, 0.5, -10, -4, 5.4);
    hg.addColorStop(0, SF_SKIN[0]);
    hg.addColorStop(1, SF_SKIN[2]);
    E(-10, -4.2, 5, 4.4, hg);
    c.strokeStyle = '#5A3A2A';
    c.lineWidth = 0.55;
    c.lineCap = 'round';
    [
      [-12.4, -5.6],
      [-9.6, -6.2],
    ].forEach(([x, y]) => {
      c.beginPath();
      c.moveTo(x - 0.9, y);
      c.lineTo(x + 0.9, y);
      c.stroke();
    });
    c.beginPath();
    c.arc(-11, -2.7, 1, 0.2, Math.PI - 0.2);
    c.stroke();
    sp(-17.5, -1.4, 3.4, lt, col, dk);
    sp(-19.8, -4.4, 1.5, '#fff', lt, col);
    sp(-3, -11.2, 1.7, lt, md, dk);
    sp(5.6, -10.4, 1.7, lt, md, dk);
    return;
  }
  const walk = pose === 'w1' ? 1 : pose === 'w2' ? -1 : 0,
    bob = walk ? -0.6 : 0,
    lean = pose === 'hit' ? 0.22 : 0;
  c.save();
  c.rotate(lean);
  const MW = (x, y, r) => sp(x, y, r, '#FFFFFF', '#EEF2F7', '#AEB9C8');
  if (back) {
    /* seen from behind: round hood, white pompom, one white mitten out to the side */
    E(3.2 + walk * 1.4, -1.7 - (walk > 0 ? 1 : 0), 3.5, 2.2, sfShade(SF_BOOT, -0.25));
    E(-2.6 - walk * 1.4, -1.6 - (walk < 0 ? 1 : 0), 3.6, 2.3, SF_BOOT);
    const bg = c.createRadialGradient(-3.4, -17 + bob, 1, 0, -12 + bob, 12.5);
    bg.addColorStop(0, sfShade(col, 0.25));
    bg.addColorStop(0.48, md);
    bg.addColorStop(1, dk);
    E(0, -11.8 + bob, 8.7, 9.1, bg);
    c.globalAlpha = 0.25;
    E(0, -4.2 + bob, 7.2, 2, dk);
    c.globalAlpha = 1;
    c.strokeStyle = md;
    c.lineWidth = 4.2;
    c.lineCap = 'round';
    if (pose !== 'ch' && pose !== 'th') {
      c.beginPath();
      c.moveTo(5, -15.5 + bob);
      c.lineTo(7.6 - walk * 0.6, -10.4 + bob);
      c.stroke();
      MW(8 - walk * 0.6, -9.2 + bob, 2.3);
    }
    E(-8, -22.6 + bob, 1.1, 1.6, SF_SKIN[1]);
    c.globalAlpha = 0.35;
    E(0, -16.6 + bob, 6.2, 1.6, dk);
    c.globalAlpha = 1;
    const hg = c.createRadialGradient(-3.2, -28.5 + bob, 0.8, 0, -24 + bob, 10.5);
    hg.addColorStop(0, lt);
    hg.addColorStop(0.5, col);
    hg.addColorStop(1, dk);
    E(0, -24 + bob, 8.6, 8.4, hg);
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.arc(0, -24 + bob, 6.4, Math.PI * 1.05, Math.PI * 1.55);
    c.stroke();
    sp(3.8, -31 + bob, 2.6, '#FFFFFF', '#F2F5FA', '#BFC9D6');
    if (pose === 'ch') {
      c.strokeStyle = md;
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(3.6, -18 + bob);
      c.lineTo(7, -28.4 + bob);
      c.stroke();
      MW(7.4, -30.2 + bob, 2.3);
      sfBall3(c, 8.2, -33.4 + bob, 2.7, '#fff', '#fff', '#B8C9DA');
      c.beginPath();
      c.arc(8.2, -33.4 + bob, 2.7, 0, 7);
      c.fill();
    }
    if (pose === 'th') {
      c.strokeStyle = md;
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(-3, -18 + bob);
      c.lineTo(-10, -22.4 + bob);
      c.stroke();
      MW(-10.8, -23 + bob, 2.3);
    }
    if (pose === 'hit') {
      c.fillStyle = 'rgba(255,255,255,.95)';
      [
        [1, -15, 3],
        [3.2, -13, 1.8],
        [-1.2, -12.6, 1.6],
        [2.4, -26, 1.6],
      ].forEach(([x, y, r]) => {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      });
    }
    c.restore();
    return;
  }
  /* boots */ E(3.2 + walk * 1.4, -1.7 - (walk > 0 ? 1 : 0), 3.5, 2.2, sfShade(SF_BOOT, -0.25));
  E(-2.6 - walk * 1.4, -1.6 - (walk < 0 ? 1 : 0), 3.6, 2.3, SF_BOOT);
  E(-3.4 - walk * 1.4, -2.4 - (walk < 0 ? 1 : 0), 1.6, 0.7, 'rgba(255,255,255,.22)');
  /* back arm */ if (pose === 'ch') {
    c.strokeStyle = dk;
    c.lineWidth = 4.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(4, -17 + bob);
    c.lineTo(7.2, -27.5 + bob);
    c.stroke();
    MW(7.6, -29.4 + bob, 2.3);
    sfBall3(c, 8.6, -32.6 + bob, 2.7, '#fff', '#fff', '#B8C9DA');
    c.beginPath();
    c.arc(8.6, -32.6 + bob, 2.7, 0, 7);
    c.fill();
  } else E(6.4, -13.5 + bob, 2.6, 4.6, dk, -0.3);
  /* parka */ const bg = c.createRadialGradient(-3.4, -17 + bob, 1, 0, -12 + bob, 12.5);
  bg.addColorStop(0, lt);
  bg.addColorStop(0.48, col);
  bg.addColorStop(1, dk);
  E(0, -11.8 + bob, 8.7, 9.1, bg);
  c.globalAlpha = 0.25;
  E(0, -4.2 + bob, 7.2, 2, dk);
  c.globalAlpha = 1;
  /* head + brimmed cap */ const fg = c.createRadialGradient(-4.4, -24.6 + bob, 0.6, -1, -22.6 + bob, 8.4);
  fg.addColorStop(0, SF_SKIN[0]);
  fg.addColorStop(0.7, SF_SKIN[1]);
  fg.addColorStop(1, SF_SKIN[2]);
  E(-0.6, -22.8 + bob, 7.4, 7.2, fg);
  if (pose === 'hit') {
    c.strokeStyle = '#2A1B14';
    c.lineWidth = 0.5;
    c.lineCap = 'round';
    [
      [-6.4, -22.6],
      [-3.2, -22.8],
    ].forEach(([x, y]) => {
      c.beginPath();
      c.moveTo(x - 0.7, y - 0.7 + bob);
      c.lineTo(x + 0.7, y + 0.7 + bob);
      c.moveTo(x + 0.7, y - 0.7 + bob);
      c.lineTo(x - 0.7, y + 0.7 + bob);
      c.stroke();
    });
    E(-4.8, -21.2 + bob, 0.9, 1.1, '#7A2E2E');
  } else {
    E(-6.4, -22.6 + bob, 0.62, 0.95, '#24160F');
    E(-3.2, -22.8 + bob, 0.62, 0.95, '#24160F');
    E(-6.2, -23 + bob, 0.2, 0.25, '#fff');
    E(-3, -23.2 + bob, 0.2, 0.25, '#fff');
    E(-7.2, -20.4 + bob, 1.1, 0.6, 'rgba(232,110,110,.35)');
    E(-5, -19.6 + bob, 1, 0.45, 'rgba(150,70,60,.55)');
  }
  const hg = c.createRadialGradient(-2.6, -31 + bob, 0.8, 0.6, -26.5 + bob, 9.5);
  hg.addColorStop(0, lt);
  hg.addColorStop(0.5, col);
  hg.addColorStop(1, dk);
  c.fillStyle = hg;
  c.beginPath();
  c.ellipse(0.8, -25.6 + bob, 8.3, 6.6, 0, Math.PI, 0);
  c.closePath();
  c.fill();
  c.fillStyle = dk;
  c.beginPath();
  c.ellipse(-5.6, -25.4 + bob, 4.6, 1.35, -0.08, 0, 7);
  c.fill();
  c.fillStyle = md;
  c.beginPath();
  c.ellipse(-5.8, -25.8 + bob, 4.2, 0.8, -0.08, 0, 7);
  c.fill();
  /* pompom */ sp(2.6, -32.4 + bob, 2.3, '#fff', lt, col);
  /* front arm */ c.strokeStyle = md;
  c.lineWidth = 4.4;
  c.lineCap = 'round';
  c.beginPath();
  if (pose === 'th') {
    c.moveTo(-3, -17 + bob);
    c.lineTo(-10.8, -19 + bob);
    c.stroke();
    MW(-11.6, -19.2 + bob, 2.3);
  } else if (pose === 'hit') {
    c.moveTo(-3, -16);
    c.lineTo(-8.6, -22);
    c.stroke();
    MW(-9.2, -23, 2.2);
  } else {
    c.moveTo(-3.4, -16.4 + bob);
    c.lineTo(-6.6 + walk * 0.8, -9.8 + bob);
    c.stroke();
    MW(-7 + walk * 0.8, -8.6 + bob, 2.3);
  }
  if (pose === 'hit') {
    c.fillStyle = 'rgba(255,255,255,.95)';
    [
      [1, -15, 3],
      [3.2, -13, 1.8],
      [-1.2, -12.6, 1.6],
      [2.4, -17.2, 1.4],
    ].forEach(([x, y, r]) => {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    });
  }
  c.restore();
}
function sfSpriteOld(col, pose, back) {
  const S = SFS,
    key = col + pose + (back ? 'b' : 'f');
  let sp = S.cache[key];
  if (sp) return sp;
  const ppl = S.res / 34,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(46 * ppl);
  cv.height = Math.ceil(42 * ppl);
  const c = cv.getContext('2d');
  c.scale(ppl, ppl);
  c.translate(23, 38);
  sfKidArt(c, col, pose, back);
  S.cache[key] = cv;
  return cv;
}
function sfFortSprite0(P, cx, cy) {
  const S = SFS,
    kk = 'fort' + cx;
  let sp = S.cache[kk];
  if (sp) return sp;
  const ppl = (S.res / 34) * 3,
    w = 44,
    h = 26,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(w * ppl);
  cv.height = Math.ceil(h * ppl);
  const c = cv.getContext('2d');
  c.scale(ppl, ppl);
  /* drawn in field units around the fort centre (110,58) shifted to (17,11) */ c.translate(22 - cx, 14 - cy);
  /* a smooth horseshoe snowbank: dense overlapping mounds along the arc, thickest at the back, then one soft highlight ridge */
  const A = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      f = t * (P.length - 1),
      k = Math.min(P.length - 2, Math.floor(f)),
      u = f - k,
      x = P[k][0] + (P[k + 1][0] - P[k][0]) * u,
      y = P[k][1] + (P[k + 1][1] - P[k][1]) * u;
    A.push([x, y, 3.3 + 1.1 * Math.pow(Math.sin(Math.PI * t), 0.35)]);
  }
  c.fillStyle = 'rgba(104,138,190,.42)';
  for (const [x, y, r] of A) {
    c.beginPath();
    c.ellipse(x + 1.9, y + 0.9, r * 1.15, r * 0.5, 0, 0, 7);
    c.fill();
  }
  const B = A.slice().sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of B) {
    const g = c.createLinearGradient(x, y - r * 1.7, x, y + r * 0.5);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.45, '#F4F8FD');
    g.addColorStop(0.75, '#D0DFF1');
    g.addColorStop(1, '#98B3D8');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y - r * 0.55, r * 1.05, r * 0.95, 0, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.95)';
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  c.beginPath();
  A.forEach(([x, y, r], i) => {
    const yy = y - r * 1.15;
    i ? c.lineTo(x - 0.3, yy) : c.moveTo(x - 0.3, yy);
  });
  c.stroke();
  c.strokeStyle = 'rgba(150,180,215,.35)';
  c.lineWidth = 0.35;
  c.beginPath();
  A.forEach(([x, y, r], i) => {
    const yy = y + r * 0.32;
    i ? c.lineTo(x, yy) : c.moveTo(x, yy);
  });
  c.stroke();
  S.cache[kk] = cv;
  return cv;
}
function sfKidPose(K, T) {
  if (K.down) return 'dn';
  if (T - K.hitT < SF.STUN * 1000) return 'hit';
  if (K.chg) return 'ch';
  if (T - K.throwT < 260) return 'th';
  if (K.moving) return Math.floor(K.walk * 6.5) % 2 ? 'w1' : 'w2';
  return 'st';
}
/* the snowfield: soft blue shading toward the edges, wind-blown drifts, snow grain and sparkle (drawn once per size) */
const SF_DECO = [
  ['tree', 136, 11, 1],
  ['tree', 150, 15, 1.15],
  ['tree', 124, 8, 0.8],
  ['bush', 144, 22, 1],
  ['tree', 6, 84, 1.1],
  ['tree', 17, 89, 0.9],
  ['man', 27, 80, 1],
  ['bush', 9, 74, 0.9],
];
function sfRand(n) {
  let x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
function sfBg0() {
  const S = SFS,
    key = 'bg' + S.cv.width + 'x' + S.cv.height + (S.rot ? 'r' : '');
  if (S.cache[key]) return S.cache[key];
  const cv = document.createElement('canvas');
  cv.width = S.cv.width;
  cv.height = S.cv.height;
  const c = cv.getContext('2d'),
    Lw = S.Lw,
    Lh = S.Lh;
  sfLand(c, 1, 0, 0);
  const base = c.createLinearGradient(0, 0, 0, Lh);
  base.addColorStop(0, '#EEF4FB');
  base.addColorStop(0.35, '#FBFDFF');
  base.addColorStop(1, '#F3F8FD');
  c.fillStyle = base;
  c.fillRect(0, 0, Lw, Lh);
  sfLand(c, S.sc, S.ox, S.oy);
  /* drifts: long soft mounds lit from the upper left */
  [
    [30, 20, 26, 5, -0.25],
    [78, 12, 30, 4, -0.1],
    [120, 30, 22, 4, 0.15],
    [44, 58, 24, 4.5, -0.3],
    [86, 74, 30, 5, 0.1],
    [136, 84, 26, 4, -0.15],
    [64, 40, 18, 3, 0.35],
    [150, 52, 14, 3, 0.2],
    [18, 44, 14, 3, -0.4],
  ].forEach(([x, y, rx, ry, a]) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    let g = c.createRadialGradient(0, ry * 0.5, 1, 0, ry * 0.5, rx);
    g.addColorStop(0, 'rgba(150,180,220,.13)');
    g.addColorStop(1, 'rgba(150,180,220,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, ry * 0.55, rx, ry * 1.1, 0, 0, 7);
    c.fill();
    g = c.createRadialGradient(-rx * 0.15, -ry * 0.2, 1, 0, 0, rx * 0.9);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 0, rx * 0.9, ry * 0.8, 0, 0, 7);
    c.fill();
    c.restore();
  });
  /* grain: thousands of tiny blue-grey flecks and dimples */
  for (let i = 0; i < 1600; i++) {
    const x = sfRand(i) * SF.W,
      y = sfRand(i + 9e3) * SF.H,
      r = 0.12 + sfRand(i + 5e3) * 0.32;
    c.fillStyle = `rgba(${(120 + sfRand(i + 7) * 40) | 0},${(150 + sfRand(i + 8) * 40) | 0},205,${0.05 + sfRand(i + 3e3) * 0.11})`;
    c.beginPath();
    c.ellipse(x, y, r * 1.6, r * 0.8, 0, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 260; i++) {
    const x = sfRand(i + 2e4) * SF.W,
      y = sfRand(i + 3e4) * SF.H;
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath();
    c.arc(x, y, 0.18 + sfRand(i + 4e4) * 0.2, 0, 7);
    c.fill();
  }
  sfLand(c, 1, 0, 0);
  const vg = c.createRadialGradient(
    Lw * 0.52,
    Lh * 0.52,
    Math.min(Lw, Lh) * 0.28,
    Lw * 0.5,
    Lh * 0.5,
    Math.hypot(Lw, Lh) * 0.56,
  );
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(0.6, 'rgba(214,228,245,.45)');
  vg.addColorStop(1, 'rgba(128,165,212,.9)');
  c.fillStyle = vg;
  c.fillRect(0, 0, Lw, Lh);
  S.cache[key] = cv;
  return cv;
}
/* scenery in the quiet corners: snowy pines, a bush, a snowman */
function sfDeco0(c, [k, x, y, s]) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = 'rgba(95,118,150,.22)';
  c.beginPath();
  c.ellipse(k === 'tree' ? 4.5 : 2.6, 0, k === 'tree' ? 7 : 4, k === 'tree' ? 1.8 : 1.2, -0.2, 0, 7);
  c.fill();
  if (k === 'tree') {
    c.fillStyle = '#6B4A2F';
    c.fillRect(-0.7, -2.6, 1.4, 2.8);
    [
      [0, -2.4, 6.2, 5.4],
      [0, -6.4, 5, 5],
      [0, -10.2, 3.8, 4.6],
    ].forEach(([cx, by, w, h], i) => {
      const g = c.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, '#2F7D52');
      g.addColorStop(0.55, '#1E5C3A');
      g.addColorStop(1, '#143F28');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(cx - w, by);
      c.quadraticCurveTo(cx, by + 1, cx + w, by);
      c.lineTo(cx, by - h);
      c.closePath();
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.moveTo(cx - w * 0.55, by - h * 0.42);
      c.quadraticCurveTo(cx - w * 0.2, by - h * 0.3, cx, by - h * 0.45);
      c.quadraticCurveTo(cx + w * 0.25, by - h * 0.3, cx + w * 0.5, by - h * 0.46);
      c.lineTo(cx, by - h);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath();
      c.ellipse(cx - w * 0.6, by - 0.2, w * 0.32, 0.55, 0, 0, 7);
      c.ellipse(cx + w * 0.45, by - 0.1, w * 0.3, 0.5, 0, 0, 7);
      c.fill();
    });
  } else if (k === 'bush') {
    [
      [-1.6, -1.6, 2],
      [1.4, -1.8, 2.2],
      [0, -3, 2.1],
    ].forEach(([bx, by, r]) => {
      const g = c.createRadialGradient(bx - 0.6, by - 0.6, 0.2, bx, by, r);
      g.addColorStop(0, '#3C9161');
      g.addColorStop(1, '#1D5A37');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, by, r, 0, 7);
      c.fill();
    });
    c.fillStyle = '#FFFFFF';
    [
      [-1.6, -3.2, 1.3],
      [1.4, -3.6, 1.4],
      [0, -4.6, 1.3],
    ].forEach(([bx, by, r]) => {
      c.beginPath();
      c.ellipse(bx, by, r, r * 0.55, 0, 0, 7);
      c.fill();
    });
  } else {
    const ball = (by, r) => {
      const g = c.createRadialGradient(-r * 0.35, by - r * 0.4, 0.2, 0, by, r * 1.05);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.7, '#EEF4FB');
      g.addColorStop(1, '#B8CDE6');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, by, r, 0, 7);
      c.fill();
    };
    ball(-2.6, 2.8);
    ball(-6.6, 2.1);
    c.strokeStyle = '#6B4A2F';
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(-1.8, -6.8);
    c.lineTo(-4, -8.4);
    c.moveTo(1.8, -6.8);
    c.lineTo(4, -8.6);
    c.stroke();
    ball(-9.9, 1.6);
    c.fillStyle = '#D7263D';
    c.fillRect(-1.6, -8.6, 3.2, 0.7);
    c.fillRect(0.6, -8.4, 0.7, 2);
    c.fillStyle = '#22262E';
    [
      [-0.55, -10.3],
      [0.55, -10.3],
      [0, -6.8],
      [0, -5.6],
    ].forEach(([a, b]) => {
      c.beginPath();
      c.arc(a, b, 0.22, 0, 7);
      c.fill();
    });
    c.fillStyle = '#FF8A1F';
    c.beginPath();
    c.moveTo(0, -9.9);
    c.lineTo(-1.7, -9.6);
    c.lineTo(0, -9.4);
    c.fill();
    c.fillStyle = '#22262E';
    c.fillRect(-1.3, -11.9, 2.6, 0.45);
    c.fillRect(-0.9, -13.6, 1.8, 1.8);
  }
  c.restore();
}
/* light snowfall in front of everything */
function sfSnowfall(c, T) {
  const S = SFS;
  if (!S.flakes)
    S.flakes = Array.from({ length: 70 }, (_, i) => [
      sfRand(i + 5e4),
      sfRand(i + 6e4),
      0.4 + sfRand(i + 7e4) * 0.8,
      0.15 + sfRand(i + 8e4) * 0.28,
      sfRand(i + 9e4) * 6.28,
    ]);
  sfLand(c, 1, 0, 0);
  c.fillStyle = 'rgba(255,255,255,.9)';
  const t = T / 1000;
  for (const f of S.flakes) {
    const y = ((f[1] + t * f[2] * 0.05) % 1) * S.Lh,
      x = ((f[0] + Math.sin(t * 0.6 + f[4]) * 0.01 + t * 0.006) % 1) * S.Lw;
    c.globalAlpha = 0.55 + f[3];
    c.beginPath();
    c.arc(x, y, f[3] * S.sc * 0.9, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  sfLand(c, S.sc, S.ox, S.oy);
}
/* tips show the first few times only: throw first, then walking */
function sfCoach(done) {
  let v = 0;
  try {
    v = +localStorage.getItem('gn-snow-tips') || 0;
  } catch (e) {
    report(e);
  }
  if (done) {
    const n = done === 'throw' ? Math.max(v, 1) : v >= 1 ? 2 : v;
    if (n !== v)
      try {
        localStorage.setItem('gn-snow-tips', String(n));
      } catch (e) {
        report(e);
      }
    return;
  }
  return v === 0 ? 'throw' : v === 1 ? 'walk' : '';
}
/* a wrapped present that bobs on the snow, with what is inside shown above it */
function sfGift(c, g, T) {
  const b = Math.sin(T / 260 + g.x) * 0.35,
    x = g.x,
    y = g.y;
  c.save();
  c.translate(x, y);
  c.scale(1.5, 1.5);
  c.translate(-x, -y);
  c.fillStyle = 'rgba(95,118,150,.25)';
  c.beginPath();
  c.ellipse(x + 1.4, y + 0.1, 2.6, 0.8, 0, 0, 7);
  c.fill();
  const col = { big: '#2F7FE0', triple: '#FF7A1F', cocoa: '#D7263D' }[g.k],
    gr = c.createLinearGradient(x - 1.8, 0, x + 1.8, 0);
  gr.addColorStop(0, sfShade(col, 0.25));
  gr.addColorStop(1, sfShade(col, -0.25));
  c.fillStyle = gr;
  c.fillRect(x - 1.8, y - 3.2 + b, 3.6, 3.2);
  c.fillStyle = sfShade(col, 0.35);
  c.fillRect(x - 2, y - 3.9 + b, 4, 0.9);
  c.fillStyle = '#FFD23F';
  c.fillRect(x - 0.35, y - 3.9 + b, 0.7, 3.9);
  c.fillRect(x - 2, y - 3.6 + b, 4, 0.45);
  c.beginPath();
  c.ellipse(x - 0.8, y - 4.3 + b, 0.8, 0.45, -0.5, 0, 7);
  c.ellipse(x + 0.8, y - 4.3 + b, 0.8, 0.45, 0.5, 0, 7);
  c.fill();
  const iy = y - 7.2 + b;
  c.fillStyle = 'rgba(255,255,255,.95)';
  c.strokeStyle = 'rgba(47,117,152,.9)';
  c.lineWidth = 0.2;
  if (g.k === 'big') {
    c.beginPath();
    c.arc(x, iy, 1.5, 0, 7);
    c.fill();
    c.stroke();
  } else if (g.k === 'triple')
    [-1.5, 0, 1.5].forEach(o => {
      c.beginPath();
      c.arc(x + o, iy, 0.7, 0, 7);
      c.fill();
      c.stroke();
    });
  else {
    c.fillStyle = '#FFFFFF';
    c.fillRect(x - 1, iy - 0.9, 2, 2);
    c.strokeRect(x - 1, iy - 0.9, 2, 2);
    c.fillStyle = '#7A4A2A';
    c.fillRect(x - 0.8, iy - 0.8, 1.6, 0.5);
    c.beginPath();
    c.arc(x + 1.35, iy + 0.1, 0.5, -1.4, 1.4);
    c.stroke();
  }
  c.restore();
}
function sfDraw(T) {
  const S = SFS,
    cv = S.cv;
  if (!cv || !cv.isConnected) return;
  const c = cv.getContext('2d'),
    k = S.sc;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(sfBg(), 0, 0);
  const Lw = S.Lw;
  {
    const sh = S.shakeT && T - S.shakeT < 220 ? (1 - (T - S.shakeT) / 220) * 1.6 * S.sc : 0;
    sfLand(c, k, S.ox + (Math.random() - 0.5) * sh, S.oy + (Math.random() - 0.5) * sh);
  }
  const meCol = sfCol('me'),
    thCol = sfCol('them'),
    items = [];
  items.push({
    y: 58,
    f: () => {
      const sp = sfFortSprite(SF_F1, 110, 58);
      c.drawImage(sp, 110 - 22, 58 - 14, 44, 26);
    },
  });
  items.push({
    y: 32,
    f: () => {
      const sp = sfFortSprite(SF_F2, 50, 32);
      c.drawImage(sp, 50 - 22, 32 - 14, 44, 26);
    },
  });
  const s = SF.KH / 34;
  const kidItem = (K, col, isMine, idx) =>
    items.push({
      y: K.y + (K.down ? -2 : 0),
      f: () => {
        const pose = sfKidPose(K, T),
          sp = sfSprite(col, pose, isMine);
        /* shadow falls to the lower right */ c.fillStyle = 'rgba(95,118,150,.26)';
        c.beginPath();
        c.ellipse(
          K.x + (K.down ? 2.2 : 3.6),
          K.y - 0.2,
          K.down ? 6.4 : 5,
          K.down ? 1.6 : 1.5,
          K.down ? 0 : -0.22,
          0,
          7,
        );
        c.fill();
        if (isMine && idx === S.sel && !K.down && S.phase !== 'menu') {
          c.strokeStyle = '#2F7598';
          c.lineWidth = 0.32;
          c.beginPath();
          c.ellipse(K.x, K.y + 0.3, 4.4, 1.75, 0, 0, 7);
          c.stroke();
          c.fillStyle = '#2F7598';
          [
            [-4.9, 0, -1],
            [4.9, 0, 1],
          ].forEach(([dx, dy, d]) => {
            c.beginPath();
            c.moveTo(K.x + dx + d * 0.9, K.y + 0.3);
            c.lineTo(K.x + dx, K.y - 0.25);
            c.lineTo(K.x + dx, K.y + 0.85);
            c.fill();
          });
          [
            [0, -2.15, -1],
            [0, 2.75, 1],
          ].forEach(([dx, dy, d]) => {
            c.beginPath();
            c.moveTo(K.x, K.y + dy + d * 0.6);
            c.lineTo(K.x - 0.5, K.y + dy);
            c.lineTo(K.x + 0.5, K.y + dy);
            c.fill();
          });
        }
        const hop =
          !K.down && isMine && (S.phase === 'won' || (S.phase === 'rend' && S.rendWin))
            ? -Math.abs(Math.sin(T / 140 + idx * 1.3)) * 2.2
            : 0;
        c.save();
        c.translate(K.x, K.y + hop);
        if (K.big) c.scale(1.35, 1.35);
        if (K.fx > 0 && !K.down) c.scale(-1, 1);
        c.drawImage(sp, -23 * s, -38 * s, 46 * s, 42 * s);
        c.restore();
        if (K.down && T - K.downT < 3200) {
          for (let i = 0; i < 3; i++) {
            const a = T / 260 + i * 2.09,
              sx = K.x - 2.6 + Math.cos(a) * 2.2,
              sy = K.y - 5 + Math.sin(a) * 0.8;
            c.fillStyle = '#FFD23F';
            c.strokeStyle = '#C98A00';
            c.lineWidth = 0.12;
            c.beginPath();
            for (let j = 0; j < 10; j++) {
              const r = j % 2 ? 0.35 : 0.85,
                aa = j * 0.628 - 1.57;
              c.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r);
            }
            c.closePath();
            c.fill();
            c.stroke();
          }
        }
        if (isMine && idx === S.sel && S.power && !K.down) {
          const by = K.y - SF.KH - 3.8 + Math.sin(T / 200) * 0.4;
          c.fillStyle = 'rgba(255,255,255,.95)';
          c.strokeStyle = 'rgba(47,117,152,.9)';
          c.lineWidth = 0.22;
          if (S.power === 'big') {
            c.beginPath();
            c.arc(K.x, by, 1.6, 0, 7);
            c.fill();
            c.stroke();
          } else
            [-1.7, 0, 1.7].forEach(o => {
              c.beginPath();
              c.arc(K.x + o, by, 0.8, 0, 7);
              c.fill();
              c.stroke();
            });
        }
        if (!K.down && (T - K.hitT < 2200 || (isMine && idx === S.sel && S.phase !== 'menu'))) {
          const mh = K.mh || SF.HITS;
          for (let i = 0; i < mh; i++) {
            const px = K.x + (i - (mh - 1) / 2) * 1.5,
              py = K.y - SF.KH * (K.big ? 1.35 : 1) - 1.6;
            c.fillStyle = i < mh - K.hits ? (isMine ? col : '#FFFFFF') : 'rgba(255,255,255,.55)';
            c.strokeStyle = 'rgba(40,60,90,.55)';
            c.lineWidth = 0.18;
            c.beginPath();
            c.arc(px, py, 0.55, 0, 7);
            c.fill();
            c.stroke();
          }
        }
        /* wind-up meter: green bars stacking up beside the kid */
        if (K.chg && !K.down) {
          const n = Math.ceil(K.charge * 10),
            bx = K.x + (K.fx > 0 ? -4.6 : 3.4);
          for (let i = 0; i < n; i++) {
            c.fillStyle = '#1F8A25';
            c.fillRect(bx - 0.08, K.y - 1.4 - i * 0.8 - 0.08, 1.66, 0.6);
            c.fillStyle = '#4BD34F';
            c.fillRect(bx, K.y - 1.4 - i * 0.8, 1.5, 0.44);
          }
        }
      },
    });
  for (const d of SF_DECO) items.push({ y: d[2], f: () => sfDeco(c, d) });
  for (const g of [...(S.gifts || []), ...(S.oppGifts || [])]) items.push({ y: g.y, f: () => sfGift(c, g, T) });
  for (const q of S.prints || []) {
    const a = Math.max(0, 1 - (T - q.t) / 9000) * 0.5;
    if (a <= 0) continue;
    c.fillStyle = `rgba(120,150,195,${a})`;
    c.beginPath();
    c.ellipse(q.x + q.s * 0.55, q.y, 0.42, 0.24, 0, 0, 7);
    c.fill();
  }
  S.them.forEach((K, i) => kidItem(K, thCol, false, i));
  S.mine.forEach((K, i) => kidItem(K, meCol, true, i));
  for (const b of S.balls)
    if (b.x != null)
      items.push({
        y: b.y + 0.01,
        f: () => {
          for (let i = 1; i < 4; i++) {
            const u = Math.max(0, (b.t - i * 0.035) / b.dur);
            if (u <= 0) break;
            const x = b.x0 + (b.tx - b.x0) * u,
              y = b.y0 + (b.ty - b.y0) * u,
              z = 7.5 * (1 - u) + b.pk * 4 * u * (1 - u);
            c.fillStyle = `rgba(255,255,255,${0.5 - i * 0.13})`;
            c.beginPath();
            c.arc(x, y - z, 1.18 - i * 0.22, 0, 7);
            c.fill();
          }
          c.fillStyle = 'rgba(70,70,74,.7)';
          c.beginPath();
          c.ellipse(b.x, b.y, 1.05, 0.5, 0, 0, 7);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.strokeStyle = '#4F5560';
          c.lineWidth = 0.26;
          c.beginPath();
          c.arc(b.x, b.y - b.z, b.big ? 2.3 : 1.18, 0, 7);
          c.fill();
          c.stroke();
        },
      });
  items.sort((a, b) => a.y - b.y).forEach(it => it.f());
  {
    const K = S.mine[S.sel],
      P = S.press;
    if (K && K.chg && P && P.chg && !K.down) {
      let dx = P.x - K.x,
        dy = P.y - K.y,
        L = Math.hypot(dx, dy);
      const A = sfAim(K, P.x, P.y);
      dx = A.x - K.x;
      dy = A.y - K.y;
      L = Math.hypot(dx, dy);
      if (L < 0.5) {
        dx = -1;
        dy = -0.55;
        L = Math.hypot(dx, dy);
      }
      dx /= L;
      dy /= L;
      const d = SF.RMIN + A.pw * (SF.RMAX - SF.RMIN),
        pk = 2.4 + d * 0.085,
        tx = K.x + dx * d,
        ty = K.y + dy * d;
      if (A.lock !== S.lockE) {
        S.lockE = A.lock;
        if (A.lock) {
          try {
            gnSfx('tap');
          } catch (e) {
            report(e);
          }
        }
      }
      for (let i = 1; i < 14; i++) {
        const u = i / 14,
          x = K.x + dx * d * u,
          y = K.y + dy * d * u,
          z = 7.5 * (1 - u) + pk * 4 * u * (1 - u);
        c.fillStyle = 'rgba(255,255,255,.95)';
        c.strokeStyle = 'rgba(47,117,152,.6)';
        c.lineWidth = 0.2;
        c.beginPath();
        c.arc(x, y - z, 0.6, 0, 7);
        c.fill();
        c.stroke();
      }
      const pu = 0.5 + 0.5 * Math.sin(T / 120);
      c.strokeStyle = 'rgba(47,117,152,.9)';
      c.lineWidth = 0.32;
      c.beginPath();
      c.ellipse(tx, ty, 2.4 + pu * 0.5, 1 + pu * 0.2, 0, 0, 7);
      c.stroke();
      c.fillStyle = 'rgba(47,117,152,.18)';
      c.fill();
      if (A.lock) {
        const E = A.lock,
          ks = E.big ? 1.35 : 1,
          r = 4.8 * ks + pu * 0.5;
        c.strokeStyle = 'rgba(226,48,64,.95)';
        c.lineWidth = 0.45;
        c.beginPath();
        c.ellipse(E.x, E.y + 0.3, r, r * 0.42, 0, 0, 7);
        c.stroke();
        c.fillStyle = 'rgba(226,48,64,.95)';
        [
          [-1, 0],
          [1, 0],
        ].forEach(([sx]) => {
          c.beginPath();
          c.moveTo(E.x + sx * (r + 0.2), E.y + 0.3);
          c.lineTo(E.x + sx * (r + 1.5), E.y - 0.35);
          c.lineTo(E.x + sx * (r + 1.5), E.y + 0.95);
          c.fill();
        });
        const hy = E.y - SF.KH * ks - 2.4 - Math.abs(Math.sin(T / 160)) * 0.6;
        c.beginPath();
        c.moveTo(E.x, hy + 1.3);
        c.lineTo(E.x - 0.9, hy);
        c.lineTo(E.x + 0.9, hy);
        c.fill();
      }
    }
  }
  sfSnowfall(c, T);
  /* walk-to marker */ for (const m of S.marks) {
    const a = 1 - (T - m.t) / 700;
    c.strokeStyle = `rgba(47,117,152,${a})`;
    c.lineWidth = 0.3;
    c.beginPath();
    c.ellipse(m.x, m.y, 1.6 + (1 - a) * 1.4, 0.7 + (1 - a) * 0.6, 0, 0, 7);
    c.stroke();
  }
  for (const q of S.pops || []) {
    const u = (T - q.t) / 1200,
      a = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25,
      sz = (q.big ? 3.6 : 2.8) * (u < 0.12 ? 0.6 + u * 3.3 : 1);
    c.globalAlpha = a;
    c.font = `900 ${sz}px Nunito,system-ui`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 0.55;
    c.strokeStyle = '#2F6E9C';
    c.lineJoin = 'round';
    const qx = Math.max(14, Math.min(SF.W - 14, q.x)),
      qy = Math.max(4.5, q.y - u * 4);
    c.strokeText(q.w, qx, qy);
    c.fillStyle = q.big ? '#FFC1DA' : '#FFFFFF';
    c.fillText(q.w, qx, qy);
    c.globalAlpha = 1;
  }
  /* snow bursts */ for (const f of S.fx) {
    const u = (T - f.t) / 800,
      a = 1 - u;
    c.fillStyle = `rgba(255,255,255,${a})`;
    c.strokeStyle = `rgba(150,175,205,${a * 0.8})`;
    c.lineWidth = 0.18;
    const n = f.k === 'land' ? 5 : f.k === 'boom' ? 12 : 8,
      R = (f.k === 'land' ? 1.4 : f.k === 'boom' ? 4.5 : 2.2) * (0.5 + u);
    for (let i = 0; i < n; i++) {
      const an = (i * 6.283) / n + (f.k === 'bonk' ? 0.3 : 0),
        r = f.k === 'land' ? 0.55 : 0.75;
      c.beginPath();
      c.arc(
        f.x + Math.cos(an) * R,
        f.y + Math.sin(an) * R * (f.k === 'land' ? 0.45 : 0.8) - (f.k === 'land' ? 0 : u * 1.2),
        r * (1 - u * 0.4),
        0,
        7,
      );
      c.fill();
      c.stroke();
    }
  }
  /* first-time tips */
  if (S.phase === 'play') {
    const st = sfCoach();
    if (st) {
      const t =
        st === 'throw' ? 'Hold, slide the ring onto a kid, then let go' : 'Tap the snow to walk. Tap a kid to switch.';
      sfLand(c, 1, 0, 0);
      c.font = `800 ${Math.round(3.3 * S.sc)}px Nunito,system-ui`;
      const w = c.measureText(t).width + 8 * S.sc,
        h = 7 * S.sc,
        x = Lw / 2 - w / 2,
        y = S.oy + SF.H * S.sc - 12 * S.sc;
      c.fillStyle = 'rgba(30,52,82,.82)';
      c.beginPath();
      c.roundRect ? c.roundRect(x, y, w, h, h / 2) : c.rect(x, y, w, h);
      c.fill();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(t, Lw / 2, y + h / 2 + 0.3 * S.sc);
      const pu = (T % 1400) / 1400,
        fx = x - 5 * S.sc,
        fy = y + h / 2;
      c.strokeStyle = `rgba(255,255,255,${1 - pu})`;
      c.lineWidth = 0.5 * S.sc;
      c.beginPath();
      c.arc(fx, fy, (1.2 + pu * 3) * S.sc, 0, 7);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.beginPath();
      c.arc(fx, fy, 1.2 * S.sc, 0, 7);
      c.fill();
    }
  }
  /* words, in the original's soft blue serif */
  sfLand(c, 1, 0, 0);
  const txt = (t, y, sz, col) => {
    c.font = `800 ${Math.round(sz * S.sc)}px 'Fredoka',"Arial Black",system-ui,sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.fillText(t, Lw / 2 + 1, y + 1);
    c.fillStyle = col || '#3A7DAE';
    c.fillText(t, Lw / 2, y);
  };
  const midY = S.oy + SF.H * S.sc * 0.47,
    ph = S.phase;
  if (ph === 'menu') txt('Snowball Fight', midY, 8.4);
  else if (ph === 'level' && S.greetAt && T - S.greetAt < 1700) {
    c.globalAlpha = Math.min(1, (1700 - (T - S.greetAt)) / 500);
    txt("Season's Greetings", midY, 7.2);
    c.globalAlpha = 1;
  } else if (ph === 'level' || ph === 'won') txt(ph === 'won' ? 'Well thrown!' : 'Level ' + S.level, midY, 7.2);
  else if (ph === 'over' && S.mode === 'solo') txt('Game over', midY - 4 * S.sc, 7.2);
  if (S.mode === 'solo' && ['play', 'won', 'level'].includes(ph) && S.score) {
    c.font = `700 ${Math.round(3.4 * S.sc)}px Georgia,serif`;
    c.textAlign = 'center';
    c.textBaseline = 'top';
    c.fillStyle = 'rgba(58,125,174,.9)';
    c.fillText(String(S.score), Lw / 2, S.oy + 2.5 * S.sc);
  } else if (ph === 'lobby') txt(`Waiting for ${nameOf(other(me))}…`, midY, 5.4);
  else if (ph === 'count') {
    const n = Math.ceil((S.goAt - T) / 1000);
    txt(S.myLost + S.oppLost ? `Round ${S.myLost + S.oppLost + 1}` : "Season's Greetings", midY - 5 * S.sc, 5.4);
    txt(String(Math.max(1, n)), midY + 4 * S.sc, 9);
  } else if (ph === 'rend') txt(S.rendWin ? 'You win the round!' : `${nameOf(other(me))} wins the round`, midY, 6);
  else if (ph === 'over' && S.mode === 'live') {
    const g = cur(),
      w = g && g.winner;
    txt(w === 'tie' ? 'A tie!' : w === me ? 'You win!' : w ? `${nameOf(w)} wins` : 'Game over', midY - 4 * S.sc, 7.2);
  }
  if (S.mode === 'live' && ['play', 'count', 'rend'].includes(ph)) {
    /* rounds won, small, top middle */ const y = S.oy + 5 * S.sc,
      dot = (x, on, col) => {
        c.beginPath();
        c.arc(x, y, 1.3 * S.sc, 0, 7);
        c.fillStyle = on ? col : 'rgba(255,255,255,.8)';
        c.fill();
        c.strokeStyle = col;
        c.lineWidth = 0.35 * S.sc;
        c.stroke();
      };
    c.font = `700 ${Math.round(3 * S.sc)}px Nunito,system-ui`;
    c.textBaseline = 'middle';
    c.fillStyle = '#3A5C7E';
    c.textAlign = 'right';
    c.fillText('You', Lw / 2 - 9 * S.sc, y);
    c.textAlign = 'left';
    c.fillText(nameOf(other(me)), Lw / 2 + 9 * S.sc, y);
    for (let i = 0; i < SF.WIN; i++) {
      dot(Lw / 2 - 6 * S.sc + i * 3.2 * S.sc, i < S.oppLost, meCol);
      dot(Lw / 2 + 2.8 * S.sc + i * 3.2 * S.sc, i < S.myLost, thCol);
    }
    if (S.lostConn) txt(`${nameOf(other(me))} lost connection…`, S.oy + SF.H * S.sc * 0.85, 3.6, '#7A8BA0');
  }
}
/* buttons on top of the field (turned with it on an upright phone) */
function sfUI() {
  const S = SFS,
    ov = document.getElementById('sfov');
  if (!S || !ov) return;
  const g = cur();
  const key = S.mode + S.phase + (g ? g.status : '') + sfColOf(me) + sfColOf(other(me));
  if (S.ui === key) return;
  S.ui = key;
  const b = (a, t, cls) => `<button class="btn ${cls || ''}" data-act="${a}">${t}</button>`,
    best = sfBest.get(),
    canLive = !!store.db && !practice;
  let h = '';
  if (S.phase === 'menu') {
    const done = g && g.status === 'done';
    const mine = sfColOf(me),
      theirs = sfColOf(other(me)),
      sw = `<div class="sfsw"><span>Your color</span>${SF_PAL.map(([n, c]) => `<button data-act="bb-col" data-c="${c}" aria-label="${n}" title="${n}" style="background:${c}" class="${c === mine ? 'on' : ''}"${c === theirs || (c === '#FF2D87' && !sfIsK(me)) ? ' disabled' : ''}></button>`).join('')}</div>`;
    h =
      sw +
      `<div class="sfrow">${b('bb-solo', 'On my own')}${canLive && !done ? b('bb-live', 'Play live with ' + esc(nameOf(other(me))), 'sfalt') : ''}</div><div class="sfnote">${done ? (g.winner === 'tie' ? 'Last game was a tie' : g.winner === me ? 'You won the last game' : esc(nameOf(g.winner)) + ' won the last game') : best ? 'Best on your own: level ' + best : 'Tap a kid, tap the snow to walk, hold to wind up'}</div>${done ? `<div class="sfrow">${b('bb-again', 'New live game', 'sfalt')}</div>` : ''}`;
  } else if (S.phase === 'over' && S.mode === 'solo')
    h = `<div class="sfnote sfbig">Level ${S.level} · ${S.score || 0} points${(S.score || 0) > (S.prevBestScore || 0) ? ' · new best!' : ' · best ' + (S.prevBestScore || 0)}</div><div class="sfrow">${b('bb-solo', 'Play again')}${b('bb-menu', 'Menu', 'sfalt')}</div>`;
  else if (S.phase === 'over' && S.mode === 'live')
    h = `<div class="sfrow">${b('bb-again', 'Play again')}${b('bb-menu', 'Menu', 'sfalt')}</div>`;
  else if (S.phase === 'lobby')
    h = `<div class="sfnote">They open this game and tap Play live</div><div class="sfrow">${b('bb-menu', 'Back', 'sfalt')}</div>`;
  ov.innerHTML = h;
  ov.className = 'sfov' + (h ? ' on' : '');
}
window.__sf = () => SFS;
/*
 * Snowball Fight detail pass Art only. No rules, speeds or sizes change. Layers on top of
 * 63_snowball: kids get scarves, hat bands, hems, soles, a second arm and outlines; forts get
 * snow-block courses and packed snowballs; the field gets a frozen pond on the middle line, grass
 * tufts, little mounds, tracks, fences, rocks, a sled, a lamp, log pile, snowball piles, team flags
 * and a tree line in the side margins.
 */
function sfKidArt(c, col, pose, back) {
  sfKidArt0(c, col, pose, back);
  if (pose === 'dn') return;
  const lt = sfShade(col, 0.5),
    md = sfShade(col, -0.15),
    dk = sfShade(col, -0.6),
    st = sfShade(col, -0.25),
    walk = pose === 'w1' ? 1 : pose === 'w2' ? -1 : 0,
    bob = walk ? -0.6 : 0,
    lean = pose === 'hit' ? 0.22 : 0,
    SC = '#FFF1C9',
    PI = Math.PI;
  const E = (x, y, rx, ry, f, rot) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, 7);
    c.fillStyle = f;
    c.fill();
  };
  const mit = (x, y, r) => {
    const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#EEF2F7');
    g.addColorStop(1, '#AEB9C8');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  c.save();
  c.rotate(lean);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  /* soles */ E(3.2 + walk * 1.4, -0.5 - (walk > 0 ? 1 : 0), 2.9, 0.7, '#1B1540');
  E(-2.6 - walk * 1.4, -0.35 - (walk < 0 ? 1 : 0), 3, 0.75, '#1B1540');
  /* outline on the coat */ c.globalAlpha = 0.5;
  c.strokeStyle = dk;
  c.lineWidth = 0.5;
  c.beginPath();
  c.ellipse(0, -11.8 + bob, 8.7, 9.1, 0, -0.1 * PI, 1.1 * PI);
  c.stroke();
  c.globalAlpha = 1;
  /* hem band */ c.globalAlpha = 0.55;
  c.strokeStyle = lt;
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(0, -6.6 + bob, 7.7, 3.2, 0, 0.14 * PI, 0.86 * PI);
  c.stroke();
  c.globalAlpha = 1;
  const tail = pts => {
    c.fillStyle = SC;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + bob) : c.moveTo(x, y + bob)));
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(120,90,40,.35)';
    c.lineWidth = 0.22;
    c.stroke();
    const [a, b, d, e] = pts;
    c.strokeStyle = st;
    c.lineWidth = 0.7;
    [0.45, 0.75].forEach(u => {
      c.beginPath();
      c.moveTo(a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u + bob);
      c.lineTo(b[0] + (d[0] - b[0]) * u, b[1] + (d[1] - b[1]) * u + bob);
      c.stroke();
    });
    c.strokeStyle = SC;
    c.lineWidth = 0.3;
    for (let i = 0; i < 4; i++) {
      const u = i / 3,
        x = e[0] + (d[0] - e[0]) * u,
        y = e[1] + (d[1] - e[1]) * u + bob;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 0.1, y + 1);
      c.stroke();
    }
  };
  const wrap = (x, y, rx, ry) => {
    E(x, y + 0.9 + bob, rx * 0.96, ry * 0.8, 'rgba(20,30,60,.22)');
    E(x, y + bob, rx, ry, SC);
    c.strokeStyle = st;
    c.lineWidth = 0.45;
    [-0.45, 0.4].forEach(u => {
      const xx = x + u * rx,
        h = ry * Math.sqrt(1 - u * u) * 0.82;
      c.beginPath();
      c.moveTo(xx, y - h + bob);
      c.lineTo(xx, y + h + bob);
      c.stroke();
    });
  };
  if (back) {
    /* hood outline + knit band */ c.globalAlpha = 0.42;
    c.strokeStyle = dk;
    c.lineWidth = 0.5;
    c.beginPath();
    c.ellipse(0, -24 + bob, 8.6, 8.4, 0, 0, 7);
    c.stroke();
    c.globalAlpha = 0.6;
    c.strokeStyle = lt;
    c.lineWidth = 1.1;
    c.beginPath();
    c.ellipse(0, -22.6 + bob, 8, 3, 0, 0.1 * PI, 0.9 * PI);
    c.stroke();
    c.globalAlpha = 1;
    /* seam down the back */ c.globalAlpha = 0.4;
    c.strokeStyle = dk;
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(0.3, -14.4 + bob);
    c.lineTo(0.3, -4.4 + bob);
    c.stroke();
    c.globalAlpha = 1;
    /* the other arm */ if (pose !== 'th') {
      c.strokeStyle = md;
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(-5, -15.2 + bob);
      c.lineTo(-7.6 + walk * 0.6, -10.4 + bob);
      c.stroke();
      mit(-8 + walk * 0.6, -9.2 + bob, 2.3);
    }
    tail([
      [-4.8, -16.4],
      [-2, -16],
      [-2.3, -8.8],
      [-5.3, -9],
    ]);
    wrap(0, -16.2, 6.7, 2.1);
  } else {
    /* cap outline + knit band */ c.globalAlpha = 0.42;
    c.strokeStyle = dk;
    c.lineWidth = 0.5;
    c.beginPath();
    c.ellipse(0.8, -25.6 + bob, 8.3, 6.6, 0, PI, 2 * PI);
    c.stroke();
    c.globalAlpha = 0.75;
    c.lineCap = 'butt';
    c.strokeStyle = lt;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-0.6, -27 + bob);
    c.lineTo(8.9, -26.6 + bob);
    c.stroke();
    c.lineCap = 'round';
    c.globalAlpha = 1;
    /* hair at the back of the cap */ E(5.7, -21.8 + bob, 1.5, 2.8, '#7A4A2A', -0.2);
    /* pocket */ c.globalAlpha = 0.5;
    c.strokeStyle = dk;
    c.lineWidth = 0.38;
    c.beginPath();
    c.moveTo(0.8, -9.4 + bob);
    c.quadraticCurveTo(2.6, -8.3 + bob, 4.4, -9.6 + bob);
    c.stroke();
    c.globalAlpha = 1;
    tail([
      [3.4, -16.6],
      [6.2, -16],
      [7.5, -9],
      [4.8, -8.7],
    ]);
    wrap(-0.4, -16.3, 6.3, 2);
  }
  c.restore();
}
function sfFortSpriteOld(P, cx, cy) {
  const sp = sfFortSprite0(P, cx, cy);
  if (sp._d) return sp;
  sp._d = 1;
  const S = SFS,
    ppl = (S.res / 34) * 3,
    c = sp.getContext('2d');
  c.setTransform(ppl, 0, 0, ppl, 0, 0);
  c.translate(22 - cx, 14 - cy);
  const A = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      f = t * (P.length - 1),
      k = Math.min(P.length - 2, Math.floor(f)),
      u = f - k,
      x = P[k][0] + (P[k + 1][0] - P[k][0]) * u,
      y = P[k][1] + (P[k + 1][1] - P[k][1]) * u;
    A.push([x, y, 3.3 + 1.1 * Math.pow(Math.sin(Math.PI * t), 0.35)]);
  }
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(118,150,198,.38)';
  c.lineWidth = 0.22;
  c.beginPath();
  A.forEach(([x, y, r], i) => {
    const yy = y - r * 0.42;
    i ? c.lineTo(x, yy) : c.moveTo(x, yy);
  });
  c.stroke();
  for (let i = 2; i < 40; i += 4) {
    const [x, y, r] = A[i];
    c.beginPath();
    c.moveTo(x, y + r * 0.22);
    c.lineTo(x, y - r * 0.42);
    c.stroke();
  }
  return sp;
}
function sfBg() {
  const cv = sfBg0();
  if (cv._d) return cv;
  cv._d = 1;
  const S = SFS,
    c = cv.getContext('2d');
  sfLand(c, S.sc, S.ox, S.oy);
  c.lineCap = 'round';
  const mid = (x, y) => Math.abs(x / SF.W + y / SF.H - 1);
  /* little mounds */ for (let i = 0; i < 26; i++) {
    const x = 6 + sfRand(i + 11e4) * 148,
      y = 8 + sfRand(i + 12e4) * 78,
      w = 1.4 + sfRand(i + 13e4) * 1.6;
    if (mid(x, y) < 0.1 || sfInFort(x, y, 9)) continue;
    c.fillStyle = 'rgba(132,165,210,.24)';
    c.beginPath();
    c.ellipse(x + 0.5, y + 0.38, w * 1.1, w * 0.3, 0, 0, 7);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(x, y, w, w * 0.36, 0, Math.PI, 0);
    c.fill();
  }
  /* frozen pond along the middle line */ c.save();
  c.translate(80, 45);
  c.rotate(-0.512);
  const pond = k => {
    c.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * 6.2832,
        r = k * (1 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a + 0.4)),
        x = Math.cos(a) * 31 * r,
        y = Math.sin(a) * 5.4 * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  };
  c.fillStyle = 'rgba(120,152,200,.3)';
  c.save();
  c.translate(0.6, 0.7);
  pond(1.07);
  c.fill();
  c.restore();
  c.fillStyle = '#FFFFFF';
  pond(1.07);
  c.fill();
  const ig = c.createLinearGradient(0, -5.5, 0, 5.5);
  ig.addColorStop(0, '#A9CBE8');
  ig.addColorStop(0.5, '#C9E0F3');
  ig.addColorStop(1, '#E2EFF9');
  c.fillStyle = ig;
  pond(1);
  c.fill();
  c.strokeStyle = 'rgba(96,138,190,.55)';
  c.lineWidth = 0.3;
  c.stroke();
  c.save();
  pond(1);
  c.clip();
  c.strokeStyle = 'rgba(255,255,255,.8)';
  c.lineWidth = 0.32;
  [
    [-22, -1.5, 7],
    [-9, 1.6, 10],
    [6, -2, 8],
    [17, 1.2, 6],
    [-2, -0.4, 4],
  ].forEach(([x, y, l]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + l, y - l * 0.16);
    c.stroke();
  });
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = 0.18;
  c.beginPath();
  c.moveTo(-18, 2.4);
  c.bezierCurveTo(-8, -3, 2, 4, 14, -1.6);
  c.stroke();
  c.beginPath();
  c.moveTo(-4, 3);
  c.bezierCurveTo(4, -1, 12, 3.4, 23, 0.6);
  c.stroke();
  c.strokeStyle = 'rgba(90,130,185,.4)';
  c.lineWidth = 0.14;
  [
    [-12, -0.6],
    [9, 0.9],
  ].forEach(([x, y]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 1.6, y - 0.9);
    c.lineTo(x + 2.4, y + 0.3);
    c.moveTo(x + 1.6, y - 0.9);
    c.lineTo(x + 3, y - 1.6);
    c.stroke();
  });
  c.restore();
  [
    [-27, -3.4, 1.5],
    [-14, -5.2, 1.2],
    [20, -4.6, 1.4],
    [28, 2.2, 1.3],
    [-24, 3.6, 1.1],
    [5, 5.3, 1.3],
  ].forEach(([x, y, r]) => {
    c.fillStyle = 'rgba(132,165,210,.3)';
    c.beginPath();
    c.ellipse(x + 0.3, y + 0.3, r, r * 0.5, 0, 0, 7);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.55, 0, 0, 7);
    c.fill();
  });
  c.restore();
  /* dry grass poking through */ for (let i = 0; i < 54; i++) {
    const x = 4 + sfRand(i + 21e4) * 152,
      y = 7 + sfRand(i + 22e4) * 80;
    if (mid(x, y) < 0.1 || sfInFort(x, y, 7)) continue;
    c.strokeStyle = sfRand(i + 23e4) < 0.5 ? 'rgba(140,118,70,.75)' : 'rgba(96,120,78,.7)';
    c.lineWidth = 0.17;
    [-0.5, -0.12, 0.3, 0.62].forEach((a, j) => {
      c.beginPath();
      c.moveTo(x + j * 0.16, y);
      c.lineTo(x + j * 0.16 + a * 1.1, y - 1 - sfRand(i + j) * 0.6);
      c.stroke();
    });
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(x + 0.25, y + 0.05, 0.8, 0.24, 0, 0, 7);
    c.fill();
  }
  /* tracks: a rabbit by the bottom edge, sled runners leaving the corner */ c.fillStyle = 'rgba(120,150,195,.5)';
  for (let i = 0; i < 15; i++) {
    const u = i / 14,
      x = 58 + u * 42,
      y = 85.5 - Math.sin(u * 2.6) * 5 - u * 4;
    c.beginPath();
    c.ellipse(x, y, 0.34, 0.22, 0, 0, 7);
    c.ellipse(x + 0.55, y + 0.4, 0.34, 0.22, 0, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(120,150,195,.38)';
  c.lineWidth = 0.26;
  [0, 1.5].forEach(o => {
    c.beginPath();
    c.moveTo(42, 85.4 + o * 0.5);
    c.bezierCurveTo(50, 84 + o, 56, 88 + o, 64, 92 + o);
    c.stroke();
  });
  return cv;
}
SF_DECO.push(
  ['fence', 34, 6, 1],
  ['fence', 48, 6, 1],
  ['fence', 106, 5.6, 1],
  ['rock', 116, 21, 1],
  ['rock', 120, 24, 0.65],
  ['rock', 33, 73, 1.15],
  ['sled', 38, 85, 1],
  ['lamp', 119, 14, 1],
  ['logs', 14, 67, 1],
  ['flag', 108, 52.6, 1, 'me'],
  ['flag', 52, 37.4, 1, 'them'],
  ['pile', 123, 62, 1],
  ['pile', 37, 29, 1],
  ['tree', -9, 28, 1.1],
  ['tree', -5, 58, 0.9],
  ['bush', -8, 44, 1],
  ['tree', -12, 76, 1.2],
  ['tree', 169, 46, 1.15],
  ['tree', 166, 74, 0.95],
  ['bush', 171, 60, 1],
  ['tree', 172, 27, 1],
);
function sfDecoOld(c, d) {
  const k = d[0];
  if (k === 'tree' || k === 'bush' || k === 'man') return sfDeco0(c, d);
  const x = d[1],
    y = d[2],
    s = d[3];
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineCap = 'round';
  const sh = (sx, rx, ry) => {
    c.fillStyle = 'rgba(95,118,150,.22)';
    c.beginPath();
    c.ellipse(sx, 0, rx, ry, -0.2, 0, 7);
    c.fill();
  };
  const snow = (sx, sy, rx, ry) => {
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(sx, sy, rx, ry, 0, 0, 7);
    c.fill();
  };
  if (k === 'fence') {
    sh(2, 9, 1.1);
    [-7, 0, 7].forEach(px => {
      const g = c.createLinearGradient(px - 0.5, 0, px + 0.5, 0);
      g.addColorStop(0, '#A9764A');
      g.addColorStop(1, '#6E4A2C');
      c.fillStyle = g;
      c.fillRect(px - 0.5, -4.4, 1, 4.6);
      snow(px, -4.4, 0.8, 0.42);
    });
    [-3.2, -1.7].forEach(ry => {
      c.strokeStyle = '#8A5A35';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(-7.4, ry);
      c.lineTo(7.4, ry);
      c.stroke();
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 0.26;
      c.beginPath();
      c.moveTo(-6.4, ry - 0.36);
      c.lineTo(-1, ry - 0.36);
      c.moveTo(0.9, ry - 0.36);
      c.lineTo(6.2, ry - 0.36);
      c.stroke();
    });
  } else if (k === 'rock') {
    sh(1.6, 3.4, 1);
    const g = c.createLinearGradient(-2.4, -3, 2.4, 0);
    g.addColorStop(0, '#AEB7C4');
    g.addColorStop(0.6, '#7D8796');
    g.addColorStop(1, '#5A6372');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-2.6, 0);
    c.quadraticCurveTo(-2.9, -2.2, -1, -2.9);
    c.quadraticCurveTo(1.2, -3.5, 2.4, -1.8);
    c.quadraticCurveTo(3, -0.4, 2.4, 0);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(60,68,82,.5)';
    c.lineWidth = 0.2;
    c.beginPath();
    c.moveTo(0.4, -1.6);
    c.lineTo(1, -0.5);
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.moveTo(-2.2, -1.9);
    c.quadraticCurveTo(-1, -3.6, 1.2, -3.3);
    c.quadraticCurveTo(2.5, -2.8, 2.2, -2);
    c.quadraticCurveTo(0.8, -2.5, 0, -1.9);
    c.quadraticCurveTo(-1, -2.4, -2.2, -1.9);
    c.fill();
  } else if (k === 'sled') {
    sh(1.5, 5, 1);
    c.strokeStyle = '#B5332B';
    c.lineWidth = 0.42;
    [
      [0.9, -0.8],
      [0, 0],
    ].forEach(([ox, oy]) => {
      c.beginPath();
      c.moveTo(-3.8 + ox, -0.3 + oy);
      c.lineTo(2.8 + ox, -0.3 + oy);
      c.quadraticCurveTo(4.3 + ox, -0.4 + oy, 4.3 + ox, -1.9 + oy);
      c.stroke();
    });
    c.strokeStyle = '#5E4126';
    c.lineWidth = 0.3;
    [
      [-2.6, 0],
      [1.6, 0],
    ].forEach(([px]) => {
      c.beginPath();
      c.moveTo(px, -0.4);
      c.lineTo(px + 0.2, -1.7);
      c.moveTo(px + 0.9, -1.2);
      c.lineTo(px + 1.1, -2.5);
      c.stroke();
    });
    const g = c.createLinearGradient(0, -2.8, 0, -1.5);
    g.addColorStop(0, '#D09A5E');
    g.addColorStop(1, '#9A6836');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-3.4, -1.6);
    c.lineTo(2.6, -1.6);
    c.lineTo(3.6, -2.7);
    c.lineTo(-2.4, -2.7);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(90,58,28,.6)';
    c.lineWidth = 0.16;
    [-0.33, 0, 0.33].forEach(u => {
      c.beginPath();
      c.moveTo(-3.1 + u + 0.35, -1.95 - u * 1.1 + 0.0);
      c.lineTo(2.9 + u + 0.35, -1.95 - u * 1.1);
      c.stroke();
    });
    c.strokeStyle = '#E8D9B8';
    c.lineWidth = 0.16;
    c.beginPath();
    c.moveTo(4.3, -1.9);
    c.quadraticCurveTo(6.2, -0.6, 7.4, -0.1);
    c.stroke();
    snow(-1.2, -2.75, 1.3, 0.3);
  } else if (k === 'lamp') {
    sh(1.6, 3, 0.8);
    const gl = c.createRadialGradient(0, -11.6, 0.4, 0, -11.6, 8);
    gl.addColorStop(0, 'rgba(255,214,130,.5)');
    gl.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = gl;
    c.beginPath();
    c.arc(0, -11.6, 8, 0, 7);
    c.fill();
    c.fillStyle = '#39414F';
    c.fillRect(-0.32, -10.4, 0.64, 10.5);
    c.fillRect(-0.75, -0.5, 1.5, 0.6);
    c.fillRect(-0.6, -10.7, 1.2, 0.4);
    c.fillStyle = '#FFD98A';
    c.fillRect(-0.95, -12.9, 1.9, 2.2);
    c.fillStyle = '#FFF6DC';
    c.fillRect(-0.35, -12.5, 0.7, 1.5);
    c.strokeStyle = '#39414F';
    c.lineWidth = 0.24;
    c.strokeRect(-0.95, -12.9, 1.9, 2.2);
    c.fillStyle = '#39414F';
    c.beginPath();
    c.moveTo(-1.35, -12.9);
    c.lineTo(0, -14.1);
    c.lineTo(1.35, -12.9);
    c.closePath();
    c.fill();
    snow(0, -13.75, 0.95, 0.4);
    c.fillStyle = '#C0392B';
    c.beginPath();
    c.arc(0.75, -10.2, 0.5, 0, 7);
    c.fill();
    c.fillStyle = '#2F7D52';
    c.beginPath();
    c.ellipse(-0.1, -10.25, 0.75, 0.35, -0.3, 0, 7);
    c.fill();
  } else if (k === 'logs') {
    sh(1.8, 3.8, 1);
    [
      [-1.5, -1.1],
      [1.5, -1.1],
      [0, -3],
    ].forEach(([lx, ly]) => {
      c.fillStyle = '#6B4A2F';
      c.beginPath();
      c.ellipse(lx + 1.2, ly - 0.5, 1.5, 1.15, 0, 0, 7);
      c.fill();
      c.fillRect(lx, ly - 1.65, 1.2, 2.3);
      const g = c.createRadialGradient(lx, ly - 0.5, 0.1, lx, ly - 0.5, 1.3);
      g.addColorStop(0, '#E9C897');
      g.addColorStop(1, '#B88A52');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(lx, ly - 0.5, 1.25, 1.15, 0, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(120,80,40,.6)';
      c.lineWidth = 0.14;
      c.beginPath();
      c.ellipse(lx, ly - 0.5, 0.65, 0.6, 0, 0, 7);
      c.stroke();
    });
    snow(0.7, -4.25, 1.7, 0.5);
  } else if (k === 'pile') {
    sh(1.2, 2.6, 0.8);
    [
      [-1.3, -0.8],
      [0, -0.8],
      [1.3, -0.8],
      [-0.65, -1.9],
      [0.65, -1.9],
      [0, -3],
    ].forEach(([bx, by]) => {
      const g = c.createRadialGradient(bx - 0.25, by - 0.3, 0.05, bx, by, 0.82);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.7, '#EDF3FA');
      g.addColorStop(1, '#B5C9E2');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, by, 0.78, 0, 7);
      c.fill();
      c.strokeStyle = 'rgba(110,140,185,.5)';
      c.lineWidth = 0.1;
      c.stroke();
    });
  } else if (k === 'flag') {
    const col = sfCol(d[4]),
      w = Math.sin(performance.now() / 330 + x) * 0.45;
    c.strokeStyle = '#6B4A2F';
    c.lineWidth = 0.42;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -12.4);
    c.stroke();
    const g = c.createLinearGradient(0, 0, 5.6, 0);
    g.addColorStop(0, sfShade(col, 0.15));
    g.addColorStop(1, sfShade(col, -0.25));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -12.2);
    c.quadraticCurveTo(2.6, -12.6 + w, 5.6, -10.7 + w);
    c.quadraticCurveTo(2.8, -10.2 - w * 0.5, 0, -9);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(20,30,60,.35)';
    c.lineWidth = 0.16;
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(1.7, -10.9 + w * 0.4, 0.62, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(0, -12.5, 0.5, 0, 7);
    c.fill();
  }
  c.restore();
}
const SF_KIDS = {
  'f-stand': ['gi/d1b5d0bd679f7b.webp?v=1', 'gi/33a13945c315c4.webp?v=1', 94, 150],
  'f-walk1': ['gi/034195297f99e1.webp?v=1', 'gi/c0bc2a3dfc54b5.webp?v=1', 96, 150],
  'f-walk2': ['gi/a077492d5146b0.webp?v=1', 'gi/142d9f246b5e9b.webp?v=1', 93, 150],
  'f-wind': ['gi/8f4bc98e762f35.webp?v=1', 'gi/3bedca0782cec0.webp?v=1', 105, 150],
  'f-throw': ['gi/775134a2e49c93.webp?v=1', 'gi/adc1591c7c49ed.webp?v=1', 135, 150],
  'f-hit': ['gi/fb7ef3ee97b2d7.webp?v=1', 'gi/1f3c72acfa2cd4.webp?v=1', 117, 150],
  'f-cheer': ['gi/83697656eef5c9.webp?v=1', 'gi/5d0041fa3c8ebb.webp?v=1', 110, 150],
  down: ['gi/21dc3936f39a19.webp?v=1', 'gi/22669d63a28d41.webp?v=1', 188, 175],
  'b-stand': ['gi/20402286b8bb8d.webp?v=1', 'gi/e4cbe33923b754.webp?v=1', 91, 150],
  'b-walk1': ['gi/955831eb371c14.webp?v=1', 'gi/786f8014843d17.webp?v=1', 92, 150],
  'b-walk2': ['gi/4f510452fdcdb3.webp?v=1', 'gi/8676556da8255e.webp?v=1', 99, 150],
  'b-wind': ['gi/ece1d20fd7ead7.webp?v=1', 'gi/f6e6234ca229bc.webp?v=1', 114, 150],
};
const SF_PROPS = {
  'fort-front': ['gi/8bd8a80f36adc2.webp?v=1', 253, 150],
  'fort-back': ['gi/b0422ef24a0a02.webp?v=1', 262, 150],
  pile: ['gi/c3290e65d4d624.webp?v=1', 108, 90],
  tree: ['gi/dfd15526e4ab26.webp?v=1', 162, 220],
  snowman: ['gi/7b74d9c0dd1259.webp?v=1', 136, 170],
  sled: ['gi/6402065ee52673.webp?v=1', 153, 100],
  fence: ['gi/b9f45529bd9d66.webp?v=1', 173, 110],
  lamp: ['gi/abc7c92685132b.webp?v=1', 144, 220],
};
/* Art only. Falls back to the drawn versions until the pictures have loaded. Data in 89_snowball_sprites_data.js. */
const SFA = { n: 0, need: 0, k: {}, p: {} };
(() => {
  const ld = (src, cb) => {
    SFA.need++;
    const i = new Image();
    i.onload = () => {
      SFA.n++;
      cb && cb();
    };
    i.src = src;
    return i;
  };
  for (const n in SF_KIDS)
    SFA.k[n] = { b: ld(SF_KIDS[n][0]), t: ld(SF_KIDS[n][1]), w: SF_KIDS[n][2], h: SF_KIDS[n][3] };
  for (const n in SF_PROPS) SFA.p[n] = { i: ld(SF_PROPS[n][0]), w: SF_PROPS[n][1], h: SF_PROPS[n][2] };
})();
const sfArtReady = () => SFA.need > 0 && SFA.n >= SFA.need;
const SF_POSE = {
  f: {
    st: 'f-stand',
    w1: 'f-walk1',
    w2: 'f-walk2',
    ch: 'f-wind',
    th: 'f-throw',
    hit: 'f-hit',
    dn: 'down',
    win: 'f-cheer',
  },
  b: { st: 'b-stand', w1: 'b-walk1', w2: 'b-walk2', ch: 'b-wind', th: 'b-walk1', hit: 'b-stand', dn: 'down' },
};
function sfSprite(col, pose, back) {
  if (!sfArtReady()) return sfSpriteOld(col, pose, back);
  const S = SFS,
    key = 'n' + col + pose + (back ? 'b' : 'f');
  let sp = S.cache[key];
  if (sp) return sp;
  const A = SFA.k[SF_POSE[back ? 'b' : 'f'][pose] || (back ? 'b-stand' : 'f-stand')],
    ppl = S.res / 34,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(46 * ppl);
  cv.height = Math.ceil(42 * ppl);
  const c = cv.getContext('2d');
  /* tint layer: the white parka, hat and scarf multiplied by the team colour */ const tc =
    document.createElement('canvas');
  tc.width = A.w;
  tc.height = A.h;
  const t = tc.getContext('2d');
  t.drawImage(A.t, 0, 0);
  t.globalCompositeOperation = 'multiply';
  t.fillStyle = col;
  t.fillRect(0, 0, A.w, A.h);
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(A.t, 0, 0);
  const down = pose === 'dn',
    hU = down ? 23 : 37,
    wU = (hU * A.w) / A.h,
    x = (23 - wU / 2) * ppl,
    y = (39.4 - hU) * ppl;
  c.imageSmoothingQuality = 'high';
  if (pose === 'hit' && back) {
    c.translate(23 * ppl, 39 * ppl);
    c.rotate(0.2);
    c.translate(-23 * ppl, -39 * ppl);
  }
  c.drawImage(A.b, x, y, wU * ppl, hU * ppl);
  c.drawImage(tc, x, y, wU * ppl, hU * ppl);
  if (pose === 'hit' && back) {
    c.fillStyle = 'rgba(255,255,255,.95)';
    [
      [24, 20, 3.2],
      [27, 23, 2],
      [21, 24, 1.8],
      [26, 11, 1.8],
    ].forEach(([px, py, r]) => {
      c.beginPath();
      c.arc(px * ppl, py * ppl, r * ppl, 0, 7);
      c.fill();
    });
  }
  S.cache[key] = cv;
  return cv;
}
function sfFortSprite(P, cx, cy) {
  if (!sfArtReady()) return sfFortSpriteOld(P, cx, cy);
  const S = SFS,
    kk = 'nfort' + cx;
  let sp = S.cache[kk];
  if (sp) return sp;
  const ppl = (S.res / 34) * 3,
    cv = document.createElement('canvas');
  cv.width = Math.ceil(44 * ppl);
  cv.height = Math.ceil(26 * ppl);
  const c = cv.getContext('2d');
  c.scale(ppl, ppl);
  /* my fort is seen from inside (wall on the far side), theirs from outside */ const mine = cx > 80,
    A = SFA.p[mine ? 'fort-back' : 'fort-front'],
    w = 31,
    h = (w * A.h) / A.w,
    yc = mine ? 9.2 : 16.6;
  c.fillStyle = 'rgba(104,138,190,.35)';
  c.beginPath();
  c.ellipse(23.2, yc + h * 0.42, w * 0.5, h * 0.22, 0, 0, 7);
  c.fill();
  c.imageSmoothingQuality = 'high';
  c.drawImage(A.i, 22 - w / 2, yc - h / 2, w, h);
  S.cache[kk] = cv;
  return cv;
}
function sfDeco(c, d) {
  const k = d[0],
    M = {
      tree: ['tree', 15.5],
      man: ['snowman', 10.5],
      sled: ['sled', 4.6],
      fence: ['fence', 6.4],
      lamp: ['lamp', 14],
      pile: ['pile', 4.2],
    }[k];
  if (!M || !sfArtReady()) return sfDecoOld(c, d);
  const A = SFA.p[M[0]],
    h = M[1] * d[3],
    w = (h * A.w) / A.h,
    x = d[1],
    y = d[2];
  c.fillStyle = 'rgba(95,118,150,.22)';
  c.beginPath();
  c.ellipse(x + w * 0.22, y, w * 0.52, Math.max(0.8, h * 0.07), -0.15, 0, 7);
  c.fill();
  if (k === 'lamp') {
    const gl = c.createRadialGradient(x, y - h * 0.78, 0.4, x, y - h * 0.78, 8);
    gl.addColorStop(0, 'rgba(255,214,130,.45)');
    gl.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = gl;
    c.beginPath();
    c.arc(x, y - h * 0.78, 8, 0, 7);
    c.fill();
  }
  c.drawImage(A.i, x - w / 2, y - h + h * 0.03, w, h);
}
/* the three fence pieces of the detail pass become one piece each; redraw the cached field once the art is in */
setTimeout(function chk() {
  if (sfArtReady()) {
    try {
      if (window.SFS && SFS.cache)
        for (const k in SFS.cache)
          if (/^(bg|fort)/.test(k) === false && k[0] !== 'n' && !/^bg/.test(k)) delete SFS.cache[k];
    } catch (e) {
      report(e);
    }
  } else setTimeout(chk, 150);
}, 150);
