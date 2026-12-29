const kidPictures = {};
function snowballKidPicture(seat, mood) {
  const ch = CH.get(seat),
    k = seat + '|' + mood + '|' + JSON.stringify(ch);
  const v3 = (window.C3D && C3D.ver) || 0;
  let e = kidPictures[k],
    o3 = null;
  if (e && e._v !== v3) {
    o3 = e.complete && e.naturalWidth ? e : e._o;
    e = null;
  }
  if (!e) {
    e = kidPictures[k] = new Image();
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
const SNOWBALL_FIELD = {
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
const snowballFort = (fx, fy) => {
  const b = -Math.PI / 2 - 0.2,
    P = [];
  for (let i = 0; i < 9; i++) {
    const a = b - 1.75 + (i * 3.5) / 8;
    P.push([fx + Math.cos(a) * 10, fy + Math.sin(a) * 10 * 0.5]);
  }
  return P;
};
const SNOWBALL_FORT_LEFT = snowballFort(110, 58),
  SNOWBALL_FORT_RIGHT = SNOWBALL_FORT_LEFT.map(([x, y]) => [SNOWBALL_FIELD.W - x, SNOWBALL_FIELD.H - y]),
  SNOWBALL_FORT_PARTS = [...SNOWBALL_FORT_LEFT, ...SNOWBALL_FORT_RIGHT];
const SNOWBALL_START = [
  [138, 40],
  [110, 60],
  [134, 75],
];
const snowballMine = (x, y) => x / SNOWBALL_FIELD.W + y / SNOWBALL_FIELD.H >= 1.12;
function snowballClamp(x, y, mine) {
  x = Math.max(5, Math.min(SNOWBALL_FIELD.W - 5, x));
  y = Math.max(10, Math.min(SNOWBALL_FIELD.H - 3, y));
  const s = x / SNOWBALL_FIELD.W + y / SNOWBALL_FIELD.H,
    lim = mine ? 1.12 : 0.88;
  if (mine ? s < lim : s > lim) {
    const d = (lim - s) / (1 / SNOWBALL_FIELD.W ** 2 + 1 / SNOWBALL_FIELD.H ** 2);
    x += d / SNOWBALL_FIELD.W;
    y += d / SNOWBALL_FIELD.H;
  }
  return [x, y];
}
const snowballInFort = (x, y, r) =>
  SNOWBALL_FORT_PARTS.some(([px, py]) => (x - px) ** 2 + ((y - py) / 0.62) ** 2 < r * r);
function snowballKid(x, y, mine) {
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
const snowballShade = (hex, f) => {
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
const SNOWBALL_COLORS = [
  ['Pink', '#FF2D87'],
  ['Blue', '#1F6BFF'],
  ['Red', '#D7263D'],
  ['Orange', '#FF8A1F'],
  ['Yellow', '#F2C200'],
  ['Green', '#2E9E3E'],
  ['Purple', '#7B3FE4'],
  ['Teal', '#0FA3A3'],
];
const usesPinkKid = p => {
  const a = wantsPink(p),
    b = wantsPink(other(p));
  return a || (!a && !b && p === 'p2');
};
function snowballRawColor(p) {
  const g = cur(),
    c = g && g.type === 'bb' && g.bb && g.bb.col && g.bb.col[p];
  if (c) return c;
  if (p === me) {
    try {
      const l = Saved.get('gn-snow-col-' + me);
      if (l && (usesPinkKid(p) || l !== '#FF2D87')) return l;
    } catch (error) {
      report(error);
    }
  }
  return usesPinkKid(p) ? '#FF2D87' : '#1F6BFF';
}
function snowballColorOf(p) {
  const c = snowballRawColor(p),
    o = snowballRawColor(other(p));
  if (c !== o) return c;
  if (usesPinkKid(p)) return c;
  return SNOWBALL_COLORS.map(x => x[1]).find(x => x !== o && x !== '#FF2D87');
}
const snowballColor = w => {
  const state = SnowballState;
  if (w === 'me') return snowballColorOf(me);
  if (state && state.mode === 'live') return snowballColorOf(other(me));
  return snowballColorOf(me) === '#2E9E3E' ? '#D7263D' : '#2E9E3E';
};
const snowballBest = {
  get() {
    return +Saved.get('gn-snow-best') || 0;
  },
  set(v) {
    attempt(() => {
      if (v > snowballBest.get()) Saved.set('gn-snow-best', String(v));
    });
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
  myMove: game => game.status === 'active' && !(game.bb && game.bb.in && game.bb.in[me]),
  busy: game =>
    game.status === 'active' && !!(SnowballState && SnowballState.id === game.id && SnowballState.mode === 'live'),
  sub: game =>
    game.status !== 'active'
      ? 'Snowball Fight'
      : game.bb && game.bb.in && game.bb.in[other(me)] && !game.bb.in[me]
        ? `${nameOf(other(me))} is waiting for you · live`
        : 'Live game · open it together',
  view(game) {
    return `<div class="cpstage bbstage sfstage"><div class="cvwrap bbwrap" id="bbhost"><canvas id="sfcv"></canvas></div><button class="cpmenu" data-act="home" aria-label="Back to Lavi Games"><i></i></button><button class="cpq" data-act="rules" aria-label="How to play">?</button><div class="sfov" id="sfov"></div>${(() => {
      let off = Visit.get('gn-sfturn') === '1';
      return `<button type="button" class="sfturn${off ? ' off' : ''}" data-sfturn="1"><span class="sfph" aria-hidden="true"></span><b>Turn your phone sideways</b><small>Snowball Fight plays wide. Tap to play like this.</small></button>`;
    })()}</div>`;
  },
  after(game) {
    snowballMount(game);
  },
  async act(a, element, game) {
    if (a === 'bb-start' || a === 'bb-again') return this.start();
    if (!game) return;
    if (a === 'bb-col') {
      const c = element && element.dataset && element.dataset.c;
      if (!c) return;
      Saved.set('gn-snow-col-' + me, c);
      if (SnowballState) SnowballState.ui = null;
      return upd(game, { bb: { col: { [me]: c } } });
    }
    if (a === 'bb-solo') return snowballSolo(game);
    if (a === 'bb-live') return snowballLive(game);
    if (a === 'bb-menu') return snowballMenu(game);
  },
};
document.addEventListener(
  'click',
  event => {
    const target = event.target.closest && event.target.closest('[data-sfturn]');
    if (!target) return;
    event.stopPropagation();
    event.preventDefault();
    target.classList.add('off');
    Visit.set('gn-sfturn', '1');
  },
  true,
);
function snowballLivePath(id, p) {
  return 'live/' + id + '_' + p;
}
function snowballNew(game) {
  if (SnowballState && SnowballState.unsub) attempt(() => SnowballState.unsub());
  SnowballState = {
    id: game.id,
    mode: 'menu',
    phase: 'menu',
    level: 0,
    mine: SNOWBALL_START.map(([x, y]) => snowballKid(x, y, true)),
    them: SNOWBALL_START.map(([x, y]) => snowballKid(SNOWBALL_FIELD.W - x, SNOWBALL_FIELD.H - y, false)),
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
attempt(() => {
  const style = document.createElement('style');
  style.textContent =
    '@media (orientation:landscape){body.gn-sfwide .wrap{max-width:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}}@media (orientation:landscape) and (max-height:480px){.sfov{padding-bottom:1%!important;gap:6px!important}}';
  document.head.appendChild(style);
  setInterval(() => {
    if (!document.getElementById('sfcv')) document.body.classList.remove('gn-sfwide');
  }, 600);
  addEventListener('resize', () => {
    const g = cur && cur();
    if (g && g.type === 'bb' && document.getElementById('sfcv')) setTimeout(() => snowballMount(g), 60);
  });
});
function snowballMount(game) {
  const element = document.getElementById('sfcv');
  if (!element) return;
  document.body.classList.add('gn-sfwide');
  const host = element.parentElement,
    wrap = document.querySelector('.wrap'),
    stage = host.closest('.cpstage');
  const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  const width = host.clientWidth || 360,
    h = Math.max(200, Math.round(vh - host.getBoundingClientRect().top)),
    dpr = Math.min(2, devicePixelRatio || 1);
  element.width = Math.round(width * dpr);
  element.height = Math.round(h * dpr);
  element.style.width = width + 'px';
  element.style.height = h + 'px';
  if (!SnowballState || SnowballState.id !== game.id) snowballNew(game);
  const state = SnowballState;
  state.cv = element;
  state.dpr = dpr;
  state.cw = width;
  state.ch = h;
  state.rot = h > width;
  state.Lw = state.rot ? h : width;
  state.Lh = state.rot ? width : h;
  state.sc = Math.min(state.Lw / SNOWBALL_FIELD.W, state.Lh / SNOWBALL_FIELD.H);
  state.ox = (state.Lw - SNOWBALL_FIELD.W * state.sc) / 2;
  state.oy = (state.Lh - SNOWBALL_FIELD.H * state.sc) / 2;
  const res = Math.round(SNOWBALL_FIELD.KH * state.sc * dpr);
  if (state.res !== res) {
    state.res = res;
    state.cache = {};
  }
  if (game.status === 'done' && state.mode === 'live' && state.phase !== 'over') {
    state.phase = 'over';
  }
  const ov = document.getElementById('sfov');
  if (ov) {
    Object.assign(ov.style, {
      width: state.Lw + 'px',
      height: state.Lh + 'px',
      transform: `translate(-50%,-50%)${state.rot ? ' rotate(90deg)' : ''}`,
      top: h / 2 + 'px',
    });
  }
  state.ui = null;
  drawSnowballUi();
  snowballInput(element);
  if (!state.loop) {
    state.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!document.getElementById('sfcv') || SnowballState !== state) {
        state.loop = 0;
        if (state.unsub && SnowballState !== state) {
          attempt(() => state.unsub());
          state.unsub = null;
        }
        return;
      }
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      try {
        snowballStep(dt, t);
        snowballDraw(t);
      } catch (error) {
        console.error(error);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
/* screen <-> field */
function snowballToField(event) {
  const state = SnowballState,
    rect = state.cv.getBoundingClientRect(),
    sx = event.clientX - rect.left,
    sy = event.clientY - rect.top,
    lx = state.rot ? sy : sx,
    ly = state.rot ? state.cw - sx : sy;
  return [(lx - state.ox) / state.sc, (ly - state.oy) / state.sc];
}
function snowballLand(ctx, k, ox, oy) {
  const state = SnowballState,
    dpr = state.dpr;
  if (state.rot) ctx.setTransform(0, dpr * k, -dpr * k, 0, dpr * (state.cw - oy), dpr * ox);
  else ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
}
/* touch: tap your kid to pick them, tap the snow to walk, press and hold to wind up, let go to throw toward your finger */
function snowballInput(element) {
  if (element._sf) return;
  element._sf = 1;
  element.addEventListener('pointerdown', event => {
    const state = SnowballState;
    if (!state || !['play', 'level', 'count'].includes(state.phase) || state.press) return;
    event.preventDefault();
    attempt(() => element.setPointerCapture(event.pointerId));
    const [x, y] = snowballToField(event);
    let on = -1,
      best = (state.gifts || []).some(gift => Math.hypot(gift.x - x, gift.y - 2 - y) < 4) ? 0 : 7.5;
    state.mine.forEach((K, i) => {
      if (K.down) return;
      const distance = Math.hypot(x - K.x, (y - (K.y - 4)) * 1.1);
      if (distance < best) {
        best = distance;
        on = i;
      }
    });
    if (on >= 0 && on !== state.sel) {
      state.sel = on;
      playSound('tap');
    }
    state.press = { id: event.pointerId, x, y, t: performance.now(), on: on >= 0, chg: false };
  });
  element.addEventListener('pointermove', event => {
    const state = SnowballState;
    if (!state || !state.press || event.pointerId !== state.press.id) return;
    const [x, y] = snowballToField(event);
    state.press.x = x;
    state.press.y = y;
  });
  const onRelease = event => {
    const state = SnowballState;
    if (!state || !state.press || event.pointerId !== state.press.id) return;
    const press = state.press;
    state.press = null;
    const thrower = state.mine[state.sel];
    if (!thrower) return;
    if (press.chg) {
      if (thrower.chg && state.phase === 'play') {
        const aim = snowballAim(thrower, press.x, press.y);
        snowballThrow(thrower, aim.x, aim.y, aim.pw, 'me');
        snowballCoach('throw');
      } else {
        thrower.chg = false;
        thrower.charge = 0;
      }
      return;
    }
    if (!press.on && state.phase === 'play' && !thrower.down && thrower.stun <= 0) {
      const [tx, ty] = snowballClamp(press.x, press.y, true);
      thrower.tx = tx;
      thrower.ty = ty;
      thrower.moving = true;
      snowballCoach('walk');
      state.marks.push({ x: tx, y: ty, t: performance.now() });
      state.dirty = true;
    }
  };
  element.addEventListener('pointerup', onRelease);
  element.addEventListener('pointercancel', event => {
    const state = SnowballState;
    if (state && state.press && event.pointerId === state.press.id) {
      const thrower = state.mine[state.sel];
      if (thrower) {
        thrower.chg = false;
        thrower.charge = 0;
      }
      state.press = null;
    }
  });
}
/* aim: the ball lands where you let go; on or near an enemy kid it locks onto that kid's feet, leading a walking kid */
function snowballAim(thrower, x, y) {
  const state = SnowballState;
  let locked = null,
    nearest = 1e9;
  for (const enemy of state.them) {
    if (enemy.down) continue;
    const ks = enemy.big ? 1.35 : 1,
      ex = x - enemy.x,
      ey = y - enemy.y;
    if (Math.abs(ex) < 6.2 * ks && ey > -(SNOWBALL_FIELD.KH + 3) * ks && ey < 4.2) {
      const d = Math.abs(ex) + Math.abs(ey + SNOWBALL_FIELD.KH * ks * 0.4) * 0.6;
      if (d < nearest) {
        nearest = d;
        locked = enemy;
      }
    }
  }
  let tx = x,
    ty = y;
  if (locked) {
    tx = locked.x;
    ty = locked.y;
    const mx = locked.tx - locked.x,
      my = locked.ty - locked.y,
      distance = Math.hypot(mx, my);
    if (distance > 0.4) {
      const d0 = Math.hypot(tx - thrower.x, ty - thrower.y),
        fl = 0.3 + d0 / 118,
        ld = Math.min(distance, SNOWBALL_FIELD.SPD * (locked.big ? 0.7 : 1) * fl * 0.85);
      tx += (mx / distance) * ld;
      ty += (my / distance) * ld;
    }
  }
  const distance = Math.hypot(tx - thrower.x, ty - thrower.y);
  return {
    x: tx,
    y: ty,
    pw: Math.max(0, Math.min(1, (distance - SNOWBALL_FIELD.RMIN) / (SNOWBALL_FIELD.RMAX - SNOWBALL_FIELD.RMIN))),
    lock: locked,
  };
}
function snowballThrow(kid, ax, ay, charge, by) {
  const state = SnowballState;
  let dx = ax - kid.x,
    dy = ay - kid.y,
    distance = Math.hypot(dx, dy);
  if (distance < 0.5) {
    dx = kid.mine ? -1 : 1;
    dy = kid.mine ? -0.55 : 0.55;
    distance = Math.hypot(dx, dy);
  }
  dx /= distance;
  dy /= distance;
  let big = 0,
    angs = [0];
  if (by === 'me' && state.power) {
    if (state.power === 'big') big = 1;
    else angs = [0, -0.2, 0.2];
    state.power = null;
    state.dirty = true;
  }
  if (kid.big && Math.random() < 0.5) big = 1;
  const dist = SNOWBALL_FIELD.RMIN + Math.max(0, Math.min(1, charge)) * (SNOWBALL_FIELD.RMAX - SNOWBALL_FIELD.RMIN);
  for (const a of angs) {
    const ux = dx * Math.cos(a) - dy * Math.sin(a),
      uy = dx * Math.sin(a) + dy * Math.cos(a),
      b = {
        x0: kid.x + ux * 1.6,
        y0: kid.y + uy * 0.6,
        tx: kid.x + ux * dist,
        ty: kid.y + uy * dist,
        dur: 0.3 + dist / 118,
        pk: 2.4 + dist * 0.085,
        t: 0,
        by,
        big,
      };
    state.balls.push(b);
    if (by === 'me' && state.mode === 'live') {
      state.th.push({
        i: state.id.slice(-4) + me + state.seq++,
        x0: +b.x0.toFixed(2),
        y0: +b.y0.toFixed(2),
        tx: +b.tx.toFixed(2),
        ty: +b.ty.toFixed(2),
        dur: +b.dur.toFixed(3),
        pk: +b.pk.toFixed(2),
        g: big,
      });
      if (state.th.length > 8) state.th.shift();
    }
  }
  kid.chg = false;
  kid.charge = 0;
  kid.cool = SNOWBALL_FIELD.COOL;
  kid.throwT = performance.now();
  kid.fx = dx < 0 ? -1 : 1;
  kid.moving = false;
  kid.tx = kid.x;
  kid.ty = kid.y;
  playSnowballSound(big ? 'big' : 'throw');
  if (by === 'me' && state.mode === 'live') snowballSend(true);
}
/* a hit: knocks, combo and score for your throws, and a word that pops up */
function snowballHit(kid, ball, THREE, n) {
  const state = SnowballState,
    counts = state.mode === 'solo' || ball.by === 'opp';
  if (counts) {
    kid.hits = Math.min(kid.mh || SNOWBALL_FIELD.HITS, kid.hits + n);
    kid.hitT = THREE;
    kid.stun = SNOWBALL_FIELD.STUN;
    kid.chg = false;
    kid.charge = 0;
    kid.moving = false;
    kid.tx = kid.x;
    kid.ty = kid.y;
    playSnowballSound('hit');
    if (kid.mine) {
      state.shakeT = THREE;
      state.dirty = true;
      hitFeel('light');
    }
    if (kid.hits >= (kid.mh || SNOWBALL_FIELD.HITS)) {
      kid.down = 1;
      kid.downT = THREE;
      playSnowballSound('down');
    }
  } else playSnowballSound('hit');
  if (ball.by === 'me') {
    state.combo = THREE - (state.lastHitT || 0) < 2500 ? (state.combo || 1) + 1 : 1;
    state.lastHitT = THREE;
    const words = ['', 'Bonk!', 'Double!', 'Triple!', 'Snowstorm!'],
      w = kid.down ? 'Down!' : words[Math.min(4, state.combo)];
    if (state.mode === 'solo') {
      state.score = (state.score || 0) + 10 * n + (kid.down ? 25 : 0) + (state.combo > 1 ? 5 * (state.combo - 1) : 0);
    }
    (state.pops || (state.pops = [])).push({
      x: kid.x,
      y: kid.y - SNOWBALL_FIELD.KH * (kid.big ? 1.35 : 1) - 3,
      t: THREE,
      w,
      big: state.combo > 1 || kid.down,
    });
  }
}
function snowballSplash(ball, x, y, THREE, skip) {
  const state = SnowballState,
    tgt = ball.by === 'me' ? state.them : state.mine;
  for (const K of tgt) {
    if (K === skip || K.down) continue;
    if (Math.hypot(K.x - x, (K.y - y) * 1.3) < (ball.by === 'ai' ? 6 : 7.5)) snowballHit(K, ball, THREE, 1);
  }
}
function playSnowballSound(k) {
  attempt(() => {
    const audio = window.gameAudio || (window.gameAudio = new (window.AudioContext || window.webkitAudioContext)()),
      t = audio.currentTime;
    if (!audio.noiseSound) {
      const buffer = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate),
        samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      audio.noiseSound = buffer;
    }
    const noise = (dur, type, f0, f1, vol, q) => {
      const source = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        gain = audio.createGain();
      source.buffer = audio.noiseSound;
      filter.type = type;
      filter.Q.value = q || 1;
      filter.frequency.setValueAtTime(f0, t);
      filter.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start(t);
      source.stop(t + dur + 0.02);
    };
    const tone = (f0, f1, dur, vol, type, at) => {
      const oscillator = audio.createOscillator(),
        gain = audio.createGain(),
        startTime = t + (at || 0);
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(f0, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(f1, startTime + dur);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + dur + 0.02);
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
  });
}
