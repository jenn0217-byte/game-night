const TK = { G: 68.2, DT: 1 / 60, HP: 3, LO: 30, B: 2.5, CLOCK: 20 };
/* how much bigger the tanks are drawn than their numbers: as wide as the spot where a shell hits them */
const TANK_SIZE = 1.5;
const TANK_MAPS = ['tower', 'wall', 'twin', 'mill', 'valley'];
const TANK_MAPN = {
  tower: 'The Tower',
  wall: 'Castle Wall',
  twin: 'Twin Towers',
  mill: 'Windmill Hill',
  valley: 'The Valley',
};
const TANK_C = {};
const tankMapName = g => (TANK_MAPS.includes(g.map) ? g.map : 'tower');
function tankMap(g) {
  const name = tankMapName(g),
    key = (g.seed >>> 0) + name;
  if (TANK_C[key]) return TANK_C[key];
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
  return (TANK_C[key] = M);
}
function tankBlades(g) {
  const M = tankMap(g);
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
function tankWind(g) {
  const R = tcvRng((g.seed >>> 0) * 7 + (g.n || 0) * 131 + 3);
  return Math.round((R() * 2 - 1) * 10);
}
const tankHp = (g, p) => {
  const h = (g.hp || {})[p];
  return h == null ? 3 : h > 3 ? Math.max(1, Math.ceil(h / 34)) : h;
};
const tankSpeed = P => 1.142 * P + 23.5;
function tankBarrel(g, p, ang) {
  const M = tankMap(g),
    x = M.X[p],
    y = M.ground(x) + 2.6,
    a = (ang * Math.PI) / 180;
  return [x + Math.cos(a) * 4.2, y + Math.sin(a) * 4.2];
}
function tankFire(g, by, ang, pow) {
  const wind = tankWind(g),
    M = tankMap(g),
    brk = new Set(g.br || []),
    BL = tankBlades(g),
    a = (ang * Math.PI) / 180,
    v = tankSpeed(pow),
    vw = 0.939 * wind,
    o = other(by);
  let [x, y] = tankBarrel(g, by, ang),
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
function tankSnd(k, dur) {
  try {
    if (SoundState.muted) return null;
    const A = sharedAudio();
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
const tankNewGame = first => ({
  seed: Math.floor(Math.random() * 2147483646) + 1,
  map: TANK_MAPS[Math.floor(Math.random() * TANK_MAPS.length)],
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
    await create(base('tanks', tankNewGame(me)));
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g =>
    `${TANK_MAPN[tankMapName(g)]} · ${nameOf('p1')} ${tankHp(g, 'p1')} · ${nameOf('p2')} ${tankHp(g, 'p2')} hits left`,
  view(g) {
    const can = g.status === 'active' && g.turn === me,
      opp = other(me);
    const cap = tcvCap(g, can ? 'Your shot' : null),
      note =
        g.status === 'done'
          ? `${tankHp(g, me)} to ${tankHp(g, opp)} · ${TANK_MAPN[tankMapName(g)]}`
          : can
            ? Saved.get('gn-tanks-aimed') === '1'
              ? 'Your shot'
              : 'Drag to aim, set the power, tap Fire!'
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
      await wgRematch(g, () => create(base('tanks', tankNewGame(other(g.by)))));
      return;
    }
    if (a === 'tanks-fire' && g.status === 'active' && g.turn === me) {
      Saved.set('gn-tanks-aimed', '1');
      const S = TCV.S;
      if (!S || S.play || S.firing) return;
      S.firing = 1;
      const ang = Math.round(S.ang),
        pow = Math.round(S.pow);
      Saved.set('gn-tk-aim', JSON.stringify({ a: me === 'p2' ? 180 - ang : ang, p: pow }));
      const { r, patch } = tankApply(g, me, ang, pow),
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
function tankApply(g, by, ang, pow) {
  const r = tankFire(g, by, ang, pow),
    hp = { p1: Math.max(0, tankHp(g, 'p1') - r.dmg.p1), p2: Math.max(0, tankHp(g, 'p2') - r.dmg.p2) },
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
function tankPre(g) {
  const sh = g.shot;
  if (!sh) return g;
  return {
    ...g,
    n: (g.n || 1) - 1,
    br: (g.br || []).slice(0, sh.br0 != null ? sh.br0 : (g.br || []).length),
    hp: {
      p1: Math.min(3, tankHp(g, 'p1') + (sh.dmg ? sh.dmg.p1 : 0)),
      p2: Math.min(3, tankHp(g, 'p2') + (sh.dmg ? sh.dmg.p2 : 0)),
    },
  };
}
// the sun, or the moon at night
function sunOrMoon(c, { H, N, SS, PAL }) {
  if (N) {
    c.fillStyle = '#E9E6D2';
    c.beginPath();
    c.arc(18, 32, 6, 0, 7);
    c.fill();
    c.fillStyle = PAL.s0;
    c.beginPath();
    c.arc(20.8, 30.2, 5.4, 0, 7);
    c.fill();
  } else {
    const sy = SS ? H * 0.36 : 30,
      sx = SS ? 72 : 80,
      gr = c.createRadialGradient(sx, sy, 0, sx, sy, 26);
    gr.addColorStop(0, SS ? 'rgba(255,214,150,.95)' : 'rgba(255,250,215,.95)');
    gr.addColorStop(0.35, SS ? 'rgba(255,170,90,.55)' : 'rgba(255,240,170,.45)');
    gr.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = gr;
    c.fillRect(sx - 26, sy - 26, 52, 52);
    c.fillStyle = SS ? '#FFC27A' : '#FFF4C2';
    c.beginPath();
    c.arc(sx, sy, 7, 0, 7);
    c.fill();
  }
}
// the clouds
function clouds(c, S, N, SS) {
  (S.clouds || []).forEach(k => {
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
    const lit = c.createLinearGradient(0, k.y - 9 * k.s, 0, k.y + 5 * k.s);
    lit.addColorStop(0, SS ? 'rgba(255,232,220,.85)' : 'rgba(255,255,255,.96)');
    lit.addColorStop(1, SS ? 'rgba(226,140,160,.35)' : 'rgba(214,234,248,.75)');
    c.fillStyle = lit;
    c.beginPath();
    for (const [dx, dy, r] of [
      [-1, 0.6, 4],
      [4.5, -2.4, 5.6],
      [11, -1.4, 4.8],
      [16, 1, 3.6],
    ]) {
      c.moveTo(k.x + (dx + r) * k.s, k.y + dy * k.s);
      c.arc(k.x + dx * k.s, k.y + dy * k.s, r * k.s, 0, 7);
    }
    c.roundRect(k.x - 5 * k.s, k.y - 0.4 * k.s, 24.6 * k.s, 5 * k.s, 2.5 * k.s);
    c.fill('nonzero');
  });
}
// hills in the distance
function farHills(c, { H, Y, XL, XR, N, SS }) {
  for (const [up, wave, col] of N
    ? [
        [27, 0.05, '#101750'],
        [18, 0.085, '#0A0F38'],
      ]
    : SS
      ? [
          [27, 0.05, '#9A4F7C'],
          [18, 0.085, '#6E3B66'],
        ]
      : [
          [27, 0.05, '#9CCBE4'],
          [18, 0.085, '#6FB3A4'],
        ]) {
    const base = Y(TK.LO + up);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(XL - 1, H);
    for (let x = XL - 1; x <= XR + 1; x += 1)
      c.lineTo(x, base + Math.sin(x * wave + up) * 6 + Math.sin(x * wave * 2.7 + up * 2) * 2.4);
    c.lineTo(XR + 1, H);
    c.fill();
  }
}
// pebbles in the earth
function pebbles(c, { g, Y, PAL, M }) {
  /* pebbles in the earth */
  const R = tcvRng((g.seed >>> 0) + 21);
  c.fillStyle = PAL.peb;
  for (let i = 0; i < 34; i++) {
    const x = R() * 100,
      top = M.ground(me === 'p2' ? 100 - x : x) - 5,
      y = R() * top;
    c.beginPath();
    c.ellipse(x, Y(y), 0.7 + R() * 1.3, 0.5 + R() * 0.7, 0, 0, 7);
    c.fill();
  }
}
// hit pips, you on the left
function hitPips(c, { XL, XR, COL, hpS, opp }) {
  [
    [me, XL + 4],
    [opp, XR - 19.6],
  ].forEach(([p, x0]) => {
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
}
// the wind bar in the middle
function windBar(self, c, S, { g, P, PAL }) {
  {
    const w = P ? tankWind(P.pre) : tankWind(g),
      sw = me === 'p2' ? -w : w,
      bx = 35,
      bw = 30,
      by = 6.8;
    c.fillStyle = PAL.ink;
    c.globalAlpha = 0.75;
    c.font = mgFont(3, 700);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Wind', 50, 2.7);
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
    if (n) {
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
  const U = self.ui(S);
  return U;
}
// the Replay button
function replayButton(c, { g, P, TV, PAL, U }) {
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
    c.font = mgFont(3, 800);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Replay', B.x + B.w / 2, B.y + B.h / 2 + 0.15);
  }
}
// your controls: the glowing aim line with its angle, the power slider and Fire!
function aimControls(self, c, S, t, { g, H, P, mx, Y, TV, M, FIRE, myTurn, opp, U, left }) {
  /* your controls: glowing aim line with the angle, power slider with − and +, Fire! */
  if (myTurn) {
    const wx = M.X[me],
      x = mx(wx),
      y = Y(M.ground(wx)) - 2.3,
      sa = (self.scrAng(S.ang) * Math.PI) / 180,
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
    c.font = mgFont(3.6, 800);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(Math.round(S.ang > 90 ? 180 - S.ang : S.ang) + '°', ex + 2, ey);
    const kx = U.sl.x0 + ((U.sl.x1 - U.sl.x0) * S.pow) / 100;
    c.fillStyle = '#fff';
    c.font = mgFont(3.6, 800);
    c.textAlign = 'center';
    c.fillText('Power ' + Math.round(S.pow), (U.sl.x0 + U.sl.x1) / 2, U.sl.y - 6.4);
    c.lineCap = 'round';
    for (const [end, col] of [
      [U.sl.x1, 'rgba(0,0,0,.4)'],
      [kx, FIRE[me][0]],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(U.sl.x0, U.sl.y);
      c.lineTo(end, U.sl.y);
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.strokeStyle = 'rgba(0,0,0,.25)';
    c.lineWidth = 0.4;
    c.beginPath();
    c.arc(kx, U.sl.y, 3.1, 0, 7);
    c.fill();
    c.stroke();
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
      c.arc(B.x, B.y, 4.1, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.font = mgFont(5, 900);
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
    c.roundRect ? c.roundRect(F.x, F.y, F.w, F.h, 4) : c.rect(F.x, F.y, F.w, F.h);
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    c.font = mgFont(5.4, 900);
    c.fillText('Fire!', F.x + F.w / 2, F.y + F.h / 2 + 0.2);
    if (left != null) {
      const f = Math.max(0, left) / TK.CLOCK,
        cx = F.x + F.w - 4,
        cy = F.y - 5;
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
  } else if (TV && g.status === 'active' && !P && S.tvAim) {
    const p = g.turn,
      wx = M.X[p],
      x = mx(wx),
      y = Y(M.ground(wx)) - 2.3,
      sa = (self.scrAng(S.tvAim.ang) * Math.PI) / 180,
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
    c.font = mgFont(2.3, 800);
    c.fillText('Power ' + Math.round(S.tvAim.pow), x, y - 5.2);
  } else if (!TV && g.status === 'active' && g.turn !== me && (!P || P.by === me)) {
    const sent = P && P.by === me,
      half = sent ? 12 : 32;
    c.fillStyle = 'rgba(0,0,0,.6)';
    c.beginPath();
    c.roundRect(50 - half, H * 0.42 - 4.4, half * 2, 8.8, 4.4);
    c.fill();
    c.fillStyle = '#fff';
    c.font = mgFont(3.6, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(
      sent
        ? 'Sent!'
        : left != null
          ? `${nameOf(opp)}'s shot · ${Math.max(0, Math.ceil(left))}`
          : 'Waiting for opponent' + '.'.repeat(1 + (Math.floor(t / 500) % 3)),
      50,
      H * 0.42,
    );
  }
}
// the shell in the air and the explosion
function shellAndBoom(self, c, S, { g, P, mx, Y, TV, N, PAL, M, COL }) {
  // shell and explosion
  if (P) {
    const el = (performance.now() - P.t0) / 1000,
      path = P.shots[0],
      dur = path.length * TK.DT * 2;
    if (!P.snd) {
      P.snd = 1;
      tankSnd('fire');
      P.wh = tankSnd('whistle', dur);
    }
    if (el < dur) {
      const fi = el / (TK.DT * 2),
        i = Math.min(path.length - 1, Math.floor(fi));
      c.lineCap = 'round';
      const bS = TANK_SIZE,
        bA = (self.scrAng(g.shot ? g.shot.ang : 45) * Math.PI) / 180,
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
        const r = 1.05;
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
          attempt(() => {
            if (P.wh) P.wh.stop();
          });
          tankSnd('boom');
          if (P.hitObs) tankSnd('stone');
          hitFeel('medium');
          if (!TV && P.dmg && P.dmg[me] && P.by !== me) {
            navigator.vibrate([40, 30, 70]);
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
              if (P.dmg[p] && !tankHp(g, p)) {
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
}
// bits of dirt and metal
function flyingBits(c, S) {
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
}
// the winner at the end
function gameOver(c, S, { g, H, P, Y, TV, XL, XR, M }) {
  // game over
  if (g.status === 'done' && !P && (!S.boomT || performance.now() - S.boomT > 1300)) {
    const won = TV || g.winner === me,
      gl = c.createLinearGradient(0, H, 0, H * 0.35);
    gl.addColorStop(0, won ? 'rgba(242,85,154,.75)' : 'rgba(0,0,0,.5)');
    gl.addColorStop(1, won ? 'rgba(242,85,154,0)' : 'rgba(0,0,0,0)');
    c.fillStyle = gl;
    c.fillRect(XL, 0, XR - XL, H);
    const by = Math.max(16, Y(M.top) - 12.4);
    c.fillStyle = won ? '#C93A80' : '#2A2D3A';
    c.beginPath();
    c.roundRect ? c.roundRect(32, by, 36, 7.2, 0.8) : c.rect(32, by, 36, 7.2);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.font = mgFont(3, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(g.winner === 'tie' ? 'It’s a tie!' : !TV && won ? 'You won!' : nameOf(g.winner) + ' won!', 50, by + 3.8);
  }
  c.restore();
}
TCVD.tanks = {
  init(S, g) {
    S.seenK = g.shot ? g.shot.k : 0;
    let L = Saved.json('gn-tk-aim', null);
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
    const pre = tankPre(g),
      r = tankFire(pre, sh.by, sh.ang, sh.pow);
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
      sl: { x0: 14, x1: 50, y: H - 9 },
      minus: { x: 6.5, y: H - 9 },
      plus: { x: 57.5, y: H - 9 },
      fire: { x: 65, y: H - 15.5, w: 31, h: 13 },
      rep: { x: 77, y: 12, w: 19, h: 6 },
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
      playEffect('tok');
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
      if (Math.hypot(p.x - U[k].x, p.y - U[k].y) < 5.4) {
        S.pow = Math.max(0, Math.min(100, Math.round(S.pow) + d));
        S.drag = { k: 'rep', d, t: performance.now(), n: 0 };
        playEffect('tick', { pitch: 1.2 });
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
        M = tankMap(g),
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
    attempt(() => (on = g.status === 'active' && typeof hereIn === 'function' && hereIn(g.id)));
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
        b.y = 12 + Math.random() * 22;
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
        sail = N ? 'rgba(200,205,225,.55)' : 'rgba(255,250,235,.9)';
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
        c.lineTo(hx + ux * 13 + nx * 2.2, hy + uy * 13 + ny * 2.2);
        c.lineTo(hx + ux * 3 + nx * 2.2, hy + uy * 3 + ny * 2.2);
        c.closePath();
        c.fill();
        c.strokeStyle = wood;
        c.lineWidth = 0.25;
        for (let s = 4; s < 13; s += 1.8) {
          c.beginPath();
          c.moveTo(hx + ux * s, hy + uy * s);
          c.lineTo(hx + ux * s + nx * 2.2, hy + uy * s + ny * 2.2);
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
      TV = !!S.tv,
      XL = -(S.ext || 0),
      XR = 100 + (S.ext || 0);
    const TOD = (() => {
        if (g.tod) return g.tod;
        const f = Saved.get('gn-tk-tod');
        if (f) return f;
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
          gr: '#1B1A3C',
          edge: '#1F5A46',
          lit: '#4FA57C',
          peb: 'rgba(120,125,190,.22)',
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
            gr: '#5A3040',
            edge: '#6E8A3E',
            lit: '#C9CE6A',
            peb: 'rgba(255,190,160,.16)',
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
            gr: '#8A5A3A',
            edge: '#4FA83A',
            lit: '#A6E36C',
            peb: 'rgba(255,225,180,.24)',
            st: '#8C949E',
            sd: '#6B737D',
            sl: '#5A626C',
            ink: '#FFFFFF',
          };
    const M = tankMap(g),
      TANK_K = p => {
        try {
          return typeof wantsPink === 'function' ? wantsPink(p) : p === 'p2';
        } catch (_) {
          return p === 'p2';
        }
      },
      TANK_P = ['#FF4F9A', '#B8256A', '#FF9CC6'],
      TANK_B = ['#2B74C4', '#18477F', '#5FA4EA'],
      COL = { p1: TANK_K('p1') ? TANK_P : TANK_B, p2: TANK_K('p1') ? TANK_B : TANK_P },
      FIRE = {
        p1: TANK_K('p1') ? ['#FF2D87', '#B8105F'] : ['#1F7FE0', '#155CA6'],
        p2: TANK_K('p1') ? ['#1F7FE0', '#155CA6'] : ['#FF2D87', '#B8105F'],
      };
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
    sunOrMoon(c, { H, N, SS, PAL });
    clouds(c, S, N, SS);
    // little birds
    c.strokeStyle = N ? 'rgba(210,215,240,.55)' : SS ? 'rgba(40,24,50,.75)' : 'rgba(30,40,60,.7)';
    c.lineWidth = 0.45;
    c.lineCap = 'round';
    (S.birds || []).forEach(b => {
      const f = Math.sin(t / 120 + b.ph * 2) * 0.9;
      c.beginPath();
      c.moveTo(b.x - 1.6, b.y - f);
      c.lineTo(b.x, b.y);
      c.lineTo(b.x + 1.6, b.y - f);
      c.stroke();
    });
    /* stars at night, then two rows of hills far behind */
    if (N) {
      const R = tcvRng((g.seed >>> 0) + 9);
      for (let i = 0; i < 46; i++) {
        c.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.55})`;
        c.beginPath();
        c.arc(XL + R() * (XR - XL), R() * H * 0.6, 0.18 + R() * 0.3, 0, 7);
        c.fill();
      }
    }
    farHills(c, { H, Y, XL, XR, N, SS });
    // ground
    c.fillStyle = PAL.gr;
    c.beginPath();
    c.moveTo(XL - 1, H + 1);
    for (let x = XL - 1; x <= XR + 1; x += 0.5) c.lineTo(x, Y(M.ground(me === 'p2' ? 100 - x : x)));
    c.lineTo(XR + 1, H + 1);
    c.closePath();
    c.fill();
    /* a thick strip of grass on top, a light edge where the sun hits it */
    c.lineJoin = 'round';
    for (const [drop, width, col] of [
      [1.1, 2.6, PAL.edge],
      [0.2, 0.7, PAL.lit],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.beginPath();
      for (let x = XL - 1; x <= XR + 1; x += 0.5) {
        const y = Y(M.ground(me === 'p2' ? 100 - x : x)) + drop;
        x === XL - 1 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    pebbles(c, { g, Y, PAL, M });
    if (!N) {
      const gg = c.createLinearGradient(0, Y(TK.LO), 0, H);
      gg.addColorStop(0, 'rgba(0,0,0,0)');
      gg.addColorStop(1, 'rgba(0,0,0,.35)');
      c.fillStyle = gg;
      c.fillRect(XL, Y(TK.LO + 18), XR - XL, H);
    }
    // stone and windmill: before the shell lands, the stone as it was
    const brk = new Set((P && !P.boom ? P.pre.br : g.br) || []);
    this.drawObs(c, S, M, brk, PAL, N, mx, Y, tankBlades(P && !P.boom ? P.pre : g), t);
    // ghost of your last shot
    const myTurn = !TV && g.status === 'active' && g.turn === me && !P;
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
    // tanks
    const landed = !P || (performance.now() - P.t0) / 1000 > P.shots[0].length * TK.DT * 2;
    for (const p of ['p1', 'p2']) {
      if (g.status === 'done' && !tankHp(g, p) && (!P || (P.boomT && performance.now() - P.boomT > 120))) continue;
      const wx = M.X[p],
        x0t = mx(wx),
        y0t = Y(M.ground(wx)),
        [cA, cD, cL] = COL[p];
      c.save();
      c.translate(x0t, y0t);
      c.scale(TANK_SIZE, TANK_SIZE);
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
      if (g.status === 'active' && landed && tankHp(g, p) === 1)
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
      if (P && landed && P.dmg && P.dmg[p] && (performance.now() - P.t0) / 1000 < P.shots[0].length * TK.DT * 2 + 0.5) {
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath();
        c.arc(x, y - 1.6, 4.5, 0, 7);
        c.fill();
      }
      c.restore();
    }
    /* HUD: hit pips (you on the left), wind bar in the middle, replay */
    const hpS = p => (landed ? tankHp(g, p) : Math.min(3, tankHp(g, p) + (P && P.dmg ? P.dmg[p] : 0))),
      opp = other(me);
    hitPips(c, { XL, XR, COL, hpS, opp });
    const U = windBar(this, c, S, { g, P, PAL });
    replayButton(c, { g, P, TV, PAL, U });
    // live: both of you in the game, a shot clock
    const left = this.clockLeft(S, g);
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
    aimControls(this, c, S, t, { g, H, P, mx, Y, TV, M, FIRE, myTurn, opp, U, left });
    shellAndBoom(this, c, S, { g, P, mx, Y, TV, N, PAL, M, COL });
    flyingBits(c, S);
    gameOver(c, S, { g, H, P, Y, TV, XL, XR, M });
  },
};

/* end of the shared Tanks engine (tools/build_tk.py in the TV server cuts here) */
/* let the shot land and the YOU WON! banner show before the app's result card */
window.holdResultCard = g => {
  try {
    const S = TCV.S;
    return (
      g &&
      g.type === 'tanks' &&
      S &&
      TCV.id === g.id &&
      (!!S.play || (S.landT && performance.now() - S.landT < 1800) || (S.boomT && performance.now() - S.boomT < 3000))
    );
  } catch (_) {
    return false;
  }
};
RULES['tanks'] = [
  'Three hits wins',
  'Drag around your tank to aim.',
  'Slide the power bar, or tap − and +, then tap Fire!',
  'Watch the wind. It pushes your shell.',
  'Stone in the way? Your shots knock pieces out of it.',
];
