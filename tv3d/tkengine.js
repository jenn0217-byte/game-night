/* Made by tools/one-phone-screens.js from public/games/tkengine.js. Do not edit here. */
if (!window.ARN22)
  window.ARN22 = (id, n) => {
    let h = 2166136261;
    for (const c of String(id)) {
      h ^= c.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= h >>> 15;
    h = Math.imul(h, 2246822519) >>> 0;
    h ^= h >>> 13;
    return (h >>> 0) % n;
  };
/* Do not edit here. */
(function () {
  const G = {},
    TCVD = {},
    TCV = { S: null },
    me = 'p1',
    other = s => (s === 'p1' ? 'p2' : 'p1'),
    nameOf = s => (window.L && L.names && L.names[s]) || s,
    nm = nameOf,
    hereIn = () => true;
  const GN_SND = {
    get muted() {
      try {
        return !!(window.L && L.muted);
      } catch (_) {
        return false;
      }
    },
  };
  const FXM = { tok: 'tick', tick: 'tick' },
    gnFx = k => {
      try {
        const n = FXM[k];
        if (n && window.L && L.sfx) L.sfx(n);
      } catch (error) {
        report(error);
      }
    },
    gnImpact = () => {};
  function tcvRng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
  }
  const mgFont = (px, w) =>
    `${w || 800} ${px}px Fredoka,-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Arial,sans-serif`;
  const TK = { G: 68.2, DT: 1 / 60, HP: 3, LO: 30, B: 2.5, CLOCK: 20 };
  const TK_MAPS = ['tower', 'wall', 'twin', 'mill', 'valley'];
  const TK_MAPN = {
    tower: 'The Tower',
    wall: 'Castle Wall',
    twin: 'Twin Towers',
    mill: 'Windmill Hill',
    valley: 'The Valley',
  };
  const TKC = {};
  const tkMapName = g => (TK_MAPS.includes(g.map) ? g.map : 'tower');
  function tkMap(g) {
    const name = tkMapName(g),
      key = (g.seed >>> 0) + name;
    if (TKC[key]) return TKC[key];
    const R = tcvRng((g.seed >>> 0) * 3 + 11),
      hiLeft = R() < 0.5,
      B = TK.B,
      lo = TK.LO,
      M = { name, hiLeft, obs: [], cells: [] };
    if (name === 'tower') {
      const hi = lo + 15.5,
        xs = hiLeft ? 58.75 : 41.25;
      M.X = hiLeft ? { p1: 18, p2: 86 } : { p1: 14, p2: 82 };
      M.ground = x => {
        const d = hiLeft ? x - xs : xs - x;
        if (d <= 0) return hi;
        if (d < 1.5) return hi - 1.5 + Math.sqrt(2.25 - d * d);
        if (d >= 5) return lo;
        const e = 5 - d;
        return lo + 3.5 - Math.sqrt(Math.max(0, 12.25 - e * e));
      };
    } else if (name === 'wall' || name === 'twin') {
      M.X = { p1: 15, p2: 85 };
      M.ground = () => lo + 5;
    } else if (name === 'mill') {
      M.X = { p1: 14, p2: 86 };
      M.ground = x => {
        const d = Math.abs(x - 50);
        return lo + 3 + (d < 24 ? 14 * Math.pow(Math.cos(((d / 24) * Math.PI) / 2), 2) : 0);
      };
    } else {
      M.X = { p1: 14, p2: 86 };
      M.ground = x => {
        const d = Math.abs(x - 50);
        if (d <= 14) return lo;
        if (d >= 22) return lo + 18;
        return lo + (18 * (1 - Math.cos(((d - 14) / 8) * Math.PI))) / 2;
      };
    }
    const add = o => {
      o.ci = [];
      for (let cx = 0; cx < o.cols; cx++)
        for (let cy = 0; cy < o.rows + (o.teeth ? 1 : 0); cy++) {
          if (cy === o.rows && cx % 2) continue;
          o.ci.push(M.cells.length);
          M.cells.push({
            x0: o.x0 + cx * B,
            x1: o.x0 + (cx + 1) * B,
            y0: o.y0 + cy * B,
            y1: o.y0 + (cy + 1) * B,
            o: M.obs.length,
          });
        }
      o.x1 = o.x0 + o.cols * B;
      o.y1 = o.y0 + (o.rows + (o.teeth ? 1 : 0)) * B;
      M.obs.push(o);
    };
    if (name === 'tower')
      add({
        st: 'stone',
        x0: 41.25,
        y0: lo + 15.5,
        cols: 7,
        rows: 13,
        teeth: 1,
        win: [
          [0.3, 0.12, 1],
          [0.3, 0.42, 1],
          [0.66, 0.24, 0.9],
          [0.66, 0.6, 0.9],
        ],
      });
    if (name === 'wall') add({ st: 'wall', x0: 40, y0: lo + 5, cols: 8, rows: 8, teeth: 1, win: [] });
    if (name === 'twin') {
      add({
        st: 'stone',
        x0: 31,
        y0: lo + 5,
        cols: 4,
        rows: 10,
        teeth: 1,
        win: [
          [0.5, 0.18, 0.85],
          [0.5, 0.52, 0.85],
        ],
      });
      add({
        st: 'stone',
        x0: 59,
        y0: lo + 5,
        cols: 4,
        rows: 10,
        teeth: 1,
        win: [
          [0.5, 0.3, 0.85],
          [0.5, 0.64, 0.85],
        ],
      });
    }
    if (name === 'mill') add({ st: 'mill', x0: 46.25, y0: lo + 16.5, cols: 3, rows: 8, teeth: 0, win: [] });
    if (name === 'valley') {
      add({ st: 'rock', x0: 43.75, y0: lo, cols: 5, rows: 2 });
      add({ st: 'rock', x0: 46.25, y0: lo + 2 * B, cols: 3, rows: 7 });
      add({ st: 'rock', x0: 48.75, y0: lo + 9 * B, cols: 1, rows: 3 });
    }
    M.bx0 = Math.min(...M.cells.map(c => c.x0));
    M.bx1 = Math.max(...M.cells.map(c => c.x1));
    M.by0 = Math.min(...M.cells.map(c => c.y0));
    M.by1 = Math.max(...M.cells.map(c => c.y1));
    M.top = M.by1 + (name === 'mill' ? 13 : 0);
    return (TKC[key] = M);
  }
  const tkGround = (g, x) => tkMap(g).ground(x);
  function tkBlades(g) {
    const M = tkMap(g);
    if (M.name !== 'mill') return null;
    const hx = 50,
      hy = M.obs[0].y0 + M.obs[0].rows * TK.B + 0.5,
      a0 = ((((g.n || 0) * 37) % 90) * Math.PI) / 180;
    return {
      hx,
      hy,
      a0,
      segs: [0, 1, 2, 3].map(k => {
        const a = a0 + (k * Math.PI) / 2;
        return [hx, hy, hx + Math.cos(a) * 13, hy + Math.sin(a) * 13];
      }),
    };
  }
  function tkWind(g) {
    const R = tcvRng((g.seed >>> 0) * 7 + (g.n || 0) * 131 + 3);
    return Math.round((R() * 2 - 1) * 10);
  }
  const tkHp = (g, p) => {
    const h = (g.hp || {})[p];
    return h == null ? 3 : h > 3 ? Math.max(1, Math.ceil(h / 34)) : h;
  };
  const tkSpeed = P => 1.142 * P + 23.5;
  function tkBarrel(g, p, ang) {
    const M = tkMap(g),
      x = M.X[p],
      y = M.ground(x) + 2.6,
      a = (ang * Math.PI) / 180;
    return [x + Math.cos(a) * 4.2, y + Math.sin(a) * 4.2];
  }
  function tkFire(g, by, ang, pow) {
    const wind = tkWind(g),
      M = tkMap(g),
      brk = new Set(g.br || []),
      BL = tkBlades(g),
      a = (ang * Math.PI) / 180,
      v = tkSpeed(pow),
      vw = 0.939 * wind,
      o = other(by);
    let [x, y] = tkBarrel(g, by, ang),
      vx = Math.cos(a) * v,
      vy = Math.sin(a) * v;
    const path = [[x, y]];
    let imp = null,
      direct = null,
      hitObs = 0;
    for (let i = 0; i < 1400; i++) {
      vy -= TK.G * TK.DT;
      x += (vx + vw) * TK.DT;
      y += vy * TK.DT;
      if (i % 2 === 0) path.push([x, y]);
      if (x < -80 || x > 180 || y < -20) break;
      for (const p of [o, by]) {
        if (p === by && i < 12) continue;
        const tx = M.X[p],
          ty = M.ground(tx);
        if (Math.abs(x - tx) < 3.6 && y > ty - 0.5 && y < ty + 3.6) {
          imp = [x, y];
          direct = p;
          break;
        }
      }
      if (imp) break;
      if (y <= M.ground(x)) {
        imp = [x, y];
        break;
      }
      if (
        x > M.bx0 &&
        x < M.bx1 &&
        y > M.by0 &&
        y < M.by1 &&
        M.cells.some((c, k) => !brk.has(k) && x >= c.x0 && x < c.x1 && y >= c.y0 && y < c.y1)
      ) {
        imp = [x, y];
        hitObs = 1;
        break;
      }
      if (
        BL &&
        BL.segs.some(([x0, y0, x1, y1]) => {
          const dx = x1 - x0,
            dy = y1 - y0,
            u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
          return Math.hypot(x - x0 - u * dx, y - y0 - u * dy) < 1;
        })
      ) {
        imp = [x, y];
        hitObs = 1;
        break;
      }
    }
    if (imp) path.push(imp);
    const dmg = { p1: 0, p2: 0 },
      br = [];
    if (imp) {
      for (const p of ['p1', 'p2']) {
        const tx = M.X[p],
          ty = M.ground(tx) + 1.5;
        if (direct === p || Math.hypot(imp[0] - tx, imp[1] - ty) < 6) dmg[p] = 1;
      }
      M.cells.forEach((c, k) => {
        if (!brk.has(k) && Math.hypot((c.x0 + c.x1) / 2 - imp[0], (c.y0 + c.y1) / 2 - imp[1]) < 3.6) br.push(k);
      });
    }
    return { shots: [path], dmg, imps: [imp], wind, br, hitObs };
  }
  /* sounds: a cannon thump, a falling whistle while the shell flies, the explosion (all respect the app's mute) */
  function tkSnd(k, dur) {
    try {
      if (GN_SND.muted) return null;
      const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
      if (A.state === 'suspended') A.resume();
      const t = A.currentTime;
      const noise = (len, f0, f1, gain) => {
        const n = Math.floor(A.sampleRate * len),
          b = A.createBuffer(1, n, A.sampleRate),
          d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const s = A.createBufferSource();
        s.buffer = b;
        const f = A.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(f0, t);
        f.frequency.exponentialRampToValueAtTime(f1, t + len);
        const gg = A.createGain();
        gg.gain.value = gain;
        s.connect(f);
        f.connect(gg);
        gg.connect(A.destination);
        s.start(t);
      };
      const tone = (type, f0, f1, len, gain) => {
        const o = A.createOscillator(),
          gg = A.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f1, t + len);
        gg.gain.setValueAtTime(gain, t);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(gg);
        gg.connect(A.destination);
        o.start(t);
        o.stop(t + len + 0.02);
        return o;
      };
      if (k === 'fire') {
        noise(0.28, 900, 120, 0.55);
        tone('sine', 110, 38, 0.32, 0.5);
      }
      if (k === 'boom') {
        noise(0.7, 1400, 80, 0.7);
        tone('sine', 70, 28, 0.6, 0.55);
      }
      if (k === 'stone') {
        noise(0.35, 2600, 300, 0.35);
      }
      if (k === 'whistle') {
        const L = Math.max(0.3, dur || 1);
        const o = A.createOscillator(),
          gg = A.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(1500, t + 0.15);
        o.frequency.exponentialRampToValueAtTime(520, t + L);
        gg.gain.setValueAtTime(0, t);
        gg.gain.linearRampToValueAtTime(0.045, t + 0.3);
        gg.gain.setValueAtTime(0.045, t + L - 0.05);
        gg.gain.linearRampToValueAtTime(0, t + L);
        o.connect(gg);
        gg.connect(A.destination);
        o.start(t);
        o.stop(t + L + 0.05);
        return o;
      }
      return null;
    } catch (_) {
      return null;
    }
  }
  const tkNewGame = first => ({
    seed: Math.floor(Math.random() * 2147483646) + 1,
    map: TK_MAPS[Math.floor(Math.random() * TK_MAPS.length)],
    hp: { p1: 3, p2: 3 },
    n: 0,
    turn: first,
    shot: null,
    br: [],
    gh: {},
    tT: Date.now(),
  });
  G.tanks = {
    title: 'Tanks',
    blurb: 'Aim, set the power, Fire! Mind the wind, and knock the stone down.',
    async start() {
      await create(base('tanks', tkNewGame(me)));
    },
    myMove: g => g.status === 'active' && g.turn === me,
    sub: g =>
      `${TK_MAPN[tkMapName(g)]} · ${nameOf('p1')} ${tkHp(g, 'p1')} · ${nameOf('p2')} ${tkHp(g, 'p2')} hits left`,
    view(g) {
      const can = g.status === 'active' && g.turn === me,
        opp = other(me);
      const cap = tcvCap(g, can ? 'YOUR SHOT' : null),
        note =
          g.status === 'done'
            ? `${tkHp(g, me)} to ${tkHp(g, opp)} · ${TK_MAPN[tkMapName(g)]}`
            : can
              ? 'Drag to aim, set the power, tap Fire!'
              : `${nm(opp)} is aiming…`;
      return tcvShell(g, 'Tanks', 'tksc', cap, note, can, g.status === 'active' && g.turn === opp, tcvFoot(g, 'tanks'));
    },
    after(g) {
      wgRmToast(g);
      tcvMount(g, TCVD.tanks);
    },
    async act(a, t, g) {
      if (a === 'tanks-start') return this.start();
      if (!g) return;
      if (a === 'tanks-again') {
        await wgRematch(g, () => create(base('tanks', tkNewGame(other(g.by)))));
        return;
      }
      if (a === 'tanks-fire' && g.status === 'active' && g.turn === me) {
        const S = TCV.S;
        if (!S || S.play || S.firing) return;
        S.firing = 1;
        const ang = Math.round(S.ang),
          pow = Math.round(S.pow);
        try {
          localStorage.setItem('gn-tk-aim', JSON.stringify({ a: me === 'p2' ? 180 - ang : ang, p: pow }));
        } catch (error) {
          report(error);
        }
        const { r, patch } = tkApply(g, me, ang, pow),
          k = patch.shot.k;
        S.play = {
          k,
          by: me,
          shots: r.shots,
          dmg: r.dmg,
          imps: r.imps,
          hitObs: r.hitObs,
          t0: performance.now(),
          pre: { ...g },
        };
        S.seenK = k;
        try {
          await upd(g, patch);
        } finally {
          S.firing = 0;
        }
      }
    },
  };
  /* one shot: what changes in the game (the phone app and the TV both use this) */
  function tkApply(g, by, ang, pow) {
    const r = tkFire(g, by, ang, pow),
      hp = { p1: Math.max(0, tkHp(g, 'p1') - r.dmg.p1), p2: Math.max(0, tkHp(g, 'p2') - r.dmg.p2) },
      k = Date.now(),
      br0 = (g.br || []).length;
    const gh = [];
    r.shots[0].forEach((q, i) => {
      if (i % 3 === 0) gh.push(Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10);
    });
    const patch = {
      hp,
      n: (g.n || 0) + 1,
      shot: { k, by, ang, pow, wind: r.wind, dmg: r.dmg, br0 },
      br: (g.br || []).concat(r.br),
      gh: { ...(g.gh || {}), [by]: gh },
      tT: k,
    };
    if (!hp.p1 || !hp.p2) {
      patch.status = 'done';
      patch.winner = !hp.p1 && !hp.p2 ? 'tie' : !hp.p1 ? 'p2' : 'p1';
    } else patch.turn = other(by);
    return { r, patch };
  }
  /* the game as it was just before its last shot (for replays) */
  function tkPre(g) {
    const sh = g.shot;
    if (!sh) return g;
    return {
      ...g,
      n: (g.n || 1) - 1,
      br: (g.br || []).slice(0, sh.br0 != null ? sh.br0 : (g.br || []).length),
      hp: {
        p1: Math.min(3, tkHp(g, 'p1') + (sh.dmg ? sh.dmg.p1 : 0)),
        p2: Math.min(3, tkHp(g, 'p2') + (sh.dmg ? sh.dmg.p2 : 0)),
      },
    };
  }
  TCVD.tanks = {
    init(S, g) {
      S.seenK = g.shot ? g.shot.k : 0;
      let L = null;
      try {
        L = JSON.parse(localStorage.getItem('gn-tk-aim') || 'null');
      } catch (error) {
        report(error);
      }
      const sa = L ? L.a : 55;
      S.ang = me === 'p2' ? 180 - sa : sa;
      S.pow = L ? L.p : 50;
      S.drag = null;
      S.bladeA = null;
      S.birds = [0, 1, 2].map(i => ({ x: -10 - i * 7, y: 18 + i * 4, v: 6 + i, ph: i }));
      S.clouds = [0, 1].map(i => ({ x: i * 60 + 10, y: 22 + i * 16, s: 1 + i * 0.4 }));
    },
    sync(S, g) {
      if (g.shot && g.shot.k !== S.seenK) {
        S.seenK = g.shot.k;
        this.replay(S, g);
      }
    },
    replay(S, g) {
      const sh = g.shot;
      if (!sh) return;
      const pre = tkPre(g),
        r = tkFire(pre, sh.by, sh.ang, sh.pow);
      S.play = {
        k: sh.k,
        by: sh.by,
        shots: r.shots,
        dmg: sh.dmg || r.dmg,
        imps: r.imps,
        hitObs: r.hitObs,
        t0: performance.now(),
        pre,
        again: 1,
      };
    },
    sx(x) {
      return me === 'p2' ? 100 - x : x;
    },
    scrAng(a) {
      return me === 'p2' ? 180 - a : a;
    },
    ui(S) {
      const H = S.H;
      return {
        sl: { x0: 12, x1: 48, y: H - 6.5 },
        minus: { x: 5.5, y: H - 6.5 },
        plus: { x: 54.5, y: H - 6.5 },
        fire: { x: 64, y: H - 12, w: 22, h: 9 },
        rep: { x: 80, y: 10.5, w: 16, h: 4.6 },
      };
    },
    hit(p, B, pad) {
      return p.x > B.x - pad && p.x < B.x + B.w + pad && p.y > B.y - pad && p.y < B.y + B.h + pad;
    },
    down(S, p) {
      const g = S.g;
      if (!g) return;
      const U = this.ui(S);
      if (g.shot && !S.play && this.hit(p, U.rep, 2)) {
        this.replay(S, g);
        try {
          gnFx('tok');
        } catch (error) {
          report(error);
        }
        return;
      }
      if (g.status !== 'active' || g.turn !== me || S.play) return;
      if (this.hit(p, U.fire, 2.5)) {
        S.drag = { k: 'fire' };
        return;
      }
      for (const [k, d] of [
        ['minus', -1],
        ['plus', 1],
      ])
        if (Math.hypot(p.x - U[k].x, p.y - U[k].y) < 4.2) {
          S.pow = Math.max(0, Math.min(100, Math.round(S.pow) + d));
          S.drag = { k: 'rep', d, t: performance.now(), n: 0 };
          try {
            gnFx('tick', { pitch: 1.2 });
          } catch (error) {
            report(error);
          }
          return;
        }
      if (p.y > U.sl.y - 7 && p.x > U.sl.x0 - 3 && p.x < U.sl.x1 + 3) {
        S.drag = { k: 'pow' };
        this.move(S, p);
        return;
      }
      S.drag = { k: 'aim' };
      this.move(S, p);
    },
    move(S, p) {
      const D = S.drag;
      if (!D) return;
      const U = this.ui(S);
      if (D.k === 'pow') {
        S.pow = Math.max(0, Math.min(100, Math.round(((p.x - U.sl.x0) / (U.sl.x1 - U.sl.x0)) * 100)));
        return;
      }
      if (D.k === 'aim') {
        const g = S.g,
          M = tkMap(g),
          wx = M.X[me],
          gy = M.ground(wx) + 2.6,
          sx = this.sx(wx),
          sy = S.H - gy;
        let dx = p.x - sx,
          dy = sy - p.y;
        if (dy < 0) dy = 0;
        if (Math.hypot(dx, dy) < 2) return;
        const sa = Math.max(0, Math.min(180, (Math.atan2(dy, dx) * 180) / Math.PI));
        S.ang = this.scrAng(Math.round(sa));
      }
    },
    up(S, p) {
      const D = S.drag;
      S.drag = null;
      if (!D) return;
      const U = this.ui(S);
      if (D.k === 'fire' && this.hit(p, U.fire, 2.5)) G.tanks.act('tanks-fire', null, S.g);
    },
    live(S, g) {
      let on = false;
      try {
        on = g.status === 'active' && typeof hereIn === 'function' && hereIn(g.id);
      } catch (error) {
        report(error);
      }
      if (on && !S.liveSince) S.liveSince = Date.now();
      if (!on) S.liveSince = 0;
      return on;
    },
    clockLeft(S, g) {
      if (S.tv) return g.status === 'active' ? TK.CLOCK - (Date.now() - (g.tT || 0)) / 1000 : null;
      if (!this.live(S, g)) return null;
      const st = Math.max(g.tT || 0, S.liveSince || 0);
      return TK.CLOCK - (Date.now() - st) / 1000;
    },
    step(S, dt) {
      (S.birds || []).forEach(b => {
        b.x += b.v * dt;
        if (b.x > 115) {
          b.x = -15;
          b.y = 12 + (S.sky || 0) + Math.random() * 22;
        }
      });
      (S.clouds || []).forEach(c => {
        c.x += dt * 1.6 * c.s;
        if (c.x > 135) c.x = -45;
      });
      const D = S.drag;
      if (D && D.k === 'rep') {
        const e = performance.now() - D.t;
        if (e > 420) {
          const n = Math.floor((e - 420) / 70);
          if (n > D.n) {
            D.n = n;
            S.pow = Math.max(0, Math.min(100, Math.round(S.pow) + D.d));
          }
        }
      }
      const g = S.g;
      if (g && !S.tv && g.status === 'active' && g.turn === me && !S.play && !S.firing) {
        const L = this.clockLeft(S, g);
        if (L != null && L <= 0 && S.autoK !== g.n) {
          S.autoK = g.n;
          G.tanks.act('tanks-fire', null, g);
        }
      }
    },
    drawObs(c, S, M, brk, PAL, N, mx, Y, BL, t) {
      for (const o of M.obs) {
        const live = o.ci.filter(k => !brk.has(k));
        if (!live.length) continue;
        c.save();
        c.beginPath();
        for (const k of live) {
          const q = M.cells[k],
            a = mx(q.x0),
            b = mx(q.x1);
          c.rect(Math.min(a, b) - 0.03, Y(q.y1) - 0.03, Math.abs(b - a) + 0.06, q.y1 - q.y0 + 0.06);
        }
        c.clip();
        const X0 = Math.min(mx(o.x0), mx(o.x1)),
          W = Math.abs(mx(o.x1) - mx(o.x0)),
          top = Y(o.y1),
          bot = Y(o.y0) + 0.6,
          bodyTop = Y(o.y0 + o.rows * TK.B);
        if (o.st === 'stone' || o.st === 'wall') {
          const tg = c.createLinearGradient(X0, 0, X0 + W, 0);
          tg.addColorStop(0, PAL.sd);
          tg.addColorStop(0.28, PAL.st);
          tg.addColorStop(0.55, PAL.st);
          tg.addColorStop(0.85, PAL.sd);
          tg.addColorStop(1, PAL.sl);
          c.fillStyle = o.st === 'wall' ? PAL.st : tg;
          c.fillRect(X0, top, W, bot - top);
          if (o.st === 'wall') {
            c.strokeStyle = PAL.sl;
            c.lineWidth = 0.3;
            for (let y = bodyTop; y < bot; y += 2.5) {
              c.beginPath();
              c.moveTo(X0, y);
              c.lineTo(X0 + W, y);
              c.stroke();
              const off = (Math.round((y - bodyTop) / 2.5) % 2) * 2.5;
              for (let x = X0 + off; x < X0 + W; x += 5) {
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(x, y + 2.5);
                c.stroke();
              }
            }
            c.fillStyle = 'rgba(0,0,0,.18)';
            c.fillRect(X0, top, W, 1.2);
          }
          {
            const R = tcvRng(Math.round(o.x0 * 7) + 3);
            for (let k = 0; k < Math.round((W * (bot - top)) / 9); k++) {
              const x = X0 + R() * (W - 2),
                y = top + 2 + R() * (bot - top - 3),
                bw = 1 + R() * 2.2;
              c.fillStyle = R() < 0.6 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.05)';
              c.fillRect(x, y, bw, 0.7 + R() * 0.6);
            }
          }
          c.fillStyle = 'rgba(0,0,0,.35)';
          c.fillRect(X0, bodyTop - 0.5, W, 0.5);
          c.fillStyle = 'rgba(255,255,255,.06)';
          c.fillRect(X0, bodyTop, W, 0.4);
          c.fillStyle = '#050B14';
          for (const [fx, fy, s] of o.win || []) {
            const x = mx(o.x0 + (o.x1 - o.x0) * fx),
              y = bodyTop + (bot - bodyTop) * fy;
            c.beginPath();
            c.moveTo(x - 0.9 * s, y + 3.6 * s);
            c.lineTo(x - 0.9 * s, y + 0.9 * s);
            c.arc(x, y + 0.9 * s, 0.9 * s, Math.PI, 0);
            c.lineTo(x + 0.9 * s, y + 3.6 * s);
            c.closePath();
            c.fill();
          }
          if (o.st === 'stone')
            for (const [fx, fy] of [
              [0.55, 0.36],
              [0.2, 0.8],
            ]) {
              const x = X0 + W * fx,
                y = bodyTop + (bot - bodyTop) * fy;
              c.fillStyle = 'rgba(5,10,20,.55)';
              [
                [0, 0, 2.2, 1],
                [1, 1, 2.4, 1],
                [-0.3, 2, 2, 1],
              ].forEach(([a, b, cw, ch]) => c.fillRect(x + a, y + b, cw, ch));
            }
        }
        if (o.st === 'mill') {
          const pl = N ? '#5D5866' : '#E2D6B8',
            ps = N ? '#47434F' : '#C4B694';
          const tg = c.createLinearGradient(X0, 0, X0 + W, 0);
          tg.addColorStop(0, ps);
          tg.addColorStop(0.4, pl);
          tg.addColorStop(1, ps);
          c.fillStyle = tg;
          c.fillRect(X0, top, W, bot - top);
          c.strokeStyle = N ? '#2C2A33' : '#8A7458';
          c.lineWidth = 0.45;
          [
            [0.2, 0.2],
            [0.5, 0.5],
            [0.8, 0.8],
          ].forEach(([f]) => {
            c.beginPath();
            c.moveTo(X0, top + (bot - top) * f);
            c.lineTo(X0 + W, top + (bot - top) * f);
            c.stroke();
          });
          c.fillStyle = N ? '#1D1B22' : '#5B4632';
          c.beginPath();
          c.moveTo(X0 + W / 2 - 1.4, bot);
          c.lineTo(X0 + W / 2 - 1.4, bot - 3.4);
          c.arc(X0 + W / 2, bot - 3.4, 1.4, Math.PI, 0);
          c.lineTo(X0 + W / 2 + 1.4, bot);
          c.closePath();
          c.fill();
          c.fillRect(X0 + W / 2 - 0.7, top + 5, 1.4, 1.8);
        }
        if (o.st === 'rock') {
          const rg = c.createLinearGradient(0, top, 0, bot);
          rg.addColorStop(0, N ? '#5B5F6B' : '#A7A9AE');
          rg.addColorStop(1, N ? '#2E313A' : '#6F7279');
          c.fillStyle = rg;
          c.fillRect(X0, top, W, bot - top);
          c.strokeStyle = N ? '#1E2028' : '#55585F';
          c.lineWidth = 0.35;
          for (const q of o.ci.map(k => M.cells[k])) {
            const a = Math.min(mx(q.x0), mx(q.x1));
            c.beginPath();
            c.moveTo(a + 0.4, Y(q.y1) + 0.4);
            c.lineTo(a + 1.6, Y(q.y1) + 1.4);
            c.lineTo(a + 1.1, Y(q.y0) - 0.3);
            c.stroke();
          }
        }
        c.restore();
      }
      if (BL) {
        if (S.bladeA == null) S.bladeA = BL.a0;
        let d = BL.a0 - S.bladeA;
        while (d > Math.PI / 4) d -= Math.PI / 2;
        while (d < -Math.PI / 4) d += Math.PI / 2;
        S.bladeA += d * 0.08;
        const hx = mx(BL.hx),
          hy = Y(BL.hy),
          sgn = me === 'p2' ? -1 : 1,
          wood = N ? '#3E3530' : '#7A5A3A',
          sail = N ? 'rgba(200,205,225,.7)' : 'rgba(255,248,232,.97)';
        for (let k = 0; k < 4; k++) {
          const a = S.bladeA + (k * Math.PI) / 2,
            ux = Math.cos(a) * sgn,
            uy = -Math.sin(a),
            nx = -uy,
            ny = ux;
          c.strokeStyle = wood;
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(hx, hy);
          c.lineTo(hx + ux * 13, hy + uy * 13);
          c.stroke();
          c.fillStyle = sail;
          c.beginPath();
          c.moveTo(hx + ux * 3, hy + uy * 3);
          c.lineTo(hx + ux * 13, hy + uy * 13);
          c.lineTo(hx + ux * 13 + nx * 4.6, hy + uy * 13 + ny * 4.6);
          c.lineTo(hx + ux * 3 + nx * 3.6, hy + uy * 3 + ny * 3.6);
          c.closePath();
          c.fill();
          c.strokeStyle = wood;
          c.lineWidth = 0.45;
          c.stroke(); /* wide cloth sail with a frame */
          c.strokeStyle = N ? 'rgba(62,53,48,.5)' : 'rgba(122,90,58,.45)';
          c.lineWidth = 0.18;
          for (let s = 5.5; s < 13; s += 2.5) {
            const w = 3.6 + (s - 3) * 0.1;
            c.beginPath();
            c.moveTo(hx + ux * s, hy + uy * s);
            c.lineTo(hx + ux * s + nx * w, hy + uy * s + ny * w);
            c.stroke();
          }
        }
        c.fillStyle = N ? '#2A2430' : '#4A3A2A';
        c.beginPath();
        c.arc(hx, hy, 1.2, 0, 7);
        c.fill();
        const ob = M.obs[0],
          X0 = Math.min(mx(ob.x0), mx(ob.x1)),
          W = Math.abs(mx(ob.x1) - mx(ob.x0)),
          rt = Y(ob.y1);
        c.fillStyle = N ? '#3A2E36' : '#8C3B2E';
        c.beginPath();
        c.moveTo(X0 - 1, rt + 0.3);
        c.lineTo(X0 + W / 2, rt - 3.4);
        c.lineTo(X0 + W + 1, rt + 0.3);
        c.closePath();
        c.fill();
      }
    },
    draw(c, S, t) {
      c.save();
      if (S.boomT) {
        const e = (performance.now() - S.boomT) / 1000;
        if (e < 0.35) {
          const a = (1 - e / 0.35) * 0.9;
          c.translate((Math.random() - 0.5) * 2 * a, (Math.random() - 0.5) * 2 * a);
        }
      }
      const g = S.g,
        H = S.H,
        P = S.play,
        mx = x => this.sx(x),
        Y = y => H - y,
        G0 = P ? P.pre : g,
        TV = !!S.tv,
        XL = -(S.ext || 0),
        XR = 100 + (S.ext || 0);
      const TOD = (() => {
          if (g.tod) return g.tod;
          try {
            const f = localStorage.getItem('gn-tk-tod');
            if (f) return f;
          } catch (error) {
            report(error);
          }
          let h = 0;
          for (const ch of String(g.id || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
          return ['night', 'day', 'sunset'][h % 3];
        })(),
        N = TOD === 'night',
        SS = TOD === 'sunset';
      const PAL = N
        ? {
            s0: '#020124',
            s1: '#07083A',
            s2: '#02011D',
            blot: 'rgba(30,36,110,.30)',
            gr: '#020A03',
            edge: '#0F2412',
            st: '#49515D',
            sd: '#2A323D',
            sl: '#18212C',
            ink: '#E8ECF6',
          }
        : SS
          ? {
              s0: '#2B1E5C',
              s1: '#B4567A',
              s2: '#F6A25E',
              blot: 'rgba(255,220,200,.16)',
              gr: '#26341E',
              edge: '#3F5530',
              st: '#7D7380',
              sd: '#5A5262',
              sl: '#463E4E',
              ink: '#FFFFFF',
            }
          : {
              s0: '#3A9BE6',
              s1: '#7EC4F2',
              s2: '#CFEAFB',
              blot: 'rgba(255,255,255,.22)',
              gr: '#3C7A2B',
              edge: '#5BA83E',
              st: '#8C949E',
              sd: '#6B737D',
              sl: '#5A626C',
              ink: '#FFFFFF',
            };
      /* arenas: 0 meadow, 1 desert (day, sunset), 2 moon (night) */ const TH = N
        ? ARN22(g.seed, 2) * 2
        : ARN22(g.seed, 2);
      if (TH === 1)
        Object.assign(
          PAL,
          SS
            ? {
                s0: '#4A2468',
                s1: '#D9607A',
                s2: '#FFB65E',
                gr: '#A85A34',
                edge: '#E8935A',
                st: '#A9674A',
                sd: '#84492F',
                sl: '#6B3823',
              }
            : {
                s0: '#2F9FE0',
                s1: '#8FD3EE',
                s2: '#FFE9BF',
                gr: '#D9964E',
                edge: '#F6C67E',
                st: '#C98556',
                sd: '#A5643B',
                sl: '#87492A',
              },
        );
      if (TH === 2)
        Object.assign(PAL, {
          s0: '#04031A',
          s1: '#120E3C',
          s2: '#2C1F66',
          blot: 'rgba(120,80,220,.16)',
          gr: '#8B8FA6',
          edge: '#D5D9EA',
          st: '#6F7896',
          sd: '#4C5474',
          sl: '#39405E',
        });
      const M = tkMap(g),
        KS = /krystal/i.test(nameOf('p1')) ? 'p1' : 'p2',
        JS = other(KS),
        COL = { [KS]: ['#FF4F9A', '#B0235F', '#FF9CC6'], [JS]: ['#2B74C4', '#18477F', '#5FA4EA'] },
        FIRE = { [KS]: ['#FF2D87', '#B0105A'], [JS]: ['#1F7FE0', '#155CA6'] };
      /* sky */ const sk = c.createLinearGradient(0, 0, 0, H);
      sk.addColorStop(0, PAL.s0);
      sk.addColorStop(0.55, PAL.s1);
      sk.addColorStop(1, PAL.s2);
      c.fillStyle = sk;
      c.fillRect(XL, 0, XR - XL, H);
      {
        const R = tcvRng((g.seed >>> 0) + 5);
        for (let i = 0; i < 14; i++) {
          const x = R() * 110 - 5,
            y = R() * H * 0.7,
            r = 10 + R() * 18,
            gr = c.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, PAL.blot);
          gr.addColorStop(1, PAL.blot.replace(/[^,]+\)$/, '0)'));
          c.fillStyle = gr;
          c.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      if (N) {
        const R = tcvRng((g.seed >>> 0) + 77);
        for (let i = 0; i < 90; i++) {
          const x = XL + R() * (XR - XL),
            y = R() * H * 0.62,
            r = 0.12 + R() * 0.26,
            tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 900 + i * 1.7));
          c.fillStyle = `rgba(${(225 + R() * 30) | 0},${(225 + R() * 30) | 0},255,${(0.35 + R() * 0.6) * tw})`;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        }
      }
      if (TH === 2) {
        const ex = 18,
          ey = 25 + (S.sky || 0),
          R = 5.6;
        const hg = c.createRadialGradient(ex, ey, R * 0.8, ex, ey, R * 2);
        hg.addColorStop(0, 'rgba(120,190,255,.5)');
        hg.addColorStop(1, 'rgba(120,190,255,0)');
        c.fillStyle = hg;
        c.fillRect(ex - R * 2, ey - R * 2, R * 4, R * 4);
        c.save();
        c.beginPath();
        c.arc(ex, ey, R, 0, 7);
        c.clip();
        c.fillStyle = '#2F86E0';
        c.fillRect(ex - R, ey - R, R * 2, R * 2);
        c.fillStyle = '#58C272';
        [
          [-2.6, -1.8, 2.6, 1.8, 0.4],
          [2.2, 0.6, 2, 2.8, -0.3],
          [-1.6, 3.4, 2, 1.1, 0.2],
        ].forEach(([a, b, w, h, r]) => {
          c.beginPath();
          c.ellipse(ex + a, ey + b, w, h, r, 0, 7);
          c.fill();
        });
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = 0.7;
        [-2.9, 0.2, 2.7].forEach((d, i) => {
          c.beginPath();
          c.moveTo(ex - 4 + i, ey + d);
          c.quadraticCurveTo(ex, ey + d - 1.2, ex + 3.4, ey + d + 0.3);
          c.stroke();
        });
        const sh = c.createLinearGradient(ex - R, ey - R, ex + R, ey + R);
        sh.addColorStop(0.45, 'rgba(3,4,30,0)');
        sh.addColorStop(1, 'rgba(3,4,30,.75)');
        c.fillStyle = sh;
        c.fillRect(ex - R, ey - R, R * 2, R * 2);
        c.restore();
        c.save();
        c.translate(84, 30 + (S.sky || 0));
        c.rotate(-0.35);
        c.fillStyle = '#F2B27A';
        c.beginPath();
        c.arc(0, 0, 2.6, 0, 7);
        c.fill();
        c.strokeStyle = '#FFD9B0';
        c.lineWidth = 0.6;
        c.beginPath();
        c.ellipse(0, 0, 4.8, 1.1, 0, 0, 7);
        c.stroke();
        c.restore();
      } else if (N) {
        c.fillStyle = '#E9E6D2';
        c.beginPath();
        c.arc(16, 24 + (S.sky || 0), 3.6, 0, 7);
        c.fill();
        c.fillStyle = PAL.s0;
        c.beginPath();
        c.arc(17.6, 22.9 + (S.sky || 0), 3.3, 0, 7);
        c.fill();
      } else {
        const sy = SS ? H * 0.45 : 22 + (S.sky || 0),
          sx = SS ? 72 : 80,
          gr = c.createRadialGradient(sx, sy, 0, sx, sy, 14);
        gr.addColorStop(0, SS ? 'rgba(255,214,150,.95)' : 'rgba(255,250,215,.95)');
        gr.addColorStop(0.35, SS ? 'rgba(255,170,90,.55)' : 'rgba(255,240,170,.45)');
        gr.addColorStop(1, 'rgba(255,200,120,0)');
        c.fillStyle = gr;
        c.fillRect(sx - 14, sy - 14, 28, 28);
        c.fillStyle = SS ? '#FFC27A' : '#FFF4C2';
        c.beginPath();
        c.arc(sx, sy, 4, 0, 7);
        c.fill();
      }
      (TH === 2 ? [] : S.clouds || []).forEach(k => {
        if (N) {
          [
            [0, 0, 14],
            [12, -3, 12],
            [22, 2, 10],
          ].forEach(([dx, dy, r]) => {
            const x = k.x + dx * k.s,
              y = k.y + dy * k.s,
              R0 = r * k.s,
              gr = c.createRadialGradient(x, y, 0, x, y, R0);
            gr.addColorStop(0, 'rgba(70,80,150,.22)');
            gr.addColorStop(1, 'rgba(70,80,150,0)');
            c.fillStyle = gr;
            c.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
          });
          return;
        }
        c.fillStyle = SS ? 'rgba(255,225,215,.42)' : 'rgba(255,255,255,.7)';
        c.beginPath();
        [
          [0, 0, 6],
          [6, -2, 7.5],
          [13, 0, 6],
          [6.5, 2, 6],
        ].forEach(([dx, dy, r]) => {
          c.moveTo(k.x + dx * k.s + r * k.s, k.y + dy * k.s);
          c.arc(k.x + dx * k.s, k.y + dy * k.s, r * k.s, 0, 7);
        });
        c.fill('nonzero');
      });
      /* little birds */ c.strokeStyle = N ? 'rgba(210,215,240,.55)' : SS ? 'rgba(40,24,50,.75)' : 'rgba(30,40,60,.7)';
      c.lineWidth = 0.45;
      c.lineCap = 'round';
      (TH === 2 ? [] : S.birds || []).forEach(b => {
        const f = Math.sin(t / 120 + b.ph * 2) * 0.9;
        c.beginPath();
        c.moveTo(b.x - 1.6, b.y - f);
        c.lineTo(b.x, b.y);
        c.lineTo(b.x + 1.6, b.y - f);
        c.stroke();
      });
      /* dark hills far behind */ c.fillStyle = N
        ? 'rgba(2,4,20,.75)'
        : SS
          ? 'rgba(70,40,70,.45)'
          : 'rgba(70,120,150,.35)';
      if (TH === 1) {
        /* mesas */ const bb = H - TK.LO;
        for (const [x0, w, h, f] of [
          [-26, 22, 30, 0.5],
          [14, 16, 24, 0.42],
          [58, 26, 34, 0.46],
          [104, 20, 27, 0.5],
        ]) {
          const col = SS ? `rgba(96,36,78,${f + 0.2})` : `rgba(196,104,66,${f + 0.12})`;
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(x0 - 4, bb + 2);
          c.lineTo(x0 + 1, bb - h * 0.55);
          c.lineTo(x0 + 2, bb - h);
          c.lineTo(x0 + w - 2, bb - h);
          c.lineTo(x0 + w, bb - h * 0.6);
          c.lineTo(x0 + w + 5, bb + 2);
          c.closePath();
          c.fill();
          c.fillStyle = 'rgba(255,220,170,.16)';
          c.fillRect(x0 + 2, bb - h, w - 4, 1);
          c.fillRect(x0 + 1.6, bb - h * 0.72, w - 3, 0.7);
        }
      }
      if (TH === 2) {
        /* far craters rims + base domes */ c.fillStyle = 'rgba(74,70,120,.75)';
        for (const [x0, r, h] of [
          [-14, 26, 13],
          [34, 30, 17],
          [82, 34, 14],
          [126, 24, 16],
        ]) {
          c.beginPath();
          c.ellipse(x0, H - TK.LO + 1, r, h, 0, Math.PI, 0);
          c.fill();
        }
        for (const [x0, r] of [
          [30, 4.6],
          [39, 3],
          [69, 3.8],
        ]) {
          const y0 = H - TK.LO - 13;
          c.fillStyle = 'rgba(150,205,255,.42)';
          c.beginPath();
          c.arc(x0, y0, r, Math.PI, 0);
          c.fill();
          c.strokeStyle = 'rgba(225,240,255,.6)';
          c.lineWidth = 0.3;
          c.stroke();
          c.fillStyle = '#FFE08A';
          c.fillRect(x0 - r * 0.5, y0 - 1.5, 0.9, 0.9);
          c.fillRect(x0 + r * 0.2, y0 - 1.5, 0.9, 0.9);
          c.fillStyle = '#5B5F86';
          c.fillRect(x0 - r - 0.4, y0, r * 2 + 0.8, 1.3);
        }
      }
      if (!TH)
        (S.bg
          ? (S.bg(c, { N, SS, H, XL, XR, Y, M }), [])
          : [
              [72, 11, 7],
              [84, 15, 9],
              [30, 9, 5],
            ]
        ).forEach(([wx, r, h]) => {
          const b = Y(M.ground(wx)) + 1;
          c.beginPath();
          c.ellipse(mx(wx), b, r, h, 0, Math.PI, 0);
          c.fill();
        });
      /* ground */ c.fillStyle = PAL.gr;
      c.beginPath();
      c.moveTo(XL - 1, H + 1);
      for (let x = XL - 1; x <= XR + 1; x += 0.5) c.lineTo(x, Y(M.ground(me === 'p2' ? 100 - x : x)));
      c.lineTo(XR + 1, H + 1);
      c.closePath();
      c.fill();
      c.strokeStyle = PAL.edge;
      c.lineWidth = 0.6;
      c.beginPath();
      for (let x = XL - 1; x <= XR + 1; x += 0.5) {
        const y = Y(M.ground(me === 'p2' ? 100 - x : x));
        x === XL - 1 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
      /* detail pass: soil layers, stones and grass on every map and time of day */ {
        const gx = x => Y(M.ground(me === 'p2' ? 100 - x : x));
        c.save();
        c.beginPath();
        c.moveTo(XL - 1, H + 1);
        for (let x = XL - 1; x <= XR + 1; x += 0.5) c.lineTo(x, gx(x));
        c.lineTo(XR + 1, H + 1);
        c.closePath();
        c.clip();
        const top = c.createLinearGradient(0, Y(TK.LO + 22), 0, H);
        top.addColorStop(0, N ? 'rgba(60,120,70,.22)' : 'rgba(255,255,255,.10)');
        top.addColorStop(0.5, 'rgba(0,0,0,0)');
        top.addColorStop(1, 'rgba(0,0,0,.45)');
        c.fillStyle = top;
        c.fillRect(XL - 1, 0, XR - XL + 2, H + 1);
        (TH
          ? [
              [3.2, TH === 2 ? 'rgba(70,72,100,.35)' : 'rgba(170,84,44,.5)'],
              [9, TH === 2 ? 'rgba(56,56,88,.45)' : 'rgba(140,62,34,.5)'],
              [17, TH === 2 ? 'rgba(38,36,70,.55)' : 'rgba(96,40,26,.55)'],
            ]
          : [
              [3.2, N ? 'rgba(70,45,25,.55)' : SS ? 'rgba(90,55,35,.5)' : 'rgba(120,80,45,.55)'],
              [9, N ? 'rgba(45,30,18,.6)' : SS ? 'rgba(70,42,30,.5)' : 'rgba(96,62,36,.55)'],
              [17, N ? 'rgba(25,18,12,.65)' : 'rgba(60,40,26,.5)'],
            ]
        ).forEach(([d, col], k) => {
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(XL - 1, H + 1);
          for (let x = XL - 1; x <= XR + 1; x += 1) c.lineTo(x, gx(x) + d + Math.sin(x * 0.35 + k * 2) * 0.7);
          c.lineTo(XR + 1, H + 1);
          c.closePath();
          c.fill();
        });
        const R = tcvRng((g.seed >>> 0) + 911);
        for (let i = 0; i < 110; i++) {
          const x = XL + R() * (XR - XL),
            d = 4 + R() * 40,
            y = gx(x) + d,
            r = 0.25 + R() * 0.7;
          c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,' + (N ? 0.07 : 0.12) + ')' : 'rgba(0,0,0,.28)';
          c.beginPath();
          c.ellipse(x, y, r * 1.5, r, 0, 0, 7);
          c.fill();
        }
        c.restore();
        const R2 = tcvRng((g.seed >>> 0) + 415);
        c.lineCap = 'round';
        if (TH === 2)
          for (let x = XL + 3; x < XR; x += 6 + R2() * 7) {
            const y = gx(x),
              w = 1.4 + R2() * 2;
            if (Math.abs(gx(x + w) - y) > 0.8 || Math.abs(gx(x - w) - y) > 0.8) continue;
            c.fillStyle = 'rgba(60,62,92,.75)';
            c.beginPath();
            c.ellipse(x, y + 0.9, w, 0.55, 0, 0, 7);
            c.fill();
            c.strokeStyle = 'rgba(240,243,255,.7)';
            c.lineWidth = 0.25;
            c.beginPath();
            c.ellipse(x, y + 0.9, w, 0.55, 0, 0, Math.PI);
            c.stroke();
          }
        if (TH === 1)
          for (let x = XL + 4; x < XR; x += 7 + R2() * 9) {
            const wx = me === 'p2' ? 100 - x : x,
              y = gx(x),
              h = 3 + R2() * 3.4;
            if (
              Math.abs(wx - M.X.p1) < 9 ||
              Math.abs(wx - M.X.p2) < 9 ||
              (wx > M.bx0 - 3 && wx < M.bx1 + 3) ||
              Math.abs(gx(x + 1) - y) > 0.6
            )
              continue;
            if (R2() < 0.35) {
              c.fillStyle = '#A5643B';
              c.beginPath();
              c.ellipse(x, y, 1.6, 1, 0, Math.PI, 0);
              c.fill();
              continue;
            }
            c.strokeStyle = SS ? '#2F5A3C' : '#3F9A54';
            c.lineWidth = 1.15;
            c.beginPath();
            c.moveTo(x, y + 0.2);
            c.lineTo(x, y - h);
            c.stroke();
            c.lineWidth = 0.8;
            c.beginPath();
            c.moveTo(x, y - h * 0.4);
            c.lineTo(x - 1.6, y - h * 0.4);
            c.lineTo(x - 1.6, y - h * 0.72);
            c.moveTo(x, y - h * 0.55);
            c.lineTo(x + 1.5, y - h * 0.55);
            c.lineTo(x + 1.5, y - h * 0.84);
            c.stroke();
            c.fillStyle = '#FF7FB2';
            c.beginPath();
            c.arc(x, y - h - 0.5, 0.45, 0, 7);
            c.fill();
          }
        if (!TH)
          for (let x = XL; x <= XR; x += 0.9 + R2() * 1.2) {
            const y = gx(x),
              h = 0.7 + R2() * 1.1;
            c.strokeStyle = N ? 'rgba(46,110,58,.9)' : SS ? 'rgba(96,130,70,.95)' : 'rgba(120,200,84,.95)';
            c.lineWidth = 0.22;
            [-0.5, 0, 0.5].forEach(dx => {
              c.beginPath();
              c.moveTo(x, y + 0.2);
              c.lineTo(x + dx * 0.9, y - h * (dx ? 0.8 : 1));
              c.stroke();
            });
            if (R2() < 0.12) {
              c.fillStyle = N ? 'rgba(200,205,255,.8)' : R2() < 0.5 ? '#FFE066' : '#FFFFFF';
              c.beginPath();
              c.arc(x + 0.3, y - h - 0.1, 0.28, 0, 7);
              c.fill();
            }
          }
      }
      if (!N) {
        const gg = c.createLinearGradient(0, Y(TK.LO), 0, H);
        gg.addColorStop(0, 'rgba(0,0,0,0)');
        gg.addColorStop(1, 'rgba(0,0,0,.35)');
        c.fillStyle = gg;
        c.fillRect(XL, Y(TK.LO + 18), XR - XL, H);
      }
      /* stone and windmill: before the shell lands, the stone as it was */ const brk = new Set(
        (P && !P.boom ? P.pre.br : g.br) || [],
      );
      this.drawObs(c, S, M, brk, PAL, N, mx, Y, tkBlades(P && !P.boom ? P.pre : g), t);
      /* ghost of your last shot */ const myTurn = !TV && g.status === 'active' && g.turn === me && !P;
      const ghp = TV ? g.turn : me;
      if ((myTurn || (TV && g.status === 'active' && !P)) && g.gh && g.gh[ghp] && g.gh[ghp].length > 3) {
        const q = g.gh[ghp];
        c.fillStyle = 'rgba(255,255,255,.6)';
        for (let i = 0; i < q.length; i += 2) {
          if (i % 4) continue;
          c.beginPath();
          c.arc(mx(q[i]), Y(q[i + 1]), 0.5, 0, 7);
          c.fill();
        }
        const n = q.length;
        c.strokeStyle = 'rgba(255,255,255,.5)';
        c.lineWidth = 0.3;
        c.beginPath();
        c.arc(mx(q[n - 2]), Y(q[n - 1]), 1.3, 0, 7);
        c.stroke();
      }
      /* tanks */ const landed = !P || (performance.now() - P.t0) / 1000 > P.shots[0].length * TK.DT * 2;
      for (const p of ['p1', 'p2']) {
        if (g.status === 'done' && !tkHp(g, p) && (!P || (P.boomT && performance.now() - P.boomT > 120))) continue;
        const wx = M.X[p],
          x0t = mx(wx),
          y0t = Y(M.ground(wx)),
          [cA, cD, cL] = COL[p];
        c.save();
        c.translate(x0t, y0t);
        c.scale(TV ? S.tkS || 1.5 : 0.86, TV ? S.tkS || 1.5 : 0.86); /* big */
        const x = 0,
          y = 0,
          tnow = performance.now(),
          tf = P && P.by === p ? (tnow - P.t0) / 1000 : 9,
          kick = tf < 0.05 ? tf / 0.05 : tf < 0.55 ? Math.pow(1 - (tf - 0.05) / 0.5, 2) : 0,
          th = P && P.boomT && P.dmg && P.dmg[p] ? (tnow - P.boomT) / 1000 : 9,
          jolt = th < 0.9 ? Math.exp(-th * 5) * Math.cos(th * 22) : 0;
        let ang = p === 'p1' ? 50 : 130;
        if (
          TV
            ? p === g.turn && g.status === 'active' && !P && S.tvAim
            : p === me && g.status === 'active' && g.turn === me && !P
        )
          ang = TV ? S.tvAim.ang : S.ang;
        else if (P && P.by === p) ang = g.shot ? g.shot.ang : ang;
        else if (g.shot && g.shot.by === p) ang = g.shot.ang;
        const sa = (this.scrAng(ang) * Math.PI) / 180,
          bl = 4.2 - 1.5 * kick,
          bx = x + Math.cos(sa) * bl,
          by = y - 2.6 - Math.sin(sa) * bl;
        if (kick || jolt) {
          const sd = Math.cos(sa) < 0 ? -1 : 1,
            im = P.imps && P.imps[0],
            hd = im && mx(im[0]) > x0t ? -1 : 1;
          c.translate(
            -sd * 0.55 * kick + hd * 0.7 * (th < 0.9 ? Math.exp(-th * 5) * Math.min(1, th * 12) : 0),
            -Math.abs(jolt) * 0.5,
          );
          c.rotate(-sd * 0.07 * kick + hd * 0.13 * jolt);
        }
        if (S.drv) S.drv(c, p, t);
        c.strokeStyle = cD;
        c.lineWidth = 0.9;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, y - 2.6);
        c.lineTo(bx, by);
        c.stroke();
        if (tf < 0.7) {
          const ux = Math.cos(sa),
            uy = -Math.sin(sa),
            mX = ux * 4.4,
            mY = -2.6 + uy * 4.4;
          for (let k = 0; k < 4; k++) {
            const f = Math.min(1, tf / 0.7),
              d = (0.6 + k * 0.8) * Math.sqrt(f) * 1.6,
              r = 0.45 + f * (1.1 - k * 0.12);
            c.fillStyle = `rgba(235,235,240,${(1 - f) * 0.6})`;
            c.beginPath();
            c.arc(mX + ux * d, mY + uy * d - f * f * 1.4, r, 0, 7);
            c.fill();
          }
          if (tf < 0.1) {
            const q = 1 - tf / 0.1;
            c.fillStyle = `rgba(255,214,90,${q})`;
            c.beginPath();
            c.moveTo(mX - uy * 0.7, mY + ux * 0.7);
            c.lineTo(mX + ux * 3.4, mY + uy * 3.4);
            c.lineTo(mX + uy * 0.7, mY - ux * 0.7);
            c.closePath();
            c.fill();
            c.fillStyle = `rgba(255,250,215,${q})`;
            c.beginPath();
            c.arc(mX + ux * 0.5, mY + uy * 0.5, 0.8, 0, 7);
            c.fill();
          }
        }
        if (g.status === 'active' && landed && tkHp(g, p) === 1)
          for (let k = 0; k < 3; k++) {
            const f = (tnow / 1700 + k / 3) % 1;
            c.fillStyle = `rgba(${N ? '150,152,165' : '70,70,78'},${Math.sin(f * Math.PI) * 0.42})`;
            c.beginPath();
            c.arc(x - 1.4 + Math.sin(f * 4 + k * 2) * 0.4 + f * 0.6, y - 2.6 - f * 4.2, 0.4 + f * 0.9, 0, 7);
            c.fill();
          }
        c.fillStyle = '#1E1E24';
        c.beginPath();
        c.roundRect ? c.roundRect(x - 3.4, y - 1.3, 6.8, 1.5, 0.75) : c.rect(x - 3.4, y - 1.3, 6.8, 1.5);
        c.fill();
        c.fillStyle = cA;
        c.beginPath();
        c.moveTo(x - 3.2, y - 1.2);
        c.lineTo(x + 3.2, y - 1.2);
        c.lineTo(x + 2.4, y - 2.4);
        c.lineTo(x - 2.4, y - 2.4);
        c.closePath();
        c.fill();
        c.beginPath();
        c.arc(x, y - 2.4, 1.6, Math.PI, 0);
        c.fill();
        c.fillStyle = cL;
        c.fillRect(x - 2.2, y - 2.35, 3.2, 0.35);
        c.fillStyle = '#3A3A44';
        for (let k = -2; k <= 2; k++) {
          c.beginPath();
          c.arc(x + k * 1.3, y - 0.55, 0.38, 0, 7);
          c.fill();
        }
        if (
          P &&
          landed &&
          P.dmg &&
          P.dmg[p] &&
          (performance.now() - P.t0) / 1000 < P.shots[0].length * TK.DT * 2 + 0.5
        ) {
          c.fillStyle = 'rgba(255,255,255,.55)';
          c.beginPath();
          c.arc(x, y - 1.6, 4.5, 0, 7);
          c.fill();
        }
        c.restore();
      }
      /* HUD: hit pips (you on the left), wind bar in the middle, replay */
      const hpS = p => (landed ? tkHp(g, p) : Math.min(3, tkHp(g, p) + (P && P.dmg ? P.dmg[p] : 0))),
        opp = other(me);
      (S.nohud
        ? []
        : [
            [me, XL + 4],
            [opp, XR - 19.6],
          ]
      ).forEach(([p, x0]) => {
        const n = hpS(p),
          [cA, cD] = COL[p];
        c.fillStyle = 'rgba(10,12,30,.8)';
        c.strokeStyle = cD;
        c.lineWidth = 0.35;
        c.beginPath();
        c.roundRect ? c.roundRect(x0 - 0.5, 3.3, 15.6, 2.6, 1.3) : c.rect(x0 - 0.5, 3.3, 15.6, 2.6);
        c.fill();
        c.stroke();
        for (let k = 0; k < 3; k++) {
          c.fillStyle = k < n ? cA : 'rgba(40,44,70,.9)';
          c.beginPath();
          c.roundRect ? c.roundRect(x0 + 0.3 + k * 4.9, 3.9, 4.4, 1.4, 0.7) : c.rect(x0 + 0.3 + k * 4.9, 3.9, 4.4, 1.4);
          c.fill();
        }
      });
      if (!S.nohud) {
        const w = P ? tkWind(P.pre) : tkWind(g),
          sw = me === 'p2' ? -w : w,
          bx = 35,
          bw = 30,
          by = 6.8;
        c.fillStyle = PAL.ink;
        c.globalAlpha = 0.75;
        c.font = mgFont(3.2, 800);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Wind', 50, 3.2); /* wind */
        c.globalAlpha = 1;
        c.fillStyle = '#1B2552';
        c.strokeStyle = '#8ABBDC';
        c.lineWidth = 0.35;
        c.beginPath();
        c.roundRect ? c.roundRect(bx, by - 1.8, bw, 3.6, 1.8) : c.rect(bx, by - 1.8, bw, 3.6);
        c.fill();
        c.stroke();
        const n = Math.ceil(Math.abs(sw) / 2),
          d = Math.sign(sw);
        if (!n) {
          c.fillStyle = '#8ABBDC';
          c.font = mgFont(2.2, 800);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('no wind', 50, by + 0.15);
        }
        /* calm */ if (n) {
          const L = (Math.abs(sw) / 10) * (bw / 2 - 0.6);
          c.fillStyle = '#8ABBDC';
          c.beginPath();
          c.roundRect
            ? c.roundRect(d > 0 ? 50 : 50 - L, by - 1.1, L, 2.2, 1.1)
            : c.rect(d > 0 ? 50 : 50 - L, by - 1.1, L, 2.2);
          c.fill();
          c.strokeStyle = '#2A3A67';
          c.lineWidth = 0.42;
          for (let k = 0; k < n * 2; k++) {
            const x = 50 + d * (k * 1.25 + 1);
            if (Math.abs(x - 50) > L - 0.3) break;
            c.beginPath();
            c.moveTo(x - d * 0.55, by - 0.75);
            c.lineTo(x + d * 0.35, by);
            c.lineTo(x - d * 0.55, by + 0.75);
            c.stroke();
          }
        }
      }
      const U = this.ui(S);
      if (g.shot && !P && !TV) {
        const B = U.rep;
        c.fillStyle = 'rgba(10,12,30,.65)';
        c.strokeStyle = 'rgba(138,187,220,.7)';
        c.lineWidth = 0.3;
        c.beginPath();
        c.roundRect ? c.roundRect(B.x, B.y, B.w, B.h, 2.3) : c.rect(B.x, B.y, B.w, B.h);
        c.fill();
        c.stroke();
        c.fillStyle = PAL.ink;
        c.font = mgFont(2.3, 800);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('↺ Replay', B.x + B.w / 2, B.y + B.h / 2 + 0.15);
      }
      /* live: both of you in the game, a shot clock */ const left = this.clockLeft(S, g);
      if (left != null && !P && !TV) {
        c.fillStyle = '#E5352B';
        c.beginPath();
        c.roundRect ? c.roundRect(4, 10.2, 10.5, 4.2, 2.1) : c.rect(4, 10.2, 10.5, 4.2);
        c.fill();
        c.fillStyle = '#fff';
        c.font = mgFont(2.2, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('● LIVE', 9.25, 12.4);
      }
      /* your controls: glowing aim line with the angle, power slider with − and +, Fire! */
      if (myTurn) {
        const wx = M.X[me],
          x = mx(wx),
          y = Y(M.ground(wx)) - 2.3,
          sa = (this.scrAng(S.ang) * Math.PI) / 180,
          L = 27,
          ux = Math.cos(sa),
          uy = -Math.sin(sa),
          nx = -uy,
          ny = ux,
          bx = x + ux * 4,
          by = y + uy * 4,
          ex = x + ux * L,
          ey = y + uy * L;
        const lg = c.createLinearGradient(bx, by, ex, ey);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(0.6, 'rgba(255,255,255,.55)');
        lg.addColorStop(1, 'rgba(255,255,255,1)');
        c.fillStyle = lg;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(ex + nx * 0.75, ey + ny * 0.75);
        c.arc(ex, ey, 0.75, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
        c.lineTo(bx, by);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.25)';
        c.beginPath();
        c.arc(ex, ey, 1.6, 0, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.font = mgFont(2.4, 800);
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText(Math.round(S.ang > 90 ? 180 - S.ang : S.ang) + '°', ex + 2, ey);
        const kx = U.sl.x0 + ((U.sl.x1 - U.sl.x0) * S.pow) / 100;
        c.fillStyle = '#fff';
        c.font = mgFont(2.5, 800);
        c.textAlign = 'center';
        c.fillText('Power:' + Math.round(S.pow), (U.sl.x0 + U.sl.x1) / 2, U.sl.y - 4.2);
        c.strokeStyle = 'rgba(255,255,255,.55)';
        c.lineWidth = 0.35;
        c.beginPath();
        c.moveTo(U.sl.x0, U.sl.y);
        c.lineTo(U.sl.x1, U.sl.y);
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.18)';
        c.beginPath();
        c.arc(kx, U.sl.y, 3.2, 0, 7);
        c.fill();
        c.fillStyle = '#F2F4F2';
        c.beginPath();
        c.roundRect ? c.roundRect(kx - 1.5, U.sl.y - 2.6, 3, 5.2, 0.6) : c.rect(kx - 1.5, U.sl.y - 2.6, 3, 5.2);
        c.fill();
        for (const [k, s] of [
          ['minus', '−'],
          ['plus', '+'],
        ]) {
          const B = U[k],
            on = S.drag && S.drag.k === 'rep' && S.drag.d < 0 === (k === 'minus');
          c.fillStyle = on ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.14)';
          c.strokeStyle = 'rgba(255,255,255,.6)';
          c.lineWidth = 0.35;
          c.beginPath();
          c.arc(B.x, B.y, 3, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = '#fff';
          c.font = mgFont(3.6, 900);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(s, B.x, B.y + 0.2);
        }
        const F = U.fire,
          [fA, fD] = FIRE[me];
        c.fillStyle = S.drag && S.drag.k === 'fire' ? fD : fA;
        c.strokeStyle = fD;
        c.lineWidth = 0.5;
        c.beginPath();
        c.roundRect ? c.roundRect(F.x, F.y, F.w, F.h, 1.6) : c.rect(F.x, F.y, F.w, F.h);
        c.fill();
        c.stroke();
        c.fillStyle = '#fff';
        c.font = mgFont(3.2, 900);
        c.fillText('Fire!', F.x + F.w / 2, F.y + F.h / 2 + 0.2);
        if (left != null) {
          const f = Math.max(0, left) / TK.CLOCK,
            cx = F.x + F.w + 4.2,
            cy = F.y + F.h / 2;
          c.strokeStyle = 'rgba(255,255,255,.25)';
          c.lineWidth = 0.8;
          c.beginPath();
          c.arc(cx, cy, 2.8, 0, 7);
          c.stroke();
          c.strokeStyle = left < 5 ? '#FF5A4A' : '#fff';
          c.beginPath();
          c.arc(cx, cy, 2.8, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
          c.stroke();
          c.fillStyle = left < 5 ? '#FF5A4A' : '#fff';
          c.font = mgFont(2.3, 900);
          c.fillText(String(Math.max(0, Math.ceil(left))), cx, cy + 0.15);
        }
      } else if (TV && !S.nohud && g.status === 'active' && !P && S.tvAim) {
        const p = g.turn,
          wx = M.X[p],
          x = mx(wx),
          y = Y(M.ground(wx)) - 2.3,
          sa = (this.scrAng(S.tvAim.ang) * Math.PI) / 180,
          L = 27,
          ux = Math.cos(sa),
          uy = -Math.sin(sa),
          nx = -uy,
          ny = ux,
          bx = x + ux * 4,
          by = y + uy * 4,
          ex = x + ux * L,
          ey = y + uy * L;
        const lg = c.createLinearGradient(bx, by, ex, ey);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(0.6, 'rgba(255,255,255,.55)');
        lg.addColorStop(1, 'rgba(255,255,255,1)');
        c.fillStyle = lg;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(ex + nx * 0.75, ey + ny * 0.75);
        c.arc(ex, ey, 0.75, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
        c.lineTo(bx, by);
        c.closePath();
        c.fill();
        const a = Math.round(S.tvAim.ang),
          al = a > 90 ? 180 - a : a;
        c.fillStyle = '#fff';
        c.font = mgFont(2.4, 800);
        c.textAlign = ex > x ? 'left' : 'right';
        c.textBaseline = 'middle';
        c.fillText(al + '°', ex + (ex > x ? 2 : -2), ey);
        c.textAlign = 'center';
        c.font = mgFont(3.4, 900);
        c.textAlign = ex > x ? 'right' : 'left';
        c.fillText(/* pow */ 'Power ' + Math.round(S.tvAim.pow), x + (ex > x ? -6 : 6), y - (TV ? 4 : 5.2)); /* pow */
      } else if (!TV && g.status === 'active' && g.turn !== me && (!P || P.by === me)) {
        const sent = P && P.by === me;
        c.fillStyle = 'rgba(0,0,0,.6)';
        c.beginPath();
        c.roundRect ? c.roundRect(24, H * 0.42 - 3.4, 52, 6.8, 1.4) : c.rect(24, H * 0.42 - 3.4, 52, 6.8);
        c.fill();
        c.fillStyle = '#fff';
        c.font = mgFont(2.7, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(
          sent
            ? 'Done ✓'
            : left != null
              ? `${nameOf(opp)}'s shot · ${Math.max(0, Math.ceil(left))}`
              : 'Waiting for the other player' + '.'.repeat(1 + (Math.floor(t / 500) % 3)),
          50,
          H * 0.42,
        );
      }
      /* shell and explosion */ if (P) {
        const el = (performance.now() - P.t0) / 1000,
          path = P.shots[0],
          dur = path.length * TK.DT * 2;
        if (!P.snd) {
          P.snd = 1;
          tkSnd('fire');
          P.wh = tkSnd('whistle', dur);
        }
        if (el < dur) {
          const fi = el / (TK.DT * 2),
            i = Math.min(path.length - 1, Math.floor(fi));
          c.lineCap = 'round';
          const bS = TV ? S.tkS || 1.5 : 0.86,
            bA = (this.scrAng(g.shot ? g.shot.ang : 45) * Math.PI) / 180,
            oX = mx(M.X[P.by]) + Math.cos(bA) * 4.2 * bS - mx(path[0][0]),
            oY = Y(M.ground(M.X[P.by])) - (2.6 + Math.sin(bA) * 4.2) * bS - Y(path[0][1]),
            pw = j => Math.max(0, 1 - j / 14),
            px = (v, j) => mx(v) + oX * pw(j),
            py = (v, j) => Y(v) + oY * pw(j);
          for (let k = Math.max(1, i - 16); k <= i; k++) {
            const f = (k - (i - 16)) / 16,
              [x0, y0] = path[k - 1],
              [x1, y1] = path[k];
            c.strokeStyle = `rgba(255,255,255,${Math.max(0, f) * 0.95})`;
            c.lineWidth = 0.25 + f * 0.55;
            c.beginPath();
            c.moveTo(px(x0, k - 1), py(y0, k - 1));
            c.lineTo(px(x1, k), py(y1, k));
            c.stroke();
          }
          const q1 = path[Math.min(path.length - 1, i + 1)],
            fr = Math.max(0, Math.min(1, fi - i)),
            x = path[i][0] + (q1[0] - path[i][0]) * fr,
            y = path[i][1] + (q1[1] - path[i][1]) * fr;
          c.strokeStyle = 'rgba(255,255,255,.95)';
          c.lineWidth = 0.8;
          c.beginPath();
          const hX = px(x, i + fr),
            hY = py(y, i + fr);
          c.moveTo(px(path[i][0], i), py(path[i][1], i));
          c.lineTo(hX, hY);
          c.stroke();
          {
            const r = TV ? 1.05 : 0.75;
            c.fillStyle = '#26262E';
            c.beginPath();
            c.arc(hX, hY, r, 0, 7);
            c.fill();
            c.strokeStyle = '#fff';
            c.lineWidth = 0.22;
            c.stroke();
            c.fillStyle = 'rgba(255,255,255,.75)';
            c.beginPath();
            c.arc(hX - r * 0.3, hY - r * 0.35, r * 0.28, 0, 7);
            c.fill();
          }
          if (Y(y) < 0) {
            c.fillStyle = '#fff';
            c.beginPath();
            c.moveTo(mx(x), 1.5);
            c.lineTo(mx(x) - 1.2, 3.8);
            c.lineTo(mx(x) + 1.2, 3.8);
            c.fill();
          }
        } else {
          const e = (el - dur) / 1,
            I = P.imps[0];
          if (I && e < 1) {
            const x = mx(I[0]),
              y = Y(I[1]);
            if (e < 0.2) {
              const fl = c.createRadialGradient(x, y, 0, x, y, 6);
              fl.addColorStop(0, `rgba(255,250,170,${1 - e * 4})`);
              fl.addColorStop(0.35, `rgba(240,230,40,${0.85 - e * 3.5})`);
              fl.addColorStop(1, 'rgba(240,230,40,0)');
              c.fillStyle = fl;
              c.fillRect(x - 6, y - 6, 12, 12);
            }
            if (e > 0.08)
              [
                [-0.8, 0],
                [0.7, -0.4],
                [0, -1],
              ].forEach(([ox, oy], k) => {
                const r = 1.3 + e * 1.6 + k * 0.2;
                c.fillStyle = `rgba(${N ? '205,208,220' : '235,235,235'},${(1 - e) * 0.85})`;
                c.beginPath();
                c.arc(x + ox + e * 0.8, y + oy - e * 3.2, r, 0, 7);
                c.fill();
              });
            if (!P.boom) {
              P.boom = 1;
              P.boomT = S.boomT = performance.now();
              try {
                if (P.wh) P.wh.stop();
              } catch (error) {
                report(error);
              }
              tkSnd('boom');
              if (P.hitObs) tkSnd('stone');
              try {
                gnImpact('medium');
              } catch (error) {
                report(error);
              }
              if (!TV && P.dmg && P.dmg[me] && P.by !== me)
                try {
                  navigator.vibrate && navigator.vibrate([40, 30, 70]);
                } catch (error) {
                  report(error);
                }
              S.bits = [];
              const pb = new Set(P.pre.br || []);
              for (const k of g.br || [])
                if (!pb.has(k)) {
                  const q = M.cells[k];
                  if (!q) continue;
                  for (let j = 0; j < 2; j++) {
                    const a = -Math.PI * Math.random(),
                      v = 6 + Math.random() * 10;
                    S.bits.push({
                      x: mx((q.x0 + q.x1) / 2),
                      y: Y((q.y0 + q.y1) / 2),
                      vx: Math.cos(a) * v,
                      vy: Math.sin(a) * v - 4,
                      c: j ? PAL.st : PAL.sd,
                      r: 1.1,
                    });
                  }
                }
              if (g.status === 'done')
                for (const p of ['p1', 'p2'])
                  if (P.dmg[p] && !tkHp(g, p)) {
                    const tx = mx(M.X[p]),
                      ty = Y(M.ground(M.X[p])) - 1.2;
                    for (let k = 0; k < 14; k++) {
                      const a = -Math.PI * (k / 13),
                        v = 8 + Math.random() * 12;
                      S.bits.push({
                        x: tx,
                        y: ty,
                        vx: Math.cos(a) * v,
                        vy: Math.sin(a) * v - 6,
                        c: k % 3 === 0 ? '#2A2A30' : k % 3 === 1 ? COL[p][0] : N ? '#C9CCDA' : '#EFEFEF',
                        r: k % 3 === 2 ? 2.2 : 1.3,
                      });
                    }
                  }
              if (!S.bits.length) S.bits = null;
            }
          }
          if (e > 1.1 && !P.done) {
            P.done = 1;
            S.landT = performance.now();
            setTimeout(() => {
              if (S.play === P) {
                S.play = null;
              }
            }, 300);
          }
        }
      }
      if (S.bits) {
        const now = performance.now(),
          dt = Math.min(0.05, (now - (S.bitsT || now)) / 1000);
        S.bitsT = now;
        let alive = 0;
        for (const b of S.bits) {
          b.vy += 40 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          const a = 1 - (now - S.boomT) / 1400;
          if (a > 0) {
            alive++;
            c.globalAlpha = a;
            c.fillStyle = b.c;
            if (b.r > 2) {
              c.globalAlpha = a * 0.7;
              c.beginPath();
              c.arc(b.x, b.y, b.r * (1.6 - a * 0.6), 0, 7);
              c.fill();
            } else c.fillRect(b.x - b.r / 2, b.y - b.r / 2, b.r, b.r);
          }
        }
        c.globalAlpha = 1;
        if (!alive) S.bits = null;
      }
      /* game over */ if (!S.nohud && g.status === 'done' && !P && (!S.boomT || performance.now() - S.boomT > 1300)) {
        const won = TV || g.winner === me,
          gl = c.createLinearGradient(0, H, 0, H * 0.35);
        gl.addColorStop(0, won ? 'rgba(235,225,60,.75)' : 'rgba(0,0,0,.5)');
        gl.addColorStop(1, won ? 'rgba(235,225,60,0)' : 'rgba(0,0,0,0)');
        c.fillStyle = gl;
        c.fillRect(XL, 0, XR - XL, H);
        const by = Math.max(16, Y(M.top) - 12.4);
        c.fillStyle = won ? '#D6277F' : '#E8E8EE';
        c.beginPath();
        c.roundRect ? c.roundRect(32, by, 36, 7.2, 0.8) : c.rect(32, by, 36, 7.2);
        c.fill();
        c.fillStyle = won ? '#FFFFFF' : '#14141C';
        c.font = mgFont(3, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(
          g.winner === 'tie'
            ? 'TIE GAME'
            : TV
              ? String(nameOf(g.winner)).toUpperCase() + ' WINS!'
              : won
                ? 'YOU WON!'
                : 'YOU LOST',
          50,
          by + 3.8,
        );
      }
      c.restore();
    },
  };

  window.TKX = { TK, TK_MAPS, TK_MAPN, tkMap, tkFire, tkApply, tkWind, tkHp, tkPre, tkNewGame, tkSnd, D: TCVD.tanks };
})();
